# NexusOS

Static NexusOS app with a bundled Supabase browser client.

## Local development

```sh
npm ci
npm run build
npm run serve
```

Open `http://127.0.0.1:4173`.

## Configuration

The public project URL and publishable key are set in `config.js`. Copy
`config.example.js` when creating another deployment. `config.js` can also be
generated during builds:

```sh
NEXUS_SUPABASE_URL=https://your-project.supabase.co \
NEXUS_SUPABASE_PUBLISHABLE_KEY=your-publishable-key \
npm run build
```

Never use a Supabase secret/service-role key in browser configuration.

## Checks

```sh
npm test
npm run build
```