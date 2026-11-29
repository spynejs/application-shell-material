import { ViewStream } from 'spyne';

/**
 * A page item that holds something that opens search: Material's search bar, or
 * anything else marked `data-material-search="open"`. It is the plain view with
 * one thing added: it broadcasts a click on what is so marked, which is all the
 * search channel needs to hear (channels/channel-material-search.js).
 *
 * A page item asks for it with `viewClass: "SearchBarView"`. Its template is
 * `search-bar.tmpl.html`, or one of your own that holds such an element. In an
 * app whose model asks for no search, a press on the bar does nothing.
 */
export class SearchBarView extends ViewStream {
  constructor(props = {}) {
    super(props);
  }

  addActionListeners() {
    return [];
  }

  broadcastEvents() {
    return [['[data-material-search="open"]', 'click']];
  }

  onRendered() {}
}
