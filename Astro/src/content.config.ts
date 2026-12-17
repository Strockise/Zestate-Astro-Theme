/*
 * Two CMS systems, both served by Strapi (see ../Strapi):
 *
 *  Blog CMS      blog-posts ──many-to-one──> blog-categories
 *                blog-posts ──many-to-one──> agents (author)
 *
 *  Property CMS  properties ──many-to-one──> property-types, property-locations, price-ranges, agents
 *
 * Every collection is keyed by slug, so pages can call getEntry('properties', slug).
 * `order` keeps Strapi's sort (newest first).
 */
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { loadCollection, toImg, localizeBlocks, type StrapiMedia } from './lib/strapi';

const img = z.object({ src: z.string(), srcset: z.string().optional(), alt: z.string(), width: z.number().optional(), height: z.number().optional() });
const ref = z.object({ slug: z.string(), name: z.string() });

type NameSlug = { name: string; slug: string };
const toRef = (r: NameSlug | null | undefined) => (r ? { slug: r.slug, name: r.name } : null);

/** A simple "name + slug" collection (categories, types, locations, price ranges). */
const taxonomy = (endpoint: string) =>
  defineCollection({
    loader: async () => (await loadCollection<NameSlug>(endpoint)).map((t, order) => ({ id: t.slug, order, ...toRef(t)! })),
    schema: z.object({ order: z.number(), slug: z.string(), name: z.string() }),
  });

interface StrapiAgent extends NameSlug {
  photo: StrapiMedia | null;
  designation: string | null;
  email: string | null;
  phone: string | null;
  bio: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
}

const agents = defineCollection({
  loader: async () =>
    (await loadCollection<StrapiAgent>('agents')).map((a, order) => ({
      id: a.slug,
      order,
      slug: a.slug,
      name: a.name,
      photo: toImg(a.photo, a.name),
      designation: a.designation ?? '',
      email: a.email ?? '',
      phone: a.phone ?? '',
      bio: a.bio ?? '',
      linkedinUrl: a.linkedinUrl ?? '',
      instagramUrl: a.instagramUrl ?? '',
    })),
  schema: z.object({
    order: z.number(),
    slug: z.string(),
    name: z.string(),
    photo: img.nullable(),
    designation: z.string(),
    email: z.string(),
    phone: z.string(),
    bio: z.string(),
    linkedinUrl: z.string(),
    instagramUrl: z.string(),
  }),
});

interface StrapiProperty extends NameSlug {
  address: string | null;
  description: string | null;
  largeImage: StrapiMedia | null;
  smallImage: StrapiMedia | null;
  bedrooms: number | null;
  bathrooms: number | null;
  squareFootage: string | null;
  parking: string | null;
  price: string | null;
  propertyType: NameSlug | null;
  location: NameSlug | null;
  priceRange: NameSlug | null;
  agent: (Pick<StrapiAgent, 'name' | 'slug' | 'designation' | 'photo' | 'linkedinUrl' | 'instagramUrl'>) | null;
}

const properties = defineCollection({
  loader: async () =>
    (await loadCollection<StrapiProperty>('properties')).map((p, order) => {
      const largeImage = toImg(p.largeImage, 'Property Image');
      return {
        id: p.slug,
        order,
        slug: p.slug,
        name: p.name,
        address: p.address ?? '',
        description: p.description ?? '',
        largeImage,
        smallImage: toImg(p.smallImage, 'Property Image') ?? largeImage,
        bedrooms: p.bedrooms ?? 0,
        bathrooms: p.bathrooms ?? 0,
        squareFootage: p.squareFootage ?? '',
        parking: p.parking ?? '',
        price: p.price ?? '',
        propertyType: toRef(p.propertyType),
        location: toRef(p.location),
        priceRange: toRef(p.priceRange),
        agent: p.agent
          ? {
              slug: p.agent.slug,
              name: p.agent.name,
              designation: p.agent.designation ?? '',
              photo: toImg(p.agent.photo, p.agent.name),
              linkedinUrl: p.agent.linkedinUrl ?? '',
              instagramUrl: p.agent.instagramUrl ?? '',
            }
          : null,
      };
    }),
  schema: z.object({
    order: z.number(),
    slug: z.string(),
    name: z.string(),
    address: z.string(),
    description: z.string(),
    largeImage: img.nullable(),
    smallImage: img.nullable(),
    bedrooms: z.number(),
    bathrooms: z.number(),
    squareFootage: z.string(),
    parking: z.string(),
    price: z.string(),
    propertyType: ref.nullable(),
    location: ref.nullable(),
    priceRange: ref.nullable(),
    agent: z
      .object({ slug: z.string(), name: z.string(), designation: z.string(), photo: img.nullable(), linkedinUrl: z.string(), instagramUrl: z.string() })
      .nullable(),
  }),
});

interface StrapiPost {
  title: string;
  slug: string;
  date: string;
  readTime: string | null;
  thumbnail: StrapiMedia | null;
  coverImage: StrapiMedia | null;
  content: unknown[] | null;
  featuredOnHome: boolean | null;
  highlighted: boolean | null;
  category: NameSlug | null;
  author: (NameSlug & { designation: string | null; photo: StrapiMedia | null }) | null;
}

const blogPosts = defineCollection({
  loader: async () =>
    (await loadCollection<StrapiPost>('blog-posts')).map((b, order) => {
      const thumbnail = toImg(b.thumbnail, 'Blog Image');
      return {
        id: b.slug,
        order,
        slug: b.slug,
        title: b.title,
        date: b.date,
        readTime: b.readTime ?? '',
        thumbnail,
        coverImage: toImg(b.coverImage, 'Blog Image') ?? thumbnail,
        content: localizeBlocks(b.content ?? []),
        featuredOnHome: !!b.featuredOnHome,
        highlighted: !!b.highlighted,
        category: toRef(b.category),
        author: b.author
          ? { slug: b.author.slug, name: b.author.name, designation: b.author.designation ?? '', photo: toImg(b.author.photo, b.author.name) }
          : null,
      };
    }),
  schema: z.object({
    order: z.number(),
    slug: z.string(),
    title: z.string(),
    date: z.coerce.date(),
    readTime: z.string(),
    thumbnail: img.nullable(),
    coverImage: img.nullable(),
    // Strapi "blocks" rich text – rendered by src/lib/blocks.ts
    content: z.array(z.any()),
    featuredOnHome: z.boolean(),
    highlighted: z.boolean(),
    category: ref.nullable(),
    author: z.object({ slug: z.string(), name: z.string(), designation: z.string(), photo: img.nullable() }).nullable(),
  }),
});

export const collections = {
  blogCategories: taxonomy('blog-categories'),
  blogPosts,
  agents,
  propertyTypes: taxonomy('property-types'),
  propertyLocations: taxonomy('property-locations'),
  priceRanges: taxonomy('price-ranges'),
  properties,
};
