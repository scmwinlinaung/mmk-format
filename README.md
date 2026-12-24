# @winlinaung/mmk-format

Format Myanmar Kyat (MMK) money, Yangon-timezone dates, and convert Myanmar traditional units to metric. Zero dependencies, TypeScript.

Myanmar apps all end up rewriting the same rules by hand:

- APIs return BIGINT kyat columns as JSON strings, because JS numbers lose precision past 2^53.
- The kyat has no minor unit, so amounts are whole numbers.
- Prices must render with Latin digits on every device, never Myanmar-script digits.
- Wall-clock time is UTC+6:30 all year, no daylight saving.

`mmk-format` encodes those rules once, for dashboards, POS apps, and Node backends.

## Install

```sh
npm install @winlinaung/mmk-format
```

## Usage

```js
import {
  formatMmk, formatYangonDateTime, toMyanmarDigits, toLatinDigits,
  kgToViss, vissToKg, kgToMyanmarWeight, formatMyanmarWeight,
  litersToPyi, pyiToLiters, litersToTin, tinToLiters,
  metersToTaung, taungToMeters, metersToLan, lanToMeters, metersToTa, taToMeters,
} from '@winlinaung/mmk-format';

formatMmk(12000);             // "Ks 12,000"
formatMmk('1500000');         // "Ks 1,500,000"  (BIGINT-as-string)
formatMmk(null);              // "Ks 0"
formatMmk(1500000.9);         // "Ks 1,500,000"  (decimals truncated)

formatYangonDateTime('2026-12-17T08:00:00Z'); // "17/12/2026, 14:30"
formatYangonDateTime(null);                   // "-"

toMyanmarDigits('Item 12');   // "Item ၁၂"
toLatinDigits('Item ၁၂');     // "Item 12"

kgToViss(1.63293);            // 1
vissToKg(2);                  // 3.26586
kgToMyanmarWeight(3.3);       // { viss: 2, kyat: 2, pe: 1 }
formatMyanmarWeight(3.3);     // "2 viss 2 kyat 1 pe"

pyiToLiters(1);               // 2.55718
litersToTin(40.9148);         // 1  (rice basket, 16 pyi)

taungToMeters(7);             // 3.2004  (1 ta = 1.75 lan = 7 taung)
```

## API

| Function | Input | Output |
| --- | --- | --- |
| `formatMmk` | number \| string \| null \| undefined | `"Ks 12,000"` |
| `formatYangonDateTime` | ISO string \| Date \| null \| undefined | `"17/12/2026, 14:30"`, `"-"` if empty/invalid |
| `toMyanmarDigits` | string \| number | digits replaced 0-9 → ၀-၉ |
| `toLatinDigits` | string | digits replaced ၀-၉ → 0-9 |

### Myanmar units ↔ metric

| Function | Conversion |
| --- | --- |
| `kgToViss` / `vissToKg` | kg ↔ viss (ပိသာ, 1.63293 kg) |
| `kgToMyanmarWeight` | kg → `{ viss, kyat, pe }` (1 viss = 100 kyat = 1600 pe, floored) |
| `formatMyanmarWeight` | kg → `"2 viss 2 kyat 1 pe"` as a market scale reads; `"0 pe"` when empty |
| `litersToPyi` / `pyiToLiters` | L ↔ pyi (ပြည်, 2.55718 L) |
| `litersToTin` / `tinToLiters` | L ↔ tin (တင်း rice basket, 40.9148 L) |
| `metersToTaung` / `taungToMeters` | m ↔ taung (တောင် cubit, 0.4572 m) |
| `metersToLan` / `lanToMeters` | m ↔ lan (လံ, 1.8288 m) |
| `metersToTa` / `taToMeters` | m ↔ ta (တာ, 3.2004 m) |

## Conventions

- Whole kyats: decimals are truncated.
- Symbol: plain `Ks ` prefix, never a Unicode currency glyph, so any font renders it.
- `formatMmk` never emits Myanmar-script digits; use `toMyanmarDigits` deliberately for non-price text.

Also available for Dart/Flutter: [`mmk_format`](https://pub.dev/packages/mmk_format) (same API, source in `dart/mmk_format/`).

MIT
