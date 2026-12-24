import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setTraceEnabled, trace } from './trace';

let debugSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  localStorage.clear();
  debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});
});

afterEach(() => {
  debugSpy.mockRestore();
});

describe('trace', () => {
  it('is silent when explicitly disabled via localStorage', () => {
    localStorage.setItem('kdci-trace', '0');
    trace('T', { a: 1 });
    expect(debugSpy).not.toHaveBeenCalled();
  });

  it('is OFF by default when nothing is stored and no build flag is set', () => {
    trace('T', { a: 1 });
    expect(debugSpy).not.toHaveBeenCalled();
  });

  it('turns on when the build default flag is true', async () => {
    vi.resetModules();
    // Simulate the diagnostic build injecting the flag before import.
    vi.stubEnv('NEXT_PUBLIC_KDCI_TRACE_DEFAULT', 'true');
    const { trace: trace2 } = await import('./trace');
    trace2('T', { a: 1 });
    expect(debugSpy).toHaveBeenCalledWith('[T] {"a":1}');
    vi.unstubAllEnvs();
  });

  it('setTraceEnabled(false) persists the disable', () => {
    setTraceEnabled(false);
    trace('T', { a: 1 });
    expect(debugSpy).not.toHaveBeenCalled();
    expect(localStorage.getItem('kdci-trace')).toBe('0');
  });

  it('setTraceEnabled(true) persists the enable', () => {
    localStorage.setItem('kdci-trace', '0');
    setTraceEnabled(true);
    trace('T', { b: 2 });
    expect(debugSpy).toHaveBeenCalledWith('[T] {"b":2}');
  });
});
