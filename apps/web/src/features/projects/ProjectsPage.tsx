import {
  Alert,
  Button,
  Card,
  Center,
  Group,
  Loader,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { projectsApi } from './api/projectsApi'
import type { ProjectListItem } from './api/types'
import { CreateProjectModal } from './CreateProjectModal'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; projects: ProjectListItem[] }

export function ProjectsPage() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)
  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])
  const [createOpened, createModal] = useDisclosure(false)

  function handleCreated() {
    createModal.close()
    // Refetch in the background: the list shows the owner's details,
    // which the create response doesn't include.
    setReloadKey((k) => k + 1)
  }

  useEffect(() => {
    let cancelled = false
    projectsApi
      .list()
      .then(({ projects }) => {
        if (!cancelled) setState({ status: 'ready', projects })
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setState({
            status: 'error',
            message: err instanceof Error ? err.message : String(err),
          })
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return (
    <Stack>
      <title>Projects · Project Management</title>
      <Group justify="space-between">
        <Title order={2}>Projects</Title>
        <Button leftSection={<Plus size={16} />} onClick={createModal.open}>
          New project
        </Button>
      </Group>
      <ProjectsContent state={state} onRetry={retry} />
      <CreateProjectModal
        opened={createOpened}
        onClose={createModal.close}
        onCreated={handleCreated}
      />
    </Stack>
  )
}

function ProjectsContent({
  state,
  onRetry,
}: {
  state: State
  onRetry: () => void
}) {
  if (state.status === 'loading') {
    return (
      <Center py="xl">
        <Loader aria-label="Loading projects" />
      </Center>
    )
  }

  if (state.status === 'error') {
    return (
      <Alert color="red" title="Couldn't load projects">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{state.message}</Text>
          <Button size="xs" variant="light" color="red" onClick={onRetry}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }

  if (state.projects.length === 0) {
    return (
      <Text c="dimmed" py="xl" ta="center">
        You don't have any projects yet.
      </Text>
    )
  }

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
      {state.projects.map((project) => (
        <Card
          key={project.id}
          withBorder
          padding="md"
          component={Link}
          to={`/projects/${project.id}/board`}
        >
          <Text fw={600} truncate>
            {project.name}
          </Text>
          <Text size="sm" c="dimmed" lineClamp={2} mih="2lh">
            {project.description || 'No description'}
          </Text>
          <Text size="xs" c="dimmed" mt="sm">
            Owner: {project.owner.username}
          </Text>
        </Card>
      ))}
    </SimpleGrid>
  )
}
