const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const vendor = path.join(root, 'vendor');
fs.mkdirSync(vendor, { recursive: true });

execFileSync(
  path.join(root, 'node_modules', '.bin', 'esbuild'),
  [
    path.join(root, 'src', 'supabase-entry.js'),
    '--bundle',
    '--minify',
    '--format=iife',
    '--global-name=SupabaseBundle',
    '--outfile=' + path.join(vendor, 'supabase.min.js')
  ],
  { stdio: 'inherit', cwd: root }
);

const url = process.env.NEXUS_SUPABASE_URL;
const key = process.env.NEXUS_SUPABASE_PUBLISHABLE_KEY;
if (url && key) {
  fs.writeFileSync(
    path.join(root, 'config.js'),
    `window.NEXUS_CONFIG = ${JSON.stringify({ supabaseUrl: url, supabasePublishableKey: key }, null, 2)};\n`
  );
}
