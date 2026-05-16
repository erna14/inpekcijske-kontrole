import type { ApiResponse, ListQuery, PageMetadata } from '../types/api';
import type {
  InspectionBody,
  InspectionBodyRequest,
} from '../types/inspectionBody';
import { apiClient } from './apiClient';
import { buildListParams } from './queryParams';

const basePath = '/api/inspection-bodies';

export type InspectionBodyFilters = {
  inspectorate?: string;
  jurisdiction?: string;
};

export type InspectionBodyListQuery = ListQuery<InspectionBodyFilters>;

export const inspectionBodyApi = {
  getAll: async (
    query?: InspectionBodyListQuery,
  ): Promise<ApiResponse<InspectionBody[], PageMetadata>> => {
    const response = await apiClient.get<ApiResponse<InspectionBody[], PageMetadata>>(
      basePath,
      { params: buildListParams(query) },
    );
    return response.data;
  },
  getById: async (id: number): Promise<ApiResponse<InspectionBody>> => {
    const response = await apiClient.get<ApiResponse<InspectionBody>>(`${basePath}/${id}`);
    return response.data;
  },
  create: async (payload: InspectionBodyRequest): Promise<ApiResponse<InspectionBody>> => {
    const response = await apiClient.post<ApiResponse<InspectionBody>>(basePath, payload);
    return response.data;
  },
  update: async (id: number, payload: InspectionBodyRequest): Promise<ApiResponse<InspectionBody>> => {
    const response = await apiClient.put<ApiResponse<InspectionBody>>(`${basePath}/${id}`, payload);
    return response.data;
  },
  remove: async (id: number): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(`${basePath}/${id}`);
    return response.data;
  },
};
