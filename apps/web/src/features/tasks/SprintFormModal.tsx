import { Alert, Button, Group, Modal, Stack, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
import { tasksApi } from './api/tasksApi'
import type { Sprint } from './api/types'
import { toDueDate } from './taskForm'

interface SprintFormValues {
  name: string
  startDate: string
  endDate: string
}

function validateSprintName(value: string) {
  const name = value.trim()

  if (!name) {
    return 'Sprint name is required'
  }

  if (name.length > 100) {
    return 'Name must be at most 100 characters'
  }

  return null
}

function validateEndDate(value: string, values: SprintFormValues) {
  if (value && values.startDate && value < values.startDate) {
    return "End date can't be before the start date"
  }

  return null
}

interface SprintFormModalProps {
  projectId: string
  sprint: Sprint | null
  onClose: () => void
  onSaved: (sprint: Sprint) => void
}

export function SprintFormModal({
  projectId,
  sprint,
  onClose,
  onSaved,
}: SprintFormModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<SprintFormValues>({
    mode: 'uncontrolled',
    initialValues: {
      name: sprint?.name ?? '',
      startDate: sprint?.startDate?.slice(0, 10) ?? '',
      endDate: sprint?.endDate?.slice(0, 10) ?? '',
    },
    validate: { name: validateSprintName, endDate: validateEndDate },
  })

  async function handleSubmit(values: SprintFormValues) {
    setSubmitting(true)
    setFormError(null)
    const input = {
      name: values.name,
      startDate: toDueDate(values.startDate),
      endDate: toDueDate(values.endDate),
    }
    try {
      const { sprint: saved } = sprint
        ? await tasksApi.updateSprint(projectId, sprint.id, input)
        : await tasksApi.createSprint(projectId, input)
      onSaved(saved)
    } catch (err) {
      setFormError(errorMessage(err))
      setSubmitting(false)
    }
  }

  const title = sprint ? 'Edit sprint' : 'New sprint'
  const submitLabel = sprint ? 'Save changes' : 'Create sprint'

  return (
    <Modal opened onClose={() => !submitting && onClose()} title={title}>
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
          <Group grow>
            <TextInput
              label="Start date"
              type="date"
              key={form.key('startDate')}
              {...form.getInputProps('startDate')}
            />
            <TextInput
              label="End date"
              type="date"
              key={form.key('endDate')}
              {...form.getInputProps('endDate')}
            />
          </Group>
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {submitLabel}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}
