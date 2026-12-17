# @winlinaung/mmk-format

Format Myanmar Kyat (MMK) money and Yangon-timezone dates. Zero dependencies, TypeScript, under 2 kB.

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
import { formatMmk, formatYangonDateTime, toMyanmarDigits, toLatinDigits } from '@winlinaung/mmk-format';

formatMmk(12000);             // "Ks 12,000"
formatMmk('1500000');         // "Ks 1,500,000"  (BIGINT-as-string)
formatMmk(null);              // "Ks 0"
formatMmk(1500000.9);         // "Ks 1,500,000"  (decimals truncated)

formatYangonDateTime('2026-12-17T08:00:00Z'); // "17/12/2026, 14:30"
formatYangonDateTime(null);                   // "-"

toMyanmarDigits('Item 12');   // "Item ၁၂"
toLatinDigits('Item ၁၂');     // "Item 12"
```

## API

| Function | Input | Output |
| --- | --- | --- |
| `formatMmk` | number \| string \| null \| undefined | `"Ks 12,000"` |
| `formatYangonDateTime` | ISO string \| Date \| null \| undefined | `"17/12/2026, 14:30"`, `"-"` if empty/invalid |
| `toMyanmarDigits` | string \| number | digits replaced 0-9 → ၀-၉ |
| `toLatinDigits` | string | digits replaced ၀-၉ → 0-9 |

## Conventions

- Whole kyats: decimals are truncated.
- Symbol: plain `Ks ` prefix, never a Unicode currency glyph, so any font renders it.
- `formatMmk` never emits Myanmar-script digits; use `toMyanmarDigits` deliberately for non-price text.

MIT
