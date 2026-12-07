import { useState } from 'react';
import type { DivisionId } from '../domain/types';
import { CLUB_NAME_MAX } from '../engine/config';
import { teamStrength } from '../engine/strength';
import { useGame } from '../store/gameStore';
import { AppHeader } from './AppHeader';
import { Badge } from './Badge';
import { money } from './format';
import { IconBack } from './icons';

const DIVS: { id: DivisionId; label: string; hint: string }[] = [
  { id: 'A', label: 'División A', hint: 'Elite: pelear el título' },
  { id: 'B', label: 'División B', hint: 'Intermedia' },
  { id: 'C', label: 'División C', hint: 'Desafío: empezar desde abajo' },
];

export function PickTeam() {
  const game = useGame((s) => s.game);
  const busy = useGame((s) => s.busy);
  const pickTeam = useGame((s) => s.pickTeam);
  const backToMenu = useGame((s) => s.backToMenu);
  const error = useGame((s) => s.error);
  const [div, setDiv] = useState<DivisionId>('C');
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [clubName, setClubName] = useState('');
  const renameTeam = useGame((s) => s.renameTeam);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  // Nombres originales (se capturan una sola vez) para poder restaurarlos.
  const [originals] = useState<Record<string, string>>(() =>
    game ? Object.fromEntries([...game.divisions.A.teams, ...game.divisions.B.teams, ...game.divisions.C.teams].map((t) => [t.id, t.name])) : {},
  );
  if (!game) return null;
  const startEdit = (id: string, name: string) => {
    setEditId(id);
    setEditName(name);
    setEditError(null);
  };
  const cancelEdit = () => {
    setEditId(null);
    setEditError(null);
  };
  const saveEdit = () => {
    if (!editId) return;
    const err = renameTeam(editId, editName);
    if (err) {
      setEditError(err);
      return;
    }
    if (editId === chosenId) {
      const t = useGame.getState().game?.divisions[div].teams.find((x) => x.id === editId);
      if (t) setClubName(t.name);
    }
    cancelEdit();
  };
  const allTeams = [...game.divisions.A.teams, ...game.divisions.B.teams, ...game.divisions.C.teams];
  const modified = allTeams.some((t) => originals[t.id] !== t.name);
  const restoreAll = () => {
    // Primero a nombres temporales únicos (así dos clubes con los nombres cruzados no chocan) y después a los originales.
    const g = useGame.getState().game;
    const pending = (g ? [...g.divisions.A.teams, ...g.divisions.B.teams, ...g.divisions.C.teams] : []).filter((t) => originals[t.id] !== t.name);
    pending.forEach((t, i) => renameTeam(t.id, `~restaurando ${i}`));
    for (const t of pending) renameTeam(t.id, originals[t.id]);
    const cur = useGame.getState().game;
    if (cur && chosenId) {
      const t = [...cur.divisions.A.teams, ...cur.divisions.B.teams, ...cur.divisions.C.teams].find((x) => x.id === chosenId);
      if (t) setClubName(t.name);
    }
    cancelEdit();
  };
  const teams = [...game.divisions[div].teams].sort((a, b) => teamStrength(b) - teamStrength(a));
  const chosen = chosenId ? [...game.divisions.A.teams, ...game.divisions.B.teams, ...game.divisions.C.teams].find((t) => t.id === chosenId) : undefined;
  const max = Math.max(...teams.map((t) => teamStrength(t)));

  return (
    <div className="page">
      <AppHeader />
      <main className="page-body">
        <button type="button" className="link back" onClick={backToMenu}>
          <IconBack size={16} /> Mis partidas
        </button>
        <div className="page-intro">
          <h1>Elegí tu club</h1>
          <p className="muted">DT {game.dtName}. Cuanto más abajo empieces, más largo el camino a la gloria.</p>
        </div>
        <div className="segmented wide" role="group" aria-label="Divisiones">
          {DIVS.map((d) => (
            <button key={d.id} type="button" aria-pressed={d.id === div} className={d.id === div ? 'on' : ''} onClick={() => setDiv(d.id)}>
              <b>{d.label}</b>
              <small>{d.hint}</small>
            </button>
          ))}
        </div>
        {chosen && (
          <form
            className="panel stack"
            onSubmit={(e) => {
              e.preventDefault();
              void pickTeam(chosen.id, clubName);
            }}
          >
            <label className="field">
              <span>Nombre del club (podés cambiarlo)</span>
              <input
                type="text"
                value={clubName}
                maxLength={CLUB_NAME_MAX}
                autoFocus
                autoComplete="off"
                onChange={(e) => setClubName(e.target.value)}
              />
            </label>
            {error && <p className="alert error" role="alert">{error}</p>}
            <div className="actions">
              <button type="submit" className="btn primary" disabled={busy || !clubName.trim()}>
                Dirigir a {clubName.trim() || chosen.name}
              </button>
              <button type="button" className="btn ghost" onClick={() => setChosenId(null)}>
                Elegir otro
              </button>
            </div>
          </form>
        )}
        <ul className="club-grid">
          {teams.map((t) => {
            const s = teamStrength(t);
            if (editId === t.id) {
              return (
                <li key={t.id}>
                  <form
                    className="club-edit"
                    style={{ '--club': t.color } as React.CSSProperties}
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveEdit();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        cancelEdit();
                      }
                    }}
                  >
                    <label className="field">
                      <span>Nombre del equipo</span>
                      <input
                        type="text"
                        value={editName}
                        maxLength={CLUB_NAME_MAX}
                        autoFocus
                        autoComplete="off"
                        aria-invalid={!!editError}
                        onChange={(e) => {
                          setEditName(e.target.value);
                          setEditError(null);
                        }}
                      />
                    </label>
                    {editError && <p className="alert error" role="alert">{editError}</p>}
                    <div className="actions">
                      <button type="submit" className="btn primary" disabled={!editName.trim()}>Guardar</button>
                      <button type="button" className="btn ghost" onClick={cancelEdit}>Cancelar</button>
                    </div>
                  </form>
                </li>
              );
            }
            return (
              <li key={t.id} className="club-item">
                <button type="button" className="club-card" disabled={busy} aria-pressed={t.id === chosenId} onClick={() => { setChosenId(t.id); setClubName(t.name); }} style={{ '--club': t.color } as React.CSSProperties}>
                  <Badge name={t.name} color={t.color} size="lg" />
                  <span className="club-info">
                    <strong>{t.name}</strong>
                    <span className="muted small">{t.stadium.name}</span>
                  </span>
                  <span className="club-stats">
                    <span className="club-strength">
                      <span className="meter slim">
                        <i className="good" style={{ width: `${Math.round((s / max) * 100)}%` }} />
                      </span>
                      <small>Fuerza {Math.round(s)}</small>
                    </span>
                    <span className="club-budget">{money(t.budget)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="club-edit-btn"
                  disabled={busy}
                  aria-label={`Editar nombre de ${t.name}`}
                  title="Editar nombre"
                  onClick={() => startEdit(t.id, t.name)}
                >
                  <span aria-hidden="true">✏️</span>
                </button>
              </li>
            );
          })}
        </ul>
        {modified && (
          <div className="actions">
            <button type="button" className="btn ghost" onClick={restoreAll}>Restaurar nombres originales</button>
          </div>
        )}
      </main>
    </div>
  );
}
