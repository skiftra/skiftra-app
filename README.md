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
