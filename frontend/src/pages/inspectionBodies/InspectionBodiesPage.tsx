import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  Menu,
  Pagination,
  Select,
  Table,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { useEffect, useState } from 'react';
import {
  IconBuildingFactory2,
  IconDots,
  IconEdit,
  IconFilter,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { inspectionBodyApi } from '../../api/inspectionBodyApi';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { SortableTh } from '../../components/SortableTh';
import type { PageMetadata } from '../../types/api';
import type {
  InspectionBody,
  InspectionBodyRequest,
  Inspectorate,
  Jurisdiction,
} from '../../types/inspectionBody';
import {
  inspectorateOptions,
  jurisdictionOptions,
} from '../../utils/enums';
import { EMPTY_SORT, toSortParam, type SortState } from '../../utils/sort';
import { InspectionBodyFormModal } from './InspectionBodyFormModal';

const PAGE_SIZE = 10;

const inspectorateLabel = (value: string) =>
  inspectorateOptions.find((o) => o.value === value)?.label ?? value;

const jurisdictionLabel = (value: string) =>
  jurisdictionOptions.find((o) => o.value === value)?.label ?? value;

export function InspectionBodiesPage() {
  const [items, setItems] = useState<InspectionBody[]>([]);
  const [metadata, setMetadata] = useState<PageMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState<InspectionBody | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [toDelete, setToDelete] = useState<InspectionBody | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>(EMPTY_SORT);
  const [inspectorate, setInspectorate] = useState<Inspectorate | null>(null);
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction | null>(null);

  const loadData = async (
    searchTerm: string,
    pageNumber: number,
    sortState: SortState,
    inspectorateFilter: Inspectorate | null,
    jurisdictionFilter: Jurisdiction | null,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await inspectionBodyApi.getAll({
        search: searchTerm,
        page: pageNumber - 1,
        size: PAGE_SIZE,
        sort: toSortParam(sortState),
        inspectorate: inspectorateFilter ?? undefined,
        jurisdiction: jurisdictionFilter ?? undefined,
      });
      setItems(response.data ?? []);
      setMetadata(response.metadata ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const queryKey = `${debouncedSearch}|${sort.field ?? ''}|${sort.direction ?? ''}|${inspectorate ?? ''}|${jurisdiction ?? ''}`;
  const [prevQueryKey, setPrevQueryKey] = useState(queryKey);
  if (queryKey !== prevQueryKey) {
    setPrevQueryKey(queryKey);
    setPage(1);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData(debouncedSearch, page, sort, inspectorate, jurisdiction);
  }, [debouncedSearch, page, sort, inspectorate, jurisdiction]);

  const refresh = () =>
    loadData(debouncedSearch, page, sort, inspectorate, jurisdiction);

  const handleSubmit = async (payload: InspectionBodyRequest) => {
    setSubmitting(true);
    try {
      if (selected) {
        await inspectionBodyApi.update(selected.id, payload);
        notifications.show({
          color: 'green',
          message: 'Inspection body updated',
        });
      } else {
        await inspectionBodyApi.create(payload);
        notifications.show({
          color: 'green',
          message: 'Inspection body created',
        });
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
      await inspectionBodyApi.remove(toDelete.id);
      notifications.show({
        color: 'green',
        message: 'Inspection body deleted',
      });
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

  const openEdit = (item: InspectionBody) => {
    setSelected(item);
    setFormKey((k) => k + 1);
    setOpened(true);
  };

  const clearFilters = () => {
    setInspectorate(null);
    setJurisdiction(null);
  };

  const totalItems = metadata?.totalItems ?? items.length;
  const totalPages = metadata?.totalPages ?? 1;
  const hasSearch = debouncedSearch.trim() !== '';
  const hasFilters = inspectorate !== null || jurisdiction !== null;
  const hasAnyConstraint = hasSearch || hasFilters;

  return (
    <>
      <PageHeader
        title="Inspection Bodies"
        subtitle="Manage authorities, jurisdictions, and contacts."
        icon={IconBuildingFactory2}
        iconColor="grape"
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Inspection Bodies' },
        ]}
        rightSection={
          <Button leftSection={<IconPlus size={16} />} onClick={openCreate}>
            New inspection body
          </Button>
        }
      />
      <ApiErrorAlert error={error} />

      <Card padding="lg">
        <Group justify="space-between" mb="sm" wrap="wrap" gap="sm">
          <TextInput
            placeholder="Search by name or contact..."
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            w={{ base: '100%', sm: 340 }}
          />
          <Badge variant="light" color="grape" size="lg" radius="sm">
            {totalItems} {totalItems === 1 ? 'body' : 'bodies'}
          </Badge>
        </Group>

        <Group mb="md" wrap="wrap" gap="sm" align="end">
          <Select
            label="Inspectorate"
            placeholder="All"
            leftSection={<IconFilter size={14} />}
            data={inspectorateOptions}
            value={inspectorate}
            onChange={(v) => setInspectorate(v as Inspectorate | null)}
            clearable
            w={{ base: '100%', sm: 220 }}
          />
          <Select
            label="Jurisdiction"
            placeholder="All"
            leftSection={<IconFilter size={14} />}
            data={jurisdictionOptions}
            value={jurisdiction}
            onChange={(v) => setJurisdiction(v as Jurisdiction | null)}
            clearable
            w={{ base: '100%', sm: 260 }}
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
            icon={IconBuildingFactory2}
            title={
              hasAnyConstraint
                ? 'No matching bodies'
                : 'No inspection bodies yet'
            }
            description={
              hasAnyConstraint
                ? 'Try a different search or clear the filters.'
                : 'Add an inspection body to start logging controls.'
            }
            action={
              !hasAnyConstraint
                ? {
                    label: 'Add inspection body',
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
                      label="Inspectorate"
                      field="inspectorate"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <SortableTh
                      label="Jurisdiction"
                      field="jurisdiction"
                      sort={sort}
                      onSortChange={setSort}
                    />
                    <SortableTh
                      label="Contact"
                      field="contactPerson"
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
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light" color="blue" radius="sm">
                          {inspectorateLabel(item.inspectorate)}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">
                          {jurisdictionLabel(item.jurisdiction)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">{item.contactPerson}</Text>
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

      <InspectionBodyFormModal
        key={formKey}
        opened={opened}
        initialValue={selected}
        loading={submitting}
        onClose={() => setOpened(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteModal
        opened={Boolean(toDelete)}
        title="Delete inspection body"
        message={`Are you sure you want to delete "${toDelete?.name ?? ''}"? This cannot be undone.`}
        loading={submitting}
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
