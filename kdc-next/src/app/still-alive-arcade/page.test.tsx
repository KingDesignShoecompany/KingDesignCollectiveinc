import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import StillAliveArcadePage from './page';

// Minimal container for rendering (matches RadialMenu.test.tsx pattern)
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

const render = () => act(() => root.render(<StillAliveArcadePage />));

const catalogRows = () => Array.from(container.querySelectorAll('.catalog-row'));

describe('StillAliveArcade catalog (M4.2 integration)', () => {
  it('renders the filterable catalog with the playable title', async () => {
    render();
    await Promise.resolve();
    const titles = Array.from(container.querySelectorAll('.catalog-title')).map((n) => n.textContent || '');
    expect(titles.some((t) => t.includes('Dodge & Collect'))).toBe(true);
    expect(container.textContent).toContain('Play now');
  });

  it('shows a Play Now action linking to the play route', async () => {
    render();
    await Promise.resolve();
    const links = Array.from(container.querySelectorAll('a[href]'));
    const play = links.find((a) => (a.getAttribute('href') || '').includes('still-alive-arcade/play'));
    expect(play).toBeDefined();
  });

  it('typing a query filters the catalog (search works)', async () => {
    render();
    await Promise.resolve();
    const input = container.querySelector('input[aria-label="Search arcade games"]') as HTMLInputElement;
    expect(input).not.toBeNull();
    const setNativeInputValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    act(() => {
      setNativeInputValue.call(input, 'pac-man');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await Promise.resolve();
    // After filtering to "pac-man", only the matching title should appear in catalog rows
    const rowTitles = Array.from(container.querySelectorAll('.catalog-title')).map((n) => n.textContent || '');
    const visiblePac = rowTitles.some((t) => t.includes('Pac-Man'));
    const visibleKrunker = rowTitles.some((t) => t.includes('Krunker'));
    expect(visiblePac).toBe(true);
    expect(visibleKrunker).toBe(false);
  });

  it('clicking a category chip filters the catalog', async () => {
    render();
    await Promise.resolve();
    // Click the "Kids Arcade" pill
    const pills = Array.from(container.querySelectorAll('.filter-pill'));
    const kids = pills.find((b) => (b.textContent || '').includes('Kids Arcade'));
    expect(kids).toBeDefined();
    act(() => (kids as HTMLButtonElement).click());
    await Promise.resolve();
    const rowTitles = Array.from(container.querySelectorAll('.catalog-title')).map((n) => n.textContent || '');
    // All visible entries should be Kids category; Story Circle should appear, Pac-Man should not
    expect(rowTitles.some((t) => t.includes('Story Circle'))).toBe(true);
    expect(rowTitles.some((t) => t.includes('Pac-Man'))).toBe(false);
  });

  it('returns to All and shows the full catalog again', async () => {
    render();
    await Promise.resolve();
    const pills = Array.from(container.querySelectorAll('.filter-pill'));
    const kids = pills.find((b) => (b.textContent || '').includes('Kids Arcade')) as HTMLButtonElement;
    act(() => kids.click());
    await Promise.resolve();
    const all = pills.find((b) => (b.textContent || '').trim() === 'All') as HTMLButtonElement;
    act(() => all.click());
    await Promise.resolve();
    const rowTitles = Array.from(container.querySelectorAll('.catalog-title')).map((n) => n.textContent || '');
    expect(rowTitles.some((t) => t.includes('Pac-Man'))).toBe(true);
  });
});
