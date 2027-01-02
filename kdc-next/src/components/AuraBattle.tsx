'use client';

import { useMemo, useState } from 'react';
import {
  AURA_CARDS,
  TEAM_SIZE,
  createBattle,
  restartBattle,
  act,
  currentActorKey,
  canAct,
  validateSetup,
  type BattleState,
  type Side,
} from '../lib/auraCombat';

const RARITY_COLORS: Record<string, string> = {
  Common: '#6b7280', Uncommon: '#34d399', Rare: '#60a5fa', Epic: '#d4af37', Legendary: '#facc15',
};
const ELEMENT_ICONS: Record<string, string> = { Fire: '🔥', Water: '💧', Lightning: '⚡', Air: '🌪️', Earth: '🌍' };

function HpBar({ hp, maxHp, label }: { hp: number; maxHp: number; label: string }) {
  const pct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted, #5b6470)' }}>
        <span>{label}</span>
        <span>{hp}/{maxHp}</span>
      </div>
      <div style={{ height: 8, background: 'rgba(0,0,0,0.15)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: pct + '%', height: '100%', background: pct > 50 ? '#34d399' : pct > 25 ? '#f59e0b' : '#ef4444', transition: 'width 0.25s' }} />
      </div>
    </div>
  );
}

export default function AuraBattle() {
  const [playerIds, setPlayerIds] = useState<string[]>([AURA_CARDS[0].id, AURA_CARDS[1].id, AURA_CARDS[2].id]);
  const [opponentIds, setOpponentIds] = useState<string[]>([AURA_CARDS[3].id, AURA_CARDS[4].id, AURA_CARDS[5].id]);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validation = useMemo(() => validateSetup({ playerIds, opponentIds }), [playerIds, opponentIds]);

  const toggle = (id: string, side: 'player' | 'opponent') => {
    setError(null);
    if (side === 'player') {
      setPlayerIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < TEAM_SIZE ? [...prev, id] : prev,
      );
    } else {
      setOpponentIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < TEAM_SIZE ? [...prev, id] : prev,
      );
    }
  };

  const start = () => {
    const v = validateSetup({ playerIds, opponentIds });
    if (!v.ok) { setError(v.error ?? 'Invalid team setup.'); return; }
    setBattle(createBattle({ playerIds, opponentIds }));
  };

  const doAction = (action: 'attack' | 'defend') => {
    if (!battle || !canAct(battle)) return;
    setBattle(act(battle, { action }));
  };

  const restart = () => {
    if (!battle) return;
    // reconstruct the setup from the battle's cards
    const setup = {
      playerIds: battle.player.map((c) => c.card.id),
      opponentIds: battle.opponent.map((c) => c.card.id),
    };
    setBattle(restartBattle(setup));
  };

  const cardById = (id: string) => AURA_CARDS.find((c) => c.id === id)!;
  const actorKey = battle ? currentActorKey(battle) : null;
  const actorSide: Side | null = actorKey ? (actorKey.startsWith('player:') ? 'player' : 'opponent') : null;
  const actorCard = actorKey ? cardById(actorKey.split(':')[1]) : null;

  const renderTeam = (side: Side, ids: string[], title: string) => (
    <div className="glass-card" style={{ padding: 14, flex: 1 }}>
      <h4 className="panel-title">{title}</h4>
      {ids.map((id) => {
        const c = cardById(id);
        const combatant = battle ? (side === 'player' ? battle.player : battle.opponent).find((x) => x.card.id === id) : null;
        return (
          <div key={id} style={{ marginBottom: 10, opacity: combatant && combatant.hp <= 0 ? 0.4 : 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
              <span>{ELEMENT_ICONS[c.element] ?? '🎴'}</span>
              <strong style={{ flex: 1 }}>{c.name}</strong>
              {combatant && <span style={{ fontSize: 12, color: 'var(--muted, #5b6470)' }}>{Math.max(0, combatant.hp)}/{combatant.maxHp}</span>}
            </div>
            {combatant && <HpBar hp={combatant.hp} maxHp={combatant.maxHp} label="" />}
            {combatant?.defending && <div style={{ fontSize: 11, color: '#60a5fa' }}>🛡 defending</div>}
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {!battle ? (
        <div className="glass-card" style={{ padding: 18 }}>
          <h4 className="panel-title">Team Setup — choose 3 per side (6 distinct cards total)</h4>
          {!validation.ok && <p style={{ color: '#ef4444', margin: '0 0 12px' }}>{validation.error}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Your team ({playerIds.length}/3)</div>
              {AURA_CARDS.map((c) => {
                const selected = playerIds.includes(c.id);
                const disabled = !selected && playerIds.length >= TEAM_SIZE;
                return (
                  <button
                    key={c.id}
                    onClick={() => toggle(c.id, 'player')}
                    disabled={disabled}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left', marginBottom: 6, padding: '8px 10px',
                      border: `2px solid ${selected ? RARITY_COLORS[c.rarity] : 'rgba(0,0,0,0.12)'}`,
                      borderRadius: 8, cursor: disabled ? 'not-allowed' : 'pointer',
                      background: selected ? 'rgba(212,175,55,0.10)' : 'transparent',
                    }}
                  >
                    {ELEMENT_ICONS[c.element]} {c.name} <span style={{ color: 'var(--muted, #5b6470)' }}>({c.hp}/{c.atk}/{c.def})</span>
                  </button>
                );
              })}
            </div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Opponent ({opponentIds.length}/3)</div>
              {AURA_CARDS.map((c) => {
                const selected = opponentIds.includes(c.id);
                const disabled = !selected && opponentIds.length >= TEAM_SIZE;
                return (
                  <button
                    key={c.id}
                    onClick={() => toggle(c.id, 'opponent')}
                    disabled={disabled}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left', marginBottom: 6, padding: '8px 10px',
                      border: `2px solid ${selected ? RARITY_COLORS[c.rarity] : 'rgba(0,0,0,0.12)'}`,
                      borderRadius: 8, cursor: disabled ? 'not-allowed' : 'pointer',
                      background: selected ? 'rgba(96,165,250,0.10)' : 'transparent',
                    }}
                  >
                    {ELEMENT_ICONS[c.element]} {c.name} <span style={{ color: 'var(--muted, #5b6470)' }}>({c.hp}/{c.atk}/{c.def})</span>
                  </button>
                );
              })}
            </div>
          </div>
          <button className="btn-gold" onClick={start} disabled={!validation.ok}>Start Battle</button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            {renderTeam('player', battle.player.map((c) => c.card.id), 'Your team')}
            {renderTeam('opponent', battle.opponent.map((c) => c.card.id), 'Opponent')}
          </div>

          <div className="glass-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <strong style={{ minWidth: 180 }}>
                {battle.status === 'over'
                  ? `Battle over — ${battle.winner === 'player' ? 'You win!' : 'You lose.'}`
                  : `Round ${battle.round} · ${actorCard ? `${actorCard.name} to act` : '…'}`}
              </strong>
              {battle.status === 'running' && canAct(battle) && (
                <span style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-gold" onClick={() => doAction('attack')}>Attack</button>
                  <button className="btn-std" onClick={() => doAction('defend')}>Defend</button>
                </span>
              )}
              <button style={{ marginLeft: 'auto' }} onClick={restart}>Restart</button>
            </div>
          </div>

          <div className="glass-card" style={{ padding: 14, maxHeight: 320, overflowY: 'auto' }}>
            <h4 className="panel-title">Combat log</h4>
            <div style={{ fontSize: 13, lineHeight: 1.5 }}>
              {battle.log.map((line, i) => (
                <div key={i} style={{ color: i === battle.log.length - 1 ? 'var(--fg, #111)' : 'var(--muted, #5b6470)' }}>{line}</div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
