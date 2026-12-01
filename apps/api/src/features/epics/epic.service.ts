import { EpicModel } from './epic.model.js'
import type { CreateEpicInput, UpdateEpicInput } from './epic.schema.js'

export function createEpic(input: CreateEpicInput) {
  return EpicModel.create(input)
}

export function getEpicsByProject(projectId: string) {
  return EpicModel.find({ project: projectId })
}

export function getEpicById(epicId: string) {
  return EpicModel.findById(epicId)
}

export function updateEpic(epicId: string, input: UpdateEpicInput) {
  return EpicModel.findByIdAndUpdate(epicId, input, { new: true })
}

export function deleteEpic(epicId: string) {
  return EpicModel.findByIdAndDelete(epicId)
}
