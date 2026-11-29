import { SpyneTrait } from 'spyne';
import { MaterialSearchResultsView } from 'components/material/material-search-results-view.js';

export class MaterialSearchTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'materialSearch$';
    super(context, traitPrefix);
  }

  // Opened as a modal: the browser puts it over everything and remembers where
  // the focus was. The focus goes to the field, which is what the view is for,
  // and not to the button before it.
  static materialSearch$Open() {
    this.props.el.showModal();
    this.props.el$('.material-search__input').el.focus();
  }

  // What was found for what the field now holds. This view only adds it; what
  // was found before takes itself away (material-search-results-view.js).
  static materialSearch$OnResults(e) {
    this.appendView(
      new MaterialSearchResultsView({ data: e.payload }),
      '.material-search__results',
    );
  }

  // Hidden: by its button, a press outside it, Escape, or a move to another
  // page. Closing it first is what has the browser give the focus back to where
  // it was; then nothing of the view is left.
  static materialSearch$OnHide() {
    this.props.el.close();
    this.disposeViewStream();
  }
}
