import { ChannelPayloadFilter, ViewStream } from 'spyne';
import SearchResultsTmpl from './templates/material-search-results.tmpl.html';

// What one search found: a line that says how it went, and the pages, each a
// link to its page. The search view adds one for every RESULTS on the search
// channel, and each takes itself away when results newer than its own arrive: no
// view compares one list with the next.
//
// A page found is a route link: a press on it changes the route and loads no
// document, and the move closes the search view (the Material channel's
// dismiss).
//
// props.data: a RESULTS payload (channels/channel-material-search.js).
export class MaterialSearchResultsView extends ViewStream {
  constructor(props = {}) {
    props.class = 'material-search__found';
    props.template = SearchResultsTmpl;
    props.channels = ['CHANNEL_MATERIAL_SEARCH'];
    super(props);
  }

  addActionListeners() {
    const { resultsId } = this.props.data;
    const newer = new ChannelPayloadFilter({
      resultsId: (id) => id !== resultsId,
    });

    return [
      ['CHANNEL_MATERIAL_SEARCH_RESULTS_EVENT', 'disposeViewStream', newer],
    ];
  }

  broadcastEvents() {
    // Only where something was found: with nothing found there is no link for
    // the route to hear.
    return this.props.data.results.length > 0
      ? [['a.material-search__result', 'click']]
      : [];
  }

  onRendered() {}
}
