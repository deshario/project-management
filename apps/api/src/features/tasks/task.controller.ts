import type { Request, Response } from 'express'
import type { CreateTaskInput, UpdateTaskInput } from './task.schema.js'
import * as taskService from './task.service.js'

export async function create(req: Request, res: Response) {
  const task = await taskService.createTask(req.body as CreateTaskInput)
  res.status(201).json({ task })
}

export async function listByProject(req: Request<{ projectId: string }>, res: Response) {
  const tasks = await taskService.getTasksByProject(req.params.projectId)
  res.json({ tasks })
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const task = await taskService.getTaskById(req.params.id)
  if (!task) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Task not found' } })
    return
  }
  res.json({ task })
}

export async function update(req: Request<{ id: string }>, res: Response) {
  const task = await taskService.updateTask(req.params.id, req.body as UpdateTaskInput)
  if (!task) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Task not found' } })
    return
  }
  res.json({ task })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const task = await taskService.deleteTask(req.params.id)
  if (!task) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Task not found' } })
    return
  }
  res.status(204).end()
}
