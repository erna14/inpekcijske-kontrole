import {
  Badge,
  Box,
  Button,
  Card,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconArrowUpRight,
  IconBuildingFactory2,
  IconClipboardCheck,
  IconPackage,
  IconPlus,
  IconReportAnalytics,
  IconShieldCheck,
  IconSparkles,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { inspectionBodyApi } from '../../api/inspectionBodyApi';
import { inspectionControlApi } from '../../api/inspectionControlApi';
import { productApi } from '../../api/productApi';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { EmptyState } from '../../components/EmptyState';
import { StatsCard } from '../../components/StatsCard';
import type { InspectionControl } from '../../types/inspectionControl';
import { formatDateTime } from '../../utils/date';

type DashboardStats = {
  productCount: number;
  inspectionBodyCount: number;
  inspectionCount: number;
  safeCount: number;
  recent: InspectionControl[];
};

const initialStats: DashboardStats = {
  productCount: 0,
  inspectionBodyCount: 0,
  inspectionCount: 0,
  safeCount: 0,
  recent: [],
};

export function HomePage() {
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [productsRes, bodiesRes, controlsRes, recentRes] = await Promise.all([
          productApi.getAll({ size: 1 }),
          inspectionBodyApi.getAll({ size: 1 }),
          inspectionControlApi.getAll({ size: 500 }),
          inspectionControlApi.getAll({
            size: 5,
            sort: 'inspectionDateTime,desc',
          }),
        ]);

        const controls = controlsRes.data ?? [];
        const safeCount = controls.filter((c) => c.productSafe).length;
        const recent = recentRes.data ?? [];

        setStats({
          productCount:
            productsRes.metadata?.totalItems ?? (productsRes.data?.length ?? 0),
          inspectionBodyCount:
            bodiesRes.metadata?.totalItems ?? (bodiesRes.data?.length ?? 0),
          inspectionCount:
            controlsRes.metadata?.totalItems ?? controls.length,
          safeCount,
          recent,
        });
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const safetyRate =
    stats.inspectionCount > 0
      ? Math.round((stats.safeCount / stats.inspectionCount) * 100)
      : 0;

  return (
    <Stack gap="xl">
      <Paper
        radius="lg"
        p="xl"
        style={{
          background:
            'linear-gradient(135deg, var(--mantine-color-brand-6) 0%, var(--mantine-color-cyan-5) 60%, var(--mantine-color-teal-5) 100%)',
          color: 'var(--mantine-color-white)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <Box
          aria-hidden
          style={{
            position: 'absolute',
            top: -60,
            right: -40,
            width: 220,
            height: 220,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.12)',
            filter: 'blur(2px)',
          }}
        />
        <Box
          aria-hidden
          style={{
            position: 'absolute',
            bottom: -80,
            right: 120,
            width: 160,
            height: 160,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
          }}
        />
        <Stack gap="md" maw={720} style={{ position: 'relative' }}>
          <Group gap={6}>
            <IconSparkles size={16} />
            <Text size="xs" fw={700} tt="uppercase" lts={1}>
              Welcome back
            </Text>
          </Group>
          <Title order={1} fz={{ base: 26, sm: 32 }} lh={1.15}>
            Your inspection operations, at a glance.
          </Title>
          <Text size="sm" opacity={0.9} maw={560}>
            Track products, manage inspection bodies, and review the latest
            controls across the platform. Everything you need to stay
            audit-ready, in one workspace.
          </Text>
          <Group gap="sm" mt="xs">
            <Button
              component={Link}
              to="/inspection-controls"
              variant="white"
              color="dark"
              leftSection={<IconPlus size={16} />}
            >
              New inspection
            </Button>
            <Button
              component={Link}
              to="/reports"
              variant="default"
              leftSection={<IconReportAnalytics size={16} />}
            >
              View reports
            </Button>
          </Group>
        </Stack>
      </Paper>

      <ApiErrorAlert error={error} />

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height={120} radius="lg" />
          ))
        ) : (
          <>
            <StatsCard
              label="Products"
              value={stats.productCount}
              icon={IconPackage}
              color="brand"
              hint="Registered in catalogue"
            />
            <StatsCard
              label="Inspection bodies"
              value={stats.inspectionBodyCount}
              icon={IconBuildingFactory2}
              color="grape"
              hint="Authorities & contacts"
            />
            <StatsCard
              label="Inspection controls"
              value={stats.inspectionCount}
              icon={IconClipboardCheck}
              color="cyan"
              hint="All time"
            />
            <StatsCard
              label="Safety rate"
              value={`${safetyRate}%`}
              icon={IconShieldCheck}
              color={safetyRate >= 80 ? 'green' : safetyRate >= 50 ? 'yellow' : 'red'}
              hint={`${stats.safeCount} of ${stats.inspectionCount} marked safe`}
            />
          </>
        )}
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 3 }} spacing="md">
        <Card padding="lg" style={{ gridColumn: 'span 1' }}>
          <Stack gap="md">
            <Group justify="space-between">
              <Title order={4}>Quick actions</Title>
              <ThemeIcon variant="light" color="brand" radius="md">
                <IconSparkles size={16} />
              </ThemeIcon>
            </Group>
            <Stack gap="xs">
              <QuickAction
                to="/products"
                title="Add product"
                description="Register a new product to the catalogue"
                icon={<IconPackage size={18} />}
              />
              <QuickAction
                to="/inspection-bodies"
                title="Add inspection body"
                description="Create a new authority record"
                icon={<IconBuildingFactory2 size={18} />}
              />
              <QuickAction
                to="/inspection-controls"
                title="Log inspection"
                description="Record a new inspection control"
                icon={<IconClipboardCheck size={18} />}
              />
              <QuickAction
                to="/reports"
                title="Generate report"
                description="Filter inspections by body and period"
                icon={<IconReportAnalytics size={18} />}
              />
            </Stack>
          </Stack>
        </Card>

        <Card
          padding="lg"
          style={{ gridColumn: 'span 1', gridColumnEnd: 'span 2' }}
        >
          <Stack gap="md">
            <Group justify="space-between">
              <Stack gap={0}>
                <Title order={4}>Recent inspections</Title>
                <Text size="sm" c="dimmed">
                  Latest 5 inspection controls
                </Text>
              </Stack>
              <Button
                component={Link}
                to="/inspection-controls"
                variant="subtle"
                rightSection={<IconArrowUpRight size={14} />}
              >
                View all
              </Button>
            </Group>

            {loading ? (
              <Stack gap="xs">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} height={32} radius="sm" />
                ))}
              </Stack>
            ) : stats.recent.length === 0 ? (
              <EmptyState
                icon={IconClipboardCheck}
                title="No inspections yet"
                description="Once you log inspection controls, they'll appear here."
              />
            ) : (
              <Table.ScrollContainer minWidth={520}>
                <Table verticalSpacing="sm" highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Date</Table.Th>
                      <Table.Th>Product</Table.Th>
                      <Table.Th>Inspection body</Table.Th>
                      <Table.Th>Status</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {stats.recent.map((item) => (
                      <Table.Tr key={item.id}>
                        <Table.Td>
                          <Text size="sm">
                            {formatDateTime(item.inspectionDateTime)}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" fw={500}>
                            {item.productName}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" c="dimmed">
                            {item.inspectionBodyName}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            variant="light"
                            color={item.productSafe ? 'green' : 'red'}
                            radius="sm"
                          >
                            {item.productSafe ? 'Safe' : 'Unsafe'}
                          </Badge>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )}
          </Stack>
        </Card>
      </SimpleGrid>
    </Stack>
  );
}

type QuickActionProps = {
  to: string;
  title: string;
  description: string;
  icon: React.ReactNode;
};

function QuickAction({ to, title, description, icon }: QuickActionProps) {
  return (
    <Card
      component={Link}
      to={to}
      padding="sm"
      shadow="none"
      withBorder
      style={{ textDecoration: 'none' }}
    >
      <Group justify="space-between" wrap="nowrap">
        <Group wrap="nowrap" gap="sm">
          <ThemeIcon variant="light" color="brand" radius="md" size={36}>
            {icon}
          </ThemeIcon>
          <Stack gap={0}>
            <Text size="sm" fw={600} c="var(--mantine-color-text)">
              {title}
            </Text>
            <Text size="xs" c="dimmed">
              {description}
            </Text>
          </Stack>
        </Group>
        <IconArrowUpRight size={16} color="var(--mantine-color-dimmed)" />
      </Group>
    </Card>
  );
}
