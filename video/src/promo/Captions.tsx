import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HEAD, clamp, useUnit } from "../brand";

/**
 * Joyful captions for the voiceover: a few words at a time on a white
 * sticker, the word being said lit up (red or sunny yellow, alternating), a
 * bouncy pop for each new chunk and a little emoji on some of them.
 *
 * There is no speech recognition here, so the timings come from the pauses
 * in the recording (ffmpeg silencedetect): each phrase below starts and ends
 * at a pause, and inside a phrase the words share the time by syllables.
 * Times are in seconds of film time.
 */
type Phrase = { from: number; to: number; chunks: string[] };

const PHRASES: Phrase[] = [
  { from: 0.42, to: 1.04, chunks: ["Hello, 👋"] },
  { from: 1.2, to: 2.37, chunks: ["I'm Antony Addy."] },
  { from: 3.22, to: 7.95, chunks: ["Dès janvier 2027 🎉", "de nouvelles formations", "d'anglais à Fréjus", "et Saint-Raphaël."] },
  { from: 8.37, to: 8.85, chunks: ["Nouveau :"] },
  { from: 9.16, to: 10.89, chunks: ["des cours d'anglais", "en petits groupes. 👥"] },
  { from: 12.78, to: 16.67, chunks: ["Pour les entreprises, 💼", "des formations", "sur mesure,", "directement", "dans vos locaux."] },
  { from: 18.57, to: 21.39, chunks: ["Particuliers,", "étudiants,", "cadres et dirigeants :"] },
  { from: 21.57, to: 22.67, chunks: ["chacun son programme. 🎯"] },
  { from: 24.89, to: 26.75, chunks: ["En présentiel", "près de chez vous,"] },
  { from: 27.09, to: 28.9, chunks: ["ou à distance,", "en visio. 💻"] },
  { from: 29.78, to: 35.53, chunks: ["Je suis britannique, 🇬🇧", "je vis en France", "depuis vingt-six ans,", "et je suis certifié", "Formateur Professionnel", "d'Adultes. 🎓"] },
  { from: 35.96, to: 37.43, chunks: ["Mes stagiaires", "en parlent", "mieux que moi. 💬"] },
];

const EMOJI = /(\p{Extended_Pictographic}|\p{Regional_Indicator}{2})️?$/u;

/** Rough French/English syllable count, for sharing a phrase's time. */
const syl = (w: string) => {
  if (/^\d{4}$/.test(w)) return 5; // "deux mille vingt-sept"
  const n = (w.toLowerCase().match(/[aeiouyéèêëàâîïôûùœ]+/g) ?? []).length;
  return Math.max(1, n);
};

type Word = { text: string; at: number };
type Chunk = { words: Word[]; emoji?: string; from: number; to: number; idx: number };

const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let idx = 0;
  for (const p of PHRASES) {
    const parsed = p.chunks.map((c) => {
      const m = c.match(EMOJI);
      const emoji = m ? m[0] : undefined;
      const words = (emoji ? c.slice(0, -emoji.length) : c).trim().split(/\s+/);
      return { words, emoji };
    });
    const total = parsed.reduce((s, c) => s + c.words.reduce((t, w) => t + syl(w), 0), 0);
    const per = (p.to - p.from) / total;
    let t = p.from;
    parsed.forEach((c, i) => {
      const words = c.words.map((w) => {
        const at = t;
        t += syl(w) * per;
        return { text: w, at };
      });
      const last = i === parsed.length - 1;
      out.push({ words, emoji: c.emoji, from: words[0].at, to: last ? p.to + 0.35 : t, idx: idx++ });
    });
  }
  return out;
})();

const HIGHLIGHT = [
  { bg: C.red, fg: C.white },
  { bg: "#ffc83d", fg: C.ink },
];

export const Captions: React.FC<{ y?: number }> = ({ y = 1440 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUnit();
  const t = frame / fps;
  const chunk = CHUNKS.find((c) => t >= c.from - 0.04 && t < c.to);
  if (!chunk) return null;
  const local = (t - chunk.from) * fps; // frames into the chunk
  const pop = interpolate(local, [0, 9], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.8, 0.6, 1) });
  const out = interpolate((chunk.to - t) * fps, [0, 5], [0, 1], clamp);
  const hl = HIGHLIGHT[chunk.idx % 2];
  const tilt = chunk.idx % 2 ? 1.6 : -1.6;
  const current = chunk.words.reduce((k, w, i) => (t >= w.at ? i : k), 0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y * u, height: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          translate: `0px calc(-50% + ${(1 - pop) * 26 * u}px)`,
          display: "flex",
          alignItems: "center",
          gap: 0,
          padding: `${14 * u}px ${18 * u}px`,
          borderRadius: 30 * u,
          background: C.white,
          boxShadow: `0 ${14 * u}px ${36 * u}px rgba(17,22,49,.28), inset 0 0 0 ${3 * u}px rgba(17,22,49,.06)`,
          opacity: Math.min(interpolate(local, [0, 3], [0, 1], clamp), out),
          scale: 0.55 + 0.45 * pop,
          rotate: `${tilt * (2 - pop)}deg`,
          whiteSpace: "nowrap",
        }}
      >
        {chunk.words.map((w, i) => {
          const on = i === current;
          const lit = interpolate((t - w.at) * fps, [0, 5], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.6, 0.6, 1) });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: HEAD,
                fontWeight: 800,
                fontSize: 66 * u,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                padding: `${4 * u}px ${10 * u}px`,
                borderRadius: 16 * u,
                color: on ? hl.fg : C.ink,
                background: on ? hl.bg : "transparent",
                scale: on ? 0.9 + 0.12 * lit : 1,
                boxShadow: on ? `0 ${6 * u}px ${16 * u}px rgba(17,22,49,.2)` : "none",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
      {chunk.emoji && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            translate: `${chunkHalfWidth(chunk) * u + 8 * u}px -110%`,
            fontSize: 84 * u,
            lineHeight: 1,
            opacity: Math.min(interpolate(local, [4, 8], [0, 1], clamp), out),
            scale: interpolate(local, [4, 14], [0.2, 1], { ...clamp, easing: Easing.bezier(0.34, 2, 0.6, 1) }),
            rotate: `${Math.sin(local / 4) * 10}deg`,
            filter: `drop-shadow(0 ${8 * u}px ${12 * u}px rgba(17,22,49,.25))`,
          }}
        >
          {chunk.emoji}
        </div>
      )}
    </div>
  );
};

/** Half the sticker's width, estimated from the text (the emoji perches on its top-right corner). */
const chunkHalfWidth = (c: Chunk) => {
  const chars = c.words.reduce((s, w) => s + w.text.length, 0);
  return (chars * 36 + c.words.length * 20 + 36) / 2;
};
