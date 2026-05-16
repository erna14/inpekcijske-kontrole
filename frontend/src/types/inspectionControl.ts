export type InspectionControl = {
  id: number;
  inspectionDateTime: string;
  inspectionBodyId: number;
  inspectionBodyName: string;
  productId: number;
  productName: string;
  controlResult: string;
  productSafe: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type InspectionControlRequest = {
  inspectionDateTime: string;
  inspectionBodyId: number;
  productId: number;
  controlResult: string;
  productSafe: boolean;
};
