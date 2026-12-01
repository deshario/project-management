import { Avatar, Badge, Card, Group, Stack, Text, Title } from '@mantine/core'
import type { UserRef } from './api/types'

interface MembersSectionProps {
  ownerId: string
  members: UserRef[]
  currentUserId: string
}

export function MembersSection({
  ownerId,
  members,
  currentUserId,
}: MembersSectionProps) {
  return (
    <Card withBorder padding="lg">
      <Stack>
        <Title order={3} fz="md" fw={600}>
          Members ({members.length})
        </Title>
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
