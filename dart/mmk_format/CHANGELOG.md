# Changelog

## 1.1.0

- Initial Dart release, feature-complete port of the npm package:
  MMK formatting, Yangon dates, digit conversion, and Myanmar traditional
  unit <-> metric conversions (viss/kyat/pe, pyi/tin, taung/lan/ta).

## 1.2.0

- Postal-code lookup (`package:mmk_format/postal.dart`): all 17,298 official
  Myanmar Post 7-digit codes with region / town-township / quarter-village-tract
  names in English and Burmese. `lookupPostalCode`, `searchPostalCodes`,
  `findPostalCodesByTownship`. Dataset parses lazily on first use.
