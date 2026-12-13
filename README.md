# Separator

Browser app where you paste a YouTube link, pick stems (vocals, instrumental, drums, bass), then play or download each one. It's a Vite + React single page. Apart from a health ping that keeps the three Render services awake, it talks only to Supabase: Auth, the `separations` table and Realtime through supabase-js, and the `api` Edge Function (the gateway) for starting a separation and fetching stem files.

## Environment variables

| Variable                      | Value                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`           | `https://<ref>.supabase.co`                                                      |
| `VITE_SUPABASE_ANON_KEY`      | The project's anon (public) key, from its API settings in the Supabase dashboard |
| `VITE_DOWNLOAD_SERVICE_URL`   | The download service's Render URL, e.g. `https://<name>.onrender.com`            |
| `VITE_SEPARATION_SERVICE_URL` | The separation service's Render URL                                              |
| `VITE_STORAGE_SERVICE_URL`    | The storage service's Render URL                                                 |

Vite bakes these into the build, so they're read when you run `pnpm dev` or `pnpm build`, not when the page loads. All of them are safe to ship to the browser: row-level security and the gateway's JWT check do the protecting.

For a local run, put them in `.env.local` (git ignores it).

The two service URLs are used only for the health ping. The page calls `/health` on both when it loads and then every minute, in background tabs too, so the free Render services don't spin down. Until both answer, the Separate button shows a spinner, and hovering or tapping it lists which service is still starting. The services send no CORS headers, so the ping uses `no-cors` and any answer counts as up, even an error page.

## Run it locally

```bash
pnpm install
pnpm dev
```

The app opens on `http://localhost:5173`. Calls to the gateway only work from origins listed in its `WEB_ORIGIN` secret, so add `http://localhost:5173` there while you develop. Also add `http://localhost:5173/**` to the Redirect URLs in Supabase Auth's URL settings, or confirmation links lead to the Site URL instead of your local app.

## Checks

```bash
pnpm lint          # oxlint, with the voisen/* rules from lint/plugin.mjs
pnpm format:check  # oxfmt; pnpm format fixes the files
pnpm typecheck
pnpm test          # vitest: the YouTube link check, the options' round trip through the URL, the sign-up password and terms rules, the monthly count's month boundary, and how Realtime changes update the list
```

## Deploy as a Render Static Site

1. In the Render dashboard, create a **Static Site** from this repo.
2. Build command: `pnpm install --frozen-lockfile && pnpm build`
3. Publish directory: `dist`
4. Add the five `VITE_*` variables under Environment. Changing one later needs a new deploy, since the values are baked in at build time.
5. Once the site has its `onrender.com` URL:
   - add that URL to the gateway's `WEB_ORIGIN` secret, or the browser blocks the calls that start a separation and fetch stem files;
   - set it as the Site URL in Supabase Auth's URL settings, so the link in the confirmation email leads back to the app;
   - add it with `/**` on the end (e.g. `https://<name>.onrender.com/**`) to the Redirect URLs there. The confirmation link comes back with the YouTube link and stems picked before sign-up in its query string, which fills in the form. Supabase replaces a redirect that isn't on the list with the bare Site URL, which drops them.

The app is one page with no client-side routes, so it needs no rewrite rules.
