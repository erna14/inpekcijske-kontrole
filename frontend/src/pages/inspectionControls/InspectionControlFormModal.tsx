import { Button, Modal, Select, Stack, Switch, Textarea } from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { useForm } from '@mantine/form';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import type { InspectionBody } from '../../types/inspectionBody';
import type {
  InspectionControl,
  InspectionControlRequest,
} from '../../types/inspectionControl';
import type { Product } from '../../types/product';

type InspectionControlFormModalProps = {
  opened: boolean;
  initialValue?: InspectionControl | null;
  products: Product[];
  inspectionBodies: InspectionBody[];
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: InspectionControlRequest) => void;
};

type FormValues = {
  inspectionDateTime: Date | null;
  inspectionBodyId: string;
  productId: string;
  controlResult: string;
  productSafe: boolean;
};

export function InspectionControlFormModal({
  opened,
  initialValue,
  products,
  inspectionBodies,
  loading = false,
  onClose,
  onSubmit,
}: InspectionControlFormModalProps) {
  const form = useForm<FormValues>({
    initialValues: {
      inspectionDateTime: initialValue ? new Date(initialValue.inspectionDateTime) : new Date(),
      inspectionBodyId: initialValue ? String(initialValue.inspectionBodyId) : '',
      productId: initialValue ? String(initialValue.productId) : '',
      controlResult: initialValue?.controlResult ?? '',
      productSafe: initialValue?.productSafe ?? true,
    },
    validate: {
      inspectionDateTime: (value) => (value ? null : 'Date and time is required'),
      inspectionBodyId: (value) => (value ? null : 'Inspection body is required'),
      productId: (value) => (value ? null : 'Product is required'),
      controlResult: (value) =>
        value.trim().length === 0 ? 'Control result is required' : null,
    },
  });

  const productOptions = useMemo(
    () =>
      products.map((item) => ({
        value: String(item.id),
        label: `${item.name}${item.serialNumber ? ` (${item.serialNumber})` : ''}`,
      })),
    [products],
  );

  const bodyOptions = useMemo(
    () =>
      inspectionBodies.map((item) => ({
        value: String(item.id),
        label: item.name,
      })),
    [inspectionBodies],
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={initialValue ? 'Edit Inspection Control' : 'New Inspection Control'}
      centered
    >
      <form
        onSubmit={form.onSubmit((values) =>
          onSubmit({
            inspectionDateTime: dayjs(values.inspectionDateTime).toISOString(),
            inspectionBodyId: Number(values.inspectionBodyId),
            productId: Number(values.productId),
            controlResult: values.controlResult,
            productSafe: values.productSafe,
          }),
        )}
      >
        <Stack>
          <DateTimePicker
            label="Inspection date and time"
            withAsterisk
            maxDate={new Date()}
            {...form.getInputProps('inspectionDateTime')}
          />
          <Select
            label="Responsible inspection body"
            withAsterisk
            data={bodyOptions}
            {...form.getInputProps('inspectionBodyId')}
          />
          <Select
            label="Controlled product"
            withAsterisk
            data={productOptions}
            {...form.getInputProps('productId')}
          />
          <Textarea
            label="Control result"
            withAsterisk
            {...form.getInputProps('controlResult')}
          />
          <Switch
            label="Product safe"
            checked={form.values.productSafe}
            onChange={(event) =>
              form.setFieldValue('productSafe', event.currentTarget.checked)
            }
          />
          <Button type="submit" loading={loading}>
            Save
          </Button>
        </Stack>
      </form>
    </Modal>
  );
}
