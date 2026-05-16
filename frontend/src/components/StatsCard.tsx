import {
  Card,
  Group,
  Stack,
  Text,
  ThemeIcon,
  type MantineColor,
} from '@mantine/core';
import type { Icon } from '@tabler/icons-react';
import type { ReactNode } from 'react';

type StatsCardProps = {
  label: string;
  value: ReactNode;
  icon: Icon;
  color?: MantineColor;
  hint?: string;
};

export function StatsCard({
  label,
  value,
  icon: IconComponent,
  color = 'brand',
  hint,
}: StatsCardProps) {
  return (
    <Card padding="lg">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Stack gap={4}>
          <Text size="sm" c="dimmed" fw={500}>
            {label}
          </Text>
          <Text size="28px" fw={700} lh={1.1}>
            {value}
          </Text>
          {hint ? (
            <Text size="xs" c="dimmed">
              {hint}
            </Text>
          ) : null}
        </Stack>
        <ThemeIcon size={44} radius="md" variant="light" color={color}>
          <IconComponent size={22} />
        </ThemeIcon>
      </Group>
    </Card>
  );
}
