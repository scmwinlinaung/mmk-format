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

const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';

/** Replace Latin digits (0-9) with Myanmar digits (၀-၉). Other characters pass through. */
export const toMyanmarDigits = (value: string | number): string =>
  String(value).replace(/[0-9]/g, (d) => MYANMAR_DIGITS[Number(d)]);

/** Replace Myanmar digits (၀-၉) with Latin digits (0-9). Other characters pass through. */
export const toLatinDigits = (value: string): string =>
  value.replace(/[၀-၉]/g, (d) => String(MYANMAR_DIGITS.indexOf(d)));
