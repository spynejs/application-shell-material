// inject styles
import './scss/app.scss';

// load spyne
import { SpyneApp, ChannelFetch, SpyneAppProperties } from 'spyne';

// channels
import { ChannelMaterial } from 'channels/channel-material';
import { ChannelMaterialPages } from 'channels/channel-material-pages';
import { ChannelMaterialSearch } from 'channels/channel-material-search';
import { ChannelMenuDrawer } from 'channels/channel-menu-drawer';
import { ChannelApp } from 'channels/channel-app.js';
import { ChannelLocalStorage } from 'channels/channel-local-storage.js';
//plugins

//data fetch
import AppModelURL from 'data/app.model.json';

// initial view
import { AppContainer } from './app/app-container.js';

import pageItemTemplateLookup from 'traits/utils/page-item-template-lookup.js';

const config = {
  // On while you develop (`npm start`), off in a build (`npm run build`).
  // Debug mode checks every view and every channel payload as the app runs
  // and names them in the console, which a visitor's browser should not do.
  debug: process.env.NODE_ENV === 'development',
  storageConfig: {
    storageKey: 'spyneAppStorage',
    analyticsOptions: {},
    theme: 'auto',
    themeDefaults: {
      colorScheme: 'auto',
      enableTransitions: true,
    },
  },

  channels: {
    WINDOW: {
      mediaQueries: {
        showMenuDrawer: `(min-width: 1024px)`,
        // Material's five breakpoints (m3.material.io, Breakpoints). CHANNEL_MATERIAL
        // reads these by name: `material`, then the breakpoint.
        materialCompact: `(width < 600px)`,
        materialMedium: `(600px <= width < 840px)`,
        materialExpanded: `(840px <= width < 1200px)`,
        materialLarge: `(1200px <= width < 1600px)`,
        materialExtraLarge: `(width >= 1600px)`,
      },
      events: [
        'click',
        'mouseover',
        'mouseenter',
        'message',
        'keyup',
        'keydown',
        // Where a press landed, for Material's ripple (MaterialRippleNullView).
        // The window channel knows the pointer events from spyne 0.26.8: on an
        // earlier one it delivers this and warns, at every press, that it does not.
        'pointerdown',
      ],
      customEvents: [{ name: 'spyne_cms_item_connected', buffer: 400 }],

      listenForScroll: true,
      listenForOrientation: true,
      debounceMSTimeForScroll: 50,
    },

    ROUTE: {
      add404s: true,
      routes: {
        routePath: {
          routeName: 'pageId',
          home: '',
          'page-view': {
            routePath: {
              routeName: 'topicId',
              'card-a': 'card-a',
              'card-b': 'card-b',
              'card-c': 'card-c',
              blocks: 'blocks',
              components: 'components',
            },
          },

          about: 'about',
          buttons: 'buttons',
          forms: 'forms',
        },
      },
    },
  },
};

SpyneApp.init(config);

SpyneAppProperties.setProp('pageItemTemplateLookup', pageItemTemplateLookup);
SpyneApp.registerChannel(new ChannelApp());
SpyneApp.registerChannel(new ChannelLocalStorage());
SpyneApp.registerChannel(new ChannelMaterial());
SpyneApp.registerChannel(new ChannelMaterialPages());
SpyneApp.registerChannel(new ChannelMaterialSearch());
SpyneApp.registerChannel(new ChannelMenuDrawer());

const registerCmsChannels = () => {
  const mapFn = SpyneApp.pluginsFn.mapCmsData || ((d) => d);

  SpyneApp.registerChannel(
    new ChannelFetch('CHANNEL_FETCH_MODEL', {
      url: AppModelURL,
      map: mapFn,
    }),
  );
};

if (process.env.NODE_ENV === 'development') {
  import('./dev-tools.js').then(({ devToolsReady }) => {
    devToolsReady.then(registerCmsChannels);
  });
} else {
  // production: no CMS, no delay
  registerCmsChannels();
}

new AppContainer().prependToDom(document.querySelector('body'));
