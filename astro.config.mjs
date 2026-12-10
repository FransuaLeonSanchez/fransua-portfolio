// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.fransualeon.com',
  integrations: [
    react(),
    // both languages listed as alternates of each other
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', es: 'es' },
      },
      // build date, the same one the footer shows as "Site updated"
      lastmod: new Date(),
    }),
  ],
});
