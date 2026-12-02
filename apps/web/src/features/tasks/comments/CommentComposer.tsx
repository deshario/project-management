import { Alert, Button, Group, Stack, Textarea } from '@mantine/core'
import { getHotkeyHandler } from '@mantine/hooks'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'

export const COMMENT_MAX_LENGTH = 2000

interface CommentComposerProps {
  onSubmit: (body: string) => Promise<void>
}

export function CommentComposer({ onSubmit }: CommentComposerProps) {
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const canSubmit = body.trim().length > 0 && !busy

  async function submit() {
    if (!canSubmit) {
      return
    }

    setBusy(true)
    setError(null)
    try {
      await onSubmit(body.trim())
      setBody('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack gap="xs">
      {error && <Alert color="red">{error}</Alert>}
      <Textarea
        aria-label="Add a comment"
        placeholder="Write a comment…"
        autosize
        minRows={2}
        maxRows={8}
        maxLength={COMMENT_MAX_LENGTH}
        value={body}
        onChange={(event) => setBody(event.currentTarget.value)}
        onKeyDown={getHotkeyHandler([['mod+Enter', submit]])}
      />
      <Group justify="flex-end">
        <Button size="xs" onClick={submit} disabled={!canSubmit} loading={busy}>
          Comment
        </Button>
      </Group>
    </Stack>
  )
}
