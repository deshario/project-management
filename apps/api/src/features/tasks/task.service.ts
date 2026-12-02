import { generateKeyBetween } from 'fractional-indexing'
import { isObjectIdOrHexString } from 'mongoose'
import { CommentModel } from '../comments/comment.model.js'
import { EpicModel } from '../epics/epic.model.js'
import { SprintModel } from '../sprints/sprint.model.js'
import { TaskListModel } from '../taskLists/taskList.model.js'
import { TaskErrorCode } from './task.errors.js'
import { TaskModel } from './task.model.js'
import type { CreateTaskInput, UpdateTaskInput } from './task.schema.js'

async function findListInProject(listId: string, projectId: string) {
  if (!isObjectIdOrHexString(listId)) {
    return null
  }

  return TaskListModel.findOne({ _id: listId, project: projectId })
}

async function checkSprint(sprintId: string, projectId: string) {
  const sprint = isObjectIdOrHexString(sprintId)
    ? await SprintModel.findOne({ _id: sprintId, project: projectId })
    : null

  if (!sprint) {
    return { ok: false as const, reason: TaskErrorCode.SPRINT_NOT_FOUND }
  }

  if (sprint.status === 'completed') {
    return { ok: false as const, reason: TaskErrorCode.SPRINT_COMPLETED }
  }

  return { ok: true as const }
}

async function checkLinks(
  projectId: string,
  epicId: string | null | undefined,
  sprintId: string | null | undefined,
) {
  const epicOk =
    !epicId ||
    (isObjectIdOrHexString(epicId) &&
      (await EpicModel.exists({ _id: epicId, project: projectId })))

  if (!epicOk) {
    return { ok: false as const, reason: TaskErrorCode.EPIC_NOT_FOUND }
  }

  return sprintId ? checkSprint(sprintId, projectId) : { ok: true as const }
}

async function rankAtEndOf(projectId: string, listId: string | null) {
  const lastTask = await TaskModel.findOne({ project: projectId, list: listId })
    .sort({ rank: -1 })
    .select('rank')
    .lean<{ rank: string }>()

  return generateKeyBetween(lastTask?.rank ?? null, null)
}

export async function createTask(input: CreateTaskInput) {
  const listId = input.list ?? null

  if (listId) {
    const list = await findListInProject(listId, input.project)

    if (!list) {
      return { ok: false as const, reason: TaskErrorCode.LIST_NOT_FOUND }
    }
  }

  const linkCheck = await checkLinks(input.project, input.epic, input.sprint)

  if (!linkCheck.ok) {
    return linkCheck
  }

  const rank = await rankAtEndOf(input.project, listId)
  const task = await TaskModel.create({ ...input, list: listId, rank })

  return { ok: true as const, task }
}

export function getTasksByProject(projectId: string) {
  return TaskModel.find({ project: projectId })
    .sort({ rank: 1 })
    .populate('assignee', 'username email')
    .populate('epic', 'name')
}

export function getTaskById(taskId: string) {
  return TaskModel.findById(taskId)
    .populate('assignee', 'username email')
    .populate('epic', 'name')
}

async function placeTask(
  projectId: string,
  currentListId: string | null,
  input: UpdateTaskInput,
) {
  const isMoving = input.list !== undefined && input.list !== currentListId

  if (isMoving && input.list) {
    const list = await findListInProject(input.list, projectId)

    if (!list) {
      return { ok: false as const, reason: TaskErrorCode.LIST_NOT_FOUND }
    }
  }

  if (input.rank || !isMoving) {
    return { ok: true as const, rank: input.rank }
  }

  const rank = await rankAtEndOf(projectId, input.list ?? null)

  return { ok: true as const, rank }
}

function completedAtFor(
  completed: boolean | undefined,
  isAlreadyCompleted: boolean,
) {
  if (completed === undefined || (completed && isAlreadyCompleted)) {
    return undefined
  }

  return completed ? new Date() : null
}

async function completionChanges(
  projectId: string,
  listId: string | null,
  isAlreadyCompleted: boolean,
  completed: boolean | undefined,
) {
  const completedAt = completedAtFor(completed, isAlreadyCompleted)

  if (completedAt === undefined) {
    return {}
  }

  if (completedAt === null) {
    return { completedAt }
  }

  const rank = await rankAtEndOf(projectId, listId)

  return { completedAt, rank }
}

export async function updateTask(taskId: string, input: UpdateTaskInput) {
  const task = await TaskModel.findById(taskId)

  if (!task) {
    return { ok: false as const, reason: TaskErrorCode.TASK_NOT_FOUND }
  }

  const placement = await placeTask(
    String(task.project),
    task.list ? String(task.list) : null,
    input,
  )

  if (!placement.ok) {
    return placement
  }

  const linkCheck = await checkLinks(
    String(task.project),
    input.epic,
    input.sprint === String(task.sprint) ? null : input.sprint,
  )

  if (!linkCheck.ok) {
    return linkCheck
  }

  const { completed, ...fields } = input
  const changes: Record<string, unknown> = {
    ...fields,
    ...(await completionChanges(
      String(task.project),
      task.list ? String(task.list) : null,
      Boolean(task.completedAt),
      completed,
    )),
  }

  if (placement.rank) {
    changes.rank = placement.rank
  }

  const updatedTask = await TaskModel.findByIdAndUpdate(taskId, changes, {
    new: true,
  })
    .populate('assignee', 'username email')
    .populate('epic', 'name')

  return { ok: true as const, task: updatedTask }
}

export async function deleteTask(taskId: string) {
  const task = await TaskModel.findByIdAndDelete(taskId)

  if (task) {
    await CommentModel.deleteMany({ task: task._id })
  }

  return task
}

export async function deleteTasks(
  filter: { list: string } | { project: string },
) {
  const taskIds = await TaskModel.find(filter).distinct('_id')
  await CommentModel.deleteMany({ task: { $in: taskIds } })
  await TaskModel.deleteMany({ _id: { $in: taskIds } })
}
