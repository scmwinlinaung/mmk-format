/// Myanmar Kyat (MMK) formatting and Yangon timezone helpers.
/// Conventions: whole kyats, "Ks " prefix, Latin digits everywhere.
///
/// Also converts Myanmar traditional units to metric:
/// weight (viss/kyat/pe), volume (pyi/tin), length (taung/lan/ta).
library mmk_format;

// ---------------------------------------------------------------------------
// Money
// ---------------------------------------------------------------------------

String _groupKyats(int n) {
  final s = n.abs().toString();
  final buf = StringBuffer();
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) buf.write(',');
    buf.write(s[i]);
  }
  return n < 0 ? '-${buf.toString()}' : buf.toString();
}

/// Format an MMK amount as "Ks 12,000".
/// Accepts int, num, String (BIGINT-as-string), or null (-> "Ks 0").
/// Decimals are truncated: the kyat has no minor unit in practice.
String formatMmk(Object? value) {
  int? n;
  if (value is num) {
    n = value.truncate();
  } else if (value is String) {
    n = int.tryParse(value);
    if (n == null && double.tryParse(value) != null) {
      n = double.parse(value).truncate();
    }
  }
  return 'Ks ${_groupKyats(n ?? 0)}';
}

String _pad2(int n) => n.toString().padLeft(2, '0');

/// Format a DateTime as Yangon wall-clock time: "17/12/2026, 14:30".
/// Yangon is UTC+6:30 all year (no DST), so the offset is applied directly —
/// no timezone database needed. Null or DateTimes flagged invalid return "-".
String formatYangonDateTime(DateTime? value) {
  if (value == null) return '-';
  final y = value.toUtc().add(const Duration(hours: 6, minutes: 30));
  return '${_pad2(y.day)}/${_pad2(y.month)}/${y.year}, ${_pad2(y.hour)}:${_pad2(y.minute)}';
}

// ---------------------------------------------------------------------------
// Digits
// ---------------------------------------------------------------------------

const List<String> _myanmarDigits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

/// Replace Latin digits (0-9) with Myanmar digits (၀-၉). Other characters pass through.
String toMyanmarDigits(Object value) => value.toString().replaceAllMapped(
      RegExp('[0-9]'),
      (m) => _myanmarDigits[int.parse(m.group(0)!)],
    );

/// Replace Myanmar digits (၀-၉) with Latin digits (0-9). Other characters pass through.
String toLatinDigits(String value) => value.replaceAllMapped(
      RegExp('[၀-၉]'),
      (m) => _myanmarDigits.indexOf(m.group(0)!).toString(),
    );

// ---------------------------------------------------------------------------
// Myanmar traditional units <-> metric. Exact values per the standard chain:
// 1 viss = 100 kyat = 1600 pe; 1 tin = 16 pyi; 1 ta = 1.75 lan = 7 taung.
// ---------------------------------------------------------------------------

const double kgPerViss = 1.63293;
const double gPerKyat = 16.3293; // the tical, same word as the currency, but this is WEIGHT
const double gPerPe = 1.02058;
const double lPerPyi = 2.55718;
const double lPerTin = 40.9148;
const double mPerTaung = 0.4572;
const double mPerLan = 1.8288;
const double mPerTa = 3.2004;

/// Kilograms -> viss (ပိသာ).
double kgToViss(double kg) => kg / kgPerViss;

/// Viss -> kilograms.
double vissToKg(double viss) => viss * kgPerViss;

/// Whole viss / kyat / pe decomposition, as a market scale reads.
/// Kyat and pe are floored, never rounded up; expects a non-negative amount.
class MyanmarWeight {
  final int viss;
  final int kyat;
  final int pe;

  const MyanmarWeight(this.viss, this.kyat, this.pe);

  @override
  bool operator ==(Object other) =>
      other is MyanmarWeight && other.viss == viss && other.kyat == kyat && other.pe == pe;

  @override
  int get hashCode => Object.hash(viss, kyat, pe);

  @override
  String toString() => [
        if (viss > 0) '$viss viss',
        if (kyat > 0) '$kyat kyat',
        if (pe > 0) '$pe pe',
      ].join(' ');
}

MyanmarWeight kgToMyanmarWeight(double kg) {
  final totalPe = kg * 1000 / gPerPe;
  final viss = totalPe ~/ 1600;
  final kyat = (totalPe % 1600) ~/ 16;
  return MyanmarWeight(viss, kyat, (totalPe % 16).floor());
}

/// Render kilograms the way a market scale reads, e.g. "2 viss 1 kyat 10 pe".
/// Zero-valued units are omitted ("1 kyat 5 pe"); null -> "0 pe".
String formatMyanmarWeight(double? kg) {
  final w = kgToMyanmarWeight(kg ?? 0);
  final parts = <String>[
    if (w.viss > 0) '${w.viss} viss',
    if (w.kyat > 0) '${w.kyat} kyat',
    if (w.pe > 0) '${w.pe} pe',
  ];
  return parts.isEmpty ? '0 pe' : parts.join(' ');
}

/// Liters -> pyi (ပြည်).
double litersToPyi(double liters) => liters / lPerPyi;

/// Pyi -> liters.
double pyiToLiters(double pyi) => pyi * lPerPyi;

/// Liters -> tin (တင်း basket, 16 pyi — the rice-trading unit).
double litersToTin(double liters) => liters / lPerTin;

/// Tin -> liters.
double tinToLiters(double tin) => tin * lPerTin;

/// Meters -> taung (တောင် cubit).
double metersToTaung(double meters) => meters / mPerTaung;

/// Taung -> meters.
double taungToMeters(double taung) => taung * mPerTaung;

/// Meters -> lan (လံ).
double metersToLan(double meters) => meters / mPerLan;

/// Lan -> meters.
double lanToMeters(double lan) => lan * mPerLan;

/// Meters -> ta (တာ).
double metersToTa(double meters) => meters / mPerTa;

/// Ta -> meters.
double taToMeters(double ta) => ta * mPerTa;
