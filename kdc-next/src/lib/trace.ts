/**
 * Runtime-toggleable trace for emulator/hardware diagnostics.
 *
 * Unlike a NODE_ENV guard, this survives the production build (which strips
 * dead branches) and can be enabled per-install without recompiling:
 *
 *   localStorage.setItem("kdci-trace", "1")   // or open /spatial/?trace=1
 *
 * Emits console.debug lines prefixed with the given tag so logcat can filter
 * on them. No-op when disabled, so it costs nothing in normal use.
 */
const ENABLED_KEY = "kdci-trace";
const PARAM_KEY = "trace";

function enabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored = window.localStorage.getItem(ENABLED_KEY);
    // Explicit "0" disables; "1" or absence defaults ON so debug launches
    // are traceable without needing a URL param.
    if (stored === "0") return false;
    if (stored === "1") return true;
  } catch {
    // ignore storage errors
  }
  try {
    const q = new URLSearchParams(window.location.search).get(PARAM_KEY);
    if (q === "1" || q === "true") return true;
    if (q === "0") return false;
  } catch {
    // ignore
  }
  // Default ON: this is the debug build used for gesture/Preferences traces.
  return true;
}

export function trace(tag: string, data?: unknown): void {
  if (!enabled()) return;
  // Serialize to a string so logcat shows the fields instead of [object Object].
  // eslint-disable-next-line no-console
  console.debug(`[${tag}] ${JSON.stringify(data ?? "")}`);
}

export function setTraceEnabled(on: boolean): void {
  try {
    // Store explicit state so the default-ON heuristic stays predictable:
    // "0" = off, "1" = on, absent = on (debug default).
    window.localStorage.setItem(ENABLED_KEY, on ? "1" : "0");
  } catch {
    // ignore
  }
}