# Skiftra

Shift planning for restaurants, cafés and shops: a weekly schedule, open shifts
that need cover, the team, and time off requests.

> Skiftra is a fictional product. This repository is a demo used to show
> [CoRoid Globalization](https://coroid.ai/features/globalization).

Live: https://skiftra.github.io/skiftra-app/

## Develop

```bash
npm install
npm run dev
```

## Languages

UI text lives in `src/locales/<language>.json` (i18next JSON, English is the
source). Every file in that folder shows up in the language switcher, and
`?lang=<code>` opens the app in that language.

### Translation maintenance

`.coroid/i18n.json` connects the catalogs to CoRoid's translation engine. It
declares the source locale, the target locales, the `ui` catalog
(`src/locales/{locale}.json`, nested i18next JSON), the derived `en-GB` catalog,
protected terms and locale instructions. The catalogs are maintained by the
engine, not by hand.

Use the pinned CLI (`cli.version` / `cli.sha256` in `.coroid/i18n.json`) and
verify its checksum before running anything. Then:

```bash
node /path/to/coroid-i18n.mjs config validate
node /path/to/coroid-i18n.mjs check
node /path/to/coroid-i18n.mjs translate --changed --transport coroid
```

`translate` needs a CoRoid translation session, passed as `--session <url>` or
through the `COROID_I18N_SESSION` environment variable; the session URL is
never committed. `--changed` only translates keys that are new or changed, and
existing human translations are left alone unless `--overwrite-human` is given.
The `check` command reads the engine state in `.coroid/i18n-cache/`, which is
committed alongside the catalogs.
