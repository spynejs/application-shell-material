/**
 * Material's badge: a dot, or a short count, on a destination or an icon.
 *
 * A top-level page asks for one on its destination, in the model, with two keys:
 *
 *   { "pageId": "orders", "navBadge": 3, "navBadgeLabel": "3 new orders" }
 *
 *   - `navBadge`: `true` for a dot, which says only that something is new; a
 *     number for a count; or a word of BADGE_LONGEST characters at most.
 *   - `navBadgeLabel`: what the badge means, for assistive technology, which is
 *     told it after the destination's own words. Left out, a count is said as its
 *     number and a dot says nothing: write one for a dot.
 *
 * To take a badge away, remove `navBadge`, or give it `false` or 0.
 */

/** Material: a large badge holds four characters at most. */
export const BADGE_LONGEST = 4;

/** The greatest count shown as itself. Above it the badge reads "999+". */
export const BADGE_MOST = 999;

const wordsOf = (value) => (typeof value === 'string' ? value.trim() : '');

/**
 * What a badge shows, from what was asked: a string, which is empty for a dot;
 * or null where there is no badge.
 *
 * A count that is not above zero is no badge: there is nothing to count. A count
 * above BADGE_MOST is that number and a plus. A word longer than a badge holds is
 * a dot: it still says that something is there, and `navBadgeLabel` says what.
 */
export const badgeValue = (asked) => {
  if (asked === true) {
    return '';
  }

  if (typeof asked === 'number') {
    if (!Number.isFinite(asked) || asked < 1) {
      return null;
    }

    return asked > BADGE_MOST ? `${BADGE_MOST}+` : String(Math.floor(asked));
  }

  const word = wordsOf(asked);

  if (word === '') {
    return null;
  }

  return word.length > BADGE_LONGEST ? '' : word;
};

/**
 * What a template draws a badge from, or undefined where there is none, so that a
 * template's section for it draws nothing:
 *
 *   { value, attrClass, words }
 *
 * `value` is what is seen in it, empty for a dot. `attrClass` is its classes
 * (scss/03-components/material/_badge.scss). `words` is what assistive
 * technology is told after the words of what holds the badge, with the comma
 * that sets it apart, or empty where there is nothing to tell.
 */
export const badgeOf = (asked, label) => {
  const value = badgeValue(asked);

  if (value === null) {
    return undefined;
  }

  const said = wordsOf(label) || value;

  return {
    value,
    attrClass: value === '' ? 'badge' : 'badge badge--large',
    words: said === '' ? '' : `, ${said}`,
  };
};
