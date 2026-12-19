# Beep-o-matic: notes for Claude Code

A browser jukebox that generates and synthesizes a song from a text seed. Everything lives in `index.html`: markup, CSS, the Web Audio synthesizer, the song generator and the canvas visuals. Read `README.md` for what it does from the user's side.

## Ground rules

- **Keep it one file.** No build step, no frameworks, no npm dependencies at runtime. Plain HTML, CSS and JavaScript.
- **No network requests.** Fonts and icons are embedded or local. Do not add CDN links, analytics or remote assets. `node tools/check.mjs` fails if you do.
- **Keep songs reproducible.** The same seed and style must give the same notes. Any change that alters `genSong()` output, `autoBars()`, the `MODES` table or a style's generator fields changes existing songs. If such a change is needed, raise `GEN` and keep the previous generator path for codes and saved songs with the older `gen`. Changes to how notes *sound* (synthesis, mixing, effects) are fine without raising `GEN`.
- **Licensing.** The project is GPL-3.0-only (header comment at the top of `index.html`, `LICENSE`). The embedded fonts keep their own licences: notices are in the comment above the `@font-face` block, and the full texts are at the end of `index.html` and in `LICENSES/`. Keep all of these if you touch the fonts.
- **UI copy** is plain and functional: no marketing words and no emoji. Decoration should follow the music or show state; the bulbs, tubes, meters and lamps are all driven by audio events.

## Where things are in index.html

The CSS sits at the top, mostly in one `<style>` block with comment headings. The main `<script>` is split by `// ---------- name ----------` comments:

| Section | Contents |
| --- | --- |
| song data | `LAYERS`, song layout (`setLength`, `PHRASE`, `slotOf` for the 12-bar form), `active()`, stage texts |
| styles | hat patterns, rhythm libraries (`RH_*`), helpers `K`, `BASSD`, `PADD`, `LEADD`, `clap`, then `STYLES`, the `INST` table and `STYLE_ORDER` (sorted A–Z) |
| the song that is playing | `CHORDS`, `ROOTS`, `MELODY`, `VOICED` and so on, `loadSong()`, auto length (`DUR`, `autoBars`) |
| "surprise me" | seed words, `randomSeed()`, `hashStr`, `mulberry`, `MODES`, `genSong()` |
| audio | `setup()`, the master chain, every instrument voice (`kick`, `snare`, `hat`, `bass`, `plucked`, `fmTone`, `instNote`, `organ`, `strings`, `lead`, `acousticLead`, `voice` for the choir) |
| feel | `SPACE` (reverb and echo per style), `PARTS` (pan, sends, EQ per part), `buildFx()`, humanizing (`J`, `rv`, `DYN`), style sets (`KIT`, `TOMS`, `MOVE`, `GHOST`, `NOCRASH`, `TIGHT`), `bassNote()` |
| scheduler | `schedule(step, time)`: what plays on each 16th note; `tick()` look-ahead loop |
| controls | share codes (`GEN`, `shareCode`, `applyCode`), `resolveSong`, start, pause, seek, playlist, skip beeps, length, tabs, volume knob, recording, export and import, undo, saved songs |
| visuals | lamps, bubble tubes, marquee bulbs, VU meters, the five visualizers (`VIZ.*`) and `draw()` |

The second `<script type="module">` at the end restores form fields when the page is reloaded inside the claude.ai artifact viewer. It does nothing elsewhere.

## Adding a style

1. Add an entry to `STYLES`. Copy a similar style and change it. The fields:
   - `name`, `bpm: [min, max]`, `modes` (keys of `MODES`), `progs` (chord degrees per mode, or `null` for the defaults), `sevenths`
   - melody: `rh` (rhythm templates), `walk` (step sizes)
   - drums: `kickSet`, `kickLite` (used during the build-up), `kickSnd: K(f0, f1, sweep, decay, vol)`, `hatSet` (16 steps: 0 none, .5 soft, 1 closed, 2 open), `snare` (steps), `snareSnd` (add `clap: true` or `rim: true` for those sounds)
   - bass: `bassSet`, `bass: BASSD({...})` (`ks: {T, bright}` for a plucked string, `glide`, `wob`, `dist`), `bassLen`, `bassOct`
   - `arp: {mode: 'arp' | 'stab' | 'chug', rate, sets, wave, cut, vol, len, inst}`, where `inst` is `pluck`, `epiano`, `piano`, `bell`, `kalimba`, `vibes` or `cowbell`
   - `pad: PADD({inst: 'organ' | 'strings'})`, `choir` (level), `lead: LEADD({inst: 'sax' | 'harp' | 'brass' | 'fiddle' | 'flute'})`
   - `sw8` and `sw16` (swing), `pump` (sidechain), `crackle`, `labels` (lamp names)
   - optional flags: `twelve` (12-bar form), `walking` (walking bass), `ride`, `conga`, `jingle`
2. Add the style key to `SPACE` and `DUR`, and to any of `KIT`, `TOMS`, `MOVE`, `GHOST`, `NOCRASH` and `TIGHT` that fit.
3. `STYLE_ORDER` sorts itself by name.
4. Test it as below. Check the melody range across many seeds and listen to it.

Adding a style does not change existing songs, so `GEN` stays the same.

## Testing

```sh
node tools/check.mjs
```

This syntax-checks the inline scripts and looks for external requests. For audio, a headless browser such as Playwright with Chromium can render bars offline. Set the globals the scheduler uses, schedule a few bars into an `OfflineAudioContext`, and check for NaN, clipping (peak under 1.0) and silence:

```js
ctx = new OfflineAudioContext(2, 44100 * 8, 44100);
comp = masterChain(ctx, ctx.destination); analyser = ctx.createAnalyser();
noiseBuf = ctx.createBuffer(1, 44100, 44100); /* fill with noise */ master = null; fx = null;
loadSong(genSong('raven-over-fjord', 'funk')); setLength(64); newBus(); vis.length = 0;
const spb = 60 / currentBpm() / 4;
for (let s = 24 * 16; s < 27 * 16; s++) schedule(s, 0.1 + (s - 24 * 16) * spb);
const buf = await ctx.startRendering();
```

Check layouts at about 1000 px and 380 px wide. The panel switches to a stacked layout below 480 px.

## Saving files inside claude.ai

In the claude.ai artifact viewer, pages cannot download files directly. `saveFile()` uses the viewer's downloads capability (`claude.use('downloads')`) there, and a normal download link everywhere else. Keep that split if you change recording or export.
