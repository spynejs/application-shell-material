import { expect } from 'chai';
import {
  MaterialSheetTraits,
  SHEET_CLOSE,
  SHEET_OPEN,
} from '/src/app/traits/material/material-sheet-traits.js';

// A sheet is the browser's own <dialog>, in the view that holds it. What is held
// here is the trait's part: what a pressed element asks of a sheet, that a press
// opens the sheet it names as a modal and closes it, and that only a press on
// this view's own elements, for a sheet this view holds, is taken. How a sheet
// looks, and that the focus stays inside it, is held in a browser's window.

const askOf = MaterialSheetTraits.materialSheet$AskOf;

describe('materialSheet$AskOf', () => {
  it('should open the sheet a mark names', () => {
    expect(askOf({ sheet: 'filters' })).to.deep.eq({
      id: 'filters',
      action: SHEET_OPEN,
    });
  });

  it('should close it where the mark says so', () => {
    expect(askOf({ sheet: 'filters', sheetAction: 'close' })).to.deep.eq({
      id: 'filters',
      action: SHEET_CLOSE,
    });
  });

  it('should open for any action that is not close', () => {
    expect(askOf({ sheet: 'filters', sheetAction: 'toggle' }).action).to.eq(
      SHEET_OPEN,
    );
  });

  it('should ask nothing where no sheet is named', () => {
    [{}, { sheet: '' }, { sheet: '  ' }, { sheet: 3 }, undefined].forEach(
      (payload) => {
        expect(askOf(payload), JSON.stringify(payload)).to.eq(null);
      },
    );
  });
});

// A view's element with a sheet in it, and what stands in for the view.
const viewWithASheet = () => {
  const el = document.createElement('section');

  el.innerHTML = `
    <button type="button" data-sheet="s1">Open</button>
    <dialog class="sheet sheet--bottom" id="s1" aria-label="A sheet">
      <div class="sheet__scrim" data-sheet="s1" data-sheet-action="close"></div>
      <button type="button" data-sheet="s1" data-sheet-action="close">Done</button>
    </dialog>
    <dialog class="sheet sheet--side" id="s2" aria-label="Another"></dialog>
  `;
  document.body.appendChild(el);

  const view = { props: { el } };
  const press = (pressed, payload) =>
    MaterialSheetTraits.materialSheet$OnPress.call(view, {
      payload,
      srcElement: { el: pressed },
    });

  return {
    el,
    view,
    press,
    opener: el.querySelector('button[data-sheet]:not([data-sheet-action])'),
    closer: el.querySelector('dialog button'),
    sheet: el.querySelector('#s1'),
    other: el.querySelector('#s2'),
    remove: () => el.remove(),
  };
};

describe('materialSheet$OnPress', () => {
  let v;

  beforeEach(() => {
    v = viewWithASheet();
  });

  afterEach(() => {
    v.remove();
  });

  it('should open the sheet a press names, as a modal', () => {
    const taken = v.press(v.opener, { sheet: 's1' });

    expect(taken).to.eq(true);
    expect(v.sheet.open).to.eq(true);
    expect(v.sheet.matches(':modal')).to.eq(true);
    expect(v.other.open).to.eq(false);
  });

  it('should close it on a press that says so', () => {
    v.press(v.opener, { sheet: 's1' });
    v.press(v.closer, { sheet: 's1', sheetAction: 'close' });

    expect(v.sheet.open).to.eq(false);
  });

  it('should leave an open sheet open when it is asked to open again', () => {
    v.press(v.opener, { sheet: 's1' });

    expect(() => v.press(v.opener, { sheet: 's1' })).to.not.throw();
    expect(v.sheet.open).to.eq(true);
  });

  it('should leave a closed sheet closed when it is asked to close', () => {
    expect(() =>
      v.press(v.closer, { sheet: 's1', sheetAction: 'close' }),
    ).to.not.throw();
    expect(v.sheet.open).to.eq(false);
  });

  it("should take no press on another view's element", () => {
    const elsewhere = document.createElement('button');

    document.body.appendChild(elsewhere);

    const taken = v.press(elsewhere, { sheet: 's1' });

    elsewhere.remove();

    expect(taken).to.eq(false);
    expect(v.sheet.open).to.eq(false);
  });

  it('should take no press for a sheet this view does not hold', () => {
    expect(v.press(v.opener, { sheet: 'not-here' })).to.eq(false);
  });

  it('should take no press that asks nothing of a sheet', () => {
    expect(v.press(v.opener, { demo: 'ask' })).to.eq(false);
    expect(v.sheet.open).to.eq(false);
  });

  it('should give the focus back to what opened it when it closes', () => {
    v.opener.focus();
    v.press(v.opener, { sheet: 's1' });
    v.press(v.closer, { sheet: 's1', sheetAction: 'close' });

    expect(document.activeElement).to.eq(v.opener);
  });
});

describe('materialSheet$CloseAll', () => {
  it('should close every sheet of the view that is open', () => {
    const v = viewWithASheet();

    v.sheet.showModal();
    v.other.showModal();
    MaterialSheetTraits.materialSheet$CloseAll.call(v.view);

    expect(v.sheet.open).to.eq(false);
    expect(v.other.open).to.eq(false);
    v.remove();
  });
});
