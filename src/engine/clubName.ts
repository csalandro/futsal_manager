import { CLUB_NAME_MAX } from './config';

/**
 * Valida y normaliza un nombre de club: recorta, colapsa espacios y limita el largo.
 * Rechaza vacíos y nombres ya usados por otro club (sin distinguir mayúsculas).
 */
export function validateClubName(
  raw: string,
  teams: { id: string; name: string }[],
  teamId: string,
): { name: string; error: null } | { name: null; error: string } {
  const name = raw.trim().replace(/\s+/g, ' ').slice(0, CLUB_NAME_MAX);
  if (!name) return { name: null, error: 'El nombre del club no puede quedar vacío.' };
  const lower = name.toLowerCase();
  if (teams.some((t) => t.id !== teamId && t.name.toLowerCase() === lower)) {
    return { name: null, error: 'Ya hay otro club con ese nombre.' };
  }
  return { name, error: null };
}
