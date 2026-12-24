/**
 * Runtime-toggleable trace for emulator/hardware diagnostics.
 *
 * OPT-IN by default. Nothing is logged unless one of these is true:
 *   - URL param ?trace=1 (or ?trace=true)
 *   - localStorage "kdci-trace" === "1"
 *   - build-time default NEXT_PUBLIC_KDCI_TRACE_DEFAULT=true (diagnostic APK only)
 *
 * "0" in localStorage forces OFF. In release builds the build flag is not
 * defined, so the only ways on are the URL param / explicit opt-in.
 *
 * Emits console.debug lines prefixed with the tag as a single JSON string so
 * logcat shows fields instead of [object Object].
 */
const ENABLED_KEY = "kdci-trace";
const PARAM_KEY = "trace";

/** Build-time default injected via NEXT_PUBLIC_KDCI_TRACE_DEFAULT (diagnostic APK only). */
function traceDefaultOn(): boolean {
  try {
    return (
      (typeof process !== "undefined" &&
        process.env?.NEXT_PUBLIC_KDCI_TRACE_DEFAULT === "true") ||
      (typeof window !== "undefined" &&
        (window as unknown as { __KDCI_TRACE_DEFAULT__?: boolean })
          .__KDCI_TRACE_DEFAULT__ === true)
    );
  } catch {
    return false;
  }
}

function enabled(): boolean {
  if (typeof window === "undefined") return false;
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(ENABLED_KEY);
  } catch {
    // ignore storage errors
  }
  // Explicit "0" always wins (no tracing at all).
  if (stored === "0") return false;
  // Explicit "1" always wins.
  if (stored === "1") return true;
  try {
    const q = new URLSearchParams(window.location.search).get(PARAM_KEY);
    if (q === "1" || q === "true") return true;
    if (q === "0") return false;
  } catch {
    // ignore
  }
  // Default OFF. Diagnostic builds turn this on at compile time.
  return traceDefaultOn();
}

export function trace(tag: string, data?: unknown): void {
  if (!enabled()) return;
  // Serialize to a string so logcat shows the fields instead of [object Object].
  // eslint-disable-next-line no-console
  console.debug(`[${tag}] ${JSON.stringify(data ?? "")}`);
}

export function setTraceEnabled(on: boolean): void {
  try {
    // Store explicit state: "0" = off, "1" = on. Both override the default.
    window.localStorage.setItem(ENABLED_KEY, on ? "1" : "0");
  } catch {
    // ignore
  }
}