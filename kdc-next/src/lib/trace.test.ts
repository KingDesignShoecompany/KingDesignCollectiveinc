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

  it('is on by default when nothing is stored', () => {
    trace('T', { a: 1 });
    expect(debugSpy).toHaveBeenCalledWith('[T] {"a":1}');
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
