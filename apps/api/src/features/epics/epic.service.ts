import { TaskModel } from '../tasks/task.model.js'
import { EpicModel } from './epic.model.js'
import type { CreateEpicInput, UpdateEpicInput } from './epic.schema.js'

export function getEpicsByProject(projectId: string) {
  return EpicModel.find({ project: projectId }).sort({ createdAt: 1 })
}

export function createEpic(projectId: string, input: CreateEpicInput) {
  return EpicModel.create({ ...input, project: projectId })
}

export function updateEpic(
  projectId: string,
  epicId: string,
  input: UpdateEpicInput,
) {
  return EpicModel.findOneAndUpdate(
    { _id: epicId, project: projectId },
    input,
    {
      new: true,
    },
  )
}

export async function deleteEpic(projectId: string, epicId: string) {
  const epic = await EpicModel.findOneAndDelete({
    _id: epicId,
    project: projectId,
  })

  if (epic) {
    await TaskModel.updateMany({ epic: epicId }, { epic: null })
  }

  return epic
}
