import type { RequestParamHandler } from 'express'
import { isObjectIdOrHexString } from 'mongoose'

export function rejectInvalidId(
  code: string,
  message: string,
): RequestParamHandler {
  return (_req, res, next, value: string) => {
    if (!isObjectIdOrHexString(value)) {
      res.status(404).json({ error: { code, message } })
      return
    }
    next()
  }
}
