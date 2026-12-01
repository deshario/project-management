import { UserModel } from '../auth/user.model.js'
import { ProjectModel } from './project.model.js'
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from './project.schema.js'

export function createProject(input: CreateProjectInput, ownerId: string) {
  return ProjectModel.create({ ...input, owner: ownerId, members: [ownerId] })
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
  const project = await ProjectModel.findOne({
    _id: projectId,
    members: userId,
  }).select('owner')
  if (!project) return null
  return String(project.owner) === userId ? 'owner' : 'member'
}

export function updateProject(projectId: string, input: UpdateProjectInput) {
  return ProjectModel.findByIdAndUpdate(projectId, input, { new: true })
}

export function deleteProject(projectId: string) {
  return ProjectModel.findByIdAndDelete(projectId)
}

export async function addMemberByEmail(projectId: string, email: string) {
  const user = await UserModel.findOne({ email })
  if (!user) return { ok: false as const, reason: 'USER_NOT_FOUND' as const }

  const project = await ProjectModel.findOneAndUpdate(
    { _id: projectId, members: { $ne: user._id } },
    { $push: { members: user._id } },
    { new: true },
  )
    .populate('owner', 'username email')
    .populate('members', 'username email')
  if (!project) return { ok: false as const, reason: 'ALREADY_MEMBER' as const }

  return { ok: true as const, project }
}

export function removeMember(projectId: string, userId: string) {
  return ProjectModel.findByIdAndUpdate(
    projectId,
    { $pull: { members: userId } },
    { new: true },
  ).populate('members', 'username email')
}
