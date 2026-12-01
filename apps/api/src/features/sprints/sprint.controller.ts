import type { Request, Response } from 'express'
import type { BodyRequest } from '../../types/http.js'
import type { CreateSprintInput, UpdateSprintInput } from './sprint.schema.js'
import * as sprintService from './sprint.service.js'

export async function create(
  req: BodyRequest<CreateSprintInput>,
  res: Response,
) {
  const sprint = await sprintService.createSprint(req.body)
  res.status(201).json({ sprint })
}

export async function listByProject(
  req: Request<{ projectId: string }>,
  res: Response,
) {
  const sprints = await sprintService.getSprintsByProject(req.params.projectId)
  res.json({ sprints })
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const sprint = await sprintService.getSprintById(req.params.id)
  if (!sprint) {
    res
      .status(404)
      .json({ error: { code: 'NOT_FOUND', message: 'Sprint not found' } })

    return
  }
  res.json({ sprint })
}

export async function update(
  req: BodyRequest<UpdateSprintInput, { id: string }>,
  res: Response,
) {
  const sprint = await sprintService.updateSprint(req.params.id, req.body)
  if (!sprint) {
    res
      .status(404)
      .json({ error: { code: 'NOT_FOUND', message: 'Sprint not found' } })

    return
  }
  res.json({ sprint })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const sprint = await sprintService.deleteSprint(req.params.id)
  if (!sprint) {
    res
      .status(404)
      .json({ error: { code: 'NOT_FOUND', message: 'Sprint not found' } })

    return
  }
  res.status(204).end()
}
