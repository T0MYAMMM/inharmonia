# Inharmonia

A calm practice room for piano harmony: chords, voicings, progressions, comping and fills, learned
hands-on at the keys.

**Try it:** [t0myammm.github.io/inharmonia](https://t0myammm.github.io/inharmonia/). It runs in
the browser, works offline once opened, and keeps everything you make on your device.

![The home page: a quiet room to practise harmony](docs/screenshots/readme/home.png)

| Songs, with falling notes                                                           | Chords                                                                     |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| ![Für Elise in Falling notes view](docs/screenshots/readme/song-falling-notes.png)  | ![D minor 7th, Drop 2 voicing](docs/screenshots/readme/chords.png)         |
| **Progressions**                                                                    | **Studio**                                                                 |
| ![ii–V–I in F with a broken-chord pattern](docs/screenshots/readme/progression.png) | ![A tune drawn on the MIDI piano roll](docs/screenshots/readme/studio.png) |

## Features

- **Songs.** Listen through a piece, then practise it: the app waits for each note, for either
  hand or both. A few songs come built in; the rest are in a catalogue you download one by one.
- **Chords and drills.** See how any chord is built and try its inversions and voicings. Then
  drill: the app names a chord and checks what you play, as strictly as you choose.
- **Progressions and comping.** Common progressions in Roman numerals, in any key, under a
  left-hand pattern. Practise each change, play along in time, or write and save your own.
- **Fills and runs.** Short fills between two chords, in any key. The tempo steps up as you play
  them clean.
- **Ear training.** Hear a chord, or four chords in a row, and name them.
- **Studio (beta).** Sing or hum a melody and get notes on the beat with suggested chords. Or
  compose on a multitrack MIDI piano roll, or open a `.mid` file.
- **Your songs.** What you make in Studio and your chord charts, saved privately in this browser.
  A recording of your voice is kept only if you choose.
- **Chord charts.** Type a chart, or paste a chord sheet and let the app estimate bar lengths from
  the lyrics. Transpose it, find an easier key, simplify the chords, and play along.
- **Progress.** Your best scores, your last seven days, and what to review today.
- **Export and import.** Songs, charts and progressions as readable JSON files, to back up or move
  to another device.
- **Offline.** Install it as an app. After the first visit it works without a connection.
- **MIDI.** Connect a MIDI keyboard from the keyboard dock on any page. Computer keys and touch
  work too.
- **Display.** Note names as letters, Roman numerals or not angka (Indonesian numbered notation),
  in a light or dark theme.

## Getting started

You need Node 20.19 or newer (`.nvmrc` pins 22, which CI uses).

```sh
npm install
npm run dev          # http://localhost:5173/inharmonia/
```

| Script                       | What it does                                                    |
| ---------------------------- | --------------------------------------------------------------- |
| `npm run dev`                | Dev server with hot reload                                      |
| `npm run build`              | Typecheck and build to `dist/`                                  |
| `npm run preview`            | Serve the production build                                      |
| `npm test`                   | Unit and component tests (Vitest); `test:watch` to keep running |
| `npm run test:e2e`           | Playwright tests, desktop and 360 px mobile                     |
| `npm run lint`               | ESLint                                                          |
| `npm run format`             | Prettier (write); `format:check` to verify                      |
| `npm run typecheck`          | TypeScript, strict                                              |
| `npm run songs`              | Build the song library; `-- --check` to verify                  |
| `npm run check`              | Lint, format check, typecheck, songs check, tests               |
| `npm run size`               | Check the home page's script size; run after `build`            |
| `npm run eval:transcription` | Score voice-to-notes on synthesized test melodies               |
| `npm run eval:timing`        | Score chord timing on a set of pasted chord sheets              |

Playwright needs a Chromium build: run `npx playwright install chromium` once.

## Project structure

```
config/               base path (site.ts), built-in and retired pieces (library.ts), mix (mix.ts)
docs/                 file format, piece source format, composing guide, development notes
e2e/                  Playwright tests
public/               piano samples, icons, and the song catalogue in public/library (generated)
scripts/              song library build, size budget, transcription and chord timing evals
src/
  core/               plain TypeScript, no React: theory, audio, input, MIDI, charts, formats
  state/              Zustand stores and IndexedDB storage: progress, your songs, downloads
  app/                router, layout, theme, shared audio and input services, PWA registration
  ui/                 shared components and the keyboard dock
  features/           one folder per page
  content/            built-in songs and their .piece sources, progressions, patterns, fills
  styles/             design tokens (light and dark) and global CSS
  test/               test setup
tools/chord-align/    offline Python tool: chord lengths, tempo and key from a recording
```

Keep `src/core` free of React, so it can be tested and run in Node.

## Contributing notes

- **The song library is generated.** `public/library/` and the built-in song files come from
  `npm run songs`. Run it after changing a `.piece` source; CI runs `npm run songs -- --check`
  and fails on a stale file.
- **File formats are versioned.** Exports, imports and the song index follow the formats and
  JSON Schemas in [docs/format](docs/format/README.md). Older files must keep importing, so a
  format change needs a new version, described there.
- **The base path lives in one place:** `BASE_PATH` in `config/site.ts`. Vite, the router and the
  Pages `404.html` fallback all read it.
- **Nothing leaves the device.** No accounts, no analytics, no third-party requests. Songs,
  charts, lyrics and recordings stay in the browser.
- **Samples load only where they are needed.** The piano samples load in rooms that play, not on
  the home page or in a room that doesn't.
- **Watch the size budget.** `npm run size` fails if the home page's scripts grow past the budget.
  CI runs it after the build.
- **Content must be yours, generic theory, or public domain.** Don't transcribe copyrighted songs.
  The public-domain rule is in [docs/format/source.md](docs/format/source.md#public-domain).

More detail, including the lesson format and how the library is built:
[docs/development.md](docs/development.md). Composers adding a song:
[docs/composing.md](docs/composing.md).

## Deployment

Pushes to `main` build and deploy to GitHub Pages through `.github/workflows/deploy.yml`. In the
repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** once.

CI (`.github/workflows/ci.yml`) runs lint, format check, typecheck, songs check, unit tests, build
and size budget, and the Playwright tests in a second job. `tools/chord-align` has its own
[README](tools/chord-align/README.md) and workflow (`chord-align.yml`), which runs only when the
tool changes.

## Credits

- Piano: **Salamander Grand Piano V3** by Alexander Holm, licensed
  [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The subset (one sample every minor
  third, A0 to C8) comes from the [Tone.js audio repository](https://github.com/Tonejs/audio). It
  was trimmed of leading silence, cut to 8 seconds with a fade-out, and re-encoded. See
  `public/samples/salamander/v1/LICENSE.txt`.
- Font: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), SIL Open
  Font License, self-hosted through Fontsource.
- [Tone.js](https://tonejs.github.io/) and [Tonal](https://github.com/tonaljs/tonal), MIT.
- [Vite PWA](https://vite-pwa-org.netlify.app/) and Workbox, MIT.
- [pitchy](https://github.com/ianprime0509/pitchy) and fft.js, MIT.
- [idb](https://github.com/jakearchibald/idb), ISC. Tests use
  [fake-indexeddb](https://github.com/dumbmatter/fakeIndexedDB), Apache-2.0.
- The settings (gear) icon is the `settings` icon from [Lucide](https://lucide.dev/), ISC,
  copyright Lucide Contributors.
- Catalogue pieces by invited composers stay theirs; they allow Inharmonia to distribute them free
  in the app. Public-domain pieces credit their composer and the early edition the notes come
  from.

## Licence

All rights reserved. The repository is public, so you can read the code, and GitHub's terms let
you fork it on GitHub, but there is no open-source licence: copying, changing or redistributing it
needs the author's permission (`"license": "UNLICENSED"` in `package.json`). The samples, font,
libraries and catalogue pieces credited above keep their own licences and terms.
