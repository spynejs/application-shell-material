/**
 * The calendar a date picker draws: a month as a grid of days, and the words for
 * its days and months.
 *
 * A date is written the way a form sends one and a model writes one: `2026-11-29`.
 * A month is the first seven characters of that: `2026-11`. Everything here is
 * plain text and numbers in and out; nothing reads the clock or the page, so what
 * day it is today, and which language the words are in, are given by whoever asks.
 */

/** The cells of a month's grid: six weeks of seven days. */
export const CALENDAR_CELLS = 42;

const two = (n) => String(n).padStart(2, '0');

/** A date as text, from its year, its month (1 to 12) and its day. */
export const isoOf = (year, month, day) =>
  `${String(year).padStart(4, '0')}-${two(month)}-${two(day)}`;

/** How many days that month has. */
export const daysIn = (year, month) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

/**
 * A date's parts, `{ year, month, day }`, or null where the text is not a date:
 * not written as one, or a day its month does not have.
 */
export const parseIso = (iso) => {
  const found = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    typeof iso === 'string' ? iso.trim() : '',
  );

  if (found === null) {
    return null;
  }

  const [year, month, day] = found.slice(1).map(Number);

  return month >= 1 && month <= 12 && day >= 1 && day <= daysIn(year, month)
    ? { year, month, day }
    : null;
};

/** The month a date is in, `2026-11`, or '' where the text is not a date. */
export const monthOf = (iso) =>
  parseIso(iso) === null ? '' : iso.trim().slice(0, 7);

/**
 * The month a calendar opens on. With a date chosen, that date's month. With
 * none, this month; or, where no day of this month can be chosen, the nearest
 * month that has one: the earliest day's where this month is before it, and
 * the latest day's where this month is after it. A calendar that opened on a
 * month with every day closed would leave a visitor to find the way out of it.
 */
export const openingMonth = ({
  chosen = '',
  today = '',
  min = '',
  max = '',
}) => {
  const now = monthOf(today);
  const first = monthOf(min);
  const last = monthOf(max);

  if (monthOf(chosen) !== '') {
    return monthOf(chosen);
  }

  if (first !== '' && now < first) {
    return first;
  }

  return last !== '' && now > last ? last : now;
};

/** A month's parts, `{ year, month }`, or null where the text is not a month. */
export const parseMonth = (text) => {
  const date = parseIso(`${typeof text === 'string' ? text.trim() : ''}-01`);

  return date === null ? null : { year: date.year, month: date.month };
};

/** The month that many months on from that one; back, where the number is less than 0. */
export const shiftMonth = (text, by) => {
  const from = parseMonth(text);

  if (from === null) {
    return '';
  }

  const count = from.year * 12 + (from.month - 1) + Math.trunc(by);
  const year = Math.floor(count / 12);

  return `${String(year).padStart(4, '0')}-${two(count - year * 12 + 1)}`;
};

/** The day of the week a date falls on: 0 for Sunday, to 6 for Saturday. */
export const weekdayOf = (year, month, day) =>
  new Date(Date.UTC(year, month - 1, day)).getUTCDay();

/**
 * A month as the cells of its grid, CALENDAR_CELLS of them, a week to a row:
 *
 *   { date, day, isToday, isSelected, isDisabled }
 *
 * A cell before the month's first day or after its last is empty: its `date`
 * and its `day` are ''. `firstDay` is the day a week begins on, 0 for Sunday to
 * 6 for Saturday. `today` and `selected` are dates, or '' for none. A day
 * before `min` or after `max` is disabled; either can be left out.
 */
export const monthCells = (
  text,
  { firstDay = 0, today = '', selected = '', min = '', max = '' } = {},
) => {
  const at = parseMonth(text);

  if (at === null) {
    return [];
  }

  const { year, month } = at;
  const before = (weekdayOf(year, month, 1) - firstDay + 7) % 7;
  const days = daysIn(year, month);
  const from = parseIso(min) === null ? '' : min.trim();
  const to = parseIso(max) === null ? '' : max.trim();

  return Array.from({ length: CALENDAR_CELLS }, (_, index) => {
    const day = index - before + 1;

    if (day < 1 || day > days) {
      return {
        date: '',
        day: '',
        isToday: false,
        isSelected: false,
        isDisabled: true,
      };
    }

    const date = isoOf(year, month, day);

    return {
      date,
      day: String(day),
      isToday: date === today,
      isSelected: date === selected,
      // Dates written this way compare as text.
      isDisabled: (from !== '' && date < from) || (to !== '' && date > to),
    };
  });
};

/**
 * The years a picker offers, the earliest first: from `min`'s to `max`'s where
 * they are given, and otherwise from a hundred years before today to ten after,
 * which holds a birthday and a booking alike. The year a picker is showing is
 * always among them.
 */
export const yearsFor = ({ today, min = '', max = '', shown = '' }) => {
  const now = parseIso(today)?.year ?? new Date().getUTCFullYear();
  const first = parseIso(min)?.year ?? now - 100;
  const last = parseIso(max)?.year ?? now + 10;
  const showing = parseMonth(shown)?.year;
  const from = Math.min(first, last, showing ?? first);
  const to = Math.max(first, last, showing ?? last);

  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
};

// A date of the Gregorian calendar as the moment its day begins, in UTC, which
// is how the words below are asked for: a day is then the same day everywhere.
const asUtc = (year, month, day) => new Date(Date.UTC(year, month - 1, day));
const wordsFor = (locale, options) =>
  new Intl.DateTimeFormat(locale || undefined, { ...options, timeZone: 'UTC' });

/**
 * The day a week begins on in that language and place: 0 for Sunday, to 6 for
 * Saturday. It is asked of the browser where the browser knows; where it does
 * not, a week begins on Monday, but for the places listed here, where it begins
 * on Sunday.
 */
const SUNDAY_FIRST = new Set([
  'US',
  'CA',
  'MX',
  'BR',
  'JP',
  'KR',
  'TW',
  'HK',
  'IL',
  'IN',
  'PH',
  'ZA',
  'AR',
  'CO',
  'PE',
  'VE',
  'SA',
  'TH',
  'ID',
  'SG',
]);

export const firstDayOf = (locale) => {
  try {
    const place = new Intl.Locale(locale || 'en-US');
    const known = (place.getWeekInfo?.() ?? place.weekInfo)?.firstDay;

    if (typeof known === 'number') {
      // The browser counts Monday as 1 and Sunday as 7.
      return known % 7;
    }

    const region = place.maximize().region;

    return SUNDAY_FIRST.has(region) ? 0 : 1;
  } catch {
    return 1;
  }
};

/**
 * The seven days of a week in that language, from the day a week begins on:
 * `{ narrow, long }`, such as `{ narrow: 'M', long: 'Monday' }`.
 */
export const weekdayWords = (locale, firstDay = 0) => {
  const narrow = wordsFor(locale, { weekday: 'narrow' });
  const long = wordsFor(locale, { weekday: 'long' });

  // The fourth of January 1970 was a Sunday.
  return Array.from({ length: 7 }, (_, index) => {
    const day = asUtc(1970, 1, 4 + ((firstDay + index) % 7));

    return { narrow: narrow.format(day), long: long.format(day) };
  });
};

/** The twelve months in that language, January first: `{ value, label }`. */
export const monthWords = (locale) => {
  const name = wordsFor(locale, { month: 'long' });

  return Array.from({ length: 12 }, (_, index) => ({
    value: two(index + 1),
    label: name.format(asUtc(2001, index + 1, 1)),
  }));
};

/** A date as a visitor reads it in a field: "Nov 29, 2026". '' for no date. */
export const dateWords = (locale, iso) => {
  const date = parseIso(iso);

  return date === null
    ? ''
    : wordsFor(locale, { dateStyle: 'medium' }).format(
        asUtc(date.year, date.month, date.day),
      );
};

/** A date in full, as assistive technology says it: "Sunday, November 29, 2026". */
export const dateInFull = (locale, iso) => {
  const date = parseIso(iso);

  return date === null
    ? ''
    : wordsFor(locale, { dateStyle: 'full' }).format(
        asUtc(date.year, date.month, date.day),
      );
};

/** Today's date where the visitor is, from a moment the browser gives. */
export const todayOf = (now = new Date()) =>
  isoOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
