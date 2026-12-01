import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing'
import { TaskModel } from '../tasks/task.model.js'
import { TaskListErrorCode } from './taskList.errors.js'
import { TaskListModel } from './taskList.model.js'
import type { UpdateTaskListInput } from './taskList.schema.js'

const DEFAULT_LIST_NAMES = ['To do', 'In progress', 'Done']

export function createDefaultTaskLists(projectId: string) {
  const ranks = generateNKeysBetween(null, null, DEFAULT_LIST_NAMES.length)
  const lists = DEFAULT_LIST_NAMES.map((name, index) => ({
    project: projectId,
    name,
    rank: ranks[index],
  }))

  return TaskListModel.insertMany(lists)
}

export function getTaskLists(projectId: string) {
  return TaskListModel.find({ project: projectId }).sort({ rank: 1 })
}

export async function createTaskList(projectId: string, name: string) {
  const lastList = await TaskListModel.findOne({ project: projectId })
    .sort({ rank: -1 })
    .select('rank')
    .lean<{ rank: string }>()
  const rank = generateKeyBetween(lastList?.rank ?? null, null)

  return TaskListModel.create({ project: projectId, name, rank })
}

export function updateTaskList(
  projectId: string,
  listId: string,
  input: UpdateTaskListInput,
) {
  return TaskListModel.findOneAndUpdate(
    { _id: listId, project: projectId },
    input,
    { new: true },
  )
}

export async function deleteTaskList(projectId: string, listId: string) {
  const list = await TaskListModel.findOne({ _id: listId, project: projectId })

  if (!list) {
    return { ok: false as const, reason: TaskListErrorCode.LIST_NOT_FOUND }
  }

  const listCount = await TaskListModel.countDocuments({ project: projectId })

  if (listCount <= 1) {
    return { ok: false as const, reason: TaskListErrorCode.LAST_LIST }
  }

  await TaskModel.deleteMany({ list: list._id })
  await list.deleteOne()

  return { ok: true as const }
}
