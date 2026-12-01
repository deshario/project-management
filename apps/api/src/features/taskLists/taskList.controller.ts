import type { Request, Response } from 'express'
import type { BodyRequest } from '../../types/http.js'
import { TaskListErrorCode, sendTaskListError } from './taskList.errors.js'
import type {
  CreateTaskListInput,
  UpdateTaskListInput,
} from './taskList.schema.js'
import * as taskListService from './taskList.service.js'

type ListParams = { id: string; listId: string }

export async function list(req: Request<{ id: string }>, res: Response) {
  const lists = await taskListService.getTaskLists(req.params.id)
  res.json({ lists })
}

export async function create(
  req: BodyRequest<CreateTaskListInput, { id: string }>,
  res: Response,
) {
  const list = await taskListService.createTaskList(
    req.params.id,
    req.body.name,
  )
  res.status(201).json({ list })
}

export async function update(
  req: BodyRequest<UpdateTaskListInput, ListParams>,
  res: Response,
) {
  const list = await taskListService.updateTaskList(
    req.params.id,
    req.params.listId,
    req.body,
  )

  if (!list) {
    sendTaskListError(res, TaskListErrorCode.LIST_NOT_FOUND)

    return
  }

  res.json({ list })
}

export async function remove(req: Request<ListParams>, res: Response) {
  const result = await taskListService.deleteTaskList(
    req.params.id,
    req.params.listId,
  )

  if (!result.ok) {
    sendTaskListError(res, result.reason)

    return
  }

  res.status(204).end()
}
