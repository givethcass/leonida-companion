import { exact, templates } from './content.mjs';
import { ui as base } from './ui.mjs';
import { onboarding } from './onboarding.mjs';
import { route } from './route.mjs';

const ui = { ...base, ...onboarding, ...route };
const all = { ...exact, ...ui };
const compiled = [...templates, ...Object.entries(ui).filter(([k]) => k.includes('{'))].map(([es, en]) => {
  const names = [...es.matchAll(/\{(\w)\}/g)].map((m) => m[1]);
  const re = new RegExp('^' + es.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\w)\\?\}/g, '(.+?)') + '$');
  return { re, names, en, fixed: es.replace(/\{\w\}/g, '').length };
})
  // The most specific template wins: '{a} de {b} misiones' before '{a} misiones'.
  .sort((x, y) => y.fixed - x.fixed);

// Translates Spanish source text. Returns the input unchanged for 'es' or proper nouns.
export function t(text, lang = 'es', vars) {
  if (vars) text = text.replace(/\{(\w)\}/g, (_, k) => vars[k]);
  if (lang === 'es' || text == null) return text;
  if (text in all) return all[text];
  for (const { re, names, en } of compiled) {
    const m = text.match(re);
    if (m) return names.reduce((out, n, i) => out.replace(`{${n}}`, t(m[i + 1], lang)), en);
  }
  return text;
}

export const has = (text) => t(text, 'en') !== text || /^[A-Z][\w .|-]+$/.test(text);
export const LANGS = ['es', 'en'];
