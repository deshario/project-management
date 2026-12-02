import { TaskModel } from '../tasks/task.model.js'
import { SprintErrorCode } from './sprint.errors.js'
import { SprintModel } from './sprint.model.js'
import type { CreateSprintInput, UpdateSprintInput } from './sprint.schema.js'

function hasValidDates(
  startDate: string | Date | null | undefined,
  endDate: string | Date | null | undefined,
) {
  if (!startDate || !endDate) {
    return true
  }

  return new Date(endDate) >= new Date(startDate)
}

export function getSprintsByProject(projectId: string) {
  return SprintModel.find({ project: projectId }).sort({ createdAt: 1 })
}

export async function createSprint(
  projectId: string,
  input: CreateSprintInput,
) {
  if (!hasValidDates(input.startDate, input.endDate)) {
    return { ok: false as const, reason: SprintErrorCode.INVALID_DATES }
  }

  const sprint = await SprintModel.create({ ...input, project: projectId })

  return { ok: true as const, sprint }
}

export async function updateSprint(
  projectId: string,
  sprintId: string,
  input: UpdateSprintInput,
) {
  const current = await SprintModel.findOne({
    _id: sprintId,
    project: projectId,
  }).lean<{ startDate: Date | null; endDate: Date | null }>()

  if (!current) {
    return { ok: false as const, reason: SprintErrorCode.SPRINT_NOT_FOUND }
  }

  const startDate =
    input.startDate === undefined ? current.startDate : input.startDate
  const endDate = input.endDate === undefined ? current.endDate : input.endDate

  if (!hasValidDates(startDate, endDate)) {
    return { ok: false as const, reason: SprintErrorCode.INVALID_DATES }
  }

  const sprint = await SprintModel.findByIdAndUpdate(sprintId, input, {
    new: true,
  })

  return { ok: true as const, sprint }
}

export async function deleteSprint(projectId: string, sprintId: string) {
  const sprint = await SprintModel.findOne({
    _id: sprintId,
    project: projectId,
  })

  if (!sprint) {
    return { ok: false as const, reason: SprintErrorCode.SPRINT_NOT_FOUND }
  }

  if (sprint.status !== 'planning') {
    return { ok: false as const, reason: SprintErrorCode.SPRINT_STARTED }
  }

  await TaskModel.updateMany({ sprint: sprintId }, { sprint: null })
  await sprint.deleteOne()

  return { ok: true as const }
}
