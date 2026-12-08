/**
 * Translate mode (opt-in through `?coroid-translate=1`).
 *
 * This module — and with it the frozen picker package and its styles — is
 * loaded through a dynamic import, so an ordinary visit downloads none of it.
 * The component renders no text of its own: it reuses the site's translated
 * controls and design tokens, adds a viewport highlight while the pointer is
 * over translatable text, and hands a picked string to the CoRoid portal.
 *
 * Picking follows the package's documented model: pointer and touch select,
 * a focused control selects with Enter or Space, Escape leaves picking mode.
 * The candidate (catalogue `ui`, namespace `translation`, explicit key(s) and
 * the current locale) travels only in the popup URL fragment; the site holds
 * no credentials and makes no authenticated request.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { TRANSLATION_POPUP_WINDOW, translationPopupUrl } from '@coroid/translate-mode';
import { useTranslationPicker } from '@coroid/translate-mode/react';
import { sourceLanguage } from '../i18n';
import { buildCatalogue, pickCandidates } from './catalogue';
import {
  COROID_PORTAL_ORIGIN,
  isTranslateModeEnabled,
  TRANSLATE_MODE_APP_ID,
  TRANSLATE_MODE_NAMESPACE,
  TRANSLATE_MODE_POPUP_FEATURES,
} from './config';
import './translate-mode.css';

/** Root class that scopes every picker style to an active picking session. */
const ACTIVE_CLASS = 'coroid-translate-mode';

/** Briefly marks an element whose text has no catalogue entry. */
const MISS_CLASS = 'coroid-translate-mode-miss';

export function TranslateMode() {
  const { i18n } = useTranslation();
  const [active, setActive] = useState(() => isTranslateModeEnabled());
  const [highlight, setHighlight] = useState<DOMRect | null>(null);
  const missTimers = useRef(new Map<Element, number>());

  // Flattened from the bundles the page is already rendering, never fetched.
  const catalogues = useMemo(
    () => [
      buildCatalogue(
        i18n.getResourceBundle(sourceLanguage, TRANSLATE_MODE_NAMESPACE),
        i18n.getResourceBundle(i18n.language, TRANSLATE_MODE_NAMESPACE)
      ),
    ],
    [i18n, i18n.language]
  );

  // Handlers read the latest catalogue and locale through a ref, so changing
  // language never needs a listener reinstall.
  const latest = useRef({ catalogues, locale: i18n.language });
  useEffect(() => {
    latest.current = { catalogues, locale: i18n.language };
  }, [catalogues, i18n.language]);

  // Scopes the picker styles and keeps the site's own language control usable
  // while picking; the picker ignores anything marked as its own UI.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const languageSwitcher = document.querySelector('.language-switcher');
    root.classList.add(ACTIVE_CLASS);
    languageSwitcher?.setAttribute('data-translation-mode-ui', '');
    return () => {
      root.classList.remove(ACTIVE_CLASS);
      languageSwitcher?.removeAttribute('data-translation-mode-ui');
    };
  }, [active]);

  useEffect(() => {
    const timers = missTimers.current;
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const flashMiss = (target: Element) => {
    const timers = missTimers.current;
    window.clearTimeout(timers.get(target));
    target.classList.add(MISS_CLASS);
    timers.set(
      target,
      window.setTimeout(() => {
        target.classList.remove(MISS_CLASS);
        timers.delete(target);
      }, 700)
    );
  };

  useTranslationPicker(active, {
    blockKeys: true,
    onHighlight: rect => setHighlight(rect),
    onPick: (target, point) => {
      const candidates = pickCandidates(target, point, latest.current.catalogues);
      if (candidates.length === 0) {
        flashMiss(target);
        return;
      }
      window.open(
        translationPopupUrl(COROID_PORTAL_ORIGIN, {
          app: TRANSLATE_MODE_APP_ID,
          locale: latest.current.locale,
          pageUrl: window.location.href,
          candidates,
        }),
        TRANSLATION_POPUP_WINDOW,
        TRANSLATE_MODE_POPUP_FEATURES
      );
    },
    onCancel: () => {
      setHighlight(null);
      setActive(false);
    },
  });

  if (!active) return null;

  const highlightStyle = highlight
    ? ({
        '--coroid-pick-y': `${highlight.top}px`,
        '--coroid-pick-x': `${highlight.left}px`,
        '--coroid-pick-width': `${highlight.width}px`,
        '--coroid-pick-height': `${highlight.height}px`,
      } as CSSProperties)
    : undefined;

  return (
    <>
      <div className="translate-mode-indicator" data-translation-mode-ui="" aria-hidden="true" />
      {highlightStyle && (
        <div
          className="translate-mode-highlight"
          data-translation-mode-ui=""
          aria-hidden="true"
          style={highlightStyle}
        />
      )}
    </>
  );
}

export default TranslateMode;
