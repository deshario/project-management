import type { Request, Response } from 'express'
import type { BodyRequest } from '../../types/http.js'
import { TaskErrorCode, sendTaskError } from './task.errors.js'
import type { CreateTaskInput, UpdateTaskInput } from './task.schema.js'
import * as taskService from './task.service.js'

export async function create(req: BodyRequest<CreateTaskInput>, res: Response) {
  const result = await taskService.createTask(req.body)

  if (!result.ok) {
    sendTaskError(res, result.reason)

    return
  }

  res.status(201).json({ task: result.task })
}

export async function listByProject(
  req: Request<{ projectId: string }>,
  res: Response,
) {
  const tasks = await taskService.getTasksByProject(req.params.projectId)
  res.json({ tasks })
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const task = await taskService.getTaskById(req.params.id)

  if (!task) {
    sendTaskError(res, TaskErrorCode.TASK_NOT_FOUND)

    return
  }

  res.json({ task })
}

export async function update(
  req: BodyRequest<UpdateTaskInput, { id: string }>,
  res: Response,
) {
  const result = await taskService.updateTask(req.params.id, req.body)

  if (!result.ok) {
    sendTaskError(res, result.reason)

    return
  }

  res.json({ task: result.task })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const task = await taskService.deleteTask(req.params.id)

  if (!task) {
    sendTaskError(res, TaskErrorCode.TASK_NOT_FOUND)

    return
  }

  res.status(204).end()
}
