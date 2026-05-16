import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  Menu,
  Pagination,
  Table,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { useEffect, useState } from 'react';
import {
  IconDots,
  IconEdit,
  IconPackage,
  IconPlus,
  IconSearch,
  IconTrash,
} from '@tabler/icons-react';
import { productApi } from '../../api/productApi';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { SortableTh } from '../../components/SortableTh';
import type { PageMetadata } from '../../types/api';
import type { Product, ProductRequest } from '../../types/product';
import { EMPTY_SORT, toSortParam, type SortState } from '../../utils/sort';
import { ProductFormModal } from './ProductFormModal';

const PAGE_SIZE = 10;

export function ProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [metadata, setMetadata] = useState<PageMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>(EMPTY_SORT);

  const loadData = async (
    searchTerm: string,
    pageNumber: number,
    sortState: SortState,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productApi.getAll({
        search: searchTerm,
        page: pageNumber - 1,
        size: PAGE_SIZE,
        sort: toSortParam(sortState),
      });
      setItems(response.data ?? []);
      setMetadata(response.metadata ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const queryKey = `${debouncedSearch}|${sort.field ?? ''}|${sort.direction ?? ''}`;
  const [prevQueryKey, setPrevQueryKey] = useState(queryKey);
  if (queryKey !== prevQueryKey) {
    setPrevQueryKey(queryKey);
    setPage(1);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData(debouncedSearch, page, sort);
  }, [debouncedSearch, page, sort]);

  const refresh = () => loadData(debouncedSearch, page, sort);

  const handleSubmit = async (payload: ProductRequest) => {
    setSubmitting(true);
    try {
      if (selected) {
        await productApi.update(selected.id, payload);
        notifications.show({ color: 'green', message: 'Product updated' });
      } else {
        await productApi.create(payload);
        notifications.show({ color: 'green', message: 'Product created' });
      }
      setOpened(false);
      setSelected(null);
      await refresh();
    } catch (e) {
      notifications.show({ color: 'red', message: (e as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) {
      return;
    }
    setSubmitting(true);
    try {
      await productApi.remove(toDelete.id);
      notifications.show({ color: 'green', message: 'Product deleted' });
      setToDelete(null);
      await refresh();
    } catch (e) {
      notifications.show({ color: 'red', message: (e as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const openCreate = () => {
    setSelected(null);
    setFormKey((k) => k + 1);
    setOpened(true);
  };

  const openEdit = (item: Product) => {
    setSelected(item);
    setFormKey((k) => k + 1);
    setOpened(true);
  };

  const totalItems = metadata?.totalItems ?? items.length;
  const totalPages = metadata?.totalPages ?? 1;
  const hasSearch = debouncedSearch.trim() !== '';

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Manage products registered for inspection."
        icon={IconPackage}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Products' }]}
        rightSection={
          <Button leftSection={<IconPlus size={16} />} onClick={openCreate}>
            New product
          </Button>
        }
      />
      <ApiErrorAlert error={error} />

      <Card padding="lg">
        <Group justify="space-between" mb="md" wrap="wrap" gap="sm">
          <TextInput
            placeholder="Search by name, manufacturer, serial..."
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            w={{ base: '100%', sm: 320 }}
          />
          <Badge variant="light" color="brand" size="lg" radius="sm">
            {totalItems} {totalItems === 1 ? 'product' : 'products'}
          </Badge>
        </Group>

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState
            icon={IconPackage}
            title={hasSearch ? 'No matching products' : 'No products yet'}
            description={
              hasSearch
                ? 'Try a different search term.'
                : 'Create your first product to start tracking inspections.'
            }
            action={
              !hasSearch
                ? {
                    label: 'Add product',
                    onClick: openCreate,
                    icon: <IconPlus size={16} />,
                  }
                : undefined
            }
          />
        ) : (
          <>
            <Table.ScrollContainer minWidth={720} maxHeight="60vh">
              <Table verticalSpacing="sm" highlightOnHover stickyHeader>
                <Table.Thead>
                  <Table.Tr>
                    <SortableTh
                      label="Name"
                      field="name"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <SortableTh
                      label="Manufacturer"
                      field="manufacturer"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <Table.Th>Serial number</Table.Th>
                    <SortableTh
                      label="Country"
                      field="countryOfOrigin"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <Table.Th w={80} ta="right">
                      Actions
                    </Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {items.map((item) => (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Text fw={600}>{item.name}</Text>
                        {item.description ? (
                          <Text size="xs" c="dimmed" lineClamp={1}>
                            {item.description}
                          </Text>
                        ) : null}
                      </Table.Td>
                      <Table.Td>{item.manufacturer}</Table.Td>
                      <Table.Td>
                        {item.serialNumber ? (
                          <Badge variant="light" radius="sm" color="gray">
                            {item.serialNumber}
                          </Badge>
                        ) : (
                          <Text size="sm" c="dimmed">
                            —
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>{item.countryOfOrigin}</Table.Td>
                      <Table.Td>
                        <Group justify="flex-end" gap={4}>
                          <Tooltip label="Edit">
                            <ActionIcon
                              variant="subtle"
                              onClick={() => openEdit(item)}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Menu position="bottom-end" withArrow shadow="md">
                            <Menu.Target>
                              <ActionIcon variant="subtle" aria-label="More">
                                <IconDots size={16} />
                              </ActionIcon>
                            </Menu.Target>
                            <Menu.Dropdown>
                              <Menu.Item
                                color="red"
                                leftSection={<IconTrash size={14} />}
                                onClick={() => setToDelete(item)}
                              >
                                Delete
                              </Menu.Item>
                            </Menu.Dropdown>
                          </Menu>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>

            {totalPages > 1 ? (
              <Group justify="flex-end" mt="md">
                <Pagination
                  value={page}
                  onChange={setPage}
                  total={totalPages}
                  size="sm"
                  withEdges
                />
              </Group>
            ) : null}
          </>
        )}
      </Card>

      <ProductFormModal
        key={formKey}
        opened={opened}
        initialValue={selected}
        loading={submitting}
        onClose={() => setOpened(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteModal
        opened={Boolean(toDelete)}
        title="Delete product"
        message={`Are you sure you want to delete "${toDelete?.name ?? ''}"? This cannot be undone.`}
        loading={submitting}
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
