import { SpyneTrait } from 'spyne';

export class MaterialSnackbarViewTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'materialSnackbarView$';
    super(context, traitPrefix);
  }

  // Its action was pressed. The snackbar does nothing itself: it says so to the
  // channel, which tells the view that asked and hides the snackbar.
  static materialSnackbarView$OnAction() {
    const { snackbarId } = this.props.data;
    const action = 'CHANNEL_MATERIAL_SNACKBAR_ACTION_REQUEST';

    this.sendInfoToChannel('CHANNEL_MATERIAL', { snackbarId }, action);
  }
}
