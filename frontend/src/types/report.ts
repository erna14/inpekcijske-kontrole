export type InspectionControlReportRow = {
  id: number;
  inspectionDateTime: string;
  productName: string;
  productSerialNumber?: string | null;
  controlResult: string;
  productSafe: boolean;
};

export type InspectionControlReportMetadata = {
  inspectionBodyId: number;
  startDate: string;
  endDate: string;
  totalItems: number;
};

export type InspectionControlDetailReport = {
  productSerialNumber?: string | null;
  productName: string;
  productCountryOfOrigin: string;
  inspectionDateTime: string;
  controlResult: string;
};
