/// Myanmar Post postal-code lookup. Opt-in library:
/// `import 'package:mmk_format/postal.dart';`
library mmk_format_postal;

import 'dart:convert';

import 'src/postal_data.dart';

/// A name in English and Burmese.
class BilingualName {
  final String en;
  final String mm;

  const BilingualName(this.en, this.mm);

  @override
  bool operator ==(Object other) => other is BilingualName && other.en == en && other.mm == mm;

  @override
  int get hashCode => Object.hash(en, mm);

  @override
  String toString() => '$en / $mm';
}

/// One postal code: the Myanmar Post hierarchy, in English and Burmese.
class PostalLocation {
  final String postalCode;
  final BilingualName region;
  final BilingualName townTownship;
  final BilingualName quarterVillageTract;

  const PostalLocation(this.postalCode, this.region, this.townTownship, this.quarterVillageTract);

  @override
  bool operator ==(Object other) =>
      other is PostalLocation && other.postalCode == postalCode;

  @override
  int get hashCode => postalCode.hashCode;

  @override
  String toString() => '$postalCode ${townTownship.en}: ${quarterVillageTract.en}';
}

class _Ward {
  final int townIndex;
  final String en;
  final String mm;
  const _Ward(this.townIndex, this.en, this.mm);
}

Map<String, _Ward>? _wards;
List<List<String>>? _regions; // [en, mm]
List<List<Object?>>? _towns; // [regionIndex, en, mm]

const _mmDigits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

String _latinDigits(Object value) => value.toString().trim().replaceAllMapped(
      RegExp('[၀-၉]'),
      (m) => _mmDigits.indexOf(m.group(0)!).toString(),
    );

void _load() {
  if (_wards != null) return;
  final raw = jsonDecode(postalCodesJson) as Map<String, dynamic>;
  _regions = (raw['regions'] as List).map((r) => (r as List).cast<String>()).toList();
  _towns = (raw['towns'] as List).map((t) => (t as List).cast<Object?>()).toList();
  final wardsJson = (raw['wards'] as Map<String, dynamic>)
      .map((code, v) => MapEntry(code, (v as List).cast<Object?>()));
  _wards = {
    for (final e in wardsJson.entries)
      e.key: _Ward(e.value[0] as int, e.value[1] as String, e.value[2] as String),
  };
}

PostalLocation _toLocation(String code, _Ward w) {
  final town = _towns![w.townIndex];
  final region = _regions![town[0] as int];
  return PostalLocation(
    code,
    BilingualName(region[0], region[1]),
    BilingualName(town[1] as String, town[2] as String),
    BilingualName(w.en, w.mm),
  );
}

/// Look up a Myanmar Post 7-digit postal code, e.g. "1101001" (Insein).
/// Accepts Myanmar-script digits too. Returns null for unknown codes.
PostalLocation? lookupPostalCode(Object? code) {
  if (code == null) return null;
  _load();
  final ward = _wards![_latinDigits(code)];
  return ward == null ? null : _toLocation(_latinDigits(code), ward);
}

bool _matches(PostalLocation loc, String q) =>
    loc.region.en.toLowerCase().contains(q) ||
    loc.region.mm.contains(q) ||
    loc.townTownship.en.toLowerCase().contains(q) ||
    loc.townTownship.mm.contains(q) ||
    loc.quarterVillageTract.en.toLowerCase().contains(q) ||
    loc.quarterVillageTract.mm.contains(q);

/// Search all locations whose region, township, or ward name contains the
/// query (case-insensitive English, exact-substring Burmese). Broad queries
/// can return thousands of entries.
List<PostalLocation> searchPostalCodes(String query) {
  final q = query.trim().toLowerCase();
  if (q.isEmpty) return [];
  _load();
  final out = <PostalLocation>[];
  _wards!.forEach((code, ward) {
    final loc = _toLocation(code, ward);
    if (_matches(loc, q)) out.add(loc);
  });
  return out;
}

/// Search only the town/township level — handy for postcode pickers:
/// all wards under "Insein Township" with one call.
List<PostalLocation> findPostalCodesByTownship(String township) {
  final q = township.trim().toLowerCase();
  if (q.isEmpty) return [];
  _load();
  final out = <PostalLocation>[];
  _wards!.forEach((code, ward) {
    final town = _towns![ward.townIndex];
    if ((town[1] as String).toLowerCase().contains(q) ||
        (town[2] as String).contains(q)) {
      out.add(_toLocation(code, ward));
    }
  });
  return out;
}
