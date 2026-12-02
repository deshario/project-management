import { Group, Title } from '@mantine/core'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function PageTitle({
  icon: Icon,
  children,
}: {
  icon: LucideIcon
  children: ReactNode
}) {
  return (
    <Group gap="xs" wrap="nowrap">
      <Icon size={26} />
      <Title order={2}>{children}</Title>
    </Group>
  )
}
