import { useState } from 'react';
import type { AttendanceEntry, Team } from '../domain/types';

const W = 360, H = 190;
const PAD = { l: 44, r: 8, t: 12, b: 26 };

const fmt = (n: number) => n.toLocaleString('es-AR');

/** Promedio de asistencia y de ocupación por temporada (para el historial). Más nueva primero. */
export function attendanceSummary(team: Team): { season: number; matches: number; avg: number; fill: number }[] {
  const bySeason = new Map<number, AttendanceEntry[]>();
  for (const e of team.stadium.attendanceLog ?? []) bySeason.set(e.season, [...(bySeason.get(e.season) ?? []), e]);
  return [...bySeason.entries()]
    .map(([season, es]) => ({
      season,
      matches: es.length,
      avg: Math.round(es.reduce((s, e) => s + e.attendance, 0) / es.length),
      fill: es.reduce((s, e) => s + e.attendance / Math.max(1, e.capacity), 0) / es.length,
    }))
    .sort((a, b) => b.season - a.season);
}

function niceMax(v: number): number {
  const step = v > 2000 ? 500 : v > 800 ? 200 : 100;
  return Math.max(step, Math.ceil(v / step) * step);
}

/** Barras de asistencia por partido de local de una temporada, con la capacidad como línea escalonada. */
export function AttendanceChart({ team, season }: { team: Team; season: number }) {
  const all = team.stadium.attendanceLog ?? [];
  const seasons = [...new Set(all.map((e) => e.season))].sort((a, b) => b - a);
  const [picked, setPicked] = useState<number | null>(null);
  const shown = picked !== null && seasons.includes(picked) ? picked : (seasons.includes(season) ? season : seasons[0]);

  if (all.length === 0) return <p className="empty">Todavía no jugaste de local: cuando lo hagas vas a ver la asistencia acá.</p>;

  const rows = all.filter((e) => e.season === shown);
  const top = niceMax(Math.max(...rows.map((e) => Math.max(e.attendance, e.capacity))));
  const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
  const slot = iw / rows.length;
  const bw = Math.max(2, Math.min(24, slot * 0.7));
  const y = (v: number) => PAD.t + ih - (v / top) * ih;
  const x = (i: number) => PAD.l + slot * i + slot / 2;
  const ticks = [0, top / 2, top];
  const labelEvery = Math.ceil(rows.length / 10);
  const capPath = rows
    .map((e, i) => `${i === 0 ? 'M' : 'L'}${(PAD.l + slot * i).toFixed(1)},${y(e.capacity).toFixed(1)} L${(PAD.l + slot * (i + 1)).toFixed(1)},${y(e.capacity).toFixed(1)}`)
    .join(' ');
  const avg = Math.round(rows.reduce((s, e) => s + e.attendance, 0) / rows.length);

  return (
    <div className="att-chart">
      <div className="att-head">
        {seasons.length > 1 ? (
          <label className="att-select">
            <span className="muted small">Temporada</span>
            <select value={shown} onChange={(e) => setPicked(Number(e.target.value))}>
              {seasons.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <span className="muted small">Temporada {shown}</span>
        )}
        <span className="muted small">
          {rows.length} partido{rows.length === 1 ? '' : 's'} de local · promedio {fmt(avg)}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Asistencia al estadio, temporada ${shown}`} className="att-svg">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="att-grid" />
            <text x={PAD.l - 6} y={y(t) + 3} textAnchor="end" className="att-axis">
              {fmt(t)}
            </text>
          </g>
        ))}
        {rows.map((e, i) => {
          const h = Math.max(1, (e.attendance / top) * ih);
          const lbl = e.matchday === null ? 'Copa/playoff' : `Fecha ${e.matchday + 1}`;
          return (
            <g key={i}>
              <rect x={x(i) - bw / 2} y={PAD.t + ih - h} width={bw} height={h} rx={1.5} className="att-bar">
                <title>{`${lbl}: ${fmt(e.attendance)} de ${fmt(e.capacity)} (${Math.round((e.attendance / Math.max(1, e.capacity)) * 100)}%)`}</title>
              </rect>
              {i % labelEvery === 0 && (
                <text x={x(i)} y={H - 8} textAnchor="middle" className="att-axis">
                  {e.matchday === null ? '•' : e.matchday + 1}
                </text>
              )}
            </g>
          );
        })}
        <path d={capPath} className="att-cap" fill="none" />
      </svg>
      <div className="att-legend muted small">
        <span><i className="att-key bar" /> Asistencia</span>
        <span><i className="att-key cap" /> Capacidad</span>
        <span>Eje: fecha de liga</span>
      </div>
    </div>
  );
}
