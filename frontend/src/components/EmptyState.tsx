import { Button, Center, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import type { Icon } from '@tabler/icons-react';
import { IconInbox } from '@tabler/icons-react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  icon?: Icon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
  };
};

export function EmptyState({
  icon: IconComponent = IconInbox,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Center py={48} px="md">
      <Stack align="center" gap="xs" maw={420} ta="center">
        <ThemeIcon size={56} radius="xl" variant="light" color="brand">
          <IconComponent size={28} />
        </ThemeIcon>
        <Title order={4} mt="sm">
          {title}
        </Title>
        {description ? (
          <Text c="dimmed" size="sm">
            {description}
          </Text>
        ) : null}
        {action ? (
          <Button mt="md" onClick={action.onClick} leftSection={action.icon}>
            {action.label}
          </Button>
        ) : null}
      </Stack>
    </Center>
  );
}
