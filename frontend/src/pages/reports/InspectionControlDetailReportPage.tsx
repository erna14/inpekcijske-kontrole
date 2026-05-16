import {
  Button,
  Card,
  Divider,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  IconArrowLeft,
  IconFileDescription,
} from '@tabler/icons-react';
import { reportApi } from '../../api/reportApi';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import type { InspectionControlDetailReport } from '../../types/report';
import { formatDateTime } from '../../utils/date';

type FieldProps = {
  label: string;
  value?: string | null;
};

function Field({ label, value }: FieldProps) {
  return (
    <Stack gap={2}>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text size="sm" fw={500}>
        {value && value.toString().trim().length > 0 ? value : '—'}
      </Text>
    </Stack>
  );
}

export function InspectionControlDetailReportPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState<InspectionControlDetailReport | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDetail = async () => {
      if (!id) {
        setError('Missing inspection control id');
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await reportApi.getInspectionControlDetail(Number(id));
        setDetail(response.data);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [id]);

  return (
    <>
      <PageHeader
        title="Inspection Detail"
        subtitle="Detailed report for a single inspection control."
        icon={IconFileDescription}
        iconColor="teal"
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Reports', to: '/reports' },
          { label: 'Detail' },
        ]}
        rightSection={
          <Button
            variant="default"
            component={Link}
            to="/reports"
            leftSection={<IconArrowLeft size={16} />}
          >
            Back to reports
          </Button>
        }
      />
      <ApiErrorAlert error={error} />
      <Card padding="xl">
        {loading ? (
          <LoadingState />
        ) : detail ? (
          <Stack gap="lg">
            <Group justify="space-between" wrap="wrap">
              <Stack gap={2}>
                <Title order={3}>{detail.productName}</Title>
                <Text c="dimmed" size="sm">
                  Inspected on {formatDateTime(detail.inspectionDateTime)}
                </Text>
              </Stack>
            </Group>
            <Divider />
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl">
              <Field
                label="Product serial number"
                value={detail.productSerialNumber}
              />
              <Field label="Product name" value={detail.productName} />
              <Field
                label="Country of origin"
                value={detail.productCountryOfOrigin}
              />
              <Field
                label="Inspection date & time"
                value={formatDateTime(detail.inspectionDateTime)}
              />
            </SimpleGrid>
            <Field label="Control result" value={detail.controlResult} />
          </Stack>
        ) : (
          <Text c="dimmed">No detail data found</Text>
        )}
      </Card>
    </>
  );
}
