# Figma design system plan

The plan for **Inharmonia — Design System** in Figma, built from the app as it is on `main`
(`e981db1`, 2026-12-06). The code is the source of truth: `src/styles/tokens.css`,
`src/styles/global.css`, `src/ui/`, `src/features/`. Where it disagrees with `DESIGN.md`, the gap is
listed at the end.

Structure follows Thomas's other files (antarmoeka, cadence, ikimasho): Foundations, Icons,
Components, then screens.

## Figma pages

1. `Cover`: name, one line, the date it was taken from code.
2. `Foundations`: colour (primitives, semantic light/dark side by side, room colours), type scale,
   spacing, radius, elevation, control sizes, breakpoints.
3. `Icons`: the line icons the app draws (see below), 24-unit grid, 2px stroke, round caps.
4. `Components / Controls`
5. `Components / Shell`
6. `Components / Content`
7. `Components / Keyboard`
8. `Components / Overlays`
9. `Screens / Desktop` (1440 wide)
10. `Screens / Mobile` (390 wide)
11. `Screens / States`: open menus, dialogs, alternate views, dark mode.

## Variable collections

### `Primitives` (one mode, hidden from publishing)

| Group                           | Names and values                                                                                                                                                                                                                                                                        |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ink` (neutrals, light to dark) | 25 `#fbfcfd`, 50 `#f6f8f9`, 75 `#e7ecee`, 80 `#e4e9f0`, 100 `#dfe5ea`, 125 `#d9e0e8`, 150 `#c9d2da`, 175 `#b9c3cf`, 200 `#b9c3cc`, 300 `#97a4b6`, 350 `#8e9bab`, 500 `#57657a`, 700 `#2c3a4f`, 750 `#2b3748`, 800 `#1f2a3a`, 850 `#1c2838`, 900 `#1a2331`, 925 `#121924`, 950 `#0b1018` |
| `amber`                         | 500 `#e39b2d`, 400 `#f2b04a`                                                                                                                                                                                                                                                            |
| `dusk`                          | 300 `#c7d6e8`, 400 `#7fa6d6`, 500 `#4e73a0`, 550 `#466895`, 800 `#2c4566`                                                                                                                                                                                                               |
| `red`                           | 400 `#e0645c`, 500 `#c2413a`                                                                                                                                                                                                                                                            |
| `base`                          | white `#ffffff`                                                                                                                                                                                                                                                                         |
| `roll`                          | top `#101a2c`, bottom `#1c3047` (hard-coded in `Keyboard.module.css`, see gaps)                                                                                                                                                                                                         |

### `Color` (modes: `Light`, `Dark`): every fill and stroke binds here

| Token                                                            | Light                              | Dark                           |
| ---------------------------------------------------------------- | ---------------------------------- | ------------------------------ |
| `bg`                                                             | ink/75                             | ink/925                        |
| `surface`                                                        | ink/50                             | ink/900                        |
| `surface-sunk`                                                   | `#e6ebee`                          | `#202a39`                      |
| `ink`                                                            | ink/850                            | ink/80                         |
| `muted`                                                          | ink/500                            | ink/300                        |
| `line`                                                           | ink/150                            | ink/750                        |
| `primary`                                                        | → `ink`                            | → `ink`                        |
| `on-primary`                                                     | → `bg`                             | → `bg`                         |
| `primary-hover`                                                  | `#3a4553`                          | `#c4cad1`                      |
| `amber`                                                          | amber/500                          | amber/400                      |
| `on-amber`                                                       | ink/850                            | ink/925                        |
| `dusk`                                                           | dusk/500                           | dusk/400                       |
| `dusk-text`                                                      | dusk/550                           | dusk/400                       |
| `dusk-soft`                                                      | dusk/300                           | dusk/800                       |
| `on-dusk`                                                        | white                              | ink/925                        |
| `wrong`                                                          | red/500                            | red/400                        |
| `wrong-soft`                                                     | `#edd7d7`                          | `#3e2f39`                      |
| `focus`                                                          | → `dusk`                           | → `dusk`                       |
| `pencil`                                                         | `#7c848d`                          | `#8b929c`                      |
| `pencil-faint`                                                   | `#d3d7da`                          | `#3a4350`                      |
| `key/white`                                                      | ink/25                             | ink/125                        |
| `key/white-edge`                                                 | ink/200                            | ink/350                        |
| `key/black`                                                      | ink/850                            | ink/950                        |
| `key/black-top`                                                  | ink/700                            | ink/800                        |
| `key/pressed`                                                    | ink/100                            | ink/175                        |
| `key/roll-top`, `key/roll-bottom`                                | roll/top, roll/bottom              | same                           |
| `shadow/card-a`, `shadow/card-b`, `shadow/dock`, `shadow/option` | ink/850 at 4%, 25%, 35%; black 12% | black 20%, 60%, 70%; black 12% |

Room colours (same collection, `room/<room>/tint|line|deep`; only room art and the index wash use
them). Converted from the OKLCH values in tokens.css:

| Room         | Light tint / line / deep      | Dark tint / line / deep       |
| ------------ | ----------------------------- | ----------------------------- |
| songs        | `#f4e4ef` `#8d6683` `#653e5c` | `#362933` `#b791ad` `#e7c5de` |
| chords       | `#e0eee2` `#597f60` `#2f5838` | `#253227` `#84a98b` `#bbdbc0` |
| progressions | `#f0e5f3` `#85698d` `#5d4066` | `#332a36` `#ae93b7` `#dfc7e7` |
| fills        | `#dbefea` `#468176` `#11594e` | `#1f322e` `#74aba0` `#aedcd2` |
| ear          | `#eae7f5` `#776f90` `#504768` | `#2e2c37` `#a199ba` `#d3cce9` |
| studio       | `#daeef0` `#418087` `#05585f` | `#1e3234` `#71aab0` `#abdbe1` |
| progress     | `#e9ecdb` `#73794c` `#4c5121` | `#2d2f20` `#9da378` `#cfd5b0` |

### `Layout` (modes: `Desktop`, `Touch`)

`Touch` is `pointer: coarse` plus the phone gutter; mobile screens use it.

| Token                                                                       | Desktop                  | Touch  |
| --------------------------------------------------------------------------- | ------------------------ | ------ |
| `space/1..7`                                                                | 4, 8, 12, 16, 24, 32, 48 | same   |
| `radius/pill`, `radius/card`, `radius/sm`, `radius/control`, `radius/check` | 999, 18, 10, 10, 4       | same   |
| `radius/art` (CardArt panel, raw `12px` in `art.module.css`)                | 12                       | same   |
| `control/height`, `control/height-small`                                    | 40, 32                   | 44, 44 |
| `control/pad-x`, `control/pad-x-small`                                      | 12, 10                   | same   |
| `control/width-short`, `control/width-long`                                 | 112, 288                 | same   |
| `button/pad-x`, `button/pad-x-small`                                        | 20, 14                   | same   |
| `layout/gutter`                                                             | 32                       | 16     |
| `layout/content-max`, `layout/text-width`                                   | 1120, 704                | same   |
| `focus/width`, `focus/offset`                                               | 3, 2                     | same   |

Breakpoints (600 / 760 / 960) are documented on Foundations, not variables.

### Effect styles

`Elevation/Card` (two drop shadows: 0 1 0 `shadow/card-a`; 0 8 24 −16 `shadow/card-b`),
`Elevation/Dock` (0 −10 30 −18 `shadow/dock`), `Elevation/Option` (0 1 2 `shadow/option`, the
selected Segmented option), `Focus ring` (3px `focus` outline, as a stroke recipe). The outer ring
spread (5 = `focus/offset` + `focus/width`) is a raw value on purpose: it is used only here, so
there is no `focus/ring` variable (decided 2026-12-14).

## Text styles

Font: **Bricolage Grotesque** (variable, self-hosted in the app; the Google font in Figma). Mono:
the app uses the system `ui-monospace`; Figma uses **Roboto Mono** as a stand-in.

| Style                 | Size / line | Weight | Tracking | Source                          |
| --------------------- | ----------- | ------ | -------- | ------------------------------- |
| `Display/H1`          | 60 / 63     | 800    | −3.5%    | `h1` clamp max                  |
| `Display/H1 mobile`   | 36 / 38     | 800    | −3.5%    | `h1` clamp min                  |
| `Heading/H2`          | 32 / 34     | 800    | −3%      | `h2` max                        |
| `Heading/H2 mobile`   | 24 / 25     | 800    | −3%      | `h2` min                        |
| `Heading/Song title`  | 24 / 25     | 800    | −3%      | SongCard title                  |
| `Heading/Card title`  | 20 / 21     | 800    | −3%      | `--card-title-size`             |
| `Heading/H3`          | 18 / 19     | 600    | −1%      | `h3`                            |
| `Brand`               | 21.6 / 22   | 800    | −4%      | header brand                    |
| `Body/Lede`           | 18 / 27     | 400    | 0        | PageHeader lede                 |
| `Body/Default`        | 16 / 24     | 400    | 0        | body                            |
| `Body/Strong`         | 16 / 24     | 600    | 0        | `strong`                        |
| `Body/Small`          | 14 / 19.6   | 400    | 0        | hints, `.small`                 |
| `Control/Button`      | 15.6 / 16   | 600    | 0        | Button                          |
| `Control/Small`       | 14.4 / 16   | 600    | 0        | small Button, Segmented, Toggle |
| `Control/Field`       | 16 / 20     | 600    | 0        | text inputs, Select             |
| `Control/Field small` | 14 / 18     | 600    | 0        | small inputs                    |
| `Nav/Link`            | 15.2 / 20   | 600    | 0        | header nav                      |
| `Label`               | 13.6 / 17.7 | 600    | 0        | Field label (`muted`)           |
| `Meta`                | 14.4 / 20   | 600    | 0        | card credit and meta lines      |
| `Caption`             | 12 / 16     | 600    | 0        | level bars, keys hint           |
| `Legend`              | 13 / 16     | 400    | 0        | keyboard dock legend            |
| `Badge`               | 10.9 / 14   | 700    | 4%       | BETA badge                      |
| `Kbd`                 | 13.6 / 16   | 700    | 0        | `kbd`                           |
| `Mono`                | 14.4 / 21.6 | 400    | 0        | chart and JSON text areas       |

## Icons

From `src/ui/icons.tsx`, `src/features/studio/icons.tsx`, `src/app/Layout.tsx` and badges: Undo,
Redo, Chevron left, Chevron right, Chevron down, Close, Arrow down, More, Zoom time, Zoom pitch,
Speaker, Speaker muted, Piano, Settings (gear), Lock (private), Check (menu check item). Line icons:
24 grid, 2px stroke, round caps and joins, `currentColor` → bound to `ink`. Sizes as used: 16, 18, 20.

## Components

Every fill, stroke, radius, padding and gap binds to the variables above. States are variant
properties unless noted.

### Controls

- **Button**: Variant `primary | secondary | ghost` × Size `normal | small` × State
  `default | hover | pressed | focus | disabled` × Content `label | icon`. Pill radius, 1px `line`
  border (secondary), boolean `leading icon` and `trailing chevron`.
- **PlayButton**: primary Button instance, `Playing = false | true` (Play / Stop).
- **Toggle**: Tone `ink | amber | dusk` × Pressed `off | on` × Size `normal | small` × State
  `default | hover | focus`. Dot 9px, filled in the tone when on.
- **Segmented option**: State `default | hover | selected | disabled | focus`.
- **Segmented**: Options `2 | 3 | 4 | 5`, wraps (group radius = height/2), sunk background.
- **Select**: Size × Tone `ink | dusk` × State `default | hover | focus | disabled`.
- **Text input**: Size × State `empty | filled | hover | focus | error | disabled`.
- **Text area**: State `empty | filled | focus | error`; boolean `mono`.
- **Number input**: State `default | focus | error`; range suffix (e.g. `20–300`).
- **Slider**: label row (label + value, e.g. "Tempo · 105 bpm"), track, thumb; Width
  `short | long | fill`; State `default | focus | disabled`.
- **Checkbox**, **Radio**: Checked × State `default | focus | disabled`.
- **Field**: label, control slot, hint, error (red dot + text); Layout `stacked | inline`; State
  `default | error`.
- **Chip toggle**: the pressed pills of Chord drill and filters; Pressed × State.
- **File picker**: Button + file name; **Drop zone** (Import): State `default | drag-over`.
- **Kbd**, **Beta badge**, **Private badge**.

### Shell

- **Nav link**: State `default | hover | current`.
- **App header**: Breakpoint `desktop | mobile` (mobile: brand + settings row, nav wraps to two
  rows); settings button `closed | open`.
- **Settings popover**: Volume slider, Note names Segmented (Letters, Roman, Not angka), Theme
  Segmented (Auto, Light, Dark).
- **Page header**: crumb (bool), h1, beta tag (bool), lede, actions slot, Room line (index pages:
  36×6 bar in `room/*/line`); Breakpoint `desktop | mobile`.
- **Footer**: Keyboard, About links; "Everything you do here stays in this browser."
- **Room wash**: the index-page gradient (`room/*/tint` → `bg`, 340px), Room = 7.

### Keyboard

- **Key**: Color `white | black` × State `default | pressed | right hand | left hand | target |
wrong`; optional computer-key letter and note label.
- **Keyboard**: Range `2 octaves | 3 octaves`, built from Key instances.
- **Dock legend**: Right hand / Left hand swatches, feedback text, and the Legend end (a
  right-aligned wrapping row: Full screen, action, Computer keys Toggle, keys hint). Variant
  `Action = off | on` (on: the phone dock action sits before the input and the end group wraps to
  its own line); booleans `Full screen`, `Feedback`.
- **Keyboard dock**: Breakpoint `desktop | mobile`; with action button (mobile, panel scrolled
  away); with **Falling notes roll** (dark roll above the keys).
- **Audio notice**: `loading samples | failed, using synth`.

### Content

- **Card**: title, body, actions slot.
- **Room card** (Home): art panel + title + text; Room = 7, plus the wide Progress row.
- **Room art**: one simplified drawing per room (song roll, mini keys, voice lines, fill run,
  chord wave, MIDI file page, week dots), in room colours.
- **Song card**: art, title, credit, key/metre, summary, level buttons, action; State
  `default | downloaded | offline (download disabled)`.
- **Level button**: Easy / Medium / Advanced with bar count; Selected.
- **Progression card**, **Fill card**, **Studio way card**, **Start tile** (Progress "Somewhere to
  start").
- **Score bar**: bar number, chord (dusk), note chips; State `default | current (ink ring)`.
- **Note chip**: State `default | current | rest`.
- **Chord bar** (progressions, fills): number, chord, numeral; State `default | current`.
- **Chord readout**: big root + quality; **Built tile** (note + degree).
- **Ear answer**: number + label; State `default | right | wrong | disabled`.
- **Progress track** (4px), **Week dots**.
- **Disclosure** ("Playing style & arrangement"): `closed | open`.
- **Empty note**: the muted inline "Nothing saved yet…" block.

### Overlays

- **Menu panel** with **Menu item** (`default | hover | focus | disabled`, optional description),
  **Menu check item** (checked), **Menu separator**. Used by Send to, Export, File.
- **Dialog**: title, body, actions (Send dialog, Paste JSON).

## Screens

Each at desktop 1440 (`Layout: Desktop`) and mobile 390 (`Layout: Touch`), light mode, from
component instances, sample data only (the built-in public-domain catalogue and the app's own
progressions and fills).

| #   | Screen                         | Route                   |
| --- | ------------------------------ | ----------------------- |
| 1   | Home                           | `/`                     |
| 2   | Songs                          | `/songs`                |
| 3   | Song (Für Elise, Overview)     | `/songs/fur-elise-easy` |
| 4   | New chord chart                | `/songs/charts/new`     |
| 5   | Chords                         | `/chords`               |
| 6   | Chord drill                    | `/chords/drill`         |
| 7   | Chords you know                | `/chords/known`         |
| 8   | Progressions                   | `/progressions`         |
| 9   | Progression (ii–V–I)           | `/progressions/ii-v-i`  |
| 10  | New progression                | `/progressions/new`     |
| 11  | Fills and runs                 | `/fills`                |
| 12  | Fill (Stepping up to the root) | `/fills/step-up`        |
| 13  | Ear training                   | `/ear`                  |
| 14  | Progress (empty)               | `/progress`             |
| 15  | Studio                         | `/studio`               |
| 16  | MIDI piano-roll editor         | `/studio` → New MIDI    |
| 17  | Keyboard sandbox               | `/keyboard`             |
| 18  | About                          | `/about`                |
| 19  | Not found                      | `/*`                    |

Long pages are cropped at a sensible break (Songs catalogue, Fills) with the footer kept.

States (desktop): Settings open, Send to menu open, Song: Follow along, Song: Falling notes, Ear
training: answering, Paste JSON dialog, Songs offline (downloads disabled), Songs catalogue loading,
Songs catalogue unreachable, Home and Chords in dark mode, Home first visit (desktop and mobile).

Dark (`Screens / Dark`): all 19 desktop and all 19 mobile screens with `Color: Dark`.

Left out: Compose (`/compose`, a composer tool not linked from the app), and Chart, My song and
Edit song, which need saved user data (they reuse the Song and Studio components).

## Code vs DESIGN.md

- DESIGN.md says no colour lives outside tokens.css. The keyboard's falling-notes roll uses a
  hard-coded gradient (`#101a2c` → `#1c3047`, same in both themes), wrong keys use `#fff` text, and
  Segmented and the MIDI workspace use raw `rgb(0 0 0 / …)` shadows. The Figma file names them as
  variables (`key/roll-*`, `shadow/option`) so they are visible.
- `CardArt` (`art.module.css`) uses a raw `border-radius: 12px`, not a token; the Figma file names
  it `radius/art`. On phones (≤600px) the panel runs edge to edge across the card top (64 high,
  top corners `radius-card − 1`); the Figma cards keep it inset (see Left).
- The mono font is the system `ui-monospace`; there is no project mono face.
- The app has no accounts or backend (DESIGN.md "Privacy and offline"); everything stays in the
  browser. There are no sign-in screens to draw.

## Resume point (2026-12-14, cleanup)

Thomas answered the round-3 open questions. This cleanup used 3 Figma calls (create_session, one
`use_figma`, the version save), none failed. Session `6383a35e-fc85-41d9-94a4-6694c6274074`. Version
saved in Figma ("Cleanup 2026-12-14: hidden old layers removed"). The round-3 "Left" list below is
superseded by this one.

Done:

1. Deleted the hidden old first-visit step layers `55:2316`, `55:2317` (desktop) and `57:9390`,
   `57:9391` (mobile), and the hidden old dock action `23:350` on the mobile **Keyboard dock**.
   Each was checked first: hidden, not a component, not inside an instance, no prototype
   reactions, and no component property reference except `23:350` → `Action button#23:0`.
2. Focus ring: decided (Thomas, 2026-12-14) **not** to add a `focus/ring` variable. The outer ring
   spread (`focus/offset + focus/width` = 5) stays a raw, documented value, because it is used in
   one place only (the `Focus ring` stroke recipe).

Left, in order:

1. The `Action button#23:0` property on **Keyboard dock** (set `23:454`) was **not** deleted: the
   check found a visible layer still bound to it, `23:192` "Action button" (`visible` →
   `Action button#23:0`), outside the mobile variant. Round 3 said the property no longer
   controlled a visible layer; that holds only for the mobile variant. Decide whether `23:192`
   (likely the desktop dock's top-row button) should go too, since the desktop dock has no action
   in the app; then the property can be removed.

## Resume point (2026-12-14, round 3)

Superseded by the 2026-12-14 cleanup resume point above.

Polish round 3 used 16 of its 20 Figma calls (create_session and the version save included). One
call failed on a page-context error (`combineAsVariants` outside the component's page) and was
retried; no call failed because of the quota. Session `f7d567cf-e07b-418f-bd01-c0f27b9c58b7`.
Version saved in Figma ("Polish round 3 2026-12-14"). The round-2 "Left" list below is superseded
by this one.

Done:

1. **Dock legend** is now a component set `80:873` with `Action = off | on` (`23:158` off, `80:859`
   on); the booleans are `Full screen#80:0` and `Feedback#80:1`. `Legend end` `23:166` is a
   horizontal wrapping row (gap 16 / 6, as `gap: inherit` of `.legend`), right aligned, filling the
   rest of the legend line, order Full screen, Action button, input, Keys hint (the hint hugs its
   text). Checked: desktop falling-notes legend `44:1694` reads Full screen, Computer keys, hint on
   one line at the right; mobile docks without an action keep "Tap the keys" on the swatch line at
   the right edge.
2. Mobile dock action: a Play Button instance (`79:4`, primary small) sits in the legend end before
   the input. In `Action = on` the end group has min width 203 (Play 60 + 16 + Tap the keys 127), so
   it wraps to its own right-aligned line, as `.legendEnd` (inline-flex) does on a phone. The
   mobile **Keyboard dock** `23:334` exposes the nested Dock legend (`Action` shows on the dock).
   Its old top-row button `23:350` is hidden and renamed "Action button (old, hidden)", not
   deleted, and the dock's `Action button#23:0` boolean no longer controls a visible layer. The four
   screens that had the action (Song, Progression ii–V–I, light and dark) now use `Action = on`;
   dock heights are unchanged (245 with the action, 223 without).
3. Fill chord symbol: mobile Fill `36:3438` and dark `64:8096` 20.8 (`1.3rem` at ≤600px); desktop
   Fill `32:2154` and dark `64:3861` were 20 (the Chord bar default, `1.25rem` as in chords) and are
   now 25.6 (`.chordSymbol` `1.6rem`).
4. Mobile Ear training `36:3878` (and dark `64:8122`): already folded, "Pickers (folded)" `54:3142`
   (`64:8127`) is a closed Disclosure reading "Chord quality · Major or minor", matching
   `EarPage.tsx` (exercise label · level name, `small` only). No change.
5. Re-stack: Screens / Mobile rows now have a 200 gap (row 2 y 3997 → 3859, row 3 6481 → 6343);
   Screens / Dark mobile row 2 y 11608 → 11470. Desktop rows were already 200 apart.
6. QA screenshots: mobile Song dock (Play + Tap the keys on their own right-aligned line), mobile
   Chords dock (Tap the keys on the swatch line), mobile Fill chord pair at 20.8, desktop
   falling-notes legend. No differences left against the code.

Left, in order:

1. Waiting on Thomas: remove the hidden old dock action `23:350` and the now unused
   `Action button#23:0` property on **Keyboard dock**.
2. Waiting on Thomas, unchanged: the focus-ring spread (`focus/ring` variable or leave documented)
   and removing the hidden first-visit step layers.

## Resume point (2026-12-13, round 2)

Superseded by the 2026-12-14 round 3 resume point above.

Polish round 2 used 19 of its 20 Figma calls (create_session included), none failed, no rate
limit hit. Session `493d2e58-8423-4e74-9fd9-21b37b1befc6`. Version saved in Figma ("Polish round 2
2026-12-13"). The round-1 "Left" list below is superseded by this one.

Done:

1. Visual check of the frames left from 2026-12-09, against the code:
   - Send to menu over the dock `44:1087`: matches `SongView` (one item, Studio, note "Edit it on a
     piano roll, as it plays now"; the menu list is z 50 over the dock's z 20). No change.
   - Falling notes dock `44:1660`: the app shows a **Full screen** button in the legend end when the
     roll is on (`KeyboardDock.tsx`, `.fullScreenButton`). **Dock legend** `23:158` has a new
     `Full screen` boolean (default off) on a pill button `75:7677` (`surface` fill, `line` stroke,
     `radius/pill`, min height `control/height-small`, padding 6/13 raw, Bold 13.12 `ink`), first in
     `Legend end`; it is on in the falling-notes dock `44:1694`. The desktop dock has no Play
     action, as in the app (the dock action is phone-only, when Play has scrolled away).
   - Ear answering `45:1402` (also desktop Ear `33:2223` and its dark copy `64:3887`): the Exercise
     Segmented was clipped at 320 ("Progressi…"). Both Fields and Segmenteds now hug their options
     (366, 380; Level now shows Mixed too), row gap `space/3` and wrapping, as `.controls`.
   - Other mobile docks: the legend's "Play C4, then E4." is practice feedback (`LessonPlayer` passes
     it only outside Listen), so the **Dock legend** `Feedback` text is now behind a `Feedback`
     boolean, default off; every screen is in Listen mode. The Fill and Keyboard sandbox pages pass
     no dock action, so `Action button` is off on mobile Fill `36:3462`, Keyboard sandbox `36:4556`
     and their dark copies. Mobile docks had an 80px empty band above the keys (the hidden roll's
     space in a fixed `Keys` frame with an absolute keyboard): the mobile **Keyboard dock** `23:334`
     now holds the keyboard in `Keyboard viewport` `76:14877` (358 × 150, clipped, keyboard x −121
     kept so C4 stays centred) and `Keys` hugs, so a dock without the roll is 80 shorter (mobile Fill
     dock 223, Song dock 245). The Mobile page rows were not re-stacked: the gaps between rows grew,
     nothing overlaps.
2. Fill screens (desktop `32:2154`, mobile `36:3438`, dark `64:3861`, `64:8096`): in the app's order
   (`FillPage.tsx`): Mode row, Play and tempo, status line, chord pair, hit tiles, key settings,
   about. The chord pair is two equal columns with gap `space/3` (`.chordPair`), card labels
   "Bar 1" / "Bar 2" (`FillStrip.tsx`), mobile card padding 8/12 (raw, as the ≤600px rule). Mobile:
   the key settings fold into a closed **Disclosure** "C · V7 → I" (`75:7666`, dark `75:7672`; the
   old fields `36:3443`, `64:8101` are hidden, not deleted), the Segmented hugs its options, the
   Chords toggle sits at the end of its own line (`End` frame), the tempo slider is 320 wide
   (`min(100%, 320px)`).
3. Component default copy: **Song card** (all 6 variants) summary is now the catalogue's "The
   opening of Beethoven's bagatelle, from its first printing in 1867, over its rippling left
   hand.", the three levels each read "9 bars" (`index.json`), and the art's time signature reads
   3/8 to match the meta line (the drawn notes stay illustrative). The open **Disclosure** body is
   the app's own note under Playing style & arrangement: "These settings affect playback and
   practice only; the original song stays unchanged. Fill-ins play only where they do not overlap
   the melody." **Progression card** and **Fill card** defaults already matched
   `progressions.ts` / `fills.ts`.
4. Raw sizes with no token: no Figma variable matches any of them, and the code writes each one raw
   too, so they stay raw and are documented here:
   - Segmented group padding 3, option gap 2 (`Segmented.module.css`).
   - Kbd radius 6 (`global.css`), Ear answer number radius 6 (`ear.module.css`).
   - Room line 36 × 6 (`rooms.css`).
   - Menu item min height 44 at every width (`Menu.module.css`): not `control/height` (40 on
     desktop).
   - Dialog widths 512 (Send to, `32rem`) and 640 (Paste JSON, `40rem`).
   - Bar and chord card radius 14 (`Score`, `fills`, `studio`, `editor`, `transfer`).
   - Chip radius 8 (`midiWorkspace`, `progressions`): same value as `space/2`, but that is a gap
     token, so it is not bound to a radius.
   - New this round: Full screen button padding 6/13 and mobile Fill chord card padding 8/12.

QA (round 2): screenshots of the Send to state, Falling notes state, Ear answering, mobile Fill
(before and after), the mobile Fill and Song docks after the viewport fix, the falling-notes legend
and the Ear pickers row. The Full screen button has 0 unbound paints. No new app findings.

Left, in order:

1. Dock legend `Legend end` is a vertical stack (2026-12-09, so phones wrap), so Full screen sits
   above Computer keys; the app's `.legendEnd` is one wrapping row (Full screen, input, hint), right
   aligned. Make it a horizontal wrapping row and re-check the mobile docks.
2. Mobile dock action: the app puts the action inside the legend end, before the input
   ("Play", then "Tap the keys", right aligned); the **Keyboard dock** keeps `Action button` in its
   top row at the far right.
3. Mobile Fill chord symbol is 1.3rem (20.8) at ≤600px in the app; the Chord bar instances keep the
   desktop size.
4. Mobile Ear training `36:3878`: the app now folds the pickers on phones into a Disclosure
   ("Chord quality · Major or minor", `EarPage.tsx`); not checked this round.
5. Waiting on Thomas, unchanged: the focus-ring spread (`focus/ring` variable or leave documented)
   and removing the hidden first-visit step layers.

## Resume point (2026-12-13)

Superseded by the 2026-12-13 round 2 resume point above.

Batch 2026-12-13 (polish, after the 12-12 Delivery Gate) used 11 of its 12 Figma calls (1 failed:
a swap loop read a nested instance that the previous swap had replaced; the retry resolved all
instances first). No rate limit hit. Session `cda279b4-229d-4236-a028-13107b96098f`. Version saved
in Figma ("Polish batch 2026-12-13"). The 2026-12-12 "Left" list is superseded by this one.

Done:

1. Phone `CardArt`: **Room card** `26:159`, **Song card** `27:141` and **Studio way card** `27:192`
   have a new `Breakpoint=desktop|mobile` property. Mobile variants (Room `68:20` … `68:254`, Song
   `68:312`, `68:365`, `68:418`, Way `68:453`, `68:470`, `68:493`): the art panel is absolute at
   x 1 / y 1, stretches with the card (inside the 1px border), 64 high, padding 0 16, radius
   17 17 0 0 (`radius-card − 1`, raw), and the card's top padding is 77 (1 + 64 + `space-3`), as
   `.cardArt` at ≤600px. The wide `Room=progress row` has no mobile variant (not a top-panel card).
   All 16 card instances on Screens / Mobile and the 16 on the dark mobile screens use
   `Breakpoint=mobile`; text overrides survived the swap.
2. Input ring: the `Dot` ellipse in every **Toggle** variant (set `7:160`, 36 dots) is 8 × 8 with a
   1.5 inside stroke, as `.inputDot` (border-box). The Dock legend's Computer keys ring follows.
3. Room art scaling: in each **Room art** variant the `Art drawing` frame fills the panel with its
   aspect ratio locked and `maxWidth` = its own width (240, 253, 192, 182.4, 250, 190, 208), vectors
   on Scale constraints. It shrinks proportionally where the panel is narrower (desktop chords room
   card: 202 × 35.9) and keeps its size where it fits, like `max-width: 100%` with `height: 44px`.
4. First visit (`55:2314` desktop, `57:9388` mobile): the three steps are one text, `Steps list`
   (`55:2315`, `57:9389`), an ordered list (Figma list type ORDERED, list spacing 8) with the typed
   "1. 2. 3." removed; bold lead-ins, underlines and links kept. The old step 2 and 3 layers
   (`55:2316`, `55:2317`, `57:9390`, `57:9391`) are hidden, not deleted. The dark screens hold no
   first-visit frame.
5. Mobile ii–V–I chord bars (`36:2801`, dark `64:8060`): two equal columns (175 each), gap and row
   gap bound to `space/2`, as Score `.grid` at ≤760px.
6. `Elevation/Card` dark offsets: new number variables in `Color` (scope effect, code syntax
   `var(--shadow-card)`): `shadow/card-b-y` 8 / 10, `shadow/card-b-blur` 24 / 28,
   `shadow/card-b-spread` −16 / −18 (light / dark), bound to the style's second layer. The first
   layer (0 1 0) is the same in both modes; its colour was already per mode.

QA (2026-12-13): screenshots of the mobile room cards (light and dark), a mobile Song card, the
mobile first visit, the Room card set with both breakpoints, and the light and dark ii–V–I bars.
No new app findings.

Left, in order:

1. Focus-ring spread is still raw: the outer ring needs `focus/offset + focus/width` (5), which a
   variable cannot compute; add a derived `focus/ring` variable or leave it documented.
2. The hidden old first-visit step layers can be removed once Thomas agrees.
3. Unchanged: component default copy, raw sizes with no token, the unchecked visuals of the
   2026-12-09 list (other mobile docks, Send to menu over the dock, Falling notes Play action, Ear
   answering control), mobile Fill chord bars re-check.

## Resume point (2026-12-12)

Superseded by the 2026-12-13 resume point above.

Batch 2026-12-12 used 24 of its 30 Figma calls (3 failed: two inspection reads, one label lookup),
no rate limit hit. Session `d1a04362-8307-4938-baf9-3f49cd8f99c3`. Building ran in a Sonnet
subagent (15 calls); QA and two text fixes ran in the main thread. Version saved in Figma
("Delivery Gate batch 2026-12-12"). The 2026-12-11 "Left" list is superseded by this one.

Done (the six gate items of 2026-12-11):

1. Phone keys: **Keyboard** has a new `Size=desktop|phone` property (phone variants `63:234`
   2 octaves, `63:325` 3 octaves): white keys 40 × 150 (radius 0 0 7 7), black keys 24 × 93
   (radius 0 0 5 5), centred on the white-key boundary, no computer-key letters. The mobile
   **Keyboard dock** `23:334` uses the 3-octave phone keyboard, clipped to the dock and centred on
   middle C (falling-note positions in that dock are illustrative). All mobile docks follow; the
   Mobile page was re-stacked (rows at y 0, 3997, 6481) so the taller docks don't overlap. The
   dock's input dot is now an unfilled ring with a 1.5 `muted` stroke, as `.inputDot` without
   `data-on`.
2. Catalogue states on Screens / States: `Songs — catalogue loading` `64:142` ("Looking at the
   catalogue…" in the note style) and `Songs — catalogue unreachable` `64:406` (box as
   `.unreachable`: 12/16 padding, `radius/sm`, `line` stroke, `surface` fill, max 704, gap
   `space/2`, text "The catalogue couldn't be reached. Inharmonia couldn't be reached. Check your
   connection, then try again." and a small secondary **Button** "Try again" `64:624`). Filters and
   grid removed, as the app renders neither until the catalogue is ready.
3. Dark: new page `Screens / Dark` after States with every desktop screen (`64:3556` Home …
   `64:4128`) and every mobile screen (`64:7804` Home … `64:8359`), each `Color: Dark`, mobile
   keeping `Layout: Touch`. 0 unbound paints on the page.
4. Room art: the seven **Room art** variants (set `26:63`) hold the app's own drawings, rendered
   from `RoomArt.tsx` (StaffBars of Twinkle with the 2/4 signature, MiniKeys Cmaj7, VoiceLines
   ii–V–I, FillRun run-up, ChordWave C, SungToNotes Twinkle, WeekDots) and imported as vectors;
   every paint is bound to `room/<room>/line|deep|tint` (guide = line at 35%) or `surface`. Each
   variant is the `CardArt` panel: 68 high, padding 0/14, centred, clipped, room tint,
   `radius/art`. Song cards (`27:58`, `27:86`, `27:114`) moved to the 68-high panel too.
5. `radius/art` = 12 (`VariableID:62:2`, both Layout modes, corner-radius scope) bound on the room
   art and the Studio way-art panels (`58:3712`, `58:3719`, `58:3732`, now 68 high). Desktop Studio
   Bars select `53:3622` is 88 wide, fixed.
6. First visit (`55:2294` desktop, `57:9382` mobile) checked against `HomePage.tsx`: steps 2 and 3
   already matched; mobile step 1 lacked "Try them on the keyboard page." and has it now. All six
   step texts restyled the same way (bold lead-in, underlined link words). The mobile keys spot
   `57:9393` shows no labels, as `KeysSpot labels={false}` on touch.

Also fixed in QA: the offline note `59:2879` and the unreachable text `64:623` were 14px `muted`;
the app's `.offline, .unreachable` sets only weight 600, so they are now `Body/Strong` (16/600) in
`ink`.

QA (2026-12-12): screenshots read against the code: Home dark `64:3556` (room art in dark room
colours; MiniKeys uses `surface` for white keys and the room line for black keys, as
`art.module.css`), mobile Song `36:718` (phone keys, dock), catalogue unreachable `64:406`, mobile
first visit `57:9320`. Scripted audit of Components and Screens pages, Dark included: 0 unbound
solid paints, 0 detached instances, 1 loose shape (the Paste JSON scrim `45:1548`, known).

Left, in order (none of them a gate item):

1. Phone `CardArt`: the app runs the art panel edge to edge across the card top on ≤600px (64
   high, padding 0 16, top corners `radius-card − 1`, bottom square). Room cards, Song cards and way
   cards on Screens / Mobile keep the inset desktop panel. Needs a `Breakpoint` on those card
   components.
2. Input ring is 9 × 9 (app 8 × 8): it is an instance inside the Dock legend and the override
   refuses a resize; fix in the shared chip component.
3. Room art wider than the card's inner width (chords 253, ear 250) is clipped at the panel edge;
   the app scales the SVG down (`max-width: 100%`). Barely visible at 1440.
4. First-visit steps carry "1. 2. 3." in the text; the app uses an `<ol>`. Same look, different
   structure.
5. Unchanged: component default copy, mobile ii–V–I chord bars, the unchecked visuals of the
   2026-12-09 list, and the queued 2026-12-06 fixes (focus-ring spread, `Elevation/Card` dark
   offsets, raw sizes).

### Delivery Gate (2026-12-12)

Rules: `~/products/antarmoeka/rules/UI-RULES.md` plus antislop (mode during). Figma file, not a
build: checks by audit script, screenshot and code reading (R-35). Design Read unchanged: a calm
practice room for people learning piano harmony, ink on paper, ENERGY 1 / RHYTHM 2 / MOTION 1.

- R-02 em dash in new UI copy: PASS, all new copy is the app's own strings.
- R-03 / OVER-02 / OVER-03 / OVER-04 mobile: PASS for mobile Song, mobile first visit and the
  docks (no overlap after the re-stack). Phone art panel inset, not edge to edge (Left 1).
- R-17 / R-18 / R-38 invented data: PASS, sample data is the public-domain catalogue and the app's
  own content.
- R-23 assets: PASS, room art is the app's own SVG output.
- R-25 / COLOR-01 / COLOR-02 contrast, both themes: PASS. Every screen has a dark frame, every
  paint bound to `Color` variables (0 unbound), Home dark read by screenshot.
- R-27 / STATE-01 / STATE-02 states: PASS. Empty (Progress, Sequence, Made by you), loading
  (catalogue), error (catalogue unreachable), offline and Not found are drawn.
- CONSIST-03 tokens: PASS, 0 unbound solid paints, 0 detached instances, the one known scrim; art
  radius now `radius/art`.
- CONSIST-01 / SLOP-02: PASS, room cards show real room art, no placeholders.
- ALIGN-01 sibling controls: PASS.
- Liveliness: one focal point per screen, one accent, staff motif in footer, score and room art.
  PASS.
- Result: **PASS**. The six open items of 2026-12-11 are closed. Left 1–4 are fidelity polish
  recorded for a later batch, not gate failures.

App findings (2026-12-12): none new. UF-001 to UF-004 stay open in `.claude/ui-findings.md`.

## Resume point (2026-12-11)

Superseded by the 2026-12-12 resume point above.

Batch 2026-12-11 used 24 of its 30 Figma calls (1 failed), no rate limit hit. Session
`3765e2a7-9bad-4d99-b747-b71511c12db6`. The 2026-12-10 "Left" list below is superseded by this one.

Done:

- Songs offline state `45:1591` rebuilt from the current desktop Songs (`57:1414` inside it). The
  offline note `59:2878` now matches the app: copy "You're offline. Downloads need a connection."
  (`LIBRARY_MESSAGES.offline`), inside the Catalogue section after its intro and before the
  filters, as a box (12/16 padding, `radius/sm`, `line` stroke, `surface` fill, as `.offline` in
  `SongsPage.module.css`). The six catalogue cards use `State=offline`.
- Songs grids, desktop `30:251` and offline `45:1591`: cards share one height per grid (377 for
  Your songs, 425 for the catalogue), as the app's `grid-auto-rows: 1fr`.
- Song bars: chips show letters without octaves (desktop `31:478` bars 1–5, mobile `36:718` bars
  1–4). Score bar component set has a new hidden `Summary` text and boolean `Summary#57:0`; mobile
  bar 2 (6 notes, density "wide") shows "6 notes · Use Follow along to see each note".
- Card titles: Sequence, Set up the take, Sing and Voicing (desktop `31:1240`, mobile `36:1744`) use
  `Heading/Card title` (20px, `--card-title-size`). Desktop Studio Bars select hugs its content.
  Desktop Sequence Add sits on the input row (`57:4843`).
- Home first visit, mobile `57:9320` on Screens / States (x 1520, `Layout: Touch`), "New here?" card
  `57:9382` with the touch copy for step 1.
- Studio way cards (component variants `27:153`, `27:166`, `27:179`) each have their own line art:
  sung wave to notes `58:3712`, piano roll grid `58:3719`, MIDI file page to roll strips `58:3732`.
- Touch docks: every dock on Screens / Mobile and the mobile first visit now matches a phone, as
  the app does under `(pointer: coarse)`/no hover: computer-key letters hidden (146 hint nodes),
  "Keys A to ' play…" line hidden, input status reads "Tap the keys" (`inputLabel` for touch).
- Footer: checked against `Layout.module.css`; the striped band with a bar at the right is the
  app's own staff (five hairlines and a final barline), not a defect. No change.

QA (2026-12-11):

- Scripted audit of every Foundations, Icons, Components and Screens page: 0 solid paints without a
  variable, 0 frames named like a component outside an instance (no detached instances), 1 loose
  shape (the Paste JSON scrim on States, known). Instances: Desktop 1004, Mobile 880, States 699.
- Screens read against the code: Songs offline, mobile Home first visit, mobile Song, desktop
  Studio, desktop Sequence card. Gaps found and fixed: offline note copy and place, unequal card
  heights, desktop-only keyboard hints on phone docks.

Left, in order:

1. Phone keys: the app draws keys 40 wide and 150 tall on phones (`Keyboard.module.css`, coarse
   pointer, ≤600px); the Figma mobile docks use the desktop key size (about 33 × 130). The dock's
   input dot is filled; in the app it is filled only for MIDI (`data-on`).
2. Catalogue loading ("Looking at the catalogue…") and unreachable ("The catalogue couldn't be
   reached." with Try again) states are not drawn.
3. Dark mode exists for Home and Chords only; the other screens have no dark frame.
4. Room art on the room cards (Home, Songs, Chords…) is still bar placeholders; the app draws staff
   notation, a keyboard, line drawings and roll strips (`src/ui/art`).
5. Desktop Studio Bars select came out 61 wide (app about 88); the way-art panel radius is a raw
   10, not a `Layout` variable (the old Room art used the same value).
6. Home first visit mobile, steps 2 and 3 keep the desktop copy; check them against
   `HomePage.tsx` touch branches.
7. Unchanged: component default copy, mobile ii–V–I chord bars, the unchecked visuals of the
   2026-12-09 list (Send to menu over the dock, Falling notes dock Play, Ear answering Exercise),
   and the queued 2026-12-06 fixes (focus-ring spread, `Elevation/Card` dark offsets, raw sizes).

### Delivery Gate (2026-12-11)

Rules: `~/products/antarmoeka/rules/UI-RULES.md` plus antislop (mode during). This is a Figma
file, not a running build: every check is by audit script, screenshot and code reading (R-35).
Design Read: a calm practice room for people learning piano harmony, ink on paper, dial ENERGY 1 /
RHYTHM 2 / MOTION 1, from `DESIGN.md`.

- R-02 em dash in UI copy added this batch: PASS, none (new copy is the app's own strings).
- R-03 / OVER-02 / OVER-03 / OVER-04 mobile: PASS for the frames read this batch (mobile Song, Home
  first visit, docks). Not re-read: every other mobile frame.
- R-17 / R-18 / R-38 invented data: PASS, sample data is the public-domain catalogue and the app's
  own exercises and copy.
- R-23 assets: PASS, the new way art is drawn from `SungToNotes`, `SongRoll`, `MidiFilePage`.
- R-25 / COLOR-01 contrast: PASS on light frames, every paint bound to `Color` variables audited in
  earlier batches. Dark: only Home and Chords drawn (COLOR-02 FAIL, item 3).
- R-27 / STATE-01 / STATE-02 states: PARTIAL. Empty (Progress, Sequence, Made by you), offline and
  Not found are drawn; catalogue loading and unreachable are not (item 2).
- CONSIST-03 tokens: PASS, 0 unbound solid paints, 0 detached instances, one known loose scrim.
  Raw radius 10 on the way art (item 5).
- CONSIST-01 one component per kind: PASS; room art on room cards is still a placeholder (item 4,
  SLOP-02).
- ALIGN-01 sibling controls: PASS, Sequence Add now on the input row.
- Liveliness: one focal point per screen (the keys or the score, and Play), one accent (amber for
  the active hand and the selected note), identity motif (the staff: footer barline, score bars,
  room art). PASS.
- Result: not a clean gate. Items 1–3 are open; the file is a working design system, not a sign-off.

App findings (2026-12-11): none new. Every gap this batch was on the Figma side; the app matched its
own code. UF-001 to UF-004 stay open in `.claude/ui-findings.md`.

## Resume point (2026-12-10)

Superseded by the 2026-12-11 resume point above.

Batch 2026-12-10 used 27 of its 35 Figma calls, no rate limit hit. Session
`947dc5e9-2d14-4a9b-8d2c-1ce3c2be7701`. Items 1 and 2 of the 2026-12-09 list below are done except
where "Left" says otherwise.

Done:

- Songs, desktop `30:251` and mobile `36:378`: header without the action button and with the app's
  lede; "Your songs" (`50:3467` / `51:3098`) with Für Elise, Ode to Joy and Twinkle (no download
  button), "Made by you" (New chord chart, Export, Import file, Paste JSON, the privacy note and the
  empty note), "Make your own" (`50:3505` / `51:3135`: Beta badge, Open Studio) and a Catalogue
  section (`52:3541` / `51:3147`) with its note and the six downloadable songs from
  `public/library/index.json` (credits, keys, summaries and bar counts). Mobile shows the first
  three catalogue cards.
- Chords: Sequence card in its empty state, desktop `52:3542` (full width under the two columns)
  and mobile `54:3147`: Play, Loop on, Tempo 80 bpm, "No chords yet…" with Try C G Am F, Type
  chords (placeholder C Am F G, hint, Add), Play a chord (Nothing played yet, Add it), Meter 4/4 or
  3/4, Accompaniment Triad and root with its note, Show function off.
- Studio: "Set up the take" (desktop `53:3577`, mobile `54:3246`: Tempo 80 bpm, Meter 4/4 · 3/4 ·
  2/4, Bars 8, headphones note, calibration line with Calibrate) and "Sing" (`53:3641` /
  `54:3310`: Turn on the microphone, "Your browser will ask first. Nothing is uploaded.").
- Mobile Ear training `36:3878`: the two Segmented pickers are now one closed Disclosure
  `54:3142`, "Chord quality · Major or minor", as on phones. The clipping Level row is gone.
- Home first visit: new state `55:2233` on Screens / States (light, below the 3×3 grid): the
  "New here?" card `55:2294` replaces Today, with Start with Twinkle, Twinkle, Got it, the three
  steps (desktop copy: A to ; play C4 to E5) and a 2-octave Keyboard instance as the keys spot.
- Piano roll component `56:146` on Components / Content, from `MidiRoll.tsx`: ruler with 4/4
  corner and bar numbers, 56px pitch column (C labels, black keys at 82%), lanes per pitch (black
  lanes sunk), beat and bar lines, notes radius 3 (dusk = other tracks, amber = active, ink
  outline = selected), ink playhead; 20px rows, 56px per beat; booleans `Notes` and `Playhead`.
  Replaces the plain panel in the MIDI editor, desktop `56:3938` and mobile `56:7134`, with Notes
  and Playhead off (a new project has 0 notes).
- Audit: desktop Songs, Chords, Studio, MIDI editor and mobile Songs, Chords, Studio, MIDI editor,
  Ear training have 0 unbound paints and 0 loose shapes outside instances.

Left, in order:

1. Songs offline state `45:1591` on States still has the old Songs layout: rebuild it from the new
   desktop Songs (offline note above the catalogue, downloads disabled).
2. Song bars: letters without octaves (E, D♯) and the phone collapse ("6 notes · Use Follow along
   to see each note").
3. Room art is still bar placeholders; the three Studio way cards share one document icon.
4. Small fits seen in this batch's screenshots: card titles on the new Sequence, Set up the take and
   Sing cards use the H2 size cloned from Voicing (the app uses the card-title size, and so should
   Voicing); desktop Studio Bars select is 320 wide (the app's is short); desktop Sequence Add
   button lines up with the hint, not the input; mobile Ear answer buttons are not full width; the
   footer shows a striped rule with a bar at the right end on every screen (check against the app).
5. Home first visit has no mobile frame yet (touch copy: "Tap the piano at the foot of every
   practice page, or plug in a MIDI keyboard and connect it there.").
6. Unchanged from 2026-12-09: component default copy (item 3), mobile ii–V–I chord bars (item 4),
   the unchecked visuals (item 5), and the queued 2026-12-06 fixes.

## Resume point (2026-12-09)

Superseded by the 2026-12-10 resume point above.

Batch 2026-12-09 used 27 of its 35 Figma calls (no rate limit hit). Session
`0cc10455-0ee1-488a-92c2-ebddc532336f`.

Done:

- Screens / States (`1:11`), 9/9, desktop 1440, grid of 3×3: Settings open `44:984` (popover
  `46:2322`), Send to menu open `44:1087`, Song follow along `44:1290`, Song falling notes `44:1660`,
  Ear training answering `45:1402`, Paste JSON dialog `45:1529` (over Progressions, scrim `45:1548`
  bound to `ink` at 50%), Songs offline `45:1591`, Home dark `45:1876`, Chords dark `45:1891`
  (explicit `Color: Dark` mode). Audit: 0 unbound paints, 568 instances, one loose shape (the scrim).
- Mobile keyboard dock: Dock legend `23:158` end group stacks and wraps; mobile dock `23:337`
  stretches it. "Computer keys" no longer clips (docks are now 249 high without Play, 271 with).
- `Elevation/Card`: the cause was the style's second layer (`0 4 12 −4` instead of `0 8 24 −16`).
  Fixed; the colour variables were right.
- Song score bars: desktop `31:478` bars 1–5 and mobile `36:718` bars 1–4 carry the Für Elise notes
  from `fur-elise.json`; rests show as `·`. Score bar variants `28:132`, `28:144` hold up to six chips.
- Fill card `27:149`: meta and description wrap; new `Description#47:0` text property; 20 instances
  split into meta + description.
- QA fixes: stray page-level Field `30:311` over the Home header removed; mobile MIDI title input
  `36:4350` full width; mobile Home Progress card `40:3055` uses the vertical `progress` variant;
  Chords you know card `34:3025` widened so its Segmented fits; New chord chart section row `34:3483`
  wraps so Delete is not clipped.
- Screenshot QA: every desktop and mobile screen read against the app at 1280/360 (whole-page
  renders, then close renders of the fixed frames).

Left, in order:

1. Screens that differ from the app (code is the truth):
   - Songs (desktop `30:251`, mobile `36:378`, state `45:1591`): the app has "Your songs" (Für Elise,
     Ode to Joy, Twinkle), "Made by you" (New chord chart, Export, Import file, Paste JSON) and a
     "Make your own" card above the catalogue; the catalogue lists Amazing Grace, Brahms' Lullaby,
     Canon in D, Jingle Bells, Minuet in G, Sonata in C. Figma puts the three built-ins in the
     catalogue and has none of the three sections.
   - Chords: the app has a Sequence card (Play, Loop, tempo, type chords, meter, accompaniment,
     Show function) that the screens do not.
   - Studio: the app also shows "Set up the take" and "Sing" cards below the three ways.
   - Mobile Ear training `36:3878`: the app uses one select ("Chord quality · Major or minor") on
     phones; Figma uses two Segmented rows and the Level one clips ("Mixec").
   - Song bars: the app shows note letters without octaves (E, D♯) and collapses bars with many
     notes on phones ("6 notes · Use Follow along to see each note"). Figma shows octaves and all
     chips.
   - Home: the app's first visit shows the "New here?" card; Figma shows the returning "Today" card.
     Add "New here?" as a state.
   - Room art: the app draws staff notation, a keyboard, line drawings and roll strips; the Figma
     art is bar placeholders, and the three Studio cards share one document icon.
2. MIDI editor piano roll is still a plain panel: add a Piano roll component.
3. Component defaults still carry builder copy (Song card summary, open Disclosure body,
   Progression card details): set real app copy as defaults.
4. Mobile ii–V–I chord bars are fixed narrow, not full width; re-check mobile Fill chord bars.
5. Unchecked visually after this batch: other mobile docks, Send to menu over the dock in
   `44:1087`, Falling notes dock Play action, Ear answering Exercise control.

Fixes still queued from 2026-12-06 (unchanged): focus-ring spread not bound to `focus/*`;
`Elevation/Card` dark offsets (0 10 28 −18) can't differ per mode in one effect style; raw sizes
with no token.

### Delivery Gate (2026-12-09)

- Palette from tokens.css, one accent per room, no default gradients: yes.
- Tokens bound: States audited 2026-12-09 (0 unbound paints, scrim the one shape); screens and
  components audited 2026-12-08, not re-audited after this batch's edits.
- Every breakpoint and theme: desktop + mobile for all 19 screens, dark mode for Home and Chords
  only. Not yet: dark for the other screens.
- Empty and error states name the cause (Progress empty, Not found, offline note): yes.
- No invented data: sample data is the public-domain catalogue and the app's own exercises: yes.
- OVER-03/04 (clipping, overlap): fixed where found (Fill cards, Home header, MIDI input, Chords
  you know, chord chart Delete); mobile Ear training Level row still clips (item 1).
- CONSIST-01 (one component per kind): yes; room art is a placeholder per room (item 1).
- New app defects: none found this batch; UF-001 to UF-004 still open in `.claude/ui-findings.md`.

## Build log (2026-12-08)

The "Left" list below is superseded by the 2026-12-09 resume point above.

File: <https://www.figma.com/design/ZDrKrHIWeXmQGY4yWvefGs> (session
`a2117a10-fc80-4116-9acb-92ff486333cc`). Batch 2026-12-08 used 52 of its 60 Figma calls and stopped
there to stay inside the shared daily cap.

Built:

- Pages, all 11: Cover `0:1`, Foundations `1:2`, Icons `1:3`, Components / Controls `1:4`, Shell
  `1:5`, Content `1:6`, Keyboard `1:7`, Overlays `1:8`, Screens / Desktop `1:9`, Mobile `1:10`,
  States `1:11`.
- Variables: Primitives (31, one mode), Color (52, Light/Dark), Layout (26, Desktop/Touch). 3 effect
  styles, 24 text styles. Foundations page and Cover.
- Icons: 16 `Icon/…` components (frame `3:60`).
- Controls: 16 sets + 3 components, 190 variants (Button `6:272`, PlayButton `6:289`, Toggle
  `7:160`, Segmented option `7:187`, Segmented `7:220`, Select `8:150`, Text input `8:187`, Text
  area `8:204`, Number input `8:214`, Slider `9:180`, Checkbox `9:208`, Radio `9:230`, Chip toggle
  `9:250`, Field `10:140`, File picker `10:192`, Drop zone `10:207`, Kbd `10:211`, Beta badge
  `10:213`, Private badge `10:215`).
- Shell: Nav link `14:164`, Settings popover `14:168`, App header `15:240`, Page header `16:205`,
  Footer `16:239`, Room wash `16:250`. Overlays: Menu item `17:22`, Menu check item `17:38`, Menu
  separator `17:42`, Menu panel `17:47`, Dialog `17:116`.
- Keyboard (doc `22:298`): Key `22:54` (12), Keyboard `22:297` (2), Dock legend `23:158`, Keyboard
  dock `23:454` (2), Audio notice `23:175` (2).
- Content: Card `26:2`, Room art `26:63` (7), Room card `26:159` (8), Level button `26:168`, Note
  chip `26:175`, Song card `27:141` (3), Progression card `27:144`, Fill card `27:149`, Studio way
  card `27:192` (3), Start tile `27:193`, Score bar `28:156`, Chord bar `28:165`, Chord readout
  `28:166`, Built tile `28:169`, Ear answer `28:193` (4), Progress track `28:194`, Week dots
  `28:196`, Disclosure `28:215`, Empty note `28:216`.
- Screens / Desktop, 19/19: Home `30:2`, Songs `30:251`, Song `31:478`, Chords `31:1088`, Chord
  drill `31:1448`, Progressions `32:1553`, Progression `32:1683`, Fills `32:2025`, Fill `32:2154`,
  Ear training `33:2223`, Progress `33:2359`, Studio `33:2450`, MIDI editor `33:2592`, Keyboard
  `34:2596`, Chords you know `34:2913`, New progression `34:3227`, New chord chart `34:3380`, About
  `34:3569`, Not found `34:3666`.
- Screens / Mobile, 19/19: Home `36:50`, Songs `36:378`, Song `36:718`, Chords `36:1685`, Chord
  drill `36:2196`, Progressions `36:2624`, Progression `36:2778`, Fills `36:3272`, Fill `36:3438`,
  Ear training `36:3878`, Progress `36:4035`, Studio `36:4163`, MIDI editor `36:4343`, Keyboard
  `36:4534`, Chords you know `36:4972`, New progression `36:5418`, New chord chart `36:5600`, About
  `36:5812`, Not found `36:5948`.
- Audit after fixes: screen pages have 0 unbound fills/strokes, 0 hand-drawn shapes, 0 detached
  frames. Component pages: 0 unbound paints.
- App defects found so far: `.claude/ui-findings.md` (UF-001 to UF-004).

Left, in order:

1. Screens / States (`1:11`): Settings open, Send to menu open, Song Follow along, Song Falling
   notes, Ear training answering, Paste JSON dialog, Songs offline, Home and Chords in dark mode.
2. Fixes from the 2026-12-08 QA read:
   - Mobile dock legend clips the "Computer keys" toggle on docks without the Play action (Chords
     and others): make the legend wrap inside 390.
   - Song score bars: note chips in bars 2–5 still show placeholder notes; take them from
     `src/content/songs/fur-elise.json`.
   - `Elevation/Card` still draws a heavy grey band under cards (spread seems ignored); compare in
     a render and fix the style.
   - Mobile Fill: re-check the two Chord bars resized to 358.
   - Content sample copy the builder wrote itself (Song card summary, open Disclosure body,
     Progression and Fill card details) is overridden on screens; set real app copy as the
     component defaults too.
   - Fill card has no description property (screens put it in the meta text): add one.
   - The MIDI editor's piano roll is a plain panel: add a Piano roll component (grid, notes, lanes).
   - Screens not reviewed by screenshot yet: most of desktop and 18 of 19 mobile.
3. QA gate: screenshot every screen against the app at 1280/360, Delivery Gate report
   (UI-RULES.md, antislop + antislop-ui), then add new app defects to `.claude/ui-findings.md`.

Fixes still queued from 2026-12-06:

- Focus-ring spread values are raw numbers, not bound to `focus/width` / `focus/offset`.
  Decided 2026-12-14: keep them raw and documented, no `focus/ring` variable (one use only).
- `Elevation/Card` uses the light offsets; dark mode in tokens.css is 0 10 28 −18.
- Raw sizes with no token (group padding 3/2, Kbd radius 6, room line 36×6, menu item 44, dialog
  widths 512/640, bar radius 14, chip radius 8): add tokens or leave them documented.
