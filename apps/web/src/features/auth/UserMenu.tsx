import { Avatar, Menu, Text, UnstyledButton } from '@mantine/core'
import { LogOut } from 'lucide-react'
import { useAuth } from './useAuth'

export function UserMenu() {
  const { user, logout } = useAuth()
  if (!user) return null

  return (
    <Menu position="bottom-end" width={220} withinPortal>
      <Menu.Target>
        <UnstyledButton aria-label="Open user menu">
          <Avatar name={user.username} color="initials" radius="xl" size="md" />
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>
          <Text size="sm" fw={600} c="var(--mantine-color-text)" truncate>
            {user.username}
          </Text>
          <Text size="xs" c="dimmed" truncate>
            {user.email}
          </Text>
        </Menu.Label>
        <Menu.Divider />
        <Menu.Item
          color="red"
          leftSection={<LogOut size={14} />}
          onClick={() => void logout()}
        >
          Log out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}
