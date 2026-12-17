# Zestate — Astro + Strapi real estate theme

A real estate theme for **Astro 7**, with properties, agents and a blog managed in **Strapi 5**.

**Live demo:** https://zestate-astro-theme.vercel.app

| Folder              | What it is                                                                                     |
| :------------------ | :--------------------------------------------------------------------------------------------- |
| [`Astro/`](Astro)   | The Astro theme (pages, components, styles). See [Astro/README.md](Astro/README.md).           |
| [`Strapi/`](Strapi) | The Strapi CMS with the content types and demo content. See [Strapi/README.md](Strapi/README.md). |

## Quick start

Requires Node.js 22.12+.

```sh
# 1. CMS
cd Strapi
cp .env.example .env      # then replace the "tobemodified" secrets
npm install
npm run seed              # demo properties, agents, blog posts and images
npm run develop           # http://localhost:1337/admin

# 2. Site (in a second terminal)
cd Astro
cp .env.example .env      # STRAPI_URL=http://localhost:1337
npm install
npm run dev               # http://localhost:4321
```

The theme also builds without Strapi, from the content snapshot it ships with (leave `STRAPI_URL` empty).

## Features

- Two home pages, About, Services (Buying, Selling, Consulting), Listing with search and filters, Agents, Blog, Contact and 404
- Property, agent, blog post, blog category, property type, location and price range pages generated from Strapi
- Strapi Blocks rich text, responsive images, SEO and Open Graph tags
- Fully static output: Strapi media is copied into the build, so any static host works
- Strapi MCP server enabled for AI-assisted content editing
