import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatMmk, formatYangonDateTime, toMyanmarDigits, toLatinDigits } from '../src/index.js';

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
