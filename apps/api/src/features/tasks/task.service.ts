import { generateKeyBetween } from 'fractional-indexing'
import { isObjectIdOrHexString } from 'mongoose'
import { CommentModel } from '../comments/comment.model.js'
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

  const rank = await rankAtEndOf(input.project, listId)
  const task = await TaskModel.create({ ...input, list: listId, rank })

  return { ok: true as const, task }
}

export function getTasksByProject(projectId: string) {
  return TaskModel.find({ project: projectId })
    .sort({ rank: 1 })
    .populate('assignee', 'username email')
    .populate('epic', 'name')
    .populate('sprint', 'name')
}

export function getTaskById(taskId: string) {
  return TaskModel.findById(taskId)
    .populate('assignee', 'username email')
    .populate('epic', 'name')
    .populate('sprint', 'name')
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

  const { completed, ...fields } = input
  const completedAt = completedAtFor(completed, Boolean(task.completedAt))
  const changes: Record<string, unknown> = { ...fields }

  if (placement.rank) {
    changes.rank = placement.rank
  }

  if (completedAt !== undefined) {
    changes.completedAt = completedAt
  }

  const updatedTask = await TaskModel.findByIdAndUpdate(taskId, changes, {
    new: true,
  }).populate('assignee', 'username email')

  return { ok: true as const, task: updatedTask }
}

export async function deleteTask(taskId: string) {
  const task = await TaskModel.findByIdAndDelete(taskId)

  if (task) {
    await CommentModel.deleteMany({ task: task._id })
  }

  return task
}

async function deleteTasksMatching(
  filter: { list: string } | { project: string },
) {
  const taskIds = await TaskModel.find(filter).distinct('_id')
  await CommentModel.deleteMany({ task: { $in: taskIds } })
  await TaskModel.deleteMany({ _id: { $in: taskIds } })
}

export function deleteTasksInList(listId: string) {
  return deleteTasksMatching({ list: listId })
}

export function deleteTasksInProject(projectId: string) {
  return deleteTasksMatching({ project: projectId })
}

export function getTasksBySprint(sprintId: string) {
  return TaskModel.find({ sprint: sprintId }).populate(
    'assignee',
    'username email',
  )
}

export function getTasksByEpic(epicId: string) {
  return TaskModel.find({ epic: epicId }).populate('assignee', 'username email')
}
