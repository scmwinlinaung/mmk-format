import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookupPostalCode, searchPostalCodes, findPostalCodesByTownship } from '../src/postal.js';

test('lookupPostalCode resolves a known code', () => {
  const loc = lookupPostalCode('1101001');
  assert.ok(loc);
  assert.equal(loc.region.en, 'Yangon Region');
  assert.equal(loc.townTownship.en, 'Insein Township');
  assert.equal(loc.region.mm, 'ရန်ကုန်တိုင်းဒေသကြီး');
});

test('lookupPostalCode pairs English and Burmese names', () => {
  const loc = lookupPostalCode(1101001);
  assert.ok(loc);
  assert.equal(loc.quarterVillageTract.en, 'Kan Nar (West) Quarter');
  assert.ok(loc.quarterVillageTract.mm.length > 0);
  assert.ok(loc.townTownship.mm.includes('အင်းစိန်'));
});

test('lookupPostalCode accepts Myanmar-script digits', () => {
  assert.deepEqual(lookupPostalCode('၁၁၀၁၀၀၁'), lookupPostalCode('1101001'));
});

test('lookupPostalCode returns null for unknown and empty input', () => {
  assert.equal(lookupPostalCode('0000000'), null);
  assert.equal(lookupPostalCode(''), null);
  assert.equal(lookupPostalCode(null), null);
  assert.equal(lookupPostalCode(undefined), null);
});

test('searchPostalCodes matches English names case-insensitively', () => {
  const results = searchPostalCodes('insein township');
  assert.ok(results.length > 10);
  assert.ok(results.every((r) => r.townTownship.en === 'Insein Township'));
});

test('searchPostalCodes matches Burmese names', () => {
  const results = searchPostalCodes('အင်းစိန် မြို့နယ်');
  assert.ok(results.length > 10);
});

test('searchPostalCodes returns empty for blank query', () => {
  assert.deepEqual(searchPostalCodes(''), []);
  assert.deepEqual(searchPostalCodes('   '), []);
});

test('findPostalCodesByTownship scopes to the township level', () => {
  const byTownship = findPostalCodesByTownship('Insein');
  const viaSearch = searchPostalCodes('insein township');
  assert.deepEqual(byTownship.map((l) => l.postalCode), viaSearch.map((l) => l.postalCode));
});
