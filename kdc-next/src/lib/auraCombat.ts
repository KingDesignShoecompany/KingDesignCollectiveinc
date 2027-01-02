/**
 * Aura Champions — 3v3 turn-based combat engine (M4.3).
 *
 * Pure TypeScript, ZERO DOM dependencies, deterministic (no RNG). Rules are
 * separated from React: the battle component drives this engine with explicit
 * actions (attack/defend) and reads the returned state.
 *
 * Model:
 *  - Two teams of exactly TEAM_SIZE (3) combatants drawn from AURA_CARDS.
 *  - A single deterministic initiative order (higher ATK first; ties by card id)
 *    is computed once per battle. Each combatant acts at most once per round;
 *    `acted` resets each round.
 *  - An "action" targets the first alive opponent by default (or an explicit
 *    target id). Attack deals computeDamage(atk, def, defending); Defend sets
 *    defending (incoming damage halved) until the start of that combatant's
 *    next turn.
 *  - Battle ends when one side has no living combatants (victory/defeat).
 *  - Event log records each action. Restart rebuilds the initial state.
 */

export type Element = 'Fire' | 'Water' | 'Lightning' | 'Air' | 'Earth';
export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export interface Card {
  id: string;
  name: string;
  element: Element;
  rarity: Rarity;
  hp: number;
  atk: number;
  def: number;
  nfc: boolean;
}

export const AURA_CARDS: Card[] = [
  { id: 'aura-1', name: 'Blaze Shard', element: 'Fire', rarity: 'Epic', hp: 120, atk: 85, def: 40, nfc: true },
  { id: 'aura-2', name: 'Frostbite', element: 'Water', rarity: 'Legendary', hp: 95, atk: 110, def: 60, nfc: true },
  { id: 'aura-3', name: 'Thunder Claw', element: 'Lightning', rarity: 'Rare', hp: 80, atk: 95, def: 55, nfc: false },
  { id: 'aura-4', name: 'Mist Warden', element: 'Air', rarity: 'Epic', hp: 105, atk: 72, def: 75, nfc: true },
  // Added to make a 3v3 roster expressible from the catalog (original four preserved).
  { id: 'aura-5', name: 'Iron Maw', element: 'Earth', rarity: 'Rare', hp: 150, atk: 70, def: 90, nfc: false },
  { id: 'aura-6', name: 'Nova Wisp', element: 'Fire', rarity: 'Epic', hp: 90, atk: 130, def: 35, nfc: true },
];

export const TEAM_SIZE = 3;
export const MAX_LOG = 200;

export type Side = 'player' | 'opponent';
export type ActionType = 'attack' | 'defend';
export type BattleStatus = 'setup' | 'running' | 'over';

export interface Combatant {
  card: Card;
  hp: number;
  maxHp: number;
  defending: boolean;
  /** acted this round? */
  acted: boolean;
}

export interface BattleState {
  status: BattleStatus;
  round: number;
  player: Combatant[];
  opponent: Combatant[];
  /** fixed initiative order, each entry "<side>:<cardId>" */
  order: string[];
  /** index into `order` of the next actor to consider */
  index: number;
  log: string[];
  winner: Side | null;
}

export interface BattleSetup {
  playerIds: string[];
  opponentIds: string[];
}

const key = (side: Side, id: string) => `${side}:${id}`;

function buildCombatants(ids: string[]): Combatant[] {
  return ids.map((id) => {
    const card = AURA_CARDS.find((c) => c.id === id);
    if (!card) throw new Error(`Unknown card id: ${id}`);
    return { card, hp: card.hp, maxHp: card.hp, defending: false, acted: false };
  });
}

function computeOrder(player: Combatant[], opponent: Combatant[]): string[] {
  const all = [
    ...player.map((c) => ({ side: 'player' as Side, id: c.card.id, atk: c.card.atk })),
    ...opponent.map((c) => ({ side: 'opponent' as Side, id: c.card.id, atk: c.card.atk })),
  ].sort((a, b) => b.atk - a.atk || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return all.map((x) => key(x.side, x.id));
}

function listFor(state: BattleState, side: Side): Combatant[] {
  return side === 'player' ? state.player : state.opponent;
}

function findCombatant(state: BattleState, k: string): { side: Side; index: number } | null {
  const side = k.split(':')[0] as Side;
  const id = k.split(':')[1];
  const list = listFor(state, side);
  const index = list.findIndex((c) => c.card.id === id);
  return index >= 0 ? { side, index } : null;
}

function anyAlive(state: BattleState, side: Side): boolean {
  return listFor(state, side).some((c) => c.hp > 0);
}

export function log(state: BattleState, msg: string): void {
  state.log.push(msg);
  if (state.log.length > MAX_LOG) state.log.shift();
}

/** Pure damage: max(1, atk - def); defending halves it (floor, min 1). */
export function computeDamage(atk: number, def: number, defending: boolean): number {
  const raw = Math.max(1, atk - def);
  return defending ? Math.max(1, Math.floor(raw / 2)) : raw;
}

export function validateSetup(setup: BattleSetup): { ok: boolean; error?: string } {
  const valid = new Set(AURA_CARDS.map((c) => c.id));
  for (const side of ['playerIds', 'opponentIds'] as const) {
    const ids = setup[side];
    if (ids.length !== TEAM_SIZE) return { ok: false, error: `${side} must have exactly ${TEAM_SIZE} cards.` };
    if (new Set(ids).size !== TEAM_SIZE) return { ok: false, error: `${side} contains duplicate cards.` };
    for (const id of ids) if (!valid.has(id)) return { ok: false, error: `Unknown card: ${id}` };
  }
  const overlap = setup.playerIds.filter((id) => setup.opponentIds.includes(id));
  if (overlap.length) return { ok: false, error: `Cards cannot be on both sides: ${overlap.join(', ')}` };
  return { ok: true };
}

export function createBattle(setup: BattleSetup): BattleState {
  const v = validateSetup(setup);
  if (!v.ok) throw new Error(v.error);
  const player = buildCombatants(setup.playerIds);
  const opponent = buildCombatants(setup.opponentIds);
  const state: BattleState = {
    status: 'running',
    round: 1,
    player,
    opponent,
    order: computeOrder(player, opponent),
    index: 0,
    log: [],
    winner: null,
  };
  log(state, 'Battle begin — 3v3, initiative by ATK (ties: card id).');
  log(state, `Player: ${setup.playerIds.join(', ')}`);
  log(state, `Opponent: ${setup.opponentIds.join(', ')}`);
  return state;
}

export function restartBattle(setup: BattleSetup): BattleState {
  return createBattle(setup);
}

export interface ActOptions {
  action: ActionType;
  /** target card id (for attack); defaults to first alive opponent */
  targetCardId?: string;
}

/** Deep-enough clone of the mutable battle state so React sees a new reference. */
function cloneState(state: BattleState): BattleState {
  return {
    ...state,
    round: state.round,
    index: state.index,
    status: state.status,
    winner: state.winner,
    order: [...state.order],
    log: [...state.log],
    player: state.player.map((c) => ({ ...c })),
    opponent: state.opponent.map((c) => ({ ...c })),
  };
}

/**
 * Apply the next pending action for the current actor.
 * Returns a NEW state object (immutable update) so React re-renders; the input
 * `state` is not mutated. If the current actor is dead or the battle is not
 * running, returns the input unchanged.
 */
export function act(state: BattleState, opts: ActOptions): BattleState {
  if (state.status !== 'running') return state;

  const next = cloneState(state);

  // Find next living, unacted actor from current index, advancing/rolling rounds.
  let guard = 0;
  let actorKey: string | null = null;
  while (guard <= next.order.length) {
    const k = next.order[next.index % next.order.length];
    const a = findCombatant(next, k);
    if (a && listFor(next, a.side)[a.index].hp > 0 && !listFor(next, a.side)[a.index].acted) {
      actorKey = k;
      break;
    }
    if (next.index % next.order.length === next.order.length - 1) {
      for (const c of [...next.player, ...next.opponent]) { c.acted = false; c.defending = false; }
      next.round += 1;
    }
    next.index += 1;
    guard += 1;
  }
  if (!actorKey) return next;

  const actor = findCombatant(next, actorKey)!;
  const a = listFor(next, actor.side)[actor.index];

  if (opts.action === 'defend') {
    a.defending = true;
    a.acted = true;
    log(next, `${a.card.name} defends (incoming damage halved this round).`);
    next.index += 1;
    return next;
  }

  const enemySide: Side = actor.side === 'player' ? 'opponent' : 'player';
  const enemyList = listFor(next, enemySide);
  let target: Combatant | undefined = opts.targetCardId
    ? enemyList.find((c) => c.card.id === opts.targetCardId && c.hp > 0)
    : enemyList.find((c) => c.hp > 0);
  if (!target) {
    const oppAlive = anyAlive(next, 'opponent');
    const playerAlive = anyAlive(next, 'player');
    if (actor.side === 'player' && !oppAlive) { next.status = 'over'; next.winner = 'player'; log(next, 'Victory: player team wins!'); }
    else if (actor.side === 'opponent' && !playerAlive) { next.status = 'over'; next.winner = 'opponent'; log(next, 'Defeat: player team has been wiped.'); }
    next.index += 1;
    return next;
  }

  const dmg = computeDamage(a.card.atk, target.card.def, target.defending);
  target.hp = Math.max(0, target.hp - dmg);
  log(next, `${a.card.name} attacks ${target.card.name} for ${dmg} damage.${target.defending ? ' (target defending — halved)' : ''}`);
  if (target.hp <= 0) {
    target.defending = false;
    log(next, `${target.card.name} is defeated.`);
  }
  a.acted = true;
  next.index += 1;

  if (!anyAlive(next, 'opponent')) { next.status = 'over'; next.winner = 'player'; log(next, 'Victory: player team wins!'); }
  else if (!anyAlive(next, 'player')) { next.status = 'over'; next.winner = 'opponent'; log(next, 'Defeat: player team has been wiped.'); }
  return next;
}

/** The key of the actor whose turn it is to act (or null if none/finished). */
export function currentActorKey(state: BattleState): string | null {
  if (state.status !== 'running') return null;
  let i = state.index;
  for (let n = 0; n < state.order.length; n++) {
    const k = state.order[i % state.order.length];
    const a = findCombatant(state, k);
    if (a) {
      const c = listFor(state, a.side)[a.index];
      if (c.hp > 0 && !c.acted) return k;
    }
    i += 1;
  }
  return null;
}

export function canAct(state: BattleState): boolean {
  return state.status === 'running' && currentActorKey(state) !== null;
}

export function hpFraction(c: Combatant): number {
  return c.maxHp > 0 ? c.hp / c.maxHp : 0;
}
