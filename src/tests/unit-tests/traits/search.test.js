import { expect } from 'chai';
import {
  SEARCH_EXCERPT,
  SEARCH_MOST,
  SEARCH_WORDS,
  searchEntries,
  searchKey,
  searchOf,
  searchPages,
  searchStatus,
} from '/src/app/traits/utils/search.js';
import { ChannelMaterialSearchTraits } from '/src/app/traits/channel/channel-material-search-traits.js';
import { MaterialSearchHostTraits } from '/src/app/traits/material/material-search-host-traits.js';

// Search finds a page of the app by the words on it. What is held here is what
// it works out: whether an app asks for it, what a page's words are, which pages
// a search finds and in what order, and what the channel says as a visitor
// opens it, types and closes it. That the view then opens and keeps the focus is
// held in a browser, not here.

const hrefOf = ({ pageId, topicId = '' }) =>
  topicId === '' ? `/${pageId}` : `/${pageId}/${topicId}`;

const model = () => ({
  search: { placeholder: 'Search the bakery' },
  content: [
    {
      pageId: 'home',
      title: 'Home',
      hero: { headline: 'Home', subheadline: 'Bread, baked each morning.' },
    },
    {
      pageId: 'menu',
      title: 'Menu',
      meta: 'What we bake.',
      hero: { headline: 'Our menu', subheadline: 'Loaves and pastries.' },
      pageItems: [
        {
          props: {
            template: 'price-list.tmpl.html',
            class: 'price-list',
            styles: '.price-list{color:red}',
            data: {
              title: 'Loaves',
              tabGroup: 'menu',
              icon: 'bakery_dining',
              attrLabel: 'A hidden name',
              button: { variant: 'tonal' },
              items: [
                { name: 'Sourdough', text: 'A <em>slow</em> loaf.' },
                { name: 'Café au lait', text: 'With warm milk.' },
              ],
            },
          },
        },
      ],
      content: [
        {
          pageId: 'menu',
          topicId: 'catering',
          title: 'Catering',
          hero: { headline: 'Catering', subheadline: 'For twenty or more.' },
        },
        { title: 'A card that is no page' },
      ],
    },
    { title: 'No id' },
    null,
  ],
});

describe('searchOf', () => {
  it('should be null where the model asks for no search', () => {
    [{}, { search: false }, { search: 'yes' }, { search: [] }, null].forEach(
      (m) => {
        expect(searchOf(m), JSON.stringify(m)).to.eq(null);
      },
    );
  });

  it('should give every word its own where the model asks with true', () => {
    expect(searchOf({ search: true })).to.deep.eq({ ...SEARCH_WORDS });
  });

  it('should take the words the model gives and keep the rest', () => {
    const words = searchOf({ search: { placeholder: ' Find a loaf ' } });

    expect(words.placeholder).to.eq('Find a loaf');
    expect(words.label).to.eq(SEARCH_WORDS.label);
    expect(words.noResults).to.eq(SEARCH_WORDS.noResults);
  });

  it('should not change the words it starts from', () => {
    searchOf({ search: { label: 'Chercher' } });

    expect(SEARCH_WORDS.label).to.eq('Search');
    expect(Object.isFrozen(SEARCH_WORDS)).to.eq(true);
  });
});

describe('searchKey', () => {
  it('should be without capitals and without accents', () => {
    expect(searchKey('Café Crème')).to.eq('cafe creme');
  });

  it('should be as long as what it is made from, place for place', () => {
    ['Café au lait', 'Ærø Straße', 'İstanbul', 'naïve 👍 ok'].forEach(
      (text) => {
        expect(searchKey(text), text).to.have.lengthOf(text.length);
      },
    );
  });
});

describe('searchEntries', () => {
  const entries = searchEntries(model(), hrefOf);

  it('should hold every page that has an id, and its sub-pages', () => {
    expect(entries.map((e) => [e.attrPageId, e.attrTopicId])).to.deep.eq([
      ['home', ''],
      ['menu', ''],
      ['menu', 'catering'],
    ]);
  });

  it('should give each its address as the routes write it', () => {
    expect(entries.map((e) => e.attrHref)).to.deep.eq([
      '/home',
      '/menu',
      '/menu/catering',
    ]);
  });

  it("should hold a page's words in the order written, each once", () => {
    expect(entries[1].texts).to.deep.eq([
      'What we bake.',
      'Our menu',
      'Loaves and pastries.',
      'Loaves',
      'Sourdough',
      'A slow loaf.',
      'Café au lait',
      'With warm milk.',
    ]);
  });

  it('should leave out what only repeats the title', () => {
    expect(entries[0].texts).to.deep.eq(['Bread, baked each morning.']);
  });

  it('should hold no names, no addresses and no styles', () => {
    const all = entries.flatMap((e) => e.texts).join(' ');

    ['bakery_dining', 'tonal', 'price-list', 'hidden name', 'color'].forEach(
      (word) => {
        expect(all, word).to.not.include(word);
      },
    );
  });

  it("should keep a sub-page's words out of its page's", () => {
    expect(entries[1].texts.join(' ')).to.not.include('twenty');
  });

  it('should leave the model as it was', () => {
    const m = model();
    const before = JSON.stringify(m);

    searchEntries(m, hrefOf);

    expect(JSON.stringify(m)).to.eq(before);
  });

  it('should be empty for a model with no pages', () => {
    expect(searchEntries({}, hrefOf)).to.deep.eq([]);
    expect(searchEntries(null, hrefOf)).to.deep.eq([]);
  });
});

describe('searchPages', () => {
  const entries = searchEntries(model(), hrefOf);
  const found = (query) => searchPages(entries, query);
  const titles = (query) => found(query).map((page) => page.title);

  it('should find nothing for no words', () => {
    expect(found('')).to.deep.eq([]);
    expect(found('   ')).to.deep.eq([]);
    expect(found(undefined)).to.deep.eq([]);
  });

  it('should find a page by a word in its title', () => {
    expect(titles('catering')).to.deep.eq(['Catering']);
  });

  it('should find a page by a word on it', () => {
    expect(titles('sourdough')).to.deep.eq(['Menu']);
  });

  it('should find it whatever the capitals and the accents', () => {
    expect(titles('CAFE')).to.deep.eq(['Menu']);
    expect(titles('café')).to.deep.eq(['Menu']);
  });

  it('should find a page by part of a word', () => {
    expect(titles('sour')).to.deep.eq(['Menu']);
  });

  it('should want every word, in the title or on the page', () => {
    expect(titles('menu sourdough')).to.deep.eq(['Menu']);
    expect(titles('menu twenty')).to.deep.eq([]);
  });

  it('should put a page found by its title before one found by its words', () => {
    const pages = [
      ...entries,
      ...searchEntries(
        {
          content: [
            {
              pageId: 'visit',
              title: 'Visit',
              meta: 'Our menu is on the wall.',
            },
          ],
        },
        hrefOf,
      ),
    ];

    expect(searchPages(pages, 'menu').map((p) => p.title)).to.deep.eq([
      'Menu',
      'Visit',
    ]);
  });

  it('should show the piece of the page that holds the word', () => {
    expect(found('sourdough')[0].excerpt).to.eq('Sourdough');
    expect(found('warm')[0].excerpt).to.eq('With warm milk.');
  });

  it("should show the page's first words where the title alone was found", () => {
    expect(found('catering')[0].excerpt).to.eq('For twenty or more.');
  });

  it('should cut long words to a stretch round the place found', () => {
    const long = `${'before '.repeat(40)}needle ${'after '.repeat(40)}`.trim();
    const [page] = searchPages(
      searchEntries(
        { content: [{ pageId: 'long', title: 'Long', meta: long }] },
        hrefOf,
      ),
      'needle',
    );

    expect(page.excerpt).to.include('needle');
    expect(page.excerpt.startsWith('… ')).to.eq(true);
    expect(page.excerpt.endsWith(' …')).to.eq(true);
    expect(page.excerpt.length).to.be.at.most(SEARCH_EXCERPT + 4);
  });

  it('should give each page what a link to it needs', () => {
    expect(found('catering')[0]).to.deep.eq({
      title: 'Catering',
      excerpt: 'For twenty or more.',
      attrPageId: 'menu',
      attrTopicId: 'catering',
      attrHref: '/menu/catering',
    });
  });

  it('should show no more than the most', () => {
    const many = searchEntries(
      {
        content: Array.from({ length: SEARCH_MOST + 5 }, (_, i) => ({
          pageId: `p${i}`,
          title: `Page ${i}`,
        })),
      },
      hrefOf,
    );

    expect(searchPages(many, 'page')).to.have.lengthOf(SEARCH_MOST);
  });
});

describe('searchStatus', () => {
  it('should say nothing, unseen, where nothing is searched for', () => {
    expect(searchStatus('  ', 0)).to.deep.eq({
      status: '',
      attrStatusClass:
        'material-search__status material-search__status--unseen',
    });
  });

  it('should say, seen, that nothing was found, and for what', () => {
    expect(searchStatus('rye', 0)).to.deep.eq({
      status: 'Nothing found for “rye”',
      attrStatusClass: 'material-search__status',
    });
  });

  it('should say how many were found, unseen', () => {
    const said = searchStatus('rye', 3, {
      ...SEARCH_WORDS,
      resultsLabel: 'pages',
    });

    expect(said.status).to.eq('3 pages');
    expect(said.attrStatusClass).to.include('--unseen');
  });
});

// The channel's methods, on something that stands in for the channel: its state,
// and a note of everything it sends.
const channel = (m = model()) => {
  const sent = [];
  const standIn = {
    props: {
      model: null,
      words: null,
      entries: null,
      hrefOf,
      searchId: 0,
      open: null,
      resultsId: 0,
    },
    sent,
    sendChannelPayload: (action, payload) => sent.push({ action, payload }),
  };

  [
    'channelMaterialSearch$OnModel',
    'channelMaterialSearch$OnElementEvent',
    'channelMaterialSearch$Show',
    'channelMaterialSearch$Search',
    'channelMaterialSearch$Hide',
  ].forEach((method) => {
    standIn[method] = ChannelMaterialSearchTraits[method].bind(standIn);
  });

  if (m !== null) {
    standIn.channelMaterialSearch$OnModel({ payload: m });
  }

  return standIn;
};

const SHOW = 'CHANNEL_MATERIAL_SEARCH_SHOW_EVENT';
const RESULTS = 'CHANNEL_MATERIAL_SEARCH_RESULTS_EVENT';
const HIDE = 'CHANNEL_MATERIAL_SEARCH_HIDE_EVENT';
const CLICK = 'CHANNEL_UI_CLICK_EVENT';
const actionsOf = (c) => c.sent.map(({ action }) => action);
const press = (c, part) =>
  c.channelMaterialSearch$OnElementEvent({
    action: CLICK,
    payload: { materialSearch: part },
  });
const type = (c, value) =>
  c.channelMaterialSearch$OnElementEvent({
    action: 'CHANNEL_UI_INPUT_EVENT',
    payload: { materialSearch: 'query' },
    srcElement: { el: { value } },
  });

describe('search, on its channel', () => {
  it('should show the view, with the words the model gives', () => {
    const c = channel();

    press(c, 'open');

    expect(c.sent).to.deep.eq([
      {
        action: SHOW,
        payload: {
          searchId: 1,
          label: 'Search',
          placeholder: 'Search the bakery',
          closeLabel: 'Close search',
        },
      },
    ]);
  });

  it('should show nothing in an app that asks for no search', () => {
    const c = channel({ content: model().content });

    press(c, 'open');

    expect(c.sent).to.deep.eq([]);
  });

  it('should show nothing before the model has arrived', () => {
    const c = channel(null);

    press(c, 'open');

    expect(c.sent).to.deep.eq([]);
  });

  it('should keep one view open at a time', () => {
    const c = channel();

    press(c, 'open');
    press(c, 'open');

    expect(actionsOf(c)).to.deep.eq([SHOW]);
  });

  it('should say what was found for what the field holds', () => {
    const c = channel();

    press(c, 'open');
    type(c, 'catering');

    const { action, payload } = c.sent[1];

    expect(action).to.eq(RESULTS);
    expect(payload.searchId).to.eq(1);
    expect(payload.resultsId).to.eq(1);
    expect(payload.query).to.eq('catering');
    expect(payload.results.map((r) => r.title)).to.deep.eq(['Catering']);
    expect(payload.status).to.eq('1 found');
  });

  it('should number each of its results, so that an older one knows it is', () => {
    const c = channel();

    press(c, 'open');
    type(c, 'c');
    type(c, 'ca');

    expect(c.sent.slice(1).map((s) => s.payload.resultsId)).to.deep.eq([1, 2]);
  });

  it('should say that nothing was found', () => {
    const c = channel();

    press(c, 'open');
    type(c, 'rye');

    expect(c.sent[1].payload.results).to.deep.eq([]);
    expect(c.sent[1].payload.status).to.eq('Nothing found for “rye”');
  });

  it('should search for nothing while no view is open', () => {
    const c = channel();

    type(c, 'catering');

    expect(c.sent).to.deep.eq([]);
  });

  it('should hide the view on its button and on a press round it', () => {
    const c = channel();

    press(c, 'open');
    press(c, 'close');

    expect(c.sent[1]).to.deep.eq({ action: HIDE, payload: { searchId: 1 } });
    expect(c.props.open).to.eq(null);
  });

  it('should hide it when the browser closes it itself', () => {
    const c = channel();

    press(c, 'open');
    c.channelMaterialSearch$OnElementEvent({
      action: 'CHANNEL_UI_CLOSE_EVENT',
      payload: { materialSearch: 'dialog' },
    });

    expect(actionsOf(c)).to.deep.eq([SHOW, HIDE]);
  });

  it('should hide it once, however many things close it', () => {
    const c = channel();

    press(c, 'open');
    press(c, 'close');
    c.channelMaterialSearch$Hide();
    press(c, 'close');

    expect(actionsOf(c)).to.deep.eq([SHOW, HIDE]);
  });

  it('should open again, with a new number, after it is hidden', () => {
    const c = channel();

    press(c, 'open');
    press(c, 'close');
    press(c, 'open');

    expect(c.sent[2].payload.searchId).to.eq(2);
  });

  it('should take no notice of an event that is not its part', () => {
    const c = channel();

    c.channelMaterialSearch$OnElementEvent({
      action: 'CHANNEL_UI_POINTERENTER_EVENT',
      payload: { materialSearch: 'open' },
    });
    press(c, 'something-else');

    expect(c.sent).to.deep.eq([]);
  });

  it('should read the pages again when the model arrives again', () => {
    const c = channel();

    press(c, 'open');
    type(c, 'catering');
    c.channelMaterialSearch$OnModel({
      payload: { search: true, content: [{ pageId: 'new', title: 'New' }] },
    });
    type(c, 'new');

    expect(c.sent[2].payload.results.map((r) => r.title)).to.deep.eq(['New']);
  });
});

describe('materialSearchHost$ShapeData', () => {
  it('should give the template its words where it writes them', () => {
    const data = MaterialSearchHostTraits.materialSearchHost$ShapeData({
      searchId: 4,
      label: 'Search',
      placeholder: 'Search the bakery',
      closeLabel: 'Close search',
    });

    expect(data.searchId).to.eq(4);
    expect(data.label).to.eq('Search');
    expect(data.attrLabel).to.eq('Search');
    expect(data.attrPlaceholder).to.eq('Search the bakery');
    expect(data.attrCloseLabel).to.eq('Close search');
    expect(data.attrCloseIconPath).to.match(/^m/i);
  });
});
