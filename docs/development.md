# Development notes

Reference for contributors: how the app fits together, the lesson format, the song library, chord
chart syntax, offline behaviour and audio. Setup and scripts are in the [README](../README.md).
The file format is in [docs/format](format/README.md), and adding a composer's song is in
[composing.md](composing.md).

## How the pieces talk

- `src/app/services.ts` owns one `AudioEngine`, one `NoteStream`, one `KeyLights` and a shared
  `Transport`. Every input source (pointer, computer keys, MIDI) feeds the `NoteStream`; a single
  subscriber plays the note and lights the key.
- The `Transport` is a lookahead scheduler. A worker ticks every 25 ms; each tick schedules
  everything due in the next 100 ms on the audio clock. Times come from a piecewise tempo map, so
  a tempo change mid-playback takes effect at the scheduling horizon with no drift. Loops,
  start-from-bar, pause and resume, per-hand mute, metronome, count-in and swing are all part of
  the transport and covered by tests with a fake clock.
- Tone.js is used only for the audio context, the sampler and the synth fallback. Its context
  runs with `lookAhead: 0` because the transport does the lookahead itself, and live notes play
  at `Tone.immediate()`.
- Visuals that follow playback run on `requestAnimationFrame` and read the transport's beat at
  `currentTime − outputLatency`, so the lights match what you hear. Keys subscribe to `KeyLights`
  one by one and update their `data-layers` attribute directly; the keyboard never re-renders
  while playing.
- The song player and the progression trainer share one player
  (`src/features/song/LessonPlayer.tsx` over `SongController`).

## Colour and notation

Amber is the right hand or the target note. Dusk blue is the left hand or chord tones. Red is a
wrong press. These colours are never decorative.

The note-name setting has three systems: **Letters** (spelled for the key, chords as symbols),
**Roman** (chords as Roman numerals) and **Not angka** (Indonesian numbered notation, do-based).
In not angka, minor keys use the relative major's do, so A minor shows "do = C" and the tonic is
6; chords stay as letter symbols, the way Indonesian songbooks print them. Roman numerals are
always read against the major scale of the tonic, with explicit accidentals, in every mode: in A
minor, `i ♭VII ♭VI V` is Am G F E.

## Adding a lesson

Lessons use the format in `src/core/content/types.ts`. A lesson is plain JSON-compatible data:

```ts
import { DEFAULT_RULES, LESSON_SCHEMA_VERSION, type Lesson } from '@/core/content/types';

export const myLesson: Lesson = {
  id: 'my-lesson',
  schemaVersion: LESSON_SCHEMA_VERSION,
  title: 'My lesson',
  kind: 'song',
  source: { kind: 'original', author: 'You' },
  key: { tonic: 'D', mode: 'major' },
  meter: { beats: 4, unit: 4 },
  tempo: { default: 76, min: 50, max: 110 },
  lhPattern: 'arpeggio-8ths',
  rules: DEFAULT_RULES, // right hand waits, left hand plays itself
  bars: [
    {
      chords: [{ symbol: 'Dmaj7', beats: 4, voicing: { notes: ['D2', 'A2', 'C#3', 'F#3'] } }],
      rh: [
        { note: 'A4', beats: 1 },
        { note: 'F#4', beats: 0.5 },
        { note: 'E4', beats: 0.5 },
        { note: 'F#4', beats: 2 },
      ],
    },
  ],
};
```

- `rh` beats in each bar should add up to the bar length. Use `"r"` for a rest.
- `tie: true` on a note ties it to the next note of the same hand, which must be the same pitch:
  the next one in the bar, or the first of the next bar. The pair sounds as one held note, and
  practice waits only for the first.
- A chord's `voicing` is either explicit notes or a style (`close`, `open`, `drop2`, `shell`,
  `rootless`) with an optional inversion.
- `lhPattern` names a left-hand pattern from `src/content/patterns.ts`; a bar with its own `lh`
  overrides it. Pattern steps pick voices from the chord's voicing by index (negative counts from
  the top), `'all'` for the whole voicing, or `'root'` / `'fifth'` for a bass note below it.
  Patterns restart on each chord and stop at the chord change. `lhFigure` gives a piece its own
  figure instead.
- `section` on a bar starts a titled section in the score ("Verse", "Chorus").
- Content must be original, generic theory material, or public domain. Do not transcribe
  copyrighted songs.

`compileLesson` (`src/core/content/compile.ts`) turns a lesson into bars, chords with resolved
voicings, and one timeline for the transport.

Songs are not written as TypeScript. They are JSON files in the export format, read by the same
reader as imports. The few built-in songs are bundled from `src/content/songs/`; every other song
is in the catalogue.

## The song library

- **Built-in songs** are named in `config/library.ts` and bundled from `src/content/songs/`, with
  an index at `src/content/songs/index.json`.
- **Catalogue songs** are one file each at `public/library/<piece>.json`, listed in
  `public/library/index.json` ([the song index](format/README.md#the-song-index)). They are not
  precached; each works offline once downloaded.
- **Downloading** (`src/state/download.ts`) checks the file name, the size cap (512 kB), its
  SHA-256 against the index and the catalogue rules before it is stored in its own IndexedDB
  database, `inharmonia-library`. Updates are never automatic: a new SHA-256 in the index shows
  **Update** on the song.
- **Retired pieces** are listed in `RETIRED_PIECES` in `config/library.ts`. Their links say the
  piece is no longer in Inharmonia, and their progress stays hidden.

### Building it

`npm run songs` (`scripts/build-songs.ts`, around the pure `src/core/library/build.ts`) builds
each `src/content/songs/sources/*.piece` into `src/content/songs/<piece>.json` (built in) or
`public/library/<piece>.json` (the catalogue), checks each composer's file in `public/library/`,
writes both indexes, and prints the bars where Easy merged notes, to check by ear.

`npm run songs -- --check` writes nothing and fails on a stale file, anything the reader refuses,
any catalogue rule (`src/core/library/rules.ts`), a misnamed file, a retired or duplicate id, a
song file over 512 kB, a stray song file among the built-ins, or an index over 50 kB gzipped.

### Arranged pieces

Pieces are written in a compact text format, one `.piece` file each
([docs/format/source.md](format/source.md)). The generator (`src/core/library/generate.ts`) makes
up to three versions:

- _Easy:_ the main theme in the nearest easy key (C, G or F; A, E or D minor), triads, and one
  held bass note per chord.
- _Medium:_ the main theme as written, chords up to sevenths, and a simple pattern for the meter.
- _Advanced:_ the fuller piece as written, original chords, and the piece's own left-hand figure.

A public-domain piece must pass both the life + 70 and the 96-years-published rule, checked from
the current year (`src/core/content/publicDomain.ts`); see
[source.md](format/source.md#public-domain). Notes come only from early editions.

## Chord chart syntax

Bar syntax (`src/core/charts/syntax.ts`):

```
| C | G/B | Am7 F | C . . G | N.C. | % | x2
```

`|` separates bars; chords in a bar split it evenly (`Am7 F` is two beats each); a dot adds a
beat to the chord before it (`C . . G` is three beats then one); `%` repeats the previous bar;
`N.C.` is no chord; a trailing `xN` repeats its line; `||`, `|:` and `:|` are read as bar lines.
Common spellings are normalized: `CΔ7` and `CMA7` become `Cmaj7`, `Cø` becomes `Cm7b5`, `C7(b9)`
becomes `C7b9`, `C6/9` becomes `C69`.

Pasted chord sheets are read by `src/core/charts/paste.ts`: chords over lyrics, inline `[C]`
chords, bar lines, and section names in English and Indonesian (Verse/Bait, Chorus/Reff and so
on). A line counts as chords when at least 60% of its words are chords. Bar lengths are estimated
from the syllables under each chord (`src/core/charts/timing.ts`); the steps are written out at
the top of that file, and other implementations can check themselves against
`timing.vectors.json`. Lyrics are dropped unless the user ticks **Keep lyrics**.

Limits: 24 sections, 32 bars per section, 40 form entries, 400 bars once the form is played out,
120 characters of lyrics a bar.

## Base path and offline

`BASE_PATH` in `config/site.ts` feeds Vite's `base`, the router `basename`, the PWA scope and
start URL, and the Pages `404.html` fallback. GitHub Pages has no SPA rewrites, so the build emits
a `404.html` that turns the requested path into a query string and redirects to the app, and
`index.html` restores the URL before the router reads it. To host at a domain root, set it to
`'/'`.

The production build is a PWA (`vite-plugin-pwa`, configured in `vite.config.ts`). The service
worker precaches the app, its styles, the self-hosted fonts, the icons and the library's index,
and updates itself in the background. `src/app/pwa.ts` registers it in production only.

The piano samples wait for a room that plays (one with a keyboard, Ear training, the progression
builder or Studio). Once one has opened and the page is idle, `src/app/sampleWarm.ts` caches them
in the one format this browser plays, unless the browser asks to save data. A visit that stays out
of those rooms fetches no samples. A simple synth plays until the piano samples have loaded.

## Audio notes

- Audio starts only from a user gesture, and only in a room that plays. The AudioContext is
  created synchronously inside the first `pointerup`, `touchend`, `click` or `keydown`, which iOS
  Safari requires; Tone.js and the piano load then. A gesture on a link or in a nav, and Tab,
  Shift, Ctrl, Alt, Meta or Escape, don't count. Every Play button also starts audio itself.
- Notes sustain while held. Every way a release can be lost ends them: `pointercancel` and lost
  pointer capture, window blur and a hidden page for computer keys, and a MIDI device
  disconnecting (its notes and sustain pedal are released).
- On iPhone, Web Audio is muted when the ring/silent switch is set to silent.
- The sample format is chosen with `canPlayType`: Ogg Vorbis where supported, MP3 otherwise. The
  loader (`src/core/audio/sampleLoader.ts`) trims MP3 encoder padding when the decoder hasn't, so
  MP3 and Ogg attacks land on the same frame in every browser.

## Tuning the mix

Every playback level is in the `MIX` object in `config/mix.ts`: `melody`, `leftHand`, `live`,
`practice`, `chords`, `fills` and `metronome`. Content never hard-codes levels: patterns mark
accented steps, and the compiler and audio engine read the numbers from `MIX`. Gains multiply
velocities and are capped at full scale.

## Evaluations

- `npm run eval:transcription` runs the voice-to-notes pipeline (`src/core/transcription`) over
  synthesized fixtures and prints onset, pitch, key and grid accuracy per fixture. No fixture uses
  audio or notes from existing songs.
- `npm run eval:timing` reads the chord sheets in `src/core/charts/timing.fixtures.ts` the way a
  paste does and scores the estimated bar lengths. The set is split into **tune** sheets, which set
  the constants in `timing.ts`, and **test** sheets, which never do. `-- --only tune` (or `test`)
  prints one half, `-- --lines` every line's bars, and `-- --write-vectors` rewrites
  `timing.vectors.json` after a deliberate change.

The unit tests pin both sets of results, so a regression fails `npm run check`.
