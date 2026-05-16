import { Button, Modal, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import type {
  InspectionBody,
  InspectionBodyRequest,
} from '../../types/inspectionBody';
import {
  inspectorateOptions,
  jurisdictionOptions,
} from '../../utils/enums';

type InspectionBodyFormModalProps = {
  opened: boolean;
  initialValue?: InspectionBody | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: InspectionBodyRequest) => void;
};

export function InspectionBodyFormModal({
  opened,
  initialValue,
  loading = false,
  onClose,
  onSubmit,
}: InspectionBodyFormModalProps) {
  const form = useForm<InspectionBodyRequest>({
    initialValues: {
      name: initialValue?.name ?? '',
      inspectorate: initialValue?.inspectorate ?? 'FBIH',
      jurisdiction: initialValue?.jurisdiction ?? 'MARKET_INSPECTION',
      contactPerson: initialValue?.contactPerson ?? '',
    },
    validate: {
      name: (value) => (value.trim().length === 0 ? 'Name is required' : null),
      contactPerson: (value) =>
        value.trim().length === 0 ? 'Contact person is required' : null,
    },
  });

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={initialValue ? 'Edit Inspection Body' : 'New Inspection Body'}
      centered
    >
      <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
        <Stack>
          <TextInput
            label="Inspection body name"
            withAsterisk
            {...form.getInputProps('name')}
          />
          <Select
            label="Inspectorate"
            withAsterisk
            data={inspectorateOptions}
            {...form.getInputProps('inspectorate')}
          />
          <Select
            label="Jurisdiction"
            withAsterisk
            data={jurisdictionOptions}
            {...form.getInputProps('jurisdiction')}
          />
          <TextInput
            label="Contact person"
            withAsterisk
            {...form.getInputProps('contactPerson')}
          />
          <Button type="submit" loading={loading}>
            Save
          </Button>
        </Stack>
      </form>
    </Modal>
  );
}
