/**
 * src/hooks/useGestures.test.tsx
 *
 * Regression: useGestures used to RETURN a binder object that the caller never
 * consumed, so no pointer/touch listeners were ever attached to the container
 * and every gesture (including 3-finger tap -> command bar) was dead.
 *
 * These tests attach the hook to a real container and dispatch real PointerEvent /
 * TouchEvent sequences so the listener wiring itself is exercised.
 */
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useGestures } from './useGestures';

let latestHandlers: ReturnType<typeof makeHandlers>;
let unmount: () => void;

function makeHandlers() {
  return {
    onPan: vi.fn(),
    onZoomAt: vi.fn(),
    onNodeGrabStart: vi.fn(),
    onNodeDrag: vi.fn(),
    onNodeGrabEnd: vi.fn(),
    onLongPress: vi.fn(),
    onThreeFingerTap: vi.fn(),
  };
}

function Host({ handlers }: { handlers: any }) {
  const ref = React.useRef<HTMLDivElement>(null);
  useGestures(ref, handlers);
  return React.createElement('div', { ref, 'data-testid': 'canvas' });
}

function renderCanvas() {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => root.render(<Host handlers={latestHandlers} />));
  unmount = () => act(() => root.unmount());
}

function pointer(type: string, id: number, x = 0, y = 0) {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: id,
    clientX: x,
    clientY: y,
  });
}

function touch(type: string, ids: number[], x = 0, y = 0) {
  const touches = ids.map((id) => ({ identifier: id, clientX: x, clientY: y }));
  return new TouchEvent(type, {
    bubbles: true,
    cancelable: true,
    touches: type === 'touchend' || type === 'touchcancel' ? [] : touches,
    targetTouches: type === 'touchend' || type === 'touchcancel' ? [] : touches,
    changedTouches: type === 'touchstart' ? [] : touches,
  } as TouchEventInit);
}

beforeEach(() => {
  latestHandlers = makeHandlers();
});

afterEach(() => {
  unmount?.();
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('useGestures listener binding (regression)', () => {
  it('binds pointerdown to the container and tracks pointers', () => {
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;
    act(() => {
      el.dispatchEvent(pointer('pointerdown', 1, 10, 10));
    });
    // One pointer -> hold timer scheduled; must not throw.
    expect(latestHandlers.onLongPress).not.toHaveBeenCalled();
  });

  it('fires onThreeFingerTap when a third pointer arrives', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(pointer('pointerdown', 3)));

    act(() => vi.advanceTimersByTime(120));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('does NOT fire 3-finger tap with only two pointers', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));

    act(() => vi.advanceTimersByTime(300));
    expect(latestHandlers.onThreeFingerTap).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('fires onLongPress after 480ms for a single pointer', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1, 40, 50)));
    act(() => vi.advanceTimersByTime(480));

    expect(latestHandlers.onLongPress).toHaveBeenCalledWith(40, 50);
    vi.useRealTimers();
  });

  it('fires onThreeFingerTap via touch events (touchend path)', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    // touchend with 3 pointers still tracked triggers the tap path.
    act(() => el.dispatchEvent(touch('touchstart', [1, 2, 3])));
    act(() => el.dispatchEvent(touch('touchend', [1, 2, 3])));

    act(() => vi.advanceTimersByTime(120));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  // Regression: Android Chrome fires BOTH a pointerdown/pointerup sequence AND
  // a touchstart/touchend sequence for the same physical finger(s). The hook
  // registers both families into one pointer map, so a single 3-finger tap
  // must NOT fire onThreeFingerTap twice.
  it('pointer map does not accumulate ghost keys between pointer and touch streams', () => {
    // 3 pointerdowns, then all 3 pointerups, then 3 touchstarts with 3 fingers.
    // After the pointerup cycle the map must be empty, so the touch-only
    // gesture is counted correctly (not inflated by stale pointer keys).
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(pointer('pointerdown', 3)));
    act(() => el.dispatchEvent(pointer('pointerup', 1)));
    act(() => el.dispatchEvent(pointer('pointerup', 2)));
    act(() => el.dispatchEvent(pointer('pointerup', 3)));

    act(() => el.dispatchEvent(touch('touchstart', [0, 1, 2])));
    act(() => vi.advanceTimersByTime(120));

    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('proves the shared-map hazard: touch arm then pointerup on same id does not cancel the tap', () => {
    // This documents the CURRENT behavior (1 tap). It is not a proof the
    // design is safe — it's a regression guard so any future change that
    // makes the collision drop the count fails loudly.
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(touch('touchstart', [0, 1, 2]))); // size 3, tap armed
    act(() => el.dispatchEvent(pointer('pointerup', 2)));        // deletes key 2
    act(() => vi.advanceTimersByTime(120));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('fires onThreeFingerTap exactly once when pointer and touch streams interleave', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    // Native ordering on Android Chrome: pointerdown for finger 1..3, then
    // touchstart for the same three fingers.
    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(pointer('pointerdown', 3)));
    act(() => el.dispatchEvent(touch('touchstart', [0, 1, 2])));

    act(() => vi.advanceTimersByTime(120));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('does not fire twice across a longer window (catches a lingering second timer)', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(pointer('pointerdown', 3)));
    act(() => el.dispatchEvent(touch('touchstart', [0, 1, 2])));

    act(() => vi.advanceTimersByTime(120));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);

    // If a second timer was armed (touch path re-armed tap3TimerRef and
    // leaked the pointer timer), it would fire here and increment the count.
    act(() => vi.advanceTimersByTime(500));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });



  it('pan (2 pointers, small movement) does not call onZoomAt', () => {
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1, 0, 0)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2, 100, 100)));
    act(() => el.dispatchEvent(pointer('pointermove', 2, 105, 100))); // dist delta ~7 < 8

    expect(latestHandlers.onZoomAt).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('long-press still fires once at 480ms with the original coords', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 7, 30, 40)));
    act(() => vi.advanceTimersByTime(480));

    expect(latestHandlers.onLongPress).toHaveBeenCalledTimes(1);
    expect(latestHandlers.onLongPress).toHaveBeenCalledWith(30, 40);
    vi.useRealTimers();
  });

  it('onPointerUp ALSO re-arms the tap timer when size>=3 — counted twice?', () => {
    // If onPointerUp re-arms and the pointer path already fired, the timer
    // would fire twice. Assert the total is exactly 1 after the full cycle.
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(pointer('pointerdown', 3)));
    act(() => el.dispatchEvent(pointer('pointerup', 1)));

    act(() => vi.advanceTimersByTime(200));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('does not double-fire when only pointer events arrive (no touch stream)', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(pointer('pointerdown', 3)));

    act(() => vi.advanceTimersByTime(120));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  // ---- Duplication & timing guards (the user's explicit concern) ----

  it('fires onThreeFingerTap exactly once when Android fires both pointer and touch streams', () => {
    // Android Chrome dispatches pointerdown AND touchstart for the same finger.
    // The hook registers both families into one map; a single physical 3-finger
    // tap must produce exactly one callback.
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(pointer('pointerdown', 3)));
    act(() => el.dispatchEvent(touch('touchstart', [0, 1, 2])));

    act(() => vi.advanceTimersByTime(120));
    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('does not re-fire when a stray pointerup lands mid-window (no double call)', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(touch('touchstart', [0, 1, 2]))); // arms tap
    act(() => el.dispatchEvent(pointer('pointerup', 0)));          // stray, id collides
    act(() => vi.advanceTimersByTime(400));

    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('key collision: pointerup on the same numeric id as a live touch does not drop the tap below 3', () => {
    // Shared map key space: touch identifiers 0,1,2 and pointerIds 0,1,2
    // collide. If a pointerup deletes a touch entry the count could drop to 2.
    // This test pins current behavior (tap still fires) so any regression
    // that makes the collision drop the count fails loudly.
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(touch('touchstart', [0, 1, 2])));
    act(() => el.dispatchEvent(pointer('pointerup', 2)));
    act(() => vi.advanceTimersByTime(120));

    expect(latestHandlers.onThreeFingerTap).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('two-finger interaction does not trigger the 3-finger handler', () => {
    vi.useFakeTimers();
    renderCanvas();
    const el = document.querySelector('[data-testid="canvas"]')!;

    act(() => el.dispatchEvent(pointer('pointerdown', 1)));
    act(() => el.dispatchEvent(pointer('pointerdown', 2)));
    act(() => el.dispatchEvent(touch('touchstart', [0, 1])));

    act(() => vi.advanceTimersByTime(400));
    expect(latestHandlers.onThreeFingerTap).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('attaches listeners exactly once on mount and removes them on unmount', () => {
    // Spy on the canvas element BEFORE mount by creating the host element
    // ourselves and rendering into it, so the ref element is known up front.
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    let captured: HTMLElement | null = null;
    function SpyHost() {
      const ref = React.useRef<HTMLDivElement>(null);
      useGestures(ref, latestHandlers);
      return React.createElement('div', { ref, 'data-testid': 'canvas' });
    }
    const elAdd = vi.spyOn(HTMLElement.prototype, 'addEventListener');
    const elRemove = vi.spyOn(HTMLElement.prototype, 'removeEventListener');

    act(() => root.render(<SpyHost />));

    const canvas = host.querySelector('[data-testid="canvas"]') as HTMLElement;
    expect(canvas).toBeTruthy();

    // Exactly one pointerdown and one touchstart registration on the canvas.
    // elAdd spies on HTMLElement.prototype; the receiver (`this`) is the
    // target. Use mock.instances to match the canvas element.
    const insts = (elAdd.mock.instances || []) as any[];
    const ptrAdds = elAdd.mock.calls.filter(
      (c, i) => c[0] === 'pointerdown' && insts[i] === canvas
    );
    const touchAdds = elAdd.mock.calls.filter(
      (c, i) => c[0] === 'touchstart' && insts[i] === canvas
    );
    expect(ptrAdds).toHaveLength(1);
    expect(touchAdds).toHaveLength(1);

    act(() => root.unmount());
    const instsR = (elRemove.mock.instances || []) as any[];
    const ptrRemoves = elRemove.mock.calls.filter(
      (c, i) => c[0] === 'pointerdown' && instsR[i] === canvas
    );
    const touchRemoves = elRemove.mock.calls.filter(
      (c, i) => c[0] === 'touchstart' && instsR[i] === canvas
    );
    expect(ptrRemoves.length).toBeGreaterThanOrEqual(1);
    expect(touchRemoves.length).toBeGreaterThanOrEqual(1);

    elAdd.mockRestore();
    elRemove.mockRestore();
    void captured;
  });
});
