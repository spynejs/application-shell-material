import { SpyneTrait } from 'spyne';

// A sheet is a surface that comes in from an edge of the window and holds more
// of what the page is about: filters, details, a few things to do. Material has
// two: the bottom sheet, which comes up from the foot of the window, and the side
// sheet, which comes in from its far side.
//
// It is the browser's own <dialog>, written in the template of the view that
// holds it, with whatever that view wants inside it:
//
//   <button type="button" class="btn btn-tonal" data-sheet="filters">Filters</button>
//
//   <dialog class="sheet sheet--side" id="filters" aria-labelledby="filters-title">
//     <div class="sheet__scrim" aria-hidden="true" data-sheet="filters"
//       data-sheet-action="close"></div>
//     <div class="sheet__container"> … </div>
//   </dialog>
//
// It is opened as a modal, so the browser draws it over everything else, keeps
// the keyboard's focus inside it, closes the page behind it to the keyboard and
// to assistive technology, closes it on Escape, and gives the focus back to what
// opened it. All of that is the browser's, and how it looks is the stylesheet's
// (scss/03-components/material/_sheet.scss).
//
// One thing the browser does not do without script: open a <dialog> as a modal
// from a press. So the view that holds a sheet composes this trait, broadcasts a
// click on what is marked `data-sheet`, and listens for it:
//
//   props.traits = [MaterialSheetTraits];
//   props.channels = ['CHANNEL_UI'];
//   broadcastEvents()    ['[data-sheet]', 'click']
//   addActionListeners() ['CHANNEL_UI_CLICK_EVENT', 'materialSheet$OnPress']
//
// `data-sheet` names the sheet by its id. A press on what is so marked opens it;
// with `data-sheet-action="close"` beside it, the press closes it.

/** What a press on something marked for a sheet asks for. */
export const SHEET_OPEN = 'open';
export const SHEET_CLOSE = 'close';

export class MaterialSheetTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'materialSheet$';
    super(context, traitPrefix);
  }

  /**
   * What a pressed element asks of a sheet, from what it carries; null where it
   * asks nothing of one. Words in, words out; nothing is looked up here.
   *
   *   { sheet: 'filters' }                        open the sheet `filters`
   *   { sheet: 'filters', sheetAction: 'close' }  close it
   *
   * Any action that is not `close` opens: a mark with nothing beside it is the
   * button that opens the sheet.
   */
  static materialSheet$AskOf({ sheet, sheetAction } = {}) {
    const id = typeof sheet === 'string' ? sheet.trim() : '';

    if (id === '') {
      return null;
    }

    return {
      id,
      action: sheetAction === SHEET_CLOSE ? SHEET_CLOSE : SHEET_OPEN,
    };
  }

  /**
   * A press on something marked for a sheet. Every view hears every press: only
   * one on an element of this view's is taken, and only for a sheet this view
   * holds. It says whether it was one, so that a view with a press listener of
   * its own can call this first and go on where it was not.
   *
   * A sheet that is asked to open while it is open, or to close while it is
   * closed, is left as it is.
   */
  static materialSheet$OnPress(e) {
    const ask = MaterialSheetTraits.materialSheet$AskOf(e.payload);

    if (ask === null || !this.props.el.contains(e.srcElement.el)) {
      return false;
    }

    const sheet = this.props.el.querySelector(`dialog[id="${ask.id}"]`);

    if (sheet === null) {
      return false;
    }

    if (ask.action === SHEET_OPEN && !sheet.open) {
      sheet.showModal();
    } else if (ask.action === SHEET_CLOSE && sheet.open) {
      sheet.close();
    }

    return true;
  }

  /**
   * Closes every sheet of this view's that is open. For a view that stays when
   * the page changes: it listens for the Material channel's dismiss of a move
   * to another page, and closes its sheets on it. A page item needs none of
   * this: it leaves with its page, and its sheets with it.
   *
   *   ['CHANNEL_MATERIAL_DISMISS_EVENT', 'materialSheet$CloseAll']
   */
  static materialSheet$CloseAll() {
    this.props.el.querySelectorAll('dialog.sheet[open]').forEach((sheet) => {
      sheet.close();
    });
  }
}
