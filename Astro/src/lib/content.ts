import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blogPosts'>['data'];
export type Agent = CollectionEntry<'agents'>['data'];
export type Property = CollectionEntry<'properties'>['data'];
export type Term = CollectionEntry<'blogCategories'>['data'];

type Collection = 'blogPosts' | 'agents' | 'properties' | 'blogCategories' | 'propertyTypes' | 'propertyLocations' | 'priceRanges';

/** Entries in Strapi order (newest first). */
async function ordered<C extends Collection>(name: C) {
  return (await getCollection(name)).map((e) => e.data).sort((a, b) => a.order - b.order) as CollectionEntry<C>['data'][];
}

export const getPosts = () => ordered('blogPosts');
export const getAgents = () => ordered('agents');
export const getProperties = () => ordered('properties');
export const getBlogCategories = () => ordered('blogCategories');
export const getPropertyTypes = () => ordered('propertyTypes');
export const getPropertyLocations = () => ordered('propertyLocations');
export const getPriceRanges = () => ordered('priceRanges');

/** URL helpers – the route structure of the original site. */
export const paths = {
  post: (slug: string) => `/blog/${slug}`,
  category: (slug: string) => `/blog-category/${slug}`,
  agent: (slug: string) => `/agents/${slug}`,
  property: (slug: string) => `/property-product/${slug}`,
  propertyType: (slug: string) => `/property-type/${slug}`,
  propertyLocation: (slug: string) => `/property-location/${slug}`,
  priceRange: (slug: string) => `/property-price/${slug}`,
};

/** Detail pages linked from the menu's "Pages" dropdown (first entry of each collection). */
export async function getFirstPaths() {
  const [posts, agents, properties] = await Promise.all([getPosts(), getAgents(), getProperties()]);
  const highlighted = posts.find((p) => p.highlighted) ?? posts[0];
  return {
    blog: highlighted ? paths.post(highlighted.slug) : '/blog',
    agents: agents[0] ? paths.agent(agents[0].slug) : '/agents',
    properties: properties[0] ? paths.property(properties[0].slug) : '/listing',
  };
}
