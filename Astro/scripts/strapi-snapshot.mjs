#!/usr/bin/env node
/**
 * Saves the current Strapi content into the theme, so it builds without a running Strapi:
 *   - API responses -> src/data/strapi/<collection>.json
 *   - media files   -> public/cms/
 *
 * Usage: npm run snapshot   (reads STRAPI_URL and STRAPI_TOKEN from .env)
 */
import { existsSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { QUERIES, fetchCollection, collectMediaUrls, localMediaPath } from '../src/lib/strapi-queries.mjs';

const base = (process.env.STRAPI_URL || '').replace(/\/+$/, '');
if (!base) {
  console.error('Set STRAPI_URL (for example in .env) to the Strapi you want to snapshot.');
  process.exit(1);
}
const token = process.env.STRAPI_TOKEN || undefined;
const root = process.cwd();
const dataDir = path.join(root, 'src', 'data', 'strapi');
const mediaDir = path.join(root, 'public', 'cms');

await rm(dataDir, { recursive: true, force: true });
await rm(mediaDir, { recursive: true, force: true });
await mkdir(dataDir, { recursive: true });
await mkdir(mediaDir, { recursive: true });

const media = new Set();
for (const endpoint of Object.keys(QUERIES)) {
  const data = await fetchCollection(base, endpoint, token);
  collectMediaUrls(data, media);
  await writeFile(path.join(dataDir, `${endpoint}.json`), JSON.stringify(data, null, 2) + '\n');
  console.log(`✓ ${endpoint}: ${data.length}`);
}

for (const url of media) {
  const file = path.join(mediaDir, path.basename(localMediaPath(url)));
  if (existsSync(file)) continue;
  const res = await fetch(/^https?:\/\//.test(url) ? url : `${base}${url}`);
  if (!res.ok) throw new Error(`Could not download ${url}: ${res.status}`);
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
}
console.log(`✓ ${media.size} media files in public/cms`);
