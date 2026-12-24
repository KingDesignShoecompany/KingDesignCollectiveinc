import { describe, it, expect, beforeEach, vi } from 'vitest';

// The persistence flush depends on Capacitor; in jsdom it is not native, so
// flushNativeStorage no-ops. We assert the localStorage write itself and that
// the function does not throw when flush is attempted.
import {
  loadPinnedCommands,
  togglePinnedCommand,
} from './commandRegistry';

const PINNED_KEY = 'kdci-pinned-commands';

beforeEach(() => {
  localStorage.clear();
});

describe('pinned commands', () => {
  it('defaults to the built-in pinned ids when nothing is stored', () => {
    expect(loadPinnedCommands()).toEqual([
      'node-travel-index',
      'node-shoe-brand',
      'node-game-design',
      'node-innovation-hub',
      'sys-fit-all',
    ]);
  });

  it('togglePinnedCommand adds an id to the front and persists it', () => {
    const next = togglePinnedCommand('node-still-alive-arcade');
    expect(next[0]).toBe('node-still-alive-arcade');
    const stored = JSON.parse(localStorage.getItem(PINNED_KEY) as string);
    expect(stored[0]).toBe('node-still-alive-arcade');
    // Reload from storage to prove it round-trips.
    expect(loadPinnedCommands()[0]).toBe('node-still-alive-arcade');
  });

  it('togglePinnedCommand removes an id and persists the removal', () => {
    togglePinnedCommand('node-still-alive-arcade');
    const next = togglePinnedCommand('node-still-alive-arcade');
    expect(next).not.toContain('node-still-alive-arcade');
    expect(loadPinnedCommands()).not.toContain('node-still-alive-arcade');
  });

  it('does not throw when the native flush is attempted in a non-native environment', () => {
    expect(() => togglePinnedCommand('sys-fit-all')).not.toThrow();
  });
});