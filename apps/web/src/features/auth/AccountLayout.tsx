import { Card, Grid, NavLink, Stack, Title } from '@mantine/core'
import { KeyRound, UserRound, type LucideIcon } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router'

const sections: { label: string; icon: LucideIcon; to: string }[] = [
  { label: 'Profile', icon: UserRound, to: '/profile' },
  { label: 'Password', icon: KeyRound, to: '/profile/password' },
]

export function AccountLayout() {
  const { pathname } = useLocation()

  return (
    <Stack gap="lg">
      <Title order={2}>Account settings</Title>

      <Grid gap="lg" align="flex-start">
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Card withBorder radius="md" padding="xs" component="nav">
            {sections.map(({ label, icon: Icon, to }) => (
              <NavLink
                key={to}
                component={Link}
                to={to}
                label={label}
                leftSection={<Icon size={16} />}
                active={pathname === to}
                bdrs="sm"
              />
            ))}
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 9 }}>
          <Card withBorder radius="md" padding="lg">
            <Outlet />
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  )
}
