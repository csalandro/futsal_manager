import { useState } from 'react';
import { stepTieGroups } from '../engine/competitions';
import { stepLabel } from '../engine/calendar';
import { useGame } from '../store/gameStore';
import { Badge } from './Badge';
import { TieList } from './Ties';

/** Calendario completo e intercalado: fechas de liga, rondas de copa, Internacional, playoffs y Copa de Campeones. */
export function Fixture() {
  const game = useGame((s) => s.game);
  // La fecha elegida con las flechas vale mientras no se juegue otra; después vuelve a mostrar la próxima.
  const [pick, setPick] = useState<{ step: number; at: number } | null>(null);
  if (!game || !game.userDivision) return null;
  const div = game.divisions[game.userDivision];
  const teams = new Map(div.teams.map((t) => [t.id, t]));
  const me = game.userTeamId;
  const last = game.calendar.length - 1;
  const picked = pick && pick.at === game.calendarIndex ? pick.step : null;
  const setPicked = (step: number | null) => setPick(step === null ? null : { step, at: game.calendarIndex });
  const cur = Math.max(0, Math.min(picked ?? game.calendarIndex, last));

  return (
    <div className="rounds">
      <nav className="fixture-nav" aria-label="Navegación de fechas">
        <button type="button" className="btn small" aria-label="Fecha anterior" disabled={cur <= 0} onClick={() => setPicked(cur - 1)}>
          ◀
        </button>
        <span className="fixture-nav-label" role="status" aria-live="polite">
          {cur + 1} / {last + 1}
        </span>
        <button type="button" className="btn small" aria-label="Fecha siguiente" disabled={cur >= last} onClick={() => setPicked(cur + 1)}>
          ▶
        </button>
        {cur !== Math.min(game.calendarIndex, last) && (
          <button type="button" className="btn small ghost" onClick={() => setPicked(null)}>
            Ir a la próxima
          </button>
        )}
      </nav>
      {game.calendar.map((step, i) => {
        if (i !== cur) return null;
        const isNext = i === game.calendarIndex;
        const done = i < game.calendarIndex;
        const status = isNext ? <span className="tag accent">Próxima</span> : done ? <span className="tag">Jugada</span> : null;

        if (step.kind === 'league') {
          const round = div.schedule[step.round] ?? [];
          const played = step.round < div.matchday ? div.results[step.round] : undefined;
          return (
            <section key={i} className={`panel round${isNext ? ' next' : ''}`}>
              <header className="panel-head">
                <h2>Fecha {step.round + 1}</h2>
                {status}
              </header>
              <ul className="matches">
                {round.map(([h, a]) => {
                  const r = played?.find((x) => x.homeId === h && x.awayId === a);
                  const home = teams.get(h);
                  const away = teams.get(a);
                  const mine = h === me || a === me;
                  return (
                    <li key={h + a} className={mine ? 'me' : ''}>
                      <span className="m-team home">
                        <span className="ellipsis">{home?.name ?? h}</span>
                        {home && <Badge name={home.name} color={home.color} size="sm" />}
                      </span>
                      <span className={`m-score${r ? '' : ' pending'}`}>{r ? `${r.hg} – ${r.ag}` : 'vs'}</span>
                      <span className="m-team away">
                        {away && <Badge name={away.name} color={away.color} size="sm" />}
                        <span className="ellipsis">{away?.name ?? a}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        }

        // Pasos que no son de liga: se muestra el partido del usuario (si lo hay); el cuadro completo está en Competición.
        const groups = stepTieGroups(game, step);
        const mine = groups.flatMap((g) => g.ties).some((t) => t.home === me || t.away === me);
        return (
          <section key={i} className={`panel round${isNext ? ' next' : ''}${done ? ' done' : ''}`}>
            <header className="panel-head">
              <h2>{stepLabel(step)}</h2>
              {status}
            </header>
            {mine ? (
              groups.map((g) => <TieList key={g.title} game={game} ties={g.ties} onlyMine />)
            ) : (
              <p className="muted small">
                {groups.length === 0
                  ? done
                    ? 'No se disputó en esta temporada.'
                    : 'Se define según cómo avance la competencia.'
                  : 'No jugás en este paso: se simula solo.'}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
