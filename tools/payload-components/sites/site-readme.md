# {{title}}

This is a standalone Next.js site with Payload CMS, SQLite and the
[{{title}} design](https://www.payload-components.xyz/templates/{{slug}}).
The public pages read published content from your database.

## Start locally

Use Node.js 24.22.3 or a newer 24.x and pnpm 10. See `package.json` for
other supported versions. Run these commands from this directory.

```sh
pnpm install
pnpm seed
pnpm dev
```

1. Open [Payload Admin](http://localhost:3000/admin) and create the first
   administrator before sharing the server. The project has no default login.
2. Open [the homepage](http://localhost:3000/) in a second tab.
3. In **Pages**, open the page with the `/` route. Edit a headline in its
   layout and save a draft. The public page keeps showing the published
   text. Publish your change and refresh the homepage to see it.

`pnpm seed` publishes five sample pages in `site.db`. It skips existing slugs,
including drafts, and can recreate a missing sample page. Run it only on a
development database. For everyday editing, just run `pnpm dev`.

The CLI creates a private `.env` with a random `PAYLOAD_SECRET`. For a ZIP or
fresh checkout, the first local seed creates it. Restore your original secret
when moving an existing database. Keep `.env`, `site.db` and `media/` out of Git.

## What you can edit

- **Pages** controls the text, links and order of the layout blocks. Each
  page has a fixed route. The `home` slug serves `/`.
- **Site settings** controls navigation labels. If the design uses image
  files, choose replacements from **Media** in **Artwork**. Clear a field
  to restore the bundled image. Saving settings takes effect immediately.
  Media uploads are public.
- **Submissions** stores messages from contact and signup forms that post
  to `/submit`. Change required contact fields in **Pages**. Test with sample
  data and check the record in Admin. Email
  delivery, subscriptions, bookings and payments need your own integration.

For design changes, start with
[`Shell.tsx`](src/components/site/templates/{{slug}}/Shell.tsx) and
[`theme.css`](src/components/site/templates/{{slug}}/theme.css). The custom
interactions, brand elements and fonts live in the project source. Check
links and artwork when you move or remove sections.

| To change                                | Start here                                                              |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| Collections, authentication and database | [Payload config](src/payload.config.ts)                                 |
| Available layout blocks and fields       | [Block registry](src/blocks/index.ts)                                   |
| Page layout and rendering                | [SitePage](src/site/SitePage.tsx) and [Sections](src/site/Sections.tsx) |
| Initial page data and routes             | [Seed data](src/site-data.json) and [seed script](src/seed.ts)          |
| Artwork sources and credits              | [Asset notes](public/templates/{{slug}}/PROVENANCE.md)                  |

## Before launch

- Replace fictional contact details, claims and testimonials. Check every
  link, form and integration. Review the asset credits and font licenses
  alongside the [code license](LICENSE).
- Keep the database and uploaded media on persistent storage. Back up both
  and plan database migrations for schema changes. Configure the production
  secret separately and create the first admin on the target database privately.
- Review who can access submissions, how long to keep them and how to limit
  spam before collecting real messages.
- If a proxy changes the hostname or terminates HTTPS, set `SITE_ORIGIN`
  on the server to the public origin, for example `https://www.example.com`.
  Include the port if nonstandard. Restart and test a submission from that
  address. The inbox rejects submissions from other origins.
- Stop the development server, run `pnpm typecheck` and `pnpm build`, then
  use `pnpm start` to test the production build. Check the five routes on
  mobile and desktop and confirm a draft stays private.
