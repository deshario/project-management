import { Alert, Center, Loader, Stack, Text } from '@mantine/core'
import { CommentComposer } from './CommentComposer'
import { CommentItem } from './CommentItem'
import { commentsApi } from './commentsApi'
import { useTaskComments } from './useTaskComments'

interface CommentsPanelProps {
  taskId: string
}

export function CommentsPanel({ taskId }: CommentsPanelProps) {
  const { comments, setComments, error } = useTaskComments(taskId)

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

  async function addComment(body: string) {
    const { comment } = await commentsApi.create(taskId, body)
    setComments((current) => [...(current ?? []), comment])
  }

  return (
    <Stack gap="lg">
      {comments.length === 0 ? (
        <Text c="dimmed" ta="center" py="md">
          No comments yet.
        </Text>
      ) : (
        <Stack gap="md">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </Stack>
      )}
      <CommentComposer onSubmit={addComment} />
    </Stack>
  )
}
