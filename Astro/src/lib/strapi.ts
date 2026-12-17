/**
 * Strapi data access for the content collections (src/content.config.ts).
 *
 * - STRAPI_URL set: entries are fetched from the Strapi REST API at build time (and when the
 *   dev server starts), and their media are copied into public/cms/.
 * - STRAPI_URL empty: entries come from the snapshot in src/data/strapi/ (made with
 *   `npm run snapshot`), so the theme builds on any host without a running Strapi.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { STRAPI_URL, STRAPI_TOKEN } from 'astro:env/server';
import { fetchCollection, collectMediaUrls, localMediaPath } from './strapi-queries.mjs';

export interface StrapiMedia {
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
  formats?: Record<string, { url: string; width: number; height: number }> | null;
}

export interface Img {
  src: string;
  srcset?: string;
  alt: string;
  width?: number;
  height?: number;
}

const live = Boolean(STRAPI_URL);
const SNAPSHOT_DIR = path.join(process.cwd(), 'src', 'data', 'strapi');
const MEDIA_DIR = path.join(process.cwd(), 'public', 'cms');

/** Copies media from Strapi into public/cms (files already there are skipped). */
async function downloadMedia(urls: Set<string>) {
  await mkdir(MEDIA_DIR, { recursive: true });
  const base = STRAPI_URL!.replace(/\/+$/, '');
  await Promise.all(
    [...urls].map(async (url) => {
      const file = path.join(MEDIA_DIR, path.basename(localMediaPath(url)));
      if (existsSync(file)) return;
      const absolute = /^https?:\/\//.test(url) ? url : `${base}${url}`;
      const res = await fetch(absolute);
      if (!res.ok) throw new Error(`Could not download ${absolute}: ${res.status}`);
      await writeFile(file, Buffer.from(await res.arrayBuffer()));
    }),
  );
}

/** All published entries of a Strapi collection, newest first. */
export async function loadCollection<T>(endpoint: string): Promise<T[]> {
  if (!live) {
    const file = path.join(SNAPSHOT_DIR, `${endpoint}.json`);
    if (!existsSync(file)) {
      throw new Error(`No Strapi content: set STRAPI_URL in .env, or run "npm run snapshot" to create ${file}.`);
    }
    return JSON.parse(await readFile(file, 'utf8')) as T[];
  }
  const data = (await fetchCollection(STRAPI_URL!, endpoint, STRAPI_TOKEN)) as T[];
  await downloadMedia(collectMediaUrls(data));
  return data;
}

/** Turns a Strapi media object into src + a responsive srcset built from Strapi's resized formats. */
export function toImg(media: StrapiMedia | null | undefined, fallbackAlt: string): Img | null {
  if (!media) return null;
  const candidates = Object.values(media.formats ?? {})
    .filter((f) => f && f.width && f.width >= 400)
    .map((f) => ({ url: f.url, width: f.width }));
  if (media.width) candidates.push({ url: media.url, width: media.width });
  candidates.sort((a, b) => a.width - b.width);
  return {
    src: localMediaPath(media.url),
    srcset: candidates.length > 1 ? candidates.map((c) => `${localMediaPath(c.url)} ${c.width}w`).join(', ') : undefined,
    alt: media.alternativeText || fallbackAlt,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
  };
}

/** Image blocks inside rich text carry their own media URL. */
export function localizeBlocks(blocks: unknown[]): unknown[] {
  return blocks.map((block) => {
    const b = block as { type?: string; image?: StrapiMedia; children?: unknown[] };
    if (b.type === 'image' && b.image) return { ...b, image: { ...b.image, url: localMediaPath(b.image.url) } };
    return b.children ? { ...b, children: localizeBlocks(b.children) } : b;
  });
}
