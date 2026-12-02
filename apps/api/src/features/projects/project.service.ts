import { isObjectIdOrHexString } from 'mongoose'
import { UserModel } from '../auth/user.model.js'
import { EpicModel } from '../epics/epic.model.js'
import { SprintModel } from '../sprints/sprint.model.js'
import { TaskListModel } from '../taskLists/taskList.model.js'
import { createDefaultTaskLists } from '../taskLists/taskList.service.js'
import { deleteTasks } from '../tasks/task.service.js'
import { ProjectErrorCode } from './project.errors.js'
import { ProjectModel } from './project.model.js'
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from './project.schema.js'

export async function createProject(
  input: CreateProjectInput,
  ownerId: string,
) {
  const project = await ProjectModel.create({
    ...input,
    owner: ownerId,
    members: [ownerId],
  })
  await createDefaultTaskLists(project.id)

  return project
}

export function getProjectsByUser(userId: string) {
  return ProjectModel.find({ members: userId }).populate(
    'owner',
    'username email',
  )
}

// Returns null for non-members too, so outsiders can't tell the project exists.
export function getProjectForMember(projectId: string, userId: string) {
  return ProjectModel.findOne({ _id: projectId, members: userId })
    .populate('owner', 'username email')
    .populate('members', 'username email')
}

export async function getMemberRole(projectId: string, userId: string) {
  if (!isObjectIdOrHexString(projectId)) {
    return null
  }

  const project = await ProjectModel.findOne({
    _id: projectId,
    members: userId,
  }).select('owner')

  if (!project) {
    return null
  }

  const role = String(project.owner) === userId ? 'owner' : 'member'

  return role
}

export function updateProject(projectId: string, input: UpdateProjectInput) {
  return ProjectModel.findByIdAndUpdate(projectId, input, { new: true })
}

export async function deleteProject(projectId: string) {
  const project = await ProjectModel.findByIdAndDelete(projectId)

  if (project) {
    await deleteTasks({ project: projectId })
    await TaskListModel.deleteMany({ project: projectId })
    await SprintModel.deleteMany({ project: projectId })
    await EpicModel.deleteMany({ project: projectId })
  }

  return project
}

export async function addMemberByEmail(projectId: string, email: string) {
  const user = await UserModel.findOne({ email })

  if (!user) {
    return { ok: false as const, reason: ProjectErrorCode.USER_NOT_FOUND }
  }

  const project = await ProjectModel.findOneAndUpdate(
    { _id: projectId, members: { $ne: user._id } },
    { $push: { members: user._id } },
    { new: true },
  )
    .populate('owner', 'username email')
    .populate('members', 'username email')

  if (!project) {
    return { ok: false as const, reason: ProjectErrorCode.ALREADY_MEMBER }
  }

  return { ok: true as const, project }
}

function removeMember(projectId: string, userId: string) {
  return ProjectModel.findByIdAndUpdate(
    projectId,
    { $pull: { members: userId } },
    { new: true },
  )
    .populate('owner', 'username email')
    .populate('members', 'username email')
}

export async function removeMemberAs(
  callerId: string,
  projectId: string,
  targetId: string,
) {
  const callerRole = await getMemberRole(projectId, callerId)

  if (!callerRole) {
    return { ok: false as const, reason: ProjectErrorCode.NOT_FOUND }
  }

  const isLeaving = targetId === callerId

  if (callerRole !== 'owner' && !isLeaving) {
    return { ok: false as const, reason: ProjectErrorCode.NOT_PROJECT_OWNER }
  }

  const targetRole = isLeaving
    ? callerRole
    : await getMemberRole(projectId, targetId)

  if (!targetRole) {
    return { ok: false as const, reason: ProjectErrorCode.MEMBER_NOT_FOUND }
  }

  if (targetRole === 'owner') {
    return {
      ok: false as const,
      reason: ProjectErrorCode.OWNER_CANNOT_BE_REMOVED,
    }
  }

  const project = await removeMember(projectId, targetId)

  return { ok: true as const, project, leftProject: isLeaving }
}
