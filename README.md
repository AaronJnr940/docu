# DOCU

PDF tools that run in your browser: merge, split, edit, sign, compress and convert. Files are processed on your device and are not uploaded.

## Based on BentoPDF

DOCU is a modified version of [BentoPDF](https://github.com/alam00000/bentopdf) 2.8.12 by its authors and contributors, and is not affiliated with or endorsed by them. Changes made in December 2026:

- DOCU name, icon and a darker colour palette
- The plain homepage instead of the marketing one, with a compact tool list on phones
- A save sheet to rename, download or share finished files
- BentoPDF's company, product, legal, blog and documentation pages left out of the built site

## Run it

Needs Node.js 20 or newer. On Windows, run the commands in Git Bash and set `npm_config_script_shell` to your `bash.exe`.

```bash
npm ci
npm run build:docu    # writes dist/
```

`node scripts/build-docu.mjs --quick` builds the English pages only, for quick checks.

The BentoPDF name is replaced in the built files by [scripts/build-docu.mjs](scripts/build-docu.mjs). The source still says BentoPDF in many places on purpose, so upstream updates merge cleanly.

Set `SITE_URL` to the public address when building. Search engines are asked not to index the site unless `ALLOW_INDEXING=true` is also set.

## Licence

[AGPL-3.0](LICENSE), the same as BentoPDF. If you change this and host it for others, you have to offer them your source code too.
