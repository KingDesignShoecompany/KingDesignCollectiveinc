import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  newState,
  startGame,
  tick,
  restartGame,
  setInput,
  loadHighScore,
  saveHighScore,
  GAME_WIDTH,
  PLAYER,
} from './dodge-collect';

describe('dodge-collect core', () => {
  it('starts idle with a centered player and zero score', () => {
    const s = newState(0);
    expect(s.status).toBe('idle');
    expect(s.score).toBe(0);
    expect(s.playerX).toBeCloseTo(GAME_WIDTH / 2);
  });

  it('startGame transitions to running and keeps high score', () => {
    const s = startGame(newState(500));
    expect(s.status).toBe('running');
    expect(s.highScore).toBe(500);
  });

  it('moves the player left/right within bounds', () => {
    let s = startGame(newState(0));
    s = setInput(s, { right: true });
    // tick a while with no spawns interfering: run many ticks but obstacles are sparse
    for (let i = 0; i < 30; i++) s = tick(s, 1 / 60).state;
    expect(s.playerX).toBeGreaterThan(GAME_WIDTH / 2);
    // clamp at right edge
    for (let i = 0; i < 300; i++) s = tick(s, 1 / 60).state;
    expect(s.playerX).toBeLessThanOrEqual(GAME_WIDTH - PLAYER.w / 2 + 0.01);
  });

  it('scores coins when collected (simulate via pure coin overlap)', () => {
    let s = startGame(newState(0));
    s = { ...s, coins: [{ x: s.playerX, y: s.playerY + PLAYER.h / 2, r: 12, collected: false }] };
    // next tick: coin is overlapping player; but it also falls. Place it exactly at player center and tick tiny dt.
    const r = tick(s, 0.0001);
    // coin may have moved ~0, should register
    expect(r.events).toContain('coin');
    expect(r.state.score).toBe(10);
  });

  it('ends the game and raises high score on obstacle collision', () => {
    let s = startGame(newState(0));
    // place an obstacle overlapping the player
    s = {
      ...s,
      obstacles: [
        { x: s.playerX - 20, y: s.playerY - 10, w: 26, h: 34, passed: false },
      ],
    };
    const r = tick(s, 0.016);
    expect(r.state.status).toBe('over');
    expect(r.events).toContain('gameover');
    expect(r.state.highScore).toBeGreaterThanOrEqual(r.state.score);
  });

  it('restart returns to idle and preserves high score', () => {
    let s = startGame(newState(0));
    // force a score then over
    s = { ...s, score: 123 };
    const over = tick({ ...s, obstacles: [{ x: s.playerX - 20, y: s.playerY - 10, w: 26, h: 34, passed: false }] }, 0.016).state;
    expect(over.status).toBe('over');
    const restarted = restartGame(over);
    expect(restarted.status).toBe('idle');
    expect(restarted.score).toBe(0);
    expect(restarted.highScore).toBeGreaterThanOrEqual(123);
  });

  it('does not advance when not running', () => {
    const s = newState(0);
    const r = tick(s, 1);
    expect(r.state).toBe(s);
    expect(r.events).toEqual([]);
  });

  describe('high score storage', () => {
    const mem = () => {
      const m = new Map<string, string>();
      return {
        getItem: (k: string) => m.get(k) ?? null,
        setItem: (k: string, v: string) => void m.set(k, v),
        removeItem: (k: string) => void m.delete(k),
      } as unknown as Storage;
    };
    let storage: Storage;
    beforeEach(() => {
      storage = mem();
      vi.stubGlobal('localStorage', storage);
    });
    afterEach(() => vi.unstubAllGlobals());

    it('loads and saves high score', () => {
      expect(loadHighScore(storage)).toBe(0);
      saveHighScore(420, storage);
      expect(loadHighScore(storage)).toBe(420);
    });
    it('treats invalid storage as 0', () => {
      storage.setItem('still_alive_high_score', 'not-a-number');
      expect(loadHighScore(storage)).toBe(0);
    });
  });
});
