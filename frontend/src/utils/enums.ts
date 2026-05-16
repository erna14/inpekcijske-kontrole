import type { Inspectorate, Jurisdiction } from '../types/inspectionBody';

export const inspectorateOptions: { value: Inspectorate; label: string }[] = [
  { value: 'FBIH', label: 'FBiH' },
  { value: 'RS', label: 'RS' },
  { value: 'BRCKO_DISTRICT', label: 'Brčko Distrikt' },
];

export const jurisdictionOptions: { value: Jurisdiction; label: string }[] = [
  { value: 'MARKET_INSPECTION', label: 'Tržišna inspekcija' },
  { value: 'HEALTH_SANITARY_INSPECTION', label: 'Zdravstveno - sanitarna inspekcija' },
];
