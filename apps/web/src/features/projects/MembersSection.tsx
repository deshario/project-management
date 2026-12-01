import {
  ActionIcon,
  Avatar,
  Badge,
  Card,
  Divider,
  Group,
  Stack,
  Text,
  Title,
  Tooltip,
} from '@mantine/core'
import { UserMinus } from 'lucide-react'
import { useState } from 'react'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { AddMemberForm } from './AddMemberForm'
import { projectsApi } from './api/projectsApi'
import type { UserRef } from './api/types'

interface MembersSectionProps {
  projectId: string
  ownerId: string
  initialMembers: UserRef[]
  currentUserId: string
  canManage: boolean
}

export function MembersSection({
  projectId,
  ownerId,
  initialMembers,
  currentUserId,
  canManage,
}: MembersSectionProps) {
  const [members, setMembers] = useState(initialMembers)
  const [memberToRemove, setMemberToRemove] = useState<UserRef | null>(null)

  async function removeMember() {
    if (!memberToRemove) {
      return
    }

    const { project } = await projectsApi.removeMember(
      projectId,
      memberToRemove.id,
    )
    setMembers(project.members)
    setMemberToRemove(null)
  }

  return (
    <Card withBorder padding="lg">
      <Stack>
        <Title order={3} fz="md" fw={600}>
          Members ({members.length})
        </Title>
        {canManage && (
          <>
            <AddMemberForm projectId={projectId} onAdded={setMembers} />
            <Divider />
          </>
        )}
        <Stack gap="sm">
          {members.map((member) => (
            <Group key={member.id} gap="sm" wrap="nowrap">
              <Avatar name={member.username} color="initials" size="md" />
              <Text size="sm" fw={500} truncate>
                {member.username}
              </Text>
              {member.id === currentUserId && (
                <Text size="sm" c="dimmed">
                  (you)
                </Text>
              )}
              {member.id === ownerId && (
                <Badge variant="light" size="sm">
                  Owner
                </Badge>
              )}
              {canManage && member.id !== ownerId && (
                <Tooltip label="Remove member">
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    ml="auto"
                    aria-label={`Remove ${member.username}`}
                    onClick={() => setMemberToRemove(member)}
                  >
                    <UserMinus size={16} />
                  </ActionIcon>
                </Tooltip>
              )}
            </Group>
          ))}
        </Stack>
      </Stack>

      <ConfirmModal
        opened={memberToRemove !== null}
        title="Remove member"
        message={
          <>
            Remove <b>{memberToRemove?.username}</b> from this project?
          </>
        }
        confirmLabel="Remove"
        onConfirm={removeMember}
        onClose={() => setMemberToRemove(null)}
      />
    </Card>
  )
}
