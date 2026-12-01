import type { Request } from 'express'

/** Request with a typed body. Params default to none; pass them as the second argument. */
export type BodyRequest<Body, Params = Record<string, string>> = Request<
  Params,
  unknown,
  Body
>
