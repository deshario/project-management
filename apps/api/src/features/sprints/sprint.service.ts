import { SprintModel } from './sprint.model.js'
import type { CreateSprintInput, UpdateSprintInput } from './sprint.schema.js'

export function createSprint(input: CreateSprintInput) {
  return SprintModel.create(input)
}

export function getSprintsByProject(projectId: string) {
  return SprintModel.find({ project: projectId }).sort({ createdAt: -1 })
}

export function getSprintById(sprintId: string) {
  return SprintModel.findById(sprintId)
}

export function updateSprint(sprintId: string, input: UpdateSprintInput) {
  return SprintModel.findByIdAndUpdate(sprintId, input, { new: true })
}

export function deleteSprint(sprintId: string) {
  return SprintModel.findByIdAndDelete(sprintId)
}
