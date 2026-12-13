/**
 * src/lib/routeGuard.ts
 *
 * Hard guard for every internal navigation + every external window.open.
 * The failure mode we are eliminating is: a non-URL string (a title, a label,
 * a name) reaching a link or window.open, which Android/iOS WebViews resolve
 * as a search query or a dashboard bounce. This module makes that impossible
 * at the call site.
 */

const INTERNAL_BASE = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASE_PATH) || '';

/** Normalized internal path or '' when the input is not a safe internal route. */
export function safeInternalPath(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let p = raw.trim();
  if (!p) return '';

  // Reject anything with a scheme (http:, https:, javascript:, data:, file: ...).
  // A relative path starting with "//" is protocol-relative → treat as external.
  if (/^[a-z][a-z0-9+.-]*:/i.test(p)) return '';
  if (p.startsWith('//')) return '';

  // Never allow absolute filesystem paths or traversal escapes.
  if (p.startsWith('\\') || p.includes('..')) return '';

  // Only allow our own app paths.
  const matches = p.match(/^(?:[a-z0-9][a-z0-9\-_/.?=&%]*)?$/i);
  if (!matches) return '';

  const normalized = p.replace(/\/+/g, '/').replace(/\/$/, '');
  return normalized || '/';
}

/** True when the target should stay inside the app (client router). */
export function isInternalPath(raw: unknown): boolean {
  return safeInternalPath(raw) !== '';
}

/** External link helper: only http(s) with a real host may open anywhere. */
export function isExternalHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const v = raw.trim();
  if (!v) return false;
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && Boolean(u.hostname);
  } catch {
    return false;
  }
}

/** Open only a vetted external URL in a new window/tab with hardened flags. */
export function openExternalSafe(raw: unknown, windowFeatures = 'noopener,noreferrer'): boolean {
  if (!isExternalHttpUrl(raw)) return false;
  if (typeof window === 'undefined') return false;
  try {
    window.open(raw, '_blank', windowFeatures);
    return true;
  } catch {
    return false;
  }
}

/** Push an internal route via the app router, guarded against bad input. */
export function navigateInternal(
  push: (path: string) => void,
  raw: unknown
): boolean {
  const path = safeInternalPath(raw);
  if (!path) return false;
  push(path);
  return true;
}

/** Same, for <Link href> consumers: returns '' when unsafe so Next cannot 404-search. */
export function safeLinkHref(raw: unknown): string {
  return safeInternalPath(raw);
}

/** Deterministic base path for asset URLs in the web build. */
export function assetBase(): string {
  return INTERNAL_BASE;
}

/** Build an asset URL under the active deployment base (never a filesystem path). */
export function publicUrl(path: string): string {
  if (!path) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) return path;
  const base = assetBase();
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}