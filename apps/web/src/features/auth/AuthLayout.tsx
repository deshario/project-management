import { Center, Group, Paper, Text, ThemeIcon, Title } from '@mantine/core'
import { Zap } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthLayoutProps {
  title: string
  subtitle?: ReactNode
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <Center mih="100vh" p="md">
      <Paper withBorder shadow="sm" radius="md" p="xl" w="100%" maw={400}>
        <Group gap="xs" mb="lg">
          <ThemeIcon
            size="lg"
            radius="md"
            variant="gradient"
            gradient={{ from: 'blue', to: 'cyan', deg: 135 }}
          >
            <Zap size={18} fill="currentColor" />
          </ThemeIcon>
          <Text fw={600}>Project Management</Text>
        </Group>
        <Title order={2}>{title}</Title>
        {subtitle && (
          <Text c="dimmed" size="sm" mt={4} mb="lg">
            {subtitle}
          </Text>
        )}
        {children}
      </Paper>
    </Center>
  )
}
