# -*- coding: utf-8 -*-
"""Gera a paleta de SFX do vídeo Dmais Portal (paleta hibrida tech+cinematico).
Sintese procedural pura com numpy+scipy. Sem dependencias externas, sem APIs.
Saidas em public/audio/*.wav (16-bit PCM, 44.1kHz stereo ou mono).
"""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
OUT = os.path.abspath(OUT)
os.makedirs(OUT, exist_ok=True)

# ---- helpers ---------------------------------------------------------------

def env_adsr(n, a=0.005, d=0.05, s=0.6, r=0.2, sr=SR):
    t = np.arange(n) / sr
    dur = n / sr
    atk = int(a * sr)
    dec = int(d * sr)
    rel = int(r * sr)
    sus = max(0, n - atk - dec - rel)
    e = np.zeros(n)
    if atk > 0:
        e[:atk] = np.linspace(0, 1, atk) ** 1.5
    if dec > 0:
        e[atk:atk + dec] = np.linspace(1, s, dec)
    if sus > 0:
        e[atk + dec:atk + dec + sus] = s
    if rel > 0:
        e[-rel:] = np.linspace(s, 0, rel) ** 1.4
    return e

def env_exp(n, k=8.0, sr=SR):
    t = np.arange(n) / sr
    return np.exp(-k * t)

def env_in_out(n, a=0.1, r=0.3, sr=SR):
    e = np.ones(n)
    atk = int(a * sr)
    rel = int(r * sr)
    if atk > 0:
        e[:atk] = np.linspace(0, 1, atk) ** 1.6
    if rel > 0:
        e[-rel:] = np.linspace(1, 0, rel) ** 1.6
    return e

def lp(x, cutoff=0.15):
    b, a = butter(2, cutoff, btype="low")
    return lfilter(b, a, x)

def hp(x, cutoff=0.5):
    b, a = butter(2, cutoff, btype="high")
    return lfilter(b, a, x)

def bp(x, lo, hi):
    b, a = butter(2, [lo, hi], btype="band")
    return lfilter(b, a, x)

def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x * (peak / m)

def soft(x, drive=1.0):
    return np.tanh(drive * x)

def conv_tail(x, sr=SR, decay=2.5, rt=0.3, taps=64):
    """Tail com eco denso (pseudo-reverb) por convolucao com ruido decrescente."""
    L = int(decay * sr)
    ir = np.zeros(L)
    times = np.linspace(0, decay, taps)
    for ti in times:
        idx = int(ti * sr)
        if idx < L:
            ir[idx] = np.exp(-rt * ti)
    ir = np.convolve(ir, np.random.default_rng(1).standard_normal(L)) if False else ir
    #-roomy: mistura impulsos + ruido
    rng = np.random.default_rng(7)
    ir = np.zeros(L)
    for ti in times:
        idx = int(ti * sr)
        if idx < L:
            ir[idx] += rng.normal() * np.exp(-rt * ti)
    from scipy.signal import fftconvolve
    y = fftconvolve(x, ir)[: len(x)]
    m = np.max(np.abs(y)) + 1e-9
    return y / m

def write(name, mono, vol=0.9, sr=SR):
    mono = norm(mono, peak=vol)
    # to stereo with micro pan jitter for width
    rng = np.random.default_rng(hash(name) & 0xFFFF)
    stereo = np.stack([mono, mono], axis=1)
    data = np.clip(stereo, -1, 1)
    p = os.path.join(OUT, name)
    wavfile.write(p, sr, (data * 32767).astype(np.int16))
    print("  ->", name, f"{len(mono)/sr:.2f}s")

# ---- synthesizers ----------------------------------------------------------

def s_click(dur=0.18, freq=2200, vol=0.7):
    n = int(dur * SR)
    rng = np.random.default_rng(3)
    noise = rng.standard_normal(n)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * freq * t) * np.exp(-30 * t * t / (dur*dur))
    click = hp(noise, 0.6) * np.exp(-90 * t)
    x = 0.6 * click + 0.4 * body
    return x * vol

def s_click_soft(dur=0.22, freq=900, vol=0.45):
    n = int(dur * SR)
    rng = np.random.default_rng(5)
    noise = rng.standard_normal(n)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * freq * t) * np.exp(-18 * t)
    x = lp(noise, 0.3) * np.exp(-40 * t) * 0.7 + body * 0.5
    return x * vol

def s_key_press(dur=0.16, vol=0.5):
    n = int(dur * SR)
    rng = np.random.default_rng(11)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    thock = np.sin(2 * np.pi * 180 * t) * np.exp(-28 * t) * 0.5
    tick = hp(noise, 0.55) * np.exp(-110 * t) * 0.6
    x = thock + tick
    return x * vol

def s_typing(dur=1.5, vol=0.4):
    n = int(dur * SR)
    out = np.zeros(n)
    rng = np.random.default_rng(21)
    # cadencia de teclas (~7cps) com variacao
    pos = 0.0
    while pos < dur:
        ln = 0.05 + rng.uniform(0.02, 0.06)
        idx = int(pos * SR)
        ksi = s_key_press(dur=ln, vol=1.0)
        k = len(ksi)
        if idx + k <= n:
            out[idx:idx + k] += ksi * (0.6 + 0.4 * rng.random())
        pos += rng.uniform(0.09, 0.22)
    return norm(out, peak=vol)

def s_pop(dur=0.6, vol=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # sweep descendente suave: 1400 -> 500
    f = 1400 - 900 * (t / dur)
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-5 * t)
    trans = hp(np.random.default_rng(33).standard_normal(n), 0.5) * np.exp(-60 * t) * 0.4
    x = body + trans
    return x * vol

def s_ping(dur=1.3, freq=1318.5, vol=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    partials = [(1, 1.0, 9.0), (2.0, 0.35, 12.0), (3.0, 0.18, 16.0), (4.5, 0.08, 20.0)]
    x = np.zeros(n)
    for mult, amp, k in partials:
        x += amp * np.sin(2 * np.pi * freq * mult * t) * np.exp(-k * t)
    x = soft(x, 1.2)
    tail = conv_tail(x * 0.6, decay=1.1, rt=0.25, taps=90)
    out = x + 0.5 * tail
    return norm(out, peak=vol)

def s_chime(dur=2.5, freqs=(523.25, 784.0, 1046.5), vol=0.42):
    # two/three-note soft melodica chime (C5-G5-C6 — major chord reveal)
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for i, f in enumerate(freqs):
        delay = i * 0.08
        mask = t >= delay
        tt = t - delay
        e = np.exp(-3.2 * np.maximum(tt, 0))
        body = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2 * f * tt)
        x[mask] += body[mask] * e[mask] * 0.5
    tail = conv_tail(x, decay=2.0, rt=0.4, taps=80)
    out = x + 0.35 * tail
    return soft(norm(out, peak=vol), 0.9)

def s_sparkle(dur=1.8, vol=0.4):
    # high shimmer: несколькo верхних гармоник трепещут (tremolo) + detune
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(7)
    x = np.zeros(n)
    base = 2637.0  # E7
    for det in [-0.3, 0.0, 0.4, 1.1]:
        f = base * (1 + det / 100)
        trem = 0.5 + 0.5 * np.sin(2 * np.pi * (6 + rng.uniform(0, 4)) * t)
        x += 0.25 * np.sin(2 * np.pi * f * t) * trem
    for det in [0.6, -0.5]:
        f = base * 1.5 * (1 + det / 100)
        trem = 0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t)
        x += 0.12 * np.sin(2 * np.pi * f * t) * trem
    env = env_in_out(n, a=0.08, r=0.5)
    x = x * env
    tail = conv_tail(x, decay=1.2, rt=0.3, taps=100)
    out = x + 0.3 * tail
    return norm(out, peak=vol)

def s_whoosh(dur=0.57, vol=0.7, sweep_up=True):
    # short filtered-noise whoosh with bandpass center moving
    n = int(dur * SR)
    rng = np.random.default_rng(99)
    noise = rng.standard_normal(n)
    t = np.arange(n) / SR
    # center freq sweep 600 -> 2400 (up) or reverse
    if sweep_up:
        centers = np.linspace(500, 2600, n)
    else:
        centers = np.linspace(2600, 500, n)
    # crude time-varying bandpass: implement via moving fft? simpler: process in chunks
    out = np.zeros(n)
    chunk = 512
    for s in range(0, n, chunk):
        e = min(chunk, n - s)
        c = centers[s]
        lo = max(0.02, (c - 700) / (SR / 2))
        hi = min(0.49, (c + 700) / (SR / 2))
        b, a = butter(2, [lo, hi], btype="band")
        out[s:s + e] = lfilter(b, a, noise[s:s + e])
    env = np.sin(np.pi * t / dur) ** 2  # attack-decay
    stereo_out = out * env
    # stereo width: phase shift between channels
    delay = int(0.006 * SR)
    right = np.concatenate([np.zeros(delay), stereo_out[:-delay]])
    stereo = np.stack([stereo_out, right], axis=1)
    combined = stereo.mean(axis=1)
    return norm(combined, peak=vol)

def s_whoosh_cinematic(dur=5.54, vol=0.7):
    # long sweeping build — noise sweeping up, stereo widening, peaks at end
    n = int(dur * SR)
    rng = np.random.default_rng(123)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    chunk = 1024
    centers = np.linspace(200, 3200, n) ** 1.0
    for s in range(0, n, chunk):
        e = min(chunk, n - s)
        c = centers[s]
        lo = max(0.02, (c - 500) / (SR / 2))
        hi = min(0.49, (c + 900) / (SR / 2))
        b, a = butter(2, [lo, hi], btype="band")
        out[s:s + e] = lfilter(b, a, noise[s:s + e])
    # mid tonal rising sine under noise
    f = np.linspace(110, 660, n)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    out = out + tone
    env = np.clip(t / dur, 0, 1) ** 0.7
    env += 0.1 * np.exp(-((t - dur * 0.2) / 0.3) ** 2)
    out = out * env
    # final tail settle
    out += 0.0
    out = soft(out, 1.1)
    # stereo widening: haas + panning sweep
    delay = int(0.014 * SR)
    right = np.concatenate([np.zeros(delay), out[:-delay]])
    pan = np.linspace(-0.6, 0.6, n)
    L = out * (1 - np.clip(-pan, 0, 1)) + right * np.clip(pan, 0, 1) * 0.4
    R = right + out * 0.0 + np.roll(right, 0)
    R = (right + out * 0.0)
    R = right * (1 - np.clip(pan, 0, 1)) + out * np.clip(-pan, 0, 1) * 0.4
    stereo = np.stack([L, R], axis=1)
    mono = stereo.mean(axis=1)
    return norm(mono, peak=vol)

def s_impact_bass(dur=2.12, base_f=58, vol=0.95):
    # Hard low impact: LF sine with pitch drop + transient thump + sub tail
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = base_f + (base_f * 1.6 - base_f) * np.exp(-18 * t)
    phase = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(phase)
    # slight 2nd harmonic
    sub += 0.15 * np.sin(2 * phase)
    env = np.exp(-3.0 * t)
    body = sub * env
    # transient thump
    rng = np.random.default_rng(2)
    thump = lp(rng.standard_normal(n), 0.08) * np.exp(-60 * t) * 1.2
    # mid crack
    crack = np.sin(2 * np.pi * 220 * t) * np.exp(-40 * t) * 0.25
    x = body * 0.95 + thump * 0.6 + crack
    x = soft(x, 1.3)
    return norm(x, peak=vol)

def s_impact_bass_anticipated(dur=2.59, base_f=48, vol=0.95):
    # anticipation swell (~0.6s) then deep hit
    n = int(dur * SR)
    t = np.arange(n) / SR
    hit_t = 0.6
    # anticipation: filtered noise swell rising
    rng = np.random.default_rng(9)
    noise = rng.standard_normal(n)
    anti = np.zeros(n)
    chunk = 1024
    centers = np.linspace(300, 1200, n)
    for s in range(0, n, chunk):
        e = min(chunk, n - s)
        c = centers[s]
        lo, hi = max(0.02, (c - 300) / (SR / 2)), min(0.49, (c + 600) / (SR / 2))
        b, a = butter(2, [lo, hi], btype="band")
        anti[s:s + e] = lfilter(b, a, noise[s:s + e])
    anti_env = np.where(t < hit_t, (t / hit_t) ** 1.5, np.exp(-(t - hit_t) * 3)) * 0.6
    anti = anti * anti_env
    # hit
    hit_map = (t - hit_t)
    fm = base_f + (base_f * 1.5 - base_f) * np.exp(-22 * np.maximum(hit_map, 0))
    bump_phase = 2 * np.pi * np.cumsum(np.where(t < hit_t, base_f, fm)) / SR
    sub = np.sin(bump_phase)
    body_env = np.where(t < hit_t, 0.0, np.exp(-2.6 * (t - hit_t)))
    body = sub * body_env * 0.95
    thump = np.where(t < hit_t, 0, lp(rng.standard_normal(n), 0.06) * np.exp(-55 * (t - hit_t))) * 0.7
    crack = np.where(t < hit_t, 0, np.sin(2 * np.pi * 180 * t) * np.exp(-45 * (t - hit_t))) * 0.2
    x = anti + body + thump + crack
    x = soft(x, 1.3)
    return norm(x, peak=vol)

def s_riser(dur=10.0, vol=0.5, peak_f=2400):
    # long build: filtered noise sweeping up + tonal ladder + final shimmer
    n = int(dur * SR)
    rng = np.random.default_rng(55)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    chunk = 1536
    centers = np.linspace(180, peak_f, n)
    for s in range(0, n, chunk):
        e = min(chunk, n - s)
        c = centers[s]
        lo, hi = max(0.02, (c - 400) / (SR / 2)), min(0.49, (c + 700) / (SR / 2))
        b, a = butter(2, [lo, hi], btype="band")
        out[s:s + e] = lfilter(b, a, noise[s:s + e])
    # tonal ladder: stepping sine up minor thirds
    f = np.linspace(220, peak_f / 2, n)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.2
    out = out + tone
    env = (t / dur) ** 1.8  # exponential-ish ramp
    out = out * env
    # final crest sparkle
    crest = s_sparkle(dur=0.7, vol=0.6)
    if len(crest) <= n:
        out[-len(crest):] += crest * 0.5 * env[-len(crest):]
    out = soft(out, 1.1)
    return norm(out, peak=vol)

def s_notification(dur=2.46, vol=0.55):
    # two-tone up ding-dong (Android/iOS-ish) — soft
    n = int(dur * SR)
    t = np.arange(n) / SR
    f1, f2 = 880.0, 1318.5
    gap = 0.18
    note = 0.42
    x = np.zeros(n)
    # note 1
    m1 = (t >= 0.02) & (t < 0.02 + note)
    x += np.where(m1, np.sin(2 * np.pi * f1 * t) * np.exp(-4 * (t - 0.02)), 0) * 0.5
    # note 2
    m2 = (t >= gap) & (t < gap + note)
    x += np.where(m2, np.sin(2 * np.pi * f2 * t) * np.exp(-4 * (t - gap)), 0) * 0.6
    # harmonics
    x += np.where(m1, 0.18 * np.sin(2 * np.pi * 2 * f1 * t) * np.exp(-8 * (t - 0.02)), 0)
    x += np.where(m2, 0.2 * np.sin(2 * np.pi * 2 * f2 * t) * np.exp(-8 * (t - gap)), 0)
    tail = conv_tail(x, decay=1.6, rt=0.3, taps=70)
    out = x + 0.4 * tail
    return norm(out, peak=vol)

def s_glitch(dur=2.64, vol=0.55):
    # jittery digital glitch — bitcrushed noise + zip tones
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(41)
    out = np.zeros(n)
    pos = 0.0
    while pos < dur:
        seg = rng.uniform(0.04, 0.28)
        idx = int(pos * SR)
        k = int(seg * SR)
        if idx + k > n:
            break
        kind = rng.random()
        if kind < 0.5:
            f = rng.uniform(200, 1800)
            chunk_w = np.sin(2 * np.pi * f * np.arange(k) / SR)
        elif kind < 0.8:
            chunk_w = hp(rng.standard_normal(k), rng.uniform(0.3, 0.7))
        else:
            # bitcrush tone
            f = rng.uniform(80, 600)
            sq = np.sign(np.sin(2 * np.pi * f * np.arange(k) / SR))
            chunk_w = sq * 0.6
        out[idx:idx + k] += chunk_w * np.exp(-2 * np.arange(k) / SR) * 0.5
        pos += seg + rng.uniform(0.0, 0.05)
    env = env_in_out(n, a=0.01, r=0.4)
    out = out * env
    return norm(soft(out, 1.2), peak=vol)

def s_air(dur=63.0, vol=0.18):
    """Cama de textura sutil (placeholder de ambiencia; sera substituida pela BGM).
    - low evolving drone + subtil air noise + ocasionais sparkles (so textura, nao melodia).
    Mantem o video 'vivo' mesmo antes da BGM entrar; volume baixissimo para uma BGM ocupar o espaco.
    """
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(2024)
    # low drone (D2 ~73.42) com 5th (A2 110) muito suave, modulado em amplitude
    drone = (np.sin(2*np.pi*73.42*t) + 0.5*np.sin(2*np.pi*110.0*t) + 0.25*np.sin(2*np.pi*146.83*t))
    lfo = 0.02 * np.sin(2*np.pi*0.045*t)
    drone = drone * (0.8 + lfo)
    drone = lp(drone, 0.05)
    # ar (ruido objeto filtrado)
    air = lp(rng.standard_normal(n), 0.02) * 0.25
    # oscilando brilho alto rarissimo
    sparkle_envs = []
    for k in range(4):
        s_t = rng.uniform(2, dur - 3)
        mask = np.exp(-((t - s_t) / 0.6) ** 2)
        sparkle_envs.append(np.sin(2*np.pi*rng.uniform(2000, 3200)*t) * mask * 0.06)
    sp = sum(sparkle_envs)
    out = drone * 0.5 + air * 0.6 + sp * 0.5
    env = env_in_out(n, a=1.0, r=1.5)
    out = out * env
    return norm(soft(out, 0.8), peak=vol)

# ---- run -------------------------------------------------------------------

print("Gerando SFX em", OUT)

write("click.wav", s_click(), vol=0.75)
write("click-soft.wav", s_click_soft(), vol=0.5)
write("key-press.wav", s_key_press(), vol=0.55)
write("typing.wav", s_typing(), vol=0.4)
write("pop.wav", s_pop(), vol=0.6)
write("ping.wav", s_ping(), vol=0.5)
write("chime.wav", s_chime(), vol=0.45)
write("sparkle.wav", s_sparkle(), vol=0.42)
write("whoosh.wav", s_whoosh(), vol=0.75)
write("whoosh-short.wav", s_whoosh(dur=0.42, sweep_up=True), vol=0.6)
write("whoosh-cinematic.wav", s_whoosh_cinematic(), vol=0.7)
write("impact-bass-1.wav", s_impact_bass(), vol=0.95)
write("impact-bass-2.wav", s_impact_bass_anticipated(), vol=0.95)
write("riser.wav", s_riser(dur=10.0), vol=0.45)
write("notification.wav", s_notification(), vol=0.55)
write("glitch-1.wav", s_glitch(), vol=0.55)
write("air-bed.wav", s_air(dur=63.0), vol=0.5)

print("OK — todos os SFX gerados.")