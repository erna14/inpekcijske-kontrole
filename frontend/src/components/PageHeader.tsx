import {
  Anchor,
  Breadcrumbs,
  Group,
  Stack,
  Text,
  ThemeIcon,
  Title,
  type MantineColor,
} from '@mantine/core';
import type { Icon } from '@tabler/icons-react';
import { IconChevronRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export type Crumb = {
  label: string;
  to?: string;
};

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  icon?: Icon;
  iconColor?: MantineColor;
  breadcrumbs?: Crumb[];
  rightSection?: ReactNode;
};

export function PageHeader({
  title,
  subtitle,
  icon: IconComponent,
  iconColor = 'brand',
  breadcrumbs,
  rightSection,
}: PageHeaderProps) {
  return (
    <Stack gap="xs" mb="lg">
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <Breadcrumbs separator={<IconChevronRight size={12} stroke={1.5} />}>
          {breadcrumbs.map((crumb, i) =>
            crumb.to ? (
              <Anchor
                key={`${crumb.label}-${i}`}
                component={Link}
                to={crumb.to}
                size="xs"
                c="dimmed"
              >
                {crumb.label}
              </Anchor>
            ) : (
              <Text key={`${crumb.label}-${i}`} size="xs" c="dimmed">
                {crumb.label}
              </Text>
            ),
          )}
        </Breadcrumbs>
      ) : null}
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
        <Group gap="md" wrap="nowrap" align="center">
          {IconComponent ? (
            <ThemeIcon
              size={44}
              radius="md"
              variant="light"
              color={iconColor}
              visibleFrom="sm"
            >
              <IconComponent size={24} />
            </ThemeIcon>
          ) : null}
          <Stack gap={2}>
            <Title order={2} lh={1.15}>
              {title}
            </Title>
            {subtitle ? (
              <Text size="sm" c="dimmed">
                {subtitle}
              </Text>
            ) : null}
          </Stack>
        </Group>
        {rightSection}
      </Group>
    </Stack>
  );
}
