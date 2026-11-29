import { SpyneTrait } from 'spyne';
import { MaterialSearchView } from 'components/material/material-search-view.js';
import { iconPath } from 'traits/utils/icons.js';

export class MaterialSearchHostTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'materialSearchHost$';
    super(context, traitPrefix);
  }

  /**
   * What the search view's template needs, from what the channel shows: its
   * words, each where the template writes it as an attribute, and the shape of
   * the icon on the button that closes it.
   */
  static materialSearchHost$ShapeData({
    searchId,
    label = '',
    placeholder = '',
    closeLabel = '',
  }) {
    return {
      searchId,
      label,
      attrLabel: label,
      attrPlaceholder: placeholder,
      attrCloseLabel: closeLabel,
      attrCloseIconPath: iconPath('arrow_back'),
    };
  }

  // The region adds the search view and keeps no handle on it; the view's own
  // listener takes it away.
  static materialSearchHost$OnShow(e) {
    const data = MaterialSearchHostTraits.materialSearchHost$ShapeData(
      e.payload,
    );

    this.appendView(new MaterialSearchView({ data }));
  }
}
