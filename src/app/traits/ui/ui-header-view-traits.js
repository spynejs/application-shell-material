import { SpyneTrait } from 'spyne';
import { NavPrimaryView } from 'components/nav/nav-primary-view.js';
import { NavHeaderHamburgerItem } from 'components/nav/nav-header-hamburger-item.js';
import { MaterialSearchButtonView } from 'components/material/material-search-button-view.js';
import { iconPath } from 'traits/utils/icons.js';

export class UIHeaderViewTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'uiHeader$';

    super(context, traitPrefix);
  }

  static uiHeader$AddNavLinks(navLinks = []) {
    const data = navLinks.filter((o) => o.navLevel === 1);
    this.appendView(new NavPrimaryView({ data }), '.header-content');
  }

  /**
   * The button that opens search, at the end of the bar, in an app whose model
   * asks for search (traits/utils/search.js). An app that asks for none has no
   * button.
   */
  static uiHeader$AddSearchButton(search) {
    if (search === null || search === undefined) {
      return;
    }

    const data = { label: search.label, attrIconPath: iconPath('search') };

    this.appendView(new MaterialSearchButtonView({ data }), '.header-content');
  }

  static uiHeader$OnAppDataEvent(logoTxt = '') {
    this.props.el$('.branding h1 span').el.innerHTML = logoTxt;
  }

  static uiHeader$UIHeaderViewOnAppInitEvent(e) {
    const { initData } = e.payload;
    // The destinations are the top-level links, each with the badge its page
    // asks for (traits/utils/nav-icons.js).
    const { navDestinations, header, search } = initData;
    this.uiHeader$AddNavLinks(navDestinations);
    this.uiHeader$AddSearchButton(search);
    this.uiHeader$OnAppDataEvent(header);
  }

  // The header is a Material top app bar: its surface changes once the page has
  // scrolled under it. The state comes from the Material channel; the look is CSS.
  static uiHeader$OnScrollState(e) {
    const { scrolled } = e.payload;
    this.props.el$.toggleClass('is-scrolled', scrolled);
  }

  static uiHeader$UIHeaderViewOnRendered() {
    this.appendView(new NavHeaderHamburgerItem());
  }
}
