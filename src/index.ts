// Myanmar Kyat (MMK) formatting and Yangon timezone helpers.
// Conventions: whole kyats, "Ks " prefix, Latin digits everywhere,
// BIGINT money columns arrive as JSON strings.

const groupKyats = (n: number): string => Math.trunc(n).toLocaleString('en-US');

/**
 * Format an MMK amount as "Ks 12,000".
 * Accepts number, BIGINT-as-string, or null/undefined (-> "Ks 0").
 * Decimals are truncated: the kyat has no minor unit in practice.
 */
export const formatMmk = (value: number | string | null | undefined): string => {
  const n = typeof value === 'string' ? Number(value) : value ?? 0;
  if (n == null || Number.isNaN(n)) return 'Ks 0';
  return `Ks ${groupKyats(n)}`;
};

/**
 * Format an ISO string or Date as Yangon wall-clock time:
 * "17/12/2026, 14:30". Null/undefined or invalid dates return "-".
 */
export const formatYangonDateTime = (value: string | Date | null | undefined): string => {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-GB', {
    timeZone: 'Asia/Yangon',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// ---------------------------------------------------------------------------
// Myanmar traditional units <-> metric. Exact values per the standard chain:
// 1 viss = 100 kyat = 1600 pe; 1 tin = 16 pyi; 1 ta = 1.75 lan = 7 taung.
// ---------------------------------------------------------------------------

const KG_PER_VISS = 1.63293;
const G_PER_KYAT = 16.3293; // the tical, same word as the currency, but this is WEIGHT
const G_PER_PE = 1.02058;
const L_PER_PYI = 2.55718;
const L_PER_TIN = 40.9148;
const M_PER_TAUNG = 0.4572;
const M_PER_LAN = 1.8288;
const M_PER_TA = 3.2004;

/** Kilograms -> viss (ပိသာ). */
export const kgToViss = (kg: number): number => kg / KG_PER_VISS;

/** Viss -> kilograms. */
export const vissToKg = (viss: number): number => viss * KG_PER_VISS;

export interface MyanmarWeight {
  viss: number;
  kyat: number;
  pe: number;
}

/**
 * Decompose kilograms into whole viss / kyat / pe, as a market scale reads:
 * kgToMyanmarWeight(3.3) -> { viss: 2, kyat: 1, pe: 10 }.
 * Kyat and pe are floored, never rounded up; expects a non-negative amount.
 */
export const kgToMyanmarWeight = (kg: number): MyanmarWeight => {
  const totalPe = (kg * 1000) / G_PER_PE;
  const viss = Math.floor(totalPe / 1600);
  const kyat = Math.floor((totalPe % 1600) / 16);
  return { viss, kyat, pe: Math.floor(totalPe % 16) };
};

/**
 * Render kilograms the way a market scale reads, e.g. "2 viss 1 kyat 10 pe".
 * Zero-valued units are omitted ("1 kyat 5 pe"); empty input -> "0 pe".
 */
export const formatMyanmarWeight = (kg: number | null | undefined): string => {
  const { viss, kyat, pe } = kgToMyanmarWeight(kg == null || Number.isNaN(kg) ? 0 : kg);
  const parts: string[] = [];
  if (viss > 0) parts.push(`${viss} viss`);
  if (kyat > 0) parts.push(`${kyat} kyat`);
  if (pe > 0) parts.push(`${pe} pe`);
  return parts.length > 0 ? parts.join(' ') : '0 pe';
};

/** Liters -> pyi (ပြည်). */
export const litersToPyi = (liters: number): number => liters / L_PER_PYI;

/** Pyi -> liters. */
export const pyiToLiters = (pyi: number): number => pyi * L_PER_PYI;

/** Liters -> tin (တင်း basket, 16 pyi — the rice-trading unit). */
export const litersToTin = (liters: number): number => liters / L_PER_TIN;

/** Tin -> liters. */
export const tinToLiters = (tin: number): number => tin * L_PER_TIN;

/** Meters -> taung (တောင် cubit). */
export const metersToTaung = (meters: number): number => meters / M_PER_TAUNG;

/** Taung -> meters. */
export const taungToMeters = (taung: number): number => taung * M_PER_TAUNG;

/** Meters -> lan (လံ). */
export const metersToLan = (meters: number): number => meters / M_PER_LAN;

/** Lan -> meters. */
export const lanToMeters = (lan: number): number => lan * M_PER_LAN;

/** Meters -> ta (တာ). */
export const metersToTa = (meters: number): number => meters / M_PER_TA;

/** Ta -> meters. */
export const taToMeters = (ta: number): number => ta * M_PER_TA;

const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';

/** Replace Latin digits (0-9) with Myanmar digits (၀-၉). Other characters pass through. */
export const toMyanmarDigits = (value: string | number): string =>
  String(value).replace(/[0-9]/g, (d) => MYANMAR_DIGITS[Number(d)]);

/** Replace Myanmar digits (၀-၉) with Latin digits (0-9). Other characters pass through. */
export const toLatinDigits = (value: string): string =>
  value.replace(/[၀-၉]/g, (d) => String(MYANMAR_DIGITS.indexOf(d)));
