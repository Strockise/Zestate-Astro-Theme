# Zestate – Real Estate Astro Theme

A real estate theme for **Astro 7** with property listings, agents and a blog, all managed in **Strapi 5**.

**Live demo:** https://zestate-astro-theme.vercel.app · **Source:** https://github.com/Strockise/Zestate-Astro-Theme

**Pages:** two home pages, About, Services (Buying, Selling, Consulting), Listing, Agents, Blog, Contact, Search and 404, plus pages generated from Strapi for every property, agent, blog post, blog category, property type, location and price range.

## Quick start

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev        # http://localhost:4321
```

The theme ships with a snapshot of the demo content (`src/data/strapi/` and `public/cms/`), so it runs and builds without Strapi. To edit content, run the Strapi project in `../Strapi` and point the theme at it (see below).

| Command            | Action                                                    |
| :----------------- | :-------------------------------------------------------- |
| `npm run dev`      | Start the dev server                                      |
| `npm run build`    | Build the static site into `dist/`                        |
| `npm run preview`  | Preview the production build                              |
| `npm run snapshot` | Save the current Strapi content into the theme (see below) |

## Content from Strapi

Two CMS systems, both in Strapi:

| CMS      | Strapi collection                         | Pages                                                                 |
| :------- | :---------------------------------------- | :-------------------------------------------------------------------- |
| Property | Property                                  | `/property-product/[slug]`, cards on Home, Home Two, Listing, Search  |
| Property | Property Type, Property Location, Price Range | `/property-type/[slug]`, `/property-location/[slug]`, `/property-price/[slug]`, listing filters |
| Property | Agent                                     | `/agents`, `/agents/[slug]`, About page team, agent card on properties |
| Blog     | Blog Post                                 | `/blog`, `/blog/[slug]`, blog cards on Home and Home Two              |
| Blog     | Blog Category                             | `/blog-category/[slug]`, blog category filter                         |

Relations: a property has one type, location, price range and agent; a blog post has one category and one author (an agent).

How the content is used:

- Every list is sorted newest first (by creation date in Strapi).
- **Home:** the four newest properties; the blog post with **Featured on home** in the large card and the three newest other posts next to it.
- **Blog:** the post marked **Highlighted** fills the hero card; the grid lists the other posts.
- Only published entries appear on the site.

### Connecting to Strapi

```sh
cp .env.example .env
```

| Variable       | Description                                                                                   |
| :------------- | :-------------------------------------------------------------------------------------------- |
| `STRAPI_URL`   | Strapi base URL, e.g. `http://localhost:1337`. Leave empty to build from the snapshot.       |
| `STRAPI_TOKEN` | Optional read-only API token. Not needed when the Public role can read the content (default). |
| `SITE_URL`     | Your production URL, used for canonical and Open Graph URLs.                                  |

With `STRAPI_URL` set, the content collections (`src/content.config.ts`) load every entry from the Strapi REST API when the dev server starts and at build time, and copy the media into `public/cms/`. Restart `npm run dev` to see content changes.

### Publishing content changes

The site is static, so it is rebuilt to show new content. Either:

- **Strapi reachable from your host:** set `STRAPI_URL` (and `STRAPI_TOKEN`) in the host's environment variables and redeploy after editing content (for example with a Strapi webhook that calls your host's deploy hook), or
- **Strapi only on your machine:** run `npm run snapshot` with `STRAPI_URL` set, commit `src/data/strapi/` and `public/cms/`, and push. The host builds from the snapshot.

## Project structure

```text
public/
  cms/                    Media copied from Strapi
  css/lenis.css           Smooth-scroll styles
  images/, fonts/         Theme images and the Titillium Web font
  js/interactions.js      Animation and interaction runtime (from the original template)
  js/jquery-3.5.1.min.js  Required by interactions.js
  js/lenis.min.js         Smooth scrolling
scripts/strapi-snapshot.mjs  `npm run snapshot`
src/
  components/             Navbar, Footer, Cta, FaqSection, PrimaryButton, SeoMeta
  components/cards/       PropertyCard, BlogCard, AgentCard
  components/listing/     Listing hero, search, filters and property grid
  components/blog/        Blog hero, category filter and post grid
  config/config.json      Site name, SEO defaults, credits, contact form endpoint
  config/menu.json        Menu and footer links
  content.config.ts       Content collections loaded from Strapi
  data/strapi/            Content snapshot (used when STRAPI_URL is empty)
  layouts/BaseLayout.astro
  lib/                    Strapi client, content helpers, rich text renderer
  pages/                  One file per route
  styles/                 Theme CSS
```

## Customizing

- **Site name, SEO, credits:** `src/config/config.json`. Replace `public/images/open_graph.webp` for the social preview image.
- **Menu and footer links:** `src/config/menu.json`. Items with `firstOf` link to the first entry of a collection (used by the "Pages" dropdown).
- **Contact form:** set `contact.formAction` in `config.json` to a form endpoint (for example Formspree). When it is empty the form shows the success message without sending anything.
- **Search:** the listing search box opens `/search?query=…`, which filters the property cards by name, address, type and location in the browser.

### Working with the animations

`public/js/interactions.js` plays the original animations. It finds them through the `pageId` given to `BaseLayout` and the `data-w-id` attributes in the markup, and several elements start from an inline `style` (for example `opacity:0`) that the animation changes. Keep these attributes when you edit markup, or the related animations stop working. Pages need a full page load, so do not add Astro's `<ClientRouter />`.

## Deploying

Build with `npm run build` and deploy `dist/` to any static host. On Vercel, import the repository and set the **Root Directory** to `Astro`; Vercel detects Astro automatically.

## Credits

Images and design come from the original Zestate template. The footer credits can be changed in `src/config/config.json`.
