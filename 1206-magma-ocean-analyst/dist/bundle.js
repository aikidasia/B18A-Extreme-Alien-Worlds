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
  var SFX_TRACKS = {
    bgm: "assets/audio/bgm_space.mp3",
    click: "assets/audio/sfx_click.wav",
    prism: "assets/audio/sfx_prism.wav",
    alert: "assets/audio/sfx_eclipse_alert.wav",
    capture: "assets/audio/sfx_capture.wav",
    discovery: "assets/audio/sfx_discovery.wav",
    error: "assets/audio/sfx_error.wav"
  };
  var ObservatoryAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "magma_ocean_analyst_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(SFX_TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.55, jitter: 0.05 });
    }
    playPrism() {
      this.mgr.playSfx("prism", { volume: 0.7 });
    }
    playEclipseAlert() {
      this.mgr.playSfx("alert", { volume: 0.65, minGapMs: 1200 });
    }
    playCapture() {
      this.mgr.playSfx("capture", { volume: 0.75 });
    }
    playDiscovery() {
      this.mgr.playSfx("discovery", { volume: 0.85 });
    }
    playGentleError() {
      this.mgr.playSfx("error", { volume: 0.6 });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/data/science.ts
  var BANDS = {
    ir38: {
      id: "ir38",
      wavelengthUm: "3.8 \xB5m",
      shortName: "Magma Glow",
      fullName: "3.8 \xB5m Short-Wave Infrared (Magma Glow)",
      color: "#ff6b2b",
      glow: "rgba(255, 107, 43, 0.55)",
      bareRockDipPpm: 195,
      atmosphereDipPpm: 168,
      summary: "Sees straight through thin gases to measure scorching heat radiating from molten lava."
    },
    ir45: {
      id: "ir45",
      wavelengthUm: "4.5 \xB5m",
      shortName: "CO / CO\u2082",
      fullName: "4.5 \xB5m Carbon Band (CO / CO\u2082 Signature)",
      color: "#ffd166",
      glow: "rgba(255, 209, 102, 0.55)",
      bareRockDipPpm: 215,
      atmosphereDipPpm: 72,
      summary: "Carbon monoxide (CO) and carbon dioxide (CO\u2082) strongly absorb 4.5 \xB5m heat, making the eclipse dip much shallower!"
    },
    ir80: {
      id: "ir80",
      wavelengthUm: "8.0 \xB5m",
      shortName: "Rock Clouds",
      fullName: "8.0 \xB5m Silicate Band (Rock Vapor Clouds)",
      color: "#d977ff",
      glow: "rgba(217, 119, 255, 0.55)",
      bareRockDipPpm: 230,
      atmosphereDipPpm: 145,
      summary: "Detects vaporized silicate rock clouds swirling above the boiling magma ocean."
    },
    ir105: {
      id: "ir105",
      wavelengthUm: "10.5 \xB5m",
      shortName: "Thermal Map",
      fullName: "10.5 \xB5m Mid-IR Continuum (Heat Map)",
      color: "#4de2ff",
      glow: "rgba(77, 226, 255, 0.55)",
      bareRockDipPpm: 248,
      atmosphereDipPpm: 162,
      summary: "Measures overall dayside temperature (~1,800 K with circulating winds vs. ~2,400 K bare rock)."
    }
  };
  var BAND_ORDER = ["ir38", "ir45", "ir80", "ir105"];
  var MISSIONS = [
    {
      id: "m1_eclipse",
      number: 1,
      title: "First Secondary Eclipse",
      objective: "Watch the pulsing Eclipse Alert Ring, then press Capture Eclipse while 55 Cancri e slips behind its star.",
      prismUnlocked: false,
      filterUnlocked: false,
      interferenceLevel: 0.08,
      requiredBands: ["ir38"],
      requirePrismOn: false,
      requiresDiagnosis: false,
      unlocksArchiveIds: ["orbit_18h", "secondary_eclipse"],
      completionToast: "Eclipse dip captured! You isolated 55 Cancri e\u2019s hidden dayside lava glow.",
      wizardSteps: [
        {
          title: "Welcome, JWST Thermal Analyst!",
          bodyHtml: "You are studying <strong>55 Cancri e</strong>, a rocky Super-Earth that races around its star in just <strong>18 hours</strong>! Because it orbits so close, its sunlit face melts into a glowing global <strong>magma ocean</strong>.",
          termName: "Tidally Locked",
          termDef: "One side of the planet always faces its star (permanent scorching day), while the opposite side stays in permanent dark night \u2014 just like our Moon always shows one face to Earth."
        },
        {
          title: "How We Measure a Planet\u2019s Heat",
          bodyHtml: "Even for the James Webb Space Telescope, 55 Cancri e is too close to its bright star to photograph separately. Instead, we watch the <strong>live light-curve chart</strong> at the bottom of your screen as the planet slips <strong>behind</strong> the star.",
          termName: "Secondary Eclipse",
          termDef: "When a planet hides behind its host star, total infrared brightness drops slightly. The depth of that dip tells us exactly how much heat was coming from the planet!"
        },
        {
          title: "Your First Observation",
          bodyHtml: "Watch the <strong>pulsing Star Alert Ring</strong> in the top-right corner of the space view. When it turns bright orange and reads <strong>ECLIPSE ACTIVE</strong>, press <strong>Capture Eclipse</strong> (or press <strong>Space</strong>)! Wrong timing only costs a gentle \u22125 Science Points, so relax and experiment."
        }
      ]
    },
    {
      id: "m2_prism",
      number: 2,
      title: "Split the Starlight",
      objective: "Turn ON the Prism Splitter, select 3.8 \xB5m Magma Glow, and capture the eclipse dip.",
      prismUnlocked: true,
      filterUnlocked: false,
      interferenceLevel: 0.14,
      requiredBands: ["ir38"],
      requirePrismOn: true,
      requiresDiagnosis: false,
      unlocksArchiveIds: ["magma_ocean", "infrared_prism"],
      completionToast: "3.8 \xB5m Magma Glow recorded! The lava ocean radiates intensely at short-wave infrared.",
      wizardSteps: [
        {
          title: "New Tool: Infrared Prism Splitter",
          bodyHtml: "Just as a glass prism splits sunlight into a rainbow, JWST\u2019s spectrographs split invisible <strong>infrared heat light</strong> into separate color bands. Different gases absorb different bands!",
          termName: "Infrared Spectra",
          termDef: "Heat glow sorted by wavelength (measured in micrometers, \xB5m). Each chemical \u2014 like carbon monoxide or rock vapor \u2014 leaves a unique fingerprint in the spectrum."
        },
        {
          title: "Isolating the Magma Glow",
          bodyHtml: "Click <strong>Prism Splitter: OFF</strong> in the bottom dock to activate the glowing prism beam. Select <strong>3.8 \xB5m (Magma Glow)</strong>, wait for the Secondary Eclipse, and press <strong>Capture Eclipse</strong>."
        }
      ]
    },
    {
      id: "m3_interference",
      number: 3,
      title: "Taming Stellar Interference",
      objective: "Use the Interference Filter to keep stability \u2265 75% while capturing the 4.5 \xB5m CO/CO\u2082 band.",
      prismUnlocked: true,
      filterUnlocked: true,
      interferenceLevel: 0.65,
      requiredBands: ["ir45"],
      requirePrismOn: true,
      requiresDiagnosis: false,
      unlocksArchiveIds: ["volcanic_outgassing"],
      completionToast: "Clean 4.5 \xB5m capture! Notice how much shallower this eclipse dip is than 3.8 \xB5m!",
      wizardSteps: [
        {
          title: "Alert: Stellar Interference!",
          bodyHtml: "Real stars aren\u2019t perfectly steady! Bubbling plasma and magnetic flares on <strong>55 Cancri A</strong> add wavy interference to our light-curve chart, making tiny planet dips harder to read.",
          termName: "Signal-to-Noise Balance",
          termDef: "Astronomers cancel out stellar wobble so the planet\u2019s tiny heat dip (measured in parts per million, or ppm) stands out clearly."
        },
        {
          title: "New Tool: Interference Filter",
          bodyHtml: "Select the <strong>4.5 \xB5m (CO / CO\u2082)</strong> band with your Prism Splitter. Then drag the <strong>Interference Filter</strong> slider (or press <strong>\u2190 / \u2192</strong>) to keep the stability meter in the green (<strong>75%+</strong>) when you hit <strong>Capture Eclipse</strong>!"
        }
      ]
    },
    {
      id: "m4_diagnosis",
      number: 4,
      title: "Bare Rock or Carbon Atmosphere?",
      objective: "Click Diagnose Data to compare your 3.8 \xB5m and 4.5 \xB5m dips and solve the atmosphere mystery!",
      prismUnlocked: true,
      filterUnlocked: true,
      interferenceLevel: 0.45,
      requiredBands: ["ir38", "ir45"],
      requirePrismOn: true,
      requiresDiagnosis: true,
      unlocksArchiveIds: ["volcanic_outgassing"],
      completionToast: "Breakthrough discovery! 55 Cancri e\u2019s magma ocean outgasses a CO/CO\u2082 atmosphere!",
      wizardSteps: [
        {
          title: "Time to Act Like a JWST Scientist",
          bodyHtml: "You now have measurements at both <strong>3.8 \xB5m (Magma Glow)</strong> and <strong>4.5 \xB5m (Carbon Band)</strong>! A bare molten rock without air would stay super hot and deep at 4.5 \xB5m (~215 ppm).",
          termName: "Volcanic Outgassing",
          termDef: "Even if stellar radiation strips away a planet\u2019s original air, a global ocean of boiling magma continually bubbles up fresh carbon monoxide (CO) and carbon dioxide (CO\u2082) gas!"
        },
        {
          title: "Submit Your Diagnosis",
          bodyHtml: "Click the glowing blue <strong>Diagnose Data</strong> button in the bottom dock to compare your readings side-by-side and choose the best scientific explanation."
        }
      ],
      diagnosis: {
        title: "JWST Spectrum Diagnosis: 55 Cancri e",
        introHtml: "Compare your captured secondary-eclipse dips against two competing models. Why did the <strong>4.5 \xB5m Carbon Band</strong> drop by only <strong>~72 ppm</strong> instead of <strong>215 ppm</strong>?",
        choices: [
          {
            id: "bare_rock",
            title: "Bare Molten Rock (No Atmosphere)",
            detail: "The planet has zero air, so bare 2,400 K lava shines directly into space at every infrared band.",
            correct: false,
            feedback: "Not quite! Bare molten rock would produce a deep ~215 ppm dip at 4.5 \xB5m, not a shallow ~72 ppm dip. (\u22125 Science Pts \u2014 try again!)"
          },
          {
            id: "co_atmosphere",
            title: "Thick Outgassed CO / CO\u2082 Atmosphere",
            detail: "Carbon monoxide & carbon dioxide gases outgassed from the magma ocean absorb 4.5 \xB5m heat and circulate warmth away from the dayside.",
            correct: true,
            feedback: "Spot on! In May 2024, JWST astronomers reported this exact shallow 4.5 \xB5m dip \u2014 the strongest evidence yet for a volcanic CO/CO\u2082 atmosphere over a magma ocean!"
          },
          {
            id: "ice_crust",
            title: "Frozen Water-Ice Surface",
            detail: "The planet is covered in thick glaciers that reflect starlight.",
            correct: false,
            feedback: "Too hot for ice! At 1,800\u20132,400 K, even rock melts into lava. Look closely at what absorbs 4.5 \xB5m heat. (\u22125 Science Pts \u2014 try again!)"
          }
        ]
      }
    },
    {
      id: "m5_silicate_diamond",
      number: 5,
      title: "Silicate Clouds & Diamond Core",
      objective: "Capture both 8.0 \xB5m (Rock Clouds) and 10.5 \xB5m (Thermal Map) at \u226575% stability, then Diagnose!",
      prismUnlocked: true,
      filterUnlocked: true,
      interferenceLevel: 0.9,
      requiredBands: ["ir80", "ir105"],
      requirePrismOn: true,
      requiresDiagnosis: true,
      unlocksArchiveIds: ["carbon_diamond"],
      completionToast: "All 6 Science Archive nodes unlocked! You completed the JWST 55 Cancri e Survey!",
      wizardSteps: [
        {
          title: "Final Survey: Rock Clouds & Deep Interior",
          bodyHtml: "High above the lava seas, vaporized rock forms shimmering <strong>silicate clouds</strong>. Meanwhile, deep inside this dense carbon-rich Super-Earth, crushing pressure may squeeze carbon into a <strong>diamond-rich mantle</strong>!",
          termName: "Carbon-Diamond Hypothesis",
          termDef: "Early models suggested that if 55 Cancri e formed with extra carbon, extreme interior pressure could turn a large layer of its mantle into solid diamond \u2014 and volcanic outgassing of CO/CO\u2082 helps test how carbon-rich the planet truly is!"
        },
        {
          title: "Complete the 4-Band Spectrum",
          bodyHtml: "Solar flares are strong now! Use your <strong>Interference Filter</strong> to lock both <strong>8.0 \xB5m (Rock Clouds)</strong> and <strong>10.5 \xB5m (Thermal Map)</strong> during secondary eclipses, then click <strong>Diagnose Data</strong> to finish your mission."
        }
      ],
      diagnosis: {
        title: "Full 4-Band Synthesis: Magma, Clouds & Carbon Interior",
        introHtml: "Your 8.0 \xB5m and 10.5 \xB5m captures show a dayside temperature around <strong>1,800 K</strong> \u2014 significantly cooler than bare rock (~2,400 K) \u2014 plus silicate cloud signatures. What does this full dataset tell us?",
        choices: [
          {
            id: "winds_and_volatiles",
            title: "Active Atmosphere Redistributes Heat + Carbon-Rich Volcanism",
            detail: "Winds in the volcanic CO/CO\u2082 & silicate-cloud atmosphere carry heat toward the nightside, cooling the dayside while probing the planet\u2019s carbon-rich interior.",
            correct: true,
            feedback: "Brilliant analysis! Heat redistribution from ~2,400 K down to ~1,800 K confirms an active, replenishing atmosphere linked to 55 Cancri e\u2019s carbon-bearing interior!"
          },
          {
            id: "planet_stopped",
            title: "The Planet Stopped Orbiting Its Star",
            detail: "The planet drifted far away from 55 Cancri A and cooled down.",
            correct: false,
            feedback: "Its 18-hour orbit hasn\u2019t changed! Something on the planet itself is moving heat away from the scorching sunlit face. (\u22125 Science Pts \u2014 try again!)"
          }
        ]
      }
    }
  ];
  var ARCHIVE_NODES = [
    {
      id: "orbit_18h",
      title: "18-Hour Ultra-Short Orbit",
      tag: "Orbital Dynamics",
      summary: "55 Cancri e whips around its Sun-like host star in just 18 hours \u2014 about 40 times closer than Mercury is to our Sun! Tidal gravity locks one side permanently toward the star.",
      jwstConnection: "Real JWST Workflow: Because eclipses repeat every 18 hours, astronomers can schedule multiple back-to-back observations to stack signals and reduce noise."
    },
    {
      id: "secondary_eclipse",
      title: "Secondary Eclipse Photometry",
      tag: "Thermal Measurement",
      summary: "When 55 Cancri e slips behind its star, total infrared brightness dips by ~70\u2013200 parts per million. Subtracting the star-only floor isolates the planet\u2019s own heat glow.",
      jwstConnection: "Real JWST Workflow: NIRCam and MIRI time-series light curves measure tiny brightness drops smaller than 0.02%!"
    },
    {
      id: "magma_ocean",
      title: "Global Magma Ocean",
      tag: "Planetary Geology",
      summary: "Blasted by intense starlight, the dayside rock melts into a planet-wide ocean of glowing lava exceeding 1,800\u20132,400 K, veiled by wispy clouds of vaporized silicate rock.",
      jwstConnection: "Real JWST Workflow: Short-wave infrared bands (like 3.8 \xB5m) peer down toward the incandescent molten crust."
    },
    {
      id: "infrared_prism",
      title: "Infrared Prism Spectroscopy",
      tag: "Optics & Spectra",
      summary: "Splitting infrared starlight into distinct wavelength bands turns heat into a chemical barcode. Absorbing gases carve noticeable dips and peaks across the spectrum.",
      jwstConnection: "Real JWST Workflow: JWST\u2019s NIRCam grism and MIRI Low-Resolution Spectrometer disperse starlight across 2\u201312 \xB5m."
    },
    {
      id: "volcanic_outgassing",
      title: "Volcanic CO / CO\u2082 Outgassing",
      tag: "Atmosphere Discovery",
      summary: "A surprisingly shallow eclipse dip at 4.5 \xB5m reveals carbon monoxide (CO) and carbon dioxide (CO\u2082) absorbing heat \u2014 a secondary atmosphere continually replenished by the magma ocean!",
      jwstConnection: "Real JWST Workflow: In 2024, Hu et al. published JWST NIRCam + MIRI observations showing the strongest evidence yet for an atmosphere on a rocky exoplanet."
    },
    {
      id: "carbon_diamond",
      title: "Carbon-Diamond Interior Hypothesis",
      tag: "Super-Earth Interior",
      summary: "With ~8 times Earth\u2019s mass, 55 Cancri e\u2019s crushing interior pressure could crystallize excess carbon into a diamond-bearing mantle. Measuring volcanic carbon gases helps test its bulk composition!",
      jwstConnection: "Real JWST Workflow: Comparing atmospheric CO/CO\u2082 ratios with planet mass and radius constrains models of rocky exoplanet interiors."
    }
  ];
  var GLOSSARY_TERMS = [
    {
      term: "Secondary Eclipse",
      plainDef: "When an orbiting planet passes behind its star. The tiny dip in total infrared brightness reveals how much heat the planet itself emits."
    },
    {
      term: "Tidally Locked",
      plainDef: "A planet whose spin matches its orbit, keeping one scorching side locked toward its star and the other side in permanent darkness."
    },
    {
      term: "Infrared Spectra",
      plainDef: "Invisible heat light split into separate wavelength bands (like a heat rainbow) so scientists can spot chemical fingerprints."
    },
    {
      term: "Volcanic Outgassing",
      plainDef: "Hot gases such as CO and CO\u2082 bubbling out of molten lava to build or refresh a planet\u2019s atmosphere."
    },
    {
      term: "Silicate Rock Clouds",
      plainDef: "At temperatures over 2,000 K, ordinary rock vaporizes into gas and condenses into glowing mineral clouds high above the lava ocean."
    },
    {
      term: "Parts Per Million (ppm)",
      plainDef: "A unit for super-tiny brightness changes: 100 ppm means 0.01% of the star\u2019s brightness \u2014 like spotting one firefly next to a stadium floodlight!"
    },
    {
      term: "Carbon-Diamond Hypothesis",
      plainDef: "The scientific idea that a carbon-rich Super-Earth has such extreme interior pressure that carbon forms a thick layer of diamond deep underground."
    }
  ];

  // src/simulation.ts
  var ORBIT_HOURS = 18;
  var ECLIPSE_WARN_START = 0.3;
  var ECLIPSE_START = 0.42;
  var ECLIPSE_END = 0.58;
  var MAX_SAMPLES = 220;
  var SAMPLE_INTERVAL = 0.065;
  var ObservatorySimulation = class {
    screen = "title";
    paused = false;
    wizardOpen = false;
    score = 0;
    lives = 3;
    // Kept for standard GameHandle telemetry; gameplay stays forgiving & non-punitive
    missionIndex = 0;
    time = 0;
    orbitSpeedMultiplier = 1;
    // 1x or 2x
    // Orbital phase [0, 1) -> 0..18 hours; 0.50 = center of secondary eclipse behind star
    phase = 0.24;
    eclipseWarning = false;
    eclipseActive = false;
    prevEclipseWarning = false;
    prevEclipseActive = false;
    // Instrument state
    prismEnabled = false;
    selectedBand = "ir38";
    filterTuning = 0;
    // -1..1 controlled by player
    interferenceTarget = 0;
    // -1..1 drifting stellar flare wave
    signalStability = 100;
    // 0..100%
    // Telemetry & captures
    samples = [];
    sampleAccum = 0;
    capturedByBand = {};
    missionCapturedBands = /* @__PURE__ */ new Set();
    unlockedArchiveIds = /* @__PURE__ */ new Set();
    completedMissionIds = /* @__PURE__ */ new Set();
    // Visual feedback timers
    captureFlash = 0;
    errorFlash = 0;
    flarePulse = 0;
    // Callbacks to trigger SFX / UI alerts
    onEclipseAlert;
    constructor() {
      this.seedInitialSamples();
    }
    get currentMission() {
      return MISSIONS[Math.min(this.missionIndex, MISSIONS.length - 1)];
    }
    get orbitalHours() {
      return this.phase * ORBIT_HOURS;
    }
    get eclipseFactor() {
      if (this.phase < ECLIPSE_START || this.phase > ECLIPSE_END) return 0;
      const ingress = 0.025;
      if (this.phase < ECLIPSE_START + ingress) {
        return (this.phase - ECLIPSE_START) / ingress;
      }
      if (this.phase > ECLIPSE_END - ingress) {
        return (ECLIPSE_END - this.phase) / ingress;
      }
      return 1;
    }
    seedInitialSamples() {
      this.samples = [];
      for (let i = 0; i < MAX_SAMPLES; i++) {
        const fakeT = -((MAX_SAMPLES - i) * SAMPLE_INTERVAL);
        this.samples.push({
          t: fakeT,
          phase: (this.phase - (MAX_SAMPLES - i) * 2e-3 + 1) % 1,
          fluxPpm: Math.sin(i * 0.35) * 4,
          isEclipse: false,
          bandId: this.selectedBand,
          stability: 100
        });
      }
    }
    startGame() {
      this.screen = "playing";
      this.missionIndex = 0;
      this.loadMission(0);
    }
    loadMission(index) {
      this.missionIndex = Math.max(0, Math.min(index, MISSIONS.length - 1));
      const m = this.currentMission;
      this.missionCapturedBands.clear();
      if (!m.prismUnlocked) {
        this.prismEnabled = false;
        this.selectedBand = "ir38";
      } else if (m.requiredBands.length > 0 && !m.requiresDiagnosis) {
        this.selectedBand = m.requiredBands[0];
      }
      if (!m.filterUnlocked) {
        this.filterTuning = 0;
      }
      this.phase = 0.25;
      this.prevEclipseWarning = false;
      this.prevEclipseActive = false;
      this.updateEclipseFlags(false);
    }
    jumpToEclipse() {
      this.phase = 0.48;
      this.updateEclipseFlags(false);
      for (let i = 0; i < 12; i++) {
        this.pushSample();
      }
    }
    setPrismEnabled(enabled) {
      if (!this.currentMission.prismUnlocked && enabled) return;
      this.prismEnabled = enabled;
    }
    setSelectedBand(band) {
      if (!this.currentMission.prismUnlocked && band !== "ir38") return;
      this.selectedBand = band;
    }
    setFilterTuning(val) {
      this.filterTuning = Math.max(-1, Math.min(1, val));
    }
    nudgeFilter(delta) {
      this.setFilterTuning(this.filterTuning + delta);
    }
    toggleOrbitSpeed() {
      this.orbitSpeedMultiplier = this.orbitSpeedMultiplier === 1 ? 2 : 1;
      return this.orbitSpeedMultiplier;
    }
    step(dt) {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      if (this.paused) return;
      this.time += safeDt;
      if (this.captureFlash > 0) this.captureFlash = Math.max(0, this.captureFlash - safeDt * 1.8);
      if (this.errorFlash > 0) this.errorFlash = Math.max(0, this.errorFlash - safeDt * 2.2);
      const effectiveSpeed = this.screen === "playing" && !this.wizardOpen ? this.orbitSpeedMultiplier : 0.65;
      const orbitDurationSec = 18;
      this.phase = (this.phase + safeDt * effectiveSpeed / orbitDurationSec) % 1;
      this.updateEclipseFlags(this.screen === "playing" && !this.wizardOpen);
      const m = this.currentMission;
      const level = this.screen === "playing" ? m.interferenceLevel : 0.12;
      this.interferenceTarget = Math.sin(this.time * 0.52) * 0.55 + Math.cos(this.time * 0.23 + 1.1) * 0.3;
      this.flarePulse = Math.max(0, Math.sin(this.time * 1.7) * 0.5 + 0.5) * level;
      if (m.filterUnlocked && this.screen === "playing") {
        const mismatch = Math.abs(this.filterTuning - this.interferenceTarget);
        const rawStability = 100 - mismatch * 108 * Math.max(0.45, level);
        this.signalStability = Math.round(Math.max(15, Math.min(100, rawStability)));
      } else {
        this.signalStability = 100;
      }
      this.sampleAccum += safeDt;
      while (this.sampleAccum >= SAMPLE_INTERVAL) {
        this.sampleAccum -= SAMPLE_INTERVAL;
        this.pushSample();
      }
    }
    updateEclipseFlags(emitAlerts) {
      this.eclipseActive = this.phase >= ECLIPSE_START && this.phase <= ECLIPSE_END;
      this.eclipseWarning = this.phase >= ECLIPSE_WARN_START && this.phase < ECLIPSE_START;
      if (emitAlerts) {
        if (this.eclipseWarning && !this.prevEclipseWarning || this.eclipseActive && !this.prevEclipseActive) {
          this.onEclipseAlert?.();
        }
      }
      this.prevEclipseWarning = this.eclipseWarning;
      this.prevEclipseActive = this.eclipseActive;
    }
    computeInstantFluxPpm() {
      const band = BANDS[this.selectedBand];
      const trueDip = band.atmosphereDipPpm;
      const ec = this.eclipseFactor;
      const phaseCurveGlow = Math.cos((this.phase - 0.5) * Math.PI * 2) * 14;
      const dip = -ec * trueDip;
      const noiseAmp = (100 - this.signalStability) * 1.15 + this.currentMission.interferenceLevel * 12;
      const deterministicNoise = Math.sin(this.time * 17.3) * noiseAmp * 0.55 + Math.cos(this.time * 29.7 + this.phase * 12) * noiseAmp * 0.45;
      return phaseCurveGlow + dip + deterministicNoise;
    }
    pushSample() {
      const fluxPpm = this.computeInstantFluxPpm();
      this.samples.push({
        t: this.time,
        phase: this.phase,
        fluxPpm,
        isEclipse: this.eclipseActive,
        bandId: this.selectedBand,
        stability: this.signalStability
      });
      if (this.samples.length > MAX_SAMPLES) {
        this.samples.shift();
      }
    }
    attemptCapture() {
      const m = this.currentMission;
      if (m.requirePrismOn && !this.prismEnabled) {
        this.applyGentlePenalty();
        return {
          ok: false,
          reason: "prism_off",
          message: "Turn ON the Prism Splitter first to isolate infrared bands! (\u22125 Science Pts)",
          deltaScore: -5,
          newlyUnlockedArchives: []
        };
      }
      if (!this.eclipseActive) {
        this.applyGentlePenalty();
        return {
          ok: false,
          reason: "outside_eclipse",
          message: "Wait until the Star Alert Ring glows ECLIPSE ACTIVE (planet behind star)! (\u22125 Science Pts)",
          deltaScore: -5,
          newlyUnlockedArchives: []
        };
      }
      if (m.filterUnlocked && this.signalStability < 75) {
        this.applyGentlePenalty();
        return {
          ok: false,
          reason: "high_noise",
          message: `Stellar interference too high (${this.signalStability}%). Slide the Interference Filter to 75%+! (\u22125 Science Pts)`,
          deltaScore: -5,
          newlyUnlockedArchives: []
        };
      }
      const band = BANDS[this.selectedBand];
      const measuredDip = Math.round(band.atmosphereDipPpm + (100 - this.signalStability) * 0.15);
      this.capturedByBand[this.selectedBand] = {
        bandId: this.selectedBand,
        measuredDipPpm: measuredDip,
        stabilityPct: this.signalStability
      };
      this.missionCapturedBands.add(this.selectedBand);
      this.captureFlash = 1;
      const pointsEarned = 50 + Math.round(this.signalStability * 0.5);
      this.score += pointsEarned;
      const allRequiredCaptured = m.requiredBands.every(
        (b) => this.missionCapturedBands.has(b) || Boolean(this.capturedByBand[b])
      );
      const newlyUnlockedArchives = [];
      let missionCompleted = false;
      let readyForDiagnosis = false;
      if (allRequiredCaptured) {
        if (m.requiresDiagnosis) {
          readyForDiagnosis = true;
        } else {
          missionCompleted = true;
          this.completedMissionIds.add(m.id);
          for (const archId of m.unlocksArchiveIds) {
            if (!this.unlockedArchiveIds.has(archId)) {
              this.unlockedArchiveIds.add(archId);
              newlyUnlockedArchives.push(archId);
            }
          }
        }
      }
      return {
        ok: true,
        reason: "captured",
        message: `Captured ${band.wavelengthUm} (${band.shortName}): \u2212${measuredDip} ppm dip! (+${pointsEarned} Science Pts)`,
        deltaScore: pointsEarned,
        measuredDipPpm: measuredDip,
        missionCompleted,
        readyForDiagnosis,
        newlyUnlockedArchives
      };
    }
    submitDiagnosis(choiceId) {
      const m = this.currentMission;
      const choice = m.diagnosis?.choices.find((c) => c.id === choiceId);
      if (!choice) {
        return { correct: false, feedback: "Select a hypothesis.", newlyUnlockedArchives: [], allMissionsDone: false };
      }
      if (!choice.correct) {
        this.applyGentlePenalty();
        return {
          correct: false,
          feedback: choice.feedback,
          newlyUnlockedArchives: [],
          allMissionsDone: false
        };
      }
      this.score += 120;
      this.captureFlash = 1;
      this.completedMissionIds.add(m.id);
      const newlyUnlockedArchives = [];
      for (const archId of m.unlocksArchiveIds) {
        if (!this.unlockedArchiveIds.has(archId)) {
          this.unlockedArchiveIds.add(archId);
          newlyUnlockedArchives.push(archId);
        }
      }
      const allMissionsDone = this.missionIndex >= MISSIONS.length - 1;
      if (allMissionsDone) {
        this.screen = "victory";
      }
      return {
        correct: true,
        feedback: choice.feedback,
        newlyUnlockedArchives,
        allMissionsDone
      };
    }
    isDiagnosisReady() {
      const m = this.currentMission;
      if (!m.requiresDiagnosis) return false;
      return m.requiredBands.every((b) => Boolean(this.capturedByBand[b]));
    }
    applyGentlePenalty() {
      this.score = Math.max(0, this.score - 5);
      this.errorFlash = 1;
    }
  };

  // src/renderer.ts
  var ObservatoryRenderer = class {
    canvas;
    ctx;
    assets;
    width = 1280;
    height = 720;
    dpr = 1;
    stars = [];
    constructor(canvas, assets) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not acquire 2D canvas context");
      this.ctx = context;
      this.assets = assets;
      this.initStarfield();
      this.resize();
    }
    initStarfield() {
      this.stars = [];
      for (let i = 0; i < 64; i++) {
        this.stars.push({
          x: i * 73.13 % 100 / 100,
          y: (i * 41.77 + 19) % 100 / 100,
          r: 0.7 + i % 3 * 0.55,
          speed: 1.2 + i % 5 * 0.5,
          phase: i * 1.1
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    }
    render(sim) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const w = this.width;
      const h = this.height;
      const isPortrait = h > w * 1.05;
      const isShort = h < 480;
      this.drawBackdrop(ctx, w, h, sim.time);
      const topHudEl = document.getElementById("top-hud");
      const dockEl = document.getElementById("control-dock");
      const measuredTop = topHudEl ? topHudEl.getBoundingClientRect().bottom + 8 : isShort ? 58 : isPortrait ? 148 : 78;
      const measuredBottom = dockEl ? Math.max(0, h - dockEl.getBoundingClientRect().top) + 8 : isShort ? 82 : isPortrait ? 230 : 96;
      const topSafe = sim.screen === "title" ? 24 : Math.min(h * 0.28, Math.max(48, measuredTop));
      const bottomSafe = sim.screen === "title" ? 24 : Math.min(h * 0.36, Math.max(64, measuredBottom));
      const usableH = Math.max(120, h - topSafe - bottomSafe);
      const chartH = Math.max(72, Math.min(isShort ? 86 : 176, usableH * (isPortrait ? 0.35 : 0.36)));
      const chartY = h - bottomSafe - chartH - 4;
      const orbitTop = topSafe;
      const orbitBottom = Math.max(orbitTop + 72, chartY - 8);
      const orbitCenterY = (orbitTop + orbitBottom) * 0.5;
      const orbitCenterX = w * (isPortrait ? 0.52 : 0.55);
      this.drawOrbitalSystem(ctx, sim, orbitCenterX, orbitCenterY, w, Math.max(72, orbitBottom - orbitTop), isPortrait);
      if (sim.screen !== "title") {
        this.drawEclipseAlertWidget(ctx, sim, w, orbitTop, isPortrait);
      }
      if (sim.screen !== "title") {
        const marginX = isPortrait ? 10 : 18;
        this.drawLightCurveChart(ctx, sim, marginX, chartY, w - marginX * 2, chartH, isPortrait);
      }
      if (sim.captureFlash > 0.01) {
        ctx.fillStyle = `rgba(77, 226, 255, ${sim.captureFlash * 0.14})`;
        ctx.fillRect(0, 0, w, h);
      } else if (sim.errorFlash > 0.01) {
        ctx.fillStyle = `rgba(255, 107, 43, ${sim.errorFlash * 0.14})`;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, w, h, time) {
      ctx.fillStyle = "#0b0718";
      ctx.fillRect(0, 0, w, h);
      const img = this.assets.backdrop;
      if (img.complete && img.naturalWidth > 0) {
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.globalAlpha = 0.92;
        ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
        ctx.globalAlpha = 1;
      }
      for (const s of this.stars) {
        const alpha = 0.28 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = `rgba(240, 232, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawOrbitalSystem(ctx, sim, cx, cy, w, stageH, isPortrait) {
      const safeStageH = Math.max(72, stageH);
      const rx = Math.max(48, Math.min(w * (isPortrait ? 0.36 : 0.28), safeStageH * 1.05, 310));
      const ry = Math.max(18, Math.min(safeStageH * 0.27, rx * 0.34, 92));
      const starRadius = Math.max(24, Math.min(safeStageH * 0.25, w * 0.08, 72));
      const planetRadius = Math.max(14, Math.min(starRadius * 0.44, 30));
      const angle = (sim.phase - 0.5) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      const isBehindStar = Math.sin(angle) < 0;
      ctx.save();
      ctx.strokeStyle = "rgba(179, 136, 255, 0.32)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const aStart = (ECLIPSE_START - 0.5) * Math.PI * 2 - Math.PI / 2;
      const aEnd = (ECLIPSE_END - 0.5) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = sim.eclipseActive ? "#ff9f1c" : "rgba(255, 138, 61, 0.55)";
      ctx.lineWidth = sim.eclipseActive ? 5 : 3;
      ctx.shadowColor = "#ff6b2b";
      ctx.shadowBlur = sim.eclipseActive ? 16 : 8;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, aStart, aEnd);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = sim.eclipseActive ? "#ffd166" : "rgba(255, 200, 140, 0.85)";
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(10, 5, 24, 0.9)";
      ctx.shadowBlur = 6;
      ctx.fillText("SECONDARY ECLIPSE ZONE", cx, cy - ry - 30);
      ctx.shadowBlur = 0;
      ctx.restore();
      const jwstX = Math.max(54, cx - rx - (isPortrait ? 18 : 95));
      const jwstY = isPortrait ? cy + ry + 32 : cy + 12;
      this.drawJWSTAndPrism(ctx, sim, jwstX, jwstY, cx, cy, isPortrait);
      if (isBehindStar) {
        this.drawMagmaPlanet(ctx, sim, px, py, cx, cy, planetRadius, true);
        this.drawHostStar(ctx, sim, cx, cy, starRadius);
      } else {
        this.drawHostStar(ctx, sim, cx, cy, starRadius);
        this.drawMagmaPlanet(ctx, sim, px, py, cx, cy, planetRadius, false);
      }
    }
    drawHostStar(ctx, sim, cx, cy, radius) {
      const pulse = 1 + Math.sin(sim.time * 2.8) * 0.03 + sim.flarePulse * 0.08;
      const r = radius * pulse;
      const grad = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 2.15);
      grad.addColorStop(0, "rgba(255, 224, 130, 0.75)");
      grad.addColorStop(0.42, "rgba(255, 118, 38, 0.34)");
      grad.addColorStop(1, "rgba(255, 80, 20, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.15, 0, Math.PI * 2);
      ctx.fill();
      if (sim.currentMission.interferenceLevel > 0.35) {
        const waveR = r * (1.15 + sim.time * 0.65 % 1 * 0.9);
        const waveAlpha = (1 - sim.time * 0.65 % 1) * 0.35 * sim.currentMission.interferenceLevel;
        ctx.strokeStyle = `rgba(255, 179, 71, ${waveAlpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.stroke();
      }
      const starImg = this.assets.star;
      if (starImg.complete && starImg.naturalWidth > 0) {
        const drawSize = r * 3.25;
        ctx.drawImage(starImg, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);
      } else {
        ctx.fillStyle = "#ffb347";
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#fff0cc";
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(10, 5, 24, 0.95)";
      ctx.shadowBlur = 6;
      ctx.fillText("55 CANCRI A", cx, cy + radius + 28);
      ctx.restore();
    }
    drawMagmaPlanet(ctx, sim, px, py, starX, starY, radius, isBehind) {
      ctx.save();
      const depthScale = isBehind ? 0.88 : 1.08;
      const r = radius * depthScale;
      const aura = ctx.createRadialGradient(px, py, r * 0.2, px, py, r * 1.9);
      aura.addColorStop(0, "rgba(255, 118, 43, 0.45)");
      aura.addColorStop(1, "rgba(255, 107, 43, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py, r * 1.9, 0, Math.PI * 2);
      ctx.fill();
      const angleToStar = Math.atan2(starY - py, starX - px);
      ctx.translate(px, py);
      ctx.rotate(angleToStar);
      const planetImg = this.assets.planet;
      if (planetImg.complete && planetImg.naturalWidth > 0) {
        const drawSize = r * 3.15;
        const offsetY = -drawSize * ((348 - 256) / 512);
        ctx.drawImage(planetImg, -drawSize * 0.5, -drawSize * 0.5 + offsetY, drawSize, drawSize);
      } else {
        ctx.fillStyle = "#ff6b2b";
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }
      const plumeAlpha = 0.25 + 0.2 * Math.sin(sim.time * 3.4);
      ctx.strokeStyle = `rgba(255, 222, 173, ${plumeAlpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.08, -0.75, 0.75);
      ctx.stroke();
      ctx.restore();
      if (!sim.eclipseActive) {
        ctx.font = '700 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = "#ffb347";
        ctx.textAlign = "center";
        ctx.fillText("55 Cancri e", px, py + r + 15);
      }
    }
    drawJWSTAndPrism(ctx, sim, jx, jy, starX, starY, isPortrait) {
      ctx.save();
      const beamGrad = ctx.createLinearGradient(starX, starY, jx, jy);
      beamGrad.addColorStop(0, "rgba(255, 190, 92, 0.04)");
      beamGrad.addColorStop(0.6, "rgba(255, 190, 92, 0.22)");
      beamGrad.addColorStop(1, "rgba(255, 224, 140, 0.52)");
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = sim.eclipseActive ? 2.5 : 4;
      ctx.beginPath();
      ctx.moveTo(starX - 40, starY);
      ctx.lineTo(jx + 16, jy - 4);
      ctx.stroke();
      const jwstImg = this.assets.jwst;
      const jwW = isPortrait ? 86 : 122;
      const jwH = jwW * 0.5;
      if (jwstImg.complete && jwstImg.naturalWidth > 0) {
        ctx.drawImage(jwstImg, jx - jwW * 0.5, jy - jwH * 0.5, jwW, jwH);
      }
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#4de2ff";
      ctx.textAlign = "center";
      ctx.fillText("JWST", jx, jy + jwH * 0.5 + 11);
      if (sim.prismEnabled) {
        const prismX = jx + (isPortrait ? 32 : 52);
        const prismY = jy - 10;
        ctx.fillStyle = "rgba(190, 240, 255, 0.28)";
        ctx.strokeStyle = "#a8f0ff";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#4de2ff";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(prismX, prismY - 14);
        ctx.lineTo(prismX + 15, prismY + 11);
        ctx.lineTo(prismX - 15, prismY + 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        const rayLen = isPortrait ? 44 : 74;
        BAND_ORDER.forEach((bId, idx) => {
          const band = BANDS[bId];
          const isSel = sim.selectedBand === bId;
          const spreadAngle = -0.42 + idx * 0.28;
          const ex = prismX + 10 + Math.cos(spreadAngle) * rayLen;
          const ey = prismY + Math.sin(spreadAngle) * rayLen;
          ctx.strokeStyle = band.color;
          ctx.globalAlpha = isSel ? 0.96 : 0.34;
          ctx.lineWidth = isSel ? 4.5 : 2;
          ctx.shadowColor = band.color;
          ctx.shadowBlur = isSel ? 14 : 0;
          ctx.beginPath();
          ctx.moveTo(prismX + 6, prismY);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.shadowBlur = 0;
        });
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    drawEclipseAlertWidget(ctx, sim, w, topY, isPortrait) {
      const cx = w - (isPortrait ? 58 : 74);
      const cy = topY + (isPortrait ? 34 : 42);
      const baseR = isPortrait ? 20 : 25;
      ctx.save();
      const alertLevel = sim.eclipseActive ? 2 : sim.eclipseWarning ? 1 : 0;
      const pulsePhase = sim.time * (alertLevel === 2 ? 2.6 : 1.5) % 1;
      if (alertLevel > 0) {
        const ringColor = alertLevel === 2 ? "255, 107, 43" : "255, 209, 102";
        ctx.strokeStyle = `rgba(${ringColor}, ${(1 - pulsePhase) * 0.85})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR + pulsePhase * 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = alertLevel === 2 ? "#ff6b2b" : "#ffd166";
        ctx.lineWidth = 3;
        ctx.shadowColor = alertLevel === 2 ? "#ff6b2b" : "#ffd166";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = "rgba(179, 136, 255, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(17, 11, 36, 0.88)";
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.fill();
      const starScale = alertLevel > 0 ? 1 + Math.sin(sim.time * 7) * 0.14 : 1;
      const sr = baseR * 0.56 * starScale;
      ctx.fillStyle = alertLevel === 2 ? "#ff9f1c" : alertLevel === 1 ? "#ffd166" : "#c8b8f2";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? sr : sr * 0.36;
        const a = i * Math.PI / 4;
        const sx = cx + Math.cos(a) * rad;
        const sy = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = alertLevel === 2 ? "#ff9f1c" : alertLevel === 1 ? "#ffd166" : "#c2b6e3";
      const label = alertLevel === 2 ? "ECLIPSE ACTIVE" : alertLevel === 1 ? "ECLIPSE NEAR" : "ORBITING";
      ctx.fillText(label, cx, cy + baseR + 15);
      ctx.font = '400 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#e5dcff";
      ctx.fillText(`${sim.orbitalHours.toFixed(1)}h / ${ORBIT_HOURS.toFixed(0)}h`, cx, cy + baseR + 29);
      ctx.restore();
    }
    drawLightCurveChart(ctx, sim, x, y, w, h, isPortrait) {
      ctx.save();
      ctx.fillStyle = "rgba(13, 8, 30, 0.86)";
      ctx.strokeStyle = sim.eclipseActive ? "rgba(255, 140, 66, 0.78)" : "rgba(168, 128, 255, 0.38)";
      ctx.lineWidth = sim.eclipseActive ? 2 : 1.25;
      this.roundRect(ctx, x, y, w, h, 14);
      ctx.fill();
      ctx.stroke();
      const band = BANDS[sim.selectedBand];
      const padL = isPortrait ? 44 : 56;
      const padR = isPortrait ? 12 : 178;
      const padT = 28;
      const padB = 22;
      const plotW = Math.max(100, w - padL - padR);
      const plotH = Math.max(48, h - padT - padB);
      const plotX = x + padL;
      const plotY = y + padT;
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#f6f2ff";
      ctx.textAlign = "left";
      const narrow = w < 560;
      const bandLabel = sim.prismEnabled ? narrow ? `ECLIPSE CURVE \xB7 ${band.wavelengthUm}` : `LIVE SECONDARY-ECLIPSE CURVE \u2014 ${band.wavelengthUm} (${band.shortName})` : narrow ? "ECLIPSE CURVE (Broadband)" : "LIVE SECONDARY-ECLIPSE THERMAL CURVE (Broadband IR)";
      ctx.fillText(bandLabel, x + 14, y + 18);
      if (sim.currentMission.filterUnlocked) {
        const barW = Math.min(140, plotW * 0.34);
        const barX = plotX + plotW - barW;
        const barY = y + 10;
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        this.roundRect(ctx, barX, barY, barW, 10, 5);
        ctx.fill();
        const targetPos = barX + (sim.interferenceTarget + 1) * 0.5 * barW;
        ctx.fillStyle = "#ff9f1c";
        ctx.beginPath();
        ctx.arc(targetPos, barY + 5, 5.5, 0, Math.PI * 2);
        ctx.fill();
        const playerPos = barX + (sim.filterTuning + 1) * 0.5 * barW;
        ctx.strokeStyle = "#4de2ff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(playerPos, barY - 2);
        ctx.lineTo(playerPos, barY + 12);
        ctx.stroke();
      }
      const minPpm = -260;
      const maxPpm = 60;
      const mapY = (ppm) => {
        const t = (ppm - minPpm) / (maxPpm - minPpm);
        return plotY + plotH * (1 - Math.max(0, Math.min(1, t)));
      };
      const ticks = [0, -100, -200];
      ctx.font = '400 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "right";
      for (const tk of ticks) {
        const gy = mapY(tk);
        ctx.strokeStyle = tk === 0 ? "rgba(255, 255, 255, 0.24)" : "rgba(168, 128, 255, 0.14)";
        ctx.lineWidth = tk === 0 ? 1.2 : 1;
        ctx.beginPath();
        ctx.moveTo(plotX, gy);
        ctx.lineTo(plotX + plotW, gy);
        ctx.stroke();
        ctx.fillStyle = tk === 0 ? "#e0d6ff" : "#9b8ec4";
        ctx.fillText(`${tk} ppm`, plotX - 6, gy + 3);
      }
      const samples = sim.samples;
      if (samples.length > 1) {
        const stepX = plotW / (samples.length - 1);
        ctx.fillStyle = "rgba(255, 107, 43, 0.14)";
        for (let i = 0; i < samples.length; i++) {
          if (samples[i].isEclipse) {
            ctx.fillRect(plotX + i * stepX, plotY, Math.ceil(stepX) + 1, plotH);
          }
        }
        ctx.strokeStyle = sim.prismEnabled ? band.color : "#ffb347";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = sim.prismEnabled ? band.color : "#ff6b2b";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const sx = plotX + i * stepX;
          const sy = mapY(samples[i].fluxPpm);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        const last = samples[samples.length - 1];
        const lx = plotX + plotW;
        const ly = mapY(last.fluxPpm);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = band.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.font = '400 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#a89bd1";
      ctx.textAlign = "left";
      ctx.fillText("\u2190 Older Telemetry", plotX, y + h - 6);
      ctx.textAlign = "right";
      ctx.fillText("Live JWST Readout \u2192", plotX + plotW, y + h - 6);
      if (!isPortrait) {
        const boxX = plotX + plotW + 14;
        const boxW = padR - 24;
        ctx.fillStyle = "rgba(22, 14, 48, 0.72)";
        ctx.strokeStyle = "rgba(168, 128, 255, 0.25)";
        ctx.lineWidth = 1;
        this.roundRect(ctx, boxX, plotY - 2, boxW, plotH + 14, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.fillStyle = "#c8b8f2";
        ctx.textAlign = "center";
        ctx.fillText("CAPTURED DIPS", boxX + boxW * 0.5, plotY + 11);
        const barGap = 8;
        const barW = (boxW - 16 - barGap * 3) / 4;
        const maxBarH = Math.max(24, plotH - 30);
        BAND_ORDER.forEach((bId, idx) => {
          const b = BANDS[bId];
          const cap = sim.capturedByBand[bId];
          const bx = boxX + 8 + idx * (barW + barGap);
          const baseY = plotY + plotH - 6;
          const bareH = b.bareRockDipPpm / 260 * maxBarH;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
          ctx.setLineDash([2, 2]);
          ctx.strokeRect(bx, baseY - bareH, barW, bareH);
          ctx.setLineDash([]);
          if (cap) {
            const capH = cap.measuredDipPpm / 260 * maxBarH;
            ctx.fillStyle = b.color;
            ctx.fillRect(bx, baseY - capH, barW, capH);
          }
          ctx.font = '700 9px "Chakra Petch", sans-serif';
          ctx.fillStyle = cap ? "#ffffff" : "#8578ad";
          ctx.textAlign = "center";
          ctx.fillText(b.wavelengthUm.replace(" \xB5m", ""), bx + barW * 0.5, baseY + 11);
        });
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  };

  // src/storage.ts
  var STORAGE_KEY = "magma_ocean_analyst_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    highScore: 0,
    unlockedArchiveIds: [],
    completedMissionIds: []
  };
  async function loadProgress() {
    const raw = await loadState(STORAGE_KEY, DEFAULT_PROGRESS);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_PROGRESS);
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      unlockedArchiveIds: Array.isArray(raw.unlockedArchiveIds) ? raw.unlockedArchiveIds.filter((x) => typeof x === "string") : [],
      completedMissionIds: Array.isArray(raw.completedMissionIds) ? raw.completedMissionIds.filter((x) => typeof x === "string") : []
    };
  }
  async function persistProgress(progress) {
    await saveState(STORAGE_KEY, progress);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
      intervalMs: 12e3
    });
  }

  // src/ui.ts
  var ObservatoryUI = class {
    sim;
    audio;
    onSaveNeeded;
    // Cached DOM nodes
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    hudMissionNum = document.getElementById("hud-mission-num");
    hudMissionTitle = document.getElementById("hud-mission-title");
    hudObjective = document.getElementById("hud-objective");
    hudScore = document.getElementById("hud-score");
    hudArchiveCount = document.getElementById("hud-archive-count");
    btnArchive = document.getElementById("btn-archive");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    btnPrism = document.getElementById("btn-prism");
    bandStrip = document.getElementById("band-strip");
    filterBox = document.getElementById("filter-box");
    filterSlider = document.getElementById("filter-slider");
    filterStabilityVal = document.getElementById("filter-stability-val");
    btnFilterDown = document.getElementById("btn-filter-down");
    btnFilterUp = document.getElementById("btn-filter-up");
    btnSpeed = document.getElementById("btn-speed");
    btnCapture = document.getElementById("btn-capture");
    btnDiagnose = document.getElementById("btn-diagnose");
    toastContainer = document.getElementById("toast-container");
    // Wizard modal
    wizardModal = document.getElementById("wizard-modal");
    wizardTitle = document.getElementById("wizard-title");
    wizardStepPill = document.getElementById("wizard-step-pill");
    wizardBody = document.getElementById("wizard-body");
    btnWizardPrev = document.getElementById("btn-wizard-prev");
    btnWizardNext = document.getElementById("btn-wizard-next");
    wizardSteps = [];
    wizardIdx = 0;
    // Diagnosis modal
    diagModal = document.getElementById("diagnosis-modal");
    diagTitle = document.getElementById("diag-title");
    diagBody = document.getElementById("diag-body");
    diagDataGrid = document.getElementById("diag-data-grid");
    diagChoices = document.getElementById("diag-choices");
    btnDiagClose = document.getElementById("btn-diag-close");
    // Archive & Glossary modals
    archiveModal = document.getElementById("archive-modal");
    archiveGrid = document.getElementById("archive-grid");
    btnArchiveClose = document.getElementById("btn-archive-close");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryGrid = document.getElementById("glossary-grid");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    bandButtons = /* @__PURE__ */ new Map();
    constructor(sim, audio, onSaveNeeded) {
      this.sim = sim;
      this.audio = audio;
      this.onSaveNeeded = onSaveNeeded;
      this.buildBandButtons();
      this.buildGlossary();
      this.bindEvents();
      this.syncStaticHUD();
    }
    buildBandButtons() {
      this.bandStrip.innerHTML = "";
      for (const id of BAND_ORDER) {
        const b = BANDS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "band-btn";
        btn.style.setProperty("--band-color", b.color);
        btn.style.setProperty("--band-glow", b.glow);
        btn.innerHTML = `<span>${b.wavelengthUm}</span><span class="band-sub">${b.shortName}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playPrism();
          this.sim.setSelectedBand(id);
          this.syncStaticHUD();
        });
        this.bandStrip.appendChild(btn);
        this.bandButtons.set(id, btn);
      }
    }
    buildGlossary() {
      this.glossaryGrid.innerHTML = "";
      for (const item of GLOSSARY_TERMS) {
        const card = document.createElement("div");
        card.className = "archive-card unlocked";
        card.innerHTML = `<h4>${item.term}</h4><p>${item.plainDef}</p>`;
        this.glossaryGrid.appendChild(card);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.titleOverlay.classList.add("hidden");
        document.getElementById("ui-layer")?.classList.remove("hidden-on-title");
        this.sim.startGame();
        this.syncStaticHUD();
        this.openWizard(this.sim.currentMission.wizardSteps);
      });
      this.btnPrism.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setPrismEnabled(!this.sim.prismEnabled);
        this.audio.playPrism();
        this.syncStaticHUD();
      });
      this.filterSlider.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setFilterTuning(Number(this.filterSlider.value) / 100);
      });
      this.btnFilterDown.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.nudgeFilter(-0.18);
        this.filterSlider.value = String(Math.round(this.sim.filterTuning * 100));
      });
      this.btnFilterUp.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.nudgeFilter(0.18);
        this.filterSlider.value = String(Math.round(this.sim.filterTuning * 100));
      });
      this.btnSpeed.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        const spd = this.sim.toggleOrbitSpeed();
        this.btnSpeed.textContent = `${spd}\xD7 Orbit`;
      });
      this.btnCapture.addEventListener("click", () => this.handleCapture());
      this.btnDiagnose.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openDiagnosis();
      });
      this.btnWizardPrev.addEventListener("click", () => {
        this.audio.playClick();
        if (this.wizardIdx > 0) {
          this.wizardIdx--;
          this.renderWizardStep();
        }
      });
      this.btnWizardNext.addEventListener("click", () => {
        this.audio.playClick();
        if (this.wizardIdx < this.wizardSteps.length - 1) {
          this.wizardIdx++;
          this.renderWizardStep();
        } else {
          this.closeWizard();
        }
      });
      this.btnDiagClose.addEventListener("click", () => {
        this.audio.playClick();
        this.diagModal.classList.add("hidden");
        this.sim.wizardOpen = false;
        this.syncModalLayer();
      });
      this.btnArchive.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.renderArchive();
        this.archiveModal.classList.remove("hidden");
        this.syncModalLayer();
      });
      this.btnArchiveClose.addEventListener("click", () => {
        this.audio.playClick();
        this.archiveModal.classList.add("hidden");
        this.syncModalLayer();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.glossaryModal.classList.remove("hidden");
        this.syncModalLayer();
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playClick();
        this.glossaryModal.classList.add("hidden");
        this.syncModalLayer();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "SFX On";
      });
    }
    syncModalLayer() {
      const anyOpen = !this.wizardModal.classList.contains("hidden") || !this.diagModal.classList.contains("hidden") || !this.archiveModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden");
      document.getElementById("ui-layer")?.classList.toggle("modal-active", anyOpen);
    }
    handleCapture() {
      this.audio.unlockAndStartBgm();
      const res = this.sim.attemptCapture();
      if (!res.ok) {
        this.audio.playGentleError();
        this.showToast(res.message, "warn");
        this.syncStaticHUD();
        return;
      }
      this.audio.playCapture();
      this.showToast(res.message, "success");
      if (res.newlyUnlockedArchives.length > 0) {
        this.audio.playDiscovery();
        this.onSaveNeeded();
        this.showToast(
          `Archive Unlocked! (${this.sim.unlockedArchiveIds.size}/${ARCHIVE_NODES.length} Planetary Nodes)`,
          "discovery"
        );
      }
      if (res.missionCompleted) {
        const finishedMission = this.sim.currentMission;
        this.showToast(finishedMission.completionToast, "discovery");
        this.onSaveNeeded();
        if (this.sim.missionIndex < MISSIONS.length - 1) {
          this.sim.loadMission(this.sim.missionIndex + 1);
          this.openWizard(this.sim.currentMission.wizardSteps);
        }
      } else if (res.readyForDiagnosis) {
        this.showToast("All bands captured! Click Diagnose Data to submit your analysis.", "discovery");
      }
      this.syncStaticHUD();
    }
    openWizard(steps) {
      this.wizardSteps = steps;
      this.wizardIdx = 0;
      this.sim.wizardOpen = true;
      this.wizardModal.classList.remove("hidden");
      this.syncModalLayer();
      this.renderWizardStep();
    }
    closeWizard() {
      this.wizardModal.classList.add("hidden");
      this.sim.wizardOpen = false;
      this.syncModalLayer();
    }
    renderWizardStep() {
      const step = this.wizardSteps[this.wizardIdx];
      this.wizardTitle.textContent = step.title;
      this.wizardStepPill.textContent = `Step ${this.wizardIdx + 1} of ${this.wizardSteps.length}`;
      let html = `<p style="margin:0;">${step.bodyHtml}</p>`;
      if (step.termName && step.termDef) {
        html += `<div class="term-callout"><strong>${step.termName}:</strong> ${step.termDef}</div>`;
      }
      this.wizardBody.innerHTML = html;
      this.btnWizardPrev.style.visibility = this.wizardIdx > 0 ? "visible" : "hidden";
      this.btnWizardNext.textContent = this.wizardIdx < this.wizardSteps.length - 1 ? "Next" : "Let's Observe!";
    }
    openDiagnosis() {
      const m = this.sim.currentMission;
      if (!m.diagnosis) return;
      this.sim.wizardOpen = true;
      this.diagTitle.textContent = m.diagnosis.title;
      this.diagBody.innerHTML = `<p style="margin:0;">${m.diagnosis.introHtml}</p>`;
      this.diagDataGrid.innerHTML = "";
      for (const bandId of m.requiredBands) {
        const b = BANDS[bandId];
        const cap = this.sim.capturedByBand[bandId];
        const dipVal = cap ? cap.measuredDipPpm : b.atmosphereDipPpm;
        const card = document.createElement("div");
        card.className = "data-card";
        card.innerHTML = `
        <h4 style="color:${b.color}">${b.wavelengthUm} \u2014 ${b.shortName}</h4>
        <div class="big-num">\u2212${dipVal} ppm</div>
        <p>Bare Rock Model: \u2212${b.bareRockDipPpm} ppm<br/>${b.summary}</p>
      `;
        this.diagDataGrid.appendChild(card);
      }
      this.diagChoices.innerHTML = "";
      for (const choice of m.diagnosis.choices) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.innerHTML = `<strong>${choice.title}</strong><span>${choice.detail}</span>`;
        btn.addEventListener("click", () => {
          const result = this.sim.submitDiagnosis(choice.id);
          if (!result.correct) {
            this.audio.playGentleError();
            this.showToast(result.feedback, "warn");
            this.syncStaticHUD();
            return;
          }
          this.audio.playDiscovery();
          this.diagModal.classList.add("hidden");
          this.sim.wizardOpen = false;
          this.syncModalLayer();
          this.showToast(result.feedback, "discovery");
          this.onSaveNeeded();
          if (result.allMissionsDone) {
            this.openWizard([
              {
                title: "JWST 55 Cancri e Survey Complete!",
                bodyHtml: `Congratulations, Analyst! You earned <strong>${this.sim.score} Science Points</strong> and unlocked all <strong>${ARCHIVE_NODES.length}/${ARCHIVE_NODES.length} Science Archive</strong> nodes.<br/><br/>Your infrared light-curve measurements mirror real 2024 James Webb Space Telescope findings showing strong evidence for a volcanic CO/CO\u2082 atmosphere over 55 Cancri e\u2019s global magma ocean!`,
                termName: "Explore Freely",
                termDef: "Open the Science Archive anytime to review every discovery, or keep observing the 18-hour orbit across all 4 infrared bands."
              }
            ]);
          } else {
            this.sim.loadMission(this.sim.missionIndex + 1);
            this.openWizard(this.sim.currentMission.wizardSteps);
          }
          this.syncStaticHUD();
        });
        this.diagChoices.appendChild(btn);
      }
      this.diagModal.classList.remove("hidden");
      this.syncModalLayer();
    }
    renderArchive() {
      this.archiveGrid.innerHTML = "";
      for (const node of ARCHIVE_NODES) {
        const unlocked = this.sim.unlockedArchiveIds.has(node.id);
        const card = document.createElement("div");
        card.className = `archive-card ${unlocked ? "unlocked" : "locked"}`;
        if (unlocked) {
          card.innerHTML = `
          <h4>${node.title} <span class="badge-count">${node.tag}</span></h4>
          <p>${node.summary}</p>
          <div class="jwst-link">${node.jwstConnection}</div>
        `;
        } else {
          card.innerHTML = `
          <h4>\u{1F512} ${node.title}</h4>
          <p>Complete upcoming JWST secondary-eclipse missions to unlock this permanent planetary research node.</p>
        `;
        }
        this.archiveGrid.appendChild(card);
      }
    }
    syncStaticHUD() {
      const m = this.sim.currentMission;
      this.hudMissionNum.textContent = `Mission ${m.number}/${MISSIONS.length}`;
      this.hudMissionTitle.textContent = m.title;
      this.hudObjective.textContent = m.objective;
      this.hudScore.textContent = String(this.sim.score);
      this.hudArchiveCount.textContent = `${this.sim.unlockedArchiveIds.size}/${ARCHIVE_NODES.length}`;
      this.btnPrism.disabled = !m.prismUnlocked;
      this.btnPrism.classList.toggle("active", this.sim.prismEnabled);
      this.btnPrism.textContent = this.sim.prismEnabled ? "Prism Splitter: ON" : "Prism Splitter: OFF";
      for (const [id, btn] of this.bandButtons.entries()) {
        const enabled = m.prismUnlocked && this.sim.prismEnabled;
        btn.disabled = !enabled;
        btn.classList.toggle("selected", this.sim.selectedBand === id && (enabled || id === "ir38"));
        btn.classList.toggle("captured", Boolean(this.sim.capturedByBand[id]));
      }
      this.filterBox.classList.toggle("locked", !m.filterUnlocked);
      this.filterSlider.disabled = !m.filterUnlocked;
      this.btnFilterDown.disabled = !m.filterUnlocked;
      this.btnFilterUp.disabled = !m.filterUnlocked;
      this.filterSlider.value = String(Math.round(this.sim.filterTuning * 100));
      const diagReady = this.sim.isDiagnosisReady();
      this.btnDiagnose.style.display = diagReady ? "inline-flex" : "none";
    }
    syncLiveFrame() {
      this.hudScore.textContent = String(this.sim.score);
      this.btnCapture.classList.toggle("eclipse-ready", this.sim.eclipseActive);
      this.btnCapture.textContent = this.sim.eclipseActive ? "Capture Eclipse NOW!" : "Capture Eclipse";
      const stab = this.sim.signalStability;
      this.filterStabilityVal.textContent = `${stab}% Stable`;
      this.filterStabilityVal.style.color = stab >= 75 ? "#44e5a0" : stab >= 50 ? "#ffd166" : "#ff6b2b";
    }
    showToast(message, tone = "success") {
      const el = document.createElement("div");
      el.className = `toast ${tone}`;
      el.textContent = message;
      this.toastContainer.appendChild(el);
      while (this.toastContainer.children.length > 2) {
        this.toastContainer.removeChild(this.toastContainer.firstChild);
      }
      window.setTimeout(() => {
        el.remove();
      }, 3600);
    }
  };

  // src/main.ts
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(img);
      img.src = src;
    });
  }
  async function boot() {
    const canvas = document.getElementById("game-canvas");
    const [backdrop, star, planet, jwst, saved] = await Promise.all([
      loadImage("assets/backgrounds/space_backdrop.png"),
      loadImage("assets/sprites/star_55cnc.png"),
      loadImage("assets/sprites/planet_magma.png"),
      loadImage("assets/sprites/jwst_observatory.png"),
      loadProgress(),
      document.fonts?.ready.catch(() => void 0)
    ]);
    const assets = { backdrop, star, planet, jwst };
    const audio = new ObservatoryAudio();
    void audio.init();
    const sim = new ObservatorySimulation();
    for (const id of saved.unlockedArchiveIds) sim.unlockedArchiveIds.add(id);
    for (const id of saved.completedMissionIds) sim.completedMissionIds.add(id);
    let bestScore = saved.highScore;
    const buildSnapshot = () => {
      bestScore = Math.max(bestScore, sim.score);
      return {
        schemaVersion: 1,
        highScore: bestScore,
        unlockedArchiveIds: Array.from(sim.unlockedArchiveIds),
        completedMissionIds: Array.from(sim.completedMissionIds)
      };
    };
    const saveNow = () => {
      void persistProgress(buildSnapshot());
    };
    const unsubscribeAutoSave = bindAutoSave(buildSnapshot);
    const renderer = new ObservatoryRenderer(canvas, assets);
    const ui = new ObservatoryUI(sim, audio, saveNow);
    sim.onEclipseAlert = () => {
      audio.playEclipseAlert();
    };
    const onKeyDown = (e) => {
      if (sim.screen === "title") {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          document.getElementById("btn-start")?.click();
        }
        return;
      }
      if (sim.wizardOpen) {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          document.getElementById("btn-wizard-next")?.click();
        }
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        ui.handleCapture();
      } else if (e.code === "KeyP") {
        sim.setPrismEnabled(!sim.prismEnabled);
        audio.playPrism();
        ui.syncStaticHUD();
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        sim.nudgeFilter(-0.14);
        ui.syncStaticHUD();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        sim.nudgeFilter(0.14);
        ui.syncStaticHUD();
      } else if (e.key >= "1" && e.key <= "4") {
        const idx = Number(e.key) - 1;
        if (sim.currentMission.prismUnlocked && sim.prismEnabled) {
          sim.setSelectedBand(BAND_ORDER[idx]);
          audio.playPrism();
          ui.syncStaticHUD();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    window.game = {
      get state() {
        return {
          screen: sim.screen,
          score: sim.score,
          lives: sim.lives,
          missionIndex: sim.missionIndex,
          missionId: sim.currentMission.id,
          orbitalHours: Number(sim.orbitalHours.toFixed(2)),
          eclipseActive: sim.eclipseActive,
          eclipseWarning: sim.eclipseWarning,
          prismEnabled: sim.prismEnabled,
          selectedBand: sim.selectedBand,
          signalStability: sim.signalStability,
          unlockedArchiveCount: sim.unlockedArchiveIds.size,
          wizardOpen: sim.wizardOpen,
          player: {
            x: Math.round(sim.phase * 1e3),
            y: Math.round(sim.signalStability),
            filterTuning: Number(sim.filterTuning.toFixed(2))
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        renderer.render(sim);
        ui.syncLiveFrame();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      jumpToEclipse() {
        sim.jumpToEclipse();
        renderer.render(sim);
        ui.syncLiveFrame();
      },
      startMission(index) {
        if (sim.screen === "title") {
          document.getElementById("title-overlay")?.classList.add("hidden");
          document.getElementById("ui-layer")?.classList.remove("hidden-on-title");
          sim.screen = "playing";
        }
        sim.loadMission(index);
        ui.closeWizard();
        ui.syncStaticHUD();
        renderer.render(sim);
      }
    };
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      sim.step(dt);
      renderer.render(sim);
      ui.syncLiveFrame();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.addEventListener("beforeunload", () => {
      unsubscribeAutoSave();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zY2llbmNlLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgU0ZYX1RSQUNLUyA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zcGFjZS5tcDMnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgcHJpc206ICdhc3NldHMvYXVkaW8vc2Z4X3ByaXNtLndhdicsXG4gIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9lY2xpcHNlX2FsZXJ0LndhdicsXG4gIGNhcHR1cmU6ICdhc3NldHMvYXVkaW8vc2Z4X2NhcHR1cmUud2F2JyxcbiAgZGlzY292ZXJ5OiAnYXNzZXRzL2F1ZGlvL3NmeF9kaXNjb3Zlcnkud2F2JyxcbiAgZXJyb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2Vycm9yLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdtYWdtYV9vY2Vhbl9hbmFseXN0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFNGWF9UUkFDS1MpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlQcmlzbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwcmlzbScsIHsgdm9sdW1lOiAwLjcgfSk7XG4gIH1cblxuICBwbGF5RWNsaXBzZUFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2FsZXJ0JywgeyB2b2x1bWU6IDAuNjUsIG1pbkdhcE1zOiAxMjAwIH0pO1xuICB9XG5cbiAgcGxheUNhcHR1cmUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2FwdHVyZScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheURpc2NvdmVyeSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdkaXNjb3ZlcnknLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlHZW50bGVFcnJvcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdlcnJvcicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBcmNoaXZlTm9kZSwgQmFuZElkLCBHbG9zc2FyeVRlcm0sIE1pc3Npb25EZWYsIFdhdmVsZW5ndGhCYW5kIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFORFM6IFJlY29yZDxCYW5kSWQsIFdhdmVsZW5ndGhCYW5kPiA9IHtcbiAgaXIzODoge1xuICAgIGlkOiAnaXIzOCcsXG4gICAgd2F2ZWxlbmd0aFVtOiAnMy44IFx1MDBCNW0nLFxuICAgIHNob3J0TmFtZTogJ01hZ21hIEdsb3cnLFxuICAgIGZ1bGxOYW1lOiAnMy44IFx1MDBCNW0gU2hvcnQtV2F2ZSBJbmZyYXJlZCAoTWFnbWEgR2xvdyknLFxuICAgIGNvbG9yOiAnI2ZmNmIyYicsXG4gICAgZ2xvdzogJ3JnYmEoMjU1LCAxMDcsIDQzLCAwLjU1KScsXG4gICAgYmFyZVJvY2tEaXBQcG06IDE5NSxcbiAgICBhdG1vc3BoZXJlRGlwUHBtOiAxNjgsXG4gICAgc3VtbWFyeTogJ1NlZXMgc3RyYWlnaHQgdGhyb3VnaCB0aGluIGdhc2VzIHRvIG1lYXN1cmUgc2NvcmNoaW5nIGhlYXQgcmFkaWF0aW5nIGZyb20gbW9sdGVuIGxhdmEuJyxcbiAgfSxcbiAgaXI0NToge1xuICAgIGlkOiAnaXI0NScsXG4gICAgd2F2ZWxlbmd0aFVtOiAnNC41IFx1MDBCNW0nLFxuICAgIHNob3J0TmFtZTogJ0NPIC8gQ09cdTIwODInLFxuICAgIGZ1bGxOYW1lOiAnNC41IFx1MDBCNW0gQ2FyYm9uIEJhbmQgKENPIC8gQ09cdTIwODIgU2lnbmF0dXJlKScsXG4gICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICBnbG93OiAncmdiYSgyNTUsIDIwOSwgMTAyLCAwLjU1KScsXG4gICAgYmFyZVJvY2tEaXBQcG06IDIxNSxcbiAgICBhdG1vc3BoZXJlRGlwUHBtOiA3MixcbiAgICBzdW1tYXJ5OiAnQ2FyYm9uIG1vbm94aWRlIChDTykgYW5kIGNhcmJvbiBkaW94aWRlIChDT1x1MjA4Mikgc3Ryb25nbHkgYWJzb3JiIDQuNSBcdTAwQjVtIGhlYXQsIG1ha2luZyB0aGUgZWNsaXBzZSBkaXAgbXVjaCBzaGFsbG93ZXIhJyxcbiAgfSxcbiAgaXI4MDoge1xuICAgIGlkOiAnaXI4MCcsXG4gICAgd2F2ZWxlbmd0aFVtOiAnOC4wIFx1MDBCNW0nLFxuICAgIHNob3J0TmFtZTogJ1JvY2sgQ2xvdWRzJyxcbiAgICBmdWxsTmFtZTogJzguMCBcdTAwQjVtIFNpbGljYXRlIEJhbmQgKFJvY2sgVmFwb3IgQ2xvdWRzKScsXG4gICAgY29sb3I6ICcjZDk3N2ZmJyxcbiAgICBnbG93OiAncmdiYSgyMTcsIDExOSwgMjU1LCAwLjU1KScsXG4gICAgYmFyZVJvY2tEaXBQcG06IDIzMCxcbiAgICBhdG1vc3BoZXJlRGlwUHBtOiAxNDUsXG4gICAgc3VtbWFyeTogJ0RldGVjdHMgdmFwb3JpemVkIHNpbGljYXRlIHJvY2sgY2xvdWRzIHN3aXJsaW5nIGFib3ZlIHRoZSBib2lsaW5nIG1hZ21hIG9jZWFuLicsXG4gIH0sXG4gIGlyMTA1OiB7XG4gICAgaWQ6ICdpcjEwNScsXG4gICAgd2F2ZWxlbmd0aFVtOiAnMTAuNSBcdTAwQjVtJyxcbiAgICBzaG9ydE5hbWU6ICdUaGVybWFsIE1hcCcsXG4gICAgZnVsbE5hbWU6ICcxMC41IFx1MDBCNW0gTWlkLUlSIENvbnRpbnV1bSAoSGVhdCBNYXApJyxcbiAgICBjb2xvcjogJyM0ZGUyZmYnLFxuICAgIGdsb3c6ICdyZ2JhKDc3LCAyMjYsIDI1NSwgMC41NSknLFxuICAgIGJhcmVSb2NrRGlwUHBtOiAyNDgsXG4gICAgYXRtb3NwaGVyZURpcFBwbTogMTYyLFxuICAgIHN1bW1hcnk6ICdNZWFzdXJlcyBvdmVyYWxsIGRheXNpZGUgdGVtcGVyYXR1cmUgKH4xLDgwMCBLIHdpdGggY2lyY3VsYXRpbmcgd2luZHMgdnMuIH4yLDQwMCBLIGJhcmUgcm9jaykuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBCQU5EX09SREVSOiBCYW5kSWRbXSA9IFsnaXIzOCcsICdpcjQ1JywgJ2lyODAnLCAnaXIxMDUnXTtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ20xX2VjbGlwc2UnLFxuICAgIG51bWJlcjogMSxcbiAgICB0aXRsZTogJ0ZpcnN0IFNlY29uZGFyeSBFY2xpcHNlJyxcbiAgICBvYmplY3RpdmU6ICdXYXRjaCB0aGUgcHVsc2luZyBFY2xpcHNlIEFsZXJ0IFJpbmcsIHRoZW4gcHJlc3MgQ2FwdHVyZSBFY2xpcHNlIHdoaWxlIDU1IENhbmNyaSBlIHNsaXBzIGJlaGluZCBpdHMgc3Rhci4nLFxuICAgIHByaXNtVW5sb2NrZWQ6IGZhbHNlLFxuICAgIGZpbHRlclVubG9ja2VkOiBmYWxzZSxcbiAgICBpbnRlcmZlcmVuY2VMZXZlbDogMC4wOCxcbiAgICByZXF1aXJlZEJhbmRzOiBbJ2lyMzgnXSxcbiAgICByZXF1aXJlUHJpc21PbjogZmFsc2UsXG4gICAgcmVxdWlyZXNEaWFnbm9zaXM6IGZhbHNlLFxuICAgIHVubG9ja3NBcmNoaXZlSWRzOiBbJ29yYml0XzE4aCcsICdzZWNvbmRhcnlfZWNsaXBzZSddLFxuICAgIGNvbXBsZXRpb25Ub2FzdDogJ0VjbGlwc2UgZGlwIGNhcHR1cmVkISBZb3UgaXNvbGF0ZWQgNTUgQ2FuY3JpIGVcdTIwMTlzIGhpZGRlbiBkYXlzaWRlIGxhdmEgZ2xvdy4nLFxuICAgIHdpemFyZFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnV2VsY29tZSwgSldTVCBUaGVybWFsIEFuYWx5c3QhJyxcbiAgICAgICAgYm9keUh0bWw6XG4gICAgICAgICAgJ1lvdSBhcmUgc3R1ZHlpbmcgPHN0cm9uZz41NSBDYW5jcmkgZTwvc3Ryb25nPiwgYSByb2NreSBTdXBlci1FYXJ0aCB0aGF0IHJhY2VzIGFyb3VuZCBpdHMgc3RhciBpbiBqdXN0IDxzdHJvbmc+MTggaG91cnM8L3N0cm9uZz4hIEJlY2F1c2UgaXQgb3JiaXRzIHNvIGNsb3NlLCBpdHMgc3VubGl0IGZhY2UgbWVsdHMgaW50byBhIGdsb3dpbmcgZ2xvYmFsIDxzdHJvbmc+bWFnbWEgb2NlYW48L3N0cm9uZz4uJyxcbiAgICAgICAgdGVybU5hbWU6ICdUaWRhbGx5IExvY2tlZCcsXG4gICAgICAgIHRlcm1EZWY6XG4gICAgICAgICAgJ09uZSBzaWRlIG9mIHRoZSBwbGFuZXQgYWx3YXlzIGZhY2VzIGl0cyBzdGFyIChwZXJtYW5lbnQgc2NvcmNoaW5nIGRheSksIHdoaWxlIHRoZSBvcHBvc2l0ZSBzaWRlIHN0YXlzIGluIHBlcm1hbmVudCBkYXJrIG5pZ2h0IFx1MjAxNCBqdXN0IGxpa2Ugb3VyIE1vb24gYWx3YXlzIHNob3dzIG9uZSBmYWNlIHRvIEVhcnRoLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ0hvdyBXZSBNZWFzdXJlIGEgUGxhbmV0XHUyMDE5cyBIZWF0JyxcbiAgICAgICAgYm9keUh0bWw6XG4gICAgICAgICAgJ0V2ZW4gZm9yIHRoZSBKYW1lcyBXZWJiIFNwYWNlIFRlbGVzY29wZSwgNTUgQ2FuY3JpIGUgaXMgdG9vIGNsb3NlIHRvIGl0cyBicmlnaHQgc3RhciB0byBwaG90b2dyYXBoIHNlcGFyYXRlbHkuIEluc3RlYWQsIHdlIHdhdGNoIHRoZSA8c3Ryb25nPmxpdmUgbGlnaHQtY3VydmUgY2hhcnQ8L3N0cm9uZz4gYXQgdGhlIGJvdHRvbSBvZiB5b3VyIHNjcmVlbiBhcyB0aGUgcGxhbmV0IHNsaXBzIDxzdHJvbmc+YmVoaW5kPC9zdHJvbmc+IHRoZSBzdGFyLicsXG4gICAgICAgIHRlcm1OYW1lOiAnU2Vjb25kYXJ5IEVjbGlwc2UnLFxuICAgICAgICB0ZXJtRGVmOlxuICAgICAgICAgICdXaGVuIGEgcGxhbmV0IGhpZGVzIGJlaGluZCBpdHMgaG9zdCBzdGFyLCB0b3RhbCBpbmZyYXJlZCBicmlnaHRuZXNzIGRyb3BzIHNsaWdodGx5LiBUaGUgZGVwdGggb2YgdGhhdCBkaXAgdGVsbHMgdXMgZXhhY3RseSBob3cgbXVjaCBoZWF0IHdhcyBjb21pbmcgZnJvbSB0aGUgcGxhbmV0IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ1lvdXIgRmlyc3QgT2JzZXJ2YXRpb24nLFxuICAgICAgICBib2R5SHRtbDpcbiAgICAgICAgICAnV2F0Y2ggdGhlIDxzdHJvbmc+cHVsc2luZyBTdGFyIEFsZXJ0IFJpbmc8L3N0cm9uZz4gaW4gdGhlIHRvcC1yaWdodCBjb3JuZXIgb2YgdGhlIHNwYWNlIHZpZXcuIFdoZW4gaXQgdHVybnMgYnJpZ2h0IG9yYW5nZSBhbmQgcmVhZHMgPHN0cm9uZz5FQ0xJUFNFIEFDVElWRTwvc3Ryb25nPiwgcHJlc3MgPHN0cm9uZz5DYXB0dXJlIEVjbGlwc2U8L3N0cm9uZz4gKG9yIHByZXNzIDxzdHJvbmc+U3BhY2U8L3N0cm9uZz4pISBXcm9uZyB0aW1pbmcgb25seSBjb3N0cyBhIGdlbnRsZSBcdTIyMTI1IFNjaWVuY2UgUG9pbnRzLCBzbyByZWxheCBhbmQgZXhwZXJpbWVudC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMl9wcmlzbScsXG4gICAgbnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnU3BsaXQgdGhlIFN0YXJsaWdodCcsXG4gICAgb2JqZWN0aXZlOiAnVHVybiBPTiB0aGUgUHJpc20gU3BsaXR0ZXIsIHNlbGVjdCAzLjggXHUwMEI1bSBNYWdtYSBHbG93LCBhbmQgY2FwdHVyZSB0aGUgZWNsaXBzZSBkaXAuJyxcbiAgICBwcmlzbVVubG9ja2VkOiB0cnVlLFxuICAgIGZpbHRlclVubG9ja2VkOiBmYWxzZSxcbiAgICBpbnRlcmZlcmVuY2VMZXZlbDogMC4xNCxcbiAgICByZXF1aXJlZEJhbmRzOiBbJ2lyMzgnXSxcbiAgICByZXF1aXJlUHJpc21PbjogdHJ1ZSxcbiAgICByZXF1aXJlc0RpYWdub3NpczogZmFsc2UsXG4gICAgdW5sb2Nrc0FyY2hpdmVJZHM6IFsnbWFnbWFfb2NlYW4nLCAnaW5mcmFyZWRfcHJpc20nXSxcbiAgICBjb21wbGV0aW9uVG9hc3Q6ICczLjggXHUwMEI1bSBNYWdtYSBHbG93IHJlY29yZGVkISBUaGUgbGF2YSBvY2VhbiByYWRpYXRlcyBpbnRlbnNlbHkgYXQgc2hvcnQtd2F2ZSBpbmZyYXJlZC4nLFxuICAgIHdpemFyZFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnTmV3IFRvb2w6IEluZnJhcmVkIFByaXNtIFNwbGl0dGVyJyxcbiAgICAgICAgYm9keUh0bWw6XG4gICAgICAgICAgJ0p1c3QgYXMgYSBnbGFzcyBwcmlzbSBzcGxpdHMgc3VubGlnaHQgaW50byBhIHJhaW5ib3csIEpXU1RcdTIwMTlzIHNwZWN0cm9ncmFwaHMgc3BsaXQgaW52aXNpYmxlIDxzdHJvbmc+aW5mcmFyZWQgaGVhdCBsaWdodDwvc3Ryb25nPiBpbnRvIHNlcGFyYXRlIGNvbG9yIGJhbmRzLiBEaWZmZXJlbnQgZ2FzZXMgYWJzb3JiIGRpZmZlcmVudCBiYW5kcyEnLFxuICAgICAgICB0ZXJtTmFtZTogJ0luZnJhcmVkIFNwZWN0cmEnLFxuICAgICAgICB0ZXJtRGVmOlxuICAgICAgICAgICdIZWF0IGdsb3cgc29ydGVkIGJ5IHdhdmVsZW5ndGggKG1lYXN1cmVkIGluIG1pY3JvbWV0ZXJzLCBcdTAwQjVtKS4gRWFjaCBjaGVtaWNhbCBcdTIwMTQgbGlrZSBjYXJib24gbW9ub3hpZGUgb3Igcm9jayB2YXBvciBcdTIwMTQgbGVhdmVzIGEgdW5pcXVlIGZpbmdlcnByaW50IGluIHRoZSBzcGVjdHJ1bS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdJc29sYXRpbmcgdGhlIE1hZ21hIEdsb3cnLFxuICAgICAgICBib2R5SHRtbDpcbiAgICAgICAgICAnQ2xpY2sgPHN0cm9uZz5QcmlzbSBTcGxpdHRlcjogT0ZGPC9zdHJvbmc+IGluIHRoZSBib3R0b20gZG9jayB0byBhY3RpdmF0ZSB0aGUgZ2xvd2luZyBwcmlzbSBiZWFtLiBTZWxlY3QgPHN0cm9uZz4zLjggXHUwMEI1bSAoTWFnbWEgR2xvdyk8L3N0cm9uZz4sIHdhaXQgZm9yIHRoZSBTZWNvbmRhcnkgRWNsaXBzZSwgYW5kIHByZXNzIDxzdHJvbmc+Q2FwdHVyZSBFY2xpcHNlPC9zdHJvbmc+LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ20zX2ludGVyZmVyZW5jZScsXG4gICAgbnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnVGFtaW5nIFN0ZWxsYXIgSW50ZXJmZXJlbmNlJyxcbiAgICBvYmplY3RpdmU6ICdVc2UgdGhlIEludGVyZmVyZW5jZSBGaWx0ZXIgdG8ga2VlcCBzdGFiaWxpdHkgXHUyMjY1IDc1JSB3aGlsZSBjYXB0dXJpbmcgdGhlIDQuNSBcdTAwQjVtIENPL0NPXHUyMDgyIGJhbmQuJyxcbiAgICBwcmlzbVVubG9ja2VkOiB0cnVlLFxuICAgIGZpbHRlclVubG9ja2VkOiB0cnVlLFxuICAgIGludGVyZmVyZW5jZUxldmVsOiAwLjY1LFxuICAgIHJlcXVpcmVkQmFuZHM6IFsnaXI0NSddLFxuICAgIHJlcXVpcmVQcmlzbU9uOiB0cnVlLFxuICAgIHJlcXVpcmVzRGlhZ25vc2lzOiBmYWxzZSxcbiAgICB1bmxvY2tzQXJjaGl2ZUlkczogWyd2b2xjYW5pY19vdXRnYXNzaW5nJ10sXG4gICAgY29tcGxldGlvblRvYXN0OiAnQ2xlYW4gNC41IFx1MDBCNW0gY2FwdHVyZSEgTm90aWNlIGhvdyBtdWNoIHNoYWxsb3dlciB0aGlzIGVjbGlwc2UgZGlwIGlzIHRoYW4gMy44IFx1MDBCNW0hJyxcbiAgICB3aXphcmRTdGVwczogW1xuICAgICAge1xuICAgICAgICB0aXRsZTogJ0FsZXJ0OiBTdGVsbGFyIEludGVyZmVyZW5jZSEnLFxuICAgICAgICBib2R5SHRtbDpcbiAgICAgICAgICAnUmVhbCBzdGFycyBhcmVuXHUyMDE5dCBwZXJmZWN0bHkgc3RlYWR5ISBCdWJibGluZyBwbGFzbWEgYW5kIG1hZ25ldGljIGZsYXJlcyBvbiA8c3Ryb25nPjU1IENhbmNyaSBBPC9zdHJvbmc+IGFkZCB3YXZ5IGludGVyZmVyZW5jZSB0byBvdXIgbGlnaHQtY3VydmUgY2hhcnQsIG1ha2luZyB0aW55IHBsYW5ldCBkaXBzIGhhcmRlciB0byByZWFkLicsXG4gICAgICAgIHRlcm1OYW1lOiAnU2lnbmFsLXRvLU5vaXNlIEJhbGFuY2UnLFxuICAgICAgICB0ZXJtRGVmOlxuICAgICAgICAgICdBc3Ryb25vbWVycyBjYW5jZWwgb3V0IHN0ZWxsYXIgd29iYmxlIHNvIHRoZSBwbGFuZXRcdTIwMTlzIHRpbnkgaGVhdCBkaXAgKG1lYXN1cmVkIGluIHBhcnRzIHBlciBtaWxsaW9uLCBvciBwcG0pIHN0YW5kcyBvdXQgY2xlYXJseS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdOZXcgVG9vbDogSW50ZXJmZXJlbmNlIEZpbHRlcicsXG4gICAgICAgIGJvZHlIdG1sOlxuICAgICAgICAgICdTZWxlY3QgdGhlIDxzdHJvbmc+NC41IFx1MDBCNW0gKENPIC8gQ09cdTIwODIpPC9zdHJvbmc+IGJhbmQgd2l0aCB5b3VyIFByaXNtIFNwbGl0dGVyLiBUaGVuIGRyYWcgdGhlIDxzdHJvbmc+SW50ZXJmZXJlbmNlIEZpbHRlcjwvc3Ryb25nPiBzbGlkZXIgKG9yIHByZXNzIDxzdHJvbmc+XHUyMTkwIC8gXHUyMTkyPC9zdHJvbmc+KSB0byBrZWVwIHRoZSBzdGFiaWxpdHkgbWV0ZXIgaW4gdGhlIGdyZWVuICg8c3Ryb25nPjc1JSs8L3N0cm9uZz4pIHdoZW4geW91IGhpdCA8c3Ryb25nPkNhcHR1cmUgRWNsaXBzZTwvc3Ryb25nPiEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtNF9kaWFnbm9zaXMnLFxuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ0JhcmUgUm9jayBvciBDYXJib24gQXRtb3NwaGVyZT8nLFxuICAgIG9iamVjdGl2ZTogJ0NsaWNrIERpYWdub3NlIERhdGEgdG8gY29tcGFyZSB5b3VyIDMuOCBcdTAwQjVtIGFuZCA0LjUgXHUwMEI1bSBkaXBzIGFuZCBzb2x2ZSB0aGUgYXRtb3NwaGVyZSBteXN0ZXJ5IScsXG4gICAgcHJpc21VbmxvY2tlZDogdHJ1ZSxcbiAgICBmaWx0ZXJVbmxvY2tlZDogdHJ1ZSxcbiAgICBpbnRlcmZlcmVuY2VMZXZlbDogMC40NSxcbiAgICByZXF1aXJlZEJhbmRzOiBbJ2lyMzgnLCAnaXI0NSddLFxuICAgIHJlcXVpcmVQcmlzbU9uOiB0cnVlLFxuICAgIHJlcXVpcmVzRGlhZ25vc2lzOiB0cnVlLFxuICAgIHVubG9ja3NBcmNoaXZlSWRzOiBbJ3ZvbGNhbmljX291dGdhc3NpbmcnXSxcbiAgICBjb21wbGV0aW9uVG9hc3Q6ICdCcmVha3Rocm91Z2ggZGlzY292ZXJ5ISA1NSBDYW5jcmkgZVx1MjAxOXMgbWFnbWEgb2NlYW4gb3V0Z2Fzc2VzIGEgQ08vQ09cdTIwODIgYXRtb3NwaGVyZSEnLFxuICAgIHdpemFyZFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnVGltZSB0byBBY3QgTGlrZSBhIEpXU1QgU2NpZW50aXN0JyxcbiAgICAgICAgYm9keUh0bWw6XG4gICAgICAgICAgJ1lvdSBub3cgaGF2ZSBtZWFzdXJlbWVudHMgYXQgYm90aCA8c3Ryb25nPjMuOCBcdTAwQjVtIChNYWdtYSBHbG93KTwvc3Ryb25nPiBhbmQgPHN0cm9uZz40LjUgXHUwMEI1bSAoQ2FyYm9uIEJhbmQpPC9zdHJvbmc+ISBBIGJhcmUgbW9sdGVuIHJvY2sgd2l0aG91dCBhaXIgd291bGQgc3RheSBzdXBlciBob3QgYW5kIGRlZXAgYXQgNC41IFx1MDBCNW0gKH4yMTUgcHBtKS4nLFxuICAgICAgICB0ZXJtTmFtZTogJ1ZvbGNhbmljIE91dGdhc3NpbmcnLFxuICAgICAgICB0ZXJtRGVmOlxuICAgICAgICAgICdFdmVuIGlmIHN0ZWxsYXIgcmFkaWF0aW9uIHN0cmlwcyBhd2F5IGEgcGxhbmV0XHUyMDE5cyBvcmlnaW5hbCBhaXIsIGEgZ2xvYmFsIG9jZWFuIG9mIGJvaWxpbmcgbWFnbWEgY29udGludWFsbHkgYnViYmxlcyB1cCBmcmVzaCBjYXJib24gbW9ub3hpZGUgKENPKSBhbmQgY2FyYm9uIGRpb3hpZGUgKENPXHUyMDgyKSBnYXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnU3VibWl0IFlvdXIgRGlhZ25vc2lzJyxcbiAgICAgICAgYm9keUh0bWw6XG4gICAgICAgICAgJ0NsaWNrIHRoZSBnbG93aW5nIGJsdWUgPHN0cm9uZz5EaWFnbm9zZSBEYXRhPC9zdHJvbmc+IGJ1dHRvbiBpbiB0aGUgYm90dG9tIGRvY2sgdG8gY29tcGFyZSB5b3VyIHJlYWRpbmdzIHNpZGUtYnktc2lkZSBhbmQgY2hvb3NlIHRoZSBiZXN0IHNjaWVudGlmaWMgZXhwbGFuYXRpb24uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaWFnbm9zaXM6IHtcbiAgICAgIHRpdGxlOiAnSldTVCBTcGVjdHJ1bSBEaWFnbm9zaXM6IDU1IENhbmNyaSBlJyxcbiAgICAgIGludHJvSHRtbDpcbiAgICAgICAgJ0NvbXBhcmUgeW91ciBjYXB0dXJlZCBzZWNvbmRhcnktZWNsaXBzZSBkaXBzIGFnYWluc3QgdHdvIGNvbXBldGluZyBtb2RlbHMuIFdoeSBkaWQgdGhlIDxzdHJvbmc+NC41IFx1MDBCNW0gQ2FyYm9uIEJhbmQ8L3N0cm9uZz4gZHJvcCBieSBvbmx5IDxzdHJvbmc+fjcyIHBwbTwvc3Ryb25nPiBpbnN0ZWFkIG9mIDxzdHJvbmc+MjE1IHBwbTwvc3Ryb25nPj8nLFxuICAgICAgY2hvaWNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdiYXJlX3JvY2snLFxuICAgICAgICAgIHRpdGxlOiAnQmFyZSBNb2x0ZW4gUm9jayAoTm8gQXRtb3NwaGVyZSknLFxuICAgICAgICAgIGRldGFpbDogJ1RoZSBwbGFuZXQgaGFzIHplcm8gYWlyLCBzbyBiYXJlIDIsNDAwIEsgbGF2YSBzaGluZXMgZGlyZWN0bHkgaW50byBzcGFjZSBhdCBldmVyeSBpbmZyYXJlZCBiYW5kLicsXG4gICAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdOb3QgcXVpdGUhIEJhcmUgbW9sdGVuIHJvY2sgd291bGQgcHJvZHVjZSBhIGRlZXAgfjIxNSBwcG0gZGlwIGF0IDQuNSBcdTAwQjVtLCBub3QgYSBzaGFsbG93IH43MiBwcG0gZGlwLiAoXHUyMjEyNSBTY2llbmNlIFB0cyBcdTIwMTQgdHJ5IGFnYWluISknLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdjb19hdG1vc3BoZXJlJyxcbiAgICAgICAgICB0aXRsZTogJ1RoaWNrIE91dGdhc3NlZCBDTyAvIENPXHUyMDgyIEF0bW9zcGhlcmUnLFxuICAgICAgICAgIGRldGFpbDogJ0NhcmJvbiBtb25veGlkZSAmIGNhcmJvbiBkaW94aWRlIGdhc2VzIG91dGdhc3NlZCBmcm9tIHRoZSBtYWdtYSBvY2VhbiBhYnNvcmIgNC41IFx1MDBCNW0gaGVhdCBhbmQgY2lyY3VsYXRlIHdhcm10aCBhd2F5IGZyb20gdGhlIGRheXNpZGUuJyxcbiAgICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnU3BvdCBvbiEgSW4gTWF5IDIwMjQsIEpXU1QgYXN0cm9ub21lcnMgcmVwb3J0ZWQgdGhpcyBleGFjdCBzaGFsbG93IDQuNSBcdTAwQjVtIGRpcCBcdTIwMTQgdGhlIHN0cm9uZ2VzdCBldmlkZW5jZSB5ZXQgZm9yIGEgdm9sY2FuaWMgQ08vQ09cdTIwODIgYXRtb3NwaGVyZSBvdmVyIGEgbWFnbWEgb2NlYW4hJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnaWNlX2NydXN0JyxcbiAgICAgICAgICB0aXRsZTogJ0Zyb3plbiBXYXRlci1JY2UgU3VyZmFjZScsXG4gICAgICAgICAgZGV0YWlsOiAnVGhlIHBsYW5ldCBpcyBjb3ZlcmVkIGluIHRoaWNrIGdsYWNpZXJzIHRoYXQgcmVmbGVjdCBzdGFybGlnaHQuJyxcbiAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ1RvbyBob3QgZm9yIGljZSEgQXQgMSw4MDBcdTIwMTMyLDQwMCBLLCBldmVuIHJvY2sgbWVsdHMgaW50byBsYXZhLiBMb29rIGNsb3NlbHkgYXQgd2hhdCBhYnNvcmJzIDQuNSBcdTAwQjVtIGhlYXQuIChcdTIyMTI1IFNjaWVuY2UgUHRzIFx1MjAxNCB0cnkgYWdhaW4hKScsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ201X3NpbGljYXRlX2RpYW1vbmQnLFxuICAgIG51bWJlcjogNSxcbiAgICB0aXRsZTogJ1NpbGljYXRlIENsb3VkcyAmIERpYW1vbmQgQ29yZScsXG4gICAgb2JqZWN0aXZlOiAnQ2FwdHVyZSBib3RoIDguMCBcdTAwQjVtIChSb2NrIENsb3VkcykgYW5kIDEwLjUgXHUwMEI1bSAoVGhlcm1hbCBNYXApIGF0IFx1MjI2NTc1JSBzdGFiaWxpdHksIHRoZW4gRGlhZ25vc2UhJyxcbiAgICBwcmlzbVVubG9ja2VkOiB0cnVlLFxuICAgIGZpbHRlclVubG9ja2VkOiB0cnVlLFxuICAgIGludGVyZmVyZW5jZUxldmVsOiAwLjksXG4gICAgcmVxdWlyZWRCYW5kczogWydpcjgwJywgJ2lyMTA1J10sXG4gICAgcmVxdWlyZVByaXNtT246IHRydWUsXG4gICAgcmVxdWlyZXNEaWFnbm9zaXM6IHRydWUsXG4gICAgdW5sb2Nrc0FyY2hpdmVJZHM6IFsnY2FyYm9uX2RpYW1vbmQnXSxcbiAgICBjb21wbGV0aW9uVG9hc3Q6ICdBbGwgNiBTY2llbmNlIEFyY2hpdmUgbm9kZXMgdW5sb2NrZWQhIFlvdSBjb21wbGV0ZWQgdGhlIEpXU1QgNTUgQ2FuY3JpIGUgU3VydmV5IScsXG4gICAgd2l6YXJkU3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdGaW5hbCBTdXJ2ZXk6IFJvY2sgQ2xvdWRzICYgRGVlcCBJbnRlcmlvcicsXG4gICAgICAgIGJvZHlIdG1sOlxuICAgICAgICAgICdIaWdoIGFib3ZlIHRoZSBsYXZhIHNlYXMsIHZhcG9yaXplZCByb2NrIGZvcm1zIHNoaW1tZXJpbmcgPHN0cm9uZz5zaWxpY2F0ZSBjbG91ZHM8L3N0cm9uZz4uIE1lYW53aGlsZSwgZGVlcCBpbnNpZGUgdGhpcyBkZW5zZSBjYXJib24tcmljaCBTdXBlci1FYXJ0aCwgY3J1c2hpbmcgcHJlc3N1cmUgbWF5IHNxdWVlemUgY2FyYm9uIGludG8gYSA8c3Ryb25nPmRpYW1vbmQtcmljaCBtYW50bGU8L3N0cm9uZz4hJyxcbiAgICAgICAgdGVybU5hbWU6ICdDYXJib24tRGlhbW9uZCBIeXBvdGhlc2lzJyxcbiAgICAgICAgdGVybURlZjpcbiAgICAgICAgICAnRWFybHkgbW9kZWxzIHN1Z2dlc3RlZCB0aGF0IGlmIDU1IENhbmNyaSBlIGZvcm1lZCB3aXRoIGV4dHJhIGNhcmJvbiwgZXh0cmVtZSBpbnRlcmlvciBwcmVzc3VyZSBjb3VsZCB0dXJuIGEgbGFyZ2UgbGF5ZXIgb2YgaXRzIG1hbnRsZSBpbnRvIHNvbGlkIGRpYW1vbmQgXHUyMDE0IGFuZCB2b2xjYW5pYyBvdXRnYXNzaW5nIG9mIENPL0NPXHUyMDgyIGhlbHBzIHRlc3QgaG93IGNhcmJvbi1yaWNoIHRoZSBwbGFuZXQgdHJ1bHkgaXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnQ29tcGxldGUgdGhlIDQtQmFuZCBTcGVjdHJ1bScsXG4gICAgICAgIGJvZHlIdG1sOlxuICAgICAgICAgICdTb2xhciBmbGFyZXMgYXJlIHN0cm9uZyBub3chIFVzZSB5b3VyIDxzdHJvbmc+SW50ZXJmZXJlbmNlIEZpbHRlcjwvc3Ryb25nPiB0byBsb2NrIGJvdGggPHN0cm9uZz44LjAgXHUwMEI1bSAoUm9jayBDbG91ZHMpPC9zdHJvbmc+IGFuZCA8c3Ryb25nPjEwLjUgXHUwMEI1bSAoVGhlcm1hbCBNYXApPC9zdHJvbmc+IGR1cmluZyBzZWNvbmRhcnkgZWNsaXBzZXMsIHRoZW4gY2xpY2sgPHN0cm9uZz5EaWFnbm9zZSBEYXRhPC9zdHJvbmc+IHRvIGZpbmlzaCB5b3VyIG1pc3Npb24uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaWFnbm9zaXM6IHtcbiAgICAgIHRpdGxlOiAnRnVsbCA0LUJhbmQgU3ludGhlc2lzOiBNYWdtYSwgQ2xvdWRzICYgQ2FyYm9uIEludGVyaW9yJyxcbiAgICAgIGludHJvSHRtbDpcbiAgICAgICAgJ1lvdXIgOC4wIFx1MDBCNW0gYW5kIDEwLjUgXHUwMEI1bSBjYXB0dXJlcyBzaG93IGEgZGF5c2lkZSB0ZW1wZXJhdHVyZSBhcm91bmQgPHN0cm9uZz4xLDgwMCBLPC9zdHJvbmc+IFx1MjAxNCBzaWduaWZpY2FudGx5IGNvb2xlciB0aGFuIGJhcmUgcm9jayAofjIsNDAwIEspIFx1MjAxNCBwbHVzIHNpbGljYXRlIGNsb3VkIHNpZ25hdHVyZXMuIFdoYXQgZG9lcyB0aGlzIGZ1bGwgZGF0YXNldCB0ZWxsIHVzPycsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3dpbmRzX2FuZF92b2xhdGlsZXMnLFxuICAgICAgICAgIHRpdGxlOiAnQWN0aXZlIEF0bW9zcGhlcmUgUmVkaXN0cmlidXRlcyBIZWF0ICsgQ2FyYm9uLVJpY2ggVm9sY2FuaXNtJyxcbiAgICAgICAgICBkZXRhaWw6ICdXaW5kcyBpbiB0aGUgdm9sY2FuaWMgQ08vQ09cdTIwODIgJiBzaWxpY2F0ZS1jbG91ZCBhdG1vc3BoZXJlIGNhcnJ5IGhlYXQgdG93YXJkIHRoZSBuaWdodHNpZGUsIGNvb2xpbmcgdGhlIGRheXNpZGUgd2hpbGUgcHJvYmluZyB0aGUgcGxhbmV0XHUyMDE5cyBjYXJib24tcmljaCBpbnRlcmlvci4nLFxuICAgICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgZmVlZGJhY2s6ICdCcmlsbGlhbnQgYW5hbHlzaXMhIEhlYXQgcmVkaXN0cmlidXRpb24gZnJvbSB+Miw0MDAgSyBkb3duIHRvIH4xLDgwMCBLIGNvbmZpcm1zIGFuIGFjdGl2ZSwgcmVwbGVuaXNoaW5nIGF0bW9zcGhlcmUgbGlua2VkIHRvIDU1IENhbmNyaSBlXHUyMDE5cyBjYXJib24tYmVhcmluZyBpbnRlcmlvciEnLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdwbGFuZXRfc3RvcHBlZCcsXG4gICAgICAgICAgdGl0bGU6ICdUaGUgUGxhbmV0IFN0b3BwZWQgT3JiaXRpbmcgSXRzIFN0YXInLFxuICAgICAgICAgIGRldGFpbDogJ1RoZSBwbGFuZXQgZHJpZnRlZCBmYXIgYXdheSBmcm9tIDU1IENhbmNyaSBBIGFuZCBjb29sZWQgZG93bi4nLFxuICAgICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnSXRzIDE4LWhvdXIgb3JiaXQgaGFzblx1MjAxOXQgY2hhbmdlZCEgU29tZXRoaW5nIG9uIHRoZSBwbGFuZXQgaXRzZWxmIGlzIG1vdmluZyBoZWF0IGF3YXkgZnJvbSB0aGUgc2NvcmNoaW5nIHN1bmxpdCBmYWNlLiAoXHUyMjEyNSBTY2llbmNlIFB0cyBcdTIwMTQgdHJ5IGFnYWluISknLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEFSQ0hJVkVfTk9ERVM6IEFyY2hpdmVOb2RlW10gPSBbXG4gIHtcbiAgICBpZDogJ29yYml0XzE4aCcsXG4gICAgdGl0bGU6ICcxOC1Ib3VyIFVsdHJhLVNob3J0IE9yYml0JyxcbiAgICB0YWc6ICdPcmJpdGFsIER5bmFtaWNzJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJzU1IENhbmNyaSBlIHdoaXBzIGFyb3VuZCBpdHMgU3VuLWxpa2UgaG9zdCBzdGFyIGluIGp1c3QgMTggaG91cnMgXHUyMDE0IGFib3V0IDQwIHRpbWVzIGNsb3NlciB0aGFuIE1lcmN1cnkgaXMgdG8gb3VyIFN1biEgVGlkYWwgZ3Jhdml0eSBsb2NrcyBvbmUgc2lkZSBwZXJtYW5lbnRseSB0b3dhcmQgdGhlIHN0YXIuJyxcbiAgICBqd3N0Q29ubmVjdGlvbjpcbiAgICAgICdSZWFsIEpXU1QgV29ya2Zsb3c6IEJlY2F1c2UgZWNsaXBzZXMgcmVwZWF0IGV2ZXJ5IDE4IGhvdXJzLCBhc3Ryb25vbWVycyBjYW4gc2NoZWR1bGUgbXVsdGlwbGUgYmFjay10by1iYWNrIG9ic2VydmF0aW9ucyB0byBzdGFjayBzaWduYWxzIGFuZCByZWR1Y2Ugbm9pc2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Vjb25kYXJ5X2VjbGlwc2UnLFxuICAgIHRpdGxlOiAnU2Vjb25kYXJ5IEVjbGlwc2UgUGhvdG9tZXRyeScsXG4gICAgdGFnOiAnVGhlcm1hbCBNZWFzdXJlbWVudCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdXaGVuIDU1IENhbmNyaSBlIHNsaXBzIGJlaGluZCBpdHMgc3RhciwgdG90YWwgaW5mcmFyZWQgYnJpZ2h0bmVzcyBkaXBzIGJ5IH43MFx1MjAxMzIwMCBwYXJ0cyBwZXIgbWlsbGlvbi4gU3VidHJhY3RpbmcgdGhlIHN0YXItb25seSBmbG9vciBpc29sYXRlcyB0aGUgcGxhbmV0XHUyMDE5cyBvd24gaGVhdCBnbG93LicsXG4gICAgandzdENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBKV1NUIFdvcmtmbG93OiBOSVJDYW0gYW5kIE1JUkkgdGltZS1zZXJpZXMgbGlnaHQgY3VydmVzIG1lYXN1cmUgdGlueSBicmlnaHRuZXNzIGRyb3BzIHNtYWxsZXIgdGhhbiAwLjAyJSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYWdtYV9vY2VhbicsXG4gICAgdGl0bGU6ICdHbG9iYWwgTWFnbWEgT2NlYW4nLFxuICAgIHRhZzogJ1BsYW5ldGFyeSBHZW9sb2d5JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0JsYXN0ZWQgYnkgaW50ZW5zZSBzdGFybGlnaHQsIHRoZSBkYXlzaWRlIHJvY2sgbWVsdHMgaW50byBhIHBsYW5ldC13aWRlIG9jZWFuIG9mIGdsb3dpbmcgbGF2YSBleGNlZWRpbmcgMSw4MDBcdTIwMTMyLDQwMCBLLCB2ZWlsZWQgYnkgd2lzcHkgY2xvdWRzIG9mIHZhcG9yaXplZCBzaWxpY2F0ZSByb2NrLicsXG4gICAgandzdENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBKV1NUIFdvcmtmbG93OiBTaG9ydC13YXZlIGluZnJhcmVkIGJhbmRzIChsaWtlIDMuOCBcdTAwQjVtKSBwZWVyIGRvd24gdG93YXJkIHRoZSBpbmNhbmRlc2NlbnQgbW9sdGVuIGNydXN0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luZnJhcmVkX3ByaXNtJyxcbiAgICB0aXRsZTogJ0luZnJhcmVkIFByaXNtIFNwZWN0cm9zY29weScsXG4gICAgdGFnOiAnT3B0aWNzICYgU3BlY3RyYScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdTcGxpdHRpbmcgaW5mcmFyZWQgc3RhcmxpZ2h0IGludG8gZGlzdGluY3Qgd2F2ZWxlbmd0aCBiYW5kcyB0dXJucyBoZWF0IGludG8gYSBjaGVtaWNhbCBiYXJjb2RlLiBBYnNvcmJpbmcgZ2FzZXMgY2FydmUgbm90aWNlYWJsZSBkaXBzIGFuZCBwZWFrcyBhY3Jvc3MgdGhlIHNwZWN0cnVtLicsXG4gICAgandzdENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBKV1NUIFdvcmtmbG93OiBKV1NUXHUyMDE5cyBOSVJDYW0gZ3Jpc20gYW5kIE1JUkkgTG93LVJlc29sdXRpb24gU3BlY3Ryb21ldGVyIGRpc3BlcnNlIHN0YXJsaWdodCBhY3Jvc3MgMlx1MjAxMzEyIFx1MDBCNW0uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndm9sY2FuaWNfb3V0Z2Fzc2luZycsXG4gICAgdGl0bGU6ICdWb2xjYW5pYyBDTyAvIENPXHUyMDgyIE91dGdhc3NpbmcnLFxuICAgIHRhZzogJ0F0bW9zcGhlcmUgRGlzY292ZXJ5JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0Egc3VycHJpc2luZ2x5IHNoYWxsb3cgZWNsaXBzZSBkaXAgYXQgNC41IFx1MDBCNW0gcmV2ZWFscyBjYXJib24gbW9ub3hpZGUgKENPKSBhbmQgY2FyYm9uIGRpb3hpZGUgKENPXHUyMDgyKSBhYnNvcmJpbmcgaGVhdCBcdTIwMTQgYSBzZWNvbmRhcnkgYXRtb3NwaGVyZSBjb250aW51YWxseSByZXBsZW5pc2hlZCBieSB0aGUgbWFnbWEgb2NlYW4hJyxcbiAgICBqd3N0Q29ubmVjdGlvbjpcbiAgICAgICdSZWFsIEpXU1QgV29ya2Zsb3c6IEluIDIwMjQsIEh1IGV0IGFsLiBwdWJsaXNoZWQgSldTVCBOSVJDYW0gKyBNSVJJIG9ic2VydmF0aW9ucyBzaG93aW5nIHRoZSBzdHJvbmdlc3QgZXZpZGVuY2UgeWV0IGZvciBhbiBhdG1vc3BoZXJlIG9uIGEgcm9ja3kgZXhvcGxhbmV0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmJvbl9kaWFtb25kJyxcbiAgICB0aXRsZTogJ0NhcmJvbi1EaWFtb25kIEludGVyaW9yIEh5cG90aGVzaXMnLFxuICAgIHRhZzogJ1N1cGVyLUVhcnRoIEludGVyaW9yJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1dpdGggfjggdGltZXMgRWFydGhcdTIwMTlzIG1hc3MsIDU1IENhbmNyaSBlXHUyMDE5cyBjcnVzaGluZyBpbnRlcmlvciBwcmVzc3VyZSBjb3VsZCBjcnlzdGFsbGl6ZSBleGNlc3MgY2FyYm9uIGludG8gYSBkaWFtb25kLWJlYXJpbmcgbWFudGxlLiBNZWFzdXJpbmcgdm9sY2FuaWMgY2FyYm9uIGdhc2VzIGhlbHBzIHRlc3QgaXRzIGJ1bGsgY29tcG9zaXRpb24hJyxcbiAgICBqd3N0Q29ubmVjdGlvbjpcbiAgICAgICdSZWFsIEpXU1QgV29ya2Zsb3c6IENvbXBhcmluZyBhdG1vc3BoZXJpYyBDTy9DT1x1MjA4MiByYXRpb3Mgd2l0aCBwbGFuZXQgbWFzcyBhbmQgcmFkaXVzIGNvbnN0cmFpbnMgbW9kZWxzIG9mIHJvY2t5IGV4b3BsYW5ldCBpbnRlcmlvcnMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9URVJNUzogR2xvc3NhcnlUZXJtW10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnU2Vjb25kYXJ5IEVjbGlwc2UnLFxuICAgIHBsYWluRGVmOiAnV2hlbiBhbiBvcmJpdGluZyBwbGFuZXQgcGFzc2VzIGJlaGluZCBpdHMgc3Rhci4gVGhlIHRpbnkgZGlwIGluIHRvdGFsIGluZnJhcmVkIGJyaWdodG5lc3MgcmV2ZWFscyBob3cgbXVjaCBoZWF0IHRoZSBwbGFuZXQgaXRzZWxmIGVtaXRzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGlkYWxseSBMb2NrZWQnLFxuICAgIHBsYWluRGVmOiAnQSBwbGFuZXQgd2hvc2Ugc3BpbiBtYXRjaGVzIGl0cyBvcmJpdCwga2VlcGluZyBvbmUgc2NvcmNoaW5nIHNpZGUgbG9ja2VkIHRvd2FyZCBpdHMgc3RhciBhbmQgdGhlIG90aGVyIHNpZGUgaW4gcGVybWFuZW50IGRhcmtuZXNzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnSW5mcmFyZWQgU3BlY3RyYScsXG4gICAgcGxhaW5EZWY6ICdJbnZpc2libGUgaGVhdCBsaWdodCBzcGxpdCBpbnRvIHNlcGFyYXRlIHdhdmVsZW5ndGggYmFuZHMgKGxpa2UgYSBoZWF0IHJhaW5ib3cpIHNvIHNjaWVudGlzdHMgY2FuIHNwb3QgY2hlbWljYWwgZmluZ2VycHJpbnRzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVm9sY2FuaWMgT3V0Z2Fzc2luZycsXG4gICAgcGxhaW5EZWY6ICdIb3QgZ2FzZXMgc3VjaCBhcyBDTyBhbmQgQ09cdTIwODIgYnViYmxpbmcgb3V0IG9mIG1vbHRlbiBsYXZhIHRvIGJ1aWxkIG9yIHJlZnJlc2ggYSBwbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTaWxpY2F0ZSBSb2NrIENsb3VkcycsXG4gICAgcGxhaW5EZWY6ICdBdCB0ZW1wZXJhdHVyZXMgb3ZlciAyLDAwMCBLLCBvcmRpbmFyeSByb2NrIHZhcG9yaXplcyBpbnRvIGdhcyBhbmQgY29uZGVuc2VzIGludG8gZ2xvd2luZyBtaW5lcmFsIGNsb3VkcyBoaWdoIGFib3ZlIHRoZSBsYXZhIG9jZWFuLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGFydHMgUGVyIE1pbGxpb24gKHBwbSknLFxuICAgIHBsYWluRGVmOiAnQSB1bml0IGZvciBzdXBlci10aW55IGJyaWdodG5lc3MgY2hhbmdlczogMTAwIHBwbSBtZWFucyAwLjAxJSBvZiB0aGUgc3Rhclx1MjAxOXMgYnJpZ2h0bmVzcyBcdTIwMTQgbGlrZSBzcG90dGluZyBvbmUgZmlyZWZseSBuZXh0IHRvIGEgc3RhZGl1bSBmbG9vZGxpZ2h0IScsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ2FyYm9uLURpYW1vbmQgSHlwb3RoZXNpcycsXG4gICAgcGxhaW5EZWY6ICdUaGUgc2NpZW50aWZpYyBpZGVhIHRoYXQgYSBjYXJib24tcmljaCBTdXBlci1FYXJ0aCBoYXMgc3VjaCBleHRyZW1lIGludGVyaW9yIHByZXNzdXJlIHRoYXQgY2FyYm9uIGZvcm1zIGEgdGhpY2sgbGF5ZXIgb2YgZGlhbW9uZCBkZWVwIHVuZGVyZ3JvdW5kLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEJBTkRTLCBNSVNTSU9OUyB9IGZyb20gJy4vZGF0YS9zY2llbmNlJztcbmltcG9ydCB0eXBlIHsgQmFuZElkLCBDYXB0dXJlZFJlYWRpbmcsIE1pc3Npb25EZWYsIFNjcmVlbk1vZGUsIFRlbGVtZXRyeVNhbXBsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgT1JCSVRfSE9VUlMgPSAxOC4wO1xuZXhwb3J0IGNvbnN0IEVDTElQU0VfV0FSTl9TVEFSVCA9IDAuMzA7XG5leHBvcnQgY29uc3QgRUNMSVBTRV9TVEFSVCA9IDAuNDI7XG5leHBvcnQgY29uc3QgRUNMSVBTRV9FTkQgPSAwLjU4O1xuY29uc3QgTUFYX1NBTVBMRVMgPSAyMjA7XG5jb25zdCBTQU1QTEVfSU5URVJWQUwgPSAwLjA2NTsgLy8gc2Vjb25kcyBiZXR3ZWVuIHNjcm9sbGluZyB0ZWxlbWV0cnkgcG9pbnRzXG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2FwdHVyZVJlc3VsdCB7XG4gIG9rOiBib29sZWFuO1xuICByZWFzb246ICdvdXRzaWRlX2VjbGlwc2UnIHwgJ3ByaXNtX29mZicgfCAnd3JvbmdfYmFuZCcgfCAnaGlnaF9ub2lzZScgfCAnY2FwdHVyZWQnO1xuICBtZXNzYWdlOiBzdHJpbmc7XG4gIGRlbHRhU2NvcmU6IG51bWJlcjtcbiAgbWVhc3VyZWREaXBQcG0/OiBudW1iZXI7XG4gIG1pc3Npb25Db21wbGV0ZWQ/OiBib29sZWFuO1xuICByZWFkeUZvckRpYWdub3Npcz86IGJvb2xlYW47XG4gIG5ld2x5VW5sb2NrZWRBcmNoaXZlczogc3RyaW5nW107XG59XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVNpbXVsYXRpb24ge1xuICBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwYXVzZWQgPSBmYWxzZTtcbiAgd2l6YXJkT3BlbiA9IGZhbHNlO1xuXG4gIHNjb3JlID0gMDtcbiAgbGl2ZXMgPSAzOyAvLyBLZXB0IGZvciBzdGFuZGFyZCBHYW1lSGFuZGxlIHRlbGVtZXRyeTsgZ2FtZXBsYXkgc3RheXMgZm9yZ2l2aW5nICYgbm9uLXB1bml0aXZlXG4gIG1pc3Npb25JbmRleCA9IDA7XG4gIHRpbWUgPSAwO1xuICBvcmJpdFNwZWVkTXVsdGlwbGllciA9IDE7IC8vIDF4IG9yIDJ4XG5cbiAgLy8gT3JiaXRhbCBwaGFzZSBbMCwgMSkgLT4gMC4uMTggaG91cnM7IDAuNTAgPSBjZW50ZXIgb2Ygc2Vjb25kYXJ5IGVjbGlwc2UgYmVoaW5kIHN0YXJcbiAgcGhhc2UgPSAwLjI0O1xuICBlY2xpcHNlV2FybmluZyA9IGZhbHNlO1xuICBlY2xpcHNlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkVjbGlwc2VXYXJuaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkVjbGlwc2VBY3RpdmUgPSBmYWxzZTtcblxuICAvLyBJbnN0cnVtZW50IHN0YXRlXG4gIHByaXNtRW5hYmxlZCA9IGZhbHNlO1xuICBzZWxlY3RlZEJhbmQ6IEJhbmRJZCA9ICdpcjM4JztcbiAgZmlsdGVyVHVuaW5nID0gMDsgLy8gLTEuLjEgY29udHJvbGxlZCBieSBwbGF5ZXJcbiAgaW50ZXJmZXJlbmNlVGFyZ2V0ID0gMDsgLy8gLTEuLjEgZHJpZnRpbmcgc3RlbGxhciBmbGFyZSB3YXZlXG4gIHNpZ25hbFN0YWJpbGl0eSA9IDEwMDsgLy8gMC4uMTAwJVxuXG4gIC8vIFRlbGVtZXRyeSAmIGNhcHR1cmVzXG4gIHNhbXBsZXM6IFRlbGVtZXRyeVNhbXBsZVtdID0gW107XG4gIHByaXZhdGUgc2FtcGxlQWNjdW0gPSAwO1xuICBjYXB0dXJlZEJ5QmFuZDogUGFydGlhbDxSZWNvcmQ8QmFuZElkLCBDYXB0dXJlZFJlYWRpbmc+PiA9IHt9O1xuICBtaXNzaW9uQ2FwdHVyZWRCYW5kcyA9IG5ldyBTZXQ8QmFuZElkPigpO1xuICB1bmxvY2tlZEFyY2hpdmVJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29tcGxldGVkTWlzc2lvbklkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIC8vIFZpc3VhbCBmZWVkYmFjayB0aW1lcnNcbiAgY2FwdHVyZUZsYXNoID0gMDtcbiAgZXJyb3JGbGFzaCA9IDA7XG4gIGZsYXJlUHVsc2UgPSAwO1xuXG4gIC8vIENhbGxiYWNrcyB0byB0cmlnZ2VyIFNGWCAvIFVJIGFsZXJ0c1xuICBvbkVjbGlwc2VBbGVydD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zZWVkSW5pdGlhbFNhbXBsZXMoKTtcbiAgfVxuXG4gIGdldCBjdXJyZW50TWlzc2lvbigpOiBNaXNzaW9uRGVmIHtcbiAgICByZXR1cm4gTUlTU0lPTlNbTWF0aC5taW4odGhpcy5taXNzaW9uSW5kZXgsIE1JU1NJT05TLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIGdldCBvcmJpdGFsSG91cnMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5waGFzZSAqIE9SQklUX0hPVVJTO1xuICB9XG5cbiAgZ2V0IGVjbGlwc2VGYWN0b3IoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5waGFzZSA8IEVDTElQU0VfU1RBUlQgfHwgdGhpcy5waGFzZSA+IEVDTElQU0VfRU5EKSByZXR1cm4gMDtcbiAgICBjb25zdCBpbmdyZXNzID0gMC4wMjU7XG4gICAgaWYgKHRoaXMucGhhc2UgPCBFQ0xJUFNFX1NUQVJUICsgaW5ncmVzcykge1xuICAgICAgcmV0dXJuICh0aGlzLnBoYXNlIC0gRUNMSVBTRV9TVEFSVCkgLyBpbmdyZXNzO1xuICAgIH1cbiAgICBpZiAodGhpcy5waGFzZSA+IEVDTElQU0VfRU5EIC0gaW5ncmVzcykge1xuICAgICAgcmV0dXJuIChFQ0xJUFNFX0VORCAtIHRoaXMucGhhc2UpIC8gaW5ncmVzcztcbiAgICB9XG4gICAgcmV0dXJuIDE7XG4gIH1cblxuICBwcml2YXRlIHNlZWRJbml0aWFsU2FtcGxlcygpOiB2b2lkIHtcbiAgICB0aGlzLnNhbXBsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9TQU1QTEVTOyBpKyspIHtcbiAgICAgIGNvbnN0IGZha2VUID0gLSgoTUFYX1NBTVBMRVMgLSBpKSAqIFNBTVBMRV9JTlRFUlZBTCk7XG4gICAgICB0aGlzLnNhbXBsZXMucHVzaCh7XG4gICAgICAgIHQ6IGZha2VULFxuICAgICAgICBwaGFzZTogKHRoaXMucGhhc2UgLSAoTUFYX1NBTVBMRVMgLSBpKSAqIDAuMDAyICsgMSkgJSAxLFxuICAgICAgICBmbHV4UHBtOiBNYXRoLnNpbihpICogMC4zNSkgKiA0LFxuICAgICAgICBpc0VjbGlwc2U6IGZhbHNlLFxuICAgICAgICBiYW5kSWQ6IHRoaXMuc2VsZWN0ZWRCYW5kLFxuICAgICAgICBzdGFiaWxpdHk6IDEwMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IDA7XG4gICAgdGhpcy5sb2FkTWlzc2lvbigwKTtcbiAgfVxuXG4gIGxvYWRNaXNzaW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGluZGV4LCBNSVNTSU9OUy5sZW5ndGggLSAxKSk7XG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb247XG4gICAgdGhpcy5taXNzaW9uQ2FwdHVyZWRCYW5kcy5jbGVhcigpO1xuICAgIGlmICghbS5wcmlzbVVubG9ja2VkKSB7XG4gICAgICB0aGlzLnByaXNtRW5hYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zZWxlY3RlZEJhbmQgPSAnaXIzOCc7XG4gICAgfSBlbHNlIGlmIChtLnJlcXVpcmVkQmFuZHMubGVuZ3RoID4gMCAmJiAhbS5yZXF1aXJlc0RpYWdub3Npcykge1xuICAgICAgdGhpcy5zZWxlY3RlZEJhbmQgPSBtLnJlcXVpcmVkQmFuZHNbMF07XG4gICAgfVxuICAgIGlmICghbS5maWx0ZXJVbmxvY2tlZCkge1xuICAgICAgdGhpcy5maWx0ZXJUdW5pbmcgPSAwO1xuICAgIH1cbiAgICAvLyBQb3NpdGlvbiBwbGFuZXQgc2hvcnRseSBiZWZvcmUgdGhlIGVjbGlwc2Ugd2FybmluZyBzbyBwYWNpbmcgZmVlbHMgcmVzcG9uc2l2ZVxuICAgIHRoaXMucGhhc2UgPSAwLjI1O1xuICAgIHRoaXMucHJldkVjbGlwc2VXYXJuaW5nID0gZmFsc2U7XG4gICAgdGhpcy5wcmV2RWNsaXBzZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudXBkYXRlRWNsaXBzZUZsYWdzKGZhbHNlKTtcbiAgfVxuXG4gIGp1bXBUb0VjbGlwc2UoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9IDAuNDg7XG4gICAgdGhpcy51cGRhdGVFY2xpcHNlRmxhZ3MoZmFsc2UpO1xuICAgIC8vIFB1c2ggYSBmZXcgZWNsaXBzZSBzYW1wbGVzIHNvIHRoZSBjdXJ2ZSB2aXNpYmx5IGRyb3BzIGltbWVkaWF0ZWx5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICB0aGlzLnB1c2hTYW1wbGUoKTtcbiAgICB9XG4gIH1cblxuICBzZXRQcmlzbUVuYWJsZWQoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50TWlzc2lvbi5wcmlzbVVubG9ja2VkICYmIGVuYWJsZWQpIHJldHVybjtcbiAgICB0aGlzLnByaXNtRW5hYmxlZCA9IGVuYWJsZWQ7XG4gIH1cblxuICBzZXRTZWxlY3RlZEJhbmQoYmFuZDogQmFuZElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRNaXNzaW9uLnByaXNtVW5sb2NrZWQgJiYgYmFuZCAhPT0gJ2lyMzgnKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZEJhbmQgPSBiYW5kO1xuICB9XG5cbiAgc2V0RmlsdGVyVHVuaW5nKHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5maWx0ZXJUdW5pbmcgPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgdmFsKSk7XG4gIH1cblxuICBudWRnZUZpbHRlcihkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZXRGaWx0ZXJUdW5pbmcodGhpcy5maWx0ZXJUdW5pbmcgKyBkZWx0YSk7XG4gIH1cblxuICB0b2dnbGVPcmJpdFNwZWVkKCk6IG51bWJlciB7XG4gICAgdGhpcy5vcmJpdFNwZWVkTXVsdGlwbGllciA9IHRoaXMub3JiaXRTcGVlZE11bHRpcGxpZXIgPT09IDEgPyAyIDogMTtcbiAgICByZXR1cm4gdGhpcy5vcmJpdFNwZWVkTXVsdGlwbGllcjtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIHRoaXMudGltZSArPSBzYWZlRHQ7XG4gICAgaWYgKHRoaXMuY2FwdHVyZUZsYXNoID4gMCkgdGhpcy5jYXB0dXJlRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmNhcHR1cmVGbGFzaCAtIHNhZmVEdCAqIDEuOCk7XG4gICAgaWYgKHRoaXMuZXJyb3JGbGFzaCA+IDApIHRoaXMuZXJyb3JGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuZXJyb3JGbGFzaCAtIHNhZmVEdCAqIDIuMik7XG5cbiAgICAvLyBPcmJpdGFsIG1vdGlvbiBjb250aW51ZXMgc29mdGx5IG9uIHRpdGxlIHNjcmVlbiBmb3IgYSBsaXZlIGFuaW1hdGVkIGJhY2tkcm9wXG4gICAgY29uc3QgZWZmZWN0aXZlU3BlZWQgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLndpemFyZE9wZW4gPyB0aGlzLm9yYml0U3BlZWRNdWx0aXBsaWVyIDogMC42NTtcbiAgICBjb25zdCBvcmJpdER1cmF0aW9uU2VjID0gMTguMDsgLy8gMTggaG91cnMgbWFwcGVkIHRvIDE4IHNlY29uZHMgYXQgMXggc3BlZWRcbiAgICB0aGlzLnBoYXNlID0gKHRoaXMucGhhc2UgKyAoc2FmZUR0ICogZWZmZWN0aXZlU3BlZWQpIC8gb3JiaXREdXJhdGlvblNlYykgJSAxO1xuXG4gICAgdGhpcy51cGRhdGVFY2xpcHNlRmxhZ3ModGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy53aXphcmRPcGVuKTtcblxuICAgIC8vIFVwZGF0ZSBzdGVsbGFyIGludGVyZmVyZW5jZSB3YXZlXG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb247XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gbS5pbnRlcmZlcmVuY2VMZXZlbCA6IDAuMTI7XG4gICAgdGhpcy5pbnRlcmZlcmVuY2VUYXJnZXQgPVxuICAgICAgTWF0aC5zaW4odGhpcy50aW1lICogMC41MikgKiAwLjU1ICsgTWF0aC5jb3ModGhpcy50aW1lICogMC4yMyArIDEuMSkgKiAwLjMwO1xuICAgIHRoaXMuZmxhcmVQdWxzZSA9IE1hdGgubWF4KDAsIE1hdGguc2luKHRoaXMudGltZSAqIDEuNykgKiAwLjUgKyAwLjUpICogbGV2ZWw7XG5cbiAgICBpZiAobS5maWx0ZXJVbmxvY2tlZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBtaXNtYXRjaCA9IE1hdGguYWJzKHRoaXMuZmlsdGVyVHVuaW5nIC0gdGhpcy5pbnRlcmZlcmVuY2VUYXJnZXQpO1xuICAgICAgY29uc3QgcmF3U3RhYmlsaXR5ID0gMTAwIC0gbWlzbWF0Y2ggKiAxMDggKiBNYXRoLm1heCgwLjQ1LCBsZXZlbCk7XG4gICAgICB0aGlzLnNpZ25hbFN0YWJpbGl0eSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMTUsIE1hdGgubWluKDEwMCwgcmF3U3RhYmlsaXR5KSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNpZ25hbFN0YWJpbGl0eSA9IDEwMDtcbiAgICB9XG5cbiAgICAvLyBQdXNoIGxpdmUgc2Nyb2xsaW5nIHRlbGVtZXRyeSBwb2ludHNcbiAgICB0aGlzLnNhbXBsZUFjY3VtICs9IHNhZmVEdDtcbiAgICB3aGlsZSAodGhpcy5zYW1wbGVBY2N1bSA+PSBTQU1QTEVfSU5URVJWQUwpIHtcbiAgICAgIHRoaXMuc2FtcGxlQWNjdW0gLT0gU0FNUExFX0lOVEVSVkFMO1xuICAgICAgdGhpcy5wdXNoU2FtcGxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFY2xpcHNlRmxhZ3MoZW1pdEFsZXJ0czogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZWNsaXBzZUFjdGl2ZSA9IHRoaXMucGhhc2UgPj0gRUNMSVBTRV9TVEFSVCAmJiB0aGlzLnBoYXNlIDw9IEVDTElQU0VfRU5EO1xuICAgIHRoaXMuZWNsaXBzZVdhcm5pbmcgPSB0aGlzLnBoYXNlID49IEVDTElQU0VfV0FSTl9TVEFSVCAmJiB0aGlzLnBoYXNlIDwgRUNMSVBTRV9TVEFSVDtcblxuICAgIGlmIChlbWl0QWxlcnRzKSB7XG4gICAgICBpZiAoKHRoaXMuZWNsaXBzZVdhcm5pbmcgJiYgIXRoaXMucHJldkVjbGlwc2VXYXJuaW5nKSB8fCAodGhpcy5lY2xpcHNlQWN0aXZlICYmICF0aGlzLnByZXZFY2xpcHNlQWN0aXZlKSkge1xuICAgICAgICB0aGlzLm9uRWNsaXBzZUFsZXJ0Py4oKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5wcmV2RWNsaXBzZVdhcm5pbmcgPSB0aGlzLmVjbGlwc2VXYXJuaW5nO1xuICAgIHRoaXMucHJldkVjbGlwc2VBY3RpdmUgPSB0aGlzLmVjbGlwc2VBY3RpdmU7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVJbnN0YW50Rmx1eFBwbSgpOiBudW1iZXIge1xuICAgIGNvbnN0IGJhbmQgPSBCQU5EU1t0aGlzLnNlbGVjdGVkQmFuZF07XG4gICAgLy8gUmVhbCBKV1NUIDU1IENhbmNyaSBlIHNpZ25hdHVyZSBmb2xsb3dzIHRoZSBvdXRnYXNzZWQgQ08vQ08yIGF0bW9zcGhlcmUgbW9kZWxcbiAgICBjb25zdCB0cnVlRGlwID0gYmFuZC5hdG1vc3BoZXJlRGlwUHBtO1xuICAgIGNvbnN0IGVjID0gdGhpcy5lY2xpcHNlRmFjdG9yO1xuXG4gICAgLy8gT3V0c2lkZSBlY2xpcHNlOiBzbGlnaHQgcGhhc2UtY3VydmUgdGhlcm1hbCBnbG93IHJpc2luZyBuZWFyIHNlY29uZGFyeSBlY2xpcHNlIChkYXlzaWRlIGZhY2luZyB1cylcbiAgICBjb25zdCBwaGFzZUN1cnZlR2xvdyA9IE1hdGguY29zKCh0aGlzLnBoYXNlIC0gMC41KSAqIE1hdGguUEkgKiAyKSAqIDE0O1xuICAgIGNvbnN0IGRpcCA9IC1lYyAqIHRydWVEaXA7XG5cbiAgICAvLyBTdGVsbGFyIGludGVyZmVyZW5jZSBub2lzZSBzY2FsZXMgaW52ZXJzZWx5IHdpdGggc2lnbmFsIHN0YWJpbGl0eVxuICAgIGNvbnN0IG5vaXNlQW1wID0gKCgxMDAgLSB0aGlzLnNpZ25hbFN0YWJpbGl0eSkgKiAxLjE1KSArIHRoaXMuY3VycmVudE1pc3Npb24uaW50ZXJmZXJlbmNlTGV2ZWwgKiAxMjtcbiAgICBjb25zdCBkZXRlcm1pbmlzdGljTm9pc2UgPVxuICAgICAgTWF0aC5zaW4odGhpcy50aW1lICogMTcuMykgKiBub2lzZUFtcCAqIDAuNTUgK1xuICAgICAgTWF0aC5jb3ModGhpcy50aW1lICogMjkuNyArIHRoaXMucGhhc2UgKiAxMikgKiBub2lzZUFtcCAqIDAuNDU7XG5cbiAgICByZXR1cm4gcGhhc2VDdXJ2ZUdsb3cgKyBkaXAgKyBkZXRlcm1pbmlzdGljTm9pc2U7XG4gIH1cblxuICBwcml2YXRlIHB1c2hTYW1wbGUoKTogdm9pZCB7XG4gICAgY29uc3QgZmx1eFBwbSA9IHRoaXMuY29tcHV0ZUluc3RhbnRGbHV4UHBtKCk7XG4gICAgdGhpcy5zYW1wbGVzLnB1c2goe1xuICAgICAgdDogdGhpcy50aW1lLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBmbHV4UHBtLFxuICAgICAgaXNFY2xpcHNlOiB0aGlzLmVjbGlwc2VBY3RpdmUsXG4gICAgICBiYW5kSWQ6IHRoaXMuc2VsZWN0ZWRCYW5kLFxuICAgICAgc3RhYmlsaXR5OiB0aGlzLnNpZ25hbFN0YWJpbGl0eSxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5zYW1wbGVzLmxlbmd0aCA+IE1BWF9TQU1QTEVTKSB7XG4gICAgICB0aGlzLnNhbXBsZXMuc2hpZnQoKTtcbiAgICB9XG4gIH1cblxuICBhdHRlbXB0Q2FwdHVyZSgpOiBDYXB0dXJlUmVzdWx0IHtcbiAgICBjb25zdCBtID0gdGhpcy5jdXJyZW50TWlzc2lvbjtcblxuICAgIGlmIChtLnJlcXVpcmVQcmlzbU9uICYmICF0aGlzLnByaXNtRW5hYmxlZCkge1xuICAgICAgdGhpcy5hcHBseUdlbnRsZVBlbmFsdHkoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAncHJpc21fb2ZmJyxcbiAgICAgICAgbWVzc2FnZTogJ1R1cm4gT04gdGhlIFByaXNtIFNwbGl0dGVyIGZpcnN0IHRvIGlzb2xhdGUgaW5mcmFyZWQgYmFuZHMhIChcdTIyMTI1IFNjaWVuY2UgUHRzKScsXG4gICAgICAgIGRlbHRhU2NvcmU6IC01LFxuICAgICAgICBuZXdseVVubG9ja2VkQXJjaGl2ZXM6IFtdLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuZWNsaXBzZUFjdGl2ZSkge1xuICAgICAgdGhpcy5hcHBseUdlbnRsZVBlbmFsdHkoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnb3V0c2lkZV9lY2xpcHNlJyxcbiAgICAgICAgbWVzc2FnZTogJ1dhaXQgdW50aWwgdGhlIFN0YXIgQWxlcnQgUmluZyBnbG93cyBFQ0xJUFNFIEFDVElWRSAocGxhbmV0IGJlaGluZCBzdGFyKSEgKFx1MjIxMjUgU2NpZW5jZSBQdHMpJyxcbiAgICAgICAgZGVsdGFTY29yZTogLTUsXG4gICAgICAgIG5ld2x5VW5sb2NrZWRBcmNoaXZlczogW10sXG4gICAgICB9O1xuICAgIH1cblxuICAgIGlmIChtLmZpbHRlclVubG9ja2VkICYmIHRoaXMuc2lnbmFsU3RhYmlsaXR5IDwgNzUpIHtcbiAgICAgIHRoaXMuYXBwbHlHZW50bGVQZW5hbHR5KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ2hpZ2hfbm9pc2UnLFxuICAgICAgICBtZXNzYWdlOiBgU3RlbGxhciBpbnRlcmZlcmVuY2UgdG9vIGhpZ2ggKCR7dGhpcy5zaWduYWxTdGFiaWxpdHl9JSkuIFNsaWRlIHRoZSBJbnRlcmZlcmVuY2UgRmlsdGVyIHRvIDc1JSshIChcdTIyMTI1IFNjaWVuY2UgUHRzKWAsXG4gICAgICAgIGRlbHRhU2NvcmU6IC01LFxuICAgICAgICBuZXdseVVubG9ja2VkQXJjaGl2ZXM6IFtdLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBTdWNjZXNzZnVsIGVjbGlwc2UgY2FwdHVyZSFcbiAgICBjb25zdCBiYW5kID0gQkFORFNbdGhpcy5zZWxlY3RlZEJhbmRdO1xuICAgIGNvbnN0IG1lYXN1cmVkRGlwID0gTWF0aC5yb3VuZChiYW5kLmF0bW9zcGhlcmVEaXBQcG0gKyAoMTAwIC0gdGhpcy5zaWduYWxTdGFiaWxpdHkpICogMC4xNSk7XG4gICAgdGhpcy5jYXB0dXJlZEJ5QmFuZFt0aGlzLnNlbGVjdGVkQmFuZF0gPSB7XG4gICAgICBiYW5kSWQ6IHRoaXMuc2VsZWN0ZWRCYW5kLFxuICAgICAgbWVhc3VyZWREaXBQcG06IG1lYXN1cmVkRGlwLFxuICAgICAgc3RhYmlsaXR5UGN0OiB0aGlzLnNpZ25hbFN0YWJpbGl0eSxcbiAgICB9O1xuICAgIHRoaXMubWlzc2lvbkNhcHR1cmVkQmFuZHMuYWRkKHRoaXMuc2VsZWN0ZWRCYW5kKTtcbiAgICB0aGlzLmNhcHR1cmVGbGFzaCA9IDEuMDtcblxuICAgIGNvbnN0IHBvaW50c0Vhcm5lZCA9IDUwICsgTWF0aC5yb3VuZCh0aGlzLnNpZ25hbFN0YWJpbGl0eSAqIDAuNSk7XG4gICAgdGhpcy5zY29yZSArPSBwb2ludHNFYXJuZWQ7XG5cbiAgICBjb25zdCBhbGxSZXF1aXJlZENhcHR1cmVkID0gbS5yZXF1aXJlZEJhbmRzLmV2ZXJ5KFxuICAgICAgKGIpID0+IHRoaXMubWlzc2lvbkNhcHR1cmVkQmFuZHMuaGFzKGIpIHx8IEJvb2xlYW4odGhpcy5jYXB0dXJlZEJ5QmFuZFtiXSlcbiAgICApO1xuXG4gICAgY29uc3QgbmV3bHlVbmxvY2tlZEFyY2hpdmVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGxldCBtaXNzaW9uQ29tcGxldGVkID0gZmFsc2U7XG4gICAgbGV0IHJlYWR5Rm9yRGlhZ25vc2lzID0gZmFsc2U7XG5cbiAgICBpZiAoYWxsUmVxdWlyZWRDYXB0dXJlZCkge1xuICAgICAgaWYgKG0ucmVxdWlyZXNEaWFnbm9zaXMpIHtcbiAgICAgICAgcmVhZHlGb3JEaWFnbm9zaXMgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbWlzc2lvbkNvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuY29tcGxldGVkTWlzc2lvbklkcy5hZGQobS5pZCk7XG4gICAgICAgIGZvciAoY29uc3QgYXJjaElkIG9mIG0udW5sb2Nrc0FyY2hpdmVJZHMpIHtcbiAgICAgICAgICBpZiAoIXRoaXMudW5sb2NrZWRBcmNoaXZlSWRzLmhhcyhhcmNoSWQpKSB7XG4gICAgICAgICAgICB0aGlzLnVubG9ja2VkQXJjaGl2ZUlkcy5hZGQoYXJjaElkKTtcbiAgICAgICAgICAgIG5ld2x5VW5sb2NrZWRBcmNoaXZlcy5wdXNoKGFyY2hJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiB0cnVlLFxuICAgICAgcmVhc29uOiAnY2FwdHVyZWQnLFxuICAgICAgbWVzc2FnZTogYENhcHR1cmVkICR7YmFuZC53YXZlbGVuZ3RoVW19ICgke2JhbmQuc2hvcnROYW1lfSk6IFx1MjIxMiR7bWVhc3VyZWREaXB9IHBwbSBkaXAhICgrJHtwb2ludHNFYXJuZWR9IFNjaWVuY2UgUHRzKWAsXG4gICAgICBkZWx0YVNjb3JlOiBwb2ludHNFYXJuZWQsXG4gICAgICBtZWFzdXJlZERpcFBwbTogbWVhc3VyZWREaXAsXG4gICAgICBtaXNzaW9uQ29tcGxldGVkLFxuICAgICAgcmVhZHlGb3JEaWFnbm9zaXMsXG4gICAgICBuZXdseVVubG9ja2VkQXJjaGl2ZXMsXG4gICAgfTtcbiAgfVxuXG4gIHN1Ym1pdERpYWdub3NpcyhjaG9pY2VJZDogc3RyaW5nKToge1xuICAgIGNvcnJlY3Q6IGJvb2xlYW47XG4gICAgZmVlZGJhY2s6IHN0cmluZztcbiAgICBuZXdseVVubG9ja2VkQXJjaGl2ZXM6IHN0cmluZ1tdO1xuICAgIGFsbE1pc3Npb25zRG9uZTogYm9vbGVhbjtcbiAgfSB7XG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb247XG4gICAgY29uc3QgY2hvaWNlID0gbS5kaWFnbm9zaXM/LmNob2ljZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2hvaWNlSWQpO1xuICAgIGlmICghY2hvaWNlKSB7XG4gICAgICByZXR1cm4geyBjb3JyZWN0OiBmYWxzZSwgZmVlZGJhY2s6ICdTZWxlY3QgYSBoeXBvdGhlc2lzLicsIG5ld2x5VW5sb2NrZWRBcmNoaXZlczogW10sIGFsbE1pc3Npb25zRG9uZTogZmFsc2UgfTtcbiAgICB9XG5cbiAgICBpZiAoIWNob2ljZS5jb3JyZWN0KSB7XG4gICAgICB0aGlzLmFwcGx5R2VudGxlUGVuYWx0eSgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiBjaG9pY2UuZmVlZGJhY2ssXG4gICAgICAgIG5ld2x5VW5sb2NrZWRBcmNoaXZlczogW10sXG4gICAgICAgIGFsbE1pc3Npb25zRG9uZTogZmFsc2UsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgIHRoaXMuY2FwdHVyZUZsYXNoID0gMS4wO1xuICAgIHRoaXMuY29tcGxldGVkTWlzc2lvbklkcy5hZGQobS5pZCk7XG4gICAgY29uc3QgbmV3bHlVbmxvY2tlZEFyY2hpdmVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgYXJjaElkIG9mIG0udW5sb2Nrc0FyY2hpdmVJZHMpIHtcbiAgICAgIGlmICghdGhpcy51bmxvY2tlZEFyY2hpdmVJZHMuaGFzKGFyY2hJZCkpIHtcbiAgICAgICAgdGhpcy51bmxvY2tlZEFyY2hpdmVJZHMuYWRkKGFyY2hJZCk7XG4gICAgICAgIG5ld2x5VW5sb2NrZWRBcmNoaXZlcy5wdXNoKGFyY2hJZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgYWxsTWlzc2lvbnNEb25lID0gdGhpcy5taXNzaW9uSW5kZXggPj0gTUlTU0lPTlMubGVuZ3RoIC0gMTtcbiAgICBpZiAoYWxsTWlzc2lvbnNEb25lKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgIGZlZWRiYWNrOiBjaG9pY2UuZmVlZGJhY2ssXG4gICAgICBuZXdseVVubG9ja2VkQXJjaGl2ZXMsXG4gICAgICBhbGxNaXNzaW9uc0RvbmUsXG4gICAgfTtcbiAgfVxuXG4gIGlzRGlhZ25vc2lzUmVhZHkoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb247XG4gICAgaWYgKCFtLnJlcXVpcmVzRGlhZ25vc2lzKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIG0ucmVxdWlyZWRCYW5kcy5ldmVyeSgoYikgPT4gQm9vbGVhbih0aGlzLmNhcHR1cmVkQnlCYW5kW2JdKSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5R2VudGxlUGVuYWx0eSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIDUpO1xuICAgIHRoaXMuZXJyb3JGbGFzaCA9IDEuMDtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJBTkRfT1JERVIsIEJBTkRTIH0gZnJvbSAnLi9kYXRhL3NjaWVuY2UnO1xuaW1wb3J0IHsgRUNMSVBTRV9FTkQsIEVDTElQU0VfU1RBUlQsIE9SQklUX0hPVVJTLCBPYnNlcnZhdG9yeVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuXG5leHBvcnQgaW50ZXJmYWNlIExvYWRlZEFzc2V0cyB7XG4gIGJhY2tkcm9wOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBzdGFyOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwbGFuZXQ6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIGp3c3Q6IEhUTUxJbWFnZUVsZW1lbnQ7XG59XG5cbmludGVyZmFjZSBUd2lua2xlU3RhciB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGFzc2V0czogTG9hZGVkQXNzZXRzO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBzdGFyczogVHdpbmtsZVN0YXJbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIGFzc2V0czogTG9hZGVkQXNzZXRzKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcbiAgICB0aGlzLmFzc2V0cyA9IGFzc2V0cztcbiAgICB0aGlzLmluaXRTdGFyZmllbGQoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U3RhcmZpZWxkKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY0OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6ICgoaSAqIDczLjEzKSAlIDEwMCkgLyAxMDAsXG4gICAgICAgIHk6ICgoaSAqIDQxLjc3ICsgMTkpICUgMTAwKSAvIDEwMCxcbiAgICAgICAgcjogMC43ICsgKGkgJSAzKSAqIDAuNTUsXG4gICAgICAgIHNwZWVkOiAxLjIgKyAoaSAlIDUpICogMC41LFxuICAgICAgICBwaGFzZTogaSAqIDEuMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG4gIH1cblxuICByZW5kZXIoc2ltOiBPYnNlcnZhdG9yeVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAqIDEuMDU7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0ODA7XG5cbiAgICAvLyAxLiBEZWVwIHNwYWNlIGJhY2tkcm9wIChjb3ZlciBmaXQpXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCB3LCBoLCBzaW0udGltZSk7XG5cbiAgICAvLyBNZWFzdXJlIGFjdHVhbCBIVUQgJiBEb2NrIGhlaWdodHMgc28gY2FudmFzIGVsZW1lbnRzIG5ldmVyIGNvbGxpZGUgb24gYW55IHZpZXdwb3J0XG4gICAgY29uc3QgdG9wSHVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpO1xuICAgIGNvbnN0IGRvY2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWRvY2snKTtcbiAgICBjb25zdCBtZWFzdXJlZFRvcCA9IHRvcEh1ZEVsID8gdG9wSHVkRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkuYm90dG9tICsgOCA6IChpc1Nob3J0ID8gNTggOiBpc1BvcnRyYWl0ID8gMTQ4IDogNzgpO1xuICAgIGNvbnN0IG1lYXN1cmVkQm90dG9tID0gZG9ja0VsID8gTWF0aC5tYXgoMCwgaCAtIGRvY2tFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS50b3ApICsgOCA6IChpc1Nob3J0ID8gODIgOiBpc1BvcnRyYWl0ID8gMjMwIDogOTYpO1xuXG4gICAgY29uc3QgdG9wU2FmZSA9IHNpbS5zY3JlZW4gPT09ICd0aXRsZScgPyAyNCA6IE1hdGgubWluKGggKiAwLjI4LCBNYXRoLm1heCg0OCwgbWVhc3VyZWRUb3ApKTtcbiAgICBjb25zdCBib3R0b21TYWZlID0gc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDI0IDogTWF0aC5taW4oaCAqIDAuMzYsIE1hdGgubWF4KDY0LCBtZWFzdXJlZEJvdHRvbSkpO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxMjAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG5cbiAgICBjb25zdCBjaGFydEggPSBNYXRoLm1heCg3MiwgTWF0aC5taW4oaXNTaG9ydCA/IDg2IDogMTc2LCB1c2FibGVIICogKGlzUG9ydHJhaXQgPyAwLjM1IDogMC4zNikpKTtcbiAgICBjb25zdCBjaGFydFkgPSBoIC0gYm90dG9tU2FmZSAtIGNoYXJ0SCAtIDQ7XG4gICAgY29uc3Qgb3JiaXRUb3AgPSB0b3BTYWZlO1xuICAgIGNvbnN0IG9yYml0Qm90dG9tID0gTWF0aC5tYXgob3JiaXRUb3AgKyA3MiwgY2hhcnRZIC0gOCk7XG4gICAgY29uc3Qgb3JiaXRDZW50ZXJZID0gKG9yYml0VG9wICsgb3JiaXRCb3R0b20pICogMC41O1xuICAgIGNvbnN0IG9yYml0Q2VudGVyWCA9IHcgKiAoaXNQb3J0cmFpdCA/IDAuNTIgOiAwLjU1KTtcblxuICAgIC8vIDIuIE9yYml0YWwgT2JzZXJ2YXRvcnkgVmlld1xuICAgIHRoaXMuZHJhd09yYml0YWxTeXN0ZW0oY3R4LCBzaW0sIG9yYml0Q2VudGVyWCwgb3JiaXRDZW50ZXJZLCB3LCBNYXRoLm1heCg3Miwgb3JiaXRCb3R0b20gLSBvcmJpdFRvcCksIGlzUG9ydHJhaXQpO1xuXG4gICAgLy8gMy4gUHVsc2luZyBTdGFyIEljb24gKyBHbG93aW5nIFdhcm5pbmcgUmluZyAmIE9yYml0IENsb2NrXG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd0VjbGlwc2VBbGVydFdpZGdldChjdHgsIHNpbSwgdywgb3JiaXRUb3AsIGlzUG9ydHJhaXQpO1xuICAgIH1cblxuICAgIC8vIDQuIExpdmUgU2lkZS1TY3JvbGxpbmcgU2Vjb25kYXJ5LUVjbGlwc2UgVGhlcm1hbCBMaWdodC1DdXJ2ZSBDaGFydFxuICAgIGlmIChzaW0uc2NyZWVuICE9PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCBtYXJnaW5YID0gaXNQb3J0cmFpdCA/IDEwIDogMTg7XG4gICAgICB0aGlzLmRyYXdMaWdodEN1cnZlQ2hhcnQoY3R4LCBzaW0sIG1hcmdpblgsIGNoYXJ0WSwgdyAtIG1hcmdpblggKiAyLCBjaGFydEgsIGlzUG9ydHJhaXQpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBzY3JlZW4gZmxhc2ggb24gY2FwdHVyZSBvciBnZW50bGUgZXJyb3JcbiAgICBpZiAoc2ltLmNhcHR1cmVGbGFzaCA+IDAuMDEpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSg3NywgMjI2LCAyNTUsICR7c2ltLmNhcHR1cmVGbGFzaCAqIDAuMTR9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfSBlbHNlIGlmIChzaW0uZXJyb3JGbGFzaCA+IDAuMDEpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDEwNywgNDMsICR7c2ltLmVycm9yRmxhc2ggKiAwLjE0fSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBiMDcxOCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgaW1nID0gdGhpcy5hc3NldHMuYmFja2Ryb3A7XG4gICAgaWYgKGltZy5jb21wbGV0ZSAmJiBpbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gaW1nLm5hdHVyYWxXaWR0aCwgaCAvIGltZy5uYXR1cmFsSGVpZ2h0KTtcbiAgICAgIGNvbnN0IGR3ID0gaW1nLm5hdHVyYWxXaWR0aCAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSBpbWcubmF0dXJhbEhlaWdodCAqIHNjYWxlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC45MjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAodyAtIGR3KSAqIDAuNSwgKGggLSBkaCkgKiAwLjUsIGR3LCBkaCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSB0d2lua2xpbmcgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI4ICsgMC41NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aW1lICogcy5zcGVlZCArIHMucGhhc2UpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNDAsIDIzMiwgMjU1LCAke2FscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHcsIHMueSAqIGgsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsU3lzdGVtKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogT2JzZXJ2YXRvcnlTaW11bGF0aW9uLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgc3RhZ2VIOiBudW1iZXIsXG4gICAgaXNQb3J0cmFpdDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlU3RhZ2VIID0gTWF0aC5tYXgoNzIsIHN0YWdlSCk7XG4gICAgY29uc3QgcnggPSBNYXRoLm1heCg0OCwgTWF0aC5taW4odyAqIChpc1BvcnRyYWl0ID8gMC4zNiA6IDAuMjgpLCBzYWZlU3RhZ2VIICogMS4wNSwgMzEwKSk7XG4gICAgY29uc3QgcnkgPSBNYXRoLm1heCgxOCwgTWF0aC5taW4oc2FmZVN0YWdlSCAqIDAuMjcsIHJ4ICogMC4zNCwgOTIpKTtcblxuICAgIGNvbnN0IHN0YXJSYWRpdXMgPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oc2FmZVN0YWdlSCAqIDAuMjUsIHcgKiAwLjA4LCA3MikpO1xuICAgIGNvbnN0IHBsYW5ldFJhZGl1cyA9IE1hdGgubWF4KDE0LCBNYXRoLm1pbihzdGFyUmFkaXVzICogMC40NCwgMzApKTtcblxuICAgIC8vIE9yYml0IGFuZ2xlOiBwaGFzZSAwLjUgPSBiZWhpbmQgc3RhciAodG9wLWJhY2spLCBwaGFzZSAwLjAgPSBpbiBmcm9udCAoYm90dG9tLWZyb250KVxuICAgIGNvbnN0IGFuZ2xlID0gKHNpbS5waGFzZSAtIDAuNSkgKiBNYXRoLlBJICogMiAtIE1hdGguUEkgLyAyO1xuICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByeDtcbiAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogcnk7XG4gICAgY29uc3QgaXNCZWhpbmRTdGFyID0gTWF0aC5zaW4oYW5nbGUpIDwgMDtcblxuICAgIC8vIERyYXcgZnVsbCBvcmJpdCBlbGxpcHNlIHRyYWNrXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNzksIDEzNiwgMjU1LCAwLjMyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA3XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBIaWdobGlnaHQgU2Vjb25kYXJ5IEVjbGlwc2UgWm9uZSBhcmMgYmVoaW5kIHRoZSBzdGFyXG4gICAgY29uc3QgYVN0YXJ0ID0gKEVDTElQU0VfU1RBUlQgLSAwLjUpICogTWF0aC5QSSAqIDIgLSBNYXRoLlBJIC8gMjtcbiAgICBjb25zdCBhRW5kID0gKEVDTElQU0VfRU5EIC0gMC41KSAqIE1hdGguUEkgKiAyIC0gTWF0aC5QSSAvIDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc2ltLmVjbGlwc2VBY3RpdmUgPyAnI2ZmOWYxYycgOiAncmdiYSgyNTUsIDEzOCwgNjEsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gc2ltLmVjbGlwc2VBY3RpdmUgPyA1IDogMztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZmNmIyYic7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSBzaW0uZWNsaXBzZUFjdGl2ZSA/IDE2IDogODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5LCByeCwgcnksIDAsIGFTdGFydCwgYUVuZCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIExhYmVsIGZvciBTZWNvbmRhcnkgRWNsaXBzZSB6b25lIChwbGFjZWQgY2xlYXIgb2YgcGxhbmV0IGJvZHkpXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNpbS5lY2xpcHNlQWN0aXZlID8gJyNmZmQxNjYnIDogJ3JnYmEoMjU1LCAyMDAsIDE0MCwgMC44NSknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgxMCwgNSwgMjQsIDAuOSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gNjtcbiAgICBjdHguZmlsbFRleHQoJ1NFQ09OREFSWSBFQ0xJUFNFIFpPTkUnLCBjeCwgY3kgLSByeSAtIDMwKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEpXU1QgT2JzZXJ2YXRvcnkgKyBTdGFybGlnaHQgLyBQcmlzbSBCZWFtIG9uIHRoZSBsZWZ0XG4gICAgY29uc3QgandzdFggPSBNYXRoLm1heCg1NCwgY3ggLSByeCAtIChpc1BvcnRyYWl0ID8gMTggOiA5NSkpO1xuICAgIGNvbnN0IGp3c3RZID0gaXNQb3J0cmFpdCA/IGN5ICsgcnkgKyAzMiA6IGN5ICsgMTI7XG4gICAgdGhpcy5kcmF3SldTVEFuZFByaXNtKGN0eCwgc2ltLCBqd3N0WCwgandzdFksIGN4LCBjeSwgaXNQb3J0cmFpdCk7XG5cbiAgICAvLyBEZXB0aC1zb3J0ZWQgU3RhciAmIFRpZGFsbHkgTG9ja2VkIE1hZ21hIFBsYW5ldFxuICAgIGlmIChpc0JlaGluZFN0YXIpIHtcbiAgICAgIHRoaXMuZHJhd01hZ21hUGxhbmV0KGN0eCwgc2ltLCBweCwgcHksIGN4LCBjeSwgcGxhbmV0UmFkaXVzLCB0cnVlKTtcbiAgICAgIHRoaXMuZHJhd0hvc3RTdGFyKGN0eCwgc2ltLCBjeCwgY3ksIHN0YXJSYWRpdXMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYXdIb3N0U3RhcihjdHgsIHNpbSwgY3gsIGN5LCBzdGFyUmFkaXVzKTtcbiAgICAgIHRoaXMuZHJhd01hZ21hUGxhbmV0KGN0eCwgc2ltLCBweCwgcHksIGN4LCBjeSwgcGxhbmV0UmFkaXVzLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SG9zdFN0YXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBPYnNlcnZhdG9yeVNpbXVsYXRpb24sXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHNpbS50aW1lICogMi44KSAqIDAuMDMgKyBzaW0uZmxhcmVQdWxzZSAqIDAuMDg7XG4gICAgY29uc3QgciA9IHJhZGl1cyAqIHB1bHNlO1xuXG4gICAgLy8gUmFkaWFudCBwbGFzbWEgY29yb25hIGdsb3dcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgciAqIDAuMzUsIGN4LCBjeSwgciAqIDIuMTUpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjI0LCAxMzAsIDAuNzUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40MiwgJ3JnYmEoMjU1LCAxMTgsIDM4LCAwLjM0KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgODAsIDIwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAqIDIuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3RlbGxhciBpbnRlcmZlcmVuY2UgZmxhcmUgcmluZ3Mgd2hlbiBhY3RpdmVcbiAgICBpZiAoc2ltLmN1cnJlbnRNaXNzaW9uLmludGVyZmVyZW5jZUxldmVsID4gMC4zNSkge1xuICAgICAgY29uc3Qgd2F2ZVIgPSByICogKDEuMTUgKyAoKHNpbS50aW1lICogMC42NSkgJSAxKSAqIDAuOSk7XG4gICAgICBjb25zdCB3YXZlQWxwaGEgPSAoMSAtICgoc2ltLnRpbWUgKiAwLjY1KSAlIDEpKSAqIDAuMzUgKiBzaW0uY3VycmVudE1pc3Npb24uaW50ZXJmZXJlbmNlTGV2ZWw7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDE3OSwgNzEsICR7d2F2ZUFscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCB3YXZlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXJJbWcgPSB0aGlzLmFzc2V0cy5zdGFyO1xuICAgIGlmIChzdGFySW1nLmNvbXBsZXRlICYmIHN0YXJJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgZHJhd1NpemUgPSByICogMy4yNTtcbiAgICAgIGN0eC5kcmF3SW1hZ2Uoc3RhckltZywgY3ggLSBkcmF3U2l6ZSAqIDAuNSwgY3kgLSBkcmF3U2l6ZSAqIDAuNSwgZHJhd1NpemUsIGRyYXdTaXplKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZiMzQ3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmMGNjJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMTAsIDUsIDI0LCAwLjk1KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSA2O1xuICAgIGN0eC5maWxsVGV4dCgnNTUgQ0FOQ1JJIEEnLCBjeCwgY3kgKyByYWRpdXMgKyAyOCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01hZ21hUGxhbmV0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogT2JzZXJ2YXRvcnlTaW11bGF0aW9uLFxuICAgIHB4OiBudW1iZXIsXG4gICAgcHk6IG51bWJlcixcbiAgICBzdGFyWDogbnVtYmVyLFxuICAgIHN0YXJZOiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgaXNCZWhpbmQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBTbGlnaHQgcGVyc3BlY3RpdmUgc2NhbGUgYmFzZWQgb24gZnJvbnQgdnMgYmFja1xuICAgIGNvbnN0IGRlcHRoU2NhbGUgPSBpc0JlaGluZCA/IDAuODggOiAxLjA4O1xuICAgIGNvbnN0IHIgPSByYWRpdXMgKiBkZXB0aFNjYWxlO1xuXG4gICAgLy8gU29mdCBsYXZhIGdsb3cgYXVyYSBhcm91bmQgc3VubGl0IGhlbWlzcGhlcmVcbiAgICBjb25zdCBhdXJhID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHB4LCBweSwgciAqIDAuMiwgcHgsIHB5LCByICogMS45KTtcbiAgICBhdXJhLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDExOCwgNDMsIDAuNDUpJyk7XG4gICAgYXVyYS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxMDcsIDQzLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhdXJhO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHB4LCBweSwgciAqIDEuOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBSb3RhdGUgc28gdGhlIHBsYW5ldCdzIG1vbHRlbiByaWdodCBoZW1pc3BoZXJlIEFMV0FZUyBmYWNlcyB0aGUgc3RhciAodGlkYWxseSBsb2NrZWQhKVxuICAgIGNvbnN0IGFuZ2xlVG9TdGFyID0gTWF0aC5hdGFuMihzdGFyWSAtIHB5LCBzdGFyWCAtIHB4KTtcbiAgICBjdHgudHJhbnNsYXRlKHB4LCBweSk7XG4gICAgY3R4LnJvdGF0ZShhbmdsZVRvU3Rhcik7XG5cbiAgICBjb25zdCBwbGFuZXRJbWcgPSB0aGlzLmFzc2V0cy5wbGFuZXQ7XG4gICAgaWYgKHBsYW5ldEltZy5jb21wbGV0ZSAmJiBwbGFuZXRJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgLy8gUGxhbmV0IGJvZHkgaW4gNTEyeDUxMiBjYW52YXMgaXMgfjMyMHB4IGNlbnRlcmVkIHNsaWdodGx5IGxvd2VyICh5MD0xODggLT4gY2VudGVyIH4zNDg/IFdhaXQ6IDE4OCsxNjA9MzQ4IHZzIDI1NilcbiAgICAgIC8vIExldCdzIGRyYXcgY2VudGVyZWQgYXJvdW5kIHRoZSBwbGFuZXQncyBhY3R1YWwgc3ByaXRlIGNlbnRlciAoeD0yNTYsIHk9MzQ4IC0+IG9mZnNldCBkeSlcbiAgICAgIGNvbnN0IGRyYXdTaXplID0gciAqIDMuMTU7XG4gICAgICBjb25zdCBvZmZzZXRZID0gLWRyYXdTaXplICogKCgzNDggLSAyNTYpIC8gNTEyKTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UocGxhbmV0SW1nLCAtZHJhd1NpemUgKiAwLjUsIC1kcmF3U2l6ZSAqIDAuNSArIG9mZnNldFksIGRyYXdTaXplLCBkcmF3U2l6ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmNmIyYic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFuaW1hdGVkIHNpbGljYXRlIHZhcG9yIHBsdW1lIGdsb3cgb24gdGhlIHN1bmxpdCBsaW1iXG4gICAgY29uc3QgcGx1bWVBbHBoYSA9IDAuMjUgKyAwLjIgKiBNYXRoLnNpbihzaW0udGltZSAqIDMuNCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyMjIsIDE3MywgJHtwbHVtZUFscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgciAqIDEuMDgsIC0wLjc1LCAwLjc1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gTGFiZWwgNTUgQ2FuY3JpIGUgY2xlYW5seSBiZWxvdyBwbGFuZXQgd2hlbiBub3Qgb2NjbHVkZWRcbiAgICBpZiAoIXNpbS5lY2xpcHNlQWN0aXZlKSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYjM0Nyc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJzU1IENhbmNyaSBlJywgcHgsIHB5ICsgciArIDE1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdKV1NUQW5kUHJpc20oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBPYnNlcnZhdG9yeVNpbXVsYXRpb24sXG4gICAgang6IG51bWJlcixcbiAgICBqeTogbnVtYmVyLFxuICAgIHN0YXJYOiBudW1iZXIsXG4gICAgc3Rhclk6IG51bWJlcixcbiAgICBpc1BvcnRyYWl0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIC8vIEluY29taW5nIGluZnJhcmVkIHN0YXJsaWdodCBiZWFtIGZyb20gNTUgQ2FuY3JpIHN5c3RlbSB0byBKV1NUXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBiZWFtR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChzdGFyWCwgc3RhclksIGp4LCBqeSk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMTkwLCA5MiwgMC4wNCknKTtcbiAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgyNTUsIDE5MCwgOTIsIDAuMjIpJyk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjI0LCAxNDAsIDAuNTIpJyk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYmVhbUdyYWQ7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHNpbS5lY2xpcHNlQWN0aXZlID8gMi41IDogNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzdGFyWCAtIDQwLCBzdGFyWSk7XG4gICAgY3R4LmxpbmVUbyhqeCArIDE2LCBqeSAtIDQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIERyYXcgSldTVCBzcHJpdGVcbiAgICBjb25zdCBqd3N0SW1nID0gdGhpcy5hc3NldHMuandzdDtcbiAgICBjb25zdCBqd1cgPSBpc1BvcnRyYWl0ID8gODYgOiAxMjI7XG4gICAgY29uc3QgandIID0gandXICogMC41O1xuICAgIGlmIChqd3N0SW1nLmNvbXBsZXRlICYmIGp3c3RJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY3R4LmRyYXdJbWFnZShqd3N0SW1nLCBqeCAtIGp3VyAqIDAuNSwgankgLSBqd0ggKiAwLjUsIGp3VywgandIKTtcbiAgICB9XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0ZGUyZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ0pXU1QnLCBqeCwgankgKyBqd0ggKiAwLjUgKyAxMSk7XG5cbiAgICAvLyBQcmlzbSBTcGxpdHRlciBvcHRpY2FsIGRpc3BlcnNpb24gZmFuIHdoZW4gUHJpc20gaXMgT04hXG4gICAgaWYgKHNpbS5wcmlzbUVuYWJsZWQpIHtcbiAgICAgIGNvbnN0IHByaXNtWCA9IGp4ICsgKGlzUG9ydHJhaXQgPyAzMiA6IDUyKTtcbiAgICAgIGNvbnN0IHByaXNtWSA9IGp5IC0gMTA7XG5cbiAgICAgIC8vIEdsb3dpbmcgZ2xhc3MgdHJpYW5nbGUgcHJpc21cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOTAsIDI0MCwgMjU1LCAwLjI4KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2E4ZjBmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjNGRlMmZmJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHByaXNtWCwgcHJpc21ZIC0gMTQpO1xuICAgICAgY3R4LmxpbmVUbyhwcmlzbVggKyAxNSwgcHJpc21ZICsgMTEpO1xuICAgICAgY3R4LmxpbmVUbyhwcmlzbVggLSAxNSwgcHJpc21ZICsgMTEpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgLy8gRGlzcGVyc2VkIGluZnJhcmVkIGNvbG9yIHJheXNcbiAgICAgIGNvbnN0IHJheUxlbiA9IGlzUG9ydHJhaXQgPyA0NCA6IDc0O1xuICAgICAgQkFORF9PUkRFUi5mb3JFYWNoKChiSWQsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBiYW5kID0gQkFORFNbYklkXTtcbiAgICAgICAgY29uc3QgaXNTZWwgPSBzaW0uc2VsZWN0ZWRCYW5kID09PSBiSWQ7XG4gICAgICAgIGNvbnN0IHNwcmVhZEFuZ2xlID0gLTAuNDIgKyBpZHggKiAwLjI4O1xuICAgICAgICBjb25zdCBleCA9IHByaXNtWCArIDEwICsgTWF0aC5jb3Moc3ByZWFkQW5nbGUpICogcmF5TGVuO1xuICAgICAgICBjb25zdCBleSA9IHByaXNtWSArIE1hdGguc2luKHNwcmVhZEFuZ2xlKSAqIHJheUxlbjtcblxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBiYW5kLmNvbG9yO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBpc1NlbCA/IDAuOTYgOiAwLjM0O1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNTZWwgPyA0LjUgOiAyO1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSBiYW5kLmNvbG9yO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IGlzU2VsID8gMTQgOiAwO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHJpc21YICsgNiwgcHJpc21ZKTtcbiAgICAgICAgY3R4LmxpbmVUbyhleCwgZXkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIH0pO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWNsaXBzZUFsZXJ0V2lkZ2V0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogT2JzZXJ2YXRvcnlTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICB0b3BZOiBudW1iZXIsXG4gICAgaXNQb3J0cmFpdDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHcgLSAoaXNQb3J0cmFpdCA/IDU4IDogNzQpO1xuICAgIGNvbnN0IGN5ID0gdG9wWSArIChpc1BvcnRyYWl0ID8gMzQgOiA0Mik7XG4gICAgY29uc3QgYmFzZVIgPSBpc1BvcnRyYWl0ID8gMjAgOiAyNTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gUHVsc2luZyB3YXJuaW5nIHJpbmcgd2hlbiBlY2xpcHNlIGlzIG5lYXIgb3IgYWN0aXZlXG4gICAgY29uc3QgYWxlcnRMZXZlbCA9IHNpbS5lY2xpcHNlQWN0aXZlID8gMiA6IHNpbS5lY2xpcHNlV2FybmluZyA/IDEgOiAwO1xuICAgIGNvbnN0IHB1bHNlUGhhc2UgPSAoc2ltLnRpbWUgKiAoYWxlcnRMZXZlbCA9PT0gMiA/IDIuNiA6IDEuNSkpICUgMTtcblxuICAgIGlmIChhbGVydExldmVsID4gMCkge1xuICAgICAgY29uc3QgcmluZ0NvbG9yID0gYWxlcnRMZXZlbCA9PT0gMiA/ICcyNTUsIDEwNywgNDMnIDogJzI1NSwgMjA5LCAxMDInO1xuICAgICAgLy8gRXhwYW5kaW5nIG91dGVyIGhhbG8gcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHtyaW5nQ29sb3J9LCAkeygxIC0gcHVsc2VQaGFzZSkgKiAwLjg1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBiYXNlUiArIHB1bHNlUGhhc2UgKiAyMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBHbG93aW5nIGlubmVyIHdhcm5pbmcgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYWxlcnRMZXZlbCA9PT0gMiA/ICcjZmY2YjJiJyA6ICcjZmZkMTY2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gYWxlcnRMZXZlbCA9PT0gMiA/ICcjZmY2YjJiJyA6ICcjZmZkMTY2JztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgYmFzZVIgKyA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE3OSwgMTM2LCAyNTUsIDAuMzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgYmFzZVIgKyAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gRGFyayBiYWRnZSBiYWNraW5nXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE3LCAxMSwgMzYsIDAuODgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIGJhc2VSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIERyYXcgY3Jpc3AgNC1wb2ludCBwdWxzaW5nIHN0YXIgaWNvbiBpbnNpZGVcbiAgICBjb25zdCBzdGFyU2NhbGUgPSBhbGVydExldmVsID4gMCA/IDEgKyBNYXRoLnNpbihzaW0udGltZSAqIDcpICogMC4xNCA6IDE7XG4gICAgY29uc3Qgc3IgPSAoYmFzZVIgKiAwLjU2KSAqIHN0YXJTY2FsZTtcbiAgICBjdHguZmlsbFN0eWxlID0gYWxlcnRMZXZlbCA9PT0gMiA/ICcjZmY5ZjFjJyA6IGFsZXJ0TGV2ZWwgPT09IDEgPyAnI2ZmZDE2NicgOiAnI2M4YjhmMic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICBjb25zdCByYWQgPSBpICUgMiA9PT0gMCA/IHNyIDogc3IgKiAwLjM2O1xuICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA0O1xuICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKGEpICogcmFkO1xuICAgICAgY29uc3Qgc3kgPSBjeSArIE1hdGguc2luKGEpICogcmFkO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhzeCwgc3kpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN0YXR1cyBjYXB0aW9uICYgMThoIGNsb2NrXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhbGVydExldmVsID09PSAyID8gJyNmZjlmMWMnIDogYWxlcnRMZXZlbCA9PT0gMSA/ICcjZmZkMTY2JyA6ICcjYzJiNmUzJztcbiAgICBjb25zdCBsYWJlbCA9IGFsZXJ0TGV2ZWwgPT09IDIgPyAnRUNMSVBTRSBBQ1RJVkUnIDogYWxlcnRMZXZlbCA9PT0gMSA/ICdFQ0xJUFNFIE5FQVInIDogJ09SQklUSU5HJztcbiAgICBjdHguZmlsbFRleHQobGFiZWwsIGN4LCBjeSArIGJhc2VSICsgMTUpO1xuXG4gICAgY3R4LmZvbnQgPSAnNDAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTVkY2ZmJztcbiAgICBjdHguZmlsbFRleHQoYCR7c2ltLm9yYml0YWxIb3Vycy50b0ZpeGVkKDEpfWggLyAke09SQklUX0hPVVJTLnRvRml4ZWQoMCl9aGAsIGN4LCBjeSArIGJhc2VSICsgMjkpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpZ2h0Q3VydmVDaGFydChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IE9ic2VydmF0b3J5U2ltdWxhdGlvbixcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgaXNQb3J0cmFpdDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gR2xhc3MgcGFuZWwgY29udGFpbmVyXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzLCA4LCAzMCwgMC44NiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHNpbS5lY2xpcHNlQWN0aXZlID8gJ3JnYmEoMjU1LCAxNDAsIDY2LCAwLjc4KScgOiAncmdiYSgxNjgsIDEyOCwgMjU1LCAwLjM4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHNpbS5lY2xpcHNlQWN0aXZlID8gMiA6IDEuMjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4LCB5LCB3LCBoLCAxNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIZWFkZXIgcm93IGluc2lkZSBjaGFydFxuICAgIGNvbnN0IGJhbmQgPSBCQU5EU1tzaW0uc2VsZWN0ZWRCYW5kXTtcbiAgICBjb25zdCBwYWRMID0gaXNQb3J0cmFpdCA/IDQ0IDogNTY7XG4gICAgY29uc3QgcGFkUiA9IGlzUG9ydHJhaXQgPyAxMiA6IDE3ODsgLy8gcmlnaHQgc2lkZSBob2xkcyBjYXB0dXJlZCBzcGVjdHJ1bSBiYXJzIG9uIGRlc2t0b3Avd2lkZVxuICAgIGNvbnN0IHBhZFQgPSAyODtcbiAgICBjb25zdCBwYWRCID0gMjI7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgxMDAsIHcgLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg0OCwgaCAtIHBhZFQgLSBwYWRCKTtcbiAgICBjb25zdCBwbG90WCA9IHggKyBwYWRMO1xuICAgIGNvbnN0IHBsb3RZID0geSArIHBhZFQ7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNmYyZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY29uc3QgbmFycm93ID0gdyA8IDU2MDtcbiAgICBjb25zdCBiYW5kTGFiZWwgPSBzaW0ucHJpc21FbmFibGVkXG4gICAgICA/IG5hcnJvd1xuICAgICAgICA/IGBFQ0xJUFNFIENVUlZFIFx1MDBCNyAke2JhbmQud2F2ZWxlbmd0aFVtfWBcbiAgICAgICAgOiBgTElWRSBTRUNPTkRBUlktRUNMSVBTRSBDVVJWRSBcdTIwMTQgJHtiYW5kLndhdmVsZW5ndGhVbX0gKCR7YmFuZC5zaG9ydE5hbWV9KWBcbiAgICAgIDogbmFycm93XG4gICAgICAgID8gJ0VDTElQU0UgQ1VSVkUgKEJyb2FkYmFuZCknXG4gICAgICAgIDogJ0xJVkUgU0VDT05EQVJZLUVDTElQU0UgVEhFUk1BTCBDVVJWRSAoQnJvYWRiYW5kIElSKSc7XG4gICAgY3R4LmZpbGxUZXh0KGJhbmRMYWJlbCwgeCArIDE0LCB5ICsgMTgpO1xuXG4gICAgLy8gRmlsdGVyIHRhcmdldCBhbGlnbm1lbnQgYmFyIGluc2lkZSBjaGFydCBoZWFkZXIgd2hlbiBmaWx0ZXIgaXMgdW5sb2NrZWRcbiAgICBpZiAoc2ltLmN1cnJlbnRNaXNzaW9uLmZpbHRlclVubG9ja2VkKSB7XG4gICAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMTQwLCBwbG90VyAqIDAuMzQpO1xuICAgICAgY29uc3QgYmFyWCA9IHBsb3RYICsgcGxvdFcgLSBiYXJXO1xuICAgICAgY29uc3QgYmFyWSA9IHkgKyAxMDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjEpJztcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYmFyWCwgYmFyWSwgYmFyVywgMTAsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gVGFyZ2V0IG1hcmtlciAoc3RlbGxhciBpbnRlcmZlcmVuY2Ugd2F2ZSlcbiAgICAgIGNvbnN0IHRhcmdldFBvcyA9IGJhclggKyAoKHNpbS5pbnRlcmZlcmVuY2VUYXJnZXQgKyAxKSAqIDAuNSkgKiBiYXJXO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY5ZjFjJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModGFyZ2V0UG9zLCBiYXJZICsgNSwgNS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBQbGF5ZXIncyBmaWx0ZXIgbWFya2VyXG4gICAgICBjb25zdCBwbGF5ZXJQb3MgPSBiYXJYICsgKChzaW0uZmlsdGVyVHVuaW5nICsgMSkgKiAwLjUpICogYmFyVztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNGRlMmZmJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBsYXllclBvcywgYmFyWSAtIDIpO1xuICAgICAgY3R4LmxpbmVUbyhwbGF5ZXJQb3MsIGJhclkgKyAxMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gWS1heGlzIGdyaWRsaW5lczogKzYwIHBwbSB0byAtMjYwIHBwbVxuICAgIGNvbnN0IG1pblBwbSA9IC0yNjA7XG4gICAgY29uc3QgbWF4UHBtID0gNjA7XG4gICAgY29uc3QgbWFwWSA9IChwcG06IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgdCA9IChwcG0gLSBtaW5QcG0pIC8gKG1heFBwbSAtIG1pblBwbSk7XG4gICAgICByZXR1cm4gcGxvdFkgKyBwbG90SCAqICgxIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpKTtcbiAgICB9O1xuXG4gICAgY29uc3QgdGlja3MgPSBbMCwgLTEwMCwgLTIwMF07XG4gICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgZm9yIChjb25zdCB0ayBvZiB0aWNrcykge1xuICAgICAgY29uc3QgZ3kgPSBtYXBZKHRrKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRrID09PSAwID8gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4yNCknIDogJ3JnYmEoMTY4LCAxMjgsIDI1NSwgMC4xNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHRrID09PSAwID8gMS4yIDogMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGxvdFgsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8ocGxvdFggKyBwbG90VywgZ3kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gdGsgPT09IDAgPyAnI2UwZDZmZicgOiAnIzliOGVjNCc7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dGt9IHBwbWAsIHBsb3RYIC0gNiwgZ3kgKyAzKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgc2hhZGVkIHNlY29uZGFyeSBlY2xpcHNlIGNvbHVtbnMgaW4gaGlzdG9yeVxuICAgIGNvbnN0IHNhbXBsZXMgPSBzaW0uc2FtcGxlcztcbiAgICBpZiAoc2FtcGxlcy5sZW5ndGggPiAxKSB7XG4gICAgICBjb25zdCBzdGVwWCA9IHBsb3RXIC8gKHNhbXBsZXMubGVuZ3RoIC0gMSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxMDcsIDQzLCAwLjE0KSc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNhbXBsZXNbaV0uaXNFY2xpcHNlKSB7XG4gICAgICAgICAgY3R4LmZpbGxSZWN0KHBsb3RYICsgaSAqIHN0ZXBYLCBwbG90WSwgTWF0aC5jZWlsKHN0ZXBYKSArIDEsIHBsb3RIKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHbG93aW5nIHZlY3RvciBsaWdodCBjdXJ2ZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc2ltLnByaXNtRW5hYmxlZCA/IGJhbmQuY29sb3IgOiAnI2ZmYjM0Nyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gc2ltLnByaXNtRW5hYmxlZCA/IGJhbmQuY29sb3IgOiAnI2ZmNmIyYic7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHN4ID0gcGxvdFggKyBpICogc3RlcFg7XG4gICAgICAgIGNvbnN0IHN5ID0gbWFwWShzYW1wbGVzW2ldLmZsdXhQcG0pO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oc3gsIHN5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgLy8gTGl2ZSBnbG93aW5nIGhlYWQgZG90XG4gICAgICBjb25zdCBsYXN0ID0gc2FtcGxlc1tzYW1wbGVzLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3QgbHggPSBwbG90WCArIHBsb3RXO1xuICAgICAgY29uc3QgbHkgPSBtYXBZKGxhc3QuZmx1eFBwbSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gYmFuZC5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGx4LCBseSwgNC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIH1cblxuICAgIC8vIFgtYXhpcyBjYXB0aW9uXG4gICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYTg5YmQxJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dCgnXHUyMTkwIE9sZGVyIFRlbGVtZXRyeScsIHBsb3RYLCB5ICsgaCAtIDYpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCgnTGl2ZSBKV1NUIFJlYWRvdXQgXHUyMTkyJywgcGxvdFggKyBwbG90VywgeSArIGggLSA2KTtcblxuICAgIC8vIE1pbmkgQ2FwdHVyZWQgU3BlY3RydW0gQ29tcGFyaXNvbiBQYW5lbCAocmlnaHQgc2lkZSBvbiBub24tcG9ydHJhaXQpXG4gICAgaWYgKCFpc1BvcnRyYWl0KSB7XG4gICAgICBjb25zdCBib3hYID0gcGxvdFggKyBwbG90VyArIDE0O1xuICAgICAgY29uc3QgYm94VyA9IHBhZFIgLSAyNDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMiwgMTQsIDQ4LCAwLjcyKSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjgsIDEyOCwgMjU1LCAwLjI1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYm94WCwgcGxvdFkgLSAyLCBib3hXLCBwbG90SCArIDE0LCAxMCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M4YjhmMic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJ0NBUFRVUkVEIERJUFMnLCBib3hYICsgYm94VyAqIDAuNSwgcGxvdFkgKyAxMSk7XG5cbiAgICAgIGNvbnN0IGJhckdhcCA9IDg7XG4gICAgICBjb25zdCBiYXJXID0gKGJveFcgLSAxNiAtIGJhckdhcCAqIDMpIC8gNDtcbiAgICAgIGNvbnN0IG1heEJhckggPSBNYXRoLm1heCgyNCwgcGxvdEggLSAzMCk7XG5cbiAgICAgIEJBTkRfT1JERVIuZm9yRWFjaCgoYklkLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgYiA9IEJBTkRTW2JJZF07XG4gICAgICAgIGNvbnN0IGNhcCA9IHNpbS5jYXB0dXJlZEJ5QmFuZFtiSWRdO1xuICAgICAgICBjb25zdCBieCA9IGJveFggKyA4ICsgaWR4ICogKGJhclcgKyBiYXJHYXApO1xuICAgICAgICBjb25zdCBiYXNlWSA9IHBsb3RZICsgcGxvdEggLSA2O1xuXG4gICAgICAgIC8vIEJhcmUtcm9jayByZWZlcmVuY2UgdGljayAoZGFzaGVkIGdob3N0IGJhcilcbiAgICAgICAgY29uc3QgYmFyZUggPSAoYi5iYXJlUm9ja0RpcFBwbSAvIDI2MCkgKiBtYXhCYXJIO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjIyKSc7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbMiwgMl0pO1xuICAgICAgICBjdHguc3Ryb2tlUmVjdChieCwgYmFzZVkgLSBiYXJlSCwgYmFyVywgYmFyZUgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAgIGlmIChjYXApIHtcbiAgICAgICAgICBjb25zdCBjYXBIID0gKGNhcC5tZWFzdXJlZERpcFBwbSAvIDI2MCkgKiBtYXhCYXJIO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBiLmNvbG9yO1xuICAgICAgICAgIGN0eC5maWxsUmVjdChieCwgYmFzZVkgLSBjYXBILCBiYXJXLCBjYXBIKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjYXAgPyAnI2ZmZmZmZicgOiAnIzg1NzhhZCc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGIud2F2ZWxlbmd0aFVtLnJlcGxhY2UoJyBcdTAwQjVtJywgJycpLCBieCArIGJhclcgKiAwLjUsIGJhc2VZICsgMTEpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHIsIHkpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSwgeCArIHcsIHkgKyBoLCByKTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgcik7XG4gICAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCByKTtcbiAgICBjdHguYXJjVG8oeCwgeSwgeCArIHcsIHksIHIpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVkUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnbWFnbWFfb2NlYW5fYW5hbHlzdF92MSc7XG5cbmNvbnN0IERFRkFVTFRfUFJPR1JFU1M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgdW5sb2NrZWRBcmNoaXZlSWRzOiBbXSxcbiAgY29tcGxldGVkTWlzc2lvbklkczogW10sXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZWRQcm9ncmVzcz4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlZFByb2dyZXNzPj4oU1RPUkFHRV9LRVksIERFRkFVTFRfUFJPR1JFU1MpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9QUk9HUkVTUyk7XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKSA6IDAsXG4gICAgdW5sb2NrZWRBcmNoaXZlSWRzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZEFyY2hpdmVJZHMpXG4gICAgICA/IHJhdy51bmxvY2tlZEFyY2hpdmVJZHMuZmlsdGVyKCh4KTogeCBpcyBzdHJpbmcgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBjb21wbGV0ZWRNaXNzaW9uSWRzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRNaXNzaW9uSWRzKVxuICAgICAgPyByYXcuY29tcGxldGVkTWlzc2lvbklkcy5maWx0ZXIoKHgpOiB4IGlzIHN0cmluZyA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpXG4gICAgICA6IFtdLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFByb2dyZXNzKHByb2dyZXNzOiBTYXZlZFByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgcHJvZ3Jlc3MpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlZFByb2dyZXNzKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldFNuYXBzaG90KCkgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgfSk7XG59XG4iLCAiaW1wb3J0IHsgQVJDSElWRV9OT0RFUywgQkFORF9PUkRFUiwgQkFORFMsIEdMT1NTQVJZX1RFUk1TLCBNSVNTSU9OUyB9IGZyb20gJy4vZGF0YS9zY2llbmNlJztcbmltcG9ydCB0eXBlIHsgT2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBPYnNlcnZhdG9yeVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBCYW5kSWQsIFdpemFyZFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5VUkge1xuICBwcml2YXRlIHNpbTogT2JzZXJ2YXRvcnlTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBPYnNlcnZhdG9yeUF1ZGlvO1xuICBwcml2YXRlIG9uU2F2ZU5lZWRlZDogKCkgPT4gdm9pZDtcblxuICAvLyBDYWNoZWQgRE9NIG5vZGVzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTWlzc2lvbk51bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi1udW0nKSE7XG4gIHByaXZhdGUgaHVkTWlzc2lvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLXRpdGxlJykhO1xuICBwcml2YXRlIGh1ZE9iamVjdGl2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb2JqZWN0aXZlJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRBcmNoaXZlQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFyY2hpdmUtY291bnQnKSE7XG5cbiAgcHJpdmF0ZSBidG5BcmNoaXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hcmNoaXZlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuUHJpc20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXByaXNtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYmFuZFN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhbmQtc3RyaXAnKSE7XG4gIHByaXZhdGUgZmlsdGVyQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbHRlci1ib3gnKSE7XG4gIHByaXZhdGUgZmlsdGVyU2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbHRlci1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGZpbHRlclN0YWJpbGl0eVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaWx0ZXItc3RhYmlsaXR5LXZhbCcpITtcbiAgcHJpdmF0ZSBidG5GaWx0ZXJEb3duID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maWx0ZXItZG93bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkZpbHRlclVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maWx0ZXItdXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DYXB0dXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYXB0dXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRGlhZ25vc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpYWdub3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdENvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1jb250YWluZXInKSE7XG5cbiAgLy8gV2l6YXJkIG1vZGFsXG4gIHByaXZhdGUgd2l6YXJkTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLW1vZGFsJykhO1xuICBwcml2YXRlIHdpemFyZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC10aXRsZScpITtcbiAgcHJpdmF0ZSB3aXphcmRTdGVwUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtc3RlcC1waWxsJykhO1xuICBwcml2YXRlIHdpemFyZEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLWJvZHknKSE7XG4gIHByaXZhdGUgYnRuV2l6YXJkUHJldiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td2l6YXJkLXByZXYnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5XaXphcmROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aXphcmQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHdpemFyZFN0ZXBzOiBXaXphcmRTdGVwW10gPSBbXTtcbiAgcHJpdmF0ZSB3aXphcmRJZHggPSAwO1xuXG4gIC8vIERpYWdub3NpcyBtb2RhbFxuICBwcml2YXRlIGRpYWdNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFnbm9zaXMtbW9kYWwnKSE7XG4gIHByaXZhdGUgZGlhZ1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWctdGl0bGUnKSE7XG4gIHByaXZhdGUgZGlhZ0JvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhZy1ib2R5JykhO1xuICBwcml2YXRlIGRpYWdEYXRhR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFnLWRhdGEtZ3JpZCcpITtcbiAgcHJpdmF0ZSBkaWFnQ2hvaWNlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFnLWNob2ljZXMnKSE7XG4gIHByaXZhdGUgYnRuRGlhZ0Nsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaWFnLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gQXJjaGl2ZSAmIEdsb3NzYXJ5IG1vZGFsc1xuICBwcml2YXRlIGFyY2hpdmVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmNoaXZlLW1vZGFsJykhO1xuICBwcml2YXRlIGFyY2hpdmVHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FyY2hpdmUtZ3JpZCcpITtcbiAgcHJpdmF0ZSBidG5BcmNoaXZlQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFyY2hpdmUtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWdyaWQnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnlDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJhbmRCdXR0b25zID0gbmV3IE1hcDxCYW5kSWQsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogT2JzZXJ2YXRvcnlTaW11bGF0aW9uLCBhdWRpbzogT2JzZXJ2YXRvcnlBdWRpbywgb25TYXZlTmVlZGVkOiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMub25TYXZlTmVlZGVkID0gb25TYXZlTmVlZGVkO1xuXG4gICAgdGhpcy5idWlsZEJhbmRCdXR0b25zKCk7XG4gICAgdGhpcy5idWlsZEdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jU3RhdGljSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFuZEJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5iYW5kU3RyaXAuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQU5EX09SREVSKSB7XG4gICAgICBjb25zdCBiID0gQkFORFNbaWRdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdiYW5kLWJ0bic7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tYmFuZC1jb2xvcicsIGIuY29sb3IpO1xuICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWJhbmQtZ2xvdycsIGIuZ2xvdyk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuPiR7Yi53YXZlbGVuZ3RoVW19PC9zcGFuPjxzcGFuIGNsYXNzPVwiYmFuZC1zdWJcIj4ke2Iuc2hvcnROYW1lfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVByaXNtKCk7XG4gICAgICAgIHRoaXMuc2ltLnNldFNlbGVjdGVkQmFuZChpZCk7XG4gICAgICAgIHRoaXMuc3luY1N0YXRpY0hVRCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmJhbmRTdHJpcC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5iYW5kQnV0dG9ucy5zZXQoaWQsIGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBHTE9TU0FSWV9URVJNUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnYXJjaGl2ZS1jYXJkIHVubG9ja2VkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYDxoND4ke2l0ZW0udGVybX08L2g0PjxwPiR7aXRlbS5wbGFpbkRlZn08L3A+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJyk/LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbi1vbi10aXRsZScpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgICB0aGlzLnN5bmNTdGF0aWNIVUQoKTtcbiAgICAgIHRoaXMub3BlbldpemFyZCh0aGlzLnNpbS5jdXJyZW50TWlzc2lvbi53aXphcmRTdGVwcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blByaXNtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uc2V0UHJpc21FbmFibGVkKCF0aGlzLnNpbS5wcmlzbUVuYWJsZWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UHJpc20oKTtcbiAgICAgIHRoaXMuc3luY1N0YXRpY0hVRCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5maWx0ZXJTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zZXRGaWx0ZXJUdW5pbmcoTnVtYmVyKHRoaXMuZmlsdGVyU2xpZGVyLnZhbHVlKSAvIDEwMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkZpbHRlckRvd24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0ubnVkZ2VGaWx0ZXIoLTAuMTgpO1xuICAgICAgdGhpcy5maWx0ZXJTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLnNpbS5maWx0ZXJUdW5pbmcgKiAxMDApKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRmlsdGVyVXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0ubnVkZ2VGaWx0ZXIoMC4xOCk7XG4gICAgICB0aGlzLmZpbHRlclNsaWRlci52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHRoaXMuc2ltLmZpbHRlclR1bmluZyAqIDEwMCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBjb25zdCBzcGQgPSB0aGlzLnNpbS50b2dnbGVPcmJpdFNwZWVkKCk7XG4gICAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7c3BkfVx1MDBENyBPcmJpdGA7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNhcHR1cmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZUNhcHR1cmUoKSk7XG5cbiAgICB0aGlzLmJ0bkRpYWdub3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkRpYWdub3NpcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5XaXphcmRQcmV2LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIGlmICh0aGlzLndpemFyZElkeCA+IDApIHtcbiAgICAgICAgdGhpcy53aXphcmRJZHgtLTtcbiAgICAgICAgdGhpcy5yZW5kZXJXaXphcmRTdGVwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bldpemFyZE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgaWYgKHRoaXMud2l6YXJkSWR4IDwgdGhpcy53aXphcmRTdGVwcy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMud2l6YXJkSWR4Kys7XG4gICAgICAgIHRoaXMucmVuZGVyV2l6YXJkU3RlcCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jbG9zZVdpemFyZCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaWFnQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5kaWFnTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS53aXphcmRPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLnN5bmNNb2RhbExheWVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFyY2hpdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5yZW5kZXJBcmNoaXZlKCk7XG4gICAgICB0aGlzLmFyY2hpdmVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY01vZGFsTGF5ZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQXJjaGl2ZUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYXJjaGl2ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxMYXllcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNNb2RhbExheWVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxMYXllcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTW9kYWxMYXllcigpOiB2b2lkIHtcbiAgICBjb25zdCBhbnlPcGVuID1cbiAgICAgICF0aGlzLndpemFyZE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmRpYWdNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5hcmNoaXZlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpPy5jbGFzc0xpc3QudG9nZ2xlKCdtb2RhbC1hY3RpdmUnLCBhbnlPcGVuKTtcbiAgfVxuXG4gIGhhbmRsZUNhcHR1cmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IHJlcyA9IHRoaXMuc2ltLmF0dGVtcHRDYXB0dXJlKCk7XG4gICAgaWYgKCFyZXMub2spIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUdlbnRsZUVycm9yKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdChyZXMubWVzc2FnZSwgJ3dhcm4nKTtcbiAgICAgIHRoaXMuc3luY1N0YXRpY0hVRCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheUNhcHR1cmUoKTtcbiAgICB0aGlzLnNob3dUb2FzdChyZXMubWVzc2FnZSwgJ3N1Y2Nlc3MnKTtcblxuICAgIGlmIChyZXMubmV3bHlVbmxvY2tlZEFyY2hpdmVzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpc2NvdmVyeSgpO1xuICAgICAgdGhpcy5vblNhdmVOZWVkZWQoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgQXJjaGl2ZSBVbmxvY2tlZCEgKCR7dGhpcy5zaW0udW5sb2NrZWRBcmNoaXZlSWRzLnNpemV9LyR7QVJDSElWRV9OT0RFUy5sZW5ndGh9IFBsYW5ldGFyeSBOb2RlcylgLFxuICAgICAgICAnZGlzY292ZXJ5J1xuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAocmVzLm1pc3Npb25Db21wbGV0ZWQpIHtcbiAgICAgIGNvbnN0IGZpbmlzaGVkTWlzc2lvbiA9IHRoaXMuc2ltLmN1cnJlbnRNaXNzaW9uO1xuICAgICAgdGhpcy5zaG93VG9hc3QoZmluaXNoZWRNaXNzaW9uLmNvbXBsZXRpb25Ub2FzdCwgJ2Rpc2NvdmVyeScpO1xuICAgICAgdGhpcy5vblNhdmVOZWVkZWQoKTtcblxuICAgICAgaWYgKHRoaXMuc2ltLm1pc3Npb25JbmRleCA8IE1JU1NJT05TLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5zaW0ubG9hZE1pc3Npb24odGhpcy5zaW0ubWlzc2lvbkluZGV4ICsgMSk7XG4gICAgICAgIHRoaXMub3BlbldpemFyZCh0aGlzLnNpbS5jdXJyZW50TWlzc2lvbi53aXphcmRTdGVwcyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChyZXMucmVhZHlGb3JEaWFnbm9zaXMpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdBbGwgYmFuZHMgY2FwdHVyZWQhIENsaWNrIERpYWdub3NlIERhdGEgdG8gc3VibWl0IHlvdXIgYW5hbHlzaXMuJywgJ2Rpc2NvdmVyeScpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1N0YXRpY0hVRCgpO1xuICB9XG5cbiAgb3BlbldpemFyZChzdGVwczogV2l6YXJkU3RlcFtdKTogdm9pZCB7XG4gICAgdGhpcy53aXphcmRTdGVwcyA9IHN0ZXBzO1xuICAgIHRoaXMud2l6YXJkSWR4ID0gMDtcbiAgICB0aGlzLnNpbS53aXphcmRPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLndpemFyZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsTGF5ZXIoKTtcbiAgICB0aGlzLnJlbmRlcldpemFyZFN0ZXAoKTtcbiAgfVxuXG4gIGNsb3NlV2l6YXJkKCk6IHZvaWQge1xuICAgIHRoaXMud2l6YXJkTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0ud2l6YXJkT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc3luY01vZGFsTGF5ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV2l6YXJkU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gdGhpcy53aXphcmRTdGVwc1t0aGlzLndpemFyZElkeF07XG4gICAgdGhpcy53aXphcmRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy53aXphcmRTdGVwUGlsbC50ZXh0Q29udGVudCA9IGBTdGVwICR7dGhpcy53aXphcmRJZHggKyAxfSBvZiAke3RoaXMud2l6YXJkU3RlcHMubGVuZ3RofWA7XG5cbiAgICBsZXQgaHRtbCA9IGA8cCBzdHlsZT1cIm1hcmdpbjowO1wiPiR7c3RlcC5ib2R5SHRtbH08L3A+YDtcbiAgICBpZiAoc3RlcC50ZXJtTmFtZSAmJiBzdGVwLnRlcm1EZWYpIHtcbiAgICAgIGh0bWwgKz0gYDxkaXYgY2xhc3M9XCJ0ZXJtLWNhbGxvdXRcIj48c3Ryb25nPiR7c3RlcC50ZXJtTmFtZX06PC9zdHJvbmc+ICR7c3RlcC50ZXJtRGVmfTwvZGl2PmA7XG4gICAgfVxuICAgIHRoaXMud2l6YXJkQm9keS5pbm5lckhUTUwgPSBodG1sO1xuXG4gICAgdGhpcy5idG5XaXphcmRQcmV2LnN0eWxlLnZpc2liaWxpdHkgPSB0aGlzLndpemFyZElkeCA+IDAgPyAndmlzaWJsZScgOiAnaGlkZGVuJztcbiAgICB0aGlzLmJ0bldpemFyZE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy53aXphcmRJZHggPCB0aGlzLndpemFyZFN0ZXBzLmxlbmd0aCAtIDEgPyAnTmV4dCcgOiBcIkxldCdzIE9ic2VydmUhXCI7XG4gIH1cblxuICBwcml2YXRlIG9wZW5EaWFnbm9zaXMoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLmN1cnJlbnRNaXNzaW9uO1xuICAgIGlmICghbS5kaWFnbm9zaXMpIHJldHVybjtcbiAgICB0aGlzLnNpbS53aXphcmRPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmRpYWdUaXRsZS50ZXh0Q29udGVudCA9IG0uZGlhZ25vc2lzLnRpdGxlO1xuICAgIHRoaXMuZGlhZ0JvZHkuaW5uZXJIVE1MID0gYDxwIHN0eWxlPVwibWFyZ2luOjA7XCI+JHttLmRpYWdub3Npcy5pbnRyb0h0bWx9PC9wPmA7XG5cbiAgICAvLyBQb3B1bGF0ZSBjYXB0dXJlZCB2cyBiYXJlLXJvY2sgY29tcGFyaXNvbiBjYXJkc1xuICAgIHRoaXMuZGlhZ0RhdGFHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYmFuZElkIG9mIG0ucmVxdWlyZWRCYW5kcykge1xuICAgICAgY29uc3QgYiA9IEJBTkRTW2JhbmRJZF07XG4gICAgICBjb25zdCBjYXAgPSB0aGlzLnNpbS5jYXB0dXJlZEJ5QmFuZFtiYW5kSWRdO1xuICAgICAgY29uc3QgZGlwVmFsID0gY2FwID8gY2FwLm1lYXN1cmVkRGlwUHBtIDogYi5hdG1vc3BoZXJlRGlwUHBtO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZGF0YS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8aDQgc3R5bGU9XCJjb2xvcjoke2IuY29sb3J9XCI+JHtiLndhdmVsZW5ndGhVbX0gXHUyMDE0ICR7Yi5zaG9ydE5hbWV9PC9oND5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJpZy1udW1cIj5cdTIyMTIke2RpcFZhbH0gcHBtPC9kaXY+XG4gICAgICAgIDxwPkJhcmUgUm9jayBNb2RlbDogXHUyMjEyJHtiLmJhcmVSb2NrRGlwUHBtfSBwcG08YnIvPiR7Yi5zdW1tYXJ5fTwvcD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmRpYWdEYXRhR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLmRpYWdDaG9pY2VzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2hvaWNlIG9mIG0uZGlhZ25vc2lzLmNob2ljZXMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtjaG9pY2UudGl0bGV9PC9zdHJvbmc+PHNwYW4+JHtjaG9pY2UuZGV0YWlsfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCByZXN1bHQgPSB0aGlzLnNpbS5zdWJtaXREaWFnbm9zaXMoY2hvaWNlLmlkKTtcbiAgICAgICAgaWYgKCFyZXN1bHQuY29ycmVjdCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUdlbnRsZUVycm9yKCk7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QocmVzdWx0LmZlZWRiYWNrLCAnd2FybicpO1xuICAgICAgICAgIHRoaXMuc3luY1N0YXRpY0hVRCgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuYXVkaW8ucGxheURpc2NvdmVyeSgpO1xuICAgICAgICB0aGlzLmRpYWdNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zaW0ud2l6YXJkT3BlbiA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN5bmNNb2RhbExheWVyKCk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KHJlc3VsdC5mZWVkYmFjaywgJ2Rpc2NvdmVyeScpO1xuICAgICAgICB0aGlzLm9uU2F2ZU5lZWRlZCgpO1xuXG4gICAgICAgIGlmIChyZXN1bHQuYWxsTWlzc2lvbnNEb25lKSB7XG4gICAgICAgICAgdGhpcy5vcGVuV2l6YXJkKFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdKV1NUIDU1IENhbmNyaSBlIFN1cnZleSBDb21wbGV0ZSEnLFxuICAgICAgICAgICAgICBib2R5SHRtbDpcbiAgICAgICAgICAgICAgICBgQ29uZ3JhdHVsYXRpb25zLCBBbmFseXN0ISBZb3UgZWFybmVkIDxzdHJvbmc+JHt0aGlzLnNpbS5zY29yZX0gU2NpZW5jZSBQb2ludHM8L3N0cm9uZz4gYW5kIHVubG9ja2VkIGFsbCA8c3Ryb25nPiR7QVJDSElWRV9OT0RFUy5sZW5ndGh9LyR7QVJDSElWRV9OT0RFUy5sZW5ndGh9IFNjaWVuY2UgQXJjaGl2ZTwvc3Ryb25nPiBub2Rlcy48YnIvPjxici8+WW91ciBpbmZyYXJlZCBsaWdodC1jdXJ2ZSBtZWFzdXJlbWVudHMgbWlycm9yIHJlYWwgMjAyNCBKYW1lcyBXZWJiIFNwYWNlIFRlbGVzY29wZSBmaW5kaW5ncyBzaG93aW5nIHN0cm9uZyBldmlkZW5jZSBmb3IgYSB2b2xjYW5pYyBDTy9DT1x1MjA4MiBhdG1vc3BoZXJlIG92ZXIgNTUgQ2FuY3JpIGVcdTIwMTlzIGdsb2JhbCBtYWdtYSBvY2VhbiFgLFxuICAgICAgICAgICAgICB0ZXJtTmFtZTogJ0V4cGxvcmUgRnJlZWx5JyxcbiAgICAgICAgICAgICAgdGVybURlZjpcbiAgICAgICAgICAgICAgICAnT3BlbiB0aGUgU2NpZW5jZSBBcmNoaXZlIGFueXRpbWUgdG8gcmV2aWV3IGV2ZXJ5IGRpc2NvdmVyeSwgb3Iga2VlcCBvYnNlcnZpbmcgdGhlIDE4LWhvdXIgb3JiaXQgYWNyb3NzIGFsbCA0IGluZnJhcmVkIGJhbmRzLicsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2ltLmxvYWRNaXNzaW9uKHRoaXMuc2ltLm1pc3Npb25JbmRleCArIDEpO1xuICAgICAgICAgIHRoaXMub3BlbldpemFyZCh0aGlzLnNpbS5jdXJyZW50TWlzc2lvbi53aXphcmRTdGVwcyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zeW5jU3RhdGljSFVEKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZGlhZ0Nob2ljZXMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLmRpYWdNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbExheWVyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFyY2hpdmUoKTogdm9pZCB7XG4gICAgdGhpcy5hcmNoaXZlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgQVJDSElWRV9OT0RFUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNpbS51bmxvY2tlZEFyY2hpdmVJZHMuaGFzKG5vZGUuaWQpO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgYXJjaGl2ZS1jYXJkICR7dW5sb2NrZWQgPyAndW5sb2NrZWQnIDogJ2xvY2tlZCd9YDtcbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8aDQ+JHtub2RlLnRpdGxlfSA8c3BhbiBjbGFzcz1cImJhZGdlLWNvdW50XCI+JHtub2RlLnRhZ308L3NwYW4+PC9oND5cbiAgICAgICAgICA8cD4ke25vZGUuc3VtbWFyeX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImp3c3QtbGlua1wiPiR7bm9kZS5qd3N0Q29ubmVjdGlvbn08L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxoND5cdUQ4M0RcdUREMTIgJHtub2RlLnRpdGxlfTwvaDQ+XG4gICAgICAgICAgPHA+Q29tcGxldGUgdXBjb21pbmcgSldTVCBzZWNvbmRhcnktZWNsaXBzZSBtaXNzaW9ucyB0byB1bmxvY2sgdGhpcyBwZXJtYW5lbnQgcGxhbmV0YXJ5IHJlc2VhcmNoIG5vZGUuPC9wPlxuICAgICAgICBgO1xuICAgICAgfVxuICAgICAgdGhpcy5hcmNoaXZlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBzeW5jU3RhdGljSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLnNpbS5jdXJyZW50TWlzc2lvbjtcbiAgICB0aGlzLmh1ZE1pc3Npb25OdW0udGV4dENvbnRlbnQgPSBgTWlzc2lvbiAke20ubnVtYmVyfS8ke01JU1NJT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkTWlzc2lvblRpdGxlLnRleHRDb250ZW50ID0gbS50aXRsZTtcbiAgICB0aGlzLmh1ZE9iamVjdGl2ZS50ZXh0Q29udGVudCA9IG0ub2JqZWN0aXZlO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc2NvcmUpO1xuICAgIHRoaXMuaHVkQXJjaGl2ZUNvdW50LnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0udW5sb2NrZWRBcmNoaXZlSWRzLnNpemV9LyR7QVJDSElWRV9OT0RFUy5sZW5ndGh9YDtcblxuICAgIC8vIFByaXNtIGNvbnRyb2xzXG4gICAgdGhpcy5idG5QcmlzbS5kaXNhYmxlZCA9ICFtLnByaXNtVW5sb2NrZWQ7XG4gICAgdGhpcy5idG5QcmlzbS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNpbS5wcmlzbUVuYWJsZWQpO1xuICAgIHRoaXMuYnRuUHJpc20udGV4dENvbnRlbnQgPSB0aGlzLnNpbS5wcmlzbUVuYWJsZWQgPyAnUHJpc20gU3BsaXR0ZXI6IE9OJyA6ICdQcmlzbSBTcGxpdHRlcjogT0ZGJztcblxuICAgIGZvciAoY29uc3QgW2lkLCBidG5dIG9mIHRoaXMuYmFuZEJ1dHRvbnMuZW50cmllcygpKSB7XG4gICAgICBjb25zdCBlbmFibGVkID0gbS5wcmlzbVVubG9ja2VkICYmIHRoaXMuc2ltLnByaXNtRW5hYmxlZDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICFlbmFibGVkO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgdGhpcy5zaW0uc2VsZWN0ZWRCYW5kID09PSBpZCAmJiAoZW5hYmxlZCB8fCBpZCA9PT0gJ2lyMzgnKSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnY2FwdHVyZWQnLCBCb29sZWFuKHRoaXMuc2ltLmNhcHR1cmVkQnlCYW5kW2lkXSkpO1xuICAgIH1cblxuICAgIC8vIEludGVyZmVyZW5jZSBmaWx0ZXIgY29udHJvbHNcbiAgICB0aGlzLmZpbHRlckJveC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhbS5maWx0ZXJVbmxvY2tlZCk7XG4gICAgdGhpcy5maWx0ZXJTbGlkZXIuZGlzYWJsZWQgPSAhbS5maWx0ZXJVbmxvY2tlZDtcbiAgICB0aGlzLmJ0bkZpbHRlckRvd24uZGlzYWJsZWQgPSAhbS5maWx0ZXJVbmxvY2tlZDtcbiAgICB0aGlzLmJ0bkZpbHRlclVwLmRpc2FibGVkID0gIW0uZmlsdGVyVW5sb2NrZWQ7XG4gICAgdGhpcy5maWx0ZXJTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLnNpbS5maWx0ZXJUdW5pbmcgKiAxMDApKTtcblxuICAgIC8vIERpYWdub3NlIGJ1dHRvbiB2aXNpYmlsaXR5XG4gICAgY29uc3QgZGlhZ1JlYWR5ID0gdGhpcy5zaW0uaXNEaWFnbm9zaXNSZWFkeSgpO1xuICAgIHRoaXMuYnRuRGlhZ25vc2Uuc3R5bGUuZGlzcGxheSA9IGRpYWdSZWFkeSA/ICdpbmxpbmUtZmxleCcgOiAnbm9uZSc7XG4gIH1cblxuICBzeW5jTGl2ZUZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc2NvcmUpO1xuICAgIHRoaXMuYnRuQ2FwdHVyZS5jbGFzc0xpc3QudG9nZ2xlKCdlY2xpcHNlLXJlYWR5JywgdGhpcy5zaW0uZWNsaXBzZUFjdGl2ZSk7XG4gICAgdGhpcy5idG5DYXB0dXJlLnRleHRDb250ZW50ID0gdGhpcy5zaW0uZWNsaXBzZUFjdGl2ZSA/ICdDYXB0dXJlIEVjbGlwc2UgTk9XIScgOiAnQ2FwdHVyZSBFY2xpcHNlJztcblxuICAgIGNvbnN0IHN0YWIgPSB0aGlzLnNpbS5zaWduYWxTdGFiaWxpdHk7XG4gICAgdGhpcy5maWx0ZXJTdGFiaWxpdHlWYWwudGV4dENvbnRlbnQgPSBgJHtzdGFifSUgU3RhYmxlYDtcbiAgICB0aGlzLmZpbHRlclN0YWJpbGl0eVZhbC5zdHlsZS5jb2xvciA9XG4gICAgICBzdGFiID49IDc1ID8gJyM0NGU1YTAnIDogc3RhYiA+PSA1MCA/ICcjZmZkMTY2JyA6ICcjZmY2YjJiJztcbiAgfVxuXG4gIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICdzdWNjZXNzJyB8ICd3YXJuJyB8ICdkaXNjb3ZlcnknID0gJ3N1Y2Nlc3MnKTogdm9pZCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBlbC5jbGFzc05hbWUgPSBgdG9hc3QgJHt0b25lfWA7XG4gICAgZWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RDb250YWluZXIuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIC8vIEtlZXAgYXQgbW9zdCAyIHZpc2libGUgdG9hc3RzIHNvIHNjcmVlbiBzdGF5cyB1bmNsdXR0ZXJlZFxuICAgIHdoaWxlICh0aGlzLnRvYXN0Q29udGFpbmVyLmNoaWxkcmVuLmxlbmd0aCA+IDIpIHtcbiAgICAgIHRoaXMudG9hc3RDb250YWluZXIucmVtb3ZlQ2hpbGQodGhpcy50b2FzdENvbnRhaW5lci5maXJzdENoaWxkISk7XG4gICAgfVxuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGVsLnJlbW92ZSgpO1xuICAgIH0sIDM2MDApO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgT2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQkFORF9PUkRFUiB9IGZyb20gJy4vZGF0YS9zY2llbmNlJztcbmltcG9ydCB7IHR5cGUgTG9hZGVkQXNzZXRzLCBPYnNlcnZhdG9yeVJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgYmluZEF1dG9TYXZlLCBsb2FkUHJvZ3Jlc3MsIHBlcnNpc3RQcm9ncmVzcyB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVkUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IE9ic2VydmF0b3J5VUkgfSBmcm9tICcuL3VpJztcblxuZnVuY3Rpb24gbG9hZEltYWdlKHNyYzogc3RyaW5nKTogUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50PiB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgIGltZy5vbmxvYWQgPSAoKSA9PiByZXNvbHZlKGltZyk7XG4gICAgaW1nLm9uZXJyb3IgPSAoKSA9PiByZXNvbHZlKGltZyk7IC8vIEZhbGxiYWNrIGNsZWFubHkgaWYgb2ZmbGluZS9taXNzaW5nXG4gICAgaW1nLnNyYyA9IHNyYztcbiAgfSk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuXG4gIGNvbnN0IFtiYWNrZHJvcCwgc3RhciwgcGxhbmV0LCBqd3N0LCBzYXZlZF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgbG9hZEltYWdlKCdhc3NldHMvYmFja2dyb3VuZHMvc3BhY2VfYmFja2Ryb3AucG5nJyksXG4gICAgbG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9zdGFyXzU1Y25jLnBuZycpLFxuICAgIGxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X21hZ21hLnBuZycpLFxuICAgIGxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvandzdF9vYnNlcnZhdG9yeS5wbmcnKSxcbiAgICBsb2FkUHJvZ3Jlc3MoKSxcbiAgICBkb2N1bWVudC5mb250cz8ucmVhZHkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgXSk7XG5cbiAgY29uc3QgYXNzZXRzOiBMb2FkZWRBc3NldHMgPSB7IGJhY2tkcm9wLCBzdGFyLCBwbGFuZXQsIGp3c3QgfTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBjb25zdCBzaW0gPSBuZXcgT2JzZXJ2YXRvcnlTaW11bGF0aW9uKCk7XG4gIC8vIEh5ZHJhdGUgcGVybWFuZW50IFNjaWVuY2UgQXJjaGl2ZSAmIGhpZ2ggc2NvcmVcbiAgZm9yIChjb25zdCBpZCBvZiBzYXZlZC51bmxvY2tlZEFyY2hpdmVJZHMpIHNpbS51bmxvY2tlZEFyY2hpdmVJZHMuYWRkKGlkKTtcbiAgZm9yIChjb25zdCBpZCBvZiBzYXZlZC5jb21wbGV0ZWRNaXNzaW9uSWRzKSBzaW0uY29tcGxldGVkTWlzc2lvbklkcy5hZGQoaWQpO1xuXG4gIGxldCBiZXN0U2NvcmUgPSBzYXZlZC5oaWdoU2NvcmU7XG4gIGNvbnN0IGJ1aWxkU25hcHNob3QgPSAoKTogU2F2ZWRQcm9ncmVzcyA9PiB7XG4gICAgYmVzdFNjb3JlID0gTWF0aC5tYXgoYmVzdFNjb3JlLCBzaW0uc2NvcmUpO1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBiZXN0U2NvcmUsXG4gICAgICB1bmxvY2tlZEFyY2hpdmVJZHM6IEFycmF5LmZyb20oc2ltLnVubG9ja2VkQXJjaGl2ZUlkcyksXG4gICAgICBjb21wbGV0ZWRNaXNzaW9uSWRzOiBBcnJheS5mcm9tKHNpbS5jb21wbGV0ZWRNaXNzaW9uSWRzKSxcbiAgICB9O1xuICB9O1xuXG4gIGNvbnN0IHNhdmVOb3cgPSAoKSA9PiB7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3MoYnVpbGRTbmFwc2hvdCgpKTtcbiAgfTtcbiAgY29uc3QgdW5zdWJzY3JpYmVBdXRvU2F2ZSA9IGJpbmRBdXRvU2F2ZShidWlsZFNuYXBzaG90KTtcblxuICBjb25zdCByZW5kZXJlciA9IG5ldyBPYnNlcnZhdG9yeVJlbmRlcmVyKGNhbnZhcywgYXNzZXRzKTtcbiAgY29uc3QgdWkgPSBuZXcgT2JzZXJ2YXRvcnlVSShzaW0sIGF1ZGlvLCBzYXZlTm93KTtcblxuICBzaW0ub25FY2xpcHNlQWxlcnQgPSAoKSA9PiB7XG4gICAgYXVkaW8ucGxheUVjbGlwc2VBbGVydCgpO1xuICB9O1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBhY2Nlc3NpYmlsaXR5XG4gIGNvbnN0IG9uS2V5RG93biA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCk/LmNsaWNrKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNpbS53aXphcmRPcGVuKSB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdpemFyZC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQpPy5jbGljaygpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHVpLmhhbmRsZUNhcHR1cmUoKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVAnKSB7XG4gICAgICBzaW0uc2V0UHJpc21FbmFibGVkKCFzaW0ucHJpc21FbmFibGVkKTtcbiAgICAgIGF1ZGlvLnBsYXlQcmlzbSgpO1xuICAgICAgdWkuc3luY1N0YXRpY0hVRCgpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBlLmNvZGUgPT09ICdLZXlBJykge1xuICAgICAgc2ltLm51ZGdlRmlsdGVyKC0wLjE0KTtcbiAgICAgIHVpLnN5bmNTdGF0aWNIVUQoKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICBzaW0ubnVkZ2VGaWx0ZXIoMC4xNCk7XG4gICAgICB1aS5zeW5jU3RhdGljSFVEKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzQnKSB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgIGlmIChzaW0uY3VycmVudE1pc3Npb24ucHJpc21VbmxvY2tlZCAmJiBzaW0ucHJpc21FbmFibGVkKSB7XG4gICAgICAgIHNpbS5zZXRTZWxlY3RlZEJhbmQoQkFORF9PUkRFUltpZHhdKTtcbiAgICAgICAgYXVkaW8ucGxheVByaXNtKCk7XG4gICAgICAgIHVpLnN5bmNTdGF0aWNIVUQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25LZXlEb3duKTtcblxuICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHJlbmRlcmVyLnJlc2l6ZSgpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHNpbS5saXZlcyxcbiAgICAgICAgbWlzc2lvbkluZGV4OiBzaW0ubWlzc2lvbkluZGV4LFxuICAgICAgICBtaXNzaW9uSWQ6IHNpbS5jdXJyZW50TWlzc2lvbi5pZCxcbiAgICAgICAgb3JiaXRhbEhvdXJzOiBOdW1iZXIoc2ltLm9yYml0YWxIb3Vycy50b0ZpeGVkKDIpKSxcbiAgICAgICAgZWNsaXBzZUFjdGl2ZTogc2ltLmVjbGlwc2VBY3RpdmUsXG4gICAgICAgIGVjbGlwc2VXYXJuaW5nOiBzaW0uZWNsaXBzZVdhcm5pbmcsXG4gICAgICAgIHByaXNtRW5hYmxlZDogc2ltLnByaXNtRW5hYmxlZCxcbiAgICAgICAgc2VsZWN0ZWRCYW5kOiBzaW0uc2VsZWN0ZWRCYW5kLFxuICAgICAgICBzaWduYWxTdGFiaWxpdHk6IHNpbS5zaWduYWxTdGFiaWxpdHksXG4gICAgICAgIHVubG9ja2VkQXJjaGl2ZUNvdW50OiBzaW0udW5sb2NrZWRBcmNoaXZlSWRzLnNpemUsXG4gICAgICAgIHdpemFyZE9wZW46IHNpbS53aXphcmRPcGVuLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBNYXRoLnJvdW5kKHNpbS5waGFzZSAqIDEwMDApLFxuICAgICAgICAgIHk6IE1hdGgucm91bmQoc2ltLnNpZ25hbFN0YWJpbGl0eSksXG4gICAgICAgICAgZmlsdGVyVHVuaW5nOiBOdW1iZXIoc2ltLmZpbHRlclR1bmluZy50b0ZpeGVkKDIpKSxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgICAgIHVpLnN5bmNMaXZlRnJhbWUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBqdW1wVG9FY2xpcHNlKCkge1xuICAgICAgc2ltLmp1bXBUb0VjbGlwc2UoKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgICAgdWkuc3luY0xpdmVGcmFtZSgpO1xuICAgIH0sXG4gICAgc3RhcnRNaXNzaW9uKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5Jyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKT8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuLW9uLXRpdGxlJyk7XG4gICAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB9XG4gICAgICBzaW0ubG9hZE1pc3Npb24oaW5kZXgpO1xuICAgICAgdWkuY2xvc2VXaXphcmQoKTtcbiAgICAgIHVpLnN5bmNTdGF0aWNIVUQoKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgIH0sXG4gIH07XG5cbiAgbGV0IGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCBsb29wID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsICh0cyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gdHM7XG4gICAgc2ltLnN0ZXAoZHQpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgIHVpLnN5bmNMaXZlRnJhbWUoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgKCkgPT4ge1xuICAgIHVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bik7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgfSk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxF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UCxRQUFRO0FBQUEsWUFDUixTQUFTO0FBQUEsWUFDVCxVQUFVO0FBQUEsVUFDWjtBQUFBLFVBQ0E7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE9BQU87QUFBQSxZQUNQLFFBQVE7QUFBQSxZQUNSLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLE1BQU0sZ0JBQStCO0FBQUEsSUFDMUM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLEtBQUs7QUFBQSxNQUNMLFNBQ0U7QUFBQSxNQUNGLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLEtBQUs7QUFBQSxNQUNMLFNBQ0U7QUFBQSxNQUNGLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLEtBQUs7QUFBQSxNQUNMLFNBQ0U7QUFBQSxNQUNGLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLEtBQUs7QUFBQSxNQUNMLFNBQ0U7QUFBQSxNQUNGLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLEtBQUs7QUFBQSxNQUNMLFNBQ0U7QUFBQSxNQUNGLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLEtBQUs7QUFBQSxNQUNMLFNBQ0U7QUFBQSxNQUNGLGdCQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGlCQUFpQztBQUFBLElBQzVDO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJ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
