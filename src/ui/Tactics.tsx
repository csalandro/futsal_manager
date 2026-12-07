import { useEffect, useState } from 'react';
import type { Formation, Player, Press, Style } from '../domain/types';
import { userTeam } from '../engine/season';
import { SQUAD } from '../engine/config';
import { benchPlayers, unavailableReason } from '../engine/squad';
import { getFullSlots, teamStrength } from '../engine/strength';
import { useGame } from '../store/gameStore';
import { ratingClass } from './format';

const FORMATIONS: Formation[] = ['2-2', '4-0', '1-2-1', '2-1-1', '1-1-2'];
const PRESSES: { id: Press; label: string }[] = [
  { id: 'baja', label: 'Baja' },
  { id: 'media', label: 'Media' },
  { id: 'alta', label: 'Alta' },
];
const STYLES: { id: Style; label: string }[] = [
  { id: 'equilibrado', label: 'Equilibrado' },
  { id: 'posesion', label: 'Posesión' },
  { id: 'contragolpe', label: 'Contragolpe' },
];

/** Posición en la cancha (x, y en %; el arco propio abajo) de cada puesto según la formación. */
const COORDS: Record<Formation, [number, number][]> = {
  '2-2': [[50, 88], [28, 64], [72, 64], [28, 32], [72, 32]],
  '4-0': [[50, 88], [14, 50], [38, 56], [62, 56], [86, 50]],
  '1-2-1': [[50, 88], [50, 68], [18, 46], [82, 46], [50, 22]],
  '2-1-1': [[50, 88], [30, 68], [70, 68], [50, 44], [50, 20]],
  '1-1-2': [[50, 88], [50, 68], [50, 46], [30, 22], [70, 22]],
};

function shortName(p: Player) {
  const parts = p.name.split(' ');
  return parts.length > 1 ? parts.slice(1).join(' ') : p.name;
}

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg-field">
      <span className="seg-label">{label}</span>
      <div className="segmented" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === value} className={o.id === value ? 'on' : ''} onClick={() => onChange(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TacticView({ onBack }: { onBack: () => void }) {
  const game = useGame((s) => s.game);
  const setTactic = useGame((s) => s.setTactic);
  const toggleTaker = useGame((s) => s.togglePenaltyTaker);
  const moveTaker = useGame((s) => s.movePenaltyTaker);
  const team = game ? userTeam(game) : undefined;
  if (!team) return null;

  const slots = getFullSlots(team.tactic.formation);
  const coords = COORDS[team.tactic.formation];
  const players = [...team.squad].sort((a, b) => b.rating - a.rating);
  const byId = new Map(team.squad.map((p) => [p.id, p]));
  const takers = team.penaltyTakers.map((id) => byId.get(id)).filter((p): p is Player => !!p);
  const takerCandidates = players.filter((p) => p.pos !== 'POR' && !team.penaltyTakers.includes(p.id));

  return (
    <div className="tactics">
      <div className="lineup-back">
        <button type="button" className="btn small" onClick={onBack}>
          ← Volver a la alineación
        </button>
      </div>
      <section className="panel pitch-panel">
        <header className="panel-head">
          <h2>Formación {team.tactic.formation}</h2>
          <span className="strength-chip" title="Fuerza actual del equipo">
            Fuerza <b>{Math.round(teamStrength(team))}</b>
          </span>
        </header>
        <div className="pitch" role="img" aria-label={`Cancha con la formación ${team.tactic.formation}`}>
          <div className="pitch-lines" aria-hidden="true">
            <i className="half" />
            <i className="circle" />
            <i className="area top" />
            <i className="area bottom" />
          </div>
          {coords.map(([x, y], i) => {
            const p = team.lineup[i] ? byId.get(team.lineup[i]!) : undefined;
            const req = slots[i];
            const out = !!(req && p && p.pos !== req);
            return (
              <div key={i} className={`token${p ? '' : ' empty'}${out ? ' out' : ''}${i === 0 ? ' gk' : ''}`} style={{ left: `${x}%`, top: `${y}%` }}>
                <span className="token-dot">{p ? p.number : '?'}</span>
                <span className="token-name">{p ? shortName(p) : 'Vacío'}</span>
                <span className="token-role">{i === 0 ? 'POR' : req ?? 'Libre'}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="tactics-side">
        <section className="panel">
          <header className="panel-head">
            <h2>Instrucciones</h2>
          </header>
          <div className="stack">
            <Segmented label="Formación" value={team.tactic.formation} options={FORMATIONS.map((f) => ({ id: f, label: f }))} onChange={(v) => setTactic({ formation: v })} />
            <Segmented label="Presión" value={team.tactic.press} options={PRESSES} onChange={(v) => setTactic({ press: v })} />
            <Segmented label="Estilo" value={team.tactic.style} options={STYLES} onChange={(v) => setTactic({ style: v })} />
          </div>
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Pateadores de penales</h2>
            <span className="panel-meta">{takers.length}/5</span>
          </header>
          <p className="muted">Elegí el orden de hasta 5. Si no elegís a nadie, patean los de mejor nivel que estén en cancha.</p>
          <ol className="taker-list" aria-label="Orden de pateadores">
            {takers.map((p, i) => (
              <li key={p.id}>
                <span className="grow">
                  {i + 1}. {p.name} <small className="muted">({p.rating})</small>
                </span>
                <button type="button" className="btn small ghost" aria-label={`Subir a ${p.name}`} disabled={i === 0} onClick={() => moveTaker(p.id, -1)}>
                  ▲
                </button>
                <button type="button" className="btn small ghost" aria-label={`Bajar a ${p.name}`} disabled={i === takers.length - 1} onClick={() => moveTaker(p.id, 1)}>
                  ▼
                </button>
                <button type="button" className="btn small ghost danger-text" onClick={() => toggleTaker(p.id)}>
                  Quitar
                </button>
              </li>
            ))}
          </ol>
          {takers.length < 5 && takerCandidates.length > 0 && (
            <label className="seg-field" style={{ marginTop: 10 }}>
              <span className="seg-label">Agregar pateador</span>
              <select
                value=""
                aria-label="Agregar pateador"
                onChange={(e) => e.target.value && toggleTaker(e.target.value)}
              >
                <option value="">— Elegir jugador —</option>
                {takerCandidates.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.rating})
                  </option>
                ))}
              </select>
            </label>
          )}
        </section>
      </div>
    </div>
  );
}

const POS_ORDER: Record<string, number> = { POR: 0, CIE: 1, ALA: 2, PIV: 3 };
type Sel = { kind: 'starter'; slot: number } | { kind: 'player'; id: string } | null;

function LineupView({ onTactic }: { onTactic: () => void }) {
  const game = useGame((s) => s.game);
  const setLineupSlot = useGame((s) => s.setLineupSlot);
  const autoLineup = useGame((s) => s.autoLineup);
  const setBenched = useGame((s) => s.setBenched);
  const swapBench = useGame((s) => s.swapBench);
  const ensureBench = useGame((s) => s.ensureBench);
  const [sel, setSel] = useState<Sel>(null);
  const team = game ? userTeam(game) : undefined;
  const needsBench = !!team && team.bench === undefined;
  // Partida vieja sin banco: se arma al abrir la pantalla.
  useEffect(() => {
    if (needsBench) ensureBench();
  }, [needsBench, ensureBench]);
  if (!team) return null;

  const slots = getFullSlots(team.tactic.formation);
  const byId = new Map(team.squad.map((p) => [p.id, p]));
  const lineup = slots.map((_, i) => team.lineup[i] ?? null);
  const starterIds = new Set(lineup.filter((x): x is string => !!x));
  const byPos = (a: Player, b: Player) => (POS_ORDER[a.pos] ?? 9) - (POS_ORDER[b.pos] ?? 9) || b.rating - a.rating;
  const bench = benchPlayers(team).sort(byPos);
  const benchIds = new Set(bench.map((p) => p.id));
  const out = team.squad.filter((p) => !starterIds.has(p.id) && !benchIds.has(p.id)).sort(byPos);
  const benchFull = bench.length >= SQUAD.benchMax;

  /** El arco es solo para arqueros y los arqueros no juegan de campo. */
  const fitsSlot = (slot: number, id: string | null) => !id || (slot === 0) === (byId.get(id)?.pos === 'POR');
  const put = (slot: number, id: string) => {
    if (fitsSlot(slot, id)) setLineupSlot(slot, id);
    setSel(null);
  };
  const swapSlots = (a: number, b: number) => {
    const idA = lineup[a];
    const idB = lineup[b];
    if (!fitsSlot(b, idA) || !fitsSlot(a, idB)) return setSel(null);
    if (idA) setLineupSlot(b, idA); // setLineupSlot intercambia si el jugador ya está en otro puesto
    else if (idB) setLineupSlot(a, idB);
    setSel(null);
  };

  /** Puesto al que sube un jugador sin selección previa. */
  const targetSlot = (p: Player): number => {
    if (p.pos === 'POR') return 0;
    const field = slots.map((req, i) => ({ req, i })).filter((x) => x.i > 0);
    const empty = field.find((x) => !lineup[x.i]);
    if (empty) return empty.i;
    const rate = (i: number) => byId.get(lineup[i]!)?.rating ?? 0;
    const same = field.filter((x) => x.req === p.pos);
    const pool = same.length ? same : field;
    return pool.reduce((best, x) => (rate(x.i) < rate(best.i) ? x : best)).i;
  };

  const clickStarter = (slot: number) => {
    if (!sel) return setSel({ kind: 'starter', slot });
    if (sel.kind === 'starter') return sel.slot === slot ? setSel(null) : swapSlots(sel.slot, slot);
    const p = byId.get(sel.id);
    if (p && !unavailableReason(p)) put(slot, p.id);
    else setSel(null);
  };
  /** Clic en un suplente o no convocado. */
  const clickPlayer = (p: Player) => {
    const why = unavailableReason(p);
    if (!sel) return why ? undefined : setSel({ kind: 'player', id: p.id });
    if (why) return setSel(null);
    if (sel.kind === 'starter') return put(sel.slot, p.id);
    if (sel.id === p.id) return setSel(null);
    const other = byId.get(sel.id);
    const [aIn, bIn] = [benchIds.has(sel.id), benchIds.has(p.id)];
    if (other && aIn !== bIn) {
      // Uno es suplente y el otro no convocado: se intercambian.
      swapBench(aIn ? sel.id : p.id, aIn ? p.id : sel.id);
      return setSel(null);
    }
    setSel({ kind: 'player', id: p.id });
  };

  const cond = (p: Player) => Math.max(0, Math.min(100, Math.round(100 - p.fatigue)));
  const info = (p: Player) => {
    const why = unavailableReason(p);
    return (
      <>
        <span className="pl-pos">{p.pos}</span>
        <span className="pl-name">{p.name}</span>
        <span className={`rating ${ratingClass(p.rating)}`}>{p.rating}</span>
        <span className="pl-cond" title="Condición física (100 − fatiga)">{cond(p)}%</span>
        <span className={`pl-state${why ? ' bad' : ''}`}>{why ?? 'Apto'}</span>
      </>
    );
  };

  const playerRow = (p: Player, zone: 'bench' | 'out') => {
    const why = unavailableReason(p);
    const on = sel?.kind === 'player' && sel.id === p.id;
    const upWhy = why ? `No puede subir: ${why.toLowerCase()}` : 'Subir a titular';
    return (
      <li key={p.id} className={`pl-row pl-row-2${on ? ' selected' : ''}${why ? ' unavailable' : ''}`}>
        <button type="button" className="pl-main" aria-pressed={on} disabled={!!why && !sel} title={why ?? undefined} onClick={() => clickPlayer(p)}>
          {info(p)}
        </button>
        <div className="pl-moves">
          {zone === 'bench' ? (
            <>
              <button
                type="button"
                className="btn small ghost pl-move"
                disabled={!!why}
                aria-label={`Subir a ${p.name} a titular`}
                title={upWhy}
                onClick={() => put(targetSlot(p), p.id)}
              >
                ▲
              </button>
              <button
                type="button"
                className="btn small ghost pl-move"
                aria-label={`Bajar a ${p.name} a no convocados`}
                title="Dejar de convocar"
                onClick={() => {
                  setBenched(p.id, false);
                  setSel(null);
                }}
              >
                ▼
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn small ghost pl-move"
              disabled={!!why || benchFull}
              aria-label={`Convocar a ${p.name} como suplente`}
              title={why ? `No puede ser convocado: ${why.toLowerCase()}` : benchFull ? `El banco está lleno (${SQUAD.benchMax} suplentes)` : 'Convocar como suplente'}
              onClick={() => {
                setBenched(p.id, true);
                setSel(null);
              }}
            >
              ▲
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="lineup-screen">
      <div className="lineup-toolbar">
        <button type="button" className="btn small" onClick={autoLineup}>
          Autocompletar alineación
        </button>
        <button type="button" className="btn small ghost" onClick={onTactic}>
          Táctica
        </button>
        {sel && (
          <button type="button" className="btn small ghost" onClick={() => setSel(null)}>
            Cancelar selección
          </button>
        )}
      </div>
      <p className="muted" role="status">
        {sel ? 'Elegí al jugador con el que lo querés intercambiar.' : 'Tocá un jugador y después otro para intercambiarlos, o usá los botones ▲ / ▼. Van 14 por partido: 5 titulares y hasta 9 suplentes, que también juegan y se cansan.'}
      </p>
      <div className="lineup-boxes lineup-boxes-3">
        <section className="panel" aria-label="Titulares">
          <header className="panel-head">
            <h2>Titulares</h2>
            <span className="panel-meta">{starterIds.size}/{slots.length}</span>
          </header>
          <ul className="pl-list">
            {slots.map((req, i) => {
              const p = lineup[i] ? byId.get(lineup[i]!) : undefined;
              const on = sel?.kind === 'starter' && sel.slot === i;
              const outPos = !!(req && p && p.pos !== req);
              const role = i === 0 ? 'POR' : req ?? 'Libre';
              return (
                <li key={i} className={`pl-row${on ? ' selected' : ''}${outPos ? ' out' : ''}${p ? '' : ' empty'}`}>
                  <button type="button" className="pl-main" aria-pressed={on} onClick={() => clickStarter(i)}>
                    {/* Puesto sin rol fijo en la formación: se ve la posición del propio jugador. */}
                    {(role !== 'Libre' || !p) && <span className="lineup-role">{role === 'Libre' ? 'Campo' : role}</span>}
                    {p ? info(p) : <span className="pl-name muted">Vacío</span>}
                  </button>
                  <button
                    type="button"
                    className="btn small ghost pl-move"
                    disabled={!p}
                    aria-label={p ? `Bajar a ${p.name} a suplentes` : 'Puesto vacío'}
                    title={p ? (benchFull ? 'Bajar a no convocados (el banco está lleno)' : 'Bajar a suplentes') : 'Puesto vacío'}
                    onClick={() => {
                      setLineupSlot(i, null);
                      setSel(null);
                    }}
                  >
                    ▼
                  </button>
                  {outPos && p && <p className="lineup-warn pl-warn">Fuera de posición: es {p.pos}, el puesto pide {req}.</p>}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="panel" aria-label="Suplentes">
          <header className="panel-head">
            <h2>Suplentes</h2>
            <span className="panel-meta">{bench.length}/{SQUAD.benchMax}</span>
          </header>
          <ul className="pl-list">
            {bench.map((p) => playerRow(p, 'bench'))}
            {bench.length === 0 && <li className="muted">No hay suplentes convocados.</li>}
          </ul>
        </section>

        <section className="panel" aria-label="No convocados">
          <header className="panel-head">
            <h2>No convocados</h2>
            <span className="panel-meta">{out.length}</span>
          </header>
          <ul className="pl-list">
            {out.map((p) => playerRow(p, 'out'))}
            {out.length === 0 && <li className="muted">Todo el plantel está convocado.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function Tactics() {
  const [view, setView] = useState<'lineup' | 'tactic'>('lineup');
  return view === 'tactic' ? <TacticView onBack={() => setView('lineup')} /> : <LineupView onTactic={() => setView('tactic')} />;
}
