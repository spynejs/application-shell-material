/**
 * Search: finding a page of the app by the words on it.
 *
 * An app asks for it at the root of its model, with the key `search`:
 *
 *   "search": { "placeholder": "Search the menu" }
 *
 * `true` asks for it with every word left as it is. Every key can be left out:
 *
 *   - `label`: the name of the button that opens it, and of the field.
 *   - `placeholder`: the words in the field while it is empty.
 *   - `closeLabel`: the name of the button that closes it.
 *   - `noResults`: what is said when nothing is found. The words searched for
 *     are put after it.
 *   - `resultsLabel`: the word after the number found, for assistive technology.
 *
 * What is searched is the model the app already has: every page, by its title
 * and by the words on it. Nothing is fetched and nothing is kept on a server. To
 * take search away, remove the key.
 */
export const SEARCH_WORDS = Object.freeze({
  label: 'Search',
  placeholder: 'Search',
  closeLabel: 'Close search',
  noResults: 'Nothing found for',
  resultsLabel: 'found',
});

/** The most pages a search shows. */
export const SEARCH_MOST = 8;

/** About how long the words under a result's title are, in characters. */
export const SEARCH_EXCERPT = 120;

const wordsOf = (value) => (typeof value === 'string' ? value.trim() : '');
const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * The words search uses, where the model asks for search; null where it asks
 * for none. A word the model does not give is the one in SEARCH_WORDS.
 */
export const searchOf = (model) => {
  const asked = model?.search;

  if (asked !== true && !isObject(asked)) {
    return null;
  }

  return Object.fromEntries(
    Object.entries(SEARCH_WORDS).map(([key, word]) => [
      key,
      wordsOf(asked[key]) || word,
    ]),
  );
};

// The keys of a route, outermost first: a page, one of its sub-pages, and one
// of that sub-page's.
const ROUTE_KEYS = ['pageId', 'topicId', 'optionId'];

// Keys of a page item's data whose values are not words a visitor reads: names
// of things, addresses, and how something looks.
const NOT_WORDS = new Set([
  'icon',
  'template',
  'styles',
  'class',
  'href',
  'ctaHref',
  'img',
  'viewClass',
  'tagName',
  'kind',
  'tabGroup',
  'fieldStyle',
  'button',
  'leadingIcon',
  'trailingIcon',
]);

const isWordsKey = (key) => !key.startsWith('attr') && !NOT_WORDS.has(key);

// Text as a visitor reads it: without markup, and with one space between words.
const plain = (text) =>
  text
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Every string in a value, in the order it is written.
const stringsIn = (value) => {
  if (typeof value === 'string') {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(stringsIn);
  }

  if (isObject(value)) {
    return Object.entries(value)
      .filter(([key]) => isWordsKey(key))
      .flatMap(([, inner]) => stringsIn(inner));
  }

  return [];
};

/**
 * Text as it is compared: without capitals and without accents, so that "cafe"
 * finds "Café". It is as long as the text it is made from, character for
 * character, so a place found in one is the same place in the other.
 */
export const searchKey = (text) =>
  Array.from(String(text), (char) => {
    const bare = char
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();

    return bare.length === char.length ? bare : char;
  }).join('');

/**
 * Every page of the app, as search reads it:
 *
 *   { title, texts, attrPageId, attrTopicId, attrHref, titleKey, textKeys }
 *
 * `model` is the app's; it is not changed. `hrefOf` turns route ids into an
 * address the way the app's routes are written. A page's `texts` are its card's
 * line (`meta`), its hero's headline and subheadline, and every piece of words
 * its page items draw, each once and in the order written; what only repeats the
 * title is left out. Its sub-pages are pages of their own, and their words are
 * theirs.
 */
export const searchEntries = (model, hrefOf) => {
  const pagesOf = (list, ids, level) =>
    (Array.isArray(list) ? list : []).filter(isObject).flatMap((page) => {
      const key = ROUTE_KEYS[level];
      const id = wordsOf(page[key]);

      if (key === undefined || id === '') {
        return [];
      }

      const routeIds = { ...ids, [key]: id };
      const title = plain(wordsOf(page.title) || wordsOf(page.hero?.headline));
      const texts = [
        ...new Set(
          [
            page.meta,
            page.hero?.headline,
            page.hero?.subheadline,
            ...stringsIn(
              (Array.isArray(page.pageItems) ? page.pageItems : []).map(
                (item) => item?.props?.data,
              ),
            ),
          ]
            .map((words) => plain(wordsOf(words)))
            .filter((words) => words !== '' && words !== title),
        ),
      ];
      const entry = {
        title,
        texts,
        attrPageId: routeIds.pageId,
        attrTopicId: routeIds.topicId ?? '',
        attrHref: hrefOf(routeIds),
        titleKey: searchKey(title),
        textKeys: texts.map(searchKey),
      };

      return [
        ...(title === '' ? [] : [entry]),
        ...pagesOf(page.content, routeIds, level + 1),
      ];
    });

  return pagesOf(model?.content, {}, 0);
};

// A stretch of some words round the place a word was found, cut at spaces.
const excerptOf = (text, at) => {
  if (text.length <= SEARCH_EXCERPT) {
    return text;
  }

  const lead = Math.round(SEARCH_EXCERPT / 3);
  // The space before the place found, or the place itself where a word that
  // long has none.
  const start = at <= lead ? 0 : text.indexOf(' ', at - lead) + 1;
  const from = start > at ? at : start;
  const reach = from + SEARCH_EXCERPT;
  const cut = text.lastIndexOf(' ', reach);
  const to = reach >= text.length ? text.length : cut > from ? cut : reach;

  return `${from > 0 ? '… ' : ''}${text.slice(from, to)}${to < text.length ? ' …' : ''}`;
};

/**
 * The pages that hold every word searched for, the best first, SEARCH_MOST at
 * most:
 *
 *   { title, excerpt, attrPageId, attrTopicId, attrHref }
 *
 * A page is found when each word is in its title or in its words; a word in a
 * title counts for more than one in the page, and a title that begins with it
 * for more still. Pages that count the same keep the model's order. A search
 * for no words finds nothing.
 *
 * `excerpt` is the first piece of the page's words that holds a word searched
 * for, round the place it was found; or, where the words are in the title alone,
 * the page's first piece of words.
 */
export const searchPages = (entries, query, most = SEARCH_MOST) => {
  const words = searchKey(wordsOf(query)).split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return [];
  }

  const scoreOf = ({ titleKey, textKeys }) =>
    words.reduce((score, word) => {
      if (score === null) {
        return null;
      }

      const inTitle = titleKey.includes(word);

      if (!inTitle && !textKeys.some((textKey) => textKey.includes(word))) {
        return null;
      }

      return score + (inTitle ? (titleKey.startsWith(word) ? 15 : 10) : 1);
    }, 0);

  const excerptFor = ({ texts, textKeys }) => {
    const index = textKeys.findIndex((textKey) =>
      words.some((word) => textKey.includes(word)),
    );

    if (index < 0) {
      return excerptOf(texts[0] ?? '', 0);
    }

    const places = words
      .map((word) => textKeys[index].indexOf(word))
      .filter((at) => at >= 0);

    return excerptOf(texts[index], Math.min(...places));
  };

  return entries
    .map((entry, index) => ({ entry, index, score: scoreOf(entry) }))
    .filter(({ score }) => score !== null)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, most)
    .map(({ entry }) => ({
      title: entry.title,
      excerpt: excerptFor(entry),
      attrPageId: entry.attrPageId,
      attrTopicId: entry.attrTopicId,
      attrHref: entry.attrHref,
    }));
};

/**
 * What is said of a search, from what it found:
 *
 *   { status, attrStatusClass }
 *
 * Nothing searched for: nothing said. Nothing found: `noResults` and the words
 * searched for, which is seen. Something found: the number and `resultsLabel`,
 * which is for assistive technology and is not seen, since the pages are.
 */
export const searchStatus = (query, count, words = SEARCH_WORDS) => {
  const asked = wordsOf(query);
  const base = 'material-search__status';

  if (asked === '') {
    return { status: '', attrStatusClass: `${base} ${base}--unseen` };
  }

  return count === 0
    ? { status: `${words.noResults} “${asked}”`, attrStatusClass: base }
    : {
        status: `${count} ${words.resultsLabel}`,
        attrStatusClass: `${base} ${base}--unseen`,
      };
};
