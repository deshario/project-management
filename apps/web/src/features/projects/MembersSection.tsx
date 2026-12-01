import {
  Avatar,
  Badge,
  Card,
  Divider,
  Group,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { useState } from 'react'
import { AddMemberForm } from './AddMemberForm'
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
            </Group>
          ))}
        </Stack>
      </Stack>
    </Card>
  )
}
