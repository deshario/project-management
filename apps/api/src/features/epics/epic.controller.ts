import type { Request, Response } from 'express'
import type { BodyRequest } from '../../types/http.js'
import { sendEpicNotFound } from './epic.errors.js'
import type { CreateEpicInput, UpdateEpicInput } from './epic.schema.js'
import * as epicService from './epic.service.js'

type EpicParams = { id: string; epicId: string }

export async function listByProject(
  req: Request<{ id: string }>,
  res: Response,
) {
  const epics = await epicService.getEpicsByProject(req.params.id)
  res.json({ epics })
}

export async function create(
  req: BodyRequest<CreateEpicInput, { id: string }>,
  res: Response,
) {
  const epic = await epicService.createEpic(req.params.id, req.body)
  res.status(201).json({ epic })
}

export async function update(
  req: BodyRequest<UpdateEpicInput, EpicParams>,
  res: Response,
) {
  const epic = await epicService.updateEpic(
    req.params.id,
    req.params.epicId,
    req.body,
  )

  if (!epic) {
    sendEpicNotFound(res)

    return
  }

  res.json({ epic })
}

export async function remove(req: Request<EpicParams>, res: Response) {
  const epic = await epicService.deleteEpic(req.params.id, req.params.epicId)

  if (!epic) {
    sendEpicNotFound(res)

    return
  }

  res.status(204).end()
}
