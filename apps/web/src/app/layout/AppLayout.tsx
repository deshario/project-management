import { AppShell } from '@mantine/core'
import { useDisclosure, useMediaQuery } from '@mantine/hooks'
import { Outlet } from 'react-router'
import classes from './AppLayout.module.css'
import { Header } from './Header'
import { Navbar } from './Navbar'

export function AppLayout() {
  const [mobileOpened, { toggle, close }] = useDisclosure(false)
  // Desktop: collapse the sidebar to icons only.
  const [collapsedSetting, { toggle: toggleCollapsed }] = useDisclosure(false)
  const isDesktop = useMediaQuery('(min-width: 48em)')
  const collapsed = collapsedSetting && isDesktop

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{
        width: collapsed ? 64 : 240,
        breakpoint: 'sm',
        collapsed: { mobile: !mobileOpened },
      }}
      padding="md"
    >
      <AppShell.Header>
        <Header mobileOpened={mobileOpened} onToggleMobile={toggle} />
      </AppShell.Header>

      <AppShell.Navbar>
        <Navbar
          onNavigate={close}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
        />
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
