// Builds the site and then applies the DOCU name to the output.
// Working on the output keeps the source close to upstream BentoPDF, so
// updates still merge and translation keys and package names stay intact.
//
//   node scripts/build-docu.mjs           full build
//   node scripts/build-docu.mjs --quick   English pages only, for local checks
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BRAND = 'DOCU';
const quick = process.argv.includes('--quick');

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL = (
  process.env.SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : 'http://localhost:4179')
).replace(/\/+$/, '');

const env = {
  ...process.env,
  SITE_URL,
  SIMPLE_MODE: 'true',
  DISABLE_GITHUB_STARS: 'true',
  VITE_BRAND_NAME: BRAND,
  VITE_FOOTER_TEXT: 'PDF tools that run in your browser.',
};

function run(command) {
  const result = spawnSync(command, {
    cwd: ROOT,
    env,
    shell: true,
    stdio: 'inherit',
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (quick) {
  run('node scripts/generate-blog.mjs');
  run('node scripts/generate-static-tool-links.mjs');
  run('npx tsc');
  run('npx vite build');
} else {
  run('npm run build');
}

// BentoPDF's own company, product and legal pages do not describe this site.
const REMOVED_PAGES = [
  'about',
  'advertise',
  'contact',
  'faq',
  'hyper-compress',
  'kura',
  'licensing',
  'pdf-converter',
  'pdf-editor',
  'pdf-merge-split',
  'pdf-security',
  'privacy',
  'terms',
];
const REMOVED_FILES = [
  'blog',
  'CHANGELOG.md',
  'funding.json',
  'images/author-alam.jpg',
  'images/badge.svg',
  'images/bentopdf-tools.png',
  'images/ccpa.svg',
  'images/gdpr.svg',
  'images/hipaa.svg',
  'images/nvidia-inception.svg',
  'images/vultr-logo-dark.svg',
  'images/vultr-logo-light.svg',
];
const languages = fs
  .readdirSync(path.join(ROOT, 'public/locales'))
  .filter((entry) => !entry.includes('.'));

for (const dir of ['', ...languages]) {
  for (const page of REMOVED_PAGES) {
    fs.rmSync(path.join(DIST, dir, `${page}.html`), { force: true });
  }
}
for (const file of REMOVED_FILES) {
  fs.rmSync(path.join(DIST, file), { force: true, recursive: true });
}
if (!quick) run('node scripts/generate-sitemap.mjs');

const TEXT_FILE = /\.(html|js|mjs|json|webmanifest|txt|xml)$/;
const removedLink = new RegExp(
  `<a\\b[^>]*href="/(?:[a-zA-Z-]{2,5}/)?(?:${REMOVED_PAGES.join('|')}|blog|docs)(?:[/#?][^"]*)?"[^>]*>([\\s\\S]*?)</a\\s*>`,
  'g'
);

function rebrand(text, file) {
  let out = text;
  if (file.endsWith('.html')) {
    out = out
      .replace(/\s*<meta\s+name="twitter:site"[^>]*>/g, '')
      .replace(
        /<script[^>]*data-bentopdf-organization[^>]*>[\s\S]*?<\/script>/g,
        ''
      )
      .replace(removedLink, '$1');
  }
  if (/\.(html|json)$/.test(file)) {
    // Code still needs the bare host name, page text does not.
    out = out.replace(
      /(?<![\w/@.-])(?:www\.)?bentopdf\.com/g,
      new URL(SITE_URL).host
    );
  }
  return (
    out
      .replace(/https:\/\/(?:www\.)?bentopdf\.com/g, SITE_URL)
      .replace(/Bento PDF/g, BRAND)
      // The footer credit to the original project has to stay (AGPL-3.0).
      .replace(/(?<!Based on )BentoPDF/g, BRAND)
  );
}

let changed = 0;
for (const entry of fs.readdirSync(DIST, { recursive: true })) {
  const rel = entry.toString().replaceAll('\\', '/');
  // Third-party library, shipped exactly as published.
  if (!TEXT_FILE.test(rel) || rel === 'coherentpdf.browser.min.js') continue;
  const full = path.join(DIST, rel);
  if (!fs.statSync(full).isFile()) continue;
  const source = fs.readFileSync(full, 'utf-8');
  const next = rebrand(source, rel);
  if (next === source) continue;
  fs.writeFileSync(full, next);
  changed++;
}
console.log(`[docu] ${changed} files rebranded for ${SITE_URL}`);
