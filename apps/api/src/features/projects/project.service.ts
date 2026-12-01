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

export function getProjectById(projectId: string) {
  return ProjectModel.findById(projectId)
    .populate('owner', 'username email')
    .populate('members', 'username email')
}

export function updateProject(projectId: string, input: UpdateProjectInput) {
  return ProjectModel.findByIdAndUpdate(projectId, input, { new: true })
}

export function deleteProject(projectId: string) {
  return ProjectModel.findByIdAndDelete(projectId)
}

export function addMember(projectId: string, userId: string) {
  return ProjectModel.findByIdAndUpdate(
    projectId,
    { $addToSet: { members: userId } },
    { new: true },
  ).populate('members', 'username email')
}

export function removeMember(projectId: string, userId: string) {
  return ProjectModel.findByIdAndUpdate(
    projectId,
    { $pull: { members: userId } },
    { new: true },
  ).populate('members', 'username email')
}
