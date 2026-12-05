# AGENTS.md — application-shell

This is a SpyneJS application. **Before writing or modifying any SpyneJS code in this repo, read `node_modules/@spynejs/grammar/AGENTS.md`** — it is the working contract for the SpyneJS Grammar installed with this project (`@spynejs/grammar`, stackVersion v50-r12): the fetch discipline, the ambient rules, and the task-recognition table that routes a task to the cards and records that govern it. The Grammar itself lives under `node_modules/@spynejs/grammar/grammar/` — `trees.md` routes a task, `cards/` are the operations, `records/` are the constructions, `01-mental-model.md` is what kind of thing everything is; `manifest.json` at the package root is the machine-readable index.

If `node_modules/@spynejs/grammar` is missing, run `npm install` first — the Grammar is a declared devDependency, and SpyneJS code should not be authored without it.

## This repo specifically

- All page content lives in `src/static/data/app.model.json`; the route tree lives in `config.channels.ROUTE` in `src/index.js`. Adding a page is a data edit (see the Grammar's `author-app-model-node` card), not a new view class.
- `npm start` — dev server; `npm test` — web-test-runner suite; `npm run build` — production build; `npm run build:static` — the build to deploy (see Deploying).
- `debug` in `src/index.js` follows the build: on under `npm start`, off in `npm run build`, and the CMS and the console load the same way. The framework's warnings are written only while debug is on, so read them under `npm start`, not in a build.

## Deploying

A reader that does not run JavaScript (a search engine's first pass, a link preview, an agent's fetch) must be given each page's own HTML. `npm run build` alone gives every address the same file. So build a site for deployment with the static build:

- `npm run build:static` builds the app and then writes, into `dist/`, one `index.html` per page with that page's own title, description, canonical address and text, and from the same pass a Markdown file per page, `llms.txt`, `llms-full.txt`, `sitemap.xml` and `robots.txt`. It runs the built app in Node; it starts no browser and downloads none.
- Before it will run, set the site's public address in `src/static/data/app.model.json`: `"site": { "url": "https://example.com", "image": "/assets/static/imgs/og-placeholder.png" }`. `site.url` is required and the build stops without it. `site.image` is the picture a shared link shows (an address, or a path under the site). It starts as the template's placeholder, a plain picture with no words: put the site's own in `src/static/imgs/` (1200 by 630 is the size a preview asks for) and name it here. Never leave it empty.
- A page's title is its `title` in the model, written as "title | the site's title"; the home page has the site's title alone. The site's title and description are the `<title>` and the description in `src/index.tmpl.html`. A page's node may carry a `description` of its own; one without it gets the site's. Do not write a description the person did not give you or that the page's own words do not say.
- **Rebuild whenever content changes.** The pages' files are written at build time. After any edit to `app.model.json`, a template or a view, run `npm run build:static` again before deploying.
- The host must serve a page's own file where there is one and `index.html` where there is not. `HOSTING.md` has the rule and a prompt to give a hosting tool.

The build prints a report, saved as `static-report.json` at the project's root (it is not part of the site, and `.gitignore` names it): each route, what was written, and what could not be, with the reason. Read it after every run.

- If every route is complete, you are done. Say nothing of the full build.
- If routes are incomplete, the report's last line counts them and names `npm run build:static:full`, which draws those routes in a real browser. Tell the person which routes are incomplete and why, as the report says it, and ask once whether to run the full build. It needs `playwright-core`, which is deliberately not in `package.json`: the command is `npm install --no-save playwright-core` (about 14 MB), and it drives Chrome or Edge already on the machine, so no browser is downloaded and `package.json` does not change.
- Never install `playwright-core` or run `build:static:full` without a yes. After a no, do not ask again until the report's incomplete routes change.

## Material Design

This app is on the Material template: Material Design 3 for the SpyneJS Application Shell. Material Design is an open-source design system created by Google; the template is an independent implementation of it, not affiliated with or endorsed by Google, and an app made from it should not say otherwise. All of it is already in this repo, written as SpyneJS code. A component here is not something to import: it is plain markup with classes, drawn from `src/static/data/app.model.json`. This section says what there is and how to ask for it; the Grammar says how the code is written.

### What the template has

| Thing | How an app gets it | Where it is made |
|---|---|---|
| Button | a `button` key beside a call to action's `ctaText` (below) | `src/app/traits/utils/material-button-options.js` |
| Button group | an element of the class `button-group` that holds radio buttons, for one choice of several, or checkboxes, for several things each on or off, each in a `<label class="button-group__button">` (below, "In a view"). It is Material's connected button group, which has taken the place of the segmented button | `src/scss/03-components/material/_button-group.scss` |
| Card | a page's sub-pages are drawn as cards; a card has no keys of its own | `src/app/components/page-items/cards-container-view.js` |
| Text field | an entry of the contact form's `formFields` (below); anywhere else, any `<input>` or `<textarea>` in a template. It is Material's outlined field, or the filled one where what holds it says so; a date or a time is a text field of that type; it can have supporting text and an icon at its start or its end | `src/app/traits/form/form-contact-us-traits.js`, `src/scss/03-components/material/_text-fields.scss`, `_filled-text-field.scss`, `_field-extras.scss` |
| Select | in the contact form, an entry of `formFields` with `kind: "select"` (below); anywhere else, the browser's own `<select>` in a template. The field is Material's; the list that opens is the device's own | `src/scss/03-components/material/_select.scss` |
| Date field, date picker | in the contact form, an entry of `formFields` with `kind: "date-picker"` (below): a field that shows a date, with Material's calendar to choose it from. In a view of your own, the view `MaterialDateFieldView` put where the field's control goes (below, "In a view"). A date typed into the browser's own date field is a text field with `attrType: "date"`, as before | `src/app/components/material/material-date-field-view.js`, `src/app/traits/material/material-date-field-traits.js`, `src/app/traits/utils/calendar.js`, `src/scss/03-components/material/_date-picker.scss` |
| Slider | in the contact form, an entry of `formFields` with `kind: "slider"` (below); anywhere else, the browser's own `<input type="range">` in a view that says where its handle is (below, "In a view") | `src/scss/03-components/material/_slider.scss`, `src/app/traits/material/material-slider-traits.js`, `src/app/components/page-items/sliders-view.js` |
| Icon button | the class `icon-button` on a `<button>` or an `<a>` that holds one icon and no words, with `icon-button--filled`, `icon-button--tonal` or `icon-button--outlined` for the three other styles (below, "In a view") | `src/scss/03-components/material/_icon-button.scss` |
| Chips | `chip` on a `<button>` or an `<a>` for an assist chip, which does one thing; `chip chip--filter` on a `<label>` that holds a checkbox for a filter chip, which is on or off; `chips` on what holds a set (below, "In a view") | `src/scss/03-components/material/_chips.scss` |
| Progress | the browser's own `<progress>` for a line, with a `value` or with none; the class `progress-circular` on an element with `role="progressbar"` for a ring (below, "In a view"). Nothing in the app shows one by itself | `src/scss/03-components/material/_progress.scss` |
| Accordion | a page item drawn from `faq-accordion.tmpl.html` (below): a FAQ whose rows open; anywhere else, the browser's own `<details>` in an element of the class `accordion` | `src/app/components/page-items/templates/faq-accordion.tmpl.html`, `src/scss/03-components/material/_accordion.scss` |
| Table | a page item drawn from `table.tmpl.html` (below); anywhere else, a `<table class="table">` in an element of the class `table-scroll` | `src/app/components/page-items/templates/table.tmpl.html`, `src/scss/03-components/material/_table.scss` |
| Carousel | a page item drawn from `carousel.tmpl.html` (below): a row of pictures that scrolls sideways and comes to rest on each, with a chip that shows them all at once | `src/app/components/page-items/templates/carousel.tmpl.html`, `src/scss/03-components/material/_carousel.scss` |
| Dialog | a view sends `CHANNEL_MATERIAL_DIALOG_REQUEST` with a headline, a text and the words of one or two buttons, and hears the answer on `CHANNEL_MATERIAL_DIALOG_ANSWER_EVENT` (below, "In a view"). It is the browser's own `<dialog>`: the focus stays inside it and the page behind is closed | `src/app/components/material/material-dialog-host-view.js`, `src/app/components/material/material-dialog-view.js`, `src/scss/03-components/material/_dialog.scss` |
| Menu | an element of the class `menu` with the attribute `popover`, and a button that names it in `popovertarget` (below, "In a view"). It is the browser's own popover; the view that holds it says where it stands | `src/app/traits/material/material-menu-traits.js`, `src/scss/03-components/material/_menu.scss` |
| Sheet | a `<dialog>` of the class `sheet`, with `sheet--bottom` or `sheet--side`, written in the template of the view that holds it, and anything marked `data-sheet` to open it (below, "In a view"). It is the browser's own `<dialog>`, opened as a modal: the focus stays inside it and the page behind is closed. A page item that holds one asks for `"viewClass": "SheetsView"` | `src/app/traits/material/material-sheet-traits.js`, `src/app/components/page-items/sheets-view.js`, `src/scss/03-components/material/_sheet.scss` |
| Checkbox, radio button, switch | in the contact form, an entry of `formFields` with a `kind` (below); anywhere else, the browser's own control written in a template (below, "In a view"). The control's type is what draws it: no class asks for Material's | `src/scss/03-components/material/_checkbox.scss`, `_radio.scss`, `_switch.scss`, and `_selection.scss` for a control's row and a set |
| List, divider | a page item drawn from `timetable.tmpl.html` or `price-list.tmpl.html`: each of its `rows` or `items` is a list item; no keys of its own | `src/scss/03-components/material/_list.scss` |
| Tabs | lists of one kind (price lists, or timetables) that are next to each other on a page and give the same `tabGroup` (below): a row of tabs over them, and one list shown at a time | `src/app/components/page-items/tabs-view.js`, `src/app/traits/utils/tab-sets.js`, `src/scss/03-components/material/_tabs.scss` |
| Icon | an `icon` key beside an item's words, in a page item drawn from `icon-grid.tmpl.html` (below) | `src/app/traits/utils/icon-shapes.js`, `src/scss/03-components/material/_icon.scss` |
| Snackbar | a view sends `CHANNEL_MATERIAL_SNACKBAR_REQUEST` with `{ message }`. With `actionLabel` and `name` beside the message it has one action, such as "Undo", and the view hears the press on `CHANNEL_MATERIAL_SNACKBAR_ACTION_EVENT` (below, "In a view") | `src/app/components/material/material-snackbar-host-view.js`, `src/app/components/material/material-snackbar-view.js`, `src/scss/03-components/material/_snackbar.scss` |
| FAB | the key `fab` at the root of the model (below): one floating action button, at the bottom of every page once the page is scrolled, leading to the app's contact page | `src/app/components/material/material-fab-host-view.js`, `src/app/traits/utils/fab.js`, `src/scss/03-components/material/_fab.scss` |
| Tooltip | a control that shows no words asks for one in its markup, with `data-tooltip="true"` beside its `aria-label` (below): the label is shown under the control, to a pointer that rests on it and to the keyboard's focus; the menu button and the light and dark switch have one | `src/app/components/material/material-tooltip-host-view.js`, `src/app/traits/material/material-tooltip-traits.js`, `src/scss/03-components/material/_tooltip.scss` |
| Badge | a dot or a short count on a destination: a top-level page asks with `navBadge` and `navBadgeLabel` (below). On an icon anywhere else, the class `badge` on a `<span>` beside the icon, the two in an element of the class `badged` (below, "In a view") | `src/app/traits/utils/badge.js`, `src/scss/03-components/material/_badge.scss` |
| Search | the key `search` at the root of the model (below): a button at the end of the app bar opens Material's search view, which finds a page of the app by the words on it, as they are typed. A search bar in a page is a page item drawn from `search-bar.tmpl.html` with `"viewClass": "SearchBarView"` (below) | `src/app/traits/utils/search.js`, `src/app/channels/channel-material-search.js`, `src/app/components/material/material-search-view.js`, `src/app/components/page-items/search-bar-view.js`, `src/scss/03-components/material/_search.scss` |
| Top app bar | it is the app's header; its title is the model's `text.header`; under 840px it holds the menu button, the title and the light and dark switch | `src/app/components/ui-elements/ui-header-view.js` |
| Navigation drawer | its links are the routes in `src/index.js`; it is there in a window under 840px | `src/app/components/ui-elements/ui-menu-drawer-view.js` |
| Navigation bar | its destinations are the top-level routes in `src/index.js`; it is there in a window under 600px, for an app with three to five of them; a top-level page gives its destination an icon and a label with `navIcon` and `navLabel` (below) | `src/app/components/nav/nav-destinations-view.js`, `src/scss/03-components/material/_navigation-bar.scss` |
| Navigation rail | the same destinations, down the leading edge of a window from 600 to 839px, for an app with three to seven of them; it has no keys of its own | `src/app/components/nav/nav-destinations-view.js`, `src/scss/03-components/material/_navigation-rail.scss` |
| Footer | it is the app's footer; its one line of words is the model's `text.footer`. The key `footer` at the root of the model (below) puts links over that line: columns of them, each under a title, and one row for the site's pages elsewhere | `src/app/components/ui-elements/ui-footer-links-view.js`, `src/app/traits/utils/footer-links.js`, `src/scss/03-components/material/_footer-links.scss` |
| Skip link | every app has it; nothing asks for it. It is the first thing the keyboard reaches and is not seen until then; a press on it gives the focus to the page's content. Its words are the model's `text.skipLink` (below) | `src/app/components/ui-elements/ui-skip-link-view.js`, `src/app/components/stage-container.js`, `src/scss/03-components/material/_skip-link.scss` |
| Page transitions | named from the route: `top-level`, `forward`, `backward`, `container-transform` | `src/app/traits/channel/channel-material-traits.js` |
| Ripple, reduced motion, breakpoints | every app has them; nothing asks for them | `src/app/traits/material/material-ripple-traits.js`, `src/scss/03-components/material/_motion.scss` |

Colour, type, shape, elevation and motion are the Material Design tokens, as custom properties that start `--md-sys-`, such as `--md-sys-color-primary` and `--md-sys-shape-corner-medium`. A model does not choose them; a style reads them. The Material styles are in `src/scss/03-components/material/`.

### The keys a model writes

A call to action takes a `button` key for its button's look. Every key of it can be left out, and so can `button`:

| Key of `button` | Values | Left out |
|---|---|---|
| `variant` | `filled`, `tonal`, `outlined`, `elevated`, `text` | `filled` |
| `size` | `xs`, `sm`, `md`, `lg`, `xl` | `sm` |
| `shape` | `round`, `square` | `round` |

```json
{ "ctaText": "Order ahead", "attrCtaHref": "/order", "button": { "variant": "tonal", "size": "md" } }
```

It is read in a page's `hero`, in a call-to-action banner, in each row of a split feature, and in the contact form's data, beside `formFields`. Write only what is not a default.

An entry of the contact form's `formFields` is a text field, or with a `kind` it is another control. It takes five keys that say which control it is and what state it starts in, and every one can be left out:

| Key of an entry | Value | Left out |
|---|---|---|
| `kind` | `checkbox`, `switch`, `radio`, `select`, `slider` or `date-picker` | a text field |
| `attrRequired` | `true`: the field must be filled in, the checkbox ticked, one of the set or of the select chosen | it need not be. A switch and a slider are never required: off is an answer, and so is any place along a slider |
| `attrDisabled` | `true`: shown, but not to be used | it can be used |
| `multiline` | `true`: a text field of several lines, a `<textarea>` | one line |
| `attrChecked` | `true`: a checkbox or a switch that starts on | it starts off. A checkbox that must be ticked always starts off |

```json
{ "kind": "checkbox", "attrId": "contact-copy", "label": "Send me a copy", "attrName": "copy" }
```

A `radio` is a set of radio buttons under the entry's `label`, one for each entry of its `options`. A `select` takes `options` the same way, and draws one field with the list the device opens for it; its first option is an empty one, so that nothing is chosen until the visitor chooses. An option has a `label` and an `attrValue`, and the one that starts chosen has `attrChecked`:

```json
{ "kind": "radio", "attrId": "contact-reason", "label": "What is it about?", "attrName": "reason", "attrRequired": true, "options": [{ "label": "A booking", "attrValue": "booking" }, { "label": "A question", "attrValue": "question" }] }
```

Other keys an entry takes, by what it is:

| Other key | On | Value |
|---|---|---|
| `attrType` | a text field | the input's type. `date`, `time`, `datetime-local`, `month` or `week` makes it a date or a time, with the browser's own picker |
| `supportingText` | a text field or a select | a line of words under the field. It gives way to the error line |
| `leadingIcon`, `trailingIcon` | a text field or a select | a name in `src/app/traits/utils/icon-shapes.js`: an icon at the field's start, or at its end. Not on a date or a time, where the browser draws its own at the end |
| `attrMin`, `attrMax`, `attrStep`, `attrValue` | a slider | its two ends, its step and where it starts. Left out: 0, 100, 1 and the middle |
| `attrValue`, `attrMin`, `attrMax` | a date picker | the date it starts with, and the earliest and the latest day that can be chosen, each written `2026-11-29`. Left out: no date, and any day |
| `attrPlaceholder` | a date picker | the words in the field while no date is chosen. Left out: "Choose a date" |

```json
{ "kind": "select", "attrId": "contact-heard", "label": "How did you hear of us?", "attrName": "heard", "options": [{ "label": "From a friend", "attrValue": "friend" }, { "label": "A search", "attrValue": "search" }] }
```

```json
{ "kind": "slider", "attrId": "contact-party", "label": "How many are coming?", "attrName": "party", "attrMin": 1, "attrMax": 12, "attrValue": 2 }
```

```json
{ "kind": "date-picker", "attrId": "contact-visit", "label": "When would you like to come?", "attrName": "visit", "attrMin": "2026-12-01", "attrRequired": true }
```

A date picker is a field that shows the date in words, "Dec 24, 2026", in the visitor's language, with a button at its end that opens Material's calendar under it: the month and the year in two selects, two arrows for a month back and a month on, and the month's days, with today marked. A press on a day chooses it and closes the calendar; "Clear" empties the field. With no date chosen the calendar opens on this month, or, where `attrMin` is after it or `attrMax` before it, on the nearest month that has a day to choose. A date is not typed into it. What it sends is the date written `2026-12-24`, under its `attrName`. Use it where a visitor picks a day from a calendar, as for a booking; where a date is known and quicker typed, as a date of birth is, a text field with `attrType: "date"` is the better one, and the two can stand in one form. It takes `attrRequired`, `attrDisabled` and `supportingText` as a text field does.

The form itself takes one key beside `formFields`: `fieldStyle`, which is `filled` for Material's filled text fields. Left out, or `outlined`, its fields are outlined. Material advises one of the two to a form, not a mix, so the key is the form's and not a field's.

A slider shows no number: where one matters, say the range in the field's `label`. The words of a select's options cannot be clicked to edit in the CMS, since an option holds text and nothing else; change them in the model. Every other label can be.

Every entry has an `attrId` that no other on the page has, a `label`, and an `attrName`. A checkbox or a switch that is on sends `on`, or its `attrValue` where it has one; one that is off sends nothing. A field that is required and left empty shows the browser's own words under it when the form is sent, in the visitor's language. **The form's sending names what it sends**: `contactUs$SendFormData` in `src/app/traits/form/form-contact-us-traits.js` takes the name, the email and the message, from the fields whose `attrName` is `fullName`, `email` and `message`. Keep `fullName` for the name field: a field called `name` loses its name to the sanitizer (see "Seven things that are not obvious"). A field you add is held by the form and is not sent until you add its name there. `src/app/components/page-items/templates/forms-demo.tmpl.html` shows every control in every state.

An item of an icon grid names its icon with an `icon` key. The value is one of the names in `src/app/traits/utils/icon-shapes.js`: they are Material Symbols names, such as `schedule`, `location_on` and `verified`. A name that is not there draws nothing.

```json
{ "icon": "schedule", "name": "Open late", "text": "Until 8pm on weekdays." }
```

The shape is put beside the name before the item renders, as `attrIconPath` (`pageItemCore$PlaceIcons` in `src/app/traits/page/page-item-core-traits.js`), and a template draws it as `<svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="{{attrIconPath}}" /></svg>`. A model writes `icon` and never `attrIconPath`.

A top-level page takes four keys for its destination, all of which can be left out. The first two are for the navigation bar and rail; the badge is drawn there and in the header's link:

| Key of a top-level page | Value | Left out |
|---|---|---|
| `navIcon` | a name in `src/app/traits/utils/icon-shapes.js` | the icon of the page's `pageType` (`NAV_ICON_OF_KIND` in `src/app/traits/utils/nav-icons.js`), or `info` |
| `navLabel` | the destination's words, one or two | the route's key, as a sentence: `page-view` reads "Page view" |
| `navBadge` | a badge on the destination: `true` for a dot, which says only that something is new; a number for a count; or a word of four characters at most | no badge. So is `false`, and a count of 0 |
| `navBadgeLabel` | what the badge means, for assistive technology, which is told it after the destination's words: "3 new orders" | a count is said as its number, and a dot says nothing: write one for a dot |

```json
{ "pageId": "classes", "pageType": "list", "navIcon": "fitness_center", "navLabel": "Classes" }
```

```json
{ "pageId": "orders", "navBadge": 3, "navBadgeLabel": "3 new orders" }
```

A count above 999 reads "999+", and a word longer than four characters is drawn as a dot: Material gives a badge four characters. The badge is the model's: it is there until the key is taken out or the count is 0, and the app does not take it away when the destination is visited. An app that counts something while it runs writes the count into what it draws, as "In a view" shows. `src/app/traits/utils/badge.js` works a badge out, and its head says the same.

The destination you are on draws the icon's filled shape, where the app has one (`src/app/traits/utils/icon-shapes-filled.js`). An app with two top-level pages, or more than five, has no bar, and one with two, or more than seven, has no rail: Material gives a bar to three to five destinations and a rail to three to seven. The menu button and the drawer are there at every width under 840px.

A price list or a timetable takes two keys for tabs, in its `props.data` beside its `title`. Both can be left out:

| Key of a list's data | Value | Left out |
|---|---|---|
| `tabGroup` | a word, the same on every list of the set | the list is drawn by itself, as a page item is |
| `tabLabel` | the words on the list's tab, one or two | the list's `title` |

```json
{ "template": "price-list.tmpl.html", "data": { "title": "Coffee and drinks", "tabLabel": "Drinks", "tabGroup": "menu", "items": [] } }
```

A set is two or more lists of one kind, next to each other in a page's `pageItems`, with the same word: a price list and a timetable do not make one, and neither do two lists with another item between them. The first list is shown when the page opens. Under its tab a list does not repeat its title. To take a list out of its set, remove its `tabGroup`; to have two lists one under another, give them none. Material advises no more than four tabs; with more, or with long labels, the row scrolls sideways and no label is cut. `TAB_TEMPLATES` in `src/app/traits/utils/tab-sets.js` names the templates that may be a set.

A FAQ whose rows open is the FAQ's own data drawn with another template. A page item that names `faq-accordion.tmpl.html` shows each question as a row and its answer when the row is opened; one that names `faq.tmpl.html` shows every answer, as before. Nothing else differs:

```json
{ "template": "faq-accordion.tmpl.html", "data": { "title": "Before you book", "items": [{ "q": "Can I bring a dog?", "a": "Yes, on a lead." }] } }
```

A table is a page item drawn from `table.tmpl.html`:

| Key of a table's data | Value | Left out |
|---|---|---|
| `title` | the heading over the table | no heading's words |
| `attrLabel` | the table's name for assistive technology: what it is a table of | write one: what holds the table can be reached by the keyboard, and needs a name |
| `head` | a list of words, one for each column | no header |
| `rows` | a list of rows, each with its `cells`: a list of words, one for each column | no rows |
| `note` | a line of small print under the table | none |

```json
{ "template": "table.tmpl.html", "data": { "title": "Sizes and prices", "attrLabel": "Sizes and prices", "head": ["Size", "Serves", "Price"], "rows": [{ "cells": ["Small", "2 to 4", "$18"] }, { "cells": ["Large", "10 to 12", "$46"] }] } }
```

Every row has as many cells as there are columns. In a window too narrow for it a table is scrolled sideways inside what holds it, and the page is not. Use a table for what is read across and down, such as sizes against prices; a list of things with one detail each is a price list or a timetable.

A carousel is a page item drawn from `carousel.tmpl.html`:

| Key of a carousel's data | Value | Left out |
|---|---|---|
| `title` | the heading over the row | no heading's words |
| `attrLabel` | the row's name for assistive technology: what it is a row of | write one: what scrolls can be reached by the keyboard, and needs a name |
| `showAll` | the words of the chip that shows every picture at once: "Show all" | no chip. Write it: in a page that scrolls, Material asks a carousel for a way to see everything without scrolling sideways |
| `items` | a list of pictures. Each has `attrImageSrc`, `attrImageAlt`, which says what the picture shows, and `label`, a few words over its foot, which can be left out | no pictures |

```json
{ "template": "carousel.tmpl.html", "data": { "title": "From the bakery", "attrLabel": "Photographs from the bakery", "showAll": "Show all", "items": [{ "attrImageSrc": "imgs/loaf.jpg", "attrImageAlt": "A sourdough loaf on a board", "label": "Sourdough" }, { "attrImageSrc": "imgs/buns.jpg", "attrImageAlt": "Cinnamon buns in a tray", "label": "Buns" }] } }
```

It is Material's uncontained carousel: every picture is one size, 220px tall, and the row runs off the edge of what holds it. A finger drags it; the keyboard reaches the row with Tab and moves it one picture on with an arrow key; a pointer has a thin bar under it. It needs no script and no view of its own. Use it for a set of pictures that are looked at, with a few words each at most: things with a name, a price and a button are a product grid, and links to pages are cards. Give it four pictures or more: with fewer, nothing is out of sight and a row of them is all it is.

An app takes one key, at the root of its model, for a floating action button. It can be left out, and so can every key of it but its words:

| Key of `fab` | Value | Left out |
|---|---|---|
| `ctaText` | the FAB's words, one or two | no FAB |
| `icon` | a name in `src/app/traits/utils/icon-shapes.js` | `mail` |
| `attrPageId`, `attrTopicId` | the page it leads to, by the route's ids | the page that holds the contact form |

```json
{ "fab": { "ctaText": "Book", "icon": "calendar_month" } }
```

The FAB is a call to action, and its keys are a call to action's: with no page named it leads where a hero's button leads, to the page that holds the contact form (`src/app/traits/utils/call-to-action-routes.js`). It is Material's extended FAB: an icon, drawn filled, and words. It is not shown at the top of a page, where the hero's own button is, and comes in once the page is scrolled; it is never shown on the page it leads to. An app has one, or none: an app with no `fab`, or with no contact form and no page named, has none. To take it away, remove the key.

An app takes one key at the root of its model, `search`, for search. It can be left out, and so can every key of it: `"search": true` asks for search with its own words.

| Key of `search` | Value | Left out |
|---|---|---|
| `label` | the name of the button that opens search, and of its field | "Search" |
| `placeholder` | the words in the field while it is empty | "Search" |
| `closeLabel` | the name of the button that closes it | "Close search" |
| `noResults` | what is said when nothing is found; the words searched for are put after it | "Nothing found for" |
| `resultsLabel` | the word after the number of pages found, which assistive technology is told | "found" |

```json
{ "search": { "placeholder": "Search the menu" } }
```

Search reads the model the app already has: nothing is fetched, nothing is sent, and there is no index to build or keep. Every page that has a `title` and its route's ids is searched, by its title and by the words on it: its card's `meta`, its hero's headline and subheadline, and every word its page items draw. A page is found when every word typed is in its title or on it, whatever the capitals and the accents; a page found by its title comes first. Eight are shown at most. Under each title is the piece of the page that holds what was typed. A press on a page found goes to it. With the key there, the app bar has a magnifier at its end at every width; to take search away, remove the key. `src/app/traits/utils/search.js` works all of it out, and its head says the same.

A search bar in a page is a page item. Its `placeholder` is the words it shows, and its `icon` is `search`:

```json
{ "viewClass": "SearchBarView", "isPrototype": false, "props": { "template": "search-bar.tmpl.html", "data": { "icon": "search", "placeholder": "Search the menu" } } }
```

A press on the bar opens the same search view; nothing is typed in the bar itself. In an app whose model has no `search`, the bar does nothing: write the key.

An app takes one more key at the root of its model, `footer`, for links in its footer. It can be left out, and so can either of its keys:

| Key of `footer` | Value | Left out |
|---|---|---|
| `columns` | a list of columns. Each has a `title`, the words over it, and `links`, a list of links | no columns |
| `social` | a list of links, drawn as one row under the columns: the site's pages elsewhere | no row |

A link, in a column or in the row, has words and names where it leads, in one of two ways:

| Key of a link | Value |
|---|---|
| `label` | the link's words |
| `attrPageId`, `attrTopicId` | a page of the app, by the route's ids. `attrTopicId` is for one of the page's sub-pages, and can be left out |
| `attrHref` | somewhere else: a whole address, one that begins `https://`, `http://`, `mailto:` or `tel:` |

```json
{ "footer": { "columns": [{ "title": "Visit", "links": [{ "label": "Menu", "attrPageId": "menu" }, { "label": "Beginners", "attrPageId": "classes", "attrTopicId": "beginners" }] }], "social": [{ "label": "Instagram", "attrHref": "https://www.instagram.com/example" }] } }
```

The links are drawn over the footer's one line of words. That line is the model's `text.footer` and stays as it is: `footer` and `text.footer` are two keys, and an app can have either, both or neither. A link to a page of the app changes the route and loads nothing, as a link in the drawer does. A web address opens in a new tab; a `mailto:` or a `tel:` does not. A link that names both a page and an address leads to the page.

**A link that leads nowhere is not drawn**: one with no `label`, one whose `attrPageId` is not a page the app has, or one whose `attrHref` is not a whole address. An address inside the app, such as `/menu`, is not a whole address: name the page by its `attrPageId`. An `attrTopicId` that is not one of the page's sub-pages leads to the page. A column left with no links is not drawn, and a `footer` that leaves nothing to draw leaves the footer as it was. A column's `title` can be left out. As many columns stand side by side as have 140px each, and the rest go under them. The row is words and not marks: the app's icons hold no company's mark. `src/app/traits/utils/footer-links.js` works the links out, and its head says the same with every case.

The skip link's words are "Skip to content". An app in another language gives its own, beside the header's words:

```json
{ "text": { "header": "Panadería Sol", "skipLink": "Saltar al contenido" } }
```

### In a view

Material's events go through one channel, `CHANNEL_MATERIAL`. Its file, `src/app/channels/channel-material.js`, says at its head what every action carries.

- `CHANNEL_MATERIAL_SNACKBAR_REQUEST`, sent by a view with `{ message }`: show a snackbar. With `actionLabel` and `name` beside the message, the snackbar has an action.
- `CHANNEL_MATERIAL_SNACKBAR_ACTION_EVENT`, `{ snackbarId, name }`: the action of the snackbar a view named was pressed.
- `CHANNEL_MATERIAL_SNACKBAR_ACTION_REQUEST`: between the snackbar and the channel. A view of yours neither sends it nor listens for it.
- `CHANNEL_MATERIAL_DIALOG_REQUEST`, sent by a view with `{ name, headline, text, confirmLabel, dismissLabel }`: ask a question in a dialog.
- `CHANNEL_MATERIAL_DIALOG_ANSWER_EVENT`, `{ dialogId, name, answer }`: the question a view named was answered, with `confirm` or `dismiss`.
- `CHANNEL_MATERIAL_DIALOG_SHOW_EVENT` and `CHANNEL_MATERIAL_DIALOG_CLOSE_REQUEST`: between the channel and the dialog itself. A view of yours neither sends them nor listens for them.
- `CHANNEL_MATERIAL_SCROLL_EVENT`, `{ scrolled }`: the page left its top, or came back to it.
- `CHANNEL_MATERIAL_BREAKPOINT_EVENT`, `{ breakpoint }`: the window entered `compact`, `medium`, `expanded`, `large` or `extra-large`.
- `CHANNEL_MATERIAL_DISMISS_EVENT`, `{ reason }`: whatever is open is to close, on Escape or a move to another page. While a dialog is open, Escape is the dialog's alone and this is not sent.
- `CHANNEL_MATERIAL_PAGE_LEAVING_EVENT` and `CHANNEL_MATERIAL_PAGE_LEFT_EVENT`: a move between pages beginning and ending, with its transition.

A control that shows no words, only an icon, gets a tooltip in its own markup. No key in a model asks for one. Two things are written, both in the view that holds the control:

```html
<button id="share" aria-label="Share" data-tooltip="true">…</button>
```

```js
broadcastEvents() {
  return [
    ['#share', 'click'],
    ['[data-tooltip]', 'pointerenter'],
    ['[data-tooltip]', 'pointerleave'],
    ['[data-tooltip]', 'focus'],
    ['[data-tooltip]', 'blur'],
  ];
}
```

The tooltip's words are the control's `aria-label`, so the name is written once. The four events are how the tooltip's region hears the pointer and the focus come and go: a control in a view that does not broadcast them gets no tooltip. Do not add a `title` as well, and do not give a tooltip to a control that already shows its words. It is Material's plain tooltip: it shows after the pointer has rested half a second, or at once for the keyboard's focus, stays 1.5 seconds after the pointer leaves, and stands under the control, which is where Material puts it in an app bar; above a control is not built. It is placed when the pointer or the focus arrives and does not follow a control that then moves, as one in a page does when the page is scrolled: the two that have one are in the app bar, which stays where it is. A finger's touch shows none.

A checkbox, a radio button or a switch outside the contact form is the browser's own control, written in the template of the view that holds it. Nothing asks for Material's drawing: an `<input type="checkbox">`, an `<input type="radio">` and an `<input type="checkbox" role="switch">` are drawn as Material's wherever they are. A control and its words are one row, and a set is under one label:

```html
<label class="selection">
  <input type="checkbox" name="updates" />
  <span>Send me updates</span>
</label>

<div class="selection-group" role="radiogroup" aria-labelledby="size-label">
  <span class="selection-group__label" id="size-label">Size</span>
  <div class="selection-group__options">
    <label class="selection">
      <input type="radio" name="size" value="small" checked />
      <span>Small</span>
    </label>
    <label class="selection">
      <input type="radio" name="size" value="large" />
      <span>Large</span>
    </label>
  </div>
</div>
```

The states are the control's own attributes and nothing else: `checked`, `disabled`, `required`. Radio buttons of one `name` are one choice, and the arrow keys move between them. A row's label wraps its control, or is a `<label for>` beside it; either way the control is drawn first. `selection--trailing` beside `selection` puts the control at the row's far end, as a setting in a list has it; `selection-group--row` beside `selection-group` puts a set's options side by side. A control that is wrong takes the error color from the browser's own `:user-invalid`, or from `aria-invalid="true"` where your code decides; `selection-group__error` is the line of words under a set. To hear a control change, declare its `input` in `broadcastEvents`, as `['input[type="checkbox"]', 'input']`, and read `e.srcElement.el.checked` in the listener for `CHANNEL_UI_INPUT_EVENT`. Not drawn: a checkbox's third state, and a switch's icons.

A text field, a select, a date and a time outside the contact form are the browser's own controls too, and each is drawn as Material's outlined field wherever it is. A field with a label that floats, supporting text or an icon is written as the contact form writes one, in an element of the class `contact-us__field`:

```html
<div class="fields-filled">
  <div class="contact-us__field">
    <label for="reply-to">Reply to</label>
    <svg class="icon contact-us__field-icon contact-us__field-icon--leading" viewBox="0 -960 960 960" aria-hidden="true">
      <path d="{{attrIconPath}}" />
    </svg>
    <input id="reply-to" name="replyTo" type="email" placeholder=" " />
    <p class="contact-us__field-support">We reply to this address.</p>
  </div>
  <div class="contact-us__field">
    <label for="size">Size</label>
    <select id="size" name="size">
      <option value=""></option>
      <option value="small">Small</option>
    </select>
  </div>
</div>
```

`fields-filled` on anything that holds fields makes them filled; without it they are outlined. A text field needs a `placeholder`, even one that is a space: the label rests in the field while the placeholder is shown, and rises when the field is in focus or holds something. A select needs its empty first option for the same reason. An icon's place is its class, `contact-us__field-icon--leading` or `--trailing`, and the field makes room for it by holding it. Write an option's words with the token that keeps the CMS from wrapping them, `{{%label%}}`.

A slider is the one control here that needs a line of script. A stylesheet cannot know where a slider's handle is, so the view that holds one says so, and the track is filled from that:

```js
props.traits = [MaterialSliderTraits];

addActionListeners() {
  return [['CHANNEL_UI_INPUT_EVENT', 'materialSlider$OnInput']];
}

broadcastEvents() {
  return [['input[type="range"]', 'input']];
}

onRendered() {
  this.materialSlider$FillAll();
}
```

A page item that holds sliders and needs nothing else asks for this with `"viewClass": "SlidersView"`. A view that already listens for `CHANNEL_UI_INPUT_EVENT` takes one listener for it, so it calls `MaterialSliderTraits.materialSlider$Fill(e.srcElement.el)` from that one, as the contact form does. Without any of it a slider still works, and its track stays filled to the middle. A slider's label is a `<label for>` before it, the two in an element of the class `slider-field`. Not drawn: the label that shows a slider's value while it is dragged, its tick marks, a slider with two handles, Material's own menu for a select, and its own clock.

A date field outside the contact form is a view, `MaterialDateFieldView`, put where a field's control goes: inside an element of the class `contact-us__field`, after the field's label. The label and the lines under the field are yours to write, as for any field; the view is the control, its button and its calendar:

```html
<div class="contact-us__field">
  <label for="visit-day">When would you like to come?</label>
  <div id="visit-day-region"></div>
  <p class="contact-us__field-support" id="visit-day-support">We are closed on Mondays.</p>
  <p class="contact-us__field-error" id="visit-day-error"></p>
</div>
```

```js
// In the trait of the view that holds the field, once it has rendered:
this.appendView(
  new MaterialDateFieldView({
    data: { attrId: 'visit-day', attrName: 'visitDay', attrMin: '2026-12-01' },
  }),
  '#visit-day-region',
);
```

| Key of a date field's data | Value | Left out |
|---|---|---|
| `attrId` | the field's id, which no other on the page has. The label names it in `for`, and the two lines under the field are `<attrId>-support` and `<attrId>-error` | write one |
| `attrName` | the name the date is sent under | write one |
| `attrValue` | the date it starts with, written `2026-11-29` | no date |
| `attrMin`, `attrMax` | the earliest and the latest day that can be chosen | any day |
| `attrRequired`, `attrDisabled` | `true`: a date must be chosen; `true`: shown, but not to be used | neither |
| `attrPlaceholder`, `openLabel`, `previousLabel`, `nextLabel`, `monthLabel`, `yearLabel`, `clearLabel` | its words: in the empty field, and the names of its button, its two arrows, its two selects and the button that clears it | "Choose a date", "Previous month", "Next month", "Month", "Year", "Clear" |

The date chosen is the value of the hidden input of that name, and the field says it has changed with an `input` event on the field itself, `#<attrId>`, which a view that broadcasts its fields' `input` hears as it hears any field typed in; read the date from `[name="<attrName>"]`. The calendar is the browser's own popover: it closes on a press outside it and on Escape. It stands under its field where there is room, over it where there is room only there, and in the middle of the window where there is room neither way. The days and the months are named in the page's language (`<html lang>`), or the browser's where the page names none, and a week begins on the day it does there. The keyboard reaches the calendar's selects, arrows and days with Tab, and Enter chooses a day. `src/app/traits/utils/calendar.js` works a month out, as plain functions. Not drawn: a date typed into the field, the arrow keys moving between days, Material's own menus for the month and the year, the days of the months before and after, a range of dates, and the modal date picker.

A button group is a row of buttons that are one choice among several, as "List, Pictures, Map" is, or several things each on or off. Each button is the browser's own radio button or checkbox in a `<label>`, drawn as a button, and none needs a script:

```html
<div class="button-group" role="radiogroup" aria-label="Show as">
  <label class="button-group__button">
    <input type="radio" name="show-as" value="list" checked />
    <span>List</span>
  </label>
  <label class="button-group__button">
    <input type="radio" name="show-as" value="map" />
    <svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="{{attrIconPath}}" /></svg>
    <span>Map</span>
  </label>
</div>
```

Radio buttons of one `name` are one choice, and the arrow keys move between them; give their group `role="radiogroup"` and a name. Checkboxes are each on or off by themselves; give their group `role="group"` and a name. A button that is on is filled, in the primary color, and round all the way; one that is off has small inner corners. `checked` and `disabled` are the control's own attributes. A view hears a button as it hears any control, by its `input`, as `['.button-group input', 'input']`, and reads `e.srcElement.el.value` or `.checked`. Use it for two to five choices that are seen at once; for more, or for a choice in a form, a select or a set of radio buttons is the thing. In a template, a button that starts on is written by itself with `checked`, outside the loop that draws the rest: a loop cannot write the attribute for one item and not the others. Not drawn: the four other sizes, and the standard button group.

A carousel anywhere else is the markup of `src/app/components/page-items/templates/carousel.tmpl.html`, in a view's own template: an element of the class `carousel` that holds the row, `carousel__scroller` round a list `carousel__items` of `carousel__item`s. The chip is a filter chip with one more class, `carousel__show-all`: while its checkbox is on, the styles lay the same items out as a grid, and nothing else is needed. Not drawn: the layouts in which a picture changes size as it moves (multi-browse and hero), the full-screen layout, and a picture that is a link.

An icon button, a chip, a line or a ring of progress, an accordion and a table are each plain markup with a class, and none needs a script:

```html
<button type="button" class="icon-button icon-button--tonal" aria-label="Share" data-tooltip="true">
  <svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="{{attrIconPath}}" /></svg>
</button>

<div class="chips">
  <button type="button" class="chip">Add to calendar</button>
  <label class="chip chip--filter">
    <input type="checkbox" name="open-now" />
    <span>Open now</span>
  </label>
</div>

<progress value="40" max="100" aria-label="Uploading"></progress>
<progress aria-label="Sending"></progress>
<span class="progress-circular" role="progressbar" aria-label="Uploading" aria-valuenow="40" style="--progress: 40"></span>
<span class="progress-circular" role="progressbar" aria-label="Sending"></span>

<div class="accordion">
  <details>
    <summary>Can I bring a dog?</summary>
    <p class="accordion__panel">Yes, on a lead.</p>
  </details>
</div>

<div class="table-scroll" tabindex="0" role="region" aria-label="Sizes and prices">
  <table class="table">
    <thead><tr><th scope="col">Size</th><th scope="col">Price</th></tr></thead>
    <tbody><tr><td>Small</td><td class="table__number">$18</td></tr></tbody>
  </table>
</div>
```

An icon button has no words, so it has an `aria-label`, and asks for a tooltip as any control with no words does (above). A chip may hold an icon before its words, as `<svg class="icon" …>`. A filter chip is the browser's own checkbox: it is on when the checkbox is `checked`, a form has it as a checkbox, and a view hears it as one, by its `input`. A `<progress>` with a `value` shows how much is done, and one with none shows only that something is at work; a ring says how much twice, in `aria-valuenow` for assistive technology and in `--progress` for the drawing, the same number from 0 to 100, and turns when it has neither. Progress is the drawing: a view that waits puts one in its template and takes it out, and nothing in the app shows one by itself. A row of an accordion is the browser's own `<details>`, which opens to a press, to Enter and to Space; more than one can be open. A table's cells keep their words whole, and a table too wide is scrolled inside `table-scroll`, which can be reached by the keyboard and so has a `role` and a name; `table__number` on a cell sets a number to the far side. In a template, write a table's loops on one line inside the row (`<tr>{{#cells}}<td>{{.}}</td>{{/cells}}</tr>`): loose text between a table's tags is moved out of the table when the page is read. Not drawn: an icon button that stays pressed, the input chip, the wavy forms of progress, a row moving as it opens, and a table's sorting.

Search has a channel of its own, `CHANNEL_MATERIAL_SEARCH` (`src/app/channels/channel-material-search.js`), and no view sends it anything. Whatever should open search says so in its markup, and the channel hears the click:

```html
<button type="button" class="btn btn-tonal" data-material-search="open">
  <span>Find a page</span>
</button>
```

```js
broadcastEvents() {
  return [['[data-material-search="open"]', 'click']];
}
```

That is all: the view broadcasts the click, as it would any click, and takes no listener for it. A page item that has nothing else to do asks for this with `"viewClass": "SearchBarView"`. The channel says three things, and a view of yours may listen for any of them:

- `CHANNEL_MATERIAL_SEARCH_SHOW_EVENT`, `{ searchId, label, placeholder, closeLabel }`: the search view is opening.
- `CHANNEL_MATERIAL_SEARCH_RESULTS_EVENT`, `{ searchId, resultsId, query, results, status }`: what was found for what the field now holds, at every keystroke. A result is `{ title, excerpt, attrPageId, attrTopicId, attrHref }`.
- `CHANNEL_MATERIAL_SEARCH_HIDE_EVENT`, `{ searchId }`: it has closed, by its arrow, a press outside it, Escape, or a move to another page.

The search view is the browser's own `<dialog>`, opened as a modal, with the focus in its field; Tab goes from the field to the pages found, and Enter on one goes to it. It fills a window under 600px and is docked under the app bar from there up. To search something other than the app's pages, such as rows fetched from a server, the place to change is the channel's trait: `channelMaterialSearch$Search` in `src/app/traits/channel/channel-material-search-traits.js` is where what was typed becomes results, and the view draws whatever results it is sent. Not drawn: suggestions before anything is typed, the arrow keys moving between the pages found, Material's own mark that clears the field, and the view growing out of what opened it.

A badge on an icon is a `<span>` beside the icon, the two held in an element of the class `badged`. It is not a control and needs no script:

```html
<button type="button" class="icon-button" aria-label="Messages, 3 unread">
  <span class="badged">
    <svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="{{attrIconPath}}" /></svg>
    <span class="badge badge--large" aria-hidden="true">3</span>
  </span>
</button>
```

`badge` alone is the dot, and has no words in it; `badge badge--large` holds a number or a word of four characters at most. A badge is hidden from assistive technology, since a bare "3" says nothing: say what it means in the name of what holds it, as the button's `aria-label` does here, or in a `<span class="badge__words">` beside it, which is read and not seen. A view that counts something sets the number in its listener, with `this.props.el$('.badge').el.textContent`. Not drawn: a badge in the navigation drawer.

A snackbar says briefly what the app has done, and can have one action, most often a way to take it back. A view asks with the action's words and its own word for the snackbar, and hears by that word that the action was pressed:

```js
// In the view's trait: say what was done, and offer to undo it.
this.sendInfoToChannel(
  'CHANNEL_MATERIAL',
  { message: 'Taken off the list.', actionLabel: 'Undo', name: 'list:undo' },
  'CHANNEL_MATERIAL_SNACKBAR_REQUEST',
);
```

```js
props.channels = ['CHANNEL_UI', 'CHANNEL_MATERIAL'];

addActionListeners() {
  const ownSnackbar = new ChannelPayloadFilter({ name: 'list:undo' });

  // The method is your trait's own; the one written here is the sample's.
  return [
    ['CHANNEL_MATERIAL_SNACKBAR_ACTION_EVENT', 'dialogMenuDemo$OnSnackbarAction', ownSnackbar],
  ];
}
```

The snackbar does nothing but say and offer: what the action means is the asking view's to do, in its listener. A press on the action hides the snackbar. One with an action stays ten seconds, and one without stays five. One snackbar is shown at a time: a newer one takes the place of the one showing, and the older one's action can then no longer be pressed, so do the thing first and offer to undo it, and do not wait on the press for anything that must happen. Keep the action to one or two words. `src/app/traits/page/dialog-menu-demo-traits.js` asks for one and hears its action (`dialogMenuDemo$ShowSnackbar`, `dialogMenuDemo$OnSnackbarAction`), on the sample's More blocks page. Not drawn: a button that closes a snackbar, and a snackbar of two lines with its action under them.

A dialog asks a question that must be answered before going on: a decision to confirm, or something to acknowledge. For anything less, send a snackbar. A view does not write a dialog. It asks for one on `CHANNEL_MATERIAL`, and hears the answer there:

```js
props.channels = ['CHANNEL_UI', 'CHANNEL_MATERIAL'];

addActionListeners() {
  // An answer comes back with the name its question was given. The method is
  // your trait's own; the one written here is the sample's.
  const ownAnswer = new ChannelPayloadFilter({ name: 'basket:clear' });

  return [
    ['CHANNEL_MATERIAL_DIALOG_ANSWER_EVENT', 'dialogMenuDemo$OnAnswer', ownAnswer],
  ];
}
```

```js
// In the view's trait: ask.
this.sendInfoToChannel(
  'CHANNEL_MATERIAL',
  {
    name: 'basket:clear',
    headline: 'Clear the basket?',
    text: 'Everything in it is taken out. This cannot be undone.',
    confirmLabel: 'Clear it',
    dismissLabel: 'Keep it',
  },
  'CHANNEL_MATERIAL_DIALOG_REQUEST',
);

// And in the listener for the answer: e.payload.answer is 'confirm' or 'dismiss'.
```

| Key of a request | Value | Left out |
|---|---|---|
| `name` | the view's own word for its question. It comes back with the answer, and is how a view knows an answer for its own | write one: every view that listens hears every answer |
| `headline` | the question, in a few words | the dialog has no headline, and is named by its text |
| `text` | what is being asked, or what must be known | write one |
| `confirmLabel` | the words of the button that confirms: say what it does, such as "Clear it" | the button says "OK" |
| `dismissLabel` | the words of the button that does not | the dialog has one button, which acknowledges |

The dialog does nothing but ask. What `confirm` means is the asking view's to do, in its listener. `dismiss` is the dismissing button, a press outside the dialog, Escape, a move to another page, or another dialog being asked for: treat it as no. One dialog is open at a time. It is the browser's own `<dialog>`, opened as a modal: the focus goes to its first button and stays inside it, the page behind is closed to the keyboard and to assistive technology and does not scroll, and the focus goes back to where it was when the dialog closes. Material allows it two buttons at most, the dismissing one first. `src/app/traits/page/dialog-menu-demo-traits.js` asks two questions and hears their answers (`dialogMenuDemo$Ask`, `dialogMenuDemo$OnAnswer`), on the sample's More blocks page. Not drawn: an icon over the headline, a dialog with fields or a list in it, and the full-screen dialog.

A menu is a list of things to press that opens from a button. It is the browser's own popover, so most of it is markup:

```html
<button type="button" class="btn btn-outlined" popovertarget="sort-menu">
  <span>Sort by</span>
</button>
<div class="menu" id="sort-menu" popover>
  <button type="button" class="menu__item" popovertarget="sort-menu" popovertargetaction="hide" aria-current="true" data-sort="newest">
    <span>Newest</span>
  </button>
  <button type="button" class="menu__item" popovertarget="sort-menu" popovertargetaction="hide" data-sort="price">
    <svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="{{attrIconPath}}" /></svg>
    <span>Price</span>
  </button>
  <hr class="menu__divider" />
  <button type="button" class="menu__item" disabled>
    <span>Distance</span>
  </button>
</div>
```

```js
props.traits = [MaterialMenuTraits];
props.channels = ['CHANNEL_UI'];

addActionListeners() {
  return [['CHANNEL_UI_TOGGLE_EVENT', 'materialMenu$OnToggle']];
}

broadcastEvents() {
  return [['.menu', 'toggle']];
}
```

The browser opens the menu when its button is pressed, closes it on a press outside it and on Escape, draws it over everything else, and gives the focus back to the button. An item that names the menu in `popovertarget`, with `popovertargetaction="hide"`, closes it when it is pressed. The one thing the browser does not do is put the menu beside its button, and that is what the script is for: the view that holds a menu composes `MaterialMenuTraits` and hears the menu's `toggle`, and the trait says on the menu where it stands. **Write both lines.** A menu in a view without them opens in the middle of the window, a moment late: that is the sign they are missing. It stands under its button where it fits and over it where it does not, with its start on the button's start, or its end on the button's end where that fits better; it moves with the page when the page is scrolled, and stays in the window where its button does, as in the app bar.

Each menu has an `id` no other on the page has. An item is a `<button>`, or a link written as any link in the app is, with its words in a `<span>`; it may hold an icon before them. `aria-current="true"` on an item draws it selected, for a menu that chooses among things: the view sets it, since which one is chosen is the view's to know. `disabled` on an item dims it. A press on an item is heard as any press is, by listing the items in `broadcastEvents`. A view takes one listener for an action: one that hears its own buttons and a menu's items on `CHANNEL_UI_CLICK_EVENT` hears them in one listener and tells them apart by what was pressed, as `dialogMenuDemo$OnPress` does in `src/app/components/page-items/dialog-menu-demo-view.js` and its trait. The keyboard reaches a menu's items with Tab, as it reaches any buttons, and Enter presses one. The arrow keys do not move between them, and the menu is not given the menu role, which would promise that they do: do not add `role="menu"`. Not drawn: a menu that opens a second menu, an item's trailing icon, and the menu growing as it opens.

A sheet is a surface that comes in from an edge of the window and holds more of what the page is about: filters, the details of one thing in a list, a few things to do. For a question that must be answered, ask for a dialog; for a list of things to press that opens from a button, write a menu. A sheet is written where it is used, in the template of the view that holds it, with whatever that view wants inside it:

```html
<button type="button" class="btn btn-tonal" data-sheet="filters">
  <span>Filters</span>
</button>

<dialog class="sheet sheet--side" id="filters" aria-labelledby="filters-title">
  <div class="sheet__scrim" aria-hidden="true" data-sheet="filters" data-sheet-action="close"></div>
  <div class="sheet__container">
    <div class="sheet__header">
      <h2 class="sheet__headline" id="filters-title">Filters</h2>
      <button type="button" class="icon-button" aria-label="Close" data-sheet="filters" data-sheet-action="close">
        <svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="{{attrIconPath}}" /></svg>
      </button>
    </div>
    <div class="sheet__content">
      <label class="selection selection--trailing">
        <input type="checkbox" role="switch" name="open-now" />
        <span>Open now</span>
      </label>
    </div>
    <div class="sheet__actions">
      <button type="button" class="btn btn-filled" data-sheet="filters" data-sheet-action="close">
        <span>Apply</span>
      </button>
    </div>
  </div>
</dialog>
```

```js
props.traits = [MaterialSheetTraits];
props.channels = ['CHANNEL_UI'];

addActionListeners() {
  return [['CHANNEL_UI_CLICK_EVENT', 'materialSheet$OnPress']];
}

broadcastEvents() {
  return [['[data-sheet]', 'click']];
}
```

`sheet--side` comes in from the far side, as tall as the window and 400px wide at most; `sheet--bottom` comes up from the foot of the window, 640px wide at most, and is written the same way with its headline straight in the container and no header or actions. `data-sheet` names a sheet by its `id`: a press on what is so marked opens it, and with `data-sheet-action="close"` beside it the press closes it. The scrim is so marked, which is what closes a sheet on a press outside it. **Write both lines in the view**: the browser does not open a `<dialog>` as a modal from a press by itself, and a sheet in a view without them never opens. Once it is open the rest is the browser's: the focus goes inside and stays there, the page behind is closed to the keyboard and to assistive technology and does not scroll, Escape closes it, and the focus goes back to what opened it. Give every sheet a name, with `aria-labelledby` on its headline or an `aria-label`.

A page item that holds sheets and needs nothing else asks for this with `"viewClass": "SheetsView"`. A view takes one listener for an action: one that already hears its own presses on `CHANNEL_UI_CLICK_EVENT` calls `this.materialSheet$OnPress(e)` first in that listener, and goes on where it gives back `false`, which is what it gives for a press that asks nothing of a sheet of this view's. A press that closes a sheet is heard by the view as any press is: to do something on Apply, give the button a mark of your own beside the sheet's and read it in the same listener. A sheet in a page item leaves with its page; a view that stays when the page changes closes its sheets on `['CHANNEL_MATERIAL_DISMISS_EVENT', 'materialSheet$CloseAll']`. `src/app/components/page-items/templates/sheet-demo.tmpl.html` has one of each. Not drawn: the drag handle and dragging a sheet to a size, the standard sheets that stand beside a page's content without closing it, the detached side sheet, and a sheet moving as it leaves.

A control with a tooltip sends more than clicks on `CHANNEL_UI`. Anything that listens for that control there must name the click: a listener on `CHANNEL_UI_CLICK_EVENT`, or a `ChannelPayloadFilter` with `action: 'CHANNEL_UI_CLICK_EVENT'`. One that takes every event from the control would act when the pointer only comes to rest on it.

The skip link is the first view the app adds (`app$OnAppViewRendered` in `src/app/traits/app/app-container-traits.js`), and it must stay first: a view added before it is one the keyboard reaches before it. A press on it is heard by the stage, `#stage-view`, which holds the page and takes the focus (`stage$OnSkipToContent` in `src/app/traits/app/stage-container-traits.js`). The stage shows no ring when it has the focus: a ring round a whole page says nothing. The next press of Tab goes to the first control in the page.

### Adding a Material component the template does not have

The template has no toolbar, no time picker and no split button. The Material Design values for each are already installed: `@material/web` is a dependency for its design tokens, and `node_modules/@material/web/tokens/versions/latest/sass/` holds a file for each, such as `_md-comp-toolbar-docked.scss` and `_md-comp-time-picker.scss`. Do not import the web components from that package: a component here is plain markup and SpyneJS code, drawn from the Material Design values.

A component is four parts, and each has one place:

1. **Its values**, in `src/scss/00-spynejs-design-system/tokens/_material.scss`. `@use` the component's token file and the `-meta` file beside it, and add a map made with `_component(...)`, as `$navigation-bar` is. A size comes out as a number, and a color or a type style as a reference to the theme's custom property, so the component follows the theme and dark without a line of its own.
2. **Its styles**, in a file of its own in `src/scss/03-components/material/`: one mixin, `styles`, with every rule under `main#app`, included in `_index.scss` beside it. Read every size and color from the map. Where the tokens say nothing, follow the component's guidelines at m3.material.io and say so in a comment. The three states are a layer in the content's color: under the pointer, in focus, pressed. `_ripple.scss` draws the press and `_focus.scss` the keyboard's ring; with reduced motion asked for, nothing moves.
3. **Its markup and behavior**, written by the Grammar. Content a model writes is a page item: a template in `src/app/components/page-items/templates/`, which an entry of a page's `pageItems` names in `props.template` (`icon-grid.tmpl.html`). It needs no class of its own: its `viewClass` is `ViewStream`. A part of the app's frame is a ViewStream with a trait, as the navigation bar is. Clicks are declared in `broadcastEvents`, and what must be heard elsewhere goes through a channel.
4. **Its record**: a row in the table above, the keys a model writes for it, and a test for anything it works out.

The navigation bar, part by part: `$navigation-bar` in the tokens file; `src/scss/03-components/material/_navigation-bar.scss`; `src/app/components/nav/nav-destinations-view.js` with `src/app/traits/nav/nav-destinations-view-traits.js` and the data shaped in `src/app/traits/utils/nav-icons.js`; its row, the keys `navIcon` and `navLabel`, and `src/tests/unit-tests/traits/nav-icons.test.js`.

Seven things that are not obvious:

- **A template is cleaned before it is drawn.** An SVG `<use>` does not survive, so an icon is its shape in place: `<svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="{{attrIconPath}}" /></svg>`. A new icon is a new entry in `src/app/traits/utils/icon-shapes.js`; its head says how to add one.
- **A `<button>` written in a template string inside `app.model.json` does not survive either.** Put markup that has one in a template file.
- **An `id` or a `name` that is also the name of something a document or a form has is taken off**, and nothing says so. What looked for the element by that id finds nothing, and a field that has lost its `name` is not among what its form sends. The likely ones are `name`, `title`, `location`, `role`, `action` and `target`; `forms`, `images`, `body` and, in a newer browser, `when` are others. Give a field's `attrId` and `attrName` a word of its own, such as `visit-day`. It is why the contact form's name field is `fullName`.
- **A template takes a loop inside a loop, and no deeper**, and a section counts as a level. A list inside a section inside a loop draws every case of it, empty. Give the inner list a template of its own and put it in once the view has rendered, as the contact form does a set of radio buttons (`contactUs$AddOptions`, `contact-us-options.tmpl.html`).
- **Shape a model's data in place.** A trait that gets data ready for a template takes its own copy with `safeClone` and adds keys to the entries it was given, as `contactUs$ShapeData` does. An entry made anew, `{ label: option.label }`, holds the same words and draws the same, and the CMS can no longer be clicked to edit them: it knows a word by what it has put on the entry.
- **Which layout a window gets is a media query**, and a count or a state the styles need is an attribute on an element. The bar is a bar, a rail, or not there, with no script listening to the window.
- **Check it in light and in dark, at 375px, 700px and 1200px**, then run `npm run lint`, `npm test` and `npm run build`.

### The rest: material.spynejs.com

Every component and feature has a page at **https://material.spynejs.com**, set out for agents: every key with an example to copy, the classes and custom properties, each action's payload, and the files and methods by name. **Before changing how one of the things above works, or writing a style that uses colour, type, shape, elevation or motion, read its page there.**

- `https://material.spynejs.com/llms.txt` is the index: every page, with one line on each. Start there.
- A page's Markdown is at its own address with `.md` added: `https://material.spynejs.com/components/buttons.md`. Fetch the `.md`: the site draws its pages in the browser, so a page's own address holds only a pointer to it.
- `https://material.spynejs.com/llms-full.txt` is every page in one file; `https://material.spynejs.com/material.json` is the same facts as data.

The site follows the template as it was last published. Where the site and this repo differ, this repo is what this app has.
