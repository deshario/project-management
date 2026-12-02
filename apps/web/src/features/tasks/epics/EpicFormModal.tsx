import {
  Alert,
  Button,
  Group,
  Modal,
  Stack,
  TextInput,
  Textarea,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
import { tasksApi } from '../api/tasksApi'
import type { EpicInput, ProjectEpic } from '../api/types'

interface EpicFormModalProps {
  projectId: string
  epic: ProjectEpic | null
  onClose: () => void
  onSaved: (epic: ProjectEpic) => void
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
    initialValues: {
      name: epic?.name ?? '',
      description: epic?.description ?? '',
    },
    validate: {
      name: (value) => (value.trim() ? null : 'Epic name is required'),
    },
  })

  async function handleSubmit(values: EpicInput) {
    setSubmitting(true)
    setFormError(null)
    try {
      const { epic: saved } = epic
        ? await tasksApi.updateEpic(projectId, epic.id, values)
        : await tasksApi.createEpic(projectId, values)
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
      title={epic ? 'Edit epic' : 'New epic'}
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
          <Textarea
            label="Description"
            autosize
            minRows={3}
            maxLength={500}
            key={form.key('description')}
            {...form.getInputProps('description')}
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
