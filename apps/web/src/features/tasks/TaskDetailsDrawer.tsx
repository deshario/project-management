import {
  ActionIcon,
  Alert,
  Drawer,
  FocusTrap,
  Group,
  Tabs,
  TextInput,
  Tooltip,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useDebouncedCallback } from '@mantine/hooks'
import { CircleCheck, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { tasksApi } from './api/tasksApi'
import type { Task, UserRef } from './api/types'
import {
  taskFormValidation,
  toDueDate,
  toTaskFormValues,
  type TaskFormValues,
} from './utils/taskForm'
import classes from './TaskDetailsDrawer.module.css'
import { TaskFormFields } from './TaskFormFields'
import { CommentsPanel } from './comments/CommentsPanel'
import { toggleCompleted } from './utils/toggleCompleted'

interface TaskDetailsDrawerProps {
  task: Task
  members: UserRef[]
  onClose: () => void
  onSaved: (changes: Partial<Task>) => void
  onDeleted: () => void
}

export function TaskDetailsDrawer({
  task,
  members,
  onClose,
  onSaved,
  onDeleted,
}: TaskDetailsDrawerProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [tab, setTab] = useState('properties')
  const [confirmingCommentDelete, setConfirmingCommentDelete] = useState(false)

  const form = useForm<TaskFormValues>({
    mode: 'uncontrolled',
    initialValues: toTaskFormValues(task),
    validate: taskFormValidation,
    onValuesChange: (values) => saveChanges(values),
  })

  const saveChanges = useDebouncedCallback(
    async (values: TaskFormValues) => {
      if (form.validate().hasErrors) {
        return
      }

      setFormError(null)
      try {
        const { task: saved } = await tasksApi.update(task.id, {
          ...values,
          dueDate: toDueDate(values.dueDate),
        })
        onSaved(saved)
      } catch (err) {
        setFormError(errorMessage(err))
      }
    },
    { delay: 600, flushOnUnmount: true },
  )

  const isDone = task.completedAt !== null
  const doneLabel = isDone ? 'Mark as not done' : 'Mark as done'

  async function toggleDone() {
    setFormError(null)
    try {
      await toggleCompleted(task, (_taskId, changes) => onSaved(changes))
    } catch (err) {
      setFormError(errorMessage(err))
    }
  }

  async function deleteTask() {
    saveChanges.cancel()
    await tasksApi.remove(task.id)
    onDeleted()
  }

  return (
    <>
      <Drawer.Root
        opened
        onClose={() =>
          !confirmingDelete && !confirmingCommentDelete && onClose()
        }
        position="right"
        size="40%"
        classNames={{ content: classes.content, body: classes.body }}
      >
        <Drawer.Overlay />
        <Drawer.Content>
          <FocusTrap.InitialFocus />
          <Drawer.Header>
            <Group gap={0} wrap="nowrap" miw={0}>
              <Tooltip label={doneLabel}>
                <ActionIcon
                  variant="transparent"
                  color="gray"
                  size="lg"
                  aria-label={doneLabel}
                  aria-pressed={isDone}
                  onClick={toggleDone}
                >
                  <CircleCheck
                    size={18}
                    color={
                      isDone ? 'var(--mantine-color-teal-filled)' : undefined
                    }
                  />
                </ActionIcon>
              </Tooltip>
              <TextInput
                variant="unstyled"
                aria-label="Task title"
                placeholder="Task title"
                miw={0}
                classNames={{
                  wrapper: classes.titleWrapper,
                  input: classes.titleInput,
                  section: classes.titleSection,
                }}
                rightSection={
                  <Pencil size={16} color="var(--mantine-color-dimmed)" />
                }
                rightSectionWidth={30}
                rightSectionPointerEvents="none"
                maxLength={200}
                key={form.key('title')}
                {...form.getInputProps('title')}
              />
            </Group>
            <Group gap={4} wrap="nowrap" ml="sm">
              <Tooltip label="Delete task">
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="lg"
                  aria-label="Delete task"
                  onClick={() => setConfirmingDelete(true)}
                >
                  <Trash2 size={18} />
                </ActionIcon>
              </Tooltip>
              <Drawer.CloseButton size="lg" aria-label="Close task" />
            </Group>
          </Drawer.Header>
          <Drawer.Body>
            {formError && (
              <Alert color="red" mb="md">
                {formError}
              </Alert>
            )}
            <Tabs
              className={classes.tabs}
              value={tab}
              onChange={(value) => setTab(value ?? 'properties')}
            >
              <Tabs.List grow mb="md">
                <Tabs.Tab value="properties">Properties</Tabs.Tab>
                <Tabs.Tab value="comments">Comments</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="properties">
                <TaskFormFields form={form} members={members} />
              </Tabs.Panel>
              <Tabs.Panel value="comments" className={classes.commentsPanel}>
                {tab === 'comments' && (
                  <CommentsPanel
                    taskId={task.id}
                    onConfirmingChange={setConfirmingCommentDelete}
                  />
                )}
              </Tabs.Panel>
            </Tabs>
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>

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
