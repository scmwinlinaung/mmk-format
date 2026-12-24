import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMmk,
  formatYangonDateTime,
  toMyanmarDigits,
  toLatinDigits,
  kgToViss,
  vissToKg,
  kgToMyanmarWeight,
  formatMyanmarWeight,
  litersToPyi,
  pyiToLiters,
  litersToTin,
  tinToLiters,
  metersToTaung,
  taungToMeters,
  metersToLan,
  lanToMeters,
  metersToTa,
  taToMeters,
} from '../src/index.js';

test('formatMmk formats ints', () => {
  assert.equal(formatMmk(12000), 'Ks 12,000');
  assert.equal(formatMmk(0), 'Ks 0');
});

test('formatMmk parses BIGINT-as-string', () => {
  assert.equal(formatMmk('1500000'), 'Ks 1,500,000');
  assert.equal(formatMmk('12000'), 'Ks 12,000');
});

test('formatMmk falls back to Ks 0', () => {
  assert.equal(formatMmk(null), 'Ks 0');
  assert.equal(formatMmk(undefined), 'Ks 0');
  assert.equal(formatMmk('abc'), 'Ks 0');
  assert.equal(formatMmk(''), 'Ks 0');
});

test('formatMmk truncates decimals and keeps negatives', () => {
  assert.equal(formatMmk(1500000.9), 'Ks 1,500,000');
  assert.equal(formatMmk(-12500), 'Ks -12,500');
});

test('formatYangonDateTime converts UTC instants to Yangon wall clock', () => {
  // 08:00 UTC == 14:30 Yangon (UTC+6:30)
  assert.equal(formatYangonDateTime('2026-12-17T08:00:00Z'), '17/12/2026, 14:30');
  assert.equal(formatYangonDateTime(new Date('2026-12-17T08:00:00Z')), '17/12/2026, 14:30');
});

test('formatYangonDateTime returns dash for empty and invalid input', () => {
  assert.equal(formatYangonDateTime(null), '-');
  assert.equal(formatYangonDateTime(undefined), '-');
  assert.equal(formatYangonDateTime('not-a-date'), '-');
});

test('toMyanmarDigits replaces Latin digits only', () => {
  assert.equal(toMyanmarDigits('0123456789'), '၀၁၂၃၄၅၆၇၈၉');
  assert.equal(toMyanmarDigits('Price: 12,000'), 'Price: ၁၂,၀၀၀');
});

test('toLatinDigits replaces Myanmar digits only', () => {
  assert.equal(toLatinDigits('၁၂,၀၀၀'), '12,000');
});

test('digit conversion round-trips', () => {
  assert.equal(toLatinDigits(toMyanmarDigits('9876543210')), '9876543210');
});

const round = (n: number, decimals = 5): number => Number(n.toFixed(decimals));

test('weight converts kg <-> viss', () => {
  assert.equal(round(kgToViss(1.63293)), 1);
  assert.equal(round(vissToKg(2)), 3.26586);
});

test('kgToMyanmarWeight decomposes as a market scale reads', () => {
  // 1 viss = 100 kyat = 1600 pe
  assert.deepEqual(kgToMyanmarWeight(1.63293), { viss: 1, kyat: 0, pe: 0 });
  assert.deepEqual(kgToMyanmarWeight(1.63293 + 0.0163293), { viss: 1, kyat: 1, pe: 0 });
  // 2 viss 5 kyat 8 pe = 3288 pe = 3355.66704 g exactly
  const w = kgToMyanmarWeight(3.35566704);
  assert.equal(w.viss, 2);
  assert.equal(w.kyat, 5);
  assert.equal(w.pe, 8);
  assert.deepEqual(kgToMyanmarWeight(0), { viss: 0, kyat: 0, pe: 0 });
});

test('formatMyanmarWeight omits zero units', () => {
  assert.equal(formatMyanmarWeight(1.63293), '1 viss');
  assert.equal(formatMyanmarWeight(0.0163293), '1 kyat');
  assert.equal(formatMyanmarWeight(0.00102058), '1 pe');
  assert.equal(formatMyanmarWeight(0), '0 pe');
  assert.equal(formatMyanmarWeight(null), '0 pe');
});

test('volume converts liters <-> pyi and tin', () => {
  assert.equal(round(pyiToLiters(1)), 2.55718);
  assert.equal(round(litersToPyi(2.55718)), 1);
  assert.equal(round(tinToLiters(1)), 40.9148);
  assert.equal(round(litersToTin(40.9148)), 1);
  // 1 tin = 16 pyi (the published exact values round independently, hence tolerance)
  assert.ok(Math.abs(litersToPyi(tinToLiters(1)) - 16) < 0.001);
});

test('length converts meters <-> taung, lan, ta', () => {
  assert.equal(round(taungToMeters(1)), 0.4572);
  assert.equal(round(metersToTaung(0.4572)), 1);
  assert.equal(round(lanToMeters(1)), 1.8288);
  assert.equal(round(metersToLan(1.8288)), 1);
  assert.equal(round(taToMeters(1)), 3.2004);
  assert.equal(round(metersToTa(3.2004)), 1);
  // 1 ta = 1.75 lan = 7 taung
  assert.equal(round(metersToLan(taToMeters(1))), 1.75);
  assert.equal(round(metersToTaung(taToMeters(1))), 7);
});
