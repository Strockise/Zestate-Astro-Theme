// REST queries for every Strapi collection the theme reads.
// Shared by the content collections (src/content.config.ts) and `npm run snapshot` (scripts/strapi-snapshot.mjs).
// Newest first: the order editors expect, and the order the original template used.

const sort = { 'sort[0]': 'createdAt:desc', 'sort[1]': 'id:desc' };
const nameSlug = { 'fields[0]': 'name', 'fields[1]': 'slug' };
const relation = (key) => ({ [`populate[${key}][fields][0]`]: 'name', [`populate[${key}][fields][1]`]: 'slug' });

/** @type {Record<string, Record<string, string>>} endpoint -> query parameters */
export const QUERIES = {
  'blog-categories': { ...sort, ...nameSlug },
  'property-types': { ...sort, ...nameSlug },
  'property-locations': { ...sort, ...nameSlug },
  'price-ranges': { ...sort, ...nameSlug },
  agents: { ...sort, 'populate[photo]': 'true' },
  properties: {
    ...sort,
    'populate[largeImage]': 'true',
    'populate[smallImage]': 'true',
    ...relation('propertyType'),
    ...relation('location'),
    ...relation('priceRange'),
    'populate[agent][fields][0]': 'name',
    'populate[agent][fields][1]': 'slug',
    'populate[agent][fields][2]': 'designation',
    'populate[agent][fields][3]': 'linkedinUrl',
    'populate[agent][fields][4]': 'instagramUrl',
    'populate[agent][populate][photo]': 'true',
  },
  'blog-posts': {
    ...sort,
    'populate[thumbnail]': 'true',
    'populate[coverImage]': 'true',
    ...relation('category'),
    'populate[author][fields][0]': 'name',
    'populate[author][fields][1]': 'slug',
    'populate[author][fields][2]': 'designation',
    'populate[author][populate][photo]': 'true',
  },
};

/** Fetches every entry of a collection, following Strapi's pagination. */
export async function fetchCollection(baseUrl, endpoint, token) {
  const base = baseUrl.replace(/\/+$/, '');
  const results = [];
  let page = 1;
  let pageCount = 1;
  do {
    const params = new URLSearchParams({ ...QUERIES[endpoint], 'pagination[page]': String(page), 'pagination[pageSize]': '100' });
    const url = `${base}/api/${endpoint}?${params}`;
    let res;
    try {
      res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    } catch (error) {
      throw new Error(`Could not reach Strapi at ${base}. Is it running? (cd Strapi && npm run develop)`, { cause: error });
    }
    if (!res.ok) {
      const hint = res.status === 401 || res.status === 403 ? ' – check the Public role permissions or STRAPI_TOKEN.' : '';
      throw new Error(`Strapi request failed: ${res.status} ${res.statusText} for ${url}${hint}`);
    }
    const json = await res.json();
    results.push(...json.data);
    pageCount = json.meta?.pagination?.pageCount ?? 1;
    page++;
  } while (page <= pageCount);
  return results;
}

/** Every media URL in an API response (images, their resized formats, images inside rich text). */
export function collectMediaUrls(value, out = new Set()) {
  if (Array.isArray(value)) value.forEach((v) => collectMediaUrls(v, out));
  else if (value && typeof value === 'object') {
    if (typeof value.url === 'string' && typeof value.mime === 'string') out.add(value.url);
    if (typeof value.url === 'string' && value.width && !value.mime && value.hash) out.add(value.url); // formats
    Object.values(value).forEach((v) => collectMediaUrls(v, out));
  }
  return out;
}

/** Public path a Strapi media file is copied to, e.g. /uploads/x_123.png -> /cms/x_123.png */
export const localMediaPath = (url) => `/cms/${decodeURIComponent(new URL(url, 'http://x').pathname.split('/').pop())}`;
