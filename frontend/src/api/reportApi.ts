import type { ApiResponse } from '../types/api';
import type {
  InspectionControlDetailReport,
  InspectionControlReportMetadata,
  InspectionControlReportRow,
} from '../types/report';
import { apiClient } from './apiClient';

export const reportApi = {
  getInspectionControlReport: async (
    inspectionBodyId: number,
    startDate: string,
    endDate: string,
  ): Promise<ApiResponse<InspectionControlReportRow[], InspectionControlReportMetadata>> => {
    const response = await apiClient.get<
      ApiResponse<InspectionControlReportRow[], InspectionControlReportMetadata>
    >('/api/reports/inspection-controls', {
      params: { inspectionBodyId, startDate, endDate },
    });
    return response.data;
  },
  getInspectionControlDetail: async (
    id: number,
  ): Promise<ApiResponse<InspectionControlDetailReport>> => {
    const response = await apiClient.get<ApiResponse<InspectionControlDetailReport>>(
      `/api/reports/inspection-controls/${id}/details`,
    );
    return response.data;
  },
};
