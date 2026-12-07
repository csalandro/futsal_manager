import { useState } from 'react';
import { useGame } from '../store/gameStore';
import { Badge } from './Badge';

/** Fixture de la liga, fecha a fecha. Las copas y demás competiciones se ven en la pantalla Tabla. */
export function Fixture() {
  const game = useGame((s) => s.game);
  // La fecha elegida con las flechas vale mientras no se juegue otra; después vuelve a mostrar la próxima.
  const [pick, setPick] = useState<{ round: number; at: number } | null>(null);
  if (!game || !game.userDivision) return null;
  const div = game.divisions[game.userDivision];
  const teams = new Map(div.teams.map((t) => [t.id, t]));
  const me = game.userTeamId;
  const last = div.schedule.length - 1;
  if (last < 0) return null;
  const next = Math.min(div.matchday, last);
  const picked = pick && pick.at === div.matchday ? pick.round : null;
  const setPicked = (round: number | null) => setPick(round === null ? null : { round, at: div.matchday });
  const cur = Math.max(0, Math.min(picked ?? next, last));

  const round = div.schedule[cur] ?? [];
  const played = cur < div.matchday ? div.results[cur] : undefined;
  const isNext = cur === div.matchday;
  const status = isNext ? <span className="tag accent">Próxima</span> : played ? <span className="tag">Jugada</span> : null;

  return (
    <div className="rounds">
      <nav className="fixture-nav" aria-label="Navegación de fechas">
        <button type="button" className="btn small" aria-label="Fecha anterior" disabled={cur <= 0} onClick={() => setPicked(cur - 1)}>
          ◀
        </button>
        <span className="fixture-nav-label" role="status" aria-live="polite">
          Fecha {cur + 1} de {last + 1}
        </span>
        <button type="button" className="btn small" aria-label="Fecha siguiente" disabled={cur >= last} onClick={() => setPicked(cur + 1)}>
          ▶
        </button>
        {cur !== next && (
          <button type="button" className="btn small ghost" onClick={() => setPicked(null)}>
            Ir a la próxima
          </button>
        )}
      </nav>
      <section className={`panel round${isNext ? ' next' : ''}`}>
        <header className="panel-head">
          <h2>Fecha {cur + 1}</h2>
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
    </div>
  );
}
