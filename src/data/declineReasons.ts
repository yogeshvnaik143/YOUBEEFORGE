/**
 * Standardized enterprise decline reason presets for YouBeeForge Admin Command Center.
 */
export const DECLINE_REASON_PRESETS: readonly string[] = [
  'Project scope falls outside current service stack',
  'Incomplete or insufficient technical requirements provided',
  'Estimated budget below minimum engineering threshold',
  'Requested delivery timeline is not operationally feasible',
  'Current studio engineering capacity is fully allocated',
  'Unable to verify client or organization contact credentials',
  'Duplicate submission already registered under this organization',
  'Business model or requested content violates acceptable-use policy',
  'Requested third-party platform or API integration is unsupported',
  'No response received during preliminary verification outreach',
  'Domain name, brand, or trademark compliance conflict identified',
  'Enterprise architecture requires formal offline RFP engagement',
  'Native mobile/hardware scope outside web engineering division',
  'Regulatory or regional compliance restrictions apply',
  'Intake temporarily paused for this industry vertical',
] as const;
