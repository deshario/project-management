import { ActionIcon, Button, Group, Paper, TextInput } from '@mantine/core'
import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'

export function AddListColumn({ onAdd }: { onAdd: (name: string) => void }) {
  const [isAdding, setIsAdding] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = new FormData(event.currentTarget).get('name')

    if (typeof name === 'string' && name.trim()) {
      onAdd(name.trim())
      setIsAdding(false)
    }
  }

  if (!isAdding) {
    return (
      <ActionIcon
        variant="default"
        size={48}
        radius="md"
        aria-label="Add list"
        style={{ flexShrink: 0 }}
        onClick={() => setIsAdding(true)}
      >
        <Plus size={20} />
      </ActionIcon>
    )
  }

  return (
    <Paper withBorder p="sm" radius="md" w={280} style={{ flexShrink: 0 }}>
      <form onSubmit={handleSubmit}>
        <TextInput
          name="name"
          size="xs"
          placeholder="List name"
          aria-label="New list name"
          maxLength={50}
          autoFocus
          mb="xs"
          onKeyDown={(event) => event.key === 'Escape' && setIsAdding(false)}
        />
        <Group gap="xs">
          <Button type="submit" size="xs">
            Add list
          </Button>
          <Button size="xs" variant="subtle" onClick={() => setIsAdding(false)}>
            Cancel
          </Button>
        </Group>
      </form>
    </Paper>
  )
}
