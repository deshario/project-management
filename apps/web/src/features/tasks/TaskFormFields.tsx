import { Select, SimpleGrid, TextInput, Textarea } from '@mantine/core'
import type { UseFormReturnType } from '@mantine/form'
import type { UserRef } from './api/types'
import type { TaskFormValues } from './taskForm'
import { PRIORITY_LABELS } from './taskLabels'

const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS).map(
  ([value, { label }]) => ({ value, label }),
)

interface TaskFormFieldsProps {
  form: UseFormReturnType<TaskFormValues>
  members: UserRef[]
}

export function TaskFormFields({ form, members }: TaskFormFieldsProps) {
  const memberOptions = members.map((member) => ({
    value: member.id,
    label: member.username,
  }))

  return (
    <>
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
    </>
  )
}
