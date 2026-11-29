import { SpyneTrait } from 'spyne';
import { MaterialMenuTraits } from 'traits/material/material-menu-traits.js';
import { iconPath } from 'traits/utils/icons.js';
import {
  CALENDAR_CELLS,
  dateInFull,
  dateWords,
  firstDayOf,
  monthCells,
  monthWords,
  openingMonth,
  parseIso,
  parseMonth,
  shiftMonth,
  todayOf,
  weekdayWords,
  yearsFor,
} from 'traits/utils/calendar.js';

// A date field: a field that shows a date, and Material's docked date picker,
// the calendar that opens under it to choose one.
//
// The calendar is the browser's own popover, so the browser opens it from the
// field's button, closes it on a press outside it and on Escape, draws it over
// everything else, and gives the focus back. What the browser does not do is the
// calendar itself, and that is here: which month is shown, which day is today,
// which is chosen, and what a press on a day does.
//
// Nothing is kept in the view. The month being shown is on the calendar
// (`data-month`), the date chosen is the value of the field's hidden input, and
// each day's button carries its own date (`data-date`), which is what a press on
// it reports. The 42 buttons of the grid are drawn once and written on again for
// each month, so they are bound once and the focus stays where it was.

/** The words a date field uses, where the data that asks for it gives none. */
export const DATE_FIELD_WORDS = Object.freeze({
  openLabel: 'Choose a date',
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  monthLabel: 'Month',
  yearLabel: 'Year',
  clearLabel: 'Clear',
});

const wordsOf = (value) => (typeof value === 'string' ? value.trim() : '');
const isOn = (value) => value === true || value === 'true';
const dateOr = (value, otherwise = '') =>
  parseIso(value) === null ? otherwise : wordsOf(value);

export class MaterialDateFieldTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'materialDateField$';
    super(context, traitPrefix);
  }

  /**
   * Where and when the visitor is: the language the page is in, or the
   * browser's where the page names none, and today's date there. Read once,
   * as a date field is made.
   */
  static materialDateField$Now() {
    return {
      locale: document.documentElement.lang || navigator.language || 'en-US',
      today: todayOf(),
    };
  }

  /**
   * What a date field's template draws, and what its calendar goes by, from
   * what asks for it:
   *
   *   attrId        the field's id, which no other on the page has
   *   attrName      the name its date is sent under
   *   attrValue     the date it starts with, as `2026-11-29`. Left out, none
   *   attrMin       the earliest day that can be chosen. Left out, any
   *   attrMax       the latest. Left out, any
   *   attrRequired  true: a date must be chosen
   *   attrDisabled  true: shown, but not to be used
   *   attrPlaceholder  the words in the field while no date is chosen. Left
   *                 out, `openLabel`
   *   openLabel, previousLabel, nextLabel, monthLabel, yearLabel, clearLabel
   *                 its words. Left out, DATE_FIELD_WORDS
   *
   * `locale` is the language its days and months are named in, and `today` is
   * the date marked as today. A date that is not one is taken as none.
   *
   * The data given is not changed: what comes back is new, and none of it is
   * words a model wrote but the six labels.
   */
  static materialDateField$ShapeData(field = {}, { locale, today }) {
    const attrId = wordsOf(field.attrId);
    const attrValue = dateOr(field.attrValue);
    const attrMin = dateOr(field.attrMin);
    const attrMax = dateOr(field.attrMax);
    const firstDay = firstDayOf(locale);
    const words = Object.fromEntries(
      Object.entries(DATE_FIELD_WORDS).map(([key, word]) => [
        key,
        wordsOf(field[key]) || word,
      ]),
    );

    return {
      attrId,
      attrName: wordsOf(field.attrName),
      attrValue,
      attrShown: dateWords(locale, attrValue),
      attrPlaceholder: wordsOf(field.attrPlaceholder) || words.openLabel,
      attrPickerId: `${attrId}-picker`,
      attrMin,
      attrMax,
      isRequired: isOn(field.attrRequired) && !isOn(field.attrDisabled),
      isDisabled: isOn(field.attrDisabled),
      locale,
      today,
      firstDay,
      weekdays: weekdayWords(locale, firstDay).map(({ narrow, long }) => ({
        narrow,
        attrLong: long,
      })),
      months: monthWords(locale).map(({ value, label }) => ({
        attrValue: value,
        label,
      })),
      years: yearsFor({ today, min: attrMin, max: attrMax }).map((year) => ({
        attrValue: String(year),
        label: String(year),
      })),
      cells: Array.from({ length: CALENDAR_CELLS }, (_, index) => ({
        attrIndex: String(index),
      })),
      attrCalendarIconPath: iconPath('calendar_month'),
      attrChevronPath: iconPath('chevron_right'),
      attrOpenLabel: words.openLabel,
      attrPreviousLabel: words.previousLabel,
      attrNextLabel: words.nextLabel,
      attrMonthLabel: words.monthLabel,
      attrYearLabel: words.yearLabel,
      clearLabel: words.clearLabel,
    };
  }

  /**
   * Required and disabled are attributes that are there or not there, which a
   * template cannot write half of: they are put on the field once it has
   * rendered. A field that is not to be used has a button that is not either.
   */
  static materialDateField$OnRendered() {
    const { isRequired, isDisabled } = this.props.data;
    const field = this.props.el$('.date-field__input').el;

    field.required = isRequired;
    field.disabled = isDisabled;
    this.props.el$('.date-field__button').el.disabled = isDisabled;
  }

  /**
   * Draws a month on the calendar: its name and its year in the two selects,
   * and each of its days on a button of the grid, with today and the day chosen
   * marked and the days that cannot be chosen closed. A month outside the years
   * the calendar offers is not drawn, and the calendar stays where it was.
   */
  static materialDateField$ShowMonth(month) {
    const { locale, today, firstDay, attrMin, attrMax, years } =
      this.props.data;
    const at = parseMonth(month);

    if (
      at === null ||
      !years.some((year) => year.attrValue === String(at.year))
    ) {
      return;
    }

    const selected = this.props.el$('.date-field__value').el.value;
    const cells = monthCells(month, {
      firstDay,
      today,
      selected,
      min: attrMin,
      max: attrMax,
    });

    this.props.el$('.date-picker').el.dataset.month = month;
    this.props.el$('.date-picker__month').el.value = month.slice(5);
    this.props.el$('.date-picker__year').el.value = String(at.year);

    this.props.el$('.date-picker__day').els.forEach((button, index) => {
      const { date, day, isToday, isSelected, isDisabled } = cells[index];

      button.textContent = day;
      button.dataset.date = date;
      button.hidden = date === '';
      button.disabled = isDisabled;
      button.setAttribute('aria-pressed', String(isSelected));
      button.setAttribute('aria-label', dateInFull(locale, date));

      if (isToday) {
        button.setAttribute('aria-current', 'date');
      } else {
        button.removeAttribute('aria-current');
      }
    });
  }

  /**
   * The calendar has opened or closed. Every view hears every popover's: only
   * this field's own is taken. Opened, it shows the month of the date chosen,
   * or this month where none is (or the nearest month with a day that can be
   * chosen: utils/calendar.js, openingMonth), and is placed under its field with its start
   * on the field's start, or over it where there is no room under
   * (traits/material/material-menu-traits.js). The styles do not show it for
   * the moment it waits to be placed.
   */
  static materialDateField$OnToggle(e) {
    const calendar = e.srcElement.el;

    if (!this.props.el.contains(calendar)) {
      return;
    }

    const isOpen = e.event.newState === 'open';

    if (isOpen) {
      const chosen = this.props.el$('.date-field__value').el.value;

      const { today, attrMin, attrMax } = this.props.data;

      this.materialDateField$ShowMonth(
        openingMonth({ chosen, today, min: attrMin, max: attrMax }),
      );
      MaterialMenuTraits.materialMenu$Place(
        calendar,
        this.props.el$('.date-field__input').el,
      );
      MaterialDateFieldTraits.materialDateField$CenterWhereNoRoom(calendar);
    }

    this.props.el$('.date-picker').toggleClass('is-placed', isOpen);
  }

  /**
   * A calendar is taller than a menu, and a field is often in the middle of a
   * window: there is then room for it neither under the field nor over it.
   * Placed there it would be cut short and scroll inside itself. So where it
   * was given less room than it needs, what was said of where it stands is
   * taken off again, and the styles put it in the middle of the window.
   */
  static materialDateField$CenterWhereNoRoom(calendar) {
    const { style } = calendar;
    const room = parseFloat(style.getPropertyValue('--menu-room'));

    if (Number.isNaN(room) || calendar.scrollHeight <= room) {
      return;
    }

    ['position', 'top', 'right', 'bottom', 'left', 'room'].forEach((part) => {
      style.removeProperty(`--menu-${part}`);
    });
  }

  /**
   * A press on something of the date field's. What was pressed says what it is
   * in `data-date-press`: the field itself, which opens the calendar; one of
   * the two arrows, which says how many months to move in `data-by`; a day,
   * which carries its date; or the button that clears the field.
   */
  static materialDateField$OnPress(e) {
    if (!this.props.el.contains(e.srcElement.el)) {
      return;
    }

    const { datePress, by, date } = e.payload;
    const calendar = this.props.el$('.date-picker').el;

    if (datePress === 'open') {
      if (!calendar.matches(':popover-open')) {
        calendar.showPopover();
      }
    } else if (datePress === 'month') {
      this.materialDateField$ShowMonth(
        shiftMonth(calendar.dataset.month, Number(by)),
      );
    } else if (datePress === 'day') {
      this.materialDateField$Choose(date);
    } else if (datePress === 'clear') {
      this.materialDateField$Choose('');
    }
  }

  // One of the calendar's two selects was changed: the month and the year they
  // now hold are shown.
  static materialDateField$OnPick(e) {
    if (!this.props.el.contains(e.srcElement.el)) {
      return;
    }

    const month = this.props.el$('.date-picker__month').el.value;
    const year = this.props.el$('.date-picker__year').el.value;

    this.materialDateField$ShowMonth(`${year}-${month}`);
  }

  /**
   * Chooses a date, or none: the hidden input takes it as it is sent, the
   * field shows it as a visitor reads it, and the calendar closes, which has
   * the browser give the focus back. Then the field says it has changed, as it
   * would had it been typed in, so that whatever holds the field hears it as it
   * hears any field's input.
   */
  static materialDateField$Choose(date) {
    const { locale } = this.props.data;
    const chosen = parseIso(date) === null ? '' : date;
    const field = this.props.el$('.date-field__input').el;
    const calendar = this.props.el$('.date-picker').el;

    this.props.el$('.date-field__value').el.value = chosen;
    field.value = dateWords(locale, chosen);

    if (calendar.matches(':popover-open')) {
      calendar.hidePopover();
    }

    field.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
