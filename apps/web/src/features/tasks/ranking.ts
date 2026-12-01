import { generateKeyBetween } from 'fractional-indexing'
import type { Task } from './api/types'

export function byRank(a: Task, b: Task) {
  if (a.rank === b.rank) {
    return 0
  }

  return a.rank < b.rank ? -1 : 1
}

export function rankBetween(before: Task | undefined, after: Task | undefined) {
  return generateKeyBetween(before?.rank ?? null, after?.rank ?? null)
}
