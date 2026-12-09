import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const from = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Relative asset URLs, so the build works from any folder (the demo serves it next to the mobile app).
// The painted art and the map geometry are shared with the mobile app rather than copied.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@art': from('../mobile/assets/art'), '@geo': from('../mobile/src/ui/map/geo.ts'), '@poi': from('../mobile/src/ui/map/poi.ts'), '@types-api': from('../mobile/src/api/types.ts') } },
  build: { outDir: 'dist', assetsDir: 'web', chunkSizeWarningLimit: 1500 },
});
