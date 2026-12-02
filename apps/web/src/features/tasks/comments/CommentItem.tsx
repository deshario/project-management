import { ActionIcon, Avatar, Group, Stack, Text, Tooltip } from '@mantine/core'
import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useCurrentUser } from '@shared/auth/useCurrentUser'
import { dateTimeFormat, formatRelativeTime } from '../utils/dateFormat'
import { CommentForm } from './CommentForm'
import type { Comment } from './types'

interface CommentItemProps {
  comment: Comment
  onEdit: (body: string) => Promise<void>
  onDelete: () => void
}

export function CommentItem({ comment, onEdit, onDelete }: CommentItemProps) {
  const currentUser = useCurrentUser()
  const [editing, setEditing] = useState(false)
  const isOwn = comment.author.id === currentUser.id
  const createdAt = new Date(comment.createdAt)
  const edited = comment.updatedAt !== comment.createdAt

  async function saveEdit(body: string) {
    await onEdit(body)
    setEditing(false)
  }

  return (
    <Group align="flex-start" gap="sm" wrap="nowrap">
      <Avatar name={comment.author.username} color="initials" size={32} />
      <Stack gap={2} miw={0} style={{ flex: 1 }}>
        <Group gap="xs" wrap="nowrap">
          <Text size="sm" fw={600}>
            {comment.author.username}
          </Text>
          <Tooltip label={dateTimeFormat.format(createdAt)}>
            <Text size="xs" c="dimmed">
              {formatRelativeTime(createdAt)}
            </Text>
          </Tooltip>
          {edited && (
            <Text size="xs" c="dimmed">
              (edited)
            </Text>
          )}
          {isOwn && !editing && (
            <Group gap={2} ml="auto" wrap="nowrap">
              <Tooltip label="Edit comment">
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="sm"
                  aria-label="Edit comment"
                  onClick={() => setEditing(true)}
                >
                  <Pencil size={14} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Delete comment">
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="sm"
                  aria-label="Delete comment"
                  onClick={onDelete}
                >
                  <Trash2 size={14} />
                </ActionIcon>
              </Tooltip>
            </Group>
          )}
        </Group>
        {editing ? (
          <CommentForm
            initialBody={comment.body}
            submitLabel="Save"
            onSubmit={saveEdit}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <Text
            size="sm"
            style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
          >
            {comment.body}
          </Text>
        )}
      </Stack>
    </Group>
  )
}
