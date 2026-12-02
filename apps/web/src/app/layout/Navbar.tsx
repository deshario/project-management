import {
  ActionIcon,
  Divider,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core'
import {
  generatePath,
  matchPath,
  NavLink as RouterLink,
  useLocation,
  useMatch,
} from 'react-router'
import { ChevronsLeft, ChevronsRight, type LucideIcon } from 'lucide-react'
import { pageIcons } from '@shared/pageIcons'

interface NavGroup {
  label?: string
  links: { label: string; icon: LucideIcon; to: string }[]
}

const appNav: NavGroup[] = [
  {
    links: [
      { label: 'Projects', icon: pageIcons.projects, to: '/projects' },
      { label: 'Settings', icon: pageIcons.settings, to: '/settings' },
    ],
  },
]

const projectNav: NavGroup[] = [
  {
    links: [
      {
        label: 'Board',
        icon: pageIcons.board,
        to: '/projects/:projectId/board',
      },
      {
        label: 'Backlog',
        icon: pageIcons.backlog,
        to: '/projects/:projectId/backlog',
      },
      {
        label: 'Epics',
        icon: pageIcons.epics,
        to: '/projects/:projectId/epics',
      },
    ],
  },
  {
    label: 'Project',
    links: [
      {
        label: 'Settings',
        icon: pageIcons.settings,
        to: '/projects/:projectId/settings',
      },
    ],
  },
]

interface NavbarProps {
  onNavigate: () => void
  collapsed: boolean
  onToggleCollapsed: () => void
}

export function Navbar({
  onNavigate,
  collapsed,
  onToggleCollapsed,
}: NavbarProps) {
  const { pathname } = useLocation()
  const match = useMatch('/projects/:projectId/*')
  const projectId = match?.params.projectId

  const groups = projectId ? projectNav : appNav

  return (
    <Stack h="100%" gap={0} p="sm">
      <ScrollArea flex={1}>
        {groups.map((group, i) => (
          <Stack key={group.label ?? i} gap={4}>
            {group.label &&
              (collapsed ? (
                <Divider my="xs" />
              ) : (
                <Text
                  size="xs"
                  fw={600}
                  c="dimmed"
                  tt="uppercase"
                  px="sm"
                  pt="md"
                  pb={4}
                >
                  {group.label}
                </Text>
              ))}
            {group.links.map(({ to: pattern, label, icon: Icon }) => {
              const to = generatePath(pattern, { projectId })

              return (
                <Tooltip
                  key={pattern}
                  label={label}
                  position="right"
                  disabled={!collapsed}
                >
                  <NavLink
                    component={RouterLink}
                    to={to}
                    label={collapsed ? undefined : label}
                    aria-label={label}
                    leftSection={<Icon size={16} />}
                    active={!!matchPath({ path: to, end: false }, pathname)}
                    onClick={onNavigate}
                    bdrs="sm"
                  />
                </Tooltip>
              )
            })}
          </Stack>
        ))}
      </ScrollArea>

      <ActionIcon
        variant="subtle"
        color="gray"
        visibleFrom="sm"
        onClick={onToggleCollapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
      </ActionIcon>
    </Stack>
  )
}
