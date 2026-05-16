import { Center, Group, Table, UnstyledButton, Text } from '@mantine/core';
import {
  IconChevronDown,
  IconChevronUp,
  IconSelector,
} from '@tabler/icons-react';
import type { CSSProperties, ReactNode } from 'react';
import { cycleSort, type SortState } from '../utils/sort';

type SortableThProps = {
  label: ReactNode;
  field: string;
  sort: SortState;
  onSortChange: (next: SortState) => void;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
};

export function SortableTh({
  label,
  field,
  sort,
  onSortChange,
  align,
  width,
}: SortableThProps) {
  const isActive = sort.field === field;
  const direction = isActive ? sort.direction : null;
  const Icon =
    direction === 'asc'
      ? IconChevronUp
      : direction === 'desc'
        ? IconChevronDown
        : IconSelector;

  const justify: CSSProperties['justifyContent'] =
    align === 'right'
      ? 'flex-end'
      : align === 'center'
        ? 'center'
        : 'flex-start';

  return (
    <Table.Th w={width} ta={align}>
      <UnstyledButton
        onClick={() => onSortChange(cycleSort(sort, field))}
        style={{ width: '100%' }}
      >
        <Group gap={4} wrap="nowrap" justify={justify}>
          <Text size="sm" fw={600}>
            {label}
          </Text>
          <Center>
            <Icon size={14} opacity={isActive ? 1 : 0.45} />
          </Center>
        </Group>
      </UnstyledButton>
    </Table.Th>
  );
}
