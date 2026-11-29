import { Channel } from 'spyne';
import { ChannelMaterialSearchTraits } from 'traits/channel/channel-material-search-traits.js';
import { AppStatusTraits } from 'traits/app/app-status-traits.js';

// Search: Material's search view, over the app's own pages.
//
// It is here only for an app whose model asks for it (`search`, at the model's
// root; traits/utils/search.js). The channel hears the three things a visitor
// does, straight from the elements that say so in `data-material-search`, and
// says what follows:
//
//   in, on CHANNEL_UI, from any view that broadcasts the element's event:
//     a click on   data-material-search="open"    open the search view
//     an input on  data-material-search="query"   search for what the field holds
//     a click on   data-material-search="close"   close it
//     a close of   data-material-search="dialog"  the browser closed it itself
//
//   out:
//     CHANNEL_MATERIAL_SEARCH_SHOW_EVENT     { searchId, label, placeholder,
//                                            closeLabel }
//     CHANNEL_MATERIAL_SEARCH_RESULTS_EVENT  { searchId, resultsId, query,
//                                            results, status, attrStatusClass }
//                                            results: [{ title, excerpt,
//                                            attrPageId, attrTopicId, attrHref }]
//     CHANNEL_MATERIAL_SEARCH_HIDE_EVENT     { searchId }
//
// So anything that should open search is markup: an element with
// `data-material-search="open"`, in a view that broadcasts its click. No view
// sends this channel anything.
//
// One search view is open at a time. It is closed by its own button, by a press
// outside it, by Escape and by a move to another page, which the Material channel
// reports (CHANNEL_MATERIAL_DISMISS_EVENT), and by a press on a result, which is a
// move to that page or, for the page the visitor is on, a close and nothing more.
//
// It keeps a little state: the app's model, read once it has arrived; the pages
// as search reads them, made the first time something is searched for; the words
// the model gives for the view; the number of the search view that is open, if
// one is, and of the latest results. It does not replay: its actions are moments.
export class ChannelMaterialSearch extends Channel {
  constructor(name, props = {}) {
    name = 'CHANNEL_MATERIAL_SEARCH';
    props.traits = [ChannelMaterialSearchTraits];
    super(name, props);
    // The app's model, and the words its `search` key gives. null: the model has
    // not arrived, or asks for no search.
    this.props.model = null;
    this.props.words = null;
    // Every page as search reads it. Made when first needed.
    this.props.entries = null;
    // How a page's route ids are written as an address: the app's own way.
    this.props.hrefOf = AppStatusTraits.appStatus$HrefOf;
    this.props.searchId = 0;
    // The search view that is open: its number. null: none is.
    this.props.open = null;
    this.props.resultsId = 0;
  }

  onRegistered() {
    this.channelMaterialSearch$OnRegistered();
  }

  addRegisteredActions() {
    return [
      'CHANNEL_MATERIAL_SEARCH_SHOW_EVENT',
      'CHANNEL_MATERIAL_SEARCH_RESULTS_EVENT',
      'CHANNEL_MATERIAL_SEARCH_HIDE_EVENT',
    ];
  }
}
