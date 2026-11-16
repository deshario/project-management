import { Button, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <Stack align="center" justify="center" mih="60vh" gap="sm">
      <Title order={2}>Page not found</Title>
      <Text c="dimmed">This page doesn't exist.</Text>
      <Button component={Link} to="/projects" variant="default">
        Back to projects
      </Button>
    </Stack>
  )
}
