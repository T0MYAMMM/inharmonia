import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NoteStream } from '@/core/input';
import { KeyLights } from '@/state/keyLights';
import { DEFAULT_SETTINGS, useSettings } from '@/state/settings';
import { KeyboardDock } from './KeyboardDock';

vi.mock('@/app/services', () => ({
  armAudio: () => () => undefined,
  audio: { unlock: vi.fn(async () => undefined) },
  lights: new KeyLights(),
  notes: new NoteStream(),
  midi: {
    state: { status: 'idle', devices: [], selected: 'all', sustain: false },
    subscribe: () => () => undefined,
  },
}));
vi.mock('@/app/hooks', () => ({
  useComputerKeys: () => 0,
  useActiveInput: () => ({ kind: 'keys' }),
  useTouchOnly: () => false,
  useMidiState: () => ({ status: 'idle', devices: [], selected: 'all', sustain: false }),
  useAudioState: () => ({
    status: 'synth',
    samplesLoaded: 0,
    samplesTotal: 12,
    instrument: 'synth',
  }),
  useOnline: () => true,
}));

describe('KeyboardDock', () => {
  it('shows the words of practice in the legend, where the keys are, only when there are some', () => {
    const { rerender } = render(<KeyboardDock showTarget />);
    expect(screen.queryByTestId('dock-feedback')).toBeNull();
    expect(screen.getByText('Right hand, target')).toBeInTheDocument();
    rerender(<KeyboardDock showTarget feedback="Not quite: play D, the amber key." />);
    expect(screen.getByTestId('dock-feedback')).toHaveTextContent(
      'Not quite: play D, the amber key.',
    );
    // The dock's line is for the eyes; the player's live region says it.
    expect(screen.getByTestId('dock-feedback')).not.toHaveAttribute('role');
  });

  it('says what the sound is doing, in a mounted polite region', () => {
    render(<KeyboardDock />);
    expect(screen.getByTestId('dock-notice')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByTestId('dock-notice')).toHaveTextContent(
      'Loading the piano, a simple synth plays for now.',
    );
  });

  it('keeps quiet about the sound where the page says it itself', () => {
    render(<KeyboardDock notice={false} />);
    expect(screen.queryByTestId('dock-notice')).toBeNull();
  });

  it("carries the player's primary action when it is given one", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<KeyboardDock />);
    expect(screen.queryByTestId('dock-action')).toBeNull();
    rerender(<KeyboardDock action={{ label: 'Pause', onClick }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('Hide keys', () => {
  beforeEach(() => useSettings.setState(DEFAULT_SETTINGS));

  it('takes the keys away and nothing else, keeps focus and says what it did', async () => {
    render(<KeyboardDock feedback="E. Next: F." action={{ label: 'Play', onClick: vi.fn() }} />);
    expect(screen.getByTestId('keys-said')).toBeEmptyDOMElement();
    await userEvent.click(screen.getByRole('button', { name: 'Hide keys' }));
    expect(screen.queryByTestId('keyboard')).toBeNull();
    expect(screen.getByRole('button', { name: 'Show keys' })).toHaveFocus();
    expect(screen.getByTestId('keys-said')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByTestId('keys-said')).toHaveTextContent('Keys hidden.');
    expect(screen.getByText('Right hand')).toBeInTheDocument();
    expect(screen.getByText('Left hand')).toBeInTheDocument();
    for (const id of ['dock-feedback', 'dock-notice', 'dock-action', 'input-status'])
      expect(screen.getByTestId(id)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show keys' }));
    expect(screen.getByTestId('keyboard')).toBeInTheDocument();
    expect(screen.getByTestId('keys-said')).toHaveTextContent('Keys shown.');
  });

  it('is a setting, so another page opens the same way', () => {
    useSettings.setState({ showKeys: false });
    render(<KeyboardDock />);
    expect(screen.queryByTestId('keyboard')).toBeNull();
    expect(screen.getByRole('button', { name: 'Show keys' })).toBeInTheDocument();
  });

  it('has a shortcut, but not while typing, with a modifier or on auto-repeat', () => {
    render(
      <>
        <input aria-label="Title" />
        <KeyboardDock />
      </>,
    );
    fireEvent.keyDown(screen.getByRole('textbox'), { code: 'KeyB' });
    fireEvent.keyDown(document.body, { code: 'KeyB', ctrlKey: true });
    fireEvent.keyDown(document.body, { code: 'KeyB', repeat: true });
    expect(useSettings.getState().showKeys).toBe(true);
    fireEvent.keyDown(document.body, { code: 'KeyB' });
    expect(useSettings.getState().showKeys).toBe(false);
    fireEvent.keyDown(document.body, { code: 'KeyB' });
    expect(useSettings.getState().showKeys).toBe(true);
  });

  it('keeps the keys under falling notes, without forgetting the choice', () => {
    useSettings.setState({ showKeys: false });
    const { rerender } = render(<KeyboardDock roll={<div />} />);
    expect(screen.getByTestId('keyboard')).toBeInTheDocument();
    expect(screen.queryByTestId('toggle-keys')).toBeNull();
    fireEvent.keyDown(document.body, { code: 'KeyB' });
    expect(useSettings.getState().showKeys).toBe(false);
    rerender(<KeyboardDock />);
    expect(screen.queryByTestId('keyboard')).toBeNull();
  });

  it('keeps the keys where they are the point of the page, and does not offer to hide them', () => {
    useSettings.setState({ showKeys: false });
    render(<KeyboardDock keepKeys />);
    expect(screen.getByTestId('keyboard')).toBeInTheDocument();
    expect(screen.queryByTestId('toggle-keys')).toBeNull();
    expect(screen.getByTestId('how-to-play')).not.toHaveTextContent('hides the keys');
    fireEvent.keyDown(document.body, { code: 'KeyB' });
    expect(useSettings.getState().showKeys).toBe(false);
  });
});
