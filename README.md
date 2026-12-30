# Solvotify

## Local preview

With Node.js 22 or later, run `npm start` or `node server.mjs` from this folder. Open [the local site](http://127.0.0.1:3000). The site uses built-in Node modules and needs no package installation.

## Inquiries

The forms at `/contact` and `/inquiry` save validated briefs to `public.project_inquiries` in Supabase. Review them in the project’s Table Editor and reply using the visitor’s email address. Existing `.inquiries/` files are kept separately.

1. Open the [Solvotify Supabase project](https://supabase.com/dashboard/project/ripkklszejeaizpsihii). Its Data API is enabled, and the inquiry table has been created.
2. For a new database, authenticate the Supabase CLI, run `supabase link --project-ref YOUR_PROJECT_REF` from this workspace, and run `supabase db push` to apply the migration. [Supabase migration guide](https://supabase.com/docs/guides/deployment/database-migrations)
3. Copy `.env.example` to `.env`. Set the HTTPS project URL and a server secret key beginning with `sb_secret_`. The server loads `.env` on startup. On a hosted server, use the hosting provider’s environment settings. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
4. Restart the server, submit a disposable test brief through the website, and check for the row in `project_inquiries`. A failed save shows a retry message and keeps the form entries.

| Setting | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `HOST` | `127.0.0.1` | Address to listen on |
| `SUPABASE_URL` |  | HTTPS URL of the Supabase project |
| `SUPABASE_SECRET_KEY` |  | Server-only Supabase secret key |
| `SOLVOTIFY_CONTACT_EMAIL` | `solvotify@gmail.com` | Optional override for the email address on Contact |

The migration enables row-level security. It gives the Supabase server role insert access and revokes access from browser roles. Serve the public website over HTTPS.

## Inquiry admin panel

Set `ADMIN_PASSWORD` in the private `.env` file to a unique password of at least 20 characters. Apply the admin read migration, restart the server and open `/admin`. The username is `admin`. The browser prompts for the password, and the panel lists incoming briefs in reverse chronological order. Serve the admin page over HTTPS outside local development.

## Site content

`content.mjs` holds service descriptions, concept studies and poster captions. Aerial, Fieldwork and Relay are labeled as concepts. The founder profile is at `/about#founder`.

The original poster PNGs and smaller gallery images are in `public/assets/posters/`. The original logo is in `public/assets/solvotify-logo.jpg` and the site uses the background-free logo at `public/assets/solvotify-logo-transparent.png`. Both founder profiles use the supplied portrait at `public/assets/raza-muhammad-founder.jpg`.

The homepage hero uses `public/assets/hero-chrome-ribbon.jpg`, generated with the built-in image tool from a brief for a brushed silver ribbon edged with mint acrylic against a deep-green studio backdrop.

The Aerial storefront uses `public/assets/aerial-studio.jpg`, original artwork generated with the built-in image tool. The brief called for a technical backpack on a charcoal plinth with mint-toned studio lighting and space for storefront text.
