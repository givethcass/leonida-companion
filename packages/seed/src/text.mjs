// Seed text is Spanish, the app's source language. tr() returns the Spanish text unchanged and records
// its English, which @leonida/i18n serves. Proper names (missions, trophies, places, people) need no tr().
export const EN = {};
export function tr(es, en) {
  if (EN[es] !== undefined && EN[es] !== en) throw new Error(`Two translations for "${es}"`);
  EN[es] = en;
  return es;
}
