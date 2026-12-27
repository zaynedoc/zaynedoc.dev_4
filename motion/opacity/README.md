# Opacity · Case study films

Open the Remotion project in this directory with Node.js and npm.

```sh
npm ci
npm run studio
```

## ProjectDemo · Opacity on /works

Choose **ProjectDemo** in Studio for the 15-second, 1280 × 720 silent project preview.
It uses WPF screens captured from an isolated sample profile, a simulated disc,
sample MusicBrainz results and silent playback. The edit skips waiting, artwork
menu navigation and most of the extraction time. No personal library is required.

```sh
npm run project-demo
```

Copy `out/opacity.mp4` to `../../public/videos/projects/opacity.mp4`.
This preview is independent of the opening film on the case study page.
Edit the click coordinates and cues in `src/ProjectDemo.jsx`. The 13.5-second
edit plays at 90% speed to fill the 15-second composition.
The source frames in `public/demo` are 1920 × 1080 captures of a 1280 × 720 window.

| Time | Demonstration |
| --- | --- |
| 0–2.2 s | Open Rip CD from Home and search by disc ID. |
| 2.2–3.3 s | Choose the release. |
| 3.3–4.8 s | Review and confirm the front cover. |
| 4.8–6.7 s | Enter a local display title. |
| 6.7–8.9 s | Follow the rip progress and open the saved album. |
| 8.9–12.4 s | Play Dramaturgy and open Now Playing. |
| 12.4–15 s | Compare listening stats by track and album, then return Home. |

## BeforeWrap · CD workflow

Choose **BeforeWrap** in Studio for the six-second loop in Initial Context.
Edit the timing cues in `src/BeforeWrap.jsx`. The complete diagram
at frame 240 doubles as the still for reduced motion.

```sh
npm run before-wrap
npm run before-wrap-poster
```

Copy `out/before-wrap.mp4` and `out/before-wrap.png` to `../../public/videos/opacity/`.
Keep the canvas white so it blends with the portfolio background.

## WithWrap · Adding listening history

Choose **WithWrap** in Studio for the 6.5-second loop in Initial Solution.
The missing slot fills with Wrap, the WMPL connection becomes solid, and the
underline visits each app before returning to WMPL. The still at frame 318
shows the complete workflow between the last switch and the loop reset.

```sh
npm run with-wrap
npm run with-wrap-poster
```

Copy `out/with-wrap.mp4` and `out/with-wrap.png` to `../../public/videos/opacity/`.
Edit this sequence in `src/WithWrap.jsx`. All three loops share icons, type,
arrows and listening data curve from `src/Workflow.jsx`.

## WithOpacity · Reducing the workflow

Choose **WithOpacity** in Studio for the 6.5-second loop in Reducing the Workflow.
In `src/WithOpacity.jsx`, WMPL, Picard and Wrap converge on the Opacity icon.
Discord stays separate. The still at frame 240 shows the simplified workflow.

```sh
npm run with-opacity
npm run with-opacity-poster
```

Copy `out/with-opacity.mp4` and `out/with-opacity.png` to `../../public/videos/opacity/`.

## Opacity · Opening film

Choose **Opacity** in Studio. This is the 15-second, 60 fps overview, rendered at 1920 × 1080 without audio. It follows one album from the collector’s original four tools into the standalone player. Discord remains optional. The diagrams and player are illustrative, with sample data and no live connections.

```sh
npm run overview
npm run overview-poster
```

Both commands write to the out directory. To use Chrome on Windows instead of the bundled browser, append `-- --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` to an export command. The reference export used Windows with Yu Gothic for Japanese text.

The overview lives in `src/Overview.jsx`. Timing cues are expressed in 30 units per second regardless of the composition’s frame rate. Adjust individual sections in Studio or edit the components directly.

| Approximate time | Component | Visual |
| --- | --- | --- |
| 0–1.5 s | Paper | The disc slides out of the cover of 蒼 by Eve × Sou. |
| 1.5–4 s | Paper | WMPL, Picard, WMPL Wrap and Discord handle different tasks. |
| 4–6.5 s | Paper | The core tools merge into Opacity. Discord stays separate. The dark tile opens around the logo as the logo moves left. |
| 6.5–8.5 s | Player | The CD becomes a tagged album. |
| 8.5–12.5 s | Player | Recents expands into Now Playing and the queue. |
| 12.5–14.5 s | Player and Outro | The sleeve slides left as the Opacity logo enters from the right. Both move over the same fixed background. |
| 14.5–15 s | ReturnToCover | The closing line clears and the opening scene returns. The last frame uses a frozen copy of frame zero. |

Enable loop playback in the browser or player to see the repeat. To adjust the animation, change the shared `expand` curve in Paper or the `handoff` curve used by both Player and Outro. Keep the gradient on the full stage to prevent an edge from showing.

The album cover, diagrams and UI share a common set of positions and timing curves. The disc and type loader are shared with the feature composition in `src/parts.jsx`. The Opacity mark and controls come from the app repository. The external app icons come from installed programs and the WMPL Wrap project. The portfolio supplies the album covers and display type. Asset ownership stays with the original creators.

# Collector · Feature walkthrough

A silent, 12-second Remotion film for the Opacity portfolio case study. It illustrates the collector workflow with Eve’s 文化. This is a composed demonstration with sample data. The rip is simulated and time is compressed.

## Preview and export

With Node.js and npm installed, run these commands in this folder.

```sh
npm ci
npm run studio
npm run render
npm run poster
```

Select **Collector** in Studio. The render and poster scripts write to `out/`. Remotion may download a compatible browser the first time. To use installed Chrome on Windows, append `-- --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` to either export command. The original render used Windows with Yu Gothic available for Japanese.

## Editing the film

- `src/index.jsx` sets the composition size, frame count and frame rate.
- `src/Collector.jsx` lays out the player, disc, track table, progress and final library view. Frame numbers assume 30 fps. Start is frame 0, release selection opens at 64, the named tracks appear from 145, extraction begins at 212, completion opens at 255 and the album appears around 300.
- `src/parts.jsx` contains the sample metadata, animated CD, controls and cursor. Edit the pointer paths and clicks together with the modal timing and button positions.
- `public/releases.png` and `public/complete.png` are the supplied design exports. Album art comes from the portfolio’s local collection. The icons, fonts and font license are from Opacity. Replace the two dialogs and the cover as well as the track data if changing albums.

The disc and the table are a visual simplification for the film. The English display titles represent local library data. They are independent of the original MusicBrainz titles. No live lookup, music, optical drive or personal profile is needed for rendering.


