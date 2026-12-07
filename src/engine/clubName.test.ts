import { describe, expect, it } from 'vitest';
import { validateClubName } from './clubName';
import { CLUB_NAME_MAX } from './config';

const teams = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
];

describe('validateClubName', () => {
  it('recorta y colapsa espacios', () => {
    expect(validateClubName('  Nuevo   Club ', teams, 'a')).toEqual({ name: 'Nuevo Club', error: null });
  });
  it('rechaza vacío', () => {
    expect(validateClubName('   ', teams, 'a').error).toMatch(/vacío/);
  });
  it('rechaza duplicados sin distinguir mayúsculas, pero permite el propio nombre', () => {
    expect(validateClubName('bETA', teams, 'a').error).toMatch(/otro club/);
    expect(validateClubName('ALPHA', teams, 'a').error).toBeNull();
  });
  it('limita el largo', () => {
    expect(validateClubName('x'.repeat(CLUB_NAME_MAX + 10), teams, 'a').name).toHaveLength(CLUB_NAME_MAX);
  });
});
