import { expect } from 'chai';
import { DomElementTemplate, SpyneApp } from 'spyne';
import CarouselTmpl from '/src/app/components/page-items/templates/carousel.tmpl.html';

// The carousel: a template and the data a model gives it. What is held here is
// what the template draws from that data, through the app's sanitizer. That the
// row then scrolls sideways, and that "Show all" lays it out as a grid, is the
// stylesheet's and is held in a browser's window.

before(() => {
  SpyneApp.init({ debug: false });
});

const render = (data) => {
  const el = document.createElement('div');

  el.appendChild(new DomElementTemplate(CarouselTmpl, data).renderDocFrag());

  return el;
};

const data = {
  title: 'From the bakery',
  attrLabel: 'Photographs from the bakery',
  showAll: 'Show all',
  items: [
    {
      attrImageSrc: 'imgs/loaf.jpg',
      attrImageAlt: 'A sourdough loaf on a board',
      label: 'Sourdough',
    },
    {
      attrImageSrc: 'imgs/bun.jpg',
      attrImageAlt: 'Cinnamon buns in a tray',
      label: 'Buns',
    },
    { attrImageSrc: 'imgs/oven.jpg', attrImageAlt: 'The oven', label: '' },
  ],
};

describe('carousel page item', () => {
  it('should draw an item for each picture, in order, as a list', () => {
    const el = render(data);
    const items = [...el.querySelectorAll('ul.carousel__items > li')];

    expect(items).to.have.lengthOf(3);
    expect(
      items.map((li) => li.querySelector('img').getAttribute('src')),
    ).to.deep.eq(['imgs/loaf.jpg', 'imgs/bun.jpg', 'imgs/oven.jpg']);
  });

  it('should give each picture its description and its words', () => {
    const el = render(data);
    const [first] = el.querySelectorAll('.carousel__item');

    expect(first.querySelector('img').getAttribute('alt')).to.eq(
      'A sourdough loaf on a board',
    );
    expect(first.querySelector('figcaption').textContent.trim()).to.eq(
      'Sourdough',
    );
  });

  it('should leave the words of a picture that has none empty', () => {
    const el = render(data);
    const last = [...el.querySelectorAll('.carousel__label')].at(-1);

    expect(last.textContent).to.eq('');
  });

  it('should draw its heading', () => {
    expect(
      render(data).querySelector('.carousel__title').textContent.trim(),
    ).to.eq('From the bakery');
  });

  it('should make what scrolls reachable by the keyboard, with a role and a name', () => {
    const scroller = render(data).querySelector('.carousel__scroller');

    expect(scroller.getAttribute('tabindex')).to.eq('0');
    expect(scroller.getAttribute('role')).to.eq('region');
    expect(scroller.getAttribute('aria-label')).to.eq(
      'Photographs from the bakery',
    );
  });

  it('should draw "Show all" as a checkbox with its words', () => {
    const chip = render(data).querySelector('label.carousel__show-all');

    expect(chip.classList.contains('chip--filter')).to.eq(true);
    expect(chip.querySelector('input').type).to.eq('checkbox');
    expect(chip.querySelector('input').checked).to.eq(false);
    expect(chip.querySelector('span').textContent.trim()).to.eq('Show all');
  });

  it('should keep the pictures from loading until they are near', () => {
    render(data)
      .querySelectorAll('img')
      .forEach((img) => {
        expect(img.getAttribute('loading')).to.eq('lazy');
      });
  });

  it('should draw no item where the data has none', () => {
    const el = render({ ...data, items: [] });

    expect(el.querySelectorAll('.carousel__item')).to.have.lengthOf(0);
    expect(el.querySelector('.carousel__scroller')).to.not.eq(null);
  });
});
