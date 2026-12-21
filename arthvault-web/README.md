# arthvault-web

React 18 frontend for Arthvault, plus a small Express server (`server/`) that serves the build and
handles the `/auth?token=` login links.

This code was recovered from editor caches and about 42% of it was lost. It runs in **gap mode**:
screens whose code was lost show a "Not recovered" card instead of breaking the app.

## Run locally

```bash
cp .env.example .env      # fill in values; never commit .env
npm install
npm start                 # dev server on http://localhost:3000 (needs the API on :10000)
```

Create React App 4 on Node 17 or newer needs the legacy OpenSSL flag:

```bash
NODE_OPTIONS=--openssl-legacy-provider npm start
NODE_OPTIONS=--openssl-legacy-provider DISABLE_ESLINT_PLUGIN=true GENERATE_SOURCEMAP=false npm run build
```

## Deploy

1. Set `REACT_APP_REQUEST_BASE_URL` (the API, ending in `/api/v1`), `REACT_APP_SITE_URL` and the brand
   values in `.env`, then run the build. `REACT_APP_*` values are baked into the build, so never put secrets in them.
2. Serve it with `PORT=8080 node server/index.js`. The server also needs `JWT_SECRET` (the same value as
   in `arthvault-api/.env`) and the `DB_*` values, which it uses for `/auth` token logins.
3. Put both behind HTTPS (for example nginx or Caddy) on your own domain.

No fonts, scripts or images are loaded from third-party CDNs.
