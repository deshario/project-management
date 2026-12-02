import { Badge } from '@mantine/core'
import type { Epic } from './api/types'

export function EpicBadge({ epic }: { epic: Epic }) {
  return (
    <Badge variant="light" color="violet" size="sm" tt="none" maw={160}>
      {epic.name}
    </Badge>
  )
}
