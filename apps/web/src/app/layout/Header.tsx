import { Burger, Group, Text, ThemeIcon, UnstyledButton } from '@mantine/core'
import { Zap } from 'lucide-react'
import { Link } from 'react-router'
import { UserMenu } from '@features/auth/UserMenu'
import { ColorSchemeToggle } from '@shared/components/ColorSchemeToggle'

interface HeaderProps {
  mobileOpened: boolean
  onToggleMobile: () => void
}

export function Header({ mobileOpened, onToggleMobile }: HeaderProps) {
  return (
    <Group h="100%" px="md" gap="sm" wrap="nowrap">
      <Burger
        opened={mobileOpened}
        onClick={onToggleMobile}
        hiddenFrom="sm"
        size="sm"
        aria-label="Toggle navigation"
      />
      <UnstyledButton component={Link} to="/projects">
        <Group gap="xs" wrap="nowrap">
          <ThemeIcon
            size="lg"
            radius="md"
            variant="gradient"
            gradient={{ from: 'blue', to: 'cyan', deg: 135 }}
          >
            <Zap size={18} fill="currentColor" />
          </ThemeIcon>
          <Text fw={600}>Project Management</Text>
        </Group>
      </UnstyledButton>

      <Group ml="auto" gap="sm" wrap="nowrap">
        <ColorSchemeToggle />
        <UserMenu />
      </Group>
    </Group>
  )
}
