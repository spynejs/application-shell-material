import { ChannelPayloadFilter, ViewStream } from 'spyne';
import DateFieldTmpl from './templates/material-date-field.tmpl.html';
import { MaterialDateFieldTraits } from 'traits/material/material-date-field-traits.js';

// A date field: a field that shows a date, a button that opens a calendar under
// it, and the calendar, which is Material's docked date picker.
//
// It is put inside an element of the class `contact-us__field`, after the
// field's label, as any field's control is: the label and the lines under the
// field are that element's, and this view is the control.
//
//   this.appendView(new MaterialDateFieldView({ data }), '#when-region');
//
// What a visitor sees in the field is the date in words ("Nov 29, 2026"). It is
// not typed in: the calendar is how a date is chosen, and every change the
// keyboard would make to the field is stopped before it is made (the field
// broadcasts `beforeinput`, and says in `data-event-prevent-default` that the
// event's own effect is not wanted). What a form sends is the value of a hidden
// input beside it, under the field's name, written `2026-11-29`.
//
// props.data: what materialDateField$ShapeData takes (traits/material/
// material-date-field-traits.js).
export class MaterialDateFieldView extends ViewStream {
  constructor(props = {}) {
    props.class = 'date-field';
    props.template = DateFieldTmpl;
    props.traits = [MaterialDateFieldTraits];
    props.channels = ['CHANNEL_UI'];
    props.data = MaterialDateFieldTraits.materialDateField$ShapeData(
      props.data,
      MaterialDateFieldTraits.materialDateField$Now(),
    );
    super(props);
  }

  addActionListeners() {
    // Every view's events are on the UI channel: only what is marked as a date
    // field's is taken, and the trait takes only this field's own.
    const aPress = new ChannelPayloadFilter({
      datePress: (part) => part !== undefined,
    });
    const aPick = new ChannelPayloadFilter({
      datePick: (part) => part !== undefined,
    });

    return [
      ['CHANNEL_UI_CLICK_EVENT', 'materialDateField$OnPress', aPress],
      ['CHANNEL_UI_CHANGE_EVENT', 'materialDateField$OnPick', aPick],
      ['CHANNEL_UI_TOGGLE_EVENT', 'materialDateField$OnToggle'],
    ];
  }

  broadcastEvents() {
    return [
      // The field, the two arrows, the days and the button that clears.
      ['[data-date-press]', 'click'],
      // The month and the year.
      ['[data-date-pick]', 'change'],
      // The calendar opening and closing.
      ['.date-picker', 'toggle'],
      // Every change the keyboard would make to the field: it is stopped where
      // it is broadcast, and nothing listens for it.
      ['.date-field__input', 'beforeinput'],
    ];
  }

  onRendered() {
    this.materialDateField$OnRendered();
  }
}
