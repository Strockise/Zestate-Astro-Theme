// @ts-check
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Your production URL (used for canonical and Open Graph URLs)
  site: process.env.SITE_URL || 'https://zestate-astro-theme.vercel.app',
  build: {
    // Keep the theme CSS as an external /_astro/*.css file instead of inlining it
    inlineStylesheets: 'never',
  },
  env: {
    schema: {
      // Strapi base URL. Leave empty to build from the snapshot in src/data/strapi (npm run snapshot).
      STRAPI_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Optional read-only API token; not needed when the Public role can read the content types.
      STRAPI_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
