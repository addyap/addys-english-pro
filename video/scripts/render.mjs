// Renders every video from the site's current data.
//
//   npm run render            # training film (site + socials) and all social clips
//   npm run render -- film    # only the five-step film
//   npm run render -- social  # only the blog/city clips
//   npm run render -- cities  # only the city clips
//   npm run render -- promo   # promo intro, 4 variants (not part of the default run)
//   npm run render -- reel    # Instagram reel: cinematic intro + Saint-Raphaël & Fréjus
//   npm run render -- posts   # "Prochain départ" post + story per small group (not part of the default run)
//   (Promo-Marketing: the 37 s ad reel, rendered like the others with remotion render)
//
// Outputs:
//   ../public/video/formation-5-etapes.{mp4,webp}   web film + poster (committed, served by the site)
//   out/formation/*.mp4                              1920×1080, 1080×1080, 1080×1920 for LinkedIn/Instagram
//   out/social/blog-<id>.mp4, out/social/<city>.mp4  one 9:16 clip per article and city page
//
// REMOTION_BROWSER=/path/to/chrome uses an existing browser instead of
// downloading one.

import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, statSync, rmSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const SITE_PUBLIC = resolve(ROOT, "../public");
const only = process.argv[2];

execFileSync(process.execPath, [resolve(HERE, "export-data.mjs")], { stdio: "inherit" });
const data = JSON.parse(readFileSync(resolve(ROOT, "src/data.json"), "utf8"));

const browserExecutable = process.env.REMOTION_BROWSER || null;
console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: resolve(ROOT, "src/index.ts"), publicDir: SITE_PUBLIC });

const kb = (f) => `${Math.round(statSync(f).size / 1024)} KB`;
const render = async (id, out, { inputProps = {}, ...opts } = {}) => {
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
  // bt709 tags the colours the way browsers and social apps decode them; the
  // default left the site's paper background showing as pure white.
  await renderMedia({ composition, serveUrl, codec: "h264", colorSpace: "bt709", outputLocation: out, inputProps, browserExecutable, concurrency: 4, ...opts });
  console.log(`  ${out.replace(ROOT + "/", "").replace(SITE_PUBLIC, "public")}  ${kb(out)}`);
};

if (!only || only === "film") {
  console.log("Five-step film");
  // Web version: 1280×720, high CRF (flat graphics compress well), no audio,
  // faststart so it can play while downloading.
  mkdirSync(resolve(SITE_PUBLIC, "video"), { recursive: true });
  const web = resolve(SITE_PUBLIC, "video/formation-5-etapes.mp4");
  await render("Formation-Landscape", web, { scale: 2 / 3, crf: 30, muted: true, x264Preset: "veryslow", enforceAudioTrack: false });

  // Poster: the end of the intro, title set and the line fully drawn.
  const composition = await selectComposition({ serveUrl, id: "Formation-Landscape", browserExecutable });
  const png = resolve(ROOT, "out/poster.png");
  mkdirSync(resolve(ROOT, "out"), { recursive: true });
  await renderStill({ composition, serveUrl, output: png, frame: 89, scale: 2 / 3, browserExecutable });
  const poster = resolve(SITE_PUBLIC, "video/formation-5-etapes.webp");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-quality", "80", poster]);
  rmSync(png);
  console.log(`  public/video/formation-5-etapes.webp  ${kb(poster)}`);

  mkdirSync(resolve(ROOT, "out/formation"), { recursive: true });
  for (const f of ["Landscape", "Square", "Vertical"]) {
    await render(`Formation-${f}`, resolve(ROOT, `out/formation/formation-5-etapes-${f.toLowerCase()}.mp4`), { crf: 20 });
  }
}

if (!only || only === "social" || only === "cities") {
  console.log("Social clips");
  mkdirSync(resolve(ROOT, "out/social"), { recursive: true });
  for (const a of only === "cities" ? [] : data.articles) {
    await render("SocialClip", resolve(ROOT, `out/social/blog-${a.id}.mp4`), {
      crf: 20,
      inputProps: { kicker: `Blog · ${a.category}`, title: a.title, cta: "Lire l’article", url: "antonyaddy.com/blog" },
    });
  }
  for (const c of data.cities) {
    await render("SocialClip", resolve(ROOT, `out/social/${c.id}.mp4`), {
      crf: 20,
      inputProps: { kicker: `Cours d’anglais · ${c.city}`, title: c.title, cta: "Premier échange gratuit", url: "antonyaddy.com" },
    });
  }
}
if (only === "promo") {
  // Promo intro (9:16): two looks × two flags. Needs the Blender clips first:
  // blender/make-intro-video.sh and blender/render-flags.sh.
  console.log("Promo intro");
  mkdirSync(resolve(ROOT, "out/promo"), { recursive: true });
  for (const look of ["Site", "Cinema"]) {
    for (const flag of ["StGeorge", "UnionJack"]) {
      await render(`Intro-${look}-${flag}`, resolve(ROOT, `out/promo/intro-${look.toLowerCase()}-${flag.toLowerCase()}.mp4`), { crf: 17 });
    }
  }
}
if (only === "posts") {
  // One square post and one story per group in src/data/groupSessions.ts.
  console.log("Prochain départ posts");
  if (!data.groups.length) console.log("  No groups listed in src/data/groupSessions.ts: nothing to render.");
  mkdirSync(resolve(ROOT, "out/posts"), { recursive: true });
  for (const g of data.groups) {
    const inputProps = {
      niveau: g.niveau,
      jour: g.jour,
      horaire: g.horaire,
      lieu: g.lieu,
      debut: g.debutTexte,
      places: g.places,
      inscrits: g.inscrits,
      cta: "Réservez votre place",
      link: "antonyaddy.com/cours-anglais-petit-groupe",
      signature: "formations",
    };
    for (const f of ["Square", "Story"]) {
      const composition = await selectComposition({ serveUrl, id: `Post-Depart-${f}`, inputProps, browserExecutable });
      const out = resolve(ROOT, `out/posts/depart-${g.id}-${f.toLowerCase()}.png`);
      await renderStill({ composition, serveUrl, output: out, inputProps, browserExecutable });
      console.log(`  ${out.replace(ROOT + "/", "")}  ${kb(out)}`);
    }
  }
}
if (only === "reel") {
  console.log("Promo reel");
  mkdirSync(resolve(ROOT, "out/promo"), { recursive: true });
  await render("Promo-Reel", resolve(ROOT, "out/promo/reel-saint-raphael-frejus.mp4"), { crf: 17, audioCodec: "aac", audioBitrate: "256k" });
}
console.log("Done.");
