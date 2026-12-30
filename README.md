# PawCore Admin

The admin panel of **PawCore**, a web CMS that you can extend with your own plugins.
Built with Vue 3, TypeScript, Vite and Tailwind CSS 4.

## Features

- Pages and articles with a rich text editor and SEO fields
- Menus, site settings and landing page appearance
- Languages and translations
- Contact form messages
- File manager
- Users, roles and permissions
- Plugins: add your own menus and screens without rebuilding the panel

## Repositories

| Repository | Role |
|---|---|
| `pawcore-fe-admin` | This admin panel |
| `go-pawcore` | Backend API and plugin runtime |
| `pawcore-fe-landing` | Public website (Nuxt, server-side rendered) |
| `pawcore-file-service` | Uploads, downloads and image compression |

## Requirements

Node.js 22 (recommended), pnpm 10 and a running `go-pawcore`.
The file manager also needs `pawcore-file-service`.

## Getting started

```bash
pnpm install
cp .env.example .env
pnpm dev             # http://localhost:5173
```

| Command | Purpose |
|---|---|
| `pnpm type-check` | Check TypeScript types |
| `pnpm build` | Build into `dist/` |
| `pnpm preview` | Preview the build |
| `pnpm lint` | Lint and auto-fix |

## Configuration

| Variable | Description |
|---|---|
| `VITE_API_URL` | Leave empty in development. In production, set the API URL and add the panel's origin to `CORS_ALLOWED_ORIGINS`, or serve both from one domain. It is fixed at build time. |
| `GATEWAY_URL` | Where the dev server proxies `/api`. Default: `http://localhost:8080`. |

## Plugins

A plugin's frontend is one script and one CSS file, served by the backend. The script registers itself
in `window.__pawcorePlugins[<name>]`, and the panel calls its `install()` function with a context that
provides the plugin's own API, permission checks, toasts and confirm dialogs.

Plugins must use the panel's copies of Vue and Vue Router (`window.Vue`, `window.VueRouter`) instead of
bundling their own. See `src/lib/plugins.ts`. Install trusted plugins only.

## Sessions and permissions

- The access and refresh tokens are stored in `localStorage` (`gocms.session`), so never use `v-html`
  on untrusted content.
- An expired access token is refreshed automatically.
- Routes are guarded by `meta.perm`. This only shapes the interface; the server checks every request.

## License

See [LICENSE](LICENSE).
