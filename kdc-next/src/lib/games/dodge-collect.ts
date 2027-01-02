/**
 * Still Alive Arcade — "Dodge & Collect" (M4.1) pure game core.
 *
 * Vanilla canvas + TypeScript. This module has ZERO DOM/canvas dependencies so it
 * can be unit-tested in jsdom/node. The React canvas component (See still-alive-
 * arcade play page) drives it with requestAnimationFrame + keyboard/touch input.
 *
 * Game: avoid falling obstacles, collect falling coins, survive as long as
 * possible. Score rises with survival and coin pickups. Game over on collision
 * with an obstacle. High score persisted in localStorage (guarded).
 *
 * Deterministic given a fixed tick sequence and input map — suited to tests.
 */

export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 640;
export const GROUND_Y = GAME_HEIGHT - 60;

export type GameStatus = 'idle' | 'running' | 'over';

export type GameState = {
  status: GameStatus;
  score: number;
  highScore: number;
  /** player x center (px) */
  playerX: number;
  playerY: number;
  playerW: number;
  playerH: number;
  /** falling entities */
  coins: { x: number; y: number; r: number; collected: boolean }[];
  obstacles: { x: number; y: number; w: number; h: number; passed: boolean }[];
  /** spawn timing */
  coinTimer: number;
  obstacleTimer: number;
  /** speed ramps with time */
  elapsed: number;
  /** input held */
  left: boolean;
  right: boolean;
  /** last frame delta (s) */
  delta: number;
};

export const PLAYER = { w: 34, h: 44, speed: 320 }; // px/s
export const COIN_R = 12;
export const COIN_VALUE = 10;
export const OBSTACLE_W = 26;
export const OBSTACLE_H = 34;

const COIN_SPAWN_INTERVAL = 0.55; // s
const OBSTACLE_SPAWN_INTERVAL = 1.1; // s
const BASE_FALL_SPEED = 140; // px/s
const MAX_FALL_SPEED = 420;

export function createHighScore(initial = 0): number {
  return initial;
}

export function loadHighScore(storage?: Storage): number {
  if (typeof window === 'undefined' && !storage) return 0;
  try {
    const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!s) return 0;
    const v = Number(s.getItem('still_alive_high_score'));
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(value: number, storage?: Storage): void {
  try {
    const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!s) return;
    s.setItem('still_alive_high_score', String(Math.floor(value)));
  } catch {
    /* ignore quota/security errors */
  }
}

export function newState(highScore = 0): GameState {
  return {
    status: 'idle',
    score: 0,
    highScore: highScore > 0 ? highScore : loadHighScore(),
    playerX: GAME_WIDTH / 2,
    playerY: GROUND_Y - PLAYER.h,
    playerW: PLAYER.w,
    playerH: PLAYER.h,
    coins: [],
    obstacles: [],
    coinTimer: 0,
    obstacleTimer: 0,
    elapsed: 0,
    left: false,
    right: false,
    delta: 0,
  };
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function spawnCoin(s: GameState): void {
  s.coins.push({
    x: rand(20, GAME_WIDTH - 20),
    y: -COIN_R - 4,
    r: COIN_R,
    collected: false,
  });
}

function spawnObstacle(s: GameState): void {
  const w = OBSTACLE_W;
  const x = rand(4, GAME_WIDTH - w - 4);
  s.obstacles.push({ x, y: -OBSTACLE_H, w, h: OBSTACLE_H, passed: false });
}

function speed(s: GameState): number {
  return Math.min(MAX_FALL_SPEED, BASE_FALL_SPEED + s.elapsed * 6);
}

export function startGame(s: GameState): GameState {
  const hs = s.highScore > 0 ? s.highScore : loadHighScore();
  const fresh: GameState = {
    ...newState(hs),
    status: 'running',
  };
  return fresh;
}

export function pauseGame(s: GameState): GameState {
  if (s.status === 'running') return { ...s, status: 'idle' };
  return s;
}

export function setInput(
  s: GameState,
  input: { left?: boolean; right?: boolean },
): GameState {
  return { ...s, left: !!input.left, right: !!input.right };
}

export type TickResult = { state: GameState; events: string[] };

/**
 * Advance the simulation by `dt` seconds. Pure transition: returns a new state.
 * Handles input movement, entity fall/spawn, collision, scoring, game over.
 */
export function tick(s: GameState, dt: number): TickResult {
  if (s.status !== 'running') return { state: s, events: [] };
  // clamp dt to avoid huge jumps (tab switch) — but keep determinism for small dt
  const d = Math.min(dt, 0.05);
  const events: string[] = [];
  const ns: GameState = { ...s, delta: d, elapsed: s.elapsed + d };

  // player movement
  let dx = 0;
  if (ns.left) dx -= 1;
  if (ns.right) dx += 1;
  if (dx !== 0) {
    ns.playerX = clamp(ns.playerX + dx * PLAYER.speed * d, PLAYER.w / 2, GAME_WIDTH - PLAYER.w / 2);
  }

  // spawn coins
  ns.coinTimer -= d;
  if (ns.coinTimer <= 0) {
    spawnCoin(ns);
    ns.coinTimer = COIN_SPAWN_INTERVAL * rand(0.7, 1.4);
  }
  // spawn obstacles
  ns.obstacleTimer -= d;
  if (ns.obstacleTimer <= 0) {
    spawnObstacle(ns);
    ns.obstacleTimer = OBSTACLE_SPAWN_INTERVAL * rand(0.75, 1.4);
  }

  const sp = speed(ns);

  // move coins
  for (const c of ns.coins) {
    c.y += sp * d;
    // pickup if overlapping player circle/box
    if (
      !c.collected &&
      Math.abs(c.x - ns.playerX) < PLAYER.w / 2 + c.r &&
      Math.abs(c.y - (ns.playerY + PLAYER.h / 2)) < PLAYER.h / 2 + c.r
    ) {
      c.collected = true;
      ns.score += COIN_VALUE;
      events.push('coin');
    }
  }
  // move obstacles + collision
  for (const o of ns.obstacles) {
    o.y += sp * d;
    // collision vs player box
    if (
      o.x < ns.playerX + ns.playerW / 2 &&
      o.x + o.w > ns.playerX - ns.playerW / 2 &&
      o.y < ns.playerY + ns.playerH &&
      o.y + o.h > ns.playerY
    ) {
      // game over
      const newHigh = Math.max(ns.score, ns.highScore);
      ns.highScore = newHigh;
      saveHighScore(newHigh);
      ns.status = 'over';
      events.push('gameover');
      return { state: ns, events };
    }
  }

  // cleanup off-screen
  ns.coins = ns.coins.filter((c) => !c.collected && c.y < GAME_HEIGHT + 40);
  ns.obstacles = ns.obstacles.filter((o) => o.y < GAME_HEIGHT + 40);

  return { state: ns, events };
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Reset to idle (keeps high score). */
export function restartGame(s: GameState): GameState {
  return { ...newState(s.highScore), status: 'idle' };
}
