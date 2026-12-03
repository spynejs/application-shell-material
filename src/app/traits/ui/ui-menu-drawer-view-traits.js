import { SpyneTrait } from 'spyne';
import { NavMenuDrawerView } from 'components/nav/nav-menu-drawer-view.js';

export class UIMenuDrawerViewTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'uiMenuDrawer$';
    super(context, traitPrefix);
  }

  static uiMenuDrawer$addContent(e) {
    const data = e.payload.initData.navLinks;
    this.appendView(new NavMenuDrawerView({ data }), '.menu-drawer__panel');
    this.uiMenuDrawer$SetActiveLink(e);
  }

  static uiMenuDrawer$onShowMenuDrawerEvent(e) {
    const { action } = e;
    const showDrawer = action === 'CHANNEL_MENU_DRAWER__SHOW_EVENT';
    this.props.el$.toggleClass('open', showDrawer);

    // Opening moves focus to the first destination (Material's "initial focus").
    if (showDrawer === true) {
      this.props.el$('a.nav').els[0]?.focus();
    }
    this.uiMenuDrawer$SetActiveLink(e);
  }

  static uiMenuDrawer$SetActiveLink(e) {
    const { routeData } = e.payload;
    if (routeData === undefined) {
      return;
    }

    // Every key of the route, so a page above a third level (/work/items)
    // and the pages below it (/work/items/one) each match one link only.
    const { pageId, topicId = '', optionId = '' } = routeData;
    const activeSel = `a.nav[data-page-id='${pageId}'][data-topic-id='${topicId}'][data-option-id='${optionId}']`;
    this.props.el$('a.nav').setActiveItem('selected', activeSel);
  }
}
