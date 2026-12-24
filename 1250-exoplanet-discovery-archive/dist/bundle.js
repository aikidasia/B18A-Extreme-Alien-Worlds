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
  var ObservatoryAudio = class {
    audio;
    bgmStarted = false;
    loaded = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "exoplanet_archive_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load({
          bgm: "assets/audio/observatory_ambient.mp3"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 1200 });
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        void this.unlockAndStart();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    get ctx() {
      return this.audio.context;
    }
    get out() {
      return this.audio.sfxGain;
    }
    playClick() {
      const ctx = this.ctx;
      const out = this.out;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.075);
    }
    playPulseWave() {
      const ctx = this.ctx;
      const out = this.out;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc1.type = "triangle";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(180, now);
      osc1.frequency.exponentialRampToValueAtTime(520, now + 0.45);
      osc1.frequency.exponentialRampToValueAtTime(320, now + 0.85);
      osc2.frequency.setValueAtTime(360, now);
      osc2.frequency.exponentialRampToValueAtTime(780, now + 0.5);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1600, now + 0.45);
      filter.Q.value = 3.2;
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.9);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.92);
      osc2.stop(now + 0.92);
    }
    playLockIn() {
      const ctx = this.ctx;
      const out = this.out;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + idx * 0.065;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
    playBandToggle(active) {
      const ctx = this.ctx;
      const out = this.out;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(active ? 440 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(active ? 660 : 350, now + 0.11);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    playError() {
      const ctx = this.ctx;
      const out = this.out;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.18);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.24);
    }
    playFanfare() {
      const ctx = this.ctx;
      const out = this.out;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [392, 493.88, 587.33, 739.99, 987.77];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.13, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.85);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.9);
      });
    }
  };

  // src/data/glossary.ts
  var GLOSSARY = {
    transit: {
      key: "transit",
      term: "Transit",
      category: "Transit",
      plainDefinition: "When a planet crosses directly in front of its star from our view, blocking a tiny fraction of starlight\u2014like a moth flying past a distant streetlight.",
      realWorldConnection: "NASA\u2019s TESS space telescope stares at thousands of stars at once to catch these repeating brightness dips."
    },
    light_curve: {
      key: "light_curve",
      term: "Light Curve",
      category: "Transit",
      plainDefinition: "A graph showing how bright a star looks over time. Flat lines mean steady light; periodic U-shaped dips hint at an orbiting planet.",
      realWorldConnection: "Astronomers measure how deep the dip is to figure out how wide the planet is compared to its star."
    },
    detrending: {
      key: "detrending",
      term: "Noise Filter & Detrending",
      category: "Transit",
      plainDefinition: "Cleaning up messy telescope data by smoothing out random static (noise) and flattening slow waves caused by rotating starspots or camera drift.",
      realWorldConnection: "Real exoplanet pipelines run detrending algorithms before searching for faint Earth-sized transits."
    },
    orbital_period: {
      key: "orbital_period",
      term: "Orbital Period",
      category: "Transit",
      plainDefinition: 'The length of one full "year" on a planet\u2014measured by counting the exact number of days between two back-to-back transits.',
      realWorldConnection: "Shorter orbital periods mean the planet orbits closer to its star and is usually hotter."
    },
    radial_velocity: {
      key: "radial_velocity",
      term: "Radial Velocity",
      category: "Doppler",
      plainDefinition: "The tiny back-and-forth wobble of a star pulled by an orbiting planet\u2019s gravity, measured along our line of sight.",
      realWorldConnection: "Ground-based observatories with ultra-precise spectrographs use radial velocity to weigh exoplanets."
    },
    doppler_shift: {
      key: "doppler_shift",
      term: "Doppler Shift",
      category: "Doppler",
      plainDefinition: "Light stretches slightly redder when a star moves away from us and squeezes slightly bluer when it moves toward us\u2014just like a siren\u2019s pitch changing as it passes.",
      realWorldConnection: "By tracking tiny shifts in a star\u2019s spectral lines, scientists calculate the planet\u2019s mass."
    },
    spectrum: {
      key: "spectrum",
      term: "Transmission Spectrum",
      category: "Spectra",
      plainDefinition: "A rainbow fingerprint of starlight that filtered through a planet\u2019s atmosphere during a transit. Different gases absorb specific infrared colors.",
      realWorldConnection: "The James Webb Space Telescope (JWST) reads infrared spectra to identify water, carbon dioxide, methane, and more from light-years away."
    },
    biosignature: {
      key: "biosignature",
      term: "Biosignature",
      category: "Spectra",
      plainDefinition: "A chemical clue in an atmosphere\u2014such as water vapor paired with ozone (made from oxygen)\u2014that could be linked to living organisms.",
      realWorldConnection: "Scientists never rely on just one gas; they check combinations and rule out non-living geology first."
    },
    false_positive: {
      key: "false_positive",
      term: "Abiotic False Positive",
      category: "Habitability",
      plainDefinition: "A signal that mimics an alien planet or sign of life at first glance, but is actually caused by something non-living\u2014like volcanic gas or a pair of eclipsing stars.",
      realWorldConnection: "Validating exoplanets requires cross-checking TESS, radial velocity, and spectra so false alarms are never published as habitable worlds."
    },
    eclipsing_binary: {
      key: "eclipsing_binary",
      term: "Eclipsing Binary",
      category: "Doppler",
      plainDefinition: "Two stars orbiting each other so their light dims when one passes in front of the other. They often make sharp V-shaped dips and huge velocity wobbles.",
      realWorldConnection: "Eclipsing binaries are the #1 mimic of transiting exoplanets in space telescope surveys."
    },
    habitable_zone: {
      key: "habitable_zone",
      term: "Habitable Zone",
      category: "Habitability",
      plainDefinition: 'The "Goldilocks" distance around a star where a rocky planet\u2019s temperature allows liquid water to exist on its surface\u2014neither frozen solid nor boiled away.',
      realWorldConnection: "Being in the habitable zone is a starting point; a planet also needs the right mass and atmosphere."
    }
  };
  var GLOSSARY_LIST = Object.values(GLOSSARY);
  var WIZARDS = {
    tess: {
      id: "tess",
      consoleId: "tess",
      badge: "CONSOLE 01 \u2022 TRANSIT PHOTOMETRY",
      title: "Spotting Worlds in TESS Light Curves",
      summary: "Space telescopes watch a star\u2019s brightness over weeks. When a planet crosses in front of the star, it creates a tiny repeating dip called a Transit.",
      steps: [
        "Adjust the Noise Filter and Baseline Detrending sliders to calm stellar interference.",
        "Press Recalibrate Sensors to send a clean calibration pulse across the telescope feed.",
        "Tap or click all 3 repeating brightness dips on the graph to measure the planet\u2019s size and orbital year!"
      ],
      terms: ["transit", "light_curve", "detrending", "orbital_period"]
    },
    rv: {
      id: "rv",
      consoleId: "rv",
      badge: "CONSOLE 02 \u2022 DOPPLER SPECTROSCOPY",
      title: "Weighing Planets via Star Wobble",
      summary: "A light curve tells us a planet\u2019s width, but not its weight! Gravity makes the host star wobble back and forth, shifting its light slightly blue and red (Doppler Shift).",
      steps: [
        "Use the Velocity Amplitude (K) slider to match how tall the wobble wave is\u2014heavier objects pull harder!",
        "Use the Orbital Phase slider to slide the wave left or right until it hugs the observed dots.",
        "Watch the scale carefully: a huge wobble in km/s means the companion is actually another star (an Eclipsing Binary), not a planet!"
      ],
      terms: ["radial_velocity", "doppler_shift", "eclipsing_binary"]
    },
    jwst: {
      id: "jwst",
      consoleId: "jwst",
      badge: "CONSOLE 03 \u2022 JWST INFRARED SPECTRA",
      title: "Decoding Alien Atmospheres",
      summary: "When starlight shines through a planet\u2019s air, each gas absorbs specific infrared wavelengths, leaving tall peaks in the Transmission Spectrum.",
      steps: [
        "Toggle molecular reference templates (H\u2082O, CO\u2082, CH\u2084, O\u2083, SO\u2082) to overlay their colored absorption bands.",
        "Keep ONLY the molecules whose colored bands line up with the real bumps in the JWST data.",
        "Press Verify Atmosphere to check for water, biosignature pairs, or volcanic/abiotic gases."
      ],
      terms: ["spectrum", "biosignature", "false_positive"]
    },
    dossier: {
      id: "dossier",
      consoleId: "dossier",
      badge: "CONSOLE 04 \u2022 PUBLICATION DOSSIER",
      title: "Synthesize Evidence & Publish",
      summary: "You have gathered Radius (TESS), Mass & Density (Radial Velocity), and Atmospheric Chemistry (JWST). Now combine every clue like a real Observatory Director!",
      steps: [
        "Review the synchronized telemetry summary from Consoles 1\u20133.",
        "Check if the planet is rocky, gassy, volcanic, or an abiotic false positive.",
        "Select the accurate world classification and publish your peer-reviewed Discovery Dossier to unlock the next target!"
      ],
      terms: ["habitable_zone", "false_positive", "biosignature"]
    }
  };

  // src/data/worlds.ts
  var MOLECULES = {
    H2O: {
      id: "H2O",
      formula: "H\u2082O",
      name: "Water Vapor",
      color: "#38bdf8",
      bands: [
        { center: 1.4, width: 0.2, strength: 0.9 },
        { center: 2.7, width: 0.26, strength: 1 }
      ],
      role: "Key ingredient for liquid oceans and Earth-like chemistry.",
      glossaryKey: "habitable_zone"
    },
    CO2: {
      id: "CO2",
      formula: "CO\u2082",
      name: "Carbon Dioxide",
      color: "#fbbf24",
      bands: [{ center: 4.3, width: 0.25, strength: 1.05 }],
      role: "Greenhouse gas found in both habitable and volcanic worlds.",
      glossaryKey: "spectrum"
    },
    CH4: {
      id: "CH4",
      formula: "CH\u2084",
      name: "Methane",
      color: "#a78bfa",
      bands: [{ center: 3.3, width: 0.24, strength: 0.95 }],
      role: "Common in thick hydrogen-rich Sub-Neptune atmospheres.",
      glossaryKey: "spectrum"
    },
    O3: {
      id: "O3",
      formula: "O\u2083",
      name: "Ozone",
      color: "#34d399",
      bands: [{ center: 4.75, width: 0.22, strength: 0.85 }],
      role: "Forms from oxygen\u2014a strong biosignature when paired with H\u2082O.",
      glossaryKey: "biosignature"
    },
    SO2: {
      id: "SO2",
      formula: "SO\u2082",
      name: "Sulfur Dioxide",
      color: "#fb7185",
      bands: [{ center: 4, width: 0.22, strength: 0.92 }],
      role: "Volcanic / abiotic haze marker pointing to scorching lava or stellar contamination.",
      glossaryKey: "false_positive"
    }
  };
  var MOLECULE_ORDER = ["H2O", "CO2", "CH4", "O3", "SO2"];
  var CLASSIFICATIONS = [
    {
      id: "ocean",
      title: "Temperate Ocean World",
      subtitle: "Habitable-zone rocky/oceanic world with H\u2082O & biosignature clues",
      accent: "#38bdf8"
    },
    {
      id: "subneptune",
      title: "Sub-Neptune",
      subtitle: "Low-density world wrapped in a thick H\u2082O / CH\u2084 gas envelope",
      accent: "#a78bfa"
    },
    {
      id: "superearth",
      title: "Volcanic Super-Earth",
      subtitle: "High-density rocky world with scorching CO\u2082 / SO\u2082 volcanic haze",
      accent: "#f59e0b"
    },
    {
      id: "false_positive",
      title: "Abiotic False Positive",
      subtitle: "Eclipsing binary star or non-planetary signal mimicking a planet",
      accent: "#fb7185"
    }
  ];
  var WORLDS = [
    {
      id: "aurelia_4b",
      index: 0,
      name: "Aurelia-4b",
      designation: "TIC-40219.01",
      sector: "Cygnus Rim \u2022 Sector 14",
      starType: "K2V Orange Dwarf",
      starRadiusSolar: 0.78,
      starTempK: 4920,
      distanceLy: 42.6,
      spritePath: "assets/sprites/world_ocean.png",
      difficultyLabel: "TUTORIAL TARGET",
      briefing: "A calm orange dwarf star showing promising rhythmic brightness dips. Guide the observatory through its first full discovery pipeline!",
      periodDays: 14,
      transitCenters: [5, 19, 33],
      transitDepthPct: 0.068,
      transitDurationDays: 1.5,
      transitShape: "u-shape",
      noiseAmplitude: 0.022,
      driftAmplitude: 0.026,
      targetFilter: 64,
      targetDetrend: 58,
      estimatedRadiusEarth: 1.44,
      rvAmplitude: 2.1,
      rvMaxScale: 8,
      rvUnit: "m/s",
      rvPhase: 0.25,
      estimatedMassLabel: "3.2 M\u2295",
      estimatedMassEarth: 3.2,
      densityGcm3: 5.9,
      isBinaryFalsePositive: false,
      rvVerdict: "Confirmed Planetary Mass (3.2 M\u2295) \u2014 Solid/Oceanic Bulk Density",
      presentMolecules: ["H2O", "CO2", "O3"],
      spectrumSummary: "Clear Water Vapor (H\u2082O), Carbon Dioxide (CO\u2082), and Ozone (O\u2083) detected.",
      biosignatureNote: "H\u2082O + O\u2083 biosignature pair detected inside the habitable zone!",
      equilibriumTempK: 284,
      habitableZone: true,
      correctClassification: "ocean",
      classificationExplanation: "At 1.44 R\u2295, 3.2 M\u2295, and 284 K (11\xB0C), Aurelia-4b sits squarely in the habitable zone with liquid-water oceans and an oxygen-derived ozone signature.",
      discoveryHeadline: "Aurelia-4b Confirmed as Prime Temperate Ocean World!"
    },
    {
      id: "vespera_12d",
      index: 1,
      name: "Vespera-12d",
      designation: "TIC-88412.02",
      sector: "Lyra Drift \u2022 Sector 29",
      starType: "G4V Yellow Dwarf",
      starRadiusSolar: 0.94,
      starTempK: 5620,
      distanceLy: 78.3,
      spritePath: "assets/sprites/world_subneptune.png",
      difficultyLabel: "INTERMEDIATE",
      briefing: "A Sun-like star with stronger baseline drift. Determine whether this large transiting body is a rocky giant or a puffy gas-wrapped world.",
      periodDays: 11.5,
      transitCenters: [6, 17.5, 29],
      transitDepthPct: 0.095,
      transitDurationDays: 1.8,
      transitShape: "u-shape",
      noiseAmplitude: 0.032,
      driftAmplitude: 0.044,
      targetFilter: 74,
      targetDetrend: 76,
      estimatedRadiusEarth: 2.86,
      rvAmplitude: 3.8,
      rvMaxScale: 10,
      rvUnit: "m/s",
      rvPhase: 0.6,
      estimatedMassLabel: "8.4 M\u2295",
      estimatedMassEarth: 8.4,
      densityGcm3: 1.98,
      isBinaryFalsePositive: false,
      rvVerdict: "Confirmed Planetary Mass (8.4 M\u2295) \u2014 Low Density (1.98 g/cm\xB3) Thick Gas Envelope",
      presentMolecules: ["H2O", "CH4", "CO2"],
      spectrumSummary: "Strong Methane (CH\u2084), Water Vapor (H\u2082O), and CO\u2082 in a puffy envelope.",
      biosignatureNote: "No O\u2083 biosignature; methane + low density confirm a hydrogen-rich mini-Neptune.",
      equilibriumTempK: 348,
      habitableZone: false,
      correctClassification: "subneptune",
      classificationExplanation: "Even though Vespera-12d is 2.86\xD7 wider than Earth, its low bulk density (1.98 g/cm\xB3) and methane-rich spectrum prove it is a gassy Sub-Neptune.",
      discoveryHeadline: "Vespera-12d Characterized as Methane-Rich Sub-Neptune!"
    },
    {
      id: "kestrel_9c",
      index: 2,
      name: "Kestrel-9c",
      designation: "TIC-51904.01",
      sector: "Orion Spur \u2022 Sector 41",
      starType: "M1V Active Red Dwarf",
      starRadiusSolar: 0.52,
      starTempK: 3640,
      distanceLy: 31.4,
      spritePath: "assets/sprites/world_superearth.png",
      difficultyLabel: "ADVANCED",
      briefing: "An active red dwarf crackling with stellar flares! Filter heavy sensor noise and check if this tight-orbit world is habitable or volcanically hostile.",
      periodDays: 8.5,
      transitCenters: [7.5, 16, 24.5],
      transitDepthPct: 0.086,
      transitDurationDays: 1.35,
      transitShape: "u-shape",
      noiseAmplitude: 0.042,
      driftAmplitude: 0.042,
      targetFilter: 84,
      targetDetrend: 72,
      estimatedRadiusEarth: 1.66,
      rvAmplitude: 6.4,
      rvMaxScale: 12,
      rvUnit: "m/s",
      rvPhase: 0.4,
      estimatedMassLabel: "6.9 M\u2295",
      estimatedMassEarth: 6.9,
      densityGcm3: 8.1,
      isBinaryFalsePositive: false,
      rvVerdict: "Confirmed Planetary Mass (6.9 M\u2295) \u2014 Ultra-Dense Rocky/Iron Core (8.1 g/cm\xB3)",
      presentMolecules: ["CO2", "SO2"],
      spectrumSummary: "Dense Carbon Dioxide (CO\u2082) and Volcanic Sulfur Dioxide (SO\u2082) haze.",
      biosignatureNote: "Abiotic volcanic outgassing (SO\u2082) at 615 K \u2014 far too scorching for surface oceans.",
      equilibriumTempK: 615,
      habitableZone: false,
      correctClassification: "superearth",
      classificationExplanation: "Kestrel-9c\u2019s dense 8.1 g/cm\xB3 iron-rock core, blistering 615 K orbit, and SO\u2082 volcanic haze classify it as a scorching Volcanic Super-Earth.",
      discoveryHeadline: "Kestrel-9c Catalogued as Active Volcanic Super-Earth!"
    },
    {
      id: "helios_7b",
      index: 3,
      name: "Helios-7B",
      designation: "TIC-99210.04",
      sector: "Vela Frontier \u2022 Sector 58",
      starType: "F8V Yellow-White Star",
      starRadiusSolar: 1.18,
      starTempK: 6210,
      distanceLy: 164,
      spritePath: "assets/sprites/world_binary.png",
      difficultyLabel: "CAPSTONE CHALLENGE",
      briefing: "Alert: Candidate shows unusually sharp V-shaped dips and extreme telemetry. Cross-check all consoles carefully to avoid publishing a false alarm!",
      periodDays: 10.5,
      transitCenters: [5.5, 16, 26.5],
      transitDepthPct: 0.112,
      transitDurationDays: 1.7,
      transitShape: "v-shape",
      noiseAmplitude: 0.036,
      driftAmplitude: 0.052,
      targetFilter: 76,
      targetDetrend: 86,
      estimatedRadiusEarth: 3.75,
      rvAmplitude: 14.8,
      rvMaxScale: 24,
      rvUnit: "km/s",
      rvPhase: 0.75,
      estimatedMassLabel: "0.12 M\u2609 (39,900 M\u2295)",
      estimatedMassEarth: 39900,
      densityGcm3: 24,
      isBinaryFalsePositive: true,
      rvVerdict: "WARNING: 14.8 km/s Stellar Wobble \u2014 Companion is a Red Dwarf Star!",
      presentMolecules: ["SO2"],
      spectrumSummary: "Stellar blend contamination & abiotic sulfur feature \u2014 no planetary atmosphere.",
      biosignatureNote: "FALSE POSITIVE ALERT: Grazing V-shaped dips + km/s Doppler shift = Eclipsing Binary!",
      equilibriumTempK: 1480,
      habitableZone: false,
      correctClassification: "false_positive",
      classificationExplanation: "Sharp V-shaped eclipses and a massive 14.8 km/s Doppler wobble expose Helios-7B as an Eclipsing Binary red dwarf star\u2014not an exoplanet!",
      discoveryHeadline: "False Positive Caught! Helios-7B Flagged as Eclipsing Binary."
    }
  ];

  // src/renderers/backdrop.ts
  var BackdropRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    stars = [];
    time = 0;
    width = 1280;
    height = 720;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for backdrop");
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/backgrounds/observatory_backdrop.png";
      let seed = 4219;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const hues = ["#e0f2fe", "#fef3c7", "#bae6fd", "#c4b5fd", "#ffffff"];
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: rand(),
          y: rand(),
          r: 0.6 + rand() * 1.6,
          phase: rand() * Math.PI * 2,
          speed: 0.6 + rand() * 1.8,
          hue: hues[Math.floor(rand() * hues.length)]
        });
      }
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    update(dt) {
      this.time += dt;
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#050914";
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady) {
        const imgRatio = this.bgImage.naturalWidth / Math.max(1, this.bgImage.naturalHeight);
        const viewRatio = w / Math.max(1, h);
        let drawW = w * 1.04;
        let drawH = h * 1.04;
        if (viewRatio > imgRatio) {
          drawH = drawW / imgRatio;
        } else {
          drawW = drawH * imgRatio;
        }
        const ox = (w - drawW) * 0.5 + Math.sin(this.time * 0.08) * 10;
        const oy = (h - drawH) * 0.5 + Math.cos(this.time * 0.06) * 8;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
        ctx.restore();
      }
      const vignette = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        Math.min(w, h) * 0.15,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.75
      );
      vignette.addColorStop(0, "rgba(8, 22, 48, 0.05)");
      vignette.addColorStop(1, "rgba(3, 7, 16, 0.68)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.52);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.07)";
      ctx.lineWidth = 1;
      const baseR = Math.min(w, h) * 0.36;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, baseR + i * 70, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.rotate(this.time * 0.025);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.06)";
      ctx.setLineDash([6, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR + 35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      for (const s of this.stars) {
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
        ctx.fillStyle = s.hue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  };

  // src/renderers/jwstPlot.ts
  var JwstPlotRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 300;
    minWave = 1;
    maxWave = 5.4;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for JWST plot");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    evalSpectrum(wave, molecules) {
      let val = 0.16;
      for (const id of molecules) {
        const spec = MOLECULES[id];
        if (!spec) continue;
        for (const b of spec.bands) {
          const d = (wave - b.center) / b.width;
          val += b.strength * 0.68 * Math.exp(-0.5 * d * d);
        }
      }
      return Math.min(1.05, val);
    }
    render(world, prog) {
      this.resize();
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const pad = { left: 54, right: 20, top: 28, bottom: 38 };
      const plotW = Math.max(10, w - pad.left - pad.right);
      const plotH = Math.max(10, h - pad.top - pad.bottom);
      ctx.fillStyle = "#071124";
      ctx.fillRect(0, 0, w, h);
      const waveToX = (lam) => pad.left + (lam - this.minWave) / (this.maxWave - this.minWave) * plotW;
      const absToY = (a) => pad.top + (1 - a / 1.15) * plotH;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      ctx.font = '10px "SpaceMono", monospace';
      ctx.fillStyle = "#7dd3fc";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let a = 0; a <= 1; a += 0.25) {
        const y = absToY(a);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + plotW, y);
        ctx.stroke();
        ctx.fillText(`${Math.round(a * 100)}%`, pad.left - 7, y);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let lam = 1; lam <= 5; lam += 0.5) {
        const x = waveToX(lam);
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();
        ctx.fillText(`${lam.toFixed(1)}\u03BCm`, x, pad.top + plotH + 7);
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = '10px "ChakraPetch", sans-serif';
      ctx.fillText("INFRARED WAVELENGTH (MICRONS \u2022 JWST NIRSpec)", pad.left + plotW * 0.5, h - 12);
      for (const id of prog.selectedMolecules) {
        const spec = MOLECULES[id];
        if (!spec) continue;
        for (const b of spec.bands) {
          const x1 = waveToX(b.center - b.width * 1.15);
          const x2 = waveToX(b.center + b.width * 1.15);
          ctx.save();
          ctx.fillStyle = `${spec.color}28`;
          ctx.fillRect(x1, pad.top, x2 - x1, plotH);
          ctx.strokeStyle = `${spec.color}99`;
          ctx.lineWidth = 1.3;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(waveToX(b.center), pad.top);
          ctx.lineTo(waveToX(b.center), pad.top + plotH);
          ctx.stroke();
          ctx.fillStyle = spec.color;
          ctx.font = 'bold 11px "SpaceMono", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(spec.formula, waveToX(b.center), pad.top + 5);
          ctx.restore();
        }
      }
      if (prog.selectedMolecules.length > 0) {
        ctx.save();
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const lam = this.minWave + i / 140 * (this.maxWave - this.minWave);
          const y = absToY(this.evalSpectrum(lam, prog.selectedMolecules));
          const x = waveToX(lam);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = "rgba(224, 242, 254, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const lam = this.minWave + i / 140 * (this.maxWave - this.minWave);
        const y = absToY(this.evalSpectrum(lam, world.presentMolecules));
        const x = waveToX(lam);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      const pointCount = 34;
      for (let i = 0; i < pointCount; i++) {
        const lam = this.minWave + (i + 0.5) / pointCount * (this.maxWave - this.minWave);
        const jitter = Math.sin(i * 11.7 + world.index * 3.1) * 0.028;
        const val = Math.max(0.05, this.evalSpectrum(lam, world.presentMolecules) + jitter);
        const x = waveToX(lam);
        const y = absToY(val);
        ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y - 7);
        ctx.lineTo(x, y + 7);
        ctx.stroke();
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  // src/renderers/rvPlot.ts
  var RvPlotRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 300;
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for RV plot");
      this.ctx = ctx;
    }
    update(dt) {
      this.time += dt;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    /** Returns 0..100 fit score for the player's current amplitude & phase guess */
    getFitScore(world, prog) {
      const ampErr = Math.abs(prog.rvAmplitudeGuess - world.rvAmplitude) / world.rvMaxScale;
      let phaseDiff = Math.abs(prog.rvPhaseGuess - world.rvPhase);
      if (phaseDiff > 0.5) phaseDiff = 1 - phaseDiff;
      const score = Math.max(0, 1 - ampErr * 2.6 - phaseDiff * 2.8);
      return Math.round(score * 100);
    }
    render(world, prog) {
      this.resize();
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#071124";
      ctx.fillRect(0, 0, w, h);
      const stripH = 56;
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.fillRect(0, 0, w, stripH);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
      ctx.beginPath();
      ctx.moveTo(0, stripH);
      ctx.lineTo(w, stripH);
      ctx.stroke();
      const orbitalAngle = this.time * 1.45;
      const dopplerNorm = Math.sin(orbitalAngle);
      const cx = 62;
      const cy = stripH * 0.5;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 28, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      const px = cx + Math.cos(orbitalAngle) * 28;
      const py = cy + Math.sin(orbitalAngle) * 12;
      ctx.fillStyle = world.isBinaryFalsePositive ? "#fb7185" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(px, py, world.isBinaryFalsePositive ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      const wobbleAmp = world.isBinaryFalsePositive ? 7.5 : 3.2;
      const sx = cx - Math.cos(orbitalAngle) * wobbleAmp;
      const sy = cy - Math.sin(orbitalAngle) * (wobbleAmp * 0.45);
      ctx.save();
      ctx.fillStyle = "#fde68a";
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const barX = 112;
      const barW = Math.max(80, w - barX - 18);
      const barY = 14;
      const barH = 18;
      const specGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      specGrad.addColorStop(0, "#3b82f6");
      specGrad.addColorStop(0.28, "#22d3ee");
      specGrad.addColorStop(0.55, "#4ade80");
      specGrad.addColorStop(0.78, "#facc15");
      specGrad.addColorStop(1, "#ef4444");
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 4);
      ctx.fill();
      const lineFracs = [0.22, 0.46, 0.72, 0.85];
      const shiftPx = dopplerNorm * (world.isBinaryFalsePositive ? 13 : 5.5);
      ctx.strokeStyle = "#030712";
      ctx.lineWidth = 2.4;
      for (const f of lineFracs) {
        const lx = barX + f * barW + shiftPx;
        ctx.beginPath();
        ctx.moveTo(lx, barY);
        ctx.lineTo(lx, barY + barH);
        ctx.stroke();
      }
      ctx.font = 'bold 10px "SpaceMono", monospace';
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillStyle = dopplerNorm < 0 ? "#38bdf8" : "#fb7185";
      ctx.fillText(
        dopplerNorm < 0 ? "\u25C0 BLUESHIFT (TOWARD EARTH)" : "REDSHIFT (AWAY FROM EARTH) \u25B6",
        barX,
        barY + barH + 5
      );
      const pad = { left: 56, right: 20, top: stripH + 18, bottom: 34 };
      const plotW = Math.max(10, w - pad.left - pad.right);
      const plotH = Math.max(10, h - pad.top - pad.bottom);
      const maxV = world.rvMaxScale;
      const phaseToX = (p) => pad.left + p * plotW;
      const velToY = (v) => pad.top + (maxV - v) / (2 * maxV) * plotH;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      const yVals = [maxV, maxV * 0.5, 0, -maxV * 0.5, -maxV];
      ctx.font = '10px "SpaceMono", monospace';
      ctx.fillStyle = "#7dd3fc";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const v of yVals) {
        const y = velToY(v);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + plotW, y);
        ctx.stroke();
        ctx.fillText(`${v > 0 ? "+" : ""}${v.toFixed(1)}`, pad.left - 7, y);
      }
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.left, velToY(0));
      ctx.lineTo(pad.left + plotW, velToY(0));
      ctx.stroke();
      ctx.restore();
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i <= 4; i++) {
        const p = i * 0.25;
        const x = phaseToX(p);
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();
        ctx.fillText(p.toFixed(2), x, pad.top + plotH + 6);
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = '10px "ChakraPetch", sans-serif';
      ctx.fillText(
        `ORBITAL PHASE (0.0 \u2013 1.0)  \u2022  VELOCITY UNIT: ${world.rvUnit.toUpperCase()}`,
        pad.left + plotW * 0.5,
        h - 12
      );
      const obsCount = 16;
      for (let i = 0; i < obsCount; i++) {
        const p = (i + 0.5) / obsCount;
        const jitter = Math.sin(i * 19.3 + world.index * 5) * maxV * 0.032;
        const v = world.rvAmplitude * Math.sin((p - world.rvPhase) * Math.PI * 2) + jitter;
        const x = phaseToX(p);
        const y = velToY(v);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y - 6);
        ctx.lineTo(x, y + 6);
        ctx.stroke();
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      const fit = this.getFitScore(world, prog);
      const aligned = fit >= 88;
      ctx.save();
      ctx.strokeStyle = aligned ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 2.8;
      ctx.shadowColor = aligned ? "#34d399" : "#38bdf8";
      ctx.shadowBlur = aligned ? 12 : 6;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const p = i / 120;
        const v = prog.rvAmplitudeGuess * Math.sin((p - prog.rvPhaseGuess) * Math.PI * 2);
        const x = phaseToX(p);
        const y = Math.max(pad.top, Math.min(pad.top + plotH, velToY(v)));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      if (world.isBinaryFalsePositive) {
        ctx.save();
        ctx.fillStyle = "rgba(136, 19, 55, 0.84)";
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 1;
        const msg = "SCALE ALERT: KM/S (1,000\xD7 PLANETARY WOBBLE!)";
        const tw = ctx.measureText(msg).width + 20;
        ctx.beginPath();
        ctx.roundRect(pad.left + plotW - tw - 6, pad.top + 6, tw, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fecdd3";
        ctx.font = 'bold 10px "SpaceMono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(msg, pad.left + plotW - tw * 0.5 - 6, pad.top + 17);
        ctx.restore();
      }
    }
  };

  // src/renderers/tessPlot.ts
  var TessPlotRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 300;
    pad = { left: 56, right: 20, top: 26, bottom: 38 };
    maxDays = 38;
    pulse = { active: false, progress: 0 };
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for TESS plot");
      this.ctx = ctx;
    }
    triggerPulseWave() {
      this.pulse.active = true;
      this.pulse.progress = 0;
    }
    update(dt) {
      this.time += dt;
      if (this.pulse.active) {
        this.pulse.progress += dt * 1.15;
        if (this.pulse.progress >= 1.25) {
          this.pulse.active = false;
          this.pulse.progress = 0;
        }
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    /** Returns index (0..2) of transit dip if click/tap landed near it, else -1 */
    hitTestTransit(clientX, clientY, world) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const plotW = this.width - this.pad.left - this.pad.right;
      if (x < this.pad.left - 12 || x > this.width - this.pad.right + 12) return -1;
      if (y < this.pad.top - 10 || y > this.height - this.pad.bottom + 14) return -1;
      const clickedDay = (x - this.pad.left) / Math.max(1, plotW) * this.maxDays;
      let bestIdx = -1;
      let bestDist = Infinity;
      world.transitCenters.forEach((center, idx) => {
        const dist = Math.abs(clickedDay - center);
        if (dist < 2.35 && dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    }
    seededNoise(seed) {
      const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return (x - Math.floor(x)) * 2 - 1;
    }
    evalDip(day, world) {
      let dip = 0;
      const halfDur = world.transitDurationDays * 0.5;
      for (const c of world.transitCenters) {
        const d = Math.abs(day - c);
        if (d < halfDur) {
          if (world.transitShape === "v-shape") {
            dip = Math.max(dip, world.transitDepthPct * (1 - d / halfDur));
          } else {
            const norm = d / halfDur;
            const profile = norm < 0.55 ? 1 : Math.cos((norm - 0.55) / 0.45 * (Math.PI / 2));
            dip = Math.max(dip, world.transitDepthPct * Math.max(0, profile));
          }
        }
      }
      return dip;
    }
    getCalibrationQuality(world, prog) {
      const filterDiff = Math.abs(prog.filterValue - world.targetFilter);
      const detrendDiff = Math.abs(prog.detrendValue - world.targetDetrend);
      const filterScore = Math.max(0, 1 - filterDiff / 45);
      const detrendScore = Math.max(0, 1 - detrendDiff / 45);
      return Math.round((filterScore * 0.5 + detrendScore * 0.5) * 100);
    }
    render(world, prog) {
      this.resize();
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const { left, right, top, bottom } = this.pad;
      const plotW = Math.max(10, w - left - right);
      const plotH = Math.max(10, h - top - bottom);
      ctx.fillStyle = "#071124";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      const yTicks = [1.0005, 1, 0.9995, 0.999, 0.9985];
      const minFlux = 0.9983;
      const maxFlux = 1.0007;
      const fluxToY = (flux) => top + (maxFlux - flux) / (maxFlux - minFlux) * plotH;
      const dayToX = (day) => left + day / this.maxDays * plotW;
      ctx.font = '11px "SpaceMono", monospace';
      ctx.fillStyle = "#7dd3fc";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const f of yTicks) {
        const y = fluxToY(f);
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + plotW, y);
        ctx.stroke();
        ctx.fillText(f.toFixed(4), left - 7, y);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let d = 0; d <= this.maxDays; d += 5) {
        const x = dayToX(d);
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + plotH);
        ctx.stroke();
        ctx.fillText(`${d}d`, x, top + plotH + 7);
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = '11px "ChakraPetch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("OBSERVATION TIME (DAYS)", left + plotW * 0.5, h - 13);
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(left, fluxToY(1));
      ctx.lineTo(left + plotW, fluxToY(1));
      ctx.stroke();
      ctx.restore();
      const filterResidual = 0.14 + 0.86 * Math.min(1, Math.abs(prog.filterValue - world.targetFilter) / 55);
      const detrendResidual = 0.06 + 0.94 * Math.min(1, Math.abs(prog.detrendValue - world.targetDetrend) / 55);
      const cleanBonus = prog.recalibrated ? 0.62 : 1;
      const quality = this.getCalibrationQuality(world, prog);
      world.transitCenters.forEach((center, idx) => {
        const x = dayToX(center);
        const isMarked = prog.markedTransits[idx];
        if (isMarked) {
          const grad = ctx.createLinearGradient(x - 16, top, x + 16, top);
          grad.addColorStop(0, "rgba(52, 211, 153, 0)");
          grad.addColorStop(0.5, "rgba(52, 211, 153, 0.24)");
          grad.addColorStop(1, "rgba(52, 211, 153, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(x - 16, top, 32, plotH);
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x, top);
          ctx.lineTo(x, top + plotH);
          ctx.stroke();
          ctx.fillStyle = "#34d399";
          ctx.font = 'bold 11px "SpaceMono", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(`T${idx + 1} LOCK`, x, top + 4);
        } else if (prog.recalibrated && quality >= 70) {
          const pulseAlpha = 0.22 + 0.2 * Math.sin(this.time * 4 + idx);
          const dipY = fluxToY(1 - world.transitDepthPct * 0.01);
          ctx.strokeStyle = `rgba(251, 191, 36, ${pulseAlpha.toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x, dipY, 13 + Math.sin(this.time * 3.5) * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      const sampleCount = 190;
      const smoothPoints = [];
      for (let i = 0; i <= sampleCount; i++) {
        const day = i / sampleCount * this.maxDays;
        const dip = this.evalDip(day, world);
        const drift = world.driftAmplitude * 0.01 * detrendResidual * cleanBonus * (Math.sin(day * 0.24 + world.index * 1.4) * 0.7 + Math.cos(day * 0.11) * 0.3);
        const noise = world.noiseAmplitude * 0.01 * filterResidual * cleanBonus * this.seededNoise(i + world.index * 500);
        const flux = 1 - dip * 0.01 + drift + noise;
        const x = dayToX(day);
        const y = Math.max(top + 2, Math.min(top + plotH - 2, fluxToY(flux)));
        ctx.fillStyle = "rgba(125, 211, 252, 0.55)";
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
        const smoothFlux = 1 - dip * 0.01 + drift * 0.85 + noise * 0.28;
        smoothPoints.push({
          x,
          y: Math.max(top + 2, Math.min(top + plotH - 2, fluxToY(smoothFlux)))
        });
      }
      ctx.save();
      ctx.strokeStyle = prog.recalibrated && quality >= 70 ? "#38bdf8" : "#7dd3fc";
      ctx.lineWidth = 2.2;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = prog.recalibrated ? 10 : 4;
      ctx.beginPath();
      smoothPoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
      if (this.pulse.active) {
        const waveX = left + this.pulse.progress * plotW;
        const bandW = 76;
        const grad = ctx.createLinearGradient(waveX - bandW, top, waveX + 20, top);
        grad.addColorStop(0, "rgba(56, 189, 248, 0)");
        grad.addColorStop(0.65, "rgba(56, 189, 248, 0.28)");
        grad.addColorStop(0.92, "rgba(52, 211, 153, 0.62)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, top, plotW, plotH);
        ctx.clip();
        ctx.fillStyle = grad;
        ctx.fillRect(waveX - bandW, top, bandW + 20, plotH);
        ctx.strokeStyle = "#6ee7b7";
        ctx.lineWidth = 2.6;
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(waveX, top);
        ctx.lineTo(waveX, top + plotH);
        ctx.stroke();
        ctx.restore();
      }
      if (prog.recalibrated && quality >= 70) {
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
        ctx.strokeStyle = world.transitShape === "v-shape" ? "#fb7185" : "#38bdf8";
        ctx.lineWidth = 1;
        const label = world.transitShape === "v-shape" ? "PROFILE: SHARP V-SHAPE (CHECK RV!)" : "PROFILE: FLAT U-SHAPE TRANSIT";
        const tw = ctx.measureText(label).width + 18;
        ctx.beginPath();
        ctx.roundRect(left + plotW - tw - 6, top + 6, tw, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = world.transitShape === "v-shape" ? "#fda4af" : "#bae6fd";
        ctx.font = 'bold 10px "SpaceMono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, left + plotW - tw * 0.5 - 6, top + 17);
        ctx.restore();
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "exoplanet_archive_save_v1";
  function createDefaultWorldProgress(world) {
    return {
      filterValue: 22,
      detrendValue: 18,
      recalibrated: false,
      markedTransits: [false, false, false],
      tessLocked: false,
      rvAmplitudeGuess: Math.round(world.rvMaxScale * 0.45 * 10) / 10,
      rvPhaseGuess: 0.05,
      rvLocked: false,
      selectedMolecules: [],
      jwstLocked: false,
      selectedClassification: null,
      published: false
    };
  }
  function createDefaultSave() {
    const worlds = {};
    for (const w of WORLDS) {
      worlds[w.id] = createDefaultWorldProgress(w);
    }
    return {
      schemaVersion: 1,
      currentWorldIndex: 0,
      activeConsole: "tess",
      score: 0,
      tutorialStep: 0,
      tutorialCompleted: false,
      seenWizards: [],
      worlds
    };
  }
  function hydrateSave(raw) {
    const base = createDefaultSave();
    if (!raw || typeof raw !== "object") return base;
    const obj = raw;
    const mergedWorlds = {};
    for (const w of WORLDS) {
      const def = createDefaultWorldProgress(w);
      const saved = obj.worlds?.[w.id];
      mergedWorlds[w.id] = saved ? {
        ...def,
        ...saved,
        markedTransits: Array.isArray(saved.markedTransits) && saved.markedTransits.length === 3 ? saved.markedTransits.map(Boolean) : def.markedTransits,
        selectedMolecules: Array.isArray(saved.selectedMolecules) ? saved.selectedMolecules.filter((m) => Boolean(MOLECULES[m])) : []
      } : def;
    }
    return {
      ...base,
      currentWorldIndex: typeof obj.currentWorldIndex === "number" && obj.currentWorldIndex >= 0 && obj.currentWorldIndex < WORLDS.length ? obj.currentWorldIndex : 0,
      activeConsole: obj.activeConsole === "tess" || obj.activeConsole === "rv" || obj.activeConsole === "jwst" || obj.activeConsole === "dossier" ? obj.activeConsole : "tess",
      score: typeof obj.score === "number" && Number.isFinite(obj.score) ? obj.score : 0,
      tutorialStep: typeof obj.tutorialStep === "number" ? obj.tutorialStep : 0,
      tutorialCompleted: Boolean(obj.tutorialCompleted),
      seenWizards: Array.isArray(obj.seenWizards) ? obj.seenWizards.map(String) : [],
      worlds: mergedWorlds
    };
  }
  var ExoplanetArchiveApp = class {
    screen = "title";
    save = createDefaultSave();
    audio = new ObservatoryAudio();
    backdrop;
    tessRenderer = null;
    rvRenderer = null;
    jwstRenderer = null;
    feedbackMessage = "";
    feedbackKind = "info";
    paused = false;
    lastTs = 0;
    // DOM references
    titleOverlay = document.getElementById("title-overlay");
    appShell = document.getElementById("app-shell");
    victoryOverlay = document.getElementById("victory-overlay");
    worldPillsEl = document.getElementById("world-pills");
    consoleTabsEl = document.getElementById("console-tabs");
    consoleDeckEl = document.getElementById("console-deck");
    scoreChipEl = document.getElementById("score-chip");
    mentorBadgeEl = document.getElementById("mentor-badge");
    mentorTextEl = document.getElementById("mentor-text");
    btnMute = document.getElementById("btn-mute");
    wizardModal = document.getElementById("wizard-modal");
    glossaryModal = document.getElementById("glossary-modal");
    constructor() {
      const bgCanvas = document.getElementById("bg-canvas");
      this.backdrop = new BackdropRenderer(bgCanvas);
      this.bindGlobalEvents();
      this.registerWindowHandle();
      void this.initStorage();
      this.startLoop();
    }
    async initStorage() {
      const raw = await loadState(SAVE_KEY, null);
      this.save = hydrateSave(raw);
      this.syncWindowState();
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12e3 });
    }
    persist() {
      void saveState(SAVE_KEY, this.save);
      this.syncWindowState();
    }
    get currentWorld() {
      return WORLDS[this.save.currentWorldIndex] || WORLDS[0];
    }
    get currentProg() {
      return this.save.worlds[this.currentWorld.id];
    }
    get publishedCount() {
      return WORLDS.filter((w) => this.save.worlds[w.id]?.published).length;
    }
    isWorldUnlocked(index) {
      if (index === 0) return true;
      const prev = WORLDS[index - 1];
      return Boolean(this.save.worlds[prev.id]?.published);
    }
    bindGlobalEvents() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.audio.playLockIn();
        this.startPlaying();
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.audio.playClick();
        this.openGlossary();
      });
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.audio.playClick();
        this.glossaryModal.classList.add("hidden");
      });
      document.getElementById("btn-help")?.addEventListener("click", () => {
        this.audio.playClick();
        this.openWizard(this.save.activeConsole, true);
      });
      document.getElementById("btn-wizard-close")?.addEventListener("click", () => {
        this.audio.playClick();
        this.wizardModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
      });
      document.getElementById("btn-replay")?.addEventListener("click", () => {
        this.audio.playLockIn();
        this.save = createDefaultSave();
        this.persist();
        this.victoryOverlay.classList.add("hidden");
        this.startPlaying();
      });
      document.getElementById("btn-review")?.addEventListener("click", () => {
        this.audio.playClick();
        this.victoryOverlay.classList.add("hidden");
        this.screen = "playing";
        this.appShell.classList.remove("hidden");
        this.renderAll();
      });
      document.addEventListener("click", (ev) => {
        const target = ev.target;
        const termKey = target?.dataset?.term;
        if (termKey && GLOSSARY[termKey]) {
          this.audio.playClick();
          this.openGlossary(termKey);
        }
      });
      window.addEventListener("keydown", (ev) => {
        if (this.screen !== "playing") return;
        const key = ev.key.toLowerCase();
        if (key === "1") this.switchConsole("tess");
        else if (key === "2") this.switchConsole("rv");
        else if (key === "3") this.switchConsole("jwst");
        else if (key === "4") this.switchConsole("dossier");
        else if (key === "g") this.openGlossary();
        else if (key === "m") {
          const muted = this.audio.toggleMute();
          this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
        } else if (ev.key === "Escape") {
          this.wizardModal.classList.add("hidden");
          this.glossaryModal.classList.add("hidden");
        } else if (ev.key === "ArrowRight" || key === "d") {
          this.nudgeActiveControl(1);
        } else if (ev.key === "ArrowLeft" || key === "a") {
          this.nudgeActiveControl(-1);
        } else if (ev.key === "ArrowUp" || key === "w") {
          this.nudgeSecondaryControl(1);
        } else if (ev.key === "ArrowDown" || key === "s") {
          this.nudgeSecondaryControl(-1);
        } else if (ev.key === " " || ev.key === "Enter") {
          if (this.save.activeConsole === "tess") {
            ev.preventDefault();
            document.getElementById("btn-recal")?.click();
          }
        }
      });
      window.addEventListener("resize", () => {
        this.backdrop.resize();
        this.tessRenderer?.resize();
        this.rvRenderer?.resize();
        this.jwstRenderer?.resize();
      });
    }
    nudgeActiveControl(dir) {
      const p = this.currentProg;
      if (this.save.activeConsole === "tess") {
        p.filterValue = Math.max(0, Math.min(100, p.filterValue + dir * 4));
        const sl = document.getElementById("sl-filter");
        if (sl) {
          sl.value = String(p.filterValue);
          sl.dispatchEvent(new Event("input"));
        }
        this.syncWindowState();
      } else if (this.save.activeConsole === "rv") {
        const w = this.currentWorld;
        p.rvAmplitudeGuess = Math.max(0.5, Math.min(w.rvMaxScale, Math.round((p.rvAmplitudeGuess + dir * 0.3) * 10) / 10));
        const sl = document.getElementById("sl-rv-amp");
        if (sl) {
          sl.value = String(p.rvAmplitudeGuess);
          sl.dispatchEvent(new Event("input"));
        }
        this.syncWindowState();
      }
    }
    nudgeSecondaryControl(dir) {
      const p = this.currentProg;
      if (this.save.activeConsole === "tess") {
        p.detrendValue = Math.max(0, Math.min(100, p.detrendValue + dir * 4));
        const sl = document.getElementById("sl-detrend");
        if (sl) {
          sl.value = String(p.detrendValue);
          sl.dispatchEvent(new Event("input"));
        }
        this.syncWindowState();
      } else if (this.save.activeConsole === "rv") {
        p.rvPhaseGuess = Math.max(0, Math.min(1, Math.round((p.rvPhaseGuess + dir * 0.04) * 100) / 100));
        const sl = document.getElementById("sl-rv-phase");
        if (sl) {
          sl.value = String(p.rvPhaseGuess);
          sl.dispatchEvent(new Event("input"));
        }
        this.syncWindowState();
      }
    }
    startPlaying() {
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.appShell.classList.remove("hidden");
      this.btnMute.textContent = this.audio.isMuted() ? "SFX: OFF" : "SFX: ON";
      if (!this.save.seenWizards.includes("tess")) {
        this.save.seenWizards.push("tess");
      }
      this.renderAll();
      this.syncWindowState();
    }
    switchConsole(id) {
      if (this.save.activeConsole === id) return;
      this.audio.playClick();
      this.save.activeConsole = id;
      this.feedbackMessage = "";
      this.persist();
      this.renderAll();
      this.openWizard(id, false);
    }
    selectWorld(index) {
      if (!this.isWorldUnlocked(index)) {
        this.audio.playError();
        return;
      }
      this.audio.playClick();
      this.save.currentWorldIndex = index;
      this.save.activeConsole = "tess";
      this.feedbackMessage = "";
      this.persist();
      this.renderAll();
    }
    openWizard(consoleId, force) {
      const spec = WIZARDS[consoleId];
      if (!spec) return;
      if (!force && this.save.seenWizards.includes(spec.id)) return;
      if (!this.save.seenWizards.includes(spec.id)) {
        this.save.seenWizards.push(spec.id);
        this.persist();
      }
      document.getElementById("wizard-badge").textContent = spec.badge;
      document.getElementById("wizard-title").textContent = spec.title;
      document.getElementById("wizard-summary").textContent = spec.summary;
      const stepsEl = document.getElementById("wizard-steps");
      stepsEl.innerHTML = spec.steps.map((s) => `<li>${s}</li>`).join("");
      const termsEl = document.getElementById("wizard-terms");
      termsEl.innerHTML = spec.terms.map((k) => {
        const g = GLOSSARY[k];
        return g ? `<button type="button" class="term-chip" data-term="${g.key}">? ${g.term}</button>` : "";
      }).join("");
      this.wizardModal.classList.remove("hidden");
    }
    openGlossary(highlightKey) {
      const listEl = document.getElementById("glossary-list");
      listEl.innerHTML = GLOSSARY_LIST.map(
        (g) => `
      <div class="glossary-entry ${g.key === highlightKey ? "highlight" : ""}" id="gloss-${g.key}">
        <h4>${g.term} <span>${g.category}</span></h4>
        <p>${g.plainDefinition}</p>
        <small>Real Observatory Link: ${g.realWorldConnection}</small>
      </div>
    `
      ).join("");
      this.glossaryModal.classList.remove("hidden");
      if (highlightKey) {
        document.getElementById(`gloss-${highlightKey}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    renderAll() {
      this.scoreChipEl.textContent = `SCORE: ${this.save.score}`;
      this.renderWorldPills();
      this.renderConsoleTabs();
      this.renderActiveConsole();
      this.renderMentorGuidance();
      this.syncWindowState();
    }
    renderWorldPills() {
      this.worldPillsEl.innerHTML = "";
      WORLDS.forEach((w, idx) => {
        const unlocked = this.isWorldUnlocked(idx);
        const published = this.save.worlds[w.id]?.published;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `world-pill ${idx === this.save.currentWorldIndex ? "active" : ""} ${published ? "published" : ""} ${!unlocked ? "locked" : ""}`;
        btn.innerHTML = `<span class="pill-dot"></span>${w.name}${published ? " \u2713" : !unlocked ? " \u{1F512}" : ""}`;
        btn.addEventListener("click", () => this.selectWorld(idx));
        this.worldPillsEl.appendChild(btn);
      });
    }
    renderConsoleTabs() {
      const p = this.currentProg;
      const tabs = [
        { id: "tess", num: "01 \u2022 TESS", name: "Light Curve", done: p.tessLocked },
        { id: "rv", num: "02 \u2022 DOPPLER", name: "Radial Velocity", done: p.rvLocked },
        { id: "jwst", num: "03 \u2022 JWST", name: "IR Spectra", done: p.jwstLocked },
        { id: "dossier", num: "04 \u2022 ARCHIVE", name: "Habitability Dossier", done: p.published }
      ];
      this.consoleTabsEl.innerHTML = "";
      for (const t of tabs) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `console-tab ${this.save.activeConsole === t.id ? "active" : ""} ${t.done ? "done" : ""}`;
        btn.innerHTML = `
        <div>
          <span class="tab-num">${t.num}</span>
          <span class="tab-name">${t.name}</span>
        </div>
        <span class="tab-status">${t.done ? "LOCKED" : this.save.activeConsole === t.id ? "ACTIVE" : "OPEN"}</span>
      `;
        btn.addEventListener("click", () => this.switchConsole(t.id));
        this.consoleTabsEl.appendChild(btn);
      }
    }
    renderActiveConsole() {
      this.tessRenderer = null;
      this.rvRenderer = null;
      this.jwstRenderer = null;
      const c = this.save.activeConsole;
      if (c === "tess") this.buildTessConsole();
      else if (c === "rv") this.buildRvConsole();
      else if (c === "jwst") this.buildJwstConsole();
      else this.buildDossierConsole();
    }
    buildTessConsole() {
      const w = this.currentWorld;
      const p = this.currentProg;
      const markedCount = p.markedTransits.filter(Boolean).length;
      this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>TESS Transit Photometry \u2014 ${w.name}</h2>
          <div class="target-meta">${w.designation} \u2022 ${w.starType}</div>
        </div>
        <div class="canvas-frame">
          <canvas id="tess-canvas"></canvas>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3>Sensor Recalibration</h3>
          <div class="slider-row">
            <div class="slider-label">
              <span><span class="vocab-term" data-term="detrending">Noise Filter</span></span>
              <span class="val" id="val-filter">${p.filterValue}%</span>
            </div>
            <input id="sl-filter" type="range" min="0" max="100" value="${p.filterValue}" />
          </div>
          <div class="slider-row">
            <div class="slider-label">
              <span>Baseline Detrending</span>
              <span class="val" id="val-detrend">${p.detrendValue}%</span>
            </div>
            <input id="sl-detrend" type="range" min="0" max="100" value="${p.detrendValue}" />
          </div>
          <div class="action-row">
            <button id="btn-recal" class="btn-secondary" type="button">Recalibrate Sensors (Pulse)</button>
          </div>
        </div>

        <div class="control-box">
          <h3>Transit Measurements</h3>
          <div class="stat-grid">
            <div class="stat-card">
              <div class="k">Signal Clarity</div>
              <div class="v" id="st-clarity">--</div>
            </div>
            <div class="stat-card">
              <div class="k">Dips Marked</div>
              <div class="v ${markedCount === 3 ? "good" : ""}" id="st-dips">${markedCount} / 3</div>
            </div>
            <div class="stat-card">
              <div class="k"><span class="vocab-term" data-term="orbital_period">Orbital Period</span></div>
              <div class="v">${markedCount >= 2 ? `${w.periodDays.toFixed(1)} days` : "Mark \u22652 dips"}</div>
            </div>
            <div class="stat-card">
              <div class="k">Est. Radius</div>
              <div class="v">${markedCount === 3 ? `${w.estimatedRadiusEarth.toFixed(2)} R\u2295` : "Pending"}</div>
            </div>
          </div>
          <div class="action-row">
            <button id="btn-lock-tess" class="btn-primary" type="button" ${markedCount < 3 || p.tessLocked ? "disabled" : ""}>${p.tessLocked ? "TESS DATA LOCKED \u2713" : "LOCK TRANSIT DATA"}</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;
      const canvas = document.getElementById("tess-canvas");
      this.tessRenderer = new TessPlotRenderer(canvas);
      this.updateTessClarityReadout();
      const slFilter = document.getElementById("sl-filter");
      const slDetrend = document.getElementById("sl-detrend");
      const onSliderChange = () => {
        p.filterValue = Number(slFilter.value);
        p.detrendValue = Number(slDetrend.value);
        document.getElementById("val-filter").textContent = `${p.filterValue}%`;
        document.getElementById("val-detrend").textContent = `${p.detrendValue}%`;
        this.updateTessClarityReadout();
        if (this.save.tutorialStep === 0 && (this.tessRenderer?.getCalibrationQuality(w, p) ?? 0) >= 70) {
          this.save.tutorialStep = 1;
          this.renderMentorGuidance();
        }
      };
      slFilter.addEventListener("input", onSliderChange);
      slDetrend.addEventListener("input", onSliderChange);
      document.getElementById("btn-recal")?.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.audio.playPulseWave();
        this.tessRenderer?.triggerPulseWave();
        const quality = this.tessRenderer?.getCalibrationQuality(w, p) ?? 0;
        if (quality >= 70) {
          p.recalibrated = true;
          this.setFeedback(
            `Pulse wave locked! Signal clarity ${quality}%. Tap all 3 repeating brightness dips on the graph.`,
            "success"
          );
          if (this.save.tutorialStep <= 1) this.save.tutorialStep = 2;
        } else {
          this.setFeedback(
            `Clarity is ${quality}%. Tune Noise Filter (~${w.targetFilter}%) & Detrending (~${w.targetDetrend}%) until \u226570%, then recalibrate!`,
            "info"
          );
        }
        this.persist();
        this.updateFeedbackDom();
        this.renderMentorGuidance();
      });
      canvas.addEventListener("pointerdown", (ev) => {
        void this.audio.unlockAndStart();
        const hitIdx = this.tessRenderer?.hitTestTransit(ev.clientX, ev.clientY, w) ?? -1;
        if (hitIdx >= 0) {
          if (!p.markedTransits[hitIdx]) {
            p.markedTransits[hitIdx] = true;
            this.audio.playLockIn();
            const count = p.markedTransits.filter(Boolean).length;
            if (count === 3) {
              this.setFeedback(
                `All 3 transits marked! Period = ${w.periodDays.toFixed(1)} days, Radius \u2248 ${w.estimatedRadiusEarth.toFixed(2)} R\u2295. Click Lock Transit Data!`,
                "success"
              );
              if (this.save.tutorialStep <= 2) this.save.tutorialStep = 3;
            } else {
              this.setFeedback(`Transit T${hitIdx + 1} marked (${count}/3). Spot the remaining dips!`, "info");
            }
            this.persist();
            this.renderActiveConsole();
            this.renderMentorGuidance();
          }
        } else {
          this.audio.playError();
          this.setFeedback(
            "No transit dip at that point. Recalibrate the filters to reveal the 3 downward dips clearly, then tap directly on each dip!",
            "error"
          );
          this.updateFeedbackDom();
        }
      });
      document.getElementById("btn-lock-tess")?.addEventListener("click", () => {
        if (p.tessLocked) return;
        p.tessLocked = true;
        this.save.score += 250;
        if (this.save.tutorialStep <= 3) {
          this.save.tutorialStep = 4;
          this.save.tutorialCompleted = true;
        }
        this.audio.playLockIn();
        this.setFeedback("TESS Photometry locked! Advancing to Console 2 (Radial Velocity)...", "success");
        this.persist();
        this.switchConsole("rv");
      });
    }
    updateTessClarityReadout() {
      const el = document.getElementById("st-clarity");
      if (!el || !this.tessRenderer) return;
      const q = this.tessRenderer.getCalibrationQuality(this.currentWorld, this.currentProg);
      el.textContent = `${q}%`;
      el.className = `v ${q >= 70 ? "good" : ""}`;
    }
    buildRvConsole() {
      const w = this.currentWorld;
      const p = this.currentProg;
      this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>Radial Velocity &amp; Doppler Shift \u2014 ${w.name}</h2>
          <div class="target-meta">Scale: \xB1${w.rvMaxScale.toFixed(1)} ${w.rvUnit}</div>
        </div>
        <div class="canvas-frame">
          <canvas id="rv-canvas"></canvas>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3><span class="vocab-term" data-term="doppler_shift">Doppler Wave</span> Alignment</h3>
          <div class="slider-row">
            <div class="slider-label">
              <span>Velocity Amplitude (K)</span>
              <span class="val" id="val-rv-amp">${p.rvAmplitudeGuess.toFixed(1)} ${w.rvUnit}</span>
            </div>
            <input id="sl-rv-amp" type="range" min="0.5" max="${w.rvMaxScale}" step="0.1" value="${p.rvAmplitudeGuess}" />
          </div>
          <div class="slider-row">
            <div class="slider-label">
              <span>Orbital Phase (\u03C6)</span>
              <span class="val" id="val-rv-phase">${p.rvPhaseGuess.toFixed(2)}</span>
            </div>
            <input id="sl-rv-phase" type="range" min="0" max="1" step="0.01" value="${p.rvPhaseGuess}" />
          </div>
        </div>

        <div class="control-box">
          <h3>Mass &amp; Companion Check</h3>
          <div class="stat-grid">
            <div class="stat-card">
              <div class="k">Curve Fit</div>
              <div class="v" id="st-rv-fit">--</div>
            </div>
            <div class="stat-card">
              <div class="k">Derived Mass</div>
              <div class="v ${w.isBinaryFalsePositive && p.rvLocked ? "warn" : ""}" id="st-rv-mass">${p.rvLocked ? w.estimatedMassLabel : "Align curve"}</div>
            </div>
            <div class="stat-card">
              <div class="k">Bulk Density</div>
              <div class="v">${p.rvLocked ? `${w.densityGcm3.toFixed(1)} g/cm\xB3` : "Pending"}</div>
            </div>
            <div class="stat-card">
              <div class="k">Binary Check</div>
              <div class="v ${w.isBinaryFalsePositive ? "warn" : "good"}">${p.rvLocked ? w.isBinaryFalsePositive ? "BINARY STAR!" : "Planetary" : "Checking"}</div>
            </div>
          </div>
          <div class="action-row">
            <button id="btn-lock-rv" class="btn-primary" type="button" ${p.rvLocked ? "disabled" : ""}>${p.rvLocked ? "MASS DATA LOCKED \u2713" : "LOCK MASS MEASUREMENT"}</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;
      const canvas = document.getElementById("rv-canvas");
      this.rvRenderer = new RvPlotRenderer(canvas);
      this.updateRvFitReadout();
      const slAmp = document.getElementById("sl-rv-amp");
      const slPhase = document.getElementById("sl-rv-phase");
      const onChange = () => {
        p.rvAmplitudeGuess = Number(slAmp.value);
        p.rvPhaseGuess = Number(slPhase.value);
        document.getElementById("val-rv-amp").textContent = `${p.rvAmplitudeGuess.toFixed(1)} ${w.rvUnit}`;
        document.getElementById("val-rv-phase").textContent = p.rvPhaseGuess.toFixed(2);
        this.updateRvFitReadout();
      };
      slAmp.addEventListener("input", onChange);
      slPhase.addEventListener("input", onChange);
      document.getElementById("btn-lock-rv")?.addEventListener("click", () => {
        const fit = this.rvRenderer?.getFitScore(w, p) ?? 0;
        if (fit < 88) {
          this.audio.playError();
          this.setFeedback(
            `Curve fit is ${fit}% (need \u226588%). Slide Velocity Amplitude and Orbital Phase until the blue curve turns emerald green over the golden dots!`,
            "error"
          );
          this.updateFeedbackDom();
          return;
        }
        p.rvLocked = true;
        this.save.score += 250;
        this.audio.playLockIn();
        this.setFeedback(`${w.rvVerdict}. Advancing to Console 3 (JWST Spectra)!`, "success");
        this.persist();
        this.switchConsole("jwst");
      });
    }
    updateRvFitReadout() {
      const el = document.getElementById("st-rv-fit");
      if (!el || !this.rvRenderer) return;
      const fit = this.rvRenderer.getFitScore(this.currentWorld, this.currentProg);
      el.textContent = `${fit}%`;
      el.className = `v ${fit >= 88 ? "good" : ""}`;
    }
    buildJwstConsole() {
      const w = this.currentWorld;
      const p = this.currentProg;
      this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>JWST Infrared Transmission Spectrum \u2014 ${w.name}</h2>
          <div class="target-meta">NIRSpec 1.0 \u2013 5.4 \u03BCm</div>
        </div>
        <div class="canvas-frame">
          <canvas id="jwst-canvas"></canvas>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3><span class="vocab-term" data-term="spectrum">Molecular Reference</span> Templates</h3>
          <div class="molecule-grid" id="mol-grid">
            ${MOLECULE_ORDER.map((id) => {
        const m = MOLECULES[id];
        const active = p.selectedMolecules.includes(id);
        return `
                <button type="button" class="mol-btn ${active ? "active" : ""}" data-mol="${id}" style="--mol-color:${m.color}">
                  <span class="mol-tag">${m.formula}</span>
                  <span class="mol-info">
                    <strong>${m.name}</strong>
                    <small>${m.role}</small>
                  </span>
                  <span class="tab-status">${active ? "ON" : "OFF"}</span>
                </button>
              `;
      }).join("")}
          </div>
          <div class="action-row">
            <button id="btn-lock-jwst" class="btn-primary" type="button" ${p.jwstLocked ? "disabled" : ""}>${p.jwstLocked ? "ATMOSPHERE VERIFIED \u2713" : "VERIFY ATMOSPHERE"}</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;
      const canvas = document.getElementById("jwst-canvas");
      this.jwstRenderer = new JwstPlotRenderer(canvas);
      document.querySelectorAll(".mol-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (p.jwstLocked) return;
          const id = btn.dataset.mol;
          const idx = p.selectedMolecules.indexOf(id);
          if (idx >= 0) {
            p.selectedMolecules.splice(idx, 1);
            this.audio.playBandToggle(false);
          } else {
            p.selectedMolecules.push(id);
            this.audio.playBandToggle(true);
          }
          this.persist();
          this.buildJwstConsole();
        });
      });
      document.getElementById("btn-lock-jwst")?.addEventListener("click", () => {
        const targetSet = new Set(w.presentMolecules);
        const chosenSet = new Set(p.selectedMolecules);
        const missing = w.presentMolecules.filter((m) => !chosenSet.has(m));
        const extra = p.selectedMolecules.filter((m) => !targetSet.has(m));
        if (missing.length > 0 || extra.length > 0) {
          this.audio.playError();
          const hintParts = [];
          if (missing.length > 0) {
            hintParts.push(`An unmatched absorption peak remains (${missing.length} missing molecule${missing.length > 1 ? "s" : ""}).`);
          }
          if (extra.length > 0) {
            hintParts.push(
              `${extra.map((m) => MOLECULES[m].formula).join(", ")} does not match any observed peak\u2014toggle it off!`
            );
          }
          this.setFeedback(hintParts.join(" "), "error");
          this.updateFeedbackDom();
          return;
        }
        p.jwstLocked = true;
        this.save.score += 300;
        this.audio.playLockIn();
        this.setFeedback(`${w.biosignatureNote} Advancing to Console 4 (Habitability Dossier)!`, "success");
        this.persist();
        this.switchConsole("dossier");
      });
    }
    buildDossierConsole() {
      const w = this.currentWorld;
      const p = this.currentProg;
      const ready = p.tessLocked && p.rvLocked && p.jwstLocked;
      this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>Habitability Dossier \u2014 ${w.name}</h2>
          <div class="target-meta">${w.sector} \u2022 ${w.distanceLy} ly</div>
        </div>
        <div class="dossier-hero">
          <img src="${w.spritePath}" alt="${w.name}" />
          <div class="stat-grid" style="width:100%;">
            <div class="stat-card">
              <div class="k">Radius (TESS)</div>
              <div class="v ${p.tessLocked ? "good" : ""}">${p.tessLocked ? `${w.estimatedRadiusEarth.toFixed(2)} R\u2295 (${w.transitShape})` : "Incomplete"}</div>
            </div>
            <div class="stat-card">
              <div class="k">Mass &amp; Density (RV)</div>
              <div class="v ${p.rvLocked ? w.isBinaryFalsePositive ? "warn" : "good" : ""}">${p.rvLocked ? `${w.estimatedMassLabel} \u2022 ${w.densityGcm3} g/cm\xB3` : "Incomplete"}</div>
            </div>
            <div class="stat-card">
              <div class="k">Atmosphere (JWST)</div>
              <div class="v ${p.jwstLocked ? "good" : ""}">${p.jwstLocked ? w.presentMolecules.map((m) => MOLECULES[m].formula).join(" + ") : "Incomplete"}</div>
            </div>
            <div class="stat-card">
              <div class="k">Eq. Temp / <span class="vocab-term" data-term="habitable_zone">HZ</span></div>
              <div class="v ${w.habitableZone ? "good" : "warn"}">${w.equilibriumTempK} K \u2022 ${w.habitableZone ? "Habitable Zone" : "Outside HZ"}</div>
            </div>
          </div>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3>Director\u2019s Final Classification</h3>
          ${!ready ? `<p style="font-size:13px;color:#fbbf24;margin:0 0 8px;">Complete and lock Consoles 1, 2, and 3 before publishing this world\u2019s official dossier.</p>` : `<p style="font-size:13px;color:#cbd5e1;margin:0 0 8px;">${w.biosignatureNote}</p>`}
          <div class="class-grid">
            ${CLASSIFICATIONS.map(
        (c) => `
              <button type="button" class="class-card ${p.selectedClassification === c.id ? "selected" : ""}" data-class="${c.id}">
                <strong style="color:${c.accent}">${c.title}</strong>
                <small>${c.subtitle}</small>
              </button>
            `
      ).join("")}
          </div>
          <div class="action-row">
            <button id="btn-publish" class="btn-primary btn-gold" type="button" ${!ready || p.published || !p.selectedClassification ? "disabled" : ""}>${p.published ? "DOSSIER PUBLISHED \u2713" : "PUBLISH DISCOVERY DOSSIER"}</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;
      document.querySelectorAll(".class-card").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (p.published) return;
          this.audio.playClick();
          p.selectedClassification = btn.dataset.class;
          this.persist();
          this.buildDossierConsole();
        });
      });
      document.getElementById("btn-publish")?.addEventListener("click", () => {
        if (!ready || p.published || !p.selectedClassification) return;
        if (p.selectedClassification !== w.correctClassification) {
          this.audio.playError();
          this.setFeedback(
            `Peer review flagged a mismatch! Re-check ${w.name}\u2019s Radius, Mass/Density, Temperature (${w.equilibriumTempK} K), and JWST gases before publishing.`,
            "error"
          );
          this.updateFeedbackDom();
          return;
        }
        p.published = true;
        this.save.score += 500;
        this.audio.playFanfare();
        this.setFeedback(`${w.discoveryHeadline} ${w.classificationExplanation}`, "success");
        this.persist();
        if (this.publishedCount >= WORLDS.length) {
          this.showVictory();
        } else {
          const nextIdx = Math.min(WORLDS.length - 1, this.save.currentWorldIndex + 1);
          this.renderAll();
          const fb = document.getElementById("feedback-note");
          if (fb) {
            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-primary";
            nextBtn.style.marginTop = "8px";
            nextBtn.style.width = "100%";
            nextBtn.textContent = `NEXT TARGET: ${WORLDS[nextIdx].name.toUpperCase()} \u2192`;
            nextBtn.addEventListener("click", () => this.selectWorld(nextIdx));
            fb.appendChild(nextBtn);
          }
        }
      });
    }
    renderFeedbackHtml() {
      if (!this.feedbackMessage) {
        return `<div id="feedback-note" class="feedback-note" style="display:none;"></div>`;
      }
      return `<div id="feedback-note" class="feedback-note ${this.feedbackKind}">${this.feedbackMessage}</div>`;
    }
    setFeedback(msg, kind) {
      this.feedbackMessage = msg;
      this.feedbackKind = kind;
    }
    updateFeedbackDom() {
      const el = document.getElementById("feedback-note");
      if (!el) return;
      el.style.display = this.feedbackMessage ? "block" : "none";
      el.className = `feedback-note ${this.feedbackKind}`;
      el.textContent = this.feedbackMessage;
    }
    renderMentorGuidance() {
      const w = this.currentWorld;
      const p = this.currentProg;
      const c = this.save.activeConsole;
      if (!this.save.tutorialCompleted && w.index === 0 && c === "tess") {
        this.mentorBadgeEl.textContent = `TUTORIAL ${Math.min(this.save.tutorialStep + 1, 4)} / 4`;
        if (this.save.tutorialStep === 0) {
          this.mentorTextEl.innerHTML = 'Welcome, Director! Let\u2019s clean up <span class="vocab-term" data-term="light_curve">TESS light curve</span> static: drag <strong>Noise Filter</strong> near 64% and <strong>Detrending</strong> near 58%.';
        } else if (this.save.tutorialStep === 1) {
          this.mentorTextEl.innerHTML = "Great tuning! Now press <strong>Recalibrate Sensors (Pulse)</strong> to fire a glowing calibration wave across the feed.";
        } else if (this.save.tutorialStep === 2) {
          this.mentorTextEl.innerHTML = 'Look at those 3 clean downward <span class="vocab-term" data-term="transit">transit dips</span>! Tap directly on all 3 dips on the graph to measure the planet\u2019s size.';
        } else {
          this.mentorTextEl.innerHTML = "Awesome catch! Press <strong>Lock Transit Data</strong> to send your measurements to Console 2 (Radial Velocity).";
        }
        return;
      }
      this.mentorBadgeEl.textContent = `${w.name.toUpperCase()} \u2022 ${w.difficultyLabel}`;
      if (c === "tess") {
        this.mentorTextEl.innerHTML = p.tessLocked ? `TESS <span class="vocab-term" data-term="transit">transit</span> locked for ${w.name} (${w.estimatedRadiusEarth} R\u2295). Switch to Console 2 to weigh its mass!` : `${w.briefing} Use <span class="vocab-term" data-term="detrending">Noise Filter &amp; Detrending</span>, press Recalibrate, and mark all 3 dips.`;
      } else if (c === "rv") {
        this.mentorTextEl.innerHTML = w.isBinaryFalsePositive ? `Watch the vertical axis carefully! This <span class="vocab-term" data-term="doppler_shift">Doppler shift</span> is in <strong>km/s</strong>\u2014a classic clue for an <span class="vocab-term" data-term="eclipsing_binary">Eclipsing Binary</span>!` : `Align the blue <span class="vocab-term" data-term="radial_velocity">Radial Velocity</span> sine wave over the golden observations until Curve Fit reaches \u226588%.`;
      } else if (c === "jwst") {
        this.mentorTextEl.innerHTML = `Toggle molecular templates on the <span class="vocab-term" data-term="spectrum">JWST Spectrum</span> so the glowing green curve matches every observed peak\u2014watch for <span class="vocab-term" data-term="biosignature">biosignatures</span> or abiotic haze!`;
      } else {
        this.mentorTextEl.innerHTML = p.published ? `Dossier published! Select the next unlocked world at the top bar to continue the Archive.` : `Compare Radius, Mass/Density, <span class="vocab-term" data-term="habitable_zone">Habitable Zone</span> temp, and JWST gases, then choose the right world class and publish!`;
      }
    }
    showVictory() {
      this.screen = "victory";
      this.appShell.classList.add("hidden");
      this.victoryOverlay.classList.remove("hidden");
      document.getElementById("victory-summary").textContent = `Outstanding leadership, Director! You validated all 4 targets from raw TESS photometry to JWST infrared spectra\u2014confirming a Temperate Ocean World, a Sub-Neptune, a Volcanic Super-Earth, and catching an Eclipsing Binary false positive. Final Score: ${this.save.score}.`;
      const cardsEl = document.getElementById("victory-cards");
      cardsEl.innerHTML = WORLDS.map(
        (w) => `
      <div class="title-planet-chip">
        <img src="${w.spritePath}" alt="${w.name}" />
        <span><strong>${w.name}</strong> \u2713</span>
      </div>
    `
      ).join("");
      this.syncWindowState();
    }
    step(dt) {
      const clamped = Math.min(0.05, Math.max(0, dt));
      this.backdrop.update(clamped);
      this.backdrop.render();
      if (this.screen === "playing") {
        if (this.save.activeConsole === "tess" && this.tessRenderer) {
          this.tessRenderer.update(clamped);
          this.tessRenderer.render(this.currentWorld, this.currentProg);
        } else if (this.save.activeConsole === "rv" && this.rvRenderer) {
          this.rvRenderer.update(clamped);
          this.rvRenderer.render(this.currentWorld, this.currentProg);
        } else if (this.save.activeConsole === "jwst" && this.jwstRenderer) {
          this.jwstRenderer.render(this.currentWorld, this.currentProg);
        }
      }
    }
    startLoop() {
      const tick = (ts) => {
        if (!this.lastTs) this.lastTs = ts;
        const dt = (ts - this.lastTs) / 1e3;
        this.lastTs = ts;
        if (!this.paused) {
          this.step(dt);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.save.score;
      window.game.state.player = {
        worldIndex: this.save.currentWorldIndex,
        worldName: this.currentWorld.name,
        activeConsole: this.save.activeConsole,
        publishedCount: this.publishedCount,
        tutorialStep: this.save.tutorialStep,
        filterValue: this.currentProg.filterValue,
        detrendValue: this.currentProg.detrendValue
      };
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.save.score,
          lives: 4,
          player: {
            worldIndex: this.save.currentWorldIndex,
            worldName: this.currentWorld.name,
            activeConsole: this.save.activeConsole,
            publishedCount: this.publishedCount,
            tutorialStep: this.save.tutorialStep,
            filterValue: this.currentProg.filterValue,
            detrendValue: this.currentProg.detrendValue
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.step(1 / 60);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    void document.fonts.ready.then(() => {
      new ExoplanetArchiveApp();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9nbG9zc2FyeS50cyIsICIuLi9zcmMvZGF0YS93b3JsZHMudHMiLCAiLi4vc3JjL3JlbmRlcmVycy9iYWNrZHJvcC50cyIsICIuLi9zcmMvcmVuZGVyZXJzL2p3c3RQbG90LnRzIiwgIi4uL3NyYy9yZW5kZXJlcnMvcnZQbG90LnRzIiwgIi4uL3NyYy9yZW5kZXJlcnMvdGVzc1Bsb3QudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5QXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2V4b3BsYW5ldF9hcmNoaXZlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyB1bmxvY2tBbmRTdGFydCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9vYnNlcnZhdG9yeV9hbWJpZW50Lm1wMycsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdm9pZCB0aGlzLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgY3R4KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gIH1cblxuICBwcml2YXRlIGdldCBvdXQoKTogR2Fpbk5vZGUgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5zZnhHYWluO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IG91dCA9IHRoaXMub3V0O1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIwLCBub3cgKyAwLjA1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNyk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNzUpO1xuICB9XG5cbiAgcGxheVB1bHNlV2F2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm91dDtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gV2FybSByZXNvbmFudCBzd2VlcCBodW0gZm9yIFRFU1Mgc2Vuc29yIHJlY2FsaWJyYXRpb25cbiAgICBjb25zdCBvc2MxID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICBvc2MxLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzIudHlwZSA9ICdzaW5lJztcbiAgICBvc2MxLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxODAsIG5vdyk7XG4gICAgb3NjMS5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg1MjAsIG5vdyArIDAuNDUpO1xuICAgIG9zYzEuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzIwLCBub3cgKyAwLjg1KTtcblxuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM2MCwgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc4MCwgbm93ICsgMC41KTtcblxuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTYwMCwgbm93ICsgMC40NSk7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAzLjI7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIG5vdyArIDAuMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjkpO1xuXG4gICAgb3NjMS5jb25uZWN0KGZpbHRlcik7XG4gICAgb3NjMi5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG5cbiAgICBvc2MxLnN0YXJ0KG5vdyk7XG4gICAgb3NjMi5zdGFydChub3cpO1xuICAgIG9zYzEuc3RvcChub3cgKyAwLjkyKTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC45Mik7XG4gIH1cblxuICBwbGF5TG9ja0luKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IG91dCA9IHRoaXMub3V0O1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNjU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNik7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5QmFuZFRvZ2dsZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm91dDtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShhY3RpdmUgPyA0NDAgOiA1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGFjdGl2ZSA/IDY2MCA6IDM1MCwgbm93ICsgMC4xMSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTMpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTQpO1xuICB9XG5cbiAgcGxheUVycm9yKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IG91dCA9IHRoaXMub3V0O1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNDAsIG5vdyArIDAuMTgpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA5LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI0KTtcbiAgfVxuXG4gIHBsYXlGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IG91dCA9IHRoaXMub3V0O1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2hvcmQgPSBbMzkyLjAsIDQ5My44OCwgNTg3LjMzLCA3MzkuOTksIDk4Ny43N107XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA4O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMywgdCArIDAuMDQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjg1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC45KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgR2xvc3NhcnlFbnRyeSwgV2l6YXJkU3BlYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBSZWNvcmQ8c3RyaW5nLCBHbG9zc2FyeUVudHJ5PiA9IHtcbiAgdHJhbnNpdDoge1xuICAgIGtleTogJ3RyYW5zaXQnLFxuICAgIHRlcm06ICdUcmFuc2l0JyxcbiAgICBjYXRlZ29yeTogJ1RyYW5zaXQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGEgcGxhbmV0IGNyb3NzZXMgZGlyZWN0bHkgaW4gZnJvbnQgb2YgaXRzIHN0YXIgZnJvbSBvdXIgdmlldywgYmxvY2tpbmcgYSB0aW55IGZyYWN0aW9uIG9mIHN0YXJsaWdodFx1MjAxNGxpa2UgYSBtb3RoIGZseWluZyBwYXN0IGEgZGlzdGFudCBzdHJlZXRsaWdodC4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnTkFTQVx1MjAxOXMgVEVTUyBzcGFjZSB0ZWxlc2NvcGUgc3RhcmVzIGF0IHRob3VzYW5kcyBvZiBzdGFycyBhdCBvbmNlIHRvIGNhdGNoIHRoZXNlIHJlcGVhdGluZyBicmlnaHRuZXNzIGRpcHMuJyxcbiAgfSxcbiAgbGlnaHRfY3VydmU6IHtcbiAgICBrZXk6ICdsaWdodF9jdXJ2ZScsXG4gICAgdGVybTogJ0xpZ2h0IEN1cnZlJyxcbiAgICBjYXRlZ29yeTogJ1RyYW5zaXQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGdyYXBoIHNob3dpbmcgaG93IGJyaWdodCBhIHN0YXIgbG9va3Mgb3ZlciB0aW1lLiBGbGF0IGxpbmVzIG1lYW4gc3RlYWR5IGxpZ2h0OyBwZXJpb2RpYyBVLXNoYXBlZCBkaXBzIGhpbnQgYXQgYW4gb3JiaXRpbmcgcGxhbmV0LicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdBc3Ryb25vbWVycyBtZWFzdXJlIGhvdyBkZWVwIHRoZSBkaXAgaXMgdG8gZmlndXJlIG91dCBob3cgd2lkZSB0aGUgcGxhbmV0IGlzIGNvbXBhcmVkIHRvIGl0cyBzdGFyLicsXG4gIH0sXG4gIGRldHJlbmRpbmc6IHtcbiAgICBrZXk6ICdkZXRyZW5kaW5nJyxcbiAgICB0ZXJtOiAnTm9pc2UgRmlsdGVyICYgRGV0cmVuZGluZycsXG4gICAgY2F0ZWdvcnk6ICdUcmFuc2l0JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQ2xlYW5pbmcgdXAgbWVzc3kgdGVsZXNjb3BlIGRhdGEgYnkgc21vb3RoaW5nIG91dCByYW5kb20gc3RhdGljIChub2lzZSkgYW5kIGZsYXR0ZW5pbmcgc2xvdyB3YXZlcyBjYXVzZWQgYnkgcm90YXRpbmcgc3RhcnNwb3RzIG9yIGNhbWVyYSBkcmlmdC4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBleG9wbGFuZXQgcGlwZWxpbmVzIHJ1biBkZXRyZW5kaW5nIGFsZ29yaXRobXMgYmVmb3JlIHNlYXJjaGluZyBmb3IgZmFpbnQgRWFydGgtc2l6ZWQgdHJhbnNpdHMuJyxcbiAgfSxcbiAgb3JiaXRhbF9wZXJpb2Q6IHtcbiAgICBrZXk6ICdvcmJpdGFsX3BlcmlvZCcsXG4gICAgdGVybTogJ09yYml0YWwgUGVyaW9kJyxcbiAgICBjYXRlZ29yeTogJ1RyYW5zaXQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGUgbGVuZ3RoIG9mIG9uZSBmdWxsIFwieWVhclwiIG9uIGEgcGxhbmV0XHUyMDE0bWVhc3VyZWQgYnkgY291bnRpbmcgdGhlIGV4YWN0IG51bWJlciBvZiBkYXlzIGJldHdlZW4gdHdvIGJhY2stdG8tYmFjayB0cmFuc2l0cy4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnU2hvcnRlciBvcmJpdGFsIHBlcmlvZHMgbWVhbiB0aGUgcGxhbmV0IG9yYml0cyBjbG9zZXIgdG8gaXRzIHN0YXIgYW5kIGlzIHVzdWFsbHkgaG90dGVyLicsXG4gIH0sXG4gIHJhZGlhbF92ZWxvY2l0eToge1xuICAgIGtleTogJ3JhZGlhbF92ZWxvY2l0eScsXG4gICAgdGVybTogJ1JhZGlhbCBWZWxvY2l0eScsXG4gICAgY2F0ZWdvcnk6ICdEb3BwbGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVGhlIHRpbnkgYmFjay1hbmQtZm9ydGggd29iYmxlIG9mIGEgc3RhciBwdWxsZWQgYnkgYW4gb3JiaXRpbmcgcGxhbmV0XHUyMDE5cyBncmF2aXR5LCBtZWFzdXJlZCBhbG9uZyBvdXIgbGluZSBvZiBzaWdodC4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnR3JvdW5kLWJhc2VkIG9ic2VydmF0b3JpZXMgd2l0aCB1bHRyYS1wcmVjaXNlIHNwZWN0cm9ncmFwaHMgdXNlIHJhZGlhbCB2ZWxvY2l0eSB0byB3ZWlnaCBleG9wbGFuZXRzLicsXG4gIH0sXG4gIGRvcHBsZXJfc2hpZnQ6IHtcbiAgICBrZXk6ICdkb3BwbGVyX3NoaWZ0JyxcbiAgICB0ZXJtOiAnRG9wcGxlciBTaGlmdCcsXG4gICAgY2F0ZWdvcnk6ICdEb3BwbGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnTGlnaHQgc3RyZXRjaGVzIHNsaWdodGx5IHJlZGRlciB3aGVuIGEgc3RhciBtb3ZlcyBhd2F5IGZyb20gdXMgYW5kIHNxdWVlemVzIHNsaWdodGx5IGJsdWVyIHdoZW4gaXQgbW92ZXMgdG93YXJkIHVzXHUyMDE0anVzdCBsaWtlIGEgc2lyZW5cdTIwMTlzIHBpdGNoIGNoYW5naW5nIGFzIGl0IHBhc3Nlcy4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnQnkgdHJhY2tpbmcgdGlueSBzaGlmdHMgaW4gYSBzdGFyXHUyMDE5cyBzcGVjdHJhbCBsaW5lcywgc2NpZW50aXN0cyBjYWxjdWxhdGUgdGhlIHBsYW5ldFx1MjAxOXMgbWFzcy4nLFxuICB9LFxuICBzcGVjdHJ1bToge1xuICAgIGtleTogJ3NwZWN0cnVtJyxcbiAgICB0ZXJtOiAnVHJhbnNtaXNzaW9uIFNwZWN0cnVtJyxcbiAgICBjYXRlZ29yeTogJ1NwZWN0cmEnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHJhaW5ib3cgZmluZ2VycHJpbnQgb2Ygc3RhcmxpZ2h0IHRoYXQgZmlsdGVyZWQgdGhyb3VnaCBhIHBsYW5ldFx1MjAxOXMgYXRtb3NwaGVyZSBkdXJpbmcgYSB0cmFuc2l0LiBEaWZmZXJlbnQgZ2FzZXMgYWJzb3JiIHNwZWNpZmljIGluZnJhcmVkIGNvbG9ycy4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnVGhlIEphbWVzIFdlYmIgU3BhY2UgVGVsZXNjb3BlIChKV1NUKSByZWFkcyBpbmZyYXJlZCBzcGVjdHJhIHRvIGlkZW50aWZ5IHdhdGVyLCBjYXJib24gZGlveGlkZSwgbWV0aGFuZSwgYW5kIG1vcmUgZnJvbSBsaWdodC15ZWFycyBhd2F5LicsXG4gIH0sXG4gIGJpb3NpZ25hdHVyZToge1xuICAgIGtleTogJ2Jpb3NpZ25hdHVyZScsXG4gICAgdGVybTogJ0Jpb3NpZ25hdHVyZScsXG4gICAgY2F0ZWdvcnk6ICdTcGVjdHJhJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBjaGVtaWNhbCBjbHVlIGluIGFuIGF0bW9zcGhlcmVcdTIwMTRzdWNoIGFzIHdhdGVyIHZhcG9yIHBhaXJlZCB3aXRoIG96b25lIChtYWRlIGZyb20gb3h5Z2VuKVx1MjAxNHRoYXQgY291bGQgYmUgbGlua2VkIHRvIGxpdmluZyBvcmdhbmlzbXMuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1NjaWVudGlzdHMgbmV2ZXIgcmVseSBvbiBqdXN0IG9uZSBnYXM7IHRoZXkgY2hlY2sgY29tYmluYXRpb25zIGFuZCBydWxlIG91dCBub24tbGl2aW5nIGdlb2xvZ3kgZmlyc3QuJyxcbiAgfSxcbiAgZmFsc2VfcG9zaXRpdmU6IHtcbiAgICBrZXk6ICdmYWxzZV9wb3NpdGl2ZScsXG4gICAgdGVybTogJ0FiaW90aWMgRmFsc2UgUG9zaXRpdmUnLFxuICAgIGNhdGVnb3J5OiAnSGFiaXRhYmlsaXR5JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBzaWduYWwgdGhhdCBtaW1pY3MgYW4gYWxpZW4gcGxhbmV0IG9yIHNpZ24gb2YgbGlmZSBhdCBmaXJzdCBnbGFuY2UsIGJ1dCBpcyBhY3R1YWxseSBjYXVzZWQgYnkgc29tZXRoaW5nIG5vbi1saXZpbmdcdTIwMTRsaWtlIHZvbGNhbmljIGdhcyBvciBhIHBhaXIgb2YgZWNsaXBzaW5nIHN0YXJzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdWYWxpZGF0aW5nIGV4b3BsYW5ldHMgcmVxdWlyZXMgY3Jvc3MtY2hlY2tpbmcgVEVTUywgcmFkaWFsIHZlbG9jaXR5LCBhbmQgc3BlY3RyYSBzbyBmYWxzZSBhbGFybXMgYXJlIG5ldmVyIHB1Ymxpc2hlZCBhcyBoYWJpdGFibGUgd29ybGRzLicsXG4gIH0sXG4gIGVjbGlwc2luZ19iaW5hcnk6IHtcbiAgICBrZXk6ICdlY2xpcHNpbmdfYmluYXJ5JyxcbiAgICB0ZXJtOiAnRWNsaXBzaW5nIEJpbmFyeScsXG4gICAgY2F0ZWdvcnk6ICdEb3BwbGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVHdvIHN0YXJzIG9yYml0aW5nIGVhY2ggb3RoZXIgc28gdGhlaXIgbGlnaHQgZGltcyB3aGVuIG9uZSBwYXNzZXMgaW4gZnJvbnQgb2YgdGhlIG90aGVyLiBUaGV5IG9mdGVuIG1ha2Ugc2hhcnAgVi1zaGFwZWQgZGlwcyBhbmQgaHVnZSB2ZWxvY2l0eSB3b2JibGVzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdFY2xpcHNpbmcgYmluYXJpZXMgYXJlIHRoZSAjMSBtaW1pYyBvZiB0cmFuc2l0aW5nIGV4b3BsYW5ldHMgaW4gc3BhY2UgdGVsZXNjb3BlIHN1cnZleXMuJyxcbiAgfSxcbiAgaGFiaXRhYmxlX3pvbmU6IHtcbiAgICBrZXk6ICdoYWJpdGFibGVfem9uZScsXG4gICAgdGVybTogJ0hhYml0YWJsZSBab25lJyxcbiAgICBjYXRlZ29yeTogJ0hhYml0YWJpbGl0eScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RoZSBcIkdvbGRpbG9ja3NcIiBkaXN0YW5jZSBhcm91bmQgYSBzdGFyIHdoZXJlIGEgcm9ja3kgcGxhbmV0XHUyMDE5cyB0ZW1wZXJhdHVyZSBhbGxvd3MgbGlxdWlkIHdhdGVyIHRvIGV4aXN0IG9uIGl0cyBzdXJmYWNlXHUyMDE0bmVpdGhlciBmcm96ZW4gc29saWQgbm9yIGJvaWxlZCBhd2F5LicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdCZWluZyBpbiB0aGUgaGFiaXRhYmxlIHpvbmUgaXMgYSBzdGFydGluZyBwb2ludDsgYSBwbGFuZXQgYWxzbyBuZWVkcyB0aGUgcmlnaHQgbWFzcyBhbmQgYXRtb3NwaGVyZS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0xJU1Q6IEdsb3NzYXJ5RW50cnlbXSA9IE9iamVjdC52YWx1ZXMoR0xPU1NBUlkpO1xuXG5leHBvcnQgY29uc3QgV0laQVJEUzogUmVjb3JkPHN0cmluZywgV2l6YXJkU3BlYz4gPSB7XG4gIHRlc3M6IHtcbiAgICBpZDogJ3Rlc3MnLFxuICAgIGNvbnNvbGVJZDogJ3Rlc3MnLFxuICAgIGJhZGdlOiAnQ09OU09MRSAwMSBcdTIwMjIgVFJBTlNJVCBQSE9UT01FVFJZJyxcbiAgICB0aXRsZTogJ1Nwb3R0aW5nIFdvcmxkcyBpbiBURVNTIExpZ2h0IEN1cnZlcycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdTcGFjZSB0ZWxlc2NvcGVzIHdhdGNoIGEgc3Rhclx1MjAxOXMgYnJpZ2h0bmVzcyBvdmVyIHdlZWtzLiBXaGVuIGEgcGxhbmV0IGNyb3NzZXMgaW4gZnJvbnQgb2YgdGhlIHN0YXIsIGl0IGNyZWF0ZXMgYSB0aW55IHJlcGVhdGluZyBkaXAgY2FsbGVkIGEgVHJhbnNpdC4nLFxuICAgIHN0ZXBzOiBbXG4gICAgICAnQWRqdXN0IHRoZSBOb2lzZSBGaWx0ZXIgYW5kIEJhc2VsaW5lIERldHJlbmRpbmcgc2xpZGVycyB0byBjYWxtIHN0ZWxsYXIgaW50ZXJmZXJlbmNlLicsXG4gICAgICAnUHJlc3MgUmVjYWxpYnJhdGUgU2Vuc29ycyB0byBzZW5kIGEgY2xlYW4gY2FsaWJyYXRpb24gcHVsc2UgYWNyb3NzIHRoZSB0ZWxlc2NvcGUgZmVlZC4nLFxuICAgICAgJ1RhcCBvciBjbGljayBhbGwgMyByZXBlYXRpbmcgYnJpZ2h0bmVzcyBkaXBzIG9uIHRoZSBncmFwaCB0byBtZWFzdXJlIHRoZSBwbGFuZXRcdTIwMTlzIHNpemUgYW5kIG9yYml0YWwgeWVhciEnLFxuICAgIF0sXG4gICAgdGVybXM6IFsndHJhbnNpdCcsICdsaWdodF9jdXJ2ZScsICdkZXRyZW5kaW5nJywgJ29yYml0YWxfcGVyaW9kJ10sXG4gIH0sXG4gIHJ2OiB7XG4gICAgaWQ6ICdydicsXG4gICAgY29uc29sZUlkOiAncnYnLFxuICAgIGJhZGdlOiAnQ09OU09MRSAwMiBcdTIwMjIgRE9QUExFUiBTUEVDVFJPU0NPUFknLFxuICAgIHRpdGxlOiAnV2VpZ2hpbmcgUGxhbmV0cyB2aWEgU3RhciBXb2JibGUnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBsaWdodCBjdXJ2ZSB0ZWxscyB1cyBhIHBsYW5ldFx1MjAxOXMgd2lkdGgsIGJ1dCBub3QgaXRzIHdlaWdodCEgR3Jhdml0eSBtYWtlcyB0aGUgaG9zdCBzdGFyIHdvYmJsZSBiYWNrIGFuZCBmb3J0aCwgc2hpZnRpbmcgaXRzIGxpZ2h0IHNsaWdodGx5IGJsdWUgYW5kIHJlZCAoRG9wcGxlciBTaGlmdCkuJyxcbiAgICBzdGVwczogW1xuICAgICAgJ1VzZSB0aGUgVmVsb2NpdHkgQW1wbGl0dWRlIChLKSBzbGlkZXIgdG8gbWF0Y2ggaG93IHRhbGwgdGhlIHdvYmJsZSB3YXZlIGlzXHUyMDE0aGVhdmllciBvYmplY3RzIHB1bGwgaGFyZGVyIScsXG4gICAgICAnVXNlIHRoZSBPcmJpdGFsIFBoYXNlIHNsaWRlciB0byBzbGlkZSB0aGUgd2F2ZSBsZWZ0IG9yIHJpZ2h0IHVudGlsIGl0IGh1Z3MgdGhlIG9ic2VydmVkIGRvdHMuJyxcbiAgICAgICdXYXRjaCB0aGUgc2NhbGUgY2FyZWZ1bGx5OiBhIGh1Z2Ugd29iYmxlIGluIGttL3MgbWVhbnMgdGhlIGNvbXBhbmlvbiBpcyBhY3R1YWxseSBhbm90aGVyIHN0YXIgKGFuIEVjbGlwc2luZyBCaW5hcnkpLCBub3QgYSBwbGFuZXQhJyxcbiAgICBdLFxuICAgIHRlcm1zOiBbJ3JhZGlhbF92ZWxvY2l0eScsICdkb3BwbGVyX3NoaWZ0JywgJ2VjbGlwc2luZ19iaW5hcnknXSxcbiAgfSxcbiAgandzdDoge1xuICAgIGlkOiAnandzdCcsXG4gICAgY29uc29sZUlkOiAnandzdCcsXG4gICAgYmFkZ2U6ICdDT05TT0xFIDAzIFx1MjAyMiBKV1NUIElORlJBUkVEIFNQRUNUUkEnLFxuICAgIHRpdGxlOiAnRGVjb2RpbmcgQWxpZW4gQXRtb3NwaGVyZXMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2hlbiBzdGFybGlnaHQgc2hpbmVzIHRocm91Z2ggYSBwbGFuZXRcdTIwMTlzIGFpciwgZWFjaCBnYXMgYWJzb3JicyBzcGVjaWZpYyBpbmZyYXJlZCB3YXZlbGVuZ3RocywgbGVhdmluZyB0YWxsIHBlYWtzIGluIHRoZSBUcmFuc21pc3Npb24gU3BlY3RydW0uJyxcbiAgICBzdGVwczogW1xuICAgICAgJ1RvZ2dsZSBtb2xlY3VsYXIgcmVmZXJlbmNlIHRlbXBsYXRlcyAoSFx1MjA4Mk8sIENPXHUyMDgyLCBDSFx1MjA4NCwgT1x1MjA4MywgU09cdTIwODIpIHRvIG92ZXJsYXkgdGhlaXIgY29sb3JlZCBhYnNvcnB0aW9uIGJhbmRzLicsXG4gICAgICAnS2VlcCBPTkxZIHRoZSBtb2xlY3VsZXMgd2hvc2UgY29sb3JlZCBiYW5kcyBsaW5lIHVwIHdpdGggdGhlIHJlYWwgYnVtcHMgaW4gdGhlIEpXU1QgZGF0YS4nLFxuICAgICAgJ1ByZXNzIFZlcmlmeSBBdG1vc3BoZXJlIHRvIGNoZWNrIGZvciB3YXRlciwgYmlvc2lnbmF0dXJlIHBhaXJzLCBvciB2b2xjYW5pYy9hYmlvdGljIGdhc2VzLicsXG4gICAgXSxcbiAgICB0ZXJtczogWydzcGVjdHJ1bScsICdiaW9zaWduYXR1cmUnLCAnZmFsc2VfcG9zaXRpdmUnXSxcbiAgfSxcbiAgZG9zc2llcjoge1xuICAgIGlkOiAnZG9zc2llcicsXG4gICAgY29uc29sZUlkOiAnZG9zc2llcicsXG4gICAgYmFkZ2U6ICdDT05TT0xFIDA0IFx1MjAyMiBQVUJMSUNBVElPTiBET1NTSUVSJyxcbiAgICB0aXRsZTogJ1N5bnRoZXNpemUgRXZpZGVuY2UgJiBQdWJsaXNoJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1lvdSBoYXZlIGdhdGhlcmVkIFJhZGl1cyAoVEVTUyksIE1hc3MgJiBEZW5zaXR5IChSYWRpYWwgVmVsb2NpdHkpLCBhbmQgQXRtb3NwaGVyaWMgQ2hlbWlzdHJ5IChKV1NUKS4gTm93IGNvbWJpbmUgZXZlcnkgY2x1ZSBsaWtlIGEgcmVhbCBPYnNlcnZhdG9yeSBEaXJlY3RvciEnLFxuICAgIHN0ZXBzOiBbXG4gICAgICAnUmV2aWV3IHRoZSBzeW5jaHJvbml6ZWQgdGVsZW1ldHJ5IHN1bW1hcnkgZnJvbSBDb25zb2xlcyAxXHUyMDEzMy4nLFxuICAgICAgJ0NoZWNrIGlmIHRoZSBwbGFuZXQgaXMgcm9ja3ksIGdhc3N5LCB2b2xjYW5pYywgb3IgYW4gYWJpb3RpYyBmYWxzZSBwb3NpdGl2ZS4nLFxuICAgICAgJ1NlbGVjdCB0aGUgYWNjdXJhdGUgd29ybGQgY2xhc3NpZmljYXRpb24gYW5kIHB1Ymxpc2ggeW91ciBwZWVyLXJldmlld2VkIERpc2NvdmVyeSBEb3NzaWVyIHRvIHVubG9jayB0aGUgbmV4dCB0YXJnZXQhJyxcbiAgICBdLFxuICAgIHRlcm1zOiBbJ2hhYml0YWJsZV96b25lJywgJ2ZhbHNlX3Bvc2l0aXZlJywgJ2Jpb3NpZ25hdHVyZSddLFxuICB9LFxufTtcbiIsICJpbXBvcnQgdHlwZSB7IE1vbGVjdWxlU3BlYywgV29ybGRTcGVjLCBDbGFzc2lmaWNhdGlvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTU9MRUNVTEVTOiBSZWNvcmQ8c3RyaW5nLCBNb2xlY3VsZVNwZWM+ID0ge1xuICBIMk86IHtcbiAgICBpZDogJ0gyTycsXG4gICAgZm9ybXVsYTogJ0hcdTIwODJPJyxcbiAgICBuYW1lOiAnV2F0ZXIgVmFwb3InLFxuICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgYmFuZHM6IFtcbiAgICAgIHsgY2VudGVyOiAxLjQsIHdpZHRoOiAwLjIsIHN0cmVuZ3RoOiAwLjkgfSxcbiAgICAgIHsgY2VudGVyOiAyLjcsIHdpZHRoOiAwLjI2LCBzdHJlbmd0aDogMS4wIH0sXG4gICAgXSxcbiAgICByb2xlOiAnS2V5IGluZ3JlZGllbnQgZm9yIGxpcXVpZCBvY2VhbnMgYW5kIEVhcnRoLWxpa2UgY2hlbWlzdHJ5LicsXG4gICAgZ2xvc3NhcnlLZXk6ICdoYWJpdGFibGVfem9uZScsXG4gIH0sXG4gIENPMjoge1xuICAgIGlkOiAnQ08yJyxcbiAgICBmb3JtdWxhOiAnQ09cdTIwODInLFxuICAgIG5hbWU6ICdDYXJib24gRGlveGlkZScsXG4gICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICBiYW5kczogW3sgY2VudGVyOiA0LjMsIHdpZHRoOiAwLjI1LCBzdHJlbmd0aDogMS4wNSB9XSxcbiAgICByb2xlOiAnR3JlZW5ob3VzZSBnYXMgZm91bmQgaW4gYm90aCBoYWJpdGFibGUgYW5kIHZvbGNhbmljIHdvcmxkcy4nLFxuICAgIGdsb3NzYXJ5S2V5OiAnc3BlY3RydW0nLFxuICB9LFxuICBDSDQ6IHtcbiAgICBpZDogJ0NINCcsXG4gICAgZm9ybXVsYTogJ0NIXHUyMDg0JyxcbiAgICBuYW1lOiAnTWV0aGFuZScsXG4gICAgY29sb3I6ICcjYTc4YmZhJyxcbiAgICBiYW5kczogW3sgY2VudGVyOiAzLjMsIHdpZHRoOiAwLjI0LCBzdHJlbmd0aDogMC45NSB9XSxcbiAgICByb2xlOiAnQ29tbW9uIGluIHRoaWNrIGh5ZHJvZ2VuLXJpY2ggU3ViLU5lcHR1bmUgYXRtb3NwaGVyZXMuJyxcbiAgICBnbG9zc2FyeUtleTogJ3NwZWN0cnVtJyxcbiAgfSxcbiAgTzM6IHtcbiAgICBpZDogJ08zJyxcbiAgICBmb3JtdWxhOiAnT1x1MjA4MycsXG4gICAgbmFtZTogJ096b25lJyxcbiAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIGJhbmRzOiBbeyBjZW50ZXI6IDQuNzUsIHdpZHRoOiAwLjIyLCBzdHJlbmd0aDogMC44NSB9XSxcbiAgICByb2xlOiAnRm9ybXMgZnJvbSBveHlnZW5cdTIwMTRhIHN0cm9uZyBiaW9zaWduYXR1cmUgd2hlbiBwYWlyZWQgd2l0aCBIXHUyMDgyTy4nLFxuICAgIGdsb3NzYXJ5S2V5OiAnYmlvc2lnbmF0dXJlJyxcbiAgfSxcbiAgU08yOiB7XG4gICAgaWQ6ICdTTzInLFxuICAgIGZvcm11bGE6ICdTT1x1MjA4MicsXG4gICAgbmFtZTogJ1N1bGZ1ciBEaW94aWRlJyxcbiAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgIGJhbmRzOiBbeyBjZW50ZXI6IDQuMCwgd2lkdGg6IDAuMjIsIHN0cmVuZ3RoOiAwLjkyIH1dLFxuICAgIHJvbGU6ICdWb2xjYW5pYyAvIGFiaW90aWMgaGF6ZSBtYXJrZXIgcG9pbnRpbmcgdG8gc2NvcmNoaW5nIGxhdmEgb3Igc3RlbGxhciBjb250YW1pbmF0aW9uLicsXG4gICAgZ2xvc3NhcnlLZXk6ICdmYWxzZV9wb3NpdGl2ZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTU9MRUNVTEVfT1JERVIgPSBbJ0gyTycsICdDTzInLCAnQ0g0JywgJ08zJywgJ1NPMiddIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgQ0xBU1NJRklDQVRJT05TOiBBcnJheTx7XG4gIGlkOiBDbGFzc2lmaWNhdGlvbklkO1xuICB0aXRsZTogc3RyaW5nO1xuICBzdWJ0aXRsZTogc3RyaW5nO1xuICBhY2NlbnQ6IHN0cmluZztcbn0+ID0gW1xuICB7XG4gICAgaWQ6ICdvY2VhbicsXG4gICAgdGl0bGU6ICdUZW1wZXJhdGUgT2NlYW4gV29ybGQnLFxuICAgIHN1YnRpdGxlOiAnSGFiaXRhYmxlLXpvbmUgcm9ja3kvb2NlYW5pYyB3b3JsZCB3aXRoIEhcdTIwODJPICYgYmlvc2lnbmF0dXJlIGNsdWVzJyxcbiAgICBhY2NlbnQ6ICcjMzhiZGY4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VibmVwdHVuZScsXG4gICAgdGl0bGU6ICdTdWItTmVwdHVuZScsXG4gICAgc3VidGl0bGU6ICdMb3ctZGVuc2l0eSB3b3JsZCB3cmFwcGVkIGluIGEgdGhpY2sgSFx1MjA4Mk8gLyBDSFx1MjA4NCBnYXMgZW52ZWxvcGUnLFxuICAgIGFjY2VudDogJyNhNzhiZmEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXBlcmVhcnRoJyxcbiAgICB0aXRsZTogJ1ZvbGNhbmljIFN1cGVyLUVhcnRoJyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtZGVuc2l0eSByb2NreSB3b3JsZCB3aXRoIHNjb3JjaGluZyBDT1x1MjA4MiAvIFNPXHUyMDgyIHZvbGNhbmljIGhhemUnLFxuICAgIGFjY2VudDogJyNmNTllMGInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmYWxzZV9wb3NpdGl2ZScsXG4gICAgdGl0bGU6ICdBYmlvdGljIEZhbHNlIFBvc2l0aXZlJyxcbiAgICBzdWJ0aXRsZTogJ0VjbGlwc2luZyBiaW5hcnkgc3RhciBvciBub24tcGxhbmV0YXJ5IHNpZ25hbCBtaW1pY2tpbmcgYSBwbGFuZXQnLFxuICAgIGFjY2VudDogJyNmYjcxODUnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFdPUkxEUzogV29ybGRTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2F1cmVsaWFfNGInLFxuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdBdXJlbGlhLTRiJyxcbiAgICBkZXNpZ25hdGlvbjogJ1RJQy00MDIxOS4wMScsXG4gICAgc2VjdG9yOiAnQ3lnbnVzIFJpbSBcdTIwMjIgU2VjdG9yIDE0JyxcbiAgICBzdGFyVHlwZTogJ0syViBPcmFuZ2UgRHdhcmYnLFxuICAgIHN0YXJSYWRpdXNTb2xhcjogMC43OCxcbiAgICBzdGFyVGVtcEs6IDQ5MjAsXG4gICAgZGlzdGFuY2VMeTogNDIuNixcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvd29ybGRfb2NlYW4ucG5nJyxcbiAgICBkaWZmaWN1bHR5TGFiZWw6ICdUVVRPUklBTCBUQVJHRVQnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0EgY2FsbSBvcmFuZ2UgZHdhcmYgc3RhciBzaG93aW5nIHByb21pc2luZyByaHl0aG1pYyBicmlnaHRuZXNzIGRpcHMuIEd1aWRlIHRoZSBvYnNlcnZhdG9yeSB0aHJvdWdoIGl0cyBmaXJzdCBmdWxsIGRpc2NvdmVyeSBwaXBlbGluZSEnLFxuICAgIHBlcmlvZERheXM6IDE0LjAsXG4gICAgdHJhbnNpdENlbnRlcnM6IFs1LjAsIDE5LjAsIDMzLjBdLFxuICAgIHRyYW5zaXREZXB0aFBjdDogMC4wNjgsXG4gICAgdHJhbnNpdER1cmF0aW9uRGF5czogMS41LFxuICAgIHRyYW5zaXRTaGFwZTogJ3Utc2hhcGUnLFxuICAgIG5vaXNlQW1wbGl0dWRlOiAwLjAyMixcbiAgICBkcmlmdEFtcGxpdHVkZTogMC4wMjYsXG4gICAgdGFyZ2V0RmlsdGVyOiA2NCxcbiAgICB0YXJnZXREZXRyZW5kOiA1OCxcbiAgICBlc3RpbWF0ZWRSYWRpdXNFYXJ0aDogMS40NCxcbiAgICBydkFtcGxpdHVkZTogMi4xLFxuICAgIHJ2TWF4U2NhbGU6IDguMCxcbiAgICBydlVuaXQ6ICdtL3MnLFxuICAgIHJ2UGhhc2U6IDAuMjUsXG4gICAgZXN0aW1hdGVkTWFzc0xhYmVsOiAnMy4yIE1cdTIyOTUnLFxuICAgIGVzdGltYXRlZE1hc3NFYXJ0aDogMy4yLFxuICAgIGRlbnNpdHlHY20zOiA1LjksXG4gICAgaXNCaW5hcnlGYWxzZVBvc2l0aXZlOiBmYWxzZSxcbiAgICBydlZlcmRpY3Q6ICdDb25maXJtZWQgUGxhbmV0YXJ5IE1hc3MgKDMuMiBNXHUyMjk1KSBcdTIwMTQgU29saWQvT2NlYW5pYyBCdWxrIERlbnNpdHknLFxuICAgIHByZXNlbnRNb2xlY3VsZXM6IFsnSDJPJywgJ0NPMicsICdPMyddLFxuICAgIHNwZWN0cnVtU3VtbWFyeTogJ0NsZWFyIFdhdGVyIFZhcG9yIChIXHUyMDgyTyksIENhcmJvbiBEaW94aWRlIChDT1x1MjA4MiksIGFuZCBPem9uZSAoT1x1MjA4MykgZGV0ZWN0ZWQuJyxcbiAgICBiaW9zaWduYXR1cmVOb3RlOiAnSFx1MjA4Mk8gKyBPXHUyMDgzIGJpb3NpZ25hdHVyZSBwYWlyIGRldGVjdGVkIGluc2lkZSB0aGUgaGFiaXRhYmxlIHpvbmUhJyxcbiAgICBlcXVpbGlicml1bVRlbXBLOiAyODQsXG4gICAgaGFiaXRhYmxlWm9uZTogdHJ1ZSxcbiAgICBjb3JyZWN0Q2xhc3NpZmljYXRpb246ICdvY2VhbicsXG4gICAgY2xhc3NpZmljYXRpb25FeHBsYW5hdGlvbjpcbiAgICAgICdBdCAxLjQ0IFJcdTIyOTUsIDMuMiBNXHUyMjk1LCBhbmQgMjg0IEsgKDExXHUwMEIwQyksIEF1cmVsaWEtNGIgc2l0cyBzcXVhcmVseSBpbiB0aGUgaGFiaXRhYmxlIHpvbmUgd2l0aCBsaXF1aWQtd2F0ZXIgb2NlYW5zIGFuZCBhbiBveHlnZW4tZGVyaXZlZCBvem9uZSBzaWduYXR1cmUuJyxcbiAgICBkaXNjb3ZlcnlIZWFkbGluZTogJ0F1cmVsaWEtNGIgQ29uZmlybWVkIGFzIFByaW1lIFRlbXBlcmF0ZSBPY2VhbiBXb3JsZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZXNwZXJhXzEyZCcsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ1Zlc3BlcmEtMTJkJyxcbiAgICBkZXNpZ25hdGlvbjogJ1RJQy04ODQxMi4wMicsXG4gICAgc2VjdG9yOiAnTHlyYSBEcmlmdCBcdTIwMjIgU2VjdG9yIDI5JyxcbiAgICBzdGFyVHlwZTogJ0c0ViBZZWxsb3cgRHdhcmYnLFxuICAgIHN0YXJSYWRpdXNTb2xhcjogMC45NCxcbiAgICBzdGFyVGVtcEs6IDU2MjAsXG4gICAgZGlzdGFuY2VMeTogNzguMyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvd29ybGRfc3VibmVwdHVuZS5wbmcnLFxuICAgIGRpZmZpY3VsdHlMYWJlbDogJ0lOVEVSTUVESUFURScsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnQSBTdW4tbGlrZSBzdGFyIHdpdGggc3Ryb25nZXIgYmFzZWxpbmUgZHJpZnQuIERldGVybWluZSB3aGV0aGVyIHRoaXMgbGFyZ2UgdHJhbnNpdGluZyBib2R5IGlzIGEgcm9ja3kgZ2lhbnQgb3IgYSBwdWZmeSBnYXMtd3JhcHBlZCB3b3JsZC4nLFxuICAgIHBlcmlvZERheXM6IDExLjUsXG4gICAgdHJhbnNpdENlbnRlcnM6IFs2LjAsIDE3LjUsIDI5LjBdLFxuICAgIHRyYW5zaXREZXB0aFBjdDogMC4wOTUsXG4gICAgdHJhbnNpdER1cmF0aW9uRGF5czogMS44LFxuICAgIHRyYW5zaXRTaGFwZTogJ3Utc2hhcGUnLFxuICAgIG5vaXNlQW1wbGl0dWRlOiAwLjAzMixcbiAgICBkcmlmdEFtcGxpdHVkZTogMC4wNDQsXG4gICAgdGFyZ2V0RmlsdGVyOiA3NCxcbiAgICB0YXJnZXREZXRyZW5kOiA3NixcbiAgICBlc3RpbWF0ZWRSYWRpdXNFYXJ0aDogMi44NixcbiAgICBydkFtcGxpdHVkZTogMy44LFxuICAgIHJ2TWF4U2NhbGU6IDEwLjAsXG4gICAgcnZVbml0OiAnbS9zJyxcbiAgICBydlBoYXNlOiAwLjYsXG4gICAgZXN0aW1hdGVkTWFzc0xhYmVsOiAnOC40IE1cdTIyOTUnLFxuICAgIGVzdGltYXRlZE1hc3NFYXJ0aDogOC40LFxuICAgIGRlbnNpdHlHY20zOiAxLjk4LFxuICAgIGlzQmluYXJ5RmFsc2VQb3NpdGl2ZTogZmFsc2UsXG4gICAgcnZWZXJkaWN0OiAnQ29uZmlybWVkIFBsYW5ldGFyeSBNYXNzICg4LjQgTVx1MjI5NSkgXHUyMDE0IExvdyBEZW5zaXR5ICgxLjk4IGcvY21cdTAwQjMpIFRoaWNrIEdhcyBFbnZlbG9wZScsXG4gICAgcHJlc2VudE1vbGVjdWxlczogWydIMk8nLCAnQ0g0JywgJ0NPMiddLFxuICAgIHNwZWN0cnVtU3VtbWFyeTogJ1N0cm9uZyBNZXRoYW5lIChDSFx1MjA4NCksIFdhdGVyIFZhcG9yIChIXHUyMDgyTyksIGFuZCBDT1x1MjA4MiBpbiBhIHB1ZmZ5IGVudmVsb3BlLicsXG4gICAgYmlvc2lnbmF0dXJlTm90ZTogJ05vIE9cdTIwODMgYmlvc2lnbmF0dXJlOyBtZXRoYW5lICsgbG93IGRlbnNpdHkgY29uZmlybSBhIGh5ZHJvZ2VuLXJpY2ggbWluaS1OZXB0dW5lLicsXG4gICAgZXF1aWxpYnJpdW1UZW1wSzogMzQ4LFxuICAgIGhhYml0YWJsZVpvbmU6IGZhbHNlLFxuICAgIGNvcnJlY3RDbGFzc2lmaWNhdGlvbjogJ3N1Ym5lcHR1bmUnLFxuICAgIGNsYXNzaWZpY2F0aW9uRXhwbGFuYXRpb246XG4gICAgICAnRXZlbiB0aG91Z2ggVmVzcGVyYS0xMmQgaXMgMi44Nlx1MDBENyB3aWRlciB0aGFuIEVhcnRoLCBpdHMgbG93IGJ1bGsgZGVuc2l0eSAoMS45OCBnL2NtXHUwMEIzKSBhbmQgbWV0aGFuZS1yaWNoIHNwZWN0cnVtIHByb3ZlIGl0IGlzIGEgZ2Fzc3kgU3ViLU5lcHR1bmUuJyxcbiAgICBkaXNjb3ZlcnlIZWFkbGluZTogJ1Zlc3BlcmEtMTJkIENoYXJhY3Rlcml6ZWQgYXMgTWV0aGFuZS1SaWNoIFN1Yi1OZXB0dW5lIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2tlc3RyZWxfOWMnLFxuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdLZXN0cmVsLTljJyxcbiAgICBkZXNpZ25hdGlvbjogJ1RJQy01MTkwNC4wMScsXG4gICAgc2VjdG9yOiAnT3Jpb24gU3B1ciBcdTIwMjIgU2VjdG9yIDQxJyxcbiAgICBzdGFyVHlwZTogJ00xViBBY3RpdmUgUmVkIER3YXJmJyxcbiAgICBzdGFyUmFkaXVzU29sYXI6IDAuNTIsXG4gICAgc3RhclRlbXBLOiAzNjQwLFxuICAgIGRpc3RhbmNlTHk6IDMxLjQsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3dvcmxkX3N1cGVyZWFydGgucG5nJyxcbiAgICBkaWZmaWN1bHR5TGFiZWw6ICdBRFZBTkNFRCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnQW4gYWN0aXZlIHJlZCBkd2FyZiBjcmFja2xpbmcgd2l0aCBzdGVsbGFyIGZsYXJlcyEgRmlsdGVyIGhlYXZ5IHNlbnNvciBub2lzZSBhbmQgY2hlY2sgaWYgdGhpcyB0aWdodC1vcmJpdCB3b3JsZCBpcyBoYWJpdGFibGUgb3Igdm9sY2FuaWNhbGx5IGhvc3RpbGUuJyxcbiAgICBwZXJpb2REYXlzOiA4LjUsXG4gICAgdHJhbnNpdENlbnRlcnM6IFs3LjUsIDE2LjAsIDI0LjVdLFxuICAgIHRyYW5zaXREZXB0aFBjdDogMC4wODYsXG4gICAgdHJhbnNpdER1cmF0aW9uRGF5czogMS4zNSxcbiAgICB0cmFuc2l0U2hhcGU6ICd1LXNoYXBlJyxcbiAgICBub2lzZUFtcGxpdHVkZTogMC4wNDIsXG4gICAgZHJpZnRBbXBsaXR1ZGU6IDAuMDQyLFxuICAgIHRhcmdldEZpbHRlcjogODQsXG4gICAgdGFyZ2V0RGV0cmVuZDogNzIsXG4gICAgZXN0aW1hdGVkUmFkaXVzRWFydGg6IDEuNjYsXG4gICAgcnZBbXBsaXR1ZGU6IDYuNCxcbiAgICBydk1heFNjYWxlOiAxMi4wLFxuICAgIHJ2VW5pdDogJ20vcycsXG4gICAgcnZQaGFzZTogMC40LFxuICAgIGVzdGltYXRlZE1hc3NMYWJlbDogJzYuOSBNXHUyMjk1JyxcbiAgICBlc3RpbWF0ZWRNYXNzRWFydGg6IDYuOSxcbiAgICBkZW5zaXR5R2NtMzogOC4xLFxuICAgIGlzQmluYXJ5RmFsc2VQb3NpdGl2ZTogZmFsc2UsXG4gICAgcnZWZXJkaWN0OiAnQ29uZmlybWVkIFBsYW5ldGFyeSBNYXNzICg2LjkgTVx1MjI5NSkgXHUyMDE0IFVsdHJhLURlbnNlIFJvY2t5L0lyb24gQ29yZSAoOC4xIGcvY21cdTAwQjMpJyxcbiAgICBwcmVzZW50TW9sZWN1bGVzOiBbJ0NPMicsICdTTzInXSxcbiAgICBzcGVjdHJ1bVN1bW1hcnk6ICdEZW5zZSBDYXJib24gRGlveGlkZSAoQ09cdTIwODIpIGFuZCBWb2xjYW5pYyBTdWxmdXIgRGlveGlkZSAoU09cdTIwODIpIGhhemUuJyxcbiAgICBiaW9zaWduYXR1cmVOb3RlOiAnQWJpb3RpYyB2b2xjYW5pYyBvdXRnYXNzaW5nIChTT1x1MjA4MikgYXQgNjE1IEsgXHUyMDE0IGZhciB0b28gc2NvcmNoaW5nIGZvciBzdXJmYWNlIG9jZWFucy4nLFxuICAgIGVxdWlsaWJyaXVtVGVtcEs6IDYxNSxcbiAgICBoYWJpdGFibGVab25lOiBmYWxzZSxcbiAgICBjb3JyZWN0Q2xhc3NpZmljYXRpb246ICdzdXBlcmVhcnRoJyxcbiAgICBjbGFzc2lmaWNhdGlvbkV4cGxhbmF0aW9uOlxuICAgICAgJ0tlc3RyZWwtOWNcdTIwMTlzIGRlbnNlIDguMSBnL2NtXHUwMEIzIGlyb24tcm9jayBjb3JlLCBibGlzdGVyaW5nIDYxNSBLIG9yYml0LCBhbmQgU09cdTIwODIgdm9sY2FuaWMgaGF6ZSBjbGFzc2lmeSBpdCBhcyBhIHNjb3JjaGluZyBWb2xjYW5pYyBTdXBlci1FYXJ0aC4nLFxuICAgIGRpc2NvdmVyeUhlYWRsaW5lOiAnS2VzdHJlbC05YyBDYXRhbG9ndWVkIGFzIEFjdGl2ZSBWb2xjYW5pYyBTdXBlci1FYXJ0aCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoZWxpb3NfN2InLFxuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdIZWxpb3MtN0InLFxuICAgIGRlc2lnbmF0aW9uOiAnVElDLTk5MjEwLjA0JyxcbiAgICBzZWN0b3I6ICdWZWxhIEZyb250aWVyIFx1MjAyMiBTZWN0b3IgNTgnLFxuICAgIHN0YXJUeXBlOiAnRjhWIFllbGxvdy1XaGl0ZSBTdGFyJyxcbiAgICBzdGFyUmFkaXVzU29sYXI6IDEuMTgsXG4gICAgc3RhclRlbXBLOiA2MjEwLFxuICAgIGRpc3RhbmNlTHk6IDE2NC4wLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy93b3JsZF9iaW5hcnkucG5nJyxcbiAgICBkaWZmaWN1bHR5TGFiZWw6ICdDQVBTVE9ORSBDSEFMTEVOR0UnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0FsZXJ0OiBDYW5kaWRhdGUgc2hvd3MgdW51c3VhbGx5IHNoYXJwIFYtc2hhcGVkIGRpcHMgYW5kIGV4dHJlbWUgdGVsZW1ldHJ5LiBDcm9zcy1jaGVjayBhbGwgY29uc29sZXMgY2FyZWZ1bGx5IHRvIGF2b2lkIHB1Ymxpc2hpbmcgYSBmYWxzZSBhbGFybSEnLFxuICAgIHBlcmlvZERheXM6IDEwLjUsXG4gICAgdHJhbnNpdENlbnRlcnM6IFs1LjUsIDE2LjAsIDI2LjVdLFxuICAgIHRyYW5zaXREZXB0aFBjdDogMC4xMTIsXG4gICAgdHJhbnNpdER1cmF0aW9uRGF5czogMS43LFxuICAgIHRyYW5zaXRTaGFwZTogJ3Ytc2hhcGUnLFxuICAgIG5vaXNlQW1wbGl0dWRlOiAwLjAzNixcbiAgICBkcmlmdEFtcGxpdHVkZTogMC4wNTIsXG4gICAgdGFyZ2V0RmlsdGVyOiA3NixcbiAgICB0YXJnZXREZXRyZW5kOiA4NixcbiAgICBlc3RpbWF0ZWRSYWRpdXNFYXJ0aDogMy43NSxcbiAgICBydkFtcGxpdHVkZTogMTQuOCxcbiAgICBydk1heFNjYWxlOiAyNC4wLFxuICAgIHJ2VW5pdDogJ2ttL3MnLFxuICAgIHJ2UGhhc2U6IDAuNzUsXG4gICAgZXN0aW1hdGVkTWFzc0xhYmVsOiAnMC4xMiBNXHUyNjA5ICgzOSw5MDAgTVx1MjI5NSknLFxuICAgIGVzdGltYXRlZE1hc3NFYXJ0aDogMzk5MDAsXG4gICAgZGVuc2l0eUdjbTM6IDI0LjAsXG4gICAgaXNCaW5hcnlGYWxzZVBvc2l0aXZlOiB0cnVlLFxuICAgIHJ2VmVyZGljdDogJ1dBUk5JTkc6IDE0Ljgga20vcyBTdGVsbGFyIFdvYmJsZSBcdTIwMTQgQ29tcGFuaW9uIGlzIGEgUmVkIER3YXJmIFN0YXIhJyxcbiAgICBwcmVzZW50TW9sZWN1bGVzOiBbJ1NPMiddLFxuICAgIHNwZWN0cnVtU3VtbWFyeTogJ1N0ZWxsYXIgYmxlbmQgY29udGFtaW5hdGlvbiAmIGFiaW90aWMgc3VsZnVyIGZlYXR1cmUgXHUyMDE0IG5vIHBsYW5ldGFyeSBhdG1vc3BoZXJlLicsXG4gICAgYmlvc2lnbmF0dXJlTm90ZTogJ0ZBTFNFIFBPU0lUSVZFIEFMRVJUOiBHcmF6aW5nIFYtc2hhcGVkIGRpcHMgKyBrbS9zIERvcHBsZXIgc2hpZnQgPSBFY2xpcHNpbmcgQmluYXJ5IScsXG4gICAgZXF1aWxpYnJpdW1UZW1wSzogMTQ4MCxcbiAgICBoYWJpdGFibGVab25lOiBmYWxzZSxcbiAgICBjb3JyZWN0Q2xhc3NpZmljYXRpb246ICdmYWxzZV9wb3NpdGl2ZScsXG4gICAgY2xhc3NpZmljYXRpb25FeHBsYW5hdGlvbjpcbiAgICAgICdTaGFycCBWLXNoYXBlZCBlY2xpcHNlcyBhbmQgYSBtYXNzaXZlIDE0Ljgga20vcyBEb3BwbGVyIHdvYmJsZSBleHBvc2UgSGVsaW9zLTdCIGFzIGFuIEVjbGlwc2luZyBCaW5hcnkgcmVkIGR3YXJmIHN0YXJcdTIwMTRub3QgYW4gZXhvcGxhbmV0IScsXG4gICAgZGlzY292ZXJ5SGVhZGxpbmU6ICdGYWxzZSBQb3NpdGl2ZSBDYXVnaHQhIEhlbGlvcy03QiBGbGFnZ2VkIGFzIEVjbGlwc2luZyBCaW5hcnkuJyxcbiAgfSxcbl07XG4iLCAiaW50ZXJmYWNlIFN0YXIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBodWU6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIEJhY2tkcm9wUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIGJhY2tkcm9wJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWFnZS5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL29ic2VydmF0b3J5X2JhY2tkcm9wLnBuZyc7XG5cbiAgICAvLyBEZXRlcm1pbmlzdGljIHN0YXJmaWVsZFxuICAgIGxldCBzZWVkID0gNDIxOTtcbiAgICBjb25zdCByYW5kID0gKCk6IG51bWJlciA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgY29uc3QgaHVlcyA9IFsnI2UwZjJmZScsICcjZmVmM2M3JywgJyNiYWU2ZmQnLCAnI2M0YjVmZCcsICcjZmZmZmZmJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMTA7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogcmFuZCgpLFxuICAgICAgICB5OiByYW5kKCksXG4gICAgICAgIHI6IDAuNiArIHJhbmQoKSAqIDEuNixcbiAgICAgICAgcGhhc2U6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzcGVlZDogMC42ICsgcmFuZCgpICogMS44LFxuICAgICAgICBodWU6IGh1ZXNbTWF0aC5mbG9vcihyYW5kKCkgKiBodWVzLmxlbmd0aCldLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjA7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiBkcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA1MDkxNCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgaWYgKHRoaXMuYmdSZWFkeSkge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoIC8gTWF0aC5tYXgoMSwgdGhpcy5iZ0ltYWdlLm5hdHVyYWxIZWlnaHQpO1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdyAvIE1hdGgubWF4KDEsIGgpO1xuICAgICAgbGV0IGRyYXdXID0gdyAqIDEuMDQ7XG4gICAgICBsZXQgZHJhd0ggPSBoICogMS4wNDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3SCA9IGRyYXdXIC8gaW1nUmF0aW87XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IGRyYXdIICogaW1nUmF0aW87XG4gICAgICB9XG4gICAgICBjb25zdCBveCA9ICh3IC0gZHJhd1cpICogMC41ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC4wOCkgKiAxMDtcbiAgICAgIGNvbnN0IG95ID0gKGggLSBkcmF3SCkgKiAwLjUgKyBNYXRoLmNvcyh0aGlzLnRpbWUgKiAwLjA2KSAqIDg7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43MjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBveCwgb3ksIGRyYXdXLCBkcmF3SCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBjb3NtaWMgdmlnbmV0dGVcbiAgICBjb25zdCB2aWduZXR0ZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC40NSxcbiAgICAgIE1hdGgubWluKHcsIGgpICogMC4xNSxcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC41LFxuICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjc1LFxuICAgICk7XG4gICAgdmlnbmV0dGUuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDgsIDIyLCA0OCwgMC4wNSknKTtcbiAgICB2aWduZXR0ZS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMywgNywgMTYsIDAuNjgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZpZ25ldHRlO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBjZWxlc3RpYWwgb2JzZXJ2YXRvcnkgYXN0cm9sYWJlIHJpbmdzIGluIGJhY2tncm91bmRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodyAqIDAuNSwgaCAqIDAuNTIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wNyknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IGJhc2VSID0gTWF0aC5taW4odywgaCkgKiAwLjM2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIGJhc2VSICsgaSAqIDcwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yb3RhdGUodGhpcy50aW1lICogMC4wMjUpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC4wNiknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgMTZdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBiYXNlUiArIDM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBUd2lua2xpbmcgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC42NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiBzLnNwZWVkICsgcy5waGFzZSkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuaHVlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHcsIHMueSAqIGgsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxufVxuIiwgImltcG9ydCB7IE1PTEVDVUxFUyB9IGZyb20gJy4uL2RhdGEvd29ybGRzJztcbmltcG9ydCB0eXBlIHsgTW9sZWN1bGVJZCwgV29ybGRQcm9ncmVzcywgV29ybGRTcGVjIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSndzdFBsb3RSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDY0MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAzMDA7XG4gIHByaXZhdGUgbWluV2F2ZSA9IDEuMDtcbiAgcHJpdmF0ZSBtYXhXYXZlID0gNS40O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBKV1NUIHBsb3QnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHJlY3Qud2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSByZWN0LmhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IocmVjdC53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihyZWN0LmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbFNwZWN0cnVtKHdhdmU6IG51bWJlciwgbW9sZWN1bGVzOiBNb2xlY3VsZUlkW10pOiBudW1iZXIge1xuICAgIGxldCB2YWwgPSAwLjE2O1xuICAgIGZvciAoY29uc3QgaWQgb2YgbW9sZWN1bGVzKSB7XG4gICAgICBjb25zdCBzcGVjID0gTU9MRUNVTEVTW2lkXTtcbiAgICAgIGlmICghc3BlYykgY29udGludWU7XG4gICAgICBmb3IgKGNvbnN0IGIgb2Ygc3BlYy5iYW5kcykge1xuICAgICAgICBjb25zdCBkID0gKHdhdmUgLSBiLmNlbnRlcikgLyBiLndpZHRoO1xuICAgICAgICB2YWwgKz0gYi5zdHJlbmd0aCAqIDAuNjggKiBNYXRoLmV4cCgtMC41ICogZCAqIGQpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gTWF0aC5taW4oMS4wNSwgdmFsKTtcbiAgfVxuXG4gIHJlbmRlcih3b3JsZDogV29ybGRTcGVjLCBwcm9nOiBXb3JsZFByb2dyZXNzKTogdm9pZCB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgcGFkID0geyBsZWZ0OiA1NCwgcmlnaHQ6IDIwLCB0b3A6IDI4LCBib3R0b206IDM4IH07XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgxMCwgdyAtIHBhZC5sZWZ0IC0gcGFkLnJpZ2h0KTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDEwLCBoIC0gcGFkLnRvcCAtIHBhZC5ib3R0b20pO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcxMTI0JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjb25zdCB3YXZlVG9YID0gKGxhbTogbnVtYmVyKTogbnVtYmVyID0+XG4gICAgICBwYWQubGVmdCArICgobGFtIC0gdGhpcy5taW5XYXZlKSAvICh0aGlzLm1heFdhdmUgLSB0aGlzLm1pbldhdmUpKSAqIHBsb3RXO1xuICAgIGNvbnN0IGFic1RvWSA9IChhOiBudW1iZXIpOiBudW1iZXIgPT4gcGFkLnRvcCArICgxIC0gYSAvIDEuMTUpICogcGxvdEg7XG5cbiAgICAvLyBHcmlkXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjEyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgZm9yIChsZXQgYSA9IDA7IGEgPD0gMS4wOyBhICs9IDAuMjUpIHtcbiAgICAgIGNvbnN0IHkgPSBhYnNUb1koYSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZC5sZWZ0LCB5KTtcbiAgICAgIGN0eC5saW5lVG8ocGFkLmxlZnQgKyBwbG90VywgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7TWF0aC5yb3VuZChhICogMTAwKX0lYCwgcGFkLmxlZnQgLSA3LCB5KTtcbiAgICB9XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IGxhbSA9IDEuMDsgbGFtIDw9IDUuMDsgbGFtICs9IDAuNSkge1xuICAgICAgY29uc3QgeCA9IHdhdmVUb1gobGFtKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcGFkLnRvcCk7XG4gICAgICBjdHgubGluZVRvKHgsIHBhZC50b3AgKyBwbG90SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7bGFtLnRvRml4ZWQoMSl9XHUwM0JDbWAsIHgsIHBhZC50b3AgKyBwbG90SCArIDcpO1xuICAgIH1cblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dCgnSU5GUkFSRUQgV0FWRUxFTkdUSCAoTUlDUk9OUyBcdTIwMjIgSldTVCBOSVJTcGVjKScsIHBhZC5sZWZ0ICsgcGxvdFcgKiAwLjUsIGggLSAxMik7XG5cbiAgICAvLyBEcmF3IGhpZ2hsaWdodGVkIHJlZmVyZW5jZSBiYW5kcyBmb3IgcGxheWVyJ3MgdG9nZ2xlZCBtb2xlY3VsZXNcbiAgICBmb3IgKGNvbnN0IGlkIG9mIHByb2cuc2VsZWN0ZWRNb2xlY3VsZXMpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBNT0xFQ1VMRVNbaWRdO1xuICAgICAgaWYgKCFzcGVjKSBjb250aW51ZTtcbiAgICAgIGZvciAoY29uc3QgYiBvZiBzcGVjLmJhbmRzKSB7XG4gICAgICAgIGNvbnN0IHgxID0gd2F2ZVRvWChiLmNlbnRlciAtIGIud2lkdGggKiAxLjE1KTtcbiAgICAgICAgY29uc3QgeDIgPSB3YXZlVG9YKGIuY2VudGVyICsgYi53aWR0aCAqIDEuMTUpO1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYCR7c3BlYy5jb2xvcn0yOGA7XG4gICAgICAgIGN0eC5maWxsUmVjdCh4MSwgcGFkLnRvcCwgeDIgLSB4MSwgcGxvdEgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgJHtzcGVjLmNvbG9yfTk5YDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMztcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh3YXZlVG9YKGIuY2VudGVyKSwgcGFkLnRvcCk7XG4gICAgICAgIGN0eC5saW5lVG8od2F2ZVRvWChiLmNlbnRlciksIHBhZC50b3AgKyBwbG90SCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gc3BlYy5jb2xvcjtcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgICAgICBjdHguZmlsbFRleHQoc3BlYy5mb3JtdWxhLCB3YXZlVG9YKGIuY2VudGVyKSwgcGFkLnRvcCArIDUpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgcGxheWVyJ3MgY29tcG9zaXRlIG1vZGVsIGN1cnZlIGlmIGFueSBtb2xlY3VsZXMgc2VsZWN0ZWRcbiAgICBpZiAocHJvZy5zZWxlY3RlZE1vbGVjdWxlcy5sZW5ndGggPiAwKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGQzOTknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjMzRkMzk5JztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDE0MDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGxhbSA9IHRoaXMubWluV2F2ZSArIChpIC8gMTQwKSAqICh0aGlzLm1heFdhdmUgLSB0aGlzLm1pbldhdmUpO1xuICAgICAgICBjb25zdCB5ID0gYWJzVG9ZKHRoaXMuZXZhbFNwZWN0cnVtKGxhbSwgcHJvZy5zZWxlY3RlZE1vbGVjdWxlcykpO1xuICAgICAgICBjb25zdCB4ID0gd2F2ZVRvWChsYW0pO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IG9ic2VydmVkIEpXU1Qgc3BlY3RydW0gY3VydmUgKyBlcnJvci1iYXIgZGF0YSBwb2ludHNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNCwgMjQyLCAyNTQsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTQwOyBpKyspIHtcbiAgICAgIGNvbnN0IGxhbSA9IHRoaXMubWluV2F2ZSArIChpIC8gMTQwKSAqICh0aGlzLm1heFdhdmUgLSB0aGlzLm1pbldhdmUpO1xuICAgICAgY29uc3QgeSA9IGFic1RvWSh0aGlzLmV2YWxTcGVjdHJ1bShsYW0sIHdvcmxkLnByZXNlbnRNb2xlY3VsZXMpKTtcbiAgICAgIGNvbnN0IHggPSB3YXZlVG9YKGxhbSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICBjb25zdCBwb2ludENvdW50ID0gMzQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb2ludENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGxhbSA9IHRoaXMubWluV2F2ZSArICgoaSArIDAuNSkgLyBwb2ludENvdW50KSAqICh0aGlzLm1heFdhdmUgLSB0aGlzLm1pbldhdmUpO1xuICAgICAgY29uc3Qgaml0dGVyID0gTWF0aC5zaW4oaSAqIDExLjcgKyB3b3JsZC5pbmRleCAqIDMuMSkgKiAwLjAyODtcbiAgICAgIGNvbnN0IHZhbCA9IE1hdGgubWF4KDAuMDUsIHRoaXMuZXZhbFNwZWN0cnVtKGxhbSwgd29ybGQucHJlc2VudE1vbGVjdWxlcykgKyBqaXR0ZXIpO1xuICAgICAgY29uc3QgeCA9IHdhdmVUb1gobGFtKTtcbiAgICAgIGNvbnN0IHkgPSBhYnNUb1kodmFsKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTg2LCAyMzAsIDI1MywgMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgeSAtIDcpO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5ICsgNyk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UwZjJmZSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFdvcmxkUHJvZ3Jlc3MsIFdvcmxkU3BlYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFJ2UGxvdFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gNjQwO1xuICBwcml2YXRlIGhlaWdodCA9IDMwMDtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgUlYgcGxvdCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSByZWN0LndpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gcmVjdC5oZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHJlY3Qud2lkdGggKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IocmVjdC5oZWlnaHQgKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICAvKiogUmV0dXJucyAwLi4xMDAgZml0IHNjb3JlIGZvciB0aGUgcGxheWVyJ3MgY3VycmVudCBhbXBsaXR1ZGUgJiBwaGFzZSBndWVzcyAqL1xuICBnZXRGaXRTY29yZSh3b3JsZDogV29ybGRTcGVjLCBwcm9nOiBXb3JsZFByb2dyZXNzKTogbnVtYmVyIHtcbiAgICBjb25zdCBhbXBFcnIgPSBNYXRoLmFicyhwcm9nLnJ2QW1wbGl0dWRlR3Vlc3MgLSB3b3JsZC5ydkFtcGxpdHVkZSkgLyB3b3JsZC5ydk1heFNjYWxlO1xuICAgIGxldCBwaGFzZURpZmYgPSBNYXRoLmFicyhwcm9nLnJ2UGhhc2VHdWVzcyAtIHdvcmxkLnJ2UGhhc2UpO1xuICAgIGlmIChwaGFzZURpZmYgPiAwLjUpIHBoYXNlRGlmZiA9IDEgLSBwaGFzZURpZmY7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gYW1wRXJyICogMi42IC0gcGhhc2VEaWZmICogMi44KTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChzY29yZSAqIDEwMCk7XG4gIH1cblxuICByZW5kZXIod29ybGQ6IFdvcmxkU3BlYywgcHJvZzogV29ybGRQcm9ncmVzcyk6IHZvaWQge1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcxMTI0JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBUb3Agc3RyaXA6IEFuaW1hdGVkIFN0YXIgV29iYmxlICsgRG9wcGxlciBPcHRpY2FsIFNwZWN0cnVtIEJhclxuICAgIGNvbnN0IHN0cmlwSCA9IDU2O1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjcyKSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIHN0cmlwSCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE4KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgc3RyaXBIKTtcbiAgICBjdHgubGluZVRvKHcsIHN0cmlwSCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3Qgb3JiaXRhbEFuZ2xlID0gdGhpcy50aW1lICogMS40NTtcbiAgICBjb25zdCBkb3BwbGVyTm9ybSA9IE1hdGguc2luKG9yYml0YWxBbmdsZSk7IC8vIC0xIChibHVlc2hpZnQpIHRvICsxIChyZWRzaGlmdClcblxuICAgIC8vIExlZnQgbWluaSBzdGFyLXdvYmJsZSBkaWFncmFtXG4gICAgY29uc3QgY3ggPSA2MjtcbiAgICBjb25zdCBjeSA9IHN0cmlwSCAqIDAuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgMjgsIDEyLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gT3JiaXRpbmcgYm9keVxuICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhvcmJpdGFsQW5nbGUpICogMjg7XG4gICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKG9yYml0YWxBbmdsZSkgKiAxMjtcbiAgICBjdHguZmlsbFN0eWxlID0gd29ybGQuaXNCaW5hcnlGYWxzZVBvc2l0aXZlID8gJyNmYjcxODUnIDogJyMzOGJkZjgnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHB4LCBweSwgd29ybGQuaXNCaW5hcnlGYWxzZVBvc2l0aXZlID8gNSA6IDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBXb2JibGluZyBob3N0IHN0YXJcbiAgICBjb25zdCB3b2JibGVBbXAgPSB3b3JsZC5pc0JpbmFyeUZhbHNlUG9zaXRpdmUgPyA3LjUgOiAzLjI7XG4gICAgY29uc3Qgc3ggPSBjeCAtIE1hdGguY29zKG9yYml0YWxBbmdsZSkgKiB3b2JibGVBbXA7XG4gICAgY29uc3Qgc3kgPSBjeSAtIE1hdGguc2luKG9yYml0YWxBbmdsZSkgKiAod29iYmxlQW1wICogMC40NSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZGU2OGEnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZjU5ZTBiJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN4LCBzeSwgNy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gUmlnaHQgbGl2ZSBEb3BwbGVyIHNwZWN0cmFsIGxpbmUgYmFyXG4gICAgY29uc3QgYmFyWCA9IDExMjtcbiAgICBjb25zdCBiYXJXID0gTWF0aC5tYXgoODAsIHcgLSBiYXJYIC0gMTgpO1xuICAgIGNvbnN0IGJhclkgPSAxNDtcbiAgICBjb25zdCBiYXJIID0gMTg7XG4gICAgY29uc3Qgc3BlY0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoYmFyWCwgMCwgYmFyWCArIGJhclcsIDApO1xuICAgIHNwZWNHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzNiODJmNicpO1xuICAgIHNwZWNHcmFkLmFkZENvbG9yU3RvcCgwLjI4LCAnIzIyZDNlZScpO1xuICAgIHNwZWNHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzRhZGU4MCcpO1xuICAgIHNwZWNHcmFkLmFkZENvbG9yU3RvcCgwLjc4LCAnI2ZhY2MxNScpO1xuICAgIHNwZWNHcmFkLmFkZENvbG9yU3RvcCgxLCAnI2VmNDQ0NCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzcGVjR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBiYXJILCA0KTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU2hpZnRpbmcgZGFyayBhYnNvcnB0aW9uIGxpbmVzXG4gICAgY29uc3QgbGluZUZyYWNzID0gWzAuMjIsIDAuNDYsIDAuNzIsIDAuODVdO1xuICAgIGNvbnN0IHNoaWZ0UHggPSBkb3BwbGVyTm9ybSAqICh3b3JsZC5pc0JpbmFyeUZhbHNlUG9zaXRpdmUgPyAxMyA6IDUuNSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwMzA3MTInO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgZm9yIChjb25zdCBmIG9mIGxpbmVGcmFjcykge1xuICAgICAgY29uc3QgbHggPSBiYXJYICsgZiAqIGJhclcgKyBzaGlmdFB4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhseCwgYmFyWSk7XG4gICAgICBjdHgubGluZVRvKGx4LCBiYXJZICsgYmFySCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRvcHBsZXJOb3JtIDwgMCA/ICcjMzhiZGY4JyA6ICcjZmI3MTg1JztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBkb3BwbGVyTm9ybSA8IDAgPyAnXHUyNUMwIEJMVUVTSElGVCAoVE9XQVJEIEVBUlRIKScgOiAnUkVEU0hJRlQgKEFXQVkgRlJPTSBFQVJUSCkgXHUyNUI2JyxcbiAgICAgIGJhclgsXG4gICAgICBiYXJZICsgYmFySCArIDUsXG4gICAgKTtcblxuICAgIC8vIE1haW4gUmFkaWFsIFZlbG9jaXR5IEN1cnZlIFBsb3RcbiAgICBjb25zdCBwYWQgPSB7IGxlZnQ6IDU2LCByaWdodDogMjAsIHRvcDogc3RyaXBIICsgMTgsIGJvdHRvbTogMzQgfTtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDEwLCB3IC0gcGFkLmxlZnQgLSBwYWQucmlnaHQpO1xuICAgIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoMTAsIGggLSBwYWQudG9wIC0gcGFkLmJvdHRvbSk7XG4gICAgY29uc3QgbWF4ViA9IHdvcmxkLnJ2TWF4U2NhbGU7XG5cbiAgICBjb25zdCBwaGFzZVRvWCA9IChwOiBudW1iZXIpOiBudW1iZXIgPT4gcGFkLmxlZnQgKyBwICogcGxvdFc7XG4gICAgY29uc3QgdmVsVG9ZID0gKHY6IG51bWJlcik6IG51bWJlciA9PiBwYWQudG9wICsgKChtYXhWIC0gdikgLyAoMiAqIG1heFYpKSAqIHBsb3RIO1xuXG4gICAgLy8gR3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IHlWYWxzID0gW21heFYsIG1heFYgKiAwLjUsIDAsIC1tYXhWICogMC41LCAtbWF4Vl07XG4gICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAoY29uc3QgdiBvZiB5VmFscykge1xuICAgICAgY29uc3QgeSA9IHZlbFRvWSh2KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkLmxlZnQsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhwYWQubGVmdCArIHBsb3RXLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsVGV4dChgJHt2ID4gMCA/ICcrJyA6ICcnfSR7di50b0ZpeGVkKDEpfWAsIHBhZC5sZWZ0IC0gNywgeSk7XG4gICAgfVxuXG4gICAgLy8gWmVybyB2ZWxvY2l0eSBkYXNoZWQgYXhpc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4zNSknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZC5sZWZ0LCB2ZWxUb1koMCkpO1xuICAgIGN0eC5saW5lVG8ocGFkLmxlZnQgKyBwbG90VywgdmVsVG9ZKDApKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gaSAqIDAuMjU7XG4gICAgICBjb25zdCB4ID0gcGhhc2VUb1gocCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHBhZC50b3ApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBwYWQudG9wICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxUZXh0KHAudG9GaXhlZCgyKSwgeCwgcGFkLnRvcCArIHBsb3RIICsgNik7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgYE9SQklUQUwgUEhBU0UgKDAuMCBcdTIwMTMgMS4wKSAgXHUyMDIyICBWRUxPQ0lUWSBVTklUOiAke3dvcmxkLnJ2VW5pdC50b1VwcGVyQ2FzZSgpfWAsXG4gICAgICBwYWQubGVmdCArIHBsb3RXICogMC41LFxuICAgICAgaCAtIDEyLFxuICAgICk7XG5cbiAgICAvLyBPYnNlcnZlZCBSViBkYXRhIHBvaW50cyB3aXRoIGVycm9yIGJhcnNcbiAgICBjb25zdCBvYnNDb3VudCA9IDE2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb2JzQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcCA9IChpICsgMC41KSAvIG9ic0NvdW50O1xuICAgICAgY29uc3Qgaml0dGVyID0gTWF0aC5zaW4oaSAqIDE5LjMgKyB3b3JsZC5pbmRleCAqIDUpICogbWF4ViAqIDAuMDMyO1xuICAgICAgY29uc3QgdiA9IHdvcmxkLnJ2QW1wbGl0dWRlICogTWF0aC5zaW4oKHAgLSB3b3JsZC5ydlBoYXNlKSAqIE1hdGguUEkgKiAyKSArIGppdHRlcjtcbiAgICAgIGNvbnN0IHggPSBwaGFzZVRvWChwKTtcbiAgICAgIGNvbnN0IHkgPSB2ZWxUb1kodik7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC41KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCB5IC0gNik7XG4gICAgICBjdHgubGluZVRvKHgsIHkgKyA2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmJiZjI0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgNC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFBsYXllcidzIGZpdHRlZCBzaW5lIGN1cnZlXG4gICAgY29uc3QgZml0ID0gdGhpcy5nZXRGaXRTY29yZSh3b3JsZCwgcHJvZyk7XG4gICAgY29uc3QgYWxpZ25lZCA9IGZpdCA+PSA4ODtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFsaWduZWQgPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBhbGlnbmVkID8gJyMzNGQzOTknIDogJyMzOGJkZjgnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gYWxpZ25lZCA/IDEyIDogNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTIwOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSBpIC8gMTIwO1xuICAgICAgY29uc3QgdiA9IHByb2cucnZBbXBsaXR1ZGVHdWVzcyAqIE1hdGguc2luKChwIC0gcHJvZy5ydlBoYXNlR3Vlc3MpICogTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3QgeCA9IHBoYXNlVG9YKHApO1xuICAgICAgY29uc3QgeSA9IE1hdGgubWF4KHBhZC50b3AsIE1hdGgubWluKHBhZC50b3AgKyBwbG90SCwgdmVsVG9ZKHYpKSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBTY2FsZSBhbGVydCBiYW5uZXIgZm9yIEJpbmFyeSBTdGFyXG4gICAgaWYgKHdvcmxkLmlzQmluYXJ5RmFsc2VQb3NpdGl2ZSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMzYsIDE5LCA1NSwgMC44NCknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmYjcxODUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjb25zdCBtc2cgPSAnU0NBTEUgQUxFUlQ6IEtNL1MgKDEsMDAwXHUwMEQ3IFBMQU5FVEFSWSBXT0JCTEUhKSc7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChtc2cpLndpZHRoICsgMjA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KHBhZC5sZWZ0ICsgcGxvdFcgLSB0dyAtIDYsIHBhZC50b3AgKyA2LCB0dywgMjIsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlY2RkMyc7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChtc2csIHBhZC5sZWZ0ICsgcGxvdFcgLSB0dyAqIDAuNSAtIDYsIHBhZC50b3AgKyAxNyk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgV29ybGRQcm9ncmVzcywgV29ybGRTcGVjIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFRlc3NQdWxzZVdhdmUge1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIHByb2dyZXNzOiBudW1iZXI7IC8vIDAuLjEgYWNyb3NzIHRoZSBjYW52YXNcbn1cblxuZXhwb3J0IGNsYXNzIFRlc3NQbG90UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSA2NDA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gMzAwO1xuICBwcml2YXRlIHBhZCA9IHsgbGVmdDogNTYsIHJpZ2h0OiAyMCwgdG9wOiAyNiwgYm90dG9tOiAzOCB9O1xuICBwcml2YXRlIG1heERheXMgPSAzODtcbiAgcHJpdmF0ZSBwdWxzZTogVGVzc1B1bHNlV2F2ZSA9IHsgYWN0aXZlOiBmYWxzZSwgcHJvZ3Jlc3M6IDAgfTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgVEVTUyBwbG90Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICB0cmlnZ2VyUHVsc2VXYXZlKCk6IHZvaWQge1xuICAgIHRoaXMucHVsc2UuYWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnB1bHNlLnByb2dyZXNzID0gMDtcbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGlmICh0aGlzLnB1bHNlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5wdWxzZS5wcm9ncmVzcyArPSBkdCAqIDEuMTU7XG4gICAgICBpZiAodGhpcy5wdWxzZS5wcm9ncmVzcyA+PSAxLjI1KSB7XG4gICAgICAgIHRoaXMucHVsc2UuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMucHVsc2UucHJvZ3Jlc3MgPSAwO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHJlY3Qud2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSByZWN0LmhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IocmVjdC53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihyZWN0LmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIC8qKiBSZXR1cm5zIGluZGV4ICgwLi4yKSBvZiB0cmFuc2l0IGRpcCBpZiBjbGljay90YXAgbGFuZGVkIG5lYXIgaXQsIGVsc2UgLTEgKi9cbiAgaGl0VGVzdFRyYW5zaXQoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIsIHdvcmxkOiBXb3JsZFNwZWMpOiBudW1iZXIge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IHBsb3RXID0gdGhpcy53aWR0aCAtIHRoaXMucGFkLmxlZnQgLSB0aGlzLnBhZC5yaWdodDtcbiAgICBpZiAoeCA8IHRoaXMucGFkLmxlZnQgLSAxMiB8fCB4ID4gdGhpcy53aWR0aCAtIHRoaXMucGFkLnJpZ2h0ICsgMTIpIHJldHVybiAtMTtcbiAgICBpZiAoeSA8IHRoaXMucGFkLnRvcCAtIDEwIHx8IHkgPiB0aGlzLmhlaWdodCAtIHRoaXMucGFkLmJvdHRvbSArIDE0KSByZXR1cm4gLTE7XG5cbiAgICBjb25zdCBjbGlja2VkRGF5ID0gKCh4IC0gdGhpcy5wYWQubGVmdCkgLyBNYXRoLm1heCgxLCBwbG90VykpICogdGhpcy5tYXhEYXlzO1xuICAgIGxldCBiZXN0SWR4ID0gLTE7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgd29ybGQudHJhbnNpdENlbnRlcnMuZm9yRWFjaCgoY2VudGVyLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhjbGlja2VkRGF5IC0gY2VudGVyKTtcbiAgICAgIGlmIChkaXN0IDwgMi4zNSAmJiBkaXN0IDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkaXN0O1xuICAgICAgICBiZXN0SWR4ID0gaWR4O1xuICAgICAgfVxuICAgIH0pO1xuICAgIHJldHVybiBiZXN0SWR4O1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkZWROb2lzZShzZWVkOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHggPSBNYXRoLnNpbihzZWVkICogMTIuOTg5OCArIDc4LjIzMykgKiA0Mzc1OC41NDUzO1xuICAgIHJldHVybiAoeCAtIE1hdGguZmxvb3IoeCkpICogMiAtIDE7XG4gIH1cblxuICBwcml2YXRlIGV2YWxEaXAoZGF5OiBudW1iZXIsIHdvcmxkOiBXb3JsZFNwZWMpOiBudW1iZXIge1xuICAgIGxldCBkaXAgPSAwO1xuICAgIGNvbnN0IGhhbGZEdXIgPSB3b3JsZC50cmFuc2l0RHVyYXRpb25EYXlzICogMC41O1xuICAgIGZvciAoY29uc3QgYyBvZiB3b3JsZC50cmFuc2l0Q2VudGVycykge1xuICAgICAgY29uc3QgZCA9IE1hdGguYWJzKGRheSAtIGMpO1xuICAgICAgaWYgKGQgPCBoYWxmRHVyKSB7XG4gICAgICAgIGlmICh3b3JsZC50cmFuc2l0U2hhcGUgPT09ICd2LXNoYXBlJykge1xuICAgICAgICAgIGRpcCA9IE1hdGgubWF4KGRpcCwgd29ybGQudHJhbnNpdERlcHRoUGN0ICogKDEgLSBkIC8gaGFsZkR1cikpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFNtb290aCBmbGF0LWJvdHRvbWVkIFUtc2hhcGVkIHBsYW5ldGFyeSB0cmFuc2l0XG4gICAgICAgICAgY29uc3Qgbm9ybSA9IGQgLyBoYWxmRHVyO1xuICAgICAgICAgIGNvbnN0IHByb2ZpbGUgPSBub3JtIDwgMC41NSA/IDEgOiBNYXRoLmNvcygoKG5vcm0gLSAwLjU1KSAvIDAuNDUpICogKE1hdGguUEkgLyAyKSk7XG4gICAgICAgICAgZGlwID0gTWF0aC5tYXgoZGlwLCB3b3JsZC50cmFuc2l0RGVwdGhQY3QgKiBNYXRoLm1heCgwLCBwcm9maWxlKSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpcDtcbiAgfVxuXG4gIGdldENhbGlicmF0aW9uUXVhbGl0eSh3b3JsZDogV29ybGRTcGVjLCBwcm9nOiBXb3JsZFByb2dyZXNzKTogbnVtYmVyIHtcbiAgICBjb25zdCBmaWx0ZXJEaWZmID0gTWF0aC5hYnMocHJvZy5maWx0ZXJWYWx1ZSAtIHdvcmxkLnRhcmdldEZpbHRlcik7XG4gICAgY29uc3QgZGV0cmVuZERpZmYgPSBNYXRoLmFicyhwcm9nLmRldHJlbmRWYWx1ZSAtIHdvcmxkLnRhcmdldERldHJlbmQpO1xuICAgIGNvbnN0IGZpbHRlclNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIGZpbHRlckRpZmYgLyA0NSk7XG4gICAgY29uc3QgZGV0cmVuZFNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIGRldHJlbmREaWZmIC8gNDUpO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKChmaWx0ZXJTY29yZSAqIDAuNSArIGRldHJlbmRTY29yZSAqIDAuNSkgKiAxMDApO1xuICB9XG5cbiAgcmVuZGVyKHdvcmxkOiBXb3JsZFNwZWMsIHByb2c6IFdvcmxkUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjb25zdCB7IGxlZnQsIHJpZ2h0LCB0b3AsIGJvdHRvbSB9ID0gdGhpcy5wYWQ7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgxMCwgdyAtIGxlZnQgLSByaWdodCk7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCgxMCwgaCAtIHRvcCAtIGJvdHRvbSk7XG5cbiAgICAvLyBDbGVhciBkYXJrIGluc3RydW1lbnQgcGFuZWxcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzExMjQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEdyaWQgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCB5VGlja3MgPSBbMS4wMDA1LCAxLjAsIDAuOTk5NSwgMC45OTksIDAuOTk4NV07XG4gICAgY29uc3QgbWluRmx1eCA9IDAuOTk4MztcbiAgICBjb25zdCBtYXhGbHV4ID0gMS4wMDA3O1xuICAgIGNvbnN0IGZsdXhUb1kgPSAoZmx1eDogbnVtYmVyKTogbnVtYmVyID0+XG4gICAgICB0b3AgKyAoKG1heEZsdXggLSBmbHV4KSAvIChtYXhGbHV4IC0gbWluRmx1eCkpICogcGxvdEg7XG4gICAgY29uc3QgZGF5VG9YID0gKGRheTogbnVtYmVyKTogbnVtYmVyID0+IGxlZnQgKyAoZGF5IC8gdGhpcy5tYXhEYXlzKSAqIHBsb3RXO1xuXG4gICAgY3R4LmZvbnQgPSAnMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgZm9yIChjb25zdCBmIG9mIHlUaWNrcykge1xuICAgICAgY29uc3QgeSA9IGZsdXhUb1koZik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGxlZnQsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhsZWZ0ICsgcGxvdFcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxUZXh0KGYudG9GaXhlZCg0KSwgbGVmdCAtIDcsIHkpO1xuICAgIH1cblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgZm9yIChsZXQgZCA9IDA7IGQgPD0gdGhpcy5tYXhEYXlzOyBkICs9IDUpIHtcbiAgICAgIGNvbnN0IHggPSBkYXlUb1goZCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHRvcCk7XG4gICAgICBjdHgubGluZVRvKHgsIHRvcCArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsVGV4dChgJHtkfWRgLCB4LCB0b3AgKyBwbG90SCArIDcpO1xuICAgIH1cblxuICAgIC8vIEF4aXMgbGFiZWxzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHguZm9udCA9ICcxMXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnT0JTRVJWQVRJT04gVElNRSAoREFZUyknLCBsZWZ0ICsgcGxvdFcgKiAwLjUsIGggLSAxMyk7XG5cbiAgICAvLyBCYXNlbGluZSAxLjAwMDAgcmVmZXJlbmNlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjM1KSc7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obGVmdCwgZmx1eFRvWSgxLjApKTtcbiAgICBjdHgubGluZVRvKGxlZnQgKyBwbG90VywgZmx1eFRvWSgxLjApKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENvbXB1dGUgcmVzaWR1YWwgbm9pc2UgYW5kIGRyaWZ0IGJhc2VkIG9uIHNsaWRlciBhY2N1cmFjeVxuICAgIGNvbnN0IGZpbHRlclJlc2lkdWFsID1cbiAgICAgIDAuMTQgKyAwLjg2ICogTWF0aC5taW4oMSwgTWF0aC5hYnMocHJvZy5maWx0ZXJWYWx1ZSAtIHdvcmxkLnRhcmdldEZpbHRlcikgLyA1NSk7XG4gICAgY29uc3QgZGV0cmVuZFJlc2lkdWFsID1cbiAgICAgIDAuMDYgKyAwLjk0ICogTWF0aC5taW4oMSwgTWF0aC5hYnMocHJvZy5kZXRyZW5kVmFsdWUgLSB3b3JsZC50YXJnZXREZXRyZW5kKSAvIDU1KTtcbiAgICBjb25zdCBjbGVhbkJvbnVzID0gcHJvZy5yZWNhbGlicmF0ZWQgPyAwLjYyIDogMS4wO1xuXG4gICAgLy8gSGlnaGxpZ2h0IG1hcmtlZCB0cmFuc2l0cyAob3IgZmFpbnQgcHVsc2UtbGl0IGhpbnRzIHdoZW4gY2FsaWJyYXRlZClcbiAgICBjb25zdCBxdWFsaXR5ID0gdGhpcy5nZXRDYWxpYnJhdGlvblF1YWxpdHkod29ybGQsIHByb2cpO1xuICAgIHdvcmxkLnRyYW5zaXRDZW50ZXJzLmZvckVhY2goKGNlbnRlciwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB4ID0gZGF5VG9YKGNlbnRlcik7XG4gICAgICBjb25zdCBpc01hcmtlZCA9IHByb2cubWFya2VkVHJhbnNpdHNbaWR4XTtcbiAgICAgIGlmIChpc01hcmtlZCkge1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHggLSAxNiwgdG9wLCB4ICsgMTYsIHRvcCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDUyLCAyMTEsIDE1MywgMCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSg1MiwgMjExLCAxNTMsIDAuMjQpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDUyLCAyMTEsIDE1MywgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCh4IC0gMTYsIHRvcCwgMzIsIHBsb3RIKTtcblxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4LCB0b3ApO1xuICAgICAgICBjdHgubGluZVRvKHgsIHRvcCArIHBsb3RIKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGBUJHtpZHggKyAxfSBMT0NLYCwgeCwgdG9wICsgNCk7XG4gICAgICB9IGVsc2UgaWYgKHByb2cucmVjYWxpYnJhdGVkICYmIHF1YWxpdHkgPj0gNzApIHtcbiAgICAgICAgLy8gU3VidGxlIHB1bHNpbmcgcmV0aWNsZSBpbnZpdGluZyBwbGF5ZXIgdG8gdGFwIHRoZSBkaXBcbiAgICAgICAgY29uc3QgcHVsc2VBbHBoYSA9IDAuMjIgKyAwLjIgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiA0ICsgaWR4KTtcbiAgICAgICAgY29uc3QgZGlwWSA9IGZsdXhUb1koMS4wIC0gd29ybGQudHJhbnNpdERlcHRoUGN0ICogMC4wMSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1MSwgMTkxLCAzNiwgJHtwdWxzZUFscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh4LCBkaXBZLCAxMyArIE1hdGguc2luKHRoaXMudGltZSAqIDMuNSkgKiAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUGxvdCBub2lzeSBwaG90b21ldHJpYyBzY2F0dGVyIHBvaW50cyArIHNtb290aGVkIGxpZ2h0IGN1cnZlXG4gICAgY29uc3Qgc2FtcGxlQ291bnQgPSAxOTA7XG4gICAgY29uc3Qgc21vb3RoUG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBkYXkgPSAoaSAvIHNhbXBsZUNvdW50KSAqIHRoaXMubWF4RGF5cztcbiAgICAgIGNvbnN0IGRpcCA9IHRoaXMuZXZhbERpcChkYXksIHdvcmxkKTtcbiAgICAgIGNvbnN0IGRyaWZ0ID1cbiAgICAgICAgd29ybGQuZHJpZnRBbXBsaXR1ZGUgKlxuICAgICAgICAwLjAxICpcbiAgICAgICAgZGV0cmVuZFJlc2lkdWFsICpcbiAgICAgICAgY2xlYW5Cb251cyAqXG4gICAgICAgIChNYXRoLnNpbihkYXkgKiAwLjI0ICsgd29ybGQuaW5kZXggKiAxLjQpICogMC43ICsgTWF0aC5jb3MoZGF5ICogMC4xMSkgKiAwLjMpO1xuICAgICAgY29uc3Qgbm9pc2UgPVxuICAgICAgICB3b3JsZC5ub2lzZUFtcGxpdHVkZSAqXG4gICAgICAgIDAuMDEgKlxuICAgICAgICBmaWx0ZXJSZXNpZHVhbCAqXG4gICAgICAgIGNsZWFuQm9udXMgKlxuICAgICAgICB0aGlzLnNlZWRlZE5vaXNlKGkgKyB3b3JsZC5pbmRleCAqIDUwMCk7XG5cbiAgICAgIGNvbnN0IGZsdXggPSAxLjAgLSBkaXAgKiAwLjAxICsgZHJpZnQgKyBub2lzZTtcbiAgICAgIGNvbnN0IHggPSBkYXlUb1goZGF5KTtcbiAgICAgIGNvbnN0IHkgPSBNYXRoLm1heCh0b3AgKyAyLCBNYXRoLm1pbih0b3AgKyBwbG90SCAtIDIsIGZsdXhUb1koZmx1eCkpKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNTUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgMi4wLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjb25zdCBzbW9vdGhGbHV4ID0gMS4wIC0gZGlwICogMC4wMSArIGRyaWZ0ICogMC44NSArIG5vaXNlICogMC4yODtcbiAgICAgIHNtb290aFBvaW50cy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeTogTWF0aC5tYXgodG9wICsgMiwgTWF0aC5taW4odG9wICsgcGxvdEggLSAyLCBmbHV4VG9ZKHNtb290aEZsdXgpKSksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBHbG93aW5nIGRldHJlbmRlZCBjdXJ2ZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcHJvZy5yZWNhbGlicmF0ZWQgJiYgcXVhbGl0eSA+PSA3MCA/ICcjMzhiZGY4JyA6ICcjN2RkM2ZjJztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjMzhiZGY4JztcbiAgICBjdHguc2hhZG93Qmx1ciA9IHByb2cucmVjYWxpYnJhdGVkID8gMTAgOiA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBzbW9vdGhQb2ludHMuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICB9KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEdsb3dpbmcgUHVsc2UtV2F2ZSBSZWNhbGlicmF0aW9uIFN3ZWVwIHZpc3VhbCBmZWVkYmFjayFcbiAgICBpZiAodGhpcy5wdWxzZS5hY3RpdmUpIHtcbiAgICAgIGNvbnN0IHdhdmVYID0gbGVmdCArIHRoaXMucHVsc2UucHJvZ3Jlc3MgKiBwbG90VztcbiAgICAgIGNvbnN0IGJhbmRXID0gNzY7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHdhdmVYIC0gYmFuZFcsIHRvcCwgd2F2ZVggKyAyMCwgdG9wKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yOCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuOTIsICdyZ2JhKDUyLCAyMTEsIDE1MywgMC42MiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDApJyk7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucmVjdChsZWZ0LCB0b3AsIHBsb3RXLCBwbG90SCk7XG4gICAgICBjdHguY2xpcCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3Qod2F2ZVggLSBiYW5kVywgdG9wLCBiYW5kVyArIDIwLCBwbG90SCk7XG5cbiAgICAgIC8vIExlYWRpbmcgZ2xvd2luZyBlbmVyZ3kgd2F2ZSBsaW5lXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZlZTdiNyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyMzNGQzOTknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8od2F2ZVgsIHRvcCk7XG4gICAgICBjdHgubGluZVRvKHdhdmVYLCB0b3AgKyBwbG90SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFRvcC1yaWdodCBzaGFwZSBoaW50IGJhZGdlIGlmIGNhbGlicmF0ZWRcbiAgICBpZiAocHJvZy5yZWNhbGlicmF0ZWQgJiYgcXVhbGl0eSA+PSA3MCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjgyKSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB3b3JsZC50cmFuc2l0U2hhcGUgPT09ICd2LXNoYXBlJyA/ICcjZmI3MTg1JyA6ICcjMzhiZGY4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY29uc3QgbGFiZWwgPVxuICAgICAgICB3b3JsZC50cmFuc2l0U2hhcGUgPT09ICd2LXNoYXBlJ1xuICAgICAgICAgID8gJ1BST0ZJTEU6IFNIQVJQIFYtU0hBUEUgKENIRUNLIFJWISknXG4gICAgICAgICAgOiAnUFJPRklMRTogRkxBVCBVLVNIQVBFIFRSQU5TSVQnO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoICsgMTg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGxlZnQgKyBwbG90VyAtIHR3IC0gNiwgdG9wICsgNiwgdHcsIDIyLCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gd29ybGQudHJhbnNpdFNoYXBlID09PSAndi1zaGFwZScgPyAnI2ZkYTRhZicgOiAnI2JhZTZmZCc7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgbGVmdCArIHBsb3RXIC0gdHcgKiAwLjUgLSA2LCB0b3AgKyAxNyk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBHTE9TU0FSWSwgR0xPU1NBUllfTElTVCwgV0laQVJEUyB9IGZyb20gJy4vZGF0YS9nbG9zc2FyeSc7XG5pbXBvcnQgeyBDTEFTU0lGSUNBVElPTlMsIE1PTEVDVUxFX09SREVSLCBNT0xFQ1VMRVMsIFdPUkxEUyB9IGZyb20gJy4vZGF0YS93b3JsZHMnO1xuaW1wb3J0IHsgQmFja2Ryb3BSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXJzL2JhY2tkcm9wJztcbmltcG9ydCB7IEp3c3RQbG90UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVycy9qd3N0UGxvdCc7XG5pbXBvcnQgeyBSdlBsb3RSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXJzL3J2UGxvdCc7XG5pbXBvcnQgeyBUZXNzUGxvdFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcnMvdGVzc1Bsb3QnO1xuaW1wb3J0IHR5cGUge1xuICBDbGFzc2lmaWNhdGlvbklkLFxuICBDb25zb2xlSWQsXG4gIE1vbGVjdWxlSWQsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5Nb2RlLFxuICBXb3JsZFByb2dyZXNzLFxuICBXb3JsZFNwZWMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdleG9wbGFuZXRfYXJjaGl2ZV9zYXZlX3YxJztcblxuZnVuY3Rpb24gY3JlYXRlRGVmYXVsdFdvcmxkUHJvZ3Jlc3Mod29ybGQ6IFdvcmxkU3BlYyk6IFdvcmxkUHJvZ3Jlc3Mge1xuICByZXR1cm4ge1xuICAgIGZpbHRlclZhbHVlOiAyMixcbiAgICBkZXRyZW5kVmFsdWU6IDE4LFxuICAgIHJlY2FsaWJyYXRlZDogZmFsc2UsXG4gICAgbWFya2VkVHJhbnNpdHM6IFtmYWxzZSwgZmFsc2UsIGZhbHNlXSxcbiAgICB0ZXNzTG9ja2VkOiBmYWxzZSxcbiAgICBydkFtcGxpdHVkZUd1ZXNzOiBNYXRoLnJvdW5kKHdvcmxkLnJ2TWF4U2NhbGUgKiAwLjQ1ICogMTApIC8gMTAsXG4gICAgcnZQaGFzZUd1ZXNzOiAwLjA1LFxuICAgIHJ2TG9ja2VkOiBmYWxzZSxcbiAgICBzZWxlY3RlZE1vbGVjdWxlczogW10sXG4gICAgandzdExvY2tlZDogZmFsc2UsXG4gICAgc2VsZWN0ZWRDbGFzc2lmaWNhdGlvbjogbnVsbCxcbiAgICBwdWJsaXNoZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5mdW5jdGlvbiBjcmVhdGVEZWZhdWx0U2F2ZSgpOiBTYXZlRGF0YSB7XG4gIGNvbnN0IHdvcmxkczogUmVjb3JkPHN0cmluZywgV29ybGRQcm9ncmVzcz4gPSB7fTtcbiAgZm9yIChjb25zdCB3IG9mIFdPUkxEUykge1xuICAgIHdvcmxkc1t3LmlkXSA9IGNyZWF0ZURlZmF1bHRXb3JsZFByb2dyZXNzKHcpO1xuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjdXJyZW50V29ybGRJbmRleDogMCxcbiAgICBhY3RpdmVDb25zb2xlOiAndGVzcycsXG4gICAgc2NvcmU6IDAsXG4gICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgICBzZWVuV2l6YXJkczogW10sXG4gICAgd29ybGRzLFxuICB9O1xufVxuXG5mdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGNvbnN0IGJhc2UgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIGJhc2U7XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3QgbWVyZ2VkV29ybGRzOiBSZWNvcmQ8c3RyaW5nLCBXb3JsZFByb2dyZXNzPiA9IHt9O1xuICBmb3IgKGNvbnN0IHcgb2YgV09STERTKSB7XG4gICAgY29uc3QgZGVmID0gY3JlYXRlRGVmYXVsdFdvcmxkUHJvZ3Jlc3Modyk7XG4gICAgY29uc3Qgc2F2ZWQgPSBvYmoud29ybGRzPy5bdy5pZF07XG4gICAgbWVyZ2VkV29ybGRzW3cuaWRdID0gc2F2ZWRcbiAgICAgID8ge1xuICAgICAgICAgIC4uLmRlZixcbiAgICAgICAgICAuLi5zYXZlZCxcbiAgICAgICAgICBtYXJrZWRUcmFuc2l0czpcbiAgICAgICAgICAgIEFycmF5LmlzQXJyYXkoc2F2ZWQubWFya2VkVHJhbnNpdHMpICYmIHNhdmVkLm1hcmtlZFRyYW5zaXRzLmxlbmd0aCA9PT0gM1xuICAgICAgICAgICAgICA/IHNhdmVkLm1hcmtlZFRyYW5zaXRzLm1hcChCb29sZWFuKVxuICAgICAgICAgICAgICA6IGRlZi5tYXJrZWRUcmFuc2l0cyxcbiAgICAgICAgICBzZWxlY3RlZE1vbGVjdWxlczogQXJyYXkuaXNBcnJheShzYXZlZC5zZWxlY3RlZE1vbGVjdWxlcylcbiAgICAgICAgICAgID8gKHNhdmVkLnNlbGVjdGVkTW9sZWN1bGVzLmZpbHRlcigobSkgPT4gQm9vbGVhbihNT0xFQ1VMRVNbbV0pKSBhcyBNb2xlY3VsZUlkW10pXG4gICAgICAgICAgICA6IFtdLFxuICAgICAgICB9XG4gICAgICA6IGRlZjtcbiAgfVxuICByZXR1cm4ge1xuICAgIC4uLmJhc2UsXG4gICAgY3VycmVudFdvcmxkSW5kZXg6XG4gICAgICB0eXBlb2Ygb2JqLmN1cnJlbnRXb3JsZEluZGV4ID09PSAnbnVtYmVyJyAmJlxuICAgICAgb2JqLmN1cnJlbnRXb3JsZEluZGV4ID49IDAgJiZcbiAgICAgIG9iai5jdXJyZW50V29ybGRJbmRleCA8IFdPUkxEUy5sZW5ndGhcbiAgICAgICAgPyBvYmouY3VycmVudFdvcmxkSW5kZXhcbiAgICAgICAgOiAwLFxuICAgIGFjdGl2ZUNvbnNvbGU6XG4gICAgICBvYmouYWN0aXZlQ29uc29sZSA9PT0gJ3Rlc3MnIHx8XG4gICAgICBvYmouYWN0aXZlQ29uc29sZSA9PT0gJ3J2JyB8fFxuICAgICAgb2JqLmFjdGl2ZUNvbnNvbGUgPT09ICdqd3N0JyB8fFxuICAgICAgb2JqLmFjdGl2ZUNvbnNvbGUgPT09ICdkb3NzaWVyJ1xuICAgICAgICA/IG9iai5hY3RpdmVDb25zb2xlXG4gICAgICAgIDogJ3Rlc3MnLFxuICAgIHNjb3JlOiB0eXBlb2Ygb2JqLnNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLnNjb3JlKSA/IG9iai5zY29yZSA6IDAsXG4gICAgdHV0b3JpYWxTdGVwOiB0eXBlb2Ygb2JqLnR1dG9yaWFsU3RlcCA9PT0gJ251bWJlcicgPyBvYmoudHV0b3JpYWxTdGVwIDogMCxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihvYmoudHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgIHNlZW5XaXphcmRzOiBBcnJheS5pc0FycmF5KG9iai5zZWVuV2l6YXJkcykgPyBvYmouc2VlbldpemFyZHMubWFwKFN0cmluZykgOiBbXSxcbiAgICB3b3JsZHM6IG1lcmdlZFdvcmxkcyxcbiAgfTtcbn1cblxuY2xhc3MgRXhvcGxhbmV0QXJjaGl2ZUFwcCB7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuICBwcml2YXRlIGJhY2tkcm9wOiBCYWNrZHJvcFJlbmRlcmVyO1xuXG4gIHByaXZhdGUgdGVzc1JlbmRlcmVyOiBUZXNzUGxvdFJlbmRlcmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcnZSZW5kZXJlcjogUnZQbG90UmVuZGVyZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBqd3N0UmVuZGVyZXI6IEp3c3RQbG90UmVuZGVyZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGZlZWRiYWNrTWVzc2FnZSA9ICcnO1xuICBwcml2YXRlIGZlZWRiYWNrS2luZDogJ2luZm8nIHwgJ3N1Y2Nlc3MnIHwgJ2Vycm9yJyA9ICdpbmZvJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhcHBTaGVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHAtc2hlbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2aWN0b3J5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3b3JsZFBpbGxzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ybGQtcGlsbHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25zb2xlVGFic0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtdGFicycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnNvbGVEZWNrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uc29sZS1kZWNrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVDaGlwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtY2hpcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1lbnRvckJhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWVudG9yLWJhZGdlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWVudG9yVGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbnRvci10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgd2l6YXJkTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGJnQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JnLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuYmFja2Ryb3AgPSBuZXcgQmFja2Ryb3BSZW5kZXJlcihiZ0NhbnZhcyk7XG4gICAgdGhpcy5iaW5kR2xvYmFsRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5pbml0U3RvcmFnZSgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGluaXRTdG9yYWdlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YSB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICB0aGlzLnNhdmUgPSBoeWRyYXRlU2F2ZShyYXcpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLnNhdmUgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3QoKTogdm9pZCB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGN1cnJlbnRXb3JsZCgpOiBXb3JsZFNwZWMge1xuICAgIHJldHVybiBXT1JMRFNbdGhpcy5zYXZlLmN1cnJlbnRXb3JsZEluZGV4XSB8fCBXT1JMRFNbMF07XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50UHJvZygpOiBXb3JsZFByb2dyZXNzIHtcbiAgICByZXR1cm4gdGhpcy5zYXZlLndvcmxkc1t0aGlzLmN1cnJlbnRXb3JsZC5pZF07XG4gIH1cblxuICBwcml2YXRlIGdldCBwdWJsaXNoZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiBXT1JMRFMuZmlsdGVyKCh3KSA9PiB0aGlzLnNhdmUud29ybGRzW3cuaWRdPy5wdWJsaXNoZWQpLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgaXNXb3JsZFVubG9ja2VkKGluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAoaW5kZXggPT09IDApIHJldHVybiB0cnVlO1xuICAgIGNvbnN0IHByZXYgPSBXT1JMRFNbaW5kZXggLSAxXTtcbiAgICByZXR1cm4gQm9vbGVhbih0aGlzLnNhdmUud29ybGRzW3ByZXYuaWRdPy5wdWJsaXNoZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2xvYmFsRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlMb2NrSW4oKTtcbiAgICAgIHRoaXMuc3RhcnRQbGF5aW5nKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlbldpemFyZCh0aGlzLnNhdmUuYWN0aXZlQ29uc29sZSwgdHJ1ZSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aXphcmQtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy53aXphcmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlMb2NrSW4oKTtcbiAgICAgIHRoaXMuc2F2ZSA9IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YXJ0UGxheWluZygpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV2aWV3Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuYXBwU2hlbGwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIGNsaWNrIGRlbGVnYXRpb24gZm9yIGNsaWNrYWJsZSBnbG9zc2FyeSB2b2NhYnVsYXJ5IHRlcm1zXG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGV2LnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBjb25zdCB0ZXJtS2V5ID0gdGFyZ2V0Py5kYXRhc2V0Py50ZXJtO1xuICAgICAgaWYgKHRlcm1LZXkgJiYgR0xPU1NBUllbdGVybUtleV0pIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5vcGVuR2xvc3NhcnkodGVybUtleSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgJiByZXNwb25zaXZlIG9ic2VydmF0b3J5IGNvbnRyb2xzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBrZXkgPSBldi5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrZXkgPT09ICcxJykgdGhpcy5zd2l0Y2hDb25zb2xlKCd0ZXNzJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICcyJykgdGhpcy5zd2l0Y2hDb25zb2xlKCdydicpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnMycpIHRoaXMuc3dpdGNoQ29uc29sZSgnandzdCcpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnNCcpIHRoaXMuc3dpdGNoQ29uc29sZSgnZG9zc2llcicpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnZycpIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTic7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy53aXphcmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBrZXkgPT09ICdkJykge1xuICAgICAgICB0aGlzLm51ZGdlQWN0aXZlQ29udHJvbCgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBrZXkgPT09ICdhJykge1xuICAgICAgICB0aGlzLm51ZGdlQWN0aXZlQ29udHJvbCgtMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93VXAnIHx8IGtleSA9PT0gJ3cnKSB7XG4gICAgICAgIHRoaXMubnVkZ2VTZWNvbmRhcnlDb250cm9sKDEpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGtleSA9PT0gJ3MnKSB7XG4gICAgICAgIHRoaXMubnVkZ2VTZWNvbmRhcnlDb250cm9sKC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnICcgfHwgZXYua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGlmICh0aGlzLnNhdmUuYWN0aXZlQ29uc29sZSA9PT0gJ3Rlc3MnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlY2FsJyk/LmNsaWNrKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmJhY2tkcm9wLnJlc2l6ZSgpO1xuICAgICAgdGhpcy50ZXNzUmVuZGVyZXI/LnJlc2l6ZSgpO1xuICAgICAgdGhpcy5ydlJlbmRlcmVyPy5yZXNpemUoKTtcbiAgICAgIHRoaXMuandzdFJlbmRlcmVyPy5yZXNpemUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbnVkZ2VBY3RpdmVDb250cm9sKGRpcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFByb2c7XG4gICAgaWYgKHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlID09PSAndGVzcycpIHtcbiAgICAgIHAuZmlsdGVyVmFsdWUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHAuZmlsdGVyVmFsdWUgKyBkaXIgKiA0KSk7XG4gICAgICBjb25zdCBzbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1maWx0ZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmIChzbCkge1xuICAgICAgICBzbC52YWx1ZSA9IFN0cmluZyhwLmZpbHRlclZhbHVlKTtcbiAgICAgICAgc2wuZGlzcGF0Y2hFdmVudChuZXcgRXZlbnQoJ2lucHV0JykpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlID09PSAncnYnKSB7XG4gICAgICBjb25zdCB3ID0gdGhpcy5jdXJyZW50V29ybGQ7XG4gICAgICBwLnJ2QW1wbGl0dWRlR3Vlc3MgPSBNYXRoLm1heCgwLjUsIE1hdGgubWluKHcucnZNYXhTY2FsZSwgTWF0aC5yb3VuZCgocC5ydkFtcGxpdHVkZUd1ZXNzICsgZGlyICogMC4zKSAqIDEwKSAvIDEwKSk7XG4gICAgICBjb25zdCBzbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1ydi1hbXAnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmIChzbCkge1xuICAgICAgICBzbC52YWx1ZSA9IFN0cmluZyhwLnJ2QW1wbGl0dWRlR3Vlc3MpO1xuICAgICAgICBzbC5kaXNwYXRjaEV2ZW50KG5ldyBFdmVudCgnaW5wdXQnKSk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbnVkZ2VTZWNvbmRhcnlDb250cm9sKGRpcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFByb2c7XG4gICAgaWYgKHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlID09PSAndGVzcycpIHtcbiAgICAgIHAuZGV0cmVuZFZhbHVlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBwLmRldHJlbmRWYWx1ZSArIGRpciAqIDQpKTtcbiAgICAgIGNvbnN0IHNsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLWRldHJlbmQnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmIChzbCkge1xuICAgICAgICBzbC52YWx1ZSA9IFN0cmluZyhwLmRldHJlbmRWYWx1ZSk7XG4gICAgICAgIHNsLmRpc3BhdGNoRXZlbnQobmV3IEV2ZW50KCdpbnB1dCcpKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNhdmUuYWN0aXZlQ29uc29sZSA9PT0gJ3J2Jykge1xuICAgICAgcC5ydlBoYXNlR3Vlc3MgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBNYXRoLnJvdW5kKChwLnJ2UGhhc2VHdWVzcyArIGRpciAqIDAuMDQpICogMTAwKSAvIDEwMCkpO1xuICAgICAgY29uc3Qgc2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtcnYtcGhhc2UnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmIChzbCkge1xuICAgICAgICBzbC52YWx1ZSA9IFN0cmluZyhwLnJ2UGhhc2VHdWVzcyk7XG4gICAgICAgIHNsLmRpc3BhdGNoRXZlbnQobmV3IEV2ZW50KCdpbnB1dCcpKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFBsYXlpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hcHBTaGVsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTic7XG4gICAgLy8gQ29uc29sZSAxIGxhdW5jaGVzIGRpcmVjdGx5IGludG8gQVNUUklEJ3MgbGl2ZSBpbnRlcmFjdGl2ZSB0dXRvcmlhbDtcbiAgICAvLyBDb25zb2xlcyAyXHUyMDEzNCBhdXRvLXRyaWdnZXIgdGhlaXIgcG9wLXVwIEV4cGxhbmF0aW9uIFdpemFyZHMgb24gZmlyc3QgdmlzaXQhXG4gICAgaWYgKCF0aGlzLnNhdmUuc2VlbldpemFyZHMuaW5jbHVkZXMoJ3Rlc3MnKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5XaXphcmRzLnB1c2goJ3Rlc3MnKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzd2l0Y2hDb25zb2xlKGlkOiBDb25zb2xlSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLmFjdGl2ZUNvbnNvbGUgPT09IGlkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNhdmUuYWN0aXZlQ29uc29sZSA9IGlkO1xuICAgIHRoaXMuZmVlZGJhY2tNZXNzYWdlID0gJyc7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB0aGlzLm9wZW5XaXphcmQoaWQsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0V29ybGQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc1dvcmxkVW5sb2NrZWQoaW5kZXgpKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2F2ZS5jdXJyZW50V29ybGRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlID0gJ3Rlc3MnO1xuICAgIHRoaXMuZmVlZGJhY2tNZXNzYWdlID0gJyc7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbldpemFyZChjb25zb2xlSWQ6IENvbnNvbGVJZCwgZm9yY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjID0gV0laQVJEU1tjb25zb2xlSWRdO1xuICAgIGlmICghc3BlYykgcmV0dXJuO1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5zYXZlLnNlZW5XaXphcmRzLmluY2x1ZGVzKHNwZWMuaWQpKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNhdmUuc2VlbldpemFyZHMuaW5jbHVkZXMoc3BlYy5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuV2l6YXJkcy5wdXNoKHNwZWMuaWQpO1xuICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgfVxuXG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBzcGVjLmJhZGdlO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gc3BlYy50aXRsZTtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC1zdW1tYXJ5JykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gc3BlYy5zdW1tYXJ5O1xuXG4gICAgY29uc3Qgc3RlcHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtc3RlcHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgICBzdGVwc0VsLmlubmVySFRNTCA9IHNwZWMuc3RlcHMubWFwKChzKSA9PiBgPGxpPiR7c308L2xpPmApLmpvaW4oJycpO1xuXG4gICAgY29uc3QgdGVybXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtdGVybXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0ZXJtc0VsLmlubmVySFRNTCA9IHNwZWMudGVybXNcbiAgICAgIC5tYXAoKGspID0+IHtcbiAgICAgICAgY29uc3QgZyA9IEdMT1NTQVJZW2tdO1xuICAgICAgICByZXR1cm4gZ1xuICAgICAgICAgID8gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwidGVybS1jaGlwXCIgZGF0YS10ZXJtPVwiJHtnLmtleX1cIj4/ICR7Zy50ZXJtfTwvYnV0dG9uPmBcbiAgICAgICAgICA6ICcnO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMud2l6YXJkTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeShoaWdobGlnaHRLZXk/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIGxpc3RFbC5pbm5lckhUTUwgPSBHTE9TU0FSWV9MSVNULm1hcChcbiAgICAgIChnKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZW50cnkgJHtnLmtleSA9PT0gaGlnaGxpZ2h0S2V5ID8gJ2hpZ2hsaWdodCcgOiAnJ31cIiBpZD1cImdsb3NzLSR7Zy5rZXl9XCI+XG4gICAgICAgIDxoND4ke2cudGVybX0gPHNwYW4+JHtnLmNhdGVnb3J5fTwvc3Bhbj48L2g0PlxuICAgICAgICA8cD4ke2cucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHNtYWxsPlJlYWwgT2JzZXJ2YXRvcnkgTGluazogJHtnLnJlYWxXb3JsZENvbm5lY3Rpb259PC9zbWFsbD5cbiAgICAgIDwvZGl2PlxuICAgIGAsXG4gICAgKS5qb2luKCcnKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKGhpZ2hsaWdodEtleSkge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGdsb3NzLSR7aGlnaGxpZ2h0S2V5fWApPy5zY3JvbGxJbnRvVmlldyh7IGJlaGF2aW9yOiAnc21vb3RoJywgYmxvY2s6ICdjZW50ZXInIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVDaGlwRWwudGV4dENvbnRlbnQgPSBgU0NPUkU6ICR7dGhpcy5zYXZlLnNjb3JlfWA7XG4gICAgdGhpcy5yZW5kZXJXb3JsZFBpbGxzKCk7XG4gICAgdGhpcy5yZW5kZXJDb25zb2xlVGFicygpO1xuICAgIHRoaXMucmVuZGVyQWN0aXZlQ29uc29sZSgpO1xuICAgIHRoaXMucmVuZGVyTWVudG9yR3VpZGFuY2UoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3JsZFBpbGxzKCk6IHZvaWQge1xuICAgIHRoaXMud29ybGRQaWxsc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIFdPUkxEUy5mb3JFYWNoKCh3LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5pc1dvcmxkVW5sb2NrZWQoaWR4KTtcbiAgICAgIGNvbnN0IHB1Ymxpc2hlZCA9IHRoaXMuc2F2ZS53b3JsZHNbdy5pZF0/LnB1Ymxpc2hlZDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgd29ybGQtcGlsbCAke2lkeCA9PT0gdGhpcy5zYXZlLmN1cnJlbnRXb3JsZEluZGV4ID8gJ2FjdGl2ZScgOiAnJ30gJHtcbiAgICAgICAgcHVibGlzaGVkID8gJ3B1Ymxpc2hlZCcgOiAnJ1xuICAgICAgfSAkeyF1bmxvY2tlZCA/ICdsb2NrZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJwaWxsLWRvdFwiPjwvc3Bhbj4ke3cubmFtZX0ke3B1Ymxpc2hlZCA/ICcgXHUyNzEzJyA6ICF1bmxvY2tlZCA/ICcgXHVEODNEXHVERDEyJyA6ICcnfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdFdvcmxkKGlkeCkpO1xuICAgICAgdGhpcy53b3JsZFBpbGxzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29uc29sZVRhYnMoKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFByb2c7XG4gICAgY29uc3QgdGFiczogQXJyYXk8eyBpZDogQ29uc29sZUlkOyBudW06IHN0cmluZzsgbmFtZTogc3RyaW5nOyBkb25lOiBib29sZWFuIH0+ID0gW1xuICAgICAgeyBpZDogJ3Rlc3MnLCBudW06ICcwMSBcdTIwMjIgVEVTUycsIG5hbWU6ICdMaWdodCBDdXJ2ZScsIGRvbmU6IHAudGVzc0xvY2tlZCB9LFxuICAgICAgeyBpZDogJ3J2JywgbnVtOiAnMDIgXHUyMDIyIERPUFBMRVInLCBuYW1lOiAnUmFkaWFsIFZlbG9jaXR5JywgZG9uZTogcC5ydkxvY2tlZCB9LFxuICAgICAgeyBpZDogJ2p3c3QnLCBudW06ICcwMyBcdTIwMjIgSldTVCcsIG5hbWU6ICdJUiBTcGVjdHJhJywgZG9uZTogcC5qd3N0TG9ja2VkIH0sXG4gICAgICB7IGlkOiAnZG9zc2llcicsIG51bTogJzA0IFx1MjAyMiBBUkNISVZFJywgbmFtZTogJ0hhYml0YWJpbGl0eSBEb3NzaWVyJywgZG9uZTogcC5wdWJsaXNoZWQgfSxcbiAgICBdO1xuICAgIHRoaXMuY29uc29sZVRhYnNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGFicykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBjb25zb2xlLXRhYiAke3RoaXMuc2F2ZS5hY3RpdmVDb25zb2xlID09PSB0LmlkID8gJ2FjdGl2ZScgOiAnJ30gJHtcbiAgICAgICAgdC5kb25lID8gJ2RvbmUnIDogJydcbiAgICAgIH1gO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhYi1udW1cIj4ke3QubnVtfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhYi1uYW1lXCI+JHt0Lm5hbWV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWItc3RhdHVzXCI+JHt0LmRvbmUgPyAnTE9DS0VEJyA6IHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlID09PSB0LmlkID8gJ0FDVElWRScgOiAnT1BFTid9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3dpdGNoQ29uc29sZSh0LmlkKSk7XG4gICAgICB0aGlzLmNvbnNvbGVUYWJzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFjdGl2ZUNvbnNvbGUoKTogdm9pZCB7XG4gICAgdGhpcy50ZXNzUmVuZGVyZXIgPSBudWxsO1xuICAgIHRoaXMucnZSZW5kZXJlciA9IG51bGw7XG4gICAgdGhpcy5qd3N0UmVuZGVyZXIgPSBudWxsO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlO1xuICAgIGlmIChjID09PSAndGVzcycpIHRoaXMuYnVpbGRUZXNzQ29uc29sZSgpO1xuICAgIGVsc2UgaWYgKGMgPT09ICdydicpIHRoaXMuYnVpbGRSdkNvbnNvbGUoKTtcbiAgICBlbHNlIGlmIChjID09PSAnandzdCcpIHRoaXMuYnVpbGRKd3N0Q29uc29sZSgpO1xuICAgIGVsc2UgdGhpcy5idWlsZERvc3NpZXJDb25zb2xlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGVzc0NvbnNvbGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuY3VycmVudFdvcmxkO1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQcm9nO1xuICAgIGNvbnN0IG1hcmtlZENvdW50ID0gcC5tYXJrZWRUcmFuc2l0cy5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuXG4gICAgdGhpcy5jb25zb2xlRGVja0VsLmlubmVySFRNTCA9IGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwicGxvdC1jb2x1bW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRcIj5cbiAgICAgICAgICA8aDI+VEVTUyBUcmFuc2l0IFBob3RvbWV0cnkgXHUyMDE0ICR7dy5uYW1lfTwvaDI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRhcmdldC1tZXRhXCI+JHt3LmRlc2lnbmF0aW9ufSBcdTIwMjIgJHt3LnN0YXJUeXBlfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhbnZhcy1mcmFtZVwiPlxuICAgICAgICAgIDxjYW52YXMgaWQ9XCJ0ZXNzLWNhbnZhc1wiPjwvY2FudmFzPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cbiAgICAgIDxhc2lkZSBjbGFzcz1cImNvbnRyb2xzLWNvbHVtblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1ib3hcIj5cbiAgICAgICAgICA8aDM+U2Vuc29yIFJlY2FsaWJyYXRpb248L2gzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsXCI+XG4gICAgICAgICAgICAgIDxzcGFuPjxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImRldHJlbmRpbmdcIj5Ob2lzZSBGaWx0ZXI8L3NwYW4+PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInZhbFwiIGlkPVwidmFsLWZpbHRlclwiPiR7cC5maWx0ZXJWYWx1ZX0lPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1maWx0ZXJcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMTAwXCIgdmFsdWU9XCIke3AuZmlsdGVyVmFsdWV9XCIgLz5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXJvd1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPlxuICAgICAgICAgICAgICA8c3Bhbj5CYXNlbGluZSBEZXRyZW5kaW5nPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInZhbFwiIGlkPVwidmFsLWRldHJlbmRcIj4ke3AuZGV0cmVuZFZhbHVlfSU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsLWRldHJlbmRcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMTAwXCIgdmFsdWU9XCIke3AuZGV0cmVuZFZhbHVlfVwiIC8+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmVjYWxcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+UmVjYWxpYnJhdGUgU2Vuc29ycyAoUHVsc2UpPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLWJveFwiPlxuICAgICAgICAgIDxoMz5UcmFuc2l0IE1lYXN1cmVtZW50czwvaDM+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwia1wiPlNpZ25hbCBDbGFyaXR5PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2XCIgaWQ9XCJzdC1jbGFyaXR5XCI+LS08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwia1wiPkRpcHMgTWFya2VkPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2ICR7bWFya2VkQ291bnQgPT09IDMgPyAnZ29vZCcgOiAnJ31cIiBpZD1cInN0LWRpcHNcIj4ke21hcmtlZENvdW50fSAvIDM8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwia1wiPjxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIm9yYml0YWxfcGVyaW9kXCI+T3JiaXRhbCBQZXJpb2Q8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2XCI+JHttYXJrZWRDb3VudCA+PSAyID8gYCR7dy5wZXJpb2REYXlzLnRvRml4ZWQoMSl9IGRheXNgIDogJ01hcmsgXHUyMjY1MiBkaXBzJ308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwia1wiPkVzdC4gUmFkaXVzPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2XCI+JHttYXJrZWRDb3VudCA9PT0gMyA/IGAke3cuZXN0aW1hdGVkUmFkaXVzRWFydGgudG9GaXhlZCgyKX0gUlx1MjI5NWAgOiAnUGVuZGluZyd9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWN0aW9uLXJvd1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1sb2NrLXRlc3NcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiICR7XG4gICAgICAgICAgICAgIG1hcmtlZENvdW50IDwgMyB8fCBwLnRlc3NMb2NrZWQgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICAgIH0+JHtwLnRlc3NMb2NrZWQgPyAnVEVTUyBEQVRBIExPQ0tFRCBcdTI3MTMnIDogJ0xPQ0sgVFJBTlNJVCBEQVRBJ308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7dGhpcy5yZW5kZXJGZWVkYmFja0h0bWwoKX1cbiAgICAgIDwvYXNpZGU+XG4gICAgYDtcblxuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZXNzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMudGVzc1JlbmRlcmVyID0gbmV3IFRlc3NQbG90UmVuZGVyZXIoY2FudmFzKTtcbiAgICB0aGlzLnVwZGF0ZVRlc3NDbGFyaXR5UmVhZG91dCgpO1xuXG4gICAgY29uc3Qgc2xGaWx0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtZmlsdGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICBjb25zdCBzbERldHJlbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtZGV0cmVuZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgICBjb25zdCBvblNsaWRlckNoYW5nZSA9ICgpOiB2b2lkID0+IHtcbiAgICAgIHAuZmlsdGVyVmFsdWUgPSBOdW1iZXIoc2xGaWx0ZXIudmFsdWUpO1xuICAgICAgcC5kZXRyZW5kVmFsdWUgPSBOdW1iZXIoc2xEZXRyZW5kLnZhbHVlKTtcbiAgICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZpbHRlcicpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IGAke3AuZmlsdGVyVmFsdWV9JWA7XG4gICAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kZXRyZW5kJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gYCR7cC5kZXRyZW5kVmFsdWV9JWA7XG4gICAgICB0aGlzLnVwZGF0ZVRlc3NDbGFyaXR5UmVhZG91dCgpO1xuICAgICAgaWYgKHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPT09IDAgJiYgKHRoaXMudGVzc1JlbmRlcmVyPy5nZXRDYWxpYnJhdGlvblF1YWxpdHkodywgcCkgPz8gMCkgPj0gNzApIHtcbiAgICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICAgIHRoaXMucmVuZGVyTWVudG9yR3VpZGFuY2UoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHNsRmlsdGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0Jywgb25TbGlkZXJDaGFuZ2UpO1xuICAgIHNsRGV0cmVuZC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIG9uU2xpZGVyQ2hhbmdlKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVjYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVB1bHNlV2F2ZSgpO1xuICAgICAgdGhpcy50ZXNzUmVuZGVyZXI/LnRyaWdnZXJQdWxzZVdhdmUoKTtcbiAgICAgIGNvbnN0IHF1YWxpdHkgPSB0aGlzLnRlc3NSZW5kZXJlcj8uZ2V0Q2FsaWJyYXRpb25RdWFsaXR5KHcsIHApID8/IDA7XG4gICAgICBpZiAocXVhbGl0eSA+PSA3MCkge1xuICAgICAgICBwLnJlY2FsaWJyYXRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgYFB1bHNlIHdhdmUgbG9ja2VkISBTaWduYWwgY2xhcml0eSAke3F1YWxpdHl9JS4gVGFwIGFsbCAzIHJlcGVhdGluZyBicmlnaHRuZXNzIGRpcHMgb24gdGhlIGdyYXBoLmAsXG4gICAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICApO1xuICAgICAgICBpZiAodGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA8PSAxKSB0aGlzLnNhdmUudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgYENsYXJpdHkgaXMgJHtxdWFsaXR5fSUuIFR1bmUgTm9pc2UgRmlsdGVyICh+JHt3LnRhcmdldEZpbHRlcn0lKSAmIERldHJlbmRpbmcgKH4ke3cudGFyZ2V0RGV0cmVuZH0lKSB1bnRpbCBcdTIyNjU3MCUsIHRoZW4gcmVjYWxpYnJhdGUhYCxcbiAgICAgICAgICAnaW5mbycsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgIHRoaXMudXBkYXRlRmVlZGJhY2tEb20oKTtcbiAgICAgIHRoaXMucmVuZGVyTWVudG9yR3VpZGFuY2UoKTtcbiAgICB9KTtcblxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBjb25zdCBoaXRJZHggPSB0aGlzLnRlc3NSZW5kZXJlcj8uaGl0VGVzdFRyYW5zaXQoZXYuY2xpZW50WCwgZXYuY2xpZW50WSwgdykgPz8gLTE7XG4gICAgICBpZiAoaGl0SWR4ID49IDApIHtcbiAgICAgICAgaWYgKCFwLm1hcmtlZFRyYW5zaXRzW2hpdElkeF0pIHtcbiAgICAgICAgICBwLm1hcmtlZFRyYW5zaXRzW2hpdElkeF0gPSB0cnVlO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUxvY2tJbigpO1xuICAgICAgICAgIGNvbnN0IGNvdW50ID0gcC5tYXJrZWRUcmFuc2l0cy5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgICAgICAgIGlmIChjb3VudCA9PT0gMykge1xuICAgICAgICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgICAgICAgYEFsbCAzIHRyYW5zaXRzIG1hcmtlZCEgUGVyaW9kID0gJHt3LnBlcmlvZERheXMudG9GaXhlZCgxKX0gZGF5cywgUmFkaXVzIFx1MjI0OCAke3cuZXN0aW1hdGVkUmFkaXVzRWFydGgudG9GaXhlZCgyKX0gUlx1MjI5NS4gQ2xpY2sgTG9jayBUcmFuc2l0IERhdGEhYCxcbiAgICAgICAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIGlmICh0aGlzLnNhdmUudHV0b3JpYWxTdGVwIDw9IDIpIHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnNldEZlZWRiYWNrKGBUcmFuc2l0IFQke2hpdElkeCArIDF9IG1hcmtlZCAoJHtjb3VudH0vMykuIFNwb3QgdGhlIHJlbWFpbmluZyBkaXBzIWAsICdpbmZvJyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMucGVyc2lzdCgpO1xuICAgICAgICAgIHRoaXMucmVuZGVyQWN0aXZlQ29uc29sZSgpO1xuICAgICAgICAgIHRoaXMucmVuZGVyTWVudG9yR3VpZGFuY2UoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgICAnTm8gdHJhbnNpdCBkaXAgYXQgdGhhdCBwb2ludC4gUmVjYWxpYnJhdGUgdGhlIGZpbHRlcnMgdG8gcmV2ZWFsIHRoZSAzIGRvd253YXJkIGRpcHMgY2xlYXJseSwgdGhlbiB0YXAgZGlyZWN0bHkgb24gZWFjaCBkaXAhJyxcbiAgICAgICAgICAnZXJyb3InLFxuICAgICAgICApO1xuICAgICAgICB0aGlzLnVwZGF0ZUZlZWRiYWNrRG9tKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2stdGVzcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmIChwLnRlc3NMb2NrZWQpIHJldHVybjtcbiAgICAgIHAudGVzc0xvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gMjUwO1xuICAgICAgaWYgKHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPD0gMykge1xuICAgICAgICB0aGlzLnNhdmUudHV0b3JpYWxTdGVwID0gNDtcbiAgICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8ucGxheUxvY2tJbigpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjaygnVEVTUyBQaG90b21ldHJ5IGxvY2tlZCEgQWR2YW5jaW5nIHRvIENvbnNvbGUgMiAoUmFkaWFsIFZlbG9jaXR5KS4uLicsICdzdWNjZXNzJyk7XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgIHRoaXMuc3dpdGNoQ29uc29sZSgncnYnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGVzc0NsYXJpdHlSZWFkb3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0LWNsYXJpdHknKTtcbiAgICBpZiAoIWVsIHx8ICF0aGlzLnRlc3NSZW5kZXJlcikgcmV0dXJuO1xuICAgIGNvbnN0IHEgPSB0aGlzLnRlc3NSZW5kZXJlci5nZXRDYWxpYnJhdGlvblF1YWxpdHkodGhpcy5jdXJyZW50V29ybGQsIHRoaXMuY3VycmVudFByb2cpO1xuICAgIGVsLnRleHRDb250ZW50ID0gYCR7cX0lYDtcbiAgICBlbC5jbGFzc05hbWUgPSBgdiAke3EgPj0gNzAgPyAnZ29vZCcgOiAnJ31gO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJ2Q29uc29sZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5jdXJyZW50V29ybGQ7XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFByb2c7XG5cbiAgICB0aGlzLmNvbnNvbGVEZWNrRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJwbG90LWNvbHVtblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZFwiPlxuICAgICAgICAgIDxoMj5SYWRpYWwgVmVsb2NpdHkgJmFtcDsgRG9wcGxlciBTaGlmdCBcdTIwMTQgJHt3Lm5hbWV9PC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFyZ2V0LW1ldGFcIj5TY2FsZTogXHUwMEIxJHt3LnJ2TWF4U2NhbGUudG9GaXhlZCgxKX0gJHt3LnJ2VW5pdH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYW52YXMtZnJhbWVcIj5cbiAgICAgICAgICA8Y2FudmFzIGlkPVwicnYtY2FudmFzXCI+PC9jYW52YXM+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuICAgICAgPGFzaWRlIGNsYXNzPVwiY29udHJvbHMtY29sdW1uXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLWJveFwiPlxuICAgICAgICAgIDxoMz48c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJkb3BwbGVyX3NoaWZ0XCI+RG9wcGxlciBXYXZlPC9zcGFuPiBBbGlnbm1lbnQ8L2gzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsXCI+XG4gICAgICAgICAgICAgIDxzcGFuPlZlbG9jaXR5IEFtcGxpdHVkZSAoSyk8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidmFsXCIgaWQ9XCJ2YWwtcnYtYW1wXCI+JHtwLnJ2QW1wbGl0dWRlR3Vlc3MudG9GaXhlZCgxKX0gJHt3LnJ2VW5pdH08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsLXJ2LWFtcFwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjAuNVwiIG1heD1cIiR7dy5ydk1heFNjYWxlfVwiIHN0ZXA9XCIwLjFcIiB2YWx1ZT1cIiR7cC5ydkFtcGxpdHVkZUd1ZXNzfVwiIC8+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1yb3dcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWxcIj5cbiAgICAgICAgICAgICAgPHNwYW4+T3JiaXRhbCBQaGFzZSAoXHUwM0M2KTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ2YWxcIiBpZD1cInZhbC1ydi1waGFzZVwiPiR7cC5ydlBoYXNlR3Vlc3MudG9GaXhlZCgyKX08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsLXJ2LXBoYXNlXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjFcIiBzdGVwPVwiMC4wMVwiIHZhbHVlPVwiJHtwLnJ2UGhhc2VHdWVzc31cIiAvPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1ib3hcIj5cbiAgICAgICAgICA8aDM+TWFzcyAmYW1wOyBDb21wYW5pb24gQ2hlY2s8L2gzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWdyaWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImtcIj5DdXJ2ZSBGaXQ8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInZcIiBpZD1cInN0LXJ2LWZpdFwiPi0tPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImtcIj5EZXJpdmVkIE1hc3M8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInYgJHt3LmlzQmluYXJ5RmFsc2VQb3NpdGl2ZSAmJiBwLnJ2TG9ja2VkID8gJ3dhcm4nIDogJyd9XCIgaWQ9XCJzdC1ydi1tYXNzXCI+JHtcbiAgICAgICAgICAgICAgICBwLnJ2TG9ja2VkID8gdy5lc3RpbWF0ZWRNYXNzTGFiZWwgOiAnQWxpZ24gY3VydmUnXG4gICAgICAgICAgICAgIH08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwia1wiPkJ1bGsgRGVuc2l0eTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidlwiPiR7cC5ydkxvY2tlZCA/IGAke3cuZGVuc2l0eUdjbTMudG9GaXhlZCgxKX0gZy9jbVx1MDBCM2AgOiAnUGVuZGluZyd9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImtcIj5CaW5hcnkgQ2hlY2s8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInYgJHt3LmlzQmluYXJ5RmFsc2VQb3NpdGl2ZSA/ICd3YXJuJyA6ICdnb29kJ31cIj4ke1xuICAgICAgICAgICAgICAgIHAucnZMb2NrZWQgPyAody5pc0JpbmFyeUZhbHNlUG9zaXRpdmUgPyAnQklOQVJZIFNUQVIhJyA6ICdQbGFuZXRhcnknKSA6ICdDaGVja2luZydcbiAgICAgICAgICAgICAgfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tbG9jay1ydlwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCIgJHtwLnJ2TG9ja2VkID8gJ2Rpc2FibGVkJyA6ICcnfT4ke1xuICAgICAgICAgICAgICBwLnJ2TG9ja2VkID8gJ01BU1MgREFUQSBMT0NLRUQgXHUyNzEzJyA6ICdMT0NLIE1BU1MgTUVBU1VSRU1FTlQnXG4gICAgICAgICAgICB9PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICAke3RoaXMucmVuZGVyRmVlZGJhY2tIdG1sKCl9XG4gICAgICA8L2FzaWRlPlxuICAgIGA7XG5cbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncnYtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5ydlJlbmRlcmVyID0gbmV3IFJ2UGxvdFJlbmRlcmVyKGNhbnZhcyk7XG4gICAgdGhpcy51cGRhdGVSdkZpdFJlYWRvdXQoKTtcblxuICAgIGNvbnN0IHNsQW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLXJ2LWFtcCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgY29uc3Qgc2xQaGFzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1ydi1waGFzZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgICBjb25zdCBvbkNoYW5nZSA9ICgpOiB2b2lkID0+IHtcbiAgICAgIHAucnZBbXBsaXR1ZGVHdWVzcyA9IE51bWJlcihzbEFtcC52YWx1ZSk7XG4gICAgICBwLnJ2UGhhc2VHdWVzcyA9IE51bWJlcihzbFBoYXNlLnZhbHVlKTtcbiAgICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXJ2LWFtcCcpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IGAke3AucnZBbXBsaXR1ZGVHdWVzcy50b0ZpeGVkKDEpfSAke3cucnZVbml0fWA7XG4gICAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1ydi1waGFzZScpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IHAucnZQaGFzZUd1ZXNzLnRvRml4ZWQoMik7XG4gICAgICB0aGlzLnVwZGF0ZVJ2Rml0UmVhZG91dCgpO1xuICAgIH07XG4gICAgc2xBbXAuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvbkNoYW5nZSk7XG4gICAgc2xQaGFzZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIG9uQ2hhbmdlKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9jay1ydicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGZpdCA9IHRoaXMucnZSZW5kZXJlcj8uZ2V0Rml0U2NvcmUodywgcCkgPz8gMDtcbiAgICAgIGlmIChmaXQgPCA4OCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAgIGBDdXJ2ZSBmaXQgaXMgJHtmaXR9JSAobmVlZCBcdTIyNjU4OCUpLiBTbGlkZSBWZWxvY2l0eSBBbXBsaXR1ZGUgYW5kIE9yYml0YWwgUGhhc2UgdW50aWwgdGhlIGJsdWUgY3VydmUgdHVybnMgZW1lcmFsZCBncmVlbiBvdmVyIHRoZSBnb2xkZW4gZG90cyFgLFxuICAgICAgICAgICdlcnJvcicsXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMudXBkYXRlRmVlZGJhY2tEb20oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgcC5ydkxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5TG9ja0luKCk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKGAke3cucnZWZXJkaWN0fS4gQWR2YW5jaW5nIHRvIENvbnNvbGUgMyAoSldTVCBTcGVjdHJhKSFgLCAnc3VjY2VzcycpO1xuICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgICB0aGlzLnN3aXRjaENvbnNvbGUoJ2p3c3QnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUnZGaXRSZWFkb3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0LXJ2LWZpdCcpO1xuICAgIGlmICghZWwgfHwgIXRoaXMucnZSZW5kZXJlcikgcmV0dXJuO1xuICAgIGNvbnN0IGZpdCA9IHRoaXMucnZSZW5kZXJlci5nZXRGaXRTY29yZSh0aGlzLmN1cnJlbnRXb3JsZCwgdGhpcy5jdXJyZW50UHJvZyk7XG4gICAgZWwudGV4dENvbnRlbnQgPSBgJHtmaXR9JWA7XG4gICAgZWwuY2xhc3NOYW1lID0gYHYgJHtmaXQgPj0gODggPyAnZ29vZCcgOiAnJ31gO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEp3c3RDb25zb2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLmN1cnJlbnRXb3JsZDtcbiAgICBjb25zdCBwID0gdGhpcy5jdXJyZW50UHJvZztcblxuICAgIHRoaXMuY29uc29sZURlY2tFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8c2VjdGlvbiBjbGFzcz1cInBsb3QtY29sdW1uXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1oZWFkXCI+XG4gICAgICAgICAgPGgyPkpXU1QgSW5mcmFyZWQgVHJhbnNtaXNzaW9uIFNwZWN0cnVtIFx1MjAxNCAke3cubmFtZX08L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0YXJnZXQtbWV0YVwiPk5JUlNwZWMgMS4wIFx1MjAxMyA1LjQgXHUwM0JDbTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhbnZhcy1mcmFtZVwiPlxuICAgICAgICAgIDxjYW52YXMgaWQ9XCJqd3N0LWNhbnZhc1wiPjwvY2FudmFzPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cbiAgICAgIDxhc2lkZSBjbGFzcz1cImNvbnRyb2xzLWNvbHVtblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1ib3hcIj5cbiAgICAgICAgICA8aDM+PHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwic3BlY3RydW1cIj5Nb2xlY3VsYXIgUmVmZXJlbmNlPC9zcGFuPiBUZW1wbGF0ZXM8L2gzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2xlY3VsZS1ncmlkXCIgaWQ9XCJtb2wtZ3JpZFwiPlxuICAgICAgICAgICAgJHtNT0xFQ1VMRV9PUkRFUi5tYXAoKGlkKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG0gPSBNT0xFQ1VMRVNbaWRdO1xuICAgICAgICAgICAgICBjb25zdCBhY3RpdmUgPSBwLnNlbGVjdGVkTW9sZWN1bGVzLmluY2x1ZGVzKGlkKTtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1vbC1idG4gJHthY3RpdmUgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtbW9sPVwiJHtpZH1cIiBzdHlsZT1cIi0tbW9sLWNvbG9yOiR7bS5jb2xvcn1cIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW9sLXRhZ1wiPiR7bS5mb3JtdWxhfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW9sLWluZm9cIj5cbiAgICAgICAgICAgICAgICAgICAgPHN0cm9uZz4ke20ubmFtZX08L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAgICAgPHNtYWxsPiR7bS5yb2xlfTwvc21hbGw+XG4gICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhYi1zdGF0dXNcIj4ke2FjdGl2ZSA/ICdPTicgOiAnT0ZGJ308L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICB9KS5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWN0aW9uLXJvd1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1sb2NrLWp3c3RcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiICR7cC5qd3N0TG9ja2VkID8gJ2Rpc2FibGVkJyA6ICcnfT4ke1xuICAgICAgICAgICAgICBwLmp3c3RMb2NrZWQgPyAnQVRNT1NQSEVSRSBWRVJJRklFRCBcdTI3MTMnIDogJ1ZFUklGWSBBVE1PU1BIRVJFJ1xuICAgICAgICAgICAgfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHt0aGlzLnJlbmRlckZlZWRiYWNrSHRtbCgpfVxuICAgICAgPC9hc2lkZT5cbiAgICBgO1xuXG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2p3c3QtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5qd3N0UmVuZGVyZXIgPSBuZXcgSndzdFBsb3RSZW5kZXJlcihjYW52YXMpO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2wtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChwLmp3c3RMb2NrZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5tb2wgYXMgTW9sZWN1bGVJZDtcbiAgICAgICAgY29uc3QgaWR4ID0gcC5zZWxlY3RlZE1vbGVjdWxlcy5pbmRleE9mKGlkKTtcbiAgICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgICAgcC5zZWxlY3RlZE1vbGVjdWxlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCYW5kVG9nZ2xlKGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwLnNlbGVjdGVkTW9sZWN1bGVzLnB1c2goaWQpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJhbmRUb2dnbGUodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgICAgIHRoaXMuYnVpbGRKd3N0Q29uc29sZSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2standzdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldFNldCA9IG5ldyBTZXQody5wcmVzZW50TW9sZWN1bGVzKTtcbiAgICAgIGNvbnN0IGNob3NlblNldCA9IG5ldyBTZXQocC5zZWxlY3RlZE1vbGVjdWxlcyk7XG4gICAgICBjb25zdCBtaXNzaW5nID0gdy5wcmVzZW50TW9sZWN1bGVzLmZpbHRlcigobSkgPT4gIWNob3NlblNldC5oYXMobSkpO1xuICAgICAgY29uc3QgZXh0cmEgPSBwLnNlbGVjdGVkTW9sZWN1bGVzLmZpbHRlcigobSkgPT4gIXRhcmdldFNldC5oYXMobSkpO1xuXG4gICAgICBpZiAobWlzc2luZy5sZW5ndGggPiAwIHx8IGV4dHJhLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgICAgY29uc3QgaGludFBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgICBpZiAobWlzc2luZy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgaGludFBhcnRzLnB1c2goYEFuIHVubWF0Y2hlZCBhYnNvcnB0aW9uIHBlYWsgcmVtYWlucyAoJHttaXNzaW5nLmxlbmd0aH0gbWlzc2luZyBtb2xlY3VsZSR7bWlzc2luZy5sZW5ndGggPiAxID8gJ3MnIDogJyd9KS5gKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZXh0cmEubGVuZ3RoID4gMCkge1xuICAgICAgICAgIGhpbnRQYXJ0cy5wdXNoKFxuICAgICAgICAgICAgYCR7ZXh0cmEubWFwKChtKSA9PiBNT0xFQ1VMRVNbbV0uZm9ybXVsYSkuam9pbignLCAnKX0gZG9lcyBub3QgbWF0Y2ggYW55IG9ic2VydmVkIHBlYWtcdTIwMTR0b2dnbGUgaXQgb2ZmIWAsXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNldEZlZWRiYWNrKGhpbnRQYXJ0cy5qb2luKCcgJyksICdlcnJvcicpO1xuICAgICAgICB0aGlzLnVwZGF0ZUZlZWRiYWNrRG9tKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgcC5qd3N0TG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSAzMDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlMb2NrSW4oKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soYCR7dy5iaW9zaWduYXR1cmVOb3RlfSBBZHZhbmNpbmcgdG8gQ29uc29sZSA0IChIYWJpdGFiaWxpdHkgRG9zc2llcikhYCwgJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMucGVyc2lzdCgpO1xuICAgICAgdGhpcy5zd2l0Y2hDb25zb2xlKCdkb3NzaWVyJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9zc2llckNvbnNvbGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuY3VycmVudFdvcmxkO1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQcm9nO1xuICAgIGNvbnN0IHJlYWR5ID0gcC50ZXNzTG9ja2VkICYmIHAucnZMb2NrZWQgJiYgcC5qd3N0TG9ja2VkO1xuXG4gICAgdGhpcy5jb25zb2xlRGVja0VsLmlubmVySFRNTCA9IGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwicGxvdC1jb2x1bW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRcIj5cbiAgICAgICAgICA8aDI+SGFiaXRhYmlsaXR5IERvc3NpZXIgXHUyMDE0ICR7dy5uYW1lfTwvaDI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRhcmdldC1tZXRhXCI+JHt3LnNlY3Rvcn0gXHUyMDIyICR7dy5kaXN0YW5jZUx5fSBseTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItaGVyb1wiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiJHt3LnNwcml0ZVBhdGh9XCIgYWx0PVwiJHt3Lm5hbWV9XCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ncmlkXCIgc3R5bGU9XCJ3aWR0aDoxMDAlO1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwia1wiPlJhZGl1cyAoVEVTUyk8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInYgJHtwLnRlc3NMb2NrZWQgPyAnZ29vZCcgOiAnJ31cIj4ke3AudGVzc0xvY2tlZCA/IGAke3cuZXN0aW1hdGVkUmFkaXVzRWFydGgudG9GaXhlZCgyKX0gUlx1MjI5NSAoJHt3LnRyYW5zaXRTaGFwZX0pYCA6ICdJbmNvbXBsZXRlJ308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwia1wiPk1hc3MgJmFtcDsgRGVuc2l0eSAoUlYpPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2ICR7cC5ydkxvY2tlZCA/ICh3LmlzQmluYXJ5RmFsc2VQb3NpdGl2ZSA/ICd3YXJuJyA6ICdnb29kJykgOiAnJ31cIj4ke1xuICAgICAgICAgICAgICAgIHAucnZMb2NrZWQgPyBgJHt3LmVzdGltYXRlZE1hc3NMYWJlbH0gXHUyMDIyICR7dy5kZW5zaXR5R2NtM30gZy9jbVx1MDBCM2AgOiAnSW5jb21wbGV0ZSdcbiAgICAgICAgICAgICAgfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJrXCI+QXRtb3NwaGVyZSAoSldTVCk8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInYgJHtwLmp3c3RMb2NrZWQgPyAnZ29vZCcgOiAnJ31cIj4ke1xuICAgICAgICAgICAgICAgIHAuandzdExvY2tlZCA/IHcucHJlc2VudE1vbGVjdWxlcy5tYXAoKG0pID0+IE1PTEVDVUxFU1ttXS5mb3JtdWxhKS5qb2luKCcgKyAnKSA6ICdJbmNvbXBsZXRlJ1xuICAgICAgICAgICAgICB9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImtcIj5FcS4gVGVtcCAvIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImhhYml0YWJsZV96b25lXCI+SFo8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2ICR7dy5oYWJpdGFibGVab25lID8gJ2dvb2QnIDogJ3dhcm4nfVwiPiR7dy5lcXVpbGlicml1bVRlbXBLfSBLIFx1MjAyMiAke1xuICAgICAgICAgICAgICAgIHcuaGFiaXRhYmxlWm9uZSA/ICdIYWJpdGFibGUgWm9uZScgOiAnT3V0c2lkZSBIWidcbiAgICAgICAgICAgICAgfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuICAgICAgPGFzaWRlIGNsYXNzPVwiY29udHJvbHMtY29sdW1uXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLWJveFwiPlxuICAgICAgICAgIDxoMz5EaXJlY3Rvclx1MjAxOXMgRmluYWwgQ2xhc3NpZmljYXRpb248L2gzPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICAhcmVhZHlcbiAgICAgICAgICAgICAgPyBgPHAgc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjojZmJiZjI0O21hcmdpbjowIDAgOHB4O1wiPkNvbXBsZXRlIGFuZCBsb2NrIENvbnNvbGVzIDEsIDIsIGFuZCAzIGJlZm9yZSBwdWJsaXNoaW5nIHRoaXMgd29ybGRcdTIwMTlzIG9mZmljaWFsIGRvc3NpZXIuPC9wPmBcbiAgICAgICAgICAgICAgOiBgPHAgc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjojY2JkNWUxO21hcmdpbjowIDAgOHB4O1wiPiR7dy5iaW9zaWduYXR1cmVOb3RlfTwvcD5gXG4gICAgICAgICAgfVxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjbGFzcy1ncmlkXCI+XG4gICAgICAgICAgICAke0NMQVNTSUZJQ0FUSU9OUy5tYXAoXG4gICAgICAgICAgICAgIChjKSA9PiBgXG4gICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiY2xhc3MtY2FyZCAke3Auc2VsZWN0ZWRDbGFzc2lmaWNhdGlvbiA9PT0gYy5pZCA/ICdzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLWNsYXNzPVwiJHtjLmlkfVwiPlxuICAgICAgICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJjb2xvcjoke2MuYWNjZW50fVwiPiR7Yy50aXRsZX08L3N0cm9uZz5cbiAgICAgICAgICAgICAgICA8c21hbGw+JHtjLnN1YnRpdGxlfTwvc21hbGw+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgYCxcbiAgICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcHVibGlzaFwiIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLWdvbGRcIiB0eXBlPVwiYnV0dG9uXCIgJHtcbiAgICAgICAgICAgICAgIXJlYWR5IHx8IHAucHVibGlzaGVkIHx8ICFwLnNlbGVjdGVkQ2xhc3NpZmljYXRpb24gPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICAgIH0+JHtwLnB1Ymxpc2hlZCA/ICdET1NTSUVSIFBVQkxJU0hFRCBcdTI3MTMnIDogJ1BVQkxJU0ggRElTQ09WRVJZIERPU1NJRVInfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHt0aGlzLnJlbmRlckZlZWRiYWNrSHRtbCgpfVxuICAgICAgPC9hc2lkZT5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jbGFzcy1jYXJkJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChwLnB1Ymxpc2hlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBwLnNlbGVjdGVkQ2xhc3NpZmljYXRpb24gPSBidG4uZGF0YXNldC5jbGFzcyBhcyBDbGFzc2lmaWNhdGlvbklkO1xuICAgICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgICAgdGhpcy5idWlsZERvc3NpZXJDb25zb2xlKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcHVibGlzaCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghcmVhZHkgfHwgcC5wdWJsaXNoZWQgfHwgIXAuc2VsZWN0ZWRDbGFzc2lmaWNhdGlvbikgcmV0dXJuO1xuICAgICAgaWYgKHAuc2VsZWN0ZWRDbGFzc2lmaWNhdGlvbiAhPT0gdy5jb3JyZWN0Q2xhc3NpZmljYXRpb24pIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgICBgUGVlciByZXZpZXcgZmxhZ2dlZCBhIG1pc21hdGNoISBSZS1jaGVjayAke3cubmFtZX1cdTIwMTlzIFJhZGl1cywgTWFzcy9EZW5zaXR5LCBUZW1wZXJhdHVyZSAoJHt3LmVxdWlsaWJyaXVtVGVtcEt9IEspLCBhbmQgSldTVCBnYXNlcyBiZWZvcmUgcHVibGlzaGluZy5gLFxuICAgICAgICAgICdlcnJvcicsXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMudXBkYXRlRmVlZGJhY2tEb20oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBwLnB1Ymxpc2hlZCA9IHRydWU7XG4gICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gNTAwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RmFuZmFyZSgpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhgJHt3LmRpc2NvdmVyeUhlYWRsaW5lfSAke3cuY2xhc3NpZmljYXRpb25FeHBsYW5hdGlvbn1gLCAnc3VjY2VzcycpO1xuICAgICAgdGhpcy5wZXJzaXN0KCk7XG5cbiAgICAgIGlmICh0aGlzLnB1Ymxpc2hlZENvdW50ID49IFdPUkxEUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zaG93VmljdG9yeSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVW5sb2NrIGFuZCBvZmZlciBzZWFtbGVzcyBqdW1wIHRvIG5leHQgdGFyZ2V0IHdvcmxkXG4gICAgICAgIGNvbnN0IG5leHRJZHggPSBNYXRoLm1pbihXT1JMRFMubGVuZ3RoIC0gMSwgdGhpcy5zYXZlLmN1cnJlbnRXb3JsZEluZGV4ICsgMSk7XG4gICAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICAgIGNvbnN0IGZiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLW5vdGUnKTtcbiAgICAgICAgaWYgKGZiKSB7XG4gICAgICAgICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICAgIG5leHRCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICAgIG5leHRCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICAgICAgICBuZXh0QnRuLnN0eWxlLm1hcmdpblRvcCA9ICc4cHgnO1xuICAgICAgICAgIG5leHRCdG4uc3R5bGUud2lkdGggPSAnMTAwJSc7XG4gICAgICAgICAgbmV4dEJ0bi50ZXh0Q29udGVudCA9IGBORVhUIFRBUkdFVDogJHtXT1JMRFNbbmV4dElkeF0ubmFtZS50b1VwcGVyQ2FzZSgpfSBcdTIxOTJgO1xuICAgICAgICAgIG5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdFdvcmxkKG5leHRJZHgpKTtcbiAgICAgICAgICBmYi5hcHBlbmRDaGlsZChuZXh0QnRuKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGZWVkYmFja0h0bWwoKTogc3RyaW5nIHtcbiAgICBpZiAoIXRoaXMuZmVlZGJhY2tNZXNzYWdlKSB7XG4gICAgICByZXR1cm4gYDxkaXYgaWQ9XCJmZWVkYmFjay1ub3RlXCIgY2xhc3M9XCJmZWVkYmFjay1ub3RlXCIgc3R5bGU9XCJkaXNwbGF5Om5vbmU7XCI+PC9kaXY+YDtcbiAgICB9XG4gICAgcmV0dXJuIGA8ZGl2IGlkPVwiZmVlZGJhY2stbm90ZVwiIGNsYXNzPVwiZmVlZGJhY2stbm90ZSAke3RoaXMuZmVlZGJhY2tLaW5kfVwiPiR7dGhpcy5mZWVkYmFja01lc3NhZ2V9PC9kaXY+YDtcbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sobXNnOiBzdHJpbmcsIGtpbmQ6ICdpbmZvJyB8ICdzdWNjZXNzJyB8ICdlcnJvcicpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrTWVzc2FnZSA9IG1zZztcbiAgICB0aGlzLmZlZWRiYWNrS2luZCA9IGtpbmQ7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZlZWRiYWNrRG9tKCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLW5vdGUnKTtcbiAgICBpZiAoIWVsKSByZXR1cm47XG4gICAgZWwuc3R5bGUuZGlzcGxheSA9IHRoaXMuZmVlZGJhY2tNZXNzYWdlID8gJ2Jsb2NrJyA6ICdub25lJztcbiAgICBlbC5jbGFzc05hbWUgPSBgZmVlZGJhY2stbm90ZSAke3RoaXMuZmVlZGJhY2tLaW5kfWA7XG4gICAgZWwudGV4dENvbnRlbnQgPSB0aGlzLmZlZWRiYWNrTWVzc2FnZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWVudG9yR3VpZGFuY2UoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuY3VycmVudFdvcmxkO1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQcm9nO1xuICAgIGNvbnN0IGMgPSB0aGlzLnNhdmUuYWN0aXZlQ29uc29sZTtcblxuICAgIGlmICghdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkICYmIHcuaW5kZXggPT09IDAgJiYgYyA9PT0gJ3Rlc3MnKSB7XG4gICAgICB0aGlzLm1lbnRvckJhZGdlRWwudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHtNYXRoLm1pbih0aGlzLnNhdmUudHV0b3JpYWxTdGVwICsgMSwgNCl9IC8gNGA7XG4gICAgICBpZiAodGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgICB0aGlzLm1lbnRvclRleHRFbC5pbm5lckhUTUwgPVxuICAgICAgICAgICdXZWxjb21lLCBEaXJlY3RvciEgTGV0XHUyMDE5cyBjbGVhbiB1cCA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJsaWdodF9jdXJ2ZVwiPlRFU1MgbGlnaHQgY3VydmU8L3NwYW4+IHN0YXRpYzogZHJhZyA8c3Ryb25nPk5vaXNlIEZpbHRlcjwvc3Ryb25nPiBuZWFyIDY0JSBhbmQgPHN0cm9uZz5EZXRyZW5kaW5nPC9zdHJvbmc+IG5lYXIgNTglLic7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy5tZW50b3JUZXh0RWwuaW5uZXJIVE1MID1cbiAgICAgICAgICAnR3JlYXQgdHVuaW5nISBOb3cgcHJlc3MgPHN0cm9uZz5SZWNhbGlicmF0ZSBTZW5zb3JzIChQdWxzZSk8L3N0cm9uZz4gdG8gZmlyZSBhIGdsb3dpbmcgY2FsaWJyYXRpb24gd2F2ZSBhY3Jvc3MgdGhlIGZlZWQuJztcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgICB0aGlzLm1lbnRvclRleHRFbC5pbm5lckhUTUwgPVxuICAgICAgICAgICdMb29rIGF0IHRob3NlIDMgY2xlYW4gZG93bndhcmQgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwidHJhbnNpdFwiPnRyYW5zaXQgZGlwczwvc3Bhbj4hIFRhcCBkaXJlY3RseSBvbiBhbGwgMyBkaXBzIG9uIHRoZSBncmFwaCB0byBtZWFzdXJlIHRoZSBwbGFuZXRcdTIwMTlzIHNpemUuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubWVudG9yVGV4dEVsLmlubmVySFRNTCA9XG4gICAgICAgICAgJ0F3ZXNvbWUgY2F0Y2ghIFByZXNzIDxzdHJvbmc+TG9jayBUcmFuc2l0IERhdGE8L3N0cm9uZz4gdG8gc2VuZCB5b3VyIG1lYXN1cmVtZW50cyB0byBDb25zb2xlIDIgKFJhZGlhbCBWZWxvY2l0eSkuJztcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm1lbnRvckJhZGdlRWwudGV4dENvbnRlbnQgPSBgJHt3Lm5hbWUudG9VcHBlckNhc2UoKX0gXHUyMDIyICR7dy5kaWZmaWN1bHR5TGFiZWx9YDtcbiAgICBpZiAoYyA9PT0gJ3Rlc3MnKSB7XG4gICAgICB0aGlzLm1lbnRvclRleHRFbC5pbm5lckhUTUwgPSBwLnRlc3NMb2NrZWRcbiAgICAgICAgPyBgVEVTUyA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJ0cmFuc2l0XCI+dHJhbnNpdDwvc3Bhbj4gbG9ja2VkIGZvciAke3cubmFtZX0gKCR7dy5lc3RpbWF0ZWRSYWRpdXNFYXJ0aH0gUlx1MjI5NSkuIFN3aXRjaCB0byBDb25zb2xlIDIgdG8gd2VpZ2ggaXRzIG1hc3MhYFxuICAgICAgICA6IGAke3cuYnJpZWZpbmd9IFVzZSA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJkZXRyZW5kaW5nXCI+Tm9pc2UgRmlsdGVyICZhbXA7IERldHJlbmRpbmc8L3NwYW4+LCBwcmVzcyBSZWNhbGlicmF0ZSwgYW5kIG1hcmsgYWxsIDMgZGlwcy5gO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ3J2Jykge1xuICAgICAgdGhpcy5tZW50b3JUZXh0RWwuaW5uZXJIVE1MID0gdy5pc0JpbmFyeUZhbHNlUG9zaXRpdmVcbiAgICAgICAgPyBgV2F0Y2ggdGhlIHZlcnRpY2FsIGF4aXMgY2FyZWZ1bGx5ISBUaGlzIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImRvcHBsZXJfc2hpZnRcIj5Eb3BwbGVyIHNoaWZ0PC9zcGFuPiBpcyBpbiA8c3Ryb25nPmttL3M8L3N0cm9uZz5cdTIwMTRhIGNsYXNzaWMgY2x1ZSBmb3IgYW4gPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiZWNsaXBzaW5nX2JpbmFyeVwiPkVjbGlwc2luZyBCaW5hcnk8L3NwYW4+IWBcbiAgICAgICAgOiBgQWxpZ24gdGhlIGJsdWUgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwicmFkaWFsX3ZlbG9jaXR5XCI+UmFkaWFsIFZlbG9jaXR5PC9zcGFuPiBzaW5lIHdhdmUgb3ZlciB0aGUgZ29sZGVuIG9ic2VydmF0aW9ucyB1bnRpbCBDdXJ2ZSBGaXQgcmVhY2hlcyBcdTIyNjU4OCUuYDtcbiAgICB9IGVsc2UgaWYgKGMgPT09ICdqd3N0Jykge1xuICAgICAgdGhpcy5tZW50b3JUZXh0RWwuaW5uZXJIVE1MID0gYFRvZ2dsZSBtb2xlY3VsYXIgdGVtcGxhdGVzIG9uIHRoZSA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJzcGVjdHJ1bVwiPkpXU1QgU3BlY3RydW08L3NwYW4+IHNvIHRoZSBnbG93aW5nIGdyZWVuIGN1cnZlIG1hdGNoZXMgZXZlcnkgb2JzZXJ2ZWQgcGVha1x1MjAxNHdhdGNoIGZvciA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJiaW9zaWduYXR1cmVcIj5iaW9zaWduYXR1cmVzPC9zcGFuPiBvciBhYmlvdGljIGhhemUhYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tZW50b3JUZXh0RWwuaW5uZXJIVE1MID0gcC5wdWJsaXNoZWRcbiAgICAgICAgPyBgRG9zc2llciBwdWJsaXNoZWQhIFNlbGVjdCB0aGUgbmV4dCB1bmxvY2tlZCB3b3JsZCBhdCB0aGUgdG9wIGJhciB0byBjb250aW51ZSB0aGUgQXJjaGl2ZS5gXG4gICAgICAgIDogYENvbXBhcmUgUmFkaXVzLCBNYXNzL0RlbnNpdHksIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImhhYml0YWJsZV96b25lXCI+SGFiaXRhYmxlIFpvbmU8L3NwYW4+IHRlbXAsIGFuZCBKV1NUIGdhc2VzLCB0aGVuIGNob29zZSB0aGUgcmlnaHQgd29ybGQgY2xhc3MgYW5kIHB1Ymxpc2ghYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIHRoaXMuYXBwU2hlbGwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3VtbWFyeScpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9XG4gICAgICBgT3V0c3RhbmRpbmcgbGVhZGVyc2hpcCwgRGlyZWN0b3IhIFlvdSB2YWxpZGF0ZWQgYWxsIDQgdGFyZ2V0cyBmcm9tIHJhdyBURVNTIHBob3RvbWV0cnkgdG8gSldTVCBpbmZyYXJlZCBzcGVjdHJhXHUyMDE0Y29uZmlybWluZyBhIFRlbXBlcmF0ZSBPY2VhbiBXb3JsZCwgYSBTdWItTmVwdHVuZSwgYSBWb2xjYW5pYyBTdXBlci1FYXJ0aCwgYW5kIGNhdGNoaW5nIGFuIEVjbGlwc2luZyBCaW5hcnkgZmFsc2UgcG9zaXRpdmUuIEZpbmFsIFNjb3JlOiAke3RoaXMuc2F2ZS5zY29yZX0uYDtcblxuICAgIGNvbnN0IGNhcmRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1jYXJkcycpIGFzIEhUTUxFbGVtZW50O1xuICAgIGNhcmRzRWwuaW5uZXJIVE1MID0gV09STERTLm1hcChcbiAgICAgICh3KSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGxhbmV0LWNoaXBcIj5cbiAgICAgICAgPGltZyBzcmM9XCIke3cuc3ByaXRlUGF0aH1cIiBhbHQ9XCIke3cubmFtZX1cIiAvPlxuICAgICAgICA8c3Bhbj48c3Ryb25nPiR7dy5uYW1lfTwvc3Ryb25nPiBcdTI3MTM8L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICBgLFxuICAgICkuam9pbignJyk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5iYWNrZHJvcC51cGRhdGUoY2xhbXBlZCk7XG4gICAgdGhpcy5iYWNrZHJvcC5yZW5kZXIoKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5zYXZlLmFjdGl2ZUNvbnNvbGUgPT09ICd0ZXNzJyAmJiB0aGlzLnRlc3NSZW5kZXJlcikge1xuICAgICAgICB0aGlzLnRlc3NSZW5kZXJlci51cGRhdGUoY2xhbXBlZCk7XG4gICAgICAgIHRoaXMudGVzc1JlbmRlcmVyLnJlbmRlcih0aGlzLmN1cnJlbnRXb3JsZCwgdGhpcy5jdXJyZW50UHJvZyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlID09PSAncnYnICYmIHRoaXMucnZSZW5kZXJlcikge1xuICAgICAgICB0aGlzLnJ2UmVuZGVyZXIudXBkYXRlKGNsYW1wZWQpO1xuICAgICAgICB0aGlzLnJ2UmVuZGVyZXIucmVuZGVyKHRoaXMuY3VycmVudFdvcmxkLCB0aGlzLmN1cnJlbnRQcm9nKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zYXZlLmFjdGl2ZUNvbnNvbGUgPT09ICdqd3N0JyAmJiB0aGlzLmp3c3RSZW5kZXJlcikge1xuICAgICAgICB0aGlzLmp3c3RSZW5kZXJlci5yZW5kZXIodGhpcy5jdXJyZW50V29ybGQsIHRoaXMuY3VycmVudFByb2cpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAodHM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgICAgaWYgKCF0aGlzLmxhc3RUcykgdGhpcy5sYXN0VHMgPSB0cztcbiAgICAgIGNvbnN0IGR0ID0gKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMDtcbiAgICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICB9XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNhdmUuc2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0ge1xuICAgICAgd29ybGRJbmRleDogdGhpcy5zYXZlLmN1cnJlbnRXb3JsZEluZGV4LFxuICAgICAgd29ybGROYW1lOiB0aGlzLmN1cnJlbnRXb3JsZC5uYW1lLFxuICAgICAgYWN0aXZlQ29uc29sZTogdGhpcy5zYXZlLmFjdGl2ZUNvbnNvbGUsXG4gICAgICBwdWJsaXNoZWRDb3VudDogdGhpcy5wdWJsaXNoZWRDb3VudCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCxcbiAgICAgIGZpbHRlclZhbHVlOiB0aGlzLmN1cnJlbnRQcm9nLmZpbHRlclZhbHVlLFxuICAgICAgZGV0cmVuZFZhbHVlOiB0aGlzLmN1cnJlbnRQcm9nLmRldHJlbmRWYWx1ZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiA0LFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB3b3JsZEluZGV4OiB0aGlzLnNhdmUuY3VycmVudFdvcmxkSW5kZXgsXG4gICAgICAgICAgd29ybGROYW1lOiB0aGlzLmN1cnJlbnRXb3JsZC5uYW1lLFxuICAgICAgICAgIGFjdGl2ZUNvbnNvbGU6IHRoaXMuc2F2ZS5hY3RpdmVDb25zb2xlLFxuICAgICAgICAgIHB1Ymxpc2hlZENvdW50OiB0aGlzLnB1Ymxpc2hlZENvdW50LFxuICAgICAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgICBmaWx0ZXJWYWx1ZTogdGhpcy5jdXJyZW50UHJvZy5maWx0ZXJWYWx1ZSxcbiAgICAgICAgICBkZXRyZW5kVmFsdWU6IHRoaXMuY3VycmVudFByb2cuZGV0cmVuZFZhbHVlLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcCgxIC8gNjApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICB2b2lkIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICAgIG5ldyBFeG9wbGFuZXRBcmNoaXZlQXBwKCk7XG4gIH0pO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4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
