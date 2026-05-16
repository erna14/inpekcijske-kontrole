export type Product = {
  id: number;
  name: string;
  manufacturer: string;
  serialNumber?: string | null;
  countryOfOrigin: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductRequest = {
  name: string;
  manufacturer: string;
  serialNumber?: string | null;
  countryOfOrigin: string;
  description?: string | null;
};
