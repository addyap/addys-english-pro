"""
The original score of the silk reel, synthesised from scratch (numpy only, no
samples, so nothing to license). 72 bpm: one beat = 25 frames at 30 fps, and
every scene of src/promo/SilkReel.tsx is cut on a beat.

    blender -b -P sfx/silk_score.py      # Blender's Python ships numpy
"""
import os
import wave

import numpy as np

SR = 48000
BEAT = 25 / 30
BEATS = 49
N = int((BEATS * BEAT + 0.4) * SR)
rng = np.random.default_rng(2027)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def add(sig, at, pan=0.0, gain=1.0, send=0.3):
    """Mix a mono (or stereo) signal in at a time in seconds."""
    i = int(at * SR)
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4
        sig = np.stack([sig * np.cos(a), sig * np.sin(a)], 1)
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: max(0, N - i)] * gain
    dry[i:i + len(sig)] += sig * (1 - send * 0.5)
    wet[i:i + len(sig)] += sig * send


def band(noise, lo, hi):
    """Band-pass with soft skirts, by FFT."""
    F = np.fft.rfft(noise)
    f = np.fft.rfftfreq(len(noise), 1 / SR) + 1e-6
    return np.fft.irfft(F / (1 + (lo / f) ** 4) / (1 + (f / hi) ** 4), len(noise))


def pad(m, dur, bright):
    t = np.arange(int((dur + 1.6) * SR)) / SR
    env = np.clip(t / 0.9, 0, 1) ** 1.5 * np.clip((dur + 1.6 - t) / 1.6, 0, 1) ** 1.5
    out = np.zeros((len(t), 2))
    for side in (0, 1):
        for det in (-0.06, 0.0, 0.07):
            ph = rng.random() * 6.28
            f = hz(m + det + 0.02 * side)
            for h in range(1, 9):
                a = 1 / h * np.exp(-h * (0.75 - 0.3 * bright)) * (1 + 0.25 * np.sin(2 * np.pi * 0.17 * t + h + side))
                out[:, side] += a * np.sin(2 * np.pi * f * h * t + ph * h)
    return out * env[:, None]


def felt(m, dur=2.6, vel=1.0):
    """A soft felt piano: few partials, gentle hammer, quick damping up high."""
    t = np.arange(int(dur * SR)) / SR
    f, out = hz(m), 0
    for h, a in enumerate((1, 0.42, 0.16, 0.07, 0.03), 1):
        fh = f * h * np.sqrt(1 + 0.0004 * h * h)
        out = out + a * vel ** (h * 0.5) * np.sin(2 * np.pi * fh * t) * np.exp(-t * (1.3 + 0.9 * h + f / 700))
    hammer = band(rng.standard_normal(len(t)), 300, 1400) * np.exp(-t * 90) * 0.5
    return (out + hammer) * np.clip(t / 0.006, 0, 1) * np.clip((dur - t) / 0.3, 0, 1) * vel


def glass(m):
    t = np.arange(int(1.6 * SR)) / SR
    f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 5), (2.76, 0.35, 9), (5.4, 0.12, 16)))


def kick():
    t = np.arange(int(0.5 * SR)) / SR
    return np.sin(2 * np.pi * (46 * t + 5.5 * (1 - np.exp(-t * 28)))) * np.exp(-t * 8) * np.clip(t / 0.004, 0, 1)


def swish(dur, lo, hi, peak=0.45):
    """Silk moving past: airy noise that opens and closes, left to right."""
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    env = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.8)
    a, b = band(rng.standard_normal(n), lo, hi), band(rng.standard_normal(n), lo * 1.8, hi * 1.7)
    s = (a * (1 - t) + b * t) * env
    return np.stack([s * np.cos(t * np.pi / 2), s * np.sin(t * np.pi / 2)], 1) * 2


# Chords (beats, bass, voicing), one group per scene.
SCORE = [
    (4, 35, (54, 62, 66, 69)),                              # hook: Bm7
    (3, 31, (55, 62, 66, 71)), (3, 38, (57, 62, 66, 76)),   # under the silk: G; the reveal: D
    (3, 35, (54, 62, 66, 69)), (3, 31, (55, 62, 66, 69)), (3, 33, (57, 61, 64, 71)),  # three sentences
    (3, 38, (57, 62, 66, 73)), (2, 37, (57, 61, 64, 69)),   # Antony
    (3, 35, (54, 62, 66, 73)), (3, 31, (55, 62, 66, 71)), (3, 38, (57, 62, 66, 69)),  # pearls
    (2, 40, (55, 59, 66, 71)), (2, 33, (57, 62, 64, 69)),   # places
    (4, 31, (55, 62, 66, 71)),                              # the quote
    (4, 38, (57, 62, 66, 76)), (4, 38, (57, 62, 66, 69)),   # home: D
]
b = 0
for k, (n, bass, ch) in enumerate(SCORE):
    at, dur = b * BEAT, n * BEAT
    lift = 0.25 if b < 7 else 0.8
    for i, m in enumerate(ch):
        add(pad(m, dur, lift), at - 0.12, gain=0.050 * (0.5 if b < 7 else 0.8 if b < 10 or 34 <= b < 38 else 1.0), send=0.5)
    if b >= 7 or b == 0:
        t = np.arange(int((dur + 0.3) * SR)) / SR
        sub = (np.sin(2 * np.pi * hz(bass) * t) + 0.3 * np.sin(4 * np.pi * hz(bass) * t)) * np.clip(t / 0.05, 0, 1) * np.clip((dur + 0.3 - t) / 0.5, 0, 1)
        add(sub, at, gain=0.17, send=0.05)
    # Felt piano: sparse under the silk, flowing eighths once 2027 is revealed.
    notes = [ch[0], ch[2], ch[3], ch[1] + 12, ch[3], ch[2] + 12]
    if b < 7:
        for i in range(n):
            add(felt(ch[(i * 2 + 1) % 4] + 12, 3, 0.55), at + i * BEAT, pan=0.25 * (-1) ** i, gain=0.10, send=0.6)
    else:
        last = b >= 45
        for i in range(n * 2):
            if last and i > 3:
                break
            v = (0.85 if i % 2 == 0 else 0.55) + 0.08 * rng.random()
            add(felt(notes[i % 6] + (12 if i % 6 < 3 else 0), 2.8, v), at + i * BEAT / 2 + 0.008 * rng.random(), pan=0.35 * np.sin(i * 1.7), gain=0.15, send=0.45)
        add(felt(bass + 12, 3.5, 0.8), at, gain=0.16, send=0.3)
    b += n
assert b == BEATS

# A quiet heartbeat and a breath of shaker, from the sentences to the places.
for i in range(10, 42):
    add(kick(), i * BEAT, gain=0.30 if (i - 10) % 2 == 0 else 0.16, send=0.04)
    for j in (0.5, 0.75) if i % 2 else (0.5,):
        s = band(rng.standard_normal(int(0.09 * SR)), 5500, 11000) * np.exp(-np.linspace(0, 6, int(0.09 * SR)))
        add(s, (i + j) * BEAT, pan=0.4, gain=0.05, send=0.2)

FR = lambda f: f / 30
add(swish(2.4, 350, 2600, 0.55), FR(136), gain=0.34, send=0.45)      # the silk is drawn off 2027
add(kick(), 7 * BEAT, gain=0.75, send=0.35)                           # ...and there it is
for i, m in enumerate((86, 90, 93, 98)):
    add(glass(m), 7 * BEAT + i * 0.09, pan=-0.4 + 0.27 * i, gain=0.035, send=0.8)
for cut in (250, 475, 825, 1025):                                     # silk wipes
    add(swish(1.35, 500, 3800, 0.48), FR(cut - 20), gain=0.26, send=0.35)
for f0, k in ((600 + 78, 3), (600 + 152, 8)):                         # pearls settle
    for i in range(k):
        add(glass(86 + (0, 4, 7, 12, 16, 19, 12, 24)[i]), FR(f0) + i * 0.075, pan=np.sin(i * 2.1) * 0.6, gain=0.045, send=0.7)
for i, m in enumerate((86, 93, 98)):                                  # signature
    add(glass(m), 45 * BEAT + i * 0.12, pan=-0.3 + 0.3 * i, gain=0.04, send=0.8)

# Hall: decaying stereo noise, darker with time, by FFT convolution.
L = int(2.8 * SR)
t = np.arange(L) / SR
out = dry.copy()
for c in (0, 1):
    ir = band(rng.standard_normal(L), 180, 5200) * np.exp(-t * 2.3) * np.clip(t / 0.02, 0, 1)
    ir /= np.sqrt((ir ** 2).sum())
    size = 1 << int(np.ceil(np.log2(N + L)))
    out[:, c] += 0.62 * np.fft.irfft(np.fft.rfft(wet[:, c], size) * np.fft.rfft(ir, size), size)[:N]
tt = np.arange(N) / SR
out *= (np.clip(tt / 0.05, 0, 1) * np.clip((BEATS * BEAT - tt) / 1.6, 0, 1))[:, None]
out = np.tanh(out / np.abs(out).max() * 0.9)
out *= 0.89 / np.abs(out).max()
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "silk-score.wav")
with wave.open(path, "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print("SCORE", path, round(N / SR, 2), "s")
