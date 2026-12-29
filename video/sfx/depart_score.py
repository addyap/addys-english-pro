"""
Music and train sounds of the departure reel, synthesised from scratch (numpy
only, no samples, nothing to license). 120 bpm: one beat = 15 frames at 30 fps,
one bar = 60 frames = one stop of the ride.

    blender -b -P sfx/depart_score.py      # Blender's Python ships numpy
"""
import os
import wave

import numpy as np

SR, BEAT, FRAMES = 48000, 0.5, 765
N = int(FRAMES / 30 * SR)
rng = np.random.default_rng(27)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
FR = lambda f: f / 30


def T(d):
    return np.arange(int(d * SR)) / SR


def add(s, at, gain=1.0, pan=0.0, send=0.2):
    i = int(at * SR)
    if s.ndim == 1:
        a = (pan + 1) * np.pi / 4
        s = np.stack([s * np.cos(a), s * np.sin(a)], 1)
    if i < 0:
        s, i = s[-i:], 0
    s = s[:max(0, N - i)] * gain
    dry[i:i + len(s)] += s
    wet[i:i + len(s)] += s * send


def band(x, lo, hi):
    F, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    return np.fft.irfft(F / (1 + (lo / f) ** 4) / (1 + (f / hi) ** 4), len(x))


def noise(d):
    return rng.standard_normal(int(d * SR))


def kick():
    t = T(0.4)
    return np.sin(2 * np.pi * (48 * t + 6.5 * (1 - np.exp(-t * 30)))) * np.exp(-t * 9) + 0.25 * band(noise(0.4), 1500, 6000) * np.exp(-t * 220)


def clap():
    t = T(0.3)
    e = sum(np.exp(-np.maximum(t - d, 0) * 90) * (t >= d) for d in (0, 0.011, 0.023)) + 1.2 * np.exp(-np.maximum(t - 0.03, 0) * 22) * (t >= 0.03)
    return band(noise(0.3), 900, 5200) * e


def hat(o=False):
    t = T(0.22 if o else 0.06)
    return band(noise(len(t) / SR + 1e-6)[:len(t)], 7000, 14000) * np.exp(-t * (18 if o else 75))


def bass(m, d):
    t = T(d)
    f = hz(m)
    s = np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) + 0.18 * np.sin(6 * np.pi * f * t)))
    return s * np.clip(t / 0.006, 0, 1) * np.clip((d - t) / 0.05, 0, 1) * np.exp(-t * 1.5)


def pluck(m, d=0.9, b=1.0):
    """A bright, woody pluck: the hook of the tune."""
    t = T(d)
    f = hz(m)
    return sum(b ** h / h * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (4 + 2.6 * h)) for h in range(1, 9)) * np.clip(t / 0.003, 0, 1)


def pad(notes, d):
    t = T(d + 0.6)
    env = np.clip(t / 0.25, 0, 1) * np.clip((d + 0.6 - t) / 0.6, 0, 1)
    out = np.zeros((len(t), 2))
    for m in notes:
        for c, det in ((0, -0.07), (1, 0.07), (0, 0.02), (1, -0.02)):
            f = hz(m + det)
            out[:, c] += sum(0.62 ** h / h * np.sin(2 * np.pi * f * h * t + m + h) for h in range(1, 8))
    return out * env[:, None]


def chime(ms, gap=0.32):
    out = np.zeros(int((gap * len(ms) + 1.8) * SR))
    for i, m in enumerate(ms):
        t = T(1.7)
        s = (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t) + 0.12 * np.sin(2 * np.pi * hz(m) * 2.76 * t)) * np.exp(-t * 2.8) * np.clip(t / 0.004, 0, 1)
        k = int(i * gap * SR)
        out[k:k + len(s)] += s
    return out


# ---------------------------------------------------------------- the station
add(chime((76, 72, 67)), 0.05, 0.16, send=0.9)                 # "your attention please"
t = T(3.0)                                                      # the air of the tunnel
add(band(noise(3.0), 60, 500) * np.clip(t / 2.4, 0, 1) ** 2, 0.6, 0.10, 0.3, 0.4)
d = 6.0                                                         # the train arrives, brakes, stops (f 60-178)
t = T(d)
arr = np.interp(t, [0, 1.6, 2.35, 3.2, 3.9, 4.05, d], [0, 0.35, 1, 0.55, 0.18, 0, 0]) ** 1.4
rum = band(noise(d), 35, 260) * 1.5 + band(noise(d), 300, 1800) * 0.35
clack = sum(np.exp(-np.maximum(t - c, 0) * 60) * (t >= c) for c in np.cumsum([0.5] + [0.17] * 8 + [0.22, 0.27, 0.34, 0.43])) * band(noise(d), 200, 2400)
whine = np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, 2.2, 3.95, d], [620, 560, 110, 90])) / SR) * 0.10
pan = np.interp(t, [0, 1.8, 2.6, 4], [0.1, 0.25, 0.75, 0.3])
s = (rum + clack * 0.9 + whine) * arr
add(np.stack([s * np.cos((pan + 1) * np.pi / 4), s * np.sin((pan + 1) * np.pi / 4)], 1), FR(60), 0.42, send=0.35)
add(band(noise(0.9), 2500, 9000) * np.exp(-T(0.9) * 5), FR(178), 0.13, 0.2, 0.3)  # air brakes
add(chime((79, 75), 0.26), FR(182), 0.15, 0.1, 0.6)             # doors
t = T(1.0)
add(band(noise(1.0), 250, 1600) * np.sin(np.pi * np.clip(t, 0, 1)) ** 1.5, FR(196), 0.22, 0.0, 0.3)

# ------------------------------------------------------------------ the tune
# C major, bright. A pulse joins under the train; the band enters as the
# doors open (bar 3.5) and the first sign arrives on a downbeat (f 285).
CH = [(36, (60, 64, 67, 71)), (45, (60, 64, 67, 69)), (41, (60, 65, 67, 69)), (43, (59, 62, 67, 74))]
RIFF = [(0, 76), (0.75, 79), (1.5, 74), (2, 76), (2.75, 72), (3.5, 74)]
for i in range(8):
    add(kick(), FR(75) + i * BEAT, 0.10 + 0.035 * i, 0, 0.05)
start = FR(225)
for bar in range(9):
    at = start + bar * 4 * BEAT
    root, notes = CH[bar % 4]
    last = bar == 8
    # Duck the pad under each kick.
    p = pad(notes, 4 * BEAT if not last else 1.0)
    tt = np.arange(len(p)) / SR
    p *= (1 - 0.55 * np.exp(-(tt % BEAT) * 9))[:, None]
    if not last:
        add(p, at, 0.030, send=0.35)
    if last:
        break
    for k in range(4):
        add(kick(), at + k * BEAT, 0.62, 0, 0.03)
        add(hat(True), at + (k + 0.5) * BEAT, 0.085, 0.25, 0.1)
        for q in (0.25, 0.75):
            add(hat(), at + (k + q) * BEAT, 0.05, -0.3, 0.05)
        if k % 2:
            add(clap(), at + k * BEAT, 0.20, 0.05, 0.3)
    for b, o, l in ((0, 0, 0.7), (0.75, 0, 0.45), (1.5, 12, 0.45), (2.5, 0, 0.45), (3, 7, 0.45), (3.5, 12, 0.4)):
        add(bass(root + o if root + o > 34 else root + 12, l * BEAT), at + b * BEAT, 0.24, 0, 0.02)
    if bar >= 1:
        for b, m in RIFF:
            shift = (0, 0, -2 if m == 76 else 0, -2 if m in (76, 72) else 0)[bar % 4]
            add(pluck(m + shift, b=0.8), at + b * BEAT, 0.13, 0.25 * np.sin(b * 3), 0.45)
            if bar >= 5:
                add(pluck(m + shift + 12, 0.6, 0.6), at + b * BEAT + 0.01, 0.05, -0.4, 0.5)

# Between stops: the train rushes past.
for i in range(6):
    dd = 1.25
    t = np.linspace(0, 1, int(dd * SR))
    e = np.where(t < 0.42, (t / 0.42) ** 2, ((1 - t) / 0.58) ** 1.6)
    w = band(noise(dd)[:len(t)], 180, 1500) * e
    add(np.stack([w * t ** 0.5, w * (1 - t) ** 0.5], 1), FR(270 + 60 * i - 20), 0.30, send=0.2)
# The answer lands: terminus, then "Inscriptions ouvertes".
add(chime((79, 84), 0.2), FR(270 + 334), 0.13, 0, 0.7)
end = start + 8 * 4 * BEAT
for m in (48, 60, 64, 67, 72, 76):
    add(pluck(m, 2.0, 0.7), end - 0.0, 0.10, 0.1 * (m % 5 - 2), 0.7)
add(kick(), end, 0.6, 0, 0.2)

L = int(1.7 * SR)
t = np.arange(L) / SR
out = dry.copy()
size = 1 << int(np.ceil(np.log2(N + L)))
for c in (0, 1):
    ir = band(rng.standard_normal(L), 250, 6500) * np.exp(-t * 4) * np.clip(t / 0.01, 0, 1)
    ir /= np.sqrt((ir ** 2).sum())
    out[:, c] += 0.6 * np.fft.irfft(np.fft.rfft(wet[:, c], size) * np.fft.rfft(ir, size), size)[:N]
tt = np.arange(N) / SR
out *= (np.clip(tt / 0.02, 0, 1) * np.clip((N / SR - tt) / 0.5, 0, 1))[:, None]
out = np.tanh(out / np.percentile(np.abs(out), 99.9) * 0.95)
out *= 0.70 / np.abs(out).max()
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "depart-score.wav")
with wave.open(path, "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print("SCORE", round(N / SR, 2), "s")
