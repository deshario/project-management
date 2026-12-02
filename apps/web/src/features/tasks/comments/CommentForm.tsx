import { Alert, Button, Group, Stack, Textarea } from '@mantine/core'
import { getHotkeyHandler } from '@mantine/hooks'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'

const COMMENT_MAX_LENGTH = 2000

interface CommentFormProps {
  initialBody?: string
  submitLabel: string
  onSubmit: (body: string) => Promise<void>
  onCancel?: () => void
}

export function CommentForm({
  initialBody = '',
  submitLabel,
  onSubmit,
  onCancel,
}: CommentFormProps) {
  const [body, setBody] = useState(initialBody)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const trimmed = body.trim()
  const canSubmit = trimmed.length > 0 && trimmed !== initialBody && !busy

  async function submit() {
    if (!canSubmit) {
      return
    }

    setBusy(true)
    setError(null)
    try {
      await onSubmit(trimmed)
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
        aria-label={onCancel ? 'Edit comment' : 'Add a comment'}
        placeholder="Write a comment…"
        autosize
        autoFocus={Boolean(onCancel)}
        data-mantine-stop-propagation={onCancel ? true : undefined}
        minRows={2}
        maxRows={8}
        maxLength={COMMENT_MAX_LENGTH}
        value={body}
        onChange={(event) => setBody(event.currentTarget.value)}
        onKeyDown={getHotkeyHandler([
          ['mod+Enter', submit],
          ['Escape', () => !busy && onCancel?.()],
        ])}
      />
      <Group justify="flex-end" gap="xs">
        {onCancel && (
          <Button
            size="xs"
            variant="default"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </Button>
        )}
        <Button size="xs" onClick={submit} disabled={!canSubmit} loading={busy}>
          {submitLabel}
        </Button>
      </Group>
    </Stack>
  )
}
