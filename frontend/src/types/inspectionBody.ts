export type Inspectorate = 'FBIH' | 'RS' | 'BRCKO_DISTRICT';
export type Jurisdiction = 'MARKET_INSPECTION' | 'HEALTH_SANITARY_INSPECTION';

export type InspectionBody = {
  id: number;
  name: string;
  inspectorate: Inspectorate;
  jurisdiction: Jurisdiction;
  contactPerson: string;
  createdAt?: string;
  updatedAt?: string;
};

export type InspectionBodyRequest = {
  name: string;
  inspectorate: Inspectorate;
  jurisdiction: Jurisdiction;
  contactPerson: string;
};
