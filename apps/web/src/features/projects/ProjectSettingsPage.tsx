import {
  Alert,
  Anchor,
  Avatar,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useDisclosure } from '@mantine/hooks'
import { CircleCheck } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { projectsApi } from './api/projectsApi'
import type { CreateProjectInput, ProjectDetail, UserRef } from './api/types'
import { MembersSection } from './MembersSection'
import { useProject } from './useProject'
import { validateProjectDescription, validateProjectName } from './validation'

export function ProjectSettingsPage({
  currentUserId,
}: {
  currentUserId: string
}) {
  const { projectId = '' } = useParams()

  return (
    <ProjectSettings
      key={projectId}
      projectId={projectId}
      currentUserId={currentUserId}
    />
  )
}

function ProjectSettings({
  projectId,
  currentUserId,
}: {
  projectId: string
  currentUserId: string
}) {
  const state = useProject(projectId)

  if (state.status === 'loading') {
    return (
      <Center py="xl">
        <Loader aria-label="Loading project" />
      </Center>
    )
  }

  if (state.status === 'not-found') {
    return (
      <Stack align="flex-start">
        <Title order={2}>Project not found</Title>
        <Text c="dimmed">
          It may have been deleted, or you're not a member of it.
        </Text>
        <Anchor component={Link} to="/projects">
          Back to projects
        </Anchor>
      </Stack>
    )
  }

  if (state.status === 'error') {
    return (
      <Alert color="red" title="Couldn't load project">
        {state.message}
      </Alert>
    )
  }

  return (
    <SettingsContent project={state.project} currentUserId={currentUserId} />
  )
}

function SettingsContent({
  project,
  currentUserId,
}: {
  project: ProjectDetail
  currentUserId: string
}) {
  const navigate = useNavigate()
  const [name, setName] = useState(project.name)
  const [confirmOpened, confirmModal] = useDisclosure(false)
  const isOwner = project.owner.id === currentUserId

  async function deleteProject() {
    await projectsApi.remove(project.id)
    navigate('/projects', { replace: true })
  }

  async function leaveProject() {
    await projectsApi.leave(project.id, currentUserId)
    navigate('/projects', { replace: true })
  }

  const dangerAction = isOwner
    ? {
        title: 'Delete project',
        action: 'Delete this project',
        description: "Permanently delete this project. This can't be undone.",
        confirmMessage: (
          <>
            Delete <b>{name}</b>? This can't be undone.
          </>
        ),
        onConfirm: deleteProject,
      }
    : {
        title: 'Leave project',
        action: 'Leave this project',
        description: "You'll lose access until the owner adds you again.",
        confirmMessage: (
          <>
            Leave <b>{name}</b>? You'll lose access until the owner adds you
            again.
          </>
        ),
        onConfirm: leaveProject,
      }

  return (
    <Stack gap="lg">
      <title>{`Settings · ${name} · Project Management`}</title>
      <Stack gap={6}>
        <Title order={2}>Project settings</Title>
        <OwnedBy owner={project.owner} />
      </Stack>

      <GeneralSection project={project} readOnly={!isOwner} onSaved={setName}>
        <MembersSection
          projectId={project.id}
          ownerId={project.owner.id}
          initialMembers={project.members}
          canManage={isOwner}
        />
      </GeneralSection>

      <DangerZone
        action={dangerAction.action}
        description={dangerAction.description}
        buttonLabel={dangerAction.title}
        onClick={confirmModal.open}
      />

      <ConfirmModal
        opened={confirmOpened}
        title={dangerAction.title}
        message={dangerAction.confirmMessage}
        confirmLabel={dangerAction.title}
        onConfirm={dangerAction.onConfirm}
        onClose={confirmModal.close}
      />
    </Stack>
  )
}

interface DangerZoneProps {
  action: string
  description: string
  buttonLabel: string
  onClick: () => void
}

function DangerZone({
  action,
  description,
  buttonLabel,
  onClick,
}: DangerZoneProps) {
  return (
    <Card
      withBorder
      padding="lg"
      style={{ borderColor: 'var(--mantine-color-red-filled)' }}
    >
      <Title order={3} fz="md" fw={600} c="red" mb="md">
        Danger zone
      </Title>
      <Group justify="space-between" wrap="nowrap" gap="md">
        <div>
          <Text size="sm" fw={500}>
            {action}
          </Text>
          <Text size="sm" c="dimmed">
            {description}
          </Text>
        </div>
        <Button
          color="red"
          variant="outline"
          onClick={onClick}
          style={{ flexShrink: 0 }}
        >
          {buttonLabel}
        </Button>
      </Group>
    </Card>
  )
}

function GeneralSection({
  project,
  readOnly,
  onSaved,
  children,
}: {
  project: ProjectDetail
  readOnly: boolean
  onSaved: (name: string) => void
  children: ReactNode
}) {
  const formId = useId()
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<
    { ok: true } | { ok: false; message: string } | null
  >(null)

  const form = useForm<CreateProjectInput>({
    mode: 'uncontrolled',
    initialValues: { name: project.name, description: project.description },
    validate: {
      name: validateProjectName,
      description: validateProjectDescription,
    },
  })

  async function handleSubmit(values: CreateProjectInput) {
    setSaving(true)
    setStatus(null)
    try {
      const { project: updated } = await projectsApi.update(project.id, values)
      form.setValues({ name: updated.name, description: updated.description })
      onSaved(updated.name)
      setStatus({ ok: true })
    } catch (err) {
      setStatus({
        ok: false,
        message: err instanceof Error ? err.message : String(err),
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card withBorder padding="lg">
      <Stack>
        <Title order={3} fz="md" fw={600}>
          General
        </Title>
        {readOnly && (
          <Text size="sm" c="dimmed">
            Only the project owner can change these settings.
          </Text>
        )}
        {status?.ok && (
          <Alert color="teal" icon={<CircleCheck size={16} />}>
            Changes saved
          </Alert>
        )}
        {status?.ok === false && <Alert color="red">{status.message}</Alert>}
        <form id={formId} onSubmit={form.onSubmit(handleSubmit)} noValidate>
          <Stack>
            <TextInput
              label="Name"
              withAsterisk={!readOnly}
              readOnly={readOnly}
              maxLength={100}
              key={form.key('name')}
              {...form.getInputProps('name')}
            />
            <Textarea
              label="Description"
              autosize
              minRows={3}
              readOnly={readOnly}
              maxLength={500}
              key={form.key('description')}
              {...form.getInputProps('description')}
            />
          </Stack>
        </form>
        {children}
        {!readOnly && (
          <Group justify="flex-end">
            <Button type="submit" form={formId} loading={saving}>
              Save changes
            </Button>
          </Group>
        )}
      </Stack>
    </Card>
  )
}

function OwnedBy({ owner }: { owner: UserRef }) {
  return (
    <Group gap={8} wrap="nowrap">
      <Text size="sm" c="dimmed">
        Owned by
      </Text>
      <Avatar name={owner.username} color="initials" size={22} />
      <Text size="sm" fw={500} truncate>
        {owner.username}
      </Text>
    </Group>
  )
}
