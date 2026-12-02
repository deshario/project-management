import { ActionIcon, Badge, Group, Menu, Text, TextInput } from '@mantine/core'
import {
  ArrowLeft,
  ArrowRight,
  Ellipsis,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import type { TaskList } from '../api/types'

interface ListHeaderProps {
  list: TaskList
  taskCount: number
  canManage: boolean
  canMoveLeft: boolean
  canMoveRight: boolean
  canDelete: boolean
  onRename: (name: string) => void
  onMove: (direction: -1 | 1) => void
  onDelete: () => void
  onAddTask: () => void
}

export function ListHeader({
  list,
  taskCount,
  canManage,
  canMoveLeft,
  canMoveRight,
  canDelete,
  onRename,
  onMove,
  onDelete,
  onAddTask,
}: ListHeaderProps) {
  const [isRenaming, setIsRenaming] = useState(false)

  function finishRename(value: string) {
    setIsRenaming(false)
    const name = value.trim()

    if (name && name !== list.name) {
      onRename(name)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      finishRename(event.currentTarget.value)
    }

    if (event.key === 'Escape') {
      setIsRenaming(false)
    }
  }

  if (isRenaming) {
    return (
      <TextInput
        size="xs"
        maxLength={50}
        defaultValue={list.name}
        aria-label="List name"
        autoFocus
        onKeyDown={handleKeyDown}
        onBlur={(event) => finishRename(event.currentTarget.value)}
      />
    )
  }

  return (
    <Group justify="space-between" wrap="nowrap" gap="xs">
      <Group gap="xs" wrap="nowrap" miw={0}>
        <Text size="sm" fw={600} truncate>
          {list.name}
        </Text>
        <Badge size="sm" variant="light" color="gray" style={{ flexShrink: 0 }}>
          {taskCount}
        </Badge>
      </Group>
      <Group gap={4} wrap="nowrap">
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          aria-label={`Add task to ${list.name}`}
          onClick={onAddTask}
        >
          <Plus size={16} />
        </ActionIcon>
        {canManage && (
          <Menu position="bottom-end" withinPortal>
            <Menu.Target>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                aria-label={`${list.name} options`}
              >
                <Ellipsis size={16} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item
                leftSection={<Pencil size={14} />}
                onClick={() => setIsRenaming(true)}
              >
                Rename
              </Menu.Item>
              <Menu.Item
                leftSection={<ArrowLeft size={14} />}
                disabled={!canMoveLeft}
                onClick={() => onMove(-1)}
              >
                Move left
              </Menu.Item>
              <Menu.Item
                leftSection={<ArrowRight size={14} />}
                disabled={!canMoveRight}
                onClick={() => onMove(1)}
              >
                Move right
              </Menu.Item>
              <Menu.Divider />
              <Menu.Item
                color="red"
                leftSection={<Trash2 size={14} />}
                disabled={!canDelete}
                onClick={onDelete}
              >
                Delete
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        )}
      </Group>
    </Group>
  )
}
