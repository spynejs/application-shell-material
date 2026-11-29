import { SpyneTrait, ChannelPayloadFilter } from 'spyne';
import {
  searchEntries,
  searchOf,
  searchPages,
  searchStatus,
} from 'traits/utils/search.js';

export class ChannelMaterialSearchTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'channelMaterialSearch$';
    super(context, traitPrefix);
  }

  static channelMaterialSearch$OnRegistered() {
    // The app's model: what is searched, and whether the app asks for search.
    this.getChannel('CHANNEL_FETCH_MODEL').subscribe(
      this.channelMaterialSearch$OnModel.bind(this),
    );

    // Every element that says it is search's, in `data-material-search`.
    const ownElements = new ChannelPayloadFilter({
      materialSearch: (part) => part !== undefined,
    });

    this.getChannel('CHANNEL_UI', ownElements).subscribe(
      this.channelMaterialSearch$OnElementEvent.bind(this),
    );

    // Escape, and a move to another page: whatever is open is to close.
    const dismissFilter = new ChannelPayloadFilter({
      action: 'CHANNEL_MATERIAL_DISMISS_EVENT',
    });

    this.getChannel('CHANNEL_MATERIAL', dismissFilter).subscribe(
      this.channelMaterialSearch$Hide.bind(this),
    );
  }

  // The model has arrived, or arrived again. The pages are read from it when
  // something is next searched for.
  static channelMaterialSearch$OnModel(e) {
    this.props.model = e.payload;
    this.props.words = searchOf(e.payload);
    this.props.entries = null;
  }

  /**
   * Something of search's was pressed, typed in or closed. The element says
   * which part it is, and the event says what was done to it.
   */
  static channelMaterialSearch$OnElementEvent(e) {
    const { materialSearch: part } = e.payload;
    const { action } = e;

    if (part === 'open' && action === 'CHANNEL_UI_CLICK_EVENT') {
      this.channelMaterialSearch$Show();
    } else if (part === 'query' && action === 'CHANNEL_UI_INPUT_EVENT') {
      this.channelMaterialSearch$Search(e.srcElement.el.value);
    } else if (
      (part === 'close' && action === 'CHANNEL_UI_CLICK_EVENT') ||
      (part === 'dialog' && action === 'CHANNEL_UI_CLOSE_EVENT')
    ) {
      this.channelMaterialSearch$Hide();
    }
  }

  // Opens the search view, where the app asks for search and none is open.
  static channelMaterialSearch$Show() {
    const { words } = this.props;

    if (words === null || this.props.open !== null) {
      return;
    }

    this.props.searchId += 1;
    this.props.open = this.props.searchId;

    const { searchId } = this.props;
    const { label, placeholder, closeLabel } = words;
    const action = 'CHANNEL_MATERIAL_SEARCH_SHOW_EVENT';

    this.sendChannelPayload(action, {
      searchId,
      label,
      placeholder,
      closeLabel,
    });
  }

  /**
   * Searches the app's pages for what the field holds, and says what was found.
   * The pages are in memory, so it is done at every keystroke and nothing waits.
   */
  static channelMaterialSearch$Search(query = '') {
    const { open: searchId, words, model } = this.props;

    if (searchId === null) {
      return;
    }

    this.props.entries ??= searchEntries(model, this.props.hrefOf);
    this.props.resultsId += 1;

    const { resultsId, entries } = this.props;
    const results = searchPages(entries, query);
    const action = 'CHANNEL_MATERIAL_SEARCH_RESULTS_EVENT';

    this.sendChannelPayload(action, {
      searchId,
      resultsId,
      query,
      results,
      ...searchStatus(query, results.length, words),
    });
  }

  // Closes the search view that is open. With none open, nothing is said.
  static channelMaterialSearch$Hide() {
    const { open: searchId } = this.props;

    if (searchId === null) {
      return;
    }

    this.props.open = null;
    this.sendChannelPayload('CHANNEL_MATERIAL_SEARCH_HIDE_EVENT', { searchId });
  }
}
