import {
  ActionIcon,
  Avatar,
  CopyButton,
  Group,
  Text,
  Tooltip,
} from '@mantine/core'
import { Check, Copy } from 'lucide-react'
import type { ReactNode } from 'react'
import classes from './ProfilePage.module.css'
import { SectionHeader } from './SectionHeader'
import { useAuth } from './useAuth'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' })
const formatDate = (iso: string) => dateFormat.format(new Date(iso))

function CopyIcon({ value }: { value: string }) {
  return (
    <CopyButton value={value} timeout={1500}>
      {({ copied, copy }) => (
        <Tooltip label={copied ? 'Copied' : 'Copy'} withArrow>
          <ActionIcon
            variant="subtle"
            size="sm"
            color={copied ? 'teal' : 'gray'}
            onClick={copy}
            aria-label="Copy user ID"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </ActionIcon>
        </Tooltip>
      )}
    </CopyButton>
  )
}

function DetailRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className={classes.row}>
      <Text component="dt" fz="sm" c="dimmed">
        {label}
      </Text>
      <Text component="dd" fz="sm" fw={500} m={0} ta="right" miw={0}>
        {children}
      </Text>
    </div>
  )
}

export function ProfilePage() {
  // Rendered under RequireAuth, so the user is always set here.
  const { user } = useAuth()
  if (!user) return null

  return (
    <>
      {/* React 19 hoists this into <head>. */}
      <title>Profile · Project Management</title>

      <SectionHeader title="Profile" />

      <div className={classes.identity}>
        <Avatar
          name={user.username}
          color="initials"
          size={88}
          radius={88}
          mb="xs"
          aria-hidden
        />
        <Text fw={600} fz="lg">
          {user.username}
        </Text>
      </div>

      <dl className={classes.details}>
        <DetailRow label="User ID">
          <Group gap={4} wrap="nowrap" justify="flex-end" component="span">
            <Text component="span" ff="monospace" fz="sm" truncate>
              {user.id}
            </Text>
            <CopyIcon value={user.id} />
          </Group>
        </DetailRow>
        <DetailRow label="Email">
          <span style={{ overflowWrap: 'anywhere' }}>{user.email}</span>
        </DetailRow>
        <DetailRow label="Member since">
          <time dateTime={user.createdAt}>{formatDate(user.createdAt)}</time>
        </DetailRow>
        <DetailRow label="Last updated">
          <time dateTime={user.updatedAt}>{formatDate(user.updatedAt)}</time>
        </DetailRow>
      </dl>
    </>
  )
}
