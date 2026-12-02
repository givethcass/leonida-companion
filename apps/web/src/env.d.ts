/// <reference types="vite/client" />
// The shared packages are plain JavaScript; these are the parts the website uses.
declare module '@leonida/i18n' {
  export function t(text: string, lang?: string, vars?: Record<string, string | number>): string;
}
