# Chinese Lunar Calendar Converter · 农历转换

A small static web app that converts any Gregorian date from **1900-01-01 to 2100-12-31** into the Chinese lunar calendar date.

For each date it shows:

- Lunar year, month and day, in Chinese (e.g. 农历丙午年（马年）十月三十) and in English
- Leap months (闰月), and whether the month has 29 or 30 days
- Stem-branch (干支) year with zodiac animal, element and yin/yang
- Stem-branch day (日柱)
- Traditional festivals (Chinese New Year, Lantern, Dragon Boat, Mid-Autumn and more)
- Days until the next Chinese New Year

It also has a month view with lunar days under each date, and a reverse converter (lunar date to Gregorian), which is handy for lunar birthdays.
Any date can be linked directly, e.g. `index.html#2026-02-17`.

## Install it as an app

The site is an installable web app (PWA) and works offline after the first visit.

- **iPhone / iPad (Safari):** tap Share → *Add to Home Screen*.
- **Android (Chrome):** tap the *Install app* button on the page, or menu → *Install app*.
- **Desktop (Chrome / Edge):** click the install icon in the address bar.

When you change any app file, bump `VERSION` in `sw.js` so installed copies pick up the update.

## How it works

`js/lunar.js` holds one compact 28-bit word per lunar year (1899–2100): the Gregorian date of Chinese New Year, the leap month, and which months have 30 days. Conversion is simple date arithmetic, so the app has no dependencies and works offline.

Dates follow China Standard Time (UTC+8), which is also the time zone of Malaysia, Singapore and Hong Kong. The stem-branch year changes at Chinese New Year (not at 立春, which BaZi uses).

## Accuracy

The table was generated from [lunar-javascript](https://github.com/6tail/lunar-javascript), which computes new moons and solar terms astronomically. It was then checked:

- `npm run verify`: every day from 1899-02-10 to 2101-01-28 (73,767 days) matches lunar-javascript for lunar year, month, day, leap flag, year stem-branch and day stem-branch. Every date also round-trips through the reverse conversion.
- Against the independent Python `lunardate` table (Hong Kong Observatory data), all days from 1900 to 2099 match except one month in 2057. There the new moon falls at 00:00:40 on 29 Sep 2057, Beijing time (checked with astronomy-engine), so 九月初一 is 29 Sep and this app follows the astronomical result. Older printed tables put it a day earlier.
- `npm test`: known Chinese New Year dates, leap months (2020, 2023, 2025), festivals and stem-branch values.

## Run locally

Open `index.html` in a browser. No build step.

To run the tests (Node 18+):

```sh
npm install
npm test
npm run verify
```

## Host on GitHub Pages (free)

In the repository, go to **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and save. The site appears at `https://<user>.github.io/Lunar-calendar-app/` after a minute. Pages is free for public repositories; a private repository needs a paid GitHub plan.
