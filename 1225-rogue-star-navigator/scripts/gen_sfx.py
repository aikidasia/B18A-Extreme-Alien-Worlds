import math
import os
import wave
import numpy as np

SR = 44100
OUT_DIR = "/workspace/assets/audio"
os.makedirs(OUT_DIR, exist_ok=True)


def save_wav(name: str, samples: np.ndarray):
    peak = np.max(np.abs(samples))
    if peak > 0.95:
        samples = samples / peak * 0.92
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    path = os.path.join(OUT_DIR, f"{name}.wav")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Wrote {path} ({len(samples)/SR:.2f}s)")


def env_exp(t, attack=0.005, decay=0.15):
    att = np.minimum(1.0, t / max(attack, 1e-5))
    dec = np.exp(-t / max(decay, 1e-5))
    return att * dec


# 1. Timeline scrub tick (crisp tactile observatory dial click)
t = np.linspace(0, 0.045, int(SR * 0.045), endpoint=False)
tick = (
    0.55 * np.sin(2 * np.pi * (1450 - 600 * t / 0.045) * t)
    + 0.25 * np.sin(2 * np.pi * 2900 * t)
) * env_exp(t, 0.001, 0.012)
save_wav("sfx_scrub_tick", tick)

# 2. UI click (soft futuristic glass tap)
t = np.linspace(0, 0.06, int(SR * 0.06), endpoint=False)
ui_click = (
    0.5 * np.sin(2 * np.pi * 880 * t)
    + 0.3 * np.sin(2 * np.pi * 1320 * t)
) * env_exp(t, 0.002, 0.018)
save_wav("sfx_ui_click", ui_click)

# 3. Vector lock-on (ascending harmonic scan chirp + lock chime)
t = np.linspace(0, 0.38, int(SR * 0.38), endpoint=False)
freq = 440 + 440 * np.minimum(1.0, t / 0.16)
scan = 0.38 * np.sin(2 * np.pi * np.cumsum(freq) / SR) * env_exp(t, 0.01, 0.14)
t2 = np.maximum(0.0, t - 0.12)
chime = (
    0.45 * np.sin(2 * np.pi * 880 * t2)
    + 0.30 * np.sin(2 * np.pi * 1318.5 * t2)
    + 0.18 * np.sin(2 * np.pi * 1760 * t2)
) * (t >= 0.12) * env_exp(t2, 0.006, 0.12)
save_wav("sfx_vector_lock", scan + chime)

# 4. Forecast confirmed chime (warm triad chord)
t = np.linspace(0, 0.65, int(SR * 0.65), endpoint=False)
notes = [(0.0, 523.25), (0.07, 659.25), (0.14, 783.99), (0.21, 1046.5)]
forecast = np.zeros_like(t)
for start, f in notes:
    dt = np.maximum(0.0, t - start)
    mask = (t >= start).astype(float)
    forecast += mask * (
        0.35 * np.sin(2 * np.pi * f * dt)
        + 0.12 * np.sin(2 * np.pi * 2 * f * dt)
    ) * env_exp(dt, 0.008, 0.22)
save_wav("sfx_forecast_chime", forecast)

# 5. Closest approach slow-mo swell (deep cinematic resonant shimmer)
t = np.linspace(0, 1.1, int(SR * 1.1), endpoint=False)
swell_env = np.sin(np.pi * np.minimum(1.0, t / 1.1)) ** 1.4
closest = (
    0.45 * np.sin(2 * np.pi * (110 + 25 * np.sin(2 * np.pi * 1.5 * t)) * t)
    + 0.32 * np.sin(2 * np.pi * 220 * t)
    + 0.22 * np.sin(2 * np.pi * 329.63 * t)
    + 0.16 * np.sin(2 * np.pi * 659.25 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 4 * t))
) * swell_env
save_wav("sfx_closest_approach", closest)

# 6. Comet perturbation alert (urgent dual-pulse telemetry beacon)
t = np.linspace(0, 0.48, int(SR * 0.48), endpoint=False)
p1 = ((t >= 0.0) & (t < 0.18)).astype(float) * env_exp(np.maximum(0, t), 0.005, 0.07)
p2 = ((t >= 0.22) & (t < 0.45)).astype(float) * env_exp(np.maximum(0, t - 0.22), 0.005, 0.09)
alert = (
    0.45 * np.sin(2 * np.pi * 740 * t)
    + 0.25 * np.sin(2 * np.pi * 554.37 * t)
) * (p1 + p2)
save_wav("sfx_comet_alert", alert)

# 7. Perturbation dampener pulse (deep harmonic wave + crystalline release)
t = np.linspace(0, 0.72, int(SR * 0.72), endpoint=False)
sweep_f = 280 * np.exp(-t * 2.2) + 85
wave_bass = 0.55 * np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * env_exp(t, 0.015, 0.32)
shimmer = (
    0.25 * np.sin(2 * np.pi * 587.33 * t)
    + 0.20 * np.sin(2 * np.pi * 880 * t)
    + 0.15 * np.sin(2 * np.pi * 1174.66 * t)
) * env_exp(t, 0.02, 0.28)
save_wav("sfx_dampener_pulse", wave_bass + shimmer)

# 8. Upgrade unlock fanfare
t = np.linspace(0, 0.55, int(SR * 0.55), endpoint=False)
upg_notes = [(0.0, 440.0), (0.08, 554.37), (0.16, 659.25), (0.24, 880.0)]
upg = np.zeros_like(t)
for start, f in upg_notes:
    dt = np.maximum(0.0, t - start)
    mask = (t >= start).astype(float)
    upg += mask * (0.35 * np.sin(2 * np.pi * f * dt) + 0.14 * np.sin(2 * np.pi * 2 * f * dt)) * env_exp(dt, 0.006, 0.18)
save_wav("sfx_upgrade_unlock", upg)
