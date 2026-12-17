const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');

test('HTML uses local Supabase and configuration assets', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /src="vendor\/supabase\.min\.js"/);
  assert.match(html, /src="config\.js"/);
  assert.doesNotMatch(html, /cdn\.jsdelivr\.net/);
});

test('JavaScript modules pass syntax checks', () => {
  const files = fs.readdirSync(path.join(root, 'modules'))
    .filter(name => name.endsWith('.js'))
    .map(name => path.join(root, 'modules', name));

  for (const file of [path.join(root, 'src', 'supabase-entry.js'), ...files]) {
    assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', file]));
  }
});

test('required app assets exist', () => {
  for (const file of [
    'favicon.svg',
    'manifest.webmanifest',
    'config.example.js',
    'vendor/supabase.min.js'
  ]) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing`);
  }
});

test('privacy notice contains no placeholder operator or contact fields', () => {
  const privacy = fs.readFileSync(path.join(root, 'Privacy.html'), 'utf8');
  assert.doesNotMatch(privacy, /\[YOUR NAME OR BUSINESS\]|\[YOUR EMAIL\]|\[YOUR COUNTRY\]/);
  assert.match(privacy, /contact that operator directly/i);
});

test('privacy routes and 404 page exist', () => {
  for (const file of ['Privacy.html', 'privacy.html', '404.html']) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing`);
  }
});
