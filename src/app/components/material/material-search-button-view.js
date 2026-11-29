import { ViewStream } from 'spyne';
import SearchButtonTmpl from './templates/material-search-button.tmpl.html';

// The button that opens search: an icon button at the end of the app bar, there
// only in an app whose model asks for search (traits/utils/search.js).
//
// It does nothing itself. It says what it is for in `data-material-search`, and
// the search channel hears its click (channels/channel-material-search.js). It
// shows no words, so its name is shown as a tooltip
// (material/material-tooltip-host-view.js).
//
// props.data: { label, attrIconPath }.
export class MaterialSearchButtonView extends ViewStream {
  constructor(props = {}) {
    props.id = 'material-search-button';
    props.tagName = 'button';
    props.type = 'button';
    props.class = 'icon-button material-search-button';
    props['aria-label'] = props.data.label;
    props['aria-haspopup'] = 'dialog';
    props.dataset = { materialSearch: 'open', tooltip: 'true' };
    props.template = SearchButtonTmpl;
    super(props);
  }

  addActionListeners() {
    return [];
  }

  broadcastEvents() {
    // The click opens search. The other four are for the tooltip: when the
    // pointer and the focus come and go.
    return [
      ['#material-search-button', 'click'],
      ['#material-search-button', 'pointerenter'],
      ['#material-search-button', 'pointerleave'],
      ['#material-search-button', 'focus'],
      ['#material-search-button', 'blur'],
    ];
  }

  onRendered() {}
}
