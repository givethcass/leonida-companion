// Fixed dates for the demo. All times are Mexico City (UTC-6), as in the Gears POC.
import { tr } from './text.mjs';

// GTA 6 came out on November 19, 2026 (PS5 and Xbox Series X|S).
export const LAUNCH = '2026-11-19T00:00:00-06:00';
export const DEMO_NOW = '2026-12-01T14:00:00-06:00';
// Hypothetical: the day the demo pretends Online arrives. Not a real or announced date.
export const ONLINE_DAY = '2027-04-14T12:00:00-06:00';
export const DEMO_MOMENTS = [
  { id: 'launch', at: '2026-11-19T20:00:00-06:00', label: tr('Día de lanzamiento', 'Launch day') },
  { id: 'today', at: DEMO_NOW, label: tr('Hoy, 12 días después', 'Today, 12 days later') },
  { id: 'online', at: ONLINE_DAY, label: tr('Llega Online (hipotético)', 'Online arrives (hypothetical)') },
];
export const SEED = 6;
