import { Alert, Button, Group, Modal, Stack } from '@mantine/core'
import { useForm } from '@mantine/form'
import { Kanban, Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { tasksApi } from './api/tasksApi'
import type { Task, UserRef } from './api/types'
import {
  taskFormValidation,
  toDueDate,
  toTaskFormValues,
  type TaskFormValues,
} from './taskForm'
import { TaskFormFields } from './TaskFormFields'

interface TaskDetailsModalProps {
  task: Task
  members: UserRef[]
  onClose: () => void
  onSaved: (changes: Partial<Task>) => void
  onDeleted: () => void
  firstListId: string | null
  onMoved: () => void
}

export function TaskDetailsModal({
  task,
  members,
  onClose,
  onSaved,
  onDeleted,
  firstListId,
  onMoved,
}: TaskDetailsModalProps) {
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const form = useForm<TaskFormValues>({
    mode: 'uncontrolled',
    initialValues: toTaskFormValues(task),
    validate: taskFormValidation,
  })

  async function handleSubmit(values: TaskFormValues) {
    setSaving(true)
    setFormError(null)
    try {
      const { task: saved } = await tasksApi.update(task.id, {
        ...values,
        dueDate: toDueDate(values.dueDate),
      })
      onSaved({
        title: saved.title,
        description: saved.description,
        priority: saved.priority,
        assignee: saved.assignee,
        dueDate: saved.dueDate,
      })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  const isOnBoard = task.list !== null
  const moveTarget = isOnBoard ? null : firstListId

  async function moveTask() {
    setSaving(true)
    setFormError(null)
    try {
      await tasksApi.move(task.id, { list: moveTarget })
      onMoved()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err))
      setSaving(false)
    }
  }

  async function deleteTask() {
    await tasksApi.remove(task.id)
    onDeleted()
  }

  return (
    <>
      <Modal
        opened={!confirmingDelete}
        onClose={() => !saving && onClose()}
        title="Task details"
        size="lg"
      >
        <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
          <Stack>
            {formError && <Alert color="red">{formError}</Alert>}
            <TaskFormFields form={form} members={members} />
            <Group justify="space-between">
              <Group gap="xs">
                <Button
                  variant="subtle"
                  color="red"
                  leftSection={<Trash2 size={16} />}
                  onClick={() => setConfirmingDelete(true)}
                  disabled={saving}
                >
                  Delete task
                </Button>
                {(isOnBoard || firstListId) && (
                  <Button
                    variant="subtle"
                    leftSection={
                      isOnBoard ? <Undo2 size={16} /> : <Kanban size={16} />
                    }
                    onClick={moveTask}
                    disabled={saving}
                  >
                    {isOnBoard ? 'Move to backlog' : 'Move to board'}
                  </Button>
                )}
              </Group>
              <Group gap="sm">
                <Button variant="default" onClick={onClose} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" loading={saving}>
                  Save changes
                </Button>
              </Group>
            </Group>
          </Stack>
        </form>
      </Modal>

      <ConfirmModal
        opened={confirmingDelete}
        title="Delete task"
        message={
          <>
            Delete <b>{task.title}</b>? This can't be undone.
          </>
        }
        confirmLabel="Delete task"
        onConfirm={deleteTask}
        onClose={() => setConfirmingDelete(false)}
      />
    </>
  )
}
