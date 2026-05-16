import {
  Badge,
  Button,
  Card,
  Group,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconExternalLink,
  IconReportAnalytics,
  IconSearch,
} from '@tabler/icons-react';
import { inspectionBodyApi } from '../../api/inspectionBodyApi';
import { reportApi } from '../../api/reportApi';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import type { InspectionBody } from '../../types/inspectionBody';
import type {
  InspectionControlReportMetadata,
  InspectionControlReportRow,
} from '../../types/report';
import { formatDateTime } from '../../utils/date';

export function InspectionControlReportPage() {
  const [inspectionBodies, setInspectionBodies] = useState<InspectionBody[]>(
    [],
  );
  const [inspectionBodyId, setInspectionBodyId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [rows, setRows] = useState<InspectionControlReportRow[]>([]);
  const [metadata, setMetadata] =
    useState<InspectionControlReportMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadBodies = async () => {
      try {
        const response = await inspectionBodyApi.getAll({ size: 500 });
        setInspectionBodies(response.data ?? []);
      } catch (e) {
        setError((e as Error).message);
      }
    };
    loadBodies();
  }, []);

  const runReport = async () => {
    if (!inspectionBodyId || !startDate || !endDate) {
      notifications.show({
        color: 'yellow',
        message: 'Please select inspection body, start date, and end date',
      });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await reportApi.getInspectionControlReport(
        Number(inspectionBodyId),
        dayjs(startDate).format('YYYY-MM-DD'),
        dayjs(endDate).format('YYYY-MM-DD'),
      );
      setRows(response.data ?? []);
      setMetadata(response.metadata ?? null);
    } catch (e) {
      setError((e as Error).message);
      setRows([]);
      setMetadata(null);
    } finally {
      setLoading(false);
      setHasRun(true);
    }
  };

  const safeCount = rows.filter((r) => r.productSafe).length;
  const unsafeCount = rows.length - safeCount;

  return (
    <>
      <PageHeader
        title="Inspection Reports"
        subtitle="Filter inspection controls by inspection body and date range."
        icon={IconReportAnalytics}
        iconColor="teal"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Reports' }]}
      />

      <ApiErrorAlert error={error} />

      <Card padding="lg" mb="md">
        <Stack>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
            <Select
              label="Inspection body"
              placeholder="Choose a body"
              withAsterisk
              searchable
              data={inspectionBodies.map((item) => ({
                value: String(item.id),
                label: item.name,
              }))}
              value={inspectionBodyId}
              onChange={(v) => setInspectionBodyId((v as string | null) ?? null)}
            />
            <DateInput
              label="Start date"
              placeholder="Pick a date"
              withAsterisk
              value={startDate}
              onChange={setStartDate}
            />
            <DateInput
              label="End date"
              placeholder="Pick a date"
              withAsterisk
              value={endDate}
              onChange={setEndDate}
            />
            <Button
              onClick={runReport}
              leftSection={<IconSearch size={16} />}
              style={{ alignSelf: 'flex-end' }}
              loading={loading}
            >
              Run report
            </Button>
          </SimpleGrid>
        </Stack>
      </Card>

      <Card padding="lg">
        {loading ? (
          <LoadingState />
        ) : !hasRun ? (
          <EmptyState
            icon={IconReportAnalytics}
            title="Run a report"
            description="Select an inspection body and a date range above to view inspection results."
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={IconReportAnalytics}
            title="No results for this filter"
            description="Try widening the date range or selecting a different inspection body."
          />
        ) : (
          <>
            {metadata ? (
              <Group gap="xs" mb="md" wrap="wrap">
                <Badge variant="light" radius="sm" size="lg">
                  Total: {metadata.totalItems}
                </Badge>
                <Badge variant="light" color="green" radius="sm" size="lg">
                  Safe: {safeCount}
                </Badge>
                <Badge variant="light" color="red" radius="sm" size="lg">
                  Unsafe: {unsafeCount}
                </Badge>
                <Text size="sm" c="dimmed" ml="sm">
                  {dayjs(metadata.startDate).format('YYYY-MM-DD')} →{' '}
                  {dayjs(metadata.endDate).format('YYYY-MM-DD')}
                </Text>
              </Group>
            ) : null}
            <Table.ScrollContainer minWidth={820}>
              <Table verticalSpacing="sm" highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Date & time</Table.Th>
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Serial number</Table.Th>
                    <Table.Th>Result</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th ta="right">Detail</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {rows.map((item) => (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Text size="sm">
                          {formatDateTime(item.inspectionDateTime)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={600}>
                          {item.productName}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        {item.productSerialNumber ? (
                          <Badge variant="light" color="gray" radius="sm">
                            {item.productSerialNumber}
                          </Badge>
                        ) : (
                          <Text size="sm" c="dimmed">
                            —
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" lineClamp={1}>
                          {item.controlResult}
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
                      <Table.Td>
                        <Group justify="flex-end">
                          <Button
                            component={Link}
                            variant="subtle"
                            size="xs"
                            to={`/reports/details/${item.id}`}
                            rightSection={<IconExternalLink size={14} />}
                          >
                            Open
                          </Button>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </>
        )}
      </Card>
    </>
  );
}
