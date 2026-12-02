import { Avatar, Group, Stack, Text, Tooltip } from '@mantine/core'
import { formatRelativeTime } from '../utils/dateFormat'
import type { Comment } from './types'

const fullDateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

interface CommentItemProps {
  comment: Comment
}

export function CommentItem({ comment }: CommentItemProps) {
  const createdAt = new Date(comment.createdAt)
  const edited = comment.updatedAt !== comment.createdAt

  return (
    <Group align="flex-start" gap="sm" wrap="nowrap">
      <Avatar name={comment.author.username} color="initials" size={32} />
      <Stack gap={2} miw={0} style={{ flex: 1 }}>
        <Group gap="xs">
          <Text size="sm" fw={600}>
            {comment.author.username}
          </Text>
          <Tooltip label={fullDateFormat.format(createdAt)}>
            <Text size="xs" c="dimmed">
              {formatRelativeTime(createdAt)}
            </Text>
          </Tooltip>
          {edited && (
            <Text size="xs" c="dimmed">
              (edited)
            </Text>
          )}
        </Group>
        <Text
          size="sm"
          style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
        >
          {comment.body}
        </Text>
      </Stack>
    </Group>
  )
}
