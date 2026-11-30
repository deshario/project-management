import type { Request, Response } from 'express'
import type { CreateEpicInput, UpdateEpicInput } from './epic.schema.js'
import * as epicService from './epic.service.js'

export async function create(req: Request, res: Response) {
  const epic = await epicService.createEpic(req.body as CreateEpicInput)
  res.status(201).json({ epic })
}

export async function listByProject(req: Request<{ projectId: string }>, res: Response) {
  const epics = await epicService.getEpicsByProject(req.params.projectId)
  res.json({ epics })
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const epic = await epicService.getEpicById(req.params.id)
  if (!epic) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Epic not found' } })
    return
  }
  res.json({ epic })
}

export async function update(req: Request<{ id: string }>, res: Response) {
  const epic = await epicService.updateEpic(req.params.id, req.body as UpdateEpicInput)
  if (!epic) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Epic not found' } })
    return
  }
  res.json({ epic })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const epic = await epicService.deleteEpic(req.params.id)
  if (!epic) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Epic not found' } })
    return
  }
  res.status(204).end()
}
