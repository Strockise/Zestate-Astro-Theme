# Zestate CMS (Strapi 5)

The headless CMS behind the Zestate Astro theme. It holds two CMS systems and ships the demo content.

| CMS      | Content type      | API                        | Used for                         |
| :------- | :---------------- | :------------------------- | :------------------------------- |
| Property | Property          | `/api/properties`          | property listings                |
| Property | Property Type     | `/api/property-types`      | listing filter + type pages      |
| Property | Property Location | `/api/property-locations`  | listing filter + location pages  |
| Property | Price Range       | `/api/price-ranges`        | listing filter + price pages     |
| Property | Agent             | `/api/agents`              | agents, property agent, blog author |
| Blog     | Blog Post         | `/api/blog-posts`          | blog articles                    |
| Blog     | Blog Category     | `/api/blog-categories`     | blog categories                  |

Relations (all many-to-one): Property → Property Type, Property Location, Price Range, Agent; Blog Post → Blog Category, Agent (author). The schemas are in `src/api/*/content-types/*/schema.json`.

Fields worth knowing:

- **Blog Post → Featured on home:** shown in the large card on the home page.
- **Blog Post → Highlighted:** shown in the hero card of the blog page.
- **Blog Post → Thumbnail / Cover image:** the card image and the large image on the article page.
- **Property → Small image / Large image:** the card image and the detail page image.

## Setup

```sh
cp .env.example .env     # then replace every "tobemodified" value with a random secret
npm install
npm run seed             # demo content from data/seed.json + data/uploads
npm run develop          # admin at http://localhost:1337/admin
```

`npm run seed -- --force` deletes the Zestate content and seeds it again. The seed also lets the **Public** role `find`/`findOne` the seven content types, so the Astro theme can read published content without a token. To use a token instead, remove those permissions, create a read-only API token and set `STRAPI_TOKEN` in the Astro project.

`data/seed.json` was generated from the original template's CMS export. Rich text was converted to Strapi Blocks.

## Strapi MCP server

The [Strapi MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server) is enabled in `config/server.ts` (`mcp.enabled`; set `MCP_ENABLED=false` to turn it off). AI clients can then list, create, update, publish and delete properties, agents, blog posts and the taxonomies, and browse the Media Library.

1. Start Strapi and open **Settings → Admin tokens**. Create a token with the Content Manager permissions the client should have.
2. Connect a client, for example Claude Code:

   ```sh
   claude mcp add strapi-mcp --transport http http://localhost:1337/mcp -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
   ```

Tools are named after each content type, for example `list_property`, `get_blog-post`, `update_agent`, `publish_property`. Updates validate the type's required fields, so send them with each update (for an agent: `name`, `slug` and `photo`).

Per the Strapi docs, the MCP server cannot change content-type schemas or upload files. Change schemas in the Content-Type Builder (or the schema files) and upload images in the Media Library, then reference them by id.

## Deploying

Use any Node host or Strapi Cloud. For production, switch `DATABASE_CLIENT` to Postgres or MySQL and use a cloud upload provider (S3, Cloudinary, …). Then set `STRAPI_URL` in the Astro project's host to the public Strapi URL.
