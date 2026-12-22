import { computerKeyMap, HIDE_KEYS_KEY, OCTAVE_KEYS } from '@/core/input';
import { isBlack, keyName } from '@/ui/keyboard/layout';
import styles from '../page.module.css';
import { PageHeader } from '../PageHeader';

/** The computer keys, from the same map the keyboard uses. */
const KEYS = computerKeyMap();
const first = KEYS[0]!;
const last = KEYS.at(-1)!;
const blacks = KEYS.filter((k) => isBlack(k.midi));

export function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Inharmonia"
        lede="A practice room for piano harmony: chords, voicings, progressions, comping and fills."
      />
      <div className={styles.prose}>
        <h2>How it works</h2>
        <ul className={styles.list}>
          <li>
            Play with the on-screen keys, your computer keyboard or a MIDI keyboard (Chrome, Edge
            and other browsers with Web MIDI). Nothing needs installing.
          </li>
          <li>
            Your settings, progress and the progressions you write are kept in this browser only.
            There are no accounts and nothing is sent anywhere. You can export your progressions
            from the Progressions page and clear your progress on the Progress page.
          </li>
          <li>
            After the first visit the whole app, piano included, works offline. On a phone or
            desktop browser that supports it you can add it to your home screen or install it.
          </li>
        </ul>

        <h2>Keys and shortcuts</h2>
        <ul className={styles.list}>
          <li>
            <kbd>{first.label}</kbd> to <kbd>{last.label}</kbd> play {keyName(first.midi)} to{' '}
            {keyName(last.midi)}, with the black keys on the row above (
            {blacks.slice(0, 3).map((k, i) => (
              <span key={k.label}>
                {i ? ', ' : ''}
                <kbd>{k.label}</kbd>
              </span>
            ))}
            …). <kbd>{OCTAVE_KEYS.down.label}</kbd> and <kbd>{OCTAVE_KEYS.up.label}</kbd> shift down
            and up an octave.
          </li>
          <li>
            <kbd>Space</kbd> plays and pauses in the song, progression and fill players.
          </li>
          <li>
            <kbd>{HIDE_KEYS_KEY.label}</kbd> hides the keys on screen and shows them again. They
            stay on the Keyboard page, in the Studio and while notes fall onto them.
          </li>
          <li>
            In ear training, number keys pick an answer and <kbd>Enter</kbd> moves on.
          </li>
          <li>Every control works with Tab, arrow keys and Enter, and with a screen reader.</li>
        </ul>

        <h2>Piano sound</h2>
        <p>
          The piano is the <strong>Salamander Grand Piano</strong> by Alexander Holm, a Yamaha C5
          recorded and released under the{' '}
          <a
            href="https://creativecommons.org/licenses/by/3.0/"
            rel="license noopener"
            target="_blank"
          >
            Creative Commons Attribution 3.0
          </a>{' '}
          license. Inharmonia uses a subset of the samples (one every minor third) taken from the{' '}
          <a href="https://github.com/Tonejs/audio" rel="noopener" target="_blank">
            Tone.js audio repository
          </a>
          , trimmed and re-encoded to load quickly.
        </p>

        <h2>Built with</h2>
        <ul className={styles.list}>
          <li>
            <a href="https://tonejs.github.io/" rel="noopener" target="_blank">
              Tone.js
            </a>{' '}
            for the sampler and audio graph
          </li>
          <li>
            <a href="https://github.com/tonaljs/tonal" rel="noopener" target="_blank">
              Tonal
            </a>{' '}
            for music theory
          </li>
          <li>
            <a href="https://vite-pwa-org.netlify.app/" rel="noopener" target="_blank">
              Vite PWA
            </a>{' '}
            and Workbox for working offline
          </li>
          <li>
            <a
              href="https://fonts.google.com/specimen/Bricolage+Grotesque"
              rel="noopener"
              target="_blank"
            >
              Bricolage Grotesque
            </a>{' '}
            by Mathieu Triay, under the SIL Open Font License
          </li>
        </ul>

        <h2>Music</h2>
        <p>
          Exercises, progressions and fills are original or generic theory material, and
          progressions are named for how they sound, not for songs that use them. Songs are
          public-domain pieces, each from an early edition named on its page, or pieces their
          composers allow Inharmonia to share.
        </p>
      </div>
    </>
  );
}
