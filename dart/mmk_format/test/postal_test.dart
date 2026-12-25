import 'package:test/test.dart';
import 'package:mmk_format/postal.dart';

void main() {
  group('lookupPostalCode', () {
    test('resolves a known code', () {
      final loc = lookupPostalCode('1101001');
      expect(loc, isNotNull);
      expect(loc!.region.en, 'Yangon Region');
      expect(loc.townTownship.en, 'Insein Township');
      expect(loc.region.mm, 'ရန်ကုန်တိုင်းဒေသကြီး');
    });

    test('pairs English and Burmese names', () {
      final loc = lookupPostalCode(1101001);
      expect(loc!.quarterVillageTract.en, 'Kan Nar (West) Quarter');
      expect(loc.quarterVillageTract.mm, isNotEmpty);
      expect(loc.townTownship.mm, contains('အင်းစိန်'));
    });

    test('accepts Myanmar-script digits', () {
      expect(lookupPostalCode('၁၁၀၁၀၀၁'), lookupPostalCode('1101001'));
    });

    test('returns null for unknown and empty input', () {
      expect(lookupPostalCode('0000000'), isNull);
      expect(lookupPostalCode(''), isNull);
      expect(lookupPostalCode(null), isNull);
    });
  });

  group('searchPostalCodes', () {
    test('matches English names case-insensitively', () {
      final results = searchPostalCodes('insein township');
      expect(results.length, greaterThan(10));
      expect(results.every((r) => r.townTownship.en == 'Insein Township'), isTrue);
    });

    test('matches Burmese names', () {
      expect(searchPostalCodes('အင်းစိန် မြို့နယ်').length, greaterThan(10));
    });

    test('returns empty for blank query', () {
      expect(searchPostalCodes(''), isEmpty);
      expect(searchPostalCodes('   '), isEmpty);
    });
  });

  group('findPostalCodesByTownship', () {
    test('scopes to the township level', () {
      final byTownship = findPostalCodesByTownship('Insein');
      final viaSearch = searchPostalCodes('insein township');
      expect(
        byTownship.map((l) => l.postalCode).toList(),
        viaSearch.map((l) => l.postalCode).toList(),
      );
    });
  });
}
