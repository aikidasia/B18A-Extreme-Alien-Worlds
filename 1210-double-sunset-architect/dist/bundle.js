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

  // src/audio.ts
  var SoundController = class {
    audio;
    bgmStarted = false;
    loaded = false;
    lastTickAt = 0;
    lastAlarmAt = 0;
    lastEclipseAt = 0;
    constructor(initialMuted = false) {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muted: initialMuted,
        muteStorageKey: "double_sunset_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/ambient_space.mp3"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 1200 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    setMuted(muted) {
      this.audio.setMuted(muted);
    }
    getSfxNodes() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playUiClick() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playPlacePlanet(safe) {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const freqs = safe ? [440, 659.25, 880] : [260, 210];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = safe ? "sine" : "sawtooth";
        const t0 = now + idx * 0.055;
        osc.frequency.setValueAtTime(f, t0);
        if (safe) {
          osc.frequency.exponentialRampToValueAtTime(f * 1.03, t0 + 0.25);
        } else {
          osc.frequency.exponentialRampToValueAtTime(f * 0.78, t0 + 0.22);
        }
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(safe ? 0.16 : 0.11, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.32);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.34);
      });
    }
    playEclipsePulse() {
      const perfNow = performance.now();
      if (perfNow - this.lastEclipseAt < 2500) return;
      this.lastEclipseAt = perfNow;
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.55);
      osc2.frequency.setValueAtTime(330, now);
      osc2.frequency.exponentialRampToValueAtTime(247.5, now + 0.55);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.65);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.68);
      osc2.stop(now + 0.68);
    }
    playWarningAlarm() {
      const perfNow = performance.now();
      if (perfNow - this.lastAlarmAt < 900) return;
      this.lastAlarmAt = perfNow;
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(520, t0);
        osc.frequency.linearRampToValueAtTime(380, t0 + 0.11);
        gain.gain.setValueAtTime(0.09, t0);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.12);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.13);
      }
    }
    playEjectionWhoosh() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.48);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.48);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.5);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.52);
    }
    playResearchTick() {
      const perfNow = performance.now();
      if (perfNow - this.lastTickAt < 2200) return;
      this.lastTickAt = perfNow;
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.06);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    playUnlockFanfare() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const t0 = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(1e-3, t0);
        gain.gain.linearRampToValueAtTime(0.16, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.36);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/education.ts
  var PLANET_TEMPLATES = {
    rocky: {
      kind: "rocky",
      name: "Rocky World",
      shortName: "Rocky",
      subtitle: "Temperate Explorer",
      radiusPx: 9,
      baseColor: "#d98a5b",
      accentColor: "#56b89e",
      albedo: 0.3,
      thermalInertia: 0.22,
      rpPerSecond: 2.2,
      idealTempMinK: 245,
      idealTempMaxK: 325,
      description: "A dense silicate world with thin oceans. Earns bonus Stellar Data in the liquid-water Habitable Zone!"
    },
    gas: {
      kind: "gas",
      name: "Gas Giant",
      shortName: "Gas Giant",
      subtitle: "Kepler-16b Class",
      radiusPx: 14,
      baseColor: "#e6a86a",
      accentColor: "#7bc4d4",
      ringColor: "rgba(255, 214, 153, 0.55)",
      albedo: 0.42,
      thermalInertia: 0.08,
      rpPerSecond: 2.8,
      idealTempMinK: 140,
      idealTempMaxK: 420,
      description: "A massive banded giant like Kepler-16b. Thick clouds smooth out temperature swings between twin sunsets."
    },
    ice: {
      kind: "ice",
      name: "Ice World",
      shortName: "Ice World",
      subtitle: "Outer Rim Cryo",
      radiusPx: 10,
      baseColor: "#8ad8f0",
      accentColor: "#d4f5ff",
      ringColor: "rgba(130, 224, 255, 0.45)",
      albedo: 0.65,
      thermalInertia: 0.14,
      rpPerSecond: 2.4,
      idealTempMinK: 80,
      idealTempMaxK: 245,
      description: "A bright frozen world that thrives in wide, chilly P-type orbits far from the twin suns."
    }
  };
  var BINARY_PRESETS = [
    {
      id: "kepler16",
      name: "Kepler-16b Tight Binary",
      shortName: "Tight Binary",
      subtitle: "Best for P-Type Circumbinary Orbits",
      unlockCost: 0,
      separationAU: 0.24,
      minSepAU: 0.18,
      maxSepAU: 2.4,
      worldScalePxPerAU: 145,
      starA: {
        id: "A",
        name: "Amber Primary (K-Dwarf)",
        mass: 0.69,
        luminosity: 0.42,
        radiusPx: 18,
        colorCore: "#fff6d6",
        colorMid: "#ffb347",
        colorGlow: "#ff7b29",
        tempK: 4450
      },
      starB: {
        id: "B",
        name: "Cyan Companion (Hot Dwarf)",
        mass: 0.25,
        luminosity: 0.18,
        radiusPx: 12,
        colorCore: "#e8ffff",
        colorMid: "#5ce6ff",
        colorGlow: "#00a8e8",
        tempK: 6800
      },
      fact: "Inspired by real-world Kepler-16b (2011), the first confirmed planet orbiting two stars in a tight pair!"
    },
    {
      id: "wide_binary",
      name: "Twin-Haven Wide Binary",
      shortName: "Wide Binary",
      subtitle: "Unlocks Safe S-Type Orbits Around Each Star",
      unlockCost: 60,
      separationAU: 1.85,
      minSepAU: 0.22,
      maxSepAU: 2.5,
      worldScalePxPerAU: 72,
      starA: {
        id: "A",
        name: "Amber Sun A",
        mass: 0.95,
        luminosity: 0.85,
        radiusPx: 16,
        colorCore: "#fff6d6",
        colorMid: "#ffae42",
        colorGlow: "#ff6f20",
        tempK: 5400
      },
      starB: {
        id: "B",
        name: "Cyan Sun B",
        mass: 0.78,
        luminosity: 0.58,
        radiusPx: 14,
        colorCore: "#e8ffff",
        colorMid: "#4fe3ff",
        colorGlow: "#009de0",
        tempK: 6400
      },
      fact: "When twin stars stay far apart, planets can hug just one star safely in an S-type (circumstellar) orbit!"
    },
    {
      id: "unequal_pair",
      name: "Lopsided Giant-Dwarf Pair",
      shortName: "Unequal Pair",
      subtitle: "Shifted Barycenter & Deep Eclipses",
      unlockCost: 150,
      separationAU: 1.25,
      minSepAU: 0.2,
      maxSepAU: 2.4,
      worldScalePxPerAU: 92,
      starA: {
        id: "A",
        name: "Golden Subgiant A",
        mass: 1.35,
        luminosity: 1.45,
        radiusPx: 21,
        colorCore: "#fff9e0",
        colorMid: "#ffc252",
        colorGlow: "#ff8524",
        tempK: 5750
      },
      starB: {
        id: "B",
        name: "Sapphire Dwarf B",
        mass: 0.35,
        luminosity: 0.25,
        radiusPx: 11,
        colorCore: "#e8ffff",
        colorMid: "#54e8ff",
        colorGlow: "#0096e6",
        tempK: 7200
      },
      fact: "When one star is much heavier, the barycenter sits close to the heavy star, creating asymmetric S-type zones!"
    }
  ];
  var TOOL_UNLOCKS = [
    {
      id: "habitable_zone",
      name: "Habitable Zone Overlay",
      cost: 40,
      description: 'Highlights the emerald "Goldilocks Band" where surface temperatures allow liquid water. Planets inside earn +50% Research Points!',
      realWorldNote: "Astronomers calculate the Circumbinary Habitable Zone by combining starlight from both suns."
    },
    {
      id: "spectrometer",
      name: "Exoplanet Spectrometer",
      cost: 90,
      description: "Upgrades your Telemetry panel with Orbital Period (Earth days), live Celsius/Kelvin temperature swings, and Eclipse Dip %.",
      realWorldNote: "Space telescopes like Kepler and TESS detect binary eclipses by measuring tiny dips in starlight curves."
    },
    {
      id: "separation_slider",
      name: "Star Separation Tuner",
      cost: 120,
      description: "Adds a live slider to pull the twin stars closer or farther apart and watch P-type, S-type, and Chaotic zones reshape in real time!",
      realWorldNote: "Binary star separation determines whether stable worlds form inside (S-type) or outside (P-type) the pair."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: 0,
      title: "Welcome, Orbital Architect!",
      body: "Two stars\u2014an Amber Primary and a Cyan Companion\u2014dance around their shared center of balance, called the Barycenter. Your mission is to build stable double-sunset worlds!",
      actionHint: "Tap Next to learn how to place your first planet."
    },
    {
      id: 1,
      title: "Place a Planet in the Safe P-Type Zone",
      body: "Select a planet card below (Rocky World, Gas Giant, or Ice World), then drag it\u2014or click/tap directly\u2014into the glowing cyan outer P-Type Safe Zone.",
      actionHint: "Place 1 planet into the outer P-Type ring to continue!",
      highlightSelector: "#planet-dock",
      requirePlanetPlaced: true
    },
    {
      id: 2,
      title: "Watch Twin Shadows & Research Flow",
      body: "Nice orbit! Stable planets continuously stream Research Points (RP). Watch how the amber and cyan stars cast shifting double shadows and eclipse each other on the Light Curve!",
      actionHint: "Tap Next to learn about the danger zone.",
      highlightSelector: "#telemetry-panel"
    },
    {
      id: 3,
      title: "Avoid Chaos & Unlock Wide Binaries",
      body: "The pulsing red ring is the Chaotic Expulsion Zone\u2014tugs from both suns will fling planets into deep space! Spend Research Points in the Astronomy Lab to unlock the Habitable Zone, Wide Binary (for S-type orbits), and more.",
      actionHint: "Tap Start Building to take full control!",
      highlightSelector: "#btn-lab"
    }
  ];
  var CONCEPT_GLOSSARY = {
    barycenter: {
      id: "barycenter",
      title: "Barycenter (Shared Balance Point)",
      tag: "Gravity Basics",
      summary: "The invisible point between two stars where their gravity balances.",
      plainExplanation: "Think of two kids on a seesaw. The heavier star stays closer to the balance point (the barycenter), while the lighter star swings in a wider circle around it.",
      realWorldLink: "Even Earth and our Moon orbit a shared barycenter\u2014it just happens to lie inside the Earth!"
    },
    p_type: {
      id: "p_type",
      title: "P-Type (Circumbinary) Orbit",
      tag: "Safe Zone",
      summary: "A wide planet-type orbit that circles around BOTH stars together.",
      plainExplanation: "When a planet orbits far enough outside a tight pair of stars (usually more than ~2.5 times their separation), both stars pull together almost like a single giant sun, keeping the orbit calm and steady.",
      realWorldLink: "Kepler-16b is a real Saturn-sized gas giant on a 229-day P-type orbit around two stars!"
    },
    s_type: {
      id: "s_type",
      title: "S-Type (Circumstellar) Orbit",
      tag: "Safe Zone",
      summary: "A tight satellite-type orbit hugging just ONE star of a wide pair.",
      plainExplanation: "When two stars are very far apart, a planet can snuggle close to one star. Its home star\u2019s gravity dominates, while the distant twin star shines like a bright second sun in the sky.",
      realWorldLink: "Over half of all binary-star exoplanets discovered so far are in S-type orbits around one star of a wide pair."
    },
    chaotic_zone: {
      id: "chaotic_zone",
      title: "Chaotic Expulsion Zone",
      tag: "Danger Zone",
      summary: "The unstable middle band where twin-star gravity tugs tear orbits apart.",
      plainExplanation: "If a planet sits too close to the twin stars\u2019 dance, it gets uneven gravitational kicks every time a star swings by. Its path stretches wildly until the stars slingshot it into interstellar space!",
      realWorldLink: "Astrophysicists Holman & Wiegert mapped these exact stability borders using computer simulations."
    },
    eclipsing_binary: {
      id: "eclipsing_binary",
      title: "Eclipsing Binary & Thermal Swings",
      tag: "Twin-Sun Weather",
      summary: "When one star passes in front of the other, dimming the sky and cooling planets.",
      plainExplanation: "Every half-orbit, the amber and cyan suns line up! One star blocks part of the other\u2019s light, causing brief cool-downs, while close star approaches create periodic warm thermal waves.",
      realWorldLink: "When Kepler-16\u2019s stars eclipse each other, telescopes on Earth see regular dips in starlight every 41 days."
    },
    light_curve: {
      id: "light_curve",
      title: "Light Curve Telemetry",
      tag: "Astronomy Tool",
      summary: "A brightness graph over time that reveals eclipses and orbiting planets.",
      plainExplanation: "Instead of seeing tiny distant stars up close, astronomers measure how bright they look over time. Each sharp downward dip in the line marks one star eclipsing the other!",
      realWorldLink: "NASA\u2019s Kepler and TESS space telescopes discovered thousands of exoplanets by studying light curves."
    },
    habitable_zone: {
      id: "habitable_zone",
      title: "Habitable (Goldilocks) Zone",
      tag: "Life & Climate",
      summary: 'The "just right" distance where temperatures allow liquid water.',
      plainExplanation: "Too close to the twin suns and oceans boil away; too far and everything freezes solid. Inside the emerald Habitable Zone (250 K\u2013320 K), a rocky world can sustain liquid water!",
      realWorldLink: "In a binary system, the Habitable Zone subtly shifts as the two stars move closer and farther from a planet."
    },
    kepler_16b: {
      id: "kepler_16b",
      title: "Kepler-16b: Real Double-Sunset World",
      tag: "Real Discovery",
      summary: "A real exoplanet 245 light-years away with two suns in its sky.",
      plainExplanation: "Discovered in 2011, Kepler-16b is a cold gas giant orbiting two smaller stars. Anyone floating in its upper clouds would watch two different-colored suns set at different times!",
      realWorldLink: "Scientists confirmed Kepler-16b using the transit method when it crossed in front of both stars."
    }
  };
  var GLOSSARY_ORDER = [
    "barycenter",
    "p_type",
    "s_type",
    "chaotic_zone",
    "eclipsing_binary",
    "light_curve",
    "habitable_zone",
    "kepler_16b"
  ];

  // src/renderer.ts
  var OrbitalRenderer = class {
    canvas;
    ctx;
    width = 1;
    height = 1;
    dpr = 1;
    centerX = 0;
    centerY = 0;
    bgStars = [];
    animTime = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable");
      this.ctx = ctx;
      this.initStarfield();
    }
    initStarfield() {
      const tints = ["#ffffff", "#ffe5c2", "#ccf4ff", "#d4d9ff"];
      let seed = 16122011;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      this.bgStars = [];
      for (let i = 0; i < 140; i++) {
        this.bgStars.push({
          nx: rand(),
          ny: rand(),
          size: 0.7 + rand() * 1.5,
          alpha: 0.22 + rand() * 0.65,
          twinklePhase: rand() * Math.PI * 2,
          tint: tints[Math.floor(rand() * tints.length)]
        });
      }
    }
    resize(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      const wideDesktop = this.width >= 960;
      this.centerX = wideDesktop ? this.width * 0.44 : this.width * 0.5;
      this.centerY = this.height < 520 ? this.height * 0.48 : this.height * 0.48;
    }
    getScale(sim) {
      const base = sim.getDynamicScalePxPerAU();
      const minDim = Math.min(this.width, this.height);
      const viewportFactor = Math.max(0.56, Math.min(1.18, minDim / 640));
      return base * viewportFactor;
    }
    worldToScreen(sim, xAU, yAU) {
      const scale = this.getScale(sim);
      return {
        x: this.centerX + xAU * scale,
        y: this.centerY + yAU * scale
      };
    }
    screenToWorld(sim, sx, sy) {
      const scale = this.getScale(sim);
      return {
        x: (sx - this.centerX) / scale,
        y: (sy - this.centerY) / scale
      };
    }
    render(sim, dt) {
      this.animTime += dt;
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, sim);
      this.drawStabilityZones(ctx, sim);
      this.drawSightlineIndicator(ctx, sim);
      this.drawBarycenter(ctx);
      this.drawBinaryStarOrbits(ctx, sim);
      this.drawPlacementPreview(ctx, sim);
      this.drawPlanets(ctx, sim);
      this.drawStars(ctx, sim);
      this.drawEffects(ctx, sim);
      ctx.restore();
    }
    drawBackdrop(ctx, sim) {
      const grad = ctx.createRadialGradient(
        this.centerX,
        this.centerY,
        20,
        this.centerX,
        this.centerY,
        Math.max(this.width, this.height) * 0.85
      );
      grad.addColorStop(0, "#131d3b");
      grad.addColorStop(0.52, "#0a1026");
      grad.addColorStop(1, "#050814");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      const horizonAmber = ctx.createRadialGradient(
        this.width * 0.25,
        this.height * 1.02,
        10,
        this.width * 0.25,
        this.height * 1.02,
        this.width * 0.55
      );
      horizonAmber.addColorStop(0, "rgba(255, 145, 56, 0.14)");
      horizonAmber.addColorStop(1, "rgba(255, 145, 56, 0)");
      ctx.fillStyle = horizonAmber;
      ctx.fillRect(0, 0, this.width, this.height);
      const horizonCyan = ctx.createRadialGradient(
        this.width * 0.78,
        this.height * 1.02,
        10,
        this.width * 0.78,
        this.height * 1.02,
        this.width * 0.55
      );
      horizonCyan.addColorStop(0, "rgba(56, 214, 255, 0.13)");
      horizonCyan.addColorStop(1, "rgba(56, 214, 255, 0)");
      ctx.fillStyle = horizonCyan;
      ctx.fillRect(0, 0, this.width, this.height);
      const scale = this.getScale(sim);
      ctx.save();
      ctx.strokeStyle = "rgba(120, 165, 225, 0.065)";
      ctx.lineWidth = 1;
      for (let r = 0.5; r <= 5; r += 0.5) {
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, r * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      for (const s of this.bgStars) {
        const tw = 0.68 + 0.32 * Math.sin(this.animTime * 1.4 + s.twinklePhase);
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = s.alpha * tw;
        ctx.beginPath();
        ctx.arc(s.nx * this.width, s.ny * this.height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawStabilityZones(ctx, sim) {
      const scale = this.getScale(sim);
      const radii = sim.getStabilityRadii();
      if (sim.showStabilityZones) {
        const pMinPx = radii.pTypeMinAU * scale;
        const pMaxPx = radii.pTypeMaxAU * scale;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, pMaxPx, 0, Math.PI * 2);
        ctx.arc(this.centerX, this.centerY, pMinPx, 0, Math.PI * 2, true);
        ctx.fillStyle = "rgba(71, 229, 255, 0.055)";
        ctx.fill("evenodd");
        ctx.strokeStyle = "rgba(71, 229, 255, 0.52)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, pMinPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.1);
        const hasChaoticPlanet = sim.planets.some((p) => p.zone === "chaotic");
        const chaosAlpha = hasChaoticPlanet ? 0.16 + 0.1 * pulse : 0.08 + 0.04 * pulse;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, pMinPx, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 76, 59, ${chaosAlpha.toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 98, 68, ${(0.35 + 0.25 * pulse).toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, Math.max(18, pMinPx * 0.72), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (radii.sTypeEnabled) {
          const posA = this.worldToScreen(sim, sim.starA.x, sim.starA.y);
          const posB = this.worldToScreen(sim, sim.starB.x, sim.starB.y);
          const rAPx = radii.sTypeAMaxAU * scale;
          const rBPx = radii.sTypeBMaxAU * scale;
          this.drawSTypePocket(ctx, posA.x, posA.y, rAPx, "#ffb347", "S-TYPE A");
          this.drawSTypePocket(ctx, posB.x, posB.y, rBPx, "#47e5ff", "S-TYPE B");
        }
        ctx.font = '600 11px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(130, 238, 255, 0.88)";
        const pLabelY = this.centerY - pMinPx - 10 < 118 ? this.centerY + pMinPx + 16 : this.centerY - pMinPx - 10;
        ctx.fillText("P-TYPE SAFE ZONE (CIRCUMBINARY)", this.centerX, pLabelY);
        if (pMinPx > 52) {
          ctx.fillStyle = "rgba(255, 130, 108, 0.9)";
          ctx.fillText("CHAOTIC EXPULSION ZONE", this.centerX, this.centerY - pMinPx + 16);
        }
        ctx.restore();
      }
      if (sim.showHabitableZone) {
        const hzInPx = radii.hzInnerAU * scale;
        const hzOutPx = radii.hzOuterAU * scale;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, hzOutPx, 0, Math.PI * 2);
        ctx.arc(this.centerX, this.centerY, hzInPx, 0, Math.PI * 2, true);
        ctx.fillStyle = "rgba(72, 232, 168, 0.11)";
        ctx.fill("evenodd");
        ctx.strokeStyle = "rgba(72, 232, 168, 0.45)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, hzInPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, hzOutPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '600 11px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(116, 255, 198, 0.9)";
        ctx.fillText("HABITABLE ZONE (+50% RP)", this.centerX, this.centerY + hzOutPx + 14);
        ctx.restore();
      }
    }
    drawSTypePocket(ctx, cx, cy, radiusPx, color, label) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
      ctx.fillStyle = color === "#ffb347" ? "rgba(255, 179, 71, 0.14)" : "rgba(71, 229, 255, 0.14)";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.92;
      ctx.font = '600 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = color;
      ctx.fillText(label, cx, cy - radiusPx - 5);
      ctx.restore();
    }
    drawSightlineIndicator(ctx, sim) {
      const startX = this.centerX + 32;
      const endX = Math.min(this.width - 28, this.centerX + 340);
      if (endX <= startX + 40) return;
      ctx.save();
      ctx.strokeStyle = sim.eclipseActive ? "rgba(255, 200, 102, 0.55)" : "rgba(130, 175, 230, 0.14)";
      ctx.lineWidth = sim.eclipseActive ? 1.8 : 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(startX, this.centerY);
      ctx.lineTo(endX, this.centerY);
      ctx.stroke();
      ctx.setLineDash([]);
      if (sim.eclipseActive) {
        ctx.font = '700 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = "#ffd17a";
        ctx.textAlign = "right";
        ctx.fillText("ECLIPSE ALIGNMENT", endX, this.centerY - 8);
      }
      ctx.restore();
    }
    drawBarycenter(ctx) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 232, 185, 0.65)";
      ctx.lineWidth = 1.4;
      const s = 6;
      ctx.beginPath();
      ctx.moveTo(this.centerX - s, this.centerY);
      ctx.lineTo(this.centerX + s, this.centerY);
      ctx.moveTo(this.centerX, this.centerY - s);
      ctx.lineTo(this.centerX, this.centerY + s);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffe5b0";
      ctx.fill();
      ctx.restore();
    }
    drawBinaryStarOrbits(ctx, sim) {
      const scale = this.getScale(sim);
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 179, 71, 0.25)";
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, sim.starA.orbitRadius * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(71, 229, 255, 0.25)";
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, sim.starB.orbitRadius * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawPlacementPreview(ctx, sim) {
      const prev = sim.preview;
      if (!prev.active) return;
      const scale = this.getScale(sim);
      const pos = this.worldToScreen(sim, prev.worldX, prev.worldY);
      const tpl = PLANET_TEMPLATES[prev.kind];
      const isSafe = prev.zone !== "chaotic";
      const ringColor = prev.zone === "chaotic" ? "#ff5449" : prev.zone === "p-type" ? "#47e5ff" : prev.zone === "s-type-a" ? "#ffb347" : "#6ef0ff";
      ctx.save();
      let orbitCenter = { x: this.centerX, y: this.centerY };
      if (prev.zone === "s-type-a") {
        orbitCenter = this.worldToScreen(sim, sim.starA.x, sim.starA.y);
      } else if (prev.zone === "s-type-b") {
        orbitCenter = this.worldToScreen(sim, sim.starB.x, sim.starB.y);
      }
      ctx.strokeStyle = ringColor;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2;
      ctx.setLineDash(isSafe ? [7, 5] : [3, 4]);
      ctx.beginPath();
      ctx.arc(orbitCenter.x, orbitCenter.y, prev.orbitRadiusAU * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, tpl.radiusPx, 0, Math.PI * 2);
      ctx.fillStyle = tpl.baseColor;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;
      const zoneLabel = prev.zone === "p-type" ? "P-TYPE SAFE" : prev.zone === "s-type-a" || prev.zone === "s-type-b" ? "S-TYPE SAFE" : "CHAOTIC ZONE!";
      const tempC = Math.round(prev.estTempK - 273.15);
      const hzTag = prev.inHabitableZone && sim.showHabitableZone ? " \u2022 HABITABLE" : "";
      const text = `${zoneLabel} \u2022 ${tempC}\xB0C${hzTag}`;
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      const tw = ctx.measureText(text).width + 18;
      const pillX = Math.max(12, Math.min(this.width - tw - 12, pos.x - tw / 2));
      const pillY = Math.max(66, pos.y - tpl.radiusPx - 36);
      ctx.fillStyle = "rgba(7, 12, 28, 0.9)";
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, pillX, pillY, tw, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isSafe ? "#e6fbff" : "#ff9b94";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, pillX + tw / 2, pillY + 12);
      ctx.restore();
    }
    drawPlanets(ctx, sim) {
      const scale = this.getScale(sim);
      const starAPos = this.worldToScreen(sim, sim.starA.x, sim.starA.y);
      const starBPos = this.worldToScreen(sim, sim.starB.x, sim.starB.y);
      for (const p of sim.planets) {
        const tpl = PLANET_TEMPLATES[p.kind];
        const pos = this.worldToScreen(sim, p.x, p.y);
        const isSelected = p.id === sim.selectedPlanetId;
        if (p.zone !== "chaotic") {
          const oc = p.zone === "s-type-a" ? starAPos : p.zone === "s-type-b" ? starBPos : { x: this.centerX, y: this.centerY };
          ctx.save();
          ctx.strokeStyle = isSelected ? "rgba(116, 240, 255, 0.45)" : "rgba(130, 190, 235, 0.16)";
          ctx.lineWidth = isSelected ? 1.6 : 1;
          ctx.beginPath();
          ctx.arc(oc.x, oc.y, p.orbitRadius * scale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (p.trail.length > 1) {
          ctx.save();
          ctx.lineCap = "round";
          for (let i = 1; i < p.trail.length; i++) {
            const prevPt = this.worldToScreen(sim, p.trail[i - 1].x, p.trail[i - 1].y);
            const currPt = this.worldToScreen(sim, p.trail[i].x, p.trail[i].y);
            const frac = i / p.trail.length;
            ctx.strokeStyle = p.zone === "chaotic" ? `rgba(255, 84, 73, ${(frac * 0.78).toFixed(2)})` : p.inHabitableZone && sim.showHabitableZone ? `rgba(76, 240, 178, ${(frac * 0.65).toFixed(2)})` : `rgba(118, 224, 255, ${(frac * 0.55).toFixed(2)})`;
            ctx.lineWidth = 1.2 + frac * 2.2;
            ctx.beginPath();
            ctx.moveTo(prevPt.x, prevPt.y);
            ctx.lineTo(currPt.x, currPt.y);
            ctx.stroke();
          }
          ctx.restore();
        }
        this.drawCastShadow(ctx, pos.x, pos.y, starAPos.x, starAPos.y, tpl.radiusPx, "rgba(6, 14, 34, 0.42)");
        this.drawCastShadow(ctx, pos.x, pos.y, starBPos.x, starBPos.y, tpl.radiusPx, "rgba(14, 8, 28, 0.35)");
        if (tpl.ringColor) {
          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate(-0.35);
          ctx.strokeStyle = tpl.ringColor;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, tpl.radiusPx * 1.85, tpl.radiusPx * 0.55, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, tpl.radiusPx, 0, Math.PI * 2);
        ctx.fillStyle = "#151c33";
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = tpl.baseColor;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(pos.x - tpl.radiusPx, pos.y - tpl.radiusPx, tpl.radiusPx * 2, tpl.radiusPx * 2);
        ctx.globalAlpha = 1;
        const angA = Math.atan2(starAPos.y - pos.y, starAPos.x - pos.x);
        const gradA = ctx.createRadialGradient(
          pos.x + Math.cos(angA) * tpl.radiusPx * 0.65,
          pos.y + Math.sin(angA) * tpl.radiusPx * 0.65,
          1,
          pos.x,
          pos.y,
          tpl.radiusPx * 1.15
        );
        gradA.addColorStop(0, "rgba(255, 194, 102, 0.92)");
        gradA.addColorStop(0.55, "rgba(255, 138, 61, 0.35)");
        gradA.addColorStop(1, "rgba(255, 138, 61, 0)");
        ctx.fillStyle = gradA;
        ctx.fillRect(pos.x - tpl.radiusPx, pos.y - tpl.radiusPx, tpl.radiusPx * 2, tpl.radiusPx * 2);
        const angB = Math.atan2(starBPos.y - pos.y, starBPos.x - pos.x);
        const gradB = ctx.createRadialGradient(
          pos.x + Math.cos(angB) * tpl.radiusPx * 0.65,
          pos.y + Math.sin(angB) * tpl.radiusPx * 0.65,
          1,
          pos.x,
          pos.y,
          tpl.radiusPx * 1.15
        );
        gradB.addColorStop(0, "rgba(110, 240, 255, 0.85)");
        gradB.addColorStop(0.55, "rgba(42, 185, 255, 0.28)");
        gradB.addColorStop(1, "rgba(42, 185, 255, 0)");
        ctx.fillStyle = gradB;
        ctx.fillRect(pos.x - tpl.radiusPx, pos.y - tpl.radiusPx, tpl.radiusPx * 2, tpl.radiusPx * 2);
        ctx.fillStyle = tpl.accentColor;
        ctx.globalAlpha = 0.32;
        ctx.fillRect(pos.x - tpl.radiusPx, pos.y - 2, tpl.radiusPx * 2, 4);
        ctx.restore();
        if (tpl.ringColor) {
          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate(-0.35);
          ctx.strokeStyle = tpl.ringColor;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, tpl.radiusPx * 1.85, tpl.radiusPx * 0.55, 0, 0, Math.PI);
          ctx.stroke();
          ctx.restore();
        }
        if (isSelected) {
          ctx.save();
          ctx.strokeStyle = "#63ffd6";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, tpl.radiusPx + 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (p.zone === "chaotic" && p.warningFlash > 0.1) {
          ctx.save();
          ctx.strokeStyle = `rgba(255, 68, 56, ${p.warningFlash.toFixed(2)})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, tpl.radiusPx + 8 + p.warningFlash * 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '700 11px "Chakra Petch", sans-serif';
          ctx.fillStyle = "#ff7266";
          ctx.textAlign = "center";
          ctx.fillText("UNSTABLE!", pos.x, pos.y - tpl.radiusPx - 12);
          ctx.restore();
        } else if (isSelected) {
          ctx.save();
          ctx.font = '600 11px "Chakra Petch", sans-serif';
          ctx.fillStyle = "#d7f7ff";
          ctx.textAlign = "center";
          ctx.fillText(p.name, pos.x, pos.y + tpl.radiusPx + 16);
          ctx.restore();
        }
      }
    }
    drawCastShadow(ctx, px, py, sx, sy, radiusPx, fillStyle) {
      const dx = px - sx;
      const dy = py - sy;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const ux = dx / dist;
      const uy = dy / dist;
      const nx = -uy;
      const ny = ux;
      const len = Math.min(72, radiusPx * 5.2);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px + nx * radiusPx * 0.92, py + ny * radiusPx * 0.92);
      ctx.lineTo(px + ux * len + nx * radiusPx * 1.45, py + uy * len + ny * radiusPx * 1.45);
      ctx.lineTo(px + ux * len - nx * radiusPx * 1.45, py + uy * len - ny * radiusPx * 1.45);
      ctx.lineTo(px - nx * radiusPx * 0.92, py - ny * radiusPx * 0.92);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.restore();
    }
    drawStars(ctx, sim) {
      const list = [sim.starA, sim.starB].sort((a, b) => a.x - b.x);
      for (const st of list) {
        const pos = this.worldToScreen(sim, st.x, st.y);
        const r = st.spec.radiusPx;
        const pulse = 1 + 0.05 * Math.sin(this.animTime * 4.2 + (st.spec.id === "A" ? 0 : 2.1));
        ctx.save();
        const corona = ctx.createRadialGradient(pos.x, pos.y, r * 0.4, pos.x, pos.y, r * 3.8 * pulse);
        corona.addColorStop(0, st.spec.colorMid);
        corona.addColorStop(0.32, st.spec.colorGlow);
        corona.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r * 3.8 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = st.spec.colorMid;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.6;
        const spikeLen = r * 2.4 * pulse;
        ctx.beginPath();
        ctx.moveTo(pos.x - spikeLen, pos.y);
        ctx.lineTo(pos.x + spikeLen, pos.y);
        ctx.moveTo(pos.x, pos.y - spikeLen);
        ctx.lineTo(pos.x, pos.y + spikeLen);
        ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        const coreGrad = ctx.createRadialGradient(pos.x, pos.y, 1, pos.x, pos.y, r);
        coreGrad.addColorStop(0, st.spec.colorCore);
        coreGrad.addColorStop(0.68, st.spec.colorMid);
        coreGrad.addColorStop(1, st.spec.colorGlow);
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawEffects(ctx, sim) {
      const scale = this.getScale(sim);
      for (const fx of sim.effects) {
        const t = Math.min(1, fx.age / fx.duration);
        const pos = this.worldToScreen(sim, fx.x, fx.y);
        ctx.save();
        if (fx.kind === "ripple" || fx.kind === "heatwave" || fx.kind === "eclipse_wave" || fx.kind === "warning_burst") {
          const maxR = (fx.maxRadiusAU ?? 0.5) * scale;
          const r = Math.max(4, maxR * (0.2 + 0.8 * t));
          ctx.strokeStyle = fx.color;
          ctx.globalAlpha = (1 - t) * (fx.kind === "eclipse_wave" ? 0.42 : 0.78);
          ctx.lineWidth = fx.kind === "warning_burst" ? 3 : 2;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (fx.label) {
          ctx.font = '700 13px "Chakra Petch", sans-serif';
          ctx.textAlign = "center";
          ctx.fillStyle = fx.color;
          ctx.globalAlpha = 1 - t * 0.85;
          ctx.fillText(fx.label, pos.x, pos.y - 16 - t * 32);
        }
        ctx.restore();
      }
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };
  function renderTelemetrySparkline(canvas, sim, selectedPlanet) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(7, 13, 30, 0.75)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(130, 175, 230, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const gy = h / 4 * i;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    const pts = sim.telemetry;
    if (pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = "#56e6ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = i / (pts.length - 1) * w;
      const norm = Math.max(0, Math.min(1, (pts[i].flux - 0.55) / 0.5));
      const y = h * 0.58 - norm * (h * 0.46);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    const temps = selectedPlanet ? selectedPlanet.tempHistory : pts.map((p) => p.selectedTempK);
    if (temps.length >= 2) {
      let minT = Infinity;
      let maxT = -Infinity;
      for (const t of temps) {
        if (t < minT) minT = t;
        if (t > maxT) maxT = t;
      }
      const span = Math.max(24, maxT - minT);
      ctx.save();
      ctx.strokeStyle = "#ffb347";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < temps.length; i++) {
        const x = i / (temps.length - 1) * w;
        const norm = (temps[i] - (minT - span * 0.15)) / (span * 1.3);
        const y = h * 0.92 - Math.max(0, Math.min(1, norm)) * (h * 0.36);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  // src/sim.ts
  var PLANET_NAMES = {
    rocky: ["Aurelia", "Solara", "Terran-II", "Cinder", "Ochre", "Veridian", "Kestrel"],
    gas: ["Kepler-16b", "Zephyrus", "Borealis", "Aether", "Helios-IV", "Saffron", "Nimbus"],
    ice: ["Glacies", "Frostfall", "Crystalline", "Nivea", "Cryo-IX", "Boreal", "Vespera"]
  };
  var OrbitalSimulation = class {
    preset = BINARY_PRESETS[0];
    separationAU = BINARY_PRESETS[0].separationAU;
    starA;
    starB;
    binaryAngle = 0.35;
    binaryAngularSpeed = 1;
    planets = [];
    selectedPlanetId = null;
    nextPlanetId = 1;
    nextEffectId = 1;
    nameCounters = { rocky: 0, gas: 0, ice: 0 };
    effects = [];
    telemetry = [];
    telemetrySampleAccum = 0;
    simTime = 0;
    speed = 1;
    paused = false;
    // Economy & progression
    researchPoints = 25;
    stellarData = 0;
    unlockedPresets = /* @__PURE__ */ new Set(["kepler16"]);
    unlockedTools = /* @__PURE__ */ new Set();
    discoveredConcepts = /* @__PURE__ */ new Set(["barycenter", "kepler_16b"]);
    totalPlanetsPlaced = 0;
    totalEclipsesObserved = 0;
    totalEjections = 0;
    bestStableCount = 0;
    // Visual toggles
    showStabilityZones = true;
    showHabitableZone = false;
    // Eclipse state
    eclipseActive = false;
    eclipseDepth = 0;
    // 0..0.45
    eclipsePrimary = true;
    prevEclipseActive = false;
    // Preview state while dragging/hovering
    preview = {
      active: false,
      worldX: 0,
      worldY: 0,
      kind: "gas",
      zone: "p-type",
      orbitRadiusAU: 1,
      estTempK: 270,
      inHabitableZone: false
    };
    rpTickAccum = 0;
    warningSoundAccum = 0;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.starA = this.makeStarState(this.preset.starA, 0);
      this.starB = this.makeStarState(this.preset.starB, Math.PI);
      this.recomputeBinaryParams();
      this.updateStarPositions();
      for (let i = 0; i < 60; i++) {
        this.telemetry.push({
          time: -6 + i * 0.1,
          flux: 1,
          eclipseActive: false,
          selectedTempK: 270
        });
      }
    }
    makeStarState(spec, angle) {
      return { spec, x: 0, y: 0, orbitRadius: 0, angle };
    }
    setPreset(id) {
      const found = BINARY_PRESETS.find((p) => p.id === id);
      if (!found) return false;
      this.preset = found;
      this.separationAU = found.separationAU;
      this.starA.spec = found.starA;
      this.starB.spec = found.starB;
      this.planets = [];
      this.selectedPlanetId = null;
      this.effects = [];
      this.recomputeBinaryParams();
      this.updateStarPositions();
      return true;
    }
    setSeparationAU(sepAU) {
      const clamped = Math.max(this.preset.minSepAU, Math.min(this.preset.maxSepAU, sepAU));
      this.separationAU = clamped;
      this.recomputeBinaryParams();
      this.updateStarPositions();
      for (const p of this.planets) {
        if (p.ejected) continue;
        const evalZone = this.classifyPoint(p.x, p.y);
        if (evalZone.zone === "chaotic" && p.zone !== "chaotic") {
          p.zone = "chaotic";
          p.hostStar = void 0;
          this.callbacks.onConceptTrigger?.("chaotic_zone");
        } else if (evalZone.zone !== "chaotic" && p.zone === "chaotic" && p.stability > 35) {
          p.zone = evalZone.zone;
          p.hostStar = evalZone.hostStar;
          p.orbitRadius = evalZone.orbitRadiusAU;
        }
      }
    }
    recomputeBinaryParams() {
      const mA = this.starA.spec.mass;
      const mB = this.starB.spec.mass;
      const mTot = mA + mB;
      this.starA.orbitRadius = this.separationAU * mB / mTot;
      this.starB.orbitRadius = this.separationAU * mA / mTot;
      this.binaryAngularSpeed = 1.18 * Math.sqrt(mTot / Math.pow(Math.max(0.2, this.separationAU), 1.35));
    }
    updateStarPositions() {
      this.starA.angle = this.binaryAngle;
      this.starB.angle = this.binaryAngle + Math.PI;
      this.starA.x = Math.cos(this.starA.angle) * this.starA.orbitRadius;
      this.starA.y = Math.sin(this.starA.angle) * this.starA.orbitRadius;
      this.starB.x = Math.cos(this.starB.angle) * this.starB.orbitRadius;
      this.starB.y = Math.sin(this.starB.angle) * this.starB.orbitRadius;
    }
    getStabilityRadii() {
      const mA = this.starA.spec.mass;
      const mB = this.starB.spec.mass;
      const mu = mB / (mA + mB);
      const D = this.separationAU;
      const pTypeMinAU = Math.max(0.48, D * (1.42 + 0.35 * mu));
      const pTypeMaxAU = Math.max(2.35, D * 2.55 + 1.45);
      const sTypeEnabled = D >= 0.72;
      const starAMinAU = Math.max(0.14, this.starA.spec.radiusPx / this.getDynamicScalePxPerAU() + 0.08);
      const starBMinAU = Math.max(0.12, this.starB.spec.radiusPx / this.getDynamicScalePxPerAU() + 0.07);
      const sTypeAMaxAU = sTypeEnabled ? Math.max(starAMinAU + 0.14, D * (0.34 - 0.18 * mu)) : 0;
      const sTypeBMaxAU = sTypeEnabled ? Math.max(starBMinAU + 0.12, D * (0.34 - 0.18 * (1 - mu))) : 0;
      const lTot = this.starA.spec.luminosity + this.starB.spec.luminosity;
      const hzCenter = Math.sqrt(lTot) * 1.18;
      const hzInnerAU = Math.max(pTypeMinAU * 0.85, hzCenter * 0.78);
      const hzOuterAU = hzCenter * 1.32;
      return {
        pTypeMinAU,
        pTypeMaxAU,
        sTypeEnabled,
        sTypeAMaxAU,
        sTypeBMaxAU,
        starAMinAU,
        starBMinAU,
        hzInnerAU,
        hzOuterAU
      };
    }
    getDynamicScalePxPerAU() {
      const baseScale = this.preset.worldScalePxPerAU;
      const ratio = this.preset.separationAU / Math.max(0.18, this.separationAU);
      return Math.max(54, Math.min(170, baseScale * Math.pow(ratio, 0.42)));
    }
    classifyPoint(xAU, yAU) {
      const radii = this.getStabilityRadii();
      const distOrigin = Math.hypot(xAU, yAU);
      const distA = Math.hypot(xAU - this.starA.x, yAU - this.starA.y);
      const distB = Math.hypot(xAU - this.starB.x, yAU - this.starB.y);
      if (radii.sTypeEnabled) {
        if (distA >= radii.starAMinAU * 0.85 && distA <= radii.sTypeAMaxAU) {
          return { zone: "s-type-a", orbitRadiusAU: Math.max(radii.starAMinAU, distA), hostStar: "A" };
        }
        if (distB >= radii.starBMinAU * 0.85 && distB <= radii.sTypeBMaxAU) {
          return { zone: "s-type-b", orbitRadiusAU: Math.max(radii.starBMinAU, distB), hostStar: "B" };
        }
      }
      if (distOrigin >= radii.pTypeMinAU) {
        return { zone: "p-type", orbitRadiusAU: Math.min(radii.pTypeMaxAU + 0.6, distOrigin) };
      }
      return { zone: "chaotic", orbitRadiusAU: Math.max(0.2, distOrigin) };
    }
    computeTemperatureK(xAU, yAU, kind, includeEclipse = true) {
      const tpl = PLANET_TEMPLATES[kind];
      const dA = Math.max(0.12, Math.hypot(xAU - this.starA.x, yAU - this.starA.y));
      const dB = Math.max(0.12, Math.hypot(xAU - this.starB.x, yAU - this.starB.y));
      let fluxA = this.starA.spec.luminosity / (dA * dA);
      let fluxB = this.starB.spec.luminosity / (dB * dB);
      if (includeEclipse && this.eclipseActive) {
        if (this.eclipsePrimary) {
          fluxA *= 1 - this.eclipseDepth * 0.7;
        } else {
          fluxB *= 1 - this.eclipseDepth * 0.7;
        }
      }
      const totalFlux = Math.max(0.015, fluxA + fluxB);
      const tEq = 315 * Math.pow(1 - tpl.albedo, 0.25) * Math.pow(totalFlux, 0.25);
      return Math.max(45, Math.min(1250, tEq));
    }
    updatePreview(active, worldX, worldY, kind) {
      this.preview.active = active;
      if (!active) return;
      this.preview.worldX = worldX;
      this.preview.worldY = worldY;
      this.preview.kind = kind;
      const c = this.classifyPoint(worldX, worldY);
      this.preview.zone = c.zone;
      this.preview.orbitRadiusAU = c.orbitRadiusAU;
      this.preview.hostStar = c.hostStar;
      const temp = this.computeTemperatureK(worldX, worldY, kind, false);
      this.preview.estTempK = temp;
      this.preview.inHabitableZone = temp >= 248 && temp <= 322;
    }
    placePlanet(xAU, yAU, kind) {
      const distA = Math.hypot(xAU - this.starA.x, yAU - this.starA.y);
      const distB = Math.hypot(xAU - this.starB.x, yAU - this.starB.y);
      if (distA < 0.1 || distB < 0.1) return null;
      if (this.planets.length >= 12) {
        const oldest = this.planets[0];
        if (oldest) this.removePlanet(oldest.id);
      }
      const cls = this.classifyPoint(xAU, yAU);
      const mTot = this.starA.spec.mass + this.starB.spec.mass;
      let orbitAngle = Math.atan2(yAU, xAU);
      let angularSpeed = 0.75;
      let vx = 0;
      let vy = 0;
      let periodDays = 229;
      if (cls.zone === "s-type-a") {
        orbitAngle = Math.atan2(yAU - this.starA.y, xAU - this.starA.x);
        angularSpeed = 1.6 * Math.sqrt(this.starA.spec.mass / Math.pow(Math.max(0.14, cls.orbitRadiusAU), 1.5));
        periodDays = Math.round(365.25 * Math.sqrt(Math.pow(cls.orbitRadiusAU, 3) / this.starA.spec.mass));
      } else if (cls.zone === "s-type-b") {
        orbitAngle = Math.atan2(yAU - this.starB.y, xAU - this.starB.x);
        angularSpeed = 1.6 * Math.sqrt(this.starB.spec.mass / Math.pow(Math.max(0.12, cls.orbitRadiusAU), 1.5));
        periodDays = Math.round(365.25 * Math.sqrt(Math.pow(cls.orbitRadiusAU, 3) / this.starB.spec.mass));
      } else {
        orbitAngle = Math.atan2(yAU, xAU);
        angularSpeed = 1.05 * Math.sqrt(mTot / Math.pow(Math.max(0.35, cls.orbitRadiusAU), 1.5));
        periodDays = Math.round(365.25 * Math.sqrt(Math.pow(cls.orbitRadiusAU, 3) / mTot));
        const vMag = angularSpeed * cls.orbitRadiusAU;
        vx = -Math.sin(orbitAngle) * vMag;
        vy = Math.cos(orbitAngle) * vMag;
      }
      const namePool = PLANET_NAMES[kind];
      const nameIdx = this.nameCounters[kind] % namePool.length;
      this.nameCounters[kind]++;
      const suffix = this.nameCounters[kind] > namePool.length ? `-${Math.ceil(this.nameCounters[kind] / namePool.length)}` : "";
      const initTemp = this.computeTemperatureK(xAU, yAU, kind, false);
      const inHZ = initTemp >= 248 && initTemp <= 322;
      const planet = {
        id: this.nextPlanetId++,
        name: `${namePool[nameIdx]}${suffix}`,
        kind,
        zone: cls.zone,
        hostStar: cls.hostStar,
        x: xAU,
        y: yAU,
        vx,
        vy,
        orbitRadius: cls.orbitRadiusAU,
        orbitAngle,
        angularSpeed,
        eccentricity: cls.zone === "chaotic" ? 0.25 : 0.03,
        stability: cls.zone === "chaotic" ? 58 : 98,
        chaoticTimer: 0,
        ejected: false,
        tempK: initTemp,
        inHabitableZone: inHZ,
        orbitalPeriodDays: Math.max(8, periodDays),
        ageSeconds: 0,
        rpEarned: 0,
        trail: [{ x: xAU, y: yAU }],
        tempHistory: Array(48).fill(initTemp),
        heatWavePulse: 0,
        warningFlash: cls.zone === "chaotic" ? 1 : 0
      };
      this.planets.push(planet);
      this.selectedPlanetId = planet.id;
      this.totalPlanetsPlaced++;
      this.spawnEffect({
        kind: "ripple",
        x: xAU,
        y: yAU,
        duration: 0.75,
        color: cls.zone === "chaotic" ? "#ff5449" : "#47e5ff",
        maxRadiusAU: 0.45
      });
      this.callbacks.onPlanetPlaced?.(planet);
      if (cls.zone === "p-type") {
        this.triggerConcept("p_type");
      } else if (cls.zone === "s-type-a" || cls.zone === "s-type-b") {
        this.triggerConcept("s_type");
      } else if (cls.zone === "chaotic") {
        this.triggerConcept("chaotic_zone");
      }
      if (inHZ && this.showHabitableZone) {
        this.triggerConcept("habitable_zone");
      }
      return planet;
    }
    removePlanet(id) {
      this.planets = this.planets.filter((p) => p.id !== id);
      if (this.selectedPlanetId === id) {
        this.selectedPlanetId = this.planets.length > 0 ? this.planets[this.planets.length - 1].id : null;
      }
    }
    selectPlanetAt(xAU, yAU, hitRadiusAU) {
      let best = null;
      let bestDist = hitRadiusAU;
      for (const p of this.planets) {
        if (p.ejected) continue;
        const d = Math.hypot(p.x - xAU, p.y - yAU);
        if (d < bestDist) {
          bestDist = d;
          best = p;
        }
      }
      if (best) {
        this.selectedPlanetId = best.id;
      }
      return best;
    }
    getSelectedPlanet() {
      if (this.selectedPlanetId == null) return null;
      return this.planets.find((p) => p.id === this.selectedPlanetId) ?? null;
    }
    unlockPreset(id) {
      if (this.unlockedPresets.has(id)) return true;
      const preset = BINARY_PRESETS.find((p) => p.id === id);
      if (!preset || this.researchPoints < preset.unlockCost) return false;
      this.researchPoints -= preset.unlockCost;
      this.unlockedPresets.add(id);
      return true;
    }
    unlockTool(id) {
      if (this.unlockedTools.has(id)) return true;
      const tool = TOOL_UNLOCKS.find((t) => t.id === id);
      if (!tool || this.researchPoints < tool.cost) return false;
      this.researchPoints -= tool.cost;
      this.unlockedTools.add(id);
      if (id === "habitable_zone") {
        this.showHabitableZone = true;
        this.triggerConcept("habitable_zone");
      }
      if (id === "spectrometer") {
        this.triggerConcept("light_curve");
      }
      return true;
    }
    triggerConcept(id) {
      if (this.discoveredConcepts.has(id)) return;
      this.discoveredConcepts.add(id);
      this.callbacks.onConceptTrigger?.(id);
    }
    spawnEffect(opts) {
      this.effects.push({
        id: this.nextEffectId++,
        age: 0,
        ...opts
      });
      if (this.effects.length > 48) {
        this.effects.shift();
      }
    }
    step(realDt) {
      const dt = Math.min(0.05, Math.max(0, realDt));
      if (this.paused) {
        this.updateEffects(dt * 0.4);
        return;
      }
      const simDt = dt * this.speed;
      this.simTime += simDt;
      this.binaryAngle = (this.binaryAngle + this.binaryAngularSpeed * simDt) % (Math.PI * 2);
      this.updateStarPositions();
      const alignSin = Math.abs(Math.sin(this.binaryAngle));
      const eclipseThreshold = 0.16;
      if (alignSin < eclipseThreshold) {
        const factor = 1 - alignSin / eclipseThreshold;
        const smooth = factor * factor * (3 - 2 * factor);
        this.eclipsePrimary = Math.cos(this.binaryAngle) < 0;
        const maxDip = this.eclipsePrimary ? 0.34 : 0.19;
        this.eclipseDepth = smooth * maxDip;
        this.eclipseActive = smooth > 0.25;
      } else {
        this.eclipseActive = false;
        this.eclipseDepth = 0;
      }
      if (this.eclipseActive && !this.prevEclipseActive) {
        this.totalEclipsesObserved++;
        this.spawnEffect({
          kind: "eclipse_wave",
          x: 0,
          y: 0,
          duration: 1.2,
          color: this.eclipsePrimary ? "#ffb347" : "#47e5ff",
          maxRadiusAU: 2.2
        });
        this.callbacks.onEclipseStart?.(this.eclipsePrimary);
        if (this.planets.length > 0) {
          this.triggerConcept("eclipsing_binary");
        }
      }
      this.prevEclipseActive = this.eclipseActive;
      let stableCount = 0;
      let hasChaoticWarning = false;
      let rpGainedThisStep = 0;
      for (const p of this.planets) {
        p.ageSeconds += simDt;
        const tpl = PLANET_TEMPLATES[p.kind];
        if (p.zone === "p-type") {
          p.orbitAngle += p.angularSpeed * simDt;
          const wobble = 1 + 0.018 * Math.sin(2 * (p.orbitAngle - this.binaryAngle));
          const r = p.orbitRadius * wobble;
          p.x = Math.cos(p.orbitAngle) * r;
          p.y = Math.sin(p.orbitAngle) * r;
          p.stability = Math.min(100, p.stability + simDt * 4);
          p.warningFlash = Math.max(0, p.warningFlash - dt * 3);
          stableCount++;
        } else if (p.zone === "s-type-a" || p.zone === "s-type-b") {
          const host = p.zone === "s-type-a" ? this.starA : this.starB;
          p.orbitAngle += p.angularSpeed * simDt;
          const wobble = 1 + 0.022 * Math.sin(p.orbitAngle - this.binaryAngle);
          const r = p.orbitRadius * wobble;
          p.x = host.x + Math.cos(p.orbitAngle) * r;
          p.y = host.y + Math.sin(p.orbitAngle) * r;
          p.stability = Math.min(100, p.stability + simDt * 4);
          p.warningFlash = Math.max(0, p.warningFlash - dt * 3);
          stableCount++;
        } else {
          hasChaoticWarning = true;
          p.chaoticTimer += simDt;
          p.warningFlash = 0.55 + 0.45 * Math.sin(this.simTime * 12);
          const G_CHAOS = 2.4;
          const dxA = this.starA.x - p.x;
          const dyA = this.starA.y - p.y;
          const rA2 = dxA * dxA + dyA * dyA + 0.045;
          const invRA3 = 1 / (rA2 * Math.sqrt(rA2));
          const dxB = this.starB.x - p.x;
          const dyB = this.starB.y - p.y;
          const rB2 = dxB * dxB + dyB * dyB + 0.045;
          const invRB3 = 1 / (rB2 * Math.sqrt(rB2));
          let ax = G_CHAOS * (this.starA.spec.mass * dxA * invRA3 + this.starB.spec.mass * dxB * invRB3);
          let ay = G_CHAOS * (this.starA.spec.mass * dyA * invRA3 + this.starB.spec.mass * dyB * invRB3);
          const distOrigin = Math.max(0.15, Math.hypot(p.x, p.y));
          const kickStrength = p.chaoticTimer > 2.2 ? 1.55 + (p.chaoticTimer - 2.2) * 0.9 : 0.45;
          ax += p.x / distOrigin * kickStrength;
          ay += p.y / distOrigin * kickStrength;
          p.vx += ax * simDt;
          p.vy += ay * simDt;
          p.x += p.vx * simDt;
          p.y += p.vy * simDt;
          p.stability = Math.max(0, p.stability - simDt * 18);
          if (p.stability <= 0 && !p.ejected && distOrigin > 2.6) {
            p.ejected = true;
            p.ejectReason = "Slingshotted into interstellar space by chaotic twin-star gravity!";
            this.totalEjections++;
            this.spawnEffect({
              kind: "warning_burst",
              x: p.x,
              y: p.y,
              duration: 1,
              color: "#ff4b3e",
              label: "EJECTED!",
              maxRadiusAU: 0.7
            });
            this.callbacks.onPlanetEjected?.(p);
          } else if (p.chaoticTimer > 5.8 && !p.ejected) {
            p.vx = p.x / distOrigin * 3.2;
            p.vy = p.y / distOrigin * 3.2;
            p.stability = 0;
          }
        }
        const targetTemp = this.computeTemperatureK(p.x, p.y, p.kind, true);
        const prevTemp = p.tempK;
        const blend = Math.min(1, simDt * (0.85 / Math.max(0.06, tpl.thermalInertia * 2.2)));
        p.tempK = p.tempK + (targetTemp - p.tempK) * blend;
        p.inHabitableZone = p.tempK >= 248 && p.tempK <= 322;
        if (p.tempK - prevTemp > 4.5 * simDt && p.heatWavePulse <= 0.05) {
          p.heatWavePulse = 1;
          this.spawnEffect({
            kind: "heatwave",
            x: p.x,
            y: p.y,
            duration: 0.85,
            color: "#ff8a3d",
            maxRadiusAU: 0.32
          });
        } else {
          p.heatWavePulse = Math.max(0, p.heatWavePulse - dt * 1.4);
        }
        const lastPt = p.trail[p.trail.length - 1];
        if (!lastPt || Math.hypot(p.x - lastPt.x, p.y - lastPt.y) > 0.045) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 75) p.trail.shift();
        }
        if (p.zone !== "chaotic" && !p.ejected) {
          const hzBonus = p.inHabitableZone && this.unlockedTools.has("habitable_zone") ? 1.5 : 1;
          const kindBonus = p.tempK >= tpl.idealTempMinK && p.tempK <= tpl.idealTempMaxK ? 1.25 : 1;
          const rpDelta = tpl.rpPerSecond * hzBonus * kindBonus * simDt;
          p.rpEarned += rpDelta;
          rpGainedThisStep += rpDelta;
        }
      }
      const beforeCount = this.planets.length;
      this.planets = this.planets.filter((p) => !p.ejected || Math.hypot(p.x, p.y) < 5.2);
      if (this.planets.length !== beforeCount && this.selectedPlanetId != null) {
        if (!this.planets.some((p) => p.id === this.selectedPlanetId)) {
          this.selectedPlanetId = this.planets.length > 0 ? this.planets[0].id : null;
        }
      }
      if (stableCount > this.bestStableCount) {
        this.bestStableCount = stableCount;
      }
      if (rpGainedThisStep > 0) {
        this.researchPoints += rpGainedThisStep;
        this.stellarData += rpGainedThisStep * 12;
        this.rpTickAccum += rpGainedThisStep;
        if (this.rpTickAccum >= 6) {
          const burst = Math.floor(this.rpTickAccum);
          this.rpTickAccum -= burst;
          this.callbacks.onResearchTick?.(burst);
          const anchor = this.planets.find((p) => p.zone !== "chaotic");
          if (anchor) {
            this.spawnEffect({
              kind: "rp_float",
              x: anchor.x,
              y: anchor.y,
              duration: 1.25,
              color: "#63ffd6",
              label: `+${burst} RP`
            });
          }
        }
      }
      if (hasChaoticWarning) {
        this.warningSoundAccum += dt;
        if (this.warningSoundAccum >= 1.1) {
          this.warningSoundAccum = 0;
          const w = this.planets.find((p) => p.zone === "chaotic");
          if (w) this.callbacks.onChaoticWarning?.(w);
        }
      } else {
        this.warningSoundAccum = 0.8;
      }
      this.telemetrySampleAccum += simDt;
      if (this.telemetrySampleAccum >= 0.09) {
        this.telemetrySampleAccum = 0;
        const sel = this.getSelectedPlanet() ?? this.planets[0] ?? null;
        const selTemp = sel ? sel.tempK : this.computeTemperatureK(1, 0, "rocky", true);
        if (sel) {
          sel.tempHistory.push(sel.tempK);
          if (sel.tempHistory.length > 56) sel.tempHistory.shift();
        }
        this.telemetry.push({
          time: this.simTime,
          flux: 1 - this.eclipseDepth,
          eclipseActive: this.eclipseActive,
          selectedTempK: selTemp
        });
        if (this.telemetry.length > 72) this.telemetry.shift();
      }
      this.updateEffects(dt);
    }
    updateEffects(dt) {
      for (const fx of this.effects) {
        fx.age += dt;
      }
      this.effects = this.effects.filter((fx) => fx.age < fx.duration);
    }
  };

  // src/ui.ts
  var GameUI = class {
    sim;
    handlers;
    titleOverlay;
    hudRoot;
    rpValueEl;
    stableCountEl;
    presetSelectBtn;
    pauseBtn;
    speedBtns;
    muteBtn;
    labBadgeEl;
    chaosBanner;
    eclipseBadge;
    // Telemetry panel
    telemetryPanel;
    telemetryToggleBtn;
    telemetryCanvas;
    teleNameEl;
    teleZoneEl;
    teleTempEl;
    telePeriodEl;
    teleStabilityEl;
    teleRemoveBtn;
    teleSpectroRow;
    teleDipEl;
    // Dock
    planetCards;
    btnToggleZones;
    btnToggleHz;
    sepSliderWrap;
    sepSliderInput;
    sepSliderVal;
    dockHintEl;
    // Tutorial
    tutorialCard;
    tutStepLabel;
    tutTitle;
    tutBody;
    tutHint;
    tutNextBtn;
    tutSkipBtn;
    // Discovery popup
    conceptPopup;
    conceptTag;
    conceptTitle;
    conceptBody;
    conceptReal;
    // Modals
    guideModal;
    guideList;
    labModal;
    labPresetsList;
    labToolsList;
    labRpDisplay;
    selectedKind = "gas";
    tutorialStep = 0;
    tutorialCompleted = false;
    tutorialActive = false;
    conceptQueue = [];
    activeConcept = null;
    telemetryCollapsed = false;
    isCoarsePointer = false;
    constructor(sim, handlers) {
      this.sim = sim;
      this.handlers = handlers;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.telemetryCollapsed = window.innerWidth < 860;
      this.titleOverlay = this.req("title-overlay");
      this.hudRoot = this.req("hud-root");
      this.rpValueEl = this.req("hud-rp");
      this.stableCountEl = this.req("hud-stable");
      this.presetSelectBtn = this.req("btn-preset");
      this.pauseBtn = this.req("btn-pause");
      this.speedBtns = document.querySelectorAll("[data-speed]");
      this.muteBtn = this.req("btn-mute");
      this.labBadgeEl = this.req("lab-badge");
      this.chaosBanner = this.req("chaos-banner");
      this.eclipseBadge = this.req("eclipse-badge");
      this.telemetryPanel = this.req("telemetry-panel");
      this.telemetryToggleBtn = this.req("btn-tele-toggle");
      this.telemetryCanvas = this.req("telemetry-canvas");
      this.teleNameEl = this.req("tele-planet-name");
      this.teleZoneEl = this.req("tele-zone");
      this.teleTempEl = this.req("tele-temp");
      this.telePeriodEl = this.req("tele-period");
      this.teleStabilityEl = this.req("tele-stability");
      this.teleRemoveBtn = this.req("btn-remove-planet");
      this.teleSpectroRow = this.req("tele-spectro-row");
      this.teleDipEl = this.req("tele-dip");
      this.planetCards = document.querySelectorAll("[data-planet-kind]");
      this.btnToggleZones = this.req("btn-toggle-zones");
      this.btnToggleHz = this.req("btn-toggle-hz");
      this.sepSliderWrap = this.req("sep-slider-wrap");
      this.sepSliderInput = this.req("sep-slider");
      this.sepSliderVal = this.req("sep-slider-val");
      this.dockHintEl = this.req("dock-hint");
      this.tutorialCard = this.req("tutorial-card");
      this.tutStepLabel = this.req("tut-step-label");
      this.tutTitle = this.req("tut-title");
      this.tutBody = this.req("tut-body");
      this.tutHint = this.req("tut-hint");
      this.tutNextBtn = this.req("btn-tut-next");
      this.tutSkipBtn = this.req("btn-tut-skip");
      this.conceptPopup = this.req("concept-popup");
      this.conceptTag = this.req("concept-tag");
      this.conceptTitle = this.req("concept-title");
      this.conceptBody = this.req("concept-body");
      this.conceptReal = this.req("concept-real");
      this.guideModal = this.req("guide-modal");
      this.guideList = this.req("guide-list");
      this.labModal = this.req("lab-modal");
      this.labPresetsList = this.req("lab-presets-list");
      this.labToolsList = this.req("lab-tools-list");
      this.labRpDisplay = this.req("lab-rp-display");
      this.bindEvents();
      this.applyTelemetryCollapse();
      this.updateDockHint();
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required UI element #${id}`);
      return el;
    }
    bindEvents() {
      const startBtn = this.req("btn-start-mission");
      startBtn.addEventListener("click", () => {
        this.handlers.onStartMission();
      });
      this.presetSelectBtn.addEventListener("click", () => {
        this.handlers.onUiClick();
        this.openLabModal(true);
      });
      this.pauseBtn.addEventListener("click", () => {
        this.handlers.onUiClick();
        this.handlers.onTogglePause();
      });
      this.speedBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.handlers.onUiClick();
          const spd = Number(btn.dataset.speed) || 1;
          this.handlers.onSetSpeed(spd);
        });
      });
      this.muteBtn.addEventListener("click", () => {
        this.handlers.onToggleMute();
      });
      this.req("btn-guide").addEventListener("click", () => {
        this.handlers.onUiClick();
        this.openFieldGuide(true);
      });
      this.req("btn-close-guide").addEventListener("click", () => {
        this.handlers.onUiClick();
        this.openFieldGuide(false);
      });
      this.guideModal.addEventListener("click", (e) => {
        if (e.target === this.guideModal) this.openFieldGuide(false);
      });
      this.req("btn-lab").addEventListener("click", () => {
        this.handlers.onUiClick();
        this.openLabModal(true);
      });
      this.req("btn-close-lab").addEventListener("click", () => {
        this.handlers.onUiClick();
        this.openLabModal(false);
      });
      this.labModal.addEventListener("click", (e) => {
        if (e.target === this.labModal) this.openLabModal(false);
      });
      this.req("btn-clear-system").addEventListener("click", () => {
        this.handlers.onUiClick();
        this.handlers.onClearSystem();
      });
      this.telemetryToggleBtn.addEventListener("click", () => {
        this.handlers.onUiClick();
        this.telemetryCollapsed = !this.telemetryCollapsed;
        this.applyTelemetryCollapse();
      });
      this.teleRemoveBtn.addEventListener("click", () => {
        this.handlers.onUiClick();
        this.handlers.onRemoveSelectedPlanet();
      });
      this.planetCards.forEach((card) => {
        card.addEventListener("click", () => {
          const kind = card.dataset.planetKind;
          this.setSelectedPlanetKind(kind);
          this.handlers.onUiClick();
          this.handlers.onSelectPlanetKind(kind);
        });
      });
      this.btnToggleZones.addEventListener("click", () => {
        this.handlers.onUiClick();
        this.handlers.onToggleZones();
      });
      this.btnToggleHz.addEventListener("click", () => {
        this.handlers.onUiClick();
        if (!this.sim.unlockedTools.has("habitable_zone")) {
          this.openLabModal(true);
          return;
        }
        this.handlers.onToggleHabitable();
      });
      this.sepSliderInput.addEventListener("input", () => {
        const val = parseFloat(this.sepSliderInput.value);
        this.handlers.onSeparationChange(val);
      });
      this.tutNextBtn.addEventListener("click", () => {
        this.handlers.onUiClick();
        this.advanceTutorial();
      });
      this.tutSkipBtn.addEventListener("click", () => {
        this.handlers.onUiClick();
        this.completeTutorial();
      });
      this.req("btn-concept-ok").addEventListener("click", () => {
        this.handlers.onUiClick();
        this.dismissConceptPopup();
      });
    }
    applyTelemetryCollapse() {
      this.telemetryPanel.classList.toggle("collapsed", this.telemetryCollapsed);
      this.telemetryToggleBtn.textContent = this.telemetryCollapsed ? "Telemetry \u25C0" : "Hide \u25B6";
    }
    updateDockHint() {
      this.dockHintEl.textContent = this.isCoarsePointer ? "Tap or drag a world into a glowing Safe Zone" : "Drag a world card or click the orbital chart to launch a planet";
    }
    showTitle(visible) {
      this.titleOverlay.classList.toggle("hidden", !visible);
      this.hudRoot.classList.toggle("hidden", visible);
    }
    setSelectedPlanetKind(kind) {
      this.selectedKind = kind;
      this.planetCards.forEach((card) => {
        card.classList.toggle("active", card.dataset.planetKind === kind);
      });
    }
    startTutorialIfNeeded(completed) {
      this.tutorialCompleted = completed;
      if (!completed) {
        this.tutorialStep = 0;
        this.tutorialActive = true;
        this.renderTutorial();
      } else {
        this.tutorialActive = false;
        this.tutorialCard.classList.add("hidden");
      }
    }
    notifyPlanetPlacedForTutorial() {
      if (this.tutorialActive && TUTORIAL_STEPS[this.tutorialStep]?.requirePlanetPlaced) {
        this.advanceTutorial();
      }
    }
    advanceTutorial() {
      if (this.tutorialStep + 1 < TUTORIAL_STEPS.length) {
        this.tutorialStep++;
        this.renderTutorial();
        this.handlers.onTutorialStepChange(this.tutorialStep, false);
      } else {
        this.completeTutorial();
      }
    }
    completeTutorial() {
      this.tutorialCompleted = true;
      this.tutorialActive = false;
      this.tutorialCard.classList.add("hidden");
      this.handlers.onTutorialStepChange(TUTORIAL_STEPS.length, true);
      this.flushConceptQueue();
    }
    renderTutorial() {
      if (!this.tutorialActive) {
        this.tutorialCard.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (!step) {
        this.completeTutorial();
        return;
      }
      this.tutorialCard.classList.remove("hidden");
      this.tutStepLabel.textContent = `STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutHint.textContent = step.actionHint;
      if (step.requirePlanetPlaced) {
        this.tutNextBtn.textContent = "Waiting for Planet...";
        this.tutNextBtn.disabled = true;
      } else {
        this.tutNextBtn.disabled = false;
        this.tutNextBtn.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Building" : "Next \u2192";
      }
    }
    queueConceptPopup(concept) {
      if (this.activeConcept === concept || this.conceptQueue.includes(concept)) return;
      this.conceptQueue.push(concept);
      if (!this.tutorialActive && !this.activeConcept) {
        this.flushConceptQueue();
      }
    }
    flushConceptQueue() {
      if (this.tutorialActive || this.activeConcept || this.conceptQueue.length === 0) return;
      const next = this.conceptQueue.shift();
      const entry = CONCEPT_GLOSSARY[next];
      if (!entry) return;
      this.activeConcept = next;
      this.conceptTag.textContent = `NEW DISCOVERY \u2022 ${entry.tag.toUpperCase()}`;
      this.conceptTitle.textContent = entry.title;
      this.conceptBody.textContent = entry.plainExplanation;
      this.conceptReal.textContent = `Real Astronomy: ${entry.realWorldLink}`;
      this.conceptPopup.classList.remove("hidden");
    }
    dismissConceptPopup() {
      this.activeConcept = null;
      this.conceptPopup.classList.add("hidden");
      this.flushConceptQueue();
    }
    openFieldGuide(open) {
      this.guideModal.classList.toggle("hidden", !open);
      if (open) {
        this.renderFieldGuide();
      }
    }
    renderFieldGuide() {
      this.guideList.innerHTML = "";
      for (const id of GLOSSARY_ORDER) {
        const entry = CONCEPT_GLOSSARY[id];
        const discovered = this.sim.discoveredConcepts.has(id);
        const item = document.createElement("div");
        item.className = `guide-item ${discovered ? "discovered" : ""}`;
        item.innerHTML = `
        <div class="guide-item-head">
          <span class="guide-tag">${entry.tag}</span>
          <span class="guide-status">${discovered ? "\u2605 Discovered" : "Field Note"}</span>
        </div>
        <h4>${entry.title}</h4>
        <p class="guide-plain">${entry.plainExplanation}</p>
        <p class="guide-real"><strong>Real World:</strong> ${entry.realWorldLink}</p>
      `;
        this.guideList.appendChild(item);
      }
    }
    openLabModal(open) {
      this.labModal.classList.toggle("hidden", !open);
      if (open) {
        this.renderLabModal();
      }
    }
    renderLabModal() {
      this.labRpDisplay.textContent = `${Math.floor(this.sim.researchPoints)} RP`;
      this.labPresetsList.innerHTML = "";
      for (const preset of BINARY_PRESETS) {
        const unlocked = this.sim.unlockedPresets.has(preset.id);
        const active = this.sim.preset.id === preset.id;
        const canAfford = this.sim.researchPoints >= preset.unlockCost;
        const card = document.createElement("div");
        card.className = `lab-card ${active ? "active" : ""}`;
        card.innerHTML = `
        <div class="lab-card-info">
          <div class="lab-card-title">${preset.name}</div>
          <div class="lab-card-sub">${preset.subtitle}</div>
          <div class="lab-card-fact">${preset.fact}</div>
        </div>
        <button class="lab-action-btn ${active ? "is-active" : unlocked ? "is-select" : canAfford ? "is-buy" : "is-locked"}" ${!unlocked && !canAfford ? "disabled" : ""}>
          ${active ? "Active" : unlocked ? "Load System" : `Unlock ${preset.unlockCost} RP`}
        </button>
      `;
        const btn = card.querySelector("button");
        btn.addEventListener("click", () => {
          this.handlers.onUiClick();
          if (unlocked) {
            this.handlers.onSelectPreset(preset.id);
            this.openLabModal(false);
          } else if (canAfford) {
            this.handlers.onUnlockPreset(preset.id);
            this.renderLabModal();
          }
        });
        this.labPresetsList.appendChild(card);
      }
      this.labToolsList.innerHTML = "";
      for (const tool of TOOL_UNLOCKS) {
        const unlocked = this.sim.unlockedTools.has(tool.id);
        const canAfford = this.sim.researchPoints >= tool.cost;
        const card = document.createElement("div");
        card.className = `lab-card ${unlocked ? "active" : ""}`;
        card.innerHTML = `
        <div class="lab-card-info">
          <div class="lab-card-title">${tool.name}</div>
          <div class="lab-card-sub">${tool.description}</div>
          <div class="lab-card-fact">${tool.realWorldNote}</div>
        </div>
        <button class="lab-action-btn ${unlocked ? "is-active" : canAfford ? "is-buy" : "is-locked"}" ${unlocked || !canAfford ? "disabled" : ""}>
          ${unlocked ? "Installed" : `Unlock ${tool.cost} RP`}
        </button>
      `;
        const btn = card.querySelector("button");
        btn.addEventListener("click", () => {
          this.handlers.onUiClick();
          if (!unlocked && canAfford) {
            this.handlers.onUnlockTool(tool.id);
            this.renderLabModal();
          }
        });
        this.labToolsList.appendChild(card);
      }
    }
    updateHud(muted) {
      const rp = Math.floor(this.sim.researchPoints);
      this.rpValueEl.textContent = `${rp}`;
      const stableCount = this.sim.planets.filter((p) => p.zone !== "chaotic" && !p.ejected).length;
      const chaoticCount = this.sim.planets.filter((p) => p.zone === "chaotic" && !p.ejected).length;
      this.stableCountEl.textContent = `${stableCount}`;
      this.presetSelectBtn.textContent = this.sim.preset.shortName;
      this.pauseBtn.textContent = this.sim.paused ? "\u25B6 Play" : "\u275A\u275A Pause";
      this.pauseBtn.classList.toggle("active", this.sim.paused);
      this.speedBtns.forEach((btn) => {
        const spd = Number(btn.dataset.speed) || 1;
        btn.classList.toggle("active", !this.sim.paused && this.sim.speed === spd);
      });
      this.muteBtn.textContent = muted ? "Muted" : "Audio";
      this.muteBtn.classList.toggle("active", !muted);
      this.muteBtn.title = muted ? "Unmute Audio" : "Mute Audio";
      const affordableTools = TOOL_UNLOCKS.filter(
        (t) => !this.sim.unlockedTools.has(t.id) && this.sim.researchPoints >= t.cost
      ).length;
      const affordablePresets = BINARY_PRESETS.filter(
        (p) => !this.sim.unlockedPresets.has(p.id) && this.sim.researchPoints >= p.unlockCost
      ).length;
      const totalAvail = affordableTools + affordablePresets;
      this.labBadgeEl.textContent = `${totalAvail}`;
      this.labBadgeEl.classList.toggle("hidden", totalAvail === 0);
      this.chaosBanner.classList.toggle("hidden", chaoticCount === 0);
      this.eclipseBadge.classList.toggle("hidden", !this.sim.eclipseActive);
      this.btnToggleZones.classList.toggle("active", this.sim.showStabilityZones);
      const hzUnlocked = this.sim.unlockedTools.has("habitable_zone");
      this.btnToggleHz.classList.toggle("active", hzUnlocked && this.sim.showHabitableZone);
      this.btnToggleHz.textContent = hzUnlocked ? "Habitable Zone" : "\u{1F512} Habitable";
      const sepUnlocked = this.sim.unlockedTools.has("separation_slider");
      this.sepSliderWrap.classList.toggle("hidden", !sepUnlocked);
      if (sepUnlocked) {
        this.sepSliderInput.min = String(this.sim.preset.minSepAU);
        this.sepSliderInput.max = String(this.sim.preset.maxSepAU);
        this.sepSliderInput.value = this.sim.separationAU.toFixed(2);
        this.sepSliderVal.textContent = `${this.sim.separationAU.toFixed(2)} AU`;
      }
      const sel = this.sim.getSelectedPlanet();
      if (sel) {
        const tpl = PLANET_TEMPLATES[sel.kind];
        this.teleNameEl.textContent = `${sel.name} (${tpl.shortName})`;
        this.teleZoneEl.textContent = sel.zone === "p-type" ? "P-Type Circumbinary" : sel.zone === "s-type-a" ? "S-Type (Star A)" : sel.zone === "s-type-b" ? "S-Type (Star B)" : "CHAOTIC EXPULSION!";
        this.teleZoneEl.className = `tele-val ${sel.zone === "chaotic" ? "danger" : "safe"}`;
        const tempC = Math.round(sel.tempK - 273.15);
        this.teleTempEl.textContent = `${tempC}\xB0C (${Math.round(sel.tempK)} K)`;
        this.telePeriodEl.textContent = sel.zone === "chaotic" ? "Erratic" : `${sel.orbitalPeriodDays} d`;
        this.teleStabilityEl.textContent = `${Math.round(sel.stability)}%`;
        this.teleStabilityEl.className = `tele-val ${sel.stability < 50 ? "danger" : "safe"}`;
        this.teleRemoveBtn.classList.remove("hidden");
      } else {
        this.teleNameEl.textContent = "No Planet Selected";
        this.teleZoneEl.textContent = "Place a world to inspect";
        this.teleZoneEl.className = "tele-val";
        this.teleTempEl.textContent = "\u2014";
        this.telePeriodEl.textContent = "\u2014";
        this.teleStabilityEl.textContent = "\u2014";
        this.teleStabilityEl.className = "tele-val";
        this.teleRemoveBtn.classList.add("hidden");
      }
      const spectroUnlocked = this.sim.unlockedTools.has("spectrometer");
      this.teleSpectroRow.classList.toggle("hidden", !spectroUnlocked);
      if (spectroUnlocked) {
        this.teleDipEl.textContent = this.sim.eclipseActive ? `-${Math.round(this.sim.eclipseDepth * 100)}% Flux` : "0% (Clear)";
      }
      if (!this.telemetryCollapsed) {
        renderTelemetrySparkline(this.telemetryCanvas, this.sim, sel);
      }
      if (!this.labModal.classList.contains("hidden")) {
        this.labRpDisplay.textContent = `${rp} RP`;
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "double_sunset_architect_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    researchPoints: 25,
    stellarData: 0,
    unlockedPresets: ["kepler16"],
    unlockedTools: [],
    discoveredConcepts: ["barycenter", "kepler_16b"],
    tutorialCompleted: false,
    totalPlanetsPlaced: 0,
    totalEclipsesObserved: 0,
    totalEjections: 0,
    bestStableCount: 0,
    muted: false
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...raw,
      researchPoints: Number.isFinite(raw.researchPoints) ? Math.max(0, raw.researchPoints) : DEFAULT_SAVE.researchPoints,
      stellarData: Number.isFinite(raw.stellarData) ? Math.max(0, raw.stellarData) : DEFAULT_SAVE.stellarData,
      unlockedPresets: Array.isArray(raw.unlockedPresets) ? raw.unlockedPresets : [...DEFAULT_SAVE.unlockedPresets],
      unlockedTools: Array.isArray(raw.unlockedTools) ? raw.unlockedTools : [...DEFAULT_SAVE.unlockedTools],
      discoveredConcepts: Array.isArray(raw.discoveredConcepts) ? raw.discoveredConcepts : [...DEFAULT_SAVE.discoveredConcepts],
      tutorialCompleted: Boolean(raw.tutorialCompleted),
      totalPlanetsPlaced: Number.isFinite(raw.totalPlanetsPlaced) ? raw.totalPlanetsPlaced : 0,
      totalEclipsesObserved: Number.isFinite(raw.totalEclipsesObserved) ? raw.totalEclipsesObserved : 0,
      totalEjections: Number.isFinite(raw.totalEjections) ? raw.totalEjections : 0,
      bestStableCount: Number.isFinite(raw.bestStableCount) ? raw.bestStableCount : 0,
      muted: Boolean(raw.muted)
    };
  }
  async function bootstrap() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    } catch {
    }
    const canvas = document.getElementById("game-canvas");
    if (!canvas) throw new Error("Missing #game-canvas");
    const saved = await hydrateSave();
    const sound = new SoundController(saved.muted);
    void sound.init();
    let screen = "title";
    let draggingFromDock = false;
    let dragKind = "gas";
    let ui;
    let persistCheckpoint = () => {
    };
    const sim = new OrbitalSimulation({
      onConceptTrigger: (concept) => {
        ui?.queueConceptPopup(concept);
        persistCheckpoint();
      },
      onEclipseStart: () => {
        if (screen === "playing") {
          sound.playEclipsePulse();
        }
      },
      onChaoticWarning: () => {
        if (screen === "playing") {
          sound.playWarningAlarm();
        }
      },
      onPlanetEjected: () => {
        if (screen === "playing") {
          sound.playEjectionWhoosh();
        }
        persistCheckpoint();
      },
      onPlanetPlaced: (planet) => {
        if (screen === "playing") {
          sound.playPlacePlanet(planet.zone !== "chaotic");
          navigator.vibrate?.(planet.zone !== "chaotic" ? 14 : [20, 35, 20]);
        }
        ui?.notifyPlanetPlacedForTutorial();
        persistCheckpoint();
      },
      onResearchTick: () => {
        if (screen === "playing") {
          sound.playResearchTick();
        }
      }
    });
    sim.researchPoints = saved.researchPoints;
    sim.stellarData = saved.stellarData;
    sim.unlockedPresets = new Set(saved.unlockedPresets);
    sim.unlockedPresets.add("kepler16");
    sim.unlockedTools = new Set(saved.unlockedTools);
    sim.discoveredConcepts = new Set(saved.discoveredConcepts);
    sim.totalPlanetsPlaced = saved.totalPlanetsPlaced;
    sim.totalEclipsesObserved = saved.totalEclipsesObserved;
    sim.totalEjections = saved.totalEjections;
    sim.bestStableCount = saved.bestStableCount;
    if (sim.unlockedTools.has("habitable_zone")) {
      sim.showHabitableZone = true;
    }
    const demoPlanet = sim.placePlanet(1.05, -0.35, "gas");
    if (demoPlanet) {
      sim.totalPlanetsPlaced = saved.totalPlanetsPlaced;
    }
    const renderer = new OrbitalRenderer(canvas);
    const buildSaveSnapshot = () => ({
      schemaVersion: 1,
      researchPoints: Math.round(sim.researchPoints * 10) / 10,
      stellarData: Math.round(sim.stellarData),
      unlockedPresets: Array.from(sim.unlockedPresets),
      unlockedTools: Array.from(sim.unlockedTools),
      discoveredConcepts: Array.from(sim.discoveredConcepts),
      tutorialCompleted: ui ? ui.tutorialCompleted : saved.tutorialCompleted,
      totalPlanetsPlaced: sim.totalPlanetsPlaced,
      totalEclipsesObserved: sim.totalEclipsesObserved,
      totalEjections: sim.totalEjections,
      bestStableCount: sim.bestStableCount,
      muted: sound.isMuted()
    });
    persistCheckpoint = () => {
      void saveState(SAVE_KEY, buildSaveSnapshot());
    };
    registerAutoSave(() => ({ [SAVE_KEY]: buildSaveSnapshot() }), {
      intervalMs: 1e4,
      key: SAVE_KEY
    });
    const startMission = () => {
      sound.unlockAndStartBgm();
      sound.playUiClick();
      if (screen === "title") {
        screen = "playing";
        if (!saved.tutorialCompleted && sim.planets.length === 1) {
          sim.planets = [];
          sim.selectedPlanetId = null;
        }
        ui.showTitle(false);
        ui.startTutorialIfNeeded(saved.tutorialCompleted);
        ui.updateHud(sound.isMuted());
      }
    };
    ui = new GameUI(sim, {
      onStartMission: startMission,
      onSelectPlanetKind: (kind) => {
        dragKind = kind;
      },
      onTogglePause: () => {
        sim.paused = !sim.paused;
      },
      onSetSpeed: (speed) => {
        sim.paused = false;
        sim.speed = speed;
      },
      onSelectPreset: (id) => {
        if (sim.unlockedPresets.has(id)) {
          sim.setPreset(id);
          persistCheckpoint();
        }
      },
      onUnlockPreset: (id) => {
        if (sim.unlockPreset(id)) {
          sound.playUnlockFanfare();
          sim.setPreset(id);
          persistCheckpoint();
        }
      },
      onUnlockTool: (id) => {
        if (sim.unlockTool(id)) {
          sound.playUnlockFanfare();
          persistCheckpoint();
        }
      },
      onToggleZones: () => {
        sim.showStabilityZones = !sim.showStabilityZones;
      },
      onToggleHabitable: () => {
        sim.showHabitableZone = !sim.showHabitableZone;
      },
      onSeparationChange: (val) => {
        sim.setSeparationAU(val);
      },
      onRemoveSelectedPlanet: () => {
        if (sim.selectedPlanetId != null) {
          sim.removePlanet(sim.selectedPlanetId);
        }
      },
      onToggleMute: () => {
        sound.toggleMute();
        persistCheckpoint();
      },
      onClearSystem: () => {
        sim.planets = [];
        sim.selectedPlanetId = null;
      },
      onTutorialStepChange: (_step, completed) => {
        if (completed) {
          saved.tutorialCompleted = true;
          persistCheckpoint();
        }
      },
      onUiClick: () => {
        sound.unlockAndStartBgm();
        sound.playUiClick();
      }
    });
    ui.showTitle(true);
    const handleResize = () => {
      renderer.resize(window.innerWidth, window.innerHeight);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    const getCanvasCoords = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      return renderer.screenToWorld(sim, clientX - rect.left, clientY - rect.top);
    };
    document.querySelectorAll("[data-planet-kind]").forEach((card) => {
      card.addEventListener("pointerdown", (e) => {
        if (screen !== "playing") return;
        sound.unlockAndStartBgm();
        const kind = card.dataset.planetKind;
        dragKind = kind;
        ui.setSelectedPlanetKind(kind);
        draggingFromDock = true;
        const world = getCanvasCoords(e.clientX, e.clientY);
        sim.updatePreview(true, world.x, world.y, dragKind);
      });
    });
    window.addEventListener("pointermove", (e) => {
      if (screen !== "playing") return;
      if (draggingFromDock) {
        const world = getCanvasCoords(e.clientX, e.clientY);
        sim.updatePreview(true, world.x, world.y, dragKind);
      }
    });
    window.addEventListener("pointerup", (e) => {
      if (!draggingFromDock) return;
      draggingFromDock = false;
      sim.updatePreview(false, 0, 0, dragKind);
      if (screen !== "playing") return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (target === canvas) {
        const world = getCanvasCoords(e.clientX, e.clientY);
        sim.placePlanet(world.x, world.y, dragKind);
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      if (screen !== "playing" || draggingFromDock) return;
      if (e.pointerType === "mouse") {
        const world = getCanvasCoords(e.clientX, e.clientY);
        sim.updatePreview(true, world.x, world.y, ui.selectedKind);
      }
    });
    canvas.addEventListener("pointerleave", () => {
      if (!draggingFromDock) {
        sim.updatePreview(false, 0, 0, ui.selectedKind);
      }
    });
    canvas.addEventListener("pointerdown", (e) => {
      if (screen !== "playing") return;
      sound.unlockAndStartBgm();
      const world = getCanvasCoords(e.clientX, e.clientY);
      const hitRadiusAU = 24 / renderer.getScale(sim);
      const existing = sim.selectPlanetAt(world.x, world.y, hitRadiusAU);
      if (existing) {
        sound.playUiClick();
        return;
      }
      sim.placePlanet(world.x, world.y, ui.selectedKind);
    });
    window.addEventListener("keydown", (e) => {
      if (screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startMission();
        return;
      }
      if (screen !== "playing") return;
      if (e.key === " ") {
        e.preventDefault();
        sim.paused = !sim.paused;
      } else if (e.key === "1") {
        sim.paused = false;
        sim.speed = 1;
      } else if (e.key === "2") {
        sim.paused = false;
        sim.speed = 2;
      } else if (e.key === "3" || e.key === "5") {
        sim.paused = false;
        sim.speed = 5;
      } else if (e.key === "g" || e.key === "G") {
        ui.openFieldGuide(true);
      } else if (e.key === "Escape") {
        ui.openFieldGuide(false);
        ui.openLabModal(false);
      }
    });
    let lastTime = performance.now();
    let hudAccum = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(1e-3, (now - lastTime) / 1e3));
      lastTime = now;
      sim.step(dt);
      renderer.render(sim, dt);
      hudAccum += dt;
      if (hudAccum >= 0.08) {
        hudAccum = 0;
        if (screen === "playing") {
          ui.updateHud(sound.isMuted());
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const buildState = () => {
      const stableCount = sim.planets.filter((p) => p.zone !== "chaotic" && !p.ejected).length;
      const chaoticCount = sim.planets.filter((p) => p.zone === "chaotic" && !p.ejected).length;
      return {
        screen,
        score: Math.floor(sim.stellarData),
        researchPoints: Math.floor(sim.researchPoints),
        stellarData: Math.floor(sim.stellarData),
        lives: 3,
        preset: sim.preset.id,
        speed: sim.speed,
        paused: sim.paused,
        planetCount: sim.planets.length,
        stableCount,
        chaoticCount,
        eclipseActive: sim.eclipseActive,
        tutorialStep: ui.tutorialStep,
        tutorialCompleted: ui.tutorialCompleted,
        player: {
          x: 0,
          y: 0,
          selectedPlanetId: sim.selectedPlanetId
        }
      };
    };
    window.game = {
      get state() {
        return buildState();
      },
      sim(seconds) {
        const stepDt = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / stepDt));
        for (let i = 0; i < steps; i++) {
          sim.step(stepDt);
        }
        renderer.render(sim, stepDt);
        if (screen === "playing") {
          ui.updateHud(sound.isMuted());
        }
      },
      pause() {
        sim.paused = true;
        ui.updateHud(sound.isMuted());
      },
      resume() {
        sim.paused = false;
        ui.updateHud(sound.isMuted());
      },
      startMission,
      placePlanetAt(xAU, yAU, kind) {
        const p = sim.placePlanet(xAU, yAU, kind ?? ui.selectedKind);
        ui.updateHud(sound.isMuted());
        return p ? p.id : null;
      },
      setPreset(id) {
        sim.unlockedPresets.add(id);
        sim.setPreset(id);
        ui.updateHud(sound.isMuted());
      },
      setSpeed(speed) {
        sim.paused = false;
        sim.speed = speed;
        ui.updateHud(sound.isMuted());
      },
      openFieldGuide(open) {
        ui.openFieldGuide(open);
      },
      skipTutorial() {
        ui.completeTutorial();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGlja0F0ID0gMDtcbiAgcHJpdmF0ZSBsYXN0QWxhcm1BdCA9IDA7XG4gIHByaXZhdGUgbGFzdEVjbGlwc2VBdCA9IDA7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZWQ6IGluaXRpYWxNdXRlZCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZG91YmxlX3N1bnNldF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X3NwYWNlLm1wMycsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiAxMjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobXV0ZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZnhOb2RlcygpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRTZnhOb2RlcygpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkyMCwgbm93ICsgMC4wNDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwbGF5UGxhY2VQbGFuZXQoc2FmZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRTZnhOb2RlcygpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBmcmVxcyA9IHNhZmUgPyBbNDQwLCA2NTkuMjUsIDg4MF0gOiBbMjYwLCAyMTBdO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBzYWZlID8gJ3NpbmUnIDogJ3Nhd3Rvb3RoJztcbiAgICAgIGNvbnN0IHQwID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQwKTtcbiAgICAgIGlmIChzYWZlKSB7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmICogMS4wMywgdDAgKyAwLjI1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmICogMC43OCwgdDAgKyAwLjIyKTtcbiAgICAgIH1cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdDApO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHNhZmUgPyAwLjE2IDogMC4xMSwgdDAgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdDAgKyAwLjMyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjM0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlFY2xpcHNlUHVsc2UoKTogdm9pZCB7XG4gICAgY29uc3QgcGVyZk5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChwZXJmTm93IC0gdGhpcy5sYXN0RWNsaXBzZUF0IDwgMjUwMCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdEVjbGlwc2VBdCA9IHBlcmZOb3c7XG5cbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxNjUsIG5vdyArIDAuNTUpO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMzMCwgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDI0Ny41LCBub3cgKyAwLjU1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNjUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgb3NjMi5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYzIuc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjY4KTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC42OCk7XG4gIH1cblxuICBwbGF5V2FybmluZ0FsYXJtKCk6IHZvaWQge1xuICAgIGNvbnN0IHBlcmZOb3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAocGVyZk5vdyAtIHRoaXMubGFzdEFsYXJtQXQgPCA5MDApIHJldHVybjtcbiAgICB0aGlzLmxhc3RBbGFybUF0ID0gcGVyZk5vdztcblxuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRTZnhOb2RlcygpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpICogMC4xNDtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCB0MCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDM4MCwgdDAgKyAwLjExKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA5LCB0MCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdDAgKyAwLjEyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjEzKTtcbiAgICB9XG4gIH1cblxuICBwbGF5RWplY3Rpb25XaG9vc2goKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldFNmeE5vZGVzKCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3Miwgbm93ICsgMC40OCk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyMjAsIG5vdyArIDAuNDgpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNSk7XG5cbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuNTIpO1xuICB9XG5cbiAgcGxheVJlc2VhcmNoVGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBwZXJmTm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKHBlcmZOb3cgLSB0aGlzLmxhc3RUaWNrQXQgPCAyMjAwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0VGlja0F0ID0gcGVyZk5vdztcblxuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRTZnhOb2RlcygpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTE4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQ4MCwgbm93ICsgMC4wNik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDU1LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA5KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEpO1xuICB9XG5cbiAgcGxheVVubG9ja0ZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldFNmeE5vZGVzKCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0MCA9IG5vdyArIGlkeCAqIDAuMDc1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0MCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCB0MCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0MCArIDAuMzYpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuMzgpO1xuICAgIH0pO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEJpbmFyeVByZXNldCxcbiAgQ29uY2VwdEVudHJ5LFxuICBDb25jZXB0SWQsXG4gIFBsYW5ldFRlbXBsYXRlLFxuICBUb29sVW5sb2NrLFxuICBUdXRvcmlhbFN0ZXAsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUExBTkVUX1RFTVBMQVRFUzogUmVjb3JkPCdyb2NreScgfCAnZ2FzJyB8ICdpY2UnLCBQbGFuZXRUZW1wbGF0ZT4gPSB7XG4gIHJvY2t5OiB7XG4gICAga2luZDogJ3JvY2t5JyxcbiAgICBuYW1lOiAnUm9ja3kgV29ybGQnLFxuICAgIHNob3J0TmFtZTogJ1JvY2t5JyxcbiAgICBzdWJ0aXRsZTogJ1RlbXBlcmF0ZSBFeHBsb3JlcicsXG4gICAgcmFkaXVzUHg6IDksXG4gICAgYmFzZUNvbG9yOiAnI2Q5OGE1YicsXG4gICAgYWNjZW50Q29sb3I6ICcjNTZiODllJyxcbiAgICBhbGJlZG86IDAuMyxcbiAgICB0aGVybWFsSW5lcnRpYTogMC4yMixcbiAgICBycFBlclNlY29uZDogMi4yLFxuICAgIGlkZWFsVGVtcE1pbks6IDI0NSxcbiAgICBpZGVhbFRlbXBNYXhLOiAzMjUsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQSBkZW5zZSBzaWxpY2F0ZSB3b3JsZCB3aXRoIHRoaW4gb2NlYW5zLiBFYXJucyBib251cyBTdGVsbGFyIERhdGEgaW4gdGhlIGxpcXVpZC13YXRlciBIYWJpdGFibGUgWm9uZSEnLFxuICB9LFxuICBnYXM6IHtcbiAgICBraW5kOiAnZ2FzJyxcbiAgICBuYW1lOiAnR2FzIEdpYW50JyxcbiAgICBzaG9ydE5hbWU6ICdHYXMgR2lhbnQnLFxuICAgIHN1YnRpdGxlOiAnS2VwbGVyLTE2YiBDbGFzcycsXG4gICAgcmFkaXVzUHg6IDE0LFxuICAgIGJhc2VDb2xvcjogJyNlNmE4NmEnLFxuICAgIGFjY2VudENvbG9yOiAnIzdiYzRkNCcsXG4gICAgcmluZ0NvbG9yOiAncmdiYSgyNTUsIDIxNCwgMTUzLCAwLjU1KScsXG4gICAgYWxiZWRvOiAwLjQyLFxuICAgIHRoZXJtYWxJbmVydGlhOiAwLjA4LFxuICAgIHJwUGVyU2Vjb25kOiAyLjgsXG4gICAgaWRlYWxUZW1wTWluSzogMTQwLFxuICAgIGlkZWFsVGVtcE1heEs6IDQyMCxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBIG1hc3NpdmUgYmFuZGVkIGdpYW50IGxpa2UgS2VwbGVyLTE2Yi4gVGhpY2sgY2xvdWRzIHNtb290aCBvdXQgdGVtcGVyYXR1cmUgc3dpbmdzIGJldHdlZW4gdHdpbiBzdW5zZXRzLicsXG4gIH0sXG4gIGljZToge1xuICAgIGtpbmQ6ICdpY2UnLFxuICAgIG5hbWU6ICdJY2UgV29ybGQnLFxuICAgIHNob3J0TmFtZTogJ0ljZSBXb3JsZCcsXG4gICAgc3VidGl0bGU6ICdPdXRlciBSaW0gQ3J5bycsXG4gICAgcmFkaXVzUHg6IDEwLFxuICAgIGJhc2VDb2xvcjogJyM4YWQ4ZjAnLFxuICAgIGFjY2VudENvbG9yOiAnI2Q0ZjVmZicsXG4gICAgcmluZ0NvbG9yOiAncmdiYSgxMzAsIDIyNCwgMjU1LCAwLjQ1KScsXG4gICAgYWxiZWRvOiAwLjY1LFxuICAgIHRoZXJtYWxJbmVydGlhOiAwLjE0LFxuICAgIHJwUGVyU2Vjb25kOiAyLjQsXG4gICAgaWRlYWxUZW1wTWluSzogODAsXG4gICAgaWRlYWxUZW1wTWF4SzogMjQ1LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0EgYnJpZ2h0IGZyb3plbiB3b3JsZCB0aGF0IHRocml2ZXMgaW4gd2lkZSwgY2hpbGx5IFAtdHlwZSBvcmJpdHMgZmFyIGZyb20gdGhlIHR3aW4gc3Vucy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEJJTkFSWV9QUkVTRVRTOiBCaW5hcnlQcmVzZXRbXSA9IFtcbiAge1xuICAgIGlkOiAna2VwbGVyMTYnLFxuICAgIG5hbWU6ICdLZXBsZXItMTZiIFRpZ2h0IEJpbmFyeScsXG4gICAgc2hvcnROYW1lOiAnVGlnaHQgQmluYXJ5JyxcbiAgICBzdWJ0aXRsZTogJ0Jlc3QgZm9yIFAtVHlwZSBDaXJjdW1iaW5hcnkgT3JiaXRzJyxcbiAgICB1bmxvY2tDb3N0OiAwLFxuICAgIHNlcGFyYXRpb25BVTogMC4yNCxcbiAgICBtaW5TZXBBVTogMC4xOCxcbiAgICBtYXhTZXBBVTogMi40LFxuICAgIHdvcmxkU2NhbGVQeFBlckFVOiAxNDUsXG4gICAgc3RhckE6IHtcbiAgICAgIGlkOiAnQScsXG4gICAgICBuYW1lOiAnQW1iZXIgUHJpbWFyeSAoSy1Ed2FyZiknLFxuICAgICAgbWFzczogMC42OSxcbiAgICAgIGx1bWlub3NpdHk6IDAuNDIsXG4gICAgICByYWRpdXNQeDogMTgsXG4gICAgICBjb2xvckNvcmU6ICcjZmZmNmQ2JyxcbiAgICAgIGNvbG9yTWlkOiAnI2ZmYjM0NycsXG4gICAgICBjb2xvckdsb3c6ICcjZmY3YjI5JyxcbiAgICAgIHRlbXBLOiA0NDUwLFxuICAgIH0sXG4gICAgc3RhckI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICBuYW1lOiAnQ3lhbiBDb21wYW5pb24gKEhvdCBEd2FyZiknLFxuICAgICAgbWFzczogMC4yNSxcbiAgICAgIGx1bWlub3NpdHk6IDAuMTgsXG4gICAgICByYWRpdXNQeDogMTIsXG4gICAgICBjb2xvckNvcmU6ICcjZThmZmZmJyxcbiAgICAgIGNvbG9yTWlkOiAnIzVjZTZmZicsXG4gICAgICBjb2xvckdsb3c6ICcjMDBhOGU4JyxcbiAgICAgIHRlbXBLOiA2ODAwLFxuICAgIH0sXG4gICAgZmFjdDogJ0luc3BpcmVkIGJ5IHJlYWwtd29ybGQgS2VwbGVyLTE2YiAoMjAxMSksIHRoZSBmaXJzdCBjb25maXJtZWQgcGxhbmV0IG9yYml0aW5nIHR3byBzdGFycyBpbiBhIHRpZ2h0IHBhaXIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2lkZV9iaW5hcnknLFxuICAgIG5hbWU6ICdUd2luLUhhdmVuIFdpZGUgQmluYXJ5JyxcbiAgICBzaG9ydE5hbWU6ICdXaWRlIEJpbmFyeScsXG4gICAgc3VidGl0bGU6ICdVbmxvY2tzIFNhZmUgUy1UeXBlIE9yYml0cyBBcm91bmQgRWFjaCBTdGFyJyxcbiAgICB1bmxvY2tDb3N0OiA2MCxcbiAgICBzZXBhcmF0aW9uQVU6IDEuODUsXG4gICAgbWluU2VwQVU6IDAuMjIsXG4gICAgbWF4U2VwQVU6IDIuNSxcbiAgICB3b3JsZFNjYWxlUHhQZXJBVTogNzIsXG4gICAgc3RhckE6IHtcbiAgICAgIGlkOiAnQScsXG4gICAgICBuYW1lOiAnQW1iZXIgU3VuIEEnLFxuICAgICAgbWFzczogMC45NSxcbiAgICAgIGx1bWlub3NpdHk6IDAuODUsXG4gICAgICByYWRpdXNQeDogMTYsXG4gICAgICBjb2xvckNvcmU6ICcjZmZmNmQ2JyxcbiAgICAgIGNvbG9yTWlkOiAnI2ZmYWU0MicsXG4gICAgICBjb2xvckdsb3c6ICcjZmY2ZjIwJyxcbiAgICAgIHRlbXBLOiA1NDAwLFxuICAgIH0sXG4gICAgc3RhckI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICBuYW1lOiAnQ3lhbiBTdW4gQicsXG4gICAgICBtYXNzOiAwLjc4LFxuICAgICAgbHVtaW5vc2l0eTogMC41OCxcbiAgICAgIHJhZGl1c1B4OiAxNCxcbiAgICAgIGNvbG9yQ29yZTogJyNlOGZmZmYnLFxuICAgICAgY29sb3JNaWQ6ICcjNGZlM2ZmJyxcbiAgICAgIGNvbG9yR2xvdzogJyMwMDlkZTAnLFxuICAgICAgdGVtcEs6IDY0MDAsXG4gICAgfSxcbiAgICBmYWN0OiAnV2hlbiB0d2luIHN0YXJzIHN0YXkgZmFyIGFwYXJ0LCBwbGFuZXRzIGNhbiBodWcganVzdCBvbmUgc3RhciBzYWZlbHkgaW4gYW4gUy10eXBlIChjaXJjdW1zdGVsbGFyKSBvcmJpdCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1bmVxdWFsX3BhaXInLFxuICAgIG5hbWU6ICdMb3BzaWRlZCBHaWFudC1Ed2FyZiBQYWlyJyxcbiAgICBzaG9ydE5hbWU6ICdVbmVxdWFsIFBhaXInLFxuICAgIHN1YnRpdGxlOiAnU2hpZnRlZCBCYXJ5Y2VudGVyICYgRGVlcCBFY2xpcHNlcycsXG4gICAgdW5sb2NrQ29zdDogMTUwLFxuICAgIHNlcGFyYXRpb25BVTogMS4yNSxcbiAgICBtaW5TZXBBVTogMC4yLFxuICAgIG1heFNlcEFVOiAyLjQsXG4gICAgd29ybGRTY2FsZVB4UGVyQVU6IDkyLFxuICAgIHN0YXJBOiB7XG4gICAgICBpZDogJ0EnLFxuICAgICAgbmFtZTogJ0dvbGRlbiBTdWJnaWFudCBBJyxcbiAgICAgIG1hc3M6IDEuMzUsXG4gICAgICBsdW1pbm9zaXR5OiAxLjQ1LFxuICAgICAgcmFkaXVzUHg6IDIxLFxuICAgICAgY29sb3JDb3JlOiAnI2ZmZjllMCcsXG4gICAgICBjb2xvck1pZDogJyNmZmMyNTInLFxuICAgICAgY29sb3JHbG93OiAnI2ZmODUyNCcsXG4gICAgICB0ZW1wSzogNTc1MCxcbiAgICB9LFxuICAgIHN0YXJCOiB7XG4gICAgICBpZDogJ0InLFxuICAgICAgbmFtZTogJ1NhcHBoaXJlIER3YXJmIEInLFxuICAgICAgbWFzczogMC4zNSxcbiAgICAgIGx1bWlub3NpdHk6IDAuMjUsXG4gICAgICByYWRpdXNQeDogMTEsXG4gICAgICBjb2xvckNvcmU6ICcjZThmZmZmJyxcbiAgICAgIGNvbG9yTWlkOiAnIzU0ZThmZicsXG4gICAgICBjb2xvckdsb3c6ICcjMDA5NmU2JyxcbiAgICAgIHRlbXBLOiA3MjAwLFxuICAgIH0sXG4gICAgZmFjdDogJ1doZW4gb25lIHN0YXIgaXMgbXVjaCBoZWF2aWVyLCB0aGUgYmFyeWNlbnRlciBzaXRzIGNsb3NlIHRvIHRoZSBoZWF2eSBzdGFyLCBjcmVhdGluZyBhc3ltbWV0cmljIFMtdHlwZSB6b25lcyEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRPT0xfVU5MT0NLUzogVG9vbFVubG9ja1tdID0gW1xuICB7XG4gICAgaWQ6ICdoYWJpdGFibGVfem9uZScsXG4gICAgbmFtZTogJ0hhYml0YWJsZSBab25lIE92ZXJsYXknLFxuICAgIGNvc3Q6IDQwLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0hpZ2hsaWdodHMgdGhlIGVtZXJhbGQgXCJHb2xkaWxvY2tzIEJhbmRcIiB3aGVyZSBzdXJmYWNlIHRlbXBlcmF0dXJlcyBhbGxvdyBsaXF1aWQgd2F0ZXIuIFBsYW5ldHMgaW5zaWRlIGVhcm4gKzUwJSBSZXNlYXJjaCBQb2ludHMhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0FzdHJvbm9tZXJzIGNhbGN1bGF0ZSB0aGUgQ2lyY3VtYmluYXJ5IEhhYml0YWJsZSBab25lIGJ5IGNvbWJpbmluZyBzdGFybGlnaHQgZnJvbSBib3RoIHN1bnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BlY3Ryb21ldGVyJyxcbiAgICBuYW1lOiAnRXhvcGxhbmV0IFNwZWN0cm9tZXRlcicsXG4gICAgY29zdDogOTAsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnVXBncmFkZXMgeW91ciBUZWxlbWV0cnkgcGFuZWwgd2l0aCBPcmJpdGFsIFBlcmlvZCAoRWFydGggZGF5cyksIGxpdmUgQ2Vsc2l1cy9LZWx2aW4gdGVtcGVyYXR1cmUgc3dpbmdzLCBhbmQgRWNsaXBzZSBEaXAgJS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnU3BhY2UgdGVsZXNjb3BlcyBsaWtlIEtlcGxlciBhbmQgVEVTUyBkZXRlY3QgYmluYXJ5IGVjbGlwc2VzIGJ5IG1lYXN1cmluZyB0aW55IGRpcHMgaW4gc3RhcmxpZ2h0IGN1cnZlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZXBhcmF0aW9uX3NsaWRlcicsXG4gICAgbmFtZTogJ1N0YXIgU2VwYXJhdGlvbiBUdW5lcicsXG4gICAgY29zdDogMTIwLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0FkZHMgYSBsaXZlIHNsaWRlciB0byBwdWxsIHRoZSB0d2luIHN0YXJzIGNsb3NlciBvciBmYXJ0aGVyIGFwYXJ0IGFuZCB3YXRjaCBQLXR5cGUsIFMtdHlwZSwgYW5kIENoYW90aWMgem9uZXMgcmVzaGFwZSBpbiByZWFsIHRpbWUhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0JpbmFyeSBzdGFyIHNlcGFyYXRpb24gZGV0ZXJtaW5lcyB3aGV0aGVyIHN0YWJsZSB3b3JsZHMgZm9ybSBpbnNpZGUgKFMtdHlwZSkgb3Igb3V0c2lkZSAoUC10eXBlKSB0aGUgcGFpci4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgT3JiaXRhbCBBcmNoaXRlY3QhJyxcbiAgICBib2R5OiAnVHdvIHN0YXJzXHUyMDE0YW4gQW1iZXIgUHJpbWFyeSBhbmQgYSBDeWFuIENvbXBhbmlvblx1MjAxNGRhbmNlIGFyb3VuZCB0aGVpciBzaGFyZWQgY2VudGVyIG9mIGJhbGFuY2UsIGNhbGxlZCB0aGUgQmFyeWNlbnRlci4gWW91ciBtaXNzaW9uIGlzIHRvIGJ1aWxkIHN0YWJsZSBkb3VibGUtc3Vuc2V0IHdvcmxkcyEnLFxuICAgIGFjdGlvbkhpbnQ6ICdUYXAgTmV4dCB0byBsZWFybiBob3cgdG8gcGxhY2UgeW91ciBmaXJzdCBwbGFuZXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnUGxhY2UgYSBQbGFuZXQgaW4gdGhlIFNhZmUgUC1UeXBlIFpvbmUnLFxuICAgIGJvZHk6ICdTZWxlY3QgYSBwbGFuZXQgY2FyZCBiZWxvdyAoUm9ja3kgV29ybGQsIEdhcyBHaWFudCwgb3IgSWNlIFdvcmxkKSwgdGhlbiBkcmFnIGl0XHUyMDE0b3IgY2xpY2svdGFwIGRpcmVjdGx5XHUyMDE0aW50byB0aGUgZ2xvd2luZyBjeWFuIG91dGVyIFAtVHlwZSBTYWZlIFpvbmUuJyxcbiAgICBhY3Rpb25IaW50OiAnUGxhY2UgMSBwbGFuZXQgaW50byB0aGUgb3V0ZXIgUC1UeXBlIHJpbmcgdG8gY29udGludWUhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNwbGFuZXQtZG9jaycsXG4gICAgcmVxdWlyZVBsYW5ldFBsYWNlZDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnV2F0Y2ggVHdpbiBTaGFkb3dzICYgUmVzZWFyY2ggRmxvdycsXG4gICAgYm9keTogJ05pY2Ugb3JiaXQhIFN0YWJsZSBwbGFuZXRzIGNvbnRpbnVvdXNseSBzdHJlYW0gUmVzZWFyY2ggUG9pbnRzIChSUCkuIFdhdGNoIGhvdyB0aGUgYW1iZXIgYW5kIGN5YW4gc3RhcnMgY2FzdCBzaGlmdGluZyBkb3VibGUgc2hhZG93cyBhbmQgZWNsaXBzZSBlYWNoIG90aGVyIG9uIHRoZSBMaWdodCBDdXJ2ZSEnLFxuICAgIGFjdGlvbkhpbnQ6ICdUYXAgTmV4dCB0byBsZWFybiBhYm91dCB0aGUgZGFuZ2VyIHpvbmUuJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyN0ZWxlbWV0cnktcGFuZWwnLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdBdm9pZCBDaGFvcyAmIFVubG9jayBXaWRlIEJpbmFyaWVzJyxcbiAgICBib2R5OiAnVGhlIHB1bHNpbmcgcmVkIHJpbmcgaXMgdGhlIENoYW90aWMgRXhwdWxzaW9uIFpvbmVcdTIwMTR0dWdzIGZyb20gYm90aCBzdW5zIHdpbGwgZmxpbmcgcGxhbmV0cyBpbnRvIGRlZXAgc3BhY2UhIFNwZW5kIFJlc2VhcmNoIFBvaW50cyBpbiB0aGUgQXN0cm9ub215IExhYiB0byB1bmxvY2sgdGhlIEhhYml0YWJsZSBab25lLCBXaWRlIEJpbmFyeSAoZm9yIFMtdHlwZSBvcmJpdHMpLCBhbmQgbW9yZS4nLFxuICAgIGFjdGlvbkhpbnQ6ICdUYXAgU3RhcnQgQnVpbGRpbmcgdG8gdGFrZSBmdWxsIGNvbnRyb2whJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNidG4tbGFiJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX0dMT1NTQVJZOiBSZWNvcmQ8Q29uY2VwdElkLCBDb25jZXB0RW50cnk+ID0ge1xuICBiYXJ5Y2VudGVyOiB7XG4gICAgaWQ6ICdiYXJ5Y2VudGVyJyxcbiAgICB0aXRsZTogJ0JhcnljZW50ZXIgKFNoYXJlZCBCYWxhbmNlIFBvaW50KScsXG4gICAgdGFnOiAnR3Jhdml0eSBCYXNpY3MnLFxuICAgIHN1bW1hcnk6ICdUaGUgaW52aXNpYmxlIHBvaW50IGJldHdlZW4gdHdvIHN0YXJzIHdoZXJlIHRoZWlyIGdyYXZpdHkgYmFsYW5jZXMuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1RoaW5rIG9mIHR3byBraWRzIG9uIGEgc2Vlc2F3LiBUaGUgaGVhdmllciBzdGFyIHN0YXlzIGNsb3NlciB0byB0aGUgYmFsYW5jZSBwb2ludCAodGhlIGJhcnljZW50ZXIpLCB3aGlsZSB0aGUgbGlnaHRlciBzdGFyIHN3aW5ncyBpbiBhIHdpZGVyIGNpcmNsZSBhcm91bmQgaXQuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0V2ZW4gRWFydGggYW5kIG91ciBNb29uIG9yYml0IGEgc2hhcmVkIGJhcnljZW50ZXJcdTIwMTRpdCBqdXN0IGhhcHBlbnMgdG8gbGllIGluc2lkZSB0aGUgRWFydGghJyxcbiAgfSxcbiAgcF90eXBlOiB7XG4gICAgaWQ6ICdwX3R5cGUnLFxuICAgIHRpdGxlOiAnUC1UeXBlIChDaXJjdW1iaW5hcnkpIE9yYml0JyxcbiAgICB0YWc6ICdTYWZlIFpvbmUnLFxuICAgIHN1bW1hcnk6ICdBIHdpZGUgcGxhbmV0LXR5cGUgb3JiaXQgdGhhdCBjaXJjbGVzIGFyb3VuZCBCT1RIIHN0YXJzIHRvZ2V0aGVyLicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdXaGVuIGEgcGxhbmV0IG9yYml0cyBmYXIgZW5vdWdoIG91dHNpZGUgYSB0aWdodCBwYWlyIG9mIHN0YXJzICh1c3VhbGx5IG1vcmUgdGhhbiB+Mi41IHRpbWVzIHRoZWlyIHNlcGFyYXRpb24pLCBib3RoIHN0YXJzIHB1bGwgdG9nZXRoZXIgYWxtb3N0IGxpa2UgYSBzaW5nbGUgZ2lhbnQgc3VuLCBrZWVwaW5nIHRoZSBvcmJpdCBjYWxtIGFuZCBzdGVhZHkuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0tlcGxlci0xNmIgaXMgYSByZWFsIFNhdHVybi1zaXplZCBnYXMgZ2lhbnQgb24gYSAyMjktZGF5IFAtdHlwZSBvcmJpdCBhcm91bmQgdHdvIHN0YXJzIScsXG4gIH0sXG4gIHNfdHlwZToge1xuICAgIGlkOiAnc190eXBlJyxcbiAgICB0aXRsZTogJ1MtVHlwZSAoQ2lyY3Vtc3RlbGxhcikgT3JiaXQnLFxuICAgIHRhZzogJ1NhZmUgWm9uZScsXG4gICAgc3VtbWFyeTogJ0EgdGlnaHQgc2F0ZWxsaXRlLXR5cGUgb3JiaXQgaHVnZ2luZyBqdXN0IE9ORSBzdGFyIG9mIGEgd2lkZSBwYWlyLicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdXaGVuIHR3byBzdGFycyBhcmUgdmVyeSBmYXIgYXBhcnQsIGEgcGxhbmV0IGNhbiBzbnVnZ2xlIGNsb3NlIHRvIG9uZSBzdGFyLiBJdHMgaG9tZSBzdGFyXHUyMDE5cyBncmF2aXR5IGRvbWluYXRlcywgd2hpbGUgdGhlIGRpc3RhbnQgdHdpbiBzdGFyIHNoaW5lcyBsaWtlIGEgYnJpZ2h0IHNlY29uZCBzdW4gaW4gdGhlIHNreS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnT3ZlciBoYWxmIG9mIGFsbCBiaW5hcnktc3RhciBleG9wbGFuZXRzIGRpc2NvdmVyZWQgc28gZmFyIGFyZSBpbiBTLXR5cGUgb3JiaXRzIGFyb3VuZCBvbmUgc3RhciBvZiBhIHdpZGUgcGFpci4nLFxuICB9LFxuICBjaGFvdGljX3pvbmU6IHtcbiAgICBpZDogJ2NoYW90aWNfem9uZScsXG4gICAgdGl0bGU6ICdDaGFvdGljIEV4cHVsc2lvbiBab25lJyxcbiAgICB0YWc6ICdEYW5nZXIgWm9uZScsXG4gICAgc3VtbWFyeTogJ1RoZSB1bnN0YWJsZSBtaWRkbGUgYmFuZCB3aGVyZSB0d2luLXN0YXIgZ3Jhdml0eSB0dWdzIHRlYXIgb3JiaXRzIGFwYXJ0LicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdJZiBhIHBsYW5ldCBzaXRzIHRvbyBjbG9zZSB0byB0aGUgdHdpbiBzdGFyc1x1MjAxOSBkYW5jZSwgaXQgZ2V0cyB1bmV2ZW4gZ3Jhdml0YXRpb25hbCBraWNrcyBldmVyeSB0aW1lIGEgc3RhciBzd2luZ3MgYnkuIEl0cyBwYXRoIHN0cmV0Y2hlcyB3aWxkbHkgdW50aWwgdGhlIHN0YXJzIHNsaW5nc2hvdCBpdCBpbnRvIGludGVyc3RlbGxhciBzcGFjZSEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnQXN0cm9waHlzaWNpc3RzIEhvbG1hbiAmIFdpZWdlcnQgbWFwcGVkIHRoZXNlIGV4YWN0IHN0YWJpbGl0eSBib3JkZXJzIHVzaW5nIGNvbXB1dGVyIHNpbXVsYXRpb25zLicsXG4gIH0sXG4gIGVjbGlwc2luZ19iaW5hcnk6IHtcbiAgICBpZDogJ2VjbGlwc2luZ19iaW5hcnknLFxuICAgIHRpdGxlOiAnRWNsaXBzaW5nIEJpbmFyeSAmIFRoZXJtYWwgU3dpbmdzJyxcbiAgICB0YWc6ICdUd2luLVN1biBXZWF0aGVyJyxcbiAgICBzdW1tYXJ5OiAnV2hlbiBvbmUgc3RhciBwYXNzZXMgaW4gZnJvbnQgb2YgdGhlIG90aGVyLCBkaW1taW5nIHRoZSBza3kgYW5kIGNvb2xpbmcgcGxhbmV0cy4nLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnRXZlcnkgaGFsZi1vcmJpdCwgdGhlIGFtYmVyIGFuZCBjeWFuIHN1bnMgbGluZSB1cCEgT25lIHN0YXIgYmxvY2tzIHBhcnQgb2YgdGhlIG90aGVyXHUyMDE5cyBsaWdodCwgY2F1c2luZyBicmllZiBjb29sLWRvd25zLCB3aGlsZSBjbG9zZSBzdGFyIGFwcHJvYWNoZXMgY3JlYXRlIHBlcmlvZGljIHdhcm0gdGhlcm1hbCB3YXZlcy4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnV2hlbiBLZXBsZXItMTZcdTIwMTlzIHN0YXJzIGVjbGlwc2UgZWFjaCBvdGhlciwgdGVsZXNjb3BlcyBvbiBFYXJ0aCBzZWUgcmVndWxhciBkaXBzIGluIHN0YXJsaWdodCBldmVyeSA0MSBkYXlzLicsXG4gIH0sXG4gIGxpZ2h0X2N1cnZlOiB7XG4gICAgaWQ6ICdsaWdodF9jdXJ2ZScsXG4gICAgdGl0bGU6ICdMaWdodCBDdXJ2ZSBUZWxlbWV0cnknLFxuICAgIHRhZzogJ0FzdHJvbm9teSBUb29sJyxcbiAgICBzdW1tYXJ5OiAnQSBicmlnaHRuZXNzIGdyYXBoIG92ZXIgdGltZSB0aGF0IHJldmVhbHMgZWNsaXBzZXMgYW5kIG9yYml0aW5nIHBsYW5ldHMuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0luc3RlYWQgb2Ygc2VlaW5nIHRpbnkgZGlzdGFudCBzdGFycyB1cCBjbG9zZSwgYXN0cm9ub21lcnMgbWVhc3VyZSBob3cgYnJpZ2h0IHRoZXkgbG9vayBvdmVyIHRpbWUuIEVhY2ggc2hhcnAgZG93bndhcmQgZGlwIGluIHRoZSBsaW5lIG1hcmtzIG9uZSBzdGFyIGVjbGlwc2luZyB0aGUgb3RoZXIhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ05BU0FcdTIwMTlzIEtlcGxlciBhbmQgVEVTUyBzcGFjZSB0ZWxlc2NvcGVzIGRpc2NvdmVyZWQgdGhvdXNhbmRzIG9mIGV4b3BsYW5ldHMgYnkgc3R1ZHlpbmcgbGlnaHQgY3VydmVzLicsXG4gIH0sXG4gIGhhYml0YWJsZV96b25lOiB7XG4gICAgaWQ6ICdoYWJpdGFibGVfem9uZScsXG4gICAgdGl0bGU6ICdIYWJpdGFibGUgKEdvbGRpbG9ja3MpIFpvbmUnLFxuICAgIHRhZzogJ0xpZmUgJiBDbGltYXRlJyxcbiAgICBzdW1tYXJ5OiAnVGhlIFwianVzdCByaWdodFwiIGRpc3RhbmNlIHdoZXJlIHRlbXBlcmF0dXJlcyBhbGxvdyBsaXF1aWQgd2F0ZXIuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1RvbyBjbG9zZSB0byB0aGUgdHdpbiBzdW5zIGFuZCBvY2VhbnMgYm9pbCBhd2F5OyB0b28gZmFyIGFuZCBldmVyeXRoaW5nIGZyZWV6ZXMgc29saWQuIEluc2lkZSB0aGUgZW1lcmFsZCBIYWJpdGFibGUgWm9uZSAoMjUwIEtcdTIwMTMzMjAgSyksIGEgcm9ja3kgd29ybGQgY2FuIHN1c3RhaW4gbGlxdWlkIHdhdGVyIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdJbiBhIGJpbmFyeSBzeXN0ZW0sIHRoZSBIYWJpdGFibGUgWm9uZSBzdWJ0bHkgc2hpZnRzIGFzIHRoZSB0d28gc3RhcnMgbW92ZSBjbG9zZXIgYW5kIGZhcnRoZXIgZnJvbSBhIHBsYW5ldC4nLFxuICB9LFxuICBrZXBsZXJfMTZiOiB7XG4gICAgaWQ6ICdrZXBsZXJfMTZiJyxcbiAgICB0aXRsZTogJ0tlcGxlci0xNmI6IFJlYWwgRG91YmxlLVN1bnNldCBXb3JsZCcsXG4gICAgdGFnOiAnUmVhbCBEaXNjb3ZlcnknLFxuICAgIHN1bW1hcnk6ICdBIHJlYWwgZXhvcGxhbmV0IDI0NSBsaWdodC15ZWFycyBhd2F5IHdpdGggdHdvIHN1bnMgaW4gaXRzIHNreS4nLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnRGlzY292ZXJlZCBpbiAyMDExLCBLZXBsZXItMTZiIGlzIGEgY29sZCBnYXMgZ2lhbnQgb3JiaXRpbmcgdHdvIHNtYWxsZXIgc3RhcnMuIEFueW9uZSBmbG9hdGluZyBpbiBpdHMgdXBwZXIgY2xvdWRzIHdvdWxkIHdhdGNoIHR3byBkaWZmZXJlbnQtY29sb3JlZCBzdW5zIHNldCBhdCBkaWZmZXJlbnQgdGltZXMhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1NjaWVudGlzdHMgY29uZmlybWVkIEtlcGxlci0xNmIgdXNpbmcgdGhlIHRyYW5zaXQgbWV0aG9kIHdoZW4gaXQgY3Jvc3NlZCBpbiBmcm9udCBvZiBib3RoIHN0YXJzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfT1JERVI6IENvbmNlcHRJZFtdID0gW1xuICAnYmFyeWNlbnRlcicsXG4gICdwX3R5cGUnLFxuICAnc190eXBlJyxcbiAgJ2NoYW90aWNfem9uZScsXG4gICdlY2xpcHNpbmdfYmluYXJ5JyxcbiAgJ2xpZ2h0X2N1cnZlJyxcbiAgJ2hhYml0YWJsZV96b25lJyxcbiAgJ2tlcGxlcl8xNmInLFxuXTtcbiIsICJpbXBvcnQgeyBQTEFORVRfVEVNUExBVEVTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHsgT3JiaXRhbFNpbXVsYXRpb24gfSBmcm9tICcuL3NpbSc7XG5pbXBvcnQgeyBQbGFuZXQgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIEJnU3RhciB7XG4gIG54OiBudW1iZXI7IC8vIDAuLjFcbiAgbnk6IG51bWJlcjsgLy8gMC4uMVxuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHR3aW5rbGVQaGFzZTogbnVtYmVyO1xuICB0aW50OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxO1xuICBwcml2YXRlIGhlaWdodCA9IDE7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBjZW50ZXJYID0gMDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMDtcbiAgcHJpdmF0ZSBiZ1N0YXJzOiBCZ1N0YXJbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ2FudmFzIDJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmluaXRTdGFyZmllbGQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0YXJmaWVsZCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aW50cyA9IFsnI2ZmZmZmZicsICcjZmZlNWMyJywgJyNjY2Y0ZmYnLCAnI2Q0ZDlmZiddO1xuICAgIC8vIERldGVybWluaXN0aWMgcHNldWRvLXJhbmRvbSBzdGFyZmllbGRcbiAgICBsZXQgc2VlZCA9IDE2MTIyMDExO1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgICByZXR1cm4gc2VlZCAvIDQyOTQ5NjcyOTY7XG4gICAgfTtcbiAgICB0aGlzLmJnU3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0MDsgaSsrKSB7XG4gICAgICB0aGlzLmJnU3RhcnMucHVzaCh7XG4gICAgICAgIG54OiByYW5kKCksXG4gICAgICAgIG55OiByYW5kKCksXG4gICAgICAgIHNpemU6IDAuNyArIHJhbmQoKSAqIDEuNSxcbiAgICAgICAgYWxwaGE6IDAuMjIgKyByYW5kKCkgKiAwLjY1LFxuICAgICAgICB0d2lua2xlUGhhc2U6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB0aW50OiB0aW50c1tNYXRoLmZsb29yKHJhbmQoKSAqIHRpbnRzLmxlbmd0aCldLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEsIHdpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDEsIGhlaWdodCk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuXG4gICAgLy8gU2xpZ2h0IGhvcml6b250YWwgb2Zmc2V0IG9uIHdpZGUgZGVza3RvcHMgc28gdGhlIHJpZ2h0IHRlbGVtZXRyeSBwYW5lbCBkb2Vzbid0IGNyb3dkIHRoZSBvcmJpdFxuICAgIGNvbnN0IHdpZGVEZXNrdG9wID0gdGhpcy53aWR0aCA+PSA5NjA7XG4gICAgdGhpcy5jZW50ZXJYID0gd2lkZURlc2t0b3AgPyB0aGlzLndpZHRoICogMC40NCA6IHRoaXMud2lkdGggKiAwLjU7XG4gICAgdGhpcy5jZW50ZXJZID0gdGhpcy5oZWlnaHQgPCA1MjAgPyB0aGlzLmhlaWdodCAqIDAuNDggOiB0aGlzLmhlaWdodCAqIDAuNDg7XG4gIH1cblxuICBnZXRTY2FsZShzaW06IE9yYml0YWxTaW11bGF0aW9uKTogbnVtYmVyIHtcbiAgICBjb25zdCBiYXNlID0gc2ltLmdldER5bmFtaWNTY2FsZVB4UGVyQVUoKTtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgY29uc3Qgdmlld3BvcnRGYWN0b3IgPSBNYXRoLm1heCgwLjU2LCBNYXRoLm1pbigxLjE4LCBtaW5EaW0gLyA2NDApKTtcbiAgICByZXR1cm4gYmFzZSAqIHZpZXdwb3J0RmFjdG9yO1xuICB9XG5cbiAgd29ybGRUb1NjcmVlbihzaW06IE9yYml0YWxTaW11bGF0aW9uLCB4QVU6IG51bWJlciwgeUFVOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5nZXRTY2FsZShzaW0pO1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmNlbnRlclggKyB4QVUgKiBzY2FsZSxcbiAgICAgIHk6IHRoaXMuY2VudGVyWSArIHlBVSAqIHNjYWxlLFxuICAgIH07XG4gIH1cblxuICBzY3JlZW5Ub1dvcmxkKHNpbTogT3JiaXRhbFNpbXVsYXRpb24sIHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5nZXRTY2FsZShzaW0pO1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSB0aGlzLmNlbnRlclgpIC8gc2NhbGUsXG4gICAgICB5OiAoc3kgLSB0aGlzLmNlbnRlclkpIC8gc2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHJlbmRlcihzaW06IE9yYml0YWxTaW11bGF0aW9uLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd1N0YWJpbGl0eVpvbmVzKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdTaWdodGxpbmVJbmRpY2F0b3IoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd0JhcnljZW50ZXIoY3R4KTtcbiAgICB0aGlzLmRyYXdCaW5hcnlTdGFyT3JiaXRzKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdQbGFjZW1lbnRQcmV2aWV3KGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdQbGFuZXRzKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdTdGFycyhjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3RWZmZWN0cyhjdHgsIHNpbSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2Ryb3AoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICAvLyBEZWVwIHNwYWNlIG5hdnkvaW5kaWdvIHJhZGlhbCBncmFkaWVudCB3aXRoIHdhcm0gYW1iZXItdG8tY3lhbiB0d2luLXN1biBob3Jpem9uIGdsb3dcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy5jZW50ZXJYLFxuICAgICAgdGhpcy5jZW50ZXJZLFxuICAgICAgMjAsXG4gICAgICB0aGlzLmNlbnRlclgsXG4gICAgICB0aGlzLmNlbnRlclksXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjg1XG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzEzMWQzYicpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTIsICcjMGExMDI2Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTA4MTQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gU3VidGxlIHdhcm0gYW1iZXIgJiBjeWFuIHR3aW4taG9yaXpvbiBuZWJ1bGEgd2FzaCBhbG9uZyBib3R0b20gZWRnZVxuICAgIGNvbnN0IGhvcml6b25BbWJlciA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjI1LFxuICAgICAgdGhpcy5oZWlnaHQgKiAxLjAyLFxuICAgICAgMTAsXG4gICAgICB0aGlzLndpZHRoICogMC4yNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMS4wMixcbiAgICAgIHRoaXMud2lkdGggKiAwLjU1XG4gICAgKTtcbiAgICBob3Jpem9uQW1iZXIuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMTQ1LCA1NiwgMC4xNCknKTtcbiAgICBob3Jpem9uQW1iZXIuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTQ1LCA1NiwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaG9yaXpvbkFtYmVyO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBjb25zdCBob3Jpem9uQ3lhbiA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjc4LFxuICAgICAgdGhpcy5oZWlnaHQgKiAxLjAyLFxuICAgICAgMTAsXG4gICAgICB0aGlzLndpZHRoICogMC43OCxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMS4wMixcbiAgICAgIHRoaXMud2lkdGggKiAwLjU1XG4gICAgKTtcbiAgICBob3Jpem9uQ3lhbi5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTYsIDIxNCwgMjU1LCAwLjEzKScpO1xuICAgIGhvcml6b25DeWFuLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMjE0LCAyNTUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhvcml6b25DeWFuO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgY3Jpc3AgcG9sYXIgY29vcmRpbmF0ZSBncmlkIChhc3Ryb25vbWljYWwgY2hhcnQgYWVzdGhldGljKVxuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5nZXRTY2FsZShzaW0pO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTIwLCAxNjUsIDIyNSwgMC4wNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCByID0gMC41OyByIDw9IDUuMDsgciArPSAwLjUpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHIgKiBzY2FsZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gVHdpbmtsaW5nIHN0YXJmaWVsZFxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmJnU3RhcnMpIHtcbiAgICAgIGNvbnN0IHR3ID0gMC42OCArIDAuMzIgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMS40ICsgcy50d2lua2xlUGhhc2UpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMudGludDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHMuYWxwaGEgKiB0dztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy5ueCAqIHRoaXMud2lkdGgsIHMubnkgKiB0aGlzLmhlaWdodCwgcy5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhYmlsaXR5Wm9uZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMuZ2V0U2NhbGUoc2ltKTtcbiAgICBjb25zdCByYWRpaSA9IHNpbS5nZXRTdGFiaWxpdHlSYWRpaSgpO1xuXG4gICAgaWYgKHNpbS5zaG93U3RhYmlsaXR5Wm9uZXMpIHtcbiAgICAgIGNvbnN0IHBNaW5QeCA9IHJhZGlpLnBUeXBlTWluQVUgKiBzY2FsZTtcbiAgICAgIGNvbnN0IHBNYXhQeCA9IHJhZGlpLnBUeXBlTWF4QVUgKiBzY2FsZTtcblxuICAgICAgLy8gMS4gU2FmZSBQLVR5cGUgQ2lyY3VtYmluYXJ5IFpvbmUgKHNvZnQgY3lhbi10ZWFsIHJpbmcpXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgcE1heFB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBwTWluUHgsIDAsIE1hdGguUEkgKiAyLCB0cnVlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3MSwgMjI5LCAyNTUsIDAuMDU1KSc7XG4gICAgICBjdHguZmlsbCgnZXZlbm9kZCcpO1xuXG4gICAgICAvLyBDcmlzcCBQLVR5cGUgaW5uZXIgYm91bmRhcnkgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNzEsIDIyOSwgMjU1LCAwLjUyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs4LCA2XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBwTWluUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIDIuIENoYW90aWMgRXhwdWxzaW9uIFpvbmUgKHB1bHNpbmcgcmVkL29yYW5nZSBoYXphcmQgZGlzYyBpbnNpZGUgcE1pblB4KVxuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMy4xKTtcbiAgICAgIGNvbnN0IGhhc0NoYW90aWNQbGFuZXQgPSBzaW0ucGxhbmV0cy5zb21lKChwKSA9PiBwLnpvbmUgPT09ICdjaGFvdGljJyk7XG4gICAgICBjb25zdCBjaGFvc0FscGhhID0gaGFzQ2hhb3RpY1BsYW5ldCA/IDAuMTYgKyAwLjEgKiBwdWxzZSA6IDAuMDggKyAwLjA0ICogcHVsc2U7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHBNaW5QeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgNzYsIDU5LCAke2NoYW9zQWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBoYXphcmQgZGFzaGVkIGlubmVyIHdhcm5pbmcgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCA5OCwgNjgsICR7KDAuMzUgKyAwLjI1ICogcHVsc2UpLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNl0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgTWF0aC5tYXgoMTgsIHBNaW5QeCAqIDAuNzIpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyAzLiBTYWZlIFMtVHlwZSBDaXJjdW1zdGVsbGFyIFpvbmVzICh3aGVuIHN0YXJzIGFyZSBzZXBhcmF0ZWQgZW5vdWdoKVxuICAgICAgaWYgKHJhZGlpLnNUeXBlRW5hYmxlZCkge1xuICAgICAgICBjb25zdCBwb3NBID0gdGhpcy53b3JsZFRvU2NyZWVuKHNpbSwgc2ltLnN0YXJBLngsIHNpbS5zdGFyQS55KTtcbiAgICAgICAgY29uc3QgcG9zQiA9IHRoaXMud29ybGRUb1NjcmVlbihzaW0sIHNpbS5zdGFyQi54LCBzaW0uc3RhckIueSk7XG4gICAgICAgIGNvbnN0IHJBUHggPSByYWRpaS5zVHlwZUFNYXhBVSAqIHNjYWxlO1xuICAgICAgICBjb25zdCByQlB4ID0gcmFkaWkuc1R5cGVCTWF4QVUgKiBzY2FsZTtcblxuICAgICAgICAvLyBDdXQgb3V0IGNoYW9zIHRpbnQgdmlzdWFsbHkgd2l0aCBnbG93aW5nIGFtYmVyL2N5YW4gUy10eXBlIHNhZmUgcG9ja2V0c1xuICAgICAgICB0aGlzLmRyYXdTVHlwZVBvY2tldChjdHgsIHBvc0EueCwgcG9zQS55LCByQVB4LCAnI2ZmYjM0NycsICdTLVRZUEUgQScpO1xuICAgICAgICB0aGlzLmRyYXdTVHlwZVBvY2tldChjdHgsIHBvc0IueCwgcG9zQi55LCByQlB4LCAnIzQ3ZTVmZicsICdTLVRZUEUgQicpO1xuICAgICAgfVxuXG4gICAgICAvLyBab25lIHZlY3RvciBsYWJlbHMgKGNsZWFubHkgcG9zaXRpb25lZCBjbGVhciBvZiB0b3AgYWxlcnQgYmFubmVycylcbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzMCwgMjM4LCAyNTUsIDAuODgpJztcbiAgICAgIGNvbnN0IHBMYWJlbFkgPVxuICAgICAgICB0aGlzLmNlbnRlclkgLSBwTWluUHggLSAxMCA8IDExOFxuICAgICAgICAgID8gdGhpcy5jZW50ZXJZICsgcE1pblB4ICsgMTZcbiAgICAgICAgICA6IHRoaXMuY2VudGVyWSAtIHBNaW5QeCAtIDEwO1xuICAgICAgY3R4LmZpbGxUZXh0KCdQLVRZUEUgU0FGRSBaT05FIChDSVJDVU1CSU5BUlkpJywgdGhpcy5jZW50ZXJYLCBwTGFiZWxZKTtcblxuICAgICAgaWYgKHBNaW5QeCA+IDUyKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDEzMCwgMTA4LCAwLjkpJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdDSEFPVElDIEVYUFVMU0lPTiBaT05FJywgdGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgLSBwTWluUHggKyAxNik7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDQuIEhhYml0YWJsZSAoR29sZGlsb2NrcykgWm9uZSBPdmVybGF5IChlbWVyYWxkIGJhbmQpXG4gICAgaWYgKHNpbS5zaG93SGFiaXRhYmxlWm9uZSkge1xuICAgICAgY29uc3QgaHpJblB4ID0gcmFkaWkuaHpJbm5lckFVICogc2NhbGU7XG4gICAgICBjb25zdCBoek91dFB4ID0gcmFkaWkuaHpPdXRlckFVICogc2NhbGU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgaHpPdXRQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgaHpJblB4LCAwLCBNYXRoLlBJICogMiwgdHJ1ZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzIsIDIzMiwgMTY4LCAwLjExKSc7XG4gICAgICBjdHguZmlsbCgnZXZlbm9kZCcpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3MiwgMjMyLCAxNjgsIDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgaHpJblB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBoek91dFB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExNiwgMjU1LCAxOTgsIDAuOSknO1xuICAgICAgY3R4LmZpbGxUZXh0KCdIQUJJVEFCTEUgWk9ORSAoKzUwJSBSUCknLCB0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSArIGh6T3V0UHggKyAxNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NUeXBlUG9ja2V0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXNQeDogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgbGFiZWw6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3IgPT09ICcjZmZiMzQ3JyA/ICdyZ2JhKDI1NSwgMTc5LCA3MSwgMC4xNCknIDogJ3JnYmEoNzEsIDIyOSwgMjU1LCAwLjE0KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjcyO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC45MjtcbiAgICBjdHguZm9udCA9ICc2MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgY3gsIGN5IC0gcmFkaXVzUHggLSA1KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2lnaHRsaW5lSW5kaWNhdG9yKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgLy8gU3VidGxlIGxpbmUgc2hvd2luZyB0aGUgRWFydGggVGVsZXNjb3BlIGVjbGlwc2Ugc2lnaHRsaW5lIGFsb25nICtYXG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5jZW50ZXJYICsgMzI7XG4gICAgY29uc3QgZW5kWCA9IE1hdGgubWluKHRoaXMud2lkdGggLSAyOCwgdGhpcy5jZW50ZXJYICsgMzQwKTtcbiAgICBpZiAoZW5kWCA8PSBzdGFydFggKyA0MCkgcmV0dXJuO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaW0uZWNsaXBzZUFjdGl2ZVxuICAgICAgPyAncmdiYSgyNTUsIDIwMCwgMTAyLCAwLjU1KSdcbiAgICAgIDogJ3JnYmEoMTMwLCAxNzUsIDIzMCwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSBzaW0uZWNsaXBzZUFjdGl2ZSA/IDEuOCA6IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA2XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCB0aGlzLmNlbnRlclkpO1xuICAgIGN0eC5saW5lVG8oZW5kWCwgdGhpcy5jZW50ZXJZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGlmIChzaW0uZWNsaXBzZUFjdGl2ZSkge1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQxN2EnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFRleHQoJ0VDTElQU0UgQUxJR05NRU5UJywgZW5kWCwgdGhpcy5jZW50ZXJZIC0gOCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYXJ5Y2VudGVyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIzMiwgMTg1LCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjb25zdCBzID0gNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0aGlzLmNlbnRlclggLSBzLCB0aGlzLmNlbnRlclkpO1xuICAgIGN0eC5saW5lVG8odGhpcy5jZW50ZXJYICsgcywgdGhpcy5jZW50ZXJZKTtcbiAgICBjdHgubW92ZVRvKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZIC0gcyk7XG4gICAgY3R4LmxpbmVUbyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSArIHMpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlNWIwJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCaW5hcnlTdGFyT3JiaXRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmdldFNjYWxlKHNpbSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE3OSwgNzEsIDAuMjUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgc2ltLnN0YXJBLm9yYml0UmFkaXVzICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3MSwgMjI5LCAyNTUsIDAuMjUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgc2ltLnN0YXJCLm9yYml0UmFkaXVzICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BsYWNlbWVudFByZXZpZXcoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2ID0gc2ltLnByZXZpZXc7XG4gICAgaWYgKCFwcmV2LmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmdldFNjYWxlKHNpbSk7XG4gICAgY29uc3QgcG9zID0gdGhpcy53b3JsZFRvU2NyZWVuKHNpbSwgcHJldi53b3JsZFgsIHByZXYud29ybGRZKTtcbiAgICBjb25zdCB0cGwgPSBQTEFORVRfVEVNUExBVEVTW3ByZXYua2luZF07XG5cbiAgICBjb25zdCBpc1NhZmUgPSBwcmV2LnpvbmUgIT09ICdjaGFvdGljJztcbiAgICBjb25zdCByaW5nQ29sb3IgPVxuICAgICAgcHJldi56b25lID09PSAnY2hhb3RpYydcbiAgICAgICAgPyAnI2ZmNTQ0OSdcbiAgICAgICAgOiBwcmV2LnpvbmUgPT09ICdwLXR5cGUnXG4gICAgICAgID8gJyM0N2U1ZmYnXG4gICAgICAgIDogcHJldi56b25lID09PSAncy10eXBlLWEnXG4gICAgICAgID8gJyNmZmIzNDcnXG4gICAgICAgIDogJyM2ZWYwZmYnO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBEcmF3IHByZWRpY3RlZCBvcmJpdCBjaXJjbGVcbiAgICBsZXQgb3JiaXRDZW50ZXIgPSB7IHg6IHRoaXMuY2VudGVyWCwgeTogdGhpcy5jZW50ZXJZIH07XG4gICAgaWYgKHByZXYuem9uZSA9PT0gJ3MtdHlwZS1hJykge1xuICAgICAgb3JiaXRDZW50ZXIgPSB0aGlzLndvcmxkVG9TY3JlZW4oc2ltLCBzaW0uc3RhckEueCwgc2ltLnN0YXJBLnkpO1xuICAgIH0gZWxzZSBpZiAocHJldi56b25lID09PSAncy10eXBlLWInKSB7XG4gICAgICBvcmJpdENlbnRlciA9IHRoaXMud29ybGRUb1NjcmVlbihzaW0sIHNpbS5zdGFyQi54LCBzaW0uc3RhckIueSk7XG4gICAgfVxuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcmluZ0NvbG9yO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNzI7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKGlzU2FmZSA/IFs3LCA1XSA6IFszLCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMob3JiaXRDZW50ZXIueCwgb3JiaXRDZW50ZXIueSwgcHJldi5vcmJpdFJhZGl1c0FVICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gR2hvc3QgcGxhbmV0XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCB0cGwucmFkaXVzUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdHBsLmJhc2VDb2xvcjtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg1O1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcmluZ0NvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gQ3Jpc3AgZmxvYXRpbmcgc3RhdHVzIHBpbGwgYWJvdmUgY3Vyc29yXG4gICAgY29uc3Qgem9uZUxhYmVsID1cbiAgICAgIHByZXYuem9uZSA9PT0gJ3AtdHlwZSdcbiAgICAgICAgPyAnUC1UWVBFIFNBRkUnXG4gICAgICAgIDogcHJldi56b25lID09PSAncy10eXBlLWEnIHx8IHByZXYuem9uZSA9PT0gJ3MtdHlwZS1iJ1xuICAgICAgICA/ICdTLVRZUEUgU0FGRSdcbiAgICAgICAgOiAnQ0hBT1RJQyBaT05FISc7XG4gICAgY29uc3QgdGVtcEMgPSBNYXRoLnJvdW5kKHByZXYuZXN0VGVtcEsgLSAyNzMuMTUpO1xuICAgIGNvbnN0IGh6VGFnID0gcHJldi5pbkhhYml0YWJsZVpvbmUgJiYgc2ltLnNob3dIYWJpdGFibGVab25lID8gJyBcdTIwMjIgSEFCSVRBQkxFJyA6ICcnO1xuICAgIGNvbnN0IHRleHQgPSBgJHt6b25lTGFiZWx9IFx1MjAyMiAke3RlbXBDfVx1MDBCMEMke2h6VGFnfWA7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aCArIDE4O1xuICAgIGNvbnN0IHBpbGxYID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKHRoaXMud2lkdGggLSB0dyAtIDEyLCBwb3MueCAtIHR3IC8gMikpO1xuICAgIGNvbnN0IHBpbGxZID0gTWF0aC5tYXgoNjYsIHBvcy55IC0gdHBsLnJhZGl1c1B4IC0gMzYpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDEyLCAyOCwgMC45KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcmluZ0NvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBwaWxsWCwgcGlsbFksIHR3LCAyNCwgNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gaXNTYWZlID8gJyNlNmZiZmYnIDogJyNmZjliOTQnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIHBpbGxYICsgdHcgLyAyLCBwaWxsWSArIDEyKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhbmV0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdGFsU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5nZXRTY2FsZShzaW0pO1xuICAgIGNvbnN0IHN0YXJBUG9zID0gdGhpcy53b3JsZFRvU2NyZWVuKHNpbSwgc2ltLnN0YXJBLngsIHNpbS5zdGFyQS55KTtcbiAgICBjb25zdCBzdGFyQlBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzaW0sIHNpbS5zdGFyQi54LCBzaW0uc3RhckIueSk7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2Ygc2ltLnBsYW5ldHMpIHtcbiAgICAgIGNvbnN0IHRwbCA9IFBMQU5FVF9URU1QTEFURVNbcC5raW5kXTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzaW0sIHAueCwgcC55KTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBwLmlkID09PSBzaW0uc2VsZWN0ZWRQbGFuZXRJZDtcblxuICAgICAgLy8gMS4gSWRlYWwgb3JiaXQgZ3VpZGUgcmluZyBmb3Igc3RhYmxlIHBsYW5ldHNcbiAgICAgIGlmIChwLnpvbmUgIT09ICdjaGFvdGljJykge1xuICAgICAgICBjb25zdCBvYyA9XG4gICAgICAgICAgcC56b25lID09PSAncy10eXBlLWEnXG4gICAgICAgICAgICA/IHN0YXJBUG9zXG4gICAgICAgICAgICA6IHAuem9uZSA9PT0gJ3MtdHlwZS1iJ1xuICAgICAgICAgICAgPyBzdGFyQlBvc1xuICAgICAgICAgICAgOiB7IHg6IHRoaXMuY2VudGVyWCwgeTogdGhpcy5jZW50ZXJZIH07XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2VsZWN0ZWRcbiAgICAgICAgICA/ICdyZ2JhKDExNiwgMjQwLCAyNTUsIDAuNDUpJ1xuICAgICAgICAgIDogJ3JnYmEoMTMwLCAxOTAsIDIzNSwgMC4xNiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDEuNiA6IDE7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhvYy54LCBvYy55LCBwLm9yYml0UmFkaXVzICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyAyLiBHbG93aW5nIG9yYml0YWwgdHJhaWxcbiAgICAgIGlmIChwLnRyYWlsLmxlbmd0aCA+IDEpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHAudHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBwcmV2UHQgPSB0aGlzLndvcmxkVG9TY3JlZW4oc2ltLCBwLnRyYWlsW2kgLSAxXS54LCBwLnRyYWlsW2kgLSAxXS55KTtcbiAgICAgICAgICBjb25zdCBjdXJyUHQgPSB0aGlzLndvcmxkVG9TY3JlZW4oc2ltLCBwLnRyYWlsW2ldLngsIHAudHJhaWxbaV0ueSk7XG4gICAgICAgICAgY29uc3QgZnJhYyA9IGkgLyBwLnRyYWlsLmxlbmd0aDtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICAgICAgcC56b25lID09PSAnY2hhb3RpYydcbiAgICAgICAgICAgICAgPyBgcmdiYSgyNTUsIDg0LCA3MywgJHsoZnJhYyAqIDAuNzgpLnRvRml4ZWQoMil9KWBcbiAgICAgICAgICAgICAgOiBwLmluSGFiaXRhYmxlWm9uZSAmJiBzaW0uc2hvd0hhYml0YWJsZVpvbmVcbiAgICAgICAgICAgICAgPyBgcmdiYSg3NiwgMjQwLCAxNzgsICR7KGZyYWMgKiAwLjY1KS50b0ZpeGVkKDIpfSlgXG4gICAgICAgICAgICAgIDogYHJnYmEoMTE4LCAyMjQsIDI1NSwgJHsoZnJhYyAqIDAuNTUpLnRvRml4ZWQoMil9KWA7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMiArIGZyYWMgKiAyLjI7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8ocHJldlB0LngsIHByZXZQdC55KTtcbiAgICAgICAgICBjdHgubGluZVRvKGN1cnJQdC54LCBjdXJyUHQueSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIDMuIERvdWJsZS1zdGFyIGNhc3Qgc2hhZG93cyBiZWhpbmQgcGxhbmV0IChvbmUgYXdheSBmcm9tIEFtYmVyIFN0YXIgQSwgb25lIGF3YXkgZnJvbSBDeWFuIFN0YXIgQilcbiAgICAgIHRoaXMuZHJhd0Nhc3RTaGFkb3coY3R4LCBwb3MueCwgcG9zLnksIHN0YXJBUG9zLngsIHN0YXJBUG9zLnksIHRwbC5yYWRpdXNQeCwgJ3JnYmEoNiwgMTQsIDM0LCAwLjQyKScpO1xuICAgICAgdGhpcy5kcmF3Q2FzdFNoYWRvdyhjdHgsIHBvcy54LCBwb3MueSwgc3RhckJQb3MueCwgc3RhckJQb3MueSwgdHBsLnJhZGl1c1B4LCAncmdiYSgxNCwgOCwgMjgsIDAuMzUpJyk7XG5cbiAgICAgIC8vIDQuIFBsYW5ldGFyeSByaW5nIChiYWNrIGhhbGYpXG4gICAgICBpZiAodHBsLnJpbmdDb2xvcikge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHgudHJhbnNsYXRlKHBvcy54LCBwb3MueSk7XG4gICAgICAgIGN0eC5yb3RhdGUoLTAuMzUpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0cGwucmluZ0NvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIHRwbC5yYWRpdXNQeCAqIDEuODUsIHRwbC5yYWRpdXNQeCAqIDAuNTUsIDAsIE1hdGguUEksIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyA1LiBQbGFuZXQgYm9keSB3aXRoIGR1YWwtc3VuIHJpbSBsaWdodGluZyAoYW1iZXIgY3Jlc2NlbnQgKyBjeWFuIGNyZXNjZW50ISlcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgdHBsLnJhZGl1c1B4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxNTFjMzMnOyAvLyBuaWdodCBzaWRlXG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguY2xpcCgpO1xuICAgICAgLy8gQmFzZSBhbGJlZG8gdG9uZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRwbC5iYXNlQ29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ1O1xuICAgICAgY3R4LmZpbGxSZWN0KHBvcy54IC0gdHBsLnJhZGl1c1B4LCBwb3MueSAtIHRwbC5yYWRpdXNQeCwgdHBsLnJhZGl1c1B4ICogMiwgdHBsLnJhZGl1c1B4ICogMik7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgICAvLyBBbWJlciBTdGFyIEEgbGl0IGhlbWlzcGhlcmVcbiAgICAgIGNvbnN0IGFuZ0EgPSBNYXRoLmF0YW4yKHN0YXJBUG9zLnkgLSBwb3MueSwgc3RhckFQb3MueCAtIHBvcy54KTtcbiAgICAgIGNvbnN0IGdyYWRBID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICBwb3MueCArIE1hdGguY29zKGFuZ0EpICogdHBsLnJhZGl1c1B4ICogMC42NSxcbiAgICAgICAgcG9zLnkgKyBNYXRoLnNpbihhbmdBKSAqIHRwbC5yYWRpdXNQeCAqIDAuNjUsXG4gICAgICAgIDEsXG4gICAgICAgIHBvcy54LFxuICAgICAgICBwb3MueSxcbiAgICAgICAgdHBsLnJhZGl1c1B4ICogMS4xNVxuICAgICAgKTtcbiAgICAgIGdyYWRBLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDE5NCwgMTAyLCAwLjkyKScpO1xuICAgICAgZ3JhZEEuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDI1NSwgMTM4LCA2MSwgMC4zNSknKTtcbiAgICAgIGdyYWRBLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDEzOCwgNjEsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZEE7XG4gICAgICBjdHguZmlsbFJlY3QocG9zLnggLSB0cGwucmFkaXVzUHgsIHBvcy55IC0gdHBsLnJhZGl1c1B4LCB0cGwucmFkaXVzUHggKiAyLCB0cGwucmFkaXVzUHggKiAyKTtcblxuICAgICAgLy8gQ3lhbiBTdGFyIEIgbGl0IGhlbWlzcGhlcmVcbiAgICAgIGNvbnN0IGFuZ0IgPSBNYXRoLmF0YW4yKHN0YXJCUG9zLnkgLSBwb3MueSwgc3RhckJQb3MueCAtIHBvcy54KTtcbiAgICAgIGNvbnN0IGdyYWRCID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICBwb3MueCArIE1hdGguY29zKGFuZ0IpICogdHBsLnJhZGl1c1B4ICogMC42NSxcbiAgICAgICAgcG9zLnkgKyBNYXRoLnNpbihhbmdCKSAqIHRwbC5yYWRpdXNQeCAqIDAuNjUsXG4gICAgICAgIDEsXG4gICAgICAgIHBvcy54LFxuICAgICAgICBwb3MueSxcbiAgICAgICAgdHBsLnJhZGl1c1B4ICogMS4xNVxuICAgICAgKTtcbiAgICAgIGdyYWRCLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxMTAsIDI0MCwgMjU1LCAwLjg1KScpO1xuICAgICAgZ3JhZEIuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDQyLCAxODUsIDI1NSwgMC4yOCknKTtcbiAgICAgIGdyYWRCLmFkZENvbG9yU3RvcCgxLCAncmdiYSg0MiwgMTg1LCAyNTUsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZEI7XG4gICAgICBjdHguZmlsbFJlY3QocG9zLnggLSB0cGwucmFkaXVzUHgsIHBvcy55IC0gdHBsLnJhZGl1c1B4LCB0cGwucmFkaXVzUHggKiAyLCB0cGwucmFkaXVzUHggKiAyKTtcblxuICAgICAgLy8gU3VidGxlIGNsb3VkL2NvbnRpbmVudCBiYW5kXG4gICAgICBjdHguZmlsbFN0eWxlID0gdHBsLmFjY2VudENvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4zMjtcbiAgICAgIGN0eC5maWxsUmVjdChwb3MueCAtIHRwbC5yYWRpdXNQeCwgcG9zLnkgLSAyLCB0cGwucmFkaXVzUHggKiAyLCA0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIDYuIFBsYW5ldGFyeSByaW5nIChmcm9udCBoYWxmKVxuICAgICAgaWYgKHRwbC5yaW5nQ29sb3IpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShwb3MueCwgcG9zLnkpO1xuICAgICAgICBjdHgucm90YXRlKC0wLjM1KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdHBsLnJpbmdDb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZSgwLCAwLCB0cGwucmFkaXVzUHggKiAxLjg1LCB0cGwucmFkaXVzUHggKiAwLjU1LCAwLCAwLCBNYXRoLlBJKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyA3LiBTZWxlY3Rpb24gcmV0aWNsZSAmIENoYW90aWMgbWVsdGRvd24gd2FybmluZyByaW5nXG4gICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzYzZmZkNic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHRwbC5yYWRpdXNQeCArIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICBpZiAocC56b25lID09PSAnY2hhb3RpYycgJiYgcC53YXJuaW5nRmxhc2ggPiAwLjEpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCA2OCwgNTYsICR7cC53YXJuaW5nRmxhc2gudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgdHBsLnJhZGl1c1B4ICsgOCArIHAud2FybmluZ0ZsYXNoICogNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmNzI2Nic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdVTlNUQUJMRSEnLCBwb3MueCwgcG9zLnkgLSB0cGwucmFkaXVzUHggLSAxMik7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9IGVsc2UgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q3ZjdmZic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHAubmFtZSwgcG9zLngsIHBvcy55ICsgdHBsLnJhZGl1c1B4ICsgMTYpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Nhc3RTaGFkb3coXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcHg6IG51bWJlcixcbiAgICBweTogbnVtYmVyLFxuICAgIHN4OiBudW1iZXIsXG4gICAgc3k6IG51bWJlcixcbiAgICByYWRpdXNQeDogbnVtYmVyLFxuICAgIGZpbGxTdHlsZTogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0gcHggLSBzeDtcbiAgICBjb25zdCBkeSA9IHB5IC0gc3k7XG4gICAgY29uc3QgZGlzdCA9IE1hdGgubWF4KDEsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgY29uc3QgdXkgPSBkeSAvIGRpc3Q7XG4gICAgY29uc3QgbnggPSAtdXk7XG4gICAgY29uc3QgbnkgPSB1eDtcbiAgICBjb25zdCBsZW4gPSBNYXRoLm1pbig3MiwgcmFkaXVzUHggKiA1LjIpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhweCArIG54ICogcmFkaXVzUHggKiAwLjkyLCBweSArIG55ICogcmFkaXVzUHggKiAwLjkyKTtcbiAgICBjdHgubGluZVRvKHB4ICsgdXggKiBsZW4gKyBueCAqIHJhZGl1c1B4ICogMS40NSwgcHkgKyB1eSAqIGxlbiArIG55ICogcmFkaXVzUHggKiAxLjQ1KTtcbiAgICBjdHgubGluZVRvKHB4ICsgdXggKiBsZW4gLSBueCAqIHJhZGl1c1B4ICogMS40NSwgcHkgKyB1eSAqIGxlbiAtIG55ICogcmFkaXVzUHggKiAxLjQ1KTtcbiAgICBjdHgubGluZVRvKHB4IC0gbnggKiByYWRpdXNQeCAqIDAuOTIsIHB5IC0gbnkgKiByYWRpdXNQeCAqIDAuOTIpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmlsbFN0eWxlO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgLy8gRHJhdyBmYXJ0aGVyIHN0YXIgZmlyc3QgZHVyaW5nIGVjbGlwc2UgZm9yIGF1dGhlbnRpYyB2aXN1YWwgb2NjbHVzaW9uXG4gICAgY29uc3QgbGlzdCA9IFtzaW0uc3RhckEsIHNpbS5zdGFyQl0uc29ydCgoYSwgYikgPT4gYS54IC0gYi54KTtcbiAgICBmb3IgKGNvbnN0IHN0IG9mIGxpc3QpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzaW0sIHN0LngsIHN0LnkpO1xuICAgICAgY29uc3QgciA9IHN0LnNwZWMucmFkaXVzUHg7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjA1ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQuMiArIChzdC5zcGVjLmlkID09PSAnQScgPyAwIDogMi4xKSk7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBPdXRlciBjb3JvbmEgZ2xvd1xuICAgICAgY29uc3QgY29yb25hID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHBvcy54LCBwb3MueSwgciAqIDAuNCwgcG9zLngsIHBvcy55LCByICogMy44ICogcHVsc2UpO1xuICAgICAgY29yb25hLmFkZENvbG9yU3RvcCgwLCBzdC5zcGVjLmNvbG9yTWlkKTtcbiAgICAgIGNvcm9uYS5hZGRDb2xvclN0b3AoMC4zMiwgc3Quc3BlYy5jb2xvckdsb3cpO1xuICAgICAgY29yb25hLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb3JvbmE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgciAqIDMuOCAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBWZWN0b3Igc3RhciBmbGFyZSBzcGlrZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0LnNwZWMuY29sb3JNaWQ7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ1O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGNvbnN0IHNwaWtlTGVuID0gciAqIDIuNCAqIHB1bHNlO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwb3MueCAtIHNwaWtlTGVuLCBwb3MueSk7XG4gICAgICBjdHgubGluZVRvKHBvcy54ICsgc3Bpa2VMZW4sIHBvcy55KTtcbiAgICAgIGN0eC5tb3ZlVG8ocG9zLngsIHBvcy55IC0gc3Bpa2VMZW4pO1xuICAgICAgY3R4LmxpbmVUbyhwb3MueCwgcG9zLnkgKyBzcGlrZUxlbik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENyaXNwIGluY2FuZGVzY2VudCBjb3JlXG4gICAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ3NvdXJjZS1vdmVyJztcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgICBjb25zdCBjb3JlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwb3MueCwgcG9zLnksIDEsIHBvcy54LCBwb3MueSwgcik7XG4gICAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMCwgc3Quc3BlYy5jb2xvckNvcmUpO1xuICAgICAgY29yZUdyYWQuYWRkQ29sb3JTdG9wKDAuNjgsIHN0LnNwZWMuY29sb3JNaWQpO1xuICAgICAgY29yZUdyYWQuYWRkQ29sb3JTdG9wKDEsIHN0LnNwZWMuY29sb3JHbG93KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb3JlR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdFZmZlY3RzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmdldFNjYWxlKHNpbSk7XG4gICAgZm9yIChjb25zdCBmeCBvZiBzaW0uZWZmZWN0cykge1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIGZ4LmFnZSAvIGZ4LmR1cmF0aW9uKTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzaW0sIGZ4LngsIGZ4LnkpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgaWYgKGZ4LmtpbmQgPT09ICdyaXBwbGUnIHx8IGZ4LmtpbmQgPT09ICdoZWF0d2F2ZScgfHwgZngua2luZCA9PT0gJ2VjbGlwc2Vfd2F2ZScgfHwgZngua2luZCA9PT0gJ3dhcm5pbmdfYnVyc3QnKSB7XG4gICAgICAgIGNvbnN0IG1heFIgPSAoZngubWF4UmFkaXVzQVUgPz8gMC41KSAqIHNjYWxlO1xuICAgICAgICBjb25zdCByID0gTWF0aC5tYXgoNCwgbWF4UiAqICgwLjIgKyAwLjggKiB0KSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGZ4LmNvbG9yO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAoMSAtIHQpICogKGZ4LmtpbmQgPT09ICdlY2xpcHNlX3dhdmUnID8gMC40MiA6IDAuNzgpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gZngua2luZCA9PT0gJ3dhcm5pbmdfYnVyc3QnID8gMyA6IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoZngubGFiZWwpIHtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGZ4LmNvbG9yO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxIC0gdCAqIDAuODU7XG4gICAgICAgIGN0eC5maWxsVGV4dChmeC5sYWJlbCwgcG9zLngsIHBvcy55IC0gMTYgLSB0ICogMzIpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJUZWxlbWV0cnlTcGFya2xpbmUoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIHNpbTogT3JiaXRhbFNpbXVsYXRpb24sXG4gIHNlbGVjdGVkUGxhbmV0OiBQbGFuZXQgfCBudWxsXG4pOiB2b2lkIHtcbiAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gIGlmICghY3R4KSByZXR1cm47XG4gIGNvbnN0IHcgPSBjYW52YXMud2lkdGg7XG4gIGNvbnN0IGggPSBjYW52YXMuaGVpZ2h0O1xuICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIC8vIERhcmsgaW5zdHJ1bWVudCBiYWNraW5nXG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxMywgMzAsIDAuNzUpJztcbiAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIC8vIFN1YnRsZSBob3Jpem9udGFsIGdyaWQgbGluZXNcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAxNzUsIDIzMCwgMC4xNCknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMzsgaSsrKSB7XG4gICAgY29uc3QgZ3kgPSAoaCAvIDQpICogaTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBneSk7XG4gICAgY3R4LmxpbmVUbyh3LCBneSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgY29uc3QgcHRzID0gc2ltLnRlbGVtZXRyeTtcbiAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgLy8gMS4gQmluYXJ5IExpZ2h0IEN1cnZlIChjeWFuIGJyaWdodG5lc3MgbGluZSwgZGlwcyBkdXJpbmcgZWNsaXBzZXMhKVxuICBjdHguc2F2ZSgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzU2ZTZmZic7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgeCA9IChpIC8gKHB0cy5sZW5ndGggLSAxKSkgKiB3O1xuICAgIC8vIGZsdXggaXMgMC42Li4xLjAgLT4gbWFwIHRvIHRvcCA2MCUgb2YgZ3JhcGhcbiAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHB0c1tpXS5mbHV4IC0gMC41NSkgLyAwLjUpKTtcbiAgICBjb25zdCB5ID0gaCAqIDAuNTggLSBub3JtICogKGggKiAwLjQ2KTtcbiAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gIH1cbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIDIuIFNlbGVjdGVkIFBsYW5ldCBUZW1wZXJhdHVyZSBTd2luZyAod2FybSBhbWJlciBsaW5lKVxuICBjb25zdCB0ZW1wcyA9IHNlbGVjdGVkUGxhbmV0ID8gc2VsZWN0ZWRQbGFuZXQudGVtcEhpc3RvcnkgOiBwdHMubWFwKChwKSA9PiBwLnNlbGVjdGVkVGVtcEspO1xuICBpZiAodGVtcHMubGVuZ3RoID49IDIpIHtcbiAgICBsZXQgbWluVCA9IEluZmluaXR5O1xuICAgIGxldCBtYXhUID0gLUluZmluaXR5O1xuICAgIGZvciAoY29uc3QgdCBvZiB0ZW1wcykge1xuICAgICAgaWYgKHQgPCBtaW5UKSBtaW5UID0gdDtcbiAgICAgIGlmICh0ID4gbWF4VCkgbWF4VCA9IHQ7XG4gICAgfVxuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgyNCwgbWF4VCAtIG1pblQpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmYjM0Nyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0ZW1wcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgeCA9IChpIC8gKHRlbXBzLmxlbmd0aCAtIDEpKSAqIHc7XG4gICAgICBjb25zdCBub3JtID0gKHRlbXBzW2ldIC0gKG1pblQgLSBzcGFuICogMC4xNSkpIC8gKHNwYW4gKiAxLjMpO1xuICAgICAgY29uc3QgeSA9IGggKiAwLjkyIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbm9ybSkpICogKGggKiAwLjM2KTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEJJTkFSWV9QUkVTRVRTLFxuICBQTEFORVRfVEVNUExBVEVTLFxuICBUT09MX1VOTE9DS1MsXG59IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB7XG4gIEJpbmFyeVByZXNldCxcbiAgQ29uY2VwdElkLFxuICBPcmJpdFpvbmUsXG4gIFBsYWNlbWVudFByZXZpZXcsXG4gIFBsYW5ldCxcbiAgUGxhbmV0S2luZCxcbiAgUHJlc2V0SWQsXG4gIFN0YXJTdGF0ZSxcbiAgVGVsZW1ldHJ5UG9pbnQsXG4gIFRvb2xJZCxcbiAgVmlzdWFsRWZmZWN0LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkNvbmNlcHRUcmlnZ2VyPzogKGNvbmNlcHQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgb25FY2xpcHNlU3RhcnQ/OiAocHJpbWFyeTogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25DaGFvdGljV2FybmluZz86IChwbGFuZXQ6IFBsYW5ldCkgPT4gdm9pZDtcbiAgb25QbGFuZXRFamVjdGVkPzogKHBsYW5ldDogUGxhbmV0KSA9PiB2b2lkO1xuICBvblBsYW5ldFBsYWNlZD86IChwbGFuZXQ6IFBsYW5ldCkgPT4gdm9pZDtcbiAgb25SZXNlYXJjaFRpY2s/OiAoYW1vdW50OiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFBMQU5FVF9OQU1FUzogUmVjb3JkPFBsYW5ldEtpbmQsIHN0cmluZ1tdPiA9IHtcbiAgcm9ja3k6IFsnQXVyZWxpYScsICdTb2xhcmEnLCAnVGVycmFuLUlJJywgJ0NpbmRlcicsICdPY2hyZScsICdWZXJpZGlhbicsICdLZXN0cmVsJ10sXG4gIGdhczogWydLZXBsZXItMTZiJywgJ1plcGh5cnVzJywgJ0JvcmVhbGlzJywgJ0FldGhlcicsICdIZWxpb3MtSVYnLCAnU2FmZnJvbicsICdOaW1idXMnXSxcbiAgaWNlOiBbJ0dsYWNpZXMnLCAnRnJvc3RmYWxsJywgJ0NyeXN0YWxsaW5lJywgJ05pdmVhJywgJ0NyeW8tSVgnLCAnQm9yZWFsJywgJ1Zlc3BlcmEnXSxcbn07XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsU2ltdWxhdGlvbiB7XG4gIHByZXNldDogQmluYXJ5UHJlc2V0ID0gQklOQVJZX1BSRVNFVFNbMF07XG4gIHNlcGFyYXRpb25BVTogbnVtYmVyID0gQklOQVJZX1BSRVNFVFNbMF0uc2VwYXJhdGlvbkFVO1xuXG4gIHN0YXJBOiBTdGFyU3RhdGU7XG4gIHN0YXJCOiBTdGFyU3RhdGU7XG4gIGJpbmFyeUFuZ2xlID0gMC4zNTtcbiAgYmluYXJ5QW5ndWxhclNwZWVkID0gMS4wO1xuXG4gIHBsYW5ldHM6IFBsYW5ldFtdID0gW107XG4gIHNlbGVjdGVkUGxhbmV0SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG5leHRQbGFuZXRJZCA9IDE7XG4gIHByaXZhdGUgbmV4dEVmZmVjdElkID0gMTtcbiAgcHJpdmF0ZSBuYW1lQ291bnRlcnM6IFJlY29yZDxQbGFuZXRLaW5kLCBudW1iZXI+ID0geyByb2NreTogMCwgZ2FzOiAwLCBpY2U6IDAgfTtcblxuICBlZmZlY3RzOiBWaXN1YWxFZmZlY3RbXSA9IFtdO1xuICB0ZWxlbWV0cnk6IFRlbGVtZXRyeVBvaW50W10gPSBbXTtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlTYW1wbGVBY2N1bSA9IDA7XG5cbiAgc2ltVGltZSA9IDA7XG4gIHNwZWVkID0gMTtcbiAgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gRWNvbm9teSAmIHByb2dyZXNzaW9uXG4gIHJlc2VhcmNoUG9pbnRzID0gMjU7XG4gIHN0ZWxsYXJEYXRhID0gMDtcbiAgdW5sb2NrZWRQcmVzZXRzOiBTZXQ8UHJlc2V0SWQ+ID0gbmV3IFNldChbJ2tlcGxlcjE2J10pO1xuICB1bmxvY2tlZFRvb2xzOiBTZXQ8VG9vbElkPiA9IG5ldyBTZXQoKTtcbiAgZGlzY292ZXJlZENvbmNlcHRzOiBTZXQ8Q29uY2VwdElkPiA9IG5ldyBTZXQoWydiYXJ5Y2VudGVyJywgJ2tlcGxlcl8xNmInXSk7XG5cbiAgdG90YWxQbGFuZXRzUGxhY2VkID0gMDtcbiAgdG90YWxFY2xpcHNlc09ic2VydmVkID0gMDtcbiAgdG90YWxFamVjdGlvbnMgPSAwO1xuICBiZXN0U3RhYmxlQ291bnQgPSAwO1xuXG4gIC8vIFZpc3VhbCB0b2dnbGVzXG4gIHNob3dTdGFiaWxpdHlab25lcyA9IHRydWU7XG4gIHNob3dIYWJpdGFibGVab25lID0gZmFsc2U7XG5cbiAgLy8gRWNsaXBzZSBzdGF0ZVxuICBlY2xpcHNlQWN0aXZlID0gZmFsc2U7XG4gIGVjbGlwc2VEZXB0aCA9IDA7IC8vIDAuLjAuNDVcbiAgZWNsaXBzZVByaW1hcnkgPSB0cnVlO1xuICBwcml2YXRlIHByZXZFY2xpcHNlQWN0aXZlID0gZmFsc2U7XG5cbiAgLy8gUHJldmlldyBzdGF0ZSB3aGlsZSBkcmFnZ2luZy9ob3ZlcmluZ1xuICBwcmV2aWV3OiBQbGFjZW1lbnRQcmV2aWV3ID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgd29ybGRYOiAwLFxuICAgIHdvcmxkWTogMCxcbiAgICBraW5kOiAnZ2FzJyxcbiAgICB6b25lOiAncC10eXBlJyxcbiAgICBvcmJpdFJhZGl1c0FVOiAxLjAsXG4gICAgZXN0VGVtcEs6IDI3MCxcbiAgICBpbkhhYml0YWJsZVpvbmU6IGZhbHNlLFxuICB9O1xuXG4gIHByaXZhdGUgcnBUaWNrQWNjdW0gPSAwO1xuICBwcml2YXRlIHdhcm5pbmdTb3VuZEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5zdGFyQSA9IHRoaXMubWFrZVN0YXJTdGF0ZSh0aGlzLnByZXNldC5zdGFyQSwgMCk7XG4gICAgdGhpcy5zdGFyQiA9IHRoaXMubWFrZVN0YXJTdGF0ZSh0aGlzLnByZXNldC5zdGFyQiwgTWF0aC5QSSk7XG4gICAgdGhpcy5yZWNvbXB1dGVCaW5hcnlQYXJhbXMoKTtcbiAgICB0aGlzLnVwZGF0ZVN0YXJQb3NpdGlvbnMoKTtcbiAgICAvLyBTZWVkIGluaXRpYWwgdGVsZW1ldHJ5IGZsYXRsaW5lIHNvIGdyYXBoIGxvb2tzIGFsaXZlIGltbWVkaWF0ZWx5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2MDsgaSsrKSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeS5wdXNoKHtcbiAgICAgICAgdGltZTogLTYgKyBpICogMC4xLFxuICAgICAgICBmbHV4OiAxLjAsXG4gICAgICAgIGVjbGlwc2VBY3RpdmU6IGZhbHNlLFxuICAgICAgICBzZWxlY3RlZFRlbXBLOiAyNzAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1ha2VTdGFyU3RhdGUoc3BlYzogQmluYXJ5UHJlc2V0WydzdGFyQSddLCBhbmdsZTogbnVtYmVyKTogU3RhclN0YXRlIHtcbiAgICByZXR1cm4geyBzcGVjLCB4OiAwLCB5OiAwLCBvcmJpdFJhZGl1czogMCwgYW5nbGUgfTtcbiAgfVxuXG4gIHNldFByZXNldChpZDogUHJlc2V0SWQpOiBib29sZWFuIHtcbiAgICBjb25zdCBmb3VuZCA9IEJJTkFSWV9QUkVTRVRTLmZpbmQoKHApID0+IHAuaWQgPT09IGlkKTtcbiAgICBpZiAoIWZvdW5kKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5wcmVzZXQgPSBmb3VuZDtcbiAgICB0aGlzLnNlcGFyYXRpb25BVSA9IGZvdW5kLnNlcGFyYXRpb25BVTtcbiAgICB0aGlzLnN0YXJBLnNwZWMgPSBmb3VuZC5zdGFyQTtcbiAgICB0aGlzLnN0YXJCLnNwZWMgPSBmb3VuZC5zdGFyQjtcbiAgICB0aGlzLnBsYW5ldHMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmV0SWQgPSBudWxsO1xuICAgIHRoaXMuZWZmZWN0cyA9IFtdO1xuICAgIHRoaXMucmVjb21wdXRlQmluYXJ5UGFyYW1zKCk7XG4gICAgdGhpcy51cGRhdGVTdGFyUG9zaXRpb25zKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBzZXRTZXBhcmF0aW9uQVUoc2VwQVU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCh0aGlzLnByZXNldC5taW5TZXBBVSwgTWF0aC5taW4odGhpcy5wcmVzZXQubWF4U2VwQVUsIHNlcEFVKSk7XG4gICAgdGhpcy5zZXBhcmF0aW9uQVUgPSBjbGFtcGVkO1xuICAgIHRoaXMucmVjb21wdXRlQmluYXJ5UGFyYW1zKCk7XG4gICAgdGhpcy51cGRhdGVTdGFyUG9zaXRpb25zKCk7XG5cbiAgICAvLyBSZS1ldmFsdWF0ZSBleGlzdGluZyBwbGFuZXRzJyB6b25lcyB3aGVuIHNlcGFyYXRpb24gY2hhbmdlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYW5ldHMpIHtcbiAgICAgIGlmIChwLmVqZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZXZhbFpvbmUgPSB0aGlzLmNsYXNzaWZ5UG9pbnQocC54LCBwLnkpO1xuICAgICAgaWYgKGV2YWxab25lLnpvbmUgPT09ICdjaGFvdGljJyAmJiBwLnpvbmUgIT09ICdjaGFvdGljJykge1xuICAgICAgICBwLnpvbmUgPSAnY2hhb3RpYyc7XG4gICAgICAgIHAuaG9zdFN0YXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29uY2VwdFRyaWdnZXI/LignY2hhb3RpY196b25lJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2YWxab25lLnpvbmUgIT09ICdjaGFvdGljJyAmJiBwLnpvbmUgPT09ICdjaGFvdGljJyAmJiBwLnN0YWJpbGl0eSA+IDM1KSB7XG4gICAgICAgIHAuem9uZSA9IGV2YWxab25lLnpvbmU7XG4gICAgICAgIHAuaG9zdFN0YXIgPSBldmFsWm9uZS5ob3N0U3RhcjtcbiAgICAgICAgcC5vcmJpdFJhZGl1cyA9IGV2YWxab25lLm9yYml0UmFkaXVzQVU7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVjb21wdXRlQmluYXJ5UGFyYW1zKCk6IHZvaWQge1xuICAgIGNvbnN0IG1BID0gdGhpcy5zdGFyQS5zcGVjLm1hc3M7XG4gICAgY29uc3QgbUIgPSB0aGlzLnN0YXJCLnNwZWMubWFzcztcbiAgICBjb25zdCBtVG90ID0gbUEgKyBtQjtcbiAgICB0aGlzLnN0YXJBLm9yYml0UmFkaXVzID0gKHRoaXMuc2VwYXJhdGlvbkFVICogbUIpIC8gbVRvdDtcbiAgICB0aGlzLnN0YXJCLm9yYml0UmFkaXVzID0gKHRoaXMuc2VwYXJhdGlvbkFVICogbUEpIC8gbVRvdDtcbiAgICAvLyBWaXN1YWwtZnJpZW5kbHkgS2VwbGVyaWFuIGFuZ3VsYXIgc3BlZWRcbiAgICB0aGlzLmJpbmFyeUFuZ3VsYXJTcGVlZCA9IDEuMTggKiBNYXRoLnNxcnQobVRvdCAvIE1hdGgucG93KE1hdGgubWF4KDAuMiwgdGhpcy5zZXBhcmF0aW9uQVUpLCAxLjM1KSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0YXJQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFyQS5hbmdsZSA9IHRoaXMuYmluYXJ5QW5nbGU7XG4gICAgdGhpcy5zdGFyQi5hbmdsZSA9IHRoaXMuYmluYXJ5QW5nbGUgKyBNYXRoLlBJO1xuICAgIHRoaXMuc3RhckEueCA9IE1hdGguY29zKHRoaXMuc3RhckEuYW5nbGUpICogdGhpcy5zdGFyQS5vcmJpdFJhZGl1cztcbiAgICB0aGlzLnN0YXJBLnkgPSBNYXRoLnNpbih0aGlzLnN0YXJBLmFuZ2xlKSAqIHRoaXMuc3RhckEub3JiaXRSYWRpdXM7XG4gICAgdGhpcy5zdGFyQi54ID0gTWF0aC5jb3ModGhpcy5zdGFyQi5hbmdsZSkgKiB0aGlzLnN0YXJCLm9yYml0UmFkaXVzO1xuICAgIHRoaXMuc3RhckIueSA9IE1hdGguc2luKHRoaXMuc3RhckIuYW5nbGUpICogdGhpcy5zdGFyQi5vcmJpdFJhZGl1cztcbiAgfVxuXG4gIGdldFN0YWJpbGl0eVJhZGlpKCk6IHtcbiAgICBwVHlwZU1pbkFVOiBudW1iZXI7XG4gICAgcFR5cGVNYXhBVTogbnVtYmVyO1xuICAgIHNUeXBlRW5hYmxlZDogYm9vbGVhbjtcbiAgICBzVHlwZUFNYXhBVTogbnVtYmVyO1xuICAgIHNUeXBlQk1heEFVOiBudW1iZXI7XG4gICAgc3RhckFNaW5BVTogbnVtYmVyO1xuICAgIHN0YXJCTWluQVU6IG51bWJlcjtcbiAgICBoeklubmVyQVU6IG51bWJlcjtcbiAgICBoek91dGVyQVU6IG51bWJlcjtcbiAgfSB7XG4gICAgY29uc3QgbUEgPSB0aGlzLnN0YXJBLnNwZWMubWFzcztcbiAgICBjb25zdCBtQiA9IHRoaXMuc3RhckIuc3BlYy5tYXNzO1xuICAgIGNvbnN0IG11ID0gbUIgLyAobUEgKyBtQik7XG4gICAgY29uc3QgRCA9IHRoaXMuc2VwYXJhdGlvbkFVO1xuXG4gICAgLy8gSG9sbWFuICYgV2llZ2VydCBpbnNwaXJlZCBjcml0aWNhbCByYWRpaSB0dW5lZCBmb3IgY2xlYXIgSy0xMiByZWFkYWJpbGl0eVxuICAgIGNvbnN0IHBUeXBlTWluQVUgPSBNYXRoLm1heCgwLjQ4LCBEICogKDEuNDIgKyAwLjM1ICogbXUpKTtcbiAgICBjb25zdCBwVHlwZU1heEFVID0gTWF0aC5tYXgoMi4zNSwgRCAqIDIuNTUgKyAxLjQ1KTtcblxuICAgIGNvbnN0IHNUeXBlRW5hYmxlZCA9IEQgPj0gMC43MjtcbiAgICBjb25zdCBzdGFyQU1pbkFVID0gTWF0aC5tYXgoMC4xNCwgdGhpcy5zdGFyQS5zcGVjLnJhZGl1c1B4IC8gdGhpcy5nZXREeW5hbWljU2NhbGVQeFBlckFVKCkgKyAwLjA4KTtcbiAgICBjb25zdCBzdGFyQk1pbkFVID0gTWF0aC5tYXgoMC4xMiwgdGhpcy5zdGFyQi5zcGVjLnJhZGl1c1B4IC8gdGhpcy5nZXREeW5hbWljU2NhbGVQeFBlckFVKCkgKyAwLjA3KTtcbiAgICBjb25zdCBzVHlwZUFNYXhBVSA9IHNUeXBlRW5hYmxlZCA/IE1hdGgubWF4KHN0YXJBTWluQVUgKyAwLjE0LCBEICogKDAuMzQgLSAwLjE4ICogbXUpKSA6IDA7XG4gICAgY29uc3Qgc1R5cGVCTWF4QVUgPSBzVHlwZUVuYWJsZWQgPyBNYXRoLm1heChzdGFyQk1pbkFVICsgMC4xMiwgRCAqICgwLjM0IC0gMC4xOCAqICgxIC0gbXUpKSkgOiAwO1xuXG4gICAgLy8gQ29tYmluZWQgbHVtaW5vc2l0eSBIYWJpdGFibGUgWm9uZSAoMjUwSyAtIDMyMEsgZm9yIHJvY2t5IGFsYmVkbyAwLjMpXG4gICAgY29uc3QgbFRvdCA9IHRoaXMuc3RhckEuc3BlYy5sdW1pbm9zaXR5ICsgdGhpcy5zdGFyQi5zcGVjLmx1bWlub3NpdHk7XG4gICAgY29uc3QgaHpDZW50ZXIgPSBNYXRoLnNxcnQobFRvdCkgKiAxLjE4O1xuICAgIGNvbnN0IGh6SW5uZXJBVSA9IE1hdGgubWF4KHBUeXBlTWluQVUgKiAwLjg1LCBoekNlbnRlciAqIDAuNzgpO1xuICAgIGNvbnN0IGh6T3V0ZXJBVSA9IGh6Q2VudGVyICogMS4zMjtcblxuICAgIHJldHVybiB7XG4gICAgICBwVHlwZU1pbkFVLFxuICAgICAgcFR5cGVNYXhBVSxcbiAgICAgIHNUeXBlRW5hYmxlZCxcbiAgICAgIHNUeXBlQU1heEFVLFxuICAgICAgc1R5cGVCTWF4QVUsXG4gICAgICBzdGFyQU1pbkFVLFxuICAgICAgc3RhckJNaW5BVSxcbiAgICAgIGh6SW5uZXJBVSxcbiAgICAgIGh6T3V0ZXJBVSxcbiAgICB9O1xuICB9XG5cbiAgZ2V0RHluYW1pY1NjYWxlUHhQZXJBVSgpOiBudW1iZXIge1xuICAgIC8vIEtlZXAgdGhlIHdob2xlIHN5c3RlbSBjb21mb3J0YWJseSBmcmFtZWQgd2hlbiBzZXBhcmF0aW9uIHNsaWRlciBtb3Zlc1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMucHJlc2V0LndvcmxkU2NhbGVQeFBlckFVO1xuICAgIGNvbnN0IHJhdGlvID0gdGhpcy5wcmVzZXQuc2VwYXJhdGlvbkFVIC8gTWF0aC5tYXgoMC4xOCwgdGhpcy5zZXBhcmF0aW9uQVUpO1xuICAgIHJldHVybiBNYXRoLm1heCg1NCwgTWF0aC5taW4oMTcwLCBiYXNlU2NhbGUgKiBNYXRoLnBvdyhyYXRpbywgMC40MikpKTtcbiAgfVxuXG4gIGNsYXNzaWZ5UG9pbnQoeEFVOiBudW1iZXIsIHlBVTogbnVtYmVyKToge1xuICAgIHpvbmU6IE9yYml0Wm9uZTtcbiAgICBvcmJpdFJhZGl1c0FVOiBudW1iZXI7XG4gICAgaG9zdFN0YXI/OiAnQScgfCAnQic7XG4gIH0ge1xuICAgIGNvbnN0IHJhZGlpID0gdGhpcy5nZXRTdGFiaWxpdHlSYWRpaSgpO1xuICAgIGNvbnN0IGRpc3RPcmlnaW4gPSBNYXRoLmh5cG90KHhBVSwgeUFVKTtcbiAgICBjb25zdCBkaXN0QSA9IE1hdGguaHlwb3QoeEFVIC0gdGhpcy5zdGFyQS54LCB5QVUgLSB0aGlzLnN0YXJBLnkpO1xuICAgIGNvbnN0IGRpc3RCID0gTWF0aC5oeXBvdCh4QVUgLSB0aGlzLnN0YXJCLngsIHlBVSAtIHRoaXMuc3RhckIueSk7XG5cbiAgICBpZiAocmFkaWkuc1R5cGVFbmFibGVkKSB7XG4gICAgICBpZiAoZGlzdEEgPj0gcmFkaWkuc3RhckFNaW5BVSAqIDAuODUgJiYgZGlzdEEgPD0gcmFkaWkuc1R5cGVBTWF4QVUpIHtcbiAgICAgICAgcmV0dXJuIHsgem9uZTogJ3MtdHlwZS1hJywgb3JiaXRSYWRpdXNBVTogTWF0aC5tYXgocmFkaWkuc3RhckFNaW5BVSwgZGlzdEEpLCBob3N0U3RhcjogJ0EnIH07XG4gICAgICB9XG4gICAgICBpZiAoZGlzdEIgPj0gcmFkaWkuc3RhckJNaW5BVSAqIDAuODUgJiYgZGlzdEIgPD0gcmFkaWkuc1R5cGVCTWF4QVUpIHtcbiAgICAgICAgcmV0dXJuIHsgem9uZTogJ3MtdHlwZS1iJywgb3JiaXRSYWRpdXNBVTogTWF0aC5tYXgocmFkaWkuc3RhckJNaW5BVSwgZGlzdEIpLCBob3N0U3RhcjogJ0InIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGRpc3RPcmlnaW4gPj0gcmFkaWkucFR5cGVNaW5BVSkge1xuICAgICAgcmV0dXJuIHsgem9uZTogJ3AtdHlwZScsIG9yYml0UmFkaXVzQVU6IE1hdGgubWluKHJhZGlpLnBUeXBlTWF4QVUgKyAwLjYsIGRpc3RPcmlnaW4pIH07XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgem9uZTogJ2NoYW90aWMnLCBvcmJpdFJhZGl1c0FVOiBNYXRoLm1heCgwLjIsIGRpc3RPcmlnaW4pIH07XG4gIH1cblxuICBjb21wdXRlVGVtcGVyYXR1cmVLKHhBVTogbnVtYmVyLCB5QVU6IG51bWJlciwga2luZDogUGxhbmV0S2luZCwgaW5jbHVkZUVjbGlwc2UgPSB0cnVlKTogbnVtYmVyIHtcbiAgICBjb25zdCB0cGwgPSBQTEFORVRfVEVNUExBVEVTW2tpbmRdO1xuICAgIGNvbnN0IGRBID0gTWF0aC5tYXgoMC4xMiwgTWF0aC5oeXBvdCh4QVUgLSB0aGlzLnN0YXJBLngsIHlBVSAtIHRoaXMuc3RhckEueSkpO1xuICAgIGNvbnN0IGRCID0gTWF0aC5tYXgoMC4xMiwgTWF0aC5oeXBvdCh4QVUgLSB0aGlzLnN0YXJCLngsIHlBVSAtIHRoaXMuc3RhckIueSkpO1xuXG4gICAgbGV0IGZsdXhBID0gdGhpcy5zdGFyQS5zcGVjLmx1bWlub3NpdHkgLyAoZEEgKiBkQSk7XG4gICAgbGV0IGZsdXhCID0gdGhpcy5zdGFyQi5zcGVjLmx1bWlub3NpdHkgLyAoZEIgKiBkQik7XG5cbiAgICAvLyBDaGVjayBpZiBvbmUgc3RhciBvY2N1bHRzIHRoZSBvdGhlciBmcm9tIHRoaXMgcGxhbmV0J3Mgdmlld3BvaW50IE9SIGdsb2JhbCBlY2xpcHNlXG4gICAgaWYgKGluY2x1ZGVFY2xpcHNlICYmIHRoaXMuZWNsaXBzZUFjdGl2ZSkge1xuICAgICAgaWYgKHRoaXMuZWNsaXBzZVByaW1hcnkpIHtcbiAgICAgICAgZmx1eEEgKj0gMSAtIHRoaXMuZWNsaXBzZURlcHRoICogMC43O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZmx1eEIgKj0gMSAtIHRoaXMuZWNsaXBzZURlcHRoICogMC43O1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsRmx1eCA9IE1hdGgubWF4KDAuMDE1LCBmbHV4QSArIGZsdXhCKTtcbiAgICBjb25zdCB0RXEgPSAzMTUgKiBNYXRoLnBvdygxIC0gdHBsLmFsYmVkbywgMC4yNSkgKiBNYXRoLnBvdyh0b3RhbEZsdXgsIDAuMjUpO1xuICAgIHJldHVybiBNYXRoLm1heCg0NSwgTWF0aC5taW4oMTI1MCwgdEVxKSk7XG4gIH1cblxuICB1cGRhdGVQcmV2aWV3KGFjdGl2ZTogYm9vbGVhbiwgd29ybGRYOiBudW1iZXIsIHdvcmxkWTogbnVtYmVyLCBraW5kOiBQbGFuZXRLaW5kKTogdm9pZCB7XG4gICAgdGhpcy5wcmV2aWV3LmFjdGl2ZSA9IGFjdGl2ZTtcbiAgICBpZiAoIWFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMucHJldmlldy53b3JsZFggPSB3b3JsZFg7XG4gICAgdGhpcy5wcmV2aWV3LndvcmxkWSA9IHdvcmxkWTtcbiAgICB0aGlzLnByZXZpZXcua2luZCA9IGtpbmQ7XG4gICAgY29uc3QgYyA9IHRoaXMuY2xhc3NpZnlQb2ludCh3b3JsZFgsIHdvcmxkWSk7XG4gICAgdGhpcy5wcmV2aWV3LnpvbmUgPSBjLnpvbmU7XG4gICAgdGhpcy5wcmV2aWV3Lm9yYml0UmFkaXVzQVUgPSBjLm9yYml0UmFkaXVzQVU7XG4gICAgdGhpcy5wcmV2aWV3Lmhvc3RTdGFyID0gYy5ob3N0U3RhcjtcbiAgICBjb25zdCB0ZW1wID0gdGhpcy5jb21wdXRlVGVtcGVyYXR1cmVLKHdvcmxkWCwgd29ybGRZLCBraW5kLCBmYWxzZSk7XG4gICAgdGhpcy5wcmV2aWV3LmVzdFRlbXBLID0gdGVtcDtcbiAgICB0aGlzLnByZXZpZXcuaW5IYWJpdGFibGVab25lID0gdGVtcCA+PSAyNDggJiYgdGVtcCA8PSAzMjI7XG4gIH1cblxuICBwbGFjZVBsYW5ldCh4QVU6IG51bWJlciwgeUFVOiBudW1iZXIsIGtpbmQ6IFBsYW5ldEtpbmQpOiBQbGFuZXQgfCBudWxsIHtcbiAgICAvLyBQcmV2ZW50IHBsYWNpbmcgZGlyZWN0bHkgaW5zaWRlIGEgc3RhciBjb3JlXG4gICAgY29uc3QgZGlzdEEgPSBNYXRoLmh5cG90KHhBVSAtIHRoaXMuc3RhckEueCwgeUFVIC0gdGhpcy5zdGFyQS55KTtcbiAgICBjb25zdCBkaXN0QiA9IE1hdGguaHlwb3QoeEFVIC0gdGhpcy5zdGFyQi54LCB5QVUgLSB0aGlzLnN0YXJCLnkpO1xuICAgIGlmIChkaXN0QSA8IDAuMSB8fCBkaXN0QiA8IDAuMSkgcmV0dXJuIG51bGw7XG5cbiAgICAvLyBMaW1pdCBtYXggYWN0aXZlIHBsYW5ldHMgdG8ga2VlcCBzY3JlZW4gbGVnaWJsZVxuICAgIGlmICh0aGlzLnBsYW5ldHMubGVuZ3RoID49IDEyKSB7XG4gICAgICBjb25zdCBvbGRlc3QgPSB0aGlzLnBsYW5ldHNbMF07XG4gICAgICBpZiAob2xkZXN0KSB0aGlzLnJlbW92ZVBsYW5ldChvbGRlc3QuaWQpO1xuICAgIH1cblxuICAgIGNvbnN0IGNscyA9IHRoaXMuY2xhc3NpZnlQb2ludCh4QVUsIHlBVSk7XG4gICAgY29uc3QgbVRvdCA9IHRoaXMuc3RhckEuc3BlYy5tYXNzICsgdGhpcy5zdGFyQi5zcGVjLm1hc3M7XG5cbiAgICBsZXQgb3JiaXRBbmdsZSA9IE1hdGguYXRhbjIoeUFVLCB4QVUpO1xuICAgIGxldCBhbmd1bGFyU3BlZWQgPSAwLjc1O1xuICAgIGxldCB2eCA9IDA7XG4gICAgbGV0IHZ5ID0gMDtcbiAgICBsZXQgcGVyaW9kRGF5cyA9IDIyOTtcblxuICAgIGlmIChjbHMuem9uZSA9PT0gJ3MtdHlwZS1hJykge1xuICAgICAgb3JiaXRBbmdsZSA9IE1hdGguYXRhbjIoeUFVIC0gdGhpcy5zdGFyQS55LCB4QVUgLSB0aGlzLnN0YXJBLngpO1xuICAgICAgYW5ndWxhclNwZWVkID0gMS42ICogTWF0aC5zcXJ0KHRoaXMuc3RhckEuc3BlYy5tYXNzIC8gTWF0aC5wb3coTWF0aC5tYXgoMC4xNCwgY2xzLm9yYml0UmFkaXVzQVUpLCAxLjUpKTtcbiAgICAgIHBlcmlvZERheXMgPSBNYXRoLnJvdW5kKDM2NS4yNSAqIE1hdGguc3FydChNYXRoLnBvdyhjbHMub3JiaXRSYWRpdXNBVSwgMykgLyB0aGlzLnN0YXJBLnNwZWMubWFzcykpO1xuICAgIH0gZWxzZSBpZiAoY2xzLnpvbmUgPT09ICdzLXR5cGUtYicpIHtcbiAgICAgIG9yYml0QW5nbGUgPSBNYXRoLmF0YW4yKHlBVSAtIHRoaXMuc3RhckIueSwgeEFVIC0gdGhpcy5zdGFyQi54KTtcbiAgICAgIGFuZ3VsYXJTcGVlZCA9IDEuNiAqIE1hdGguc3FydCh0aGlzLnN0YXJCLnNwZWMubWFzcyAvIE1hdGgucG93KE1hdGgubWF4KDAuMTIsIGNscy5vcmJpdFJhZGl1c0FVKSwgMS41KSk7XG4gICAgICBwZXJpb2REYXlzID0gTWF0aC5yb3VuZCgzNjUuMjUgKiBNYXRoLnNxcnQoTWF0aC5wb3coY2xzLm9yYml0UmFkaXVzQVUsIDMpIC8gdGhpcy5zdGFyQi5zcGVjLm1hc3MpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgb3JiaXRBbmdsZSA9IE1hdGguYXRhbjIoeUFVLCB4QVUpO1xuICAgICAgYW5ndWxhclNwZWVkID0gMS4wNSAqIE1hdGguc3FydChtVG90IC8gTWF0aC5wb3coTWF0aC5tYXgoMC4zNSwgY2xzLm9yYml0UmFkaXVzQVUpLCAxLjUpKTtcbiAgICAgIHBlcmlvZERheXMgPSBNYXRoLnJvdW5kKDM2NS4yNSAqIE1hdGguc3FydChNYXRoLnBvdyhjbHMub3JiaXRSYWRpdXNBVSwgMykgLyBtVG90KSk7XG4gICAgICBjb25zdCB2TWFnID0gYW5ndWxhclNwZWVkICogY2xzLm9yYml0UmFkaXVzQVU7XG4gICAgICB2eCA9IC1NYXRoLnNpbihvcmJpdEFuZ2xlKSAqIHZNYWc7XG4gICAgICB2eSA9IE1hdGguY29zKG9yYml0QW5nbGUpICogdk1hZztcbiAgICB9XG5cbiAgICBjb25zdCBuYW1lUG9vbCA9IFBMQU5FVF9OQU1FU1traW5kXTtcbiAgICBjb25zdCBuYW1lSWR4ID0gdGhpcy5uYW1lQ291bnRlcnNba2luZF0gJSBuYW1lUG9vbC5sZW5ndGg7XG4gICAgdGhpcy5uYW1lQ291bnRlcnNba2luZF0rKztcbiAgICBjb25zdCBzdWZmaXggPSB0aGlzLm5hbWVDb3VudGVyc1traW5kXSA+IG5hbWVQb29sLmxlbmd0aCA/IGAtJHtNYXRoLmNlaWwodGhpcy5uYW1lQ291bnRlcnNba2luZF0gLyBuYW1lUG9vbC5sZW5ndGgpfWAgOiAnJztcblxuICAgIGNvbnN0IGluaXRUZW1wID0gdGhpcy5jb21wdXRlVGVtcGVyYXR1cmVLKHhBVSwgeUFVLCBraW5kLCBmYWxzZSk7XG4gICAgY29uc3QgaW5IWiA9IGluaXRUZW1wID49IDI0OCAmJiBpbml0VGVtcCA8PSAzMjI7XG5cbiAgICBjb25zdCBwbGFuZXQ6IFBsYW5ldCA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRQbGFuZXRJZCsrLFxuICAgICAgbmFtZTogYCR7bmFtZVBvb2xbbmFtZUlkeF19JHtzdWZmaXh9YCxcbiAgICAgIGtpbmQsXG4gICAgICB6b25lOiBjbHMuem9uZSxcbiAgICAgIGhvc3RTdGFyOiBjbHMuaG9zdFN0YXIsXG4gICAgICB4OiB4QVUsXG4gICAgICB5OiB5QVUsXG4gICAgICB2eCxcbiAgICAgIHZ5LFxuICAgICAgb3JiaXRSYWRpdXM6IGNscy5vcmJpdFJhZGl1c0FVLFxuICAgICAgb3JiaXRBbmdsZSxcbiAgICAgIGFuZ3VsYXJTcGVlZCxcbiAgICAgIGVjY2VudHJpY2l0eTogY2xzLnpvbmUgPT09ICdjaGFvdGljJyA/IDAuMjUgOiAwLjAzLFxuICAgICAgc3RhYmlsaXR5OiBjbHMuem9uZSA9PT0gJ2NoYW90aWMnID8gNTggOiA5OCxcbiAgICAgIGNoYW90aWNUaW1lcjogMCxcbiAgICAgIGVqZWN0ZWQ6IGZhbHNlLFxuICAgICAgdGVtcEs6IGluaXRUZW1wLFxuICAgICAgaW5IYWJpdGFibGVab25lOiBpbkhaLFxuICAgICAgb3JiaXRhbFBlcmlvZERheXM6IE1hdGgubWF4KDgsIHBlcmlvZERheXMpLFxuICAgICAgYWdlU2Vjb25kczogMCxcbiAgICAgIHJwRWFybmVkOiAwLFxuICAgICAgdHJhaWw6IFt7IHg6IHhBVSwgeTogeUFVIH1dLFxuICAgICAgdGVtcEhpc3Rvcnk6IEFycmF5KDQ4KS5maWxsKGluaXRUZW1wKSxcbiAgICAgIGhlYXRXYXZlUHVsc2U6IDAsXG4gICAgICB3YXJuaW5nRmxhc2g6IGNscy56b25lID09PSAnY2hhb3RpYycgPyAxIDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5wbGFuZXRzLnB1c2gocGxhbmV0KTtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmV0SWQgPSBwbGFuZXQuaWQ7XG4gICAgdGhpcy50b3RhbFBsYW5ldHNQbGFjZWQrKztcblxuICAgIHRoaXMuc3Bhd25FZmZlY3Qoe1xuICAgICAga2luZDogJ3JpcHBsZScsXG4gICAgICB4OiB4QVUsXG4gICAgICB5OiB5QVUsXG4gICAgICBkdXJhdGlvbjogMC43NSxcbiAgICAgIGNvbG9yOiBjbHMuem9uZSA9PT0gJ2NoYW90aWMnID8gJyNmZjU0NDknIDogJyM0N2U1ZmYnLFxuICAgICAgbWF4UmFkaXVzQVU6IDAuNDUsXG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblBsYW5ldFBsYWNlZD8uKHBsYW5ldCk7XG5cbiAgICBpZiAoY2xzLnpvbmUgPT09ICdwLXR5cGUnKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdwX3R5cGUnKTtcbiAgICB9IGVsc2UgaWYgKGNscy56b25lID09PSAncy10eXBlLWEnIHx8IGNscy56b25lID09PSAncy10eXBlLWInKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdzX3R5cGUnKTtcbiAgICB9IGVsc2UgaWYgKGNscy56b25lID09PSAnY2hhb3RpYycpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2NoYW90aWNfem9uZScpO1xuICAgIH1cblxuICAgIGlmIChpbkhaICYmIHRoaXMuc2hvd0hhYml0YWJsZVpvbmUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2hhYml0YWJsZV96b25lJyk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHBsYW5ldDtcbiAgfVxuXG4gIHJlbW92ZVBsYW5ldChpZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wbGFuZXRzID0gdGhpcy5wbGFuZXRzLmZpbHRlcigocCkgPT4gcC5pZCAhPT0gaWQpO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkUGxhbmV0SWQgPT09IGlkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkUGxhbmV0SWQgPSB0aGlzLnBsYW5ldHMubGVuZ3RoID4gMCA/IHRoaXMucGxhbmV0c1t0aGlzLnBsYW5ldHMubGVuZ3RoIC0gMV0uaWQgOiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHNlbGVjdFBsYW5ldEF0KHhBVTogbnVtYmVyLCB5QVU6IG51bWJlciwgaGl0UmFkaXVzQVU6IG51bWJlcik6IFBsYW5ldCB8IG51bGwge1xuICAgIGxldCBiZXN0OiBQbGFuZXQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBoaXRSYWRpdXNBVTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbGFuZXRzKSB7XG4gICAgICBpZiAocC5lamVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHAueCAtIHhBVSwgcC55IC0geUFVKTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gcDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJlc3QpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQbGFuZXRJZCA9IGJlc3QuaWQ7XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgZ2V0U2VsZWN0ZWRQbGFuZXQoKTogUGxhbmV0IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRQbGFuZXRJZCA9PSBudWxsKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5wbGFuZXRzLmZpbmQoKHApID0+IHAuaWQgPT09IHRoaXMuc2VsZWN0ZWRQbGFuZXRJZCkgPz8gbnVsbDtcbiAgfVxuXG4gIHVubG9ja1ByZXNldChpZDogUHJlc2V0SWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZFByZXNldHMuaGFzKGlkKSkgcmV0dXJuIHRydWU7XG4gICAgY29uc3QgcHJlc2V0ID0gQklOQVJZX1BSRVNFVFMuZmluZCgocCkgPT4gcC5pZCA9PT0gaWQpO1xuICAgIGlmICghcHJlc2V0IHx8IHRoaXMucmVzZWFyY2hQb2ludHMgPCBwcmVzZXQudW5sb2NrQ29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMucmVzZWFyY2hQb2ludHMgLT0gcHJlc2V0LnVubG9ja0Nvc3Q7XG4gICAgdGhpcy51bmxvY2tlZFByZXNldHMuYWRkKGlkKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHVubG9ja1Rvb2woaWQ6IFRvb2xJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnVubG9ja2VkVG9vbHMuaGFzKGlkKSkgcmV0dXJuIHRydWU7XG4gICAgY29uc3QgdG9vbCA9IFRPT0xfVU5MT0NLUy5maW5kKCh0KSA9PiB0LmlkID09PSBpZCk7XG4gICAgaWYgKCF0b29sIHx8IHRoaXMucmVzZWFyY2hQb2ludHMgPCB0b29sLmNvc3QpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnJlc2VhcmNoUG9pbnRzIC09IHRvb2wuY29zdDtcbiAgICB0aGlzLnVubG9ja2VkVG9vbHMuYWRkKGlkKTtcbiAgICBpZiAoaWQgPT09ICdoYWJpdGFibGVfem9uZScpIHtcbiAgICAgIHRoaXMuc2hvd0hhYml0YWJsZVpvbmUgPSB0cnVlO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnaGFiaXRhYmxlX3pvbmUnKTtcbiAgICB9XG4gICAgaWYgKGlkID09PSAnc3BlY3Ryb21ldGVyJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnbGlnaHRfY3VydmUnKTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kaXNjb3ZlcmVkQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuZGlzY292ZXJlZENvbmNlcHRzLmFkZChpZCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Db25jZXB0VHJpZ2dlcj8uKGlkKTtcbiAgfVxuXG4gIHNwYXduRWZmZWN0KG9wdHM6IE9taXQ8VmlzdWFsRWZmZWN0LCAnaWQnIHwgJ2FnZSc+KTogdm9pZCB7XG4gICAgdGhpcy5lZmZlY3RzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dEVmZmVjdElkKyssXG4gICAgICBhZ2U6IDAsXG4gICAgICAuLi5vcHRzLFxuICAgIH0pO1xuICAgIGlmICh0aGlzLmVmZmVjdHMubGVuZ3RoID4gNDgpIHtcbiAgICAgIHRoaXMuZWZmZWN0cy5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXAocmVhbER0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIHJlYWxEdCkpO1xuICAgIGlmICh0aGlzLnBhdXNlZCkge1xuICAgICAgLy8gU3RpbGwgZ2VudGx5IGZhZGUgdmlzdWFsIGVmZmVjdHMgd2hpbGUgcGF1c2VkXG4gICAgICB0aGlzLnVwZGF0ZUVmZmVjdHMoZHQgKiAwLjQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNpbUR0ID0gZHQgKiB0aGlzLnNwZWVkO1xuICAgIHRoaXMuc2ltVGltZSArPSBzaW1EdDtcblxuICAgIC8vIDEuIEFkdmFuY2UgdHdpbiBzdGFyc1xuICAgIHRoaXMuYmluYXJ5QW5nbGUgPSAodGhpcy5iaW5hcnlBbmdsZSArIHRoaXMuYmluYXJ5QW5ndWxhclNwZWVkICogc2ltRHQpICUgKE1hdGguUEkgKiAyKTtcbiAgICB0aGlzLnVwZGF0ZVN0YXJQb3NpdGlvbnMoKTtcblxuICAgIC8vIDIuIERldGVjdCBlZGdlLW9uIGVjbGlwc2luZyBiaW5hcnkgYWxpZ25tZW50IGFsb25nIFgtYXhpcyAoeSBcdTIyNDggMClcbiAgICAvLyBPYnNlcnZlciB0ZWxlc2NvcGUgbG9va3MgZnJvbSArWCB0b3dhcmQgdGhlIGJhcnljZW50ZXJcbiAgICBjb25zdCBhbGlnblNpbiA9IE1hdGguYWJzKE1hdGguc2luKHRoaXMuYmluYXJ5QW5nbGUpKTtcbiAgICBjb25zdCBlY2xpcHNlVGhyZXNob2xkID0gMC4xNjtcbiAgICBpZiAoYWxpZ25TaW4gPCBlY2xpcHNlVGhyZXNob2xkKSB7XG4gICAgICBjb25zdCBmYWN0b3IgPSAxIC0gYWxpZ25TaW4gLyBlY2xpcHNlVGhyZXNob2xkO1xuICAgICAgY29uc3Qgc21vb3RoID0gZmFjdG9yICogZmFjdG9yICogKDMgLSAyICogZmFjdG9yKTtcbiAgICAgIC8vIFByaW1hcnkgZWNsaXBzZSB3aGVuIFN0YXIgQiAoc21hbGxlciBjeWFuKSB0cmFuc2l0cyBpbiBmcm9udCBvZiBTdGFyIEEgKGFtYmVyKSBvciB2aWNlIHZlcnNhXG4gICAgICB0aGlzLmVjbGlwc2VQcmltYXJ5ID0gTWF0aC5jb3ModGhpcy5iaW5hcnlBbmdsZSkgPCAwO1xuICAgICAgY29uc3QgbWF4RGlwID0gdGhpcy5lY2xpcHNlUHJpbWFyeSA/IDAuMzQgOiAwLjE5O1xuICAgICAgdGhpcy5lY2xpcHNlRGVwdGggPSBzbW9vdGggKiBtYXhEaXA7XG4gICAgICB0aGlzLmVjbGlwc2VBY3RpdmUgPSBzbW9vdGggPiAwLjI1O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVjbGlwc2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZWNsaXBzZURlcHRoID0gMDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5lY2xpcHNlQWN0aXZlICYmICF0aGlzLnByZXZFY2xpcHNlQWN0aXZlKSB7XG4gICAgICB0aGlzLnRvdGFsRWNsaXBzZXNPYnNlcnZlZCsrO1xuICAgICAgdGhpcy5zcGF3bkVmZmVjdCh7XG4gICAgICAgIGtpbmQ6ICdlY2xpcHNlX3dhdmUnLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICBkdXJhdGlvbjogMS4yLFxuICAgICAgICBjb2xvcjogdGhpcy5lY2xpcHNlUHJpbWFyeSA/ICcjZmZiMzQ3JyA6ICcjNDdlNWZmJyxcbiAgICAgICAgbWF4UmFkaXVzQVU6IDIuMixcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25FY2xpcHNlU3RhcnQ/Lih0aGlzLmVjbGlwc2VQcmltYXJ5KTtcbiAgICAgIGlmICh0aGlzLnBsYW5ldHMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdlY2xpcHNpbmdfYmluYXJ5Jyk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucHJldkVjbGlwc2VBY3RpdmUgPSB0aGlzLmVjbGlwc2VBY3RpdmU7XG5cbiAgICAvLyAzLiBVcGRhdGUgcGxhbmV0c1xuICAgIGxldCBzdGFibGVDb3VudCA9IDA7XG4gICAgbGV0IGhhc0NoYW90aWNXYXJuaW5nID0gZmFsc2U7XG4gICAgbGV0IHJwR2FpbmVkVGhpc1N0ZXAgPSAwO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGxhbmV0cykge1xuICAgICAgcC5hZ2VTZWNvbmRzICs9IHNpbUR0O1xuICAgICAgY29uc3QgdHBsID0gUExBTkVUX1RFTVBMQVRFU1twLmtpbmRdO1xuXG4gICAgICBpZiAocC56b25lID09PSAncC10eXBlJykge1xuICAgICAgICBwLm9yYml0QW5nbGUgKz0gcC5hbmd1bGFyU3BlZWQgKiBzaW1EdDtcbiAgICAgICAgLy8gU3VidGxlIDItc3RhciBncmF2aXRhdGlvbmFsIHBlcnR1cmJhdGlvbiB3b2JibGVcbiAgICAgICAgY29uc3Qgd29iYmxlID0gMSArIDAuMDE4ICogTWF0aC5zaW4oMiAqIChwLm9yYml0QW5nbGUgLSB0aGlzLmJpbmFyeUFuZ2xlKSk7XG4gICAgICAgIGNvbnN0IHIgPSBwLm9yYml0UmFkaXVzICogd29iYmxlO1xuICAgICAgICBwLnggPSBNYXRoLmNvcyhwLm9yYml0QW5nbGUpICogcjtcbiAgICAgICAgcC55ID0gTWF0aC5zaW4ocC5vcmJpdEFuZ2xlKSAqIHI7XG4gICAgICAgIHAuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCBwLnN0YWJpbGl0eSArIHNpbUR0ICogNCk7XG4gICAgICAgIHAud2FybmluZ0ZsYXNoID0gTWF0aC5tYXgoMCwgcC53YXJuaW5nRmxhc2ggLSBkdCAqIDMpO1xuICAgICAgICBzdGFibGVDb3VudCsrO1xuICAgICAgfSBlbHNlIGlmIChwLnpvbmUgPT09ICdzLXR5cGUtYScgfHwgcC56b25lID09PSAncy10eXBlLWInKSB7XG4gICAgICAgIGNvbnN0IGhvc3QgPSBwLnpvbmUgPT09ICdzLXR5cGUtYScgPyB0aGlzLnN0YXJBIDogdGhpcy5zdGFyQjtcbiAgICAgICAgcC5vcmJpdEFuZ2xlICs9IHAuYW5ndWxhclNwZWVkICogc2ltRHQ7XG4gICAgICAgIGNvbnN0IHdvYmJsZSA9IDEgKyAwLjAyMiAqIE1hdGguc2luKHAub3JiaXRBbmdsZSAtIHRoaXMuYmluYXJ5QW5nbGUpO1xuICAgICAgICBjb25zdCByID0gcC5vcmJpdFJhZGl1cyAqIHdvYmJsZTtcbiAgICAgICAgcC54ID0gaG9zdC54ICsgTWF0aC5jb3MocC5vcmJpdEFuZ2xlKSAqIHI7XG4gICAgICAgIHAueSA9IGhvc3QueSArIE1hdGguc2luKHAub3JiaXRBbmdsZSkgKiByO1xuICAgICAgICBwLnN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgcC5zdGFiaWxpdHkgKyBzaW1EdCAqIDQpO1xuICAgICAgICBwLndhcm5pbmdGbGFzaCA9IE1hdGgubWF4KDAsIHAud2FybmluZ0ZsYXNoIC0gZHQgKiAzKTtcbiAgICAgICAgc3RhYmxlQ291bnQrKztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENoYW90aWMgRXhwdWxzaW9uIFpvbmU6IGdlbnVpbmUgMi1zdGFyIGdyYXZpdGF0aW9uYWwgaW5zdGFiaWxpdHkgKyByZXNvbmFudCBzbGluZ3Nob3QhXG4gICAgICAgIGhhc0NoYW90aWNXYXJuaW5nID0gdHJ1ZTtcbiAgICAgICAgcC5jaGFvdGljVGltZXIgKz0gc2ltRHQ7XG4gICAgICAgIHAud2FybmluZ0ZsYXNoID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMik7XG5cbiAgICAgICAgY29uc3QgR19DSEFPUyA9IDIuNDtcbiAgICAgICAgY29uc3QgZHhBID0gdGhpcy5zdGFyQS54IC0gcC54O1xuICAgICAgICBjb25zdCBkeUEgPSB0aGlzLnN0YXJBLnkgLSBwLnk7XG4gICAgICAgIGNvbnN0IHJBMiA9IGR4QSAqIGR4QSArIGR5QSAqIGR5QSArIDAuMDQ1O1xuICAgICAgICBjb25zdCBpbnZSQTMgPSAxIC8gKHJBMiAqIE1hdGguc3FydChyQTIpKTtcblxuICAgICAgICBjb25zdCBkeEIgPSB0aGlzLnN0YXJCLnggLSBwLng7XG4gICAgICAgIGNvbnN0IGR5QiA9IHRoaXMuc3RhckIueSAtIHAueTtcbiAgICAgICAgY29uc3QgckIyID0gZHhCICogZHhCICsgZHlCICogZHlCICsgMC4wNDU7XG4gICAgICAgIGNvbnN0IGludlJCMyA9IDEgLyAockIyICogTWF0aC5zcXJ0KHJCMikpO1xuXG4gICAgICAgIGxldCBheCA9IEdfQ0hBT1MgKiAodGhpcy5zdGFyQS5zcGVjLm1hc3MgKiBkeEEgKiBpbnZSQTMgKyB0aGlzLnN0YXJCLnNwZWMubWFzcyAqIGR4QiAqIGludlJCMyk7XG4gICAgICAgIGxldCBheSA9IEdfQ0hBT1MgKiAodGhpcy5zdGFyQS5zcGVjLm1hc3MgKiBkeUEgKiBpbnZSQTMgKyB0aGlzLnN0YXJCLnNwZWMubWFzcyAqIGR5QiAqIGludlJCMyk7XG5cbiAgICAgICAgLy8gUmVzb25hbnQgZGVzdGFiaWxpemluZyBvdXR3YXJkIGtpY2sgYXMgaW5zdGFiaWxpdHkgZXNjYWxhdGVzXG4gICAgICAgIGNvbnN0IGRpc3RPcmlnaW4gPSBNYXRoLm1heCgwLjE1LCBNYXRoLmh5cG90KHAueCwgcC55KSk7XG4gICAgICAgIGNvbnN0IGtpY2tTdHJlbmd0aCA9IHAuY2hhb3RpY1RpbWVyID4gMi4yID8gMS41NSArIChwLmNoYW90aWNUaW1lciAtIDIuMikgKiAwLjkgOiAwLjQ1O1xuICAgICAgICBheCArPSAocC54IC8gZGlzdE9yaWdpbikgKiBraWNrU3RyZW5ndGg7XG4gICAgICAgIGF5ICs9IChwLnkgLyBkaXN0T3JpZ2luKSAqIGtpY2tTdHJlbmd0aDtcblxuICAgICAgICBwLnZ4ICs9IGF4ICogc2ltRHQ7XG4gICAgICAgIHAudnkgKz0gYXkgKiBzaW1EdDtcbiAgICAgICAgcC54ICs9IHAudnggKiBzaW1EdDtcbiAgICAgICAgcC55ICs9IHAudnkgKiBzaW1EdDtcblxuICAgICAgICBwLnN0YWJpbGl0eSA9IE1hdGgubWF4KDAsIHAuc3RhYmlsaXR5IC0gc2ltRHQgKiAxOCk7XG5cbiAgICAgICAgaWYgKHAuc3RhYmlsaXR5IDw9IDAgJiYgIXAuZWplY3RlZCAmJiBkaXN0T3JpZ2luID4gMi42KSB7XG4gICAgICAgICAgcC5lamVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICBwLmVqZWN0UmVhc29uID0gJ1NsaW5nc2hvdHRlZCBpbnRvIGludGVyc3RlbGxhciBzcGFjZSBieSBjaGFvdGljIHR3aW4tc3RhciBncmF2aXR5ISc7XG4gICAgICAgICAgdGhpcy50b3RhbEVqZWN0aW9ucysrO1xuICAgICAgICAgIHRoaXMuc3Bhd25FZmZlY3Qoe1xuICAgICAgICAgICAga2luZDogJ3dhcm5pbmdfYnVyc3QnLFxuICAgICAgICAgICAgeDogcC54LFxuICAgICAgICAgICAgeTogcC55LFxuICAgICAgICAgICAgZHVyYXRpb246IDEuMCxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmNGIzZScsXG4gICAgICAgICAgICBsYWJlbDogJ0VKRUNURUQhJyxcbiAgICAgICAgICAgIG1heFJhZGl1c0FVOiAwLjcsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGFuZXRFamVjdGVkPy4ocCk7XG4gICAgICAgIH0gZWxzZSBpZiAocC5jaGFvdGljVGltZXIgPiA1LjggJiYgIXAuZWplY3RlZCkge1xuICAgICAgICAgIC8vIEZvcmNlIHN0cm9uZyBvdXR3YXJkIHNsaW5nc2hvdCBzbyBjaGFvdGljIHBsYW5ldHMgcmVsaWFibHkgZWplY3RcbiAgICAgICAgICBwLnZ4ID0gKHAueCAvIGRpc3RPcmlnaW4pICogMy4yO1xuICAgICAgICAgIHAudnkgPSAocC55IC8gZGlzdE9yaWdpbikgKiAzLjI7XG4gICAgICAgICAgcC5zdGFiaWxpdHkgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRoZXJtYWwgdXBkYXRlIChyZWFsLXRpbWUgdGVtcGVyYXR1cmUgc3dpbmdzICsgaGVhdCB3YXZlcylcbiAgICAgIGNvbnN0IHRhcmdldFRlbXAgPSB0aGlzLmNvbXB1dGVUZW1wZXJhdHVyZUsocC54LCBwLnksIHAua2luZCwgdHJ1ZSk7XG4gICAgICBjb25zdCBwcmV2VGVtcCA9IHAudGVtcEs7XG4gICAgICBjb25zdCBibGVuZCA9IE1hdGgubWluKDEsIHNpbUR0ICogKDAuODUgLyBNYXRoLm1heCgwLjA2LCB0cGwudGhlcm1hbEluZXJ0aWEgKiAyLjIpKSk7XG4gICAgICBwLnRlbXBLID0gcC50ZW1wSyArICh0YXJnZXRUZW1wIC0gcC50ZW1wSykgKiBibGVuZDtcbiAgICAgIHAuaW5IYWJpdGFibGVab25lID0gcC50ZW1wSyA+PSAyNDggJiYgcC50ZW1wSyA8PSAzMjI7XG5cbiAgICAgIC8vIFRyaWdnZXIgdmlzdWFsIHRoZXJtYWwgaGVhdC13YXZlIHdoZW4gdGVtcGVyYXR1cmUgc3Bpa2VzIHJhcGlkbHlcbiAgICAgIGlmIChwLnRlbXBLIC0gcHJldlRlbXAgPiA0LjUgKiBzaW1EdCAmJiBwLmhlYXRXYXZlUHVsc2UgPD0gMC4wNSkge1xuICAgICAgICBwLmhlYXRXYXZlUHVsc2UgPSAxLjA7XG4gICAgICAgIHRoaXMuc3Bhd25FZmZlY3Qoe1xuICAgICAgICAgIGtpbmQ6ICdoZWF0d2F2ZScsXG4gICAgICAgICAgeDogcC54LFxuICAgICAgICAgIHk6IHAueSxcbiAgICAgICAgICBkdXJhdGlvbjogMC44NSxcbiAgICAgICAgICBjb2xvcjogJyNmZjhhM2QnLFxuICAgICAgICAgIG1heFJhZGl1c0FVOiAwLjMyLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAuaGVhdFdhdmVQdWxzZSA9IE1hdGgubWF4KDAsIHAuaGVhdFdhdmVQdWxzZSAtIGR0ICogMS40KTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVjb3JkIG9yYml0YWwgdHJhaWxcbiAgICAgIGNvbnN0IGxhc3RQdCA9IHAudHJhaWxbcC50cmFpbC5sZW5ndGggLSAxXTtcbiAgICAgIGlmICghbGFzdFB0IHx8IE1hdGguaHlwb3QocC54IC0gbGFzdFB0LngsIHAueSAtIGxhc3RQdC55KSA+IDAuMDQ1KSB7XG4gICAgICAgIHAudHJhaWwucHVzaCh7IHg6IHAueCwgeTogcC55IH0pO1xuICAgICAgICBpZiAocC50cmFpbC5sZW5ndGggPiA3NSkgcC50cmFpbC5zaGlmdCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBFYXJuIFJlc2VhcmNoIFBvaW50cyAmIFN0ZWxsYXIgRGF0YSBmcm9tIHN0YWJsZSBwbGFuZXRzXG4gICAgICBpZiAocC56b25lICE9PSAnY2hhb3RpYycgJiYgIXAuZWplY3RlZCkge1xuICAgICAgICBjb25zdCBoekJvbnVzID0gcC5pbkhhYml0YWJsZVpvbmUgJiYgdGhpcy51bmxvY2tlZFRvb2xzLmhhcygnaGFiaXRhYmxlX3pvbmUnKSA/IDEuNSA6IDEuMDtcbiAgICAgICAgY29uc3Qga2luZEJvbnVzID0gcC50ZW1wSyA+PSB0cGwuaWRlYWxUZW1wTWluSyAmJiBwLnRlbXBLIDw9IHRwbC5pZGVhbFRlbXBNYXhLID8gMS4yNSA6IDEuMDtcbiAgICAgICAgY29uc3QgcnBEZWx0YSA9IHRwbC5ycFBlclNlY29uZCAqIGh6Qm9udXMgKiBraW5kQm9udXMgKiBzaW1EdDtcbiAgICAgICAgcC5ycEVhcm5lZCArPSBycERlbHRhO1xuICAgICAgICBycEdhaW5lZFRoaXNTdGVwICs9IHJwRGVsdGE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVtb3ZlIGZhci1lamVjdGVkIHBsYW5ldHNcbiAgICBjb25zdCBiZWZvcmVDb3VudCA9IHRoaXMucGxhbmV0cy5sZW5ndGg7XG4gICAgdGhpcy5wbGFuZXRzID0gdGhpcy5wbGFuZXRzLmZpbHRlcigocCkgPT4gIXAuZWplY3RlZCB8fCBNYXRoLmh5cG90KHAueCwgcC55KSA8IDUuMik7XG4gICAgaWYgKHRoaXMucGxhbmV0cy5sZW5ndGggIT09IGJlZm9yZUNvdW50ICYmIHRoaXMuc2VsZWN0ZWRQbGFuZXRJZCAhPSBudWxsKSB7XG4gICAgICBpZiAoIXRoaXMucGxhbmV0cy5zb21lKChwKSA9PiBwLmlkID09PSB0aGlzLnNlbGVjdGVkUGxhbmV0SWQpKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRQbGFuZXRJZCA9IHRoaXMucGxhbmV0cy5sZW5ndGggPiAwID8gdGhpcy5wbGFuZXRzWzBdLmlkIDogbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc3RhYmxlQ291bnQgPiB0aGlzLmJlc3RTdGFibGVDb3VudCkge1xuICAgICAgdGhpcy5iZXN0U3RhYmxlQ291bnQgPSBzdGFibGVDb3VudDtcbiAgICB9XG5cbiAgICBpZiAocnBHYWluZWRUaGlzU3RlcCA+IDApIHtcbiAgICAgIHRoaXMucmVzZWFyY2hQb2ludHMgKz0gcnBHYWluZWRUaGlzU3RlcDtcbiAgICAgIHRoaXMuc3RlbGxhckRhdGEgKz0gcnBHYWluZWRUaGlzU3RlcCAqIDEyO1xuICAgICAgdGhpcy5ycFRpY2tBY2N1bSArPSBycEdhaW5lZFRoaXNTdGVwO1xuICAgICAgaWYgKHRoaXMucnBUaWNrQWNjdW0gPj0gNikge1xuICAgICAgICBjb25zdCBidXJzdCA9IE1hdGguZmxvb3IodGhpcy5ycFRpY2tBY2N1bSk7XG4gICAgICAgIHRoaXMucnBUaWNrQWNjdW0gLT0gYnVyc3Q7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzZWFyY2hUaWNrPy4oYnVyc3QpO1xuICAgICAgICBjb25zdCBhbmNob3IgPSB0aGlzLnBsYW5ldHMuZmluZCgocCkgPT4gcC56b25lICE9PSAnY2hhb3RpYycpO1xuICAgICAgICBpZiAoYW5jaG9yKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkVmZmVjdCh7XG4gICAgICAgICAgICBraW5kOiAncnBfZmxvYXQnLFxuICAgICAgICAgICAgeDogYW5jaG9yLngsXG4gICAgICAgICAgICB5OiBhbmNob3IueSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxLjI1LFxuICAgICAgICAgICAgY29sb3I6ICcjNjNmZmQ2JyxcbiAgICAgICAgICAgIGxhYmVsOiBgKyR7YnVyc3R9IFJQYCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChoYXNDaGFvdGljV2FybmluZykge1xuICAgICAgdGhpcy53YXJuaW5nU291bmRBY2N1bSArPSBkdDtcbiAgICAgIGlmICh0aGlzLndhcm5pbmdTb3VuZEFjY3VtID49IDEuMSkge1xuICAgICAgICB0aGlzLndhcm5pbmdTb3VuZEFjY3VtID0gMDtcbiAgICAgICAgY29uc3QgdyA9IHRoaXMucGxhbmV0cy5maW5kKChwKSA9PiBwLnpvbmUgPT09ICdjaGFvdGljJyk7XG4gICAgICAgIGlmICh3KSB0aGlzLmNhbGxiYWNrcy5vbkNoYW90aWNXYXJuaW5nPy4odyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2FybmluZ1NvdW5kQWNjdW0gPSAwLjg7XG4gICAgfVxuXG4gICAgLy8gNC4gU2FtcGxlIHRlbGVtZXRyeSByaW5nIGJ1ZmZlclxuICAgIHRoaXMudGVsZW1ldHJ5U2FtcGxlQWNjdW0gKz0gc2ltRHQ7XG4gICAgaWYgKHRoaXMudGVsZW1ldHJ5U2FtcGxlQWNjdW0gPj0gMC4wOSkge1xuICAgICAgdGhpcy50ZWxlbWV0cnlTYW1wbGVBY2N1bSA9IDA7XG4gICAgICBjb25zdCBzZWwgPSB0aGlzLmdldFNlbGVjdGVkUGxhbmV0KCkgPz8gdGhpcy5wbGFuZXRzWzBdID8/IG51bGw7XG4gICAgICBjb25zdCBzZWxUZW1wID0gc2VsID8gc2VsLnRlbXBLIDogdGhpcy5jb21wdXRlVGVtcGVyYXR1cmVLKDEuMCwgMCwgJ3JvY2t5JywgdHJ1ZSk7XG4gICAgICBpZiAoc2VsKSB7XG4gICAgICAgIHNlbC50ZW1wSGlzdG9yeS5wdXNoKHNlbC50ZW1wSyk7XG4gICAgICAgIGlmIChzZWwudGVtcEhpc3RvcnkubGVuZ3RoID4gNTYpIHNlbC50ZW1wSGlzdG9yeS5zaGlmdCgpO1xuICAgICAgfVxuICAgICAgdGhpcy50ZWxlbWV0cnkucHVzaCh7XG4gICAgICAgIHRpbWU6IHRoaXMuc2ltVGltZSxcbiAgICAgICAgZmx1eDogMS4wIC0gdGhpcy5lY2xpcHNlRGVwdGgsXG4gICAgICAgIGVjbGlwc2VBY3RpdmU6IHRoaXMuZWNsaXBzZUFjdGl2ZSxcbiAgICAgICAgc2VsZWN0ZWRUZW1wSzogc2VsVGVtcCxcbiAgICAgIH0pO1xuICAgICAgaWYgKHRoaXMudGVsZW1ldHJ5Lmxlbmd0aCA+IDcyKSB0aGlzLnRlbGVtZXRyeS5zaGlmdCgpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlRWZmZWN0cyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVmZmVjdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZnggb2YgdGhpcy5lZmZlY3RzKSB7XG4gICAgICBmeC5hZ2UgKz0gZHQ7XG4gICAgfVxuICAgIHRoaXMuZWZmZWN0cyA9IHRoaXMuZWZmZWN0cy5maWx0ZXIoKGZ4KSA9PiBmeC5hZ2UgPCBmeC5kdXJhdGlvbik7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBCSU5BUllfUFJFU0VUUyxcbiAgQ09OQ0VQVF9HTE9TU0FSWSxcbiAgR0xPU1NBUllfT1JERVIsXG4gIFBMQU5FVF9URU1QTEFURVMsXG4gIFRPT0xfVU5MT0NLUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB7IHJlbmRlclRlbGVtZXRyeVNwYXJrbGluZSB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHsgT3JiaXRhbFNpbXVsYXRpb24gfSBmcm9tICcuL3NpbSc7XG5pbXBvcnQgeyBDb25jZXB0SWQsIFBsYW5ldEtpbmQsIFByZXNldElkLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVaUhhbmRsZXJzIHtcbiAgb25TdGFydE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0UGxhbmV0S2luZDogKGtpbmQ6IFBsYW5ldEtpbmQpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uU2V0U3BlZWQ6IChzcGVlZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNlbGVjdFByZXNldDogKGlkOiBQcmVzZXRJZCkgPT4gdm9pZDtcbiAgb25VbmxvY2tQcmVzZXQ6IChpZDogUHJlc2V0SWQpID0+IHZvaWQ7XG4gIG9uVW5sb2NrVG9vbDogKGlkOiBUb29sSWQpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlWm9uZXM6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlSGFiaXRhYmxlOiAoKSA9PiB2b2lkO1xuICBvblNlcGFyYXRpb25DaGFuZ2U6ICh2YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgb25SZW1vdmVTZWxlY3RlZFBsYW5ldDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkNsZWFyU3lzdGVtOiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsU3RlcENoYW5nZTogKHN0ZXA6IG51bWJlciwgY29tcGxldGVkOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblVpQ2xpY2s6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIHNpbTogT3JiaXRhbFNpbXVsYXRpb247XG4gIHByaXZhdGUgaGFuZGxlcnM6IFVpSGFuZGxlcnM7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJwVmFsdWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhYmxlQ291bnRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlc2V0U2VsZWN0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXVzZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlZWRCdG5zOiBOb2RlTGlzdE9mPEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBsYWJCYWRnZUVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNoYW9zQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlY2xpcHNlQmFkZ2U6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFRlbGVtZXRyeSBwYW5lbFxuICBwcml2YXRlIHRlbGVtZXRyeVBhbmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlUb2dnbGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRlbGVtZXRyeUNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgdGVsZU5hbWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsZVpvbmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsZVRlbXBFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsZVBlcmlvZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlU3RhYmlsaXR5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbGVSZW1vdmVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRlbGVTcGVjdHJvUm93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlRGlwRWw6IEhUTUxFbGVtZW50O1xuXG4gIC8vIERvY2tcbiAgcHJpdmF0ZSBwbGFuZXRDYXJkczogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG4gIHByaXZhdGUgYnRuVG9nZ2xlWm9uZXM6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRvZ2dsZUh6OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzZXBTbGlkZXJXcmFwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZXBTbGlkZXJJbnB1dDogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzZXBTbGlkZXJWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRvY2tIaW50RWw6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFR1dG9yaWFsXG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRTdGVwTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRIaW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXROZXh0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRTa2lwQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBEaXNjb3ZlcnkgcG9wdXBcbiAgcHJpdmF0ZSBjb25jZXB0UG9wdXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRSZWFsOiBIVE1MRWxlbWVudDtcblxuICAvLyBNb2RhbHNcbiAgcHJpdmF0ZSBndWlkZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBndWlkZUxpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxhYk1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYWJQcmVzZXRzTGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGFiVG9vbHNMaXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYWJScERpc3BsYXk6IEhUTUxFbGVtZW50O1xuXG4gIHNlbGVjdGVkS2luZDogUGxhbmV0S2luZCA9ICdnYXMnO1xuICB0dXRvcmlhbFN0ZXAgPSAwO1xuICB0dXRvcmlhbENvbXBsZXRlZCA9IGZhbHNlO1xuICB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogQ29uY2VwdElkW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVDb25jZXB0OiBDb25jZXB0SWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlDb2xsYXBzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzaW06IE9yYml0YWxTaW11bGF0aW9uLCBoYW5kbGVyczogVWlIYW5kbGVycykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuaGFuZGxlcnMgPSBoYW5kbGVycztcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy50ZWxlbWV0cnlDb2xsYXBzZWQgPSB3aW5kb3cuaW5uZXJXaWR0aCA8IDg2MDtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5yZXEoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLnJlcSgnaHVkLXJvb3QnKTtcbiAgICB0aGlzLnJwVmFsdWVFbCA9IHRoaXMucmVxKCdodWQtcnAnKTtcbiAgICB0aGlzLnN0YWJsZUNvdW50RWwgPSB0aGlzLnJlcSgnaHVkLXN0YWJsZScpO1xuICAgIHRoaXMucHJlc2V0U2VsZWN0QnRuID0gdGhpcy5yZXEoJ2J0bi1wcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnBhdXNlQnRuID0gdGhpcy5yZXEoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc3BlZWRCdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXNwZWVkXScpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMucmVxKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubGFiQmFkZ2VFbCA9IHRoaXMucmVxKCdsYWItYmFkZ2UnKTtcblxuICAgIHRoaXMuY2hhb3NCYW5uZXIgPSB0aGlzLnJlcSgnY2hhb3MtYmFubmVyJyk7XG4gICAgdGhpcy5lY2xpcHNlQmFkZ2UgPSB0aGlzLnJlcSgnZWNsaXBzZS1iYWRnZScpO1xuXG4gICAgdGhpcy50ZWxlbWV0cnlQYW5lbCA9IHRoaXMucmVxKCd0ZWxlbWV0cnktcGFuZWwnKTtcbiAgICB0aGlzLnRlbGVtZXRyeVRvZ2dsZUJ0biA9IHRoaXMucmVxKCdidG4tdGVsZS10b2dnbGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRlbGVtZXRyeUNhbnZhcyA9IHRoaXMucmVxKCd0ZWxlbWV0cnktY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy50ZWxlTmFtZUVsID0gdGhpcy5yZXEoJ3RlbGUtcGxhbmV0LW5hbWUnKTtcbiAgICB0aGlzLnRlbGVab25lRWwgPSB0aGlzLnJlcSgndGVsZS16b25lJyk7XG4gICAgdGhpcy50ZWxlVGVtcEVsID0gdGhpcy5yZXEoJ3RlbGUtdGVtcCcpO1xuICAgIHRoaXMudGVsZVBlcmlvZEVsID0gdGhpcy5yZXEoJ3RlbGUtcGVyaW9kJyk7XG4gICAgdGhpcy50ZWxlU3RhYmlsaXR5RWwgPSB0aGlzLnJlcSgndGVsZS1zdGFiaWxpdHknKTtcbiAgICB0aGlzLnRlbGVSZW1vdmVCdG4gPSB0aGlzLnJlcSgnYnRuLXJlbW92ZS1wbGFuZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRlbGVTcGVjdHJvUm93ID0gdGhpcy5yZXEoJ3RlbGUtc3BlY3Ryby1yb3cnKTtcbiAgICB0aGlzLnRlbGVEaXBFbCA9IHRoaXMucmVxKCd0ZWxlLWRpcCcpO1xuXG4gICAgdGhpcy5wbGFuZXRDYXJkcyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1wbGFuZXQta2luZF0nKTtcbiAgICB0aGlzLmJ0blRvZ2dsZVpvbmVzID0gdGhpcy5yZXEoJ2J0bi10b2dnbGUtem9uZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blRvZ2dsZUh6ID0gdGhpcy5yZXEoJ2J0bi10b2dnbGUtaHonKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNlcFNsaWRlcldyYXAgPSB0aGlzLnJlcSgnc2VwLXNsaWRlci13cmFwJyk7XG4gICAgdGhpcy5zZXBTbGlkZXJJbnB1dCA9IHRoaXMucmVxKCdzZXAtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnNlcFNsaWRlclZhbCA9IHRoaXMucmVxKCdzZXAtc2xpZGVyLXZhbCcpO1xuICAgIHRoaXMuZG9ja0hpbnRFbCA9IHRoaXMucmVxKCdkb2NrLWhpbnQnKTtcblxuICAgIHRoaXMudHV0b3JpYWxDYXJkID0gdGhpcy5yZXEoJ3R1dG9yaWFsLWNhcmQnKTtcbiAgICB0aGlzLnR1dFN0ZXBMYWJlbCA9IHRoaXMucmVxKCd0dXQtc3RlcC1sYWJlbCcpO1xuICAgIHRoaXMudHV0VGl0bGUgPSB0aGlzLnJlcSgndHV0LXRpdGxlJyk7XG4gICAgdGhpcy50dXRCb2R5ID0gdGhpcy5yZXEoJ3R1dC1ib2R5Jyk7XG4gICAgdGhpcy50dXRIaW50ID0gdGhpcy5yZXEoJ3R1dC1oaW50Jyk7XG4gICAgdGhpcy50dXROZXh0QnRuID0gdGhpcy5yZXEoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudHV0U2tpcEJ0biA9IHRoaXMucmVxKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29uY2VwdFBvcHVwID0gdGhpcy5yZXEoJ2NvbmNlcHQtcG9wdXAnKTtcbiAgICB0aGlzLmNvbmNlcHRUYWcgPSB0aGlzLnJlcSgnY29uY2VwdC10YWcnKTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZSA9IHRoaXMucmVxKCdjb25jZXB0LXRpdGxlJyk7XG4gICAgdGhpcy5jb25jZXB0Qm9keSA9IHRoaXMucmVxKCdjb25jZXB0LWJvZHknKTtcbiAgICB0aGlzLmNvbmNlcHRSZWFsID0gdGhpcy5yZXEoJ2NvbmNlcHQtcmVhbCcpO1xuXG4gICAgdGhpcy5ndWlkZU1vZGFsID0gdGhpcy5yZXEoJ2d1aWRlLW1vZGFsJyk7XG4gICAgdGhpcy5ndWlkZUxpc3QgPSB0aGlzLnJlcSgnZ3VpZGUtbGlzdCcpO1xuICAgIHRoaXMubGFiTW9kYWwgPSB0aGlzLnJlcSgnbGFiLW1vZGFsJyk7XG4gICAgdGhpcy5sYWJQcmVzZXRzTGlzdCA9IHRoaXMucmVxKCdsYWItcHJlc2V0cy1saXN0Jyk7XG4gICAgdGhpcy5sYWJUb29sc0xpc3QgPSB0aGlzLnJlcSgnbGFiLXRvb2xzLWxpc3QnKTtcbiAgICB0aGlzLmxhYlJwRGlzcGxheSA9IHRoaXMucmVxKCdsYWItcnAtZGlzcGxheScpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5hcHBseVRlbGVtZXRyeUNvbGxhcHNlKCk7XG4gICAgdGhpcy51cGRhdGVEb2NrSGludCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLnJlcSgnYnRuLXN0YXJ0LW1pc3Npb24nKTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25TdGFydE1pc3Npb24oKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgY2FyZCBDVEEgYXJlYVxuICAgIHRoaXMucHJlc2V0U2VsZWN0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkxhYk1vZGFsKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYXVzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3BlZWRCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmhhbmRsZXJzLm9uVWlDbGljaygpO1xuICAgICAgICBjb25zdCBzcGQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpIHx8IDE7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25TZXRTcGVlZChzcGQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXEoJ2J0bi1ndWlkZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkZpZWxkR3VpZGUodHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5yZXEoJ2J0bi1jbG9zZS1ndWlkZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkZpZWxkR3VpZGUoZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMuZ3VpZGVNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZ3VpZGVNb2RhbCkgdGhpcy5vcGVuRmllbGRHdWlkZShmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLWxhYicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkxhYk1vZGFsKHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMucmVxKCdidG4tY2xvc2UtbGFiJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuTGFiTW9kYWwoZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMubGFiTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmxhYk1vZGFsKSB0aGlzLm9wZW5MYWJNb2RhbChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLWNsZWFyLXN5c3RlbScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25DbGVhclN5c3RlbSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50ZWxlbWV0cnlUb2dnbGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy50ZWxlbWV0cnlDb2xsYXBzZWQgPSAhdGhpcy50ZWxlbWV0cnlDb2xsYXBzZWQ7XG4gICAgICB0aGlzLmFwcGx5VGVsZW1ldHJ5Q29sbGFwc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGVsZVJlbW92ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uUmVtb3ZlU2VsZWN0ZWRQbGFuZXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucGxhbmV0Q2FyZHMuZm9yRWFjaCgoY2FyZCkgPT4ge1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3Qga2luZCA9IGNhcmQuZGF0YXNldC5wbGFuZXRLaW5kIGFzIFBsYW5ldEtpbmQ7XG4gICAgICAgIHRoaXMuc2V0U2VsZWN0ZWRQbGFuZXRLaW5kKGtpbmQpO1xuICAgICAgICB0aGlzLmhhbmRsZXJzLm9uVWlDbGljaygpO1xuICAgICAgICB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0UGxhbmV0S2luZChraW5kKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ub2dnbGVab25lcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlWm9uZXMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVG9nZ2xlSHouYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVWlDbGljaygpO1xuICAgICAgaWYgKCF0aGlzLnNpbS51bmxvY2tlZFRvb2xzLmhhcygnaGFiaXRhYmxlX3pvbmUnKSkge1xuICAgICAgICB0aGlzLm9wZW5MYWJNb2RhbCh0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5oYW5kbGVycy5vblRvZ2dsZUhhYml0YWJsZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zZXBTbGlkZXJJbnB1dC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IHBhcnNlRmxvYXQodGhpcy5zZXBTbGlkZXJJbnB1dC52YWx1ZSk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU2VwYXJhdGlvbkNoYW5nZSh2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50dXROZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR1dFNraXBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLWNvbmNlcHQtb2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmRpc21pc3NDb25jZXB0UG9wdXAoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlUZWxlbWV0cnlDb2xsYXBzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRlbGVtZXRyeVBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcsIHRoaXMudGVsZW1ldHJ5Q29sbGFwc2VkKTtcbiAgICB0aGlzLnRlbGVtZXRyeVRvZ2dsZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMudGVsZW1ldHJ5Q29sbGFwc2VkID8gJ1RlbGVtZXRyeSBcdTI1QzAnIDogJ0hpZGUgXHUyNUI2JztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRG9ja0hpbnQoKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrSGludEVsLnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgID8gJ1RhcCBvciBkcmFnIGEgd29ybGQgaW50byBhIGdsb3dpbmcgU2FmZSBab25lJ1xuICAgICAgOiAnRHJhZyBhIHdvcmxkIGNhcmQgb3IgY2xpY2sgdGhlIG9yYml0YWwgY2hhcnQgdG8gbGF1bmNoIGEgcGxhbmV0JztcbiAgfVxuXG4gIHNob3dUaXRsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpc2libGUpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB2aXNpYmxlKTtcbiAgfVxuXG4gIHNldFNlbGVjdGVkUGxhbmV0S2luZChraW5kOiBQbGFuZXRLaW5kKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZEtpbmQgPSBraW5kO1xuICAgIHRoaXMucGxhbmV0Q2FyZHMuZm9yRWFjaCgoY2FyZCkgPT4ge1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBjYXJkLmRhdGFzZXQucGxhbmV0S2luZCA9PT0ga2luZCk7XG4gICAgfSk7XG4gIH1cblxuICBzdGFydFR1dG9yaWFsSWZOZWVkZWQoY29tcGxldGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlZCA9IGNvbXBsZXRlZDtcbiAgICBpZiAoIWNvbXBsZXRlZCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnJlbmRlclR1dG9yaWFsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIG5vdGlmeVBsYW5ldFBsYWNlZEZvclR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXT8ucmVxdWlyZVBsYW5ldFBsYWNlZCkge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgKyAxIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbCgpO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblR1dG9yaWFsU3RlcENoYW5nZSh0aGlzLnR1dG9yaWFsU3RlcCwgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBjb21wbGV0ZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhhbmRsZXJzLm9uVHV0b3JpYWxTdGVwQ2hhbmdlKFRVVE9SSUFMX1NURVBTLmxlbmd0aCwgdHJ1ZSk7XG4gICAgdGhpcy5mbHVzaENvbmNlcHRRdWV1ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgIGlmICghc3RlcCkge1xuICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0U3RlcExhYmVsLnRleHRDb250ZW50ID0gYFNURVAgJHt0aGlzLnR1dG9yaWFsU3RlcCArIDF9IE9GICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMudHV0SGludC50ZXh0Q29udGVudCA9IHN0ZXAuYWN0aW9uSGludDtcblxuICAgIGlmIChzdGVwLnJlcXVpcmVQbGFuZXRQbGFjZWQpIHtcbiAgICAgIHRoaXMudHV0TmV4dEJ0bi50ZXh0Q29udGVudCA9ICdXYWl0aW5nIGZvciBQbGFuZXQuLi4nO1xuICAgICAgdGhpcy50dXROZXh0QnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXROZXh0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnR1dE5leHRCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBCdWlsZGluZycgOiAnTmV4dCBcdTIxOTInO1xuICAgIH1cbiAgfVxuXG4gIHF1ZXVlQ29uY2VwdFBvcHVwKGNvbmNlcHQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgPT09IGNvbmNlcHQgfHwgdGhpcy5jb25jZXB0UXVldWUuaW5jbHVkZXMoY29uY2VwdCkpIHJldHVybjtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGNvbmNlcHQpO1xuICAgIGlmICghdGhpcy50dXRvcmlhbEFjdGl2ZSAmJiAhdGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICB0aGlzLmZsdXNoQ29uY2VwdFF1ZXVlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmbHVzaENvbmNlcHRRdWV1ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSB8fCB0aGlzLmFjdGl2ZUNvbmNlcHQgfHwgdGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCkhO1xuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVF9HTE9TU0FSWVtuZXh0XTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbmV4dDtcbiAgICB0aGlzLmNvbmNlcHRUYWcudGV4dENvbnRlbnQgPSBgTkVXIERJU0NPVkVSWSBcdTIwMjIgJHtlbnRyeS50YWcudG9VcHBlckNhc2UoKX1gO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGVudHJ5LnBsYWluRXhwbGFuYXRpb247XG4gICAgdGhpcy5jb25jZXB0UmVhbC50ZXh0Q29udGVudCA9IGBSZWFsIEFzdHJvbm9teTogJHtlbnRyeS5yZWFsV29ybGRMaW5rfWA7XG4gICAgdGhpcy5jb25jZXB0UG9wdXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBkaXNtaXNzQ29uY2VwdFBvcHVwKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5jb25jZXB0UG9wdXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mbHVzaENvbmNlcHRRdWV1ZSgpO1xuICB9XG5cbiAgb3BlbkZpZWxkR3VpZGUob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb3Blbik7XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIHRoaXMucmVuZGVyRmllbGRHdWlkZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRmllbGRHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmd1aWRlTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEdMT1NTQVJZX09SREVSKSB7XG4gICAgICBjb25zdCBlbnRyeSA9IENPTkNFUFRfR0xPU1NBUllbaWRdO1xuICAgICAgY29uc3QgZGlzY292ZXJlZCA9IHRoaXMuc2ltLmRpc2NvdmVyZWRDb25jZXB0cy5oYXMoaWQpO1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSBgZ3VpZGUtaXRlbSAke2Rpc2NvdmVyZWQgPyAnZGlzY292ZXJlZCcgOiAnJ31gO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImd1aWRlLXRhZ1wiPiR7ZW50cnkudGFnfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImd1aWRlLXN0YXR1c1wiPiR7ZGlzY292ZXJlZCA/ICdcdTI2MDUgRGlzY292ZXJlZCcgOiAnRmllbGQgTm90ZSd9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGg0PiR7ZW50cnkudGl0bGV9PC9oND5cbiAgICAgICAgPHAgY2xhc3M9XCJndWlkZS1wbGFpblwiPiR7ZW50cnkucGxhaW5FeHBsYW5hdGlvbn08L3A+XG4gICAgICAgIDxwIGNsYXNzPVwiZ3VpZGUtcmVhbFwiPjxzdHJvbmc+UmVhbCBXb3JsZDo8L3N0cm9uZz4gJHtlbnRyeS5yZWFsV29ybGRMaW5rfTwvcD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmd1aWRlTGlzdC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG4gIH1cblxuICBvcGVuTGFiTW9kYWwob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGFiTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIW9wZW4pO1xuICAgIGlmIChvcGVuKSB7XG4gICAgICB0aGlzLnJlbmRlckxhYk1vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyTGFiTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5sYWJScERpc3BsYXkudGV4dENvbnRlbnQgPSBgJHtNYXRoLmZsb29yKHRoaXMuc2ltLnJlc2VhcmNoUG9pbnRzKX0gUlBgO1xuXG4gICAgLy8gQmluYXJ5IFByZXNldHNcbiAgICB0aGlzLmxhYlByZXNldHNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcHJlc2V0IG9mIEJJTkFSWV9QUkVTRVRTKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2ltLnVubG9ja2VkUHJlc2V0cy5oYXMocHJlc2V0LmlkKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2ltLnByZXNldC5pZCA9PT0gcHJlc2V0LmlkO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5zaW0ucmVzZWFyY2hQb2ludHMgPj0gcHJlc2V0LnVubG9ja0Nvc3Q7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBsYWItY2FyZCAke2FjdGl2ZSA/ICdhY3RpdmUnIDogJyd9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibGFiLWNhcmQtaW5mb1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYWItY2FyZC10aXRsZVwiPiR7cHJlc2V0Lm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxhYi1jYXJkLXN1YlwiPiR7cHJlc2V0LnN1YnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYWItY2FyZC1mYWN0XCI+JHtwcmVzZXQuZmFjdH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJsYWItYWN0aW9uLWJ0biAke2FjdGl2ZSA/ICdpcy1hY3RpdmUnIDogdW5sb2NrZWQgPyAnaXMtc2VsZWN0JyA6IGNhbkFmZm9yZCA/ICdpcy1idXknIDogJ2lzLWxvY2tlZCd9XCIgJHtcbiAgICAgICAgICAhdW5sb2NrZWQgJiYgIWNhbkFmZm9yZCA/ICdkaXNhYmxlZCcgOiAnJ1xuICAgICAgICB9PlxuICAgICAgICAgICR7YWN0aXZlID8gJ0FjdGl2ZScgOiB1bmxvY2tlZCA/ICdMb2FkIFN5c3RlbScgOiBgVW5sb2NrICR7cHJlc2V0LnVubG9ja0Nvc3R9IFJQYH1cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgICAgY29uc3QgYnRuID0gY2FyZC5xdWVyeVNlbGVjdG9yKCdidXR0b24nKSE7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25VaUNsaWNrKCk7XG4gICAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlcnMub25TZWxlY3RQcmVzZXQocHJlc2V0LmlkKTtcbiAgICAgICAgICB0aGlzLm9wZW5MYWJNb2RhbChmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2FuQWZmb3JkKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVycy5vblVubG9ja1ByZXNldChwcmVzZXQuaWQpO1xuICAgICAgICAgIHRoaXMucmVuZGVyTGFiTW9kYWwoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmxhYlByZXNldHNMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIC8vIEFzdHJvbm9teSBUb29sc1xuICAgIHRoaXMubGFiVG9vbHNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdG9vbCBvZiBUT09MX1VOTE9DS1MpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zaW0udW5sb2NrZWRUb29scy5oYXModG9vbC5pZCk7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSB0aGlzLnNpbS5yZXNlYXJjaFBvaW50cyA+PSB0b29sLmNvc3Q7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBsYWItY2FyZCAke3VubG9ja2VkID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsYWItY2FyZC1pbmZvXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxhYi1jYXJkLXRpdGxlXCI+JHt0b29sLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxhYi1jYXJkLXN1YlwiPiR7dG9vbC5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGFiLWNhcmQtZmFjdFwiPiR7dG9vbC5yZWFsV29ybGROb3RlfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImxhYi1hY3Rpb24tYnRuICR7dW5sb2NrZWQgPyAnaXMtYWN0aXZlJyA6IGNhbkFmZm9yZCA/ICdpcy1idXknIDogJ2lzLWxvY2tlZCd9XCIgJHtcbiAgICAgICAgICB1bmxvY2tlZCB8fCAhY2FuQWZmb3JkID8gJ2Rpc2FibGVkJyA6ICcnXG4gICAgICAgIH0+XG4gICAgICAgICAgJHt1bmxvY2tlZCA/ICdJbnN0YWxsZWQnIDogYFVubG9jayAke3Rvb2wuY29zdH0gUlBgfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBidG4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ2J1dHRvbicpITtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblVpQ2xpY2soKTtcbiAgICAgICAgaWYgKCF1bmxvY2tlZCAmJiBjYW5BZmZvcmQpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZXJzLm9uVW5sb2NrVG9vbCh0b29sLmlkKTtcbiAgICAgICAgICB0aGlzLnJlbmRlckxhYk1vZGFsKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5sYWJUb29sc0xpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlSHVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcnAgPSBNYXRoLmZsb29yKHRoaXMuc2ltLnJlc2VhcmNoUG9pbnRzKTtcbiAgICB0aGlzLnJwVmFsdWVFbC50ZXh0Q29udGVudCA9IGAke3JwfWA7XG5cbiAgICBjb25zdCBzdGFibGVDb3VudCA9IHRoaXMuc2ltLnBsYW5ldHMuZmlsdGVyKChwKSA9PiBwLnpvbmUgIT09ICdjaGFvdGljJyAmJiAhcC5lamVjdGVkKS5sZW5ndGg7XG4gICAgY29uc3QgY2hhb3RpY0NvdW50ID0gdGhpcy5zaW0ucGxhbmV0cy5maWx0ZXIoKHApID0+IHAuem9uZSA9PT0gJ2NoYW90aWMnICYmICFwLmVqZWN0ZWQpLmxlbmd0aDtcbiAgICB0aGlzLnN0YWJsZUNvdW50RWwudGV4dENvbnRlbnQgPSBgJHtzdGFibGVDb3VudH1gO1xuICAgIHRoaXMucHJlc2V0U2VsZWN0QnRuLnRleHRDb250ZW50ID0gdGhpcy5zaW0ucHJlc2V0LnNob3J0TmFtZTtcblxuICAgIHRoaXMucGF1c2VCdG4udGV4dENvbnRlbnQgPSB0aGlzLnNpbS5wYXVzZWQgPyAnXHUyNUI2IFBsYXknIDogJ1x1Mjc1QVx1Mjc1QSBQYXVzZSc7XG4gICAgdGhpcy5wYXVzZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNpbS5wYXVzZWQpO1xuXG4gICAgdGhpcy5zcGVlZEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBzcGQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpIHx8IDE7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIXRoaXMuc2ltLnBhdXNlZCAmJiB0aGlzLnNpbS5zcGVlZCA9PT0gc3BkKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdBdWRpbyc7XG4gICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFtdXRlZCk7XG4gICAgdGhpcy5tdXRlQnRuLnRpdGxlID0gbXV0ZWQgPyAnVW5tdXRlIEF1ZGlvJyA6ICdNdXRlIEF1ZGlvJztcblxuICAgIC8vIFNob3cgdW5sb2NrYWJsZSBiYWRnZSBjb3VudCBvbiBMYWIgYnV0dG9uXG4gICAgY29uc3QgYWZmb3JkYWJsZVRvb2xzID0gVE9PTF9VTkxPQ0tTLmZpbHRlcihcbiAgICAgICh0KSA9PiAhdGhpcy5zaW0udW5sb2NrZWRUb29scy5oYXModC5pZCkgJiYgdGhpcy5zaW0ucmVzZWFyY2hQb2ludHMgPj0gdC5jb3N0XG4gICAgKS5sZW5ndGg7XG4gICAgY29uc3QgYWZmb3JkYWJsZVByZXNldHMgPSBCSU5BUllfUFJFU0VUUy5maWx0ZXIoXG4gICAgICAocCkgPT4gIXRoaXMuc2ltLnVubG9ja2VkUHJlc2V0cy5oYXMocC5pZCkgJiYgdGhpcy5zaW0ucmVzZWFyY2hQb2ludHMgPj0gcC51bmxvY2tDb3N0XG4gICAgKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWxBdmFpbCA9IGFmZm9yZGFibGVUb29scyArIGFmZm9yZGFibGVQcmVzZXRzO1xuICAgIHRoaXMubGFiQmFkZ2VFbC50ZXh0Q29udGVudCA9IGAke3RvdGFsQXZhaWx9YDtcbiAgICB0aGlzLmxhYkJhZGdlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdG90YWxBdmFpbCA9PT0gMCk7XG5cbiAgICAvLyBXYXJuaW5nICYgRWNsaXBzZSBiYW5uZXJzXG4gICAgdGhpcy5jaGFvc0Jhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBjaGFvdGljQ291bnQgPT09IDApO1xuICAgIHRoaXMuZWNsaXBzZUJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnNpbS5lY2xpcHNlQWN0aXZlKTtcblxuICAgIC8vIERvY2sgdG9nZ2xlc1xuICAgIHRoaXMuYnRuVG9nZ2xlWm9uZXMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uc2hvd1N0YWJpbGl0eVpvbmVzKTtcbiAgICBjb25zdCBoelVubG9ja2VkID0gdGhpcy5zaW0udW5sb2NrZWRUb29scy5oYXMoJ2hhYml0YWJsZV96b25lJyk7XG4gICAgdGhpcy5idG5Ub2dnbGVIei5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBoelVubG9ja2VkICYmIHRoaXMuc2ltLnNob3dIYWJpdGFibGVab25lKTtcbiAgICB0aGlzLmJ0blRvZ2dsZUh6LnRleHRDb250ZW50ID0gaHpVbmxvY2tlZCA/ICdIYWJpdGFibGUgWm9uZScgOiAnXHVEODNEXHVERDEyIEhhYml0YWJsZSc7XG5cbiAgICAvLyBTZXBhcmF0aW9uIHNsaWRlciB2aXNpYmlsaXR5XG4gICAgY29uc3Qgc2VwVW5sb2NrZWQgPSB0aGlzLnNpbS51bmxvY2tlZFRvb2xzLmhhcygnc2VwYXJhdGlvbl9zbGlkZXInKTtcbiAgICB0aGlzLnNlcFNsaWRlcldyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNlcFVubG9ja2VkKTtcbiAgICBpZiAoc2VwVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuc2VwU2xpZGVySW5wdXQubWluID0gU3RyaW5nKHRoaXMuc2ltLnByZXNldC5taW5TZXBBVSk7XG4gICAgICB0aGlzLnNlcFNsaWRlcklucHV0Lm1heCA9IFN0cmluZyh0aGlzLnNpbS5wcmVzZXQubWF4U2VwQVUpO1xuICAgICAgdGhpcy5zZXBTbGlkZXJJbnB1dC52YWx1ZSA9IHRoaXMuc2ltLnNlcGFyYXRpb25BVS50b0ZpeGVkKDIpO1xuICAgICAgdGhpcy5zZXBTbGlkZXJWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5zZXBhcmF0aW9uQVUudG9GaXhlZCgyKX0gQVVgO1xuICAgIH1cblxuICAgIC8vIFRlbGVtZXRyeSBwYW5lbCB1cGRhdGVzXG4gICAgY29uc3Qgc2VsID0gdGhpcy5zaW0uZ2V0U2VsZWN0ZWRQbGFuZXQoKTtcbiAgICBpZiAoc2VsKSB7XG4gICAgICBjb25zdCB0cGwgPSBQTEFORVRfVEVNUExBVEVTW3NlbC5raW5kXTtcbiAgICAgIHRoaXMudGVsZU5hbWVFbC50ZXh0Q29udGVudCA9IGAke3NlbC5uYW1lfSAoJHt0cGwuc2hvcnROYW1lfSlgO1xuICAgICAgdGhpcy50ZWxlWm9uZUVsLnRleHRDb250ZW50ID1cbiAgICAgICAgc2VsLnpvbmUgPT09ICdwLXR5cGUnXG4gICAgICAgICAgPyAnUC1UeXBlIENpcmN1bWJpbmFyeSdcbiAgICAgICAgICA6IHNlbC56b25lID09PSAncy10eXBlLWEnXG4gICAgICAgICAgPyAnUy1UeXBlIChTdGFyIEEpJ1xuICAgICAgICAgIDogc2VsLnpvbmUgPT09ICdzLXR5cGUtYidcbiAgICAgICAgICA/ICdTLVR5cGUgKFN0YXIgQiknXG4gICAgICAgICAgOiAnQ0hBT1RJQyBFWFBVTFNJT04hJztcbiAgICAgIHRoaXMudGVsZVpvbmVFbC5jbGFzc05hbWUgPSBgdGVsZS12YWwgJHtzZWwuem9uZSA9PT0gJ2NoYW90aWMnID8gJ2RhbmdlcicgOiAnc2FmZSd9YDtcbiAgICAgIGNvbnN0IHRlbXBDID0gTWF0aC5yb3VuZChzZWwudGVtcEsgLSAyNzMuMTUpO1xuICAgICAgdGhpcy50ZWxlVGVtcEVsLnRleHRDb250ZW50ID0gYCR7dGVtcEN9XHUwMEIwQyAoJHtNYXRoLnJvdW5kKHNlbC50ZW1wSyl9IEspYDtcbiAgICAgIHRoaXMudGVsZVBlcmlvZEVsLnRleHRDb250ZW50ID1cbiAgICAgICAgc2VsLnpvbmUgPT09ICdjaGFvdGljJyA/ICdFcnJhdGljJyA6IGAke3NlbC5vcmJpdGFsUGVyaW9kRGF5c30gZGA7XG4gICAgICB0aGlzLnRlbGVTdGFiaWxpdHlFbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc2VsLnN0YWJpbGl0eSl9JWA7XG4gICAgICB0aGlzLnRlbGVTdGFiaWxpdHlFbC5jbGFzc05hbWUgPSBgdGVsZS12YWwgJHtzZWwuc3RhYmlsaXR5IDwgNTAgPyAnZGFuZ2VyJyA6ICdzYWZlJ31gO1xuICAgICAgdGhpcy50ZWxlUmVtb3ZlQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRlbGVOYW1lRWwudGV4dENvbnRlbnQgPSAnTm8gUGxhbmV0IFNlbGVjdGVkJztcbiAgICAgIHRoaXMudGVsZVpvbmVFbC50ZXh0Q29udGVudCA9ICdQbGFjZSBhIHdvcmxkIHRvIGluc3BlY3QnO1xuICAgICAgdGhpcy50ZWxlWm9uZUVsLmNsYXNzTmFtZSA9ICd0ZWxlLXZhbCc7XG4gICAgICB0aGlzLnRlbGVUZW1wRWwudGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICAgIHRoaXMudGVsZVBlcmlvZEVsLnRleHRDb250ZW50ID0gJ1x1MjAxNCc7XG4gICAgICB0aGlzLnRlbGVTdGFiaWxpdHlFbC50ZXh0Q29udGVudCA9ICdcdTIwMTQnO1xuICAgICAgdGhpcy50ZWxlU3RhYmlsaXR5RWwuY2xhc3NOYW1lID0gJ3RlbGUtdmFsJztcbiAgICAgIHRoaXMudGVsZVJlbW92ZUJ0bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGVjdHJvVW5sb2NrZWQgPSB0aGlzLnNpbS51bmxvY2tlZFRvb2xzLmhhcygnc3BlY3Ryb21ldGVyJyk7XG4gICAgdGhpcy50ZWxlU3BlY3Ryb1Jvdy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc3BlY3Ryb1VubG9ja2VkKTtcbiAgICBpZiAoc3BlY3Ryb1VubG9ja2VkKSB7XG4gICAgICB0aGlzLnRlbGVEaXBFbC50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmVjbGlwc2VBY3RpdmVcbiAgICAgICAgPyBgLSR7TWF0aC5yb3VuZCh0aGlzLnNpbS5lY2xpcHNlRGVwdGggKiAxMDApfSUgRmx1eGBcbiAgICAgICAgOiAnMCUgKENsZWFyKSc7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRlbGVtZXRyeUNvbGxhcHNlZCkge1xuICAgICAgcmVuZGVyVGVsZW1ldHJ5U3BhcmtsaW5lKHRoaXMudGVsZW1ldHJ5Q2FudmFzLCB0aGlzLnNpbSwgc2VsKTtcbiAgICB9XG5cbiAgICAvLyBSZWZyZXNoIGxhYiBSUCBpZiBvcGVuXG4gICAgaWYgKCF0aGlzLmxhYk1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMubGFiUnBEaXNwbGF5LnRleHRDb250ZW50ID0gYCR7cnB9IFJQYDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBPcmJpdGFsUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IE9yYml0YWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHtcbiAgQ29uY2VwdElkLFxuICBQbGFuZXRLaW5kLFxuICBQcmVzZXRJZCxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxuICBUb29sSWQsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2RvdWJsZV9zdW5zZXRfYXJjaGl0ZWN0X3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgcmVzZWFyY2hQb2ludHM6IDI1LFxuICBzdGVsbGFyRGF0YTogMCxcbiAgdW5sb2NrZWRQcmVzZXRzOiBbJ2tlcGxlcjE2J10sXG4gIHVubG9ja2VkVG9vbHM6IFtdLFxuICBkaXNjb3ZlcmVkQ29uY2VwdHM6IFsnYmFyeWNlbnRlcicsICdrZXBsZXJfMTZiJ10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgdG90YWxQbGFuZXRzUGxhY2VkOiAwLFxuICB0b3RhbEVjbGlwc2VzT2JzZXJ2ZWQ6IDAsXG4gIHRvdGFsRWplY3Rpb25zOiAwLFxuICBiZXN0U3RhYmxlQ291bnQ6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICByZXR1cm4ge1xuICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgIC4uLnJhdyxcbiAgICByZXNlYXJjaFBvaW50czogTnVtYmVyLmlzRmluaXRlKHJhdy5yZXNlYXJjaFBvaW50cylcbiAgICAgID8gTWF0aC5tYXgoMCwgcmF3LnJlc2VhcmNoUG9pbnRzISlcbiAgICAgIDogREVGQVVMVF9TQVZFLnJlc2VhcmNoUG9pbnRzLFxuICAgIHN0ZWxsYXJEYXRhOiBOdW1iZXIuaXNGaW5pdGUocmF3LnN0ZWxsYXJEYXRhKVxuICAgICAgPyBNYXRoLm1heCgwLCByYXcuc3RlbGxhckRhdGEhKVxuICAgICAgOiBERUZBVUxUX1NBVkUuc3RlbGxhckRhdGEsXG4gICAgdW5sb2NrZWRQcmVzZXRzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZFByZXNldHMpXG4gICAgICA/IChyYXcudW5sb2NrZWRQcmVzZXRzIGFzIFByZXNldElkW10pXG4gICAgICA6IFsuLi5ERUZBVUxUX1NBVkUudW5sb2NrZWRQcmVzZXRzXSxcbiAgICB1bmxvY2tlZFRvb2xzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZFRvb2xzKVxuICAgICAgPyAocmF3LnVubG9ja2VkVG9vbHMgYXMgVG9vbElkW10pXG4gICAgICA6IFsuLi5ERUZBVUxUX1NBVkUudW5sb2NrZWRUb29sc10sXG4gICAgZGlzY292ZXJlZENvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy5kaXNjb3ZlcmVkQ29uY2VwdHMpXG4gICAgICA/IChyYXcuZGlzY292ZXJlZENvbmNlcHRzIGFzIENvbmNlcHRJZFtdKVxuICAgICAgOiBbLi4uREVGQVVMVF9TQVZFLmRpc2NvdmVyZWRDb25jZXB0c10sXG4gICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4ocmF3LnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICB0b3RhbFBsYW5ldHNQbGFjZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxQbGFuZXRzUGxhY2VkKSA/IHJhdy50b3RhbFBsYW5ldHNQbGFjZWQhIDogMCxcbiAgICB0b3RhbEVjbGlwc2VzT2JzZXJ2ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxFY2xpcHNlc09ic2VydmVkKVxuICAgICAgPyByYXcudG90YWxFY2xpcHNlc09ic2VydmVkIVxuICAgICAgOiAwLFxuICAgIHRvdGFsRWplY3Rpb25zOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsRWplY3Rpb25zKSA/IHJhdy50b3RhbEVqZWN0aW9ucyEgOiAwLFxuICAgIGJlc3RTdGFibGVDb3VudDogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U3RhYmxlQ291bnQpID8gcmF3LmJlc3RTdGFibGVDb3VudCEgOiAwLFxuICAgIG11dGVkOiBCb29sZWFuKHJhdy5tdXRlZCksXG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgbGFiZWxzIHJlbmRlciBjbGVhbmx5XG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNDAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGdyYWNlZnVsbHlcbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcycpO1xuXG4gIGNvbnN0IHNhdmVkID0gYXdhaXQgaHlkcmF0ZVNhdmUoKTtcbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKHNhdmVkLm11dGVkKTtcbiAgdm9pZCBzb3VuZC5pbml0KCk7XG5cbiAgbGV0IHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBsZXQgZHJhZ2dpbmdGcm9tRG9jayA9IGZhbHNlO1xuICBsZXQgZHJhZ0tpbmQ6IFBsYW5ldEtpbmQgPSAnZ2FzJztcbiAgbGV0IHVpOiBHYW1lVUk7XG4gIGxldCBwZXJzaXN0Q2hlY2twb2ludCA9ICgpOiB2b2lkID0+IHt9O1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBPcmJpdGFsU2ltdWxhdGlvbih7XG4gICAgb25Db25jZXB0VHJpZ2dlcjogKGNvbmNlcHQpID0+IHtcbiAgICAgIHVpPy5xdWV1ZUNvbmNlcHRQb3B1cChjb25jZXB0KTtcbiAgICAgIHBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgfSxcbiAgICBvbkVjbGlwc2VTdGFydDogKCkgPT4ge1xuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHNvdW5kLnBsYXlFY2xpcHNlUHVsc2UoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uQ2hhb3RpY1dhcm5pbmc6ICgpID0+IHtcbiAgICAgIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBzb3VuZC5wbGF5V2FybmluZ0FsYXJtKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblBsYW5ldEVqZWN0ZWQ6ICgpID0+IHtcbiAgICAgIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBzb3VuZC5wbGF5RWplY3Rpb25XaG9vc2goKTtcbiAgICAgIH1cbiAgICAgIHBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgfSxcbiAgICBvblBsYW5ldFBsYWNlZDogKHBsYW5ldCkgPT4ge1xuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHNvdW5kLnBsYXlQbGFjZVBsYW5ldChwbGFuZXQuem9uZSAhPT0gJ2NoYW90aWMnKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihwbGFuZXQuem9uZSAhPT0gJ2NoYW90aWMnID8gMTQgOiBbMjAsIDM1LCAyMF0pO1xuICAgICAgfVxuICAgICAgdWk/Lm5vdGlmeVBsYW5ldFBsYWNlZEZvclR1dG9yaWFsKCk7XG4gICAgICBwZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgIH0sXG4gICAgb25SZXNlYXJjaFRpY2s6ICgpID0+IHtcbiAgICAgIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBzb3VuZC5wbGF5UmVzZWFyY2hUaWNrKCk7XG4gICAgICB9XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gQXBwbHkgaHlkcmF0ZWQgc2F2ZSBkYXRhXG4gIHNpbS5yZXNlYXJjaFBvaW50cyA9IHNhdmVkLnJlc2VhcmNoUG9pbnRzO1xuICBzaW0uc3RlbGxhckRhdGEgPSBzYXZlZC5zdGVsbGFyRGF0YTtcbiAgc2ltLnVubG9ja2VkUHJlc2V0cyA9IG5ldyBTZXQ8UHJlc2V0SWQ+KHNhdmVkLnVubG9ja2VkUHJlc2V0cyk7XG4gIHNpbS51bmxvY2tlZFByZXNldHMuYWRkKCdrZXBsZXIxNicpO1xuICBzaW0udW5sb2NrZWRUb29scyA9IG5ldyBTZXQ8VG9vbElkPihzYXZlZC51bmxvY2tlZFRvb2xzKTtcbiAgc2ltLmRpc2NvdmVyZWRDb25jZXB0cyA9IG5ldyBTZXQ8Q29uY2VwdElkPihzYXZlZC5kaXNjb3ZlcmVkQ29uY2VwdHMpO1xuICBzaW0udG90YWxQbGFuZXRzUGxhY2VkID0gc2F2ZWQudG90YWxQbGFuZXRzUGxhY2VkO1xuICBzaW0udG90YWxFY2xpcHNlc09ic2VydmVkID0gc2F2ZWQudG90YWxFY2xpcHNlc09ic2VydmVkO1xuICBzaW0udG90YWxFamVjdGlvbnMgPSBzYXZlZC50b3RhbEVqZWN0aW9ucztcbiAgc2ltLmJlc3RTdGFibGVDb3VudCA9IHNhdmVkLmJlc3RTdGFibGVDb3VudDtcbiAgaWYgKHNpbS51bmxvY2tlZFRvb2xzLmhhcygnaGFiaXRhYmxlX3pvbmUnKSkge1xuICAgIHNpbS5zaG93SGFiaXRhYmxlWm9uZSA9IHRydWU7XG4gIH1cblxuICAvLyBQbGFjZSBvbmUgc2NlbmljIGRlbW8gcGxhbmV0IHdoaWxlIG9uIHRoZSB0aXRsZSBzY3JlZW4gc28gdGhlIGxpdmUgYmFja2Ryb3Agc2hpbmVzXG4gIGNvbnN0IGRlbW9QbGFuZXQgPSBzaW0ucGxhY2VQbGFuZXQoMS4wNSwgLTAuMzUsICdnYXMnKTtcbiAgaWYgKGRlbW9QbGFuZXQpIHtcbiAgICAvLyBLZWVwIHR1dG9yaWFsIHN0YXRzIGNsZWFuIGZvciB0aGUgZGVtbyBwbGFuZXRcbiAgICBzaW0udG90YWxQbGFuZXRzUGxhY2VkID0gc2F2ZWQudG90YWxQbGFuZXRzUGxhY2VkO1xuICB9XG5cbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgT3JiaXRhbFJlbmRlcmVyKGNhbnZhcyk7XG5cbiAgY29uc3QgYnVpbGRTYXZlU25hcHNob3QgPSAoKTogU2F2ZURhdGEgPT4gKHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHJlc2VhcmNoUG9pbnRzOiBNYXRoLnJvdW5kKHNpbS5yZXNlYXJjaFBvaW50cyAqIDEwKSAvIDEwLFxuICAgIHN0ZWxsYXJEYXRhOiBNYXRoLnJvdW5kKHNpbS5zdGVsbGFyRGF0YSksXG4gICAgdW5sb2NrZWRQcmVzZXRzOiBBcnJheS5mcm9tKHNpbS51bmxvY2tlZFByZXNldHMpLFxuICAgIHVubG9ja2VkVG9vbHM6IEFycmF5LmZyb20oc2ltLnVubG9ja2VkVG9vbHMpLFxuICAgIGRpc2NvdmVyZWRDb25jZXB0czogQXJyYXkuZnJvbShzaW0uZGlzY292ZXJlZENvbmNlcHRzKSxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogdWkgPyB1aS50dXRvcmlhbENvbXBsZXRlZCA6IHNhdmVkLnR1dG9yaWFsQ29tcGxldGVkLFxuICAgIHRvdGFsUGxhbmV0c1BsYWNlZDogc2ltLnRvdGFsUGxhbmV0c1BsYWNlZCxcbiAgICB0b3RhbEVjbGlwc2VzT2JzZXJ2ZWQ6IHNpbS50b3RhbEVjbGlwc2VzT2JzZXJ2ZWQsXG4gICAgdG90YWxFamVjdGlvbnM6IHNpbS50b3RhbEVqZWN0aW9ucyxcbiAgICBiZXN0U3RhYmxlQ291bnQ6IHNpbS5iZXN0U3RhYmxlQ291bnQsXG4gICAgbXV0ZWQ6IHNvdW5kLmlzTXV0ZWQoKSxcbiAgfSk7XG5cbiAgcGVyc2lzdENoZWNrcG9pbnQgPSAoKTogdm9pZCA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIGJ1aWxkU2F2ZVNuYXBzaG90KCkpO1xuICB9O1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogYnVpbGRTYXZlU25hcHNob3QoKSB9KSwge1xuICAgIGludGVydmFsTXM6IDEwMDAwLFxuICAgIGtleTogU0FWRV9LRVksXG4gIH0pO1xuXG4gIGNvbnN0IHN0YXJ0TWlzc2lvbiA9ICgpOiB2b2lkID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgLy8gQ2xlYXIgZGVtbyBwbGFuZXQgaWYgcGxheWVyIGlzIHN0YXJ0aW5nIGZyZXNoIHR1dG9yaWFsXG4gICAgICBpZiAoIXNhdmVkLnR1dG9yaWFsQ29tcGxldGVkICYmIHNpbS5wbGFuZXRzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBzaW0ucGxhbmV0cyA9IFtdO1xuICAgICAgICBzaW0uc2VsZWN0ZWRQbGFuZXRJZCA9IG51bGw7XG4gICAgICB9XG4gICAgICB1aS5zaG93VGl0bGUoZmFsc2UpO1xuICAgICAgdWkuc3RhcnRUdXRvcmlhbElmTmVlZGVkKHNhdmVkLnR1dG9yaWFsQ29tcGxldGVkKTtcbiAgICAgIHVpLnVwZGF0ZUh1ZChzb3VuZC5pc011dGVkKCkpO1xuICAgIH1cbiAgfTtcblxuICB1aSA9IG5ldyBHYW1lVUkoc2ltLCB7XG4gICAgb25TdGFydE1pc3Npb246IHN0YXJ0TWlzc2lvbixcbiAgICBvblNlbGVjdFBsYW5ldEtpbmQ6IChraW5kKSA9PiB7XG4gICAgICBkcmFnS2luZCA9IGtpbmQ7XG4gICAgfSxcbiAgICBvblRvZ2dsZVBhdXNlOiAoKSA9PiB7XG4gICAgICBzaW0ucGF1c2VkID0gIXNpbS5wYXVzZWQ7XG4gICAgfSxcbiAgICBvblNldFNwZWVkOiAoc3BlZWQpID0+IHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIHNpbS5zcGVlZCA9IHNwZWVkO1xuICAgIH0sXG4gICAgb25TZWxlY3RQcmVzZXQ6IChpZCkgPT4ge1xuICAgICAgaWYgKHNpbS51bmxvY2tlZFByZXNldHMuaGFzKGlkKSkge1xuICAgICAgICBzaW0uc2V0UHJlc2V0KGlkKTtcbiAgICAgICAgcGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uVW5sb2NrUHJlc2V0OiAoaWQpID0+IHtcbiAgICAgIGlmIChzaW0udW5sb2NrUHJlc2V0KGlkKSkge1xuICAgICAgICBzb3VuZC5wbGF5VW5sb2NrRmFuZmFyZSgpO1xuICAgICAgICBzaW0uc2V0UHJlc2V0KGlkKTtcbiAgICAgICAgcGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uVW5sb2NrVG9vbDogKGlkKSA9PiB7XG4gICAgICBpZiAoc2ltLnVubG9ja1Rvb2woaWQpKSB7XG4gICAgICAgIHNvdW5kLnBsYXlVbmxvY2tGYW5mYXJlKCk7XG4gICAgICAgIHBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblRvZ2dsZVpvbmVzOiAoKSA9PiB7XG4gICAgICBzaW0uc2hvd1N0YWJpbGl0eVpvbmVzID0gIXNpbS5zaG93U3RhYmlsaXR5Wm9uZXM7XG4gICAgfSxcbiAgICBvblRvZ2dsZUhhYml0YWJsZTogKCkgPT4ge1xuICAgICAgc2ltLnNob3dIYWJpdGFibGVab25lID0gIXNpbS5zaG93SGFiaXRhYmxlWm9uZTtcbiAgICB9LFxuICAgIG9uU2VwYXJhdGlvbkNoYW5nZTogKHZhbCkgPT4ge1xuICAgICAgc2ltLnNldFNlcGFyYXRpb25BVSh2YWwpO1xuICAgIH0sXG4gICAgb25SZW1vdmVTZWxlY3RlZFBsYW5ldDogKCkgPT4ge1xuICAgICAgaWYgKHNpbS5zZWxlY3RlZFBsYW5ldElkICE9IG51bGwpIHtcbiAgICAgICAgc2ltLnJlbW92ZVBsYW5ldChzaW0uc2VsZWN0ZWRQbGFuZXRJZCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgfSxcbiAgICBvbkNsZWFyU3lzdGVtOiAoKSA9PiB7XG4gICAgICBzaW0ucGxhbmV0cyA9IFtdO1xuICAgICAgc2ltLnNlbGVjdGVkUGxhbmV0SWQgPSBudWxsO1xuICAgIH0sXG4gICAgb25UdXRvcmlhbFN0ZXBDaGFuZ2U6IChfc3RlcCwgY29tcGxldGVkKSA9PiB7XG4gICAgICBpZiAoY29tcGxldGVkKSB7XG4gICAgICAgIHNhdmVkLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgcGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uVWlDbGljazogKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2hvd1RpdGxlKHRydWUpO1xuXG4gIC8vIFJlc2l6ZSBoYW5kbGluZ1xuICBjb25zdCBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgcmVuZGVyZXIucmVzaXplKHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICB9O1xuICBoYW5kbGVSZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG5cbiAgLy8gQ2FudmFzICYgRHJhZy1hbmQtRHJvcCBQb2ludGVyIEludGVyYWN0aW9uc1xuICBjb25zdCBnZXRDYW52YXNDb29yZHMgPSAoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpID0+IHtcbiAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiByZW5kZXJlci5zY3JlZW5Ub1dvcmxkKHNpbSwgY2xpZW50WCAtIHJlY3QubGVmdCwgY2xpZW50WSAtIHJlY3QudG9wKTtcbiAgfTtcblxuICAvLyBEcmFnIGRpcmVjdGx5IGZyb20gcGxhbmV0IGNhcmRzIG9udG8gdGhlIGNhbnZhc1xuICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtcGxhbmV0LWtpbmRdJykuZm9yRWFjaCgoY2FyZCkgPT4ge1xuICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3Qga2luZCA9IGNhcmQuZGF0YXNldC5wbGFuZXRLaW5kIGFzIFBsYW5ldEtpbmQ7XG4gICAgICBkcmFnS2luZCA9IGtpbmQ7XG4gICAgICB1aS5zZXRTZWxlY3RlZFBsYW5ldEtpbmQoa2luZCk7XG4gICAgICBkcmFnZ2luZ0Zyb21Eb2NrID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHdvcmxkID0gZ2V0Q2FudmFzQ29vcmRzKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHNpbS51cGRhdGVQcmV2aWV3KHRydWUsIHdvcmxkLngsIHdvcmxkLnksIGRyYWdLaW5kKTtcbiAgICB9KTtcbiAgfSk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoZHJhZ2dpbmdGcm9tRG9jaykge1xuICAgICAgY29uc3Qgd29ybGQgPSBnZXRDYW52YXNDb29yZHMoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgc2ltLnVwZGF0ZVByZXZpZXcodHJ1ZSwgd29ybGQueCwgd29ybGQueSwgZHJhZ0tpbmQpO1xuICAgIH1cbiAgfSk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgaWYgKCFkcmFnZ2luZ0Zyb21Eb2NrKSByZXR1cm47XG4gICAgZHJhZ2dpbmdGcm9tRG9jayA9IGZhbHNlO1xuICAgIHNpbS51cGRhdGVQcmV2aWV3KGZhbHNlLCAwLCAwLCBkcmFnS2luZCk7XG5cbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAvLyBPbmx5IHBsYWNlIGlmIHJlbGVhc2VkIG92ZXIgdGhlIGNhbnZhcyAobm90IHN0aWxsIGluc2lkZSB0aGUgYm90dG9tIGRvY2spXG4gICAgY29uc3QgdGFyZ2V0ID0gZG9jdW1lbnQuZWxlbWVudEZyb21Qb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgaWYgKHRhcmdldCA9PT0gY2FudmFzKSB7XG4gICAgICBjb25zdCB3b3JsZCA9IGdldENhbnZhc0Nvb3JkcyhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBzaW0ucGxhY2VQbGFuZXQod29ybGQueCwgd29ybGQueSwgZHJhZ0tpbmQpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRGlyZWN0IGhvdmVyIHByZXZpZXcgJiBjbGljay10by1wbGFjZSBvciBjbGljay10by1zZWxlY3Qgb24gY2FudmFzXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IGRyYWdnaW5nRnJvbURvY2spIHJldHVybjtcbiAgICBpZiAoZS5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykge1xuICAgICAgY29uc3Qgd29ybGQgPSBnZXRDYW52YXNDb29yZHMoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgc2ltLnVwZGF0ZVByZXZpZXcodHJ1ZSwgd29ybGQueCwgd29ybGQueSwgdWkuc2VsZWN0ZWRLaW5kKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB7XG4gICAgaWYgKCFkcmFnZ2luZ0Zyb21Eb2NrKSB7XG4gICAgICBzaW0udXBkYXRlUHJldmlldyhmYWxzZSwgMCwgMCwgdWkuc2VsZWN0ZWRLaW5kKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCB3b3JsZCA9IGdldENhbnZhc0Nvb3JkcyhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgLy8gRmlyc3QgY2hlY2sgaWYgdXNlciBjbGlja2VkIGFuIGV4aXN0aW5nIHBsYW5ldCB0byBpbnNwZWN0IGl0cyB0ZWxlbWV0cnlcbiAgICBjb25zdCBoaXRSYWRpdXNBVSA9IDI0IC8gcmVuZGVyZXIuZ2V0U2NhbGUoc2ltKTtcbiAgICBjb25zdCBleGlzdGluZyA9IHNpbS5zZWxlY3RQbGFuZXRBdCh3b3JsZC54LCB3b3JsZC55LCBoaXRSYWRpdXNBVSk7XG4gICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICBzb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBPdGhlcndpc2UgbGF1bmNoIGEgbmV3IHBsYW5ldCBpbnRvIG9yYml0IVxuICAgIHNpbS5wbGFjZVBsYW5ldCh3b3JsZC54LCB3b3JsZC55LCB1aS5zZWxlY3RlZEtpbmQpO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzdGFydE1pc3Npb24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUua2V5ID09PSAnICcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS5wYXVzZWQgPSAhc2ltLnBhdXNlZDtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIHNpbS5zcGVlZCA9IDE7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICBzaW0uc3BlZWQgPSAyO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJyB8fCBlLmtleSA9PT0gJzUnKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICBzaW0uc3BlZWQgPSA1O1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdnJyB8fCBlLmtleSA9PT0gJ0cnKSB7XG4gICAgICB1aS5vcGVuRmllbGRHdWlkZSh0cnVlKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgdWkub3BlbkZpZWxkR3VpZGUoZmFsc2UpO1xuICAgICAgdWkub3BlbkxhYk1vZGFsKGZhbHNlKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIE1haW4gYW5pbWF0aW9uIGxvb3BcbiAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGxldCBodWRBY2N1bSA9IDA7XG5cbiAgY29uc3QgdGljayA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSBsYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgbGFzdFRpbWUgPSBub3c7XG5cbiAgICBzaW0uc3RlcChkdCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbSwgZHQpO1xuXG4gICAgaHVkQWNjdW0gKz0gZHQ7XG4gICAgaWYgKGh1ZEFjY3VtID49IDAuMDgpIHtcbiAgICAgIGh1ZEFjY3VtID0gMDtcbiAgICAgIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB1aS51cGRhdGVIdWQoc291bmQuaXNNdXRlZCgpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBmLXBsYXl0ZXN0ICYgcGYtaW5zcGVjdFxuICBjb25zdCBidWlsZFN0YXRlID0gKCkgPT4ge1xuICAgIGNvbnN0IHN0YWJsZUNvdW50ID0gc2ltLnBsYW5ldHMuZmlsdGVyKChwKSA9PiBwLnpvbmUgIT09ICdjaGFvdGljJyAmJiAhcC5lamVjdGVkKS5sZW5ndGg7XG4gICAgY29uc3QgY2hhb3RpY0NvdW50ID0gc2ltLnBsYW5ldHMuZmlsdGVyKChwKSA9PiBwLnpvbmUgPT09ICdjaGFvdGljJyAmJiAhcC5lamVjdGVkKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHNpbS5zdGVsbGFyRGF0YSksXG4gICAgICByZXNlYXJjaFBvaW50czogTWF0aC5mbG9vcihzaW0ucmVzZWFyY2hQb2ludHMpLFxuICAgICAgc3RlbGxhckRhdGE6IE1hdGguZmxvb3Ioc2ltLnN0ZWxsYXJEYXRhKSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcHJlc2V0OiBzaW0ucHJlc2V0LmlkLFxuICAgICAgc3BlZWQ6IHNpbS5zcGVlZCxcbiAgICAgIHBhdXNlZDogc2ltLnBhdXNlZCxcbiAgICAgIHBsYW5ldENvdW50OiBzaW0ucGxhbmV0cy5sZW5ndGgsXG4gICAgICBzdGFibGVDb3VudCxcbiAgICAgIGNoYW90aWNDb3VudCxcbiAgICAgIGVjbGlwc2VBY3RpdmU6IHNpbS5lY2xpcHNlQWN0aXZlLFxuICAgICAgdHV0b3JpYWxTdGVwOiB1aS50dXRvcmlhbFN0ZXAsXG4gICAgICB0dXRvcmlhbENvbXBsZXRlZDogdWkudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgc2VsZWN0ZWRQbGFuZXRJZDogc2ltLnNlbGVjdGVkUGxhbmV0SWQsXG4gICAgICB9LFxuICAgIH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGJ1aWxkU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBEdCA9IDEgLyA2MDtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcER0KSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoc3RlcER0KTtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0sIHN0ZXBEdCk7XG4gICAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdWkudXBkYXRlSHVkKHNvdW5kLmlzTXV0ZWQoKSk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgICAgdWkudXBkYXRlSHVkKHNvdW5kLmlzTXV0ZWQoKSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS51cGRhdGVIdWQoc291bmQuaXNNdXRlZCgpKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbixcbiAgICBwbGFjZVBsYW5ldEF0KHhBVTogbnVtYmVyLCB5QVU6IG51bWJlciwga2luZD86IFBsYW5ldEtpbmQpIHtcbiAgICAgIGNvbnN0IHAgPSBzaW0ucGxhY2VQbGFuZXQoeEFVLCB5QVUsIGtpbmQgPz8gdWkuc2VsZWN0ZWRLaW5kKTtcbiAgICAgIHVpLnVwZGF0ZUh1ZChzb3VuZC5pc011dGVkKCkpO1xuICAgICAgcmV0dXJuIHAgPyBwLmlkIDogbnVsbDtcbiAgICB9LFxuICAgIHNldFByZXNldChpZDogUHJlc2V0SWQpIHtcbiAgICAgIHNpbS51bmxvY2tlZFByZXNldHMuYWRkKGlkKTtcbiAgICAgIHNpbS5zZXRQcmVzZXQoaWQpO1xuICAgICAgdWkudXBkYXRlSHVkKHNvdW5kLmlzTXV0ZWQoKSk7XG4gICAgfSxcbiAgICBzZXRTcGVlZChzcGVlZDogbnVtYmVyKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICBzaW0uc3BlZWQgPSBzcGVlZDtcbiAgICAgIHVpLnVwZGF0ZUh1ZChzb3VuZC5pc011dGVkKCkpO1xuICAgIH0sXG4gICAgb3BlbkZpZWxkR3VpZGUob3BlbjogYm9vbGVhbikge1xuICAgICAgdWkub3BlbkZpZWxkR3VpZGUob3Blbik7XG4gICAgfSxcbiAgICBza2lwVHV0b3JpYWwoKSB7XG4gICAgICB1aS5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMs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QUFBQSxNQUNUO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsUUFDTixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixjQUFjO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixtQkFBbUI7QUFBQSxNQUNuQixPQUFPO0FBQUEsUUFDTCxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsUUFDTixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sTUFBTTtBQUFBLFFBQ04sWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osY0FBYztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsbUJBQW1CO0FBQUEsTUFDbkIsT0FBTztBQUFBLFFBQ0wsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sTUFBTTtBQUFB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
