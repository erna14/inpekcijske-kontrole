import type { ApiResponse, LookupItem } from '../types/api';
import { apiClient } from './apiClient';

export const lookupApi = {
  getInspectorates: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await apiClient.get<ApiResponse<LookupItem[]>>('/api/lookups/inspectorates');
    return response.data;
  },
  getJurisdictions: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await apiClient.get<ApiResponse<LookupItem[]>>('/api/lookups/jurisdictions');
    return response.data;
  },
};
