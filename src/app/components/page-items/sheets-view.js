import { ChannelPayloadFilter, ViewStream } from 'spyne';
import { MaterialSheetTraits } from 'traits/material/material-sheet-traits.js';

/**
 * A page item that holds sheets. It is the plain view with one thing added: a
 * press on what is marked `data-sheet` opens the sheet of that id, or closes it
 * (traits/material/material-sheet-traits.js). The sheet itself is the browser's
 * own <dialog>, written in the page item's template.
 *
 * A page item asks for it with `viewClass: "SheetsView"`; its template and its
 * data are whatever the page item gives, as for any other.
 */
export class SheetsView extends ViewStream {
  constructor(props = {}) {
    props.traits = [MaterialSheetTraits];
    props.channels = ['CHANNEL_UI'];
    super(props);
  }

  addActionListeners() {
    // Every view hears every press. Only one on something marked for a sheet is
    // taken, and the trait takes only this view's own.
    const forASheet = new ChannelPayloadFilter({
      sheet: (sheet) => sheet !== undefined,
    });

    return [['CHANNEL_UI_CLICK_EVENT', 'materialSheet$OnPress', forASheet]];
  }

  broadcastEvents() {
    return [['[data-sheet]', 'click']];
  }

  onRendered() {}
}
