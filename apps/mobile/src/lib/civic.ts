// Copies of the lists in apps/web/src/lib/civic.js. The API rejects anything else (apps/api/src/users.controller.ts).
export const COUNTRIES = [
  'Ghana',
  'DR Congo',
  'Zambia',
  'Zimbabwe',
  'Nigeria',
  'Kenya',
  'South Africa',
  'Senegal',
  "Côte d'Ivoire",
  'Tanzania',
  'Uganda',
  'Rwanda',
  'Ethiopia',
  'Egypt',
  'Morocco',
  'Other',
];

export const LANGUAGES = ['English', 'Twi', 'Ewe', 'Dagbani', 'Yoruba', 'Igbo', 'Hausa'];

export const PILLARS: Record<string, { label: string; short: string }> = {
  critical_minerals: { label: 'Critical Minerals Governance', short: 'Minerals' },
  public_finance: { label: 'Public Financial Management', short: 'Public Finance' },
  subnational_governance: { label: 'Subnational Governance', short: 'Subnational' },
  climate_environment: { label: 'Climate & Environment', short: 'Climate' },
  access_to_information: { label: 'Access to Information', short: 'Information' },
};
