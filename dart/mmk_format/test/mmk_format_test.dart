import 'package:test/test.dart';
import 'package:mmk_format/mmk_format.dart';

void main() {
  group('formatMmk', () {
    test('formats ints', () {
      expect(formatMmk(12000), 'Ks 12,000');
      expect(formatMmk(0), 'Ks 0');
    });

    test('parses BIGINT-as-string', () {
      expect(formatMmk('1500000'), 'Ks 1,500,000');
      expect(formatMmk('12000'), 'Ks 12,000');
    });

    test('falls back to Ks 0', () {
      expect(formatMmk(null), 'Ks 0');
      expect(formatMmk('abc'), 'Ks 0');
      expect(formatMmk(''), 'Ks 0');
    });

    test('truncates decimals and keeps negatives', () {
      expect(formatMmk(1500000.9), 'Ks 1,500,000');
      expect(formatMmk(-12500), 'Ks -12,500');
    });
  });

  group('formatYangonDateTime', () {
    test('converts UTC instants to Yangon wall clock', () {
      // 08:00 UTC == 14:30 Yangon (UTC+6:30)
      expect(
        formatYangonDateTime(DateTime.utc(2026, 12, 17, 8)),
        '17/12/2026, 14:30',
      );
      expect(
        formatYangonDateTime(DateTime.parse('2026-12-17T08:00:00.000Z')),
        '17/12/2026, 14:30',
      );
    });

    test('returns dash for null', () {
      expect(formatYangonDateTime(null), '-');
    });
  });

  group('digits', () {
    test('toMyanmarDigits replaces Latin digits only', () {
      expect(toMyanmarDigits('0123456789'), '၀၁၂၃၄၅၆၇၈၉');
      expect(toMyanmarDigits('Price: 12,000'), 'Price: ၁၂,၀၀၀');
    });

    test('toLatinDigits replaces Myanmar digits only', () {
      expect(toLatinDigits('၁၂,၀၀၀'), '12,000');
    });

    test('round-trips', () {
      expect(toLatinDigits(toMyanmarDigits('9876543210')), '9876543210');
    });
  });

  group('weight', () {
    test('kg <-> viss', () {
      expect(kgToViss(1.63293).toStringAsFixed(5), '1.00000');
      expect(vissToKg(2).toStringAsFixed(5), '3.26586');
    });

    test('kgToMyanmarWeight decomposes as a market scale reads', () {
      expect(kgToMyanmarWeight(1.63293), const MyanmarWeight(1, 0, 0));
      expect(
        kgToMyanmarWeight(1.63293 + 0.0163293),
        const MyanmarWeight(1, 1, 0),
      );
      // 2 viss 5 kyat 8 pe = 3288 pe = 3355.66704 g exactly
      expect(
        kgToMyanmarWeight(3.35566704),
        const MyanmarWeight(2, 5, 8),
      );
      expect(kgToMyanmarWeight(0), const MyanmarWeight(0, 0, 0));
    });

    test('formatMyanmarWeight omits zero units', () {
      expect(formatMyanmarWeight(1.63293), '1 viss');
      expect(formatMyanmarWeight(0.0163293), '1 kyat');
      expect(formatMyanmarWeight(0.00102058), '1 pe');
      expect(formatMyanmarWeight(0), '0 pe');
      expect(formatMyanmarWeight(null), '0 pe');
    });
  });

  group('volume', () {
    test('liters <-> pyi and tin', () {
      expect(pyiToLiters(1).toStringAsFixed(5), '2.55718');
      expect(litersToPyi(2.55718).toStringAsFixed(5), '1.00000');
      expect(tinToLiters(1).toStringAsFixed(4), '40.9148');
      expect(litersToTin(40.9148).toStringAsFixed(5), '1.00000');
      // 1 tin ~= 16 pyi (published exact values round independently)
      expect(litersToPyi(tinToLiters(1)), closeTo(16, 0.001));
    });
  });

  group('length', () {
    test('meters <-> taung, lan, ta', () {
      expect(taungToMeters(1).toStringAsFixed(4), '0.4572');
      expect(metersToTaung(0.4572).toStringAsFixed(5), '1.00000');
      expect(lanToMeters(1).toStringAsFixed(4), '1.8288');
      expect(metersToLan(1.8288).toStringAsFixed(5), '1.00000');
      expect(taToMeters(1).toStringAsFixed(4), '3.2004');
      expect(metersToTa(3.2004).toStringAsFixed(5), '1.00000');
      // 1 ta = 1.75 lan = 7 taung
      expect(metersToLan(taToMeters(1)).toStringAsFixed(5), '1.75000');
      expect(metersToTaung(taToMeters(1)).toStringAsFixed(5), '7.00000');
    });
  });
}
