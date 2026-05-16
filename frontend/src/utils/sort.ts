export type SortDirection = 'asc' | 'desc';

export type SortState = {
  field: string | null;
  direction: SortDirection | null;
};

export const EMPTY_SORT: SortState = { field: null, direction: null };

export const cycleSort = (current: SortState, field: string): SortState => {
  if (current.field !== field) {
    return { field, direction: 'asc' };
  }
  if (current.direction === 'asc') {
    return { field, direction: 'desc' };
  }
  return EMPTY_SORT;
};

export const toSortParam = (sort: SortState): string | undefined =>
  sort.field && sort.direction ? `${sort.field},${sort.direction}` : undefined;
