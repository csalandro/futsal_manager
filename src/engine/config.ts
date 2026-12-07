// Constantes de balance en un solo lugar. Calibradas por src/engine/match.test.ts.

export const MATCH = {
  /** Minutos de juego (2 tiempos de 20). */
  minutes: 40,
  /** Goles esperados por equipo con fuerzas iguales y sin ventaja local (futsal: ~5-6 por partido). */
  baseGoalsPerTeam: 2.8,
  /** Sensibilidad de los goles esperados a la diferencia de fuerza: λ = μ·exp(k·Δ). */
  strengthSensitivity: 0.045,
  /** Tope de la diferencia de fuerza efectiva: Δ' = D·tanh(Δ/D), así las brechas enormes saturan. */
  diffCap: 15,
  /** "Administrar el resultado": en el 2º tiempo el que gana por n goles baja su λ un 15% por gol (piso 0,4). */
  manageLeadStep: 0.15,
  manageLeadFloor: 0.4,
  /** Ventaja de jugar de local, en puntos de fuerza. */
  homeAdvantage: 3,
  /** Límites de λ para evitar resultados absurdos. */
  minLambda: 0.6,
  maxLambda: 4.5,
  /** Eventos de color (no gol) por equipo y partido, como tasas de Poisson. */
  chancesPerTeam: 5,
  savesPerTeam: 3,
  foulsPerTeam: 4,
  buildsPerTeam: 3,
  /** Parte de las faltas que terminan en tarjeta. Calibradas para igualar la tasa del original
   * (HTML 724-762: ~0,145 amarillas y 0,015 rojas por titular y partido => ~0,7 y ~0,08 por equipo). */
  yellowCardShare: 0.18,
  redCardShare: 0.02,
  /** Probabilidad de convertir un penal: base y ajuste por diferencia pateador-arquero. */
  penaltyBase: 0.75,
  penaltySensitivity: 0.006,
} as const;

export const LEAGUE = {
  teamsPerDivision: 18,
  pointsWin: 3,
  pointsDraw: 1,
} as const;

/** Disciplina. Port de processCards (HTML 724-762). */
export const DISCIPLINE = {
  /** Amarillas acumuladas que fuerzan un partido de suspensión (HTML 740). */
  yellowLimit: 4,
  /** Partidos de suspensión por roja (HTML 733: Math.max(suspended, 1)). */
  redSuspension: 1,
} as const;

/** Lesiones. Port de checkInjuries / INJURY_TYPES (HTML 687-706). */
export const INJURY = {
  /** Probabilidad base por partido para un titular (HTML 691-692). */
  baseChance: 0.03,
  baseChanceGk: 0.015,
  /** Multiplicador si la fatiga supera `fatigueThreshold` (HTML 694). */
  fatigueThreshold: 75,
  fatigueMult: 1.6,
  /** Cada nivel de médico acorta la lesión un 12% (HTML 700). */
  medicalReduction: 0.12,
  types: [
    { name: 'contractura muscular', weight: 40, min: 1, max: 2 },
    { name: 'desgarro muscular', weight: 28, min: 2, max: 4 },
    { name: 'esguince de tobillo', weight: 20, min: 3, max: 5 },
    { name: 'rotura de ligamentos', weight: 7, min: 6, max: 10 },
    { name: 'fractura', weight: 5, min: 7, max: 12 },
  ],
} as const;

/** Fatiga a partir de la cual un jugador no puede ser titular (HTML 776-802: FATIGUE_BLOCK). */
export const FATIGUE_BLOCK = 90;

/** Fatiga que suma a un suplente convocado por partido (× multiplicador de presión). Los titulares suman 10. */
export const BENCH_FATIGUE = 4;
/**
 * Los suplentes juegan pocos minutos: se cansan hasta este tope y no más. Un titular cansado que pasa al banco
 * recupera a medias (BENCH_RECOVERY por fecha) hasta bajar a ese tope; para descansar del todo hay que no convocarlo.
 */
export const BENCH_FATIGUE_CAP = 35;
export const BENCH_RECOVERY = 8;

/** Plantel y contratos (HTML 318-367). */
export const SQUAD = {
  /** Mínimo para poder despedir (HTML 344: no se despide con 6 o menos). */
  minAfterFire: 6,
  /** Mínimo con el que arranca cada temporada (se completa con juveniles). */
  minSeason: 10,
  /** Tope del plantel. */
  max: 25,
  /** Convocados por partido: 5 titulares + 9 suplentes. */
  benchMax: 9,
  maxContractYears: 5,
  renewCostShare: 0.25,
} as const;

/** Retiros. Port de HTML 2027-2031. */
export const RETIREMENT = {
  /** Edad desde la que puede retirarse. */
  fromAge: 32,
  /** Edad en la que se retira sí o sí. */
  forcedAge: 40,
  /** Probabilidad = (edad - 31) * 0,1. */
  perYear: 0.1,
} as const;

/** Forma: límites. */
export const FORM = { min: -5, max: 5 } as const;

/** Economía del club. Port de HTML 492-606 y 3988-3994. */
export const ECONOMY = {
  /** Precio base de la entrada por división (HTML 519: DIV_BASE_TICKET_PRICE). */
  baseTicketPrice: { A: 14, B: 9, C: 6 },
  /** Precio por defecto si no hay división (HTML 533: TICKET_PRICE). */
  fallbackTicketPrice: 8,
  /** Límites del precio que puede fijar el usuario (HTML 535). */
  ticketMin: 1,
  ticketMax: 60,
  /** Asistencia (HTML 518-532): tasa base = 0,5 + azar·0,4; moral ±; bono por división; clásico; precio. */
  attendance: {
    baseRate: 0.5,
    randomRate: 0.4,
    moralePivot: 50,
    moraleDivisor: 400,
    divisionBonus: { A: 0.14, B: 0.05, C: 0 },
    rivalBonus: 0.18,
    priceSensitivity: 0.35,
    minRate: 0.08,
    maxRate: 1,
  },
  /** Mantenimiento del estadio por fecha: 8% de la capacidad (HTML 574). */
  maintenancePerSeat: 0.08,
  /** Sueldo de jugador por fecha (HTML 492-496): rating²·1,1/100 + prima desde 72. */
  wageFactor: 1.1,
  wagePremiumFrom: 72,
  wagePremiumPerPoint: 14,
  /** Sueldo de cada empleado del staff por fecha. NO está en el original (ahí se paga solo al contratar). */
  staffWage: 60,
  /** Auspiciante de origen (HTML 483: rnd(400,1800)). */
  startSponsor: { min: 400, max: 1800, name: 'Auspiciante local' },
  /** Ofertas de auspicio (HTML 542-549). */
  sponsorOffer: {
    baseMin: 400,
    baseMax: 3200,
    baseRatingFactor: 20,
    /** [piso, rango] del multiplicador de `perMatch`; y [piso, rango] del bono (0 = sin bono). */
    tiers: [
      { perMatch: [0.8, 0.2], bonus: [15, 10] },
      { perMatch: [1.0, 0.2], bonus: [0, 0] },
      { perMatch: [0.5, 0.15], bonus: [40, 20] },
    ],
    names: [
      'Supermercados Norte', 'Neumáticos Rivera', 'Constructora del Sur', 'Banco Alfa', 'Cervecería del Puerto',
      'Automotores Central', 'Textil Andina', 'Distribuidora La Unión', 'Ferretería Belgrano', 'Seguros Patagonia',
      'Lácteos San Martín', 'Combustibles Costa', 'Inmobiliaria Vista', 'Electrodomésticos Rex', 'Panificados El Trigal', 'LEPSalud',
    ],
  },
  /** Fechas seguidas en rojo para que la directiva restrinja los gastos (HTML 562). */
  lockoutThreshold: 5,
  /** Movimientos que se guardan en el historial: el usuario y la computadora. */
  logSizeUser: 60,
  logSizeCpu: 15,
  /** Partidos de local del usuario con asistencia guardada (para el gráfico del estadio). */
  attendanceLogSize: 200,
} as const;

/** Ampliaciones de estadio (HTML 593-597): costo = capacidad · mult, redondeado a 10. `matches` = fechas que dura la obra. */
export const STADIUM_UPGRADES = [
  { key: 'small', label: 'Ampliación chica', add: 150, mult: 5, matches: 3 },
  { key: 'medium', label: 'Ampliación mediana', add: 400, mult: 12, matches: 6 },
  { key: 'large', label: 'Ampliación grande', add: 900, mult: 24, matches: 10 },
] as const;
export type StadiumUpgradeKey = (typeof STADIUM_UPGRADES)[number]['key'];
export const CLUB_NAME_MAX = 24; // nombre del club editable al empezar
export const STADIUM_NAME_MAX = 30; // HTML 3957: maxlength="30"

/** Empleados (HTML 3988-3994). Costo de contratar = 5000 + 3500 · cantidad actual (HTML 3998). */
export const STAFF = {
  hireBase: 5000,
  hireStep: 3500,
  /** Preparadores: el equipo arranca con 1 (HTML 484) y no se puede quedar sin ninguno. */
  minTrainers: 1,
  /** Cada fisio acelera 15% la recuperación del cansancio en el banco (HTML 781). */
  medicRecovery: 0.15,
  defs: [
    { key: 'trainers', label: 'Preparador físico', max: 7, note: 'Cada uno entrena a 3 jugadores en simultáneo (Plantel › Entrenamiento).' },
    { key: 'medics', label: 'Fisioterapeuta', max: 3, note: 'Acelera un 15% por fisio la recuperación del cansancio de los que no juegan.' },
    { key: 'doctors', label: 'Médico', max: 3, note: 'Acorta un 12% por médico el tiempo de recuperación de los lesionados.' },
    { key: 'scouts', label: 'Ojeador', max: 3, note: 'Mejora la calidad de los juveniles que aparecen en la cantera.' },
    { key: 'youthCoaches', label: 'Entrenador de juveniles', max: 2, note: 'Acelera el desarrollo de la cantera y ayuda a que lleguen antes a su potencial al debutar en primera.' },
  ],
} as const;

/**
 * Mercado de pases. Un "día" es una fecha de liga: día = matchday + 1 de la liga (las 3 divisiones avanzan juntas;
 * HTML 4086-4096: `day = matchday + 1`). La pretemporada son semanas previas a la fecha 1, sin partidos.
 */
export const MARKET = {
  /** Semanas de pretemporada al inicio de cada temporada (HTML 1264, 2066). */
  preseasonWeeks: 2,
  /** Ventanas de pases en días de liga, inclusive (HTML 4090: `day<=3 || (day>=16 && day<=19)`). */
  windows: [
    { id: 'early', from: 1, to: 3 },
    { id: 'mid', from: 16, to: 19 },
  ],
  /** Agentes libres por ventana y su calidad (HTML 4106-4114): 12% de estrellas 70-84, el resto 46-66. */
  freeAgentCount: 8,
  freeAgentStarChance: 0.12,
  freeAgentStar: [70, 84],
  freeAgentRegular: [46, 66],
  /** Jugadores de otros clubes ofrecidos en cada fecha (HTML 4160-4172: 8 al azar, sin el único arquero). */
  clubListingCount: 8,
  /** Precio de un jugador de otro club: valor × 1,15 (HTML 4207, 4258, 4357). Los agentes libres cuestan su valor. */
  clubPriceMult: 1.15,
  /** Rango de división esperado según el rating del agente libre (HTML 4189-4193). */
  expectedRank: [
    { minRating: 68, rank: 3 },
    { minRating: 52, rank: 2 },
    { minRating: 0, rank: 1 },
  ],
  /** Nivel de cada división (HTML 882: DIV_RANK). */
  divRank: { A: 3, B: 2, C: 1 },
  /** Probabilidad de aceptar según la diferencia de nivel (HTML 4194-4199): sube 0 / 1 / 2 o más. */
  acceptChance: { same: 0.92, oneLevel: 0.35, moreLevels: 0.08 },
  /** "Difícil de convencer" si la probabilidad es menor (HTML 4249). */
  hardSellBelow: 0.5,
  /** Contrato al fichar o vender: rnd(2,4) años (HTML 4151, 4219, 4339). */
  contractYears: [2, 4],
  /** Ofertas por jugadores transferibles (HTML 4116-4137). */
  offers: {
    /** Ofertas abiertas a la vez. */
    max: 8,
    /** Chance por día de que llegue una oferta, para cada transferible por separado. */
    chancePerDay: 0.6,
    /** Multiplicador del valor: contrato de 1 año o menos 0,60-0,85; si no, 0,85-1,20 (en centésimas). */
    shortContract: [60, 85],
    longContract: [85, 120],
  },
  /** Ojeadores (HTML 3992 solo los usa la cantera: sin regla para el mercado). Con 1 o más se ve el potencial real. */
  scoutsToReveal: 1,
  /** Sin ojeador, el potencial se muestra como un rango: [piso, techo] de margen (determinista por jugador). */
  potentialSpread: { below: [2, 6], above: [2, 8] },
  /** Una noticia de fichaje de la computadora se publica si el jugador tiene al menos este rating. */
  newsMinRating: 70,
  /** Máx. entradas de la cartera. */
  watchlistMax: 30,
  /** Mercado de la computadora (HTML 805-832) + freno a la acumulación de presupuesto. */
  ai: {
    /** HTML 807: compra con 35% si el plantel tiene menos de 20. */
    buyChance: 0.35,
    /** HTML 810: 50% elige un agente libre; si no, genera uno. */
    fromPoolChance: 0.5,
    /** NO está en el original (donde la computadora vacía la lista): tope de agentes libres que se lleva por evento. */
    poolPicksPerEvent: 3,
    /** HTML 813: 12% de estrella 68-82; si no 45-64. */
    starChance: 0.12,
    star: [68, 82],
    regular: [45, 64],
    /** HTML 823-831: vende al más flojo con 25% si tiene más de 8, y cobra 70% del valor. */
    sellChance: 0.25,
    sellMinSquad: 8,
    sellShare: 0.7,
    /** NO está en el original: los que tienen más plata que `reserve` invierten el excedente en fichajes. */
    reserve: 20000,
    /** Fracción del excedente que se gasta en cada evento de mercado. */
    surplusShare: 0.9,
    /** Máx. fichajes por evento por exceso de plata (calibrado en market.test.ts: mediana de presupuestos). */
    maxSurplusBuys: 8,
    /** Calidad de lo que compran con excedente: nivel de su división (TIER_LEVEL) + este plus. */
    surplusTierBonus: 3,
    /** Pagan como cualquier club comprador: valor × clubPriceMult (comisiones incluidas). */
    surplusPriceMult: 1.15,
    /** Con el plantel lleno, el fichaje por excedente reemplaza al más flojo (que se libera sin cobrar) si lo mejora en al menos esto. */
    swapMinGain: 0,
  },
} as const;

/** Clásicos (HTML 497-512): rival = el que más veces enfrentó el usuario y más parejo, con al menos 3 partidos. */
export const RIVALRY = {
  minMatches: 3,
  balanceWeight: 3,
} as const;

/**
 * Competiciones. Port de HTML 849-851 (calendario), 902-1083 (copas), 1544-1582 (objetivo), 1699-1728 (playoffs)
 * y 1943-2062 (ascensos, descensos y clasificación a la Copa Internacional).
 */
export const COMPETITIONS = {
  /** Etapas de la copa nacional (HTML 849). Equipos: 54 − 10 con bye = 44 → 22 partidos; luego 32 → 16 → 8 → 4 → 2 → 1. */
  cupStageLabels: ['Primera ronda', 'Dieciseisavos de final', 'Octavos de final', 'Cuartos de final', 'Semifinal', 'Final'],
  /** Fechas de liga tras las que se juega una ronda de la copa (HTML 850) y de la Internacional (HTML 851). */
  cupInsertAfter: [5, 10, 15, 20, 25, 29],
  intlInsertAfter: [3, 8, 13, 18, 23, 28],
  /** Equipos de Primera A que arrancan con bye en la primera ronda (HTML 904-908). */
  cupByes: 10,
  /** Playoffs (HTML 1706-1710): 8 clasificados; en B y C salen del 2º al 9º (el 1º asciende directo). */
  playoffSeeds: 8,
  /** Orden de cruces de cuartos por posición de clasificación (HTML 1662): 1-8, 4-5, 2-7, 3-6. */
  playoffBracket: [0, 7, 3, 4, 1, 6, 2, 5],
  /** Descensos por división (HTML 1713, 1723): A y B bajan 2; en C salen 3 y entran 3 equipos nuevos. */
  relegations: { A: 2, B: 2, C: 3 },
  /** Copa Internacional (HTML 940-980): el campeón de los playoffs de A + invitados, 12 equipos en 3 grupos de 4. */
  intl: {
    guestCount: 11,
    guestLevel: [58, 78],
    guestCapacity: [600, 2000],
    guestTicketPrice: 10,
    groupSize: 4,
    bestThirds: 2,
    names: [
      'Real Montevideo', 'Atlético Asunción', 'Deportivo Lima', 'Club Santiago', 'Nacional La Paz', 'Universitario Quito',
      'Atlético Bogotá', 'Sporting Caracas', 'Real Brasilia', 'Independiente São Paulo', 'Club Ciudad de México',
      'Deportivo San Pablo', 'Atlético Panamá', 'Sporting Santo Domingo', 'Nacional San José',
    ],
  },
  /** Objetivo de temporada según el puesto por fuerza en la división (HTML 1548-1552): top = 4 primeros, bottom = 4 últimos. */
  objectiveTierSize: 4,
  /** Posiciones que cumplen cada objetivo (HTML 1575-1579). */
  objectiveTopHalf: 9,
  objectivePlayoffA: 8,
  objectivePlayoffB: 9,
  /** Máx. entradas del historial de campeones. */
  historyMax: 50,
} as const;

/**
 * Cantera. Port de genAcademyPlayer / genAcademy / ageAcademy / computeDevelopmentScore (HTML 411-471) y renderYouth
 * (HTML 3094-3178). Todos los equipos tienen cantera; en el original solo la del usuario envejece (acá, las de todos).
 */
export const YOUTH = {
  /** Edades de la cantera: arranca con 3 por edad entre 15 y 18 (HTML 431-434). */
  startAges: [15, 16, 17, 18],
  perAge: 3,
  /** Entran 3 de 15 años por temporada (HTML 470). */
  intake: 3,
  intakeAge: 15,
  /** A esta edad se promueven obligatoriamente al primer equipo (HTML 450). */
  promoteAge: 19,
  /** Rating de entrada: rnd(28,40) + 2·ojeadores, tope 48 (HTML 419-420). */
  rating: [28, 40],
  ratingCap: 48,
  /** Cada ojeador suma esto al rating y al potencial (HTML 420, 423). */
  scoutBonus: 2,
  /** Potencial = rating + rnd(14,28) + ojeadores·2 + centro·3 + bono por división, con techo por división (HTML 417-424). */
  potentialGain: [14, 28],
  facilityPotential: 3,
  divBonus: { A: 18, B: 6, C: 0 },
  divCap: { A: 92, B: 80, C: 68 },
  /** Crecimiento anual = rnd(1,2) + piso(centro/2) + 1 con entrenador de juveniles (HTML 462-467). */
  growth: [1, 2],
  growthFacilityDiv: 2,
  growthYouthCoach: 1,
  /** Centro juvenil: niveles 0-5, costo = 6000·(nivel+1) (HTML 3105-3110). */
  facilityMax: 5,
  facilityCost: 6000,
  /** Puntaje de desarrollo (HTML 436-440): 0,15 + 0,12·centro + 0,25 con entrenador de juveniles; define cuándo llega al pico. */
  devBase: 0.15,
  devPerFacility: 0.12,
  devYouthCoach: 0.25,
  /** Contrato al subir al primer equipo: rnd(2,4) (HTML 456, 3128). */
  contractYears: [2, 4],
  /** Venta de un juvenil: 50% de su valor (HTML 3118: Math.round(p.value*0.5)). */
  sellShare: 0.5,
} as const;

/**
 * Entrenamiento individual. Port de HTML 608-686 y 3278-3334. Solo entrena el usuario (el original no entrena a la
 * computadora) y se procesa una vez por fecha de liga (HTML 1644, 2353).
 */
export const TRAINING = {
  /** Cupos por preparador físico (HTML 608). */
  slotsPerTrainer: 3,
  /** Probabilidad de mejorar +1 por fecha según la edad (HTML 609-615): [edad máxima, probabilidad]. */
  growthByAge: [
    { maxAge: 20, chance: 0.14 },
    { maxAge: 23, chance: 0.09 },
    { maxAge: 27, chance: 0.05 },
    { maxAge: 30, chance: 0.02 },
  ],
  intensities: {
    suave: { mult: 0.6, fatigueCost: 0, injuryChance: 0.001, label: 'Suave', desc: 'Progreso más lento, pero no cansa ni arriesga lesión.' },
    normal: { mult: 1.0, fatigueCost: 2, injuryChance: 0.003, label: 'Normal', desc: 'Un balance normal entre progreso, cansancio y riesgo.' },
    intensa: { mult: 1.6, fatigueCost: 5, injuryChance: 0.007, label: 'Intensa', desc: 'Progresan más rápido, pero se cansan más y hay más riesgo de lesión.' },
  },
  /** Centro de entrenamiento: niveles 0-5 (HTML 631); +18% de progreso y -12% de lesiones por nivel, piso 0,4 (HTML 625-626). */
  facilityMax: 5,
  facilityCost: 7000,
  facilityGrowthPerLevel: 0.18,
  facilityInjuryPerLevel: 0.12,
  facilityInjuryFloor: 0.4,
} as const;

/** Directiva y despido. Port de HTML 1957-1962 (racha de objetivos fallados) y 1999-2001 (despido a la 3ª). */
export const BOARD = {
  /** Temporadas seguidas sin cumplir el objetivo con el mismo club que provocan el despido (HTML 1999). */
  firingStreak: 3,
  /** Desde esta fecha se avisa si el objetivo se está escapando (no está en el original). */
  midSeasonCheck: 17,
} as const;

/**
 * Ofertas de trabajo. Port de ensureDtJobOffers (HTML 1906-1930): probabilidad por fecha = 5% + 3% por título + 8% · % de
 * victorias; hasta 2 ofertas abiertas. El original sortea cualquier club; acá la reputación limita cuánto más arriba se
 * puede mirar (no está en el original).
 */
export const JOB_OFFERS = {
  maxOpen: 2,
  baseChance: 0.05,
  perTitle: 0.03,
  perWinRate: 0.08,
  /** Sin partidos dirigidos se asume el 40% de victorias (HTML 1915). */
  defaultWinRate: 0.4,
  /** Reputación (puntos = títulos·3 + %victorias·8) para mirar 1 y 2 divisiones más arriba. */
  upOneLevel: 7,
  upTwoLevels: 12,
  /** Sin club: cantidad de ofertas al ser despedido y chance de que aparezca otra por cada espera. */
  firedOffers: 3,
  freeAgentChance: 0.5,
  /** Máx. entradas del historial de clubes. */
  tenuresMax: 30,
} as const;
