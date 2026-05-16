import type { ApiResponse, ListQuery, PageMetadata } from '../types/api';
import type {
  InspectionControl,
  InspectionControlRequest,
} from '../types/inspectionControl';
import { apiClient } from './apiClient';
import { buildListParams } from './queryParams';

const basePath = '/api/inspection-controls';

export type InspectionControlFilters = {
  inspectionBodyId?: number;
  productId?: number;
  productSafe?: boolean;
  dateFrom?: string;
  dateTo?: string;
};

export type InspectionControlListQuery = ListQuery<InspectionControlFilters>;

export const inspectionControlApi = {
  getAll: async (
    query?: InspectionControlListQuery,
  ): Promise<ApiResponse<InspectionControl[], PageMetadata>> => {
    const response = await apiClient.get<ApiResponse<InspectionControl[], PageMetadata>>(
      basePath,
      { params: buildListParams(query) },
    );
    return response.data;
  },
  getById: async (id: number): Promise<ApiResponse<InspectionControl>> => {
    const response = await apiClient.get<ApiResponse<InspectionControl>>(`${basePath}/${id}`);
    return response.data;
  },
  create: async (payload: InspectionControlRequest): Promise<ApiResponse<InspectionControl>> => {
    const response = await apiClient.post<ApiResponse<InspectionControl>>(basePath, payload);
    return response.data;
  },
  update: async (id: number, payload: InspectionControlRequest): Promise<ApiResponse<InspectionControl>> => {
    const response = await apiClient.put<ApiResponse<InspectionControl>>(`${basePath}/${id}`, payload);
    return response.data;
  },
  remove: async (id: number): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(`${basePath}/${id}`);
    return response.data;
  },
};
