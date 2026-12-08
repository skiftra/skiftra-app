/**
 * In-memory source catalogue and key resolver for translate mode.
 *
 * The site already ships every locale bundle as a rendering resource, so the
 * picker needs no extra download: the `ui` catalogue is flattened from those
 * bundles when translate mode activates. Matching is text based (the app does
 * not decorate its markup), but a `data-i18n-key` element still wins, which is
 * how the picker package documents explicit keys.
 *
 * The package's matcher understands ICU placeholders (`{name}`); this adapter
 * adds the i18next form (`{{name}}`) so an interpolated string such as
 * "God morgon, Sara" resolves to `app.greeting`. Exact text always wins, and
 * every key with that exact text is returned, so ambiguous strings keep all of
 * their identities for the contributor to disambiguate in the portal.
 */
import {
  candidatesAt,
  flattenMessages,
  normalizeVisibleText,
  type CatalogEntry,
  type TranslationPickerCatalog,
  type TranslationPopupCandidate,
} from '@coroid/translate-mode';
import { TRANSLATE_MODE_CATALOG_ID, TRANSLATE_MODE_NAMESPACE } from './config';

/** The picker hands at most twelve candidates to the portal. */
const MAX_CANDIDATES = 12;

/** A message with less literal text than this (`{name}` alone) would match anything. */
const MIN_LITERAL_TEXT = 2;

/** Longest text considered for matching, mirroring the package's own cap. */
const MAX_TEXT_LENGTH = 4000;

/**
 * Longest text a pick inherits from an ancestor. Beyond this the text is a
 * page section rather than a string, and matching a message pattern against
 * it would invent a key for text that is not in the catalogue.
 */
const MAX_PICK_TEXT_LENGTH = 240;

/** i18next interpolation, e.g. `{{name}}` or `{{ count }}`. */
const I18NEXT_PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g;

const EXPLICIT_KEY_SELECTOR = '[data-i18n-key]';

interface TextMatcher {
  key: string;
  exact?: string;
  pattern?: RegExp;
  /** Non-placeholder characters, used to prefer the most specific message. */
  literal: number;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Literal text as a whitespace-tolerant pattern; spaces may be wrapped lines. */
function literalPattern(text: string): string {
  return text
    .split(/\s+/)
    .map(part => escapeRegExp(part))
    .join('\\s*');
}

function matchersFor(entries: CatalogEntry[]): TextMatcher[] {
  const matchers: TextMatcher[] = [];
  for (const entry of entries) {
    const normalized = normalizeVisibleText(entry.value);
    if (!normalized) continue;
    if (!normalized.includes('{{')) {
      matchers.push({ key: entry.key, exact: normalized, literal: normalized.length });
      continue;
    }
    let literal = 0;
    let source = '';
    let cursor = 0;
    for (const placeholder of normalized.matchAll(I18NEXT_PLACEHOLDER)) {
      const index = placeholder.index ?? 0;
      const text = normalized.slice(cursor, index);
      literal += text.trim().length;
      source += `${literalPattern(text)}[\\s\\S]*?`;
      cursor = index + placeholder[0].length;
    }
    const tail = normalized.slice(cursor);
    literal += tail.trim().length;
    source += literalPattern(tail);
    if (literal < MIN_LITERAL_TEXT) continue;
    try {
      matchers.push({
        key: entry.key,
        pattern: new RegExp(`^\\s*${source}\\s*$`, 'u'),
        literal,
      });
    } catch {
      /* A message that does not compile is simply not matchable. */
    }
  }
  return matchers;
}

/** Compiled matchers per catalogue entry array, so repeated picks stay cheap. */
const matcherCache = new WeakMap<CatalogEntry[], TextMatcher[]>();

function compiledMatchers(entries: CatalogEntry[]): TextMatcher[] {
  const cached = matcherCache.get(entries);
  if (cached) return cached;
  const matchers = matchersFor(entries);
  matcherCache.set(entries, matchers);
  return matchers;
}

/**
 * Keys whose message renders as `text`: every exact match first, then the
 * messages with placeholders, most specific first.
 */
export function matchKeys(entries: CatalogEntry[], text: string): string[] {
  const target = normalizeVisibleText(text);
  if (!target || target.length > MAX_TEXT_LENGTH) return [];
  const matchers = compiledMatchers(entries);
  const exact = matchers
    .filter(matcher => matcher.exact === target)
    .map(matcher => matcher.key)
    .sort();
  if (exact.length > 0) return exact.slice(0, MAX_CANDIDATES);
  return matchers
    .filter(matcher => matcher.pattern?.test(target) === true)
    .sort(
      (left, right) =>
        right.literal - left.literal || (left.key < right.key ? -1 : left.key > right.key ? 1 : 0)
    )
    .map(matcher => matcher.key)
    .slice(0, MAX_CANDIDATES);
}

/** Source-locale text for a key, including the `i18next-json` plural fallback. */
function sourceTextFor(catalog: TranslationPickerCatalog, key: string): string | undefined {
  const direct = catalog.source.find(entry => entry.key === key)?.value;
  if (direct !== undefined) return direct;
  const plural = /^(.*)_(?:zero|one|two|few|many|other)$/.exec(key);
  if (!plural) return undefined;
  return catalog.source.find(entry => entry.key === `${plural[1]}_other`)?.value;
}

/** Candidate payload for explicit keys, in the shape the portal decodes. */
export function candidatesForKeys(
  keys: string[],
  catalog: TranslationPickerCatalog
): TranslationPopupCandidate[] {
  const candidates: TranslationPopupCandidate[] = [];
  for (const key of keys) {
    const sourceText = sourceTextFor(catalog, key);
    if (sourceText === undefined) continue;
    candidates.push({
      key,
      catalogId: catalog.id,
      ...(catalog.namespace === undefined ? {} : { namespace: catalog.namespace }),
      sourceText,
      currentValue: catalog.target.find(entry => entry.key === key)?.value ?? null,
    });
  }
  return candidates.slice(0, MAX_CANDIDATES);
}

/**
 * Flatten the site's own bundles into one picker catalogue. `sourceMessages`
 * is the source-locale bundle (English), `targetMessages` the bundle the page
 * is currently rendered from; nothing is fetched.
 */
export function buildCatalogue(
  sourceMessages: unknown,
  targetMessages: unknown
): TranslationPickerCatalog {
  return {
    id: TRANSLATE_MODE_CATALOG_ID,
    namespace: TRANSLATE_MODE_NAMESPACE,
    format: 'i18next-json',
    source: flattenMessages(sourceMessages),
    target: flattenMessages(targetMessages),
  };
}

/**
 * Text a pick at `point` can refer to, from the character under the pointer up
 * through the element and a few ancestors, so a click on a nested span still
 * finds the string it renders.
 */
export function pickedTexts(target: Element, point: { x: number; y: number }): string[] {
  type CaretDocument = Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const doc = target.ownerDocument as CaretDocument;
  const node =
    doc.caretPositionFromPoint?.(point.x, point.y)?.offsetNode ??
    doc.caretRangeFromPoint?.(point.x, point.y)?.startContainer;
  const ownText = Array.from(target.childNodes)
    .filter(child => child.nodeType === Node.TEXT_NODE)
    .map(child => child.nodeValue ?? '')
    .join('');
  const texts = [node?.nodeType === Node.TEXT_NODE ? (node.nodeValue ?? '') : '', ownText];
  for (let element: Element | null = target; element && texts.length < 7; element = element.parentElement) {
    const text = 'innerText' in element ? String(element.innerText) : (element.textContent ?? '');
    if (normalizeVisibleText(text).length > MAX_PICK_TEXT_LENGTH) break;
    texts.push(text);
  }
  return texts;
}

/** Resolve picked texts to candidates for the first catalogue that matches. */
export function resolveText(
  texts: string[],
  catalogues: TranslationPickerCatalog[]
): TranslationPopupCandidate[] {
  for (const catalog of catalogues) {
    const keys =
      texts.map(text => matchKeys(catalog.target, text)).find(found => found.length > 0) ?? [];
    const candidates = candidatesForKeys(keys, catalog);
    if (candidates.length > 0) return candidates;
  }
  return [];
}

/**
 * All candidates for one pick: an explicit `data-i18n-key` keeps priority,
 * otherwise the rendered text decides. The package resolves explicit keys
 * (including a plural key's source `other` branch); text is matched here so
 * i18next placeholders resolve, and a pick that matches nothing reports no
 * candidates instead of guessing a key from the surrounding page.
 */
export function pickCandidates(
  target: Element,
  point: { x: number; y: number },
  catalogues: TranslationPickerCatalog[]
): TranslationPopupCandidate[] {
  if (target.closest(EXPLICIT_KEY_SELECTOR)) {
    const explicit = candidatesAt(target, point, catalogues);
    if (explicit.length > 0) return explicit;
  }
  return resolveText(pickedTexts(target, point), catalogues);
}
