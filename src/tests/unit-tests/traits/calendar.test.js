import { expect } from 'chai';
import {
  CALENDAR_CELLS,
  dateInFull,
  dateWords,
  daysIn,
  firstDayOf,
  isoOf,
  monthCells,
  monthOf,
  monthWords,
  openingMonth,
  parseIso,
  parseMonth,
  shiftMonth,
  todayOf,
  weekdayOf,
  weekdayWords,
  yearsFor,
} from '/src/app/traits/utils/calendar.js';

// The calendar a date picker draws, as text and numbers: what a date is, what a
// month's grid holds, and the words for days and months. That the grid is then
// drawn and pressed is held in a browser's window.

describe('a date, as text', () => {
  it('should be written with four, two and two figures', () => {
    expect(isoOf(2026, 11, 29)).to.eq('2026-11-29');
    expect(isoOf(2026, 3, 4)).to.eq('2026-03-04');
    expect(isoOf(987, 1, 1)).to.eq('0987-01-01');
  });

  it('should be read back as its parts', () => {
    expect(parseIso('2026-11-29')).to.deep.eq({
      year: 2026,
      month: 11,
      day: 29,
    });
    expect(parseIso(' 2026-03-04 ')).to.deep.eq({
      year: 2026,
      month: 3,
      day: 4,
    });
  });

  it('should not be a date where it is not written as one', () => {
    [
      '',
      '2026-11',
      '29/11/2026',
      '2026-1-9',
      'tomorrow',
      null,
      20261129,
    ].forEach((text) => {
      expect(parseIso(text), String(text)).to.eq(null);
    });
  });

  it('should not be a date on a day its month does not have', () => {
    expect(parseIso('2026-02-29')).to.eq(null);
    expect(parseIso('2026-13-01')).to.eq(null);
    expect(parseIso('2026-04-31')).to.eq(null);
    expect(parseIso('2026-00-10')).to.eq(null);
    expect(parseIso('2028-02-29')).to.not.eq(null);
  });

  it('should say its month, or nothing where it is not a date', () => {
    expect(monthOf('2026-11-29')).to.eq('2026-11');
    expect(monthOf('2026-02-30')).to.eq('');
    expect(monthOf(undefined)).to.eq('');
  });
});

describe('a month', () => {
  it('should know how many days it has', () => {
    expect(daysIn(2026, 2)).to.eq(28);
    expect(daysIn(2028, 2)).to.eq(29);
    expect(daysIn(2100, 2)).to.eq(28);
    expect(daysIn(2026, 12)).to.eq(31);
    expect(daysIn(2026, 4)).to.eq(30);
  });

  it('should be read as its parts, or as nothing', () => {
    expect(parseMonth('2026-11')).to.deep.eq({ year: 2026, month: 11 });
    expect(parseMonth('2026-13')).to.eq(null);
    expect(parseMonth('')).to.eq(null);
  });

  it('should move on and back, over the end of a year', () => {
    expect(shiftMonth('2026-11', 1)).to.eq('2026-12');
    expect(shiftMonth('2026-12', 1)).to.eq('2027-01');
    expect(shiftMonth('2026-01', -1)).to.eq('2025-12');
    expect(shiftMonth('2026-11', 14)).to.eq('2028-01');
    expect(shiftMonth('2026-11', -23)).to.eq('2024-12');
    expect(shiftMonth('2026-11', 0)).to.eq('2026-11');
  });

  it('should move nowhere from what is not a month', () => {
    expect(shiftMonth('soon', 1)).to.eq('');
  });

  it('should know the day of the week a date falls on', () => {
    // The 29th of November 2026 is a Sunday.
    expect(weekdayOf(2026, 11, 29)).to.eq(0);
    expect(weekdayOf(2026, 11, 1)).to.eq(0);
    expect(weekdayOf(2024, 2, 29)).to.eq(4);
  });
});

describe('openingMonth', () => {
  const TODAY = '2026-11-29';

  it('should be the month of the date chosen', () => {
    expect(openingMonth({ chosen: '2027-03-15', today: TODAY })).to.eq(
      '2027-03',
    );
    expect(
      openingMonth({ chosen: '2026-10-02', today: TODAY, min: '2026-12-01' }),
    ).to.eq('2026-10');
  });

  it('should be this month where no date is chosen', () => {
    expect(openingMonth({ today: TODAY })).to.eq('2026-11');
    expect(openingMonth({ chosen: '', today: TODAY })).to.eq('2026-11');
    expect(openingMonth({ chosen: 'not a date', today: TODAY })).to.eq(
      '2026-11',
    );
  });

  it('should be this month where it has a day that can be chosen', () => {
    expect(openingMonth({ today: TODAY, min: '2026-11-30' })).to.eq('2026-11');
    expect(openingMonth({ today: TODAY, max: '2026-11-01' })).to.eq('2026-11');
    expect(
      openingMonth({ today: TODAY, min: '2026-01-01', max: '2027-12-31' }),
    ).to.eq('2026-11');
  });

  it("should be the earliest day's month where this month is before it", () => {
    expect(openingMonth({ today: TODAY, min: '2026-12-01' })).to.eq('2026-12');
    expect(openingMonth({ today: TODAY, min: '2028-02-10' })).to.eq('2028-02');
  });

  it("should be the latest day's month where this month is after it", () => {
    expect(openingMonth({ today: TODAY, max: '2026-10-31' })).to.eq('2026-10');
    expect(openingMonth({ today: TODAY, max: '2025-06-15' })).to.eq('2025-06');
  });

  it('should take an earliest or a latest day that is not a date as none', () => {
    expect(openingMonth({ today: TODAY, min: 'soon', max: '' })).to.eq(
      '2026-11',
    );
  });
});

describe('monthCells', () => {
  const days = (cells) => cells.map((cell) => cell.day);

  it('should be six weeks of seven days, always', () => {
    ['2026-11', '2026-02', '2026-08', '2015-02'].forEach((month) => {
      expect(monthCells(month), month).to.have.lengthOf(CALENDAR_CELLS);
    });
  });

  it('should begin on the day the first falls on, in a week that begins on Sunday', () => {
    // November 2026 begins on a Sunday.
    const cells = monthCells('2026-11');

    expect(days(cells).slice(0, 3)).to.deep.eq(['1', '2', '3']);
    expect(cells[29].day).to.eq('30');
    expect(cells[30].day).to.eq('');
  });

  it('should begin later in a week that begins on Monday', () => {
    const cells = monthCells('2026-11', { firstDay: 1 });

    expect(days(cells).slice(0, 8)).to.deep.eq([
      '',
      '',
      '',
      '',
      '',
      '',
      '1',
      '2',
    ]);
  });

  it('should leave the cells outside the month empty, and not to be pressed', () => {
    // December 2026 begins on a Tuesday.
    const cells = monthCells('2026-12');

    expect(cells[0]).to.deep.eq({
      date: '',
      day: '',
      isToday: false,
      isSelected: false,
      isDisabled: true,
    });
    expect(cells[2].date).to.eq('2026-12-01');
    expect(cells.filter((cell) => cell.date !== '')).to.have.lengthOf(31);
  });

  it('should give every day of the month its date, in order', () => {
    const dates = monthCells('2028-02')
      .map((cell) => cell.date)
      .filter(Boolean);

    expect(dates).to.have.lengthOf(29);
    expect(dates[0]).to.eq('2028-02-01');
    expect(dates.at(-1)).to.eq('2028-02-29');
  });

  it('should mark today and the day chosen, each once', () => {
    const cells = monthCells('2026-11', {
      today: '2026-11-29',
      selected: '2026-11-12',
    });

    expect(cells.filter((c) => c.isToday).map((c) => c.day)).to.deep.eq(['29']);
    expect(cells.filter((c) => c.isSelected).map((c) => c.day)).to.deep.eq([
      '12',
    ]);
  });

  it('should mark neither in a month that holds neither', () => {
    const cells = monthCells('2026-10', {
      today: '2026-11-29',
      selected: '2026-11-12',
    });

    expect(cells.some((c) => c.isToday || c.isSelected)).to.eq(false);
  });

  it('should close the days before the earliest and after the latest', () => {
    const cells = monthCells('2026-11', {
      min: '2026-11-10',
      max: '2026-11-20',
    });
    const open = cells
      .filter((c) => c.date !== '' && !c.isDisabled)
      .map((c) => c.day);

    expect(open[0]).to.eq('10');
    expect(open.at(-1)).to.eq('20');
    expect(open).to.have.lengthOf(11);
  });

  it('should take no notice of an earliest or a latest that is not a date', () => {
    const cells = monthCells('2026-11', { min: 'soon', max: '' });

    expect(cells.filter((c) => c.date !== '' && c.isDisabled)).to.have.lengthOf(
      0,
    );
  });

  it('should be nothing for what is not a month', () => {
    expect(monthCells('soon')).to.deep.eq([]);
  });
});

describe('yearsFor', () => {
  it('should run from a hundred years back to ten on, with nothing else said', () => {
    const years = yearsFor({ today: '2026-11-29' });

    expect(years[0]).to.eq(1926);
    expect(years.at(-1)).to.eq(2036);
    expect(years).to.have.lengthOf(111);
  });

  it('should run from the earliest to the latest where they are given', () => {
    expect(
      yearsFor({ today: '2026-11-29', min: '2026-01-01', max: '2028-12-31' }),
    ).to.deep.eq([2026, 2027, 2028]);
  });

  it('should hold the year being shown, whatever the rest', () => {
    const years = yearsFor({
      today: '2026-11-29',
      min: '2026-01-01',
      max: '2027-12-31',
      shown: '2031-05',
    });

    expect(years[0]).to.eq(2026);
    expect(years.at(-1)).to.eq(2031);
  });
});

describe('the words of a calendar', () => {
  it('should name the days of a week from the day it begins on', () => {
    expect(weekdayWords('en-US', 0).map((d) => d.long)).to.deep.eq([
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ]);
    expect(weekdayWords('en-US', 1)[0]).to.deep.eq({
      narrow: 'M',
      long: 'Monday',
    });
    expect(weekdayWords('en-US', 1).at(-1).long).to.eq('Sunday');
  });

  it('should name them in the language asked for', () => {
    expect(weekdayWords('es', 1)[0].long).to.eq('lunes');
  });

  it('should name the twelve months, January first', () => {
    const months = monthWords('en-US');

    expect(months).to.have.lengthOf(12);
    expect(months[0]).to.deep.eq({ value: '01', label: 'January' });
    expect(months[11]).to.deep.eq({ value: '12', label: 'December' });
  });

  it('should write a date as a visitor reads it', () => {
    expect(dateWords('en-US', '2026-11-29')).to.eq('Nov 29, 2026');
    expect(dateWords('en-US', '')).to.eq('');
    expect(dateWords('en-US', 'soon')).to.eq('');
  });

  it('should write a date in full, with its day of the week', () => {
    expect(dateInFull('en-US', '2026-11-29')).to.eq(
      'Sunday, November 29, 2026',
    );
  });

  it('should keep a date the same day wherever it is read', () => {
    // The first and the last of a month, which a clock set west or east would move.
    expect(dateWords('en-US', '2026-03-01')).to.eq('Mar 1, 2026');
    expect(dateWords('en-US', '2026-12-31')).to.eq('Dec 31, 2026');
  });
});

describe('firstDayOf', () => {
  it('should begin a week on Sunday in the United States', () => {
    expect(firstDayOf('en-US')).to.eq(0);
  });

  it('should begin a week on Monday in Germany and in Britain', () => {
    expect(firstDayOf('de-DE')).to.eq(1);
    expect(firstDayOf('en-GB')).to.eq(1);
  });

  it('should give a day of the week for anything it is asked', () => {
    ['', undefined, 'not a language', 'fr'].forEach((locale) => {
      expect(firstDayOf(locale), String(locale)).to.be.within(0, 6);
    });
  });
});

describe('todayOf', () => {
  it('should be the date where the visitor is', () => {
    expect(todayOf(new Date(2026, 10, 29, 23, 59))).to.eq('2026-11-29');
    expect(todayOf(new Date(2026, 0, 1, 0, 0))).to.eq('2026-01-01');
  });
});
