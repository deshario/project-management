import { Badge, Card, Group, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'

export function ProjectsPage() {
  return (
    <Stack>
      <Title order={2}>Projects</Title>

      <Card
        withBorder
        padding="sm"
        maw={320}
        component={Link}
        to="/projects/p1/board"
      >
        <Group justify="space-between">
          <Text fw={600}>Project 1</Text>
          <Badge variant="light" color="green">
            Active
          </Badge>
        </Group>
      </Card>
    </Stack>
  )
}
