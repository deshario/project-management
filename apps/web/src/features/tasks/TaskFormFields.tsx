import { Select, Stack, TextInput, Textarea } from '@mantine/core'
import type { UseFormReturnType } from '@mantine/form'
import { useParams } from 'react-router'
import type { UserRef } from './api/types'
import { useProjectEpics } from './useProjectEpics'
import type { TaskFormValues } from './utils/taskForm'
import { PRIORITY_LABELS } from './utils/taskLabels'

const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS).map(
  ([value, { label }]) => ({ value, label }),
)

interface TaskFormFieldsProps {
  form: UseFormReturnType<TaskFormValues>
  members: UserRef[]
}

export function TaskFormFields({ form, members }: TaskFormFieldsProps) {
  const { projectId = '' } = useParams()
  const { epics } = useProjectEpics(projectId)
  const memberOptions = members.map((member) => ({
    value: member.id,
    label: member.username,
  }))

  return (
    <Stack>
      <Textarea
        label="Description"
        autosize
        minRows={3}
        maxLength={2000}
        key={form.key('description')}
        {...form.getInputProps('description')}
      />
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
      <Select
        label="Epic"
        placeholder="No epic"
        data={epics.map(({ id, name }) => ({ value: id, label: name }))}
        clearable
        key={form.key('epic')}
        {...form.getInputProps('epic')}
      />
      <TextInput
        label="Due date"
        type="date"
        key={form.key('dueDate')}
        {...form.getInputProps('dueDate')}
      />
    </Stack>
  )
}
