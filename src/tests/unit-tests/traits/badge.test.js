import { expect } from 'chai';
import {
  BADGE_LONGEST,
  BADGE_MOST,
  badgeOf,
  badgeValue,
} from '/src/app/traits/utils/badge.js';
import { navDestinations } from '/src/app/traits/utils/nav-icons.js';

describe('badgeValue', () => {
  it('should be a dot, which shows nothing, for true', () => {
    expect(badgeValue(true)).to.eq('');
  });

  it('should show a count as its number', () => {
    expect(badgeValue(3)).to.eq('3');
    expect(badgeValue(BADGE_MOST)).to.eq(String(BADGE_MOST));
  });

  it('should show a count that is not whole as the whole number under it', () => {
    expect(badgeValue(2.7)).to.eq('2');
  });

  it('should show a count above the greatest as that number and a plus', () => {
    expect(badgeValue(BADGE_MOST + 1)).to.eq(`${BADGE_MOST}+`);
    expect(badgeValue(50000)).to.have.lengthOf(BADGE_LONGEST);
  });

  it('should be no badge for a count with nothing to count', () => {
    [0, -1, 0.4, NaN, Infinity].forEach((count) => {
      expect(badgeValue(count), String(count)).to.eq(null);
    });
  });

  it('should show a short word, without the spaces round it', () => {
    expect(badgeValue(' New ')).to.eq('New');
    expect(badgeValue('Sale')).to.eq('Sale');
  });

  it('should be a dot for a word longer than a badge holds', () => {
    expect(badgeValue('Sold out')).to.eq('');
  });

  it('should be no badge where none is asked for', () => {
    [undefined, null, false, '', '   ', {}, []].forEach((asked) => {
      expect(badgeValue(asked), JSON.stringify(asked)).to.eq(null);
    });
  });
});

describe('badgeOf', () => {
  it('should be nothing where there is no badge, so a section draws nothing', () => {
    expect(badgeOf(undefined)).to.eq(undefined);
    expect(badgeOf(0, 'nothing new')).to.eq(undefined);
  });

  it('should draw a dot as the small badge', () => {
    expect(badgeOf(true)).to.deep.eq({
      value: '',
      attrClass: 'badge',
      words: '',
    });
  });

  it('should draw a count as the large badge, and say the count', () => {
    expect(badgeOf(3)).to.deep.eq({
      value: '3',
      attrClass: 'badge badge--large',
      words: ', 3',
    });
  });

  it('should say the words given for it in place of the count', () => {
    expect(badgeOf(3, ' 3 new orders ').words).to.eq(', 3 new orders');
    expect(badgeOf(true, 'something new').words).to.eq(', something new');
  });

  it('should say what a word too long to show was', () => {
    const badge = badgeOf('Sold out', 'sold out');

    expect(badge.attrClass).to.eq('badge');
    expect(badge.words).to.eq(', sold out');
  });
});

describe('navDestinations, with badges', () => {
  const links = [
    { pageId: 'home', title: 'HOME', navLevel: 1 },
    { pageId: 'orders', title: 'ORDERS', navLevel: 1 },
    { pageId: 'news', title: 'NEWS', navLevel: 1 },
    { pageId: 'orders', topicId: 'old', title: 'OLD', navLevel: 2 },
  ];
  const pages = [
    { pageId: 'home' },
    { pageId: 'orders', navBadge: 12, navBadgeLabel: '12 new orders' },
    { pageId: 'news', navBadge: true },
  ];

  it('should give a destination the badge its page asks for', () => {
    const [, orders, news] = navDestinations(links, pages);

    expect(orders.badge).to.deep.eq({
      value: '12',
      attrClass: 'badge badge--large',
      words: ', 12 new orders',
    });
    expect(news.badge.attrClass).to.eq('badge');
  });

  it('should give a destination whose page asks for none no badge key', () => {
    const [home] = navDestinations(links, pages);

    expect(home).to.not.have.property('badge');
  });

  it('should leave the links and the pages as they were', () => {
    const before = JSON.stringify([links, pages]);

    navDestinations(links, pages);

    expect(JSON.stringify([links, pages])).to.eq(before);
  });
});
