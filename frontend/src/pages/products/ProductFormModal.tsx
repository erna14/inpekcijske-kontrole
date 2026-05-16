import { Button, Modal, Stack, TextInput, Textarea } from '@mantine/core';
import { useForm } from '@mantine/form';
import type { Product, ProductRequest } from '../../types/product';

type ProductFormModalProps = {
  opened: boolean;
  initialValue?: Product | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: ProductRequest) => void;
};

export function ProductFormModal({
  opened,
  initialValue,
  loading = false,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const form = useForm<ProductRequest>({
    initialValues: {
      name: initialValue?.name ?? '',
      manufacturer: initialValue?.manufacturer ?? '',
      serialNumber: initialValue?.serialNumber ?? '',
      countryOfOrigin: initialValue?.countryOfOrigin ?? '',
      description: initialValue?.description ?? '',
    },
    validate: {
      name: (value) => (value.trim().length === 0 ? 'Name is required' : null),
      manufacturer: (value) =>
        value.trim().length === 0 ? 'Manufacturer is required' : null,
      countryOfOrigin: (value) =>
        value.trim().length === 0 ? 'Country of origin is required' : null,
    },
  });

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={initialValue ? 'Edit Product' : 'New Product'}
      centered
    >
      <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
        <Stack>
          <TextInput
            label="Product name"
            withAsterisk
            {...form.getInputProps('name')}
          />
          <TextInput
            label="Manufacturer"
            withAsterisk
            {...form.getInputProps('manufacturer')}
          />
          <TextInput
            label="Serial number"
            {...form.getInputProps('serialNumber')}
          />
          <TextInput
            label="Country of origin"
            withAsterisk
            {...form.getInputProps('countryOfOrigin')}
          />
          <Textarea label="Description" {...form.getInputProps('description')} />
          <Button type="submit" loading={loading}>
            Save
          </Button>
        </Stack>
      </form>
    </Modal>
  );
}
