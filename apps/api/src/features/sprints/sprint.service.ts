import { generateNKeysBetween } from 'fractional-indexing'
import type { Types } from 'mongoose'
import { TaskListModel } from '../taskLists/taskList.model.js'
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

async function ranksAtEndOf(
  projectId: string,
  listId: Types.ObjectId | null,
  count: number,
) {
  const lastTask = await TaskModel.findOne({ project: projectId, list: listId })
    .sort({ rank: -1 })
    .select('rank')
    .lean<{ rank: string }>()

  return generateNKeysBetween(lastTask?.rank ?? null, null, count)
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

export async function startSprint(projectId: string, sprintId: string) {
  const sprint = await SprintModel.findOne({
    _id: sprintId,
    project: projectId,
  })

  if (!sprint) {
    return { ok: false as const, reason: SprintErrorCode.SPRINT_NOT_FOUND }
  }

  if (sprint.status !== 'planning') {
    return { ok: false as const, reason: SprintErrorCode.SPRINT_NOT_PLANNING }
  }

  const hasActiveSprint = await SprintModel.exists({
    project: projectId,
    status: 'active',
  })

  if (hasActiveSprint) {
    return { ok: false as const, reason: SprintErrorCode.ACTIVE_SPRINT_EXISTS }
  }

  const firstList = await TaskListModel.findOne({ project: projectId }).sort({
    rank: 1,
  })
  const tasks = await TaskModel.find({ sprint: sprintId, list: null }).sort({
    rank: 1,
  })
  const ranks = await ranksAtEndOf(
    projectId,
    firstList?._id ?? null,
    tasks.length,
  )

  await Promise.all(
    tasks.map((task, index) =>
      task.updateOne({ list: firstList?._id, rank: ranks[index] }),
    ),
  )

  sprint.status = 'active'
  sprint.startDate ??= new Date()
  await sprint.save()

  return { ok: true as const, sprint }
}

export async function completeSprint(projectId: string, sprintId: string) {
  const sprint = await SprintModel.findOne({
    _id: sprintId,
    project: projectId,
  })

  if (!sprint) {
    return { ok: false as const, reason: SprintErrorCode.SPRINT_NOT_FOUND }
  }

  if (sprint.status !== 'active') {
    return { ok: false as const, reason: SprintErrorCode.SPRINT_NOT_ACTIVE }
  }

  await TaskModel.updateMany(
    { sprint: sprintId, completedAt: { $ne: null } },
    { list: null },
  )

  const unfinishedTasks = await TaskModel.find({
    sprint: sprintId,
    completedAt: null,
  }).sort({ rank: 1 })
  const ranks = await ranksAtEndOf(projectId, null, unfinishedTasks.length)

  await Promise.all(
    unfinishedTasks.map((task, index) =>
      task.updateOne({ list: null, sprint: null, rank: ranks[index] }),
    ),
  )

  sprint.status = 'completed'
  sprint.endDate ??= new Date()
  await sprint.save()

  return { ok: true as const, sprint }
}
