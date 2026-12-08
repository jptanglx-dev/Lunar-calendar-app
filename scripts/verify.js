// Day-by-day cross-check of js/lunar.js against lunar-javascript
// (independent astronomical implementation). Run: npm run verify
const L = require('../js/lunar.js');
const { Solar } = require('lunar-javascript');

let n = 0, bad = 0;
const start = Date.UTC(L.range.min.year, L.range.min.month - 1, L.range.min.day);
const end = Date.UTC(L.range.max.year, L.range.max.month - 1, L.range.max.day);
for (let t = start; t <= end; t += 86400000) {
  const d = new Date(t);
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
  const a = L.toLunar(y, m, day);
  const b = Solar.fromYmd(y, m, day).getLunar();
  const ok = a.year === b.getYear() && a.month === Math.abs(b.getMonth()) &&
    a.isLeapMonth === (b.getMonth() < 0) && a.day === b.getDay() &&
    a.yearGanzhi.name === b.getYearInGanZhi() && a.dayGanzhi.name === b.getDayInGanZhi();
  const back = L.toGregorian(a.year, a.month, a.day, a.isLeapMonth);
  const rt = back.year === y && back.month === m && back.day === day;
  if (!ok || !rt) { bad++; if (bad < 10) console.log('MISMATCH', y, m, day, a.text.full, b.toString()); }
  n++;
}
console.log(`Checked ${n} days, ${bad} mismatches`);
process.exit(bad ? 1 : 0);
