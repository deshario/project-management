import {
  Avatar,
  Badge,
  CloseButton,
  Group,
  Popover,
  Stack,
  Text,
} from '@mantine/core'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { AddMemberForm } from './AddMemberForm'
import { projectsApi } from './api/projectsApi'
import type { UserRef } from './api/types'

interface MembersSectionProps {
  projectId: string
  ownerId: string
  initialMembers: UserRef[]
  canManage: boolean
}

export function MembersSection({
  projectId,
  ownerId,
  initialMembers,
  canManage,
}: MembersSectionProps) {
  const [members, setMembers] = useState(initialMembers)
  const [memberToRemove, setMemberToRemove] = useState<UserRef | null>(null)
  const [addOpened, setAddOpened] = useState(false)

  function handleAdded(updatedMembers: UserRef[]) {
    setMembers(updatedMembers)
    setAddOpened(false)
  }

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
    <Stack gap="sm">
      <Text size="sm" fw={500}>
        Members ({members.length})
      </Text>
      <Group gap="xs">
        {members.map((member) => (
          <MemberBadge
            key={member.id}
            member={member}
            isOwner={member.id === ownerId}
            onRemove={
              canManage && member.id !== ownerId
                ? () => setMemberToRemove(member)
                : undefined
            }
          />
        ))}
        {canManage && (
          <Popover
            opened={addOpened}
            onChange={setAddOpened}
            position="bottom-start"
            width={340}
            trapFocus
            withArrow
            shadow="md"
          >
            <Popover.Target>
              <Badge
                component="button"
                type="button"
                size="xl"
                radius="xl"
                variant="outline"
                color="gray"
                tt="none"
                fw={500}
                fz="sm"
                leftSection={<Plus size={14} />}
                style={{ borderStyle: 'dashed', cursor: 'pointer' }}
                onClick={() => setAddOpened((opened) => !opened)}
              >
                Add member
              </Badge>
            </Popover.Target>
            <Popover.Dropdown>
              <AddMemberForm projectId={projectId} onAdded={handleAdded} />
            </Popover.Dropdown>
          </Popover>
        )}
      </Group>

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
    </Stack>
  )
}

interface MemberBadgeProps {
  member: UserRef
  isOwner: boolean
  onRemove?: () => void
}

function MemberBadge({ member, isOwner, onRemove }: MemberBadgeProps) {
  return (
    <Badge
      size="xl"
      radius="xl"
      variant={isOwner ? 'light' : 'default'}
      tt="none"
      fw={500}
      fz="sm"
      pl={4}
      pr={onRemove ? 4 : 'md'}
      leftSection={<Avatar name={member.username} color="initials" size={24} />}
      rightSection={
        onRemove && (
          <CloseButton
            size="sm"
            radius="xl"
            aria-label={`Remove ${member.username}`}
            onClick={onRemove}
          />
        )
      }
    >
      {member.username}
    </Badge>
  )
}
