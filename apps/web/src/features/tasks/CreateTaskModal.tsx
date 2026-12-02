import { Alert, Button, Group, Modal, Stack, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
import { tasksApi } from './api/tasksApi'
import type { UserRef } from './api/types'
import {
  EMPTY_TASK_FORM,
  taskFormValidation,
  toDueDate,
  type TaskFormValues,
} from './utils/taskForm'
import { TaskFormFields } from './TaskFormFields'

interface CreateTaskModalProps {
  projectId: string
  listId?: string
  sprintId?: string
  members: UserRef[]
  opened: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateTaskModal({
  projectId,
  listId,
  sprintId,
  members,
  opened,
  onClose,
  onCreated,
}: CreateTaskModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<TaskFormValues>({
    mode: 'uncontrolled',
    initialValues: EMPTY_TASK_FORM,
    validate: taskFormValidation,
  })

  function handleClose() {
    if (submitting) {
      return
    }

    form.reset()
    setFormError(null)
    onClose()
  }

  async function handleSubmit(values: TaskFormValues) {
    setSubmitting(true)
    setFormError(null)
    try {
      await tasksApi.create({
        project: projectId,
        list: listId,
        sprint: sprintId,
        title: values.title,
        description: values.description,
        priority: values.priority,
        assignee: values.assignee ?? undefined,
        epic: values.epic ?? undefined,
        dueDate: toDueDate(values.dueDate) ?? undefined,
      })
      form.reset()
      onCreated()
    } catch (err) {
      setFormError(errorMessage(err))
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
          <TaskFormFields form={form} members={members} />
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
