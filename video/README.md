# antonyaddy.com — films and animations

Everything here is rendered from the site's own data and assets, so the films
say what the site says. The site does not depend on this folder at build time;
it only serves the files rendered into `../public/video/`.

## What's here

| Output | Made with | Where it goes |
|---|---|---|
| Five-step training film (`formation-5-etapes`) | Remotion, `src/training/` | Web version + poster in `../public/video/` (home page and Formations page); 16:9, 1:1 and 9:16 versions in `out/formation/` for LinkedIn and Instagram |
| One 9:16 clip per blog post and city page | Remotion, `src/social/` | `out/social/` |
| 3D Formations roundel loop | Blender, `blender/` | `../public/video/roundel-3d.{mp4,webp}` (closing band on every commercial page) |
| 3D antony addy logo sting (`Logo-Sting-*`) | Blender (`blender/build_logo.py`, `make-logo-video.sh`) + Remotion (`src/promo/LogoSting.tsx`) | `out/logo/`: 16:9, 1:1 and 9:16, 6 s; `make-logo-web.sh` → `../public/brand/antony-addy-logo-3d{,-still}.webp` (About page) |
| The 2027 silk reel (`Promo-Silk`, 9:16, 41 s) | Blender (`blender/silk.py`, `make-silk.sh`) + Remotion (`src/promo/SilkReel.tsx`) + original score (`sfx/silk_score.py`) | `out/promo/silk-2027.mp4` and its cover, for Reels, Stories and Shorts |
| The departure reel (`Promo-Depart`, 9:16, 25.5 s) | Blender (`blender/tube.py`, `make-tube.sh`) + Remotion (`src/promo/DepartReel.tsx`) + original score (`sfx/depart_score.py`) | `out/promo/depart-2027.mp4`, for Reels, Stories and Shorts |

The steps come from `../src/data/trainingSteps.ts` (also used by the home
page), the articles from `../src/data/*BlogPosts.ts`, the cities from
`../src/pages/CoursAnglais*.tsx`. Fonts, photos and the roundel come from
`../public/` (`remotion.config.ts` points Remotion at it).

## Remotion

Node 22.18+.

```sh
npm install
npm run dev                 # Remotion Studio: preview and tweak
npm run render              # everything below
npm run render -- film      # training film only
npm run render -- social    # blog + city clips
npm run render -- cities    # city clips only
```

Add a blog post or change a step, rerun `npm run render`, commit the files
under `../public/video/` (the `out/` folder is not committed: post those files
directly).

`REMOTION_BROWSER=/path/to/chrome npm run render` uses an existing Chrome or
Chromium instead of downloading one.

## Social posts

Still images (PNG) for Instagram, Facebook and LinkedIn, in `src/posts/`, in
the Studio's **Posts** folder:

| Still | Size | For |
|---|---|---|
| `Post-Lancement-Square` / `-Story` | 1080×1080 / 1080×1920 | "Inscriptions ouvertes": the small groups before any day or time is fixed |
| `Post-Depart-Square` | 1080×1080 | "Prochain départ": one small group, for the feeds |
| `Post-Depart-Story` | 1080×1920 | The same, for stories (content kept clear of the app's own bars) |
| `Post-Avis` | 1080×1350 | A LinkedIn recommendation, word for word (no stars) |
| `Post-Phrase` | 1080×1350 | "Erreur fréquente": the mistake, the fix, one line of explanation |

Each has a `signature`. Use `formations` (the Antony Addy Formations roundel)
on every network: it is the default. `fluentory` is kept only for posts about
Fluentory itself.

**One-off post:** `npm run dev`, open the still in the Posts folder, change the
text in the props panel on the right, then Render (or right-click → Render).

**Every small group at once:** list the groups in `../src/data/groupSessions.ts`
(the same list the site shows), then

```sh
npm run render -- posts     # → out/posts/depart-<id>-square.png and -story.png
```

Keep `inscrits` up to date before posting: it shows as places left.

From the command line, one still with your own text:

```sh
npx remotion still src/index.ts Post-Phrase out/phrase.png --props='{"eyebrow":"Erreur fréquente","wrong":"I have 30 years.","right":"I am 30.","note":"…","signature":"formations"}'
```

If a render hangs on "Waiting for root component to load", Remotion's own
headless Chrome is being blocked (often a macOS prompt about it). Use your
installed Chrome instead:
`REMOTION_BROWSER="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run render -- posts`
(or `--browser-executable=...` with `npx remotion still`).

## Silk reel

```sh
blender/make-silk.sh                               # 3D shots → blender/silk/ (about an hour on an M3; resumable)
blender -b -P sfx/silk_score.py                    # the music → sfx/silk-score.wav
npx remotion render Promo-Silk out/promo/silk-2027.mp4 --crf=16 --color-space=bt709
npx remotion still Promo-Silk-Cover out/promo/silk-2027-cover.png
```

Every cut falls on a beat (72 bpm, 25 frames): move a scene and the score's
chord list has to move with it. Most of the text is in `SilkReel.tsx`; "2027"
and the three facts on the ribbon are 3D text in `silk.py`.

## Departure reel

```sh
blender/make-tube.sh                               # 3D shots → blender/tube/ (about 45 min on an M3; resumable)
blender -b -P sfx/depart_score.py                  # the music → sfx/depart-score.wav
npx remotion render Promo-Depart out/promo/depart-2027.mp4 --crf=16 --color-space=bt709
```

If frames slow down from about 3 s to 15 s or more, stop and rerun the script:
a fresh Blender is fast again.

## Blender roundel

Needs Blender 4, potrace, Python 3 with Pillow and numpy, and ffmpeg.

```sh
cd blender
python3 trace.py                                   # roundel PNG → colour layers → traced/*.svg
blender -b -P build_roundel.py -- --still 0 a.png  # one frame, to check the look
blender -b -P build_roundel.py -- --frames frames  # 120-frame loop (~20 min on 4 CPU cores)
./make-video.sh                                    # → ../public/video/roundel-3d.{mp4,webp}
```

`traced/` is committed so the scene can be rebuilt without re-tracing.
