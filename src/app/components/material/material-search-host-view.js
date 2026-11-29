import { ViewStream } from 'spyne';
import { MaterialSearchHostTraits } from 'traits/material/material-search-host-traits.js';

// Where the app's search view appears: one persistent, empty region. It adds the
// search view when the search channel shows one; the view removes itself when the
// channel hides it. The region takes no room: an open search view is drawn by the
// browser over the whole window, wherever it is in the page.
//
// Anything opens search by being marked for it: an element with
// `data-material-search="open"`, in a view that broadcasts its click
// (channels/channel-material-search.js).
export class MaterialSearchHostView extends ViewStream {
  constructor(props = {}) {
    props.id = 'material-search-host';
    props.traits = [MaterialSearchHostTraits];
    props.channels = ['CHANNEL_MATERIAL_SEARCH'];
    super(props);
  }

  addActionListeners() {
    return [
      ['CHANNEL_MATERIAL_SEARCH_SHOW_EVENT', 'materialSearchHost$OnShow'],
    ];
  }

  broadcastEvents() {
    return [];
  }

  onRendered() {}
}
