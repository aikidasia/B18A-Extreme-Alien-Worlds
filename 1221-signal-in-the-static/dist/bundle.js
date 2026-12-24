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
  var TRACKS = {
    bgm: "assets/audio/observatory_bgm.mp3",
    click: "assets/audio/sfx_click.wav",
    tune: "assets/audio/sfx_tune.wav",
    lock: "assets/audio/sfx_lock.wav",
    publish_ok: "assets/audio/sfx_publish_ok.wav",
    publish_err: "assets/audio/sfx_publish_err.wav",
    storm_alert: "assets/audio/sfx_storm_alert.wav",
    averaging: "assets/audio/sfx_averaging.wav",
    beam_verify: "assets/audio/sfx_beam_verify.wav",
    rank_up: "assets/audio/sfx_rank_up.wav"
  };
  var ObservatoryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "signal_in_the_static_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.audio.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.5, jitter: 0.04, minGapMs: 40 });
    }
    playTune() {
      this.audio.playSfx("tune", { volume: 0.38, jitter: 0.08, minGapMs: 70 });
    }
    playLock() {
      this.audio.playSfx("lock", { volume: 0.55, minGapMs: 120 });
    }
    playPublishOk() {
      this.audio.playSfx("publish_ok", { volume: 0.7 });
    }
    playPublishErr() {
      this.audio.playSfx("publish_err", { volume: 0.65 });
    }
    playStormAlert() {
      this.audio.playSfx("storm_alert", { volume: 0.6 });
    }
    playAveraging() {
      this.audio.playSfx("averaging", { volume: 0.55 });
    }
    playBeamVerify() {
      this.audio.playSfx("beam_verify", { volume: 0.6 });
    }
    playRankUp() {
      this.audio.playSfx("rank_up", { volume: 0.72 });
    }
  };

  // src/data.ts
  var RANKS = [
    { minRep: 0, title: "Junior Listener" },
    { minRep: 200, title: "Radio Analyst" },
    { minRep: 500, title: "Spectrogram Specialist" },
    { minRep: 900, title: "Senior Astrobiologist" },
    { minRep: 1400, title: "Chief SETI Director" }
  ];
  function getRankForReputation(rep) {
    let title = RANKS[0].title;
    for (const r of RANKS) {
      if (rep >= r.minRep) title = r.title;
    }
    return title;
  }
  var EARTH_RFI_BANDS = [
    [0.08, 0.2],
    [0.74, 0.86]
  ];
  var HYDROXYL_MASER_BANDS = [
    [0.44, 0.56]
  ];
  var SECTORS = [
    {
      id: 1,
      name: "Sector 1: Proxima Training Array",
      starSystem: "Proxima Centauri",
      distanceLy: "4.2 ly",
      baseMhz: 1420,
      spanKhz: 500,
      description: "Calm nearby red dwarf sector. Learn to separate vertical Earth interference from slanted narrowband beacons.",
      targetDiscoveries: 3,
      maxActiveSignals: 3,
      baseNoise: 0.16,
      stormIntervalSec: 0,
      stormDurationSec: 0,
      allowPulsars: false,
      allowMasers: false,
      allowStorms: false,
      allowMultiBeam: false,
      minReputation: 0
    },
    {
      id: 2,
      name: "Sector 2: Tau Ceti Quiet Zone",
      starSystem: "Tau Ceti",
      distanceLy: "11.9 ly",
      baseMhz: 1420.5,
      spanKhz: 500,
      description: "Sun-like star with natural cosmic Pulsars and Hydroxyl Masers entering the band.",
      targetDiscoveries: 4,
      maxActiveSignals: 4,
      baseNoise: 0.22,
      stormIntervalSec: 28,
      stormDurationSec: 12,
      allowPulsars: true,
      allowMasers: true,
      allowStorms: true,
      allowMultiBeam: false,
      minReputation: 150
    },
    {
      id: 3,
      name: "Sector 3: TRAPPIST-1 Multi-World",
      starSystem: "TRAPPIST-1",
      distanceLy: "40.7 ly",
      baseMhz: 1421,
      spanKhz: 500,
      description: "Seven Earth-sized planets! Beware of sneaky drifting satellites\u2014use Multi-Beam Verification to check off-target.",
      targetDiscoveries: 4,
      maxActiveSignals: 5,
      baseNoise: 0.27,
      stormIntervalSec: 24,
      stormDurationSec: 13,
      allowPulsars: true,
      allowMasers: true,
      allowStorms: true,
      allowMultiBeam: true,
      minReputation: 400
    },
    {
      id: 4,
      name: "Sector 4: Kepler-186 Deep Water Hole",
      starSystem: "Kepler-186",
      distanceLy: "582 ly",
      baseMhz: 1421.5,
      spanKhz: 500,
      description: "Fainter deep-space technosignatures buried in frequent solar storms and crowded maser clouds.",
      targetDiscoveries: 5,
      maxActiveSignals: 5,
      baseNoise: 0.32,
      stormIntervalSec: 20,
      stormDurationSec: 14,
      allowPulsars: true,
      allowMasers: true,
      allowStorms: true,
      allowMultiBeam: true,
      minReputation: 750
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: 0,
      title: "Step 1 of 4: Reading the Waterfall",
      instruction: "Welcome, Analyst! This scrolling screen is a Spectrogram (waterfall). Frequency runs left-to-right, and time flows downward. Click or drag anywhere on the waterfall to move your amber Lock-On Reticle.",
      hint: "Click on the bright straight vertical line in the blue-marked Earth band to inspect it.",
      targetControl: "waterfall"
    },
    {
      id: 1,
      title: "Step 2 of 4: Filtering Earth Interference",
      instruction: "Notice how that signal goes straight down with 0.00 Hz/s Doppler Drift? Earth cell towers and satellites move with us, so they draw vertical lines! Turn ON the Earth RFI Filter or classify it as Earth RFI.",
      hint: 'Click "Earth RFI" in the Classify & Publish deck (or toggle Earth RFI Filter).',
      targetControl: "classify-earth"
    },
    {
      id: 2,
      title: "Step 3 of 4: Spotting a Doppler-Drifting Beacon",
      instruction: "Now look for a razor-thin glowing amber line that SLANTS diagonally as it scrolls down! That slant is Doppler Drift\u2014caused by a distant planet spinning as it transmits.",
      hint: "Click the slanted narrowband line on the waterfall to lock onto it.",
      targetControl: "waterfall"
    },
    {
      id: 3,
      title: "Step 4 of 4: Publish Your Discovery!",
      instruction: 'Locked on! Check the readout: tiny Bandwidth (< 5 Hz) and steady non-zero Doppler Drift. That matches an artificial Technosignature! Click "Technosignature" to publish and earn Observatory Reputation.',
      hint: 'Click "Technosignature" to complete your training!',
      targetControl: "classify-techno"
    }
  ];
  var CONCEPT_POPUPS = {
    pulsar: {
      id: "pulsar",
      title: "New Phenomenon: Cosmic Pulsar!",
      badge: "NATURAL COSMIC",
      badgeColor: "#A855F7",
      summary: "A Pulsar is a rapidly spinning dead star (neutron star) that sweeps a lighthouse beam of radio waves across space. Because it is natural, its energy spreads across a wide Broadband flash\u2014lighting up a whole horizontal stripe every beat!",
      tip: "Lock onto the rhythmic wide flashing band and classify it as Natural Cosmic to keep our catalog clean.",
      glossaryId: "pulsar"
    },
    hydroxyl_maser: {
      id: "hydroxyl_maser",
      title: "New Phenomenon: Hydroxyl Maser!",
      badge: "NATURAL COSMIC",
      badgeColor: "#A855F7",
      summary: "Space clouds containing hydroxyl (OH) molecules can act like natural microwave lasers\u2014called Masers! They look narrow at first glance, but they are slightly fuzzier (wider bandwidth) and sit inside the natural Maser band without smooth planetary Doppler drift.",
      tip: "You can toggle the Maser Filter to dim natural OH clouds, or lock on and classify them as Natural Cosmic.",
      glossaryId: "hydroxyl_maser"
    },
    solar_storm: {
      id: "solar_storm",
      title: "Alert: Solar Static Storm!",
      badge: "SOLAR WEATHER",
      badgeColor: "#F43F5E",
      summary: "A burst of charged particles from our Sun is flooding the radio telescope with heavy broadband static! Faint technosignatures will vanish into the red-violet snow.",
      tip: "Turn ON Signal Averaging (Integration) in the control deck! Averaging blends multiple scans together\u2014random static cancels out while real narrowband lines stay bright.",
      glossaryId: "signal_averaging"
    },
    multi_beam: {
      id: "multi_beam",
      title: "Upgrade Unlocked: Multi-Beam Check!",
      badge: "REAL SETI WORKFLOW",
      badgeColor: "#10B981",
      summary: "Some orbiting Earth satellites also show Doppler drift as they fly overhead! Real SETI astronomers solve this by pointing the dish OFF-TARGET for a moment. A real alien beacon disappears off-target, while a nearby satellite leaks into every beam.",
      tip: 'Before publishing a slanted signal in Sector 3+, click "Multi-Beam Check"! If it stays visible OFF-SOURCE, it is Earth RFI\u2014not an alien beacon!',
      glossaryId: "multi_beam"
    }
  };
  var GLOSSARY_TERMS = [
    {
      id: "spectrogram",
      term: "Spectrogram (Waterfall)",
      shortTag: "VISUAL TOOL",
      color: "#FFB000",
      plainDefinition: "A live heat-map of radio waves. Left-to-right shows radio frequency (like tuning a car radio), and top-to-bottom shows time scrolling like a waterfall.",
      howToSpot: "Bright glowing lines mean strong radio energy at that exact frequency.",
      realWorldNote: "SETI projects like Breakthrough Listen inspect millions of waterfall plots every night."
    },
    {
      id: "narrowband",
      term: "Narrowband Signal",
      shortTag: "ARTIFICIAL CLUE",
      color: "#10B981",
      plainDefinition: "A radio signal squeezed into a razor-thin frequency channel (around 1 Hz wide). Nature rarely makes signals this tight\u2014transmitters built by technology do!",
      howToSpot: "Looks like a crisp, needle-thin bright amber thread on the waterfall.",
      realWorldNote: "Human spacecraft like Voyager 1 transmit narrowband tones just a few Hz wide."
    },
    {
      id: "broadband",
      term: "Broadband Noise",
      shortTag: "NATURAL STATIC",
      color: "#F43F5E",
      plainDefinition: "Radio energy spread messy and wide across many frequencies at once\u2014like the static hiss between radio stations.",
      howToSpot: "Fills large chunks of the screen with speckles or wide horizontal flashes.",
      realWorldNote: "Stars, lightning, galaxies, and the Big Bang afterglow all emit broadband radio waves."
    },
    {
      id: "doppler_drift",
      term: "Doppler Drift",
      shortTag: "PLANET MOTION",
      color: "#FFB000",
      plainDefinition: "A smooth, gradual shift in a signal\u2019s frequency caused by movement\u2014just like how a passing ambulance siren changes pitch. A spinning alien planet shifts its transmitter\u2019s frequency steadily.",
      howToSpot: "Draws a clean, slanted (diagonal) line on the waterfall instead of going straight down.",
      realWorldNote: "Zero drift (straight vertical line) usually means the signal is sitting right here on Earth!"
    },
    {
      id: "earth_rfi",
      term: "Earth Interference (RFI)",
      shortTag: "HUMAN NOISE",
      color: "#38BDF8",
      plainDefinition: "Radio Frequency Interference from human tech\u2014cell towers, Wi-Fi, radar, and GPS satellites. It is the #1 false alarm in SETI searches.",
      howToSpot: "Often straight vertical lines (0 Hz/s drift), or inside known cyan Earth bands.",
      realWorldNote: "Even a microwave oven opened early at Parkes Observatory once fooled astronomers!"
    },
    {
      id: "pulsar",
      term: "Pulsar",
      shortTag: "NEUTRON STAR",
      color: "#A855F7",
      plainDefinition: "A super-dense spinning star remnant that flashes regular radio pulses like a cosmic lighthouse.",
      howToSpot: "Wide horizontal purple-amber flashes repeating on a steady rhythm.",
      realWorldNote: 'When the first pulsar was discovered in 1967, astronomers playfully nicknamed it LGM-1 ("Little Green Men")!'
    },
    {
      id: "hydroxyl_maser",
      term: "Hydroxyl Maser",
      shortTag: "SPACE CLOUD",
      color: "#A855F7",
      plainDefinition: "A giant cloud of hydroxyl (OH) gas in space that naturally amplifies radio waves at specific frequencies, like a cosmic microwave laser.",
      howToSpot: "Slightly fuzzy narrow line sitting in the violet Maser band with near-zero drift.",
      realWorldNote: "The quiet band between Hydrogen (1420 MHz) and Hydroxyl (1665 MHz) is called the Cosmic Water Hole."
    },
    {
      id: "snr",
      term: "Signal-to-Noise Ratio (SNR)",
      shortTag: "CLARITY METER",
      color: "#FFB000",
      plainDefinition: "Measures how much stronger a signal is compared to the background static, measured in decibels (dB). Higher SNR means a clearer, more trustworthy detection.",
      howToSpot: "Watch the SNR meter in the top bar\u2014aim for strong positive dB when locking on.",
      realWorldNote: "Astronomers usually require a high SNR before announcing a candidate discovery."
    },
    {
      id: "signal_averaging",
      term: "Signal Averaging",
      shortTag: "NOISE REDUCTION",
      color: "#10B981",
      plainDefinition: "Combining multiple snapshots of the sky over time (integration). Random static averages out to flat grey, while steady signals add up and shine brightly!",
      howToSpot: "Toggle Signal Averaging ON during Solar Static Storms to reveal hidden slanted lines.",
      realWorldNote: "Real radio observatories integrate faint signals for minutes or hours to boost SNR."
    },
    {
      id: "multi_beam",
      term: "Multi-Beam Verification",
      shortTag: "FALSE-POSITIVE CHECK",
      color: "#10B981",
      plainDefinition: "Checking whether a signal disappears when the telescope looks slightly away from the target star (OFF-SOURCE).",
      howToSpot: "True deep-space beacons vanish OFF-SOURCE; orbiting Earth satellites stay visible in both beams.",
      realWorldNote: 'The famous "BLC1" candidate from Proxima Centauri was later ruled out using ON/OFF source checks!'
    }
  ];
  var SETI_FUN_FACTS = [
    "The 1420 MHz frequency is emitted by neutral hydrogen\u2014the most common element in the universe\u2014making it a natural meeting spot on the cosmic radio dial.",
    "Voyager 1 is over 24 billion kilometers away, yet NASA hears its 20-watt narrowband transmitter because all its power is focused into a tiny channel.",
    'In 1977, the Big Ear radio telescope detected a 72-second narrowband signal so striking that astronomer Jerry Ehman circled it and wrote "Wow!" in red ink.',
    "Real SETI pipelines scan billions of 1-Hz channels simultaneously using supercomputers and machine learning to filter out satellites."
  ];

  // src/simulation.ts
  var SetiSimulation = class {
    screen = "title";
    reputation = 0;
    lives = 4;
    maxLives = 4;
    sectorIndex = 0;
    discoveries = 0;
    streak = 0;
    totalClassified = 0;
    correctClassified = 0;
    shiftTime = 0;
    paused = false;
    // Player scanner controls
    reticleFreq = 0.5;
    viewCenter = 0.5;
    zoom = 1;
    earthFilterOn = false;
    maserFilterOn = false;
    averagingOn = false;
    // Multi-beam verification state
    beamCheckTimer = 0;
    // > 0 means dish is currently pointed OFF-SOURCE
    beamCheckTargetId = null;
    beamCheckMessage = "";
    // Solar static storm state
    stormTimer = 0;
    stormActive = false;
    stormIntensity = 0;
    // 0..1 smooth ramp
    // Signals
    signals = [];
    nextSigId = 1;
    spawnCooldown = 0;
    // Tutorial & educational popups
    tutorialActive = false;
    tutorialStep = 0;
    seenPopups = /* @__PURE__ */ new Set();
    activePopup = null;
    // Persistent lifetime stats
    bestReputation = 0;
    highestSector = 0;
    totalPublished = 0;
    tutorialCompleted = false;
    callbacks;
    rngState = 133791;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.setupTitleDemoSignals();
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    randRange(min, max) {
      return min + this.rand() * (max - min);
    }
    hydrateSave(save) {
      this.bestReputation = Number.isFinite(save.bestReputation) ? save.bestReputation : 0;
      this.highestSector = Number.isFinite(save.highestSector) ? Math.min(SECTORS.length - 1, Math.max(0, save.highestSector)) : 0;
      this.totalPublished = Number.isFinite(save.totalPublished) ? save.totalPublished : 0;
      this.tutorialCompleted = Boolean(save.tutorialCompleted);
      if (Array.isArray(save.seenPopups)) {
        this.seenPopups = new Set(save.seenPopups.filter((x) => typeof x === "string"));
      }
    }
    exportSave() {
      return {
        schemaVersion: 1,
        bestReputation: Math.max(this.bestReputation, this.reputation),
        highestSector: Math.max(this.highestSector, this.sectorIndex),
        totalPublished: this.totalPublished,
        tutorialCompleted: this.tutorialCompleted,
        seenPopups: Array.from(this.seenPopups)
      };
    }
    get currentSector() {
      return SECTORS[Math.min(this.sectorIndex, SECTORS.length - 1)];
    }
    get rankTitle() {
      return getRankForReputation(this.reputation);
    }
    getViewBounds() {
      const half = 0.5 / this.zoom;
      let center = this.viewCenter;
      if (center - half < 0) center = half;
      if (center + half > 1) center = 1 - half;
      return { min: center - half, max: center + half };
    }
    normToMhz(norm) {
      const sec = this.currentSector;
      return sec.baseMhz + norm * sec.spanKhz / 1e3;
    }
    isInEarthBand(norm) {
      return EARTH_RFI_BANDS.some(([a, b]) => norm >= a && norm <= b);
    }
    isInMaserBand(norm) {
      return HYDROXYL_MASER_BANDS.some(([a, b]) => norm >= a && norm <= b);
    }
    setupTitleDemoSignals() {
      this.signals = [
        this.createSignal("cell_tower", 0.14),
        this.createSignal("technosignature", 0.36),
        this.createSignal("hydroxyl_maser", 0.5),
        this.createSignal("technosignature", 0.71),
        this.createSignal("gps_satellite", 0.81)
      ];
      this.signals[1].driftPerSec = 8e-3;
      this.signals[3].driftPerSec = -7e-3;
    }
    startGame(skipTutorial = false) {
      this.screen = "playing";
      this.reputation = 0;
      this.lives = this.maxLives;
      this.sectorIndex = 0;
      this.discoveries = 0;
      this.streak = 0;
      this.totalClassified = 0;
      this.correctClassified = 0;
      this.shiftTime = 0;
      this.paused = false;
      this.zoom = 1;
      this.viewCenter = 0.5;
      this.reticleFreq = 0.5;
      this.earthFilterOn = false;
      this.maserFilterOn = false;
      this.averagingOn = false;
      this.beamCheckTimer = 0;
      this.beamCheckTargetId = null;
      this.beamCheckMessage = "";
      this.stormActive = false;
      this.stormIntensity = 0;
      this.stormTimer = 0;
      this.activePopup = null;
      if (!skipTutorial) {
        this.tutorialActive = true;
        this.tutorialStep = 0;
        this.setupTutorialSignals();
      } else {
        this.tutorialActive = false;
        this.tutorialStep = TUTORIAL_STEPS.length;
        this.populateSectorSignals();
      }
      this.callbacks.onStateChange?.();
    }
    startSector(index) {
      this.sectorIndex = Math.min(SECTORS.length - 1, Math.max(0, index));
      this.highestSector = Math.max(this.highestSector, this.sectorIndex);
      this.screen = "playing";
      this.discoveries = 0;
      this.lives = this.maxLives;
      this.zoom = 1;
      this.viewCenter = 0.5;
      this.reticleFreq = 0.5;
      this.beamCheckTimer = 0;
      this.beamCheckTargetId = null;
      this.beamCheckMessage = "";
      this.stormActive = false;
      this.stormIntensity = 0;
      this.stormTimer = 0;
      this.tutorialActive = false;
      this.populateSectorSignals();
      if (this.currentSector.allowMultiBeam) {
        this.triggerConceptOnce("multi_beam");
      }
      this.callbacks.onStateChange?.();
    }
    setupTutorialSignals() {
      this.signals = [];
      const earthSig = this.createSignal("cell_tower", 0.14);
      earthSig.strength = 0.92;
      earthSig.tutorialTag = "earth_demo";
      const technoSig = this.createSignal("technosignature", 0.64);
      technoSig.driftPerSec = -85e-4;
      technoSig.strength = 0.94;
      technoSig.tutorialTag = "techno_demo";
      this.signals.push(earthSig, technoSig);
      this.spawnCooldown = 999;
    }
    populateSectorSignals() {
      this.signals = [];
      const sec = this.currentSector;
      this.signals.push(this.createSignal("technosignature"));
      this.signals.push(this.createSignal(this.rand() < 0.55 ? "cell_tower" : "gps_satellite"));
      if (sec.allowPulsars) {
        this.signals.push(this.createSignal("pulsar"));
        this.triggerConceptOnce("pulsar");
      }
      if (sec.allowMasers && this.signals.length < sec.maxActiveSignals) {
        this.signals.push(this.createSignal("hydroxyl_maser"));
        this.triggerConceptOnce("hydroxyl_maser");
      }
      if (sec.allowMultiBeam && this.signals.length < sec.maxActiveSignals) {
        this.signals.push(this.createSignal("drifting_satellite"));
      }
      this.spawnCooldown = 3.5;
    }
    createSignal(subtype, forcedFreq) {
      const id = `sig_${this.nextSigId++}`;
      const sec = this.currentSector;
      const faintScale = Math.max(0.58, 1 - this.sectorIndex * 0.11);
      if (subtype === "cell_tower") {
        const band = this.rand() < 0.5 ? EARTH_RFI_BANDS[0] : EARTH_RFI_BANDS[1];
        const baseFreq2 = forcedFreq ?? this.randRange(band[0] + 0.015, band[1] - 0.015);
        return {
          id,
          subtype,
          category: "earth",
          label: "Terrestrial Cell Tower",
          baseFreq: baseFreq2,
          currentFreq: baseFreq2,
          driftPerSec: 0,
          curveAmp: 0,
          curveSpeed: 0,
          bandwidth: 75e-4,
          strength: this.randRange(0.76, 0.94),
          pulsePeriod: 0,
          pulseDuty: 1,
          phase: this.rand() * Math.PI * 2,
          age: 0,
          vanishesOffSource: false,
          beamVerified: false,
          classified: false
        };
      }
      if (subtype === "gps_satellite") {
        const band = this.rand() < 0.5 ? EARTH_RFI_BANDS[0] : EARTH_RFI_BANDS[1];
        const baseFreq2 = forcedFreq ?? this.randRange(band[0] + 0.015, band[1] - 0.015);
        return {
          id,
          subtype,
          category: "earth",
          label: "GPS Navigation Beacon",
          baseFreq: baseFreq2,
          currentFreq: baseFreq2,
          driftPerSec: 0,
          curveAmp: 0,
          curveSpeed: 0,
          bandwidth: 0.011,
          strength: this.randRange(0.7, 0.88),
          pulsePeriod: 1.6,
          pulseDuty: 0.55,
          phase: this.rand() * 1.6,
          age: 0,
          vanishesOffSource: false,
          beamVerified: false,
          classified: false
        };
      }
      if (subtype === "drifting_satellite") {
        const baseFreq2 = forcedFreq ?? this.pickClearFreq();
        const dir2 = this.rand() < 0.5 ? -1 : 1;
        return {
          id,
          subtype,
          category: "earth",
          label: "LEO Comm Satellite (Drifting)",
          baseFreq: baseFreq2,
          currentFreq: baseFreq2,
          driftPerSec: dir2 * this.randRange(55e-4, 0.0105),
          curveAmp: 0,
          curveSpeed: 0,
          bandwidth: 34e-4,
          strength: this.randRange(0.72, 0.9),
          pulsePeriod: 0,
          pulseDuty: 1,
          phase: 0,
          age: 0,
          vanishesOffSource: false,
          // Key clue: stays visible OFF-SOURCE!
          beamVerified: false,
          classified: false
        };
      }
      if (subtype === "pulsar") {
        const baseFreq2 = forcedFreq ?? this.randRange(0.25, 0.72);
        return {
          id,
          subtype,
          category: "natural",
          label: "Millisecond Pulsar",
          baseFreq: baseFreq2,
          currentFreq: baseFreq2,
          driftPerSec: 0,
          curveAmp: 0,
          curveSpeed: 0,
          bandwidth: 0.16,
          // Wide broadband burst
          strength: this.randRange(0.68, 0.85),
          pulsePeriod: this.randRange(1.05, 1.55),
          pulseDuty: 0.24,
          phase: this.rand(),
          age: 0,
          vanishesOffSource: true,
          beamVerified: false,
          classified: false
        };
      }
      if (subtype === "hydroxyl_maser") {
        const band = HYDROXYL_MASER_BANDS[0];
        const baseFreq2 = forcedFreq ?? this.randRange(band[0] + 0.018, band[1] - 0.018);
        return {
          id,
          subtype,
          category: "natural",
          label: "Hydroxyl (OH) Maser Cloud",
          baseFreq: baseFreq2,
          currentFreq: baseFreq2,
          driftPerSec: this.randRange(-5e-4, 5e-4),
          // Nearly stationary
          curveAmp: 0,
          curveSpeed: 0,
          bandwidth: 0.016,
          // Noticeably fuzzier than 1-Hz technosignature
          strength: this.randRange(0.62, 0.82),
          pulsePeriod: 0,
          pulseDuty: 1,
          phase: this.rand() * Math.PI * 2,
          age: 0,
          vanishesOffSource: true,
          beamVerified: false,
          classified: false
        };
      }
      const baseFreq = forcedFreq ?? this.pickClearFreq();
      const dir = baseFreq > 0.5 ? -1 : 1;
      const driftMag = this.randRange(55e-4, 0.0115);
      return {
        id,
        subtype: "technosignature",
        category: "technosignature",
        label: `${sec.starSystem} Narrowband Beacon`,
        baseFreq,
        currentFreq: baseFreq,
        driftPerSec: dir * driftMag,
        curveAmp: this.sectorIndex >= 2 ? 0.012 : 4e-3,
        curveSpeed: 0.14,
        bandwidth: 24e-4,
        // Razor-thin ~1 Hz style
        strength: this.randRange(0.64, 0.88) * faintScale,
        pulsePeriod: 0,
        pulseDuty: 1,
        phase: this.rand() * Math.PI * 2,
        age: 0,
        vanishesOffSource: true,
        beamVerified: false,
        classified: false
      };
    }
    pickClearFreq() {
      for (let tries = 0; tries < 20; tries++) {
        const f = this.randRange(0.22, 0.72);
        const tooClose = this.signals.some((s) => !s.classified && Math.abs(s.currentFreq - f) < 0.08);
        if (!tooClose && !this.isInEarthBand(f)) return f;
      }
      return this.randRange(0.24, 0.7);
    }
    triggerConceptOnce(id) {
      if (this.seenPopups.has(id)) return;
      const popup = CONCEPT_POPUPS[id];
      if (!popup) return;
      this.seenPopups.add(id);
      this.activePopup = popup;
      this.callbacks.onConceptPopup?.(popup);
    }
    dismissPopup() {
      this.activePopup = null;
      this.callbacks.onStateChange?.();
    }
    setReticleFreq(norm) {
      const clamped = Math.max(0.01, Math.min(0.99, norm));
      this.reticleFreq = clamped;
      const locked = this.getLockedSignal();
      if (locked) {
        this.callbacks.onSignalLocked?.(locked);
        if (this.tutorialActive) {
          if (this.tutorialStep === 0 && locked.tutorialTag === "earth_demo") {
            this.advanceTutorial(1);
          } else if (this.tutorialStep === 2 && locked.tutorialTag === "techno_demo") {
            this.advanceTutorial(3);
          }
        }
      }
    }
    setViewCenter(norm) {
      this.viewCenter = Math.max(0, Math.min(1, norm));
    }
    setZoom(zoom) {
      this.zoom = zoom;
      this.viewCenter = this.reticleFreq;
    }
    toggleEarthFilter() {
      this.earthFilterOn = !this.earthFilterOn;
      if (this.tutorialActive && this.tutorialStep === 1 && this.earthFilterOn) {
        this.callbacks.onFeedback?.(
          'Earth RFI Filter active! Cyan terrestrial bands are now dimmed. Click "Earth RFI" to log it, or inspect the slanted beacon!',
          "info"
        );
        this.advanceTutorial(2);
      }
      this.callbacks.onStateChange?.();
      return this.earthFilterOn;
    }
    toggleMaserFilter() {
      this.maserFilterOn = !this.maserFilterOn;
      this.callbacks.onStateChange?.();
      return this.maserFilterOn;
    }
    toggleAveraging() {
      this.averagingOn = !this.averagingOn;
      this.callbacks.onStateChange?.();
      return this.averagingOn;
    }
    runMultiBeamCheck() {
      if (!this.currentSector.allowMultiBeam) {
        return { ok: false, message: "Multi-Beam unlocks in Sector 3 (TRAPPIST-1).", isDeepSpace: false };
      }
      const locked = this.getLockedSignal();
      if (!locked) {
        return { ok: false, message: "Lock onto a signal on the waterfall first.", isDeepSpace: false };
      }
      this.beamCheckTimer = 2;
      this.beamCheckTargetId = locked.id;
      locked.beamVerified = true;
      const isDeepSpace = locked.vanishesOffSource;
      this.beamCheckMessage = isDeepSpace ? "OFF-SOURCE: Signal VANISHED! Confirmed deep-space origin." : "OFF-SOURCE: Signal STILL PRESENT! Local Earth satellite leakage.";
      this.callbacks.onFeedback?.(this.beamCheckMessage, isDeepSpace ? "ok" : "warn");
      this.callbacks.onStateChange?.();
      return { ok: true, message: this.beamCheckMessage, isDeepSpace };
    }
    advanceTutorial(nextStep) {
      this.tutorialStep = nextStep;
      this.callbacks.onTutorialAdvance?.(nextStep);
      this.callbacks.onStateChange?.();
    }
    getLockedSignal() {
      const lockTolerance = 0.038 / this.zoom;
      let best = null;
      let bestDist = Infinity;
      for (const sig of this.signals) {
        if (sig.classified) continue;
        const tol = Math.max(lockTolerance, sig.bandwidth * 0.65);
        const dist = Math.abs(sig.currentFreq - this.reticleFreq);
        if (dist <= tol && dist < bestDist) {
          best = sig;
          bestDist = dist;
        }
      }
      return best;
    }
    getEffectiveSignalPower(sig) {
      if (sig.classified) return 0;
      let power = sig.strength;
      if (this.beamCheckTimer > 0 && sig.vanishesOffSource) {
        return 0.02;
      }
      if (sig.pulsePeriod > 0) {
        const cycle = (this.shiftTime + sig.phase) % sig.pulsePeriod / sig.pulsePeriod;
        if (cycle > sig.pulseDuty) {
          power *= 0.08;
        }
      }
      if (this.earthFilterOn && this.isInEarthBand(sig.currentFreq) && sig.category === "earth") {
        power *= 0.18;
      }
      if (this.maserFilterOn && this.isInMaserBand(sig.currentFreq) && sig.subtype === "hydroxyl_maser") {
        power *= 0.18;
      }
      if (this.averagingOn && sig.bandwidth < 0.02) {
        power = Math.min(1, power * 1.18);
      }
      return power;
    }
    getEffectiveNoiseFloor() {
      const sec = this.currentSector;
      let noise = sec.baseNoise + this.stormIntensity * 0.62;
      if (this.averagingOn) {
        noise *= 0.28;
      }
      return Math.min(0.95, Math.max(0.05, noise));
    }
    getTelemetry() {
      const locked = this.getLockedSignal();
      const noise = this.getEffectiveNoiseFloor();
      const freqMhz = this.normToMhz(this.reticleFreq);
      if (!locked) {
        const baseSnr = Math.max(0, 2.2 - noise * 2.5);
        return {
          reticleFreqMhz: freqMhz,
          lockedSignal: null,
          snrDb: Number(baseSnr.toFixed(1)),
          bandwidthHz: 0,
          driftHzPerSec: 0,
          signalStrengthPct: 0,
          inEarthBand: this.isInEarthBand(this.reticleFreq),
          inMaserBand: this.isInMaserBand(this.reticleFreq)
        };
      }
      const power = this.getEffectiveSignalPower(locked);
      const ratio = Math.max(0.2, power / Math.max(0.06, noise));
      const snrDb = Math.max(0.5, Math.min(28, 10 * Math.log10(ratio * 4.2)));
      const bandwidthHz = Math.round(locked.bandwidth * this.currentSector.spanKhz * 4.2);
      const driftHzPerSec = Number((locked.driftPerSec * this.currentSector.spanKhz * 0.45).toFixed(2));
      return {
        reticleFreqMhz: this.normToMhz(locked.currentFreq),
        lockedSignal: locked,
        snrDb: Number(snrDb.toFixed(1)),
        bandwidthHz: Math.max(1, bandwidthHz),
        driftHzPerSec,
        signalStrengthPct: Math.round(Math.min(100, power * 100)),
        inEarthBand: this.isInEarthBand(locked.currentFreq),
        inMaserBand: this.isInMaserBand(locked.currentFreq)
      };
    }
    classifySelected(chosen) {
      if (this.screen !== "playing") return null;
      const target = this.getLockedSignal();
      if (!target) {
        this.callbacks.onFeedback?.("No signal locked! Click a bright line on the waterfall first.", "warn");
        return null;
      }
      const telemetry = this.getTelemetry();
      if (this.stormIntensity > 0.5 && !this.averagingOn && target.strength < 0.72) {
        this.callbacks.onFeedback?.(
          "Solar Static Storm is drowning this signal! Turn ON Signal Averaging first to raise SNR.",
          "warn"
        );
        return null;
      }
      const prevRank = this.rankTitle;
      const correct = target.category === chosen;
      target.classified = true;
      target.classifiedCorrectly = correct;
      target.classifiedAs = chosen;
      this.totalClassified += 1;
      let repDelta = 0;
      let explanation = "";
      let sectorCleared = false;
      if (correct) {
        this.correctClassified += 1;
        this.streak += 1;
        const streakBonus = Math.min(60, (this.streak - 1) * 15);
        const beamBonus = target.beamVerified ? 30 : 0;
        if (chosen === "technosignature") {
          repDelta = 100 + streakBonus + beamBonus;
          this.discoveries += 1;
          this.totalPublished += 1;
          explanation = `Verified Technosignature published! Razor-thin ${telemetry.bandwidthHz} Hz channel with ${telemetry.driftHzPerSec} Hz/s Doppler drift (+${repDelta} Rep).`;
        } else if (chosen === "earth") {
          repDelta = 45 + Math.floor(streakBonus * 0.5) + beamBonus;
          explanation = target.subtype === "drifting_satellite" ? `Great catch! Multi-Beam proved that drifting signal was a local Earth satellite (+${repDelta} Rep).` : `Earth RFI logged (${target.label}). Zero Doppler drift confirms terrestrial origin (+${repDelta} Rep).`;
        } else {
          repDelta = 55 + Math.floor(streakBonus * 0.5);
          explanation = target.subtype === "pulsar" ? `Natural Pulsar cataloged! Wide broadband pulses come from a spinning neutron star (+${repDelta} Rep).` : `Hydroxyl Maser logged! Natural OH gas cloud emission with wider fuzzy bandwidth (+${repDelta} Rep).`;
        }
        this.reputation += repDelta;
        this.bestReputation = Math.max(this.bestReputation, this.reputation);
        if (this.tutorialActive) {
          if (this.tutorialStep === 1 && target.tutorialTag === "earth_demo") {
            this.advanceTutorial(2);
          } else if (this.tutorialStep === 3 && target.tutorialTag === "techno_demo") {
            this.tutorialActive = false;
            this.tutorialCompleted = true;
            this.spawnCooldown = 1;
            this.callbacks.onFeedback?.(
              "Training complete! Continue scanning Proxima Centauri to find 2 more Technosignatures.",
              "ok"
            );
          }
        }
        if (this.discoveries >= this.currentSector.targetDiscoveries) {
          sectorCleared = true;
          this.screen = "sector_complete";
          this.highestSector = Math.max(this.highestSector, Math.min(SECTORS.length - 1, this.sectorIndex + 1));
        }
      } else {
        this.streak = 0;
        this.lives = Math.max(0, this.lives - 1);
        repDelta = -25;
        this.reputation = Math.max(0, this.reputation + repDelta);
        if (target.subtype === "drifting_satellite") {
          explanation = "False Positive! That slanted signal was a local LEO Earth Satellite\u2014use Multi-Beam Check to see if it vanishes OFF-SOURCE.";
        } else if (target.category === "earth") {
          explanation = `False Alarm! That was ${target.label} (Earth RFI) with 0.00 Hz/s stationary drift.`;
        } else if (target.category === "natural") {
          explanation = `Misclassified! That was a Natural Cosmic ${target.label}\u2014too wide/broadband to be a 1-Hz beacon.`;
        } else {
          explanation = "Missed Discovery! That razor-thin slanted line with smooth Doppler drift was a genuine Technosignature!";
        }
        if (this.lives <= 0) {
          this.screen = "gameover";
        }
      }
      const newRank = this.rankTitle;
      const rankUpTitle = newRank !== prevRank && repDelta > 0 ? newRank : null;
      this.callbacks.onFeedback?.(explanation, correct ? "ok" : "err");
      this.callbacks.onStateChange?.();
      return {
        correct,
        signal: target,
        chosen,
        reputationDelta: repDelta,
        explanation,
        sectorCleared,
        rankUpTitle
      };
    }
    step(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      if (this.paused || this.activePopup) return;
      const timeScale = this.averagingOn ? 0.5 : 1;
      const simDt = clampedDt * timeScale;
      this.shiftTime += simDt;
      if (this.beamCheckTimer > 0) {
        this.beamCheckTimer = Math.max(0, this.beamCheckTimer - clampedDt);
      }
      for (const sig of this.signals) {
        sig.age += simDt;
        if (sig.driftPerSec !== 0 || sig.curveAmp !== 0) {
          const linear = sig.baseFreq + sig.driftPerSec * sig.age;
          const curve = sig.curveAmp * Math.sin(sig.age * sig.curveSpeed + sig.phase);
          let nextFreq = linear + curve;
          if (nextFreq < 0.04) {
            sig.baseFreq += 0.9;
            nextFreq += 0.9;
          } else if (nextFreq > 0.96) {
            sig.baseFreq -= 0.9;
            nextFreq -= 0.9;
          }
          sig.currentFreq = nextFreq;
        }
      }
      if (this.screen !== "playing") return;
      const sec = this.currentSector;
      if (sec.allowStorms && !this.tutorialActive) {
        this.stormTimer += clampedDt;
        if (!this.stormActive && this.stormTimer >= sec.stormIntervalSec) {
          this.stormActive = true;
          this.stormTimer = 0;
          this.callbacks.onStormStart?.();
          this.triggerConceptOnce("solar_storm");
          this.callbacks.onStateChange?.();
        } else if (this.stormActive && this.stormTimer >= sec.stormDurationSec) {
          this.stormActive = false;
          this.stormTimer = 0;
          this.callbacks.onFeedback?.("Solar Static Storm subsiding. Sky clarity returning to normal.", "info");
          this.callbacks.onStateChange?.();
        }
      } else {
        this.stormActive = false;
      }
      const targetStorm = this.stormActive ? 1 : 0;
      this.stormIntensity += (targetStorm - this.stormIntensity) * Math.min(1, clampedDt * 2.2);
      if (!this.tutorialActive) {
        this.signals = this.signals.filter((s) => !s.classified || s.age < 120);
        const activeUnclassified = this.signals.filter((s) => !s.classified);
        this.spawnCooldown -= clampedDt;
        if (this.spawnCooldown <= 0 && activeUnclassified.length < sec.maxActiveSignals) {
          this.spawnNextSignal();
          this.spawnCooldown = 2.8;
        }
      }
    }
    spawnNextSignal() {
      const sec = this.currentSector;
      const active = this.signals.filter((s) => !s.classified);
      const hasTechno = active.some((s) => s.category === "technosignature");
      if (!hasTechno) {
        this.signals.push(this.createSignal("technosignature"));
        return;
      }
      const pool = ["cell_tower", "gps_satellite", "technosignature"];
      if (sec.allowPulsars) pool.push("pulsar");
      if (sec.allowMasers) pool.push("hydroxyl_maser");
      if (sec.allowMultiBeam) pool.push("drifting_satellite");
      const pick = pool[Math.floor(this.rand() * pool.length)];
      const sig = this.createSignal(pick);
      this.signals.push(sig);
      if (pick === "pulsar") this.triggerConceptOnce("pulsar");
      if (pick === "hydroxyl_maser") this.triggerConceptOnce("hydroxyl_maser");
    }
    getSnapshot() {
      const tel = this.getTelemetry();
      const locked = this.getLockedSignal();
      return {
        screen: this.screen,
        score: this.reputation,
        lives: this.lives,
        sectorIndex: this.sectorIndex,
        sectorName: this.currentSector.name,
        rankTitle: this.rankTitle,
        discoveries: this.discoveries,
        targetDiscoveries: this.currentSector.targetDiscoveries,
        snrDb: tel.snrDb,
        stormActive: this.stormActive,
        averagingOn: this.averagingOn,
        earthFilterOn: this.earthFilterOn,
        maserFilterOn: this.maserFilterOn,
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        player: {
          reticleFreq: Number(this.reticleFreq.toFixed(4)),
          zoom: this.zoom,
          lockedSignalId: locked ? locked.id : null
        }
      };
    }
  };

  // src/ui.ts
  var ObservatoryUI = class {
    sim;
    audio;
    waterfall;
    onSaveRequest;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    btnStartSkip = document.getElementById("btn-start-skip");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    hudSectorLabel = document.getElementById("hud-sector-label");
    hudTargetVal = document.getElementById("hud-target-val");
    hudRankLabel = document.getElementById("hud-rank-label");
    hudRepVal = document.getElementById("hud-rep-val");
    hudLivesPips = document.getElementById("hud-lives-pips");
    hudSnrVal = document.getElementById("hud-snr-val");
    hudSnrBar = document.getElementById("hud-snr-bar");
    inspFreq = document.getElementById("insp-freq");
    inspStatus = document.getElementById("insp-status");
    inspBw = document.getElementById("insp-bw");
    inspDrift = document.getElementById("insp-drift");
    btnMultibeam = document.getElementById("btn-multibeam");
    freqSlider = document.getElementById("freq-slider");
    zoomBtns = Array.from(document.querySelectorAll(".zoom-btn"));
    btnEarthFilter = document.getElementById("btn-earth-filter");
    btnMaserFilter = document.getElementById("btn-maser-filter");
    btnAveraging = document.getElementById("btn-averaging");
    badgeEarth = document.getElementById("badge-earth");
    badgeMaser = document.getElementById("badge-maser");
    badgeAvg = document.getElementById("badge-avg");
    btnClassEarth = document.getElementById("btn-class-earth");
    btnClassNatural = document.getElementById("btn-class-natural");
    btnClassTechno = document.getElementById("btn-class-techno");
    feedbackToast = document.getElementById("feedback-toast");
    toastTimer = 0;
    tutorialDock = document.getElementById("tutorial-dock");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutHint = document.getElementById("tut-hint");
    btnTutSkip = document.getElementById("btn-tut-skip");
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptSummary = document.getElementById("concept-summary");
    conceptTip = document.getElementById("concept-tip");
    btnConceptOk = document.getElementById("btn-concept-ok");
    btnConceptGlossary = document.getElementById("btn-concept-glossary");
    activeConceptGlossaryId;
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    summaryModal = document.getElementById("summary-modal");
    summaryBadge = document.getElementById("summary-badge");
    summaryTitle = document.getElementById("summary-title");
    summaryStats = document.getElementById("summary-stats");
    summaryFact = document.getElementById("summary-fact");
    btnSummaryNext = document.getElementById("btn-summary-next");
    constructor(sim, audio, waterfall, onSaveRequest) {
      this.sim = sim;
      this.audio = audio;
      this.waterfall = waterfall;
      this.onSaveRequest = onSaveRequest;
      this.buildGlossaryList();
      this.bindEvents();
      this.refreshAll();
    }
    buildGlossaryList() {
      this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
        (g) => `
      <div class="glossary-item" data-gid="${g.id}">
        <div class="g-head">
          <span class="g-term">${g.term}</span>
          <span class="g-tag" style="color:${g.color};border:1px solid ${g.color}55;">${g.shortTag}</span>
        </div>
        <div class="g-def">${g.plainDefinition}</div>
        <div class="g-meta"><strong>How to spot:</strong> ${g.howToSpot}</div>
        <div class="g-real"><strong>Real SETI:</strong> ${g.realWorldNote}</div>
      </div>
    `
      ).join("");
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startShift(false);
      });
      this.btnStartSkip.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startShift(true);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Audio: OFF" : "Audio: ON";
        this.btnMute.classList.toggle("muted", muted);
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openGlossary();
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playClick();
        this.closeGlossary();
      });
      this.glossaryModal.addEventListener("click", (e) => {
        if (e.target === this.glossaryModal) this.closeGlossary();
      });
      document.querySelectorAll(".vocab-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          this.audio.playClick();
          this.openGlossary(chip.dataset.glossary);
        });
      });
      this.freqSlider.addEventListener("input", () => {
        const norm = Number(this.freqSlider.value) / 100;
        this.sim.setReticleFreq(norm);
        if (this.sim.zoom > 1) {
          this.sim.setViewCenter(norm);
        }
        this.audio.playTune();
        this.refreshTelemetry();
      });
      this.zoomBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const z = Number(btn.dataset.zoom);
          this.sim.setZoom(z);
          this.audio.playTune();
          this.zoomBtns.forEach((b) => b.classList.toggle("active", b === btn));
        });
      });
      this.btnEarthFilter.addEventListener("click", () => {
        this.sim.toggleEarthFilter();
        this.audio.playTune();
        this.refreshAll();
      });
      this.btnMaserFilter.addEventListener("click", () => {
        this.sim.toggleMaserFilter();
        this.audio.playTune();
        this.refreshAll();
      });
      this.btnAveraging.addEventListener("click", () => {
        this.sim.toggleAveraging();
        this.audio.playAveraging();
        this.refreshAll();
      });
      this.btnMultibeam.addEventListener("click", () => {
        const res = this.sim.runMultiBeamCheck();
        if (res.ok) {
          this.audio.playBeamVerify();
        } else {
          this.audio.playClick();
          this.showToast(res.message, "warn");
        }
        this.refreshAll();
      });
      const handleClassify = (cat) => {
        this.audio.unlockAndStartBgm();
        const res = this.sim.classifySelected(cat);
        if (!res) {
          this.audio.playClick();
          return;
        }
        if (res.correct) {
          this.audio.playPublishOk();
          this.waterfall.triggerPublishFlash(cat === "technosignature" ? "#10B981" : "#38BDF8");
          if (res.rankUpTitle) {
            this.audio.playRankUp();
            this.showToast(`RANK UP! You are now a ${res.rankUpTitle}!`, "ok");
          }
        } else {
          this.audio.playPublishErr();
          this.waterfall.triggerPublishFlash("#F43F5E");
        }
        this.onSaveRequest();
        this.refreshAll();
      };
      this.btnClassEarth.addEventListener("click", () => handleClassify("earth"));
      this.btnClassNatural.addEventListener("click", () => handleClassify("natural"));
      this.btnClassTechno.addEventListener("click", () => handleClassify("technosignature"));
      this.btnTutSkip.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.tutorialActive = false;
        this.sim.tutorialCompleted = true;
        this.sim.startSector(this.sim.sectorIndex);
        this.waterfall.prewarm(this.sim, 60);
        this.refreshAll();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.playClick();
        this.conceptModal.classList.remove("open");
        this.sim.dismissPopup();
        this.refreshAll();
      });
      this.btnConceptGlossary.addEventListener("click", () => {
        this.audio.playClick();
        this.conceptModal.classList.remove("open");
        this.sim.dismissPopup();
        this.openGlossary(this.activeConceptGlossaryId);
      });
      this.btnSummaryNext.addEventListener("click", () => {
        this.audio.playClick();
        this.summaryModal.classList.remove("open");
        if (this.sim.screen === "sector_complete") {
          const nextIdx = (this.sim.sectorIndex + 1) % SECTORS.length;
          this.sim.startSector(nextIdx);
        } else {
          this.sim.startSector(this.sim.sectorIndex);
        }
        this.waterfall.clearBuffer();
        this.waterfall.prewarm(this.sim, 260);
        this.refreshAll();
      });
    }
    startShift(skipTutorial) {
      this.titleOverlay.classList.add("hidden");
      this.summaryModal.classList.remove("open");
      this.sim.startGame(skipTutorial);
      this.waterfall.clearBuffer();
      this.waterfall.prewarm(this.sim, 260);
      this.refreshAll();
    }
    showConceptPopup(popup) {
      this.activeConceptGlossaryId = popup.glossaryId;
      this.conceptBadge.textContent = popup.badge;
      this.conceptBadge.style.background = popup.badgeColor;
      this.conceptTitle.textContent = popup.title;
      this.conceptSummary.textContent = popup.summary;
      this.conceptTip.textContent = popup.tip;
      this.conceptModal.classList.add("open");
    }
    openGlossary(highlightId) {
      this.sim.paused = true;
      this.glossaryModal.classList.add("open");
      this.glossaryList.querySelectorAll(".glossary-item").forEach((el) => {
        const match = highlightId && el.getAttribute("data-gid") === highlightId;
        el.classList.toggle("highlighted", Boolean(match));
        if (match) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }
    closeGlossary() {
      this.glossaryModal.classList.remove("open");
      this.sim.paused = false;
    }
    showToast(message, tone = "info") {
      this.feedbackToast.textContent = message;
      this.feedbackToast.className = `visible ${tone}`;
      this.toastTimer = 4.2;
    }
    tickToast(dt) {
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.feedbackToast.classList.remove("visible");
        }
      }
    }
    refreshTelemetry() {
      const tel = this.sim.getTelemetry();
      this.hudSnrVal.textContent = `${tel.snrDb.toFixed(1)} dB`;
      const pct = Math.min(100, Math.max(4, tel.snrDb / 22 * 100));
      this.hudSnrBar.style.width = `${pct}%`;
      this.inspFreq.textContent = `${tel.reticleFreqMhz.toFixed(3)} MHz`;
      this.freqSlider.value = String(Math.round(this.sim.reticleFreq * 1e3) / 10);
      if (tel.lockedSignal) {
        const sig = tel.lockedSignal;
        this.inspStatus.textContent = sig.beamVerified ? sig.vanishesOffSource ? "DEEP SPACE" : "EARTH LEAK!" : "LOCKED";
        this.inspStatus.className = `v ${sig.beamVerified ? sig.vanishesOffSource ? "emerald" : "amber" : "emerald"}`;
        this.inspBw.textContent = `${tel.bandwidthHz} Hz`;
        this.inspDrift.textContent = `${tel.driftHzPerSec >= 0 ? "+" : ""}${tel.driftHzPerSec.toFixed(2)} Hz/s`;
        this.inspDrift.className = `v ${Math.abs(tel.driftHzPerSec) >= 0.4 ? "amber" : "cyan"}`;
      } else {
        this.inspStatus.textContent = "SCANNING";
        this.inspStatus.className = "v cyan";
        this.inspBw.textContent = "\u2014";
        this.inspDrift.textContent = "\u2014";
        this.inspDrift.className = "v";
      }
    }
    refreshAll() {
      const sec = this.sim.currentSector;
      const isTitle = this.sim.screen === "title";
      const appEl = document.getElementById("app");
      if (appEl) {
        const wasTitle = appEl.classList.contains("is-title");
        appEl.classList.toggle("is-title", isTitle);
        if (wasTitle && !isTitle) {
          this.waterfall.resize();
        }
      }
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudSectorLabel.textContent = `${sec.starSystem} (${sec.distanceLy})`;
      this.hudTargetVal.textContent = `${this.sim.discoveries} / ${sec.targetDiscoveries} Beacons`;
      this.hudRankLabel.textContent = this.sim.rankTitle;
      this.hudRepVal.textContent = `${this.sim.reputation} REP`;
      let pipsHtml = "";
      for (let i = 0; i < this.sim.maxLives; i++) {
        pipsHtml += `<span class="pip${i >= this.sim.lives ? " lost" : ""}"></span>`;
      }
      this.hudLivesPips.innerHTML = pipsHtml;
      this.btnEarthFilter.classList.toggle("on", this.sim.earthFilterOn);
      this.badgeEarth.textContent = this.sim.earthFilterOn ? "ON" : "OFF";
      this.btnMaserFilter.classList.toggle("on", this.sim.maserFilterOn);
      this.badgeMaser.textContent = this.sim.maserFilterOn ? "ON" : "OFF";
      this.btnAveraging.classList.toggle("on", this.sim.averagingOn);
      this.btnAveraging.classList.toggle("urgent", this.sim.stormActive && !this.sim.averagingOn);
      this.badgeAvg.textContent = this.sim.averagingOn ? "ON" : "OFF";
      if (sec.allowMultiBeam) {
        this.btnMultibeam.disabled = false;
        this.btnMultibeam.textContent = this.sim.beamCheckTimer > 0 ? "Checking OFF-SOURCE Beam..." : "Multi-Beam Check (ON/OFF Source)";
      } else {
        this.btnMultibeam.disabled = true;
        this.btnMultibeam.textContent = "Multi-Beam Check (Unlocks Sector 3)";
      }
      if (this.sim.screen === "playing" && this.sim.tutorialActive) {
        const step = TUTORIAL_STEPS[Math.min(this.sim.tutorialStep, TUTORIAL_STEPS.length - 1)];
        this.tutorialDock.classList.add("active");
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.instruction;
        this.tutHint.textContent = step.hint;
      } else {
        this.tutorialDock.classList.remove("active");
      }
      if (this.sim.screen === "sector_complete" || this.sim.screen === "gameover") {
        const cleared = this.sim.screen === "sector_complete";
        const acc = this.sim.totalClassified > 0 ? Math.round(this.sim.correctClassified / this.sim.totalClassified * 100) : 100;
        const fact = SETI_FUN_FACTS[this.sim.sectorIndex % SETI_FUN_FACTS.length];
        this.summaryBadge.textContent = cleared ? "SECTOR COMPLETE" : "SHIFT INTERRUPTED";
        this.summaryBadge.style.background = cleared ? "#10B981" : "#F43F5E";
        this.summaryTitle.textContent = cleared ? `${sec.starSystem} Survey Published!` : "Observatory Integrity Depleted";
        this.summaryStats.textContent = cleared ? `You published ${this.sim.discoveries} verified Technosignatures with ${acc}% classification accuracy! Observatory Reputation: ${this.sim.reputation} REP (${this.sim.rankTitle}).` : `Too many false positives caused the review board to pause this shift. Accuracy: ${acc}%. Tip: Look for razor-thin (< 5 Hz) slanted lines and use Signal Averaging during storms!`;
        this.summaryFact.textContent = `Real-World SETI Fact: ${fact}`;
        this.btnSummaryNext.textContent = cleared ? this.sim.sectorIndex + 1 < SECTORS.length ? `NEXT: ${SECTORS[this.sim.sectorIndex + 1].starSystem.toUpperCase()}` : "NEW DEEP-SPACE SURVEY" : "RETRY SECTOR";
        this.summaryModal.classList.add("open");
      }
      this.refreshTelemetry();
    }
  };

  // src/waterfall.ts
  var BUF_W = 420;
  var BUF_H = 260;
  var RULER_H = 32;
  var SCOPE_H = 54;
  var LEFT_AXIS_W = 42;
  var WaterfallRenderer = class {
    canvas;
    ctx;
    offCanvas;
    offCtx;
    imgData;
    rowAccum = 0;
    lastSpectrum = new Float32Array(BUF_W);
    avgSpectrum = new Float32Array(BUF_W);
    dpr = 1;
    width = 800;
    height = 500;
    noiseSeed = 918273;
    publishFlash = 0;
    publishFlashColor = "#10B981";
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.offCanvas = document.createElement("canvas");
      this.offCanvas.width = BUF_W;
      this.offCanvas.height = BUF_H;
      const offCtx = this.offCanvas.getContext("2d");
      if (!offCtx) throw new Error("Offscreen 2D context unavailable");
      this.offCtx = offCtx;
      this.imgData = this.offCtx.createImageData(BUF_W, BUF_H);
      this.clearBuffer();
    }
    clearBuffer() {
      const d = this.imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 7;
        d[i + 1] = 13;
        d[i + 2] = 26;
        d[i + 3] = 255;
      }
      this.offCtx.putImageData(this.imgData, 0, 0);
    }
    triggerPublishFlash(color) {
      this.publishFlash = 1;
      this.publishFlashColor = color;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.floor(rect.width);
      this.height = Math.floor(rect.height);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    /** Converts a canvas-local client X coordinate to normalized frequency [0, 1] */
    clientXToNormFreq(clientX, sim) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const plotLeft = LEFT_AXIS_W;
      const plotWidth = Math.max(1, this.width - plotLeft);
      const t = (x - plotLeft) / plotWidth;
      if (t < -0.02 || t > 1.02) return null;
      const clampedT = Math.max(0, Math.min(1, t));
      const { min, max } = sim.getViewBounds();
      return min + clampedT * (max - min);
    }
    fastRand() {
      this.noiseSeed = this.noiseSeed * 1664525 + 1013904223 >>> 0;
      return this.noiseSeed / 4294967296;
    }
    pushSpectrogramRow(sim) {
      const d = this.imgData.data;
      const rowBytes = BUF_W * 4;
      d.copyWithin(rowBytes, 0, d.length - rowBytes);
      const { min, max } = sim.getViewBounds();
      const span = max - min;
      const noiseFloor = sim.getEffectiveNoiseFloor();
      const storm = sim.stormIntensity;
      const avgAlpha = sim.averagingOn ? 0.22 : 0.72;
      for (let x = 0; x < BUF_W; x++) {
        const f = min + x / (BUF_W - 1) * span;
        const rawNoise = this.fastRand() * noiseFloor * 0.92;
        let energy = rawNoise;
        let sigTint = storm > 0.35 && !sim.averagingOn ? "storm" : "amber";
        let dominantSignalEnergy = 0;
        for (const sig of sim.signals) {
          if (sig.classified) continue;
          const dist = Math.abs(f - sig.currentFreq);
          const halfBw = sig.bandwidth * 0.55;
          if (dist > halfBw * 3.2) continue;
          const power = sim.getEffectiveSignalPower(sig);
          if (power <= 0.01) continue;
          const gaussian = Math.exp(-(dist * dist / Math.max(8e-7, 2 * halfBw * halfBw)));
          const contrib = power * gaussian;
          if (contrib > dominantSignalEnergy) {
            dominantSignalEnergy = contrib;
            if (sig.subtype === "pulsar" || sig.subtype === "hydroxyl_maser") {
              sigTint = "purple";
            } else if (sig.category === "earth" && sim.earthFilterOn) {
              sigTint = "cyan";
            } else {
              sigTint = "amber";
            }
          }
          energy += contrib;
        }
        const prev = this.avgSpectrum[x];
        const smoothed = prev + (energy - prev) * avgAlpha;
        this.avgSpectrum[x] = smoothed;
        this.lastSpectrum[x] = Math.min(1.25, smoothed);
        const v = Math.min(1, Math.max(0, smoothed));
        let r = 7;
        let g = 13;
        let b = 26;
        if (sigTint === "storm" && dominantSignalEnergy < 0.22) {
          r = Math.min(255, Math.floor(14 + v * 235));
          g = Math.min(255, Math.floor(14 + v * 68));
          b = Math.min(255, Math.floor(38 + v * 155));
        } else if (sigTint === "purple" && dominantSignalEnergy > 0.16) {
          r = Math.min(255, Math.floor(16 + v * 195));
          g = Math.min(255, Math.floor(18 + v * 100));
          b = Math.min(255, Math.floor(42 + v * 215));
        } else if (sigTint === "cyan" && dominantSignalEnergy > 0.12) {
          r = Math.min(255, Math.floor(10 + v * 58));
          g = Math.min(255, Math.floor(24 + v * 175));
          b = Math.min(255, Math.floor(46 + v * 205));
        } else {
          if (v < 0.28) {
            const k = v / 0.28;
            r = Math.floor(7 + k * 34);
            g = Math.floor(13 + k * 28);
            b = Math.floor(26 + k * 24);
          } else if (v < 0.72) {
            const k = (v - 0.28) / 0.44;
            r = Math.floor(41 + k * 214);
            g = Math.floor(41 + k * 135);
            b = Math.floor(50 - k * 42);
          } else {
            const k = (v - 0.72) / 0.28;
            r = 255;
            g = Math.floor(176 + k * 70);
            b = Math.floor(8 + k * 182);
          }
        }
        const idx = x * 4;
        d[idx] = r;
        d[idx + 1] = g;
        d[idx + 2] = b;
        d[idx + 3] = 255;
      }
      this.offCtx.putImageData(this.imgData, 0, 0);
    }
    prewarm(sim, rows = 90) {
      for (let i = 0; i < rows; i++) {
        sim.step(1 / 60);
        this.pushSpectrogramRow(sim);
      }
    }
    render(sim, dt) {
      if (this.width < 10 || this.height < 10) this.resize();
      if (this.publishFlash > 0) {
        this.publishFlash = Math.max(0, this.publishFlash - dt * 2.4);
      }
      if (!sim.paused && !sim.activePopup) {
        const rowsPerSec = sim.averagingOn ? 24 : 46;
        this.rowAccum += Math.min(0.1, dt) * rowsPerSec;
        const steps = Math.min(4, Math.floor(this.rowAccum));
        this.rowAccum -= steps;
        for (let i = 0; i < steps; i++) {
          this.pushSpectrogramRow(sim);
        }
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const w = this.width;
      const h = this.height;
      const plotLeft = LEFT_AXIS_W;
      const plotTop = RULER_H;
      const plotW = Math.max(10, w - plotLeft);
      const plotH = Math.max(10, h - plotTop - SCOPE_H);
      ctx.fillStyle = "#070D1A";
      ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.offCanvas, plotLeft, plotTop, plotW, plotH);
      const { min, max } = sim.getViewBounds();
      const freqToX = (f) => plotLeft + (f - min) / (max - min) * plotW;
      for (const [a, b] of EARTH_RFI_BANDS) {
        const x1 = Math.max(plotLeft, freqToX(a));
        const x2 = Math.min(w, freqToX(b));
        if (x2 > x1) {
          ctx.fillStyle = sim.earthFilterOn ? "rgba(56, 189, 248, 0.14)" : "rgba(56, 189, 248, 0.045)";
          ctx.fillRect(x1, plotTop, x2 - x1, plotH);
          ctx.fillStyle = "rgba(56, 189, 248, 0.72)";
          ctx.fillRect(x1, plotTop, x2 - x1, 2);
        }
      }
      if (sim.currentSector.allowMasers || sim.screen === "title") {
        for (const [a, b] of HYDROXYL_MASER_BANDS) {
          const x1 = Math.max(plotLeft, freqToX(a));
          const x2 = Math.min(w, freqToX(b));
          if (x2 > x1) {
            ctx.fillStyle = sim.maserFilterOn ? "rgba(168, 85, 247, 0.14)" : "rgba(168, 85, 247, 0.05)";
            ctx.fillRect(x1, plotTop, x2 - x1, plotH);
            ctx.fillStyle = "rgba(168, 85, 247, 0.72)";
            ctx.fillRect(x1, plotTop, x2 - x1, 2);
          }
        }
      }
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      const vCols = 8;
      for (let i = 0; i <= vCols; i++) {
        const gx = Math.round(plotLeft + i / vCols * plotW) + 0.5;
        ctx.beginPath();
        ctx.moveTo(gx, plotTop);
        ctx.lineTo(gx, plotTop + plotH);
        ctx.stroke();
      }
      const hRows = 6;
      for (let j = 0; j <= hRows; j++) {
        const gy = Math.round(plotTop + j / hRows * plotH) + 0.5;
        ctx.beginPath();
        ctx.moveTo(plotLeft, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      if (sim.screen === "playing" && sim.tutorialActive) {
        const desiredTag = sim.tutorialStep <= 1 ? "earth_demo" : "techno_demo";
        const demoSig = sim.signals.find((s) => !s.classified && s.tutorialTag === desiredTag);
        if (demoSig && demoSig.currentFreq >= min && demoSig.currentFreq <= max) {
          const sx = freqToX(demoSig.currentFreq);
          const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 7e-3);
          const color = desiredTag === "earth_demo" ? "#38BDF8" : "#10B981";
          ctx.save();
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.45 + pulse * 0.5;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(sx, plotTop + 44, 18 + pulse * 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '700 11px "Chakra Petch", sans-serif';
          ctx.fillStyle = color;
          ctx.textAlign = "center";
          ctx.fillText(desiredTag === "earth_demo" ? "CLICK EARTH LINE" : "CLICK SLANTED LINE", sx, plotTop + 76);
          ctx.restore();
        }
      }
      ctx.fillStyle = "#0A1326";
      ctx.fillRect(0, 0, w, plotTop);
      ctx.strokeStyle = "rgba(255, 176, 0, 0.28)";
      ctx.beginPath();
      ctx.moveTo(0, plotTop - 0.5);
      ctx.lineTo(w, plotTop - 0.5);
      ctx.stroke();
      ctx.font = '11px "Space Mono", monospace';
      ctx.fillStyle = "#94A3B8";
      ctx.textAlign = "center";
      const tickCount = w < 520 ? 4 : 8;
      for (let i = 0; i <= tickCount; i++) {
        const t = i / tickCount;
        const gx = plotLeft + t * plotW;
        const fNorm = min + t * (max - min);
        const mhz = sim.normToMhz(fNorm);
        ctx.strokeStyle = "rgba(255, 176, 0, 0.45)";
        ctx.beginPath();
        ctx.moveTo(gx, plotTop - 6);
        ctx.lineTo(gx, plotTop);
        ctx.stroke();
        if (i > 0 && i < tickCount) {
          ctx.fillText(`${mhz.toFixed(3)}`, gx, 18);
        }
      }
      ctx.textAlign = "left";
      ctx.fillStyle = "#FFB000";
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillText("MHz", 8, 19);
      ctx.fillStyle = "#0A1326";
      ctx.fillRect(0, plotTop, plotLeft, plotH + SCOPE_H);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.beginPath();
      ctx.moveTo(plotLeft - 0.5, plotTop);
      ctx.lineTo(plotLeft - 0.5, h);
      ctx.stroke();
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillStyle = "#64748B";
      ctx.textAlign = "right";
      const totalWindowSec = sim.averagingOn ? 11 : 6;
      for (let j = 0; j <= 4; j++) {
        const gy = plotTop + j / 4 * (plotH - 16) + 12;
        const secLabel = j === 0 ? "NOW" : `-${Math.round(j / 4 * totalWindowSec)}s`;
        ctx.fillText(secLabel, plotLeft - 6, gy);
      }
      if (sim.screen === "playing") {
        const rx = freqToX(sim.reticleFreq);
        const locked = sim.getLockedSignal();
        const reticleColor = locked ? locked.category === "technosignature" && locked.beamVerified ? "#10B981" : "#FFB000" : "#38BDF8";
        if (rx >= plotLeft && rx <= w) {
          ctx.fillStyle = locked ? "rgba(255, 176, 0, 0.12)" : "rgba(56, 189, 248, 0.08)";
          const bwPx = locked ? Math.max(10, Math.min(48, locked.bandwidth / (max - min) * plotW)) : 12;
          ctx.fillRect(rx - bwPx / 2, plotTop, bwPx, plotH);
          ctx.strokeStyle = reticleColor;
          ctx.lineWidth = locked ? 2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(rx, plotTop);
          ctx.lineTo(rx, plotTop + plotH);
          ctx.stroke();
          ctx.fillStyle = reticleColor;
          ctx.beginPath();
          ctx.moveTo(rx, plotTop + 8);
          ctx.lineTo(rx - 6, plotTop);
          ctx.lineTo(rx + 6, plotTop);
          ctx.closePath();
          ctx.fill();
          const label = locked ? `LOCKED \u2022 ${sim.normToMhz(locked.currentFreq).toFixed(3)} MHz` : `${sim.normToMhz(sim.reticleFreq).toFixed(3)} MHz`;
          ctx.font = '700 11px "Space Mono", monospace';
          const textW = ctx.measureText(label).width;
          const pillW = textW + 16;
          const pillX = Math.max(plotLeft + 6, Math.min(w - pillW - 6, rx - pillW / 2));
          const pillY = plotTop + 12;
          ctx.fillStyle = "rgba(7, 13, 26, 0.88)";
          ctx.strokeStyle = reticleColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(pillX, pillY, pillW, 22, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = locked ? "#FFC857" : "#E2E8F0";
          ctx.textAlign = "left";
          ctx.fillText(label, pillX + 8, pillY + 15);
        }
      }
      if (sim.beamCheckTimer > 0) {
        ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
        ctx.fillRect(plotLeft, plotTop, plotW, plotH);
        ctx.fillStyle = "rgba(7, 13, 26, 0.88)";
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 1.5;
        const bw = Math.min(310, plotW - 24);
        const bx = plotLeft + (plotW - bw) / 2;
        const by = plotTop + plotH - 42;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, 30, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#10B981";
        ctx.font = '700 12px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("MULTI-BEAM CHECK: POINTING OFF-SOURCE...", bx + bw / 2, by + 19);
      }
      if (sim.screen === "playing" && sim.stormIntensity > 0.25) {
        const warnText = sim.averagingOn ? "SOLAR STORM \u2014 AVERAGING ACTIVE" : "SOLAR STATIC STORM! ENABLE AVERAGING";
        ctx.font = '700 12px "Chakra Petch", sans-serif';
        const tw = ctx.measureText(warnText).width + 24;
        const bx = plotLeft + plotW - tw - 12;
        const by = plotTop + 12;
        ctx.fillStyle = sim.averagingOn ? "rgba(16, 185, 129, 0.22)" : "rgba(244, 63, 94, 0.28)";
        ctx.strokeStyle = sim.averagingOn ? "#10B981" : "#F43F5E";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = sim.averagingOn ? "#A7F3D0" : "#FDA4AF";
        ctx.textAlign = "center";
        ctx.fillText(warnText, bx + tw / 2, by + 16);
      }
      if (this.publishFlash > 0) {
        ctx.save();
        ctx.strokeStyle = this.publishFlashColor;
        ctx.globalAlpha = this.publishFlash * 0.7;
        ctx.lineWidth = 4;
        ctx.strokeRect(plotLeft + 2, plotTop + 2, plotW - 4, plotH - 4);
        ctx.restore();
      }
      const scopeTop = plotTop + plotH;
      ctx.fillStyle = "#091122";
      ctx.fillRect(plotLeft, scopeTop, plotW, SCOPE_H);
      ctx.strokeStyle = "rgba(255, 176, 0, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(plotLeft, scopeTop + 0.5);
      ctx.lineTo(w, scopeTop + 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(plotLeft, scopeTop + SCOPE_H - 4);
      for (let x = 0; x < BUF_W; x++) {
        const px = plotLeft + x / (BUF_W - 1) * plotW;
        const amp = Math.min(1, this.lastSpectrum[x]);
        const py = scopeTop + SCOPE_H - 6 - amp * (SCOPE_H - 14);
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "#FFB000";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.lineTo(w, scopeTop + SCOPE_H - 4);
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 176, 0, 0.14)";
      ctx.fill();
      if (sim.screen === "playing") {
        const rx = freqToX(sim.reticleFreq);
        if (rx >= plotLeft && rx <= w) {
          ctx.strokeStyle = "rgba(255, 200, 87, 0.75)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(rx, scopeTop);
          ctx.lineTo(rx, scopeTop + SCOPE_H);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "#64748B";
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText("LIVE", plotLeft - 6, scopeTop + 24);
      ctx.fillText("FFT", plotLeft - 6, scopeTop + 37);
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "signal_in_the_static_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestReputation: 0,
    highestSector: 0,
    totalPublished: 0,
    tutorialCompleted: false,
    seenPopups: []
  };
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const canvas = document.getElementById("waterfall-canvas");
    const audio = new ObservatoryAudio();
    void audio.preload();
    const waterfall = new WaterfallRenderer(canvas);
    let ui = null;
    let lastLockedId = null;
    const sim = new SetiSimulation({
      onConceptPopup: (popup) => {
        audio.playLock();
        ui?.showConceptPopup(popup);
      },
      onStormStart: () => {
        audio.playStormAlert();
        ui?.showToast("Solar Static Storm detected! Enable Signal Averaging to clear static.", "warn");
      },
      onTutorialAdvance: () => {
        audio.playLock();
      },
      onSignalLocked: (sig) => {
        if (sig.id !== lastLockedId) {
          lastLockedId = sig.id;
          audio.playLock();
        }
      },
      onFeedback: (msg, tone) => {
        ui?.showToast(msg, tone);
      },
      onStateChange: () => {
        ui?.refreshAll();
      }
    });
    try {
      const saved = await loadState(SAVE_KEY, DEFAULT_SAVE);
      sim.hydrateSave(saved);
    } catch {
    }
    const persistNow = () => {
      void saveState(SAVE_KEY, sim.exportSave());
    };
    registerAutoSave(() => sim.exportSave(), { intervalMs: 12e3, key: SAVE_KEY });
    ui = new ObservatoryUI(sim, audio, waterfall, persistNow);
    const handleResize = () => waterfall.resize();
    window.addEventListener("resize", handleResize);
    waterfall.resize();
    waterfall.prewarm(sim, 95);
    let dragging = false;
    const tuneFromPointer = (clientX) => {
      if (sim.screen !== "playing") return;
      const norm = waterfall.clientXToNormFreq(clientX, sim);
      if (norm !== null) {
        sim.setReticleFreq(norm);
        ui?.refreshTelemetry();
      }
    };
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndStartBgm();
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
      tuneFromPointer(e.clientX);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      tuneFromPointer(e.clientX);
    });
    canvas.addEventListener("pointerup", (e) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    });
    canvas.addEventListener("pointercancel", () => {
      dragging = false;
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing" || sim.activePopup) return;
      if (e.key === "ArrowLeft") {
        sim.setReticleFreq(sim.reticleFreq - 0.015 / sim.zoom);
        audio.playTune();
        ui?.refreshTelemetry();
      } else if (e.key === "ArrowRight") {
        sim.setReticleFreq(sim.reticleFreq + 0.015 / sim.zoom);
        audio.playTune();
        ui?.refreshTelemetry();
      } else if (e.key.toLowerCase() === "a") {
        sim.toggleAveraging();
        audio.playAveraging();
        ui?.refreshAll();
      } else if (e.key.toLowerCase() === "e") {
        sim.toggleEarthFilter();
        audio.playTune();
        ui?.refreshAll();
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
      } else if (e.key === "1") {
        document.getElementById("btn-class-earth")?.click();
      } else if (e.key === "2") {
        document.getElementById("btn-class-natural")?.click();
      } else if (e.key === "3") {
        document.getElementById("btn-class-techno")?.click();
      }
    });
    const gameHandle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
          waterfall.render(sim, dt);
          ui?.tickToast(dt);
        }
        ui?.refreshAll();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame(skipTutorial = false) {
        ui?.startShift(skipTutorial);
      },
      selectSignalAt(normFreq) {
        sim.setReticleFreq(normFreq);
        ui?.refreshTelemetry();
      },
      classifySelected(category) {
        const res = sim.classifySelected(category);
        ui?.refreshAll();
        return res;
      }
    };
    window.game = gameHandle;
    let lastTime = performance.now();
    let hudAccum = 0;
    const frame = (now) => {
      const dt = Math.min(0.08, Math.max(1e-3, (now - lastTime) / 1e3));
      lastTime = now;
      sim.step(dt);
      waterfall.render(sim, dt);
      ui?.tickToast(dt);
      hudAccum += dt;
      if (hudAccum >= 0.12) {
        hudAccum = 0;
        ui?.refreshTelemetry();
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL3dhdGVyZmFsbC50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9vYnNlcnZhdG9yeV9iZ20ubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHR1bmU6ICdhc3NldHMvYXVkaW8vc2Z4X3R1bmUud2F2JyxcbiAgbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfbG9jay53YXYnLFxuICBwdWJsaXNoX29rOiAnYXNzZXRzL2F1ZGlvL3NmeF9wdWJsaXNoX29rLndhdicsXG4gIHB1Ymxpc2hfZXJyOiAnYXNzZXRzL2F1ZGlvL3NmeF9wdWJsaXNoX2Vyci53YXYnLFxuICBzdG9ybV9hbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rvcm1fYWxlcnQud2F2JyxcbiAgYXZlcmFnaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9hdmVyYWdpbmcud2F2JyxcbiAgYmVhbV92ZXJpZnk6ICdhc3NldHMvYXVkaW8vc2Z4X2JlYW1fdmVyaWZ5LndhdicsXG4gIHJhbmtfdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3JhbmtfdXAud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzaWduYWxfaW5fdGhlX3N0YXRpY19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzL29mZmxpbmUgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyB1bmxvY2sgZXJyb3JzIGluIGF1dG9tYXRlZCBicm93c2Vyc1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0KSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41LCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiA0MCB9KTtcbiAgfVxuXG4gIHBsYXlUdW5lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndHVuZScsIHsgdm9sdW1lOiAwLjM4LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiA3MCB9KTtcbiAgfVxuXG4gIHBsYXlMb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbG9jaycsIHsgdm9sdW1lOiAwLjU1LCBtaW5HYXBNczogMTIwIH0pO1xuICB9XG5cbiAgcGxheVB1Ymxpc2hPaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3B1Ymxpc2hfb2snLCB7IHZvbHVtZTogMC43IH0pO1xuICB9XG5cbiAgcGxheVB1Ymxpc2hFcnIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwdWJsaXNoX2VycicsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICB9XG5cbiAgcGxheVN0b3JtQWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdG9ybV9hbGVydCcsIHsgdm9sdW1lOiAwLjYgfSk7XG4gIH1cblxuICBwbGF5QXZlcmFnaW5nKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYXZlcmFnaW5nJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gIH1cblxuICBwbGF5QmVhbVZlcmlmeSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JlYW1fdmVyaWZ5JywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgfVxuXG4gIHBsYXlSYW5rVXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyYW5rX3VwJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRQb3B1cCwgR2xvc3NhcnlUZXJtLCBTZWN0b3JEZWYsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUkFOS1MgPSBbXG4gIHsgbWluUmVwOiAwLCB0aXRsZTogJ0p1bmlvciBMaXN0ZW5lcicgfSxcbiAgeyBtaW5SZXA6IDIwMCwgdGl0bGU6ICdSYWRpbyBBbmFseXN0JyB9LFxuICB7IG1pblJlcDogNTAwLCB0aXRsZTogJ1NwZWN0cm9ncmFtIFNwZWNpYWxpc3QnIH0sXG4gIHsgbWluUmVwOiA5MDAsIHRpdGxlOiAnU2VuaW9yIEFzdHJvYmlvbG9naXN0JyB9LFxuICB7IG1pblJlcDogMTQwMCwgdGl0bGU6ICdDaGllZiBTRVRJIERpcmVjdG9yJyB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFJhbmtGb3JSZXB1dGF0aW9uKHJlcDogbnVtYmVyKTogc3RyaW5nIHtcbiAgbGV0IHRpdGxlID0gUkFOS1NbMF0udGl0bGU7XG4gIGZvciAoY29uc3QgciBvZiBSQU5LUykge1xuICAgIGlmIChyZXAgPj0gci5taW5SZXApIHRpdGxlID0gci50aXRsZTtcbiAgfVxuICByZXR1cm4gdGl0bGU7XG59XG5cbi8qKiBOb3JtYWxpemVkIGZyZXF1ZW5jeSBpbnRlcnZhbHMgW3N0YXJ0LCBlbmRdIGZvciBFYXJ0aCBSRkkgJiBIeWRyb3h5bCBNYXNlciBiYW5kcyAqL1xuZXhwb3J0IGNvbnN0IEVBUlRIX1JGSV9CQU5EUzogUmVhZG9ubHlBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgWzAuMDgsIDAuMjBdLFxuICBbMC43NCwgMC44Nl0sXG5dO1xuXG5leHBvcnQgY29uc3QgSFlEUk9YWUxfTUFTRVJfQkFORFM6IFJlYWRvbmx5QXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIFswLjQ0LCAwLjU2XSxcbl07XG5cbmV4cG9ydCBjb25zdCBTRUNUT1JTOiBTZWN0b3JEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdTZWN0b3IgMTogUHJveGltYSBUcmFpbmluZyBBcnJheScsXG4gICAgc3RhclN5c3RlbTogJ1Byb3hpbWEgQ2VudGF1cmknLFxuICAgIGRpc3RhbmNlTHk6ICc0LjIgbHknLFxuICAgIGJhc2VNaHo6IDE0MjAuMCxcbiAgICBzcGFuS2h6OiA1MDAsXG4gICAgZGVzY3JpcHRpb246ICdDYWxtIG5lYXJieSByZWQgZHdhcmYgc2VjdG9yLiBMZWFybiB0byBzZXBhcmF0ZSB2ZXJ0aWNhbCBFYXJ0aCBpbnRlcmZlcmVuY2UgZnJvbSBzbGFudGVkIG5hcnJvd2JhbmQgYmVhY29ucy4nLFxuICAgIHRhcmdldERpc2NvdmVyaWVzOiAzLFxuICAgIG1heEFjdGl2ZVNpZ25hbHM6IDMsXG4gICAgYmFzZU5vaXNlOiAwLjE2LFxuICAgIHN0b3JtSW50ZXJ2YWxTZWM6IDAsXG4gICAgc3Rvcm1EdXJhdGlvblNlYzogMCxcbiAgICBhbGxvd1B1bHNhcnM6IGZhbHNlLFxuICAgIGFsbG93TWFzZXJzOiBmYWxzZSxcbiAgICBhbGxvd1N0b3JtczogZmFsc2UsXG4gICAgYWxsb3dNdWx0aUJlYW06IGZhbHNlLFxuICAgIG1pblJlcHV0YXRpb246IDAsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnU2VjdG9yIDI6IFRhdSBDZXRpIFF1aWV0IFpvbmUnLFxuICAgIHN0YXJTeXN0ZW06ICdUYXUgQ2V0aScsXG4gICAgZGlzdGFuY2VMeTogJzExLjkgbHknLFxuICAgIGJhc2VNaHo6IDE0MjAuNSxcbiAgICBzcGFuS2h6OiA1MDAsXG4gICAgZGVzY3JpcHRpb246ICdTdW4tbGlrZSBzdGFyIHdpdGggbmF0dXJhbCBjb3NtaWMgUHVsc2FycyBhbmQgSHlkcm94eWwgTWFzZXJzIGVudGVyaW5nIHRoZSBiYW5kLicsXG4gICAgdGFyZ2V0RGlzY292ZXJpZXM6IDQsXG4gICAgbWF4QWN0aXZlU2lnbmFsczogNCxcbiAgICBiYXNlTm9pc2U6IDAuMjIsXG4gICAgc3Rvcm1JbnRlcnZhbFNlYzogMjgsXG4gICAgc3Rvcm1EdXJhdGlvblNlYzogMTIsXG4gICAgYWxsb3dQdWxzYXJzOiB0cnVlLFxuICAgIGFsbG93TWFzZXJzOiB0cnVlLFxuICAgIGFsbG93U3Rvcm1zOiB0cnVlLFxuICAgIGFsbG93TXVsdGlCZWFtOiBmYWxzZSxcbiAgICBtaW5SZXB1dGF0aW9uOiAxNTAsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnU2VjdG9yIDM6IFRSQVBQSVNULTEgTXVsdGktV29ybGQnLFxuICAgIHN0YXJTeXN0ZW06ICdUUkFQUElTVC0xJyxcbiAgICBkaXN0YW5jZUx5OiAnNDAuNyBseScsXG4gICAgYmFzZU1oejogMTQyMS4wLFxuICAgIHNwYW5LaHo6IDUwMCxcbiAgICBkZXNjcmlwdGlvbjogJ1NldmVuIEVhcnRoLXNpemVkIHBsYW5ldHMhIEJld2FyZSBvZiBzbmVha3kgZHJpZnRpbmcgc2F0ZWxsaXRlc1x1MjAxNHVzZSBNdWx0aS1CZWFtIFZlcmlmaWNhdGlvbiB0byBjaGVjayBvZmYtdGFyZ2V0LicsXG4gICAgdGFyZ2V0RGlzY292ZXJpZXM6IDQsXG4gICAgbWF4QWN0aXZlU2lnbmFsczogNSxcbiAgICBiYXNlTm9pc2U6IDAuMjcsXG4gICAgc3Rvcm1JbnRlcnZhbFNlYzogMjQsXG4gICAgc3Rvcm1EdXJhdGlvblNlYzogMTMsXG4gICAgYWxsb3dQdWxzYXJzOiB0cnVlLFxuICAgIGFsbG93TWFzZXJzOiB0cnVlLFxuICAgIGFsbG93U3Rvcm1zOiB0cnVlLFxuICAgIGFsbG93TXVsdGlCZWFtOiB0cnVlLFxuICAgIG1pblJlcHV0YXRpb246IDQwMCxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdTZWN0b3IgNDogS2VwbGVyLTE4NiBEZWVwIFdhdGVyIEhvbGUnLFxuICAgIHN0YXJTeXN0ZW06ICdLZXBsZXItMTg2JyxcbiAgICBkaXN0YW5jZUx5OiAnNTgyIGx5JyxcbiAgICBiYXNlTWh6OiAxNDIxLjUsXG4gICAgc3BhbktoejogNTAwLFxuICAgIGRlc2NyaXB0aW9uOiAnRmFpbnRlciBkZWVwLXNwYWNlIHRlY2hub3NpZ25hdHVyZXMgYnVyaWVkIGluIGZyZXF1ZW50IHNvbGFyIHN0b3JtcyBhbmQgY3Jvd2RlZCBtYXNlciBjbG91ZHMuJyxcbiAgICB0YXJnZXREaXNjb3ZlcmllczogNSxcbiAgICBtYXhBY3RpdmVTaWduYWxzOiA1LFxuICAgIGJhc2VOb2lzZTogMC4zMixcbiAgICBzdG9ybUludGVydmFsU2VjOiAyMCxcbiAgICBzdG9ybUR1cmF0aW9uU2VjOiAxNCxcbiAgICBhbGxvd1B1bHNhcnM6IHRydWUsXG4gICAgYWxsb3dNYXNlcnM6IHRydWUsXG4gICAgYWxsb3dTdG9ybXM6IHRydWUsXG4gICAgYWxsb3dNdWx0aUJlYW06IHRydWUsXG4gICAgbWluUmVwdXRhdGlvbjogNzUwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDQ6IFJlYWRpbmcgdGhlIFdhdGVyZmFsbCcsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnV2VsY29tZSwgQW5hbHlzdCEgVGhpcyBzY3JvbGxpbmcgc2NyZWVuIGlzIGEgU3BlY3Ryb2dyYW0gKHdhdGVyZmFsbCkuIEZyZXF1ZW5jeSBydW5zIGxlZnQtdG8tcmlnaHQsIGFuZCB0aW1lIGZsb3dzIGRvd253YXJkLiBDbGljayBvciBkcmFnIGFueXdoZXJlIG9uIHRoZSB3YXRlcmZhbGwgdG8gbW92ZSB5b3VyIGFtYmVyIExvY2stT24gUmV0aWNsZS4nLFxuICAgIGhpbnQ6ICdDbGljayBvbiB0aGUgYnJpZ2h0IHN0cmFpZ2h0IHZlcnRpY2FsIGxpbmUgaW4gdGhlIGJsdWUtbWFya2VkIEVhcnRoIGJhbmQgdG8gaW5zcGVjdCBpdC4nLFxuICAgIHRhcmdldENvbnRyb2w6ICd3YXRlcmZhbGwnLFxuICB9LFxuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdTdGVwIDIgb2YgNDogRmlsdGVyaW5nIEVhcnRoIEludGVyZmVyZW5jZScsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnTm90aWNlIGhvdyB0aGF0IHNpZ25hbCBnb2VzIHN0cmFpZ2h0IGRvd24gd2l0aCAwLjAwIEh6L3MgRG9wcGxlciBEcmlmdD8gRWFydGggY2VsbCB0b3dlcnMgYW5kIHNhdGVsbGl0ZXMgbW92ZSB3aXRoIHVzLCBzbyB0aGV5IGRyYXcgdmVydGljYWwgbGluZXMhIFR1cm4gT04gdGhlIEVhcnRoIFJGSSBGaWx0ZXIgb3IgY2xhc3NpZnkgaXQgYXMgRWFydGggUkZJLicsXG4gICAgaGludDogJ0NsaWNrIFwiRWFydGggUkZJXCIgaW4gdGhlIENsYXNzaWZ5ICYgUHVibGlzaCBkZWNrIChvciB0b2dnbGUgRWFydGggUkZJIEZpbHRlcikuJyxcbiAgICB0YXJnZXRDb250cm9sOiAnY2xhc3NpZnktZWFydGgnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdTdGVwIDMgb2YgNDogU3BvdHRpbmcgYSBEb3BwbGVyLURyaWZ0aW5nIEJlYWNvbicsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnTm93IGxvb2sgZm9yIGEgcmF6b3ItdGhpbiBnbG93aW5nIGFtYmVyIGxpbmUgdGhhdCBTTEFOVFMgZGlhZ29uYWxseSBhcyBpdCBzY3JvbGxzIGRvd24hIFRoYXQgc2xhbnQgaXMgRG9wcGxlciBEcmlmdFx1MjAxNGNhdXNlZCBieSBhIGRpc3RhbnQgcGxhbmV0IHNwaW5uaW5nIGFzIGl0IHRyYW5zbWl0cy4nLFxuICAgIGhpbnQ6ICdDbGljayB0aGUgc2xhbnRlZCBuYXJyb3diYW5kIGxpbmUgb24gdGhlIHdhdGVyZmFsbCB0byBsb2NrIG9udG8gaXQuJyxcbiAgICB0YXJnZXRDb250cm9sOiAnd2F0ZXJmYWxsJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnU3RlcCA0IG9mIDQ6IFB1Ymxpc2ggWW91ciBEaXNjb3ZlcnkhJyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdMb2NrZWQgb24hIENoZWNrIHRoZSByZWFkb3V0OiB0aW55IEJhbmR3aWR0aCAoPCA1IEh6KSBhbmQgc3RlYWR5IG5vbi16ZXJvIERvcHBsZXIgRHJpZnQuIFRoYXQgbWF0Y2hlcyBhbiBhcnRpZmljaWFsIFRlY2hub3NpZ25hdHVyZSEgQ2xpY2sgXCJUZWNobm9zaWduYXR1cmVcIiB0byBwdWJsaXNoIGFuZCBlYXJuIE9ic2VydmF0b3J5IFJlcHV0YXRpb24uJyxcbiAgICBoaW50OiAnQ2xpY2sgXCJUZWNobm9zaWduYXR1cmVcIiB0byBjb21wbGV0ZSB5b3VyIHRyYWluaW5nIScsXG4gICAgdGFyZ2V0Q29udHJvbDogJ2NsYXNzaWZ5LXRlY2hubycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRQb3B1cD4gPSB7XG4gIHB1bHNhcjoge1xuICAgIGlkOiAncHVsc2FyJyxcbiAgICB0aXRsZTogJ05ldyBQaGVub21lbm9uOiBDb3NtaWMgUHVsc2FyIScsXG4gICAgYmFkZ2U6ICdOQVRVUkFMIENPU01JQycsXG4gICAgYmFkZ2VDb2xvcjogJyNBODU1RjcnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBQdWxzYXIgaXMgYSByYXBpZGx5IHNwaW5uaW5nIGRlYWQgc3RhciAobmV1dHJvbiBzdGFyKSB0aGF0IHN3ZWVwcyBhIGxpZ2h0aG91c2UgYmVhbSBvZiByYWRpbyB3YXZlcyBhY3Jvc3Mgc3BhY2UuIEJlY2F1c2UgaXQgaXMgbmF0dXJhbCwgaXRzIGVuZXJneSBzcHJlYWRzIGFjcm9zcyBhIHdpZGUgQnJvYWRiYW5kIGZsYXNoXHUyMDE0bGlnaHRpbmcgdXAgYSB3aG9sZSBob3Jpem9udGFsIHN0cmlwZSBldmVyeSBiZWF0IScsXG4gICAgdGlwOiAnTG9jayBvbnRvIHRoZSByaHl0aG1pYyB3aWRlIGZsYXNoaW5nIGJhbmQgYW5kIGNsYXNzaWZ5IGl0IGFzIE5hdHVyYWwgQ29zbWljIHRvIGtlZXAgb3VyIGNhdGFsb2cgY2xlYW4uJyxcbiAgICBnbG9zc2FyeUlkOiAncHVsc2FyJyxcbiAgfSxcbiAgaHlkcm94eWxfbWFzZXI6IHtcbiAgICBpZDogJ2h5ZHJveHlsX21hc2VyJyxcbiAgICB0aXRsZTogJ05ldyBQaGVub21lbm9uOiBIeWRyb3h5bCBNYXNlciEnLFxuICAgIGJhZGdlOiAnTkFUVVJBTCBDT1NNSUMnLFxuICAgIGJhZGdlQ29sb3I6ICcjQTg1NUY3JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1NwYWNlIGNsb3VkcyBjb250YWluaW5nIGh5ZHJveHlsIChPSCkgbW9sZWN1bGVzIGNhbiBhY3QgbGlrZSBuYXR1cmFsIG1pY3Jvd2F2ZSBsYXNlcnNcdTIwMTRjYWxsZWQgTWFzZXJzISBUaGV5IGxvb2sgbmFycm93IGF0IGZpcnN0IGdsYW5jZSwgYnV0IHRoZXkgYXJlIHNsaWdodGx5IGZ1enppZXIgKHdpZGVyIGJhbmR3aWR0aCkgYW5kIHNpdCBpbnNpZGUgdGhlIG5hdHVyYWwgTWFzZXIgYmFuZCB3aXRob3V0IHNtb290aCBwbGFuZXRhcnkgRG9wcGxlciBkcmlmdC4nLFxuICAgIHRpcDogJ1lvdSBjYW4gdG9nZ2xlIHRoZSBNYXNlciBGaWx0ZXIgdG8gZGltIG5hdHVyYWwgT0ggY2xvdWRzLCBvciBsb2NrIG9uIGFuZCBjbGFzc2lmeSB0aGVtIGFzIE5hdHVyYWwgQ29zbWljLicsXG4gICAgZ2xvc3NhcnlJZDogJ2h5ZHJveHlsX21hc2VyJyxcbiAgfSxcbiAgc29sYXJfc3Rvcm06IHtcbiAgICBpZDogJ3NvbGFyX3N0b3JtJyxcbiAgICB0aXRsZTogJ0FsZXJ0OiBTb2xhciBTdGF0aWMgU3Rvcm0hJyxcbiAgICBiYWRnZTogJ1NPTEFSIFdFQVRIRVInLFxuICAgIGJhZGdlQ29sb3I6ICcjRjQzRjVFJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgYnVyc3Qgb2YgY2hhcmdlZCBwYXJ0aWNsZXMgZnJvbSBvdXIgU3VuIGlzIGZsb29kaW5nIHRoZSByYWRpbyB0ZWxlc2NvcGUgd2l0aCBoZWF2eSBicm9hZGJhbmQgc3RhdGljISBGYWludCB0ZWNobm9zaWduYXR1cmVzIHdpbGwgdmFuaXNoIGludG8gdGhlIHJlZC12aW9sZXQgc25vdy4nLFxuICAgIHRpcDogJ1R1cm4gT04gU2lnbmFsIEF2ZXJhZ2luZyAoSW50ZWdyYXRpb24pIGluIHRoZSBjb250cm9sIGRlY2shIEF2ZXJhZ2luZyBibGVuZHMgbXVsdGlwbGUgc2NhbnMgdG9nZXRoZXJcdTIwMTRyYW5kb20gc3RhdGljIGNhbmNlbHMgb3V0IHdoaWxlIHJlYWwgbmFycm93YmFuZCBsaW5lcyBzdGF5IGJyaWdodC4nLFxuICAgIGdsb3NzYXJ5SWQ6ICdzaWduYWxfYXZlcmFnaW5nJyxcbiAgfSxcbiAgbXVsdGlfYmVhbToge1xuICAgIGlkOiAnbXVsdGlfYmVhbScsXG4gICAgdGl0bGU6ICdVcGdyYWRlIFVubG9ja2VkOiBNdWx0aS1CZWFtIENoZWNrIScsXG4gICAgYmFkZ2U6ICdSRUFMIFNFVEkgV09SS0ZMT1cnLFxuICAgIGJhZGdlQ29sb3I6ICcjMTBCOTgxJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1NvbWUgb3JiaXRpbmcgRWFydGggc2F0ZWxsaXRlcyBhbHNvIHNob3cgRG9wcGxlciBkcmlmdCBhcyB0aGV5IGZseSBvdmVyaGVhZCEgUmVhbCBTRVRJIGFzdHJvbm9tZXJzIHNvbHZlIHRoaXMgYnkgcG9pbnRpbmcgdGhlIGRpc2ggT0ZGLVRBUkdFVCBmb3IgYSBtb21lbnQuIEEgcmVhbCBhbGllbiBiZWFjb24gZGlzYXBwZWFycyBvZmYtdGFyZ2V0LCB3aGlsZSBhIG5lYXJieSBzYXRlbGxpdGUgbGVha3MgaW50byBldmVyeSBiZWFtLicsXG4gICAgdGlwOiAnQmVmb3JlIHB1Ymxpc2hpbmcgYSBzbGFudGVkIHNpZ25hbCBpbiBTZWN0b3IgMyssIGNsaWNrIFwiTXVsdGktQmVhbSBDaGVja1wiISBJZiBpdCBzdGF5cyB2aXNpYmxlIE9GRi1TT1VSQ0UsIGl0IGlzIEVhcnRoIFJGSVx1MjAxNG5vdCBhbiBhbGllbiBiZWFjb24hJyxcbiAgICBnbG9zc2FyeUlkOiAnbXVsdGlfYmVhbScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgaWQ6ICdzcGVjdHJvZ3JhbScsXG4gICAgdGVybTogJ1NwZWN0cm9ncmFtIChXYXRlcmZhbGwpJyxcbiAgICBzaG9ydFRhZzogJ1ZJU1VBTCBUT09MJyxcbiAgICBjb2xvcjogJyNGRkIwMDAnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGxpdmUgaGVhdC1tYXAgb2YgcmFkaW8gd2F2ZXMuIExlZnQtdG8tcmlnaHQgc2hvd3MgcmFkaW8gZnJlcXVlbmN5IChsaWtlIHR1bmluZyBhIGNhciByYWRpbyksIGFuZCB0b3AtdG8tYm90dG9tIHNob3dzIHRpbWUgc2Nyb2xsaW5nIGxpa2UgYSB3YXRlcmZhbGwuJyxcbiAgICBob3dUb1Nwb3Q6ICdCcmlnaHQgZ2xvd2luZyBsaW5lcyBtZWFuIHN0cm9uZyByYWRpbyBlbmVyZ3kgYXQgdGhhdCBleGFjdCBmcmVxdWVuY3kuJyxcbiAgICByZWFsV29ybGROb3RlOiAnU0VUSSBwcm9qZWN0cyBsaWtlIEJyZWFrdGhyb3VnaCBMaXN0ZW4gaW5zcGVjdCBtaWxsaW9ucyBvZiB3YXRlcmZhbGwgcGxvdHMgZXZlcnkgbmlnaHQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmFycm93YmFuZCcsXG4gICAgdGVybTogJ05hcnJvd2JhbmQgU2lnbmFsJyxcbiAgICBzaG9ydFRhZzogJ0FSVElGSUNJQUwgQ0xVRScsXG4gICAgY29sb3I6ICcjMTBCOTgxJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSByYWRpbyBzaWduYWwgc3F1ZWV6ZWQgaW50byBhIHJhem9yLXRoaW4gZnJlcXVlbmN5IGNoYW5uZWwgKGFyb3VuZCAxIEh6IHdpZGUpLiBOYXR1cmUgcmFyZWx5IG1ha2VzIHNpZ25hbHMgdGhpcyB0aWdodFx1MjAxNHRyYW5zbWl0dGVycyBidWlsdCBieSB0ZWNobm9sb2d5IGRvIScsXG4gICAgaG93VG9TcG90OiAnTG9va3MgbGlrZSBhIGNyaXNwLCBuZWVkbGUtdGhpbiBicmlnaHQgYW1iZXIgdGhyZWFkIG9uIHRoZSB3YXRlcmZhbGwuJyxcbiAgICByZWFsV29ybGROb3RlOiAnSHVtYW4gc3BhY2VjcmFmdCBsaWtlIFZveWFnZXIgMSB0cmFuc21pdCBuYXJyb3diYW5kIHRvbmVzIGp1c3QgYSBmZXcgSHogd2lkZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdicm9hZGJhbmQnLFxuICAgIHRlcm06ICdCcm9hZGJhbmQgTm9pc2UnLFxuICAgIHNob3J0VGFnOiAnTkFUVVJBTCBTVEFUSUMnLFxuICAgIGNvbG9yOiAnI0Y0M0Y1RScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1JhZGlvIGVuZXJneSBzcHJlYWQgbWVzc3kgYW5kIHdpZGUgYWNyb3NzIG1hbnkgZnJlcXVlbmNpZXMgYXQgb25jZVx1MjAxNGxpa2UgdGhlIHN0YXRpYyBoaXNzIGJldHdlZW4gcmFkaW8gc3RhdGlvbnMuJyxcbiAgICBob3dUb1Nwb3Q6ICdGaWxscyBsYXJnZSBjaHVua3Mgb2YgdGhlIHNjcmVlbiB3aXRoIHNwZWNrbGVzIG9yIHdpZGUgaG9yaXpvbnRhbCBmbGFzaGVzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1N0YXJzLCBsaWdodG5pbmcsIGdhbGF4aWVzLCBhbmQgdGhlIEJpZyBCYW5nIGFmdGVyZ2xvdyBhbGwgZW1pdCBicm9hZGJhbmQgcmFkaW8gd2F2ZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZG9wcGxlcl9kcmlmdCcsXG4gICAgdGVybTogJ0RvcHBsZXIgRHJpZnQnLFxuICAgIHNob3J0VGFnOiAnUExBTkVUIE1PVElPTicsXG4gICAgY29sb3I6ICcjRkZCMDAwJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBzbW9vdGgsIGdyYWR1YWwgc2hpZnQgaW4gYSBzaWduYWxcdTIwMTlzIGZyZXF1ZW5jeSBjYXVzZWQgYnkgbW92ZW1lbnRcdTIwMTRqdXN0IGxpa2UgaG93IGEgcGFzc2luZyBhbWJ1bGFuY2Ugc2lyZW4gY2hhbmdlcyBwaXRjaC4gQSBzcGlubmluZyBhbGllbiBwbGFuZXQgc2hpZnRzIGl0cyB0cmFuc21pdHRlclx1MjAxOXMgZnJlcXVlbmN5IHN0ZWFkaWx5LicsXG4gICAgaG93VG9TcG90OiAnRHJhd3MgYSBjbGVhbiwgc2xhbnRlZCAoZGlhZ29uYWwpIGxpbmUgb24gdGhlIHdhdGVyZmFsbCBpbnN0ZWFkIG9mIGdvaW5nIHN0cmFpZ2h0IGRvd24uJyxcbiAgICByZWFsV29ybGROb3RlOiAnWmVybyBkcmlmdCAoc3RyYWlnaHQgdmVydGljYWwgbGluZSkgdXN1YWxseSBtZWFucyB0aGUgc2lnbmFsIGlzIHNpdHRpbmcgcmlnaHQgaGVyZSBvbiBFYXJ0aCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlYXJ0aF9yZmknLFxuICAgIHRlcm06ICdFYXJ0aCBJbnRlcmZlcmVuY2UgKFJGSSknLFxuICAgIHNob3J0VGFnOiAnSFVNQU4gTk9JU0UnLFxuICAgIGNvbG9yOiAnIzM4QkRGOCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1JhZGlvIEZyZXF1ZW5jeSBJbnRlcmZlcmVuY2UgZnJvbSBodW1hbiB0ZWNoXHUyMDE0Y2VsbCB0b3dlcnMsIFdpLUZpLCByYWRhciwgYW5kIEdQUyBzYXRlbGxpdGVzLiBJdCBpcyB0aGUgIzEgZmFsc2UgYWxhcm0gaW4gU0VUSSBzZWFyY2hlcy4nLFxuICAgIGhvd1RvU3BvdDogJ09mdGVuIHN0cmFpZ2h0IHZlcnRpY2FsIGxpbmVzICgwIEh6L3MgZHJpZnQpLCBvciBpbnNpZGUga25vd24gY3lhbiBFYXJ0aCBiYW5kcy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdFdmVuIGEgbWljcm93YXZlIG92ZW4gb3BlbmVkIGVhcmx5IGF0IFBhcmtlcyBPYnNlcnZhdG9yeSBvbmNlIGZvb2xlZCBhc3Ryb25vbWVycyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdWxzYXInLFxuICAgIHRlcm06ICdQdWxzYXInLFxuICAgIHNob3J0VGFnOiAnTkVVVFJPTiBTVEFSJyxcbiAgICBjb2xvcjogJyNBODU1RjcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHN1cGVyLWRlbnNlIHNwaW5uaW5nIHN0YXIgcmVtbmFudCB0aGF0IGZsYXNoZXMgcmVndWxhciByYWRpbyBwdWxzZXMgbGlrZSBhIGNvc21pYyBsaWdodGhvdXNlLicsXG4gICAgaG93VG9TcG90OiAnV2lkZSBob3Jpem9udGFsIHB1cnBsZS1hbWJlciBmbGFzaGVzIHJlcGVhdGluZyBvbiBhIHN0ZWFkeSByaHl0aG0uJyxcbiAgICByZWFsV29ybGROb3RlOiAnV2hlbiB0aGUgZmlyc3QgcHVsc2FyIHdhcyBkaXNjb3ZlcmVkIGluIDE5NjcsIGFzdHJvbm9tZXJzIHBsYXlmdWxseSBuaWNrbmFtZWQgaXQgTEdNLTEgKFwiTGl0dGxlIEdyZWVuIE1lblwiKSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoeWRyb3h5bF9tYXNlcicsXG4gICAgdGVybTogJ0h5ZHJveHlsIE1hc2VyJyxcbiAgICBzaG9ydFRhZzogJ1NQQUNFIENMT1VEJyxcbiAgICBjb2xvcjogJyNBODU1RjcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGdpYW50IGNsb3VkIG9mIGh5ZHJveHlsIChPSCkgZ2FzIGluIHNwYWNlIHRoYXQgbmF0dXJhbGx5IGFtcGxpZmllcyByYWRpbyB3YXZlcyBhdCBzcGVjaWZpYyBmcmVxdWVuY2llcywgbGlrZSBhIGNvc21pYyBtaWNyb3dhdmUgbGFzZXIuJyxcbiAgICBob3dUb1Nwb3Q6ICdTbGlnaHRseSBmdXp6eSBuYXJyb3cgbGluZSBzaXR0aW5nIGluIHRoZSB2aW9sZXQgTWFzZXIgYmFuZCB3aXRoIG5lYXItemVybyBkcmlmdC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdUaGUgcXVpZXQgYmFuZCBiZXR3ZWVuIEh5ZHJvZ2VuICgxNDIwIE1IeikgYW5kIEh5ZHJveHlsICgxNjY1IE1IeikgaXMgY2FsbGVkIHRoZSBDb3NtaWMgV2F0ZXIgSG9sZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbnInLFxuICAgIHRlcm06ICdTaWduYWwtdG8tTm9pc2UgUmF0aW8gKFNOUiknLFxuICAgIHNob3J0VGFnOiAnQ0xBUklUWSBNRVRFUicsXG4gICAgY29sb3I6ICcjRkZCMDAwJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnTWVhc3VyZXMgaG93IG11Y2ggc3Ryb25nZXIgYSBzaWduYWwgaXMgY29tcGFyZWQgdG8gdGhlIGJhY2tncm91bmQgc3RhdGljLCBtZWFzdXJlZCBpbiBkZWNpYmVscyAoZEIpLiBIaWdoZXIgU05SIG1lYW5zIGEgY2xlYXJlciwgbW9yZSB0cnVzdHdvcnRoeSBkZXRlY3Rpb24uJyxcbiAgICBob3dUb1Nwb3Q6ICdXYXRjaCB0aGUgU05SIG1ldGVyIGluIHRoZSB0b3AgYmFyXHUyMDE0YWltIGZvciBzdHJvbmcgcG9zaXRpdmUgZEIgd2hlbiBsb2NraW5nIG9uLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ0FzdHJvbm9tZXJzIHVzdWFsbHkgcmVxdWlyZSBhIGhpZ2ggU05SIGJlZm9yZSBhbm5vdW5jaW5nIGEgY2FuZGlkYXRlIGRpc2NvdmVyeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaWduYWxfYXZlcmFnaW5nJyxcbiAgICB0ZXJtOiAnU2lnbmFsIEF2ZXJhZ2luZycsXG4gICAgc2hvcnRUYWc6ICdOT0lTRSBSRURVQ1RJT04nLFxuICAgIGNvbG9yOiAnIzEwQjk4MScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0NvbWJpbmluZyBtdWx0aXBsZSBzbmFwc2hvdHMgb2YgdGhlIHNreSBvdmVyIHRpbWUgKGludGVncmF0aW9uKS4gUmFuZG9tIHN0YXRpYyBhdmVyYWdlcyBvdXQgdG8gZmxhdCBncmV5LCB3aGlsZSBzdGVhZHkgc2lnbmFscyBhZGQgdXAgYW5kIHNoaW5lIGJyaWdodGx5IScsXG4gICAgaG93VG9TcG90OiAnVG9nZ2xlIFNpZ25hbCBBdmVyYWdpbmcgT04gZHVyaW5nIFNvbGFyIFN0YXRpYyBTdG9ybXMgdG8gcmV2ZWFsIGhpZGRlbiBzbGFudGVkIGxpbmVzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1JlYWwgcmFkaW8gb2JzZXJ2YXRvcmllcyBpbnRlZ3JhdGUgZmFpbnQgc2lnbmFscyBmb3IgbWludXRlcyBvciBob3VycyB0byBib29zdCBTTlIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbXVsdGlfYmVhbScsXG4gICAgdGVybTogJ011bHRpLUJlYW0gVmVyaWZpY2F0aW9uJyxcbiAgICBzaG9ydFRhZzogJ0ZBTFNFLVBPU0lUSVZFIENIRUNLJyxcbiAgICBjb2xvcjogJyMxMEI5ODEnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdDaGVja2luZyB3aGV0aGVyIGEgc2lnbmFsIGRpc2FwcGVhcnMgd2hlbiB0aGUgdGVsZXNjb3BlIGxvb2tzIHNsaWdodGx5IGF3YXkgZnJvbSB0aGUgdGFyZ2V0IHN0YXIgKE9GRi1TT1VSQ0UpLicsXG4gICAgaG93VG9TcG90OiAnVHJ1ZSBkZWVwLXNwYWNlIGJlYWNvbnMgdmFuaXNoIE9GRi1TT1VSQ0U7IG9yYml0aW5nIEVhcnRoIHNhdGVsbGl0ZXMgc3RheSB2aXNpYmxlIGluIGJvdGggYmVhbXMuJyxcbiAgICByZWFsV29ybGROb3RlOiAnVGhlIGZhbW91cyBcIkJMQzFcIiBjYW5kaWRhdGUgZnJvbSBQcm94aW1hIENlbnRhdXJpIHdhcyBsYXRlciBydWxlZCBvdXQgdXNpbmcgT04vT0ZGIHNvdXJjZSBjaGVja3MhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTRVRJX0ZVTl9GQUNUUzogc3RyaW5nW10gPSBbXG4gICdUaGUgMTQyMCBNSHogZnJlcXVlbmN5IGlzIGVtaXR0ZWQgYnkgbmV1dHJhbCBoeWRyb2dlblx1MjAxNHRoZSBtb3N0IGNvbW1vbiBlbGVtZW50IGluIHRoZSB1bml2ZXJzZVx1MjAxNG1ha2luZyBpdCBhIG5hdHVyYWwgbWVldGluZyBzcG90IG9uIHRoZSBjb3NtaWMgcmFkaW8gZGlhbC4nLFxuICAnVm95YWdlciAxIGlzIG92ZXIgMjQgYmlsbGlvbiBraWxvbWV0ZXJzIGF3YXksIHlldCBOQVNBIGhlYXJzIGl0cyAyMC13YXR0IG5hcnJvd2JhbmQgdHJhbnNtaXR0ZXIgYmVjYXVzZSBhbGwgaXRzIHBvd2VyIGlzIGZvY3VzZWQgaW50byBhIHRpbnkgY2hhbm5lbC4nLFxuICAnSW4gMTk3NywgdGhlIEJpZyBFYXIgcmFkaW8gdGVsZXNjb3BlIGRldGVjdGVkIGEgNzItc2Vjb25kIG5hcnJvd2JhbmQgc2lnbmFsIHNvIHN0cmlraW5nIHRoYXQgYXN0cm9ub21lciBKZXJyeSBFaG1hbiBjaXJjbGVkIGl0IGFuZCB3cm90ZSBcIldvdyFcIiBpbiByZWQgaW5rLicsXG4gICdSZWFsIFNFVEkgcGlwZWxpbmVzIHNjYW4gYmlsbGlvbnMgb2YgMS1IeiBjaGFubmVscyBzaW11bHRhbmVvdXNseSB1c2luZyBzdXBlcmNvbXB1dGVycyBhbmQgbWFjaGluZSBsZWFybmluZyB0byBmaWx0ZXIgb3V0IHNhdGVsbGl0ZXMuJyxcbl07XG4iLCAiaW1wb3J0IHtcbiAgQ09OQ0VQVF9QT1BVUFMsXG4gIEVBUlRIX1JGSV9CQU5EUyxcbiAgSFlEUk9YWUxfTUFTRVJfQkFORFMsXG4gIFNFQ1RPUlMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBnZXRSYW5rRm9yUmVwdXRhdGlvbixcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0aXZlU2lnbmFsLFxuICBDbGFzc2lmaWNhdGlvblJlc3VsdCxcbiAgQ29uY2VwdFBvcHVwLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGVyc2lzdGVudFNhdmUsXG4gIFNjcmVlblN0YXRlLFxuICBTZWN0b3JEZWYsXG4gIFNpZ25hbENhdGVnb3J5LFxuICBTaWduYWxTdWJ0eXBlLFxuICBUZWxlbWV0cnlSZWFkb3V0LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkNvbmNlcHRQb3B1cD86IChwb3B1cDogQ29uY2VwdFBvcHVwKSA9PiB2b2lkO1xuICBvblN0b3JtU3RhcnQ/OiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsQWR2YW5jZT86IChzdGVwOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2lnbmFsTG9ja2VkPzogKHNpZ25hbDogQWN0aXZlU2lnbmFsKSA9PiB2b2lkO1xuICBvbkZlZWRiYWNrPzogKG1zZzogc3RyaW5nLCB0b25lOiAnb2snIHwgJ3dhcm4nIHwgJ2VycicgfCAnaW5mbycpID0+IHZvaWQ7XG4gIG9uU3RhdGVDaGFuZ2U/OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgU2V0aVNpbXVsYXRpb24ge1xuICBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcmVwdXRhdGlvbiA9IDA7XG4gIGxpdmVzID0gNDtcbiAgbWF4TGl2ZXMgPSA0O1xuICBzZWN0b3JJbmRleCA9IDA7XG4gIGRpc2NvdmVyaWVzID0gMDtcbiAgc3RyZWFrID0gMDtcbiAgdG90YWxDbGFzc2lmaWVkID0gMDtcbiAgY29ycmVjdENsYXNzaWZpZWQgPSAwO1xuICBzaGlmdFRpbWUgPSAwO1xuICBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBQbGF5ZXIgc2Nhbm5lciBjb250cm9sc1xuICByZXRpY2xlRnJlcSA9IDAuNTtcbiAgdmlld0NlbnRlciA9IDAuNTtcbiAgem9vbTogMSB8IDIgfCA0ID0gMTtcbiAgZWFydGhGaWx0ZXJPbiA9IGZhbHNlO1xuICBtYXNlckZpbHRlck9uID0gZmFsc2U7XG4gIGF2ZXJhZ2luZ09uID0gZmFsc2U7XG5cbiAgLy8gTXVsdGktYmVhbSB2ZXJpZmljYXRpb24gc3RhdGVcbiAgYmVhbUNoZWNrVGltZXIgPSAwOyAvLyA+IDAgbWVhbnMgZGlzaCBpcyBjdXJyZW50bHkgcG9pbnRlZCBPRkYtU09VUkNFXG4gIGJlYW1DaGVja1RhcmdldElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgYmVhbUNoZWNrTWVzc2FnZSA9ICcnO1xuXG4gIC8vIFNvbGFyIHN0YXRpYyBzdG9ybSBzdGF0ZVxuICBzdG9ybVRpbWVyID0gMDtcbiAgc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgc3Rvcm1JbnRlbnNpdHkgPSAwOyAvLyAwLi4xIHNtb290aCByYW1wXG5cbiAgLy8gU2lnbmFsc1xuICBzaWduYWxzOiBBY3RpdmVTaWduYWxbXSA9IFtdO1xuICBwcml2YXRlIG5leHRTaWdJZCA9IDE7XG4gIHByaXZhdGUgc3Bhd25Db29sZG93biA9IDA7XG5cbiAgLy8gVHV0b3JpYWwgJiBlZHVjYXRpb25hbCBwb3B1cHNcbiAgdHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgdHV0b3JpYWxTdGVwID0gMDtcbiAgc2VlblBvcHVwcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBhY3RpdmVQb3B1cDogQ29uY2VwdFBvcHVwIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gUGVyc2lzdGVudCBsaWZldGltZSBzdGF0c1xuICBiZXN0UmVwdXRhdGlvbiA9IDA7XG4gIGhpZ2hlc3RTZWN0b3IgPSAwO1xuICB0b3RhbFB1Ymxpc2hlZCA9IDA7XG4gIHR1dG9yaWFsQ29tcGxldGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc5MTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5zZXR1cFRpdGxlRGVtb1NpZ25hbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIC8vIERldGVybWluaXN0aWMgTENHIGZvciBzbW9vdGggcmVwZWF0YWJsZSBzaW11bGF0aW9uc1xuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTdGF0ZSAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwcml2YXRlIHJhbmRSYW5nZShtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiBtaW4gKyB0aGlzLnJhbmQoKSAqIChtYXggLSBtaW4pO1xuICB9XG5cbiAgaHlkcmF0ZVNhdmUoc2F2ZTogUGFydGlhbDxQZXJzaXN0ZW50U2F2ZT4pOiB2b2lkIHtcbiAgICB0aGlzLmJlc3RSZXB1dGF0aW9uID0gTnVtYmVyLmlzRmluaXRlKHNhdmUuYmVzdFJlcHV0YXRpb24pID8gKHNhdmUuYmVzdFJlcHV0YXRpb24gYXMgbnVtYmVyKSA6IDA7XG4gICAgdGhpcy5oaWdoZXN0U2VjdG9yID0gTnVtYmVyLmlzRmluaXRlKHNhdmUuaGlnaGVzdFNlY3RvcilcbiAgICAgID8gTWF0aC5taW4oU0VDVE9SUy5sZW5ndGggLSAxLCBNYXRoLm1heCgwLCBzYXZlLmhpZ2hlc3RTZWN0b3IgYXMgbnVtYmVyKSlcbiAgICAgIDogMDtcbiAgICB0aGlzLnRvdGFsUHVibGlzaGVkID0gTnVtYmVyLmlzRmluaXRlKHNhdmUudG90YWxQdWJsaXNoZWQpID8gKHNhdmUudG90YWxQdWJsaXNoZWQgYXMgbnVtYmVyKSA6IDA7XG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlZCA9IEJvb2xlYW4oc2F2ZS50dXRvcmlhbENvbXBsZXRlZCk7XG4gICAgaWYgKEFycmF5LmlzQXJyYXkoc2F2ZS5zZWVuUG9wdXBzKSkge1xuICAgICAgdGhpcy5zZWVuUG9wdXBzID0gbmV3IFNldChzYXZlLnNlZW5Qb3B1cHMuZmlsdGVyKCh4KSA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpKTtcbiAgICB9XG4gIH1cblxuICBleHBvcnRTYXZlKCk6IFBlcnNpc3RlbnRTYXZlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RSZXB1dGF0aW9uOiBNYXRoLm1heCh0aGlzLmJlc3RSZXB1dGF0aW9uLCB0aGlzLnJlcHV0YXRpb24pLFxuICAgICAgaGlnaGVzdFNlY3RvcjogTWF0aC5tYXgodGhpcy5oaWdoZXN0U2VjdG9yLCB0aGlzLnNlY3RvckluZGV4KSxcbiAgICAgIHRvdGFsUHVibGlzaGVkOiB0aGlzLnRvdGFsUHVibGlzaGVkLFxuICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IHRoaXMudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgICBzZWVuUG9wdXBzOiBBcnJheS5mcm9tKHRoaXMuc2VlblBvcHVwcyksXG4gICAgfTtcbiAgfVxuXG4gIGdldCBjdXJyZW50U2VjdG9yKCk6IFNlY3RvckRlZiB7XG4gICAgcmV0dXJuIFNFQ1RPUlNbTWF0aC5taW4odGhpcy5zZWN0b3JJbmRleCwgU0VDVE9SUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBnZXQgcmFua1RpdGxlKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIGdldFJhbmtGb3JSZXB1dGF0aW9uKHRoaXMucmVwdXRhdGlvbik7XG4gIH1cblxuICBnZXRWaWV3Qm91bmRzKCk6IHsgbWluOiBudW1iZXI7IG1heDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGhhbGYgPSAwLjUgLyB0aGlzLnpvb207XG4gICAgbGV0IGNlbnRlciA9IHRoaXMudmlld0NlbnRlcjtcbiAgICBpZiAoY2VudGVyIC0gaGFsZiA8IDApIGNlbnRlciA9IGhhbGY7XG4gICAgaWYgKGNlbnRlciArIGhhbGYgPiAxKSBjZW50ZXIgPSAxIC0gaGFsZjtcbiAgICByZXR1cm4geyBtaW46IGNlbnRlciAtIGhhbGYsIG1heDogY2VudGVyICsgaGFsZiB9O1xuICB9XG5cbiAgbm9ybVRvTWh6KG5vcm06IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3Qgc2VjID0gdGhpcy5jdXJyZW50U2VjdG9yO1xuICAgIHJldHVybiBzZWMuYmFzZU1oeiArIChub3JtICogc2VjLnNwYW5LaHopIC8gMTAwMDtcbiAgfVxuXG4gIGlzSW5FYXJ0aEJhbmQobm9ybTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIEVBUlRIX1JGSV9CQU5EUy5zb21lKChbYSwgYl0pID0+IG5vcm0gPj0gYSAmJiBub3JtIDw9IGIpO1xuICB9XG5cbiAgaXNJbk1hc2VyQmFuZChub3JtOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4gSFlEUk9YWUxfTUFTRVJfQkFORFMuc29tZSgoW2EsIGJdKSA9PiBub3JtID49IGEgJiYgbm9ybSA8PSBiKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBUaXRsZURlbW9TaWduYWxzKCk6IHZvaWQge1xuICAgIHRoaXMuc2lnbmFscyA9IFtcbiAgICAgIHRoaXMuY3JlYXRlU2lnbmFsKCdjZWxsX3Rvd2VyJywgMC4xNCksXG4gICAgICB0aGlzLmNyZWF0ZVNpZ25hbCgndGVjaG5vc2lnbmF0dXJlJywgMC4zNiksXG4gICAgICB0aGlzLmNyZWF0ZVNpZ25hbCgnaHlkcm94eWxfbWFzZXInLCAwLjUwKSxcbiAgICAgIHRoaXMuY3JlYXRlU2lnbmFsKCd0ZWNobm9zaWduYXR1cmUnLCAwLjcxKSxcbiAgICAgIHRoaXMuY3JlYXRlU2lnbmFsKCdncHNfc2F0ZWxsaXRlJywgMC44MSksXG4gICAgXTtcbiAgICB0aGlzLnNpZ25hbHNbMV0uZHJpZnRQZXJTZWMgPSAwLjAwODtcbiAgICB0aGlzLnNpZ25hbHNbM10uZHJpZnRQZXJTZWMgPSAtMC4wMDc7XG4gIH1cblxuICBzdGFydEdhbWUoc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJlcHV0YXRpb24gPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuc2VjdG9ySW5kZXggPSAwO1xuICAgIHRoaXMuZGlzY292ZXJpZXMgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnRvdGFsQ2xhc3NpZmllZCA9IDA7XG4gICAgdGhpcy5jb3JyZWN0Q2xhc3NpZmllZCA9IDA7XG4gICAgdGhpcy5zaGlmdFRpbWUgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy56b29tID0gMTtcbiAgICB0aGlzLnZpZXdDZW50ZXIgPSAwLjU7XG4gICAgdGhpcy5yZXRpY2xlRnJlcSA9IDAuNTtcbiAgICB0aGlzLmVhcnRoRmlsdGVyT24gPSBmYWxzZTtcbiAgICB0aGlzLm1hc2VyRmlsdGVyT24gPSBmYWxzZTtcbiAgICB0aGlzLmF2ZXJhZ2luZ09uID0gZmFsc2U7XG4gICAgdGhpcy5iZWFtQ2hlY2tUaW1lciA9IDA7XG4gICAgdGhpcy5iZWFtQ2hlY2tUYXJnZXRJZCA9IG51bGw7XG4gICAgdGhpcy5iZWFtQ2hlY2tNZXNzYWdlID0gJyc7XG4gICAgdGhpcy5zdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1JbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuc3Rvcm1UaW1lciA9IDA7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG5cbiAgICBpZiAoIXNraXBUdXRvcmlhbCkge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLnNldHVwVHV0b3JpYWxTaWduYWxzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoO1xuICAgICAgdGhpcy5wb3B1bGF0ZVNlY3RvclNpZ25hbHMoKTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBzdGFydFNlY3RvcihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZWN0b3JJbmRleCA9IE1hdGgubWluKFNFQ1RPUlMubGVuZ3RoIC0gMSwgTWF0aC5tYXgoMCwgaW5kZXgpKTtcbiAgICB0aGlzLmhpZ2hlc3RTZWN0b3IgPSBNYXRoLm1heCh0aGlzLmhpZ2hlc3RTZWN0b3IsIHRoaXMuc2VjdG9ySW5kZXgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZGlzY292ZXJpZXMgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuem9vbSA9IDE7XG4gICAgdGhpcy52aWV3Q2VudGVyID0gMC41O1xuICAgIHRoaXMucmV0aWNsZUZyZXEgPSAwLjU7XG4gICAgdGhpcy5iZWFtQ2hlY2tUaW1lciA9IDA7XG4gICAgdGhpcy5iZWFtQ2hlY2tUYXJnZXRJZCA9IG51bGw7XG4gICAgdGhpcy5iZWFtQ2hlY2tNZXNzYWdlID0gJyc7XG4gICAgdGhpcy5zdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1JbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuc3Rvcm1UaW1lciA9IDA7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucG9wdWxhdGVTZWN0b3JTaWduYWxzKCk7XG5cbiAgICBpZiAodGhpcy5jdXJyZW50U2VjdG9yLmFsbG93TXVsdGlCZWFtKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnbXVsdGlfYmVhbScpO1xuICAgIH1cbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBUdXRvcmlhbFNpZ25hbHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaWduYWxzID0gW107XG4gICAgY29uc3QgZWFydGhTaWcgPSB0aGlzLmNyZWF0ZVNpZ25hbCgnY2VsbF90b3dlcicsIDAuMTQpO1xuICAgIGVhcnRoU2lnLnN0cmVuZ3RoID0gMC45MjtcbiAgICBlYXJ0aFNpZy50dXRvcmlhbFRhZyA9ICdlYXJ0aF9kZW1vJztcblxuICAgIGNvbnN0IHRlY2hub1NpZyA9IHRoaXMuY3JlYXRlU2lnbmFsKCd0ZWNobm9zaWduYXR1cmUnLCAwLjY0KTtcbiAgICB0ZWNobm9TaWcuZHJpZnRQZXJTZWMgPSAtMC4wMDg1O1xuICAgIHRlY2hub1NpZy5zdHJlbmd0aCA9IDAuOTQ7XG4gICAgdGVjaG5vU2lnLnR1dG9yaWFsVGFnID0gJ3RlY2hub19kZW1vJztcblxuICAgIHRoaXMuc2lnbmFscy5wdXNoKGVhcnRoU2lnLCB0ZWNobm9TaWcpO1xuICAgIHRoaXMuc3Bhd25Db29sZG93biA9IDk5OTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVTZWN0b3JTaWduYWxzKCk6IHZvaWQge1xuICAgIHRoaXMuc2lnbmFscyA9IFtdO1xuICAgIGNvbnN0IHNlYyA9IHRoaXMuY3VycmVudFNlY3RvcjtcbiAgICAvLyBBbHdheXMgZ3VhcmFudGVlIGF0IGxlYXN0IDEgdGVjaG5vc2lnbmF0dXJlICsgMSBFYXJ0aCBSRkkgKyBvcHRpb25hbCBzZWN0b3IgZmxhdm9yc1xuICAgIHRoaXMuc2lnbmFscy5wdXNoKHRoaXMuY3JlYXRlU2lnbmFsKCd0ZWNobm9zaWduYXR1cmUnKSk7XG4gICAgdGhpcy5zaWduYWxzLnB1c2godGhpcy5jcmVhdGVTaWduYWwodGhpcy5yYW5kKCkgPCAwLjU1ID8gJ2NlbGxfdG93ZXInIDogJ2dwc19zYXRlbGxpdGUnKSk7XG5cbiAgICBpZiAoc2VjLmFsbG93UHVsc2Fycykge1xuICAgICAgdGhpcy5zaWduYWxzLnB1c2godGhpcy5jcmVhdGVTaWduYWwoJ3B1bHNhcicpKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdwdWxzYXInKTtcbiAgICB9XG4gICAgaWYgKHNlYy5hbGxvd01hc2VycyAmJiB0aGlzLnNpZ25hbHMubGVuZ3RoIDwgc2VjLm1heEFjdGl2ZVNpZ25hbHMpIHtcbiAgICAgIHRoaXMuc2lnbmFscy5wdXNoKHRoaXMuY3JlYXRlU2lnbmFsKCdoeWRyb3h5bF9tYXNlcicpKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdoeWRyb3h5bF9tYXNlcicpO1xuICAgIH1cbiAgICBpZiAoc2VjLmFsbG93TXVsdGlCZWFtICYmIHRoaXMuc2lnbmFscy5sZW5ndGggPCBzZWMubWF4QWN0aXZlU2lnbmFscykge1xuICAgICAgdGhpcy5zaWduYWxzLnB1c2godGhpcy5jcmVhdGVTaWduYWwoJ2RyaWZ0aW5nX3NhdGVsbGl0ZScpKTtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkNvb2xkb3duID0gMy41O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWduYWwoc3VidHlwZTogU2lnbmFsU3VidHlwZSwgZm9yY2VkRnJlcT86IG51bWJlcik6IEFjdGl2ZVNpZ25hbCB7XG4gICAgY29uc3QgaWQgPSBgc2lnXyR7dGhpcy5uZXh0U2lnSWQrK31gO1xuICAgIGNvbnN0IHNlYyA9IHRoaXMuY3VycmVudFNlY3RvcjtcbiAgICBjb25zdCBmYWludFNjYWxlID0gTWF0aC5tYXgoMC41OCwgMSAtIHRoaXMuc2VjdG9ySW5kZXggKiAwLjExKTtcblxuICAgIGlmIChzdWJ0eXBlID09PSAnY2VsbF90b3dlcicpIHtcbiAgICAgIGNvbnN0IGJhbmQgPSB0aGlzLnJhbmQoKSA8IDAuNSA/IEVBUlRIX1JGSV9CQU5EU1swXSA6IEVBUlRIX1JGSV9CQU5EU1sxXTtcbiAgICAgIGNvbnN0IGJhc2VGcmVxID0gZm9yY2VkRnJlcSA/PyB0aGlzLnJhbmRSYW5nZShiYW5kWzBdICsgMC4wMTUsIGJhbmRbMV0gLSAwLjAxNSk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZCxcbiAgICAgICAgc3VidHlwZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdlYXJ0aCcsXG4gICAgICAgIGxhYmVsOiAnVGVycmVzdHJpYWwgQ2VsbCBUb3dlcicsXG4gICAgICAgIGJhc2VGcmVxLFxuICAgICAgICBjdXJyZW50RnJlcTogYmFzZUZyZXEsXG4gICAgICAgIGRyaWZ0UGVyU2VjOiAwLFxuICAgICAgICBjdXJ2ZUFtcDogMCxcbiAgICAgICAgY3VydmVTcGVlZDogMCxcbiAgICAgICAgYmFuZHdpZHRoOiAwLjAwNzUsXG4gICAgICAgIHN0cmVuZ3RoOiB0aGlzLnJhbmRSYW5nZSgwLjc2LCAwLjk0KSxcbiAgICAgICAgcHVsc2VQZXJpb2Q6IDAsXG4gICAgICAgIHB1bHNlRHV0eTogMSxcbiAgICAgICAgcGhhc2U6IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGFnZTogMCxcbiAgICAgICAgdmFuaXNoZXNPZmZTb3VyY2U6IGZhbHNlLFxuICAgICAgICBiZWFtVmVyaWZpZWQ6IGZhbHNlLFxuICAgICAgICBjbGFzc2lmaWVkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHN1YnR5cGUgPT09ICdncHNfc2F0ZWxsaXRlJykge1xuICAgICAgY29uc3QgYmFuZCA9IHRoaXMucmFuZCgpIDwgMC41ID8gRUFSVEhfUkZJX0JBTkRTWzBdIDogRUFSVEhfUkZJX0JBTkRTWzFdO1xuICAgICAgY29uc3QgYmFzZUZyZXEgPSBmb3JjZWRGcmVxID8/IHRoaXMucmFuZFJhbmdlKGJhbmRbMF0gKyAwLjAxNSwgYmFuZFsxXSAtIDAuMDE1KTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGlkLFxuICAgICAgICBzdWJ0eXBlLFxuICAgICAgICBjYXRlZ29yeTogJ2VhcnRoJyxcbiAgICAgICAgbGFiZWw6ICdHUFMgTmF2aWdhdGlvbiBCZWFjb24nLFxuICAgICAgICBiYXNlRnJlcSxcbiAgICAgICAgY3VycmVudEZyZXE6IGJhc2VGcmVxLFxuICAgICAgICBkcmlmdFBlclNlYzogMCxcbiAgICAgICAgY3VydmVBbXA6IDAsXG4gICAgICAgIGN1cnZlU3BlZWQ6IDAsXG4gICAgICAgIGJhbmR3aWR0aDogMC4wMTEsXG4gICAgICAgIHN0cmVuZ3RoOiB0aGlzLnJhbmRSYW5nZSgwLjcsIDAuODgpLFxuICAgICAgICBwdWxzZVBlcmlvZDogMS42LFxuICAgICAgICBwdWxzZUR1dHk6IDAuNTUsXG4gICAgICAgIHBoYXNlOiB0aGlzLnJhbmQoKSAqIDEuNixcbiAgICAgICAgYWdlOiAwLFxuICAgICAgICB2YW5pc2hlc09mZlNvdXJjZTogZmFsc2UsXG4gICAgICAgIGJlYW1WZXJpZmllZDogZmFsc2UsXG4gICAgICAgIGNsYXNzaWZpZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAoc3VidHlwZSA9PT0gJ2RyaWZ0aW5nX3NhdGVsbGl0ZScpIHtcbiAgICAgIGNvbnN0IGJhc2VGcmVxID0gZm9yY2VkRnJlcSA/PyB0aGlzLnBpY2tDbGVhckZyZXEoKTtcbiAgICAgIGNvbnN0IGRpciA9IHRoaXMucmFuZCgpIDwgMC41ID8gLTEgOiAxO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaWQsXG4gICAgICAgIHN1YnR5cGUsXG4gICAgICAgIGNhdGVnb3J5OiAnZWFydGgnLFxuICAgICAgICBsYWJlbDogJ0xFTyBDb21tIFNhdGVsbGl0ZSAoRHJpZnRpbmcpJyxcbiAgICAgICAgYmFzZUZyZXEsXG4gICAgICAgIGN1cnJlbnRGcmVxOiBiYXNlRnJlcSxcbiAgICAgICAgZHJpZnRQZXJTZWM6IGRpciAqIHRoaXMucmFuZFJhbmdlKDAuMDA1NSwgMC4wMTA1KSxcbiAgICAgICAgY3VydmVBbXA6IDAsXG4gICAgICAgIGN1cnZlU3BlZWQ6IDAsXG4gICAgICAgIGJhbmR3aWR0aDogMC4wMDM0LFxuICAgICAgICBzdHJlbmd0aDogdGhpcy5yYW5kUmFuZ2UoMC43MiwgMC45KSxcbiAgICAgICAgcHVsc2VQZXJpb2Q6IDAsXG4gICAgICAgIHB1bHNlRHV0eTogMSxcbiAgICAgICAgcGhhc2U6IDAsXG4gICAgICAgIGFnZTogMCxcbiAgICAgICAgdmFuaXNoZXNPZmZTb3VyY2U6IGZhbHNlLCAvLyBLZXkgY2x1ZTogc3RheXMgdmlzaWJsZSBPRkYtU09VUkNFIVxuICAgICAgICBiZWFtVmVyaWZpZWQ6IGZhbHNlLFxuICAgICAgICBjbGFzc2lmaWVkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHN1YnR5cGUgPT09ICdwdWxzYXInKSB7XG4gICAgICBjb25zdCBiYXNlRnJlcSA9IGZvcmNlZEZyZXEgPz8gdGhpcy5yYW5kUmFuZ2UoMC4yNSwgMC43Mik7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZCxcbiAgICAgICAgc3VidHlwZSxcbiAgICAgICAgY2F0ZWdvcnk6ICduYXR1cmFsJyxcbiAgICAgICAgbGFiZWw6ICdNaWxsaXNlY29uZCBQdWxzYXInLFxuICAgICAgICBiYXNlRnJlcSxcbiAgICAgICAgY3VycmVudEZyZXE6IGJhc2VGcmVxLFxuICAgICAgICBkcmlmdFBlclNlYzogMCxcbiAgICAgICAgY3VydmVBbXA6IDAsXG4gICAgICAgIGN1cnZlU3BlZWQ6IDAsXG4gICAgICAgIGJhbmR3aWR0aDogMC4xNiwgLy8gV2lkZSBicm9hZGJhbmQgYnVyc3RcbiAgICAgICAgc3RyZW5ndGg6IHRoaXMucmFuZFJhbmdlKDAuNjgsIDAuODUpLFxuICAgICAgICBwdWxzZVBlcmlvZDogdGhpcy5yYW5kUmFuZ2UoMS4wNSwgMS41NSksXG4gICAgICAgIHB1bHNlRHV0eTogMC4yNCxcbiAgICAgICAgcGhhc2U6IHRoaXMucmFuZCgpLFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIHZhbmlzaGVzT2ZmU291cmNlOiB0cnVlLFxuICAgICAgICBiZWFtVmVyaWZpZWQ6IGZhbHNlLFxuICAgICAgICBjbGFzc2lmaWVkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHN1YnR5cGUgPT09ICdoeWRyb3h5bF9tYXNlcicpIHtcbiAgICAgIGNvbnN0IGJhbmQgPSBIWURST1hZTF9NQVNFUl9CQU5EU1swXTtcbiAgICAgIGNvbnN0IGJhc2VGcmVxID0gZm9yY2VkRnJlcSA/PyB0aGlzLnJhbmRSYW5nZShiYW5kWzBdICsgMC4wMTgsIGJhbmRbMV0gLSAwLjAxOCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZCxcbiAgICAgICAgc3VidHlwZSxcbiAgICAgICAgY2F0ZWdvcnk6ICduYXR1cmFsJyxcbiAgICAgICAgbGFiZWw6ICdIeWRyb3h5bCAoT0gpIE1hc2VyIENsb3VkJyxcbiAgICAgICAgYmFzZUZyZXEsXG4gICAgICAgIGN1cnJlbnRGcmVxOiBiYXNlRnJlcSxcbiAgICAgICAgZHJpZnRQZXJTZWM6IHRoaXMucmFuZFJhbmdlKC0wLjAwMDUsIDAuMDAwNSksIC8vIE5lYXJseSBzdGF0aW9uYXJ5XG4gICAgICAgIGN1cnZlQW1wOiAwLFxuICAgICAgICBjdXJ2ZVNwZWVkOiAwLFxuICAgICAgICBiYW5kd2lkdGg6IDAuMDE2LCAvLyBOb3RpY2VhYmx5IGZ1enppZXIgdGhhbiAxLUh6IHRlY2hub3NpZ25hdHVyZVxuICAgICAgICBzdHJlbmd0aDogdGhpcy5yYW5kUmFuZ2UoMC42MiwgMC44MiksXG4gICAgICAgIHB1bHNlUGVyaW9kOiAwLFxuICAgICAgICBwdWxzZUR1dHk6IDEsXG4gICAgICAgIHBoYXNlOiB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIHZhbmlzaGVzT2ZmU291cmNlOiB0cnVlLFxuICAgICAgICBiZWFtVmVyaWZpZWQ6IGZhbHNlLFxuICAgICAgICBjbGFzc2lmaWVkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gQXJ0aWZpY2lhbCBUZWNobm9zaWduYXR1cmUhXG4gICAgY29uc3QgYmFzZUZyZXEgPSBmb3JjZWRGcmVxID8/IHRoaXMucGlja0NsZWFyRnJlcSgpO1xuICAgIGNvbnN0IGRpciA9IGJhc2VGcmVxID4gMC41ID8gLTEgOiAxO1xuICAgIGNvbnN0IGRyaWZ0TWFnID0gdGhpcy5yYW5kUmFuZ2UoMC4wMDU1LCAwLjAxMTUpO1xuICAgIHJldHVybiB7XG4gICAgICBpZCxcbiAgICAgIHN1YnR5cGU6ICd0ZWNobm9zaWduYXR1cmUnLFxuICAgICAgY2F0ZWdvcnk6ICd0ZWNobm9zaWduYXR1cmUnLFxuICAgICAgbGFiZWw6IGAke3NlYy5zdGFyU3lzdGVtfSBOYXJyb3diYW5kIEJlYWNvbmAsXG4gICAgICBiYXNlRnJlcSxcbiAgICAgIGN1cnJlbnRGcmVxOiBiYXNlRnJlcSxcbiAgICAgIGRyaWZ0UGVyU2VjOiBkaXIgKiBkcmlmdE1hZyxcbiAgICAgIGN1cnZlQW1wOiB0aGlzLnNlY3RvckluZGV4ID49IDIgPyAwLjAxMiA6IDAuMDA0LFxuICAgICAgY3VydmVTcGVlZDogMC4xNCxcbiAgICAgIGJhbmR3aWR0aDogMC4wMDI0LCAvLyBSYXpvci10aGluIH4xIEh6IHN0eWxlXG4gICAgICBzdHJlbmd0aDogdGhpcy5yYW5kUmFuZ2UoMC42NCwgMC44OCkgKiBmYWludFNjYWxlLFxuICAgICAgcHVsc2VQZXJpb2Q6IDAsXG4gICAgICBwdWxzZUR1dHk6IDEsXG4gICAgICBwaGFzZTogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGFnZTogMCxcbiAgICAgIHZhbmlzaGVzT2ZmU291cmNlOiB0cnVlLFxuICAgICAgYmVhbVZlcmlmaWVkOiBmYWxzZSxcbiAgICAgIGNsYXNzaWZpZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBpY2tDbGVhckZyZXEoKTogbnVtYmVyIHtcbiAgICBmb3IgKGxldCB0cmllcyA9IDA7IHRyaWVzIDwgMjA7IHRyaWVzKyspIHtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLnJhbmRSYW5nZSgwLjIyLCAwLjcyKTtcbiAgICAgIGNvbnN0IHRvb0Nsb3NlID0gdGhpcy5zaWduYWxzLnNvbWUoKHMpID0+ICFzLmNsYXNzaWZpZWQgJiYgTWF0aC5hYnMocy5jdXJyZW50RnJlcSAtIGYpIDwgMC4wOCk7XG4gICAgICBpZiAoIXRvb0Nsb3NlICYmICF0aGlzLmlzSW5FYXJ0aEJhbmQoZikpIHJldHVybiBmO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5yYW5kUmFuZ2UoMC4yNCwgMC43MCk7XG4gIH1cblxuICB0cmlnZ2VyQ29uY2VwdE9uY2UoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Qb3B1cHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IHBvcHVwID0gQ09OQ0VQVF9QT1BVUFNbaWRdO1xuICAgIGlmICghcG9wdXApIHJldHVybjtcbiAgICB0aGlzLnNlZW5Qb3B1cHMuYWRkKGlkKTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gcG9wdXA7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Db25jZXB0UG9wdXA/Lihwb3B1cCk7XG4gIH1cblxuICBkaXNtaXNzUG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBzZXRSZXRpY2xlRnJlcShub3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMC4wMSwgTWF0aC5taW4oMC45OSwgbm9ybSkpO1xuICAgIHRoaXMucmV0aWNsZUZyZXEgPSBjbGFtcGVkO1xuXG4gICAgY29uc3QgbG9ja2VkID0gdGhpcy5nZXRMb2NrZWRTaWduYWwoKTtcbiAgICBpZiAobG9ja2VkKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNpZ25hbExvY2tlZD8uKGxvY2tlZCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgJiYgbG9ja2VkLnR1dG9yaWFsVGFnID09PSAnZWFydGhfZGVtbycpIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgxKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiBsb2NrZWQudHV0b3JpYWxUYWcgPT09ICd0ZWNobm9fZGVtbycpIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHNldFZpZXdDZW50ZXIobm9ybTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3Q2VudGVyID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbm9ybSkpO1xuICB9XG5cbiAgc2V0Wm9vbSh6b29tOiAxIHwgMiB8IDQpOiB2b2lkIHtcbiAgICB0aGlzLnpvb20gPSB6b29tO1xuICAgIHRoaXMudmlld0NlbnRlciA9IHRoaXMucmV0aWNsZUZyZXE7XG4gIH1cblxuICB0b2dnbGVFYXJ0aEZpbHRlcigpOiBib29sZWFuIHtcbiAgICB0aGlzLmVhcnRoRmlsdGVyT24gPSAhdGhpcy5lYXJ0aEZpbHRlck9uO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIHRoaXMuZWFydGhGaWx0ZXJPbikge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFjaz8uKFxuICAgICAgICAnRWFydGggUkZJIEZpbHRlciBhY3RpdmUhIEN5YW4gdGVycmVzdHJpYWwgYmFuZHMgYXJlIG5vdyBkaW1tZWQuIENsaWNrIFwiRWFydGggUkZJXCIgdG8gbG9nIGl0LCBvciBpbnNwZWN0IHRoZSBzbGFudGVkIGJlYWNvbiEnLFxuICAgICAgICAnaW5mbycsXG4gICAgICApO1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoMik7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICAgIHJldHVybiB0aGlzLmVhcnRoRmlsdGVyT247XG4gIH1cblxuICB0b2dnbGVNYXNlckZpbHRlcigpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hc2VyRmlsdGVyT24gPSAhdGhpcy5tYXNlckZpbHRlck9uO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICAgIHJldHVybiB0aGlzLm1hc2VyRmlsdGVyT247XG4gIH1cblxuICB0b2dnbGVBdmVyYWdpbmcoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdmVyYWdpbmdPbiA9ICF0aGlzLmF2ZXJhZ2luZ09uO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICAgIHJldHVybiB0aGlzLmF2ZXJhZ2luZ09uO1xuICB9XG5cbiAgcnVuTXVsdGlCZWFtQ2hlY2soKTogeyBvazogYm9vbGVhbjsgbWVzc2FnZTogc3RyaW5nOyBpc0RlZXBTcGFjZTogYm9vbGVhbiB9IHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFNlY3Rvci5hbGxvd011bHRpQmVhbSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCBtZXNzYWdlOiAnTXVsdGktQmVhbSB1bmxvY2tzIGluIFNlY3RvciAzIChUUkFQUElTVC0xKS4nLCBpc0RlZXBTcGFjZTogZmFsc2UgfTtcbiAgICB9XG4gICAgY29uc3QgbG9ja2VkID0gdGhpcy5nZXRMb2NrZWRTaWduYWwoKTtcbiAgICBpZiAoIWxvY2tlZCkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCBtZXNzYWdlOiAnTG9jayBvbnRvIGEgc2lnbmFsIG9uIHRoZSB3YXRlcmZhbGwgZmlyc3QuJywgaXNEZWVwU3BhY2U6IGZhbHNlIH07XG4gICAgfVxuICAgIHRoaXMuYmVhbUNoZWNrVGltZXIgPSAyLjA7XG4gICAgdGhpcy5iZWFtQ2hlY2tUYXJnZXRJZCA9IGxvY2tlZC5pZDtcbiAgICBsb2NrZWQuYmVhbVZlcmlmaWVkID0gdHJ1ZTtcbiAgICBjb25zdCBpc0RlZXBTcGFjZSA9IGxvY2tlZC52YW5pc2hlc09mZlNvdXJjZTtcbiAgICB0aGlzLmJlYW1DaGVja01lc3NhZ2UgPSBpc0RlZXBTcGFjZVxuICAgICAgPyAnT0ZGLVNPVVJDRTogU2lnbmFsIFZBTklTSEVEISBDb25maXJtZWQgZGVlcC1zcGFjZSBvcmlnaW4uJ1xuICAgICAgOiAnT0ZGLVNPVVJDRTogU2lnbmFsIFNUSUxMIFBSRVNFTlQhIExvY2FsIEVhcnRoIHNhdGVsbGl0ZSBsZWFrYWdlLic7XG4gICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFjaz8uKHRoaXMuYmVhbUNoZWNrTWVzc2FnZSwgaXNEZWVwU3BhY2UgPyAnb2snIDogJ3dhcm4nKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgICByZXR1cm4geyBvazogdHJ1ZSwgbWVzc2FnZTogdGhpcy5iZWFtQ2hlY2tNZXNzYWdlLCBpc0RlZXBTcGFjZSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWwobmV4dFN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gbmV4dFN0ZXA7XG4gICAgdGhpcy5jYWxsYmFja3Mub25UdXRvcmlhbEFkdmFuY2U/LihuZXh0U3RlcCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBnZXRMb2NrZWRTaWduYWwoKTogQWN0aXZlU2lnbmFsIHwgbnVsbCB7XG4gICAgY29uc3QgbG9ja1RvbGVyYW5jZSA9IDAuMDM4IC8gdGhpcy56b29tO1xuICAgIGxldCBiZXN0OiBBY3RpdmVTaWduYWwgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcblxuICAgIGZvciAoY29uc3Qgc2lnIG9mIHRoaXMuc2lnbmFscykge1xuICAgICAgaWYgKHNpZy5jbGFzc2lmaWVkKSBjb250aW51ZTtcbiAgICAgIC8vIEZvciBicm9hZGJhbmQgcHVsc2FycywgYWxsb3cgbG9ja2luZyBhbnl3aGVyZSBhY3Jvc3MgdGhlaXIgYmFuZHdpZHRoXG4gICAgICBjb25zdCB0b2wgPSBNYXRoLm1heChsb2NrVG9sZXJhbmNlLCBzaWcuYmFuZHdpZHRoICogMC42NSk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoc2lnLmN1cnJlbnRGcmVxIC0gdGhpcy5yZXRpY2xlRnJlcSk7XG4gICAgICBpZiAoZGlzdCA8PSB0b2wgJiYgZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3QgPSBzaWc7XG4gICAgICAgIGJlc3REaXN0ID0gZGlzdDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBnZXRFZmZlY3RpdmVTaWduYWxQb3dlcihzaWc6IEFjdGl2ZVNpZ25hbCk6IG51bWJlciB7XG4gICAgaWYgKHNpZy5jbGFzc2lmaWVkKSByZXR1cm4gMDtcbiAgICBsZXQgcG93ZXIgPSBzaWcuc3RyZW5ndGg7XG5cbiAgICAvLyBNdWx0aS1iZWFtIE9GRi1TT1VSQ0UgY2hlY2sgaGlkZXMgdHJ1ZSBkZWVwLXNwYWNlIHNpZ25hbHMgd2hpbGUgYWN0aXZlXG4gICAgaWYgKHRoaXMuYmVhbUNoZWNrVGltZXIgPiAwICYmIHNpZy52YW5pc2hlc09mZlNvdXJjZSkge1xuICAgICAgcmV0dXJuIDAuMDI7XG4gICAgfVxuXG4gICAgLy8gUHVsc2UgbW9kdWxhdGlvblxuICAgIGlmIChzaWcucHVsc2VQZXJpb2QgPiAwKSB7XG4gICAgICBjb25zdCBjeWNsZSA9ICgodGhpcy5zaGlmdFRpbWUgKyBzaWcucGhhc2UpICUgc2lnLnB1bHNlUGVyaW9kKSAvIHNpZy5wdWxzZVBlcmlvZDtcbiAgICAgIGlmIChjeWNsZSA+IHNpZy5wdWxzZUR1dHkpIHtcbiAgICAgICAgcG93ZXIgKj0gMC4wODtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBOb3RjaCBmaWx0ZXIgYXR0ZW51YXRpb25cbiAgICBpZiAodGhpcy5lYXJ0aEZpbHRlck9uICYmIHRoaXMuaXNJbkVhcnRoQmFuZChzaWcuY3VycmVudEZyZXEpICYmIHNpZy5jYXRlZ29yeSA9PT0gJ2VhcnRoJykge1xuICAgICAgcG93ZXIgKj0gMC4xODtcbiAgICB9XG4gICAgaWYgKHRoaXMubWFzZXJGaWx0ZXJPbiAmJiB0aGlzLmlzSW5NYXNlckJhbmQoc2lnLmN1cnJlbnRGcmVxKSAmJiBzaWcuc3VidHlwZSA9PT0gJ2h5ZHJveHlsX21hc2VyJykge1xuICAgICAgcG93ZXIgKj0gMC4xODtcbiAgICB9XG5cbiAgICAvLyBTaWduYWwgYXZlcmFnaW5nIGJvb3N0cyBuYXJyb3diYW5kIGNsYXJpdHkgcmVsYXRpdmUgdG8gbm9pc2VcbiAgICBpZiAodGhpcy5hdmVyYWdpbmdPbiAmJiBzaWcuYmFuZHdpZHRoIDwgMC4wMikge1xuICAgICAgcG93ZXIgPSBNYXRoLm1pbigxLjAsIHBvd2VyICogMS4xOCk7XG4gICAgfVxuICAgIHJldHVybiBwb3dlcjtcbiAgfVxuXG4gIGdldEVmZmVjdGl2ZU5vaXNlRmxvb3IoKTogbnVtYmVyIHtcbiAgICBjb25zdCBzZWMgPSB0aGlzLmN1cnJlbnRTZWN0b3I7XG4gICAgbGV0IG5vaXNlID0gc2VjLmJhc2VOb2lzZSArIHRoaXMuc3Rvcm1JbnRlbnNpdHkgKiAwLjYyO1xuICAgIGlmICh0aGlzLmF2ZXJhZ2luZ09uKSB7XG4gICAgICBub2lzZSAqPSAwLjI4O1xuICAgIH1cbiAgICByZXR1cm4gTWF0aC5taW4oMC45NSwgTWF0aC5tYXgoMC4wNSwgbm9pc2UpKTtcbiAgfVxuXG4gIGdldFRlbGVtZXRyeSgpOiBUZWxlbWV0cnlSZWFkb3V0IHtcbiAgICBjb25zdCBsb2NrZWQgPSB0aGlzLmdldExvY2tlZFNpZ25hbCgpO1xuICAgIGNvbnN0IG5vaXNlID0gdGhpcy5nZXRFZmZlY3RpdmVOb2lzZUZsb29yKCk7XG4gICAgY29uc3QgZnJlcU1oeiA9IHRoaXMubm9ybVRvTWh6KHRoaXMucmV0aWNsZUZyZXEpO1xuXG4gICAgaWYgKCFsb2NrZWQpIHtcbiAgICAgIGNvbnN0IGJhc2VTbnIgPSBNYXRoLm1heCgwLCAyLjIgLSBub2lzZSAqIDIuNSk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICByZXRpY2xlRnJlcU1oejogZnJlcU1oeixcbiAgICAgICAgbG9ja2VkU2lnbmFsOiBudWxsLFxuICAgICAgICBzbnJEYjogTnVtYmVyKGJhc2VTbnIudG9GaXhlZCgxKSksXG4gICAgICAgIGJhbmR3aWR0aEh6OiAwLFxuICAgICAgICBkcmlmdEh6UGVyU2VjOiAwLFxuICAgICAgICBzaWduYWxTdHJlbmd0aFBjdDogMCxcbiAgICAgICAgaW5FYXJ0aEJhbmQ6IHRoaXMuaXNJbkVhcnRoQmFuZCh0aGlzLnJldGljbGVGcmVxKSxcbiAgICAgICAgaW5NYXNlckJhbmQ6IHRoaXMuaXNJbk1hc2VyQmFuZCh0aGlzLnJldGljbGVGcmVxKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgcG93ZXIgPSB0aGlzLmdldEVmZmVjdGl2ZVNpZ25hbFBvd2VyKGxvY2tlZCk7XG4gICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLjIsIHBvd2VyIC8gTWF0aC5tYXgoMC4wNiwgbm9pc2UpKTtcbiAgICBjb25zdCBzbnJEYiA9IE1hdGgubWF4KDAuNSwgTWF0aC5taW4oMjgsIDEwICogTWF0aC5sb2cxMChyYXRpbyAqIDQuMikpKTtcbiAgICBjb25zdCBiYW5kd2lkdGhIeiA9IE1hdGgucm91bmQobG9ja2VkLmJhbmR3aWR0aCAqIHRoaXMuY3VycmVudFNlY3Rvci5zcGFuS2h6ICogNC4yKTtcbiAgICBjb25zdCBkcmlmdEh6UGVyU2VjID0gTnVtYmVyKChsb2NrZWQuZHJpZnRQZXJTZWMgKiB0aGlzLmN1cnJlbnRTZWN0b3Iuc3BhbktoeiAqIDAuNDUpLnRvRml4ZWQoMikpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHJldGljbGVGcmVxTWh6OiB0aGlzLm5vcm1Ub01oeihsb2NrZWQuY3VycmVudEZyZXEpLFxuICAgICAgbG9ja2VkU2lnbmFsOiBsb2NrZWQsXG4gICAgICBzbnJEYjogTnVtYmVyKHNuckRiLnRvRml4ZWQoMSkpLFxuICAgICAgYmFuZHdpZHRoSHo6IE1hdGgubWF4KDEsIGJhbmR3aWR0aEh6KSxcbiAgICAgIGRyaWZ0SHpQZXJTZWMsXG4gICAgICBzaWduYWxTdHJlbmd0aFBjdDogTWF0aC5yb3VuZChNYXRoLm1pbigxMDAsIHBvd2VyICogMTAwKSksXG4gICAgICBpbkVhcnRoQmFuZDogdGhpcy5pc0luRWFydGhCYW5kKGxvY2tlZC5jdXJyZW50RnJlcSksXG4gICAgICBpbk1hc2VyQmFuZDogdGhpcy5pc0luTWFzZXJCYW5kKGxvY2tlZC5jdXJyZW50RnJlcSksXG4gICAgfTtcbiAgfVxuXG4gIGNsYXNzaWZ5U2VsZWN0ZWQoY2hvc2VuOiBTaWduYWxDYXRlZ29yeSk6IENsYXNzaWZpY2F0aW9uUmVzdWx0IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0TG9ja2VkU2lnbmFsKCk7XG4gICAgaWYgKCF0YXJnZXQpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmVlZGJhY2s/LignTm8gc2lnbmFsIGxvY2tlZCEgQ2xpY2sgYSBicmlnaHQgbGluZSBvbiB0aGUgd2F0ZXJmYWxsIGZpcnN0LicsICd3YXJuJyk7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG5cbiAgICAvLyBJZiBhIHNvbGFyIHN0b3JtIGlzIGJsaW5kaW5nbHkgc3Ryb25nIGFuZCBhdmVyYWdpbmcgaXMgT0ZGLCBmYWludCB0ZWNobm9zaWduYXR1cmVzIGhhdmUgbG93IFNOUlxuICAgIGNvbnN0IHRlbGVtZXRyeSA9IHRoaXMuZ2V0VGVsZW1ldHJ5KCk7XG4gICAgaWYgKHRoaXMuc3Rvcm1JbnRlbnNpdHkgPiAwLjUgJiYgIXRoaXMuYXZlcmFnaW5nT24gJiYgdGFyZ2V0LnN0cmVuZ3RoIDwgMC43Mikge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFjaz8uKFxuICAgICAgICAnU29sYXIgU3RhdGljIFN0b3JtIGlzIGRyb3duaW5nIHRoaXMgc2lnbmFsISBUdXJuIE9OIFNpZ25hbCBBdmVyYWdpbmcgZmlyc3QgdG8gcmFpc2UgU05SLicsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICk7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2UmFuayA9IHRoaXMucmFua1RpdGxlO1xuICAgIGNvbnN0IGNvcnJlY3QgPSB0YXJnZXQuY2F0ZWdvcnkgPT09IGNob3NlbjtcbiAgICB0YXJnZXQuY2xhc3NpZmllZCA9IHRydWU7XG4gICAgdGFyZ2V0LmNsYXNzaWZpZWRDb3JyZWN0bHkgPSBjb3JyZWN0O1xuICAgIHRhcmdldC5jbGFzc2lmaWVkQXMgPSBjaG9zZW47XG4gICAgdGhpcy50b3RhbENsYXNzaWZpZWQgKz0gMTtcblxuICAgIGxldCByZXBEZWx0YSA9IDA7XG4gICAgbGV0IGV4cGxhbmF0aW9uID0gJyc7XG4gICAgbGV0IHNlY3RvckNsZWFyZWQgPSBmYWxzZTtcblxuICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICB0aGlzLmNvcnJlY3RDbGFzc2lmaWVkICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbig2MCwgKHRoaXMuc3RyZWFrIC0gMSkgKiAxNSk7XG4gICAgICBjb25zdCBiZWFtQm9udXMgPSB0YXJnZXQuYmVhbVZlcmlmaWVkID8gMzAgOiAwO1xuXG4gICAgICBpZiAoY2hvc2VuID09PSAndGVjaG5vc2lnbmF0dXJlJykge1xuICAgICAgICByZXBEZWx0YSA9IDEwMCArIHN0cmVha0JvbnVzICsgYmVhbUJvbnVzO1xuICAgICAgICB0aGlzLmRpc2NvdmVyaWVzICs9IDE7XG4gICAgICAgIHRoaXMudG90YWxQdWJsaXNoZWQgKz0gMTtcbiAgICAgICAgZXhwbGFuYXRpb24gPSBgVmVyaWZpZWQgVGVjaG5vc2lnbmF0dXJlIHB1Ymxpc2hlZCEgUmF6b3ItdGhpbiAke3RlbGVtZXRyeS5iYW5kd2lkdGhIen0gSHogY2hhbm5lbCB3aXRoICR7dGVsZW1ldHJ5LmRyaWZ0SHpQZXJTZWN9IEh6L3MgRG9wcGxlciBkcmlmdCAoKyR7cmVwRGVsdGF9IFJlcCkuYDtcbiAgICAgIH0gZWxzZSBpZiAoY2hvc2VuID09PSAnZWFydGgnKSB7XG4gICAgICAgIHJlcERlbHRhID0gNDUgKyBNYXRoLmZsb29yKHN0cmVha0JvbnVzICogMC41KSArIGJlYW1Cb251cztcbiAgICAgICAgZXhwbGFuYXRpb24gPVxuICAgICAgICAgIHRhcmdldC5zdWJ0eXBlID09PSAnZHJpZnRpbmdfc2F0ZWxsaXRlJ1xuICAgICAgICAgICAgPyBgR3JlYXQgY2F0Y2ghIE11bHRpLUJlYW0gcHJvdmVkIHRoYXQgZHJpZnRpbmcgc2lnbmFsIHdhcyBhIGxvY2FsIEVhcnRoIHNhdGVsbGl0ZSAoKyR7cmVwRGVsdGF9IFJlcCkuYFxuICAgICAgICAgICAgOiBgRWFydGggUkZJIGxvZ2dlZCAoJHt0YXJnZXQubGFiZWx9KS4gWmVybyBEb3BwbGVyIGRyaWZ0IGNvbmZpcm1zIHRlcnJlc3RyaWFsIG9yaWdpbiAoKyR7cmVwRGVsdGF9IFJlcCkuYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJlcERlbHRhID0gNTUgKyBNYXRoLmZsb29yKHN0cmVha0JvbnVzICogMC41KTtcbiAgICAgICAgZXhwbGFuYXRpb24gPVxuICAgICAgICAgIHRhcmdldC5zdWJ0eXBlID09PSAncHVsc2FyJ1xuICAgICAgICAgICAgPyBgTmF0dXJhbCBQdWxzYXIgY2F0YWxvZ2VkISBXaWRlIGJyb2FkYmFuZCBwdWxzZXMgY29tZSBmcm9tIGEgc3Bpbm5pbmcgbmV1dHJvbiBzdGFyICgrJHtyZXBEZWx0YX0gUmVwKS5gXG4gICAgICAgICAgICA6IGBIeWRyb3h5bCBNYXNlciBsb2dnZWQhIE5hdHVyYWwgT0ggZ2FzIGNsb3VkIGVtaXNzaW9uIHdpdGggd2lkZXIgZnV6enkgYmFuZHdpZHRoICgrJHtyZXBEZWx0YX0gUmVwKS5gO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnJlcHV0YXRpb24gKz0gcmVwRGVsdGE7XG4gICAgICB0aGlzLmJlc3RSZXB1dGF0aW9uID0gTWF0aC5tYXgodGhpcy5iZXN0UmVwdXRhdGlvbiwgdGhpcy5yZXB1dGF0aW9uKTtcblxuICAgICAgLy8gVHV0b3JpYWwgYWR2YW5jZW1lbnRcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiB0YXJnZXQudHV0b3JpYWxUYWcgPT09ICdlYXJ0aF9kZW1vJykge1xuICAgICAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKDIpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzICYmIHRhcmdldC50dXRvcmlhbFRhZyA9PT0gJ3RlY2hub19kZW1vJykge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnNwYXduQ29vbGRvd24gPSAxLjA7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFjaz8uKFxuICAgICAgICAgICAgJ1RyYWluaW5nIGNvbXBsZXRlISBDb250aW51ZSBzY2FubmluZyBQcm94aW1hIENlbnRhdXJpIHRvIGZpbmQgMiBtb3JlIFRlY2hub3NpZ25hdHVyZXMuJyxcbiAgICAgICAgICAgICdvaycsXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5kaXNjb3ZlcmllcyA+PSB0aGlzLmN1cnJlbnRTZWN0b3IudGFyZ2V0RGlzY292ZXJpZXMpIHtcbiAgICAgICAgc2VjdG9yQ2xlYXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3NlY3Rvcl9jb21wbGV0ZSc7XG4gICAgICAgIHRoaXMuaGlnaGVzdFNlY3RvciA9IE1hdGgubWF4KHRoaXMuaGlnaGVzdFNlY3RvciwgTWF0aC5taW4oU0VDVE9SUy5sZW5ndGggLSAxLCB0aGlzLnNlY3RvckluZGV4ICsgMSkpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgcmVwRGVsdGEgPSAtMjU7XG4gICAgICB0aGlzLnJlcHV0YXRpb24gPSBNYXRoLm1heCgwLCB0aGlzLnJlcHV0YXRpb24gKyByZXBEZWx0YSk7XG5cbiAgICAgIGlmICh0YXJnZXQuc3VidHlwZSA9PT0gJ2RyaWZ0aW5nX3NhdGVsbGl0ZScpIHtcbiAgICAgICAgZXhwbGFuYXRpb24gPVxuICAgICAgICAgICdGYWxzZSBQb3NpdGl2ZSEgVGhhdCBzbGFudGVkIHNpZ25hbCB3YXMgYSBsb2NhbCBMRU8gRWFydGggU2F0ZWxsaXRlXHUyMDE0dXNlIE11bHRpLUJlYW0gQ2hlY2sgdG8gc2VlIGlmIGl0IHZhbmlzaGVzIE9GRi1TT1VSQ0UuJztcbiAgICAgIH0gZWxzZSBpZiAodGFyZ2V0LmNhdGVnb3J5ID09PSAnZWFydGgnKSB7XG4gICAgICAgIGV4cGxhbmF0aW9uID0gYEZhbHNlIEFsYXJtISBUaGF0IHdhcyAke3RhcmdldC5sYWJlbH0gKEVhcnRoIFJGSSkgd2l0aCAwLjAwIEh6L3Mgc3RhdGlvbmFyeSBkcmlmdC5gO1xuICAgICAgfSBlbHNlIGlmICh0YXJnZXQuY2F0ZWdvcnkgPT09ICduYXR1cmFsJykge1xuICAgICAgICBleHBsYW5hdGlvbiA9IGBNaXNjbGFzc2lmaWVkISBUaGF0IHdhcyBhIE5hdHVyYWwgQ29zbWljICR7dGFyZ2V0LmxhYmVsfVx1MjAxNHRvbyB3aWRlL2Jyb2FkYmFuZCB0byBiZSBhIDEtSHogYmVhY29uLmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBleHBsYW5hdGlvbiA9XG4gICAgICAgICAgJ01pc3NlZCBEaXNjb3ZlcnkhIFRoYXQgcmF6b3ItdGhpbiBzbGFudGVkIGxpbmUgd2l0aCBzbW9vdGggRG9wcGxlciBkcmlmdCB3YXMgYSBnZW51aW5lIFRlY2hub3NpZ25hdHVyZSEnO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBuZXdSYW5rID0gdGhpcy5yYW5rVGl0bGU7XG4gICAgY29uc3QgcmFua1VwVGl0bGUgPSBuZXdSYW5rICE9PSBwcmV2UmFuayAmJiByZXBEZWx0YSA+IDAgPyBuZXdSYW5rIDogbnVsbDtcblxuICAgIHRoaXMuY2FsbGJhY2tzLm9uRmVlZGJhY2s/LihleHBsYW5hdGlvbiwgY29ycmVjdCA/ICdvaycgOiAnZXJyJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgY29ycmVjdCxcbiAgICAgIHNpZ25hbDogdGFyZ2V0LFxuICAgICAgY2hvc2VuLFxuICAgICAgcmVwdXRhdGlvbkRlbHRhOiByZXBEZWx0YSxcbiAgICAgIGV4cGxhbmF0aW9uLFxuICAgICAgc2VjdG9yQ2xlYXJlZCxcbiAgICAgIHJhbmtVcFRpdGxlLFxuICAgIH07XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuYWN0aXZlUG9wdXApIHJldHVybjtcblxuICAgIC8vIE9uIHRpdGxlIHNjcmVlbiwga2VlcCBkZW1vIHNpZ25hbHMgZHJpZnRpbmcgc21vb3RobHlcbiAgICBjb25zdCB0aW1lU2NhbGUgPSB0aGlzLmF2ZXJhZ2luZ09uID8gMC41IDogMS4wO1xuICAgIGNvbnN0IHNpbUR0ID0gY2xhbXBlZER0ICogdGltZVNjYWxlO1xuICAgIHRoaXMuc2hpZnRUaW1lICs9IHNpbUR0O1xuXG4gICAgaWYgKHRoaXMuYmVhbUNoZWNrVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJlYW1DaGVja1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5iZWFtQ2hlY2tUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gTW92ZSBhbGwgYWN0aXZlIHNpZ25hbHNcbiAgICBmb3IgKGNvbnN0IHNpZyBvZiB0aGlzLnNpZ25hbHMpIHtcbiAgICAgIHNpZy5hZ2UgKz0gc2ltRHQ7XG4gICAgICBpZiAoc2lnLmRyaWZ0UGVyU2VjICE9PSAwIHx8IHNpZy5jdXJ2ZUFtcCAhPT0gMCkge1xuICAgICAgICBjb25zdCBsaW5lYXIgPSBzaWcuYmFzZUZyZXEgKyBzaWcuZHJpZnRQZXJTZWMgKiBzaWcuYWdlO1xuICAgICAgICBjb25zdCBjdXJ2ZSA9IHNpZy5jdXJ2ZUFtcCAqIE1hdGguc2luKHNpZy5hZ2UgKiBzaWcuY3VydmVTcGVlZCArIHNpZy5waGFzZSk7XG4gICAgICAgIGxldCBuZXh0RnJlcSA9IGxpbmVhciArIGN1cnZlO1xuICAgICAgICAvLyBXcmFwIGdlbnRseSBpZiBhIGRyaWZ0aW5nIHNpZ25hbCBoaXRzIHRoZSBiYW5kIGVkZ2VcbiAgICAgICAgaWYgKG5leHRGcmVxIDwgMC4wNCkge1xuICAgICAgICAgIHNpZy5iYXNlRnJlcSArPSAwLjkwO1xuICAgICAgICAgIG5leHRGcmVxICs9IDAuOTA7XG4gICAgICAgIH0gZWxzZSBpZiAobmV4dEZyZXEgPiAwLjk2KSB7XG4gICAgICAgICAgc2lnLmJhc2VGcmVxIC09IDAuOTA7XG4gICAgICAgICAgbmV4dEZyZXEgLT0gMC45MDtcbiAgICAgICAgfVxuICAgICAgICBzaWcuY3VycmVudEZyZXEgPSBuZXh0RnJlcTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gU29sYXIgU3RhdGljIFN0b3JtIGN5Y2xlIChTZWN0b3IgMispXG4gICAgY29uc3Qgc2VjID0gdGhpcy5jdXJyZW50U2VjdG9yO1xuICAgIGlmIChzZWMuYWxsb3dTdG9ybXMgJiYgIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3Rvcm1UaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAoIXRoaXMuc3Rvcm1BY3RpdmUgJiYgdGhpcy5zdG9ybVRpbWVyID49IHNlYy5zdG9ybUludGVydmFsU2VjKSB7XG4gICAgICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLnN0b3JtVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0b3JtU3RhcnQ/LigpO1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnc29sYXJfc3Rvcm0nKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3Rvcm1BY3RpdmUgJiYgdGhpcy5zdG9ybVRpbWVyID49IHNlYy5zdG9ybUR1cmF0aW9uU2VjKSB7XG4gICAgICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zdG9ybVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFjaz8uKCdTb2xhciBTdGF0aWMgU3Rvcm0gc3Vic2lkaW5nLiBTa3kgY2xhcml0eSByZXR1cm5pbmcgdG8gbm9ybWFsLicsICdpbmZvJyk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0b3JtQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgdGFyZ2V0U3Rvcm0gPSB0aGlzLnN0b3JtQWN0aXZlID8gMSA6IDA7XG4gICAgdGhpcy5zdG9ybUludGVuc2l0eSArPSAodGFyZ2V0U3Rvcm0gLSB0aGlzLnN0b3JtSW50ZW5zaXR5KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDIuMik7XG5cbiAgICAvLyBDbGVhbiB1cCBvbGQgY2xhc3NpZmllZCBzaWduYWxzICYgcmVzcGF3biBmcmVzaCBvbmVzXG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLnNpZ25hbHMgPSB0aGlzLnNpZ25hbHMuZmlsdGVyKChzKSA9PiAhcy5jbGFzc2lmaWVkIHx8IHMuYWdlIDwgMTIwKTtcbiAgICAgIGNvbnN0IGFjdGl2ZVVuY2xhc3NpZmllZCA9IHRoaXMuc2lnbmFscy5maWx0ZXIoKHMpID0+ICFzLmNsYXNzaWZpZWQpO1xuICAgICAgdGhpcy5zcGF3bkNvb2xkb3duIC09IGNsYW1wZWREdDtcblxuICAgICAgaWYgKHRoaXMuc3Bhd25Db29sZG93biA8PSAwICYmIGFjdGl2ZVVuY2xhc3NpZmllZC5sZW5ndGggPCBzZWMubWF4QWN0aXZlU2lnbmFscykge1xuICAgICAgICB0aGlzLnNwYXduTmV4dFNpZ25hbCgpO1xuICAgICAgICB0aGlzLnNwYXduQ29vbGRvd24gPSAyLjg7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5leHRTaWduYWwoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VjID0gdGhpcy5jdXJyZW50U2VjdG9yO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2lnbmFscy5maWx0ZXIoKHMpID0+ICFzLmNsYXNzaWZpZWQpO1xuICAgIGNvbnN0IGhhc1RlY2hubyA9IGFjdGl2ZS5zb21lKChzKSA9PiBzLmNhdGVnb3J5ID09PSAndGVjaG5vc2lnbmF0dXJlJyk7XG5cbiAgICBpZiAoIWhhc1RlY2hubykge1xuICAgICAgdGhpcy5zaWduYWxzLnB1c2godGhpcy5jcmVhdGVTaWduYWwoJ3RlY2hub3NpZ25hdHVyZScpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwb29sOiBTaWduYWxTdWJ0eXBlW10gPSBbJ2NlbGxfdG93ZXInLCAnZ3BzX3NhdGVsbGl0ZScsICd0ZWNobm9zaWduYXR1cmUnXTtcbiAgICBpZiAoc2VjLmFsbG93UHVsc2FycykgcG9vbC5wdXNoKCdwdWxzYXInKTtcbiAgICBpZiAoc2VjLmFsbG93TWFzZXJzKSBwb29sLnB1c2goJ2h5ZHJveHlsX21hc2VyJyk7XG4gICAgaWYgKHNlYy5hbGxvd011bHRpQmVhbSkgcG9vbC5wdXNoKCdkcmlmdGluZ19zYXRlbGxpdGUnKTtcblxuICAgIGNvbnN0IHBpY2sgPSBwb29sW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBwb29sLmxlbmd0aCldO1xuICAgIGNvbnN0IHNpZyA9IHRoaXMuY3JlYXRlU2lnbmFsKHBpY2spO1xuICAgIHRoaXMuc2lnbmFscy5wdXNoKHNpZyk7XG5cbiAgICBpZiAocGljayA9PT0gJ3B1bHNhcicpIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdwdWxzYXInKTtcbiAgICBpZiAocGljayA9PT0gJ2h5ZHJveHlsX21hc2VyJykgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2h5ZHJveHlsX21hc2VyJyk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgdGVsID0gdGhpcy5nZXRUZWxlbWV0cnkoKTtcbiAgICBjb25zdCBsb2NrZWQgPSB0aGlzLmdldExvY2tlZFNpZ25hbCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMucmVwdXRhdGlvbixcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgc2VjdG9ySW5kZXg6IHRoaXMuc2VjdG9ySW5kZXgsXG4gICAgICBzZWN0b3JOYW1lOiB0aGlzLmN1cnJlbnRTZWN0b3IubmFtZSxcbiAgICAgIHJhbmtUaXRsZTogdGhpcy5yYW5rVGl0bGUsXG4gICAgICBkaXNjb3ZlcmllczogdGhpcy5kaXNjb3ZlcmllcyxcbiAgICAgIHRhcmdldERpc2NvdmVyaWVzOiB0aGlzLmN1cnJlbnRTZWN0b3IudGFyZ2V0RGlzY292ZXJpZXMsXG4gICAgICBzbnJEYjogdGVsLnNuckRiLFxuICAgICAgc3Rvcm1BY3RpdmU6IHRoaXMuc3Rvcm1BY3RpdmUsXG4gICAgICBhdmVyYWdpbmdPbjogdGhpcy5hdmVyYWdpbmdPbixcbiAgICAgIGVhcnRoRmlsdGVyT246IHRoaXMuZWFydGhGaWx0ZXJPbixcbiAgICAgIG1hc2VyRmlsdGVyT246IHRoaXMubWFzZXJGaWx0ZXJPbixcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0aGlzLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICByZXRpY2xlRnJlcTogTnVtYmVyKHRoaXMucmV0aWNsZUZyZXEudG9GaXhlZCg0KSksXG4gICAgICAgIHpvb206IHRoaXMuem9vbSxcbiAgICAgICAgbG9ja2VkU2lnbmFsSWQ6IGxvY2tlZCA/IGxvY2tlZC5pZCA6IG51bGwsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHTE9TU0FSWV9URVJNUywgU0VDVE9SUywgU0VUSV9GVU5fRkFDVFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgT2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBTZXRpU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRQb3B1cCwgU2lnbmFsQ2F0ZWdvcnkgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgV2F0ZXJmYWxsUmVuZGVyZXIgfSBmcm9tICcuL3dhdGVyZmFsbCc7XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVVJIHtcbiAgcHJpdmF0ZSBzaW06IFNldGlTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBPYnNlcnZhdG9yeUF1ZGlvO1xuICBwcml2YXRlIHdhdGVyZmFsbDogV2F0ZXJmYWxsUmVuZGVyZXI7XG4gIHByaXZhdGUgb25TYXZlUmVxdWVzdDogKCkgPT4gdm9pZDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtc2tpcCcpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIGh1ZFNlY3RvckxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWN0b3ItbGFiZWwnKSE7XG4gIHByaXZhdGUgaHVkVGFyZ2V0VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10YXJnZXQtdmFsJykhO1xuICBwcml2YXRlIGh1ZFJhbmtMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmFuay1sYWJlbCcpITtcbiAgcHJpdmF0ZSBodWRSZXBWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlcC12YWwnKSE7XG4gIHByaXZhdGUgaHVkTGl2ZXNQaXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1saXZlcy1waXBzJykhO1xuICBwcml2YXRlIGh1ZFNuclZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc25yLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRTbnJCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNuci1iYXInKSE7XG5cbiAgcHJpdmF0ZSBpbnNwRnJlcSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLWZyZXEnKSE7XG4gIHByaXZhdGUgaW5zcFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBpbnNwQncgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1idycpITtcbiAgcHJpdmF0ZSBpbnNwRHJpZnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1kcmlmdCcpITtcbiAgcHJpdmF0ZSBidG5NdWx0aWJlYW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11bHRpYmVhbScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZnJlcVNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcmVxLXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgem9vbUJ0bnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuem9vbS1idG4nKSk7XG5cbiAgcHJpdmF0ZSBidG5FYXJ0aEZpbHRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWFydGgtZmlsdGVyJykhO1xuICBwcml2YXRlIGJ0bk1hc2VyRmlsdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tYXNlci1maWx0ZXInKSE7XG4gIHByaXZhdGUgYnRuQXZlcmFnaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hdmVyYWdpbmcnKSE7XG4gIHByaXZhdGUgYmFkZ2VFYXJ0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWRnZS1lYXJ0aCcpITtcbiAgcHJpdmF0ZSBiYWRnZU1hc2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLW1hc2VyJykhO1xuICBwcml2YXRlIGJhZGdlQXZnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLWF2ZycpITtcblxuICBwcml2YXRlIGJ0bkNsYXNzRWFydGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsYXNzLWVhcnRoJykhO1xuICBwcml2YXRlIGJ0bkNsYXNzTmF0dXJhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3MtbmF0dXJhbCcpITtcbiAgcHJpdmF0ZSBidG5DbGFzc1RlY2hubyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3MtdGVjaG5vJykhO1xuXG4gIHByaXZhdGUgZmVlZGJhY2tUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10b2FzdCcpITtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICBwcml2YXRlIHR1dG9yaWFsRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1kb2NrJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIHR1dEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWhpbnQnKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSE7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgY29uY2VwdFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpcCcpITtcbiAgcHJpdmF0ZSBidG5Db25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSE7XG4gIHByaXZhdGUgYnRuQ29uY2VwdEdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LWdsb3NzYXJ5JykhO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHRHbG9zc2FyeUlkOiBzdHJpbmcgfCB1bmRlZmluZWQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhO1xuXG4gIHByaXZhdGUgc3VtbWFyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgc3VtbWFyeUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYmFkZ2UnKSE7XG4gIHByaXZhdGUgc3VtbWFyeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgc3VtbWFyeVN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3RhdHMnKSE7XG4gIHByaXZhdGUgc3VtbWFyeUZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1mYWN0JykhO1xuICBwcml2YXRlIGJ0blN1bW1hcnlOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LW5leHQnKSE7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgc2ltOiBTZXRpU2ltdWxhdGlvbixcbiAgICBhdWRpbzogT2JzZXJ2YXRvcnlBdWRpbyxcbiAgICB3YXRlcmZhbGw6IFdhdGVyZmFsbFJlbmRlcmVyLFxuICAgIG9uU2F2ZVJlcXVlc3Q6ICgpID0+IHZvaWQsXG4gICkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLndhdGVyZmFsbCA9IHdhdGVyZmFsbDtcbiAgICB0aGlzLm9uU2F2ZVJlcXVlc3QgPSBvblNhdmVSZXF1ZXN0O1xuXG4gICAgdGhpcy5idWlsZEdsb3NzYXJ5TGlzdCgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVmcmVzaEFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdsb3NzYXJ5TGlzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWV9URVJNUy5tYXAoXG4gICAgICAoZykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIiBkYXRhLWdpZD1cIiR7Zy5pZH1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImctaGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZy10ZXJtXCI+JHtnLnRlcm19PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZy10YWdcIiBzdHlsZT1cImNvbG9yOiR7Zy5jb2xvcn07Ym9yZGVyOjFweCBzb2xpZCAke2cuY29sb3J9NTU7XCI+JHtnLnNob3J0VGFnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnLWRlZlwiPiR7Zy5wbGFpbkRlZmluaXRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnLW1ldGFcIj48c3Ryb25nPkhvdyB0byBzcG90Ojwvc3Ryb25nPiAke2cuaG93VG9TcG90fTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZy1yZWFsXCI+PHN0cm9uZz5SZWFsIFNFVEk6PC9zdHJvbmc+ICR7Zy5yZWFsV29ybGROb3RlfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYCxcbiAgICApLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBdWRpbzogT0ZGJyA6ICdBdWRpbzogT04nO1xuICAgICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ211dGVkJywgbXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VHbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5nbG9zc2FyeU1vZGFsKSB0aGlzLmNsb3NlR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIC8vIElubGluZSB2b2NhYnVsYXJ5IGNoaXBzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy52b2NhYi1jaGlwJykuZm9yRWFjaCgoY2hpcCkgPT4ge1xuICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoY2hpcC5kYXRhc2V0Lmdsb3NzYXJ5KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gVHVuaW5nIHNsaWRlclxuICAgIHRoaXMuZnJlcVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IG5vcm0gPSBOdW1iZXIodGhpcy5mcmVxU2xpZGVyLnZhbHVlKSAvIDEwMDtcbiAgICAgIHRoaXMuc2ltLnNldFJldGljbGVGcmVxKG5vcm0pO1xuICAgICAgaWYgKHRoaXMuc2ltLnpvb20gPiAxKSB7XG4gICAgICAgIHRoaXMuc2ltLnNldFZpZXdDZW50ZXIobm9ybSk7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUdW5lKCk7XG4gICAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICB9KTtcblxuICAgIC8vIFpvb20gYnV0dG9uc1xuICAgIHRoaXMuem9vbUJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHogPSBOdW1iZXIoYnRuLmRhdGFzZXQuem9vbSkgYXMgMSB8IDIgfCA0O1xuICAgICAgICB0aGlzLnNpbS5zZXRab29tKHopO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUdW5lKCk7XG4gICAgICAgIHRoaXMuem9vbUJ0bnMuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiID09PSBidG4pKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gRmlsdGVycyAmIEF2ZXJhZ2luZ1xuICAgIHRoaXMuYnRuRWFydGhGaWx0ZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS50b2dnbGVFYXJ0aEZpbHRlcigpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VHVuZSgpO1xuICAgICAgdGhpcy5yZWZyZXNoQWxsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk1hc2VyRmlsdGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0udG9nZ2xlTWFzZXJGaWx0ZXIoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVR1bmUoKTtcbiAgICAgIHRoaXMucmVmcmVzaEFsbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5BdmVyYWdpbmcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS50b2dnbGVBdmVyYWdpbmcoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUF2ZXJhZ2luZygpO1xuICAgICAgdGhpcy5yZWZyZXNoQWxsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNdWx0aS1CZWFtIFZlcmlmaWNhdGlvblxuICAgIHRoaXMuYnRuTXVsdGliZWFtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgcmVzID0gdGhpcy5zaW0ucnVuTXVsdGlCZWFtQ2hlY2soKTtcbiAgICAgIGlmIChyZXMub2spIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmVhbVZlcmlmeSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QocmVzLm1lc3NhZ2UsICd3YXJuJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZnJlc2hBbGwoKTtcbiAgICB9KTtcblxuICAgIC8vIENsYXNzaWZ5IGJ1dHRvbnNcbiAgICBjb25zdCBoYW5kbGVDbGFzc2lmeSA9IChjYXQ6IFNpZ25hbENhdGVnb3J5KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCByZXMgPSB0aGlzLnNpbS5jbGFzc2lmeVNlbGVjdGVkKGNhdCk7XG4gICAgICBpZiAoIXJlcykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAocmVzLmNvcnJlY3QpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UHVibGlzaE9rKCk7XG4gICAgICAgIHRoaXMud2F0ZXJmYWxsLnRyaWdnZXJQdWJsaXNoRmxhc2goY2F0ID09PSAndGVjaG5vc2lnbmF0dXJlJyA/ICcjMTBCOTgxJyA6ICcjMzhCREY4Jyk7XG4gICAgICAgIGlmIChyZXMucmFua1VwVGl0bGUpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlSYW5rVXAoKTtcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdChgUkFOSyBVUCEgWW91IGFyZSBub3cgYSAke3Jlcy5yYW5rVXBUaXRsZX0hYCwgJ29rJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVB1Ymxpc2hFcnIoKTtcbiAgICAgICAgdGhpcy53YXRlcmZhbGwudHJpZ2dlclB1Ymxpc2hGbGFzaCgnI0Y0M0Y1RScpO1xuICAgICAgfVxuICAgICAgdGhpcy5vblNhdmVSZXF1ZXN0KCk7XG4gICAgICB0aGlzLnJlZnJlc2hBbGwoKTtcbiAgICB9O1xuXG4gICAgdGhpcy5idG5DbGFzc0VhcnRoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlQ2xhc3NpZnkoJ2VhcnRoJykpO1xuICAgIHRoaXMuYnRuQ2xhc3NOYXR1cmFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlQ2xhc3NpZnkoJ25hdHVyYWwnKSk7XG4gICAgdGhpcy5idG5DbGFzc1RlY2huby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZUNsYXNzaWZ5KCd0ZWNobm9zaWduYXR1cmUnKSk7XG5cbiAgICAvLyBUdXRvcmlhbCBza2lwXG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnNpbS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLnNpbS5zdGFydFNlY3Rvcih0aGlzLnNpbS5zZWN0b3JJbmRleCk7XG4gICAgICB0aGlzLndhdGVyZmFsbC5wcmV3YXJtKHRoaXMuc2ltLCA2MCk7XG4gICAgICB0aGlzLnJlZnJlc2hBbGwoKTtcbiAgICB9KTtcblxuICAgIC8vIENvbmNlcHQgbW9kYWwgYnV0dG9uc1xuICAgIHRoaXMuYnRuQ29uY2VwdE9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgICAgdGhpcy5yZWZyZXNoQWxsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRHbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICB0aGlzLnNpbS5kaXNtaXNzUG9wdXAoKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KHRoaXMuYWN0aXZlQ29uY2VwdEdsb3NzYXJ5SWQpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VtbWFyeSBtb2RhbCBuZXh0IENUQVxuICAgIHRoaXMuYnRuU3VtbWFyeU5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3NlY3Rvcl9jb21wbGV0ZScpIHtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLnNpbS5zZWN0b3JJbmRleCArIDEpICUgU0VDVE9SUy5sZW5ndGg7XG4gICAgICAgIHRoaXMuc2ltLnN0YXJ0U2VjdG9yKG5leHRJZHgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaW0uc3RhcnRTZWN0b3IodGhpcy5zaW0uc2VjdG9ySW5kZXgpO1xuICAgICAgfVxuICAgICAgdGhpcy53YXRlcmZhbGwuY2xlYXJCdWZmZXIoKTtcbiAgICAgIHRoaXMud2F0ZXJmYWxsLnByZXdhcm0odGhpcy5zaW0sIDI2MCk7XG4gICAgICB0aGlzLnJlZnJlc2hBbGwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHN0YXJ0U2hpZnQoc2tpcFR1dG9yaWFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgIHRoaXMuc2ltLnN0YXJ0R2FtZShza2lwVHV0b3JpYWwpO1xuICAgIHRoaXMud2F0ZXJmYWxsLmNsZWFyQnVmZmVyKCk7XG4gICAgdGhpcy53YXRlcmZhbGwucHJld2FybSh0aGlzLnNpbSwgMjYwKTtcbiAgICB0aGlzLnJlZnJlc2hBbGwoKTtcbiAgfVxuXG4gIHNob3dDb25jZXB0UG9wdXAocG9wdXA6IENvbmNlcHRQb3B1cCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdEdsb3NzYXJ5SWQgPSBwb3B1cC5nbG9zc2FyeUlkO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gcG9wdXAuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0QmFkZ2Uuc3R5bGUuYmFja2dyb3VuZCA9IHBvcHVwLmJhZGdlQ29sb3I7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBwb3B1cC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRTdW1tYXJ5LnRleHRDb250ZW50ID0gcG9wdXAuc3VtbWFyeTtcbiAgICB0aGlzLmNvbmNlcHRUaXAudGV4dENvbnRlbnQgPSBwb3B1cC50aXA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgb3Blbkdsb3NzYXJ5KGhpZ2hsaWdodElkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LnF1ZXJ5U2VsZWN0b3JBbGwoJy5nbG9zc2FyeS1pdGVtJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IG1hdGNoID0gaGlnaGxpZ2h0SWQgJiYgZWwuZ2V0QXR0cmlidXRlKCdkYXRhLWdpZCcpID09PSBoaWdobGlnaHRJZDtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZ2hsaWdodGVkJywgQm9vbGVhbihtYXRjaCkpO1xuICAgICAgaWYgKG1hdGNoKSB7XG4gICAgICAgIGVsLnNjcm9sbEludG9WaWV3KHsgYmVoYXZpb3I6ICdzbW9vdGgnLCBibG9jazogJ2NlbnRlcicgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBjbG9zZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnb2snIHwgJ3dhcm4nIHwgJ2VycicgfCAnaW5mbycgPSAnaW5mbycpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc05hbWUgPSBgdmlzaWJsZSAke3RvbmV9YDtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSA0LjI7XG4gIH1cblxuICB0aWNrVG9hc3QoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZWZyZXNoVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IHRlbCA9IHRoaXMuc2ltLmdldFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuaHVkU25yVmFsLnRleHRDb250ZW50ID0gYCR7dGVsLnNuckRiLnRvRml4ZWQoMSl9IGRCYDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDQsICh0ZWwuc25yRGIgLyAyMikgKiAxMDApKTtcbiAgICB0aGlzLmh1ZFNuckJhci5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIHRoaXMuaW5zcEZyZXEudGV4dENvbnRlbnQgPSBgJHt0ZWwucmV0aWNsZUZyZXFNaHoudG9GaXhlZCgzKX0gTUh6YDtcbiAgICB0aGlzLmZyZXFTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLnNpbS5yZXRpY2xlRnJlcSAqIDEwMDApIC8gMTApO1xuXG4gICAgaWYgKHRlbC5sb2NrZWRTaWduYWwpIHtcbiAgICAgIGNvbnN0IHNpZyA9IHRlbC5sb2NrZWRTaWduYWw7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSBzaWcuYmVhbVZlcmlmaWVkXG4gICAgICAgID8gc2lnLnZhbmlzaGVzT2ZmU291cmNlXG4gICAgICAgICAgPyAnREVFUCBTUEFDRSdcbiAgICAgICAgICA6ICdFQVJUSCBMRUFLISdcbiAgICAgICAgOiAnTE9DS0VEJztcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy5jbGFzc05hbWUgPSBgdiAke3NpZy5iZWFtVmVyaWZpZWQgPyAoc2lnLnZhbmlzaGVzT2ZmU291cmNlID8gJ2VtZXJhbGQnIDogJ2FtYmVyJykgOiAnZW1lcmFsZCd9YDtcbiAgICAgIHRoaXMuaW5zcEJ3LnRleHRDb250ZW50ID0gYCR7dGVsLmJhbmR3aWR0aEh6fSBIemA7XG4gICAgICB0aGlzLmluc3BEcmlmdC50ZXh0Q29udGVudCA9IGAke3RlbC5kcmlmdEh6UGVyU2VjID49IDAgPyAnKycgOiAnJ30ke3RlbC5kcmlmdEh6UGVyU2VjLnRvRml4ZWQoMil9IEh6L3NgO1xuICAgICAgdGhpcy5pbnNwRHJpZnQuY2xhc3NOYW1lID0gYHYgJHtNYXRoLmFicyh0ZWwuZHJpZnRIelBlclNlYykgPj0gMC40ID8gJ2FtYmVyJyA6ICdjeWFuJ31gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSAnU0NBTk5JTkcnO1xuICAgICAgdGhpcy5pbnNwU3RhdHVzLmNsYXNzTmFtZSA9ICd2IGN5YW4nO1xuICAgICAgdGhpcy5pbnNwQncudGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICAgIHRoaXMuaW5zcERyaWZ0LnRleHRDb250ZW50ID0gJ1x1MjAxNCc7XG4gICAgICB0aGlzLmluc3BEcmlmdC5jbGFzc05hbWUgPSAndic7XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaEFsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWMgPSB0aGlzLnNpbS5jdXJyZW50U2VjdG9yO1xuICAgIGNvbnN0IGlzVGl0bGUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgYXBwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwJyk7XG4gICAgaWYgKGFwcEVsKSB7XG4gICAgICBjb25zdCB3YXNUaXRsZSA9IGFwcEVsLmNsYXNzTGlzdC5jb250YWlucygnaXMtdGl0bGUnKTtcbiAgICAgIGFwcEVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLXRpdGxlJywgaXNUaXRsZSk7XG4gICAgICBpZiAod2FzVGl0bGUgJiYgIWlzVGl0bGUpIHtcbiAgICAgICAgdGhpcy53YXRlcmZhbGwucmVzaXplKCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcblxuICAgIHRoaXMuaHVkU2VjdG9yTGFiZWwudGV4dENvbnRlbnQgPSBgJHtzZWMuc3RhclN5c3RlbX0gKCR7c2VjLmRpc3RhbmNlTHl9KWA7XG4gICAgdGhpcy5odWRUYXJnZXRWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5kaXNjb3Zlcmllc30gLyAke3NlYy50YXJnZXREaXNjb3Zlcmllc30gQmVhY29uc2A7XG4gICAgdGhpcy5odWRSYW5rTGFiZWwudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5yYW5rVGl0bGU7XG4gICAgdGhpcy5odWRSZXBWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5yZXB1dGF0aW9ufSBSRVBgO1xuXG4gICAgLy8gSW50ZWdyaXR5IHBpcHNcbiAgICBsZXQgcGlwc0h0bWwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2ltLm1heExpdmVzOyBpKyspIHtcbiAgICAgIHBpcHNIdG1sICs9IGA8c3BhbiBjbGFzcz1cInBpcCR7aSA+PSB0aGlzLnNpbS5saXZlcyA/ICcgbG9zdCcgOiAnJ31cIj48L3NwYW4+YDtcbiAgICB9XG4gICAgdGhpcy5odWRMaXZlc1BpcHMuaW5uZXJIVE1MID0gcGlwc0h0bWw7XG5cbiAgICAvLyBGaWx0ZXIgc3RhdGVzXG4gICAgdGhpcy5idG5FYXJ0aEZpbHRlci5jbGFzc0xpc3QudG9nZ2xlKCdvbicsIHRoaXMuc2ltLmVhcnRoRmlsdGVyT24pO1xuICAgIHRoaXMuYmFkZ2VFYXJ0aC50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmVhcnRoRmlsdGVyT24gPyAnT04nIDogJ09GRic7XG5cbiAgICB0aGlzLmJ0bk1hc2VyRmlsdGVyLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgdGhpcy5zaW0ubWFzZXJGaWx0ZXJPbik7XG4gICAgdGhpcy5iYWRnZU1hc2VyLnRleHRDb250ZW50ID0gdGhpcy5zaW0ubWFzZXJGaWx0ZXJPbiA/ICdPTicgOiAnT0ZGJztcblxuICAgIHRoaXMuYnRuQXZlcmFnaW5nLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgdGhpcy5zaW0uYXZlcmFnaW5nT24pO1xuICAgIHRoaXMuYnRuQXZlcmFnaW5nLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHRoaXMuc2ltLnN0b3JtQWN0aXZlICYmICF0aGlzLnNpbS5hdmVyYWdpbmdPbik7XG4gICAgdGhpcy5iYWRnZUF2Zy50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmF2ZXJhZ2luZ09uID8gJ09OJyA6ICdPRkYnO1xuXG4gICAgLy8gTXVsdGktYmVhbSBidXR0b25cbiAgICBpZiAoc2VjLmFsbG93TXVsdGlCZWFtKSB7XG4gICAgICB0aGlzLmJ0bk11bHRpYmVhbS5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5NdWx0aWJlYW0udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnNpbS5iZWFtQ2hlY2tUaW1lciA+IDAgPyAnQ2hlY2tpbmcgT0ZGLVNPVVJDRSBCZWFtLi4uJyA6ICdNdWx0aS1CZWFtIENoZWNrIChPTi9PRkYgU291cmNlKSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuTXVsdGliZWFtLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuTXVsdGliZWFtLnRleHRDb250ZW50ID0gJ011bHRpLUJlYW0gQ2hlY2sgKFVubG9ja3MgU2VjdG9yIDMpJztcbiAgICB9XG5cbiAgICAvLyBUdXRvcmlhbCBkb2NrXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2ltLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbTWF0aC5taW4odGhpcy5zaW0udHV0b3JpYWxTdGVwLCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKV07XG4gICAgICB0aGlzLnR1dG9yaWFsRG9jay5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5pbnN0cnVjdGlvbjtcbiAgICAgIHRoaXMudHV0SGludC50ZXh0Q29udGVudCA9IHN0ZXAuaGludDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbERvY2suY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgfVxuXG4gICAgLy8gU2VjdG9yIGNvbXBsZXRlIC8gR2FtZSBvdmVyIHN1bW1hcnkgbW9kYWxcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAnc2VjdG9yX2NvbXBsZXRlJyB8fCB0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGNvbnN0IGNsZWFyZWQgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICdzZWN0b3JfY29tcGxldGUnO1xuICAgICAgY29uc3QgYWNjID1cbiAgICAgICAgdGhpcy5zaW0udG90YWxDbGFzc2lmaWVkID4gMFxuICAgICAgICAgID8gTWF0aC5yb3VuZCgodGhpcy5zaW0uY29ycmVjdENsYXNzaWZpZWQgLyB0aGlzLnNpbS50b3RhbENsYXNzaWZpZWQpICogMTAwKVxuICAgICAgICAgIDogMTAwO1xuICAgICAgY29uc3QgZmFjdCA9IFNFVElfRlVOX0ZBQ1RTW3RoaXMuc2ltLnNlY3RvckluZGV4ICUgU0VUSV9GVU5fRkFDVFMubGVuZ3RoXTtcblxuICAgICAgdGhpcy5zdW1tYXJ5QmFkZ2UudGV4dENvbnRlbnQgPSBjbGVhcmVkID8gJ1NFQ1RPUiBDT01QTEVURScgOiAnU0hJRlQgSU5URVJSVVBURUQnO1xuICAgICAgdGhpcy5zdW1tYXJ5QmFkZ2Uuc3R5bGUuYmFja2dyb3VuZCA9IGNsZWFyZWQgPyAnIzEwQjk4MScgOiAnI0Y0M0Y1RSc7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9IGNsZWFyZWRcbiAgICAgICAgPyBgJHtzZWMuc3RhclN5c3RlbX0gU3VydmV5IFB1Ymxpc2hlZCFgXG4gICAgICAgIDogJ09ic2VydmF0b3J5IEludGVncml0eSBEZXBsZXRlZCc7XG4gICAgICB0aGlzLnN1bW1hcnlTdGF0cy50ZXh0Q29udGVudCA9IGNsZWFyZWRcbiAgICAgICAgPyBgWW91IHB1Ymxpc2hlZCAke3RoaXMuc2ltLmRpc2NvdmVyaWVzfSB2ZXJpZmllZCBUZWNobm9zaWduYXR1cmVzIHdpdGggJHthY2N9JSBjbGFzc2lmaWNhdGlvbiBhY2N1cmFjeSEgT2JzZXJ2YXRvcnkgUmVwdXRhdGlvbjogJHt0aGlzLnNpbS5yZXB1dGF0aW9ufSBSRVAgKCR7dGhpcy5zaW0ucmFua1RpdGxlfSkuYFxuICAgICAgICA6IGBUb28gbWFueSBmYWxzZSBwb3NpdGl2ZXMgY2F1c2VkIHRoZSByZXZpZXcgYm9hcmQgdG8gcGF1c2UgdGhpcyBzaGlmdC4gQWNjdXJhY3k6ICR7YWNjfSUuIFRpcDogTG9vayBmb3IgcmF6b3ItdGhpbiAoPCA1IEh6KSBzbGFudGVkIGxpbmVzIGFuZCB1c2UgU2lnbmFsIEF2ZXJhZ2luZyBkdXJpbmcgc3Rvcm1zIWA7XG4gICAgICB0aGlzLnN1bW1hcnlGYWN0LnRleHRDb250ZW50ID0gYFJlYWwtV29ybGQgU0VUSSBGYWN0OiAke2ZhY3R9YDtcbiAgICAgIHRoaXMuYnRuU3VtbWFyeU5leHQudGV4dENvbnRlbnQgPSBjbGVhcmVkXG4gICAgICAgID8gdGhpcy5zaW0uc2VjdG9ySW5kZXggKyAxIDwgU0VDVE9SUy5sZW5ndGhcbiAgICAgICAgICA/IGBORVhUOiAke1NFQ1RPUlNbdGhpcy5zaW0uc2VjdG9ySW5kZXggKyAxXS5zdGFyU3lzdGVtLnRvVXBwZXJDYXNlKCl9YFxuICAgICAgICAgIDogJ05FVyBERUVQLVNQQUNFIFNVUlZFWSdcbiAgICAgICAgOiAnUkVUUlkgU0VDVE9SJztcbiAgICAgIHRoaXMuc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEVBUlRIX1JGSV9CQU5EUywgSFlEUk9YWUxfTUFTRVJfQkFORFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBTZXRpU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5cbmNvbnN0IEJVRl9XID0gNDIwO1xuY29uc3QgQlVGX0ggPSAyNjA7XG5cbmNvbnN0IFJVTEVSX0ggPSAzMjtcbmNvbnN0IFNDT1BFX0ggPSA1NDtcbmNvbnN0IExFRlRfQVhJU19XID0gNDI7XG5cbmV4cG9ydCBjbGFzcyBXYXRlcmZhbGxSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBvZmZDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIG9mZkN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGltZ0RhdGE6IEltYWdlRGF0YTtcbiAgcHJpdmF0ZSByb3dBY2N1bSA9IDA7XG4gIHByaXZhdGUgbGFzdFNwZWN0cnVtOiBGbG9hdDMyQXJyYXkgPSBuZXcgRmxvYXQzMkFycmF5KEJVRl9XKTtcbiAgcHJpdmF0ZSBhdmdTcGVjdHJ1bTogRmxvYXQzMkFycmF5ID0gbmV3IEZsb2F0MzJBcnJheShCVUZfVyk7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDgwMDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA1MDA7XG4gIHByaXZhdGUgbm9pc2VTZWVkID0gOTE4MjczO1xuICBwcml2YXRlIHB1Ymxpc2hGbGFzaCA9IDA7XG4gIHByaXZhdGUgcHVibGlzaEZsYXNoQ29sb3IgPSAnIzEwQjk4MSc7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcsIHsgYWxwaGE6IGZhbHNlIH0pO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMub2ZmQ2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgdGhpcy5vZmZDYW52YXMud2lkdGggPSBCVUZfVztcbiAgICB0aGlzLm9mZkNhbnZhcy5oZWlnaHQgPSBCVUZfSDtcbiAgICBjb25zdCBvZmZDdHggPSB0aGlzLm9mZkNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghb2ZmQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ09mZnNjcmVlbiAyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5vZmZDdHggPSBvZmZDdHg7XG5cbiAgICB0aGlzLmltZ0RhdGEgPSB0aGlzLm9mZkN0eC5jcmVhdGVJbWFnZURhdGEoQlVGX1csIEJVRl9IKTtcbiAgICB0aGlzLmNsZWFyQnVmZmVyKCk7XG4gIH1cblxuICBjbGVhckJ1ZmZlcigpOiB2b2lkIHtcbiAgICBjb25zdCBkID0gdGhpcy5pbWdEYXRhLmRhdGE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkLmxlbmd0aDsgaSArPSA0KSB7XG4gICAgICBkW2ldID0gNztcbiAgICAgIGRbaSArIDFdID0gMTM7XG4gICAgICBkW2kgKyAyXSA9IDI2O1xuICAgICAgZFtpICsgM10gPSAyNTU7XG4gICAgfVxuICAgIHRoaXMub2ZmQ3R4LnB1dEltYWdlRGF0YSh0aGlzLmltZ0RhdGEsIDAsIDApO1xuICB9XG5cbiAgdHJpZ2dlclB1Ymxpc2hGbGFzaChjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5wdWJsaXNoRmxhc2ggPSAxLjA7XG4gICAgdGhpcy5wdWJsaXNoRmxhc2hDb2xvciA9IGNvbG9yO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8IDEwIHx8IHJlY3QuaGVpZ2h0IDwgMTApIHJldHVybjtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLmZsb29yKHJlY3Qud2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihyZWN0LmhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIC8qKiBDb252ZXJ0cyBhIGNhbnZhcy1sb2NhbCBjbGllbnQgWCBjb29yZGluYXRlIHRvIG5vcm1hbGl6ZWQgZnJlcXVlbmN5IFswLCAxXSAqL1xuICBjbGllbnRYVG9Ob3JtRnJlcShjbGllbnRYOiBudW1iZXIsIHNpbTogU2V0aVNpbXVsYXRpb24pOiBudW1iZXIgfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgcGxvdExlZnQgPSBMRUZUX0FYSVNfVztcbiAgICBjb25zdCBwbG90V2lkdGggPSBNYXRoLm1heCgxLCB0aGlzLndpZHRoIC0gcGxvdExlZnQpO1xuICAgIGNvbnN0IHQgPSAoeCAtIHBsb3RMZWZ0KSAvIHBsb3RXaWR0aDtcbiAgICBpZiAodCA8IC0wLjAyIHx8IHQgPiAxLjAyKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjbGFtcGVkVCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHQpKTtcbiAgICBjb25zdCB7IG1pbiwgbWF4IH0gPSBzaW0uZ2V0Vmlld0JvdW5kcygpO1xuICAgIHJldHVybiBtaW4gKyBjbGFtcGVkVCAqIChtYXggLSBtaW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBmYXN0UmFuZCgpOiBudW1iZXIge1xuICAgIHRoaXMubm9pc2VTZWVkID0gKHRoaXMubm9pc2VTZWVkICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiB0aGlzLm5vaXNlU2VlZCAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwcml2YXRlIHB1c2hTcGVjdHJvZ3JhbVJvdyhzaW06IFNldGlTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgZCA9IHRoaXMuaW1nRGF0YS5kYXRhO1xuICAgIGNvbnN0IHJvd0J5dGVzID0gQlVGX1cgKiA0O1xuICAgIC8vIFNjcm9sbCBleGlzdGluZyByb3dzIGRvd253YXJkIGJ5IDEgcGl4ZWxcbiAgICBkLmNvcHlXaXRoaW4ocm93Qnl0ZXMsIDAsIGQubGVuZ3RoIC0gcm93Qnl0ZXMpO1xuXG4gICAgY29uc3QgeyBtaW4sIG1heCB9ID0gc2ltLmdldFZpZXdCb3VuZHMoKTtcbiAgICBjb25zdCBzcGFuID0gbWF4IC0gbWluO1xuICAgIGNvbnN0IG5vaXNlRmxvb3IgPSBzaW0uZ2V0RWZmZWN0aXZlTm9pc2VGbG9vcigpO1xuICAgIGNvbnN0IHN0b3JtID0gc2ltLnN0b3JtSW50ZW5zaXR5O1xuICAgIGNvbnN0IGF2Z0FscGhhID0gc2ltLmF2ZXJhZ2luZ09uID8gMC4yMiA6IDAuNzI7XG5cbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8IEJVRl9XOyB4KyspIHtcbiAgICAgIGNvbnN0IGYgPSBtaW4gKyAoeCAvIChCVUZfVyAtIDEpKSAqIHNwYW47XG5cbiAgICAgIC8vIEJhc2UgY29zbWljIG5vaXNlICsgc29sYXIgc3Rvcm0gbm9pc2VcbiAgICAgIGNvbnN0IHJhd05vaXNlID0gdGhpcy5mYXN0UmFuZCgpICogbm9pc2VGbG9vciAqIDAuOTI7XG4gICAgICBsZXQgZW5lcmd5ID0gcmF3Tm9pc2U7XG4gICAgICBsZXQgc2lnVGludDogJ2FtYmVyJyB8ICdjeWFuJyB8ICdwdXJwbGUnIHwgJ2VtZXJhbGQnIHwgJ3N0b3JtJyA9IHN0b3JtID4gMC4zNSAmJiAhc2ltLmF2ZXJhZ2luZ09uID8gJ3N0b3JtJyA6ICdhbWJlcic7XG4gICAgICBsZXQgZG9taW5hbnRTaWduYWxFbmVyZ3kgPSAwO1xuXG4gICAgICBmb3IgKGNvbnN0IHNpZyBvZiBzaW0uc2lnbmFscykge1xuICAgICAgICBpZiAoc2lnLmNsYXNzaWZpZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoZiAtIHNpZy5jdXJyZW50RnJlcSk7XG4gICAgICAgIGNvbnN0IGhhbGZCdyA9IHNpZy5iYW5kd2lkdGggKiAwLjU1O1xuICAgICAgICBpZiAoZGlzdCA+IGhhbGZCdyAqIDMuMikgY29udGludWU7XG5cbiAgICAgICAgY29uc3QgcG93ZXIgPSBzaW0uZ2V0RWZmZWN0aXZlU2lnbmFsUG93ZXIoc2lnKTtcbiAgICAgICAgaWYgKHBvd2VyIDw9IDAuMDEpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGdhdXNzaWFuID0gTWF0aC5leHAoLSgoZGlzdCAqIGRpc3QpIC8gTWF0aC5tYXgoMC4wMDAwMDA4LCAyICogaGFsZkJ3ICogaGFsZkJ3KSkpO1xuICAgICAgICBjb25zdCBjb250cmliID0gcG93ZXIgKiBnYXVzc2lhbjtcbiAgICAgICAgaWYgKGNvbnRyaWIgPiBkb21pbmFudFNpZ25hbEVuZXJneSkge1xuICAgICAgICAgIGRvbWluYW50U2lnbmFsRW5lcmd5ID0gY29udHJpYjtcbiAgICAgICAgICBpZiAoc2lnLnN1YnR5cGUgPT09ICdwdWxzYXInIHx8IHNpZy5zdWJ0eXBlID09PSAnaHlkcm94eWxfbWFzZXInKSB7XG4gICAgICAgICAgICBzaWdUaW50ID0gJ3B1cnBsZSc7XG4gICAgICAgICAgfSBlbHNlIGlmIChzaWcuY2F0ZWdvcnkgPT09ICdlYXJ0aCcgJiYgc2ltLmVhcnRoRmlsdGVyT24pIHtcbiAgICAgICAgICAgIHNpZ1RpbnQgPSAnY3lhbic7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNpZ1RpbnQgPSAnYW1iZXInO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBlbmVyZ3kgKz0gY29udHJpYjtcbiAgICAgIH1cblxuICAgICAgLy8gRXhwb25lbnRpYWwgc21vb3RoaW5nIGZvciBTaWduYWwgQXZlcmFnaW5nICYgb3NjaWxsb3Njb3BlIHNtb290aG5lc3NcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLmF2Z1NwZWN0cnVtW3hdO1xuICAgICAgY29uc3Qgc21vb3RoZWQgPSBwcmV2ICsgKGVuZXJneSAtIHByZXYpICogYXZnQWxwaGE7XG4gICAgICB0aGlzLmF2Z1NwZWN0cnVtW3hdID0gc21vb3RoZWQ7XG4gICAgICB0aGlzLmxhc3RTcGVjdHJ1bVt4XSA9IE1hdGgubWluKDEuMjUsIHNtb290aGVkKTtcblxuICAgICAgY29uc3QgdiA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHNtb290aGVkKSk7XG4gICAgICBsZXQgciA9IDc7XG4gICAgICBsZXQgZyA9IDEzO1xuICAgICAgbGV0IGIgPSAyNjtcblxuICAgICAgaWYgKHNpZ1RpbnQgPT09ICdzdG9ybScgJiYgZG9taW5hbnRTaWduYWxFbmVyZ3kgPCAwLjIyKSB7XG4gICAgICAgIC8vIFNvbGFyIHN0YXRpYyBzdG9ybSBjcmltc29uLXZpb2xldCBicm9hZGJhbmQgaW50ZXJmZXJlbmNlXG4gICAgICAgIHIgPSBNYXRoLm1pbigyNTUsIE1hdGguZmxvb3IoMTQgKyB2ICogMjM1KSk7XG4gICAgICAgIGcgPSBNYXRoLm1pbigyNTUsIE1hdGguZmxvb3IoMTQgKyB2ICogNjgpKTtcbiAgICAgICAgYiA9IE1hdGgubWluKDI1NSwgTWF0aC5mbG9vcigzOCArIHYgKiAxNTUpKTtcbiAgICAgIH0gZWxzZSBpZiAoc2lnVGludCA9PT0gJ3B1cnBsZScgJiYgZG9taW5hbnRTaWduYWxFbmVyZ3kgPiAwLjE2KSB7XG4gICAgICAgIC8vIE5hdHVyYWwgY29zbWljIHB1bHNhciAvIGh5ZHJveHlsIG1hc2VyIGdsb3dcbiAgICAgICAgciA9IE1hdGgubWluKDI1NSwgTWF0aC5mbG9vcigxNiArIHYgKiAxOTUpKTtcbiAgICAgICAgZyA9IE1hdGgubWluKDI1NSwgTWF0aC5mbG9vcigxOCArIHYgKiAxMDApKTtcbiAgICAgICAgYiA9IE1hdGgubWluKDI1NSwgTWF0aC5mbG9vcig0MiArIHYgKiAyMTUpKTtcbiAgICAgIH0gZWxzZSBpZiAoc2lnVGludCA9PT0gJ2N5YW4nICYmIGRvbWluYW50U2lnbmFsRW5lcmd5ID4gMC4xMikge1xuICAgICAgICAvLyBBdHRlbnVhdGVkIEVhcnRoIFJGSSBiYW5kXG4gICAgICAgIHIgPSBNYXRoLm1pbigyNTUsIE1hdGguZmxvb3IoMTAgKyB2ICogNTgpKTtcbiAgICAgICAgZyA9IE1hdGgubWluKDI1NSwgTWF0aC5mbG9vcigyNCArIHYgKiAxNzUpKTtcbiAgICAgICAgYiA9IE1hdGgubWluKDI1NSwgTWF0aC5mbG9vcig0NiArIHYgKiAyMDUpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFNpZ25hdHVyZSBnbG93aW5nLWFtYmVyLW9uLW5hdnkgd2F0ZXJmYWxsIHJhbXBcbiAgICAgICAgaWYgKHYgPCAwLjI4KSB7XG4gICAgICAgICAgY29uc3QgayA9IHYgLyAwLjI4O1xuICAgICAgICAgIHIgPSBNYXRoLmZsb29yKDcgKyBrICogMzQpO1xuICAgICAgICAgIGcgPSBNYXRoLmZsb29yKDEzICsgayAqIDI4KTtcbiAgICAgICAgICBiID0gTWF0aC5mbG9vcigyNiArIGsgKiAyNCk7XG4gICAgICAgIH0gZWxzZSBpZiAodiA8IDAuNzIpIHtcbiAgICAgICAgICBjb25zdCBrID0gKHYgLSAwLjI4KSAvIDAuNDQ7XG4gICAgICAgICAgciA9IE1hdGguZmxvb3IoNDEgKyBrICogMjE0KTtcbiAgICAgICAgICBnID0gTWF0aC5mbG9vcig0MSArIGsgKiAxMzUpO1xuICAgICAgICAgIGIgPSBNYXRoLmZsb29yKDUwIC0gayAqIDQyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBrID0gKHYgLSAwLjcyKSAvIDAuMjg7XG4gICAgICAgICAgciA9IDI1NTtcbiAgICAgICAgICBnID0gTWF0aC5mbG9vcigxNzYgKyBrICogNzApO1xuICAgICAgICAgIGIgPSBNYXRoLmZsb29yKDggKyBrICogMTgyKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBpZHggPSB4ICogNDtcbiAgICAgIGRbaWR4XSA9IHI7XG4gICAgICBkW2lkeCArIDFdID0gZztcbiAgICAgIGRbaWR4ICsgMl0gPSBiO1xuICAgICAgZFtpZHggKyAzXSA9IDI1NTtcbiAgICB9XG5cbiAgICB0aGlzLm9mZkN0eC5wdXRJbWFnZURhdGEodGhpcy5pbWdEYXRhLCAwLCAwKTtcbiAgfVxuXG4gIHByZXdhcm0oc2ltOiBTZXRpU2ltdWxhdGlvbiwgcm93cyA9IDkwKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByb3dzOyBpKyspIHtcbiAgICAgIHNpbS5zdGVwKDEgLyA2MCk7XG4gICAgICB0aGlzLnB1c2hTcGVjdHJvZ3JhbVJvdyhzaW0pO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcihzaW06IFNldGlTaW11bGF0aW9uLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMud2lkdGggPCAxMCB8fCB0aGlzLmhlaWdodCA8IDEwKSB0aGlzLnJlc2l6ZSgpO1xuICAgIGlmICh0aGlzLnB1Ymxpc2hGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMucHVibGlzaEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5wdWJsaXNoRmxhc2ggLSBkdCAqIDIuNCk7XG4gICAgfVxuXG4gICAgLy8gUHVzaCBuZXcgd2F0ZXJmYWxsIHJvd3MgYWNjb3JkaW5nIHRvIHNjYW4gc3BlZWQgKHNsb3dlciB3aGVuIGF2ZXJhZ2luZyBpcyBhY3RpdmUpXG4gICAgaWYgKCFzaW0ucGF1c2VkICYmICFzaW0uYWN0aXZlUG9wdXApIHtcbiAgICAgIGNvbnN0IHJvd3NQZXJTZWMgPSBzaW0uYXZlcmFnaW5nT24gPyAyNCA6IDQ2O1xuICAgICAgdGhpcy5yb3dBY2N1bSArPSBNYXRoLm1pbigwLjEsIGR0KSAqIHJvd3NQZXJTZWM7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWluKDQsIE1hdGguZmxvb3IodGhpcy5yb3dBY2N1bSkpO1xuICAgICAgdGhpcy5yb3dBY2N1bSAtPSBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICB0aGlzLnB1c2hTcGVjdHJvZ3JhbVJvdyhzaW0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgcGxvdExlZnQgPSBMRUZUX0FYSVNfVztcbiAgICBjb25zdCBwbG90VG9wID0gUlVMRVJfSDtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDEwLCB3IC0gcGxvdExlZnQpO1xuICAgIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoMTAsIGggLSBwbG90VG9wIC0gU0NPUEVfSCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGJhc2VcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzBEMUEnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIDEuIERyYXcgc2Nyb2xsaW5nIFdhdGVyZmFsbCBiaXRtYXBcbiAgICBjdHguaW1hZ2VTbW9vdGhpbmdFbmFibGVkID0gdHJ1ZTtcbiAgICBjdHguZHJhd0ltYWdlKHRoaXMub2ZmQ2FudmFzLCBwbG90TGVmdCwgcGxvdFRvcCwgcGxvdFcsIHBsb3RIKTtcblxuICAgIGNvbnN0IHsgbWluLCBtYXggfSA9IHNpbS5nZXRWaWV3Qm91bmRzKCk7XG4gICAgY29uc3QgZnJlcVRvWCA9IChmOiBudW1iZXIpID0+IHBsb3RMZWZ0ICsgKChmIC0gbWluKSAvIChtYXggLSBtaW4pKSAqIHBsb3RXO1xuXG4gICAgLy8gMi4gQmFuZCBTaGFkaW5nIE92ZXJsYXlzIChFYXJ0aCBSRkkgYmFuZHMgaW4gY3lhbiwgSHlkcm94eWwgTWFzZXIgYmFuZCBpbiBwdXJwbGUpXG4gICAgZm9yIChjb25zdCBbYSwgYl0gb2YgRUFSVEhfUkZJX0JBTkRTKSB7XG4gICAgICBjb25zdCB4MSA9IE1hdGgubWF4KHBsb3RMZWZ0LCBmcmVxVG9YKGEpKTtcbiAgICAgIGNvbnN0IHgyID0gTWF0aC5taW4odywgZnJlcVRvWChiKSk7XG4gICAgICBpZiAoeDIgPiB4MSkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gc2ltLmVhcnRoRmlsdGVyT24gPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTQpJyA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wNDUpJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KHgxLCBwbG90VG9wLCB4MiAtIHgxLCBwbG90SCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNzIpJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KHgxLCBwbG90VG9wLCB4MiAtIHgxLCAyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc2ltLmN1cnJlbnRTZWN0b3IuYWxsb3dNYXNlcnMgfHwgc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgZm9yIChjb25zdCBbYSwgYl0gb2YgSFlEUk9YWUxfTUFTRVJfQkFORFMpIHtcbiAgICAgICAgY29uc3QgeDEgPSBNYXRoLm1heChwbG90TGVmdCwgZnJlcVRvWChhKSk7XG4gICAgICAgIGNvbnN0IHgyID0gTWF0aC5taW4odywgZnJlcVRvWChiKSk7XG4gICAgICAgIGlmICh4MiA+IHgxKSB7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHNpbS5tYXNlckZpbHRlck9uID8gJ3JnYmEoMTY4LCA4NSwgMjQ3LCAwLjE0KScgOiAncmdiYSgxNjgsIDg1LCAyNDcsIDAuMDUpJztcbiAgICAgICAgICBjdHguZmlsbFJlY3QoeDEsIHBsb3RUb3AsIHgyIC0geDEsIHBsb3RIKTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTY4LCA4NSwgMjQ3LCAwLjcyKSc7XG4gICAgICAgICAgY3R4LmZpbGxSZWN0KHgxLCBwbG90VG9wLCB4MiAtIHgxLCAyKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIENyaXNwIE9ic2VydmF0b3J5IEdyaWRsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IHZDb2xzID0gODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB2Q29sczsgaSsrKSB7XG4gICAgICBjb25zdCBneCA9IE1hdGgucm91bmQocGxvdExlZnQgKyAoaSAvIHZDb2xzKSAqIHBsb3RXKSArIDAuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZ3gsIHBsb3RUb3ApO1xuICAgICAgY3R4LmxpbmVUbyhneCwgcGxvdFRvcCArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY29uc3QgaFJvd3MgPSA2O1xuICAgIGZvciAobGV0IGogPSAwOyBqIDw9IGhSb3dzOyBqKyspIHtcbiAgICAgIGNvbnN0IGd5ID0gTWF0aC5yb3VuZChwbG90VG9wICsgKGogLyBoUm93cykgKiBwbG90SCkgKyAwLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBsb3RMZWZ0LCBneSk7XG4gICAgICBjdHgubGluZVRvKHcsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBUdXRvcmlhbCBUYXJnZXQgQ2FsbG91dCBSaW5ncyAoaGVscHMgSy0xMiBzdHVkZW50cyB2aXN1YWxseSBzcG90IHRoZSB0YXJnZXQpXG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzaW0udHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGRlc2lyZWRUYWcgPSBzaW0udHV0b3JpYWxTdGVwIDw9IDEgPyAnZWFydGhfZGVtbycgOiAndGVjaG5vX2RlbW8nO1xuICAgICAgY29uc3QgZGVtb1NpZyA9IHNpbS5zaWduYWxzLmZpbmQoKHMpID0+ICFzLmNsYXNzaWZpZWQgJiYgcy50dXRvcmlhbFRhZyA9PT0gZGVzaXJlZFRhZyk7XG4gICAgICBpZiAoZGVtb1NpZyAmJiBkZW1vU2lnLmN1cnJlbnRGcmVxID49IG1pbiAmJiBkZW1vU2lnLmN1cnJlbnRGcmVxIDw9IG1heCkge1xuICAgICAgICBjb25zdCBzeCA9IGZyZXFUb1goZGVtb1NpZy5jdXJyZW50RnJlcSk7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihwZXJmb3JtYW5jZS5ub3coKSAqIDAuMDA3KTtcbiAgICAgICAgY29uc3QgY29sb3IgPSBkZXNpcmVkVGFnID09PSAnZWFydGhfZGVtbycgPyAnIzM4QkRGOCcgOiAnIzEwQjk4MSc7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ1ICsgcHVsc2UgKiAwLjU7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHN4LCBwbG90VG9wICsgNDQsIDE4ICsgcHVsc2UgKiA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQoZGVzaXJlZFRhZyA9PT0gJ2VhcnRoX2RlbW8nID8gJ0NMSUNLIEVBUlRIIExJTkUnIDogJ0NMSUNLIFNMQU5URUQgTElORScsIHN4LCBwbG90VG9wICsgNzYpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFRvcCBGcmVxdWVuY3kgUnVsZXJcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwQTEzMjYnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBwbG90VG9wKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE3NiwgMCwgMC4yOCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIHBsb3RUb3AgLSAwLjUpO1xuICAgIGN0eC5saW5lVG8odywgcGxvdFRvcCAtIDAuNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NEEzQjgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjb25zdCB0aWNrQ291bnQgPSB3IDwgNTIwID8gNCA6IDg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gdGlja0NvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gdGlja0NvdW50O1xuICAgICAgY29uc3QgZ3ggPSBwbG90TGVmdCArIHQgKiBwbG90VztcbiAgICAgIGNvbnN0IGZOb3JtID0gbWluICsgdCAqIChtYXggLSBtaW4pO1xuICAgICAgY29uc3QgbWh6ID0gc2ltLm5vcm1Ub01oeihmTm9ybSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE3NiwgMCwgMC40NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgcGxvdFRvcCAtIDYpO1xuICAgICAgY3R4LmxpbmVUbyhneCwgcGxvdFRvcCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGlmIChpID4gMCAmJiBpIDwgdGlja0NvdW50KSB7XG4gICAgICAgIGN0eC5maWxsVGV4dChgJHttaHoudG9GaXhlZCgzKX1gLCBneCwgMTgpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGQjAwMCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdNSHonLCA4LCAxOSk7XG5cbiAgICAvLyA2LiBMZWZ0IFRpbWUgQXhpc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBBMTMyNic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIHBsb3RUb3AsIHBsb3RMZWZ0LCBwbG90SCArIFNDT1BFX0gpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBsb3RMZWZ0IC0gMC41LCBwbG90VG9wKTtcbiAgICBjdHgubGluZVRvKHBsb3RMZWZ0IC0gMC41LCBoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Qic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY29uc3QgdG90YWxXaW5kb3dTZWMgPSBzaW0uYXZlcmFnaW5nT24gPyAxMSA6IDY7XG4gICAgZm9yIChsZXQgaiA9IDA7IGogPD0gNDsgaisrKSB7XG4gICAgICBjb25zdCBneSA9IHBsb3RUb3AgKyAoaiAvIDQpICogKHBsb3RIIC0gMTYpICsgMTI7XG4gICAgICBjb25zdCBzZWNMYWJlbCA9IGogPT09IDAgPyAnTk9XJyA6IGAtJHtNYXRoLnJvdW5kKChqIC8gNCkgKiB0b3RhbFdpbmRvd1NlYyl9c2A7XG4gICAgICBjdHguZmlsbFRleHQoc2VjTGFiZWwsIHBsb3RMZWZ0IC0gNiwgZ3kpO1xuICAgIH1cblxuICAgIC8vIDcuIEludGVyYWN0aXZlIE5hcnJvd2JhbmQgTG9jay1PbiBSZXRpY2xlIChkdXJpbmcgZ2FtZXBsYXkpXG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgcnggPSBmcmVxVG9YKHNpbS5yZXRpY2xlRnJlcSk7XG4gICAgICBjb25zdCBsb2NrZWQgPSBzaW0uZ2V0TG9ja2VkU2lnbmFsKCk7XG4gICAgICBjb25zdCByZXRpY2xlQ29sb3IgPSBsb2NrZWRcbiAgICAgICAgPyBsb2NrZWQuY2F0ZWdvcnkgPT09ICd0ZWNobm9zaWduYXR1cmUnICYmIGxvY2tlZC5iZWFtVmVyaWZpZWRcbiAgICAgICAgICA/ICcjMTBCOTgxJ1xuICAgICAgICAgIDogJyNGRkIwMDAnXG4gICAgICAgIDogJyMzOEJERjgnO1xuXG4gICAgICBpZiAocnggPj0gcGxvdExlZnQgJiYgcnggPD0gdykge1xuICAgICAgICAvLyBUcmFuc2x1Y2VudCBsb2NrIGJhbmRcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGxvY2tlZCA/ICdyZ2JhKDI1NSwgMTc2LCAwLCAwLjEyKScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDgpJztcbiAgICAgICAgY29uc3QgYndQeCA9IGxvY2tlZCA/IE1hdGgubWF4KDEwLCBNYXRoLm1pbig0OCwgKGxvY2tlZC5iYW5kd2lkdGggLyAobWF4IC0gbWluKSkgKiBwbG90VykpIDogMTI7XG4gICAgICAgIGN0eC5maWxsUmVjdChyeCAtIGJ3UHggLyAyLCBwbG90VG9wLCBid1B4LCBwbG90SCk7XG5cbiAgICAgICAgLy8gQ3Jpc3AgdmVydGljYWwgY3Jvc3NoYWlyIGxpbmVcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcmV0aWNsZUNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gbG9ja2VkID8gMiA6IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHJ4LCBwbG90VG9wKTtcbiAgICAgICAgY3R4LmxpbmVUbyhyeCwgcGxvdFRvcCArIHBsb3RIKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIFRvcCB0YXJnZXQgZGlhbW9uZFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gcmV0aWNsZUNvbG9yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocngsIHBsb3RUb3AgKyA4KTtcbiAgICAgICAgY3R4LmxpbmVUbyhyeCAtIDYsIHBsb3RUb3ApO1xuICAgICAgICBjdHgubGluZVRvKHJ4ICsgNiwgcGxvdFRvcCk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAvLyBGbG9hdGluZyBwaWxsIGxhYmVsIG5lYXIgdG9wIG9mIHJldGljbGVcbiAgICAgICAgY29uc3QgbGFiZWwgPSBsb2NrZWRcbiAgICAgICAgICA/IGBMT0NLRUQgXHUyMDIyICR7c2ltLm5vcm1Ub01oeihsb2NrZWQuY3VycmVudEZyZXEpLnRvRml4ZWQoMyl9IE1IemBcbiAgICAgICAgICA6IGAke3NpbS5ub3JtVG9NaHooc2ltLnJldGljbGVGcmVxKS50b0ZpeGVkKDMpfSBNSHpgO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY29uc3QgdGV4dFcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgICAgICBjb25zdCBwaWxsVyA9IHRleHRXICsgMTY7XG4gICAgICAgIGNvbnN0IHBpbGxYID0gTWF0aC5tYXgocGxvdExlZnQgKyA2LCBNYXRoLm1pbih3IC0gcGlsbFcgLSA2LCByeCAtIHBpbGxXIC8gMikpO1xuICAgICAgICBjb25zdCBwaWxsWSA9IHBsb3RUb3AgKyAxMjtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDEzLCAyNiwgMC44OCknO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSByZXRpY2xlQ29sb3I7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QocGlsbFgsIHBpbGxZLCBwaWxsVywgMjIsIDQpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBsb2NrZWQgPyAnI0ZGQzg1NycgOiAnI0UyRThGMCc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgcGlsbFggKyA4LCBwaWxsWSArIDE1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA4LiBNdWx0aS1CZWFtIE9GRi1TT1VSQ0UgQmFubmVyIE92ZXJsYXlcbiAgICBpZiAoc2ltLmJlYW1DaGVja1RpbWVyID4gMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4xNCknO1xuICAgICAgY3R4LmZpbGxSZWN0KHBsb3RMZWZ0LCBwbG90VG9wLCBwbG90VywgcGxvdEgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDEzLCAyNiwgMC44OCknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxMEI5ODEnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4oMzEwLCBwbG90VyAtIDI0KTtcbiAgICAgIGNvbnN0IGJ4ID0gcGxvdExlZnQgKyAocGxvdFcgLSBidykgLyAyO1xuICAgICAgY29uc3QgYnkgPSBwbG90VG9wICsgcGxvdEggLSA0MjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoYngsIGJ5LCBidywgMzAsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzEwQjk4MSc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnTVVMVEktQkVBTSBDSEVDSzogUE9JTlRJTkcgT0ZGLVNPVVJDRS4uLicsIGJ4ICsgYncgLyAyLCBieSArIDE5KTtcbiAgICB9XG5cbiAgICAvLyA5LiBTb2xhciBTdGF0aWMgU3Rvcm0gQmFkZ2UgT3ZlcmxheVxuICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgc2ltLnN0b3JtSW50ZW5zaXR5ID4gMC4yNSkge1xuICAgICAgY29uc3Qgd2FyblRleHQgPSBzaW0uYXZlcmFnaW5nT25cbiAgICAgICAgPyAnU09MQVIgU1RPUk0gXHUyMDE0IEFWRVJBR0lORyBBQ1RJVkUnXG4gICAgICAgIDogJ1NPTEFSIFNUQVRJQyBTVE9STSEgRU5BQkxFIEFWRVJBR0lORyc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHdhcm5UZXh0KS53aWR0aCArIDI0O1xuICAgICAgY29uc3QgYnggPSBwbG90TGVmdCArIHBsb3RXIC0gdHcgLSAxMjtcbiAgICAgIGNvbnN0IGJ5ID0gcGxvdFRvcCArIDEyO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNpbS5hdmVyYWdpbmdPbiA/ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4yMiknIDogJ3JnYmEoMjQ0LCA2MywgOTQsIDAuMjgpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNpbS5hdmVyYWdpbmdPbiA/ICcjMTBCOTgxJyA6ICcjRjQzRjVFJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGJ4LCBieSwgdHcsIDI0LCA1KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2ltLmF2ZXJhZ2luZ09uID8gJyNBN0YzRDAnIDogJyNGREE0QUYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KHdhcm5UZXh0LCBieCArIHR3IC8gMiwgYnkgKyAxNik7XG4gICAgfVxuXG4gICAgLy8gMTAuIFB1Ymxpc2ggRmxhc2ggRmVlZGJhY2tcbiAgICBpZiAodGhpcy5wdWJsaXNoRmxhc2ggPiAwKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5wdWJsaXNoRmxhc2hDb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHRoaXMucHVibGlzaEZsYXNoICogMC43O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlUmVjdChwbG90TGVmdCArIDIsIHBsb3RUb3AgKyAyLCBwbG90VyAtIDQsIHBsb3RIIC0gNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDExLiBCb3R0b20gTGl2ZSBPc2NpbGxvc2NvcGUgLyBJbnN0YW50IFNwZWN0cnVtIFN0cmlwXG4gICAgY29uc3Qgc2NvcGVUb3AgPSBwbG90VG9wICsgcGxvdEg7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDkxMTIyJztcbiAgICBjdHguZmlsbFJlY3QocGxvdExlZnQsIHNjb3BlVG9wLCBwbG90VywgU0NPUEVfSCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAxNzYsIDAsIDAuMzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwbG90TGVmdCwgc2NvcGVUb3AgKyAwLjUpO1xuICAgIGN0eC5saW5lVG8odywgc2NvcGVUb3AgKyAwLjUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNwZWN0cnVtIHRyYWNlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGxvdExlZnQsIHNjb3BlVG9wICsgU0NPUEVfSCAtIDQpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDwgQlVGX1c7IHgrKykge1xuICAgICAgY29uc3QgcHggPSBwbG90TGVmdCArICh4IC8gKEJVRl9XIC0gMSkpICogcGxvdFc7XG4gICAgICBjb25zdCBhbXAgPSBNYXRoLm1pbigxLCB0aGlzLmxhc3RTcGVjdHJ1bVt4XSk7XG4gICAgICBjb25zdCBweSA9IHNjb3BlVG9wICsgU0NPUEVfSCAtIDYgLSBhbXAgKiAoU0NPUEVfSCAtIDE0KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNGRkIwMDAnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIGZpbGwgdW5kZXIgc3BlY3RydW0gY3VydmVcbiAgICBjdHgubGluZVRvKHcsIHNjb3BlVG9wICsgU0NPUEVfSCAtIDQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxNzYsIDAsIDAuMTQpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUmV0aWNsZSBtYXJrZXIgb24gc2NvcGVcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCByeCA9IGZyZXFUb1goc2ltLnJldGljbGVGcmVxKTtcbiAgICAgIGlmIChyeCA+PSBwbG90TGVmdCAmJiByeCA8PSB3KSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjAwLCA4NywgMC43NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocngsIHNjb3BlVG9wKTtcbiAgICAgICAgY3R4LmxpbmVUbyhyeCwgc2NvcGVUb3AgKyBTQ09QRV9IKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Qic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoJ0xJVkUnLCBwbG90TGVmdCAtIDYsIHNjb3BlVG9wICsgMjQpO1xuICAgIGN0eC5maWxsVGV4dCgnRkZUJywgcGxvdExlZnQgLSA2LCBzY29wZVRvcCArIDM3KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgT2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgU2V0aVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBQZXJzaXN0ZW50U2F2ZSwgU2lnbmFsQ2F0ZWdvcnkgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IE9ic2VydmF0b3J5VUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IFdhdGVyZmFsbFJlbmRlcmVyIH0gZnJvbSAnLi93YXRlcmZhbGwnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzaWduYWxfaW5fdGhlX3N0YXRpY19zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBQZXJzaXN0ZW50U2F2ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFJlcHV0YXRpb246IDAsXG4gIGhpZ2hlc3RTZWN0b3I6IDAsXG4gIHRvdGFsUHVibGlzaGVkOiAwLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gIHNlZW5Qb3B1cHM6IFtdLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCByZW5kZXJzIGNsZWFubHlcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgZXZlbiBpZiBmb250IEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dhdGVyZmFsbC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgY29uc3QgYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCB3YXRlcmZhbGwgPSBuZXcgV2F0ZXJmYWxsUmVuZGVyZXIoY2FudmFzKTtcbiAgbGV0IHVpOiBPYnNlcnZhdG9yeVVJIHwgbnVsbCA9IG51bGw7XG4gIGxldCBsYXN0TG9ja2VkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBTZXRpU2ltdWxhdGlvbih7XG4gICAgb25Db25jZXB0UG9wdXA6IChwb3B1cCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUxvY2soKTtcbiAgICAgIHVpPy5zaG93Q29uY2VwdFBvcHVwKHBvcHVwKTtcbiAgICB9LFxuICAgIG9uU3Rvcm1TdGFydDogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVN0b3JtQWxlcnQoKTtcbiAgICAgIHVpPy5zaG93VG9hc3QoJ1NvbGFyIFN0YXRpYyBTdG9ybSBkZXRlY3RlZCEgRW5hYmxlIFNpZ25hbCBBdmVyYWdpbmcgdG8gY2xlYXIgc3RhdGljLicsICd3YXJuJyk7XG4gICAgfSxcbiAgICBvblR1dG9yaWFsQWR2YW5jZTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUxvY2soKTtcbiAgICB9LFxuICAgIG9uU2lnbmFsTG9ja2VkOiAoc2lnKSA9PiB7XG4gICAgICBpZiAoc2lnLmlkICE9PSBsYXN0TG9ja2VkSWQpIHtcbiAgICAgICAgbGFzdExvY2tlZElkID0gc2lnLmlkO1xuICAgICAgICBhdWRpby5wbGF5TG9jaygpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25GZWVkYmFjazogKG1zZywgdG9uZSkgPT4ge1xuICAgICAgdWk/LnNob3dUb2FzdChtc2csIHRvbmUpO1xuICAgIH0sXG4gICAgb25TdGF0ZUNoYW5nZTogKCkgPT4ge1xuICAgICAgdWk/LnJlZnJlc2hBbGwoKTtcbiAgICB9LFxuICB9KTtcblxuICAvLyBMb2FkIHBlcnNpc3RlbnQgcHJvZ3Jlc3Mgc2FmZWx5XG4gIHRyeSB7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGVyc2lzdGVudFNhdmU+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIHNpbS5oeWRyYXRlU2F2ZShzYXZlZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFN0YXJ0IGZyZXNoIGlmIHN0b3JhZ2UgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IHBlcnNpc3ROb3cgPSAoKSA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNpbS5leHBvcnRTYXZlKCkpO1xuICB9O1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gc2ltLmV4cG9ydFNhdmUoKSwgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiBTQVZFX0tFWSB9KTtcblxuICB1aSA9IG5ldyBPYnNlcnZhdG9yeVVJKHNpbSwgYXVkaW8sIHdhdGVyZmFsbCwgcGVyc2lzdE5vdyk7XG5cbiAgLy8gUmVzaXplIGhhbmRsaW5nXG4gIGNvbnN0IGhhbmRsZVJlc2l6ZSA9ICgpID0+IHdhdGVyZmFsbC5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG4gIHdhdGVyZmFsbC5yZXNpemUoKTtcbiAgd2F0ZXJmYWxsLnByZXdhcm0oc2ltLCA5NSk7XG5cbiAgLy8gRGlyZWN0IHBvaW50ZXIvdG91Y2ggaW50ZXJhY3Rpb24gb24gdGhlIFdhdGVyZmFsbCBTcGVjdHJvZ3JhbVxuICBsZXQgZHJhZ2dpbmcgPSBmYWxzZTtcbiAgY29uc3QgdHVuZUZyb21Qb2ludGVyID0gKGNsaWVudFg6IG51bWJlcikgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBub3JtID0gd2F0ZXJmYWxsLmNsaWVudFhUb05vcm1GcmVxKGNsaWVudFgsIHNpbSk7XG4gICAgaWYgKG5vcm0gIT09IG51bGwpIHtcbiAgICAgIHNpbS5zZXRSZXRpY2xlRnJlcShub3JtKTtcbiAgICAgIHVpPy5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gICAgfVxuICB9O1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBkcmFnZ2luZyA9IHRydWU7XG4gICAgY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICB0dW5lRnJvbVBvaW50ZXIoZS5jbGllbnRYKTtcbiAgfSk7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICBpZiAoIWRyYWdnaW5nKSByZXR1cm47XG4gICAgdHVuZUZyb21Qb2ludGVyKGUuY2xpZW50WCk7XG4gIH0pO1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4ge1xuICAgIGRyYWdnaW5nID0gZmFsc2U7XG4gICAgaWYgKGNhbnZhcy5oYXNQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCkpIHtcbiAgICAgIGNhbnZhcy5yZWxlYXNlUG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgIH1cbiAgfSk7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCAoKSA9PiB7XG4gICAgZHJhZ2dpbmcgPSBmYWxzZTtcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGFuYWx5c3RzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS5hY3RpdmVQb3B1cCkgcmV0dXJuO1xuICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgIHNpbS5zZXRSZXRpY2xlRnJlcShzaW0ucmV0aWNsZUZyZXEgLSAwLjAxNSAvIHNpbS56b29tKTtcbiAgICAgIGF1ZGlvLnBsYXlUdW5lKCk7XG4gICAgICB1aT8ucmVmcmVzaFRlbGVtZXRyeSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgc2ltLnNldFJldGljbGVGcmVxKHNpbS5yZXRpY2xlRnJlcSArIDAuMDE1IC8gc2ltLnpvb20pO1xuICAgICAgYXVkaW8ucGxheVR1bmUoKTtcbiAgICAgIHVpPy5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnYScpIHtcbiAgICAgIHNpbS50b2dnbGVBdmVyYWdpbmcoKTtcbiAgICAgIGF1ZGlvLnBsYXlBdmVyYWdpbmcoKTtcbiAgICAgIHVpPy5yZWZyZXNoQWxsKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZScpIHtcbiAgICAgIHNpbS50b2dnbGVFYXJ0aEZpbHRlcigpO1xuICAgICAgYXVkaW8ucGxheVR1bmUoKTtcbiAgICAgIHVpPy5yZWZyZXNoQWxsKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3MtZWFydGgnKT8uY2xpY2soKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3MtbmF0dXJhbCcpPy5jbGljaygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGFzcy10ZWNobm8nKT8uY2xpY2soKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgZ2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICAgIHdhdGVyZmFsbC5yZW5kZXIoc2ltLCBkdCk7XG4gICAgICAgIHVpPy50aWNrVG9hc3QoZHQpO1xuICAgICAgfVxuICAgICAgdWk/LnJlZnJlc2hBbGwoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoc2tpcFR1dG9yaWFsID0gZmFsc2UpIHtcbiAgICAgIHVpPy5zdGFydFNoaWZ0KHNraXBUdXRvcmlhbCk7XG4gICAgfSxcbiAgICBzZWxlY3RTaWduYWxBdChub3JtRnJlcTogbnVtYmVyKSB7XG4gICAgICBzaW0uc2V0UmV0aWNsZUZyZXEobm9ybUZyZXEpO1xuICAgICAgdWk/LnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICB9LFxuICAgIGNsYXNzaWZ5U2VsZWN0ZWQoY2F0ZWdvcnk6IFNpZ25hbENhdGVnb3J5KSB7XG4gICAgICBjb25zdCByZXMgPSBzaW0uY2xhc3NpZnlTZWxlY3RlZChjYXRlZ29yeSk7XG4gICAgICB1aT8ucmVmcmVzaEFsbCgpO1xuICAgICAgcmV0dXJuIHJlcztcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG5cbiAgLy8gTWFpbiA2MCBGUFMgbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgbGV0IGh1ZEFjY3VtID0gMDtcblxuICBjb25zdCBmcmFtZSA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wOCwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSBsYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgbGFzdFRpbWUgPSBub3c7XG5cbiAgICBzaW0uc3RlcChkdCk7XG4gICAgd2F0ZXJmYWxsLnJlbmRlcihzaW0sIGR0KTtcbiAgICB1aT8udGlja1RvYXN0KGR0KTtcblxuICAgIGh1ZEFjY3VtICs9IGR0O1xuICAgIGlmIChodWRBY2N1bSA+PSAwLjEyKSB7XG4gICAgICBodWRBY2N1bSA9IDA7XG4gICAgICB1aT8ucmVmcmVzaFRlbGVtZXRyeSgpO1xuICAgIH1cblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gIH07XG5cbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbn1cblxudm9pZCBib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pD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QUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsV0FBVztBQUFBLE1BQ1gsa0JBQWtCO0FBQUEsTUFDbEIsa0JBQWtCO0FBQUEsTUFDbEIsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsV0FBVztBQUFBLE1BQ1gsa0JBQWtCO0FBQUEsTUFDbEIsa0JBQWtCO0FBQUEsTUFDbEIsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsV0FBVztBQUFBLE1BQ1gsa0JBQWtCO0FBQUEsTUFDbEIsa0JBQWtCO0FBQUEsTUFDbEIsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsRUFDRjtBQUVPLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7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QVEsS0FBSztBQUN4QixpQkFBUyxlQUFlLGlCQUFpQixHQUFHLE1BQU07QUFBQSxNQUNwRCxXQUFXLEVBQUUsUUFBUSxLQUFLO0FBQ3hCLGlCQUFTLGVBQWUsbUJBQW1CLEdBQUcsTUFBTTtBQUFBLE1BQ3RELFdBQVcsRUFBRSxRQUFRLEtBQUs7QUFDeEIsaUJBQVMsZUFBZSxrQkFBa0IsR0FBRyxNQUFNO0FBQUEsTUFDckQ7QUFBQSxJQUNGLENBQUM7QUFHRCxVQUFNLGFBQWE7QUFBQSxNQUNqQixJQUFJLFFBQVE7QUFDVixlQUFPLElBQUksWUFBWTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxFQUFFO0FBQ1gsb0JBQVUsT0FBTyxLQUFLLEVBQUU7QUFDeEIsY0FBSSxVQUFVLEVBQUU7QUFBQSxRQUNsQjtBQUNBLFlBQUksV0FBVztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFVBQVUsZUFBZSxPQUFPO0FBQzlCLFlBQUksV0FBVyxZQUFZO0FBQUEsTUFDN0I7QUFBQSxNQUNBLGVBQWUsVUFBa0I7QUFDL0IsWUFBSSxlQUFlLFFBQVE7QUFDM0IsWUFBSSxpQkFBaUI7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsaUJBQWlCLFVBQTBCO0FBQ3pDLGNBQU0sTUFBTSxJQUFJLGlCQUFpQixRQUFRO0FBQ3pDLFlBQUksV0FBVztBQUNmLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUNBLFdBQU8sT0FBTztBQUdkLFFBQUksV0FBVyxZQUFZLElBQUk7QUFDL0IsUUFBSSxXQUFXO0FBRWYsVUFBTSxRQUFRLENBQUMsUUFBZ0I7QUFDN0IsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxPQUFRLE1BQU0sWUFBWSxHQUFJLENBQUM7QUFDbEUsaUJBQVc7QUFFWCxVQUFJLEtBQUssRUFBRTtBQUNYLGdCQUFVLE9BQU8sS0FBSyxFQUFFO0FBQ3hCLFVBQUksVUFBVSxFQUFFO0FBRWhCLGtCQUFZO0FBQ1osVUFBSSxZQUFZLE1BQU07QUFDcEIsbUJBQVc7QUFDWCxZQUFJLGlCQUFpQjtBQUFBLE1BQ3ZCO0FBRUEsNEJBQXNCLEtBQUs7QUFBQSxJQUM3QjtBQUVBLDBCQUFzQixLQUFLO0FBQUEsRUFDN0I7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImJhc2VGcmVxIiwgImRpciJdCn0K
