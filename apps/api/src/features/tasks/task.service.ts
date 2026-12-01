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

async function rankAtEndOf(listId: string) {
  const lastTask = await TaskModel.findOne({ list: listId })
    .sort({ rank: -1 })
    .select('rank')
    .lean<{ rank: string }>()

  return generateKeyBetween(lastTask?.rank ?? null, null)
}

export async function createTask(input: CreateTaskInput) {
  const list = await findListInProject(input.list, input.project)

  if (!list) {
    return { ok: false as const, reason: TaskErrorCode.LIST_NOT_FOUND }
  }

  const rank = await rankAtEndOf(input.list)
  const task = await TaskModel.create({ ...input, rank })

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

export async function updateTask(taskId: string, input: UpdateTaskInput) {
  const task = await TaskModel.findById(taskId)

  if (!task) {
    return { ok: false as const, reason: TaskErrorCode.TASK_NOT_FOUND }
  }

  const targetListId =
    input.list && input.list !== String(task.list) ? input.list : null

  if (targetListId) {
    const list = await findListInProject(targetListId, String(task.project))

    if (!list) {
      return { ok: false as const, reason: TaskErrorCode.LIST_NOT_FOUND }
    }
  }

  const rank =
    input.rank ?? (targetListId ? await rankAtEndOf(targetListId) : undefined)
  const changes = rank ? { ...input, rank } : input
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
