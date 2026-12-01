import {
  Alert,
  Button,
  Group,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  TextInput,
  Textarea,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { tasksApi } from './api/tasksApi'
import type { TaskPriority, UserRef } from './api/types'
import { PRIORITY_LABELS } from './taskLabels'
import { validateTaskDescription, validateTaskTitle } from './validation'

interface FormValues {
  title: string
  description: string
  priority: TaskPriority
  assignee: string | null
  dueDate: string
}

const INITIAL_VALUES: FormValues = {
  title: '',
  description: '',
  priority: 'medium',
  assignee: null,
  dueDate: '',
}

const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS).map(
  ([value, { label }]) => ({ value, label }),
)

interface CreateTaskModalProps {
  projectId: string
  members: UserRef[]
  opened: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateTaskModal({
  projectId,
  members,
  opened,
  onClose,
  onCreated,
}: CreateTaskModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<FormValues>({
    mode: 'uncontrolled',
    initialValues: INITIAL_VALUES,
    validate: {
      title: validateTaskTitle,
      description: validateTaskDescription,
    },
  })

  const memberOptions = members.map((member) => ({
    value: member.id,
    label: member.username,
  }))

  function handleClose() {
    if (submitting) {
      return
    }

    form.reset()
    setFormError(null)
    onClose()
  }

  async function handleSubmit(values: FormValues) {
    setSubmitting(true)
    setFormError(null)
    try {
      await tasksApi.create({
        project: projectId,
        title: values.title,
        description: values.description,
        priority: values.priority,
        assignee: values.assignee ?? undefined,
        dueDate: values.dueDate
          ? new Date(values.dueDate).toISOString()
          : undefined,
      })
      form.reset()
      onCreated()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal opened={opened} onClose={handleClose} title="New task" size="lg">
      <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack>
          {formError && <Alert color="red">{formError}</Alert>}
          <TextInput
            label="Title"
            withAsterisk
            data-autofocus
            maxLength={200}
            key={form.key('title')}
            {...form.getInputProps('title')}
          />
          <Textarea
            label="Description"
            autosize
            minRows={3}
            maxLength={2000}
            key={form.key('description')}
            {...form.getInputProps('description')}
          />
          <SimpleGrid cols={{ base: 1, sm: 3 }}>
            <Select
              label="Priority"
              data={PRIORITY_OPTIONS}
              allowDeselect={false}
              key={form.key('priority')}
              {...form.getInputProps('priority')}
            />
            <Select
              label="Assignee"
              placeholder="Unassigned"
              data={memberOptions}
              clearable
              key={form.key('assignee')}
              {...form.getInputProps('assignee')}
            />
            <TextInput
              label="Due date"
              type="date"
              key={form.key('dueDate')}
              {...form.getInputProps('dueDate')}
            />
          </SimpleGrid>
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create task
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}
