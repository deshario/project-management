import type { Request, Response } from 'express'
import type { BodyRequest } from '../../types/http.js'
import { sendSprintError } from './sprint.errors.js'
import type { CreateSprintInput, UpdateSprintInput } from './sprint.schema.js'
import * as sprintService from './sprint.service.js'

type SprintParams = { id: string; sprintId: string }

export async function listByProject(
  req: Request<{ id: string }>,
  res: Response,
) {
  const sprints = await sprintService.getSprintsByProject(req.params.id)
  res.json({ sprints })
}

export async function create(
  req: BodyRequest<CreateSprintInput, { id: string }>,
  res: Response,
) {
  const result = await sprintService.createSprint(req.params.id, req.body)

  if (!result.ok) {
    sendSprintError(res, result.reason)

    return
  }

  res.status(201).json({ sprint: result.sprint })
}

export async function update(
  req: BodyRequest<UpdateSprintInput, SprintParams>,
  res: Response,
) {
  const result = await sprintService.updateSprint(
    req.params.id,
    req.params.sprintId,
    req.body,
  )

  if (!result.ok) {
    sendSprintError(res, result.reason)

    return
  }

  res.json({ sprint: result.sprint })
}

export async function remove(req: Request<SprintParams>, res: Response) {
  const result = await sprintService.deleteSprint(
    req.params.id,
    req.params.sprintId,
  )

  if (!result.ok) {
    sendSprintError(res, result.reason)

    return
  }

  res.status(204).end()
}

export async function start(req: Request<SprintParams>, res: Response) {
  const result = await sprintService.startSprint(
    req.params.id,
    req.params.sprintId,
  )

  if (!result.ok) {
    sendSprintError(res, result.reason)

    return
  }

  res.json({ sprint: result.sprint })
}

export async function complete(req: Request<SprintParams>, res: Response) {
  const result = await sprintService.completeSprint(
    req.params.id,
    req.params.sprintId,
  )

  if (!result.ok) {
    sendSprintError(res, result.reason)

    return
  }

  res.json({ sprint: result.sprint })
}
