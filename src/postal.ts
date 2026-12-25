// Myanmar Post postal-code lookup. Opt-in module: import from
// '@winlinaung/mmk-format/postal' so the core package stays tiny.

import { POSTAL_CODES_JSON } from './postal-data.js';
import { toLatinDigits } from './index.js';

export interface BilingualName {
  en: string;
  mm: string;
}

/** One postal code: the Myanmar Post hierarchy, in English and Burmese. */
export interface PostalLocation {
  postalCode: string;
  region: BilingualName;
  townTownship: BilingualName;
  quarterVillageTract: BilingualName;
}

interface RawData {
  regions: [en: string, mm: string][];
  towns: [regionIndex: number, en: string, mm: string][];
  wards: Record<string, [townIndex: number, en: string, mm: string]>;
}

let cache: RawData | null = null;

const data = (): RawData => {
  if (!cache) cache = JSON.parse(POSTAL_CODES_JSON) as RawData;
  return cache;
};

const toLocation = (code: string, ward: RawData['wards'][string]): PostalLocation => {
  const [regionEn, regionMm] = data().regions[data().towns[ward[0]][0]];
  return {
    postalCode: code,
    region: { en: regionEn, mm: regionMm },
    townTownship: { en: data().towns[ward[0]][1], mm: data().towns[ward[0]][2] },
    quarterVillageTract: { en: ward[1], mm: ward[2] },
  };
};

/**
 * Look up a Myanmar Post 7-digit postal code, e.g. "1101001" (Insein).
 * Accepts Myanmar-script digits too. Returns null for unknown codes.
 */
export const lookupPostalCode = (code: string | number | null | undefined): PostalLocation | null => {
  if (code == null) return null;
  const key = toLatinDigits(String(code)).trim();
  const ward = data().wards[key];
  return ward ? toLocation(key, ward) : null;
};

const matches = (loc: PostalLocation, q: string): boolean =>
  loc.region.en.toLowerCase().includes(q) ||
  loc.region.mm.includes(q) ||
  loc.townTownship.en.toLowerCase().includes(q) ||
  loc.townTownship.mm.includes(q) ||
  loc.quarterVillageTract.en.toLowerCase().includes(q) ||
  loc.quarterVillageTract.mm.includes(q);

/**
 * Search all locations whose region, township, or ward name contains the
 * query (case-insensitive English, exact-substring Burmese). Returns every
 * matching postal code, so broad queries can return thousands of entries.
 */
export const searchPostalCodes = (query: string): PostalLocation[] => {
  const q = query.trim().toLowerCase();
  if (q === '') return [];
  const out: PostalLocation[] = [];
  for (const [code, ward] of Object.entries(data().wards)) {
    const loc = toLocation(code, ward);
    if (matches(loc, q)) out.push(loc);
  }
  return out;
};

/**
 * Search only the town/township level — handy for postcode pickers:
 * all wards under "Insein Township" with one call.
 */
export const findPostalCodesByTownship = (township: string): PostalLocation[] => {
  const q = township.trim().toLowerCase();
  if (q === '') return [];
  const out: PostalLocation[] = [];
  for (const [code, ward] of Object.entries(data().wards)) {
    const town = data().towns[ward[0]];
    if (town[1].toLowerCase().includes(q) || town[2].includes(q)) out.push(toLocation(code, ward));
  }
  return out;
};
