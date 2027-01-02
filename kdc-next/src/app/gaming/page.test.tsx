import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import GamingDivisionPage from './page';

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

const render = () => act(() => root.render(<GamingDivisionPage />));
const text = () => container.textContent || '';
const hrefs = () => Array.from(container.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') || '');

describe('KDCI Gaming dashboard (M4.4 integration)', () => {
  it('provides clear playable entry points for both experiences', async () => {
    render();
    await Promise.resolve();
    const links = hrefs().map((h) => h.replace(/\/$/, ''));
    expect(links).toContain('/gaming/aura-champions/battle');
    expect(links).toContain('/gaming/still-alive-arcade/play');
  });

  it('labels playable vs catalog-only honestly', async () => {
    render();
    await Promise.resolve();
    expect(text()).toContain('Playable');
    expect(text()).toContain('Catalog only');
    // Aura must not claim NFC/multiplayer operational
    expect(text()).toMatch(/NOT operational|not operational|not in this build|not operational in this build/i);
  });

  it('labels leaderboards/tournaments as static/demo, not live', async () => {
    render();
    await Promise.resolve();
    expect(text()).toMatch(/Static demo|Static showcase/i);
    expect(text()).toMatch(/not live|demo scores|Illustrative/i);
  });

  it('catalog-only links point to the catalog pages', async () => {
    render();
    await Promise.resolve();
    const links = hrefs();
    expect(links).toContain('/gaming/aura-champions');
    expect(links).toContain('/gaming/still-alive-arcade');
  });
});
