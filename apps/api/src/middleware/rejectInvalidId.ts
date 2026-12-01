import type { RequestParamHandler, Response } from 'express'
import { isObjectIdOrHexString } from 'mongoose'

export function rejectInvalidId(
  onInvalid: (res: Response) => void,
): RequestParamHandler {
  return (_req, res, next, value: string) => {
    if (!isObjectIdOrHexString(value)) {
      onInvalid(res)

      return
    }

    next()
  }
}
