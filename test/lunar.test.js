const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/lunar.js');

test('Chinese New Year dates', () => {
  const cny = {
    1900: '1900-01-31', 1949: '1949-01-29', 2000: '2000-02-05', 2020: '2020-01-25',
    2023: '2023-01-22', 2024: '2024-02-10', 2025: '2025-01-29', 2026: '2026-02-17',
    2027: '2027-02-06', 2030: '2030-02-03', 2050: '2050-01-23', 2100: '2100-02-09'
  };
  for (const [y, iso] of Object.entries(cny)) {
    const [gy, gm, gd] = iso.split('-').map(Number);
    const l = L.toLunar(gy, gm, gd);
    assert.deepEqual([l.year, l.month, l.day, l.isLeapMonth], [+y, 1, 1, false], iso);
    assert.equal(l.festival.en, 'Chinese New Year');
    assert.deepEqual(L.newYear(+y), { year: gy, month: gm, day: gd });
  }
});

test('stem-branch year and zodiac', () => {
  assert.equal(L.toLunar(2024, 2, 10).yearGanzhi.name, '甲辰');
  assert.equal(L.toLunar(2024, 2, 10).zodiacEn, 'Dragon');
  assert.equal(L.toLunar(2024, 2, 9).yearGanzhi.name, '癸卯');  // still Rabbit year
  assert.equal(L.toLunar(2025, 6, 1).yearGanzhi.name, '乙巳');
  assert.equal(L.toLunar(2026, 3, 1).zodiacEn, 'Horse');
  assert.equal(L.toLunar(2026, 3, 1).yearGanzhi.elementEn, 'Fire');
  assert.equal(L.toLunar(1984, 2, 2).yearGanzhi.name, '甲子');
});

test('day stem-branch', () => {
  assert.equal(L.toLunar(1949, 10, 1).dayGanzhi.name, '甲子');
  assert.equal(L.toLunar(2026, 12, 8).dayGanzhi.name, '丙辰');
});

test('leap months', () => {
  assert.equal(L.leapMonth(2020), 4);
  assert.equal(L.leapMonth(2023), 2);
  assert.equal(L.leapMonth(2025), 6);
  assert.equal(L.leapMonth(2024), 0);
  const a = L.toLunar(2023, 3, 22);
  assert.deepEqual([a.month, a.day, a.isLeapMonth], [2, 1, true]);
  assert.equal(a.text.month, '闰二月');
  const b = L.toLunar(2025, 7, 25);
  assert.deepEqual([b.month, b.day, b.isLeapMonth], [6, 1, true]);
  assert.deepEqual(L.toGregorian(2025, 6, 1, true), { year: 2025, month: 7, day: 25 });
  assert.throws(() => L.toGregorian(2024, 6, 1, true), RangeError);
});

test('festivals', () => {
  assert.equal(L.toLunar(2025, 10, 6).festival.en, 'Mid-Autumn Festival');
  assert.equal(L.toLunar(2026, 9, 25).festival.en, 'Mid-Autumn Festival');
  assert.equal(L.toLunar(2026, 6, 19).festival.en, 'Dragon Boat Festival');
  assert.equal(L.toLunar(2026, 2, 16).festival.en, "Chinese New Year's Eve");
});

test('Chinese text', () => {
  const l = L.toLunar(2026, 12, 8);
  assert.equal(l.text.full, '农历丙午年（马年）十月三十');
  assert.equal(L.chineseDay(1), '初一');
  assert.equal(L.chineseDay(21), '廿一');
  assert.equal(L.chineseMonth(11, false), '冬月');
  assert.equal(L.chineseMonth(12, false), '腊月');
});

test('range and validation', () => {
  assert.throws(() => L.toLunar(1899, 1, 1), RangeError);
  assert.throws(() => L.toLunar(2101, 2, 1), RangeError);
  assert.throws(() => L.toLunar(2023, 2, 29), RangeError);
  assert.equal(L.toLunar(1900, 1, 1).year, 1899);
  assert.equal(L.toLunar(2100, 12, 31).year, 2100);
});
