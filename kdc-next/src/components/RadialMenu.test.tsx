import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { RadialMenu } from './RadialMenu';

// Minimal container for rendering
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

const noop = () => {};

describe('RadialMenu mount (Stage A)', () => {
  it('renders the backdrop when state.visible is true', () => {
    act(() => {
      root.render(<RadialMenu state={{ visible: true, x: 400, y: 600 }} onAction={noop} onClose={noop} />);
    });
    expect(container.querySelector('.radial-backdrop')).not.toBeNull();
  });

  it('mounts all six radial wedge buttons when visible', () => {
    act(() => {
      root.render(<RadialMenu state={{ visible: true, x: 400, y: 600 }} onAction={noop} onClose={noop} />);
    });
    const buttons = container.querySelectorAll('.radial-wedge-btn');
    expect(buttons.length).toBe(6);
  });

  it('shows the KDCI OS hub fallback when nodeTitle is undefined', () => {
    act(() => {
      root.render(<RadialMenu state={{ visible: true, x: 400, y: 600 }} onAction={noop} onClose={noop} />);
    });
    const hub = container.querySelector('.radial-center-hub');
    expect(hub).not.toBeNull();
    expect(hub?.textContent).toBe('KDCI OS');
  });

  it('renders nothing when state.visible is false', () => {
    act(() => {
      root.render(<RadialMenu state={{ visible: false, x: 0, y: 0 }} onAction={noop} onClose={noop} />);
    });
    expect(container.querySelector('.radial-backdrop')).toBeNull();
    expect(container.querySelectorAll('.radial-wedge-btn').length).toBe(0);
  });

  it('updates to visible after a state transition from false to true', () => {
    const { rerender } = (() => {
      // simulate the exact pattern: first false, then true
      return { rerender: (visible: boolean) => act(() => {
        root.render(<RadialMenu state={{ visible, x: 400, y: 600 }} onAction={noop} onClose={noop} />);
      })};
    })();
    rerender(false);
    expect(container.querySelector('.radial-backdrop')).toBeNull();
    rerender(true);
    expect(container.querySelector('.radial-backdrop')).not.toBeNull();
    expect(container.querySelectorAll('.radial-wedge-btn').length).toBe(6);
  });

  it('does not close when the opening long-press produces a detail-0 click', () => {
    let closed = false;
    act(() => {
      root.render(
        <RadialMenu
          state={{ visible: true, x: 400, y: 600 }}
          onAction={noop}
          onClose={() => { closed = true; }}
        />
      );
    });
    const backdrop = container.querySelector('.radial-backdrop') as HTMLElement;
    expect(backdrop).not.toBeNull();
    act(() => {
      backdrop.dispatchEvent(new MouseEvent('click', { detail: 0, bubbles: true }));
    });
    expect(closed).toBe(false);
    expect(container.querySelector('.radial-wedge-btn')).not.toBeNull();
  });

  it('closes on a real click after the guard window', () => {
    vi.useFakeTimers();
    let closed = false;
    act(() => {
      root.render(
        <RadialMenu
          state={{ visible: true, x: 400, y: 600 }}
          onAction={noop}
          onClose={() => { closed = true; }}
        />
      );
    });
    const backdrop = container.querySelector('.radial-backdrop') as HTMLElement;
    act(() => {
      vi.advanceTimersByTime(600);
      backdrop.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    });
    expect(closed).toBe(true);
    vi.useRealTimers();
  });

  it('closes (hides) when onClose fires', () => {
    let closed = false;
    act(() => {
      root.render(<RadialMenu state={{ visible: true, x: 400, y: 600 }} onAction={noop} onClose={() => { closed = true; }} />);
    });
    expect(container.querySelector('.radial-backdrop')).not.toBeNull();
    // simulate the parent's close by re-rendering with visible false (what onClose does in KDCICanvas)
    act(() => {
      root.render(<RadialMenu state={{ visible: false, x: 400, y: 600 }} onAction={noop} onClose={noop} />);
    });
    expect(container.querySelector('.radial-backdrop')).toBeNull();
  });

  it('does not close on a backdrop click shortly after opening (synthetic click window)', () => {
    vi.useFakeTimers();
    let closed = false;
    act(() => {
      root.render(
        <RadialMenu
          state={{ visible: true, x: 400, y: 600 }}
          onAction={noop}
          onClose={() => { closed = true; }}
        />
      );
    });
    const backdrop = container.querySelector('.radial-backdrop') as HTMLElement;
    // advance 100ms after open -> within the 400ms guard
    act(() => {
      vi.advanceTimersByTime(100);
      backdrop.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    });
    expect(closed).toBe(false);
    vi.useRealTimers();
  });

  it('closes on a backdrop click well after opening', () => {
    vi.useFakeTimers();
    let closed = false;
    act(() => {
      root.render(
        <RadialMenu
          state={{ visible: true, x: 400, y: 600 }}
          onAction={noop}
          onClose={() => { closed = true; }}
        />
      );
    });
    const backdrop = container.querySelector('.radial-backdrop') as HTMLElement;
    act(() => {
      vi.advanceTimersByTime(600);
      backdrop.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    });
    expect(closed).toBe(true);
    vi.useRealTimers();
  });

  it('does not close on a synthesized contextmenu shortly after opening', () => {
    vi.useFakeTimers();
    let closed = false;
    act(() => {
      root.render(
        <RadialMenu
          state={{ visible: true, x: 400, y: 600 }}
          onAction={noop}
          onClose={() => { closed = true; }}
        />
      );
    });
    const backdrop = container.querySelector('.radial-backdrop') as HTMLElement;
    act(() => {
      vi.advanceTimersByTime(100);
      backdrop.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    });
    expect(closed).toBe(false);
    vi.useRealTimers();
  });

  it('closes on a contextmenu well after opening', () => {
    vi.useFakeTimers();
    let closed = false;
    act(() => {
      root.render(
        <RadialMenu
          state={{ visible: true, x: 400, y: 600 }}
          onAction={noop}
          onClose={() => { closed = true; }}
        />
      );
    });
    const backdrop = container.querySelector('.radial-backdrop') as HTMLElement;
    act(() => {
      vi.advanceTimersByTime(600);
      backdrop.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    });
    expect(closed).toBe(true);
    vi.useRealTimers();
  });
});
