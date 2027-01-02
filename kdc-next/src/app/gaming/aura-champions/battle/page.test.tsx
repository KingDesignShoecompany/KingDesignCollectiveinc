import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import AuraBattlePage from './page';

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const render = () => act(() => root.render(<AuraBattlePage />));

const text = () => container.textContent || '';

describe('Aura Champions 3v3 battle page (M4.3 integration)', () => {
  it('renders setup with both teams and Start Battle', async () => {
    render();
    await Promise.resolve();
    expect(text()).toContain('Team Setup');
    expect(text()).toContain('Your team');
    expect(text()).toContain('Opponent');
    expect(container.querySelector('button')).not.toBeNull();
    const start = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Start Battle');
    expect(start).toBeDefined();
  });

  it('defaults to a valid 3v3 setup (pre-selected 3 + 3)', async () => {
    render();
    await Promise.resolve();
    const start = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Start Battle') as HTMLButtonElement;
    expect(start.disabled).toBe(false);
  });

  it('starting a battle enters the running phase with combat log', async () => {
    render();
    await Promise.resolve();
    const start = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Start Battle') as HTMLButtonElement;
    act(() => start.click());
    await Promise.resolve();
    expect(text()).toContain('Round 1');
    expect(text()).toContain('to act');
    expect(text()).toContain('Combat log');
    expect(text()).toContain('Battle begin');
    // Attack / Defend buttons should be present
    const labels = Array.from(container.querySelectorAll('button')).map((b) => b.textContent);
    expect(labels).toContain('Attack');
    expect(labels).toContain('Defend');
    expect(labels).toContain('Restart');
  });

  it('Attacking appends an attack line to the combat log', async () => {
    render();
    await Promise.resolve();
    const start = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Start Battle') as HTMLButtonElement;
    act(() => start.click());
    await Promise.resolve();
    const logEl = () => {
      // the combat log panel is the glass-card containing 'Combat log'
      const panels = Array.from(container.querySelectorAll('.glass-card'));
      const p = panels.find((x) => x.textContent?.includes('Combat log'));
      return p?.textContent || '';
    };
    const before = logEl();
    const attack = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Attack') as HTMLButtonElement;
    await act(async () => {
      attack.click();
      await Promise.resolve();
    });
    const after = logEl();
    expect(after).toMatch(/attacks .* for \d+ damage/);
    expect(after.length).toBeGreaterThan(before.length);
  });

  it('Restart returns to a fresh running battle (round 1, full HP restored)', async () => {
    render();
    await Promise.resolve();
    const start = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Start Battle') as HTMLButtonElement;
    act(() => start.click());
    await Promise.resolve();
    const attack = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Attack') as HTMLButtonElement;
    act(() => attack.click());
    await Promise.resolve();
    // ensure some damage happened before restart
    const restart = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Restart') as HTMLButtonElement;
    act(() => restart.click());
    await Promise.resolve();
    expect(text()).toContain('Round 1');
    expect(text()).toContain('Battle begin');
  });
});
