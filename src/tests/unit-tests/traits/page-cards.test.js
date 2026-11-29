import { expect } from 'chai';
import { PageLeaveTraits } from '/src/app/traits/page/page-leave-traits.js';
import { PageReturnTraits } from '/src/app/traits/page/page-return-traits.js';

// A page and its cards, for Material's container transform: the card a move
// began on is marked as the page leaves, and the card that leads to the page
// being left is found as a page is returned to. Most pages have no card. What
// is held here is that such a page is asked nothing by the view's own
// selector, which says so in the console each time it finds none, and that the
// right card is still the one marked or found. The transform itself is held in
// a browser's window.

// A page's element, and what stands in for its view. Its selector counts how
// often it is asked.
const page = (markup = '') => {
  const el = document.createElement('article');
  let asked = 0;

  el.innerHTML = markup;
  document.body.appendChild(el);

  const view = {
    props: {
      el,
      el$: () => {
        asked += 1;

        return { el: null, els: [] };
      },
    },
  };

  view.pageLeave$MarkFollowedCard =
    PageLeaveTraits.pageLeave$MarkFollowedCard.bind(view);
  view.pageReturn$CardFor = PageReturnTraits.pageReturn$CardFor.bind(view);

  return { el, view, asked: () => asked, remove: () => el.remove() };
};

const CARDS = `
  <a class="page-card" data-page-id="page-view" data-topic-id="one">One</a>
  <a class="page-card" data-page-id="page-view" data-topic-id="two">Two</a>
  <a class="plain" data-page-id="page-view" data-topic-id="one">A link</a>
`;

describe('pageLeave$MarkFollowedCard', () => {
  it('should mark the card of this page that was followed', () => {
    const p = page(CARDS);
    const [one, two] = p.el.querySelectorAll('a.page-card');

    p.view.pageLeave$MarkFollowedCard(two);

    expect(two.classList.contains('is-container-origin')).to.eq(true);
    expect(one.classList.contains('is-container-origin')).to.eq(false);
    p.remove();
  });

  it('should not mark a link that is not a card', () => {
    const p = page(CARDS);
    const plain = p.el.querySelector('a.plain');

    p.view.pageLeave$MarkFollowedCard(plain);

    expect(plain.classList.contains('is-container-origin')).to.eq(false);
    p.remove();
  });

  it('should not mark a card of another page', () => {
    const p = page(CARDS);
    const other = page(CARDS);
    const card = other.el.querySelector('a.page-card');

    p.view.pageLeave$MarkFollowedCard(card);

    expect(card.classList.contains('is-container-origin')).to.eq(false);
    p.remove();
    other.remove();
  });

  it('should take a move that began on no link, or on something that is no element', () => {
    const p = page(CARDS);

    [undefined, null, {}, 'a.page-card'].forEach((followed) => {
      expect(() => p.view.pageLeave$MarkFollowedCard(followed)).to.not.throw();
    });
    p.remove();
  });

  it('should not ask the selector of a page for cards', () => {
    const p = page('<a class="plain">A link</a>');

    p.view.pageLeave$MarkFollowedCard(p.el.querySelector('a'));

    expect(p.asked()).to.eq(0);
    p.remove();
  });
});

describe('pageReturn$CardFor', () => {
  it('should find the card that leads to the page being left', () => {
    const p = page(CARDS);
    const card = p.view.pageReturn$CardFor({
      pageId: 'page-view',
      topicId: 'two',
    });

    expect(card.textContent).to.eq('Two');
    p.remove();
  });

  it('should find none where no card leads there, or nothing is said', () => {
    const p = page(CARDS);

    expect(
      p.view.pageReturn$CardFor({ pageId: 'page-view', topicId: 'three' }),
    ).to.eq(undefined);
    expect(p.view.pageReturn$CardFor()).to.eq(undefined);
    p.remove();
  });

  it('should find none on a page with no card, and not ask the selector', () => {
    const p = page('<a class="plain">A link</a>');

    expect(
      p.view.pageReturn$CardFor({ pageId: 'page-view', topicId: 'one' }),
    ).to.eq(undefined);
    expect(p.asked()).to.eq(0);
    p.remove();
  });
});
