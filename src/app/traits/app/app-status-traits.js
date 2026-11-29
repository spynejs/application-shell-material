import {
  SpyneTrait,
  ChannelPayloadFilter,
  SpyneAppProperties,
  safeClone,
} from 'spyne';
import { routeCallsToAction } from 'traits/utils/call-to-action-routes.js';
import { navDestinations } from 'traits/utils/nav-icons.js';
import { fabOf } from 'traits/utils/fab.js';
import { footerLinksOf } from 'traits/utils/footer-links.js';
import { searchOf } from 'traits/utils/search.js';

export class AppStatusTraits extends SpyneTrait {
  constructor(context) {
    let traitPrefix = 'appStatus$';
    super(context, traitPrefix);
  }

  static appStatus$GetChannels() {
    this.mergeChannels(['CHANNEL_ROUTE', 'CHANNEL_FETCH_MODEL']).subscribe(
      this.appStatus$OnDataReturned.bind(this),
    );

    const routePayloadFilter = new ChannelPayloadFilter({
      action: 'CHANNEL_ROUTE_CHANGE_EVENT',
    });

    this.getChannel('CHANNEL_ROUTE', routePayloadFilter).subscribe(
      this.appStatus$OnRouteEvent.bind(this),
    );
  }

  static appStatus$OnDataReturned(e) {
    this.props.data = e['CHANNEL_FETCH_MODEL'].payload;
    this.props.uiText = this.props.data?.text;

    const { navLinks, isDeepLink, routeData } = e['CHANNEL_ROUTE'].payload;
    const { footer, header, skipLink } = e['CHANNEL_FETCH_MODEL'].payload.text;
    // Optional authored node ({ label, attrHref }) crediting the image source.
    // Passed through as-is; absent means the footer renders no credit.
    const { photoCredit } = e['CHANNEL_FETCH_MODEL'].payload;
    this.props.initData = {
      navLinks,
      // The top-level links as a navigation bar or rail shows them: each with
      // the label and the icon its page has in the model.
      navDestinations: navDestinations(navLinks, this.props.data?.content),
      // The app's floating action button, where its model asks for one: what
      // it says and the page it leads to. null where it asks for none.
      fab: fabOf(this.props.data, AppStatusTraits.appStatus$HrefOf),
      // The footer's links, where the model asks for any: columns of them, and
      // a row for the site's pages elsewhere. null where it asks for none.
      footerLinks: footerLinksOf(
        this.props.data,
        AppStatusTraits.appStatus$HrefOf,
      ),
      // The words search uses, where the model asks for search: the header then
      // has the button that opens it. null where it asks for none.
      search: searchOf(this.props.data),
      // The words of the link that skips to the content, where the model gives
      // any; the link has words of its own.
      skipLink,
      isDeepLink,
      routeData,
      footer,
      header,
      photoCredit,
    };

    try {
      this.appStatus$SendDataEvent(routeData, true);
    } catch (e) {
      console.log('ERROR FOR ROUTE', e);
    }
  }

  static appStatus$OnRouteEvent(e) {
    const { routeData } = e.payload;
    this.appStatus$SendDataEvent(routeData);
  }

  /**
   * Emits application-level state derived from routing.
   *
   * This is the semantic gateway between routing and app behavior.
   * It determines whether content resolution should occur and
   * publishes explicit status flags for downstream consumers.
   */
  static appStatus$SendDataEvent(routeData, isInitialData = false) {
    const { initData } = this.props;

    /**
     * If any route key is '404', the route is semantically invalid.
     * Content resolution must not be attempted.
     */
    const is404Route = Object.values(routeData).includes('404');

    /**
     * Resolve content only for valid routes.
     * If resolution fails, fall back to route-only state.
     */
    const pageData = is404Route
      ? routeData
      : (this.appStatus$GetCurrentPageData(routeData) ?? routeData);

    /**
     * Select the appropriate app status event.
     */
    const action = isInitialData
      ? 'CHANNEL_APP_INIT_EVENT'
      : 'CHANNEL_APP_PAGE_DATA_EVENT';

    /**
     * Normalize payload and attach explicit state flags.
     */
    const payload = safeClone(pageData);
    payload.initData = initData;
    payload.is404 = is404Route;

    /**
     * Every call to action of the page is given somewhere to go: one that
     * names no page of the app leads to the contact page
     * (traits/utils/call-to-action-routes.js). Done here, on this copy, so
     * that every view receives data it can render as it is.
     */
    this.appStatus$RouteCallsToAction(payload);

    this.sendChannelPayload(action, payload);
  }

  /**
   * The address the framework writes for route ids, from the site's root: for
   * routes written as paths it gives `about`, which a browser would read from
   * the page it is on. (A click on a route link does not use it; a new tab
   * would.)
   */
  static appStatus$HrefOf(routeIds) {
    const href = SpyneAppProperties.getHrefFromData(routeIds);

    return /^[/?#]/.test(href) ? href : `/${href}`;
  }

  static appStatus$RouteCallsToAction(pageData, model = this.props.data) {
    return routeCallsToAction(
      pageData,
      model,
      AppStatusTraits.appStatus$HrefOf,
    );
  }

  /**
   * Progressively narrows the application content tree by route
   * identifiers, in key order. Resolution stops at the first
   * constraint that cannot be satisfied.
   *
   * Returns the matched content node, or null when any constraint
   * fails — the caller decides the fallback (e.g. route-only state
   * for 404s, empty pages, or deferred content).
   */
  static appStatus$GetCurrentPageData(
    routeData,
    data = this.props.data,
    keys = ['pageId', 'topicId', 'optionId'],
  ) {
    const constraints = keys
      .map((key) => [key, routeData[key]])
      .filter(([, value]) => value != null && value !== '');

    let node = data;
    for (const [key, value] of constraints) {
      node = node?.content?.find((child) => child[key] === value) ?? null;
      if (node === null) break;
    }
    return node;
  }
}
