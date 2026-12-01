import { generateKeyBetween } from 'fractional-indexing'

interface Ranked {
  rank: string
}

export function byRank(a: Ranked, b: Ranked) {
  if (a.rank === b.rank) {
    return 0
  }

  return a.rank < b.rank ? -1 : 1
}

export function rankBetween(before?: Ranked, after?: Ranked) {
  return generateKeyBetween(before?.rank ?? null, after?.rank ?? null)
}
