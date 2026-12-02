import { Alert, Button, Group, Modal, Stack, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
import { tasksApi } from '../api/tasksApi'
import type { Epic } from '../api/types'

interface EpicFormModalProps {
  projectId: string
  epic: Epic | null
  onClose: () => void
  onSaved: (epic: Epic) => void
}

export function EpicFormModal({
  projectId,
  epic,
  onClose,
  onSaved,
}: EpicFormModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { name: epic?.name ?? '' },
    validate: {
      name: (value) => (value.trim() ? null : 'Epic name is required'),
    },
  })

  async function handleSubmit({ name }: { name: string }) {
    setSubmitting(true)
    setFormError(null)
    try {
      const { epic: saved } = epic
        ? await tasksApi.updateEpic(projectId, epic.id, name)
        : await tasksApi.createEpic(projectId, name)
      onSaved(saved)
    } catch (err) {
      setFormError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <Modal
      opened
      onClose={() => !submitting && onClose()}
      title={epic ? 'Rename epic' : 'New epic'}
    >
      <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack>
          {formError && <Alert color="red">{formError}</Alert>}
          <TextInput
            label="Name"
            withAsterisk
            data-autofocus
            maxLength={100}
            key={form.key('name')}
            {...form.getInputProps('name')}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {epic ? 'Save changes' : 'Create epic'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}
