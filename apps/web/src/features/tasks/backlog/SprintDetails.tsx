import { Badge, Text } from '@mantine/core'
import type { Sprint } from '../api/types'
import { mediumDateFormat } from '../utils/dateFormat'

export function SprintDetails({ sprint }: { sprint: Sprint }) {
  const dates = [sprint.startDate, sprint.endDate]
    .map((date) => (date ? mediumDateFormat.format(new Date(date)) : '…'))
    .join(' – ')
  const hasDates = sprint.startDate !== null || sprint.endDate !== null

  return (
    <>
      {sprint.status === 'active' && (
        <Badge size="sm" variant="light" color="teal">
          Active
        </Badge>
      )}
      {hasDates && (
        <Text size="sm" c="dimmed">
          {dates}
        </Text>
      )}
    </>
  )
}
