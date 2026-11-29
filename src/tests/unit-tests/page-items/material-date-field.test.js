import { expect } from 'chai';
import { DomElementTemplate, SpyneApp } from 'spyne';
import DateFieldTmpl from '/src/app/components/material/templates/material-date-field.tmpl.html';
import ContactUsTmpl from '/src/app/components/page-items/templates/contact-us.tmpl.html';
import {
  DATE_FIELD_WORDS,
  MaterialDateFieldTraits,
} from '/src/app/traits/material/material-date-field-traits.js';
import { FormContactUsTraits } from '/src/app/traits/form/form-contact-us-traits.js';
import { CALENDAR_CELLS } from '/src/app/traits/utils/calendar.js';

// The date field: a field that shows a date, and the calendar it is chosen from.
// What is held here is what the field's template is given and draws, and what
// its trait does to the calendar it drew: showing a month, moving between
// months, choosing a day and clearing. That the calendar opens under its field
// and looks as Material's does is held in a browser's window.

before(() => {
  SpyneApp.init({ debug: false });
});

const NOW = { locale: 'en-US', today: '2026-11-29' };
const shape = (field) =>
  MaterialDateFieldTraits.materialDateField$ShapeData(field, NOW);

// A date field as its view would have it: its template drawn from its data, and
// something that stands in for the view, with the methods of its trait.
const dateField = (field = {}) => {
  const data = shape({ attrId: 'visit-day', attrName: 'visitDay', ...field });
  const el = document.createElement('div');

  el.className = 'date-field';
  el.appendChild(new DomElementTemplate(DateFieldTmpl, data).renderDocFrag());
  document.body.appendChild(el);

  const el$ = (selector) => ({
    el: el.querySelector(selector),
    els: [...el.querySelectorAll(selector)],
    toggleClass: (name, on) =>
      el.querySelector(selector).classList.toggle(name, on),
  });
  const view = { props: { el, el$, data } };

  Object.getOwnPropertyNames(MaterialDateFieldTraits)
    .filter((name) => name.startsWith('materialDateField$'))
    .forEach((name) => {
      view[name] = MaterialDateFieldTraits[name].bind(view);
    });

  const q = (selector) => el.querySelector(selector);
  const days = () => [...el.querySelectorAll('.date-picker__day')];

  return {
    el,
    view,
    data,
    q,
    days,
    shownDays: () => days().filter((day) => !day.hidden),
    day: (date) => q(`.date-picker__day[data-date="${date}"]`),
    press: (pressed, payload) =>
      view.materialDateField$OnPress({ payload, srcElement: { el: pressed } }),
    remove: () => el.remove(),
  };
};

describe('materialDateField$ShapeData', () => {
  it('should give a field with nothing said its own words and no date', () => {
    const data = shape({ attrId: 'visit-day', attrName: 'visitDay' });

    expect(data.attrValue).to.eq('');
    expect(data.attrShown).to.eq('');
    expect(data.attrPickerId).to.eq('visit-day-picker');
    expect(data.attrOpenLabel).to.eq(DATE_FIELD_WORDS.openLabel);
    expect(data.attrPlaceholder).to.eq(DATE_FIELD_WORDS.openLabel);
    expect(data.clearLabel).to.eq(DATE_FIELD_WORDS.clearLabel);
    expect(data.isRequired).to.eq(false);
    expect(data.isDisabled).to.eq(false);
  });

  it('should show the date a field starts with as a visitor reads it', () => {
    const data = shape({ attrId: 'visit-day', attrValue: '2026-12-24' });

    expect(data.attrValue).to.eq('2026-12-24');
    expect(data.attrShown).to.eq('Dec 24, 2026');
  });

  it('should take a date that is not one as no date', () => {
    const data = shape({
      attrId: 'visit-day',
      attrValue: '2026-02-30',
      attrMin: 'soon',
      attrMax: 12,
    });

    expect([data.attrValue, data.attrMin, data.attrMax]).to.deep.eq([
      '',
      '',
      '',
    ]);
  });

  it('should take the words given for it', () => {
    const data = shape({
      attrId: 'visit-day',
      openLabel: 'Elige una fecha',
      clearLabel: 'Borrar',
      attrPlaceholder: 'Sin fecha',
    });

    expect(data.attrOpenLabel).to.eq('Elige una fecha');
    expect(data.clearLabel).to.eq('Borrar');
    expect(data.attrPlaceholder).to.eq('Sin fecha');
    expect(data.attrNextLabel).to.eq(DATE_FIELD_WORDS.nextLabel);
  });

  it('should not ask a date of a field that is not to be used', () => {
    const data = shape({
      attrId: 'visit-day',
      attrRequired: true,
      attrDisabled: true,
    });

    expect(data.isDisabled).to.eq(true);
    expect(data.isRequired).to.eq(false);
  });

  it('should have a grid of six weeks, seven days named and twelve months', () => {
    const data = shape({ attrId: 'visit-day' });

    expect(data.cells).to.have.lengthOf(CALENDAR_CELLS);
    expect(data.weekdays.map((day) => day.narrow).join('')).to.eq('SMTWTFS');
    expect(data.weekdays[0].attrLong).to.eq('Sunday');
    expect(data.months).to.have.lengthOf(12);
    expect(data.months[10]).to.deep.eq({ attrValue: '11', label: 'November' });
  });

  it('should offer the years between the earliest and the latest day', () => {
    const data = shape({
      attrId: 'visit-day',
      attrMin: '2026-06-01',
      attrMax: '2028-01-31',
    });

    expect(data.years.map((year) => year.label)).to.deep.eq([
      '2026',
      '2027',
      '2028',
    ]);
  });

  it('should leave what it was given as it was', () => {
    const field = { attrId: 'visit-day', attrValue: '2026-12-24' };
    const before = JSON.stringify(field);

    shape(field);

    expect(JSON.stringify(field)).to.eq(before);
  });
});

describe('the date field, drawn', () => {
  let f;

  // An id or a name that is also the name of something a document has is taken
  // off by the app's sanitizer, which guards against a page's own markup
  // standing in for the document's parts. `when` is one, in a browser that has
  // it as a method of every element: a field must not be called that.
  it('should lose an id that is the name of something a document has', () => {
    const el = document.createElement('div');
    const data = shape({ attrId: 'title', attrName: 'visitDay' });

    el.appendChild(new DomElementTemplate(DateFieldTmpl, data).renderDocFrag());

    expect(el.querySelector('.date-field__input').id).to.eq('');
    f = dateField();
  });

  afterEach(() => {
    f.remove();
  });

  it('should draw a field, a hidden input under its name, a button and a calendar', () => {
    f = dateField({ attrValue: '2026-12-24' });

    expect(f.q('.date-field__input').id).to.eq('visit-day');
    expect(f.q('.date-field__input').value).to.eq('Dec 24, 2026');
    expect(f.q('.date-field__input').getAttribute('aria-describedby')).to.eq(
      'visit-day-error visit-day-support',
    );
    expect(f.q('.date-field__value').type).to.eq('hidden');
    expect(f.q('.date-field__value').name).to.eq('visitDay');
    expect(f.q('.date-field__value').value).to.eq('2026-12-24');
    expect(f.q('.date-field__button').getAttribute('popovertarget')).to.eq(
      'visit-day-picker',
    );
    expect(f.q('.date-picker').id).to.eq('visit-day-picker');
    expect(f.q('.date-picker').hasAttribute('popover')).to.eq(true);
  });

  it('should say that a change to the field by the keyboard is not wanted', () => {
    f = dateField();

    expect(
      f.q('.date-field__input').hasAttribute('data-event-prevent-default'),
    ).to.eq(true);
    expect(f.q('.date-field__input').getAttribute('inputmode')).to.eq('none');
  });

  it('should name its button, its calendar, its selects and its arrows', () => {
    f = dateField();

    expect(f.q('.date-field__button').getAttribute('aria-label')).to.eq(
      'Choose a date',
    );
    expect(f.q('.date-picker').getAttribute('aria-label')).to.eq(
      'Choose a date',
    );
    expect(f.q('.date-picker__month').getAttribute('aria-label')).to.eq(
      'Month',
    );
    expect(f.q('.date-picker__year').getAttribute('aria-label')).to.eq('Year');
    expect(f.q('.date-picker__previous').getAttribute('aria-label')).to.eq(
      'Previous month',
    );
    expect(f.q('.date-picker__next').getAttribute('aria-label')).to.eq(
      'Next month',
    );
  });

  it('should draw the grid once, as buttons with nothing on them yet', () => {
    f = dateField();

    expect(f.days()).to.have.lengthOf(CALENDAR_CELLS);
    expect(f.shownDays()).to.have.lengthOf(0);
    expect(f.q('.date-picker__month').options).to.have.lengthOf(12);
  });

  it('should put required and disabled on the field once it has rendered', () => {
    f = dateField({ attrRequired: true });
    f.view.materialDateField$OnRendered();

    expect(f.q('.date-field__input').required).to.eq(true);
    expect(f.q('.date-field__input').disabled).to.eq(false);
    expect(f.q('.date-field__input').validity.valueMissing).to.eq(true);
    f.remove();

    f = dateField({ attrDisabled: true });
    f.view.materialDateField$OnRendered();

    expect(f.q('.date-field__input').disabled).to.eq(true);
    expect(f.q('.date-field__button').disabled).to.eq(true);
  });
});

describe('materialDateField$ShowMonth', () => {
  let f;

  afterEach(() => {
    f.remove();
  });

  it('should write a month on the grid, and say which on the calendar', () => {
    f = dateField();
    f.view.materialDateField$ShowMonth('2026-11');

    expect(f.q('.date-picker').dataset.month).to.eq('2026-11');
    expect(f.shownDays().map((day) => day.textContent)).to.have.lengthOf(30);
    expect(f.shownDays()[0].dataset.date).to.eq('2026-11-01');
    expect(f.shownDays().at(-1).dataset.date).to.eq('2026-11-30');
    expect(f.q('.date-picker__month').value).to.eq('11');
    expect(f.q('.date-picker__year').value).to.eq('2026');
  });

  it('should mark today, and no other day', () => {
    f = dateField();
    f.view.materialDateField$ShowMonth('2026-11');

    const current = f.days().filter((day) => day.hasAttribute('aria-current'));

    expect(current.map((day) => day.dataset.date)).to.deep.eq(['2026-11-29']);
    expect(current[0].getAttribute('aria-current')).to.eq('date');
  });

  it('should mark the day chosen as pressed, and every other as not', () => {
    f = dateField({ attrValue: '2026-11-12' });
    f.view.materialDateField$ShowMonth('2026-11');

    const pressed = f
      .days()
      .filter((d) => d.getAttribute('aria-pressed') === 'true');

    expect(pressed.map((day) => day.dataset.date)).to.deep.eq(['2026-11-12']);
  });

  it('should name each day in full', () => {
    f = dateField();
    f.view.materialDateField$ShowMonth('2026-11');

    expect(f.day('2026-11-29').getAttribute('aria-label')).to.eq(
      'Sunday, November 29, 2026',
    );
  });

  it('should close the days before the earliest and after the latest', () => {
    f = dateField({ attrMin: '2026-11-10', attrMax: '2026-12-20' });
    f.view.materialDateField$ShowMonth('2026-11');

    expect(f.day('2026-11-09').disabled).to.eq(true);
    expect(f.day('2026-11-10').disabled).to.eq(false);
    expect(f.day('2026-11-30').disabled).to.eq(false);
  });

  it('should write the next month over the same buttons', () => {
    f = dateField();
    f.view.materialDateField$ShowMonth('2026-11');

    const first = f.days()[0];

    f.view.materialDateField$ShowMonth('2026-12');

    expect(f.days()[0]).to.eq(first);
    expect(f.shownDays()).to.have.lengthOf(31);
    expect(f.days().some((day) => day.hasAttribute('aria-current'))).to.eq(
      false,
    );
  });

  it('should stay where it is for a month outside the years it offers', () => {
    f = dateField({ attrMin: '2026-01-01', attrMax: '2026-12-31' });
    f.view.materialDateField$ShowMonth('2026-12');
    f.view.materialDateField$ShowMonth('2027-01');

    expect(f.q('.date-picker').dataset.month).to.eq('2026-12');
  });
});

describe('materialDateField$OnToggle', () => {
  // The calendar opening, as the browser says it: the toggle of its popover.
  const open = (f) =>
    f.view.materialDateField$OnToggle({
      srcElement: { el: f.q('.date-picker') },
      event: { newState: 'open' },
    });
  const shown = (f) =>
    `${f.q('.date-picker__year').value}-${f.q('.date-picker__month').value.padStart(2, '0')}`;
  const canBePressed = (f) => f.shownDays().filter((day) => !day.disabled);

  it('should open on this month where nothing is chosen', () => {
    const f = dateField();

    open(f);

    expect(shown(f)).to.eq('2026-11');
    f.remove();
  });

  it('should open on the month of the date chosen', () => {
    const f = dateField({ attrValue: '2027-03-15' });

    open(f);

    expect(shown(f)).to.eq('2027-03');
    f.remove();
  });

  it('should open on the earliest month that has a day to choose, where this month has none', () => {
    const f = dateField({ attrMin: '2026-12-01' });

    open(f);

    expect(shown(f)).to.eq('2026-12');
    expect(canBePressed(f).length).to.be.greaterThan(0);
    f.remove();
  });

  it('should open on the latest month that has a day to choose, where this month is past it', () => {
    const f = dateField({ attrMax: '2026-10-31' });

    open(f);

    expect(shown(f)).to.eq('2026-10');
    expect(canBePressed(f).length).to.be.greaterThan(0);
    f.remove();
  });

  it('should take only the toggle of its own calendar', () => {
    const f = dateField({ attrMin: '2026-12-01' });
    const other = dateField({ attrId: 'other-day' });

    f.view.materialDateField$OnToggle({
      srcElement: { el: other.q('.date-picker') },
      event: { newState: 'open' },
    });

    expect(f.shownDays().length).to.eq(0);
    f.remove();
    other.remove();
  });
});

describe('materialDateField$OnPress and $OnPick', () => {
  let f;

  beforeEach(() => {
    f = dateField();
    f.view.materialDateField$ShowMonth('2026-11');
  });

  afterEach(() => {
    f.remove();
  });

  it('should move a month on and a month back on the arrows', () => {
    f.press(f.q('.date-picker__next'), { datePress: 'month', by: '1' });
    expect(f.q('.date-picker').dataset.month).to.eq('2026-12');

    f.press(f.q('.date-picker__previous'), { datePress: 'month', by: '-1' });
    f.press(f.q('.date-picker__previous'), { datePress: 'month', by: '-1' });
    expect(f.q('.date-picker').dataset.month).to.eq('2026-10');
  });

  it('should show the month and the year the two selects hold', () => {
    f.q('.date-picker__month').value = '03';
    f.q('.date-picker__year').value = '2030';
    f.view.materialDateField$OnPick({
      payload: { datePick: 'year' },
      srcElement: { el: f.q('.date-picker__year') },
    });

    expect(f.q('.date-picker').dataset.month).to.eq('2030-03');
    expect(f.shownDays()[0].dataset.date).to.eq('2030-03-01');
  });

  it('should choose the day pressed: sent as a date, shown in words', () => {
    const heard = [];

    f.el.addEventListener('input', (event) => heard.push(event.target.id));
    f.press(f.day('2026-11-12'), { datePress: 'day', date: '2026-11-12' });

    expect(f.q('.date-field__value').value).to.eq('2026-11-12');
    expect(f.q('.date-field__input').value).to.eq('Nov 12, 2026');
    expect(heard).to.deep.eq(['visit-day']);
  });

  it('should clear the field', () => {
    f.press(f.day('2026-11-12'), { datePress: 'day', date: '2026-11-12' });
    f.press(f.q('[data-date-press="clear"]'), { datePress: 'clear' });

    expect(f.q('.date-field__value').value).to.eq('');
    expect(f.q('.date-field__input').value).to.eq('');
  });

  it('should choose nothing for a press that carries no date', () => {
    f.press(f.days()[40], { datePress: 'day', date: '' });

    expect(f.q('.date-field__value').value).to.eq('');
  });

  it("should take no press on another field's calendar", () => {
    const other = dateField({ attrId: 'other', attrName: 'other' });

    other.view.materialDateField$ShowMonth('2026-11');
    f.press(other.day('2026-11-12'), { datePress: 'day', date: '2026-11-12' });

    expect(f.q('.date-field__value').value).to.eq('');
    other.remove();
  });
});

describe('a date field in the contact form', () => {
  it('should be asked for with the kind date-picker', () => {
    expect(
      FormContactUsTraits.contactUs$ControlFor({ kind: 'date-picker' }),
    ).to.eq('controlDatePicker');
    expect(
      FormContactUsTraits.contactUs$ControlFor({
        kind: 'date-picker',
        attrRequired: true,
        attrDisabled: true,
      }),
    ).to.eq('controlDatePicker');
  });

  it('should be given what its own view takes', () => {
    const data = FormContactUsTraits.contactUs$ShapeData({
      formFields: [
        {
          kind: 'date-picker',
          attrId: 'visit',
          label: 'When?',
          attrName: 'visit',
          attrValue: '2026-12-24',
          attrMin: '2026-12-01',
          attrRequired: true,
        },
      ],
    });
    const [field] = data.formFields;

    expect(field.attrFieldClass).to.eq('contact-us__field');
    expect(field.controlDatePicker).to.deep.eq({
      attrId: 'visit',
      attrName: 'visit',
      attrPlaceholder: undefined,
      attrValue: '2026-12-24',
      attrMin: '2026-12-01',
      attrMax: undefined,
      attrRequired: true,
      attrDisabled: undefined,
    });
  });

  it('should be left a region in the form, under its label, to stand in', () => {
    const data = FormContactUsTraits.contactUs$ShapeData({
      formFields: [
        {
          kind: 'date-picker',
          attrId: 'visit',
          label: 'When?',
          attrName: 'visit',
        },
      ],
    });
    const el = document.createElement('div');

    el.appendChild(new DomElementTemplate(ContactUsTmpl, data).renderDocFrag());

    const region = el.querySelector('#visit-region');

    expect(region).to.not.eq(null);
    expect(region.closest('.contact-us__field')).to.not.eq(null);
    expect(el.querySelector('label[for="visit"]').textContent.trim()).to.eq(
      'When?',
    );
    expect(el.querySelector('#visit-error')).to.not.eq(null);
    // The control itself is the date field's own view's, put in afterwards.
    expect(el.querySelector('#visit')).to.eq(null);
  });
});
