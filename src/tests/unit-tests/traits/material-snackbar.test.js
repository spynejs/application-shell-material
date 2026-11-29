import { expect } from 'chai';
import { ChannelMaterialTraits } from '/src/app/traits/channel/channel-material-traits.js';
import { MaterialSnackbarTraits } from '/src/app/traits/material/material-snackbar-traits.js';

// A snackbar is asked for on the Material channel. What is held here is the
// channel's part: what it shows, how long one stays, and that the action of the
// snackbar that is showing, and of no other, is told to the view that asked. And
// what the snackbar's template is given. That a snackbar is then drawn and goes
// is held in a browser's window.

// The channel's snackbar methods, on something that stands in for the channel:
// its state, and a note of everything it sends.
const channel = () => {
  const sent = [];
  const standIn = {
    props: {
      snackbarId: 0,
      snackbarDuration: 5000,
      snackbarActionDuration: 10000,
      snackbar: null,
    },
    sent,
    sendChannelPayload: (action, payload) => sent.push({ action, payload }),
  };

  [
    'channelMaterial$OnSnackbarRequest',
    'channelMaterial$SnackbarDurationFor',
    'channelMaterial$OnSnackbarActionRequest',
    'channelMaterial$OnSnackbarTimeUp',
  ].forEach((method) => {
    standIn[method] = ChannelMaterialTraits[method].bind(standIn);
  });

  return standIn;
};

const SHOW = 'CHANNEL_MATERIAL_SNACKBAR_SHOW_EVENT';
const HIDE = 'CHANNEL_MATERIAL_SNACKBAR_HIDE_EVENT';
const ACTION = 'CHANNEL_MATERIAL_SNACKBAR_ACTION_EVENT';
const ask = (c, payload) => c.channelMaterial$OnSnackbarRequest({ payload });
const press = (c, snackbarId) =>
  c.channelMaterial$OnSnackbarActionRequest({ payload: { snackbarId } });
const actionsOf = (c) => c.sent.map(({ action }) => action);

describe('a snackbar, on the Material channel', () => {
  it('should show one with no action as it always did', () => {
    const c = channel();

    ask(c, { message: 'Saved.' });

    expect(c.sent).to.deep.eq([
      { action: SHOW, payload: { snackbarId: 1, message: 'Saved.' } },
    ]);
    expect(c.props.snackbar).to.eq(null);
  });

  it('should show one with an action, with the words of its button', () => {
    const c = channel();

    ask(c, { message: 'Taken off.', actionLabel: 'Undo', name: 'list:undo' });

    expect(c.sent).to.deep.eq([
      {
        action: SHOW,
        payload: { snackbarId: 1, message: 'Taken off.', actionLabel: 'Undo' },
      },
    ]);
    expect(c.props.snackbar).to.deep.eq({ snackbarId: 1, name: 'list:undo' });
  });

  it('should take words that are empty as no action', () => {
    const c = channel();

    ask(c, { message: 'Saved.', actionLabel: '' });

    expect(c.sent[0].payload).to.deep.eq({ snackbarId: 1, message: 'Saved.' });
  });

  it('should keep one with an action for longer', () => {
    const c = channel();

    expect(c.channelMaterial$SnackbarDurationFor({ message: 'Saved.' })).to.eq(
      5000,
    );
    expect(
      c.channelMaterial$SnackbarDurationFor({
        message: 'Taken off.',
        actionLabel: 'Undo',
      }),
    ).to.eq(10000);
  });

  it('should tell the view that asked, by its name, and hide the snackbar', () => {
    const c = channel();

    ask(c, { message: 'Taken off.', actionLabel: 'Undo', name: 'list:undo' });
    // What the button carries is text.
    press(c, '1');

    expect(c.sent.slice(1)).to.deep.eq([
      { action: ACTION, payload: { snackbarId: 1, name: 'list:undo' } },
      { action: HIDE, payload: { snackbarId: 1 } },
    ]);
    expect(c.props.snackbar).to.eq(null);
  });

  it('should answer a press once', () => {
    const c = channel();

    ask(c, { message: 'Taken off.', actionLabel: 'Undo', name: 'list:undo' });
    press(c, 1);
    press(c, 1);

    expect(actionsOf(c)).to.deep.eq([SHOW, ACTION, HIDE]);
  });

  it('should not answer for a snackbar that a newer one has replaced', () => {
    const c = channel();

    ask(c, { message: 'Taken off.', actionLabel: 'Undo', name: 'list:undo' });
    ask(c, { message: 'Saved.' });
    press(c, 1);

    expect(actionsOf(c)).to.deep.eq([SHOW, SHOW]);
  });

  it('should answer for the newer of two with actions, and not the older', () => {
    const c = channel();

    ask(c, { message: 'One.', actionLabel: 'Undo', name: 'first' });
    ask(c, { message: 'Two.', actionLabel: 'Undo', name: 'second' });
    press(c, 1);
    press(c, 2);

    expect(c.sent.filter((s) => s.action === ACTION)).to.deep.eq([
      { action: ACTION, payload: { snackbarId: 2, name: 'second' } },
    ]);
  });

  it('should not answer for one whose time is up', () => {
    const c = channel();

    ask(c, { message: 'Taken off.', actionLabel: 'Undo', name: 'list:undo' });
    c.channelMaterial$OnSnackbarTimeUp(1);
    press(c, 1);

    expect(actionsOf(c)).to.deep.eq([SHOW, HIDE]);
  });

  it('should keep the action of the one showing when an older one runs out', () => {
    const c = channel();

    ask(c, { message: 'One.' });
    ask(c, { message: 'Two.', actionLabel: 'Undo', name: 'second' });
    c.channelMaterial$OnSnackbarTimeUp(1);
    press(c, 2);

    expect(c.sent.at(-2).action).to.eq(ACTION);
  });
});

describe('materialSnackbar$ShapeData', () => {
  it('should give a snackbar with no action no action to draw', () => {
    expect(
      MaterialSnackbarTraits.materialSnackbar$ShapeData({
        snackbarId: 3,
        message: 'Saved.',
      }),
    ).to.deep.eq({ snackbarId: 3, message: 'Saved.', action: undefined });
  });

  it("should give one with an action its words and the snackbar's number", () => {
    expect(
      MaterialSnackbarTraits.materialSnackbar$ShapeData({
        snackbarId: 3,
        message: 'Taken off.',
        actionLabel: 'Undo',
      }).action,
    ).to.deep.eq({ label: 'Undo', attrSnackbarId: '3' });
  });
});
