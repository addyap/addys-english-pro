"""
Sound design for the cinematic promo intro, synthesised from scratch (numpy
only, no samples, no licences): a sound-effect track timed to the intro's
frames, and a warm ambient music bed that swells into the title.

    python3 audio/make_intro_audio.py          → audio/intro-sfx.wav, audio/intro-music.wav

Timings mirror CINEMA in src/promo/PromoIntro.tsx (frames at 30 fps) and the
Blender roundel entrance (lands 105 frames after it starts, glint 39–123).
Change one, change the other.
"""
import os
import wave

import numpy as np

SR = 48000
FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))

CINEMA = dict(roundelAt=40, lift=160, name=200, credits=234, title=290, url=326, end=404)
LANDED, GLINT = 105, (39, 123)
DUR = CINEMA["end"] / FPS + 1.5  # room for tails; trimmed to the video in Remotion
N = int(DUR * SR)
rng = np.random.default_rng(7)


def t_of(frame):
    return frame / FPS


def env(n, attack, release, curve=3.0):
    """Attack/decay envelope over n samples (seconds)."""
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    r = np.exp(-curve * np.clip(t - attack, 0, None) / max(release, 1e-4))
    return a * r


def lowpass(x, cutoff):
    """One-pole low-pass; cutoff may vary per sample."""
    c = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def bandnoise(n, lo, hi):
    """Band-limited noise via FFT masking (lo/hi in Hz)."""
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    x = np.fft.irfft(spec, n)
    return x / (np.abs(x).max() + 1e-9)


def reverb(x, seconds=2.2, wet=0.35, tone=6000):
    """Convolution with decaying, darkened noise: a soft hall."""
    n = int(seconds * SR)
    ir = rng.standard_normal(n) * np.exp(-6.0 * np.arange(n) / n)
    ir = lowpass(ir, tone)
    ir /= np.sqrt((ir ** 2).sum())
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return (1 - wet) * x + wet * y * 3.0


def place(track, sound, at, gain=1.0):
    i = int(at * SR)
    j = min(len(track), i + len(sound))
    if i < len(track):
        track[i:j] += gain * sound[: j - i]


def whoosh(seconds, f0, f1, peak=0.55):
    """Filtered noise sweeping f0→f1 with a swell that peaks at `peak` (0..1)."""
    n = int(seconds * SR)
    t = np.linspace(0, 1, n)
    cutoff = f0 * (f1 / f0) ** t
    shape = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.6)
    # Two passes: a steeper roll-off keeps the whoosh airy rather than hissy.
    x = lowpass(lowpass(rng.standard_normal(n), cutoff), cutoff * 1.3) * shape
    return x / (np.abs(x).max() + 1e-9)


def bell(freq, seconds, partials=((1, 1), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12)), decay=2.5):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * freq * r * t) * np.exp(-decay * r ** 0.5 * t) for r, a in partials)
    x *= np.clip(t / 0.003, 0, 1)
    return x / (np.abs(x).max() + 1e-9)


def thud(seconds=1.2, f=52):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    pitch = f * (1 + 1.5 * np.exp(-t * 18))  # quick downward pitch drop
    x = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t * 4.5)
    x += 0.25 * lowpass(rng.standard_normal(n), 900) * np.exp(-t * 30)
    return x / (np.abs(x).max() + 1e-9)


def shimmer(seconds):
    """Sparkle: many tiny high bell grains, swelling and fading."""
    n = int(seconds * SR)
    x = np.zeros(n)
    for _ in range(90):
        at = rng.uniform(0, seconds - 0.3)
        g = bell(rng.uniform(2400, 6200), 0.35, partials=((1, 1), (2.0, 0.3)), decay=9)
        w = np.sin(np.pi * at / seconds) ** 2
        place(x, g * rng.uniform(0.2, 1.0) * w, at)
    x += 0.15 * bandnoise(n, 6000, 14000) * np.sin(np.linspace(0, np.pi, n)) ** 2
    return x / (np.abs(x).max() + 1e-9)


def tick(f=3200):
    return bell(f, 0.25, partials=((1, 1), (2.4, 0.4)), decay=18)


# --------------------------------------------------------------------------
# Sound effects
# --------------------------------------------------------------------------
sfx = np.zeros(N)
T = CINEMA
# Opening: a low swell rising out of silence as the flag appears.
n = int(1.6 * SR)
tt = np.linspace(0, 1, n)
swell = lowpass(lowpass(rng.standard_normal(n), 140 + 500 * tt), 200 + 600 * tt) * tt ** 2
place(sfx, swell / np.abs(swell).max(), 0.0, 0.35)
# The roundel turns in: an airy whoosh.
place(sfx, whoosh(2.4, 300, 5200, peak=0.6), t_of(T["roundelAt"]), 0.42)
# The light glint sweeps across: metallic shimmer.
g0, g1 = t_of(T["roundelAt"] + GLINT[0]), t_of(T["roundelAt"] + GLINT[1])
place(sfx, shimmer(g1 - g0 + 0.4), g0, 0.22)
# It lands: soft metal "ting" over a low thud.
land = t_of(T["roundelAt"] + LANDED - 14)  # the settle reads as landing a little before rest
place(sfx, thud(), land, 0.55)
place(sfx, bell(880, 3.0, decay=1.6), land, 0.22)
place(sfx, bell(1318.5, 3.0, decay=1.8), land + 0.01, 0.12)
# Photo rises: short whoosh up.
place(sfx, whoosh(1.0, 200, 3000, peak=0.75), t_of(T["lift"]), 0.30)
# Name slides in: quick swish.
place(sfx, whoosh(0.45, 1200, 7000, peak=0.4), t_of(T["name"] + 8), 0.22)
# Credentials: two delicate ticks.
place(sfx, tick(3000), t_of(T["credits"]), 0.10)
place(sfx, tick(3600), t_of(T["credits"] + 14), 0.10)
# Title: deep cinematic hit with a long tail.
place(sfx, thud(2.2, 44), t_of(T["title"]), 0.75)
place(sfx, whoosh(0.9, 2000, 300, peak=0.08), t_of(T["title"]), 0.20)
# Address underlines: a soft chime.
place(sfx, bell(1760, 2.0, decay=2.2), t_of(T["url"] + 8), 0.12)
place(sfx, bell(2637, 2.0, decay=2.6), t_of(T["url"] + 12), 0.07)
sfx = reverb(sfx, 2.6, wet=0.3)

# --------------------------------------------------------------------------
# Music bed: warm pad chords (D major: D – Bm – G – A → D), soft piano-like
# plucks from the landing, a swell into the title, resolving on the hold.
# --------------------------------------------------------------------------
def note_hz(semitones_from_a4):
    return 440.0 * 2 ** (semitones_from_a4 / 12)


CHORDS = [  # (start s, notes as semitones from A4)
    (0.0, [-19, -12, -7, -3]),      # D:  D3 A3 D4 F#4
    (3.4, [-22, -10, -7, -3]),      # Bm: B2 B3 D4 F#4
    (6.0, [-26, -14, -10, -7]),     # G:  G2 G3 B3 D4
    (8.2, [-24, -12, -8, -5]),      # A:  A2 A3 C#4 E4
    (9.67, [-19, -12, -7, -3, 2]),  # D (title), opening up with a B4 (6/9 colour)
]
music = np.zeros(N)
t_all = np.arange(N) / SR
for k, (start, notes) in enumerate(CHORDS):
    end = CHORDS[k + 1][0] if k + 1 < len(CHORDS) else DUR
    i0, i1 = int(start * SR), int(min(DUR, end + 1.2) * SR)
    t = (np.arange(i1 - i0)) / SR
    seg = np.zeros(i1 - i0)
    for s in notes:
        f = note_hz(s)
        for det in (-0.12, 0.0, 0.11):  # gently detuned unison: warmth
            ph = rng.uniform(0, 2 * np.pi)
            seg += np.sin(2 * np.pi * f * (1 + det / 100) * t + ph)
            seg += 0.35 * np.sin(2 * np.pi * 2 * f * (1 + det / 100) * t + ph)
    fade_in, fade_out = 1.0, 1.2
    e = np.clip(t / fade_in, 0, 1) * np.clip((i1 - i0) / SR - t, 0, fade_out) / fade_out
    music[i0:i1] += seg * e
music = lowpass(music / np.abs(music).max(), 1400)
# Dynamics: quiet under the opening, lifting through the reveal, swelling into
# the title, settling for the hold.
lvl = np.interp(t_all, [0, 1.5, 4.8, 8.5, 9.67, 11.5, DUR], [0.0, 0.35, 0.5, 0.65, 0.9, 0.7, 0.0])
music *= lvl
# Plucks: a slow D-major arpeggio from the landing.
arp = [-7, -3, 0, 2, 5, 2, 0, -3, -7, -3, 0, 4, 7, 4, 2, 0]
t0 = t_of(CINEMA["roundelAt"] + LANDED - 14)
for i, s in enumerate(arp):
    at = t0 + i * 0.4
    if at > DUR - 1:
        break
    place(music, bell(note_hz(s), 2.2, partials=((1, 1), (2, 0.35), (3, 0.12)), decay=2.8), at, 0.16)
music = reverb(music, 3.2, wet=0.45, tone=4500)


def write(path, mono, pan_spread=0.0):
    x = mono / (np.abs(mono).max() + 1e-9) * 0.89  # -1 dBFS peak
    # A touch of stereo width from a tiny delay on one side.
    d = int(0.011 * SR * pan_spread)
    left = x
    right = np.concatenate([np.zeros(d), x[: len(x) - d]]) if d else x
    st = (np.stack([left, right], 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(st.tobytes())
    print(path, f"{len(x) / SR:.2f}s")


write(os.path.join(HERE, "intro-sfx.wav"), sfx, pan_spread=0.6)
write(os.path.join(HERE, "intro-music.wav"), music, pan_spread=1.0)
