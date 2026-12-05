import { expect } from 'chai';
import { DomElementTemplate, SpyneApp } from 'spyne';

// The app draws every template through its sanitizer, which takes off an `id`
// or a `name` whose value is also the name of something a document or a form
// has: `name`, `title`, `location`. It keeps a page's markup from standing in
// for the document's own parts, and it says nothing when it does. A field so
// named has lost its label and its error line, or is not among what its form
// sends. What is held here is the rule itself, as it is in the browser the
// tests run in, and that nothing in the template's own model is named so.

before(() => {
  SpyneApp.init({ debug: false });
});

// The sanitizer's rule, in its own words.
const isTaken = (value) =>
  value in document || value in document.createElement('form');

const drawn = (data) => {
  const el = document.createElement('div');

  el.appendChild(
    new DomElementTemplate(
      '<input id="{{attrId}}" name="{{attrName}}" />',
      data,
    ).renderDocFrag(),
  );

  return el.querySelector('input');
};

// Every `attrId` and `attrName` in a model, with where it is.
const namesIn = (node, path = '') => {
  if (Array.isArray(node)) {
    return node.flatMap((entry, i) => namesIn(entry, `${path}/${i}`));
  }

  if (node === null || typeof node !== 'object') {
    return [];
  }

  return Object.entries(node).flatMap(([key, value]) =>
    ['attrId', 'attrName'].includes(key) && typeof value === 'string'
      ? [{ key, value, path }]
      : namesIn(value, `${path}/${key}`),
  );
};

describe("the sanitizer's rule for an id and a name", () => {
  it('should take off a name that a form has', () => {
    const input = drawn({ attrId: 'contact-name', attrName: 'name' });

    expect(input.id).to.eq('contact-name');
    expect(input.hasAttribute('name')).to.eq(false);
  });

  it('should take off an id that a document has', () => {
    ['title', 'location'].forEach((attrId) => {
      const input = drawn({ attrId, attrName: 'fullName' });

      expect(input.hasAttribute('id'), attrId).to.eq(false);
      expect(input.name, attrId).to.eq('fullName');
    });
  });

  it('should leave a word of its own', () => {
    const input = drawn({ attrId: 'contact-name', attrName: 'fullName' });

    expect(input.id).to.eq('contact-name');
    expect(input.name).to.eq('fullName');
  });

  it('should be the rule this file reads the model by', () => {
    ['name', 'title', 'location', 'action', 'role'].forEach((value) => {
      expect(isTaken(value), value).to.eq(true);
    });
    ['fullName', 'email', 'message', 'contact-name'].forEach((value) => {
      expect(isTaken(value), value).to.eq(false);
    });
  });
});

// The reader the model is held to, shown to find a field wherever it sits. The
// app's own model may have many fields or none (a generated site's has the
// fields its pages ask for), so its count is not held to anything.
describe('the reading of a model for its field names', () => {
  it('should find a field at any depth', () => {
    const found = namesIn({
      content: [
        {
          pageItems: [
            { props: { data: { fields: [{ attrId: 'a', attrName: 'b' }] } } },
          ],
        },
        { attrId: 'c' },
      ],
    });

    expect(found.map(({ key, value }) => `${key}=${value}`)).to.deep.eq([
      'attrId=a',
      'attrName=b',
      'attrId=c',
    ]);
  });

  it('should find none where there is none', () => {
    expect(namesIn({ content: [{ title: 'About' }] })).to.deep.eq([]);
  });
});

describe("the template's own model", () => {
  let names;

  before(async () => {
    const response = await fetch('/src/static/data/app.model.json');

    names = namesIn(await response.json());
  });

  it('should name no field what the sanitizer takes off', () => {
    const taken = names
      .filter(({ value }) => isTaken(value))
      .map(({ key, value, path }) => `${key} "${value}" at ${path}`);

    expect(taken).to.deep.eq([]);
  });
});
