import { ActionIcon, Menu } from '@mantine/core'
import { Ellipsis, Pencil, Trash2 } from 'lucide-react'
import type { Sprint } from '../api/types'

export function SprintMenu({
  sprint,
  onEdit,
  onDelete,
}: {
  sprint: Sprint
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          color="gray"
          aria-label={`${sprint.name} options`}
        >
          <Ellipsis size={16} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<Pencil size={14} />} onClick={onEdit}>
          Edit sprint
        </Menu.Item>
        <Menu.Item
          color="red"
          leftSection={<Trash2 size={14} />}
          disabled={sprint.status !== 'planning'}
          onClick={onDelete}
        >
          Delete sprint
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}
