import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  Menu,
  Pagination,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useDebouncedValue } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import {
  IconClipboardCheck,
  IconDots,
  IconEdit,
  IconFilter,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { inspectionBodyApi } from '../../api/inspectionBodyApi';
import { inspectionControlApi } from '../../api/inspectionControlApi';
import { productApi } from '../../api/productApi';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { SortableTh } from '../../components/SortableTh';
import type { PageMetadata } from '../../types/api';
import type { InspectionBody } from '../../types/inspectionBody';
import type {
  InspectionControl,
  InspectionControlRequest,
} from '../../types/inspectionControl';
import type { Product } from '../../types/product';
import { formatDateTime } from '../../utils/date';
import { EMPTY_SORT, toSortParam, type SortState } from '../../utils/sort';
import { InspectionControlFormModal } from './InspectionControlFormModal';

const PAGE_SIZE = 10;
const LOOKUP_SIZE = 500;

type SafetyFilter = 'safe' | 'unsafe' | null;

export function InspectionControlsPage() {
  const [items, setItems] = useState<InspectionControl[]>([]);
  const [metadata, setMetadata] = useState<PageMetadata | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [inspectionBodies, setInspectionBodies] = useState<InspectionBody[]>(
    [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState<InspectionControl | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [toDelete, setToDelete] = useState<InspectionControl | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>(EMPTY_SORT);
  const [bodyFilter, setBodyFilter] = useState<string | null>(null);
  const [productFilter, setProductFilter] = useState<string | null>(null);
  const [safetyFilter, setSafetyFilter] = useState<SafetyFilter>(null);
  const [dateFrom, setDateFrom] = useState<string | null>(null);
  const [dateTo, setDateTo] = useState<string | null>(null);

  const loadControls = async (params: {
    searchTerm: string;
    pageNumber: number;
    sortState: SortState;
    bodyId: string | null;
    productIdFilter: string | null;
    safety: SafetyFilter;
    from: string | null;
    to: string | null;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await inspectionControlApi.getAll({
        search: params.searchTerm,
        page: params.pageNumber - 1,
        size: PAGE_SIZE,
        sort: toSortParam(params.sortState),
        inspectionBodyId: params.bodyId ? Number(params.bodyId) : undefined,
        productId: params.productIdFilter
          ? Number(params.productIdFilter)
          : undefined,
        productSafe:
          params.safety === 'safe'
            ? true
            : params.safety === 'unsafe'
              ? false
              : undefined,
        dateFrom: params.from ? dayjs(params.from).format('YYYY-MM-DD') : undefined,
        dateTo: params.to ? dayjs(params.to).format('YYYY-MM-DD') : undefined,
      });
      setItems(response.data ?? []);
      setMetadata(response.metadata ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const refreshControls = () =>
    loadControls({
      searchTerm: debouncedSearch,
      pageNumber: page,
      sortState: sort,
      bodyId: bodyFilter,
      productIdFilter: productFilter,
      safety: safetyFilter,
      from: dateFrom,
      to: dateTo,
    });

  const loadLookups = async () => {
    try {
      const [productsRes, bodiesRes] = await Promise.all([
        productApi.getAll({ size: LOOKUP_SIZE }),
        inspectionBodyApi.getAll({ size: LOOKUP_SIZE }),
      ]);
      setProducts(productsRes.data ?? []);
      setInspectionBodies(bodiesRes.data ?? []);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadLookups();
  }, []);

  const queryKey =
    `${debouncedSearch}|${sort.field ?? ''}|${sort.direction ?? ''}` +
    `|${bodyFilter ?? ''}|${productFilter ?? ''}|${safetyFilter ?? ''}` +
    `|${dateFrom ?? ''}|${dateTo ?? ''}`;
  const [prevQueryKey, setPrevQueryKey] = useState(queryKey);
  if (queryKey !== prevQueryKey) {
    setPrevQueryKey(queryKey);
    setPage(1);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadControls({
      searchTerm: debouncedSearch,
      pageNumber: page,
      sortState: sort,
      bodyId: bodyFilter,
      productIdFilter: productFilter,
      safety: safetyFilter,
      from: dateFrom,
      to: dateTo,
    });
  }, [
    debouncedSearch,
    page,
    sort,
    bodyFilter,
    productFilter,
    safetyFilter,
    dateFrom,
    dateTo,
  ]);

  const handleSubmit = async (payload: InspectionControlRequest) => {
    setSubmitting(true);
    try {
      if (selected) {
        await inspectionControlApi.update(selected.id, payload);
        notifications.show({
          color: 'green',
          message: 'Inspection control updated',
        });
      } else {
        await inspectionControlApi.create(payload);
        notifications.show({
          color: 'green',
          message: 'Inspection control created',
        });
      }
      setOpened(false);
      setSelected(null);
      await refreshControls();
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
      await inspectionControlApi.remove(toDelete.id);
      notifications.show({
        color: 'green',
        message: 'Inspection control deleted',
      });
      setToDelete(null);
      await refreshControls();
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

  const openEdit = (item: InspectionControl) => {
    setSelected(item);
    setFormKey((k) => k + 1);
    setOpened(true);
  };

  const clearFilters = () => {
    setBodyFilter(null);
    setProductFilter(null);
    setSafetyFilter(null);
    setDateFrom(null);
    setDateTo(null);
  };

  const totalItems = metadata?.totalItems ?? items.length;
  const totalPages = metadata?.totalPages ?? 1;
  const hasSearch = debouncedSearch.trim() !== '';
  const hasFilters =
    bodyFilter !== null ||
    productFilter !== null ||
    safetyFilter !== null ||
    dateFrom !== null ||
    dateTo !== null;
  const hasAnyConstraint = hasSearch || hasFilters;

  return (
    <>
      <PageHeader
        title="Inspection Controls"
        subtitle="Record and review inspections performed on products."
        icon={IconClipboardCheck}
        iconColor="cyan"
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Inspection Controls' },
        ]}
        rightSection={
          <Button leftSection={<IconPlus size={16} />} onClick={openCreate}>
            New inspection control
          </Button>
        }
      />
      <ApiErrorAlert error={error} />

      <Card padding="lg">
        <Group justify="space-between" mb="sm" wrap="wrap" gap="sm">
          <TextInput
            placeholder="Search by product, body, or result..."
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            w={{ base: '100%', sm: 340 }}
          />
          <Badge variant="light" color="cyan" size="lg" radius="sm">
            {totalItems} {totalItems === 1 ? 'control' : 'controls'}
          </Badge>
        </Group>

        <Group mb="md" wrap="wrap" gap="sm" align="end">
          <Select
            label="Inspection body"
            placeholder="All"
            leftSection={<IconFilter size={14} />}
            data={inspectionBodies.map((b) => ({
              value: String(b.id),
              label: b.name,
            }))}
            value={bodyFilter}
            onChange={(v) => setBodyFilter((v as string | null) ?? null)}
            clearable
            searchable
            w={{ base: '100%', sm: 240 }}
          />
          <Select
            label="Product"
            placeholder="All"
            leftSection={<IconFilter size={14} />}
            data={products.map((p) => ({
              value: String(p.id),
              label: p.name,
            }))}
            value={productFilter}
            onChange={(v) => setProductFilter((v as string | null) ?? null)}
            clearable
            searchable
            w={{ base: '100%', sm: 220 }}
          />
          <Select
            label="Status"
            placeholder="All"
            data={[
              { value: 'safe', label: 'Safe' },
              { value: 'unsafe', label: 'Unsafe' },
            ]}
            value={safetyFilter}
            onChange={(v) => setSafetyFilter((v as SafetyFilter) ?? null)}
            clearable
            w={{ base: '100%', sm: 160 }}
          />
          <DateInput
            label="From"
            placeholder="Start date"
            value={dateFrom}
            onChange={setDateFrom}
            clearable
            w={{ base: '100%', sm: 170 }}
          />
          <DateInput
            label="To"
            placeholder="End date"
            value={dateTo}
            onChange={setDateTo}
            clearable
            w={{ base: '100%', sm: 170 }}
          />
          {hasFilters ? (
            <Button
              variant="subtle"
              color="gray"
              size="sm"
              leftSection={<IconX size={14} />}
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          ) : null}
        </Group>

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState
            icon={IconClipboardCheck}
            title={
              hasAnyConstraint
                ? 'No matching inspections'
                : 'No inspections recorded yet'
            }
            description={
              hasAnyConstraint
                ? 'Try a different search or clear the filters.'
                : 'Log your first inspection control to populate this list.'
            }
            action={
              !hasAnyConstraint
                ? {
                    label: 'Log inspection',
                    onClick: openCreate,
                    icon: <IconPlus size={16} />,
                  }
                : undefined
            }
          />
        ) : (
          <>
            <Table.ScrollContainer minWidth={780} maxHeight="60vh">
              <Table verticalSpacing="sm" highlightOnHover stickyHeader>
                <Table.Thead>
                  <Table.Tr>
                    <SortableTh
                      label="Date & time"
                      field="inspectionDateTime"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <SortableTh
                      label="Product"
                      field="product.name"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <SortableTh
                      label="Inspection body"
                      field="inspectionBody.name"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <SortableTh
                      label="Status"
                      field="productSafe"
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
                        <Text size="sm">
                          {formatDateTime(item.inspectionDateTime)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Stack gap={0}>
                          <Text size="sm" fw={600}>
                            {item.productName}
                          </Text>
                          <Text size="xs" c="dimmed" lineClamp={1}>
                            {item.controlResult}
                          </Text>
                        </Stack>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">{item.inspectionBodyName}</Text>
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

      <InspectionControlFormModal
        key={formKey}
        opened={opened}
        initialValue={selected}
        products={products}
        inspectionBodies={inspectionBodies}
        loading={submitting}
        onClose={() => setOpened(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteModal
        opened={Boolean(toDelete)}
        title="Delete inspection control"
        message="Are you sure you want to delete this inspection control? This cannot be undone."
        loading={submitting}
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
