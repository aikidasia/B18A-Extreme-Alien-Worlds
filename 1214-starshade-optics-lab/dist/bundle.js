(() => {
  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/data.ts
  var WAVEFRONT_MODES = {
    tip: {
      key: "tip",
      label: "Tip (Left / Right)",
      plainName: "Horizontal Tilt",
      hint: "Shifts the mirror left-to-right to steady sideways star jitter."
    },
    tilt: {
      key: "tilt",
      label: "Tilt (Up / Down)",
      plainName: "Vertical Tilt",
      hint: "Tilts the mirror up-and-down to cancel vertical star wobble."
    },
    focus: {
      key: "focus",
      label: "Focus (Curvature)",
      plainName: "Bowl Curve",
      hint: "Curves the mirror inward or outward to sharpen blurry starlight."
    },
    astig: {
      key: "astig",
      label: "Astigmatism",
      plainName: "Saddle Twist",
      hint: "Fixes stretched, football-shaped speckles caused by swirling air."
    },
    coma: {
      key: "coma",
      label: "Coma",
      plainName: "Comet Flare",
      hint: "Removes one-sided teardrop tails from off-axis optical ripples."
    }
  };
  var MISSIONS = [
    {
      id: "tau_ceti_lab",
      index: 0,
      title: "Mission 1: Tau Ceti Training Lab",
      starName: "Tau Ceti Analog",
      distanceLy: 11.9,
      starColor: "#fff6d6",
      starGlow: "#f59e0b",
      subtitle: "Nearby Sun-like star \u2014 learn mirror flattening, starshade blocking & planet capture.",
      activeModes: ["tip", "tilt", "focus"],
      turbulenceStrength: 0.16,
      driftStrength: 0.6,
      targetWavefrontNm: 38,
      targetContrastExp: 9.2,
      exposureDurationSec: 2.6,
      planets: [
        {
          id: "tc_e",
          name: "Tau Ceti e",
          type: "Warm Super-Earth",
          orbitAu: 0.55,
          orbitRadiusNorm: 0.36,
          angleRad: 0.72,
          angularSpeed: 0.08,
          eccentricity: 0.08,
          color: "#93c5fd",
          glowColor: "#38bdf8",
          radiusPx: 4.5,
          requiredContrastExp: 8.6,
          habitability: "Inner Edge of Habitable Zone \u2014 Warm Ocean Candidate",
          fact: "At 0.55 AU from a slightly dimmer Sun-like star, this rocky world receives about 1.6x Earth sunlight."
        },
        {
          id: "tc_f",
          name: "Tau Ceti f",
          type: "Cold Ice Giant",
          orbitAu: 1.35,
          orbitRadiusNorm: 0.66,
          angleRad: 3.65,
          angularSpeed: 0.04,
          eccentricity: 0.05,
          color: "#a5f3fc",
          glowColor: "#22d3ee",
          radiusPx: 5.5,
          requiredContrastExp: 8.2,
          habitability: "Outer Frost Zone \u2014 Thick Methane Atmosphere",
          fact: "Wide-orbit planets are easier to photograph because they sit farther from the host star\u2019s blinding glare."
        }
      ]
    },
    {
      id: "hr8799_giants",
      index: 1,
      title: "Mission 2: HR 8799 Four-Giant System",
      starName: "HR 8799",
      distanceLy: 133.3,
      starColor: "#e0f2fe",
      starGlow: "#38bdf8",
      subtitle: "Famous directly imaged young star surrounded by four glowing giant exoplanets.",
      activeModes: ["tip", "tilt", "focus", "astig"],
      turbulenceStrength: 0.28,
      driftStrength: 1.4,
      targetWavefrontNm: 32,
      targetContrastExp: 9.5,
      exposureDurationSec: 3,
      planets: [
        {
          id: "hr_e",
          name: "HR 8799 e",
          type: "Young Super-Jupiter",
          orbitAu: 16.4,
          orbitRadiusNorm: 0.3,
          angleRad: 2.35,
          angularSpeed: 0.095,
          eccentricity: 0.06,
          color: "#fde68a",
          glowColor: "#f59e0b",
          radiusPx: 5,
          requiredContrastExp: 9.1,
          habitability: "Hot Young Gas Giant (~1,150 K) \u2014 Glowing in Infrared",
          fact: "Only ~30 million years old, HR 8799 e still glows from the leftover heat of its formation!"
        },
        {
          id: "hr_d",
          name: "HR 8799 d",
          type: "Dusty Gas Giant",
          orbitAu: 27,
          orbitRadiusNorm: 0.44,
          angleRad: 5.15,
          angularSpeed: 0.068,
          eccentricity: 0.07,
          color: "#fed7aa",
          glowColor: "#fb923c",
          radiusPx: 5.2,
          requiredContrastExp: 8.9,
          habitability: "Stormy Gas Giant \u2014 Silicate Cloud Decks",
          fact: "Astronomers actually filmed all four HR 8799 planets orbiting their star over a 12-year time-lapse!"
        },
        {
          id: "hr_c",
          name: "HR 8799 c",
          type: "Massive Gas Giant",
          orbitAu: 42.9,
          orbitRadiusNorm: 0.6,
          angleRad: 1.05,
          angularSpeed: 0.048,
          eccentricity: 0.04,
          color: "#bae6fd",
          glowColor: "#38bdf8",
          radiusPx: 5.4,
          requiredContrastExp: 8.6,
          habitability: "Gas Giant (~7 Jupiter Masses) \u2014 Water Vapor Detected",
          fact: "Direct imaging lets telescopes split a planet\u2019s light into a rainbow spectrum to detect water and carbon monoxide."
        },
        {
          id: "hr_b",
          name: "HR 8799 b",
          type: "Outer Gas Giant",
          orbitAu: 68,
          orbitRadiusNorm: 0.78,
          angleRad: 3.95,
          angularSpeed: 0.032,
          eccentricity: 0.03,
          color: "#c7d2fe",
          glowColor: "#818cf8",
          radiusPx: 4.8,
          requiredContrastExp: 8.4,
          habitability: "Wide-Orbit Giant \u2014 Beyond Neptune Distance",
          fact: "HR 8799 b orbits more than twice as far from its star as Neptune orbits our Sun."
        }
      ]
    },
    {
      id: "sol_twin_earth",
      index: 2,
      title: "Mission 3: Pale Blue Dot Survey",
      starName: "HD 186408 Analog",
      distanceLy: 32.4,
      starColor: "#fef9c3",
      starGlow: "#eab308",
      subtitle: "Achieve 10 billion-to-1 starlight suppression to photograph an Earth-like world.",
      activeModes: ["tip", "tilt", "focus", "astig", "coma"],
      turbulenceStrength: 0.36,
      driftStrength: 2.3,
      targetWavefrontNm: 26,
      targetContrastExp: 9.85,
      exposureDurationSec: 3.4,
      planets: [
        {
          id: "pbd_1",
          name: "Aurelia-b (Pale Blue Dot)",
          type: "Temperate Ocean Earth-Analog",
          orbitAu: 1.02,
          orbitRadiusNorm: 0.34,
          angleRad: 0.42,
          angularSpeed: 0.065,
          eccentricity: 0.02,
          color: "#7dd3fc",
          glowColor: "#0ea5e9",
          radiusPx: 4.2,
          requiredContrastExp: 9.8,
          habitability: "Prime Habitable Zone \u2014 Liquid Water & Oxygen Biosignature Candidate",
          fact: "10 billion times fainter than its host star! Only a precision petal Starshade + Adaptive Optics can reveal this tiny blue dot."
        },
        {
          id: "pbd_2",
          name: "Aurelia-c",
          type: "Cold Desert Super-Earth",
          orbitAu: 1.68,
          orbitRadiusNorm: 0.52,
          angleRad: 2.85,
          angularSpeed: 0.044,
          eccentricity: 0.06,
          color: "#fca5a5",
          glowColor: "#f87171",
          radiusPx: 4.4,
          requiredContrastExp: 9.3,
          habitability: "Outer Habitable Zone \u2014 Mars-Like Thin Atmosphere",
          fact: "Rocky worlds near the outer habitable zone help scientists compare how atmospheres retain warmth."
        },
        {
          id: "pbd_3",
          name: "Aurelia-d",
          type: "Ringed Gas Giant",
          orbitAu: 4.9,
          orbitRadiusNorm: 0.74,
          angleRad: 4.95,
          angularSpeed: 0.026,
          eccentricity: 0.04,
          color: "#fde68a",
          glowColor: "#fbbf24",
          radiusPx: 5.8,
          requiredContrastExp: 8.8,
          habitability: "Outer System Guardian \u2014 Shields Inner Worlds from Comets",
          fact: "Like Jupiter in our Solar System, an outer giant helps stabilize orbits and deflect icy debris."
        }
      ]
    }
  ];
  var WIZARD_CARDS = {
    intro_welcome: {
      id: "intro_welcome",
      badge: "WELCOME \u2022 OPTICAL ENGINEER",
      title: "Spotting a Firefly Next to a Lighthouse",
      body: "Directly photographing an Earth-like planet is like trying to spot a tiny firefly hovering inches from a blazing lighthouse 4,000 km away! In this lab, you will tame starlight in 3 real-world steps.",
      analogy: "Step 1: Flatten starlight ripples with a flexible mirror. Step 2: Block the star with a Coronagraph & flower-shaped Starshade. Step 3: Capture a long exposure to reveal hidden worlds!",
      tip: "Ready? Let\u2019s calibrate our Deformable Mirror first."
    },
    stage1_ao: {
      id: "stage1_ao",
      badge: "STAGE 1 \u2022 ADAPTIVE OPTICS",
      title: "Flatten the Wavefront with a Deformable Mirror",
      body: 'Starlight arrives warped by tiny mirror ripples and twinkling turbulence, creating messy bright blobs called "speckles" that hide planets. A Deformable Mirror uses tiny motorized actuators to bend the mirror in the exact opposite shape.',
      analogy: "Think of noise-canceling headphones, but for light waves! When the cyan mirror wave matches the amber star wave, the green residual wave goes flat.",
      tip: "Drag the Optical Mode sliders (or click/drag directly on the 5\xD75 Mirror Grid) until Wavefront Error drops below the target nm!",
      highlightSelector: "#stage1-controls"
    },
    stage2_starshade: {
      id: "stage2_starshade",
      badge: "STAGE 2 \u2022 CORONAGRAPH & STARSHADE",
      title: "Block Starlight by 10 Billion Times!",
      body: "Even with a flat wavefront, the host star is still blinding. First, deploy the internal Coronagraph Mask inside the telescope. Next, fly the giant flower-shaped Starshade 50,000 km ahead of the telescope to cast an ultra-dark shadow.",
      analogy: "Why petals instead of a plain circle? Light waves bend around sharp circular edges (diffraction). Smooth flower petals taper the light away so the shadow stays pitch black!",
      tip: 'Click "Deploy Coronagraph" & "Deploy Starshade", then drag the Starshade (or use Arrow/WASD keys or Thruster buttons) right onto the star center until Contrast reaches the target!',
      highlightSelector: "#stage2-controls"
    },
    stage3_capture: {
      id: "stage3_capture",
      badge: "STAGE 3 \u2022 LONG-EXPOSURE CAPTURE",
      title: "Integrate Faint Photons & Tag Exoplanets",
      body: "Now that the blazing starlight is suppressed, our camera can open its shutter for a long exposure. Collecting photons over time lets faint orbiting worlds rise above background noise.",
      analogy: 'Just like holding a camera shutter open at night to see dim stars, integration stacks light so hidden "pale blue dots" appear!',
      tip: 'Click "Start Long Exposure", then click or tap each glowing planet dot around the masked star to log your discoveries!',
      highlightSelector: "#stage3-controls"
    },
    mission2_astig: {
      id: "mission2_astig",
      badge: "NEW SYSTEM \u2022 HIGHER-ORDER OPTICS",
      title: "HR 8799 & Astigmatism Correction",
      body: 'HR 8799 is a real star system where astronomers directly photographed four giant planets! At this distance, we must also cancel "Astigmatism"\u2014a saddle-shaped light ripple that stretches speckles into ovals.',
      analogy: "It\u2019s just like how eyeglasses correct astigmatism in human eyes, except our mirror adjusts in nanometers!",
      tip: "Watch the Wavefront Oscilloscope and tune all 4 mirror modes to calm the speckles."
    },
    mission3_coma: {
      id: "mission3_coma",
      badge: "DEEP SURVEY \u2022 10\u207B\xB9\u2070 CONTRAST",
      title: "Hunting a Pale Blue Dot",
      body: 'To photograph an Earth-analog planet, we need 10\u207B\xB9\u2070 contrast\u2014blocking 10 billion photons for every 1 planet photon! Watch out for "Coma" flare in the mirror and gentle orbital drift on the 50,000 km Starshade.',
      analogy: "Holding a giant spacecraft aligned within 1 meter from 50,000 km away is like aligning two coins across an entire continent!",
      tip: "Use fine thrusters to keep the Starshade centered within 1.5 m before triggering the camera exposure."
    }
  };
  var GLOSSARY_ITEMS = [
    {
      term: "Adaptive Optics (AO)",
      plainDef: "A smart mirror system that measures incoming warped starlight and bends a flexible mirror hundreds of times per second to cancel the blur.",
      realWorld: "Used on giant telescopes like Keck and VLT to take crisp photos through Earth\u2019s turbulent atmosphere."
    },
    {
      term: "Deformable Mirror",
      unit: "nm (nanometers)",
      plainDef: "A thin, flexible mirror backed by tiny motorized pins (actuators) that push and pull the surface by billionths of a meter.",
      realWorld: 'Space telescopes like NASA\u2019s Nancy Grace Roman Telescope use thousands of tiny actuators to carve a "dark hole" around a star.'
    },
    {
      term: "Wavefront Error & Strehl Ratio",
      unit: "nm / %",
      plainDef: "Wavefront Error measures how bumpy the incoming light wave is (lower is better). Strehl Ratio (0\u2013100%) tells how close your image is to optical perfection.",
      realWorld: "High-contrast exoplanet cameras aim for < 30 nm wavefront error and > 90% Strehl ratio."
    },
    {
      term: "Speckles",
      plainDef: "Twinkling bright spots around a star caused by tiny light-wave ripples. They look frustratingly similar to planets until you cancel them!",
      realWorld: "Optical engineers use wavefront sensors and long exposures to separate real orbiting planets from shimmering speckles."
    },
    {
      term: "Coronagraph Mask",
      plainDef: "A tiny dark disc and ring (Lyot stop) placed inside a telescope to block the central core of a star\u2019s light\u2014like holding your thumb up to block the Sun.",
      realWorld: "Originally invented to study the Sun\u2019s outer corona without waiting for a solar eclipse."
    },
    {
      term: "Petal-Shaped Starshade",
      unit: "50,000 km separation",
      plainDef: "A huge sunflower-shaped spacecraft flying tens of thousands of kilometers in front of a space telescope to cast an ultra-dark shadow over a star.",
      realWorld: "Its precision-curved petals control diffraction so light waves cancel out instead of spilling into the shadow."
    },
    {
      term: "Contrast Ratio (10\u207B\xB9\u2070)",
      unit: "10\u207B\u2074 to 10\u207B\xB9\u2070",
      plainDef: "How much dimmer a planet is compared to its host star. 10\u207B\xB9\u2070 means the planet is 10 billion times fainter than its star!",
      realWorld: "Young gas giants like HR 8799 are around 10\u207B\u2075 to 10\u207B\u2076, while an Earth-like Pale Blue Dot requires 10\u207B\xB9\u2070."
    },
    {
      term: "Habitable Zone",
      unit: "AU (Astronomical Units)",
      plainDef: 'The "just right" distance band around a star where a rocky planet could have liquid water on its surface\u2014not too hot and not too frozen.',
      realWorld: "Earth orbits at 1.0 AU (150 million km) from the Sun, right in the heart of the Sun\u2019s habitable zone."
    }
  ];

  // src/optics.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedMissions: [],
    totalDiscoveries: 0,
    bestContrastExp: 4,
    tutorialsEnabled: true,
    muted: false
  };
  var ALL_MODES = ["tip", "tilt", "focus", "astig", "coma"];
  function createSeededTargets(missionIndex) {
    const presets = [
      { tip: 0.62, tilt: -0.48, focus: 0.56, astig: 0, coma: 0 },
      { tip: -0.58, tilt: 0.64, focus: -0.52, astig: 0.66, coma: 0 },
      { tip: 0.68, tilt: -0.62, focus: 0.58, astig: -0.64, coma: 0.54 }
    ];
    return { ...presets[missionIndex % presets.length] };
  }
  function createInitialState(save) {
    const mission = MISSIONS[0];
    const state = {
      screen: "title",
      missionIndex: 0,
      stage: 1,
      time: 0,
      score: 0,
      targetModes: createSeededTargets(0),
      mirrorModes: { tip: 0, tilt: 0, focus: 0, astig: 0, coma: 0 },
      wavefrontErrorNm: 320,
      strehlRatio: 0.12,
      aoLocked: false,
      coronagraphDeployed: false,
      starshadeDeployed: false,
      starshadeX: 68,
      starshadeY: -46,
      starshadeVx: 0,
      starshadeVy: 0,
      alignmentOffsetM: 82,
      contrastExp: 4,
      starshadeLocked: false,
      isExposing: false,
      exposureProgress: 0,
      exposureComplete: false,
      planets: clonePlanets(mission),
      discoveredCount: 0,
      selectedPlanetId: null,
      tutorialsEnabled: save.tutorialsEnabled,
      seenWizards: [],
      activeWizard: null,
      glossaryOpen: false,
      muted: save.muted,
      completedMissions: [...save.completedMissions],
      totalDiscoveries: save.totalDiscoveries,
      bestContrastExp: save.bestContrastExp
    };
    recomputeOptics(state);
    return state;
  }
  function clonePlanets(mission) {
    return mission.planets.map((p) => ({ ...p, discovered: false }));
  }
  function loadMissionIntoState(state, missionIndex) {
    const clamped = Math.max(0, Math.min(MISSIONS.length - 1, missionIndex));
    const mission = MISSIONS[clamped];
    state.missionIndex = clamped;
    state.stage = 1;
    state.screen = "playing";
    state.targetModes = createSeededTargets(clamped);
    state.mirrorModes = { tip: 0, tilt: 0, focus: 0, astig: 0, coma: 0 };
    state.aoLocked = false;
    state.coronagraphDeployed = false;
    state.starshadeDeployed = false;
    state.starshadeX = clamped === 0 ? 64 : clamped === 1 ? -72 : 78;
    state.starshadeY = clamped === 0 ? -44 : clamped === 1 ? 52 : -62;
    state.starshadeVx = 0;
    state.starshadeVy = 0;
    state.starshadeLocked = false;
    state.isExposing = false;
    state.exposureProgress = 0;
    state.exposureComplete = false;
    state.planets = clonePlanets(mission);
    state.discoveredCount = 0;
    state.selectedPlanetId = null;
    recomputeOptics(state);
    if (state.tutorialsEnabled) {
      if (clamped === 0 && !state.seenWizards.includes("intro_welcome")) {
        triggerWizard(state, "intro_welcome");
      } else if (clamped === 1 && !state.seenWizards.includes("mission2_astig")) {
        triggerWizard(state, "mission2_astig");
      } else if (clamped === 2 && !state.seenWizards.includes("mission3_coma")) {
        triggerWizard(state, "mission3_coma");
      }
    }
  }
  function triggerWizard(state, wizardId) {
    if (!state.tutorialsEnabled) return false;
    if (state.seenWizards.includes(wizardId)) return false;
    const card = WIZARD_CARDS[wizardId];
    if (!card) return false;
    state.seenWizards.push(wizardId);
    state.activeWizard = card;
    return true;
  }
  function dismissActiveWizard(state) {
    const prevId = state.activeWizard?.id;
    state.activeWizard = null;
    if (prevId === "intro_welcome" && state.stage === 1 && state.tutorialsEnabled) {
      triggerWizard(state, "stage1_ao");
    }
  }
  function getActiveMission(state) {
    return MISSIONS[state.missionIndex] ?? MISSIONS[0];
  }
  function evaluateSurfaceHeight(modes, nx, ny) {
    const r2 = nx * nx + ny * ny;
    const tip = modes.tip * nx;
    const tilt = modes.tilt * ny;
    const focus = modes.focus * (2 * r2 - 1) * 0.72;
    const astig = modes.astig * (nx * nx - ny * ny) * 0.78;
    const coma = modes.coma * (3 * r2 - 2) * nx * 0.55;
    return tip + tilt + focus + astig + coma;
  }
  function applyMirrorGridNudge(state, nx, ny, deltaStrength) {
    const mission = getActiveMission(state);
    const r2 = nx * nx + ny * ny;
    const targetH = evaluateSurfaceHeight(state.targetModes, nx, ny);
    const mirrorH = evaluateSurfaceHeight(state.mirrorModes, nx, ny);
    const residual = targetH - mirrorH;
    const dir = Math.sign(residual) || 1;
    const step = Math.min(Math.abs(residual), deltaStrength) * dir;
    if (mission.activeModes.includes("tip")) {
      state.mirrorModes.tip = clamp(state.mirrorModes.tip + step * nx * 0.75, -1, 1);
    }
    if (mission.activeModes.includes("tilt")) {
      state.mirrorModes.tilt = clamp(state.mirrorModes.tilt + step * ny * 0.75, -1, 1);
    }
    if (mission.activeModes.includes("focus")) {
      state.mirrorModes.focus = clamp(state.mirrorModes.focus + step * (2 * r2 - 1) * 0.6, -1, 1);
    }
    if (mission.activeModes.includes("astig")) {
      state.mirrorModes.astig = clamp(state.mirrorModes.astig + step * (nx * nx - ny * ny) * 0.65, -1, 1);
    }
    if (mission.activeModes.includes("coma")) {
      state.mirrorModes.coma = clamp(state.mirrorModes.coma + step * (3 * r2 - 2) * nx * 0.55, -1, 1);
    }
    recomputeOptics(state);
  }
  function recomputeOptics(state) {
    const mission = getActiveMission(state);
    const turbScale = state.aoLocked ? 0.015 : mission.turbulenceStrength * 0.08;
    let sumSq = 0;
    let activeCount = 0;
    for (const key of ALL_MODES) {
      if (!mission.activeModes.includes(key)) continue;
      activeCount++;
      const wobble = Math.sin(state.time * (1.7 + activeCount * 0.53) + activeCount * 1.9) * turbScale;
      const diff = state.targetModes[key] + wobble - state.mirrorModes[key];
      sumSq += diff * diff;
    }
    const rmsNormalized = activeCount > 0 ? Math.sqrt(sumSq / activeCount) : 0;
    state.wavefrontErrorNm = Math.round(clamp(rmsNormalized * 380, 4, 480) * 10) / 10;
    const phaseRad = 2 * Math.PI * state.wavefrontErrorNm / 550;
    state.strehlRatio = clamp(Math.exp(-(phaseRad * phaseRad) * 0.42), 0.04, 0.99);
    state.alignmentOffsetM = Math.round(Math.hypot(state.starshadeX, state.starshadeY) * 10) / 10;
    let exp = 3.6 + state.strehlRatio * 2.2;
    if (state.coronagraphDeployed) {
      exp += 0.6 + state.strehlRatio * 0.95;
    }
    if (state.starshadeDeployed) {
      const alignFactor = Math.exp(-Math.pow(state.alignmentOffsetM / 18, 1.65));
      const ultraFineBonus = state.alignmentOffsetM < 3.5 ? (1 - state.alignmentOffsetM / 3.5) * 0.55 : 0;
      exp += alignFactor * 2.55 + ultraFineBonus;
    }
    state.contrastExp = Math.round(clamp(exp, 3.6, 10.25) * 100) / 100;
    if (state.contrastExp > state.bestContrastExp) {
      state.bestContrastExp = state.contrastExp;
    }
    state.aoLocked = state.wavefrontErrorNm <= mission.targetWavefrontNm;
    state.starshadeLocked = state.coronagraphDeployed && state.starshadeDeployed && state.contrastExp >= mission.targetContrastExp && state.alignmentOffsetM <= 3.5;
  }
  function stepSimulation(state, dt, thrusterInput) {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    state.time += safeDt;
    let exposureJustFinished = false;
    let stageAutoAdvanced = null;
    if (state.screen !== "playing") {
      recomputeOptics(state);
      return { exposureJustFinished, stageAutoAdvanced };
    }
    const mission = getActiveMission(state);
    for (const p of state.planets) {
      p.angleRad = (p.angleRad + p.angularSpeed * safeDt) % (Math.PI * 2);
    }
    if (state.starshadeDeployed && !state.exposureComplete) {
      const thrustAccel = 95;
      state.starshadeVx += thrusterInput.x * thrustAccel * safeDt;
      state.starshadeVy += thrusterInput.y * thrustAccel * safeDt;
      if (state.stage === 2 && !state.starshadeLocked && !state.activeWizard) {
        const driftX = Math.sin(state.time * 0.55) * mission.driftStrength;
        const driftY = Math.cos(state.time * 0.43) * mission.driftStrength;
        state.starshadeX += driftX * safeDt;
        state.starshadeY += driftY * safeDt;
      }
      const damping = Math.exp(-5.5 * safeDt);
      state.starshadeVx *= damping;
      state.starshadeVy *= damping;
      state.starshadeX = clamp(state.starshadeX + state.starshadeVx * safeDt, -110, 110);
      state.starshadeY = clamp(state.starshadeY + state.starshadeVy * safeDt, -110, 110);
    }
    if (state.stage === 3 && state.isExposing && !state.exposureComplete) {
      state.exposureProgress = clamp(
        state.exposureProgress + safeDt / mission.exposureDurationSec,
        0,
        1
      );
      if (state.exposureProgress >= 1) {
        state.isExposing = false;
        state.exposureComplete = true;
        exposureJustFinished = true;
      }
    }
    recomputeOptics(state);
    return { exposureJustFinished, stageAutoAdvanced };
  }
  function advanceToStage(state, targetStage) {
    if (targetStage === 2 && state.stage === 1) {
      state.stage = 2;
      state.score += 250;
      triggerWizard(state, "stage2_starshade");
      return true;
    }
    if (targetStage === 3 && state.stage === 2) {
      state.stage = 3;
      state.score += 350;
      triggerWizard(state, "stage3_capture");
      return true;
    }
    return false;
  }
  function tagPlanet(state, planetId) {
    if (!state.exposureComplete) return null;
    const planet = state.planets.find((p) => p.id === planetId);
    if (!planet) return null;
    state.selectedPlanetId = planet.id;
    if (!planet.discovered) {
      planet.discovered = true;
      state.discoveredCount = state.planets.filter((p) => p.discovered).length;
      state.totalDiscoveries += 1;
      state.score += 400;
      if (state.discoveredCount >= state.planets.length) {
        const mission = getActiveMission(state);
        if (!state.completedMissions.includes(mission.id)) {
          state.completedMissions.push(mission.id);
        }
        state.score += 500;
      }
    }
    return planet;
  }
  function autoAlignCurrentStage(state) {
    const mission = getActiveMission(state);
    if (state.stage === 1) {
      for (const key of mission.activeModes) {
        state.mirrorModes[key] = state.targetModes[key];
      }
    } else if (state.stage === 2) {
      state.coronagraphDeployed = true;
      state.starshadeDeployed = true;
      state.starshadeX = 0;
      state.starshadeY = 0;
      state.starshadeVx = 0;
      state.starshadeVy = 0;
    }
    recomputeOptics(state);
  }
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // src/renderer.ts
  var OpticsRenderer = class {
    mainCanvas;
    ctx;
    oscCanvas;
    oscCtx;
    mirrorCanvas;
    mirrorCtx;
    bgImage;
    bgReady = false;
    speckles = [];
    metrics = {
      width: 1280,
      height: 720,
      cx: 480,
      cy: 380,
      fieldRadius: 260,
      metersToPx: 2.2
    };
    constructor(mainCanvas, oscCanvas, mirrorCanvas) {
      this.mainCanvas = mainCanvas;
      this.ctx = mainCanvas.getContext("2d");
      this.oscCanvas = oscCanvas;
      this.oscCtx = oscCanvas.getContext("2d");
      this.mirrorCanvas = mirrorCanvas;
      this.mirrorCtx = mirrorCanvas.getContext("2d");
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/bg_deep_space.png";
      for (let i = 0; i < 48; i++) {
        const golden = i * 2.399963229728653;
        const distNorm = 0.08 + i * 37 % 100 / 140;
        this.speckles.push({
          angle: golden,
          distNorm,
          phase: i * 1.37 % (Math.PI * 2),
          speed: 2.2 + i * 19 % 10 * 0.45,
          size: 3 + i * 13 % 7 * 1.4
        });
      }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.mainCanvas.width = Math.max(1, Math.floor(w * dpr));
      this.mainCanvas.height = Math.max(1, Math.floor(h * dpr));
      this.mainCanvas.style.width = `${w}px`;
      this.mainCanvas.style.height = `${h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isPortrait = h > w && w < 780;
      const topSafe = isPortrait ? 92 : 66;
      const rightDockW = isPortrait ? 0 : w >= 1024 ? 360 : 300;
      const bottomDockH = isPortrait ? Math.min(310, Math.round(h * 0.4)) : 24;
      const openW = Math.max(200, w - rightDockW);
      const openH = Math.max(200, h - topSafe - bottomDockH);
      const cx = openW * 0.5;
      const cy = topSafe + openH * 0.5;
      const fieldRadius = Math.max(105, Math.min(openW, openH) * 0.43);
      this.metrics = {
        width: w,
        height: h,
        cx,
        cy,
        fieldRadius,
        metersToPx: fieldRadius / 95
      };
      this.resizeMiniCanvas(this.oscCanvas, this.oscCtx, dpr);
      this.resizeMiniCanvas(this.mirrorCanvas, this.mirrorCtx, dpr);
    }
    resizeMiniCanvas(canvas, ctx, dpr) {
      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(40, Math.round(rect.width || canvas.clientWidth || 160));
      const ch = Math.max(40, Math.round(rect.height || canvas.clientHeight || 86));
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    getMetrics() {
      return this.metrics;
    }
    getPlanetScreenPosition(planet) {
      const { cx, cy, fieldRadius } = this.metrics;
      const rx = planet.orbitRadiusNorm * fieldRadius;
      const ry = rx * (1 - planet.eccentricity * 1.8) * 0.88;
      return {
        x: cx + Math.cos(planet.angleRad) * rx,
        y: cy + Math.sin(planet.angleRad) * ry
      };
    }
    getStarshadeScreenPosition(state) {
      const { cx, cy, metersToPx } = this.metrics;
      return {
        x: cx + state.starshadeX * metersToPx,
        y: cy + state.starshadeY * metersToPx
      };
    }
    findPlanetAtPoint(state, px, py) {
      if (!state.exposureComplete) return null;
      let best = null;
      let bestDist = 34;
      for (const p of state.planets) {
        const pos = this.getPlanetScreenPosition(p);
        const d = Math.hypot(px - pos.x, py - pos.y);
        if (d < bestDist) {
          bestDist = d;
          best = p;
        }
      }
      return best;
    }
    render(state, thrusterInput) {
      this.renderMainViewport(state, thrusterInput);
      if (state.screen === "playing") {
        this.renderOscilloscope(state);
        this.renderMirrorGrid(state);
      }
    }
    renderMainViewport(state, thrusterInput) {
      const ctx = this.ctx;
      const { width, height, cx, cy, fieldRadius } = this.metrics;
      const mission = getActiveMission(state);
      ctx.fillStyle = "#050a14";
      ctx.fillRect(0, 0, width, height);
      if (this.bgReady) {
        const imgRatio = this.bgImage.width / this.bgImage.height;
        const viewRatio = width / height;
        let drawW = width;
        let drawH = height;
        let drawX = 0;
        let drawY = 0;
        if (viewRatio > imgRatio) {
          drawH = width / imgRatio;
          drawY = (height - drawH) * 0.5;
        } else {
          drawW = height * imgRatio;
          drawX = (width - drawW) * 0.5;
        }
        ctx.save();
        ctx.globalAlpha = 0.78;
        ctx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
        ctx.restore();
      }
      this.drawOpticalReticle(ctx, cx, cy, fieldRadius);
      this.drawOrbitsAndPlanets(ctx, state);
      this.drawHostStarAndSpeckles(ctx, state, mission.starColor, mission.starGlow);
      if (state.coronagraphDeployed && state.screen !== "title") {
        this.drawCoronagraphMask(ctx, cx, cy, fieldRadius);
      }
      if (state.screen === "title") {
        this.drawStarshadeSilhouette(
          ctx,
          cx,
          cy,
          fieldRadius * 0.34,
          state.time * 0.14,
          true,
          { x: 0, y: 0 },
          0
        );
      } else if (state.starshadeDeployed) {
        const pos = this.getStarshadeScreenPosition(state);
        const shadeRadius = fieldRadius * 0.23;
        this.drawStarshadeSilhouette(
          ctx,
          pos.x,
          pos.y,
          shadeRadius,
          state.time * 0.06,
          state.starshadeLocked,
          thrusterInput,
          state.alignmentOffsetM
        );
        if (state.stage === 2 && state.alignmentOffsetM > 2.2) {
          ctx.save();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
          ctx.lineTo(cx, cy);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (state.isExposing && state.exposureProgress < 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          fieldRadius * 0.96,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * state.exposureProgress
        );
        ctx.stroke();
        ctx.fillStyle = `rgba(56, 189, 248, ${0.04 + 0.04 * Math.sin(state.time * 12)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, fieldRadius * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawOpticalReticle(ctx, cx, cy, r) {
      ctx.save();
      const rings = [0.25, 0.5, 0.75, 1];
      for (let i = 0; i < rings.length; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * rings[i], 0, Math.PI * 2);
        ctx.strokeStyle = i === rings.length - 1 ? "rgba(56, 189, 248, 0.24)" : "rgba(148, 163, 184, 0.12)";
        ctx.lineWidth = i === rings.length - 1 ? 1.5 : 1;
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.05, cy);
      ctx.lineTo(cx + r * 1.05, cy);
      ctx.moveTo(cx, cy - r * 1.05);
      ctx.lineTo(cx, cy + r * 1.05);
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = deg * Math.PI / 180;
        const inner = deg % 45 === 0 ? r * 0.96 : r * 0.985;
        const outer = r * 1.02;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
        ctx.lineTo(cx + Math.cos(rad) * outer, cy + Math.sin(rad) * outer);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
      ctx.font = '11px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText('OPTICAL AXIS \u2022 0.0"', cx, cy - r - 10);
      ctx.restore();
    }
    drawHostStarAndSpeckles(ctx, state, starColor, starGlow) {
      const { cx, cy, fieldRadius } = this.metrics;
      const suppression = Math.max(0, Math.min(1, (state.contrastExp - 4) / 6));
      const glareIntensity = state.screen === "title" ? 0.55 : Math.max(0.05, 1 - suppression * 0.94);
      const errNorm = Math.min(1, state.wavefrontErrorNm / 320);
      const glareRadius = fieldRadius * (0.28 + glareIntensity * 0.72);
      const haloGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glareRadius);
      haloGrad.addColorStop(0, `rgba(255, 252, 240, ${Math.min(1, 0.35 + glareIntensity * 0.65)})`);
      haloGrad.addColorStop(0.18, this.hexToRgba(starGlow, 0.14 + glareIntensity * 0.48));
      haloGrad.addColorStop(0.55, this.hexToRgba(starGlow, 0.04 + glareIntensity * 0.16));
      haloGrad.addColorStop(1, "rgba(5, 10, 20, 0)");
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, glareRadius, 0, Math.PI * 2);
      ctx.fill();
      const spikeLen = fieldRadius * (0.14 + glareIntensity * 0.62);
      const spikeAlpha = 0.08 + glareIntensity * 0.42;
      ctx.strokeStyle = this.hexToRgba(starColor, spikeAlpha);
      ctx.lineWidth = 1.5 + glareIntensity * 2;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 4 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * spikeLen, cy - Math.sin(a) * spikeLen);
        ctx.lineTo(cx + Math.cos(a) * spikeLen, cy + Math.sin(a) * spikeLen);
        ctx.stroke();
      }
      const specklePower = Math.max(0.03, errNorm * 0.92 + (1 - suppression) * 0.25);
      const tipShiftX = (state.targetModes.tip - state.mirrorModes.tip) * fieldRadius * 0.12;
      const tiltShiftY = (state.targetModes.tilt - state.mirrorModes.tilt) * fieldRadius * 0.12;
      const astigStretch = 1 + Math.abs(state.targetModes.astig - state.mirrorModes.astig) * 0.7;
      for (const s of this.speckles) {
        const twinkle = 0.55 + 0.45 * Math.sin(state.time * s.speed + s.phase);
        const radialSpread = (0.12 + errNorm * 0.88) * s.distNorm * fieldRadius * 0.85;
        const sx = cx + tipShiftX + Math.cos(s.angle + state.time * 0.12 * errNorm) * radialSpread * astigStretch;
        const sy = cy + tiltShiftY + Math.sin(s.angle + state.time * 0.12 * errNorm) * radialSpread / astigStretch;
        const sr = s.size * (0.4 + errNorm * 1.15) * (0.7 + twinkle * 0.4);
        const alpha = specklePower * twinkle * (1 - s.distNorm * 0.55) * 0.65;
        if (alpha > 0.02) {
          const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.2);
          sg.addColorStop(0, this.hexToRgba(starColor, alpha));
          sg.addColorStop(0.5, this.hexToRgba(starGlow, alpha * 0.45));
          sg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, sr * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const coreR = 7 + glareIntensity * 16 + errNorm * 8;
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      coreGrad.addColorStop(0, "#ffffff");
      coreGrad.addColorStop(0.4, starColor);
      coreGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx + tipShiftX * 0.35, cy + tiltShiftY * 0.35, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawCoronagraphMask(ctx, cx, cy, fieldRadius) {
      const maskR = fieldRadius * 0.11;
      ctx.save();
      ctx.fillStyle = "#060c18";
      ctx.beginPath();
      ctx.arc(cx, cy, maskR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.82)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, maskR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, maskR * 1.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    /**
     * Draws a crisp, scientifically-inspired 16-petal flower-shaped Starshade silhouette
     * with subtle diffraction rim glow and micro-thruster plumes when steering.
     */
    drawStarshadeSilhouette(ctx, x, y, outerR, rotation, isLocked, thrusterInput, offsetM) {
      const petals = 16;
      const innerR = outerR * 0.56;
      const steps = petals * 16;
      ctx.save();
      ctx.translate(x, y);
      const umbra = ctx.createRadialGradient(0, 0, innerR * 0.5, 0, 0, outerR * 1.45);
      umbra.addColorStop(0, "rgba(2, 6, 14, 0.96)");
      umbra.addColorStop(0.65, "rgba(3, 8, 18, 0.65)");
      umbra.addColorStop(1, "rgba(3, 8, 18, 0)");
      ctx.fillStyle = umbra;
      ctx.beginPath();
      ctx.arc(0, 0, outerR * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(rotation);
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps * Math.PI * 2;
        const petalWave = Math.pow(0.5 + 0.5 * Math.cos(petals * t), 1.45);
        const r = innerR + (outerR - innerR) * petalWave;
        const px = Math.cos(t) * r;
        const py = Math.sin(t) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "#070e1d";
      ctx.fill();
      ctx.strokeStyle = isLocked ? "#34d399" : "#38bdf8";
      ctx.lineWidth = isLocked ? 2 : 1.5;
      ctx.stroke();
      ctx.strokeStyle = isLocked ? "rgba(52, 211, 153, 0.22)" : "rgba(56, 189, 248, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, innerR * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * innerR * 0.25, Math.sin(a) * innerR * 0.25);
        ctx.lineTo(Math.cos(a) * innerR * 0.95, Math.sin(a) * innerR * 0.95);
        ctx.stroke();
      }
      ctx.fillStyle = isLocked ? "#34d399" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (Math.abs(thrusterInput.x) > 0.05 || Math.abs(thrusterInput.y) > 0.05) {
        ctx.save();
        ctx.translate(x, y);
        const plumeAngle = Math.atan2(-thrusterInput.y, -thrusterInput.x);
        ctx.rotate(plumeAngle);
        const plumeGrad = ctx.createLinearGradient(outerR * 0.75, 0, outerR * 1.45, 0);
        plumeGrad.addColorStop(0, "rgba(125, 211, 252, 0.85)");
        plumeGrad.addColorStop(1, "rgba(125, 211, 252, 0)");
        ctx.fillStyle = plumeGrad;
        ctx.beginPath();
        ctx.moveTo(outerR * 0.75, -4);
        ctx.lineTo(outerR * 1.45, 0);
        ctx.lineTo(outerR * 0.75, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (offsetM > 0.5) {
        ctx.save();
        ctx.font = '11px "Space Mono", monospace';
        ctx.fillStyle = isLocked ? "#34d399" : "#bae6fd";
        ctx.textAlign = "center";
        ctx.fillText(`STARSHADE \u2022 ${offsetM.toFixed(1)}m`, x, y + outerR + 15);
        ctx.restore();
      }
    }
    drawOrbitsAndPlanets(ctx, state) {
      if (state.screen === "title") return;
      const { cx, cy, fieldRadius } = this.metrics;
      const exposureVis = state.exposureComplete ? 1 : state.isExposing ? state.exposureProgress * 0.92 : 0;
      for (const p of state.planets) {
        const contrastMargin = state.contrastExp - (p.requiredContrastExp - 0.6);
        const contrastVis = Math.max(0, Math.min(1, contrastMargin / 0.8));
        const planetAlpha = Math.max(
          contrastVis * 0.22,
          exposureVis * (0.25 + contrastVis * 0.75)
        );
        if (planetAlpha <= 0.03) continue;
        const rx = p.orbitRadiusNorm * fieldRadius;
        const ry = rx * (1 - p.eccentricity * 1.8) * 0.88;
        if (exposureVis > 0.2 || p.discovered) {
          ctx.save();
          ctx.strokeStyle = p.discovered ? "rgba(52, 211, 153, 0.32)" : `rgba(125, 211, 252, ${exposureVis * 0.18})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        const pos = this.getPlanetScreenPosition(p);
        ctx.save();
        const glowR = p.radiusPx * (p.discovered ? 4.4 : 3.2);
        const pg = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, glowR);
        pg.addColorStop(0, this.hexToRgba("#ffffff", planetAlpha));
        pg.addColorStop(0.35, this.hexToRgba(p.color, planetAlpha * 0.95));
        pg.addColorStop(0.7, this.hexToRgba(p.glowColor, planetAlpha * 0.4));
        pg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = this.hexToRgba(p.color, Math.min(1, planetAlpha * 1.15));
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, p.radiusPx, 0, Math.PI * 2);
        ctx.fill();
        if (state.exposureComplete) {
          const pulse = 1 + 0.18 * Math.sin(state.time * 4.2 + p.orbitRadiusNorm * 10);
          const ringR = p.discovered ? 15 : 16 * pulse;
          ctx.strokeStyle = p.discovered ? "#34d399" : "#38bdf8";
          ctx.lineWidth = p.discovered ? 1.8 : 1.5;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '600 11px "Space Mono", monospace';
          ctx.textAlign = "left";
          const label = p.discovered ? `${p.name} (${p.orbitAu} AU)` : "TAP TO LOG";
          const lx = pos.x + ringR + 6;
          const ly = pos.y + 4;
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = "rgba(6, 12, 24, 0.82)";
          ctx.fillRect(lx - 4, ly - 11, tw + 8, 16);
          ctx.fillStyle = p.discovered ? "#34d399" : "#7dd3fc";
          ctx.fillText(label, lx, ly);
        }
        ctx.restore();
      }
    }
    /**
     * Renders the live Wavefront Oscilloscope showing:
     * - Amber: Incoming distorted starlight wave
     * - Cyan (dashed): Deformable Mirror correction wave
     * - Emerald (bold): Residual flat wavefront after cancellation!
     */
    renderOscilloscope(state) {
      const ctx = this.oscCtx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.oscCanvas.width / dpr;
      const h = this.oscCanvas.height / dpr;
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#070f1e";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += w / 6) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();
      const mission = getActiveMission(state);
      const midY = h * 0.5;
      const amp = h * 0.24;
      const evalWave = (modes, xNorm, withWobble) => {
        const nx = xNorm * 2 - 1;
        const ny = Math.sin(xNorm * Math.PI * 2 + state.time * 0.8) * 0.45;
        let val = evaluateSurfaceHeight(modes, nx, ny);
        if (withWobble) {
          val += Math.sin(xNorm * 10 + state.time * 3.5) * mission.turbulenceStrength * 0.12;
        }
        return val;
      };
      ctx.strokeStyle = "rgba(251, 191, 36, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const xn = i / 64;
        const y = midY - evalWave(state.targetModes, xn, true) * amp;
        if (i === 0) ctx.moveTo(xn * w, y);
        else ctx.lineTo(xn * w, y);
      }
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const xn = i / 64;
        const y = midY - evalWave(state.mirrorModes, xn, false) * amp;
        if (i === 0) ctx.moveTo(xn * w, y);
        else ctx.lineTo(xn * w, y);
      }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = state.aoLocked ? "#34d399" : "#6ee7b7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const xn = i / 64;
        const residual = evalWave(state.targetModes, xn, true) - evalWave(state.mirrorModes, xn, false);
        const y = midY - residual * amp;
        if (i === 0) ctx.moveTo(xn * w, y);
        else ctx.lineTo(xn * w, y);
      }
      ctx.stroke();
    }
    /**
     * Renders the interactive 5x5 Deformable Mirror Actuator Grid showing live
     * residual wavefront height across the mirror surface.
     */
    renderMirrorGrid(state) {
      const ctx = this.mirrorCtx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.mirrorCanvas.width / dpr;
      const h = this.mirrorCanvas.height / dpr;
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#070f1e";
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * 0.44;
      ctx.strokeStyle = state.aoLocked ? "#34d399" : "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.stroke();
      const gridN = 5;
      const step = r * 1.65 / (gridN - 1);
      for (let row = 0; row < gridN; row++) {
        for (let col = 0; col < gridN; col++) {
          const nx = col / (gridN - 1) * 2 - 1;
          const ny = row / (gridN - 1) * 2 - 1;
          if (nx * nx + ny * ny > 1.15) continue;
          const targetH = evaluateSurfaceHeight(state.targetModes, nx, ny);
          const mirrorH = evaluateSurfaceHeight(state.mirrorModes, nx, ny);
          const residual = targetH - mirrorH;
          const px = cx + (col - 2) * step;
          const py = cy + (row - 2) * step;
          let fill = "#34d399";
          const absR = Math.abs(residual);
          if (absR > 0.14) {
            if (residual > 0) {
              fill = `rgba(251, 191, 36, ${Math.min(1, 0.45 + absR * 0.65)})`;
            } else {
              fill = `rgba(56, 189, 248, ${Math.min(1, 0.45 + absR * 0.65)})`;
            }
          } else {
            fill = "rgba(52, 211, 153, 0.92)";
          }
          const nodeR = Math.max(5.5, r * 0.14);
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(px, py, nodeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    hexToRgba(hex, alpha) {
      const clean = hex.replace("#", "");
      const num = parseInt(clean, 16);
      const r = num >> 16 & 255;
      const g = num >> 8 & 255;
      const b = num & 255;
      return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
    }
  };

  // src/ui.ts
  var LabUI = class {
    cb;
    sliderEls = {};
    sliderValEls = {};
    lastStageRendered = -1;
    lastMissionRendered = -1;
    lastWizardId = null;
    lastPlanetId = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindStaticListeners();
      this.populateGlossary();
      this.populateMissionMenu();
    }
    el(id) {
      return document.getElementById(id);
    }
    bindStaticListeners() {
      this.el("btn-launch").addEventListener("click", () => this.cb.onLaunchLab());
      this.el("btn-glossary").addEventListener("click", () => this.cb.onToggleGlossary());
      this.el("btn-glossary-close").addEventListener("click", () => this.cb.onToggleGlossary());
      this.el("btn-mute").addEventListener("click", () => this.cb.onToggleMute());
      this.el("btn-wizard-next").addEventListener("click", () => this.cb.onDismissWizard());
      this.el("btn-wizard-skip").addEventListener("click", () => this.cb.onSkipTutorials());
      this.el("btn-ao-lock").addEventListener("click", () => this.cb.onAdvanceStage(2));
      this.el("btn-ao-assist").addEventListener("click", () => this.cb.onAutoHint());
      this.el("btn-deploy-coronagraph").addEventListener("click", () => this.cb.onToggleCoronagraph());
      this.el("btn-deploy-starshade").addEventListener("click", () => this.cb.onToggleStarshade());
      this.el("btn-starshade-lock").addEventListener("click", () => this.cb.onAdvanceStage(3));
      const sxSlider = this.el("slider-shade-x");
      const sySlider = this.el("slider-shade-y");
      sxSlider.addEventListener(
        "input",
        () => this.cb.onStarshadeSliderChange("x", parseFloat(sxSlider.value))
      );
      sySlider.addEventListener(
        "input",
        () => this.cb.onStarshadeSliderChange("y", parseFloat(sySlider.value))
      );
      const bindThruster = (id, dx, dy) => {
        const btn = this.el(id);
        const start = (e) => {
          e.preventDefault();
          this.cb.onThrusterHold(dx, dy);
        };
        const stop = () => this.cb.onThrusterHold(0, 0);
        btn.addEventListener("pointerdown", start);
        btn.addEventListener("pointerup", stop);
        btn.addEventListener("pointerleave", stop);
        btn.addEventListener("pointercancel", stop);
      };
      bindThruster("btn-thrust-up", 0, -1);
      bindThruster("btn-thrust-down", 0, 1);
      bindThruster("btn-thrust-left", -1, 0);
      bindThruster("btn-thrust-right", 1, 0);
      this.el("btn-start-exposure").addEventListener("click", () => this.cb.onStartExposure());
      this.el("btn-next-mission").addEventListener("click", () => this.cb.onNextMission());
      this.el("btn-replay-mission").addEventListener("click", () => this.cb.onReplayMission());
      const missionSelect = this.el("mission-select");
      missionSelect.addEventListener("change", () => {
        this.cb.onSelectMission(parseInt(missionSelect.value, 10) || 0);
      });
    }
    populateGlossary() {
      const list = this.el("glossary-list");
      list.innerHTML = "";
      for (const item of GLOSSARY_ITEMS) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `
        <div class="glossary-term-row">
          <span class="glossary-term">${item.term}</span>
          ${item.unit ? `<span class="glossary-unit">${item.unit}</span>` : ""}
        </div>
        <p class="glossary-def">${item.plainDef}</p>
        <p class="glossary-real"><strong>Real Observatory:</strong> ${item.realWorld}</p>
      `;
        list.appendChild(card);
      }
    }
    populateMissionMenu() {
      const select = this.el("mission-select");
      select.innerHTML = "";
      for (const m of MISSIONS) {
        const opt = document.createElement("option");
        opt.value = String(m.index);
        opt.textContent = `M${m.index + 1}: ${m.starName}`;
        select.appendChild(opt);
      }
    }
    rebuildModeSliders(state) {
      const mission = getActiveMission(state);
      const container = this.el("ao-sliders-container");
      container.innerHTML = "";
      this.sliderEls = {};
      this.sliderValEls = {};
      for (const key of mission.activeModes) {
        const def = WAVEFRONT_MODES[key];
        const row = document.createElement("div");
        row.className = "slider-row";
        row.innerHTML = `
        <div class="slider-header">
          <span class="slider-label">${def.label}</span>
          <span class="slider-val" id="val-mode-${key}">0.00</span>
        </div>
        <input type="range" min="-1" max="1" step="0.02" value="${state.mirrorModes[key]}"
               id="slider-mode-${key}" class="optics-slider" aria-label="${def.label}" />
      `;
        container.appendChild(row);
        const input = row.querySelector("input");
        const valEl = row.querySelector(".slider-val");
        this.sliderEls[key] = input;
        this.sliderValEls[key] = valEl;
        input.addEventListener("input", () => {
          this.cb.onModeSliderChange(key, parseFloat(input.value));
        });
      }
    }
    sync(state) {
      const mission = getActiveMission(state);
      this.el("title-overlay").classList.toggle("hidden", state.screen !== "title");
      this.el("hud-root").classList.toggle("hidden", state.screen === "title");
      this.el("mission-complete-overlay").classList.toggle(
        "hidden",
        state.screen !== "mission_complete"
      );
      const muteBtn = this.el("btn-mute");
      muteBtn.textContent = state.muted ? "\u{1F507} Muted" : "\u{1F50A} Audio";
      muteBtn.setAttribute("aria-pressed", String(state.muted));
      this.el("glossary-modal").classList.toggle("hidden", !state.glossaryOpen);
      if (state.screen === "title") {
        return;
      }
      if (this.lastMissionRendered !== state.missionIndex) {
        this.lastMissionRendered = state.missionIndex;
        this.rebuildModeSliders(state);
        this.el("mission-select").value = String(state.missionIndex);
        this.el("hud-star-subtitle").textContent = `${mission.starName} \u2022 ${mission.distanceLy} ly`;
      }
      this.el("readout-contrast").innerHTML = `10<sup>-${state.contrastExp.toFixed(1)}</sup>`;
      this.el("readout-wavefront").textContent = `${Math.round(state.wavefrontErrorNm)} nm`;
      this.el("readout-offset").textContent = state.starshadeDeployed ? `${state.alignmentOffsetM.toFixed(1)} m` : "STOWED";
      this.el("readout-wavefront").classList.toggle("metric-good", state.aoLocked);
      this.el("readout-contrast").classList.toggle(
        "metric-good",
        state.contrastExp >= mission.targetContrastExp
      );
      this.el("readout-offset").classList.toggle(
        "metric-good",
        state.starshadeDeployed && state.alignmentOffsetM <= 3.5
      );
      for (let s = 1; s <= 3; s++) {
        const pill = this.el(`step-pill-${s}`);
        pill.classList.toggle("active", state.stage === s);
        pill.classList.toggle("done", state.stage > s);
      }
      if (this.lastStageRendered !== state.stage) {
        this.lastStageRendered = state.stage;
        this.el("stage1-controls").classList.toggle("hidden", state.stage !== 1);
        this.el("stage2-controls").classList.toggle("hidden", state.stage !== 2);
        this.el("stage3-controls").classList.toggle("hidden", state.stage !== 3);
      }
      if (state.stage === 1) {
        const strehlPct = Math.round(state.strehlRatio * 100);
        this.el("strehl-value").textContent = `${strehlPct}%`;
        this.el("strehl-bar-fill").style.width = `${strehlPct}%`;
        this.el("ao-target-note").textContent = state.aoLocked ? `Wavefront flat! (< ${mission.targetWavefrontNm} nm target)` : `Target: < ${mission.targetWavefrontNm} nm error`;
        const lockBtn = this.el("btn-ao-lock");
        lockBtn.disabled = !state.aoLocked;
        lockBtn.textContent = state.aoLocked ? "Lock Mirror \u2192 Stage 2" : `Flatten to < ${mission.targetWavefrontNm} nm`;
        for (const key of mission.activeModes) {
          const input = this.sliderEls[key];
          const valEl = this.sliderValEls[key];
          if (input && document.activeElement !== input) {
            input.value = String(Math.round(state.mirrorModes[key] * 100) / 100);
          }
          if (valEl) {
            valEl.textContent = state.mirrorModes[key].toFixed(2);
          }
        }
      }
      if (state.stage === 2) {
        const corBtn = this.el("btn-deploy-coronagraph");
        corBtn.textContent = state.coronagraphDeployed ? "\u2713 Coronagraph Active" : "1. Deploy Coronagraph";
        corBtn.classList.toggle("btn-active", state.coronagraphDeployed);
        const shadeBtn = this.el("btn-deploy-starshade");
        shadeBtn.textContent = state.starshadeDeployed ? "\u2713 Starshade Deployed (50,000 km)" : "2. Deploy Petal Starshade";
        shadeBtn.classList.toggle("btn-active", state.starshadeDeployed);
        const sxSlider = this.el("slider-shade-x");
        const sySlider = this.el("slider-shade-y");
        if (document.activeElement !== sxSlider) sxSlider.value = String(Math.round(state.starshadeX));
        if (document.activeElement !== sySlider) sySlider.value = String(Math.round(state.starshadeY));
        sxSlider.disabled = !state.starshadeDeployed;
        sySlider.disabled = !state.starshadeDeployed;
        this.el("stage2-target-note").textContent = state.starshadeLocked ? `10\u207B${state.contrastExp.toFixed(1)} Contrast Achieved! Ready to photograph.` : `Goal: Align Starshade \u2264 3.5 m & reach 10\u207B${mission.targetContrastExp.toFixed(1)} contrast`;
        const lockBtn = this.el("btn-starshade-lock");
        lockBtn.disabled = !state.starshadeLocked;
        lockBtn.textContent = state.starshadeLocked ? "Lock Alignment \u2192 Stage 3" : "Center Starshade on Star";
      }
      if (state.stage === 3) {
        const expBtn = this.el("btn-start-exposure");
        const pct = Math.round(state.exposureProgress * 100);
        this.el("exposure-bar-fill").style.width = `${pct}%`;
        if (state.exposureComplete) {
          expBtn.disabled = true;
          expBtn.textContent = "\u2713 Long Exposure Complete";
          this.el("stage3-status").textContent = `Discovered ${state.discoveredCount} / ${state.planets.length} exoplanets \u2014 tap glowing dots in viewport!`;
        } else if (state.isExposing) {
          expBtn.disabled = true;
          expBtn.textContent = `Integrating Photons... ${pct}%`;
          this.el("stage3-status").textContent = "Collecting faint planetary light above noise floor...";
        } else {
          expBtn.disabled = false;
          expBtn.textContent = "Start Long Exposure";
          this.el("stage3-status").textContent = "Open camera shutter to reveal hidden orbiting worlds.";
        }
        this.syncPlanetLog(state);
      }
      const wizOverlay = this.el("wizard-overlay");
      if (state.activeWizard) {
        wizOverlay.classList.remove("hidden");
        if (this.lastWizardId !== state.activeWizard.id) {
          this.lastWizardId = state.activeWizard.id;
          this.el("wizard-badge").textContent = state.activeWizard.badge;
          this.el("wizard-title").textContent = state.activeWizard.title;
          this.el("wizard-body").textContent = state.activeWizard.body;
          this.el("wizard-analogy").textContent = state.activeWizard.analogy;
          this.el("wizard-tip").textContent = state.activeWizard.tip;
        }
      } else {
        wizOverlay.classList.add("hidden");
        this.lastWizardId = null;
      }
      if (state.screen === "mission_complete") {
        this.el("complete-title").textContent = `${mission.starName} Survey Complete!`;
        this.el("complete-stats").innerHTML = `
        <div><span>Exoplanets Confirmed</span><strong>${state.discoveredCount} / ${state.planets.length}</strong></div>
        <div><span>Peak Starlight Suppression</span><strong>10\u207B${state.contrastExp.toFixed(1)}</strong></div>
        <div><span>Lab Score</span><strong>${state.score}</strong></div>
      `;
        const hasNext = state.missionIndex < MISSIONS.length - 1;
        this.el("btn-next-mission").textContent = hasNext ? `Next: ${MISSIONS[state.missionIndex + 1].starName}` : "Survey All Systems Again";
      }
    }
    syncPlanetLog(state) {
      const listEl = this.el("planet-log-list");
      const sig = `${state.discoveredCount}:${state.selectedPlanetId ?? ""}:${state.exposureComplete}`;
      if (this.lastPlanetId === sig) return;
      this.lastPlanetId = sig;
      listEl.innerHTML = "";
      for (const p of state.planets) {
        const card = document.createElement("div");
        card.className = `planet-card ${p.discovered ? "discovered" : "locked"} ${state.selectedPlanetId === p.id ? "selected" : ""}`;
        if (p.discovered) {
          card.innerHTML = `
          <div class="planet-card-head">
            <span class="planet-dot" style="background:${p.color};box-shadow:0 0 8px ${p.glowColor}"></span>
            <strong>${p.name}</strong>
            <span class="planet-au">${p.orbitAu} AU</span>
          </div>
          <div class="planet-type">${p.type} \u2022 ${p.habitability}</div>
          <div class="planet-fact">${p.fact}</div>
        `;
        } else {
          card.innerHTML = `
          <div class="planet-card-head">
            <span class="planet-dot unknown"></span>
            <strong>Unconfirmed Signal</strong>
            <span class="planet-au">??? AU</span>
          </div>
          <div class="planet-type">${state.exposureComplete ? "Tap the pulsing blue ring in the telescope view to confirm." : "Run Long Exposure to detect this world."}</div>
        `;
        }
        listEl.appendChild(card);
      }
    }
  };
  function showDiscoveryToast(planet) {
    const toast = document.getElementById("discovery-toast");
    if (!toast) return;
    toast.innerHTML = `<strong>NEW EXOPLANET LOGGED:</strong> ${planet.name} \u2014 ${planet.type} (${planet.orbitAu} AU)`;
    toast.classList.remove("hidden");
    toast.classList.add("visible");
    window.clearTimeout(toast._tid);
    toast._tid = window.setTimeout(() => {
      toast.classList.remove("visible");
      toast.classList.add("hidden");
    }, 3600);
  }

  // src/main.ts
  var SAVE_KEY = "starshade_optics_lab_v1";
  async function bootstrap() {
    const rawSave = await loadState(SAVE_KEY, DEFAULT_SAVE);
    const hydratedSave = {
      schemaVersion: 1,
      completedMissions: Array.isArray(rawSave?.completedMissions) ? rawSave.completedMissions : [],
      totalDiscoveries: Number.isFinite(rawSave?.totalDiscoveries) ? Number(rawSave.totalDiscoveries) : 0,
      bestContrastExp: Number.isFinite(rawSave?.bestContrastExp) ? Number(rawSave.bestContrastExp) : 4,
      tutorialsEnabled: typeof rawSave?.tutorialsEnabled === "boolean" ? rawSave.tutorialsEnabled : true,
      muted: typeof rawSave?.muted === "boolean" ? rawSave.muted : false
    };
    const state = createInitialState(hydratedSave);
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muted: state.muted,
      muteStorageKey: "starshade_optics_mute",
      defaultSfxMinGapMs: 45
    });
    let audioLoaded = false;
    let audioStarted = false;
    const ensureAudioReady = () => {
      audio.unlock();
      if (!audioLoaded) {
        audioLoaded = true;
        void audio.load({
          bgm: "assets/audio/ambient_lab.mp3",
          click: "assets/audio/ui_click.wav",
          actuator: "assets/audio/actuator.wav",
          thruster: "assets/audio/thruster.wav",
          lock: "assets/audio/lock_chime.wav",
          shutter: "assets/audio/shutter.wav",
          discover: "assets/audio/discover.wav",
          complete: "assets/audio/complete.wav"
        }).then(() => {
          if (!audioStarted && !state.muted) {
            audioStarted = true;
            audio.playBgm("bgm", { loop: true, fadeMs: 1200 });
          }
        });
      } else if (!audioStarted && !state.muted) {
        audioStarted = true;
        audio.playBgm("bgm", { loop: true, fadeMs: 900 });
      }
    };
    const playSfx = (key, opts) => {
      if (state.muted) return;
      audio.playSfx(key, opts);
    };
    const buildSavePayload = () => ({
      schemaVersion: 1,
      completedMissions: [...state.completedMissions],
      totalDiscoveries: state.totalDiscoveries,
      bestContrastExp: state.bestContrastExp,
      tutorialsEnabled: state.tutorialsEnabled,
      muted: state.muted
    });
    const persistProgress = () => {
      void saveState(SAVE_KEY, buildSavePayload());
    };
    registerAutoSave(() => ({ [SAVE_KEY]: buildSavePayload() }), { intervalMs: 12e3 });
    const mainCanvas = document.getElementById("optics-canvas");
    const oscCanvas = document.getElementById("oscilloscope-canvas");
    const mirrorCanvas = document.getElementById("mirror-canvas");
    const renderer = new OpticsRenderer(mainCanvas, oscCanvas, mirrorCanvas);
    renderer.resize();
    const keysHeld = /* @__PURE__ */ new Set();
    let buttonThruster = { x: 0, y: 0 };
    let draggingStarshade = false;
    let draggingMirror = false;
    let paused = false;
    const ui = new LabUI({
      onLaunchLab: () => {
        ensureAudioReady();
        playSfx("click");
        loadMissionIntoState(state, 0);
        ui.sync(state);
        renderer.resize();
      },
      onSelectMission: (idx) => {
        ensureAudioReady();
        playSfx("click");
        loadMissionIntoState(state, idx);
        ui.sync(state);
      },
      onModeSliderChange: (key, value) => {
        ensureAudioReady();
        state.mirrorModes[key] = clamp(value, -1, 1);
        const wasLocked = state.aoLocked;
        recomputeOptics(state);
        playSfx("actuator", { volume: 0.45, jitter: 0.08 });
        if (!wasLocked && state.aoLocked) {
          playSfx("lock", { volume: 0.75 });
        }
        ui.sync(state);
      },
      onAdvanceStage: (stage) => {
        ensureAudioReady();
        if (advanceToStage(state, stage)) {
          playSfx("lock", { volume: 0.8 });
          persistProgress();
          ui.sync(state);
        }
      },
      onToggleCoronagraph: () => {
        ensureAudioReady();
        state.coronagraphDeployed = !state.coronagraphDeployed;
        recomputeOptics(state);
        playSfx(state.coronagraphDeployed ? "lock" : "click", { volume: 0.65 });
        ui.sync(state);
      },
      onToggleStarshade: () => {
        ensureAudioReady();
        state.starshadeDeployed = !state.starshadeDeployed;
        recomputeOptics(state);
        playSfx(state.starshadeDeployed ? "lock" : "click", { volume: 0.65 });
        ui.sync(state);
      },
      onStarshadeSliderChange: (axis, value) => {
        ensureAudioReady();
        if (!state.starshadeDeployed) return;
        const wasLocked = state.starshadeLocked;
        if (axis === "x") state.starshadeX = clamp(value, -110, 110);
        else state.starshadeY = clamp(value, -110, 110);
        recomputeOptics(state);
        playSfx("thruster", { volume: 0.35, jitter: 0.1 });
        if (!wasLocked && state.starshadeLocked) {
          playSfx("lock", { volume: 0.8 });
        }
        ui.sync(state);
      },
      onThrusterHold: (dx, dy) => {
        ensureAudioReady();
        buttonThruster = { x: dx, y: dy };
        if (dx !== 0 || dy !== 0) {
          playSfx("thruster", { volume: 0.45 });
        }
      },
      onStartExposure: () => {
        ensureAudioReady();
        if (state.stage === 3 && !state.isExposing && !state.exposureComplete) {
          state.isExposing = true;
          state.exposureProgress = 0;
          playSfx("shutter", { volume: 0.75 });
          ui.sync(state);
        }
      },
      onDismissWizard: () => {
        ensureAudioReady();
        playSfx("click");
        dismissActiveWizard(state);
        ui.sync(state);
      },
      onSkipTutorials: () => {
        ensureAudioReady();
        playSfx("click");
        state.tutorialsEnabled = false;
        state.activeWizard = null;
        persistProgress();
        ui.sync(state);
      },
      onToggleGlossary: () => {
        ensureAudioReady();
        playSfx("click");
        state.glossaryOpen = !state.glossaryOpen;
        ui.sync(state);
      },
      onToggleMute: () => {
        ensureAudioReady();
        state.muted = !state.muted;
        audio.setMuted(state.muted);
        if (!state.muted && !audioStarted && audioLoaded) {
          audioStarted = true;
          audio.playBgm("bgm", { loop: true, fadeMs: 600 });
        }
        persistProgress();
        ui.sync(state);
      },
      onNextMission: () => {
        ensureAudioReady();
        playSfx("click");
        const nextIdx = (state.missionIndex + 1) % MISSIONS.length;
        loadMissionIntoState(state, nextIdx);
        ui.sync(state);
      },
      onReplayMission: () => {
        ensureAudioReady();
        playSfx("click");
        loadMissionIntoState(state, state.missionIndex);
        ui.sync(state);
      },
      onAutoHint: () => {
        ensureAudioReady();
        const mission = MISSIONS[state.missionIndex];
        for (const key of mission.activeModes) {
          state.mirrorModes[key] += (state.targetModes[key] - state.mirrorModes[key]) * 0.45;
        }
        recomputeOptics(state);
        playSfx(state.aoLocked ? "lock" : "actuator", { volume: 0.6 });
        ui.sync(state);
      }
    });
    mainCanvas.addEventListener("pointerdown", (e) => {
      ensureAudioReady();
      if (state.screen !== "playing" || state.activeWizard || state.glossaryOpen) return;
      const rect = mainCanvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (state.stage === 3 && state.exposureComplete) {
        const hit = renderer.findPlanetAtPoint(state, px, py);
        if (hit) {
          const wasDiscovered = hit.discovered;
          tagPlanet(state, hit.id);
          if (!wasDiscovered) {
            playSfx("discover", { volume: 0.85 });
            showDiscoveryToast(hit);
            navigator.vibrate?.(18);
            persistProgress();
            if (state.discoveredCount >= state.planets.length) {
              window.setTimeout(() => {
                if (state.screen === "playing" && state.discoveredCount >= state.planets.length) {
                  state.screen = "mission_complete";
                  playSfx("complete", { volume: 0.85 });
                  persistProgress();
                  ui.sync(state);
                }
              }, 900);
            }
          } else {
            playSfx("click", { volume: 0.5 });
          }
          ui.sync(state);
          return;
        }
      }
      if (state.stage === 2 && state.starshadeDeployed) {
        const shadePos = renderer.getStarshadeScreenPosition(state);
        const dist = Math.hypot(px - shadePos.x, py - shadePos.y);
        const m = renderer.getMetrics();
        if (dist < Math.max(58, m.fieldRadius * 0.35)) {
          draggingStarshade = true;
          mainCanvas.setPointerCapture(e.pointerId);
          playSfx("thruster", { volume: 0.35 });
        }
      }
    });
    mainCanvas.addEventListener("pointermove", (e) => {
      if (!draggingStarshade || state.stage !== 2 || !state.starshadeDeployed) return;
      const rect = mainCanvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const m = renderer.getMetrics();
      const wasLocked = state.starshadeLocked;
      state.starshadeX = clamp((px - m.cx) / m.metersToPx, -110, 110);
      state.starshadeY = clamp((py - m.cy) / m.metersToPx, -110, 110);
      state.starshadeVx = 0;
      state.starshadeVy = 0;
      recomputeOptics(state);
      if (!wasLocked && state.starshadeLocked) {
        playSfx("lock", { volume: 0.8 });
        navigator.vibrate?.(15);
      }
      ui.sync(state);
    });
    const endShadeDrag = () => {
      draggingStarshade = false;
    };
    mainCanvas.addEventListener("pointerup", endShadeDrag);
    mainCanvas.addEventListener("pointercancel", endShadeDrag);
    const handleMirrorPointer = (e) => {
      if (state.screen !== "playing" || state.stage !== 1) return;
      const rect = mirrorCanvas.getBoundingClientRect();
      const nx = clamp((e.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
      const wasLocked = state.aoLocked;
      applyMirrorGridNudge(state, nx, ny, 0.24);
      playSfx("actuator", { volume: 0.4, jitter: 0.1 });
      if (!wasLocked && state.aoLocked) {
        playSfx("lock", { volume: 0.8 });
        navigator.vibrate?.(15);
      }
      ui.sync(state);
    };
    mirrorCanvas.addEventListener("pointerdown", (e) => {
      ensureAudioReady();
      draggingMirror = true;
      mirrorCanvas.setPointerCapture(e.pointerId);
      handleMirrorPointer(e);
    });
    mirrorCanvas.addEventListener("pointermove", (e) => {
      if (draggingMirror) handleMirrorPointer(e);
    });
    mirrorCanvas.addEventListener("pointerup", () => {
      draggingMirror = false;
    });
    mirrorCanvas.addEventListener("pointercancel", () => {
      draggingMirror = false;
    });
    window.addEventListener("keydown", (e) => {
      const code = e.code;
      keysHeld.add(code);
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code) && state.stage === 2) {
        e.preventDefault();
      }
      if ((code === "Space" || code === "Enter") && state.activeWizard) {
        e.preventDefault();
        ensureAudioReady();
        playSfx("click");
        dismissActiveWizard(state);
        ui.sync(state);
      } else if (code === "KeyG" && state.screen === "playing") {
        state.glossaryOpen = !state.glossaryOpen;
        ui.sync(state);
      } else if (code === "KeyM") {
        state.muted = !state.muted;
        audio.setMuted(state.muted);
        ui.sync(state);
      }
    });
    window.addEventListener("keyup", (e) => {
      keysHeld.delete(e.code);
    });
    window.addEventListener("resize", () => {
      renderer.resize();
    });
    const getCombinedThrusterInput = () => {
      let x = buttonThruster.x;
      let y = buttonThruster.y;
      if (keysHeld.has("ArrowLeft") || keysHeld.has("KeyA")) x -= 1;
      if (keysHeld.has("ArrowRight") || keysHeld.has("KeyD")) x += 1;
      if (keysHeld.has("ArrowUp") || keysHeld.has("KeyW")) y -= 1;
      if (keysHeld.has("ArrowDown") || keysHeld.has("KeyS")) y += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.18) x += pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.18) y += pad.axes[1];
      }
      const len = Math.hypot(x, y);
      if (len > 1) {
        x /= len;
        y /= len;
      }
      return { x, y };
    };
    const updateGameHandle = () => {
      window.game = {
        state: {
          screen: state.screen,
          score: state.score,
          lives: 3,
          missionIndex: state.missionIndex,
          stage: state.stage,
          wavefrontErrorNm: state.wavefrontErrorNm,
          strehlRatio: Math.round(state.strehlRatio * 100) / 100,
          contrastExp: state.contrastExp,
          alignmentOffsetM: state.alignmentOffsetM,
          exposureProgress: Math.round(state.exposureProgress * 100) / 100,
          discoveredCount: state.discoveredCount,
          totalPlanets: state.planets.length,
          activeWizardId: state.activeWizard?.id ?? null,
          player: {
            x: Math.round(state.starshadeX * 10) / 10,
            y: Math.round(state.starshadeY * 10) / 10
          }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            stepSimulation(state, dt, getCombinedThrusterInput());
          }
          ui.sync(state);
          renderer.render(state, getCombinedThrusterInput());
          updateGameHandle();
        },
        pause() {
          paused = true;
        },
        resume() {
          paused = false;
        },
        autoAlign() {
          autoAlignCurrentStage(state);
          ui.sync(state);
          renderer.render(state, { x: 0, y: 0 });
          updateGameHandle();
        },
        dismissWizard() {
          state.activeWizard = null;
          ui.sync(state);
          updateGameHandle();
        },
        startMission(index = 0) {
          loadMissionIntoState(state, index);
          renderer.resize();
          ui.sync(state);
          updateGameHandle();
        }
      };
    };
    updateGameHandle();
    ui.sync(state);
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        renderer.resize();
      });
    }
    let lastTs = performance.now();
    let uiSyncAccum = 0;
    const loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      const thruster = getCombinedThrusterInput();
      if (!paused) {
        const res = stepSimulation(state, dt, thruster);
        if (res.exposureJustFinished) {
          playSfx("lock", { volume: 0.85 });
          ui.sync(state);
        }
      }
      renderer.render(state, thruster);
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.08) {
        uiSyncAccum = 0;
        ui.sync(state);
        updateGameHandle();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9vcHRpY3MudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IEdsb3NzYXJ5SXRlbSwgTWlzc2lvbkRlZiwgV2F2ZWZyb250TW9kZURlZiwgV2l6YXJkQ2FyZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV0FWRUZST05UX01PREVTOiBSZWNvcmQ8c3RyaW5nLCBXYXZlZnJvbnRNb2RlRGVmPiA9IHtcbiAgdGlwOiB7XG4gICAga2V5OiAndGlwJyxcbiAgICBsYWJlbDogJ1RpcCAoTGVmdCAvIFJpZ2h0KScsXG4gICAgcGxhaW5OYW1lOiAnSG9yaXpvbnRhbCBUaWx0JyxcbiAgICBoaW50OiAnU2hpZnRzIHRoZSBtaXJyb3IgbGVmdC10by1yaWdodCB0byBzdGVhZHkgc2lkZXdheXMgc3RhciBqaXR0ZXIuJyxcbiAgfSxcbiAgdGlsdDoge1xuICAgIGtleTogJ3RpbHQnLFxuICAgIGxhYmVsOiAnVGlsdCAoVXAgLyBEb3duKScsXG4gICAgcGxhaW5OYW1lOiAnVmVydGljYWwgVGlsdCcsXG4gICAgaGludDogJ1RpbHRzIHRoZSBtaXJyb3IgdXAtYW5kLWRvd24gdG8gY2FuY2VsIHZlcnRpY2FsIHN0YXIgd29iYmxlLicsXG4gIH0sXG4gIGZvY3VzOiB7XG4gICAga2V5OiAnZm9jdXMnLFxuICAgIGxhYmVsOiAnRm9jdXMgKEN1cnZhdHVyZSknLFxuICAgIHBsYWluTmFtZTogJ0Jvd2wgQ3VydmUnLFxuICAgIGhpbnQ6ICdDdXJ2ZXMgdGhlIG1pcnJvciBpbndhcmQgb3Igb3V0d2FyZCB0byBzaGFycGVuIGJsdXJyeSBzdGFybGlnaHQuJyxcbiAgfSxcbiAgYXN0aWc6IHtcbiAgICBrZXk6ICdhc3RpZycsXG4gICAgbGFiZWw6ICdBc3RpZ21hdGlzbScsXG4gICAgcGxhaW5OYW1lOiAnU2FkZGxlIFR3aXN0JyxcbiAgICBoaW50OiAnRml4ZXMgc3RyZXRjaGVkLCBmb290YmFsbC1zaGFwZWQgc3BlY2tsZXMgY2F1c2VkIGJ5IHN3aXJsaW5nIGFpci4nLFxuICB9LFxuICBjb21hOiB7XG4gICAga2V5OiAnY29tYScsXG4gICAgbGFiZWw6ICdDb21hJyxcbiAgICBwbGFpbk5hbWU6ICdDb21ldCBGbGFyZScsXG4gICAgaGludDogJ1JlbW92ZXMgb25lLXNpZGVkIHRlYXJkcm9wIHRhaWxzIGZyb20gb2ZmLWF4aXMgb3B0aWNhbCByaXBwbGVzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25EZWZbXSA9IFtcbiAge1xuICAgIGlkOiAndGF1X2NldGlfbGFiJyxcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ01pc3Npb24gMTogVGF1IENldGkgVHJhaW5pbmcgTGFiJyxcbiAgICBzdGFyTmFtZTogJ1RhdSBDZXRpIEFuYWxvZycsXG4gICAgZGlzdGFuY2VMeTogMTEuOSxcbiAgICBzdGFyQ29sb3I6ICcjZmZmNmQ2JyxcbiAgICBzdGFyR2xvdzogJyNmNTllMGInLFxuICAgIHN1YnRpdGxlOiAnTmVhcmJ5IFN1bi1saWtlIHN0YXIgXHUyMDE0IGxlYXJuIG1pcnJvciBmbGF0dGVuaW5nLCBzdGFyc2hhZGUgYmxvY2tpbmcgJiBwbGFuZXQgY2FwdHVyZS4nLFxuICAgIGFjdGl2ZU1vZGVzOiBbJ3RpcCcsICd0aWx0JywgJ2ZvY3VzJ10sXG4gICAgdHVyYnVsZW5jZVN0cmVuZ3RoOiAwLjE2LFxuICAgIGRyaWZ0U3RyZW5ndGg6IDAuNixcbiAgICB0YXJnZXRXYXZlZnJvbnRObTogMzgsXG4gICAgdGFyZ2V0Q29udHJhc3RFeHA6IDkuMixcbiAgICBleHBvc3VyZUR1cmF0aW9uU2VjOiAyLjYsXG4gICAgcGxhbmV0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3RjX2UnLFxuICAgICAgICBuYW1lOiAnVGF1IENldGkgZScsXG4gICAgICAgIHR5cGU6ICdXYXJtIFN1cGVyLUVhcnRoJyxcbiAgICAgICAgb3JiaXRBdTogMC41NSxcbiAgICAgICAgb3JiaXRSYWRpdXNOb3JtOiAwLjM2LFxuICAgICAgICBhbmdsZVJhZDogMC43MixcbiAgICAgICAgYW5ndWxhclNwZWVkOiAwLjA4LFxuICAgICAgICBlY2NlbnRyaWNpdHk6IDAuMDgsXG4gICAgICAgIGNvbG9yOiAnIzkzYzVmZCcsXG4gICAgICAgIGdsb3dDb2xvcjogJyMzOGJkZjgnLFxuICAgICAgICByYWRpdXNQeDogNC41LFxuICAgICAgICByZXF1aXJlZENvbnRyYXN0RXhwOiA4LjYsXG4gICAgICAgIGhhYml0YWJpbGl0eTogJ0lubmVyIEVkZ2Ugb2YgSGFiaXRhYmxlIFpvbmUgXHUyMDE0IFdhcm0gT2NlYW4gQ2FuZGlkYXRlJyxcbiAgICAgICAgZmFjdDogJ0F0IDAuNTUgQVUgZnJvbSBhIHNsaWdodGx5IGRpbW1lciBTdW4tbGlrZSBzdGFyLCB0aGlzIHJvY2t5IHdvcmxkIHJlY2VpdmVzIGFib3V0IDEuNnggRWFydGggc3VubGlnaHQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGNfZicsXG4gICAgICAgIG5hbWU6ICdUYXUgQ2V0aSBmJyxcbiAgICAgICAgdHlwZTogJ0NvbGQgSWNlIEdpYW50JyxcbiAgICAgICAgb3JiaXRBdTogMS4zNSxcbiAgICAgICAgb3JiaXRSYWRpdXNOb3JtOiAwLjY2LFxuICAgICAgICBhbmdsZVJhZDogMy42NSxcbiAgICAgICAgYW5ndWxhclNwZWVkOiAwLjA0LFxuICAgICAgICBlY2NlbnRyaWNpdHk6IDAuMDUsXG4gICAgICAgIGNvbG9yOiAnI2E1ZjNmYycsXG4gICAgICAgIGdsb3dDb2xvcjogJyMyMmQzZWUnLFxuICAgICAgICByYWRpdXNQeDogNS41LFxuICAgICAgICByZXF1aXJlZENvbnRyYXN0RXhwOiA4LjIsXG4gICAgICAgIGhhYml0YWJpbGl0eTogJ091dGVyIEZyb3N0IFpvbmUgXHUyMDE0IFRoaWNrIE1ldGhhbmUgQXRtb3NwaGVyZScsXG4gICAgICAgIGZhY3Q6ICdXaWRlLW9yYml0IHBsYW5ldHMgYXJlIGVhc2llciB0byBwaG90b2dyYXBoIGJlY2F1c2UgdGhleSBzaXQgZmFydGhlciBmcm9tIHRoZSBob3N0IHN0YXJcdTIwMTlzIGJsaW5kaW5nIGdsYXJlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hyODc5OV9naWFudHMnLFxuICAgIGluZGV4OiAxLFxuICAgIHRpdGxlOiAnTWlzc2lvbiAyOiBIUiA4Nzk5IEZvdXItR2lhbnQgU3lzdGVtJyxcbiAgICBzdGFyTmFtZTogJ0hSIDg3OTknLFxuICAgIGRpc3RhbmNlTHk6IDEzMy4zLFxuICAgIHN0YXJDb2xvcjogJyNlMGYyZmUnLFxuICAgIHN0YXJHbG93OiAnIzM4YmRmOCcsXG4gICAgc3VidGl0bGU6ICdGYW1vdXMgZGlyZWN0bHkgaW1hZ2VkIHlvdW5nIHN0YXIgc3Vycm91bmRlZCBieSBmb3VyIGdsb3dpbmcgZ2lhbnQgZXhvcGxhbmV0cy4nLFxuICAgIGFjdGl2ZU1vZGVzOiBbJ3RpcCcsICd0aWx0JywgJ2ZvY3VzJywgJ2FzdGlnJ10sXG4gICAgdHVyYnVsZW5jZVN0cmVuZ3RoOiAwLjI4LFxuICAgIGRyaWZ0U3RyZW5ndGg6IDEuNCxcbiAgICB0YXJnZXRXYXZlZnJvbnRObTogMzIsXG4gICAgdGFyZ2V0Q29udHJhc3RFeHA6IDkuNSxcbiAgICBleHBvc3VyZUR1cmF0aW9uU2VjOiAzLjAsXG4gICAgcGxhbmV0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2hyX2UnLFxuICAgICAgICBuYW1lOiAnSFIgODc5OSBlJyxcbiAgICAgICAgdHlwZTogJ1lvdW5nIFN1cGVyLUp1cGl0ZXInLFxuICAgICAgICBvcmJpdEF1OiAxNi40LFxuICAgICAgICBvcmJpdFJhZGl1c05vcm06IDAuMzAsXG4gICAgICAgIGFuZ2xlUmFkOiAyLjM1LFxuICAgICAgICBhbmd1bGFyU3BlZWQ6IDAuMDk1LFxuICAgICAgICBlY2NlbnRyaWNpdHk6IDAuMDYsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICAgIGdsb3dDb2xvcjogJyNmNTllMGInLFxuICAgICAgICByYWRpdXNQeDogNS4wLFxuICAgICAgICByZXF1aXJlZENvbnRyYXN0RXhwOiA5LjEsXG4gICAgICAgIGhhYml0YWJpbGl0eTogJ0hvdCBZb3VuZyBHYXMgR2lhbnQgKH4xLDE1MCBLKSBcdTIwMTQgR2xvd2luZyBpbiBJbmZyYXJlZCcsXG4gICAgICAgIGZhY3Q6ICdPbmx5IH4zMCBtaWxsaW9uIHllYXJzIG9sZCwgSFIgODc5OSBlIHN0aWxsIGdsb3dzIGZyb20gdGhlIGxlZnRvdmVyIGhlYXQgb2YgaXRzIGZvcm1hdGlvbiEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdocl9kJyxcbiAgICAgICAgbmFtZTogJ0hSIDg3OTkgZCcsXG4gICAgICAgIHR5cGU6ICdEdXN0eSBHYXMgR2lhbnQnLFxuICAgICAgICBvcmJpdEF1OiAyNy4wLFxuICAgICAgICBvcmJpdFJhZGl1c05vcm06IDAuNDQsXG4gICAgICAgIGFuZ2xlUmFkOiA1LjE1LFxuICAgICAgICBhbmd1bGFyU3BlZWQ6IDAuMDY4LFxuICAgICAgICBlY2NlbnRyaWNpdHk6IDAuMDcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZDdhYScsXG4gICAgICAgIGdsb3dDb2xvcjogJyNmYjkyM2MnLFxuICAgICAgICByYWRpdXNQeDogNS4yLFxuICAgICAgICByZXF1aXJlZENvbnRyYXN0RXhwOiA4LjksXG4gICAgICAgIGhhYml0YWJpbGl0eTogJ1N0b3JteSBHYXMgR2lhbnQgXHUyMDE0IFNpbGljYXRlIENsb3VkIERlY2tzJyxcbiAgICAgICAgZmFjdDogJ0FzdHJvbm9tZXJzIGFjdHVhbGx5IGZpbG1lZCBhbGwgZm91ciBIUiA4Nzk5IHBsYW5ldHMgb3JiaXRpbmcgdGhlaXIgc3RhciBvdmVyIGEgMTIteWVhciB0aW1lLWxhcHNlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2hyX2MnLFxuICAgICAgICBuYW1lOiAnSFIgODc5OSBjJyxcbiAgICAgICAgdHlwZTogJ01hc3NpdmUgR2FzIEdpYW50JyxcbiAgICAgICAgb3JiaXRBdTogNDIuOSxcbiAgICAgICAgb3JiaXRSYWRpdXNOb3JtOiAwLjYwLFxuICAgICAgICBhbmdsZVJhZDogMS4wNSxcbiAgICAgICAgYW5ndWxhclNwZWVkOiAwLjA0OCxcbiAgICAgICAgZWNjZW50cmljaXR5OiAwLjA0LFxuICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgICBnbG93Q29sb3I6ICcjMzhiZGY4JyxcbiAgICAgICAgcmFkaXVzUHg6IDUuNCxcbiAgICAgICAgcmVxdWlyZWRDb250cmFzdEV4cDogOC42LFxuICAgICAgICBoYWJpdGFiaWxpdHk6ICdHYXMgR2lhbnQgKH43IEp1cGl0ZXIgTWFzc2VzKSBcdTIwMTQgV2F0ZXIgVmFwb3IgRGV0ZWN0ZWQnLFxuICAgICAgICBmYWN0OiAnRGlyZWN0IGltYWdpbmcgbGV0cyB0ZWxlc2NvcGVzIHNwbGl0IGEgcGxhbmV0XHUyMDE5cyBsaWdodCBpbnRvIGEgcmFpbmJvdyBzcGVjdHJ1bSB0byBkZXRlY3Qgd2F0ZXIgYW5kIGNhcmJvbiBtb25veGlkZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdocl9iJyxcbiAgICAgICAgbmFtZTogJ0hSIDg3OTkgYicsXG4gICAgICAgIHR5cGU6ICdPdXRlciBHYXMgR2lhbnQnLFxuICAgICAgICBvcmJpdEF1OiA2OC4wLFxuICAgICAgICBvcmJpdFJhZGl1c05vcm06IDAuNzgsXG4gICAgICAgIGFuZ2xlUmFkOiAzLjk1LFxuICAgICAgICBhbmd1bGFyU3BlZWQ6IDAuMDMyLFxuICAgICAgICBlY2NlbnRyaWNpdHk6IDAuMDMsXG4gICAgICAgIGNvbG9yOiAnI2M3ZDJmZScsXG4gICAgICAgIGdsb3dDb2xvcjogJyM4MThjZjgnLFxuICAgICAgICByYWRpdXNQeDogNC44LFxuICAgICAgICByZXF1aXJlZENvbnRyYXN0RXhwOiA4LjQsXG4gICAgICAgIGhhYml0YWJpbGl0eTogJ1dpZGUtT3JiaXQgR2lhbnQgXHUyMDE0IEJleW9uZCBOZXB0dW5lIERpc3RhbmNlJyxcbiAgICAgICAgZmFjdDogJ0hSIDg3OTkgYiBvcmJpdHMgbW9yZSB0aGFuIHR3aWNlIGFzIGZhciBmcm9tIGl0cyBzdGFyIGFzIE5lcHR1bmUgb3JiaXRzIG91ciBTdW4uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29sX3R3aW5fZWFydGgnLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnTWlzc2lvbiAzOiBQYWxlIEJsdWUgRG90IFN1cnZleScsXG4gICAgc3Rhck5hbWU6ICdIRCAxODY0MDggQW5hbG9nJyxcbiAgICBkaXN0YW5jZUx5OiAzMi40LFxuICAgIHN0YXJDb2xvcjogJyNmZWY5YzMnLFxuICAgIHN0YXJHbG93OiAnI2VhYjMwOCcsXG4gICAgc3VidGl0bGU6ICdBY2hpZXZlIDEwIGJpbGxpb24tdG8tMSBzdGFybGlnaHQgc3VwcHJlc3Npb24gdG8gcGhvdG9ncmFwaCBhbiBFYXJ0aC1saWtlIHdvcmxkLicsXG4gICAgYWN0aXZlTW9kZXM6IFsndGlwJywgJ3RpbHQnLCAnZm9jdXMnLCAnYXN0aWcnLCAnY29tYSddLFxuICAgIHR1cmJ1bGVuY2VTdHJlbmd0aDogMC4zNixcbiAgICBkcmlmdFN0cmVuZ3RoOiAyLjMsXG4gICAgdGFyZ2V0V2F2ZWZyb250Tm06IDI2LFxuICAgIHRhcmdldENvbnRyYXN0RXhwOiA5Ljg1LFxuICAgIGV4cG9zdXJlRHVyYXRpb25TZWM6IDMuNCxcbiAgICBwbGFuZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncGJkXzEnLFxuICAgICAgICBuYW1lOiAnQXVyZWxpYS1iIChQYWxlIEJsdWUgRG90KScsXG4gICAgICAgIHR5cGU6ICdUZW1wZXJhdGUgT2NlYW4gRWFydGgtQW5hbG9nJyxcbiAgICAgICAgb3JiaXRBdTogMS4wMixcbiAgICAgICAgb3JiaXRSYWRpdXNOb3JtOiAwLjM0LFxuICAgICAgICBhbmdsZVJhZDogMC40MixcbiAgICAgICAgYW5ndWxhclNwZWVkOiAwLjA2NSxcbiAgICAgICAgZWNjZW50cmljaXR5OiAwLjAyLFxuICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgICBnbG93Q29sb3I6ICcjMGVhNWU5JyxcbiAgICAgICAgcmFkaXVzUHg6IDQuMixcbiAgICAgICAgcmVxdWlyZWRDb250cmFzdEV4cDogOS44LFxuICAgICAgICBoYWJpdGFiaWxpdHk6ICdQcmltZSBIYWJpdGFibGUgWm9uZSBcdTIwMTQgTGlxdWlkIFdhdGVyICYgT3h5Z2VuIEJpb3NpZ25hdHVyZSBDYW5kaWRhdGUnLFxuICAgICAgICBmYWN0OiAnMTAgYmlsbGlvbiB0aW1lcyBmYWludGVyIHRoYW4gaXRzIGhvc3Qgc3RhciEgT25seSBhIHByZWNpc2lvbiBwZXRhbCBTdGFyc2hhZGUgKyBBZGFwdGl2ZSBPcHRpY3MgY2FuIHJldmVhbCB0aGlzIHRpbnkgYmx1ZSBkb3QuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGJkXzInLFxuICAgICAgICBuYW1lOiAnQXVyZWxpYS1jJyxcbiAgICAgICAgdHlwZTogJ0NvbGQgRGVzZXJ0IFN1cGVyLUVhcnRoJyxcbiAgICAgICAgb3JiaXRBdTogMS42OCxcbiAgICAgICAgb3JiaXRSYWRpdXNOb3JtOiAwLjUyLFxuICAgICAgICBhbmdsZVJhZDogMi44NSxcbiAgICAgICAgYW5ndWxhclNwZWVkOiAwLjA0NCxcbiAgICAgICAgZWNjZW50cmljaXR5OiAwLjA2LFxuICAgICAgICBjb2xvcjogJyNmY2E1YTUnLFxuICAgICAgICBnbG93Q29sb3I6ICcjZjg3MTcxJyxcbiAgICAgICAgcmFkaXVzUHg6IDQuNCxcbiAgICAgICAgcmVxdWlyZWRDb250cmFzdEV4cDogOS4zLFxuICAgICAgICBoYWJpdGFiaWxpdHk6ICdPdXRlciBIYWJpdGFibGUgWm9uZSBcdTIwMTQgTWFycy1MaWtlIFRoaW4gQXRtb3NwaGVyZScsXG4gICAgICAgIGZhY3Q6ICdSb2NreSB3b3JsZHMgbmVhciB0aGUgb3V0ZXIgaGFiaXRhYmxlIHpvbmUgaGVscCBzY2llbnRpc3RzIGNvbXBhcmUgaG93IGF0bW9zcGhlcmVzIHJldGFpbiB3YXJtdGguJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGJkXzMnLFxuICAgICAgICBuYW1lOiAnQXVyZWxpYS1kJyxcbiAgICAgICAgdHlwZTogJ1JpbmdlZCBHYXMgR2lhbnQnLFxuICAgICAgICBvcmJpdEF1OiA0LjksXG4gICAgICAgIG9yYml0UmFkaXVzTm9ybTogMC43NCxcbiAgICAgICAgYW5nbGVSYWQ6IDQuOTUsXG4gICAgICAgIGFuZ3VsYXJTcGVlZDogMC4wMjYsXG4gICAgICAgIGVjY2VudHJpY2l0eTogMC4wNCxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgIHJhZGl1c1B4OiA1LjgsXG4gICAgICAgIHJlcXVpcmVkQ29udHJhc3RFeHA6IDguOCxcbiAgICAgICAgaGFiaXRhYmlsaXR5OiAnT3V0ZXIgU3lzdGVtIEd1YXJkaWFuIFx1MjAxNCBTaGllbGRzIElubmVyIFdvcmxkcyBmcm9tIENvbWV0cycsXG4gICAgICAgIGZhY3Q6ICdMaWtlIEp1cGl0ZXIgaW4gb3VyIFNvbGFyIFN5c3RlbSwgYW4gb3V0ZXIgZ2lhbnQgaGVscHMgc3RhYmlsaXplIG9yYml0cyBhbmQgZGVmbGVjdCBpY3kgZGVicmlzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgV0laQVJEX0NBUkRTOiBSZWNvcmQ8c3RyaW5nLCBXaXphcmRDYXJkPiA9IHtcbiAgaW50cm9fd2VsY29tZToge1xuICAgIGlkOiAnaW50cm9fd2VsY29tZScsXG4gICAgYmFkZ2U6ICdXRUxDT01FIFx1MjAyMiBPUFRJQ0FMIEVOR0lORUVSJyxcbiAgICB0aXRsZTogJ1Nwb3R0aW5nIGEgRmlyZWZseSBOZXh0IHRvIGEgTGlnaHRob3VzZScsXG4gICAgYm9keTogJ0RpcmVjdGx5IHBob3RvZ3JhcGhpbmcgYW4gRWFydGgtbGlrZSBwbGFuZXQgaXMgbGlrZSB0cnlpbmcgdG8gc3BvdCBhIHRpbnkgZmlyZWZseSBob3ZlcmluZyBpbmNoZXMgZnJvbSBhIGJsYXppbmcgbGlnaHRob3VzZSA0LDAwMCBrbSBhd2F5ISBJbiB0aGlzIGxhYiwgeW91IHdpbGwgdGFtZSBzdGFybGlnaHQgaW4gMyByZWFsLXdvcmxkIHN0ZXBzLicsXG4gICAgYW5hbG9neTogJ1N0ZXAgMTogRmxhdHRlbiBzdGFybGlnaHQgcmlwcGxlcyB3aXRoIGEgZmxleGlibGUgbWlycm9yLiBTdGVwIDI6IEJsb2NrIHRoZSBzdGFyIHdpdGggYSBDb3JvbmFncmFwaCAmIGZsb3dlci1zaGFwZWQgU3RhcnNoYWRlLiBTdGVwIDM6IENhcHR1cmUgYSBsb25nIGV4cG9zdXJlIHRvIHJldmVhbCBoaWRkZW4gd29ybGRzIScsXG4gICAgdGlwOiAnUmVhZHk/IExldFx1MjAxOXMgY2FsaWJyYXRlIG91ciBEZWZvcm1hYmxlIE1pcnJvciBmaXJzdC4nLFxuICB9LFxuICBzdGFnZTFfYW86IHtcbiAgICBpZDogJ3N0YWdlMV9hbycsXG4gICAgYmFkZ2U6ICdTVEFHRSAxIFx1MjAyMiBBREFQVElWRSBPUFRJQ1MnLFxuICAgIHRpdGxlOiAnRmxhdHRlbiB0aGUgV2F2ZWZyb250IHdpdGggYSBEZWZvcm1hYmxlIE1pcnJvcicsXG4gICAgYm9keTogJ1N0YXJsaWdodCBhcnJpdmVzIHdhcnBlZCBieSB0aW55IG1pcnJvciByaXBwbGVzIGFuZCB0d2lua2xpbmcgdHVyYnVsZW5jZSwgY3JlYXRpbmcgbWVzc3kgYnJpZ2h0IGJsb2JzIGNhbGxlZCBcInNwZWNrbGVzXCIgdGhhdCBoaWRlIHBsYW5ldHMuIEEgRGVmb3JtYWJsZSBNaXJyb3IgdXNlcyB0aW55IG1vdG9yaXplZCBhY3R1YXRvcnMgdG8gYmVuZCB0aGUgbWlycm9yIGluIHRoZSBleGFjdCBvcHBvc2l0ZSBzaGFwZS4nLFxuICAgIGFuYWxvZ3k6ICdUaGluayBvZiBub2lzZS1jYW5jZWxpbmcgaGVhZHBob25lcywgYnV0IGZvciBsaWdodCB3YXZlcyEgV2hlbiB0aGUgY3lhbiBtaXJyb3Igd2F2ZSBtYXRjaGVzIHRoZSBhbWJlciBzdGFyIHdhdmUsIHRoZSBncmVlbiByZXNpZHVhbCB3YXZlIGdvZXMgZmxhdC4nLFxuICAgIHRpcDogJ0RyYWcgdGhlIE9wdGljYWwgTW9kZSBzbGlkZXJzIChvciBjbGljay9kcmFnIGRpcmVjdGx5IG9uIHRoZSA1XHUwMEQ3NSBNaXJyb3IgR3JpZCkgdW50aWwgV2F2ZWZyb250IEVycm9yIGRyb3BzIGJlbG93IHRoZSB0YXJnZXQgbm0hJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNzdGFnZTEtY29udHJvbHMnLFxuICB9LFxuICBzdGFnZTJfc3RhcnNoYWRlOiB7XG4gICAgaWQ6ICdzdGFnZTJfc3RhcnNoYWRlJyxcbiAgICBiYWRnZTogJ1NUQUdFIDIgXHUyMDIyIENPUk9OQUdSQVBIICYgU1RBUlNIQURFJyxcbiAgICB0aXRsZTogJ0Jsb2NrIFN0YXJsaWdodCBieSAxMCBCaWxsaW9uIFRpbWVzIScsXG4gICAgYm9keTogJ0V2ZW4gd2l0aCBhIGZsYXQgd2F2ZWZyb250LCB0aGUgaG9zdCBzdGFyIGlzIHN0aWxsIGJsaW5kaW5nLiBGaXJzdCwgZGVwbG95IHRoZSBpbnRlcm5hbCBDb3JvbmFncmFwaCBNYXNrIGluc2lkZSB0aGUgdGVsZXNjb3BlLiBOZXh0LCBmbHkgdGhlIGdpYW50IGZsb3dlci1zaGFwZWQgU3RhcnNoYWRlIDUwLDAwMCBrbSBhaGVhZCBvZiB0aGUgdGVsZXNjb3BlIHRvIGNhc3QgYW4gdWx0cmEtZGFyayBzaGFkb3cuJyxcbiAgICBhbmFsb2d5OiAnV2h5IHBldGFscyBpbnN0ZWFkIG9mIGEgcGxhaW4gY2lyY2xlPyBMaWdodCB3YXZlcyBiZW5kIGFyb3VuZCBzaGFycCBjaXJjdWxhciBlZGdlcyAoZGlmZnJhY3Rpb24pLiBTbW9vdGggZmxvd2VyIHBldGFscyB0YXBlciB0aGUgbGlnaHQgYXdheSBzbyB0aGUgc2hhZG93IHN0YXlzIHBpdGNoIGJsYWNrIScsXG4gICAgdGlwOiAnQ2xpY2sgXCJEZXBsb3kgQ29yb25hZ3JhcGhcIiAmIFwiRGVwbG95IFN0YXJzaGFkZVwiLCB0aGVuIGRyYWcgdGhlIFN0YXJzaGFkZSAob3IgdXNlIEFycm93L1dBU0Qga2V5cyBvciBUaHJ1c3RlciBidXR0b25zKSByaWdodCBvbnRvIHRoZSBzdGFyIGNlbnRlciB1bnRpbCBDb250cmFzdCByZWFjaGVzIHRoZSB0YXJnZXQhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNzdGFnZTItY29udHJvbHMnLFxuICB9LFxuICBzdGFnZTNfY2FwdHVyZToge1xuICAgIGlkOiAnc3RhZ2UzX2NhcHR1cmUnLFxuICAgIGJhZGdlOiAnU1RBR0UgMyBcdTIwMjIgTE9ORy1FWFBPU1VSRSBDQVBUVVJFJyxcbiAgICB0aXRsZTogJ0ludGVncmF0ZSBGYWludCBQaG90b25zICYgVGFnIEV4b3BsYW5ldHMnLFxuICAgIGJvZHk6ICdOb3cgdGhhdCB0aGUgYmxhemluZyBzdGFybGlnaHQgaXMgc3VwcHJlc3NlZCwgb3VyIGNhbWVyYSBjYW4gb3BlbiBpdHMgc2h1dHRlciBmb3IgYSBsb25nIGV4cG9zdXJlLiBDb2xsZWN0aW5nIHBob3RvbnMgb3ZlciB0aW1lIGxldHMgZmFpbnQgb3JiaXRpbmcgd29ybGRzIHJpc2UgYWJvdmUgYmFja2dyb3VuZCBub2lzZS4nLFxuICAgIGFuYWxvZ3k6ICdKdXN0IGxpa2UgaG9sZGluZyBhIGNhbWVyYSBzaHV0dGVyIG9wZW4gYXQgbmlnaHQgdG8gc2VlIGRpbSBzdGFycywgaW50ZWdyYXRpb24gc3RhY2tzIGxpZ2h0IHNvIGhpZGRlbiBcInBhbGUgYmx1ZSBkb3RzXCIgYXBwZWFyIScsXG4gICAgdGlwOiAnQ2xpY2sgXCJTdGFydCBMb25nIEV4cG9zdXJlXCIsIHRoZW4gY2xpY2sgb3IgdGFwIGVhY2ggZ2xvd2luZyBwbGFuZXQgZG90IGFyb3VuZCB0aGUgbWFza2VkIHN0YXIgdG8gbG9nIHlvdXIgZGlzY292ZXJpZXMhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNzdGFnZTMtY29udHJvbHMnLFxuICB9LFxuICBtaXNzaW9uMl9hc3RpZzoge1xuICAgIGlkOiAnbWlzc2lvbjJfYXN0aWcnLFxuICAgIGJhZGdlOiAnTkVXIFNZU1RFTSBcdTIwMjIgSElHSEVSLU9SREVSIE9QVElDUycsXG4gICAgdGl0bGU6ICdIUiA4Nzk5ICYgQXN0aWdtYXRpc20gQ29ycmVjdGlvbicsXG4gICAgYm9keTogJ0hSIDg3OTkgaXMgYSByZWFsIHN0YXIgc3lzdGVtIHdoZXJlIGFzdHJvbm9tZXJzIGRpcmVjdGx5IHBob3RvZ3JhcGhlZCBmb3VyIGdpYW50IHBsYW5ldHMhIEF0IHRoaXMgZGlzdGFuY2UsIHdlIG11c3QgYWxzbyBjYW5jZWwgXCJBc3RpZ21hdGlzbVwiXHUyMDE0YSBzYWRkbGUtc2hhcGVkIGxpZ2h0IHJpcHBsZSB0aGF0IHN0cmV0Y2hlcyBzcGVja2xlcyBpbnRvIG92YWxzLicsXG4gICAgYW5hbG9neTogJ0l0XHUyMDE5cyBqdXN0IGxpa2UgaG93IGV5ZWdsYXNzZXMgY29ycmVjdCBhc3RpZ21hdGlzbSBpbiBodW1hbiBleWVzLCBleGNlcHQgb3VyIG1pcnJvciBhZGp1c3RzIGluIG5hbm9tZXRlcnMhJyxcbiAgICB0aXA6ICdXYXRjaCB0aGUgV2F2ZWZyb250IE9zY2lsbG9zY29wZSBhbmQgdHVuZSBhbGwgNCBtaXJyb3IgbW9kZXMgdG8gY2FsbSB0aGUgc3BlY2tsZXMuJyxcbiAgfSxcbiAgbWlzc2lvbjNfY29tYToge1xuICAgIGlkOiAnbWlzc2lvbjNfY29tYScsXG4gICAgYmFkZ2U6ICdERUVQIFNVUlZFWSBcdTIwMjIgMTBcdTIwN0JcdTAwQjlcdTIwNzAgQ09OVFJBU1QnLFxuICAgIHRpdGxlOiAnSHVudGluZyBhIFBhbGUgQmx1ZSBEb3QnLFxuICAgIGJvZHk6ICdUbyBwaG90b2dyYXBoIGFuIEVhcnRoLWFuYWxvZyBwbGFuZXQsIHdlIG5lZWQgMTBcdTIwN0JcdTAwQjlcdTIwNzAgY29udHJhc3RcdTIwMTRibG9ja2luZyAxMCBiaWxsaW9uIHBob3RvbnMgZm9yIGV2ZXJ5IDEgcGxhbmV0IHBob3RvbiEgV2F0Y2ggb3V0IGZvciBcIkNvbWFcIiBmbGFyZSBpbiB0aGUgbWlycm9yIGFuZCBnZW50bGUgb3JiaXRhbCBkcmlmdCBvbiB0aGUgNTAsMDAwIGttIFN0YXJzaGFkZS4nLFxuICAgIGFuYWxvZ3k6ICdIb2xkaW5nIGEgZ2lhbnQgc3BhY2VjcmFmdCBhbGlnbmVkIHdpdGhpbiAxIG1ldGVyIGZyb20gNTAsMDAwIGttIGF3YXkgaXMgbGlrZSBhbGlnbmluZyB0d28gY29pbnMgYWNyb3NzIGFuIGVudGlyZSBjb250aW5lbnQhJyxcbiAgICB0aXA6ICdVc2UgZmluZSB0aHJ1c3RlcnMgdG8ga2VlcCB0aGUgU3RhcnNoYWRlIGNlbnRlcmVkIHdpdGhpbiAxLjUgbSBiZWZvcmUgdHJpZ2dlcmluZyB0aGUgY2FtZXJhIGV4cG9zdXJlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfSVRFTVM6IEdsb3NzYXJ5SXRlbVtdID0gW1xuICB7XG4gICAgdGVybTogJ0FkYXB0aXZlIE9wdGljcyAoQU8pJyxcbiAgICBwbGFpbkRlZjogJ0Egc21hcnQgbWlycm9yIHN5c3RlbSB0aGF0IG1lYXN1cmVzIGluY29taW5nIHdhcnBlZCBzdGFybGlnaHQgYW5kIGJlbmRzIGEgZmxleGlibGUgbWlycm9yIGh1bmRyZWRzIG9mIHRpbWVzIHBlciBzZWNvbmQgdG8gY2FuY2VsIHRoZSBibHVyLicsXG4gICAgcmVhbFdvcmxkOiAnVXNlZCBvbiBnaWFudCB0ZWxlc2NvcGVzIGxpa2UgS2VjayBhbmQgVkxUIHRvIHRha2UgY3Jpc3AgcGhvdG9zIHRocm91Z2ggRWFydGhcdTIwMTlzIHR1cmJ1bGVudCBhdG1vc3BoZXJlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRGVmb3JtYWJsZSBNaXJyb3InLFxuICAgIHVuaXQ6ICdubSAobmFub21ldGVycyknLFxuICAgIHBsYWluRGVmOiAnQSB0aGluLCBmbGV4aWJsZSBtaXJyb3IgYmFja2VkIGJ5IHRpbnkgbW90b3JpemVkIHBpbnMgKGFjdHVhdG9ycykgdGhhdCBwdXNoIGFuZCBwdWxsIHRoZSBzdXJmYWNlIGJ5IGJpbGxpb250aHMgb2YgYSBtZXRlci4nLFxuICAgIHJlYWxXb3JsZDogJ1NwYWNlIHRlbGVzY29wZXMgbGlrZSBOQVNBXHUyMDE5cyBOYW5jeSBHcmFjZSBSb21hbiBUZWxlc2NvcGUgdXNlIHRob3VzYW5kcyBvZiB0aW55IGFjdHVhdG9ycyB0byBjYXJ2ZSBhIFwiZGFyayBob2xlXCIgYXJvdW5kIGEgc3Rhci4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1dhdmVmcm9udCBFcnJvciAmIFN0cmVobCBSYXRpbycsXG4gICAgdW5pdDogJ25tIC8gJScsXG4gICAgcGxhaW5EZWY6ICdXYXZlZnJvbnQgRXJyb3IgbWVhc3VyZXMgaG93IGJ1bXB5IHRoZSBpbmNvbWluZyBsaWdodCB3YXZlIGlzIChsb3dlciBpcyBiZXR0ZXIpLiBTdHJlaGwgUmF0aW8gKDBcdTIwMTMxMDAlKSB0ZWxscyBob3cgY2xvc2UgeW91ciBpbWFnZSBpcyB0byBvcHRpY2FsIHBlcmZlY3Rpb24uJyxcbiAgICByZWFsV29ybGQ6ICdIaWdoLWNvbnRyYXN0IGV4b3BsYW5ldCBjYW1lcmFzIGFpbSBmb3IgPCAzMCBubSB3YXZlZnJvbnQgZXJyb3IgYW5kID4gOTAlIFN0cmVobCByYXRpby4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1NwZWNrbGVzJyxcbiAgICBwbGFpbkRlZjogJ1R3aW5rbGluZyBicmlnaHQgc3BvdHMgYXJvdW5kIGEgc3RhciBjYXVzZWQgYnkgdGlueSBsaWdodC13YXZlIHJpcHBsZXMuIFRoZXkgbG9vayBmcnVzdHJhdGluZ2x5IHNpbWlsYXIgdG8gcGxhbmV0cyB1bnRpbCB5b3UgY2FuY2VsIHRoZW0hJyxcbiAgICByZWFsV29ybGQ6ICdPcHRpY2FsIGVuZ2luZWVycyB1c2Ugd2F2ZWZyb250IHNlbnNvcnMgYW5kIGxvbmcgZXhwb3N1cmVzIHRvIHNlcGFyYXRlIHJlYWwgb3JiaXRpbmcgcGxhbmV0cyBmcm9tIHNoaW1tZXJpbmcgc3BlY2tsZXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDb3JvbmFncmFwaCBNYXNrJyxcbiAgICBwbGFpbkRlZjogJ0EgdGlueSBkYXJrIGRpc2MgYW5kIHJpbmcgKEx5b3Qgc3RvcCkgcGxhY2VkIGluc2lkZSBhIHRlbGVzY29wZSB0byBibG9jayB0aGUgY2VudHJhbCBjb3JlIG9mIGEgc3Rhclx1MjAxOXMgbGlnaHRcdTIwMTRsaWtlIGhvbGRpbmcgeW91ciB0aHVtYiB1cCB0byBibG9jayB0aGUgU3VuLicsXG4gICAgcmVhbFdvcmxkOiAnT3JpZ2luYWxseSBpbnZlbnRlZCB0byBzdHVkeSB0aGUgU3VuXHUyMDE5cyBvdXRlciBjb3JvbmEgd2l0aG91dCB3YWl0aW5nIGZvciBhIHNvbGFyIGVjbGlwc2UuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdQZXRhbC1TaGFwZWQgU3RhcnNoYWRlJyxcbiAgICB1bml0OiAnNTAsMDAwIGttIHNlcGFyYXRpb24nLFxuICAgIHBsYWluRGVmOiAnQSBodWdlIHN1bmZsb3dlci1zaGFwZWQgc3BhY2VjcmFmdCBmbHlpbmcgdGVucyBvZiB0aG91c2FuZHMgb2Yga2lsb21ldGVycyBpbiBmcm9udCBvZiBhIHNwYWNlIHRlbGVzY29wZSB0byBjYXN0IGFuIHVsdHJhLWRhcmsgc2hhZG93IG92ZXIgYSBzdGFyLicsXG4gICAgcmVhbFdvcmxkOiAnSXRzIHByZWNpc2lvbi1jdXJ2ZWQgcGV0YWxzIGNvbnRyb2wgZGlmZnJhY3Rpb24gc28gbGlnaHQgd2F2ZXMgY2FuY2VsIG91dCBpbnN0ZWFkIG9mIHNwaWxsaW5nIGludG8gdGhlIHNoYWRvdy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0NvbnRyYXN0IFJhdGlvICgxMFx1MjA3Qlx1MDBCOVx1MjA3MCknLFxuICAgIHVuaXQ6ICcxMFx1MjA3Qlx1MjA3NCB0byAxMFx1MjA3Qlx1MDBCOVx1MjA3MCcsXG4gICAgcGxhaW5EZWY6ICdIb3cgbXVjaCBkaW1tZXIgYSBwbGFuZXQgaXMgY29tcGFyZWQgdG8gaXRzIGhvc3Qgc3Rhci4gMTBcdTIwN0JcdTAwQjlcdTIwNzAgbWVhbnMgdGhlIHBsYW5ldCBpcyAxMCBiaWxsaW9uIHRpbWVzIGZhaW50ZXIgdGhhbiBpdHMgc3RhciEnLFxuICAgIHJlYWxXb3JsZDogJ1lvdW5nIGdhcyBnaWFudHMgbGlrZSBIUiA4Nzk5IGFyZSBhcm91bmQgMTBcdTIwN0JcdTIwNzUgdG8gMTBcdTIwN0JcdTIwNzYsIHdoaWxlIGFuIEVhcnRoLWxpa2UgUGFsZSBCbHVlIERvdCByZXF1aXJlcyAxMFx1MjA3Qlx1MDBCOVx1MjA3MC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0hhYml0YWJsZSBab25lJyxcbiAgICB1bml0OiAnQVUgKEFzdHJvbm9taWNhbCBVbml0cyknLFxuICAgIHBsYWluRGVmOiAnVGhlIFwianVzdCByaWdodFwiIGRpc3RhbmNlIGJhbmQgYXJvdW5kIGEgc3RhciB3aGVyZSBhIHJvY2t5IHBsYW5ldCBjb3VsZCBoYXZlIGxpcXVpZCB3YXRlciBvbiBpdHMgc3VyZmFjZVx1MjAxNG5vdCB0b28gaG90IGFuZCBub3QgdG9vIGZyb3plbi4nLFxuICAgIHJlYWxXb3JsZDogJ0VhcnRoIG9yYml0cyBhdCAxLjAgQVUgKDE1MCBtaWxsaW9uIGttKSBmcm9tIHRoZSBTdW4sIHJpZ2h0IGluIHRoZSBoZWFydCBvZiB0aGUgU3VuXHUyMDE5cyBoYWJpdGFibGUgem9uZS4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBNSVNTSU9OUywgV0laQVJEX0NBUkRTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IEV4b3BsYW5ldERlZiwgTWlzc2lvbkRlZiwgT3B0aWNhbFN0YWdlLCBTYXZlRGF0YSwgU2ltdWxhdGlvblN0YXRlLCBXYXZlZnJvbnRNb2RlS2V5IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIHRvdGFsRGlzY292ZXJpZXM6IDAsXG4gIGJlc3RDb250cmFzdEV4cDogNC4wLFxuICB0dXRvcmlhbHNFbmFibGVkOiB0cnVlLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBBTExfTU9ERVM6IFdhdmVmcm9udE1vZGVLZXlbXSA9IFsndGlwJywgJ3RpbHQnLCAnZm9jdXMnLCAnYXN0aWcnLCAnY29tYSddO1xuXG5mdW5jdGlvbiBjcmVhdGVTZWVkZWRUYXJnZXRzKG1pc3Npb25JbmRleDogbnVtYmVyKTogUmVjb3JkPFdhdmVmcm9udE1vZGVLZXksIG51bWJlcj4ge1xuICAvLyBEZXRlcm1pbmlzdGljIG5vbi16ZXJvIGluaXRpYWwgYWJlcnJhdGlvbnMgc28gZWFjaCBtaXNzaW9uIGZlZWxzIGRpc3RpbmN0IGFuZCBpbW1lZGlhdGVseSBwbGF5YWJsZVxuICBjb25zdCBwcmVzZXRzOiBSZWNvcmQ8V2F2ZWZyb250TW9kZUtleSwgbnVtYmVyPltdID0gW1xuICAgIHsgdGlwOiAwLjYyLCB0aWx0OiAtMC40OCwgZm9jdXM6IDAuNTYsIGFzdGlnOiAwLCBjb21hOiAwIH0sXG4gICAgeyB0aXA6IC0wLjU4LCB0aWx0OiAwLjY0LCBmb2N1czogLTAuNTIsIGFzdGlnOiAwLjY2LCBjb21hOiAwIH0sXG4gICAgeyB0aXA6IDAuNjgsIHRpbHQ6IC0wLjYyLCBmb2N1czogMC41OCwgYXN0aWc6IC0wLjY0LCBjb21hOiAwLjU0IH0sXG4gIF07XG4gIHJldHVybiB7IC4uLnByZXNldHNbbWlzc2lvbkluZGV4ICUgcHJlc2V0cy5sZW5ndGhdIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoc2F2ZTogU2F2ZURhdGEpOiBTaW11bGF0aW9uU3RhdGUge1xuICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbMF07XG4gIGNvbnN0IHN0YXRlOiBTaW11bGF0aW9uU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIG1pc3Npb25JbmRleDogMCxcbiAgICBzdGFnZTogMSxcbiAgICB0aW1lOiAwLFxuICAgIHNjb3JlOiAwLFxuICAgIHRhcmdldE1vZGVzOiBjcmVhdGVTZWVkZWRUYXJnZXRzKDApLFxuICAgIG1pcnJvck1vZGVzOiB7IHRpcDogMCwgdGlsdDogMCwgZm9jdXM6IDAsIGFzdGlnOiAwLCBjb21hOiAwIH0sXG4gICAgd2F2ZWZyb250RXJyb3JObTogMzIwLFxuICAgIHN0cmVobFJhdGlvOiAwLjEyLFxuICAgIGFvTG9ja2VkOiBmYWxzZSxcbiAgICBjb3JvbmFncmFwaERlcGxveWVkOiBmYWxzZSxcbiAgICBzdGFyc2hhZGVEZXBsb3llZDogZmFsc2UsXG4gICAgc3RhcnNoYWRlWDogNjgsXG4gICAgc3RhcnNoYWRlWTogLTQ2LFxuICAgIHN0YXJzaGFkZVZ4OiAwLFxuICAgIHN0YXJzaGFkZVZ5OiAwLFxuICAgIGFsaWdubWVudE9mZnNldE06IDgyLFxuICAgIGNvbnRyYXN0RXhwOiA0LjAsXG4gICAgc3RhcnNoYWRlTG9ja2VkOiBmYWxzZSxcbiAgICBpc0V4cG9zaW5nOiBmYWxzZSxcbiAgICBleHBvc3VyZVByb2dyZXNzOiAwLFxuICAgIGV4cG9zdXJlQ29tcGxldGU6IGZhbHNlLFxuICAgIHBsYW5ldHM6IGNsb25lUGxhbmV0cyhtaXNzaW9uKSxcbiAgICBkaXNjb3ZlcmVkQ291bnQ6IDAsXG4gICAgc2VsZWN0ZWRQbGFuZXRJZDogbnVsbCxcbiAgICB0dXRvcmlhbHNFbmFibGVkOiBzYXZlLnR1dG9yaWFsc0VuYWJsZWQsXG4gICAgc2VlbldpemFyZHM6IFtdLFxuICAgIGFjdGl2ZVdpemFyZDogbnVsbCxcbiAgICBnbG9zc2FyeU9wZW46IGZhbHNlLFxuICAgIG11dGVkOiBzYXZlLm11dGVkLFxuICAgIGNvbXBsZXRlZE1pc3Npb25zOiBbLi4uc2F2ZS5jb21wbGV0ZWRNaXNzaW9uc10sXG4gICAgdG90YWxEaXNjb3Zlcmllczogc2F2ZS50b3RhbERpc2NvdmVyaWVzLFxuICAgIGJlc3RDb250cmFzdEV4cDogc2F2ZS5iZXN0Q29udHJhc3RFeHAsXG4gIH07XG4gIHJlY29tcHV0ZU9wdGljcyhzdGF0ZSk7XG4gIHJldHVybiBzdGF0ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsb25lUGxhbmV0cyhtaXNzaW9uOiBNaXNzaW9uRGVmKTogRXhvcGxhbmV0RGVmW10ge1xuICByZXR1cm4gbWlzc2lvbi5wbGFuZXRzLm1hcCgocCkgPT4gKHsgLi4ucCwgZGlzY292ZXJlZDogZmFsc2UgfSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbG9hZE1pc3Npb25JbnRvU3RhdGUoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSwgbWlzc2lvbkluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIG1pc3Npb25JbmRleCkpO1xuICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbY2xhbXBlZF07XG4gIHN0YXRlLm1pc3Npb25JbmRleCA9IGNsYW1wZWQ7XG4gIHN0YXRlLnN0YWdlID0gMTtcbiAgc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICBzdGF0ZS50YXJnZXRNb2RlcyA9IGNyZWF0ZVNlZWRlZFRhcmdldHMoY2xhbXBlZCk7XG4gIHN0YXRlLm1pcnJvck1vZGVzID0geyB0aXA6IDAsIHRpbHQ6IDAsIGZvY3VzOiAwLCBhc3RpZzogMCwgY29tYTogMCB9O1xuICBzdGF0ZS5hb0xvY2tlZCA9IGZhbHNlO1xuICBzdGF0ZS5jb3JvbmFncmFwaERlcGxveWVkID0gZmFsc2U7XG4gIHN0YXRlLnN0YXJzaGFkZURlcGxveWVkID0gZmFsc2U7XG4gIHN0YXRlLnN0YXJzaGFkZVggPSBjbGFtcGVkID09PSAwID8gNjQgOiBjbGFtcGVkID09PSAxID8gLTcyIDogNzg7XG4gIHN0YXRlLnN0YXJzaGFkZVkgPSBjbGFtcGVkID09PSAwID8gLTQ0IDogY2xhbXBlZCA9PT0gMSA/IDUyIDogLTYyO1xuICBzdGF0ZS5zdGFyc2hhZGVWeCA9IDA7XG4gIHN0YXRlLnN0YXJzaGFkZVZ5ID0gMDtcbiAgc3RhdGUuc3RhcnNoYWRlTG9ja2VkID0gZmFsc2U7XG4gIHN0YXRlLmlzRXhwb3NpbmcgPSBmYWxzZTtcbiAgc3RhdGUuZXhwb3N1cmVQcm9ncmVzcyA9IDA7XG4gIHN0YXRlLmV4cG9zdXJlQ29tcGxldGUgPSBmYWxzZTtcbiAgc3RhdGUucGxhbmV0cyA9IGNsb25lUGxhbmV0cyhtaXNzaW9uKTtcbiAgc3RhdGUuZGlzY292ZXJlZENvdW50ID0gMDtcbiAgc3RhdGUuc2VsZWN0ZWRQbGFuZXRJZCA9IG51bGw7XG4gIHJlY29tcHV0ZU9wdGljcyhzdGF0ZSk7XG5cbiAgLy8gVHJpZ2dlciBhcHByb3ByaWF0ZSBlZHVjYXRpb25hbCB3aXphcmQgaWYgdHV0b3JpYWxzIGFyZSBlbmFibGVkXG4gIGlmIChzdGF0ZS50dXRvcmlhbHNFbmFibGVkKSB7XG4gICAgaWYgKGNsYW1wZWQgPT09IDAgJiYgIXN0YXRlLnNlZW5XaXphcmRzLmluY2x1ZGVzKCdpbnRyb193ZWxjb21lJykpIHtcbiAgICAgIHRyaWdnZXJXaXphcmQoc3RhdGUsICdpbnRyb193ZWxjb21lJyk7XG4gICAgfSBlbHNlIGlmIChjbGFtcGVkID09PSAxICYmICFzdGF0ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcygnbWlzc2lvbjJfYXN0aWcnKSkge1xuICAgICAgdHJpZ2dlcldpemFyZChzdGF0ZSwgJ21pc3Npb24yX2FzdGlnJyk7XG4gICAgfSBlbHNlIGlmIChjbGFtcGVkID09PSAyICYmICFzdGF0ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcygnbWlzc2lvbjNfY29tYScpKSB7XG4gICAgICB0cmlnZ2VyV2l6YXJkKHN0YXRlLCAnbWlzc2lvbjNfY29tYScpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlcldpemFyZChzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCB3aXphcmRJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGlmICghc3RhdGUudHV0b3JpYWxzRW5hYmxlZCkgcmV0dXJuIGZhbHNlO1xuICBpZiAoc3RhdGUuc2VlbldpemFyZHMuaW5jbHVkZXMod2l6YXJkSWQpKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGNhcmQgPSBXSVpBUkRfQ0FSRFNbd2l6YXJkSWRdO1xuICBpZiAoIWNhcmQpIHJldHVybiBmYWxzZTtcbiAgc3RhdGUuc2VlbldpemFyZHMucHVzaCh3aXphcmRJZCk7XG4gIHN0YXRlLmFjdGl2ZVdpemFyZCA9IGNhcmQ7XG4gIHJldHVybiB0cnVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGlzbWlzc0FjdGl2ZVdpemFyZChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gIGNvbnN0IHByZXZJZCA9IHN0YXRlLmFjdGl2ZVdpemFyZD8uaWQ7XG4gIHN0YXRlLmFjdGl2ZVdpemFyZCA9IG51bGw7XG4gIC8vIENoYWluIGludHJvX3dlbGNvbWUgZGlyZWN0bHkgdG8gc3RhZ2UxX2FvIG9uIGZpcnN0IHJ1blxuICBpZiAocHJldklkID09PSAnaW50cm9fd2VsY29tZScgJiYgc3RhdGUuc3RhZ2UgPT09IDEgJiYgc3RhdGUudHV0b3JpYWxzRW5hYmxlZCkge1xuICAgIHRyaWdnZXJXaXphcmQoc3RhdGUsICdzdGFnZTFfYW8nKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QWN0aXZlTWlzc2lvbihzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogTWlzc2lvbkRlZiB7XG4gIHJldHVybiBNSVNTSU9OU1tzdGF0ZS5taXNzaW9uSW5kZXhdID8/IE1JU1NJT05TWzBdO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyBhIG5vcm1hbGl6ZWQgMkQgWmVybmlrZS1saWtlIHdhdmVmcm9udCBzdXJmYWNlIGF0IChueCwgbnkpIGluIFstMSwgMV1cbiAqIGZvciBhIGdpdmVuIHNldCBvZiBtb2RhbCBjb2VmZmljaWVudHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVN1cmZhY2VIZWlnaHQoXG4gIG1vZGVzOiBSZWNvcmQ8V2F2ZWZyb250TW9kZUtleSwgbnVtYmVyPixcbiAgbng6IG51bWJlcixcbiAgbnk6IG51bWJlclxuKTogbnVtYmVyIHtcbiAgY29uc3QgcjIgPSBueCAqIG54ICsgbnkgKiBueTtcbiAgY29uc3QgdGlwID0gbW9kZXMudGlwICogbng7XG4gIGNvbnN0IHRpbHQgPSBtb2Rlcy50aWx0ICogbnk7XG4gIGNvbnN0IGZvY3VzID0gbW9kZXMuZm9jdXMgKiAoMiAqIHIyIC0gMSkgKiAwLjcyO1xuICBjb25zdCBhc3RpZyA9IG1vZGVzLmFzdGlnICogKG54ICogbnggLSBueSAqIG55KSAqIDAuNzg7XG4gIGNvbnN0IGNvbWEgPSBtb2Rlcy5jb21hICogKDMgKiByMiAtIDIpICogbnggKiAwLjU1O1xuICByZXR1cm4gdGlwICsgdGlsdCArIGZvY3VzICsgYXN0aWcgKyBjb21hO1xufVxuXG4vKipcbiAqIE1hcHMgYSBjbGljay9kcmFnIG9uIHRoZSA1eDUgZGVmb3JtYWJsZSBtaXJyb3IgYWN0dWF0b3IgZ3JpZCAobngsIG55IGluIFstMSwxXSlcbiAqIGludG8gYW4gaW50dWl0aXZlIGNvcnJlY3Rpb24gbnVkZ2Ugb24gdGhlIGFjdGl2ZSBaZXJuaWtlIG1vZGVzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlNaXJyb3JHcmlkTnVkZ2UoXG4gIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsXG4gIG54OiBudW1iZXIsXG4gIG55OiBudW1iZXIsXG4gIGRlbHRhU3RyZW5ndGg6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IG1pc3Npb24gPSBnZXRBY3RpdmVNaXNzaW9uKHN0YXRlKTtcbiAgY29uc3QgcjIgPSBueCAqIG54ICsgbnkgKiBueTtcbiAgLy8gRGV0ZXJtaW5lIHJlc2lkdWFsIHNpZ24gYXQgdGhpcyBhY3R1YXRvciBwb2ludCBzbyBjbGlja2luZyBwdWxscyBpdCB0b3dhcmQgZmxhdCFcbiAgY29uc3QgdGFyZ2V0SCA9IGV2YWx1YXRlU3VyZmFjZUhlaWdodChzdGF0ZS50YXJnZXRNb2RlcywgbngsIG55KTtcbiAgY29uc3QgbWlycm9ySCA9IGV2YWx1YXRlU3VyZmFjZUhlaWdodChzdGF0ZS5taXJyb3JNb2RlcywgbngsIG55KTtcbiAgY29uc3QgcmVzaWR1YWwgPSB0YXJnZXRIIC0gbWlycm9ySDtcbiAgY29uc3QgZGlyID0gTWF0aC5zaWduKHJlc2lkdWFsKSB8fCAxO1xuICBjb25zdCBzdGVwID0gTWF0aC5taW4oTWF0aC5hYnMocmVzaWR1YWwpLCBkZWx0YVN0cmVuZ3RoKSAqIGRpcjtcblxuICBpZiAobWlzc2lvbi5hY3RpdmVNb2Rlcy5pbmNsdWRlcygndGlwJykpIHtcbiAgICBzdGF0ZS5taXJyb3JNb2Rlcy50aXAgPSBjbGFtcChzdGF0ZS5taXJyb3JNb2Rlcy50aXAgKyBzdGVwICogbnggKiAwLjc1LCAtMSwgMSk7XG4gIH1cbiAgaWYgKG1pc3Npb24uYWN0aXZlTW9kZXMuaW5jbHVkZXMoJ3RpbHQnKSkge1xuICAgIHN0YXRlLm1pcnJvck1vZGVzLnRpbHQgPSBjbGFtcChzdGF0ZS5taXJyb3JNb2Rlcy50aWx0ICsgc3RlcCAqIG55ICogMC43NSwgLTEsIDEpO1xuICB9XG4gIGlmIChtaXNzaW9uLmFjdGl2ZU1vZGVzLmluY2x1ZGVzKCdmb2N1cycpKSB7XG4gICAgc3RhdGUubWlycm9yTW9kZXMuZm9jdXMgPSBjbGFtcChzdGF0ZS5taXJyb3JNb2Rlcy5mb2N1cyArIHN0ZXAgKiAoMiAqIHIyIC0gMSkgKiAwLjYsIC0xLCAxKTtcbiAgfVxuICBpZiAobWlzc2lvbi5hY3RpdmVNb2Rlcy5pbmNsdWRlcygnYXN0aWcnKSkge1xuICAgIHN0YXRlLm1pcnJvck1vZGVzLmFzdGlnID0gY2xhbXAoc3RhdGUubWlycm9yTW9kZXMuYXN0aWcgKyBzdGVwICogKG54ICogbnggLSBueSAqIG55KSAqIDAuNjUsIC0xLCAxKTtcbiAgfVxuICBpZiAobWlzc2lvbi5hY3RpdmVNb2Rlcy5pbmNsdWRlcygnY29tYScpKSB7XG4gICAgc3RhdGUubWlycm9yTW9kZXMuY29tYSA9IGNsYW1wKHN0YXRlLm1pcnJvck1vZGVzLmNvbWEgKyBzdGVwICogKDMgKiByMiAtIDIpICogbnggKiAwLjU1LCAtMSwgMSk7XG4gIH1cbiAgcmVjb21wdXRlT3B0aWNzKHN0YXRlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlY29tcHV0ZU9wdGljcyhzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gIGNvbnN0IG1pc3Npb24gPSBnZXRBY3RpdmVNaXNzaW9uKHN0YXRlKTtcblxuICAvLyBTdWJ0bGUgZHluYW1pYyB0dXJidWxlbmNlIHJpcHBsZSBhcm91bmQgdGFyZ2V0IG1vZGVzIChzbWFsbGVyIHdoZW4gQU8gaXMgbG9ja2VkKVxuICBjb25zdCB0dXJiU2NhbGUgPSBzdGF0ZS5hb0xvY2tlZCA/IDAuMDE1IDogbWlzc2lvbi50dXJidWxlbmNlU3RyZW5ndGggKiAwLjA4O1xuICBsZXQgc3VtU3EgPSAwO1xuICBsZXQgYWN0aXZlQ291bnQgPSAwO1xuXG4gIGZvciAoY29uc3Qga2V5IG9mIEFMTF9NT0RFUykge1xuICAgIGlmICghbWlzc2lvbi5hY3RpdmVNb2Rlcy5pbmNsdWRlcyhrZXkpKSBjb250aW51ZTtcbiAgICBhY3RpdmVDb3VudCsrO1xuICAgIGNvbnN0IHdvYmJsZSA9XG4gICAgICBNYXRoLnNpbihzdGF0ZS50aW1lICogKDEuNyArIGFjdGl2ZUNvdW50ICogMC41MykgKyBhY3RpdmVDb3VudCAqIDEuOSkgKiB0dXJiU2NhbGU7XG4gICAgY29uc3QgZGlmZiA9IHN0YXRlLnRhcmdldE1vZGVzW2tleV0gKyB3b2JibGUgLSBzdGF0ZS5taXJyb3JNb2Rlc1trZXldO1xuICAgIHN1bVNxICs9IGRpZmYgKiBkaWZmO1xuICB9XG5cbiAgY29uc3Qgcm1zTm9ybWFsaXplZCA9IGFjdGl2ZUNvdW50ID4gMCA/IE1hdGguc3FydChzdW1TcSAvIGFjdGl2ZUNvdW50KSA6IDA7XG4gIC8vIFNjYWxlIHRvIHJlYWxpc3RpYyBuYW5vbWV0ZXJzICgwLi40NTAgbm0pXG4gIHN0YXRlLndhdmVmcm9udEVycm9yTm0gPSBNYXRoLnJvdW5kKGNsYW1wKHJtc05vcm1hbGl6ZWQgKiAzODAsIDQsIDQ4MCkgKiAxMCkgLyAxMDtcblxuICAvLyBNYXJcdTAwRTljaGFsIGFwcHJveGltYXRpb24gZm9yIFN0cmVobCBSYXRpbyBhdCBsYW1iZGEgPSA1NTBubVxuICBjb25zdCBwaGFzZVJhZCA9ICgyICogTWF0aC5QSSAqIHN0YXRlLndhdmVmcm9udEVycm9yTm0pIC8gNTUwO1xuICBzdGF0ZS5zdHJlaGxSYXRpbyA9IGNsYW1wKE1hdGguZXhwKC0ocGhhc2VSYWQgKiBwaGFzZVJhZCkgKiAwLjQyKSwgMC4wNCwgMC45OSk7XG5cbiAgLy8gU3RhcnNoYWRlIGFsaWdubWVudCBvZmZzZXQgKGluIG1ldGVycyBhdCA1MCwwMDAga20gc2VwYXJhdGlvbilcbiAgc3RhdGUuYWxpZ25tZW50T2Zmc2V0TSA9XG4gICAgTWF0aC5yb3VuZChNYXRoLmh5cG90KHN0YXRlLnN0YXJzaGFkZVgsIHN0YXRlLnN0YXJzaGFkZVkpICogMTApIC8gMTA7XG5cbiAgLy8gQ29tcHV0ZSBDb250cmFzdCBSYXRpbyBleHBvbmVudCAoMTBeLWNvbnRyYXN0RXhwKTpcbiAgLy8gQmFzZWxpbmUgbmFrZWQgdGVsZXNjb3BlIH4gMTBeLTMuNlxuICAvLyBBZGFwdGl2ZSBPcHRpY3MgYWRkcyB1cCB0byArMi4yIG9yZGVycyBvZiBtYWduaXR1ZGUgKHRvIH4xMF4tNS44KVxuICBsZXQgZXhwID0gMy42ICsgc3RhdGUuc3RyZWhsUmF0aW8gKiAyLjI7XG5cbiAgLy8gSW50ZXJuYWwgQ29yb25hZ3JhcGggTWFzayBhZGRzICsxLjUgb3JkZXJzIHdoZW4gQU8gaXMgZGVjZW50XG4gIGlmIChzdGF0ZS5jb3JvbmFncmFwaERlcGxveWVkKSB7XG4gICAgZXhwICs9IDAuNiArIHN0YXRlLnN0cmVobFJhdGlvICogMC45NTtcbiAgfVxuXG4gIC8vIEZvcm1hdGlvbi1GbHlpbmcgUGV0YWwgU3RhcnNoYWRlIGFkZHMgdXAgdG8gKzMuMCBvcmRlcnMgd2hlbiBhbGlnbmVkIHdpdGhpbiB+MiBtZXRlcnMhXG4gIGlmIChzdGF0ZS5zdGFyc2hhZGVEZXBsb3llZCkge1xuICAgIC8vIEdhdXNzaWFuIHNoYWRvdyBwcm9maWxlIG9mIHRoZSA1MCwwMDAga20gU3RhcnNoYWRlIHVtYnJhXG4gICAgY29uc3QgYWxpZ25GYWN0b3IgPSBNYXRoLmV4cCgtTWF0aC5wb3coc3RhdGUuYWxpZ25tZW50T2Zmc2V0TSAvIDE4LCAxLjY1KSk7XG4gICAgY29uc3QgdWx0cmFGaW5lQm9udXMgPSBzdGF0ZS5hbGlnbm1lbnRPZmZzZXRNIDwgMy41ID8gKDEgLSBzdGF0ZS5hbGlnbm1lbnRPZmZzZXRNIC8gMy41KSAqIDAuNTUgOiAwO1xuICAgIGV4cCArPSBhbGlnbkZhY3RvciAqIDIuNTUgKyB1bHRyYUZpbmVCb251cztcbiAgfVxuXG4gIHN0YXRlLmNvbnRyYXN0RXhwID0gTWF0aC5yb3VuZChjbGFtcChleHAsIDMuNiwgMTAuMjUpICogMTAwKSAvIDEwMDtcbiAgaWYgKHN0YXRlLmNvbnRyYXN0RXhwID4gc3RhdGUuYmVzdENvbnRyYXN0RXhwKSB7XG4gICAgc3RhdGUuYmVzdENvbnRyYXN0RXhwID0gc3RhdGUuY29udHJhc3RFeHA7XG4gIH1cblxuICAvLyBTdGFnZSBsb2NrIGNoZWNrc1xuICBzdGF0ZS5hb0xvY2tlZCA9IHN0YXRlLndhdmVmcm9udEVycm9yTm0gPD0gbWlzc2lvbi50YXJnZXRXYXZlZnJvbnRObTtcbiAgc3RhdGUuc3RhcnNoYWRlTG9ja2VkID1cbiAgICBzdGF0ZS5jb3JvbmFncmFwaERlcGxveWVkICYmXG4gICAgc3RhdGUuc3RhcnNoYWRlRGVwbG95ZWQgJiZcbiAgICBzdGF0ZS5jb250cmFzdEV4cCA+PSBtaXNzaW9uLnRhcmdldENvbnRyYXN0RXhwICYmXG4gICAgc3RhdGUuYWxpZ25tZW50T2Zmc2V0TSA8PSAzLjU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwU2ltdWxhdGlvbihcbiAgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSxcbiAgZHQ6IG51bWJlcixcbiAgdGhydXN0ZXJJbnB1dDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9XG4pOiB7XG4gIGV4cG9zdXJlSnVzdEZpbmlzaGVkOiBib29sZWFuO1xuICBzdGFnZUF1dG9BZHZhbmNlZDogT3B0aWNhbFN0YWdlIHwgbnVsbDtcbn0ge1xuICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMSk7XG4gIHN0YXRlLnRpbWUgKz0gc2FmZUR0O1xuXG4gIGxldCBleHBvc3VyZUp1c3RGaW5pc2hlZCA9IGZhbHNlO1xuICBsZXQgc3RhZ2VBdXRvQWR2YW5jZWQ6IE9wdGljYWxTdGFnZSB8IG51bGwgPSBudWxsO1xuXG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgIHJlY29tcHV0ZU9wdGljcyhzdGF0ZSk7XG4gICAgcmV0dXJuIHsgZXhwb3N1cmVKdXN0RmluaXNoZWQsIHN0YWdlQXV0b0FkdmFuY2VkIH07XG4gIH1cblxuICBjb25zdCBtaXNzaW9uID0gZ2V0QWN0aXZlTWlzc2lvbihzdGF0ZSk7XG5cbiAgLy8gT3JiaXQgcGxhbmV0cyBzbW9vdGhseVxuICBmb3IgKGNvbnN0IHAgb2Ygc3RhdGUucGxhbmV0cykge1xuICAgIHAuYW5nbGVSYWQgPSAocC5hbmdsZVJhZCArIHAuYW5ndWxhclNwZWVkICogc2FmZUR0KSAlIChNYXRoLlBJICogMik7XG4gIH1cblxuICAvLyBTdGFnZSAyIFN0YXJzaGFkZSB0aHJ1c3RlciBwaHlzaWNzICsgZ2VudGxlIG9yYml0YWwgZHJpZnRcbiAgaWYgKHN0YXRlLnN0YXJzaGFkZURlcGxveWVkICYmICFzdGF0ZS5leHBvc3VyZUNvbXBsZXRlKSB7XG4gICAgY29uc3QgdGhydXN0QWNjZWwgPSA5NTtcbiAgICBzdGF0ZS5zdGFyc2hhZGVWeCArPSB0aHJ1c3RlcklucHV0LnggKiB0aHJ1c3RBY2NlbCAqIHNhZmVEdDtcbiAgICBzdGF0ZS5zdGFyc2hhZGVWeSArPSB0aHJ1c3RlcklucHV0LnkgKiB0aHJ1c3RBY2NlbCAqIHNhZmVEdDtcblxuICAgIC8vIEdlbnRsZSBvcmJpdGFsIGRyaWZ0IGluIFN0YWdlIDIgKHBhdXNlZCBkdXJpbmcgZXhwb3N1cmUgb3Igd2hlbiBsb2NrZWQgJiBubyBpbnB1dClcbiAgICBpZiAoc3RhdGUuc3RhZ2UgPT09IDIgJiYgIXN0YXRlLnN0YXJzaGFkZUxvY2tlZCAmJiAhc3RhdGUuYWN0aXZlV2l6YXJkKSB7XG4gICAgICBjb25zdCBkcmlmdFggPSBNYXRoLnNpbihzdGF0ZS50aW1lICogMC41NSkgKiBtaXNzaW9uLmRyaWZ0U3RyZW5ndGg7XG4gICAgICBjb25zdCBkcmlmdFkgPSBNYXRoLmNvcyhzdGF0ZS50aW1lICogMC40MykgKiBtaXNzaW9uLmRyaWZ0U3RyZW5ndGg7XG4gICAgICBzdGF0ZS5zdGFyc2hhZGVYICs9IGRyaWZ0WCAqIHNhZmVEdDtcbiAgICAgIHN0YXRlLnN0YXJzaGFkZVkgKz0gZHJpZnRZICogc2FmZUR0O1xuICAgIH1cblxuICAgIC8vIFNtb290aCBzcGFjZSBkYW1waW5nIGZvciByZXNwb25zaXZlIGZpbmUgcG9zaXRpb25pbmdcbiAgICBjb25zdCBkYW1waW5nID0gTWF0aC5leHAoLTUuNSAqIHNhZmVEdCk7XG4gICAgc3RhdGUuc3RhcnNoYWRlVnggKj0gZGFtcGluZztcbiAgICBzdGF0ZS5zdGFyc2hhZGVWeSAqPSBkYW1waW5nO1xuXG4gICAgc3RhdGUuc3RhcnNoYWRlWCA9IGNsYW1wKHN0YXRlLnN0YXJzaGFkZVggKyBzdGF0ZS5zdGFyc2hhZGVWeCAqIHNhZmVEdCwgLTExMCwgMTEwKTtcbiAgICBzdGF0ZS5zdGFyc2hhZGVZID0gY2xhbXAoc3RhdGUuc3RhcnNoYWRlWSArIHN0YXRlLnN0YXJzaGFkZVZ5ICogc2FmZUR0LCAtMTEwLCAxMTApO1xuICB9XG5cbiAgLy8gU3RhZ2UgMyBMb25nLUV4cG9zdXJlIGludGVncmF0aW9uXG4gIGlmIChzdGF0ZS5zdGFnZSA9PT0gMyAmJiBzdGF0ZS5pc0V4cG9zaW5nICYmICFzdGF0ZS5leHBvc3VyZUNvbXBsZXRlKSB7XG4gICAgc3RhdGUuZXhwb3N1cmVQcm9ncmVzcyA9IGNsYW1wKFxuICAgICAgc3RhdGUuZXhwb3N1cmVQcm9ncmVzcyArIHNhZmVEdCAvIG1pc3Npb24uZXhwb3N1cmVEdXJhdGlvblNlYyxcbiAgICAgIDAsXG4gICAgICAxXG4gICAgKTtcbiAgICBpZiAoc3RhdGUuZXhwb3N1cmVQcm9ncmVzcyA+PSAxKSB7XG4gICAgICBzdGF0ZS5pc0V4cG9zaW5nID0gZmFsc2U7XG4gICAgICBzdGF0ZS5leHBvc3VyZUNvbXBsZXRlID0gdHJ1ZTtcbiAgICAgIGV4cG9zdXJlSnVzdEZpbmlzaGVkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICByZWNvbXB1dGVPcHRpY3Moc3RhdGUpO1xuICByZXR1cm4geyBleHBvc3VyZUp1c3RGaW5pc2hlZCwgc3RhZ2VBdXRvQWR2YW5jZWQgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFkdmFuY2VUb1N0YWdlKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsIHRhcmdldFN0YWdlOiBPcHRpY2FsU3RhZ2UpOiBib29sZWFuIHtcbiAgaWYgKHRhcmdldFN0YWdlID09PSAyICYmIHN0YXRlLnN0YWdlID09PSAxKSB7XG4gICAgc3RhdGUuc3RhZ2UgPSAyO1xuICAgIHN0YXRlLnNjb3JlICs9IDI1MDtcbiAgICB0cmlnZ2VyV2l6YXJkKHN0YXRlLCAnc3RhZ2UyX3N0YXJzaGFkZScpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG4gIGlmICh0YXJnZXRTdGFnZSA9PT0gMyAmJiBzdGF0ZS5zdGFnZSA9PT0gMikge1xuICAgIHN0YXRlLnN0YWdlID0gMztcbiAgICBzdGF0ZS5zY29yZSArPSAzNTA7XG4gICAgdHJpZ2dlcldpemFyZChzdGF0ZSwgJ3N0YWdlM19jYXB0dXJlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbiAgcmV0dXJuIGZhbHNlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGFnUGxhbmV0KHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsIHBsYW5ldElkOiBzdHJpbmcpOiBFeG9wbGFuZXREZWYgfCBudWxsIHtcbiAgaWYgKCFzdGF0ZS5leHBvc3VyZUNvbXBsZXRlKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgcGxhbmV0ID0gc3RhdGUucGxhbmV0cy5maW5kKChwKSA9PiBwLmlkID09PSBwbGFuZXRJZCk7XG4gIGlmICghcGxhbmV0KSByZXR1cm4gbnVsbDtcbiAgc3RhdGUuc2VsZWN0ZWRQbGFuZXRJZCA9IHBsYW5ldC5pZDtcbiAgaWYgKCFwbGFuZXQuZGlzY292ZXJlZCkge1xuICAgIHBsYW5ldC5kaXNjb3ZlcmVkID0gdHJ1ZTtcbiAgICBzdGF0ZS5kaXNjb3ZlcmVkQ291bnQgPSBzdGF0ZS5wbGFuZXRzLmZpbHRlcigocCkgPT4gcC5kaXNjb3ZlcmVkKS5sZW5ndGg7XG4gICAgc3RhdGUudG90YWxEaXNjb3ZlcmllcyArPSAxO1xuICAgIHN0YXRlLnNjb3JlICs9IDQwMDtcbiAgICBpZiAoc3RhdGUuZGlzY292ZXJlZENvdW50ID49IHN0YXRlLnBsYW5ldHMubGVuZ3RoKSB7XG4gICAgICBjb25zdCBtaXNzaW9uID0gZ2V0QWN0aXZlTWlzc2lvbihzdGF0ZSk7XG4gICAgICBpZiAoIXN0YXRlLmNvbXBsZXRlZE1pc3Npb25zLmluY2x1ZGVzKG1pc3Npb24uaWQpKSB7XG4gICAgICAgIHN0YXRlLmNvbXBsZXRlZE1pc3Npb25zLnB1c2gobWlzc2lvbi5pZCk7XG4gICAgICB9XG4gICAgICBzdGF0ZS5zY29yZSArPSA1MDA7XG4gICAgfVxuICB9XG4gIHJldHVybiBwbGFuZXQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhdXRvQWxpZ25DdXJyZW50U3RhZ2Uoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICBjb25zdCBtaXNzaW9uID0gZ2V0QWN0aXZlTWlzc2lvbihzdGF0ZSk7XG4gIGlmIChzdGF0ZS5zdGFnZSA9PT0gMSkge1xuICAgIGZvciAoY29uc3Qga2V5IG9mIG1pc3Npb24uYWN0aXZlTW9kZXMpIHtcbiAgICAgIHN0YXRlLm1pcnJvck1vZGVzW2tleV0gPSBzdGF0ZS50YXJnZXRNb2Rlc1trZXldO1xuICAgIH1cbiAgfSBlbHNlIGlmIChzdGF0ZS5zdGFnZSA9PT0gMikge1xuICAgIHN0YXRlLmNvcm9uYWdyYXBoRGVwbG95ZWQgPSB0cnVlO1xuICAgIHN0YXRlLnN0YXJzaGFkZURlcGxveWVkID0gdHJ1ZTtcbiAgICBzdGF0ZS5zdGFyc2hhZGVYID0gMDtcbiAgICBzdGF0ZS5zdGFyc2hhZGVZID0gMDtcbiAgICBzdGF0ZS5zdGFyc2hhZGVWeCA9IDA7XG4gICAgc3RhdGUuc3RhcnNoYWRlVnkgPSAwO1xuICB9XG4gIHJlY29tcHV0ZU9wdGljcyhzdGF0ZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcCh2YWw6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2YWwpKTtcbn1cbiIsICJpbXBvcnQgeyBldmFsdWF0ZVN1cmZhY2VIZWlnaHQsIGdldEFjdGl2ZU1pc3Npb24gfSBmcm9tICcuL29wdGljcyc7XG5pbXBvcnQgeyBFeG9wbGFuZXREZWYsIFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3BlY2tsZVNlZWQge1xuICBhbmdsZTogbnVtYmVyO1xuICBkaXN0Tm9ybTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmlld3BvcnRNZXRyaWNzIHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIGZpZWxkUmFkaXVzOiBudW1iZXI7XG4gIG1ldGVyc1RvUHg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE9wdGljc1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBtYWluQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBvc2NDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIG9zY0N0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIG1pcnJvckNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgbWlycm9yQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzcGVja2xlczogU3BlY2tsZVNlZWRbXSA9IFtdO1xuICBwcml2YXRlIG1ldHJpY3M6IFZpZXdwb3J0TWV0cmljcyA9IHtcbiAgICB3aWR0aDogMTI4MCxcbiAgICBoZWlnaHQ6IDcyMCxcbiAgICBjeDogNDgwLFxuICAgIGN5OiAzODAsXG4gICAgZmllbGRSYWRpdXM6IDI2MCxcbiAgICBtZXRlcnNUb1B4OiAyLjIsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoXG4gICAgbWFpbkNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgb3NjQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICBtaXJyb3JDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50XG4gICkge1xuICAgIHRoaXMubWFpbkNhbnZhcyA9IG1haW5DYW52YXM7XG4gICAgdGhpcy5jdHggPSBtYWluQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICAgIHRoaXMub3NjQ2FudmFzID0gb3NjQ2FudmFzO1xuICAgIHRoaXMub3NjQ3R4ID0gb3NjQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICAgIHRoaXMubWlycm9yQ2FudmFzID0gbWlycm9yQ2FudmFzO1xuICAgIHRoaXMubWlycm9yQ3R4ID0gbWlycm9yQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltYWdlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iZ19kZWVwX3NwYWNlLnBuZyc7XG5cbiAgICAvLyBEZXRlcm1pbmlzdGljIHNwZWNrbGUgZGlzdHJpYnV0aW9uXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0ODsgaSsrKSB7XG4gICAgICBjb25zdCBnb2xkZW4gPSBpICogMi4zOTk5NjMyMjk3Mjg2NTM7XG4gICAgICBjb25zdCBkaXN0Tm9ybSA9IDAuMDggKyAoKGkgKiAzNykgJSAxMDApIC8gMTQwO1xuICAgICAgdGhpcy5zcGVja2xlcy5wdXNoKHtcbiAgICAgICAgYW5nbGU6IGdvbGRlbixcbiAgICAgICAgZGlzdE5vcm0sXG4gICAgICAgIHBoYXNlOiAoaSAqIDEuMzcpICUgKE1hdGguUEkgKiAyKSxcbiAgICAgICAgc3BlZWQ6IDIuMiArICgoaSAqIDE5KSAlIDEwKSAqIDAuNDUsXG4gICAgICAgIHNpemU6IDMgKyAoKGkgKiAxMykgJSA3KSAqIDEuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5tYWluQ2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih3ICogZHByKSk7XG4gICAgdGhpcy5tYWluQ2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoaCAqIGRwcikpO1xuICAgIHRoaXMubWFpbkNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3d9cHhgO1xuICAgIHRoaXMubWFpbkNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHtofXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gUmVzZXJ2ZSB2aXN1YWwgc3BhY2UgZm9yIEhVRCB0b3AgYmFyIGFuZCByZXNwb25zaXZlIGNvbnRyb2wgZG9ja1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAmJiB3IDwgNzgwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc1BvcnRyYWl0ID8gOTIgOiA2NjtcbiAgICBjb25zdCByaWdodERvY2tXID0gaXNQb3J0cmFpdCA/IDAgOiB3ID49IDEwMjQgPyAzNjAgOiAzMDA7XG4gICAgY29uc3QgYm90dG9tRG9ja0ggPSBpc1BvcnRyYWl0ID8gTWF0aC5taW4oMzEwLCBNYXRoLnJvdW5kKGggKiAwLjQwKSkgOiAyNDtcblxuICAgIGNvbnN0IG9wZW5XID0gTWF0aC5tYXgoMjAwLCB3IC0gcmlnaHREb2NrVyk7XG4gICAgY29uc3Qgb3BlbkggPSBNYXRoLm1heCgyMDAsIGggLSB0b3BTYWZlIC0gYm90dG9tRG9ja0gpO1xuXG4gICAgY29uc3QgY3ggPSBvcGVuVyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRvcFNhZmUgKyBvcGVuSCAqIDAuNTtcbiAgICBjb25zdCBmaWVsZFJhZGl1cyA9IE1hdGgubWF4KDEwNSwgTWF0aC5taW4ob3BlblcsIG9wZW5IKSAqIDAuNDMpO1xuXG4gICAgdGhpcy5tZXRyaWNzID0ge1xuICAgICAgd2lkdGg6IHcsXG4gICAgICBoZWlnaHQ6IGgsXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgZmllbGRSYWRpdXMsXG4gICAgICBtZXRlcnNUb1B4OiBmaWVsZFJhZGl1cyAvIDk1LFxuICAgIH07XG5cbiAgICAvLyBTaXplIG1pbmkgY2FudmFzZXMgc2hhcnBseVxuICAgIHRoaXMucmVzaXplTWluaUNhbnZhcyh0aGlzLm9zY0NhbnZhcywgdGhpcy5vc2NDdHgsIGRwcik7XG4gICAgdGhpcy5yZXNpemVNaW5pQ2FudmFzKHRoaXMubWlycm9yQ2FudmFzLCB0aGlzLm1pcnJvckN0eCwgZHByKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzaXplTWluaUNhbnZhcyhcbiAgICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGRwcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3cgPSBNYXRoLm1heCg0MCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IGNhbnZhcy5jbGllbnRXaWR0aCB8fCAxNjApKTtcbiAgICBjb25zdCBjaCA9IE1hdGgubWF4KDQwLCBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0IHx8IGNhbnZhcy5jbGllbnRIZWlnaHQgfHwgODYpKTtcbiAgICBpZiAoY2FudmFzLndpZHRoICE9PSBNYXRoLmZsb29yKGN3ICogZHByKSB8fCBjYW52YXMuaGVpZ2h0ICE9PSBNYXRoLmZsb29yKGNoICogZHByKSkge1xuICAgICAgY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcihjdyAqIGRwcik7XG4gICAgICBjYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihjaCAqIGRwcik7XG4gICAgfVxuICAgIGN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIGdldE1ldHJpY3MoKTogVmlld3BvcnRNZXRyaWNzIHtcbiAgICByZXR1cm4gdGhpcy5tZXRyaWNzO1xuICB9XG5cbiAgcHVibGljIGdldFBsYW5ldFNjcmVlblBvc2l0aW9uKHBsYW5ldDogRXhvcGxhbmV0RGVmKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB7IGN4LCBjeSwgZmllbGRSYWRpdXMgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCByeCA9IHBsYW5ldC5vcmJpdFJhZGl1c05vcm0gKiBmaWVsZFJhZGl1cztcbiAgICBjb25zdCByeSA9IHJ4ICogKDEgLSBwbGFuZXQuZWNjZW50cmljaXR5ICogMS44KSAqIDAuODg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGN4ICsgTWF0aC5jb3MocGxhbmV0LmFuZ2xlUmFkKSAqIHJ4LFxuICAgICAgeTogY3kgKyBNYXRoLnNpbihwbGFuZXQuYW5nbGVSYWQpICogcnksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGFyc2hhZGVTY3JlZW5Qb3NpdGlvbihzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB7IGN4LCBjeSwgbWV0ZXJzVG9QeCB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBjeCArIHN0YXRlLnN0YXJzaGFkZVggKiBtZXRlcnNUb1B4LFxuICAgICAgeTogY3kgKyBzdGF0ZS5zdGFyc2hhZGVZICogbWV0ZXJzVG9QeCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGZpbmRQbGFuZXRBdFBvaW50KHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsIHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBFeG9wbGFuZXREZWYgfCBudWxsIHtcbiAgICBpZiAoIXN0YXRlLmV4cG9zdXJlQ29tcGxldGUpIHJldHVybiBudWxsO1xuICAgIGxldCBiZXN0OiBFeG9wbGFuZXREZWYgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSAzNDsgLy8gZ2VuZXJvdXMgdG91Y2gtZnJpZW5kbHkgaGl0IHJhZGl1c1xuICAgIGZvciAoY29uc3QgcCBvZiBzdGF0ZS5wbGFuZXRzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBsYW5ldFNjcmVlblBvc2l0aW9uKHApO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocHggLSBwb3MueCwgcHkgLSBwb3MueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IHA7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCB0aHJ1c3RlcklucHV0OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlck1haW5WaWV3cG9ydChzdGF0ZSwgdGhydXN0ZXJJbnB1dCk7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnJlbmRlck9zY2lsbG9zY29wZShzdGF0ZSk7XG4gICAgICB0aGlzLnJlbmRlck1pcnJvckdyaWQoc3RhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWFpblZpZXdwb3J0KFxuICAgIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsXG4gICAgdGhydXN0ZXJJbnB1dDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgY3gsIGN5LCBmaWVsZFJhZGl1cyB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGNvbnN0IG1pc3Npb24gPSBnZXRBY3RpdmVNaXNzaW9uKHN0YXRlKTtcblxuICAgIC8vIDEuIERlZXAgc3BhY2UgYmFja2Ryb3BcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNTBhMTQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLmJnUmVhZHkpIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iZ0ltYWdlLndpZHRoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHdpZHRoIC8gaGVpZ2h0O1xuICAgICAgbGV0IGRyYXdXID0gd2lkdGg7XG4gICAgICBsZXQgZHJhd0ggPSBoZWlnaHQ7XG4gICAgICBsZXQgZHJhd1ggPSAwO1xuICAgICAgbGV0IGRyYXdZID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3SCA9IHdpZHRoIC8gaW1nUmF0aW87XG4gICAgICAgIGRyYXdZID0gKGhlaWdodCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gaGVpZ2h0ICogaW1nUmF0aW87XG4gICAgICAgIGRyYXdYID0gKHdpZHRoIC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNzg7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgZHJhd1gsIGRyYXdZLCBkcmF3VywgZHJhd0gpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTY2llbnRpZmljIG9wdGljYWwgcmV0aWNsZSAmIHBvbGFyIGdyaWRcbiAgICB0aGlzLmRyYXdPcHRpY2FsUmV0aWNsZShjdHgsIGN4LCBjeSwgZmllbGRSYWRpdXMpO1xuXG4gICAgLy8gMy4gRmFpbnQgZXhvcGxhbmV0IG9yYml0YWwgcGF0aHMgJiBwbGFuZXRzICh2aXNpYmlsaXR5IGRlcGVuZHMgb24gY29udHJhc3QgKyBleHBvc3VyZSlcbiAgICB0aGlzLmRyYXdPcmJpdHNBbmRQbGFuZXRzKGN0eCwgc3RhdGUpO1xuXG4gICAgLy8gNC4gQmxhemluZyBIb3N0IFN0YXIgKyBUd2lua2xpbmcgU3BlY2tsZXMgKHN1cHByZXNzZWQgYnkgQU8sIENvcm9uYWdyYXBoLCBhbmQgU3RhcnNoYWRlISlcbiAgICB0aGlzLmRyYXdIb3N0U3RhckFuZFNwZWNrbGVzKGN0eCwgc3RhdGUsIG1pc3Npb24uc3RhckNvbG9yLCBtaXNzaW9uLnN0YXJHbG93KTtcblxuICAgIC8vIDUuIEludGVybmFsIENvcm9uYWdyYXBoIEx5b3QgTWFza1xuICAgIGlmIChzdGF0ZS5jb3JvbmFncmFwaERlcGxveWVkICYmIHN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kcmF3Q29yb25hZ3JhcGhNYXNrKGN0eCwgY3gsIGN5LCBmaWVsZFJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gNi4gRmxvd2VyLVNoYXBlZCBQZXRhbCBTdGFyc2hhZGUgU2lsaG91ZXR0ZVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIFNob3djYXNlIHNsb3dseSByb3RhdGluZyBwZXRhbCBTdGFyc2hhZGUgc2lsaG91ZXR0ZSBvbiB0aGUgbGl2ZSB0aXRsZSBjYW52YXMhXG4gICAgICB0aGlzLmRyYXdTdGFyc2hhZGVTaWxob3VldHRlKFxuICAgICAgICBjdHgsXG4gICAgICAgIGN4LFxuICAgICAgICBjeSxcbiAgICAgICAgZmllbGRSYWRpdXMgKiAwLjM0LFxuICAgICAgICBzdGF0ZS50aW1lICogMC4xNCxcbiAgICAgICAgdHJ1ZSxcbiAgICAgICAgeyB4OiAwLCB5OiAwIH0sXG4gICAgICAgIDBcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zdGFyc2hhZGVEZXBsb3llZCkge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRTdGFyc2hhZGVTY3JlZW5Qb3NpdGlvbihzdGF0ZSk7XG4gICAgICBjb25zdCBzaGFkZVJhZGl1cyA9IGZpZWxkUmFkaXVzICogMC4yMztcbiAgICAgIHRoaXMuZHJhd1N0YXJzaGFkZVNpbGhvdWV0dGUoXG4gICAgICAgIGN0eCxcbiAgICAgICAgcG9zLngsXG4gICAgICAgIHBvcy55LFxuICAgICAgICBzaGFkZVJhZGl1cyxcbiAgICAgICAgc3RhdGUudGltZSAqIDAuMDYsXG4gICAgICAgIHN0YXRlLnN0YXJzaGFkZUxvY2tlZCxcbiAgICAgICAgdGhydXN0ZXJJbnB1dCxcbiAgICAgICAgc3RhdGUuYWxpZ25tZW50T2Zmc2V0TVxuICAgICAgKTtcbiAgICAgIC8vIERyYXcgYWxpZ25tZW50IGd1aWRlIHZlY3RvciBpZiBvZmZzZXQgPiAybVxuICAgICAgaWYgKHN0YXRlLnN0YWdlID09PSAyICYmIHN0YXRlLmFsaWdubWVudE9mZnNldE0gPiAyLjIpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjU1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHBvcy54LCBwb3MueSk7XG4gICAgICAgIGN0eC5saW5lVG8oY3gsIGN5KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDcuIExvbmctZXhwb3N1cmUgc2h1dHRlciBzd2VlcCByaW5nXG4gICAgaWYgKHN0YXRlLmlzRXhwb3NpbmcgJiYgc3RhdGUuZXhwb3N1cmVQcm9ncmVzcyA8IDEpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuODUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhcbiAgICAgICAgY3gsXG4gICAgICAgIGN5LFxuICAgICAgICBmaWVsZFJhZGl1cyAqIDAuOTYsXG4gICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBzdGF0ZS5leHBvc3VyZVByb2dyZXNzXG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTdWJ0bGUgaW50ZWdyYXRpb24gc2NhbmxpbmUgZ2xvd1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDU2LCAxODksIDI0OCwgJHswLjA0ICsgMC4wNCAqIE1hdGguc2luKHN0YXRlLnRpbWUgKiAxMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgZmllbGRSYWRpdXMgKiAwLjk1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcHRpY2FsUmV0aWNsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gQ29uY2VudHJpYyBzY2llbnRpZmljIGRpc3RhbmNlIHJpbmdzXG4gICAgY29uc3QgcmluZ3MgPSBbMC4yNSwgMC41LCAwLjc1LCAxLjBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmluZ3MubGVuZ3RoOyBpKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByICogcmluZ3NbaV0sIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIGkgPT09IHJpbmdzLmxlbmd0aCAtIDEgPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjQpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpID09PSByaW5ncy5sZW5ndGggLSAxID8gMS41IDogMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDcm9zc2hhaXIgYXhlc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIHIgKiAxLjA1LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIHIgKiAxLjA1LCBjeSk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kgLSByICogMS4wNSk7XG4gICAgY3R4LmxpbmVUbyhjeCwgY3kgKyByICogMS4wNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRGVncmVlIHRpY2sgbWFya3MgYXJvdW5kIG91dGVyIGFwZXJ0dXJlIGJlemVsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM1KSc7XG4gICAgZm9yIChsZXQgZGVnID0gMDsgZGVnIDwgMzYwOyBkZWcgKz0gMTUpIHtcbiAgICAgIGNvbnN0IHJhZCA9IChkZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IGlubmVyID0gZGVnICUgNDUgPT09IDAgPyByICogMC45NiA6IHIgKiAwLjk4NTtcbiAgICAgIGNvbnN0IG91dGVyID0gciAqIDEuMDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4ICsgTWF0aC5jb3MocmFkKSAqIGlubmVyLCBjeSArIE1hdGguc2luKHJhZCkgKiBpbm5lcik7XG4gICAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3MocmFkKSAqIG91dGVyLCBjeSArIE1hdGguc2luKHJhZCkgKiBvdXRlcik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFwZXJ0dXJlIHJlYWRvdXQgbGFiZWxzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDUpJztcbiAgICBjdHguZm9udCA9ICcxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ09QVElDQUwgQVhJUyBcdTIwMjIgMC4wXCInLCBjeCwgY3kgLSByIC0gMTApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIb3N0U3RhckFuZFNwZWNrbGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsXG4gICAgc3RhckNvbG9yOiBzdHJpbmcsXG4gICAgc3Rhckdsb3c6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgZmllbGRSYWRpdXMgfSA9IHRoaXMubWV0cmljcztcblxuICAgIC8vIEhvdyBzdXBwcmVzc2VkIGlzIHRoZSBzdGFybGlnaHQ/XG4gICAgLy8gQ29udHJhc3QgcmFuZ2VzIDMuNi4uMTAuMiAtPiBub3JtYWxpemVkIHN1cHByZXNzaW9uIDAuLjFcbiAgICBjb25zdCBzdXBwcmVzc2lvbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChzdGF0ZS5jb250cmFzdEV4cCAtIDQuMCkgLyA2LjApKTtcbiAgICBjb25zdCBnbGFyZUludGVuc2l0eSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDAuNTUgOiBNYXRoLm1heCgwLjA1LCAxIC0gc3VwcHJlc3Npb24gKiAwLjk0KTtcblxuICAgIC8vIFdhdmVmcm9udCBibHVyIGZhY3RvciAoaGlnaCB3aGVuIHdhdmVmcm9udCBlcnJvciBpcyBsYXJnZSlcbiAgICBjb25zdCBlcnJOb3JtID0gTWF0aC5taW4oMSwgc3RhdGUud2F2ZWZyb250RXJyb3JObSAvIDMyMCk7XG5cbiAgICAvLyAxLiBXaWRlIGJsYXppbmcgc3RhcmxpZ2h0IGdsYXJlIGhhbG8gKGRyb3ducyBvdXQgcGxhbmV0cyB1bnRpbCBzdXBwcmVzc2VkISlcbiAgICBjb25zdCBnbGFyZVJhZGl1cyA9IGZpZWxkUmFkaXVzICogKDAuMjggKyBnbGFyZUludGVuc2l0eSAqIDAuNzIpO1xuICAgIGNvbnN0IGhhbG9HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgMiwgY3gsIGN5LCBnbGFyZVJhZGl1cyk7XG4gICAgaGFsb0dyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMjUyLCAyNDAsICR7TWF0aC5taW4oMSwgMC4zNSArIGdsYXJlSW50ZW5zaXR5ICogMC42NSl9KWApO1xuICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgwLjE4LCB0aGlzLmhleFRvUmdiYShzdGFyR2xvdywgMC4xNCArIGdsYXJlSW50ZW5zaXR5ICogMC40OCkpO1xuICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgwLjU1LCB0aGlzLmhleFRvUmdiYShzdGFyR2xvdywgMC4wNCArIGdsYXJlSW50ZW5zaXR5ICogMC4xNikpO1xuICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1LCAxMCwgMjAsIDApJyk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnc2NyZWVuJztcbiAgICBjdHguZmlsbFN0eWxlID0gaGFsb0dyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBnbGFyZVJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyAyLiBEaWZmcmFjdGlvbiBzcGlrZXMgKHNocmluayB3aGVuIFN0YXJzaGFkZSBibG9ja3Mgc3RhcmxpZ2h0KVxuICAgIGNvbnN0IHNwaWtlTGVuID0gZmllbGRSYWRpdXMgKiAoMC4xNCArIGdsYXJlSW50ZW5zaXR5ICogMC42Mik7XG4gICAgY29uc3Qgc3Bpa2VBbHBoYSA9IDAuMDggKyBnbGFyZUludGVuc2l0eSAqIDAuNDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5oZXhUb1JnYmEoc3RhckNvbG9yLCBzcGlrZUFscGhhKTtcbiAgICBjdHgubGluZVdpZHRoID0gMS41ICsgZ2xhcmVJbnRlbnNpdHkgKiAyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDQgKyBNYXRoLlBJIC8gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSBNYXRoLmNvcyhhKSAqIHNwaWtlTGVuLCBjeSAtIE1hdGguc2luKGEpICogc3Bpa2VMZW4pO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKGEpICogc3Bpa2VMZW4sIGN5ICsgTWF0aC5zaW4oYSkgKiBzcGlrZUxlbik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gMy4gQXRtb3NwaGVyaWMgLyBPcHRpY2FsIFR3aW5rbGluZyBTcGVja2xlcyAoY2FsbSBkb3duIGFzIEFkYXB0aXZlIE9wdGljcyBmbGF0dGVucyB3YXZlZnJvbnQhKVxuICAgIGNvbnN0IHNwZWNrbGVQb3dlciA9IE1hdGgubWF4KDAuMDMsIGVyck5vcm0gKiAwLjkyICsgKDEgLSBzdXBwcmVzc2lvbikgKiAwLjI1KTtcbiAgICBjb25zdCB0aXBTaGlmdFggPSAoc3RhdGUudGFyZ2V0TW9kZXMudGlwIC0gc3RhdGUubWlycm9yTW9kZXMudGlwKSAqIGZpZWxkUmFkaXVzICogMC4xMjtcbiAgICBjb25zdCB0aWx0U2hpZnRZID0gKHN0YXRlLnRhcmdldE1vZGVzLnRpbHQgLSBzdGF0ZS5taXJyb3JNb2Rlcy50aWx0KSAqIGZpZWxkUmFkaXVzICogMC4xMjtcbiAgICBjb25zdCBhc3RpZ1N0cmV0Y2ggPSAxICsgTWF0aC5hYnMoc3RhdGUudGFyZ2V0TW9kZXMuYXN0aWcgLSBzdGF0ZS5taXJyb3JNb2Rlcy5hc3RpZykgKiAwLjc7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGVja2xlcykge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4oc3RhdGUudGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKTtcbiAgICAgIGNvbnN0IHJhZGlhbFNwcmVhZCA9ICgwLjEyICsgZXJyTm9ybSAqIDAuODgpICogcy5kaXN0Tm9ybSAqIGZpZWxkUmFkaXVzICogMC44NTtcbiAgICAgIGNvbnN0IHN4ID0gY3ggKyB0aXBTaGlmdFggKyBNYXRoLmNvcyhzLmFuZ2xlICsgc3RhdGUudGltZSAqIDAuMTIgKiBlcnJOb3JtKSAqIHJhZGlhbFNwcmVhZCAqIGFzdGlnU3RyZXRjaDtcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyB0aWx0U2hpZnRZICsgTWF0aC5zaW4ocy5hbmdsZSArIHN0YXRlLnRpbWUgKiAwLjEyICogZXJyTm9ybSkgKiByYWRpYWxTcHJlYWQgLyBhc3RpZ1N0cmV0Y2g7XG4gICAgICBjb25zdCBzciA9IHMuc2l6ZSAqICgwLjQgKyBlcnJOb3JtICogMS4xNSkgKiAoMC43ICsgdHdpbmtsZSAqIDAuNCk7XG4gICAgICBjb25zdCBhbHBoYSA9IHNwZWNrbGVQb3dlciAqIHR3aW5rbGUgKiAoMSAtIHMuZGlzdE5vcm0gKiAwLjU1KSAqIDAuNjU7XG5cbiAgICAgIGlmIChhbHBoYSA+IDAuMDIpIHtcbiAgICAgICAgY29uc3Qgc2cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3gsIHN5LCAwLCBzeCwgc3ksIHNyICogMi4yKTtcbiAgICAgICAgc2cuYWRkQ29sb3JTdG9wKDAsIHRoaXMuaGV4VG9SZ2JhKHN0YXJDb2xvciwgYWxwaGEpKTtcbiAgICAgICAgc2cuYWRkQ29sb3JTdG9wKDAuNSwgdGhpcy5oZXhUb1JnYmEoc3Rhckdsb3csIGFscGhhICogMC40NSkpO1xuICAgICAgICBzZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHNnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoc3gsIHN5LCBzciAqIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEJsYXppbmcgY2VudHJhbCBzdGFyIGNvcmUgKGRpbW1lZCBvbmNlIG1hc2tlZClcbiAgICBjb25zdCBjb3JlUiA9IDcgKyBnbGFyZUludGVuc2l0eSAqIDE2ICsgZXJyTm9ybSAqIDg7XG4gICAgY29uc3QgY29yZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCAwLCBjeCwgY3ksIGNvcmVSKTtcbiAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMC40LCBzdGFyQ29sb3IpO1xuICAgIGNvcmVHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMjU1LDI1NSwwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb3JlR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCArIHRpcFNoaWZ0WCAqIDAuMzUsIGN5ICsgdGlsdFNoaWZ0WSAqIDAuMzUsIGNvcmVSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29yb25hZ3JhcGhNYXNrKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBmaWVsZFJhZGl1czogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG1hc2tSID0gZmllbGRSYWRpdXMgKiAwLjExO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gRGFyayBpbnRlcm5hbCBvY2N1bHRpbmcgc3BvdFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MGMxOCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBtYXNrUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcmlzcCBjeWFuIEx5b3Qgc3RvcCByaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjgyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG1hc2tSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgZGFzaGVkIHJpbmdcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG1hc2tSICogMS4zOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLyoqXG4gICAqIERyYXdzIGEgY3Jpc3AsIHNjaWVudGlmaWNhbGx5LWluc3BpcmVkIDE2LXBldGFsIGZsb3dlci1zaGFwZWQgU3RhcnNoYWRlIHNpbGhvdWV0dGVcbiAgICogd2l0aCBzdWJ0bGUgZGlmZnJhY3Rpb24gcmltIGdsb3cgYW5kIG1pY3JvLXRocnVzdGVyIHBsdW1lcyB3aGVuIHN0ZWVyaW5nLlxuICAgKi9cbiAgcHJpdmF0ZSBkcmF3U3RhcnNoYWRlU2lsaG91ZXR0ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIG91dGVyUjogbnVtYmVyLFxuICAgIHJvdGF0aW9uOiBudW1iZXIsXG4gICAgaXNMb2NrZWQ6IGJvb2xlYW4sXG4gICAgdGhydXN0ZXJJbnB1dDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIG9mZnNldE06IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwZXRhbHMgPSAxNjtcbiAgICBjb25zdCBpbm5lclIgPSBvdXRlclIgKiAwLjU2O1xuICAgIGNvbnN0IHN0ZXBzID0gcGV0YWxzICogMTY7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG5cbiAgICAvLyBTb2Z0IGRhcmsgdW1icmEgc2hhZG93IGJlaGluZCB0aGUgU3RhcnNoYWRlXG4gICAgY29uc3QgdW1icmEgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgaW5uZXJSICogMC41LCAwLCAwLCBvdXRlclIgKiAxLjQ1KTtcbiAgICB1bWJyYS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMiwgNiwgMTQsIDAuOTYpJyk7XG4gICAgdW1icmEuYWRkQ29sb3JTdG9wKDAuNjUsICdyZ2JhKDMsIDgsIDE4LCAwLjY1KScpO1xuICAgIHVtYnJhLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzLCA4LCAxOCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdW1icmE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgb3V0ZXJSICogMS40NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBQZXRhbC1zaGFwZWQgc2lsaG91ZXR0ZSBwYXRoIChoeXBlcmdhdXNzaWFuLWxpa2Ugc21vb3RoIGZsb3dlciBwZXRhbHMpXG4gICAgY3R4LnJvdGF0ZShyb3RhdGlvbik7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAoaSAvIHN0ZXBzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcGV0YWxXYXZlID0gTWF0aC5wb3coMC41ICsgMC41ICogTWF0aC5jb3MocGV0YWxzICogdCksIDEuNDUpO1xuICAgICAgY29uc3QgciA9IGlubmVyUiArIChvdXRlclIgLSBpbm5lclIpICogcGV0YWxXYXZlO1xuICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyh0KSAqIHI7XG4gICAgICBjb25zdCBweSA9IE1hdGguc2luKHQpICogcjtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgLy8gTWF0dGUgY2FyYm9uLWJsYWNrIFN0YXJzaGFkZSBib2R5XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcwZTFkJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ3Jpc3AgcGV0YWwgb3V0bGluZSAodHVybnMgZW1lcmFsZCB3aGVuIGFsaWduZWQgd2l0aGluIHRhcmdldCEpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNMb2NrZWQgPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzTG9ja2VkID8gMi4wIDogMS41O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEludGVybmFsIHN0cnVjdHVyYWwgdHJ1c3NlcyAoc3VidGxlIHNwYWNlY3JhZnQgZW5naW5lZXJpbmcgZGV0YWlsKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzTG9ja2VkID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjIyKScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBpbm5lclIgKiAwLjYyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiBpbm5lclIgKiAwLjI1LCBNYXRoLnNpbihhKSAqIGlubmVyUiAqIDAuMjUpO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIGlubmVyUiAqIDAuOTUsIE1hdGguc2luKGEpICogaW5uZXJSICogMC45NSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIGh1YiBiZWFjb25cbiAgICBjdHguZmlsbFN0eWxlID0gaXNMb2NrZWQgPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBNaWNyby10aHJ1c3RlciBjb2xkLWdhcyBwbHVtZXMgKHVucm90YXRlZCB3b3JsZCBheGVzKVxuICAgIGlmIChNYXRoLmFicyh0aHJ1c3RlcklucHV0LngpID4gMC4wNSB8fCBNYXRoLmFicyh0aHJ1c3RlcklucHV0LnkpID4gMC4wNSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gICAgICBjb25zdCBwbHVtZUFuZ2xlID0gTWF0aC5hdGFuMigtdGhydXN0ZXJJbnB1dC55LCAtdGhydXN0ZXJJbnB1dC54KTtcbiAgICAgIGN0eC5yb3RhdGUocGx1bWVBbmdsZSk7XG4gICAgICBjb25zdCBwbHVtZUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQob3V0ZXJSICogMC43NSwgMCwgb3V0ZXJSICogMS40NSwgMCk7XG4gICAgICBwbHVtZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuODUpJyk7XG4gICAgICBwbHVtZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyNSwgMjExLCAyNTIsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGx1bWVHcmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhvdXRlclIgKiAwLjc1LCAtNCk7XG4gICAgICBjdHgubGluZVRvKG91dGVyUiAqIDEuNDUsIDApO1xuICAgICAgY3R4LmxpbmVUbyhvdXRlclIgKiAwLjc1LCA0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIE9mZnNldCBiYWRnZSBuZWFyIFN0YXJzaGFkZSB3aGlsZSBzdGVlcmluZ1xuICAgIGlmIChvZmZzZXRNID4gMC41KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZvbnQgPSAnMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0xvY2tlZCA/ICcjMzRkMzk5JyA6ICcjYmFlNmZkJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChgU1RBUlNIQURFIFx1MjAyMiAke29mZnNldE0udG9GaXhlZCgxKX1tYCwgeCwgeSArIG91dGVyUiArIDE1KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3JiaXRzQW5kUGxhbmV0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHJldHVybjtcbiAgICBjb25zdCB7IGN4LCBjeSwgZmllbGRSYWRpdXMgfSA9IHRoaXMubWV0cmljcztcblxuICAgIC8vIFBsYW5ldHMgYmVjb21lIHN1YnRseSBoaW50ZWQgd2hlbiBjb250cmFzdCBpcyBoaWdoLCBhbmQgY3J5c3RhbC1jbGVhciBkdXJpbmcvYWZ0ZXIgZXhwb3N1cmVcbiAgICBjb25zdCBleHBvc3VyZVZpcyA9IHN0YXRlLmV4cG9zdXJlQ29tcGxldGVcbiAgICAgID8gMS4wXG4gICAgICA6IHN0YXRlLmlzRXhwb3NpbmdcbiAgICAgID8gc3RhdGUuZXhwb3N1cmVQcm9ncmVzcyAqIDAuOTJcbiAgICAgIDogMDtcblxuICAgIGZvciAoY29uc3QgcCBvZiBzdGF0ZS5wbGFuZXRzKSB7XG4gICAgICBjb25zdCBjb250cmFzdE1hcmdpbiA9IHN0YXRlLmNvbnRyYXN0RXhwIC0gKHAucmVxdWlyZWRDb250cmFzdEV4cCAtIDAuNik7XG4gICAgICBjb25zdCBjb250cmFzdFZpcyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGNvbnRyYXN0TWFyZ2luIC8gMC44KSk7XG4gICAgICBjb25zdCBwbGFuZXRBbHBoYSA9IE1hdGgubWF4KFxuICAgICAgICBjb250cmFzdFZpcyAqIDAuMjIsXG4gICAgICAgIGV4cG9zdXJlVmlzICogKDAuMjUgKyBjb250cmFzdFZpcyAqIDAuNzUpXG4gICAgICApO1xuXG4gICAgICBpZiAocGxhbmV0QWxwaGEgPD0gMC4wMykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHJ4ID0gcC5vcmJpdFJhZGl1c05vcm0gKiBmaWVsZFJhZGl1cztcbiAgICAgIGNvbnN0IHJ5ID0gcnggKiAoMSAtIHAuZWNjZW50cmljaXR5ICogMS44KSAqIDAuODg7XG5cbiAgICAgIC8vIFN1YnRsZSBlbGxpcHRpY2FsIG9yYml0YWwgcGF0aCAoc2hvd3Mgb25jZSBleHBvc3VyZSBidWlsZHMgb3IgcGxhbmV0IGlzIGRpc2NvdmVyZWQpXG4gICAgICBpZiAoZXhwb3N1cmVWaXMgPiAwLjIgfHwgcC5kaXNjb3ZlcmVkKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAuZGlzY292ZXJlZFxuICAgICAgICAgID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjMyKSdcbiAgICAgICAgICA6IGByZ2JhKDEyNSwgMjExLCAyNTIsICR7ZXhwb3N1cmVWaXMgKiAwLjE4fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA1XSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoY3gsIGN5LCByeCwgcnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBsYW5ldFNjcmVlblBvc2l0aW9uKHApO1xuXG4gICAgICAvLyBQbGFuZXQgZ2xvdyBoYWxvXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY29uc3QgZ2xvd1IgPSBwLnJhZGl1c1B4ICogKHAuZGlzY292ZXJlZCA/IDQuNCA6IDMuMik7XG4gICAgICBjb25zdCBwZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwb3MueCwgcG9zLnksIDAsIHBvcy54LCBwb3MueSwgZ2xvd1IpO1xuICAgICAgcGcuYWRkQ29sb3JTdG9wKDAsIHRoaXMuaGV4VG9SZ2JhKCcjZmZmZmZmJywgcGxhbmV0QWxwaGEpKTtcbiAgICAgIHBnLmFkZENvbG9yU3RvcCgwLjM1LCB0aGlzLmhleFRvUmdiYShwLmNvbG9yLCBwbGFuZXRBbHBoYSAqIDAuOTUpKTtcbiAgICAgIHBnLmFkZENvbG9yU3RvcCgwLjcsIHRoaXMuaGV4VG9SZ2JhKHAuZ2xvd0NvbG9yLCBwbGFuZXRBbHBoYSAqIDAuNCkpO1xuICAgICAgcGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgZ2xvd1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFNvbGlkIHBhbGUgYmx1ZSBkb3QgLyBnaWFudCBjb3JlXG4gICAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5oZXhUb1JnYmEocC5jb2xvciwgTWF0aC5taW4oMSwgcGxhbmV0QWxwaGEgKiAxLjE1KSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcC5yYWRpdXNQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gSW50ZXJhY3RpdmUgdGFyZ2V0IHJpbmcgb25jZSBleHBvc3VyZSBjb21wbGV0ZXNcbiAgICAgIGlmIChzdGF0ZS5leHBvc3VyZUNvbXBsZXRlKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMTggKiBNYXRoLnNpbihzdGF0ZS50aW1lICogNC4yICsgcC5vcmJpdFJhZGl1c05vcm0gKiAxMCk7XG4gICAgICAgIGNvbnN0IHJpbmdSID0gcC5kaXNjb3ZlcmVkID8gMTUgOiAxNiAqIHB1bHNlO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLmRpc2NvdmVyZWQgPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBwLmRpc2NvdmVyZWQgPyAxLjggOiAxLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBDb3JuZXIgYnJhY2tldHMgb3IgbGFiZWxcbiAgICAgICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIGNvbnN0IGxhYmVsID0gcC5kaXNjb3ZlcmVkID8gYCR7cC5uYW1lfSAoJHtwLm9yYml0QXV9IEFVKWAgOiAnVEFQIFRPIExPRyc7XG4gICAgICAgIGNvbnN0IGx4ID0gcG9zLnggKyByaW5nUiArIDY7XG4gICAgICAgIGNvbnN0IGx5ID0gcG9zLnkgKyA0O1xuICAgICAgICAvLyBCYWNraW5nIHBpbGwgZm9yIHJlYWRhYmlsaXR5XG4gICAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aDtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDEyLCAyNCwgMC44MiknO1xuICAgICAgICBjdHguZmlsbFJlY3QobHggLSA0LCBseSAtIDExLCB0dyArIDgsIDE2KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuZGlzY292ZXJlZCA/ICcjMzRkMzk5JyA6ICcjN2RkM2ZjJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBseCwgbHkpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogUmVuZGVycyB0aGUgbGl2ZSBXYXZlZnJvbnQgT3NjaWxsb3Njb3BlIHNob3dpbmc6XG4gICAqIC0gQW1iZXI6IEluY29taW5nIGRpc3RvcnRlZCBzdGFybGlnaHQgd2F2ZVxuICAgKiAtIEN5YW4gKGRhc2hlZCk6IERlZm9ybWFibGUgTWlycm9yIGNvcnJlY3Rpb24gd2F2ZVxuICAgKiAtIEVtZXJhbGQgKGJvbGQpOiBSZXNpZHVhbCBmbGF0IHdhdmVmcm9udCBhZnRlciBjYW5jZWxsYXRpb24hXG4gICAqL1xuICBwcml2YXRlIHJlbmRlck9zY2lsbG9zY29wZShzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5vc2NDdHg7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IHRoaXMub3NjQ2FudmFzLndpZHRoIC8gZHByO1xuICAgIGNvbnN0IGggPSB0aGlzLm9zY0NhbnZhcy5oZWlnaHQgLyBkcHI7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcwZjFlJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgb3NjaWxsb3Njb3BlIGdyYXRpY3VsZSBncmlkXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjEyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPCB3OyB4ICs9IHcgLyA2KSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgaCAqIDAuNSk7XG4gICAgY3R4LmxpbmVUbyh3LCBoICogMC41KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBtaXNzaW9uID0gZ2V0QWN0aXZlTWlzc2lvbihzdGF0ZSk7XG4gICAgY29uc3QgbWlkWSA9IGggKiAwLjU7XG4gICAgY29uc3QgYW1wID0gaCAqIDAuMjQ7XG5cbiAgICBjb25zdCBldmFsV2F2ZSA9IChtb2RlczogUmVjb3JkPHN0cmluZywgbnVtYmVyPiwgeE5vcm06IG51bWJlciwgd2l0aFdvYmJsZTogYm9vbGVhbikgPT4ge1xuICAgICAgY29uc3QgbnggPSB4Tm9ybSAqIDIgLSAxO1xuICAgICAgY29uc3QgbnkgPSBNYXRoLnNpbih4Tm9ybSAqIE1hdGguUEkgKiAyICsgc3RhdGUudGltZSAqIDAuOCkgKiAwLjQ1O1xuICAgICAgbGV0IHZhbCA9IGV2YWx1YXRlU3VyZmFjZUhlaWdodChtb2RlcyBhcyBuZXZlciwgbngsIG55KTtcbiAgICAgIGlmICh3aXRoV29iYmxlKSB7XG4gICAgICAgIHZhbCArPSBNYXRoLnNpbih4Tm9ybSAqIDEwICsgc3RhdGUudGltZSAqIDMuNSkgKiBtaXNzaW9uLnR1cmJ1bGVuY2VTdHJlbmd0aCAqIDAuMTI7XG4gICAgICB9XG4gICAgICByZXR1cm4gdmFsO1xuICAgIH07XG5cbiAgICAvLyAxLiBJbmNvbWluZyBkaXN0b3J0ZWQgc3RhcmxpZ2h0IHdhdmUgKEFtYmVyKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC43MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDY0OyBpKyspIHtcbiAgICAgIGNvbnN0IHhuID0gaSAvIDY0O1xuICAgICAgY29uc3QgeSA9IG1pZFkgLSBldmFsV2F2ZShzdGF0ZS50YXJnZXRNb2RlcywgeG4sIHRydWUpICogYW1wO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeG4gKiB3LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4biAqIHcsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyAyLiBNaXJyb3IgY29ycmVjdGlvbiB3YXZlIChDeWFuIGRhc2hlZClcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCAzXSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDY0OyBpKyspIHtcbiAgICAgIGNvbnN0IHhuID0gaSAvIDY0O1xuICAgICAgY29uc3QgeSA9IG1pZFkgLSBldmFsV2F2ZShzdGF0ZS5taXJyb3JNb2RlcywgeG4sIGZhbHNlKSAqIGFtcDtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHhuICogdywgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeG4gKiB3LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBSZXNpZHVhbCBmbGF0dGVuZWQgd2F2ZWZyb250IChFbWVyYWxkIGdsb3cpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuYW9Mb2NrZWQgPyAnIzM0ZDM5OScgOiAnIzZlZTdiNyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNjQ7IGkrKykge1xuICAgICAgY29uc3QgeG4gPSBpIC8gNjQ7XG4gICAgICBjb25zdCByZXNpZHVhbCA9XG4gICAgICAgIGV2YWxXYXZlKHN0YXRlLnRhcmdldE1vZGVzLCB4biwgdHJ1ZSkgLSBldmFsV2F2ZShzdGF0ZS5taXJyb3JNb2RlcywgeG4sIGZhbHNlKTtcbiAgICAgIGNvbnN0IHkgPSBtaWRZIC0gcmVzaWR1YWwgKiBhbXA7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4biAqIHcsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHhuICogdywgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBSZW5kZXJzIHRoZSBpbnRlcmFjdGl2ZSA1eDUgRGVmb3JtYWJsZSBNaXJyb3IgQWN0dWF0b3IgR3JpZCBzaG93aW5nIGxpdmVcbiAgICogcmVzaWR1YWwgd2F2ZWZyb250IGhlaWdodCBhY3Jvc3MgdGhlIG1pcnJvciBzdXJmYWNlLlxuICAgKi9cbiAgcHJpdmF0ZSByZW5kZXJNaXJyb3JHcmlkKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1pcnJvckN0eDtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCB3ID0gdGhpcy5taXJyb3JDYW52YXMud2lkdGggLyBkcHI7XG4gICAgY29uc3QgaCA9IHRoaXMubWlycm9yQ2FudmFzLmhlaWdodCAvIGRwcjtcbiAgICBpZiAodyA8PSAwIHx8IGggPD0gMCkgcmV0dXJuO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzBmMWUnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU7XG4gICAgY29uc3QgciA9IE1hdGgubWluKHcsIGgpICogMC40NDtcblxuICAgIC8vIENpcmN1bGFyIG1pcnJvciBob3VzaW5nIGJlemVsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuYW9Mb2NrZWQgPyAnIzM0ZDM5OScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciArIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyA1eDUgQWN0dWF0b3Igbm9kZXMgaW5zaWRlIGNpcmN1bGFyIGFwZXJ0dXJlXG4gICAgY29uc3QgZ3JpZE4gPSA1O1xuICAgIGNvbnN0IHN0ZXAgPSAociAqIDEuNjUpIC8gKGdyaWROIC0gMSk7XG4gICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgZ3JpZE47IHJvdysrKSB7XG4gICAgICBmb3IgKGxldCBjb2wgPSAwOyBjb2wgPCBncmlkTjsgY29sKyspIHtcbiAgICAgICAgY29uc3QgbnggPSAoY29sIC8gKGdyaWROIC0gMSkpICogMiAtIDE7XG4gICAgICAgIGNvbnN0IG55ID0gKHJvdyAvIChncmlkTiAtIDEpKSAqIDIgLSAxO1xuICAgICAgICBpZiAobnggKiBueCArIG55ICogbnkgPiAxLjE1KSBjb250aW51ZTsgLy8gQ2lyY3VsYXIgbWlycm9yIGFwZXJ0dXJlIG1hc2tcblxuICAgICAgICBjb25zdCB0YXJnZXRIID0gZXZhbHVhdGVTdXJmYWNlSGVpZ2h0KHN0YXRlLnRhcmdldE1vZGVzLCBueCwgbnkpO1xuICAgICAgICBjb25zdCBtaXJyb3JIID0gZXZhbHVhdGVTdXJmYWNlSGVpZ2h0KHN0YXRlLm1pcnJvck1vZGVzLCBueCwgbnkpO1xuICAgICAgICBjb25zdCByZXNpZHVhbCA9IHRhcmdldEggLSBtaXJyb3JIOyAvLyAwID0gcGVyZmVjdGx5IGZsYXQgZW1lcmFsZCFcblxuICAgICAgICBjb25zdCBweCA9IGN4ICsgKGNvbCAtIDIpICogc3RlcDtcbiAgICAgICAgY29uc3QgcHkgPSBjeSArIChyb3cgLSAyKSAqIHN0ZXA7XG5cbiAgICAgICAgLy8gQ29sb3IgY29kZTogRW1lcmFsZCA9IGZsYXQgKDwwLjEyKSwgQW1iZXIgPSBwb3NpdGl2ZSBidW1wLCBCbHVlL0luZGlnbyA9IGRpcFxuICAgICAgICBsZXQgZmlsbCA9ICcjMzRkMzk5JztcbiAgICAgICAgY29uc3QgYWJzUiA9IE1hdGguYWJzKHJlc2lkdWFsKTtcbiAgICAgICAgaWYgKGFic1IgPiAwLjE0KSB7XG4gICAgICAgICAgaWYgKHJlc2lkdWFsID4gMCkge1xuICAgICAgICAgICAgZmlsbCA9IGByZ2JhKDI1MSwgMTkxLCAzNiwgJHtNYXRoLm1pbigxLCAwLjQ1ICsgYWJzUiAqIDAuNjUpfSlgO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBmaWxsID0gYHJnYmEoNTYsIDE4OSwgMjQ4LCAke01hdGgubWluKDEsIDAuNDUgKyBhYnNSICogMC42NSl9KWA7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGZpbGwgPSAncmdiYSg1MiwgMjExLCAxNTMsIDAuOTIpJztcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IG5vZGVSID0gTWF0aC5tYXgoNS41LCByICogMC4xNCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBub2RlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMjgpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhleFRvUmdiYShoZXg6IHN0cmluZywgYWxwaGE6IG51bWJlcik6IHN0cmluZyB7XG4gICAgY29uc3QgY2xlYW4gPSBoZXgucmVwbGFjZSgnIycsICcnKTtcbiAgICBjb25zdCBudW0gPSBwYXJzZUludChjbGVhbiwgMTYpO1xuICAgIGNvbnN0IHIgPSAobnVtID4+IDE2KSAmIDI1NTtcbiAgICBjb25zdCBnID0gKG51bSA+PiA4KSAmIDI1NTtcbiAgICBjb25zdCBiID0gbnVtICYgMjU1O1xuICAgIHJldHVybiBgcmdiYSgke3J9LCAke2d9LCAke2J9LCAke01hdGgubWF4KDAsIE1hdGgubWluKDEsIGFscGhhKSl9KWA7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHTE9TU0FSWV9JVEVNUywgTUlTU0lPTlMsIFdBVkVGUk9OVF9NT0RFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBnZXRBY3RpdmVNaXNzaW9uIH0gZnJvbSAnLi9vcHRpY3MnO1xuaW1wb3J0IHsgRXhvcGxhbmV0RGVmLCBTaW11bGF0aW9uU3RhdGUsIFdhdmVmcm9udE1vZGVLZXkgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uTGF1bmNoTGFiOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdE1pc3Npb246IChtaXNzaW9uSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Nb2RlU2xpZGVyQ2hhbmdlOiAoa2V5OiBXYXZlZnJvbnRNb2RlS2V5LCB2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkFkdmFuY2VTdGFnZTogKHN0YWdlOiAyIHwgMykgPT4gdm9pZDtcbiAgb25Ub2dnbGVDb3JvbmFncmFwaDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVTdGFyc2hhZGU6ICgpID0+IHZvaWQ7XG4gIG9uU3RhcnNoYWRlU2xpZGVyQ2hhbmdlOiAoYXhpczogJ3gnIHwgJ3knLCB2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRocnVzdGVySG9sZDogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU3RhcnRFeHBvc3VyZTogKCkgPT4gdm9pZDtcbiAgb25EaXNtaXNzV2l6YXJkOiAoKSA9PiB2b2lkO1xuICBvblNraXBUdXRvcmlhbHM6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlR2xvc3Nhcnk6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25OZXh0TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlNaXNzaW9uOiAoKSA9PiB2b2lkO1xuICBvbkF1dG9IaW50OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiVUkge1xuICBwcml2YXRlIGNiOiBVSUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBzbGlkZXJFbHM6IFBhcnRpYWw8UmVjb3JkPFdhdmVmcm9udE1vZGVLZXksIEhUTUxJbnB1dEVsZW1lbnQ+PiA9IHt9O1xuICBwcml2YXRlIHNsaWRlclZhbEVsczogUGFydGlhbDxSZWNvcmQ8V2F2ZWZyb250TW9kZUtleSwgSFRNTEVsZW1lbnQ+PiA9IHt9O1xuICBwcml2YXRlIGxhc3RTdGFnZVJlbmRlcmVkOiBudW1iZXIgPSAtMTtcbiAgcHJpdmF0ZSBsYXN0TWlzc2lvblJlbmRlcmVkOiBudW1iZXIgPSAtMTtcbiAgcHJpdmF0ZSBsYXN0V2l6YXJkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RQbGFuZXRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kU3RhdGljTGlzdGVuZXJzKCk7XG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5wb3B1bGF0ZU1pc3Npb25NZW51KCk7XG4gIH1cblxuICBwcml2YXRlIGVsPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gICAgcmV0dXJuIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBUO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljTGlzdGVuZXJzKCk6IHZvaWQge1xuICAgIHRoaXMuZWwoJ2J0bi1sYXVuY2gnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25MYXVuY2hMYWIoKSk7XG4gICAgdGhpcy5lbCgnYnRuLWdsb3NzYXJ5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlR2xvc3NhcnkoKSk7XG4gICAgdGhpcy5lbCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlR2xvc3NhcnkoKSk7XG4gICAgdGhpcy5lbCgnYnRuLW11dGUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgdGhpcy5lbCgnYnRuLXdpemFyZC1uZXh0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uRGlzbWlzc1dpemFyZCgpKTtcbiAgICB0aGlzLmVsKCdidG4td2l6YXJkLXNraXAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ta2lwVHV0b3JpYWxzKCkpO1xuXG4gICAgdGhpcy5lbCgnYnRuLWFvLWxvY2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25BZHZhbmNlU3RhZ2UoMikpO1xuICAgIHRoaXMuZWwoJ2J0bi1hby1hc3Npc3QnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25BdXRvSGludCgpKTtcblxuICAgIHRoaXMuZWwoJ2J0bi1kZXBsb3ktY29yb25hZ3JhcGgnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVDb3JvbmFncmFwaCgpKTtcbiAgICB0aGlzLmVsKCdidG4tZGVwbG95LXN0YXJzaGFkZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZVN0YXJzaGFkZSgpKTtcbiAgICB0aGlzLmVsKCdidG4tc3RhcnNoYWRlLWxvY2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25BZHZhbmNlU3RhZ2UoMykpO1xuXG4gICAgY29uc3Qgc3hTbGlkZXIgPSB0aGlzLmVsPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItc2hhZGUteCcpO1xuICAgIGNvbnN0IHN5U2xpZGVyID0gdGhpcy5lbDxIVE1MSW5wdXRFbGVtZW50Pignc2xpZGVyLXNoYWRlLXknKTtcbiAgICBzeFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+XG4gICAgICB0aGlzLmNiLm9uU3RhcnNoYWRlU2xpZGVyQ2hhbmdlKCd4JywgcGFyc2VGbG9hdChzeFNsaWRlci52YWx1ZSkpXG4gICAgKTtcbiAgICBzeVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+XG4gICAgICB0aGlzLmNiLm9uU3RhcnNoYWRlU2xpZGVyQ2hhbmdlKCd5JywgcGFyc2VGbG9hdChzeVNsaWRlci52YWx1ZSkpXG4gICAgKTtcblxuICAgIC8vIFRhY3RpbGUgdGhydXN0ZXIgcGFkIGJ1dHRvbnMgKHN1cHBvcnQgcHJlc3MtYW5kLWhvbGQgb24gbW91c2UgJiB0b3VjaClcbiAgICBjb25zdCBiaW5kVGhydXN0ZXIgPSAoaWQ6IHN0cmluZywgZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5lbChpZCk7XG4gICAgICBjb25zdCBzdGFydCA9IChlOiBFdmVudCkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2Iub25UaHJ1c3RlckhvbGQoZHgsIGR5KTtcbiAgICAgIH07XG4gICAgICBjb25zdCBzdG9wID0gKCkgPT4gdGhpcy5jYi5vblRocnVzdGVySG9sZCgwLCAwKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHN0YXJ0KTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBzdG9wKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCBzdG9wKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgc3RvcCk7XG4gICAgfTtcbiAgICBiaW5kVGhydXN0ZXIoJ2J0bi10aHJ1c3QtdXAnLCAwLCAtMSk7XG4gICAgYmluZFRocnVzdGVyKCdidG4tdGhydXN0LWRvd24nLCAwLCAxKTtcbiAgICBiaW5kVGhydXN0ZXIoJ2J0bi10aHJ1c3QtbGVmdCcsIC0xLCAwKTtcbiAgICBiaW5kVGhydXN0ZXIoJ2J0bi10aHJ1c3QtcmlnaHQnLCAxLCAwKTtcblxuICAgIHRoaXMuZWwoJ2J0bi1zdGFydC1leHBvc3VyZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0RXhwb3N1cmUoKSk7XG4gICAgdGhpcy5lbCgnYnRuLW5leHQtbWlzc2lvbicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk5leHRNaXNzaW9uKCkpO1xuICAgIHRoaXMuZWwoJ2J0bi1yZXBsYXktbWlzc2lvbicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlcGxheU1pc3Npb24oKSk7XG5cbiAgICBjb25zdCBtaXNzaW9uU2VsZWN0ID0gdGhpcy5lbDxIVE1MU2VsZWN0RWxlbWVudD4oJ21pc3Npb24tc2VsZWN0Jyk7XG4gICAgbWlzc2lvblNlbGVjdC5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU2VsZWN0TWlzc2lvbihwYXJzZUludChtaXNzaW9uU2VsZWN0LnZhbHVlLCAxMCkgfHwgMCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgY29uc3QgbGlzdCA9IHRoaXMuZWwoJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgICBsaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBHTE9TU0FSWV9JVEVNUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm0tcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtpdGVtLnRlcm19PC9zcGFuPlxuICAgICAgICAgICR7aXRlbS51bml0ID8gYDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdW5pdFwiPiR7aXRlbS51bml0fTwvc3Bhbj5gIDogJyd9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7aXRlbS5wbGFpbkRlZn08L3A+XG4gICAgICAgIDxwIGNsYXNzPVwiZ2xvc3NhcnktcmVhbFwiPjxzdHJvbmc+UmVhbCBPYnNlcnZhdG9yeTo8L3N0cm9uZz4gJHtpdGVtLnJlYWxXb3JsZH08L3A+XG4gICAgICBgO1xuICAgICAgbGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlTWlzc2lvbk1lbnUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZWN0ID0gdGhpcy5lbDxIVE1MU2VsZWN0RWxlbWVudD4oJ21pc3Npb24tc2VsZWN0Jyk7XG4gICAgc2VsZWN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgbSBvZiBNSVNTSU9OUykge1xuICAgICAgY29uc3Qgb3B0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnb3B0aW9uJyk7XG4gICAgICBvcHQudmFsdWUgPSBTdHJpbmcobS5pbmRleCk7XG4gICAgICBvcHQudGV4dENvbnRlbnQgPSBgTSR7bS5pbmRleCArIDF9OiAke20uc3Rhck5hbWV9YDtcbiAgICAgIHNlbGVjdC5hcHBlbmRDaGlsZChvcHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZE1vZGVTbGlkZXJzKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gZ2V0QWN0aXZlTWlzc2lvbihzdGF0ZSk7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5lbCgnYW8tc2xpZGVycy1jb250YWluZXInKTtcbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5zbGlkZXJFbHMgPSB7fTtcbiAgICB0aGlzLnNsaWRlclZhbEVscyA9IHt9O1xuXG4gICAgZm9yIChjb25zdCBrZXkgb2YgbWlzc2lvbi5hY3RpdmVNb2Rlcykge1xuICAgICAgY29uc3QgZGVmID0gV0FWRUZST05UX01PREVTW2tleV07XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnc2xpZGVyLXJvdyc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWhlYWRlclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLWxhYmVsXCI+JHtkZWYubGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGlkPVwidmFsLW1vZGUtJHtrZXl9XCI+MC4wMDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxpbnB1dCB0eXBlPVwicmFuZ2VcIiBtaW49XCItMVwiIG1heD1cIjFcIiBzdGVwPVwiMC4wMlwiIHZhbHVlPVwiJHtzdGF0ZS5taXJyb3JNb2Rlc1trZXldfVwiXG4gICAgICAgICAgICAgICBpZD1cInNsaWRlci1tb2RlLSR7a2V5fVwiIGNsYXNzPVwib3B0aWNzLXNsaWRlclwiIGFyaWEtbGFiZWw9XCIke2RlZi5sYWJlbH1cIiAvPlxuICAgICAgYDtcbiAgICAgIGNvbnRhaW5lci5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgY29uc3QgaW5wdXQgPSByb3cucXVlcnlTZWxlY3RvcignaW5wdXQnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgICAgY29uc3QgdmFsRWwgPSByb3cucXVlcnlTZWxlY3RvcignLnNsaWRlci12YWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIHRoaXMuc2xpZGVyRWxzW2tleV0gPSBpbnB1dDtcbiAgICAgIHRoaXMuc2xpZGVyVmFsRWxzW2tleV0gPSB2YWxFbDtcbiAgICAgIGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uTW9kZVNsaWRlckNoYW5nZShrZXksIHBhcnNlRmxvYXQoaW5wdXQudmFsdWUpKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gZ2V0QWN0aXZlTWlzc2lvbihzdGF0ZSk7XG5cbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIHRoaXMuZWwoJ3RpdGxlLW92ZXJsYXknKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuZWwoJ2h1ZC1yb290JykuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLmVsKCdtaXNzaW9uLWNvbXBsZXRlLW92ZXJsYXknKS5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ2hpZGRlbicsXG4gICAgICBzdGF0ZS5zY3JlZW4gIT09ICdtaXNzaW9uX2NvbXBsZXRlJ1xuICAgICk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiBpY29uL3N0YXRlXG4gICAgY29uc3QgbXV0ZUJ0biA9IHRoaXMuZWwoJ2J0bi1tdXRlJyk7XG4gICAgbXV0ZUJ0bi50ZXh0Q29udGVudCA9IHN0YXRlLm11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIEF1ZGlvJztcbiAgICBtdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKHN0YXRlLm11dGVkKSk7XG5cbiAgICAvLyBHbG9zc2FyeSBtb2RhbFxuICAgIHRoaXMuZWwoJ2dsb3NzYXJ5LW1vZGFsJykuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN0YXRlLmdsb3NzYXJ5T3Blbik7XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCBzbGlkZXJzIHdoZW4gbWlzc2lvbiBjaGFuZ2VzXG4gICAgaWYgKHRoaXMubGFzdE1pc3Npb25SZW5kZXJlZCAhPT0gc3RhdGUubWlzc2lvbkluZGV4KSB7XG4gICAgICB0aGlzLmxhc3RNaXNzaW9uUmVuZGVyZWQgPSBzdGF0ZS5taXNzaW9uSW5kZXg7XG4gICAgICB0aGlzLnJlYnVpbGRNb2RlU2xpZGVycyhzdGF0ZSk7XG4gICAgICB0aGlzLmVsPEhUTUxTZWxlY3RFbGVtZW50PignbWlzc2lvbi1zZWxlY3QnKS52YWx1ZSA9IFN0cmluZyhzdGF0ZS5taXNzaW9uSW5kZXgpO1xuICAgICAgdGhpcy5lbCgnaHVkLXN0YXItc3VidGl0bGUnKS50ZXh0Q29udGVudCA9IGAke21pc3Npb24uc3Rhck5hbWV9IFx1MjAyMiAke21pc3Npb24uZGlzdGFuY2VMeX0gbHlgO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0b3AgdGVsZW1ldHJ5IHJlYWRvdXRzXG4gICAgdGhpcy5lbCgncmVhZG91dC1jb250cmFzdCcpLmlubmVySFRNTCA9IGAxMDxzdXA+LSR7c3RhdGUuY29udHJhc3RFeHAudG9GaXhlZCgxKX08L3N1cD5gO1xuICAgIHRoaXMuZWwoJ3JlYWRvdXQtd2F2ZWZyb250JykudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLndhdmVmcm9udEVycm9yTm0pfSBubWA7XG4gICAgdGhpcy5lbCgncmVhZG91dC1vZmZzZXQnKS50ZXh0Q29udGVudCA9IHN0YXRlLnN0YXJzaGFkZURlcGxveWVkXG4gICAgICA/IGAke3N0YXRlLmFsaWdubWVudE9mZnNldE0udG9GaXhlZCgxKX0gbWBcbiAgICAgIDogJ1NUT1dFRCc7XG5cbiAgICAvLyBDb2xvci1jb2RlIHRlbGVtZXRyeSBoZWFsdGhcbiAgICB0aGlzLmVsKCdyZWFkb3V0LXdhdmVmcm9udCcpLmNsYXNzTGlzdC50b2dnbGUoJ21ldHJpYy1nb29kJywgc3RhdGUuYW9Mb2NrZWQpO1xuICAgIHRoaXMuZWwoJ3JlYWRvdXQtY29udHJhc3QnKS5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ21ldHJpYy1nb29kJyxcbiAgICAgIHN0YXRlLmNvbnRyYXN0RXhwID49IG1pc3Npb24udGFyZ2V0Q29udHJhc3RFeHBcbiAgICApO1xuICAgIHRoaXMuZWwoJ3JlYWRvdXQtb2Zmc2V0JykuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdtZXRyaWMtZ29vZCcsXG4gICAgICBzdGF0ZS5zdGFyc2hhZGVEZXBsb3llZCAmJiBzdGF0ZS5hbGlnbm1lbnRPZmZzZXRNIDw9IDMuNVxuICAgICk7XG5cbiAgICAvLyBTdGFnZSBzdGVwcGVyIHBpbGxzXG4gICAgZm9yIChsZXQgcyA9IDE7IHMgPD0gMzsgcysrKSB7XG4gICAgICBjb25zdCBwaWxsID0gdGhpcy5lbChgc3RlcC1waWxsLSR7c31gKTtcbiAgICAgIHBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUuc3RhZ2UgPT09IHMpO1xuICAgICAgcGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc3RhdGUuc3RhZ2UgPiBzKTtcbiAgICB9XG5cbiAgICAvLyBTaG93IGFjdGl2ZSBzdGFnZSBjb250cm9sIHBhbmVsXG4gICAgaWYgKHRoaXMubGFzdFN0YWdlUmVuZGVyZWQgIT09IHN0YXRlLnN0YWdlKSB7XG4gICAgICB0aGlzLmxhc3RTdGFnZVJlbmRlcmVkID0gc3RhdGUuc3RhZ2U7XG4gICAgICB0aGlzLmVsKCdzdGFnZTEtY29udHJvbHMnKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zdGFnZSAhPT0gMSk7XG4gICAgICB0aGlzLmVsKCdzdGFnZTItY29udHJvbHMnKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zdGFnZSAhPT0gMik7XG4gICAgICB0aGlzLmVsKCdzdGFnZTMtY29udHJvbHMnKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zdGFnZSAhPT0gMyk7XG4gICAgfVxuXG4gICAgLy8gU3RhZ2UgMSB1cGRhdGVzXG4gICAgaWYgKHN0YXRlLnN0YWdlID09PSAxKSB7XG4gICAgICBjb25zdCBzdHJlaGxQY3QgPSBNYXRoLnJvdW5kKHN0YXRlLnN0cmVobFJhdGlvICogMTAwKTtcbiAgICAgIHRoaXMuZWwoJ3N0cmVobC12YWx1ZScpLnRleHRDb250ZW50ID0gYCR7c3RyZWhsUGN0fSVgO1xuICAgICAgdGhpcy5lbCgnc3RyZWhsLWJhci1maWxsJykuc3R5bGUud2lkdGggPSBgJHtzdHJlaGxQY3R9JWA7XG4gICAgICB0aGlzLmVsKCdhby10YXJnZXQtbm90ZScpLnRleHRDb250ZW50ID0gc3RhdGUuYW9Mb2NrZWRcbiAgICAgICAgPyBgV2F2ZWZyb250IGZsYXQhICg8ICR7bWlzc2lvbi50YXJnZXRXYXZlZnJvbnRObX0gbm0gdGFyZ2V0KWBcbiAgICAgICAgOiBgVGFyZ2V0OiA8ICR7bWlzc2lvbi50YXJnZXRXYXZlZnJvbnRObX0gbm0gZXJyb3JgO1xuXG4gICAgICBjb25zdCBsb2NrQnRuID0gdGhpcy5lbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1hby1sb2NrJyk7XG4gICAgICBsb2NrQnRuLmRpc2FibGVkID0gIXN0YXRlLmFvTG9ja2VkO1xuICAgICAgbG9ja0J0bi50ZXh0Q29udGVudCA9IHN0YXRlLmFvTG9ja2VkXG4gICAgICAgID8gJ0xvY2sgTWlycm9yIFx1MjE5MiBTdGFnZSAyJ1xuICAgICAgICA6IGBGbGF0dGVuIHRvIDwgJHttaXNzaW9uLnRhcmdldFdhdmVmcm9udE5tfSBubWA7XG5cbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIG1pc3Npb24uYWN0aXZlTW9kZXMpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSB0aGlzLnNsaWRlckVsc1trZXldO1xuICAgICAgICBjb25zdCB2YWxFbCA9IHRoaXMuc2xpZGVyVmFsRWxzW2tleV07XG4gICAgICAgIGlmIChpbnB1dCAmJiBkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSBpbnB1dCkge1xuICAgICAgICAgIGlucHV0LnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUubWlycm9yTW9kZXNba2V5XSAqIDEwMCkgLyAxMDApO1xuICAgICAgICB9XG4gICAgICAgIGlmICh2YWxFbCkge1xuICAgICAgICAgIHZhbEVsLnRleHRDb250ZW50ID0gc3RhdGUubWlycm9yTW9kZXNba2V5XS50b0ZpeGVkKDIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RhZ2UgMiB1cGRhdGVzXG4gICAgaWYgKHN0YXRlLnN0YWdlID09PSAyKSB7XG4gICAgICBjb25zdCBjb3JCdG4gPSB0aGlzLmVsKCdidG4tZGVwbG95LWNvcm9uYWdyYXBoJyk7XG4gICAgICBjb3JCdG4udGV4dENvbnRlbnQgPSBzdGF0ZS5jb3JvbmFncmFwaERlcGxveWVkXG4gICAgICAgID8gJ1x1MjcxMyBDb3JvbmFncmFwaCBBY3RpdmUnXG4gICAgICAgIDogJzEuIERlcGxveSBDb3JvbmFncmFwaCc7XG4gICAgICBjb3JCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLWFjdGl2ZScsIHN0YXRlLmNvcm9uYWdyYXBoRGVwbG95ZWQpO1xuXG4gICAgICBjb25zdCBzaGFkZUJ0biA9IHRoaXMuZWwoJ2J0bi1kZXBsb3ktc3RhcnNoYWRlJyk7XG4gICAgICBzaGFkZUJ0bi50ZXh0Q29udGVudCA9IHN0YXRlLnN0YXJzaGFkZURlcGxveWVkXG4gICAgICAgID8gJ1x1MjcxMyBTdGFyc2hhZGUgRGVwbG95ZWQgKDUwLDAwMCBrbSknXG4gICAgICAgIDogJzIuIERlcGxveSBQZXRhbCBTdGFyc2hhZGUnO1xuICAgICAgc2hhZGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLWFjdGl2ZScsIHN0YXRlLnN0YXJzaGFkZURlcGxveWVkKTtcblxuICAgICAgY29uc3Qgc3hTbGlkZXIgPSB0aGlzLmVsPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItc2hhZGUteCcpO1xuICAgICAgY29uc3Qgc3lTbGlkZXIgPSB0aGlzLmVsPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItc2hhZGUteScpO1xuICAgICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHN4U2xpZGVyKSBzeFNsaWRlci52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHN0YXRlLnN0YXJzaGFkZVgpKTtcbiAgICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSBzeVNsaWRlcikgc3lTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzdGF0ZS5zdGFyc2hhZGVZKSk7XG4gICAgICBzeFNsaWRlci5kaXNhYmxlZCA9ICFzdGF0ZS5zdGFyc2hhZGVEZXBsb3llZDtcbiAgICAgIHN5U2xpZGVyLmRpc2FibGVkID0gIXN0YXRlLnN0YXJzaGFkZURlcGxveWVkO1xuXG4gICAgICB0aGlzLmVsKCdzdGFnZTItdGFyZ2V0LW5vdGUnKS50ZXh0Q29udGVudCA9IHN0YXRlLnN0YXJzaGFkZUxvY2tlZFxuICAgICAgICA/IGAxMFx1MjA3QiR7c3RhdGUuY29udHJhc3RFeHAudG9GaXhlZCgxKX0gQ29udHJhc3QgQWNoaWV2ZWQhIFJlYWR5IHRvIHBob3RvZ3JhcGguYFxuICAgICAgICA6IGBHb2FsOiBBbGlnbiBTdGFyc2hhZGUgXHUyMjY0IDMuNSBtICYgcmVhY2ggMTBcdTIwN0Ike21pc3Npb24udGFyZ2V0Q29udHJhc3RFeHAudG9GaXhlZCgxKX0gY29udHJhc3RgO1xuXG4gICAgICBjb25zdCBsb2NrQnRuID0gdGhpcy5lbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFyc2hhZGUtbG9jaycpO1xuICAgICAgbG9ja0J0bi5kaXNhYmxlZCA9ICFzdGF0ZS5zdGFyc2hhZGVMb2NrZWQ7XG4gICAgICBsb2NrQnRuLnRleHRDb250ZW50ID0gc3RhdGUuc3RhcnNoYWRlTG9ja2VkXG4gICAgICAgID8gJ0xvY2sgQWxpZ25tZW50IFx1MjE5MiBTdGFnZSAzJ1xuICAgICAgICA6ICdDZW50ZXIgU3RhcnNoYWRlIG9uIFN0YXInO1xuICAgIH1cblxuICAgIC8vIFN0YWdlIDMgdXBkYXRlc1xuICAgIGlmIChzdGF0ZS5zdGFnZSA9PT0gMykge1xuICAgICAgY29uc3QgZXhwQnRuID0gdGhpcy5lbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydC1leHBvc3VyZScpO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5leHBvc3VyZVByb2dyZXNzICogMTAwKTtcbiAgICAgIHRoaXMuZWwoJ2V4cG9zdXJlLWJhci1maWxsJykuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICAgIGlmIChzdGF0ZS5leHBvc3VyZUNvbXBsZXRlKSB7XG4gICAgICAgIGV4cEJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIGV4cEJ0bi50ZXh0Q29udGVudCA9ICdcdTI3MTMgTG9uZyBFeHBvc3VyZSBDb21wbGV0ZSc7XG4gICAgICAgIHRoaXMuZWwoJ3N0YWdlMy1zdGF0dXMnKS50ZXh0Q29udGVudCA9IGBEaXNjb3ZlcmVkICR7c3RhdGUuZGlzY292ZXJlZENvdW50fSAvICR7c3RhdGUucGxhbmV0cy5sZW5ndGh9IGV4b3BsYW5ldHMgXHUyMDE0IHRhcCBnbG93aW5nIGRvdHMgaW4gdmlld3BvcnQhYDtcbiAgICAgIH0gZWxzZSBpZiAoc3RhdGUuaXNFeHBvc2luZykge1xuICAgICAgICBleHBCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICBleHBCdG4udGV4dENvbnRlbnQgPSBgSW50ZWdyYXRpbmcgUGhvdG9ucy4uLiAke3BjdH0lYDtcbiAgICAgICAgdGhpcy5lbCgnc3RhZ2UzLXN0YXR1cycpLnRleHRDb250ZW50ID0gJ0NvbGxlY3RpbmcgZmFpbnQgcGxhbmV0YXJ5IGxpZ2h0IGFib3ZlIG5vaXNlIGZsb29yLi4uJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGV4cEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgICBleHBCdG4udGV4dENvbnRlbnQgPSAnU3RhcnQgTG9uZyBFeHBvc3VyZSc7XG4gICAgICAgIHRoaXMuZWwoJ3N0YWdlMy1zdGF0dXMnKS50ZXh0Q29udGVudCA9ICdPcGVuIGNhbWVyYSBzaHV0dGVyIHRvIHJldmVhbCBoaWRkZW4gb3JiaXRpbmcgd29ybGRzLic7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3luY1BsYW5ldExvZyhzdGF0ZSk7XG4gICAgfVxuXG4gICAgLy8gQ29uY2VwdCBXaXphcmQgcG9wLXVwXG4gICAgY29uc3Qgd2l6T3ZlcmxheSA9IHRoaXMuZWwoJ3dpemFyZC1vdmVybGF5Jyk7XG4gICAgaWYgKHN0YXRlLmFjdGl2ZVdpemFyZCkge1xuICAgICAgd2l6T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLmxhc3RXaXphcmRJZCAhPT0gc3RhdGUuYWN0aXZlV2l6YXJkLmlkKSB7XG4gICAgICAgIHRoaXMubGFzdFdpemFyZElkID0gc3RhdGUuYWN0aXZlV2l6YXJkLmlkO1xuICAgICAgICB0aGlzLmVsKCd3aXphcmQtYmFkZ2UnKS50ZXh0Q29udGVudCA9IHN0YXRlLmFjdGl2ZVdpemFyZC5iYWRnZTtcbiAgICAgICAgdGhpcy5lbCgnd2l6YXJkLXRpdGxlJykudGV4dENvbnRlbnQgPSBzdGF0ZS5hY3RpdmVXaXphcmQudGl0bGU7XG4gICAgICAgIHRoaXMuZWwoJ3dpemFyZC1ib2R5JykudGV4dENvbnRlbnQgPSBzdGF0ZS5hY3RpdmVXaXphcmQuYm9keTtcbiAgICAgICAgdGhpcy5lbCgnd2l6YXJkLWFuYWxvZ3knKS50ZXh0Q29udGVudCA9IHN0YXRlLmFjdGl2ZVdpemFyZC5hbmFsb2d5O1xuICAgICAgICB0aGlzLmVsKCd3aXphcmQtdGlwJykudGV4dENvbnRlbnQgPSBzdGF0ZS5hY3RpdmVXaXphcmQudGlwO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB3aXpPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5sYXN0V2l6YXJkSWQgPSBudWxsO1xuICAgIH1cblxuICAgIC8vIE1pc3Npb24gQ29tcGxldGUgc3VtbWFyeVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdtaXNzaW9uX2NvbXBsZXRlJykge1xuICAgICAgdGhpcy5lbCgnY29tcGxldGUtdGl0bGUnKS50ZXh0Q29udGVudCA9IGAke21pc3Npb24uc3Rhck5hbWV9IFN1cnZleSBDb21wbGV0ZSFgO1xuICAgICAgdGhpcy5lbCgnY29tcGxldGUtc3RhdHMnKS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+PHNwYW4+RXhvcGxhbmV0cyBDb25maXJtZWQ8L3NwYW4+PHN0cm9uZz4ke3N0YXRlLmRpc2NvdmVyZWRDb3VudH0gLyAke3N0YXRlLnBsYW5ldHMubGVuZ3RofTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2PjxzcGFuPlBlYWsgU3RhcmxpZ2h0IFN1cHByZXNzaW9uPC9zcGFuPjxzdHJvbmc+MTBcdTIwN0Ike3N0YXRlLmNvbnRyYXN0RXhwLnRvRml4ZWQoMSl9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXY+PHNwYW4+TGFiIFNjb3JlPC9zcGFuPjxzdHJvbmc+JHtzdGF0ZS5zY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBoYXNOZXh0ID0gc3RhdGUubWlzc2lvbkluZGV4IDwgTUlTU0lPTlMubGVuZ3RoIC0gMTtcbiAgICAgIHRoaXMuZWwoJ2J0bi1uZXh0LW1pc3Npb24nKS50ZXh0Q29udGVudCA9IGhhc05leHRcbiAgICAgICAgPyBgTmV4dDogJHtNSVNTSU9OU1tzdGF0ZS5taXNzaW9uSW5kZXggKyAxXS5zdGFyTmFtZX1gXG4gICAgICAgIDogJ1N1cnZleSBBbGwgU3lzdGVtcyBBZ2Fpbic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGxhbmV0TG9nKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0RWwgPSB0aGlzLmVsKCdwbGFuZXQtbG9nLWxpc3QnKTtcbiAgICAvLyBSZWJ1aWxkIGNsZWFubHkgd2hlbiBkaXNjb3ZlcnkgY291bnQgb3Igc2VsZWN0aW9uIGNoYW5nZXNcbiAgICBjb25zdCBzaWcgPSBgJHtzdGF0ZS5kaXNjb3ZlcmVkQ291bnR9OiR7c3RhdGUuc2VsZWN0ZWRQbGFuZXRJZCA/PyAnJ306JHtzdGF0ZS5leHBvc3VyZUNvbXBsZXRlfWA7XG4gICAgaWYgKHRoaXMubGFzdFBsYW5ldElkID09PSBzaWcpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGFuZXRJZCA9IHNpZztcblxuICAgIGxpc3RFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc3RhdGUucGxhbmV0cykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgcGxhbmV0LWNhcmQgJHtwLmRpc2NvdmVyZWQgPyAnZGlzY292ZXJlZCcgOiAnbG9ja2VkJ30gJHtcbiAgICAgICAgc3RhdGUuc2VsZWN0ZWRQbGFuZXRJZCA9PT0gcC5pZCA/ICdzZWxlY3RlZCcgOiAnJ1xuICAgICAgfWA7XG4gICAgICBpZiAocC5kaXNjb3ZlcmVkKSB7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwbGFuZXQtY2FyZC1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBsYW5ldC1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtwLmNvbG9yfTtib3gtc2hhZG93OjAgMCA4cHggJHtwLmdsb3dDb2xvcn1cIj48L3NwYW4+XG4gICAgICAgICAgICA8c3Ryb25nPiR7cC5uYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwbGFuZXQtYXVcIj4ke3Aub3JiaXRBdX0gQVU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBsYW5ldC10eXBlXCI+JHtwLnR5cGV9IFx1MjAyMiAke3AuaGFiaXRhYmlsaXR5fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwbGFuZXQtZmFjdFwiPiR7cC5mYWN0fTwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBsYW5ldC1jYXJkLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGxhbmV0LWRvdCB1bmtub3duXCI+PC9zcGFuPlxuICAgICAgICAgICAgPHN0cm9uZz5VbmNvbmZpcm1lZCBTaWduYWw8L3N0cm9uZz5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGxhbmV0LWF1XCI+Pz8/IEFVPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwbGFuZXQtdHlwZVwiPiR7XG4gICAgICAgICAgICBzdGF0ZS5leHBvc3VyZUNvbXBsZXRlXG4gICAgICAgICAgICAgID8gJ1RhcCB0aGUgcHVsc2luZyBibHVlIHJpbmcgaW4gdGhlIHRlbGVzY29wZSB2aWV3IHRvIGNvbmZpcm0uJ1xuICAgICAgICAgICAgICA6ICdSdW4gTG9uZyBFeHBvc3VyZSB0byBkZXRlY3QgdGhpcyB3b3JsZC4nXG4gICAgICAgICAgfTwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfVxuICAgICAgbGlzdEVsLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2hvd0Rpc2NvdmVyeVRvYXN0KHBsYW5ldDogRXhvcGxhbmV0RGVmKTogdm9pZCB7XG4gIGNvbnN0IHRvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2NvdmVyeS10b2FzdCcpO1xuICBpZiAoIXRvYXN0KSByZXR1cm47XG4gIHRvYXN0LmlubmVySFRNTCA9IGA8c3Ryb25nPk5FVyBFWE9QTEFORVQgTE9HR0VEOjwvc3Ryb25nPiAke3BsYW5ldC5uYW1lfSBcdTIwMTQgJHtwbGFuZXQudHlwZX0gKCR7cGxhbmV0Lm9yYml0QXV9IEFVKWA7XG4gIHRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB0b2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIHdpbmRvdy5jbGVhclRpbWVvdXQoKHRvYXN0IGFzIHVua25vd24gYXMgeyBfdGlkPzogbnVtYmVyIH0pLl90aWQpO1xuICAodG9hc3QgYXMgdW5rbm93biBhcyB7IF90aWQ/OiBudW1iZXIgfSkuX3RpZCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICB0b2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH0sIDM2MDApO1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTUlTU0lPTlMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHtcbiAgREVGQVVMVF9TQVZFLFxuICBhZHZhbmNlVG9TdGFnZSxcbiAgYXBwbHlNaXJyb3JHcmlkTnVkZ2UsXG4gIGF1dG9BbGlnbkN1cnJlbnRTdGFnZSxcbiAgY2xhbXAsXG4gIGNyZWF0ZUluaXRpYWxTdGF0ZSxcbiAgZGlzbWlzc0FjdGl2ZVdpemFyZCxcbiAgbG9hZE1pc3Npb25JbnRvU3RhdGUsXG4gIHJlY29tcHV0ZU9wdGljcyxcbiAgc3RlcFNpbXVsYXRpb24sXG4gIHRhZ1BsYW5ldCxcbn0gZnJvbSAnLi9vcHRpY3MnO1xuaW1wb3J0IHsgT3B0aWNzUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IFNhdmVEYXRhLCBTaW11bGF0aW9uU3RhdGUsIFdhdmVmcm9udE1vZGVLZXkgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExhYlVJLCBzaG93RGlzY292ZXJ5VG9hc3QgfSBmcm9tICcuL3VpJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc3RhcnNoYWRlX29wdGljc19sYWJfdjEnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHJhd1NhdmUgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICBjb25zdCBoeWRyYXRlZFNhdmU6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkTWlzc2lvbnM6IEFycmF5LmlzQXJyYXkocmF3U2F2ZT8uY29tcGxldGVkTWlzc2lvbnMpXG4gICAgICA/IHJhd1NhdmUuY29tcGxldGVkTWlzc2lvbnNcbiAgICAgIDogW10sXG4gICAgdG90YWxEaXNjb3ZlcmllczogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmU/LnRvdGFsRGlzY292ZXJpZXMpXG4gICAgICA/IE51bWJlcihyYXdTYXZlLnRvdGFsRGlzY292ZXJpZXMpXG4gICAgICA6IDAsXG4gICAgYmVzdENvbnRyYXN0RXhwOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZT8uYmVzdENvbnRyYXN0RXhwKVxuICAgICAgPyBOdW1iZXIocmF3U2F2ZS5iZXN0Q29udHJhc3RFeHApXG4gICAgICA6IDQuMCxcbiAgICB0dXRvcmlhbHNFbmFibGVkOlxuICAgICAgdHlwZW9mIHJhd1NhdmU/LnR1dG9yaWFsc0VuYWJsZWQgPT09ICdib29sZWFuJyA/IHJhd1NhdmUudHV0b3JpYWxzRW5hYmxlZCA6IHRydWUsXG4gICAgbXV0ZWQ6IHR5cGVvZiByYXdTYXZlPy5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gcmF3U2F2ZS5tdXRlZCA6IGZhbHNlLFxuICB9O1xuXG4gIGNvbnN0IHN0YXRlOiBTaW11bGF0aW9uU3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoaHlkcmF0ZWRTYXZlKTtcblxuICBjb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgc2Z4Vm9sdW1lOiAwLjYyLFxuICAgIG11dGVkOiBzdGF0ZS5tdXRlZCxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3N0YXJzaGFkZV9vcHRpY3NfbXV0ZScsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgfSk7XG5cbiAgbGV0IGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIGxldCBhdWRpb1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdCBlbnN1cmVBdWRpb1JlYWR5ID0gKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghYXVkaW9Mb2FkZWQpIHtcbiAgICAgIGF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIHZvaWQgYXVkaW9cbiAgICAgICAgLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X2xhYi5tcDMnLFxuICAgICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICAgICAgYWN0dWF0b3I6ICdhc3NldHMvYXVkaW8vYWN0dWF0b3Iud2F2JyxcbiAgICAgICAgICB0aHJ1c3RlcjogJ2Fzc2V0cy9hdWRpby90aHJ1c3Rlci53YXYnLFxuICAgICAgICAgIGxvY2s6ICdhc3NldHMvYXVkaW8vbG9ja19jaGltZS53YXYnLFxuICAgICAgICAgIHNodXR0ZXI6ICdhc3NldHMvYXVkaW8vc2h1dHRlci53YXYnLFxuICAgICAgICAgIGRpc2NvdmVyOiAnYXNzZXRzL2F1ZGlvL2Rpc2NvdmVyLndhdicsXG4gICAgICAgICAgY29tcGxldGU6ICdhc3NldHMvYXVkaW8vY29tcGxldGUud2F2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIGlmICghYXVkaW9TdGFydGVkICYmICFzdGF0ZS5tdXRlZCkge1xuICAgICAgICAgICAgYXVkaW9TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiAxMjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICghYXVkaW9TdGFydGVkICYmICFzdGF0ZS5tdXRlZCkge1xuICAgICAgYXVkaW9TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHBsYXlTZnggPSAoa2V5OiBzdHJpbmcsIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pID0+IHtcbiAgICBpZiAoc3RhdGUubXV0ZWQpIHJldHVybjtcbiAgICBhdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH07XG5cbiAgY29uc3QgYnVpbGRTYXZlUGF5bG9hZCA9ICgpOiBTYXZlRGF0YSA9PiAoe1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkTWlzc2lvbnM6IFsuLi5zdGF0ZS5jb21wbGV0ZWRNaXNzaW9uc10sXG4gICAgdG90YWxEaXNjb3Zlcmllczogc3RhdGUudG90YWxEaXNjb3ZlcmllcyxcbiAgICBiZXN0Q29udHJhc3RFeHA6IHN0YXRlLmJlc3RDb250cmFzdEV4cCxcbiAgICB0dXRvcmlhbHNFbmFibGVkOiBzdGF0ZS50dXRvcmlhbHNFbmFibGVkLFxuICAgIG11dGVkOiBzdGF0ZS5tdXRlZCxcbiAgfSk7XG5cbiAgY29uc3QgcGVyc2lzdFByb2dyZXNzID0gKCkgPT4ge1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBidWlsZFNhdmVQYXlsb2FkKCkpO1xuICB9O1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogYnVpbGRTYXZlUGF5bG9hZCgpIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gIGNvbnN0IG1haW5DYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3B0aWNzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBjb25zdCBvc2NDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3NjaWxsb3Njb3BlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBjb25zdCBtaXJyb3JDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlycm9yLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuXG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IE9wdGljc1JlbmRlcmVyKG1haW5DYW52YXMsIG9zY0NhbnZhcywgbWlycm9yQ2FudmFzKTtcbiAgcmVuZGVyZXIucmVzaXplKCk7XG5cbiAgY29uc3Qga2V5c0hlbGQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgbGV0IGJ1dHRvblRocnVzdGVyID0geyB4OiAwLCB5OiAwIH07XG4gIGxldCBkcmFnZ2luZ1N0YXJzaGFkZSA9IGZhbHNlO1xuICBsZXQgZHJhZ2dpbmdNaXJyb3IgPSBmYWxzZTtcbiAgbGV0IHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0IHVpID0gbmV3IExhYlVJKHtcbiAgICBvbkxhdW5jaExhYjogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGxvYWRNaXNzaW9uSW50b1N0YXRlKHN0YXRlLCAwKTtcbiAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgICAgcmVuZGVyZXIucmVzaXplKCk7XG4gICAgfSxcbiAgICBvblNlbGVjdE1pc3Npb246IChpZHgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBsb2FkTWlzc2lvbkludG9TdGF0ZShzdGF0ZSwgaWR4KTtcbiAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgIH0sXG4gICAgb25Nb2RlU2xpZGVyQ2hhbmdlOiAoa2V5OiBXYXZlZnJvbnRNb2RlS2V5LCB2YWx1ZTogbnVtYmVyKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICBzdGF0ZS5taXJyb3JNb2Rlc1trZXldID0gY2xhbXAodmFsdWUsIC0xLCAxKTtcbiAgICAgIGNvbnN0IHdhc0xvY2tlZCA9IHN0YXRlLmFvTG9ja2VkO1xuICAgICAgcmVjb21wdXRlT3B0aWNzKHN0YXRlKTtcbiAgICAgIHBsYXlTZngoJ2FjdHVhdG9yJywgeyB2b2x1bWU6IDAuNDUsIGppdHRlcjogMC4wOCB9KTtcbiAgICAgIGlmICghd2FzTG9ja2VkICYmIHN0YXRlLmFvTG9ja2VkKSB7XG4gICAgICAgIHBsYXlTZngoJ2xvY2snLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgIH1cbiAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgIH0sXG4gICAgb25BZHZhbmNlU3RhZ2U6IChzdGFnZSkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgaWYgKGFkdmFuY2VUb1N0YWdlKHN0YXRlLCBzdGFnZSkpIHtcbiAgICAgICAgcGxheVNmeCgnbG9jaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uVG9nZ2xlQ29yb25hZ3JhcGg6ICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHN0YXRlLmNvcm9uYWdyYXBoRGVwbG95ZWQgPSAhc3RhdGUuY29yb25hZ3JhcGhEZXBsb3llZDtcbiAgICAgIHJlY29tcHV0ZU9wdGljcyhzdGF0ZSk7XG4gICAgICBwbGF5U2Z4KHN0YXRlLmNvcm9uYWdyYXBoRGVwbG95ZWQgPyAnbG9jaycgOiAnY2xpY2snLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVTdGFyc2hhZGU6ICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHN0YXRlLnN0YXJzaGFkZURlcGxveWVkID0gIXN0YXRlLnN0YXJzaGFkZURlcGxveWVkO1xuICAgICAgcmVjb21wdXRlT3B0aWNzKHN0YXRlKTtcbiAgICAgIHBsYXlTZngoc3RhdGUuc3RhcnNoYWRlRGVwbG95ZWQgPyAnbG9jaycgOiAnY2xpY2snLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgIH0sXG4gICAgb25TdGFyc2hhZGVTbGlkZXJDaGFuZ2U6IChheGlzLCB2YWx1ZSkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgaWYgKCFzdGF0ZS5zdGFyc2hhZGVEZXBsb3llZCkgcmV0dXJuO1xuICAgICAgY29uc3Qgd2FzTG9ja2VkID0gc3RhdGUuc3RhcnNoYWRlTG9ja2VkO1xuICAgICAgaWYgKGF4aXMgPT09ICd4Jykgc3RhdGUuc3RhcnNoYWRlWCA9IGNsYW1wKHZhbHVlLCAtMTEwLCAxMTApO1xuICAgICAgZWxzZSBzdGF0ZS5zdGFyc2hhZGVZID0gY2xhbXAodmFsdWUsIC0xMTAsIDExMCk7XG4gICAgICByZWNvbXB1dGVPcHRpY3Moc3RhdGUpO1xuICAgICAgcGxheVNmeCgndGhydXN0ZXInLCB7IHZvbHVtZTogMC4zNSwgaml0dGVyOiAwLjEgfSk7XG4gICAgICBpZiAoIXdhc0xvY2tlZCAmJiBzdGF0ZS5zdGFyc2hhZGVMb2NrZWQpIHtcbiAgICAgICAgcGxheVNmeCgnbG9jaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICB9XG4gICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICB9LFxuICAgIG9uVGhydXN0ZXJIb2xkOiAoZHgsIGR5KSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICBidXR0b25UaHJ1c3RlciA9IHsgeDogZHgsIHk6IGR5IH07XG4gICAgICBpZiAoZHggIT09IDAgfHwgZHkgIT09IDApIHtcbiAgICAgICAgcGxheVNmeCgndGhydXN0ZXInLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uU3RhcnRFeHBvc3VyZTogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgaWYgKHN0YXRlLnN0YWdlID09PSAzICYmICFzdGF0ZS5pc0V4cG9zaW5nICYmICFzdGF0ZS5leHBvc3VyZUNvbXBsZXRlKSB7XG4gICAgICAgIHN0YXRlLmlzRXhwb3NpbmcgPSB0cnVlO1xuICAgICAgICBzdGF0ZS5leHBvc3VyZVByb2dyZXNzID0gMDtcbiAgICAgICAgcGxheVNmeCgnc2h1dHRlcicsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uRGlzbWlzc1dpemFyZDogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGRpc21pc3NBY3RpdmVXaXphcmQoc3RhdGUpO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvblNraXBUdXRvcmlhbHM6ICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBzdGF0ZS50dXRvcmlhbHNFbmFibGVkID0gZmFsc2U7XG4gICAgICBzdGF0ZS5hY3RpdmVXaXphcmQgPSBudWxsO1xuICAgICAgcGVyc2lzdFByb2dyZXNzKCk7XG4gICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlR2xvc3Nhcnk6ICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBzdGF0ZS5nbG9zc2FyeU9wZW4gPSAhc3RhdGUuZ2xvc3NhcnlPcGVuO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHN0YXRlLm11dGVkID0gIXN0YXRlLm11dGVkO1xuICAgICAgYXVkaW8uc2V0TXV0ZWQoc3RhdGUubXV0ZWQpO1xuICAgICAgaWYgKCFzdGF0ZS5tdXRlZCAmJiAhYXVkaW9TdGFydGVkICYmIGF1ZGlvTG9hZGVkKSB7XG4gICAgICAgIGF1ZGlvU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgIH0sXG4gICAgb25OZXh0TWlzc2lvbjogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAoc3RhdGUubWlzc2lvbkluZGV4ICsgMSkgJSBNSVNTSU9OUy5sZW5ndGg7XG4gICAgICBsb2FkTWlzc2lvbkludG9TdGF0ZShzdGF0ZSwgbmV4dElkeCk7XG4gICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICB9LFxuICAgIG9uUmVwbGF5TWlzc2lvbjogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGxvYWRNaXNzaW9uSW50b1N0YXRlKHN0YXRlLCBzdGF0ZS5taXNzaW9uSW5kZXgpO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvbkF1dG9IaW50OiAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICAvLyBHZW50bGUgZWR1Y2F0aW9uYWwgYXNzaXN0OiBudWRnZXMgbWlycm9yIDQ1JSBjbG9zZXIgdG8gaWRlYWwgd2F2ZWZyb250XG4gICAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbc3RhdGUubWlzc2lvbkluZGV4XTtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIG1pc3Npb24uYWN0aXZlTW9kZXMpIHtcbiAgICAgICAgc3RhdGUubWlycm9yTW9kZXNba2V5XSArPSAoc3RhdGUudGFyZ2V0TW9kZXNba2V5XSAtIHN0YXRlLm1pcnJvck1vZGVzW2tleV0pICogMC40NTtcbiAgICAgIH1cbiAgICAgIHJlY29tcHV0ZU9wdGljcyhzdGF0ZSk7XG4gICAgICBwbGF5U2Z4KHN0YXRlLmFvTG9ja2VkID8gJ2xvY2snIDogJ2FjdHVhdG9yJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIERpcmVjdCBwb2ludGVyIGludGVyYWN0aW9uIG9uIG1haW4gdGVsZXNjb3BlIGNhbnZhcyAoZHJhZyBTdGFyc2hhZGUgaW4gU3RhZ2UgMiwgdGFwIHBsYW5ldHMgaW4gU3RhZ2UgMylcbiAgbWFpbkNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5hY3RpdmVXaXphcmQgfHwgc3RhdGUuZ2xvc3NhcnlPcGVuKSByZXR1cm47XG4gICAgY29uc3QgcmVjdCA9IG1haW5DYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgcHggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgcHkgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcblxuICAgIC8vIFN0YWdlIDM6IENsaWNrL3RhcCByZXZlYWxlZCBleG9wbGFuZXRzXG4gICAgaWYgKHN0YXRlLnN0YWdlID09PSAzICYmIHN0YXRlLmV4cG9zdXJlQ29tcGxldGUpIHtcbiAgICAgIGNvbnN0IGhpdCA9IHJlbmRlcmVyLmZpbmRQbGFuZXRBdFBvaW50KHN0YXRlLCBweCwgcHkpO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICBjb25zdCB3YXNEaXNjb3ZlcmVkID0gaGl0LmRpc2NvdmVyZWQ7XG4gICAgICAgIHRhZ1BsYW5ldChzdGF0ZSwgaGl0LmlkKTtcbiAgICAgICAgaWYgKCF3YXNEaXNjb3ZlcmVkKSB7XG4gICAgICAgICAgcGxheVNmeCgnZGlzY292ZXInLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgICBzaG93RGlzY292ZXJ5VG9hc3QoaGl0KTtcbiAgICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcbiAgICAgICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgICAgICBpZiAoc3RhdGUuZGlzY292ZXJlZENvdW50ID49IHN0YXRlLnBsYW5ldHMubGVuZ3RoKSB7XG4gICAgICAgICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzdGF0ZS5kaXNjb3ZlcmVkQ291bnQgPj0gc3RhdGUucGxhbmV0cy5sZW5ndGgpIHtcbiAgICAgICAgICAgICAgICBzdGF0ZS5zY3JlZW4gPSAnbWlzc2lvbl9jb21wbGV0ZSc7XG4gICAgICAgICAgICAgICAgcGxheVNmeCgnY29tcGxldGUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgICAgICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgICAgICAgICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSwgOTAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgICB9XG4gICAgICAgIHVpLnN5bmMoc3RhdGUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RhZ2UgMjogRHJhZyBTdGFyc2hhZGUgZGlyZWN0bHkgb24gdGhlIG9wdGljYWwgdmlld3BvcnRcbiAgICBpZiAoc3RhdGUuc3RhZ2UgPT09IDIgJiYgc3RhdGUuc3RhcnNoYWRlRGVwbG95ZWQpIHtcbiAgICAgIGNvbnN0IHNoYWRlUG9zID0gcmVuZGVyZXIuZ2V0U3RhcnNoYWRlU2NyZWVuUG9zaXRpb24oc3RhdGUpO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocHggLSBzaGFkZVBvcy54LCBweSAtIHNoYWRlUG9zLnkpO1xuICAgICAgY29uc3QgbSA9IHJlbmRlcmVyLmdldE1ldHJpY3MoKTtcbiAgICAgIGlmIChkaXN0IDwgTWF0aC5tYXgoNTgsIG0uZmllbGRSYWRpdXMgKiAwLjM1KSkge1xuICAgICAgICBkcmFnZ2luZ1N0YXJzaGFkZSA9IHRydWU7XG4gICAgICAgIG1haW5DYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgICBwbGF5U2Z4KCd0aHJ1c3RlcicsIHsgdm9sdW1lOiAwLjM1IH0pO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgbWFpbkNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgaWYgKCFkcmFnZ2luZ1N0YXJzaGFkZSB8fCBzdGF0ZS5zdGFnZSAhPT0gMiB8fCAhc3RhdGUuc3RhcnNoYWRlRGVwbG95ZWQpIHJldHVybjtcbiAgICBjb25zdCByZWN0ID0gbWFpbkNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBweCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBweSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IG0gPSByZW5kZXJlci5nZXRNZXRyaWNzKCk7XG4gICAgY29uc3Qgd2FzTG9ja2VkID0gc3RhdGUuc3RhcnNoYWRlTG9ja2VkO1xuICAgIHN0YXRlLnN0YXJzaGFkZVggPSBjbGFtcCgocHggLSBtLmN4KSAvIG0ubWV0ZXJzVG9QeCwgLTExMCwgMTEwKTtcbiAgICBzdGF0ZS5zdGFyc2hhZGVZID0gY2xhbXAoKHB5IC0gbS5jeSkgLyBtLm1ldGVyc1RvUHgsIC0xMTAsIDExMCk7XG4gICAgc3RhdGUuc3RhcnNoYWRlVnggPSAwO1xuICAgIHN0YXRlLnN0YXJzaGFkZVZ5ID0gMDtcbiAgICByZWNvbXB1dGVPcHRpY3Moc3RhdGUpO1xuICAgIGlmICghd2FzTG9ja2VkICYmIHN0YXRlLnN0YXJzaGFkZUxvY2tlZCkge1xuICAgICAgcGxheVNmeCgnbG9jaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgICB9XG4gICAgdWkuc3luYyhzdGF0ZSk7XG4gIH0pO1xuXG4gIGNvbnN0IGVuZFNoYWRlRHJhZyA9ICgpID0+IHtcbiAgICBkcmFnZ2luZ1N0YXJzaGFkZSA9IGZhbHNlO1xuICB9O1xuICBtYWluQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZFNoYWRlRHJhZyk7XG4gIG1haW5DYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZFNoYWRlRHJhZyk7XG5cbiAgLy8gRGlyZWN0IHBvaW50ZXIgaW50ZXJhY3Rpb24gb24gdGhlIDV4NSBEZWZvcm1hYmxlIE1pcnJvciBBY3R1YXRvciBHcmlkXG4gIGNvbnN0IGhhbmRsZU1pcnJvclBvaW50ZXIgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnN0YWdlICE9PSAxKSByZXR1cm47XG4gICAgY29uc3QgcmVjdCA9IG1pcnJvckNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBueCA9IGNsYW1wKCgoZS5jbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogMiAtIDEsIC0xLCAxKTtcbiAgICBjb25zdCBueSA9IGNsYW1wKCgoZS5jbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogMiAtIDEsIC0xLCAxKTtcbiAgICBjb25zdCB3YXNMb2NrZWQgPSBzdGF0ZS5hb0xvY2tlZDtcbiAgICBhcHBseU1pcnJvckdyaWROdWRnZShzdGF0ZSwgbngsIG55LCAwLjI0KTtcbiAgICBwbGF5U2Z4KCdhY3R1YXRvcicsIHsgdm9sdW1lOiAwLjQsIGppdHRlcjogMC4xIH0pO1xuICAgIGlmICghd2FzTG9ja2VkICYmIHN0YXRlLmFvTG9ja2VkKSB7XG4gICAgICBwbGF5U2Z4KCdsb2NrJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgIH1cbiAgICB1aS5zeW5jKHN0YXRlKTtcbiAgfTtcblxuICBtaXJyb3JDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICBkcmFnZ2luZ01pcnJvciA9IHRydWU7XG4gICAgbWlycm9yQ2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICBoYW5kbGVNaXJyb3JQb2ludGVyKGUpO1xuICB9KTtcbiAgbWlycm9yQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICBpZiAoZHJhZ2dpbmdNaXJyb3IpIGhhbmRsZU1pcnJvclBvaW50ZXIoZSk7XG4gIH0pO1xuICBtaXJyb3JDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgIGRyYWdnaW5nTWlycm9yID0gZmFsc2U7XG4gIH0pO1xuICBtaXJyb3JDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHtcbiAgICBkcmFnZ2luZ01pcnJvciA9IGZhbHNlO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgJiBTdGFyc2hhZGUgc3RlZXJpbmdcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGNvbnN0IGNvZGUgPSBlLmNvZGU7XG4gICAga2V5c0hlbGQuYWRkKGNvZGUpO1xuICAgIGlmIChbJ0Fycm93VXAnLCAnQXJyb3dEb3duJywgJ0Fycm93TGVmdCcsICdBcnJvd1JpZ2h0J10uaW5jbHVkZXMoY29kZSkgJiYgc3RhdGUuc3RhZ2UgPT09IDIpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9XG4gICAgaWYgKChjb2RlID09PSAnU3BhY2UnIHx8IGNvZGUgPT09ICdFbnRlcicpICYmIHN0YXRlLmFjdGl2ZVdpemFyZCkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGRpc21pc3NBY3RpdmVXaXphcmQoc3RhdGUpO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSBlbHNlIGlmIChjb2RlID09PSAnS2V5RycgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHN0YXRlLmdsb3NzYXJ5T3BlbiA9ICFzdGF0ZS5nbG9zc2FyeU9wZW47XG4gICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlNJykge1xuICAgICAgc3RhdGUubXV0ZWQgPSAhc3RhdGUubXV0ZWQ7XG4gICAgICBhdWRpby5zZXRNdXRlZChzdGF0ZS5tdXRlZCk7XG4gICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICB9XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXl1cCcsIChlKSA9PiB7XG4gICAga2V5c0hlbGQuZGVsZXRlKGUuY29kZSk7XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgcmVuZGVyZXIucmVzaXplKCk7XG4gIH0pO1xuXG4gIGNvbnN0IGdldENvbWJpbmVkVGhydXN0ZXJJbnB1dCA9ICgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gPT4ge1xuICAgIGxldCB4ID0gYnV0dG9uVGhydXN0ZXIueDtcbiAgICBsZXQgeSA9IGJ1dHRvblRocnVzdGVyLnk7XG4gICAgaWYgKGtleXNIZWxkLmhhcygnQXJyb3dMZWZ0JykgfHwga2V5c0hlbGQuaGFzKCdLZXlBJykpIHggLT0gMTtcbiAgICBpZiAoa2V5c0hlbGQuaGFzKCdBcnJvd1JpZ2h0JykgfHwga2V5c0hlbGQuaGFzKCdLZXlEJykpIHggKz0gMTtcbiAgICBpZiAoa2V5c0hlbGQuaGFzKCdBcnJvd1VwJykgfHwga2V5c0hlbGQuaGFzKCdLZXlXJykpIHkgLT0gMTtcbiAgICBpZiAoa2V5c0hlbGQuaGFzKCdBcnJvd0Rvd24nKSB8fCBrZXlzSGVsZC5oYXMoJ0tleVMnKSkgeSArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSB8fCAwKSA+IDAuMTgpIHggKz0gcGFkLmF4ZXNbMF07XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMV0gfHwgMCkgPiAwLjE4KSB5ICs9IHBhZC5heGVzWzFdO1xuICAgIH1cblxuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoeCwgeSk7XG4gICAgaWYgKGxlbiA+IDEpIHtcbiAgICAgIHggLz0gbGVuO1xuICAgICAgeSAvPSBsZW47XG4gICAgfVxuICAgIHJldHVybiB7IHgsIHkgfTtcbiAgfTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCB1cGRhdGVHYW1lSGFuZGxlID0gKCkgPT4ge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiBzdGF0ZS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzdGF0ZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIG1pc3Npb25JbmRleDogc3RhdGUubWlzc2lvbkluZGV4LFxuICAgICAgICBzdGFnZTogc3RhdGUuc3RhZ2UsXG4gICAgICAgIHdhdmVmcm9udEVycm9yTm06IHN0YXRlLndhdmVmcm9udEVycm9yTm0sXG4gICAgICAgIHN0cmVobFJhdGlvOiBNYXRoLnJvdW5kKHN0YXRlLnN0cmVobFJhdGlvICogMTAwKSAvIDEwMCxcbiAgICAgICAgY29udHJhc3RFeHA6IHN0YXRlLmNvbnRyYXN0RXhwLFxuICAgICAgICBhbGlnbm1lbnRPZmZzZXRNOiBzdGF0ZS5hbGlnbm1lbnRPZmZzZXRNLFxuICAgICAgICBleHBvc3VyZVByb2dyZXNzOiBNYXRoLnJvdW5kKHN0YXRlLmV4cG9zdXJlUHJvZ3Jlc3MgKiAxMDApIC8gMTAwLFxuICAgICAgICBkaXNjb3ZlcmVkQ291bnQ6IHN0YXRlLmRpc2NvdmVyZWRDb3VudCxcbiAgICAgICAgdG90YWxQbGFuZXRzOiBzdGF0ZS5wbGFuZXRzLmxlbmd0aCxcbiAgICAgICAgYWN0aXZlV2l6YXJkSWQ6IHN0YXRlLmFjdGl2ZVdpemFyZD8uaWQgPz8gbnVsbCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZChzdGF0ZS5zdGFyc2hhZGVYICogMTApIC8gMTAsXG4gICAgICAgICAgeTogTWF0aC5yb3VuZChzdGF0ZS5zdGFyc2hhZGVZICogMTApIC8gMTAsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzdGVwU2ltdWxhdGlvbihzdGF0ZSwgZHQsIGdldENvbWJpbmVkVGhydXN0ZXJJbnB1dCgpKTtcbiAgICAgICAgfVxuICAgICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICAgICAgcmVuZGVyZXIucmVuZGVyKHN0YXRlLCBnZXRDb21iaW5lZFRocnVzdGVySW5wdXQoKSk7XG4gICAgICAgIHVwZGF0ZUdhbWVIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIGF1dG9BbGlnbigpIHtcbiAgICAgICAgYXV0b0FsaWduQ3VycmVudFN0YWdlKHN0YXRlKTtcbiAgICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgICAgIHJlbmRlcmVyLnJlbmRlcihzdGF0ZSwgeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgICB1cGRhdGVHYW1lSGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgZGlzbWlzc1dpemFyZCgpIHtcbiAgICAgICAgc3RhdGUuYWN0aXZlV2l6YXJkID0gbnVsbDtcbiAgICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgICAgIHVwZGF0ZUdhbWVIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb24oaW5kZXggPSAwKSB7XG4gICAgICAgIGxvYWRNaXNzaW9uSW50b1N0YXRlKHN0YXRlLCBpbmRleCk7XG4gICAgICAgIHJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICAgICAgdXBkYXRlR2FtZUhhbmRsZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9O1xuXG4gIHVwZGF0ZUdhbWVIYW5kbGUoKTtcbiAgdWkuc3luYyhzdGF0ZSk7XG5cbiAgLy8gV2FpdCBmb3IgY3VzdG9tIGZvbnRzIHNvZnRseSwgdGhlbiByZS1yZW5kZXIgY2xlYW5seVxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB2b2lkIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICAgICAgcmVuZGVyZXIucmVzaXplKCk7XG4gICAgfSk7XG4gIH1cblxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGxldCB1aVN5bmNBY2N1bSA9IDA7XG5cbiAgY29uc3QgbG9vcCA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodHMgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IHRzO1xuXG4gICAgY29uc3QgdGhydXN0ZXIgPSBnZXRDb21iaW5lZFRocnVzdGVySW5wdXQoKTtcbiAgICBpZiAoIXBhdXNlZCkge1xuICAgICAgY29uc3QgcmVzID0gc3RlcFNpbXVsYXRpb24oc3RhdGUsIGR0LCB0aHJ1c3Rlcik7XG4gICAgICBpZiAocmVzLmV4cG9zdXJlSnVzdEZpbmlzaGVkKSB7XG4gICAgICAgIHBsYXlTZngoJ2xvY2snLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmVuZGVyZXIucmVuZGVyKHN0YXRlLCB0aHJ1c3Rlcik7XG5cbiAgICB1aVN5bmNBY2N1bSArPSBkdDtcbiAgICBpZiAodWlTeW5jQWNjdW0gPj0gMC4wOCkge1xuICAgICAgdWlTeW5jQWNjdW0gPSAwO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgICB1cGRhdGVHYW1lSGFuZGxlKCk7XG4gICAgfVxuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuICB9O1xuXG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8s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
