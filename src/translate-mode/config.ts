/**
 * Translate-mode configuration.
 *
 * Translate mode is strictly opt-in: a contributor adds `?coroid-translate=1`
 * and only then does the site load the picker package, its styles and the
 * catalogue adapter. This module is the one translate-mode part imported by
 * the app shell, so it must stay free of the picker package and of any
 * network access.
 *
 * Nothing here is a secret: site code receives no credentials and makes no
 * authenticated API calls. A picked string travels to the CoRoid portal only
 * in the popup URL fragment, and the portal signs the contributor in itself.
 */

/** Query parameter that turns picking on. Matches the picker's `TRANSLATION_MODE_PARAM`. */
export const COROID_TRANSLATE_PARAM = 'coroid-translate';

/** Catalog declared in `.coroid/i18n.json` (`catalogs[].id`). */
export const TRANSLATE_MODE_CATALOG_ID = 'ui';

/** i18next's default namespace, so catalogue keys match the engine's keys. */
export const TRANSLATE_MODE_NAMESPACE = 'translation';

/** CoRoid app that owns this site's suggestion queue (`.coroid/i18n.json` → `suggestions.app`). */
export const TRANSLATE_MODE_APP_ID = 'project-bacc7941-be43-443a-a776-66ee2450d578';

/**
 * CoRoid portal. The picker appends its `/translate` page and carries the
 * candidate in the URL fragment; passing the origin keeps the site free of
 * credentials and of any authenticated request.
 */
export const COROID_PORTAL_ORIGIN = 'https://client.coroid.ai';

/**
 * Popup features for the portal window. The window is reused by name, so
 * picking another string updates the open portal instead of stacking windows.
 */
export const TRANSLATE_MODE_POPUP_FEATURES = 'popup,width=480,height=780';

/**
 * Exact site URLs recorded for the owner to review in CoRoid
 * (Quality → Translations). The owner enables these origins and grants
 * contributor access in the portal after the change is merged; this
 * repository never enables an origin and never allows public or anonymous
 * submissions. There are no wildcards here on purpose.
 *
 * 5173 is the Vite dev server, 4173 the `vite preview` server used to check
 * the production build. Both serve the app under its `/skiftra-app/` base.
 */
export const TRANSLATE_MODE_SITE_ORIGINS = [
  'https://skiftra.github.io/skiftra-app/',
  'http://localhost:5173/skiftra-app/',
  'http://127.0.0.1:5173/skiftra-app/',
  'http://127.0.0.1:4173/skiftra-app/',
] as const;

/** True only for the explicit opt-in, so ordinary visits stay untouched. */
export function isTranslateModeEnabled(search: string = window.location.search): boolean {
  return new URLSearchParams(search).get(COROID_TRANSLATE_PARAM) === '1';
}
