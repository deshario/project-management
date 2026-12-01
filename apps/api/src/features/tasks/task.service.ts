import { TaskModel } from './task.model.js'
import type { CreateTaskInput, UpdateTaskInput } from './task.schema.js'

export function createTask(input: CreateTaskInput) {
  return TaskModel.create(input)
}

export function getTasksByProject(projectId: string) {
  return TaskModel.find({ project: projectId })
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

export function updateTask(taskId: string, input: UpdateTaskInput) {
  return TaskModel.findByIdAndUpdate(taskId, input, { new: true }).populate(
    'assignee',
    'username email',
  )
}

export function deleteTask(taskId: string) {
  return TaskModel.findByIdAndDelete(taskId)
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
