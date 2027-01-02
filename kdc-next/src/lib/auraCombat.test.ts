import { describe, it, expect } from 'vitest';
import {
  AURA_CARDS,
  TEAM_SIZE,
  computeDamage,
  validateSetup,
  createBattle,
  restartBattle,
  act,
  currentActorKey,
  canAct,
  type BattleSetup,
} from './auraCombat';

const ids = AURA_CARDS.map((c) => c.id);
const setup = (playerIds: string[], opponentIds: string[]): BattleSetup => ({ playerIds, opponentIds });

// Default 3v3 using six distinct cards.
const DEFAULT: BattleSetup = setup([ids[0], ids[1], ids[2]], [ids[3], ids[4], ids[5]]);

describe('auraCombat: card pool', () => {
  it('has at least 6 cards enabling 3v3, originals preserved', () => {
    expect(AURA_CARDS.length).toBeGreaterThanOrEqual(6);
    for (const id of ['aura-1', 'aura-2', 'aura-3', 'aura-4']) {
      expect(AURA_CARDS.some((c) => c.id === id)).toBe(true);
    }
  });

  it('each card has positive stats', () => {
    for (const c of AURA_CARDS) {
      expect(c.hp).toBeGreaterThan(0);
      expect(c.atk).toBeGreaterThan(0);
      expect(c.def).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('auraCombat: computeDamage', () => {
  it('is atk - def, min 1', () => {
    expect(computeDamage(100, 30, false)).toBe(70);
    expect(computeDamage(50, 100, false)).toBe(1); // min 1 even if def > atk
    expect(computeDamage(10, 10, false)).toBe(1);
  });

  it('defending halves (floor, min 1)', () => {
    expect(computeDamage(100, 30, true)).toBe(35); // floor(70/2)
    expect(computeDamage(5, 100, true)).toBe(1);   // min 1
  });
});

describe('auraCombat: validateSetup / team size enforcement', () => {
  it('accepts a valid 3v3', () => {
    expect(validateSetup(DEFAULT).ok).toBe(true);
  });

  it('rejects a team not of size 3', () => {
    const v = validateSetup(setup([ids[0], ids[1]], [ids[3], ids[4], ids[5]]));
    expect(v.ok).toBe(false);
    expect(v.error).toMatch(/exactly 3/i);
  });

  it('rejects duplicates within a side', () => {
    const v = validateSetup(setup([ids[0], ids[0], ids[1]], [ids[3], ids[4], ids[5]]));
    expect(v.ok).toBe(false);
    expect(v.error).toMatch(/duplicate/i);
  });

  it('rejects a card on both sides', () => {
    const v = validateSetup(setup([ids[0], ids[1], ids[2]], [ids[0], ids[4], ids[5]]));
    expect(v.ok).toBe(false);
    expect(v.error).toMatch(/both sides/i);
  });

  it('rejects unknown card ids', () => {
    const v = validateSetup(setup(['nope', ids[1], ids[2]], [ids[3], ids[4], ids[5]]));
    expect(v.ok).toBe(false);
  });

  it('createBattle throws on invalid setup (team size)', () => {
    expect(() => createBattle(setup([ids[0], ids[1]], [ids[3], ids[4], ids[5]]))).toThrow(/exactly 3/i);
  });
});

describe('auraCombat: deterministic turn order', () => {
  it('orders by ATK desc, ties by card id', () => {
    const s = createBattle(DEFAULT);
    // DEFAULT: player aura-1(85), aura-2(110), aura-3(95); opponent aura-4(72), aura-5(70), aura-6(130)
    expect(s.order).toEqual([
      'opponent:aura-6', // 130
      'player:aura-2',   // 110
      'player:aura-3',   // 95
      'player:aura-1',   // 85
      'opponent:aura-4', // 72
      'opponent:aura-5', // 70
    ]);
  });

  it('is deterministic across two battles with same setup', () => {
    expect(createBattle(DEFAULT).order).toEqual(createBattle(DEFAULT).order);
  });

  it('currentActorKey returns the first alive, unacted actor; canAct true initially', () => {
    const s = createBattle(DEFAULT);
    expect(canAct(s)).toBe(true);
    expect(currentActorKey(s)).toBe(s.order[0]);
  });
});

describe('auraCombat: damage resolution & HP', () => {
  it('first actor (Nova Wisp 130 atk) hits first player Blaze Shard (def 40) for 90', () => {
    const s = createBattle(DEFAULT);
    expect(currentActorKey(s)).toBe('opponent:aura-6');
    const s2 = act(s, { action: 'attack' });
    const blaze = s2.player.find((c) => c.card.id === 'aura-1')!;
    expect(blaze.hp).toBe(120 - 90); // 30
  });

  it('explicit target is honored when passed via targetCardId', () => {
    const s = createBattle(DEFAULT);
    // current actor is opponent:aura-6; target a specific player (aura-3, def 55): 130-55=75
    const s2 = act(s, { action: 'attack', targetCardId: 'aura-3' });
    const thunder = s2.player.find((c) => c.card.id === 'aura-3')!;
    expect(thunder.hp).toBe(80 - 75); // 5
  });
});

describe('auraCombat: defend halves incoming damage', () => {
  it('a defending target takes halved damage from the current actor', () => {
    const s = createBattle(DEFAULT);
    // Current actor is opponent:aura-6 (130 atk). Make a player target defending
    // (set on the live state; act() clones it, preserving defending).
    const target = s.player.find((c) => c.card.id === 'aura-1')!;
    target.defending = true;
    const s2 = act(s, { action: 'attack', targetCardId: 'aura-1' });
    const target2 = s2.player.find((c) => c.card.id === 'aura-1')!;
    expect(target2.defending).toBe(true);
    // 130 atk vs def 40 defending: raw 90 -> halved 45. Blaze 120 -> 75.
    expect(target2.hp).toBe(120 - 45); // 75
  });
});

describe('auraCombat: victory/defeat & restart', () => {
  it('terminates with a winner (player or opponent) and status over', () => {
    const s = createBattle(setup([ids[5], ids[0], ids[1]], [ids[4], ids[3], ids[2]]));
    let guard = 0;
    let cur = s;
    while (cur.status === 'running' && guard < 500) { cur = act(cur, { action: 'attack' }); guard++; }
    expect(cur.status).toBe('over');
    expect(cur.winner === 'player' || cur.winner === 'opponent').toBe(true);
    expect(guard).toBeLessThan(500);
  });

  it('restart restores initial HP, round, log-length baseline, index, winner', () => {
    const s = createBattle(DEFAULT);
    const s2 = act(act(s, { action: 'attack' }), { action: 'defend' });
    expect(s2).not.toBe(s); // immutable: new reference
    const r = restartBattle(DEFAULT);
    expect(r.round).toBe(1);
    expect(r.log[0]).toContain('Battle begin');
    for (const c of r.player) expect(c.hp).toBe(c.maxHp);
    for (const c of r.opponent) expect(c.hp).toBe(c.maxHp);
    expect(r.winner).toBeNull();
    expect(r.index).toBe(0);
    expect(r.log.length).toBeGreaterThan(0);
  });

  it('act is a no-op when status is over', () => {
    const s = createBattle(DEFAULT);
    s.status = 'over';
    const snapshot = JSON.parse(JSON.stringify(s));
    act(s, { action: 'attack' });
    expect(s).toEqual(snapshot);
  });
});
