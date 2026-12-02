import type { Response } from 'express'

export function sendEpicNotFound(res: Response) {
  res
    .status(404)
    .json({ error: { code: 'EPIC_NOT_FOUND', message: 'Epic not found' } })
}
