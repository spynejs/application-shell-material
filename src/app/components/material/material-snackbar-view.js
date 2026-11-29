import { ChannelPayloadFilter, ViewStream } from 'spyne';
import SnackbarTmpl from './templates/material-snackbar.tmpl.html';
import { MaterialSnackbarViewTraits } from 'traits/material/material-snackbar-view-traits.js';

// One snackbar. It is born from a SHOW on the Material channel and removes itself:
// when its time is up or its action was pressed (HIDE), or when a newer snackbar
// is shown, since Material shows one at a time. The channel does not replay, so it
// never hears the SHOW that created it.
//
// Where it has an action, a button at its end, a press on it is said to the
// channel, which tells the view that asked. The snackbar does nothing with it.
//
// props.data: materialSnackbar$ShapeData.
export class MaterialSnackbarView extends ViewStream {
  constructor(props = {}) {
    props.class = 'material-snackbar';
    props.traits = [MaterialSnackbarViewTraits];
    props.channels = ['CHANNEL_UI', 'CHANNEL_MATERIAL'];
    props.template = SnackbarTmpl;
    super(props);
  }

  addActionListeners() {
    // Every view's presses are on the UI channel: only this snackbar's own
    // action is taken. A number read from an element is text.
    const ownAction = new ChannelPayloadFilter({
      snackbarId: String(this.props.data.snackbarId),
    });

    return [
      ['CHANNEL_UI_CLICK_EVENT', 'materialSnackbarView$OnAction', ownAction],
      ['CHANNEL_MATERIAL_SNACKBAR_SHOW_EVENT', 'disposeViewStream'],
      ['CHANNEL_MATERIAL_SNACKBAR_HIDE_EVENT', 'disposeViewStream'],
    ];
  }

  broadcastEvents() {
    // Only where it has an action: most snackbars have nothing to press.
    return this.props.data.action === undefined
      ? []
      : [['.material-snackbar__action', 'click']];
  }

  onRendered() {}
}
