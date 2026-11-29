import { ChannelPayloadFilter, ViewStream } from 'spyne';
import SearchTmpl from './templates/material-search.tmpl.html';
import { MaterialSearchTraits } from 'traits/material/material-search-traits.js';

// The search view: Material's, a field and under it the pages found as the
// visitor types. It fills a window under 600px, and from there up it stands under
// the app bar. It is the browser's own <dialog>, opened as a modal, so the
// browser keeps the keyboard's focus inside it, closes the page behind it to the
// keyboard and to assistive technology, and gives the focus back to the button
// that opened it.
//
// It is born from a SHOW on the search channel and removes itself on the HIDE.
// It sends nothing: its field, the button that closes it and the room round it
// each say what they are in `data-material-search`, and the channel hears them
// (channels/channel-material-search.js). What is found comes back as RESULTS,
// and each is drawn by a view of its own.
//
// props.data: materialSearchHost$ShapeData.
export class MaterialSearchView extends ViewStream {
  constructor(props = {}) {
    props.tagName = 'dialog';
    props.class = 'material-search';
    props['aria-label'] = props.data.label;
    // What the browser's own closing of it says on the UI channel.
    props.dataset = { materialSearch: 'dialog' };
    props.template = SearchTmpl;
    props.traits = [MaterialSearchTraits];
    props.channels = ['CHANNEL_MATERIAL_SEARCH'];
    super(props);
  }

  addActionListeners() {
    const { searchId } = this.props.data;
    const own = new ChannelPayloadFilter({ searchId });

    return [
      [
        'CHANNEL_MATERIAL_SEARCH_RESULTS_EVENT',
        'materialSearch$OnResults',
        own,
      ],
      ['CHANNEL_MATERIAL_SEARCH_HIDE_EVENT', 'materialSearch$OnHide', own],
    ];
  }

  broadcastEvents() {
    return [
      // The button that closes it, and the room round it.
      ['[data-material-search="close"]', 'click'],
      // The field: every change to what it holds.
      ['[data-material-search="query"]', 'input'],
      // The dialog itself: the browser closes one by ways of its own, such as
      // Escape and a phone's Back.
      ['.material-search', 'close'],
    ];
  }

  onRendered() {
    this.materialSearch$Open();
  }
}
