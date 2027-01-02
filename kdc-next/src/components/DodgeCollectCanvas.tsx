'use client';

import { useEffect, useRef, useState } from 'react';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  newState,
  startGame,
  tick,
  restartGame,
  setInput,
  loadHighScore,
  type GameState,
} from '../lib/games/dodge-collect';

/**
 * Canvas driver for the Dodge & Collect game (M4.1).
 * Renders a <canvas> and feeds the pure core (src/lib/games/dodge-collect.ts)
 * via requestAnimationFrame. Keyboard (arrows/A-D) and touch (drag/tap zones)
 * control the player. No game-engine dependency; static-export safe ('use client').
 */
export default function DodgeCollectCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<GameState>(newState());
  const [status, setStatus] = useState<'idle' | 'running' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => loadHighScore());

  // keep status/highScore mirrors in sync with the ref for UI
  const syncUi = (s: GameState) => {
    setStatus(s.status);
    setScore(s.score);
    setHighScore(s.highScore);
  };

  const start = () => {
    const s = startGame(stateRef.current);
    stateRef.current = s;
    syncUi(s);
  };

  const reset = () => {
    const s = restartGame(stateRef.current);
    stateRef.current = s;
    syncUi(s);
  };

  // input handlers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        if (s.status === 'running') stateRef.current = setInput(s, { left: true, right: s.right });
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        if (s.status === 'running') stateRef.current = setInput(s, { left: s.left, right: true });
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (s.status === 'idle' || s.status === 'over') start();
        else reset();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A')
        stateRef.current = setInput(s, { left: false, right: s.right });
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D')
        stateRef.current = setInput(s, { left: s.left, right: false });
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // touch: pointer drag to move player horizontally
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const PLAYER_HALF = 17;
    const moveTo = (clientX: number) => {
      const rect = cv.getBoundingClientRect();
      const scaleX = GAME_WIDTH / (rect.width || 1);
      const x = (clientX - rect.left) * scaleX;
      const s = stateRef.current;
      if (s.status === 'running') {
        // set playerX directly to pointer (approx), clamped by core next tick
        stateRef.current = { ...s, playerX: Math.max(PLAYER_HALF, Math.min(GAME_WIDTH - PLAYER_HALF, x)) };
      }
    };
    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      if (stateRef.current.status === 'idle' || stateRef.current.status === 'over') start();
      else moveTo(e.clientX);
    };
    const onMove = (e: PointerEvent) => {
      if (stateRef.current.status === 'running') moveTo(e.clientX);
    };
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    return () => {
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
    };
  }, []);

  // main loop
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (!last) last = now;
      const dt = (now - last) / 1000;
      last = now;
      const s = stateRef.current;
      if (s.status === 'running') {
        const r = tick(s, dt);
        stateRef.current = r.state;
        syncUi(r.state);
        // if game over, restart is manual (button/space); freeze loop input but keep drawing
      }
      draw(stateRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const draw = (s: GameState) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    // smooth sizing for device pixel ratio (keep logical size fixed)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== GAME_WIDTH * dpr || cv.height !== GAME_HEIGHT * dpr) {
      cv.width = GAME_WIDTH * dpr;
      cv.height = GAME_HEIGHT * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // background
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // ground
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, GAME_HEIGHT - 60, GAME_WIDTH, 60);
    // coins
    ctx.fillStyle = '#ffd166';
    for (const c of s.coins) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // obstacles
    ctx.fillStyle = '#ef476f';
    for (const o of s.obstacles) {
      ctx.fillRect(o.x, o.y, o.w, o.h);
    }
    // player
    ctx.fillStyle = s.status === 'over' ? '#8b93a7' : '#4cc9f0';
    ctx.fillRect(s.playerX - s.playerW / 2, s.playerY, s.playerW, s.playerH);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', font: '600 14px system-ui', color: 'var(--muted, #5b6470)' }}>
        <span>Score: {score}</span>
        <span>Best: {highScore}</span>
        <span data-testid="game-status">{status}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={GAME_WIDTH}
        height={GAME_HEIGHT}
        style={{ width: 'min(92vw, 480px)', height: 'auto', touchAction: 'none', borderRadius: 12, display: 'block' }}
        aria-label="Dodge and Collect game canvas"
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn-gold"
          onClick={() => (status === 'running' ? reset() : start())}
          data-testid="game-start"
        >
          {status === 'running' ? 'Restart' : status === 'over' ? 'Play Again' : 'Play'}
        </button>
      </div>
      <p style={{ fontSize: 12, color: 'var(--muted, #5b6470)', textAlign: 'center', maxWidth: 480 }}>
        Move with ←/→ or A/D, or drag on the canvas. Collect coins, avoid obstacles. Space/Enter to start/restart.
      </p>
    </div>
  );
}
