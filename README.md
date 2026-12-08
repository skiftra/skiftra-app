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

### Translation picking

Granted contributors can pick a translated string on the site and suggest a
better translation in the CoRoid portal. Picking is opt-in:

```
https://skiftra.github.io/skiftra-app/?lang=sv&coroid-translate=1
```

An ordinary visit loads no picker and no extra catalogue. The translate-mode
module — and with it the frozen `@coroid/translate-mode` package and its
styles — is a separate chunk that is requested only when `coroid-translate=1`
is present, and the source and current-locale catalogues are flattened in
memory from the bundles the page already renders (`ui`, i18next namespace
`translation`). Nothing is fetched for the picker and no translation is
hand-edited.

While picking:

- pointer or touch: click or tap a translated string;
- keyboard: `Tab` to a control (sidebar entries, buttons) or to a string
  marked with `data-i18n-key`, then press `Enter` or `Space`;
- `Escape` leaves picking mode and the page behaves normally again.

The site's own language switcher stays usable while picking, so a contributor
can change locale without reloading. The picked string is resolved by its text
(an element with `data-i18n-key` wins), exact text first and then messages with
`{{placeholders}}`, and every matching key is kept: "Personal" in Swedish is
both `nav.team` and `team.title`, and both identities are offered instead of
guessing one. Text with no catalogue entry is not guessed either — the pick
gets a warning ring instead of a popup.

The candidate (app, locale, page URL, and every matching key with its source
text and current value) travels to the CoRoid portal only in the popup URL
fragment (`https://client.coroid.ai/translate#…`). Site code holds no
credentials and makes no authenticated request; the portal signs the
contributor in itself.

#### Owner setup after merge

Setup becomes ready only after this change is merged to the synced default
branch. The exact site URLs recorded for review in
`src/translate-mode/config.ts` (`TRANSLATE_MODE_SITE_ORIGINS`) are:

| Site | URL |
| --- | --- |
| Production (GitHub Pages) | `https://skiftra.github.io/skiftra-app/` |
| Local dev (Vite) | `http://localhost:5173/skiftra-app/` |
| Local dev (loopback) | `http://127.0.0.1:5173/skiftra-app/` |
| Local preview (`npm run preview`) | `http://127.0.0.1:4173/skiftra-app/` |

There are no wildcards, and this repository neither enables an origin nor
allows public or anonymous submissions: the owner enables the origins and
grants project/locale access in CoRoid under Quality → Translations, and
suggestion intake stays gated by contributor grants.

Suggestions are reviewed in the portal; once accepted they are applied by the
engine, not by hand. Run the pinned CLI as described above (a fresh
`--session`, `translate --changed --transport coroid`) and commit the catalogs
and `.coroid/i18n-cache/` it writes.

#### Pinned picker

`package.json` depends on the frozen artifact by exact URL —
`https://client.coroid.ai/integrations/translate-mode/1.0.3/translate-mode.tgz`
— and `package-lock.json` records the resolved URL with its integrity hash, so
`npm ci` installs the identical 1.0.3 build. The tarball itself is not
committed.
