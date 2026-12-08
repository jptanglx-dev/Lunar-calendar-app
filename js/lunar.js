/*!
 * lunar.js: Gregorian <-> Chinese lunar calendar conversion, 1900-2100.
 *
 * Data: one 28-bit word per lunar year, starting with lunar year 1899.
 *   bits  0-10  Gregorian month*100 + day of lunar New Year (month 1, day 1)
 *   bits 11-14  leap month number (0 = no leap month)
 *   bits 15-27  bit i set = i-th month of the year (in order, leap month
 *               included right after its regular month) has 30 days, else 29
 * Generated from the astronomical computations of lunar-javascript
 * (China Standard Time, UTC+8) and cross-checked day by day against an
 * independent table (Python lunardate, Hong Kong Observatory data).
 * See scripts/verify.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Lunar = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FIRST_YEAR = 1899;
  var DATA = [
    0x56a80d2, 0xb694083, 0x3a900db, 0x75280d0, 0xb252881, 0x32580d8, 0x54d80cc, 0xaab207d,
    0x2b500d5, 0x5ac80ca, 0xba9107a, 0x3a900d2, 0xd92b082, 0x59280da, 0x52580ce, 0xa55a87e,
    0x15680d6, 0x2b580cb, 0x5b4907b, 0x6d480d3, 0xec938c9, 0x74900dc, 0x69280d0, 0xd26a880,
    0x52b00d8, 0x15b00cd, 0xadaa07c, 0x36a00d5, 0x75480ca, 0xf49107b, 0x74900d2, 0x6933082,
    0x29580d9, 0x52b80ce, 0x95b287e, 0x5ad00d6, 0x36a00cc, 0x764987c, 0x3a480d3, 0xb49b883,
    0x54980db, 0x29580d0, 0x52db07f, 0x55680d7, 0x2b500cd, 0xdaaa07d, 0x5d200d5, 0x5a480ca,
    0xd49907a, 0x54a80d2, 0xa96b881, 0x29b00d9, 0x55680ce, 0xad5287f, 0x2d900d6, 0x6d280cb,
    0xea5187c, 0x6a500d4, 0x54ac083, 0x54b80da, 0x2ab00d0, 0x55ab080, 0x56a80d7, 0x36900cd,
    0x752a07d, 0x75280d5, 0x32500ca, 0x64b9879, 0x54d80d1, 0xaad3882, 0x2b500d9, 0x5b480ce,
    0xba9287f, 0x5a900d7, 0x59280cb, 0xb25a07b, 0x52580d3, 0xa55c083, 0x15680da, 0x2b680cf,
    0x5b4b080, 0x6d480d8, 0x6c900cd, 0xe92a07d, 0x69280d5, 0xd26d0ca, 0x52b00dc, 0x15b00d1,
    0x2dab081, 0x36a80d9, 0x75480ce, 0xf49287f, 0x74900d7, 0x69300cc, 0x52b187b, 0x52b80d2,
    0xa6b4083, 0x1ad00db, 0x36a80cf, 0xb64a880, 0x3a480d8, 0x34980cd, 0xa95a07c, 0x29580d4,
    0x52d80c9, 0xaad107a, 0x2b500d1, 0xdaab881, 0x5d200da, 0x5a480cf, 0xd49a87e, 0x54a80d6,
    0x29680cb, 0x556a07b, 0x55a80d2, 0xad54883, 0x2e900db, 0x6d280d0, 0xea53080, 0x6a500d8,
    0x64a80cd, 0xa97207d, 0x2ab00d4, 0x55a80c9, 0xad9107a, 0x36900d2, 0x752b081, 0x39280d9,
    0x32580ce, 0x64ba87e, 0x65580d5, 0x2ad00cb, 0x56b187b, 0x5b480d3, 0xba95883, 0x5a900db,
    0x59280d0, 0xd25b080, 0x52580d7, 0x25580cc, 0x2ada87c, 0x2d680d4, 0x5b500c9, 0xda9107a,
    0x6c900d2, 0xe92b882, 0x69280d9, 0x52a80ce, 0xa56a87e, 0x25b00d6, 0x2da80ca, 0x6d5187b,
    0x76480d3, 0xf4940c9, 0x74900db, 0x69300d0, 0x52b3080, 0x52b80d7, 0x26b00cc, 0x36aa07c,
    0x3aa80d4, 0x3a480ca, 0x7499879, 0x34980d1, 0xa95b881, 0x29580d9, 0x52d80cd, 0xaad287e,
    0x2b500d6, 0x5b280cb, 0xba5207b, 0x5a500d3, 0xd4ac083, 0x54a80db, 0x29680cf, 0x556b07f,
    0x55a80d7, 0x2d500cd, 0x5d2a07c, 0x6d280d4, 0x6a500ca, 0xe4a987a, 0x64b00d1, 0xca73881,
    0x2ab00d9, 0x55a80ce, 0xad9287e, 0x36900d6, 0x75280cb, 0x725207c, 0x34580d2, 0x64bc082,
    0x25580da, 0x2ad80cf, 0x56b307f, 0x5b500d7, 0x3a900cd, 0xb92a07d, 0x5a280d4, 0x54580c9,
    0xa4d9079, 0x25580d1, 
  ];
  var LAST_YEAR = FIRST_YEAR + DATA.length - 1; // 2100

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_PINYIN = ['Jiǎ', 'Yǐ', 'Bǐng', 'Dīng', 'Wù', 'Jǐ', 'Gēng', 'Xīn', 'Rén', 'Guǐ'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_PINYIN = ['Zǐ', 'Chǒu', 'Yín', 'Mǎo', 'Chén', 'Sì', 'Wǔ', 'Wèi', 'Shēn', 'Yǒu', 'Xū', 'Hài'];
  var ANIMALS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
  var ANIMALS_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var ELEMENTS = ['木', '火', '土', '金', '水'];
  var ELEMENTS_EN = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var MONTH_NAMES = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
  var DIGITS = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  var FESTIVALS = {
    '1-1': ['春节', 'Chinese New Year'],
    '1-15': ['元宵节', 'Lantern Festival'],
    '2-2': ['龙抬头', 'Dragon Heads-raising Day'],
    '5-5': ['端午节', 'Dragon Boat Festival'],
    '7-7': ['七夕', 'Qixi Festival'],
    '7-15': ['中元节', 'Hungry Ghost Festival'],
    '8-15': ['中秋节', 'Mid-Autumn Festival'],
    '9-9': ['重阳节', 'Double Ninth Festival'],
    '12-8': ['腊八节', 'Laba Festival']
  };

  var MS_PER_DAY = 86400000;
  // Day number of 1949-10-01, a 甲子 (index 0) day.
  var JIAZI_DAY = Date.UTC(1949, 9, 1) / MS_PER_DAY;

  function dayNumber(y, m, d) {
    var dt = new Date(Date.UTC(2000, m - 1, d));
    dt.setUTCFullYear(y);
    return Math.round(dt.getTime() / MS_PER_DAY);
  }

  function fromDayNumber(n) {
    var dt = new Date(n * MS_PER_DAY);
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
  }

  function newYearDay(lunarYear) {
    var mmdd = DATA[lunarYear - FIRST_YEAR] & 0x7ff;
    return dayNumber(lunarYear, Math.floor(mmdd / 100), mmdd % 100);
  }

  /** Leap month of a lunar year (1-12), or 0 if none. */
  function leapMonth(lunarYear) {
    return (DATA[lunarYear - FIRST_YEAR] >> 11) & 0xf;
  }

  /** Months of a lunar year in order: [{month, leap, days}] */
  function monthsOf(lunarYear) {
    var word = DATA[lunarYear - FIRST_YEAR];
    var leap = (word >> 11) & 0xf;
    var bits = word >> 15;
    var list = [];
    var idx = 0;
    for (var m = 1; m <= 12; m++) {
      list.push({ month: m, leap: false, days: (bits >> idx++) & 1 ? 30 : 29 });
      if (m === leap) list.push({ month: m, leap: true, days: (bits >> idx++) & 1 ? 30 : 29 });
    }
    return list;
  }

  function yearDays(lunarYear) {
    return monthsOf(lunarYear).reduce(function (s, m) { return s + m.days; }, 0);
  }

  var MIN_DAY = newYearDay(FIRST_YEAR);
  var MAX_DAY = newYearDay(LAST_YEAR) + yearDays(LAST_YEAR) - 1;

  function chineseYear(y) {
    return String(y).split('').map(function (c) { return DIGITS[+c]; }).join('');
  }

  function chineseDay(d) {
    if (d === 10) return '初十';
    if (d === 20) return '二十';
    if (d === 30) return '三十';
    var tens = ['初', '十', '廿', '三'][Math.floor(d / 10)];
    return tens + DIGITS[d % 10].replace('〇', '');
  }

  function chineseMonth(m, leap) {
    return (leap ? '闰' : '') + MONTH_NAMES[m - 1] + '月';
  }

  function sexagenary(index) {
    var s = ((index % 10) + 10) % 10, b = ((index % 12) + 12) % 12;
    return {
      stem: STEMS[s], branch: BRANCHES[b],
      name: STEMS[s] + BRANCHES[b],
      pinyin: STEMS_PINYIN[s] + ' ' + BRANCHES_PINYIN[b],
      element: ELEMENTS[s >> 1], elementEn: ELEMENTS_EN[s >> 1],
      yinYang: s % 2 ? 'Yin' : 'Yang',
      animal: ANIMALS[b], animalEn: ANIMALS_EN[b]
    };
  }

  function inRange(n) { return n >= MIN_DAY && n <= MAX_DAY; }

  /**
   * Convert a Gregorian date to the Chinese lunar date.
   * Supported range: 1900-01-01 to 2101-01-28.
   */
  function toLunar(year, month, day) {
    var n = dayNumber(year, month, day);
    var check = fromDayNumber(n);
    if (check.year !== year || check.month !== month || check.day !== day) {
      throw new RangeError('Invalid Gregorian date');
    }
    if (!inRange(n)) throw new RangeError('Date out of supported range (1900–2100)');

    var ly = year;
    if (ly > LAST_YEAR || n < newYearDay(ly)) ly--;
    var offset = n - newYearDay(ly);
    var months = monthsOf(ly);
    var i = 0;
    while (offset >= months[i].days) { offset -= months[i].days; i++; }
    var mo = months[i];
    var lday = offset + 1;

    var yearGZ = sexagenary(ly - 4);
    var dayGZ = sexagenary(n - JIAZI_DAY);
    var fest = !mo.leap && FESTIVALS[mo.month + '-' + lday];
    if (!mo.leap && mo.month === 12 && lday === mo.days) fest = ['除夕', "Chinese New Year's Eve"];

    return {
      gregorian: { year: year, month: month, day: day },
      year: ly,
      month: mo.month,
      day: lday,
      isLeapMonth: mo.leap,
      monthDays: mo.days,
      leapMonthOfYear: leapMonth(ly),
      yearGanzhi: yearGZ,
      dayGanzhi: dayGZ,
      zodiac: yearGZ.animal,
      zodiacEn: yearGZ.animalEn,
      festival: fest ? { zh: fest[0], en: fest[1] } : null,
      text: {
        year: chineseYear(ly),
        month: chineseMonth(mo.month, mo.leap),
        day: chineseDay(lday),
        full: '农历' + yearGZ.name + '年（' + yearGZ.animal + '年）' + chineseMonth(mo.month, mo.leap) + chineseDay(lday)
      },
      weekday: new Date(n * MS_PER_DAY).getUTCDay()
    };
  }

  /** Convert a Chinese lunar date to Gregorian. Returns {year, month, day}. */
  function toGregorian(lunarYear, lunarMonth, lunarDay, isLeap) {
    if (lunarYear < FIRST_YEAR || lunarYear > LAST_YEAR) throw new RangeError('Lunar year out of supported range');
    var n = newYearDay(lunarYear);
    var months = monthsOf(lunarYear);
    for (var i = 0; i < months.length; i++) {
      var mo = months[i];
      if (mo.month === lunarMonth && mo.leap === !!isLeap) {
        if (lunarDay < 1 || lunarDay > mo.days) throw new RangeError('Lunar month ' + chineseMonth(mo.month, mo.leap) + ' has only ' + mo.days + ' days');
        return fromDayNumber(n + lunarDay - 1);
      }
      n += mo.days;
    }
    throw new RangeError(isLeap ? 'Lunar year ' + lunarYear + ' has no leap month ' + lunarMonth : 'Invalid lunar month');
  }

  /** Gregorian date of Chinese New Year for a lunar year. */
  function newYear(lunarYear) {
    if (lunarYear < FIRST_YEAR || lunarYear > LAST_YEAR) throw new RangeError('Lunar year out of supported range');
    return fromDayNumber(newYearDay(lunarYear));
  }

  return {
    toLunar: toLunar,
    toGregorian: toGregorian,
    newYear: newYear,
    leapMonth: function (y) { return leapMonth(y); },
    monthsOf: monthsOf,
    chineseDay: chineseDay,
    chineseMonth: chineseMonth,
    sexagenary: sexagenary,
    range: { min: fromDayNumber(MIN_DAY), max: fromDayNumber(MAX_DAY), firstLunarYear: FIRST_YEAR, lastLunarYear: LAST_YEAR }
  };
});
