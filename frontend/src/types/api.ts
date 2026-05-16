export type ApiResponse<T, M = unknown> = {
  message: string;
  data: T | null;
  metadata?: M;
  errors?: string[];
};

export type PageMetadata = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type BasePageQuery = {
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
};

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type ListQuery<F = {}> = BasePageQuery & F;

export type PageQuery = BasePageQuery;

export type LookupItem = {
  value: string;
  label: string;
};
