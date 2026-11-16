import { Button, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'

export function ErrorPage() {
  return (
    <Stack align="center" justify="center" mih="60vh" gap="sm">
      <Title order={2}>Something went wrong</Title>
      <Text c="dimmed">An unexpected error occurred on this page.</Text>
      <Button component={Link} to="/projects" variant="default">
        Back to projects
      </Button>
    </Stack>
  )
}
