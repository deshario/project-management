import { Divider, Title } from '@mantine/core'

export function SectionHeader({ title }: { title: string }) {
  return (
    <>
      <Title order={3} fz="lg" fw={600}>
        {title}
      </Title>
      <Divider my="md" />
    </>
  )
}
