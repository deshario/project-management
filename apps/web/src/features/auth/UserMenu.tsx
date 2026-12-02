import { Avatar, Menu, Text, UnstyledButton } from '@mantine/core'
import { LogOut, UserRound } from 'lucide-react'
import { Link } from 'react-router'
import classes from './UserMenu.module.css'
import { useAuth } from '@shared/auth/useAuth'

export function UserMenu() {
  const { user, logout } = useAuth()
  if (!user) {
    return null
  }

  return (
    <Menu position="bottom-end" width={220} withinPortal>
      <Menu.Target>
        <UnstyledButton aria-label="Open user menu" className={classes.trigger}>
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
          component={Link}
          to="/profile"
          leftSection={<UserRound size={14} />}
        >
          Profile
        </Menu.Item>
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
