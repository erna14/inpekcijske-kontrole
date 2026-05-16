import type { ApiResponse, ListQuery, PageMetadata } from '../types/api';
import type { Product, ProductRequest } from '../types/product';
import { apiClient } from './apiClient';
import { buildListParams } from './queryParams';

const basePath = '/api/products';

export type ProductListQuery = ListQuery;

export const productApi = {
  getAll: async (
    query?: ProductListQuery,
  ): Promise<ApiResponse<Product[], PageMetadata>> => {
    const response = await apiClient.get<ApiResponse<Product[], PageMetadata>>(
      basePath,
      { params: buildListParams(query) },
    );
    return response.data;
  },
  getById: async (id: number): Promise<ApiResponse<Product>> => {
    const response = await apiClient.get<ApiResponse<Product>>(`${basePath}/${id}`);
    return response.data;
  },
  create: async (payload: ProductRequest): Promise<ApiResponse<Product>> => {
    const response = await apiClient.post<ApiResponse<Product>>(basePath, payload);
    return response.data;
  },
  update: async (id: number, payload: ProductRequest): Promise<ApiResponse<Product>> => {
    const response = await apiClient.put<ApiResponse<Product>>(`${basePath}/${id}`, payload);
    return response.data;
  },
  remove: async (id: number): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(`${basePath}/${id}`);
    return response.data;
  },
};
