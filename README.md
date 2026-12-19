# Beep-o-matic

A jukebox in your browser that builds a whole song from a single beep.

Every song starts as one tone. Every few bars another instrument joins (kick, arpeggio, hi-hats, bass, snare, chords, a four-part choir and a melody) until the full band plays, then they drop out again and only the beep is left. All of it is synthesized live with the Web Audio API. There are no samples, no server and no build step: the whole thing is one HTML file.

![Beep-o-matic playing a Synthwave song](docs/screenshot.jpg)

## Features

- **50 styles**, from Afrobeat and Bongo Flava to Trance and Vaporwave, each with its own drums, bass, instruments, tempo range and reverb.
- **Seeds.** A seed is any text. The same seed and style always give the same song, so a song can be shared as a short code or a link.
- **Surprise me** picks a new seed and a random style.
- **Real song lengths.** Auto picks a length typical for the style; a slider sets it by hand. Blues follows a real 12-bar form.
- **Playback controls:** play and pause, restart, jump to any bar, change tempo while playing, volume knob.
- **Saved songs**, kept in the browser, with export and import as JSON and undo for removals.
- **Recording** to a compressed audio file (WebM/Opus, or M4A in Safari).
- **Playlist mode** that keeps new songs coming in one style.
- **Five visualizers:** Orbits, Spectrum, Oscilloscope, Tunnel and Lanes.
- **A jukebox to look at:** walnut and chrome cabinet, bubble tubes, VU meters, chasing marquee bulbs and instrument lamps, all driven by the music.

## Using it

Open `index.html` in a browser. That is all; it works offline.

| Control | What it does |
| --- | --- |
| Play / Pause | Starts, pauses and resumes. The space bar does the same. |
| ↺ | Starts the song over. |
| ⏭ | Next song (only while the playlist is on). |
| Surprise me | New random seed and style. |
| Volume knob | Drag up or down, scroll, or use the arrow keys. Double-click resets it. |
| Position bar | Click or drag to jump to a bar. Arrow keys, Home and End also work when it has focus. |
| The window | Click it to switch visualizer. |

The panel has five tabs:

- **Song:** style, seed, length and tempo.
- **Saved:** save, copy a link or code, record, and manage saved songs.
- **Settings:** playlist, visualizer, skip the beeps.
- **Help:** a short guide.
- **About:** version, copyright and licences.

### Styles

Afrobeat, Amapiano, Ambient, Blues, Bongo Flava, Bossa nova, Chiptune, Christmas, Cinematic, City pop, Classic, Coding (chillhop), Country, Cumbia, Disco, Dream pop, Drum & bass, Dubstep, Folk, Funk, Future bass, Gospel, Grunge, Hardstyle, Hip-hop, House, Industrial, Jazz, K-pop, Lo-fi, Lounge, Metal, Phonk, Pop, Punk, R&B, Reggae, Reggaeton, Rock, Salsa, Ska, Soul, Swing, Synthwave, Techno, Trance, Trap, Trip-hop, UK garage, Vaporwave.

## How a song is made

1. **The seed** is hashed into a random number generator. With the style, it picks the key, mode, chord progression, melody, rhythm, tempo and length.
2. **The structure** is fixed: 4 bars of beep, a build-up where a layer enters every 4 bars, then sections of 8 bars (12 for blues) with the full band, a breakdown every third section, and 4 bars back to the beep. Each section ends with a drum fill, and a cymbal marks each new section.
3. **The sound** is generated while it plays: oscillators, filters and noise for the drums; a plucked-string model for guitars and bass; FM synthesis for electric piano, piano, bells, vibraphone and cowbell; formant filters for the choir and the sax, harmonica, horns, fiddle and flute.
4. **The feel** comes from small random variations in timing and loudness, softer notes being darker, a tempo that breathes slightly, ghost notes, chord voicings that move smoothly, a room reverb and tempo-synced echo per style, and a stereo layout like a band on a stage.

The timing and loudness variations differ on every play. The notes, chords and melody are always the same for a given seed and style.

## Sharing songs

A share code holds everything needed to rebuild a song:

```
beep1:synthwave:96:109:raven-over-fjord
│     │         │  │   └─ seed
│     │         │  └─ tempo (BPM)
│     │         └─ length (bars)
│     └─ style
└─ generator version (1)
```

Paste a code into the seed box to load it. **Copy link** gives the page address with the code after a `#`, and opening such a link loads the song.

### Saved songs file

**Export** writes `beep-o-matic-saved-songs.json`:

```json
{
  "app": "beep-o-matic",
  "version": 1,
  "gen": 1,
  "exported": "2026-12-20T12:00:00.000Z",
  "songs": [
    { "seed": "raven-over-fjord", "style": "synthwave", "bars": 96, "bpm": 109, "gen": 1 }
  ]
}
```

**Import** accepts this file and skips songs that are already saved.

## Compatibility between versions

The `gen` number is the version of the song generator. Share codes, links, saved songs and exports all carry it. Any change that alters what a seed produces must raise `GEN` in `index.html`, and the old generator must be kept so that songs made with earlier versions still sound the same. Codes from a newer version are refused with a message, not played wrong.

## Privacy

Beep-o-matic makes no network requests. The fonts are embedded, and there is no analytics or tracking. It stores these keys in the browser's `localStorage`:

| Key | Contents |
| --- | --- |
| `beep-saved` | Saved songs |
| `beep-vol` | Volume |
| `beep-viz` | Chosen visualizer |
| `beep-skip` | Skip beeps on or off |
| `beep-autolen` | Auto length on or off |
| `beep-tab` | Last open tab |

## Running and publishing

There is nothing to install or build. To serve it locally:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

To publish with GitHub Pages: in the repository settings, open **Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`. The site appears at `https://<user>.github.io/<repository>/`.

To check the code without a browser:

```sh
node tools/check.mjs
```

It syntax-checks every inline script and fails if the page tries to load anything from another site.

## Project layout

```
index.html            the whole app: markup, styles, synthesizer, generator, visuals
favicon.svg           icon (also inlined in index.html)
apple-touch-icon.png  home-screen icon for iOS
icon-192.png          icons for the web app manifest
icon-512.png
site.webmanifest      lets the page be added to a home screen
docs/screenshot.jpg   used in this README
tools/check.mjs       syntax and no-external-requests check
LICENSE               GNU GPL version 3
LICENSES/             licences for the embedded fonts
CLAUDE.md             notes for working on the code with Claude Code
CHANGELOG.md
```

Inside `index.html`, the script is split into sections marked with `// ---------- name ----------` comments: song data, styles, the song that is playing, the generator ("surprise me"), audio, feel, scheduler, controls, visuals, bubble tubes and visualizers. See [CLAUDE.md](CLAUDE.md) for a guide to the code, including how to add a style.

## Browser support

Works in current Chrome, Edge, Firefox and Safari on desktop and mobile. Recording needs `MediaRecorder` and produces WebM/Opus in Chrome, Edge and Firefox, and M4A in Safari. On phones, playback may stop when the screen locks or you switch apps.

## Licence

Copyright © 2026 [Espen Ottersen](https://github.com/WZot).

Beep-o-matic is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License, version 3, as published by the Free Software Foundation. It is distributed without any warranty. See [LICENSE](LICENSE).

### Fonts

The fonts are embedded unmodified in `index.html` and keep their own licences:

- [Josefin Sans](https://fonts.google.com/specimen/Josefin+Sans) and [Share Tech Mono](https://fonts.google.com/specimen/Share+Tech+Mono): SIL Open Font License 1.1 ([LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt)).
- [Yellowtail](https://fonts.google.com/specimen/Yellowtail): Apache License 2.0 ([LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt)).
