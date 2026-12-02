import {
  Alert,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
import { tasksApi } from '../api/tasksApi'
import type { Sprint } from '../api/types'
import { toDueDate } from '../utils/taskForm'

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

function addDays(date: string, days: number) {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)

  return result.toISOString().slice(0, 10)
}

function initialValues(sprint: Sprint | null, isStarting: boolean) {
  const today = new Date().toISOString().slice(0, 10)
  const startDate = sprint?.startDate?.slice(0, 10) ?? (isStarting ? today : '')
  const endDate =
    sprint?.endDate?.slice(0, 10) ?? (isStarting ? addDays(startDate, 14) : '')

  return { name: sprint?.name ?? '', startDate, endDate }
}

interface SprintFormModalProps {
  projectId: string
  sprint: Sprint | null
  startTaskCount?: number
  onClose: () => void
  onSaved: (sprint: Sprint) => void
}

export function SprintFormModal({
  projectId,
  sprint,
  startTaskCount,
  onClose,
  onSaved,
}: SprintFormModalProps) {
  const isStarting = startTaskCount !== undefined
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<SprintFormValues>({
    mode: 'uncontrolled',
    initialValues: initialValues(sprint, isStarting),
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
      const { sprint: result } = isStarting
        ? await tasksApi.startSprint(projectId, saved.id)
        : { sprint: saved }
      onSaved(result)
    } catch (err) {
      setFormError(errorMessage(err))
      setSubmitting(false)
    }
  }

  const editTitle = sprint ? 'Edit sprint' : 'New sprint'
  const editLabel = sprint ? 'Save changes' : 'Create sprint'
  const title = isStarting ? 'Start sprint' : editTitle
  const submitLabel = isStarting ? 'Start sprint' : editLabel
  const taskWord = startTaskCount === 1 ? 'task' : 'tasks'

  return (
    <Modal opened onClose={() => !submitting && onClose()} title={title}>
      <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack>
          {formError && <Alert color="red">{formError}</Alert>}
          {isStarting && (
            <Text size="sm">
              <b>
                {startTaskCount} {taskWord}
              </b>{' '}
              will be added to the board.
            </Text>
          )}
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
