import { Alert, Center, Loader, Stack, Text } from '@mantine/core'
import { useEffect, useRef, useState } from 'react'
import { useCurrentUser } from '@shared/auth/useCurrentUser'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { CommentForm } from './CommentForm'
import { CommentItem } from './CommentItem'
import { commentsApi } from './commentsApi'
import type { Comment } from './types'
import classes from './CommentsPanel.module.css'
import { useTaskComments } from './useTaskComments'

interface CommentsPanelProps {
  taskId: string
  onConfirmingChange: (confirming: boolean) => void
}

export function CommentsPanel({
  taskId,
  onConfirmingChange,
}: CommentsPanelProps) {
  const currentUser = useCurrentUser()
  const { comments, setComments, error } = useTaskComments(taskId)
  const [deleting, setDeleting] = useState<Comment | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const scrollToEnd = useRef(false)

  useEffect(() => {
    if (scrollToEnd.current) {
      scrollToEnd.current = false
      endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
    }
  }, [comments])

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
    scrollToEnd.current = true
    setComments((current) => [...(current ?? []), comment])
  }

  async function editComment(id: string, body: string) {
    const { comment } = await commentsApi.update(id, body)
    setComments((current) =>
      (current ?? []).map((c) => (c.id === id ? comment : c)),
    )
  }

  function confirmDelete(comment: Comment | null) {
    setDeleting(comment)
    onConfirmingChange(comment !== null)
  }

  async function deleteComment() {
    if (!deleting) {
      return
    }

    await commentsApi.remove(deleting.id)
    setComments((current) =>
      (current ?? []).filter((c) => c.id !== deleting.id),
    )
    confirmDelete(null)
  }

  return (
    <>
      <Stack gap="md" className={classes.root}>
        {comments.length === 0 ? (
          <Text c="dimmed" ta="center" py="md" className={classes.list}>
            No comments yet.
          </Text>
        ) : (
          <Stack gap="md" className={classes.list}>
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                isOwn={comment.author.id === currentUser.id}
                onEdit={(body) => editComment(comment.id, body)}
                onDelete={() => confirmDelete(comment)}
              />
            ))}
          </Stack>
        )}
        <div className={classes.form}>
          <CommentForm submitLabel="Comment" onSubmit={addComment} />
        </div>

        <ConfirmModal
          opened={deleting !== null}
          title="Delete comment"
          message="Delete this comment? This can't be undone."
          confirmLabel="Delete comment"
          onConfirm={deleteComment}
          onClose={() => confirmDelete(null)}
        />
      </Stack>
      <div ref={endRef} />
    </>
  )
}
