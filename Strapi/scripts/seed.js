'use strict';

/**
 * Seeds Strapi with the Zestate demo content (data/seed.json + data/uploads/*).
 *
 *   npm run seed            # only seeds an empty database
 *   npm run seed -- --force # deletes the existing Zestate content first
 *
 * The content mirrors the original Webflow CMS export. seed.json lists every collection
 * oldest -> newest, so sorting by createdAt:desc in the site gives the original order.
 */
const fs = require('node:fs');
const path = require('node:path');
const { createStrapi, compileStrapi } = require('@strapi/strapi');

const DATA_DIR = path.join(__dirname, '..', 'data');
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif' };

const UIDS = {
  blogCategory: 'api::blog-category.blog-category',
  blogPost: 'api::blog-post.blog-post',
  agent: 'api::agent.agent',
  propertyType: 'api::property-type.property-type',
  propertyLocation: 'api::property-location.property-location',
  priceRange: 'api::price-range.price-range',
  property: 'api::property.property',
};

async function uploadImage(strapi, fileName, alt) {
  if (!fileName) return null;
  const existing = await strapi.query('plugin::upload.file').findOne({ where: { name: fileName } });
  if (existing) return existing;
  const filepath = path.join(DATA_DIR, 'uploads', fileName);
  const ext = fileName.split('.').pop().toLowerCase();
  const [file] = await strapi
    .plugin('upload')
    .service('upload')
    .upload({
      files: { filepath, originalFilename: fileName, mimetype: MIME[ext], size: fs.statSync(filepath).size },
      data: { fileInfo: { name: fileName, alternativeText: alt, caption: alt } },
    });
  return file;
}

/** Image blocks in seed.json only carry a file name; Strapi Blocks expect the full media object. */
async function resolveBlocks(strapi, blocks) {
  const out = [];
  for (const block of blocks) {
    if (block.type === 'image') {
      const file = await uploadImage(strapi, block.image.name, block.image.alternativeText);
      const { id, documentId, name, alternativeText, caption, width, height, formats, hash, ext, mime, size, url, previewUrl, provider, createdAt, updatedAt } = file;
      out.push({ ...block, image: { id, documentId, name, alternativeText, caption, width, height, formats, hash, ext, mime, size, url, previewUrl, provider, createdAt, updatedAt } });
    } else {
      out.push(block);
    }
  }
  return out;
}

async function setPublicPermissions(strapi) {
  const role = await strapi.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  for (const uid of Object.values(UIDS)) {
    for (const action of ['find', 'findOne']) {
      const name = `${uid}.${action}`;
      const exists = await strapi.query('plugin::users-permissions.permission').findOne({ where: { action: name, role: role.id } });
      if (!exists) await strapi.query('plugin::users-permissions.permission').create({ data: { action: name, role: role.id } });
    }
  }
}

async function createAll(strapi, uid, items, map = (x) => x) {
  const ids = {};
  for (const item of items) {
    const doc = await strapi.documents(uid).create({ data: await map(item), status: 'published' });
    ids[item.slug] = doc.documentId;
  }
  return ids;
}

async function seed(strapi, { force }) {
  const count = await strapi.documents(UIDS.property).count({});
  if (count > 0 && !force) {
    console.log(`Database already has ${count} properties – skipping (use --force to reseed).`);
    return;
  }
  if (force) {
    for (const uid of Object.values(UIDS)) await strapi.db.query(uid).deleteMany({});
  }

  const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'seed.json'), 'utf8'));

  const categories = await createAll(strapi, UIDS.blogCategory, data.blogCategories);
  const types = await createAll(strapi, UIDS.propertyType, data.propertyTypes);
  const locations = await createAll(strapi, UIDS.propertyLocation, data.propertyLocations);
  const prices = await createAll(strapi, UIDS.priceRange, data.priceRanges);
  console.log('✓ categories, property types, locations and price ranges');

  const agents = await createAll(strapi, UIDS.agent, data.agents, async ({ photo, ...a }) => ({
    ...a,
    photo: (await uploadImage(strapi, photo, a.name)).id,
  }));
  console.log(`✓ ${data.agents.length} agents`);

  await createAll(strapi, UIDS.property, data.properties, async ({ largeImage, smallImage, propertyType, location, priceRange, agent, ...p }) => ({
    ...p,
    largeImage: (await uploadImage(strapi, largeImage, p.name)).id,
    smallImage: (await uploadImage(strapi, smallImage, p.name))?.id ?? null,
    propertyType: types[propertyType],
    location: locations[location],
    priceRange: prices[priceRange],
    agent: agents[agent],
  }));
  console.log(`✓ ${data.properties.length} properties`);

  await createAll(strapi, UIDS.blogPost, data.blogPosts, async ({ thumbnail, coverImage, content, category, author, ...b }) => ({
    ...b,
    thumbnail: (await uploadImage(strapi, thumbnail, b.title)).id,
    coverImage: (await uploadImage(strapi, coverImage, b.title))?.id ?? null,
    content: await resolveBlocks(strapi, content),
    category: categories[category],
    author: agents[author],
  }));
  console.log(`✓ ${data.blogPosts.length} blog posts`);
}

async function main() {
  const force = process.argv.includes('--force');
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    await seed(app, { force });
    await setPublicPermissions(app);
    console.log('✓ Public role can read the published Zestate content');
  } finally {
    await app.destroy();
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
