import { Alert, Center, Loader, Stack, Text } from '@mantine/core'
import { CommentItem } from './CommentItem'
import { useTaskComments } from './useTaskComments'

interface CommentsPanelProps {
  taskId: string
}

export function CommentsPanel({ taskId }: CommentsPanelProps) {
  const { comments, error } = useTaskComments(taskId)

  if (error) {
    return <Alert color="red">{error}</Alert>
  }

  if (!comments) {
    return (
      <Center py="xl">
        <Loader size="sm" />
      </Center>
    )
  }

  if (comments.length === 0) {
    return (
      <Text c="dimmed" ta="center" py="xl">
        No comments yet.
      </Text>
    )
  }

  return (
    <Stack gap="md">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </Stack>
  )
}
