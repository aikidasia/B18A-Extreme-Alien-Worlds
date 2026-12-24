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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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
  var CourtAudio = class {
    manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: "spectrum_on_trial_muted"
    });
    bgmLoaded = false;
    bgmStarted = false;
    loadingPromise = null;
    async unlockAndStartBgm() {
      await this.manager.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager.load({ bgm: "assets/audio/courtroom_bgm.mp3" }).then((res) => {
          this.bgmLoaded = res.loaded.includes("bgm");
        }).catch(() => {
          this.bgmLoaded = false;
        });
      }
      await this.loadingPromise;
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    play(name) {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {
        });
      }
      const now = ctx.currentTime;
      switch (name) {
        case "click":
          this.tone(ctx, out, 640, 480, 0.055, "triangle", 0.16, now);
          break;
        case "gasOn":
          this.tone(ctx, out, 520, 780, 0.09, "sine", 0.18, now);
          this.tone(ctx, out, 1040, 1180, 0.08, "triangle", 0.08, now + 0.02);
          break;
        case "gasOff":
          this.tone(ctx, out, 560, 340, 0.08, "sine", 0.14, now);
          break;
        case "scan":
          this.tone(ctx, out, 220, 660, 0.28, "sine", 0.14, now);
          this.tone(ctx, out, 330, 880, 0.28, "triangle", 0.09, now + 0.04);
          this.tone(ctx, out, 880, 1120, 0.14, "sine", 0.11, now + 0.26);
          break;
        case "popup":
          this.tone(ctx, out, 523.25, 523.25, 0.12, "sine", 0.15, now);
          this.tone(ctx, out, 659.25, 659.25, 0.14, "sine", 0.15, now + 0.07);
          this.tone(ctx, out, 783.99, 783.99, 0.22, "triangle", 0.14, now + 0.14);
          break;
        case "hwoUpgrade":
          this.tone(ctx, out, 392, 523.25, 0.15, "triangle", 0.16, now);
          this.tone(ctx, out, 523.25, 783.99, 0.18, "sine", 0.18, now + 0.1);
          this.tone(ctx, out, 783.99, 1046.5, 0.34, "sine", 0.18, now + 0.22);
          break;
        case "gavel":
          this.tone(ctx, out, 165, 52, 0.18, "sawtooth", 0.36, now);
          this.tone(ctx, out, 120, 44, 0.24, "triangle", 0.32, now);
          this.noiseBurst(ctx, out, 0.09, 900, 0.32, now);
          this.tone(ctx, out, 880, 840, 0.22, "sine", 0.08, now + 0.02);
          break;
        case "success":
          this.tone(ctx, out, 523.25, 523.25, 0.14, "triangle", 0.18, now + 0.06);
          this.tone(ctx, out, 659.25, 659.25, 0.14, "triangle", 0.18, now + 0.17);
          this.tone(ctx, out, 783.99, 783.99, 0.16, "triangle", 0.18, now + 0.28);
          this.tone(ctx, out, 1046.5, 1046.5, 0.36, "sine", 0.2, now + 0.39);
          break;
        case "error":
          this.tone(ctx, out, 280, 210, 0.18, "sawtooth", 0.14, now + 0.05);
          this.tone(ctx, out, 210, 155, 0.28, "sawtooth", 0.16, now + 0.2);
          break;
      }
    }
    tone(ctx, out, f0, f1, dur, type, vol, startTime) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, startTime);
      if (f1 !== f0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), startTime + dur);
      }
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.012, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.02);
    }
    noiseBurst(ctx, out, dur, cutoffHz, vol, startTime) {
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / sampleCount * 4.5);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoffHz, startTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(startTime);
      src.stop(startTime + dur + 0.02);
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/data/cases.ts
  var CASES = [
    {
      id: "case_0_veridia",
      caseNumber: 0,
      isTutorial: true,
      planetName: "Veridia-4b",
      starName: "Solis-Minor (G2V)",
      starType: "Calm Sun-like Star",
      starBadgeColor: "#34d399",
      spriteCol: 0,
      spriteRow: 0,
      subtitle: "Tutorial Hearing \u2022 Temperate Ocean World",
      briefing: "Initial space-telescope scans flagged Oxygen on Veridia-4b. Follow the bench guide to verify the gases, check the host star\u2019s UV light, and test for chemical disequilibrium.",
      uvFluxPercent: 18,
      uvLabel: "Low / Calm (0.9\xD7 Solar)",
      uvStatus: "calm",
      contextCards: [
        { label: "Surface Temp", value: "288 K (15 \xB0C)", tone: "good" },
        { label: "Host Star", value: "Calm G-Type", tone: "good" },
        { label: "Volcanism", value: "Mild / Earth-like", tone: "neutral" },
        { label: "Sky Clarity", value: "Clear Skies", tone: "good" }
      ],
      abundances: {
        O2: 0.92,
        O3: 0.65,
        CH4: 0.85,
        H2O: 0.78,
        CO2: 0.35
      },
      hazeLevel: 0.04,
      jwstNoisePpm: 5,
      hwoNoisePpm: 2,
      requiresHwo: false,
      zoomRangeUm: [0.5, 11.5],
      crossExam: {
        uv: {
          id: "uv",
          title: "UV Photolysis Audit",
          status: "clear",
          badge: "LOW UV RISK",
          summary: "Calm Sun-like starlight \u2014 NOT strong enough to fake this much Oxygen.",
          detail: "Solis-Minor emits steady, gentle UV flux. Photolysis alone cannot build a thick O\u2082 layer here while water stays safely near the warm ocean surface.",
          highlightGases: ["O2", "H2O"]
        },
        volcanism: {
          id: "volcanism",
          title: "Volcanic Outgassing Audit",
          status: "clear",
          badge: "NO SULFUR PLUMES",
          summary: "No SO\u2082 spike detected; methane is NOT coming from extreme mega-volcanoes.",
          detail: "Volcanic sulfur dioxide (SO\u2082) is absent and CO\u2082 is moderate. Geology alone cannot explain this much Methane alongside Oxygen.",
          highlightGases: ["SO2", "CO2"]
        },
        disequilibrium: {
          id: "disequilibrium",
          title: "Chemical Disequilibrium Audit",
          status: "clear",
          badge: "DISEQUILIBRIUM CONFIRMED!",
          summary: "Strong O\u2082 + CH\u2084 coexisting! Something living must be refilling both gases.",
          detail: "Oxygen destroys Methane within decades unless an active source replenishes both at once. Combined with liquid-water temperatures and calm UV, this is a textbook biosignature pair!",
          highlightGases: ["O2", "CH4", "O3"]
        }
      },
      correctVerdict: "certify_life",
      reasoningOptions: [
        {
          id: "r0_diseq",
          verdict: "certify_life",
          label: "O\u2082 + CH\u2084 chemical disequilibrium under calm starlight requires active biology.",
          isCorrect: true
        },
        {
          id: "r0_o2_alone",
          verdict: "certify_life",
          label: "Oxygen alone is always 100% proof of alien forests.",
          isCorrect: false
        },
        {
          id: "r0_uv",
          verdict: "abiotic_false_positive",
          label: "Extreme UV flares are splitting water vapor into fake oxygen.",
          isCorrect: false
        },
        {
          id: "r0_haze",
          verdict: "inconclusive",
          label: "Heavy clouds hide the gas peaks below error bars.",
          isCorrect: false
        }
      ],
      debriefCorrect: "Case closed! You proved Veridia-4b has BOTH Oxygen (O\u2082) and Methane (CH\u2084) coexisting under a calm Sun-like star\u2014classic chemical disequilibrium that non-living chemistry cannot sustain.",
      debriefWrong: "Not quite! Remember: Oxygen alone isn\u2019t enough, but here you have BOTH O\u2082 and CH\u2084 together under calm starlight with no volcanic SO\u2082\u2014making Veridia-4b a strong certified biosignature.",
      realWorldConnection: "Real NASA astrobiologists consider Earth\u2019s O\u2082/O\u2083 + CH\u2084 pair the gold-standard biosignature they hope to detect on habitable-zone worlds around Sun-like stars."
    },
    {
      id: "case_1_pyros",
      caseNumber: 1,
      planetName: "Pyros-d",
      starName: "Gliese-Flare 44 (M4V)",
      starType: "Active Red Dwarf",
      starBadgeColor: "#f43f5e",
      spriteCol: 1,
      spriteRow: 0,
      subtitle: "Case 1 \u2022 Steam-Rich Red Dwarf World",
      briefing: 'Media headlines are shouting "ALIEN OXYGEN FOUND ON PYROS-D!" Inspect the spectrum carefully and cross-examine the stormy Red Dwarf before making your ruling.',
      uvFluxPercent: 94,
      uvLabel: "EXTREME (85\xD7 Solar UV Flares)",
      uvStatus: "extreme",
      contextCards: [
        { label: "Surface Temp", value: "335 K (Steam-Rich)", tone: "warn" },
        { label: "Host Star", value: "Flaring M-Dwarf", tone: "danger" },
        { label: "Volcanism", value: "Low", tone: "neutral" },
        { label: "Methane (CH\u2084)", value: "Not Detected", tone: "warn" }
      ],
      abundances: {
        O2: 0.96,
        O3: 0.72,
        H2O: 0.94,
        CO2: 0.42,
        CH4: 0
      },
      hazeLevel: 0.06,
      jwstNoisePpm: 7,
      hwoNoisePpm: 3,
      requiresHwo: false,
      zoomRangeUm: [0.5, 11.5],
      introConceptId: "uv_photolysis",
      crossExam: {
        uv: {
          id: "uv",
          title: "UV Photolysis Audit",
          status: "danger",
          badge: "EXTREME PHOTOLYSIS!",
          summary: "Harsh M-Dwarf UV flares are splitting abundant H\u2082O into fake Oxygen!",
          detail: "Pyros-d orbits close to a flaring Red Dwarf. Intense UV rays rip apart water vapor (H\u2082O); light hydrogen escapes to space while heavy abiotic O\u2082 piles up.",
          highlightGases: ["O2", "H2O"]
        },
        volcanism: {
          id: "volcanism",
          title: "Volcanic Outgassing Audit",
          status: "clear",
          badge: "LOW VOLCANISM",
          summary: "No SO\u2082 signature detected. Volcanoes are not the culprit here.",
          detail: "Sulfur dioxide is flat across 7\u20139 \xB5m. The huge oxygen peak is driven by starlight chemistry, not volcanic vents.",
          highlightGases: ["SO2"]
        },
        disequilibrium: {
          id: "disequilibrium",
          title: "Chemical Disequilibrium Audit",
          status: "warning",
          badge: "NO METHANE PARTNER",
          summary: "O\u2082 is huge, but CH\u2084 is completely missing\u2014no living disequilibrium pair!",
          detail: "Without Methane (or another reduced gas) coexisting alongside Oxygen, there is no biological disequilibrium to rule out abiotic UV photolysis.",
          highlightGases: ["O2", "CH4"]
        }
      },
      correctVerdict: "abiotic_false_positive",
      reasoningOptions: [
        {
          id: "r1_photolysis",
          verdict: "abiotic_false_positive",
          label: "Extreme Red Dwarf UV splits H\u2082O into fake O\u2082, and no CH\u2084 disequilibrium exists.",
          isCorrect: true
        },
        {
          id: "r1_volc",
          verdict: "abiotic_false_positive",
          label: "Active sulfur volcanoes are producing all of the oxygen.",
          isCorrect: false
        },
        {
          id: "r1_life",
          verdict: "certify_life",
          label: "Strong O\u2082 and H\u2082O together automatically prove alien ocean life.",
          isCorrect: false
        },
        {
          id: "r1_inc",
          verdict: "inconclusive",
          label: "The spectrum is too hazy to tell whether O\u2082 or H\u2082O is present.",
          isCorrect: false
        }
      ],
      debriefCorrect: "Brilliant ruling, Judge! You saved the astrobiology community from a false headline. On Pyros-d, violent Red Dwarf UV flares split water vapor into fake abiotic O\u2082\u2014and without CH\u2084, there is no disequilibrium proof of life.",
      debriefWrong: "Overruled! Pyros-d is a classic UV Photolysis false positive: extreme M-Dwarf UV flares split H\u2082O into leftover abiotic O\u2082, while CH\u2084 is completely absent.",
      realWorldConnection: "Astronomers studying Red Dwarf worlds (like Proxima Centauri b and TRAPPIST-1 planets) model hydrogen escape and UV photolysis carefully because M-dwarfs can create massive abiotic O\u2082 oceans of air!"
    },
    {
      id: "case_2_vulcanis",
      caseNumber: 2,
      planetName: "Vulcanis-9c",
      starName: "Kestrel-9 (K1V)",
      starType: "Orange K-Dwarf",
      starBadgeColor: "#fbbf24",
      spriteCol: 2,
      spriteRow: 0,
      subtitle: "Case 2 \u2022 Geologically Active World",
      briefing: "A telescope survey spotted a big Methane (CH\u2084) peak on Vulcanis-9c! Could subterranean microbes be thriving\u2014or is this planet\u2019s fiery interior fooling us?",
      uvFluxPercent: 34,
      uvLabel: "Moderate (1.8\xD7 Solar)",
      uvStatus: "moderate",
      contextCards: [
        { label: "Surface Temp", value: "390 K (Hot Crust)", tone: "warn" },
        { label: "Host Star", value: "Orange K-Dwarf", tone: "neutral" },
        { label: "Thermal Glow", value: "Active Magma Zones", tone: "danger" },
        { label: "Oxygen / O\u2083", value: "Not Detected", tone: "warn" }
      ],
      abundances: {
        CO2: 0.95,
        SO2: 0.92,
        CH4: 0.84,
        H2O: 0.32,
        O2: 0,
        O3: 0
      },
      hazeLevel: 0.1,
      jwstNoisePpm: 8,
      hwoNoisePpm: 3,
      requiresHwo: false,
      zoomRangeUm: [0.5, 11.5],
      introConceptId: "volcanic_outgassing",
      crossExam: {
        uv: {
          id: "uv",
          title: "UV Photolysis Audit",
          status: "clear",
          badge: "MODERATE UV",
          summary: "Starlight UV is moderate and no fake O\u2082 is present.",
          detail: "Kestrel-9 is not blasting extreme flares, and there is no O\u2082 peak at 0.76 \xB5m anyway.",
          highlightGases: ["O2"]
        },
        volcanism: {
          id: "volcanism",
          title: "Volcanic Outgassing Audit",
          status: "danger",
          badge: "HEAVY VOLCANIC PLUMES!",
          summary: "Huge SO\u2082 + CO\u2082 + CH\u2084 signature matches raging volcanic outgassing!",
          detail: "Massive Sulfur Dioxide (SO\u2082) peaks at 7.4 & 8.7 \xB5m alongside dense CO\u2082 (4.3 \xB5m) and thermal magma hotspots show volcanoes are pumping out geological methane.",
          highlightGases: ["SO2", "CO2", "CH4"]
        },
        disequilibrium: {
          id: "disequilibrium",
          title: "Chemical Disequilibrium Audit",
          status: "warning",
          badge: "NO O\u2082/O\u2083 PAIR",
          summary: "CH\u2084 is present, but O\u2082 and O\u2083 are completely absent.",
          detail: "Methane alone\u2014especially paired with volcanic SO\u2082 and CO\u2082\u2014does not form a biological disequilibrium pair.",
          highlightGases: ["CH4", "O2", "O3"]
        }
      },
      correctVerdict: "abiotic_false_positive",
      reasoningOptions: [
        {
          id: "r2_volc",
          verdict: "abiotic_false_positive",
          label: "Strong SO\u2082 + CO\u2082 + CH\u2084 without O\u2082 points to volcanic outgassing, not life.",
          isCorrect: true
        },
        {
          id: "r2_uv",
          verdict: "abiotic_false_positive",
          label: "Extreme Red Dwarf UV is splitting water vapor into fake oxygen.",
          isCorrect: false
        },
        {
          id: "r2_life",
          verdict: "certify_life",
          label: "Methane is always produced by living microbes.",
          isCorrect: false
        },
        {
          id: "r2_inc",
          verdict: "inconclusive",
          label: "No gases are visible in the spectrum at all.",
          isCorrect: false
        }
      ],
      debriefCorrect: "Spot on! Vulcanis-9c\u2019s towering SO\u2082 and CO\u2082 peaks expose its methane as non-living volcanic outgassing\u2014proving why geological context matters as much as gas detection.",
      debriefWrong: "Careful, Judge! Strong SO\u2082 + CO\u2082 + CH\u2084 with hot magma zones and zero O\u2082/O\u2083 is a textbook Volcanic Outgassing false positive.",
      realWorldConnection: "On Earth and in our Solar System (like Jupiter\u2019s moon Io or ancient Mars), volcanoes release CO\u2082, SO\u2082, and geological CH\u2084 without any biology."
    },
    {
      id: "case_3_aridia",
      caseNumber: 3,
      planetName: "Aridia-7b",
      starName: "Aurum-7 (K3V)",
      starType: "Warm K-Dwarf",
      starBadgeColor: "#fb923c",
      spriteCol: 0,
      spriteRow: 1,
      subtitle: "Case 3 \u2022 Desiccated Desert World",
      briefing: "Aridia-7b shows Oxygen (O\u2082) and Carbon Dioxide (CO\u2082), yet almost zero water vapor! Check the Carbon Monoxide (CO) overlay and cross-examine the star.",
      uvFluxPercent: 68,
      uvLabel: "Elevated UV (6.5\xD7 Solar)",
      uvStatus: "moderate",
      contextCards: [
        { label: "Surface Temp", value: "305 K (Arid)", tone: "neutral" },
        { label: "Water Vapor", value: "Bone-Dry (Trace)", tone: "danger" },
        { label: "Carbon Monoxide", value: "Strong 4.7 \xB5m Peak", tone: "danger" },
        { label: "Methane (CH\u2084)", value: "Not Detected", tone: "warn" }
      ],
      abundances: {
        CO2: 0.94,
        CO: 0.88,
        O2: 0.78,
        O3: 0.45,
        H2O: 0.04,
        CH4: 0
      },
      hazeLevel: 0.05,
      jwstNoisePpm: 8,
      hwoNoisePpm: 3,
      requiresHwo: false,
      zoomRangeUm: [0.5, 11.5],
      introConceptId: "co2_photolysis",
      crossExam: {
        uv: {
          id: "uv",
          title: "UV Photolysis Audit",
          status: "danger",
          badge: "CO\u2082 PHOTOLYSIS DETECTED!",
          summary: "UV starlight is splitting CO\u2082 into CO + fake O\u2082 on a bone-dry world!",
          detail: "Without water vapor (H\u2082O) to help CO and O\u2082 recombine back into CO\u2082, both Carbon Monoxide (4.7 \xB5m) and abiotic Oxygen pile up steadily.",
          highlightGases: ["CO2", "CO", "O2"]
        },
        volcanism: {
          id: "volcanism",
          title: "Volcanic Outgassing Audit",
          status: "clear",
          badge: "DORMANT GEOLOGY",
          summary: "No SO\u2082 plumes detected; CO\u2082 is an old static atmosphere.",
          detail: "Volcanic sulfur is absent. The CO + O\u2082 pair is created high in the sky by starlight breaking CO\u2082 apart.",
          highlightGases: ["SO2", "CO2"]
        },
        disequilibrium: {
          id: "disequilibrium",
          title: "Chemical Disequilibrium Audit",
          status: "danger",
          badge: "ANTI-BIOSIGNATURE (CO + O\u2082)",
          summary: "High CO + O\u2082 with no H\u2082O or CH\u2084 is a classic lifeless red flag!",
          detail: "Microbes eagerly consume CO for easy chemical energy. Seeing huge CO sitting untouched next to O\u2082 on a dry planet argues strongly against life.",
          highlightGases: ["CO", "O2", "CH4"]
        }
      },
      correctVerdict: "abiotic_false_positive",
      reasoningOptions: [
        {
          id: "r3_co2",
          verdict: "abiotic_false_positive",
          label: "Desiccated CO\u2082 photolysis creates CO + fake O\u2082 without water or methane.",
          isCorrect: true
        },
        {
          id: "r3_volc",
          verdict: "abiotic_false_positive",
          label: "Massive SO\u2082 volcanic clouds are creating methane.",
          isCorrect: false
        },
        {
          id: "r3_life",
          verdict: "certify_life",
          label: "O\u2082 and CO\u2082 together always mean alien forests are photosynthesizing.",
          isCorrect: false
        },
        {
          id: "r3_inc",
          verdict: "inconclusive",
          label: "Thick clouds completely block the CO\u2082 and CO bands.",
          isCorrect: false
        }
      ],
      debriefCorrect: "Masterful detective work! Spotting the CO anti-biosignature next to CO\u2082 and O\u2082 on a dry world proves UV starlight is splitting CO\u2082\u2014no life needed.",
      debriefWrong: "Watch that 4.7 \xB5m Carbon Monoxide (CO) peak! On a bone-dry world with CO\u2082 + CO + O\u2082 and no H\u2082O or CH\u2084, UV photolysis of CO\u2082 is faking the oxygen.",
      realWorldConnection: 'Astrobiologists specifically check for Carbon Monoxide (CO) as an "anti-biosignature" whenever they model oxygen-rich planets around K- and M-dwarf stars.'
    },
    {
      id: "case_4_thalassa",
      caseNumber: 4,
      planetName: "Thalassa-H2",
      starName: "Cygni-Calm (G4V)",
      starType: "Quiet Sun-like Star",
      starBadgeColor: "#38bdf8",
      spriteCol: 1,
      spriteRow: 1,
      subtitle: "Case 4 \u2022 HWO High-Res Observatory Unlock",
      briefing: "In JWST Standard mode, Thalassa-H2\u2019s mid-infrared spectrum looks noisy and blurry around 7\u201310 \xB5m. Activate your new HWO High-Res Filter and Band Zoom to separate Ozone (O\u2083) and Methane (CH\u2084)!",
      uvFluxPercent: 22,
      uvLabel: "Low / Calm (1.0\xD7 Solar)",
      uvStatus: "calm",
      contextCards: [
        { label: "Surface Temp", value: "292 K (Oceanic)", tone: "good" },
        { label: "Host Star", value: "Quiet G-Type", tone: "good" },
        { label: "Instrument", value: "HWO Ready!", tone: "good" },
        { label: "Volcanism", value: "Low / Earth-like", tone: "neutral" }
      ],
      abundances: {
        O2: 0.72,
        O3: 0.88,
        CH4: 0.82,
        H2O: 0.84,
        CO2: 0.38,
        CO: 0,
        SO2: 0
      },
      hazeLevel: 0.14,
      jwstNoisePpm: 24,
      hwoNoisePpm: 3.5,
      requiresHwo: true,
      zoomRangeUm: [6, 10.6],
      introConceptId: "hwo_upgrade",
      crossExam: {
        uv: {
          id: "uv",
          title: "UV Photolysis Audit",
          status: "clear",
          badge: "CALM SOLAR UV",
          summary: "Gentle G-star UV cannot build this O\u2082/O\u2083 layer abiotically.",
          detail: "Cygni-Calm has low flare activity and negligible CO, ruling out both water-splitting and CO\u2082-splitting false positives.",
          highlightGases: ["O2", "O3", "CO"]
        },
        volcanism: {
          id: "volcanism",
          title: "Volcanic Outgassing Audit",
          status: "clear",
          badge: "CLEAN SPECTRUM",
          summary: "No volcanic SO\u2082 detected even under HWO high resolution.",
          detail: "High-resolution mid-IR scans show clean baselines at 7.4 and 8.7 \xB5m\u2014ruling out heavy volcanic plumes.",
          highlightGases: ["SO2"]
        },
        disequilibrium: {
          id: "disequilibrium",
          title: "Chemical Disequilibrium Audit",
          status: "clear",
          badge: "HWO RESOLVED: O\u2083 + CH\u2084!",
          summary: "HWO separates crisp O\u2083 (9.6 \xB5m), CH\u2084 (7.7 \xB5m), and O\u2082 (0.76 \xB5m) peaks!",
          detail: "Once HWO reduces noise and sharpens the bands, Ozone (O\u2083, indicating abundant O\u2082) and Methane (CH\u2084) stand cleanly above error bars alongside ocean Water Vapor (H\u2082O)\u2014a high-confidence biosignature!",
          highlightGases: ["O3", "CH4", "O2", "H2O"]
        }
      },
      correctVerdict: "certify_life",
      reasoningOptions: [
        {
          id: "r4_hwo_life",
          verdict: "certify_life",
          label: "HWO High-Res separates clear O\u2082/O\u2083 + CH\u2084 disequilibrium under calm UV with no SO\u2082 or CO.",
          isCorrect: true
        },
        {
          id: "r4_volc",
          verdict: "abiotic_false_positive",
          label: "Strong volcanic SO\u2082 and CO prove the planet is lifeless.",
          isCorrect: false
        },
        {
          id: "r4_uv",
          verdict: "abiotic_false_positive",
          label: "Extreme Red Dwarf UV flares are faking the ozone peak.",
          isCorrect: false
        },
        {
          id: "r4_inc",
          verdict: "inconclusive",
          label: "Even with HWO High-Res, the O\u2083 and CH\u2084 peaks cannot be seen.",
          isCorrect: false
        }
      ],
      debriefCorrect: "Extraordinary ruling! By switching to the Habitable Worlds Observatory (HWO) high-res filter, you cut through the noise, separated O\u2083 and CH\u2084, ruled out UV and volcanism, and certified a high-confidence biosignature!",
      debriefWrong: "Switch on the HWO High-Res Filter and Zoom! Once sharpened, Thalassa-H2 clearly reveals O\u2082, O\u2083, CH\u2084, and H\u2082O under a quiet Sun-like star with no volcanic SO\u2082 or CO\u2014certifying a genuine biosignature.",
      realWorldConnection: "NASA\u2019s planned Habitable Worlds Observatory (HWO) aims to directly image and take high-resolution spectra of at least 25 habitable-zone Earth-like worlds around Sun-like stars!"
    },
    {
      id: "case_5_nyx",
      caseNumber: 5,
      planetName: "Nyx-Prime e",
      starName: "Vespera-M2 (M2V)",
      starType: "Moderately Active Red Dwarf",
      starBadgeColor: "#a78bfa",
      spriteCol: 2,
      spriteRow: 1,
      subtitle: "Final Hearing \u2022 High-Stakes Ambiguous World",
      briefing: "The galaxy is watching! Nyx-Prime e shows faint Oxygen and Water Vapor, borderline UV flares, and thick high-altitude violet haze. Combine UV Check, Volcanic Check, Disequilibrium Check, and HWO High-Res Zoom to make the final call.",
      uvFluxPercent: 56,
      uvLabel: "Borderline / Variable (4.8\xD7 Solar)",
      uvStatus: "moderate",
      contextCards: [
        { label: "Surface Temp", value: "276 K (Cool)", tone: "neutral" },
        { label: "Host Star", value: "Variable M2-Dwarf", tone: "warn" },
        { label: "Upper Haze", value: "Thick Photochemical Veil", tone: "warn" },
        { label: "Signal Noise", value: "Near Error-Bar Limit", tone: "warn" }
      ],
      abundances: {
        O2: 0.42,
        O3: 0.34,
        H2O: 0.48,
        CH4: 0.16,
        CO2: 0.44,
        SO2: 0.18,
        CO: 0.15
      },
      hazeLevel: 0.58,
      jwstNoisePpm: 26,
      hwoNoisePpm: 14,
      requiresHwo: true,
      zoomRangeUm: [6.5, 10.4],
      introConceptId: "inconclusive_science",
      crossExam: {
        uv: {
          id: "uv",
          title: "UV Photolysis Audit",
          status: "ambiguous",
          badge: "BORDERLINE UV",
          summary: "Variable M-Dwarf flares MIGHT create some abiotic O\u2082\u2014uncertain without longer star monitoring.",
          detail: "Vespera-M2 has occasional flares that sit right on the boundary between safe and photolysis-prone. More stellar UV monitoring is needed.",
          highlightGases: ["O2", "H2O"]
        },
        volcanism: {
          id: "volcanism",
          title: "Volcanic Outgassing Audit",
          status: "ambiguous",
          badge: "TRACE SO\u2082 UNCERTAIN",
          summary: "A tiny bump near 8.7 \xB5m is buried inside error bars\u2014cannot rule out mild volcanism.",
          detail: "High-altitude haze flattens lower-atmosphere volcanic clues, leaving trace SO\u2082 and CO statistically uncertain.",
          highlightGases: ["SO2", "CO"]
        },
        disequilibrium: {
          id: "disequilibrium",
          title: "Chemical Disequilibrium Audit",
          status: "ambiguous",
          badge: "CH\u2084 BELOW THRESHOLD",
          summary: "Thick haze mutes the 7.7 \xB5m CH\u2084 band\u2014signal stays inside error bars even with HWO!",
          detail: "Even after enabling HWO High-Res Zoom, the suspected Methane bump is too shallow relative to the error bars to confirm disequilibrium\u2014or rule out abiotic chemistry.",
          highlightGases: ["CH4", "O3", "O2"]
        }
      },
      correctVerdict: "inconclusive",
      reasoningOptions: [
        {
          id: "r5_inc",
          verdict: "inconclusive",
          label: "Thick haze & error bars obscure CH\u2084 and SO\u2082 under borderline UV\u2014order more observations!",
          isCorrect: true
        },
        {
          id: "r5_life",
          verdict: "certify_life",
          label: "Faint O\u2082 and H\u2082O are close enough to announce alien life right now.",
          isCorrect: false
        },
        {
          id: "r5_uv",
          verdict: "abiotic_false_positive",
          label: "Extreme UV and massive CO definitely prove the planet is 100% lifeless.",
          isCorrect: false
        },
        {
          id: "r5_volc",
          verdict: "abiotic_false_positive",
          label: "Towering lava plumes and giant SO\u2082 spikes prove heavy volcanism.",
          isCorrect: false
        }
      ],
      debriefCorrect: "True scientific greatness, Chief Justice! Even with HWO High-Res Zoom, thick atmospheric haze keeps CH\u2084 and trace SO\u2082 inside the error bars while UV flares remain borderline. Requesting more transit data prevents a premature headline and upholds real astrobiology standards!",
      debriefWrong: "Hold the press! On Nyx-Prime e, thick haze flattens the spectrum so CH\u2084 and trace SO\u2082 stay within the error bars, and UV flux is borderline. Neither life nor a definitive false positive is proven\u2014the rigorous ruling is Request More Data / Inconclusive.",
      realWorldConnection: "Real exoplanet announcements (like K2-18b or Venus phosphine debates) often spark intense scientific debate when signals sit near error bars\u2014and ordering follow-up observations is how science gets to the truth!"
    }
  ];

  // src/data/gases.ts
  var GAS_ORDER = ["O2", "O3", "CH4", "H2O", "CO2", "CO", "SO2"];
  var GAS_DEFINITIONS = {
    O2: {
      id: "O2",
      formula: "O\u2082",
      name: "Oxygen",
      color: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.32)",
      shortRole: "Potential biosignature \u2014 or UV fake!",
      plainDefinition: "Breathable oxygen gas. Plants and microbes make it on Earth, but harsh UV starlight can also create fake oxygen by splitting water or carbon dioxide.",
      bands: [
        { centerUm: 0.76, widthUm: 0.11, strength: 1, note: "O\u2082 A-band (0.76 \xB5m)" },
        { centerUm: 1.27, widthUm: 0.14, strength: 0.62, note: "O\u2082 NIR band (1.27 \xB5m)" }
      ]
    },
    O3: {
      id: "O3",
      formula: "O\u2083",
      name: "Ozone",
      color: "#818cf8",
      glow: "rgba(129, 140, 248, 0.30)",
      shortRole: "Photochemical proxy for Oxygen",
      plainDefinition: "A three-atom cousin of oxygen formed when starlight rearranges O\u2082 high in the air. Even small amounts of oxygen leave a bold ozone fingerprint at 9.6 \xB5m.",
      bands: [
        { centerUm: 9.6, widthUm: 0.32, strength: 1, note: "O\u2083 Hartley/Mid-IR (9.6 \xB5m)" }
      ]
    },
    CH4: {
      id: "CH4",
      formula: "CH\u2084",
      name: "Methane",
      color: "#34d399",
      glow: "rgba(52, 211, 153, 0.32)",
      shortRole: "Disequilibrium partner with O\u2082",
      plainDefinition: "A reactive gas made by microbes\u2014or by volcanoes and hot rocks. Oxygen destroys methane quickly, so seeing BOTH together means something is actively refilling them!",
      bands: [
        { centerUm: 2.32, widthUm: 0.18, strength: 0.62, note: "CH\u2084 band (2.3 \xB5m)" },
        { centerUm: 3.32, widthUm: 0.22, strength: 0.92, note: "CH\u2084 band (3.3 \xB5m)" },
        { centerUm: 7.7, widthUm: 0.36, strength: 1, note: "CH\u2084 mid-IR (7.7 \xB5m)" }
      ]
    },
    H2O: {
      id: "H2O",
      formula: "H\u2082O",
      name: "Water Vapor",
      color: "#22d3ee",
      glow: "rgba(34, 211, 238, 0.26)",
      shortRole: "Habitability clue \u2014 or UV fuel",
      plainDefinition: "Gaseous water in the air. Liquid water is great for life, but under extreme Red Dwarf UV flares, water vapor gets split apart into fake abiotic oxygen.",
      bands: [
        { centerUm: 1.4, widthUm: 0.16, strength: 0.78, note: "H\u2082O band (1.4 \xB5m)" },
        { centerUm: 1.88, widthUm: 0.18, strength: 0.72, note: "H\u2082O band (1.9 \xB5m)" },
        { centerUm: 6.25, widthUm: 0.42, strength: 0.95, note: "H\u2082O bend (6.3 \xB5m)" }
      ]
    },
    CO2: {
      id: "CO2",
      formula: "CO\u2082",
      name: "Carbon Dioxide",
      color: "#fbbf24",
      glow: "rgba(251, 191, 36, 0.28)",
      shortRole: "Greenhouse & volcanic gas",
      plainDefinition: "A common planetary gas released by volcanoes and rocky crusts. On very dry planets, UV light can split CO\u2082 into carbon monoxide (CO) and fake oxygen.",
      bands: [
        { centerUm: 4.3, widthUm: 0.26, strength: 1, note: "CO\u2082 strong peak (4.3 \xB5m)" },
        { centerUm: 2.75, widthUm: 0.18, strength: 0.52, note: "CO\u2082 band (2.8 \xB5m)" }
      ]
    },
    CO: {
      id: "CO",
      formula: "CO",
      name: "Carbon Monoxide",
      color: "#fb923c",
      glow: "rgba(251, 146, 60, 0.30)",
      shortRole: "Anti-biosignature / CO\u2082-splitting clue",
      plainDefinition: "A toxic gas that piles up when UV light splits CO\u2082 on dry, lifeless worlds. Microbes love eating CO for energy, so huge CO + O\u2082 without water is a false-positive red flag!",
      bands: [
        { centerUm: 4.68, widthUm: 0.22, strength: 1, note: "CO band (4.7 \xB5m)" },
        { centerUm: 2.38, widthUm: 0.15, strength: 0.48, note: "CO overtone (2.4 \xB5m)" }
      ]
    },
    SO2: {
      id: "SO2",
      formula: "SO\u2082",
      name: "Sulfur Dioxide",
      color: "#f43f5e",
      glow: "rgba(244, 63, 94, 0.30)",
      shortRole: "Active volcanism fingerprint",
      plainDefinition: "A pungent volcanic gas erupted from magma chambers. Strong SO\u2082 alongside CO\u2082 and CH\u2084 points to raging geological volcanoes rather than biology.",
      bands: [
        { centerUm: 7.35, widthUm: 0.28, strength: 0.85, note: "SO\u2082 plume (7.4 \xB5m)" },
        { centerUm: 8.65, widthUm: 0.3, strength: 1, note: "SO\u2082 mid-IR (8.7 \xB5m)" }
      ]
    }
  };

  // src/data/glossary.ts
  var GLOSSARY_ENTRIES = [
    {
      id: "transmission_spectrum",
      term: "Transmission Spectrum",
      category: "Spectroscopy",
      shortTag: "Light Barcode",
      plainDefinition: "When an exoplanet passes in front of its star, starlight shines through the planet\u2019s atmosphere. Different gases soak up specific colors (wavelengths) of light, leaving peaks in absorption that act like a chemical barcode.",
      realWorldNote: "Space telescopes like JWST measure these tiny dips\u2014often just a few dozen parts per million (ppm) of starlight!"
    },
    {
      id: "biosignature",
      term: "Biosignature",
      category: "Biosignatures",
      shortTag: "Evidence of Life",
      plainDefinition: "A gas, molecule, or pattern in a planet\u2019s atmosphere that strongly points to living organisms\u2014such as forests, ocean algae, or microbes\u2014actively changing the air.",
      realWorldNote: "Scientists never rely on one gas alone; they look for multiple matching clues and rule out non-living explanations first."
    },
    {
      id: "disequilibrium",
      term: "Chemical Disequilibrium",
      category: "Biosignatures",
      shortTag: "O\u2082 + CH\u2084 Together",
      plainDefinition: "When two gases that normally destroy each other (like Oxygen and Methane) are both present at the same time. Without life constantly refilling both gases, they would quickly react and vanish!",
      realWorldNote: "On Earth, photosynthetic life pumps out O\u2082 while microbes release CH\u2084\u2014keeping our atmosphere out of chemical balance."
    },
    {
      id: "abiotic_false_positive",
      term: "Abiotic False Positive",
      category: "False Positives",
      shortTag: "Fake Life Signal",
      plainDefinition: 'A non-living ("abiotic") natural process\u2014like harsh starlight or volcanoes\u2014that creates a gas we usually associate with life, fooling observers who don\u2019t check the full evidence.',
      realWorldNote: "Ruling out abiotic false positives is the #1 challenge in modern exoplanet astrobiology."
    },
    {
      id: "photolysis",
      term: "UV Photolysis",
      category: "False Positives",
      shortTag: "Starlight Splitting Air",
      plainDefinition: "High-energy ultraviolet (UV) starlight acts like tiny chemical scissors, snapping water vapor (H\u2082O) or carbon dioxide (CO\u2082) apart into pieces\u2014leaving behind fake oxygen (O\u2082) with zero life needed.",
      realWorldNote: "If water is split, light hydrogen atoms escape to space while heavy oxygen stays behind, building a thick fake-O\u2082 atmosphere!"
    },
    {
      id: "mdwarf_flares",
      term: "Red Dwarf (M-Dwarf) UV Flares",
      category: "False Positives",
      shortTag: "Stormy Small Stars",
      plainDefinition: "Small, dim red stars (M-dwarfs) are famous for violent ultraviolet flares. Because habitable-zone planets orbit very close to them, those flares can blast atmospheres and create huge amounts of abiotic O\u2082.",
      realWorldNote: "Famous systems like TRAPPIST-1 orbit M-dwarfs, so astronomers carefully measure stellar UV activity before claiming life."
    },
    {
      id: "volcanism",
      term: "Volcanic Outgassing",
      category: "False Positives",
      shortTag: "Geological Plumes",
      plainDefinition: "Active volcanoes release massive clouds of carbon dioxide (CO\u2082), sulfur dioxide (SO\u2082), and even non-living methane (CH\u2084) from deep inside a rocky planet\u2014no biology required.",
      realWorldNote: "JWST actually detected photochemical SO\u2082 on an exoplanet (WASP-39b), proving we can spot sulfur chemistry from light-years away."
    },
    {
      id: "co2_photolysis",
      term: "Desiccated CO\u2082 Photolysis",
      category: "False Positives",
      shortTag: "Dry-World Fake O\u2082",
      plainDefinition: "On a bone-dry planet with almost no water vapor, UV light splits CO\u2082 into Carbon Monoxide (CO) and Oxygen (O\u2082). Without water to help them recombine, both CO and fake O\u2082 build up together.",
      realWorldNote: 'Detecting strong CO alongside O\u2082 (an "anti-biosignature" pair) immediately tips off judges that oxygen is non-living.'
    },
    {
      id: "hwo_resolution",
      term: "HWO High-Resolution Filter",
      category: "Observatories",
      shortTag: "Next-Gen Telescope",
      plainDefinition: "The Habitable Worlds Observatory (HWO) is NASA\u2019s planned next-generation space telescope. Compared to JWST, HWO offers razor-sharp spectral resolution and lower noise, separating blended gas peaks like O\u2083, CH\u2084, and CO.",
      realWorldNote: "HWO is specifically designed to study Earth-sized worlds around Sun-like stars and search for true chemical disequilibrium."
    },
    {
      id: "photochemical_haze",
      term: "Atmospheric Haze & Error Bars",
      category: "Spectroscopy",
      shortTag: "Cloudy Uncertainty",
      plainDefinition: "Thick high-altitude clouds or haze block starlight from reaching lower air layers, muting spectral peaks. When a faint gas signal stays smaller than the measurement error bars, real scientists call it Inconclusive and collect more data.",
      realWorldNote: 'Saying "We need more data" is a hallmark of great science\u2014preventing false headlines about alien life!'
    }
  ];
  var CONCEPT_POPUPS = {
    intro_spectrum: {
      id: "intro_spectrum",
      glossaryIds: ["transmission_spectrum", "biosignature", "disequilibrium"],
      badge: "NEW CONCEPT \u2022 SPECTROSCOPY 101",
      title: "Welcome to the Astrobiology Court, Judge!",
      body: [
        "Your job is to inspect exoplanet atmospheres and decide whether a planet shows genuine evidence of life (a Biosignature) or a non-living trick (an Abiotic False Positive).",
        "On the bench is a Transmission Spectrum: when starlight passes through a planet\u2019s air, each gas absorbs specific wavelengths, creating tall peaks on our graph.",
        "Remember the golden rule of astrobiology: Oxygen (O\u2082) alone is NOT proof of life! Look for Chemical Disequilibrium\u2014like Oxygen (O\u2082) AND Methane (CH\u2084) coexisting\u2014and always cross-examine the star first."
      ],
      takeaway: "Plain-English Takeaway: Peaks on the graph are chemical fingerprints. Oxygen + Methane together under a calm star is a strong clue for life!",
      buttonLabel: "Open Tutorial Case"
    },
    uv_photolysis: {
      id: "uv_photolysis",
      glossaryIds: ["abiotic_false_positive", "photolysis", "mdwarf_flares"],
      badge: "NEW HAZARD \u2022 ABIOTIC FALSE POSITIVE",
      title: "Warning: Harsh UV Starlight Can Fake Oxygen!",
      body: [
        "This planet orbits an active Red Dwarf (M-Dwarf)\u2014a small star known for blasting nearby worlds with intense Ultraviolet (UV) flares.",
        "Through a process called UV Photolysis, high-energy UV light snaps water vapor molecules (H\u2082O) apart. Tiny hydrogen atoms float away into space, leaving tons of leftover Oxygen (O\u2082) behind\u2014with zero alien forests!"
      ],
      takeaway: "Plain-English Takeaway: Strong O\u2082 + H\u2082O under extreme UV flares (and NO Methane) is a classic fake-oxygen false positive.",
      buttonLabel: "Inspect Pyros-d"
    },
    volcanic_outgassing: {
      id: "volcanic_outgassing",
      glossaryIds: ["volcanism"],
      badge: "NEW MECHANIC \u2022 GEOLOGICAL EVIDENCE",
      title: "Not All Methane Comes From Living Microbes!",
      body: [
        "Methane (CH\u2084) can be produced by living organisms\u2014but active volcanoes and hot underground rocks also pump out methane alongside Carbon Dioxide (CO\u2082) and pungent Sulfur Dioxide (SO\u2082).",
        'Use the "Check Volcanic Outgassing" button on the Cross-Examination Desk to test whether a planet\u2019s gases come from fiery geology instead of biology.'
      ],
      takeaway: "Plain-English Takeaway: Methane + Sulfur Dioxide (SO\u2082) + CO\u2082 without Oxygen points to active volcanoes, not life.",
      buttonLabel: "Inspect Vulcanis-9c"
    },
    co2_photolysis: {
      id: "co2_photolysis",
      glossaryIds: ["co2_photolysis"],
      badge: "NEW CLUE \u2022 ANTI-BIOSIGNATURE",
      title: "Watch Out for Dry-World Carbon Monoxide (CO)!",
      body: [
        "Even without water vapor, UV starlight can still manufacture fake oxygen by splitting Carbon Dioxide (CO\u2082) into Oxygen (O\u2082) and Carbon Monoxide (CO).",
        'On a dry ("desiccated") world, CO piles up right next to O\u2082. Living microbes normally eat CO quickly, so seeing big CO + O\u2082 peaks together is an "anti-biosignature" warning!'
      ],
      takeaway: "Plain-English Takeaway: Strong CO\u2082 + CO + O\u2082 with no water vapor or methane means UV light is splitting CO\u2082 on a lifeless desert world.",
      buttonLabel: "Inspect Aridia-7b"
    },
    hwo_upgrade: {
      id: "hwo_upgrade",
      glossaryIds: ["hwo_resolution"],
      badge: "OBSERVATORY UPGRADE UNLOCKED!",
      title: "Habitable Worlds Observatory (HWO) Online!",
      body: [
        "In JWST Standard mode, noisy data and wider spectral bins can blur nearby gas peaks together\u2014making Ozone (O\u2083, a proxy for O\u2082) and Methane (CH\u2084) hard to tell apart.",
        'You have unlocked the HWO High-Resolution Filter! Click the "HWO High-Res" toggle above the spectrograph (and try "Band Zoom") to sharpen the spectrum and cut measurement noise.'
      ],
      takeaway: "Plain-English Takeaway: Real astronomers upgrade from JWST to next-gen telescopes like HWO to separate overlapping gas fingerprints with confidence.",
      buttonLabel: "Activate HWO Bench"
    },
    inconclusive_science: {
      id: "inconclusive_science",
      glossaryIds: ["photochemical_haze"],
      badge: "FINAL HEARING \u2022 SCIENTIFIC RIGOR",
      title: "High-Stakes Case: Know When Evidence Isn\u2019t Enough",
      body: [
        "Thick high-altitude haze can flatten spectral peaks, and noisy error bars can hide faint gases. Before certifying alien life\u2014or dismissing a world forever\u2014a great judge checks every forensic test AND HWO High-Res Zoom.",
        'If key gas signals remain buried inside measurement uncertainty, the bravest and most accurate ruling in science is: "Request More Data / Inconclusive"!'
      ],
      takeaway: "Plain-English Takeaway: Never guess when haze and error bars obscure the proof\u2014combine UV, Volcanism, and HWO Zoom to judge fairly.",
      buttonLabel: "Begin Final Hearing"
    }
  };

  // src/render/background.ts
  var CourtroomBackground = class {
    canvas;
    ctx;
    bgImage = new Image();
    bgReady = false;
    width = 1280;
    height = 720;
    time = 0;
    particles = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for background");
      this.ctx = ctx;
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/bg/courtroom_observatory.png";
      const colors = ["#38bdf8", "#34d399", "#fbbf24", "#818cf8"];
      for (let i = 0; i < 42; i++) {
        this.particles.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.1 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 6e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          alpha: 0.16 + Math.random() * 0.35,
          hue: colors[i % colors.length],
          phase: Math.random() * Math.PI * 2
        });
      }
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    update(dt) {
      this.time += dt;
      for (const p of this.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < -0.04) {
          p.y = 1.04;
          p.x = Math.random();
        }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
      }
    }
    render(isTitleScreen) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#070c17";
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady && this.bgImage.naturalWidth > 0) {
        const scale = Math.max(w / this.bgImage.naturalWidth, h / this.bgImage.naturalHeight) * 1.03;
        const drawW = this.bgImage.naturalWidth * scale;
        const drawH = this.bgImage.naturalHeight * scale;
        const dx = (w - drawW) * 0.5 + Math.sin(this.time * 0.18) * 6;
        const dy = (h - drawH) * 0.5 + Math.cos(this.time * 0.14) * 4;
        ctx.globalAlpha = isTitleScreen ? 0.72 : 0.34;
        ctx.drawImage(this.bgImage, dx, dy, drawW, drawH);
        ctx.globalAlpha = 1;
      }
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      if (isTitleScreen) {
        grad.addColorStop(0, "rgba(7, 14, 28, 0.25)");
        grad.addColorStop(1, "rgba(4, 8, 18, 0.84)");
      } else {
        grad.addColorStop(0, "rgba(8, 15, 30, 0.62)");
        grad.addColorStop(1, "rgba(4, 8, 16, 0.92)");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      if (isTitleScreen) {
        this.renderTitleSpectrumRibbon(ctx, w, h);
      }
      for (const p of this.particles) {
        const pulse = 0.55 + 0.45 * Math.sin(this.time * 1.8 + p.phase);
        ctx.beginPath();
        ctx.fillStyle = p.hue;
        ctx.globalAlpha = p.alpha * pulse * (isTitleScreen ? 1 : 0.65);
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    renderTitleSpectrumRibbon(ctx, w, h) {
      const baseY = h * 0.64;
      ctx.save();
      ctx.beginPath();
      const steps = 120;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = t * w;
        const peak1 = Math.exp(-Math.pow((t - 0.22) / 0.032, 2)) * 52;
        const peak2 = Math.exp(-Math.pow((t - 0.46) / 0.04, 2)) * 68;
        const peak3 = Math.exp(-Math.pow((t - 0.71) / 0.036, 2)) * 58;
        const peak4 = Math.exp(-Math.pow((t - 0.84) / 0.028, 2)) * 42;
        const wave = Math.sin(t * 16 + this.time * 1.4) * 5 + Math.cos(t * 28 - this.time * 0.9) * 3;
        const y = baseY - (peak1 + peak2 + peak3 + peak4) * (0.85 + 0.15 * Math.sin(this.time * 1.1 + t * 5)) + wave;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/render/spectrograph.ts
  var SpectrographRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 280;
    currentCase = null;
    activeGases = /* @__PURE__ */ new Set();
    flashGases = /* @__PURE__ */ new Set();
    flashTimer = 0;
    instrumentMode = "jwst";
    zoomed = false;
    scanProgress = 1;
    time = 0;
    hoverX = null;
    hoverY = null;
    cachedPoints = [];
    cacheKey = "";
    pad = { left: 52, right: 18, top: 30, bottom: 34 };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for spectrograph");
      this.ctx = ctx;
      const handlePointerMove = (ev) => {
        const rect = this.canvas.getBoundingClientRect();
        this.hoverX = ev.clientX - rect.left;
        this.hoverY = ev.clientY - rect.top;
      };
      const handlePointerLeave = () => {
        this.hoverX = null;
        this.hoverY = null;
      };
      this.canvas.addEventListener("pointermove", handlePointerMove);
      this.canvas.addEventListener("pointerdown", handlePointerMove);
      this.canvas.addEventListener("pointerleave", handlePointerLeave);
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(260, Math.floor(rect.width));
      this.height = Math.max(190, Math.floor(rect.height));
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setCase(c) {
      this.currentCase = c;
      this.cacheKey = "";
      this.scanProgress = 0;
    }
    setState(activeGases, mode, zoomed) {
      this.activeGases = new Set(activeGases);
      if (this.instrumentMode !== mode || this.zoomed !== zoomed) {
        this.instrumentMode = mode;
        this.zoomed = zoomed;
        this.cacheKey = "";
        this.scanProgress = 0.15;
      }
    }
    triggerScan(highlightGases = []) {
      this.scanProgress = 0;
      this.flashGases = new Set(highlightGases);
      this.flashTimer = 2.6;
    }
    setCursorNorm(norm) {
      if (norm === null) {
        this.hoverX = null;
        this.hoverY = null;
        return;
      }
      const clamped = Math.max(0, Math.min(1, norm));
      const { left, right, top, bottom } = this.pad;
      const plotW = Math.max(10, this.width - left - right);
      const plotH = Math.max(10, this.height - top - bottom);
      this.hoverX = left + clamped * plotW;
      this.hoverY = top + plotH * 0.45;
    }
    update(dt) {
      this.time += dt;
      if (this.scanProgress < 1) {
        this.scanProgress = Math.min(1, this.scanProgress + dt * 1.45);
      }
      if (this.flashTimer > 0) {
        this.flashTimer = Math.max(0, this.flashTimer - dt);
        if (this.flashTimer === 0) this.flashGases.clear();
      }
    }
    getRange() {
      if (this.zoomed && this.currentCase) {
        return this.currentCase.zoomRangeUm;
      }
      return [0.5, 11.2];
    }
    /** Piecewise-log mapping so optical O2 (0.76 um) and mid-IR (4–10 um) are both crisp */
    umToNorm(um, minUm, maxUm) {
      if (this.zoomed) {
        return (um - minUm) / Math.max(1e-3, maxUm - minUm);
      }
      const a = Math.log(minUm + 0.65);
      const b = Math.log(maxUm + 0.65);
      return (Math.log(Math.max(0.1, um) + 0.65) - a) / (b - a);
    }
    normToUm(norm, minUm, maxUm) {
      if (this.zoomed) {
        return minUm + norm * (maxUm - minUm);
      }
      const a = Math.log(minUm + 0.65);
      const b = Math.log(maxUm + 0.65);
      return Math.exp(a + norm * (b - a)) - 0.65;
    }
    seededNoise(seed) {
      const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return (x - Math.floor(x)) * 2 - 1;
    }
    buildPoints() {
      if (!this.currentCase) return [];
      const c = this.currentCase;
      const [minUm, maxUm] = this.getRange();
      const key = `${c.id}|${this.instrumentMode}|${this.zoomed}`;
      if (key === this.cacheKey && this.cachedPoints.length > 0) {
        return this.cachedPoints;
      }
      const isHwo = this.instrumentMode === "hwo";
      const numSamples = isHwo ? 148 : c.requiresHwo ? 54 : 88;
      const broaden = isHwo ? 0.85 : c.requiresHwo ? 2.45 : 1.18;
      const noiseAmp = isHwo ? c.hwoNoisePpm : c.jwstNoisePpm;
      const basePpm = 22 + c.hazeLevel * 28;
      const hazeScale = 1 - c.hazeLevel * 0.68;
      const pts = [];
      for (let i = 0; i < numSamples; i++) {
        const norm = i / (numSamples - 1);
        const um = this.normToUm(norm, minUm, maxUm);
        let signal = basePpm;
        for (const gasId of GAS_ORDER) {
          const abund = c.abundances[gasId] ?? 0;
          if (abund <= 0) continue;
          const def = GAS_DEFINITIONS[gasId];
          for (const band of def.bands) {
            const sigma = band.widthUm * broaden / 2.2;
            const d = (um - band.centerUm) / sigma;
            if (Math.abs(d) < 4.5) {
              const amp = 112 * abund * band.strength * hazeScale;
              signal += amp * Math.exp(-0.5 * d * d);
            }
          }
        }
        const n = this.seededNoise(i * 1.37 + c.caseNumber * 41.2 + (isHwo ? 7 : 3));
        const ppm = Math.max(8, signal + n * noiseAmp);
        const errPpm = isHwo ? c.hwoNoisePpm * 1.15 : c.jwstNoisePpm * 1.25;
        pts.push({ um, ppm, errPpm });
      }
      this.cachedPoints = pts;
      this.cacheKey = key;
      return pts;
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const { left, right, top, bottom } = this.pad;
      const plotW = Math.max(10, w - left - right);
      const plotH = Math.max(10, h - top - bottom);
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#091224");
      bg.addColorStop(1, "#060c18");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (!this.currentCase) return;
      const [minUm, maxUm] = this.getRange();
      const maxPpm = 165;
      const points = this.buildPoints();
      const xOf = (um) => left + this.umToNorm(um, minUm, maxUm) * plotW;
      const yOf = (ppm) => top + plotH - Math.min(maxPpm, Math.max(0, ppm)) / maxPpm * plotH;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = 1;
      ctx.font = '11px "Space Mono", monospace';
      ctx.fillStyle = "#8da2c0";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const ppm of [0, 40, 80, 120, 160]) {
        const y = yOf(ppm);
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + plotW, y);
        ctx.stroke();
        ctx.fillText(`${ppm}`, left - 8, y);
      }
      ctx.save();
      ctx.translate(14, top + plotH * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillText("ABSORPTION (ppm)", 0, 0);
      ctx.restore();
      const ticks = this.zoomed ? this.computeZoomTicks(minUm, maxUm) : [0.7, 1.4, 2.3, 3.3, 4.5, 6.3, 7.7, 9.6, 11];
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (const um of ticks) {
        if (um < minUm || um > maxUm) continue;
        const x = xOf(um);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.11)";
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + plotH);
        ctx.stroke();
        ctx.fillStyle = "#8da2c0";
        ctx.fillText(`${um.toFixed(1)}`, x, top + plotH + 6);
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillText("WAVELENGTH (\xB5m \u2014 Microns)", left + plotW * 0.5, h - 13);
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, plotW, plotH);
      ctx.clip();
      for (const gasId of GAS_ORDER) {
        const isSelected = this.activeGases.has(gasId);
        const isFlashing = this.flashGases.has(gasId) && this.flashTimer > 0;
        if (!isSelected && !isFlashing) continue;
        const def = GAS_DEFINITIONS[gasId];
        const pulse = isFlashing ? 0.55 + 0.45 * Math.sin(this.time * 10) : 1;
        for (const band of def.bands) {
          if (band.centerUm + band.widthUm < minUm || band.centerUm - band.widthUm > maxUm) continue;
          const x1 = xOf(Math.max(minUm, band.centerUm - band.widthUm * 0.72));
          const x2 = xOf(Math.min(maxUm, band.centerUm + band.widthUm * 0.72));
          const cx = xOf(band.centerUm);
          const bw = Math.max(8, x2 - x1);
          ctx.fillStyle = def.glow;
          ctx.globalAlpha = (isSelected ? 0.78 : 0.55) * pulse;
          ctx.fillRect(cx - bw * 0.5, top, bw, plotH);
          ctx.strokeStyle = def.color;
          ctx.globalAlpha = 0.92 * pulse;
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx, top + 19);
          ctx.lineTo(cx, top + plotH);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1 * pulse;
          ctx.font = 'bold 11px "Space Mono", monospace';
          const label = def.formula;
          const tw = ctx.measureText(label).width + 12;
          const pillX = Math.max(left + 2, Math.min(left + plotW - tw - 2, cx - tw * 0.5));
          ctx.fillStyle = "#071224";
          ctx.fillRect(pillX, top + 2, tw, 17);
          ctx.strokeStyle = def.color;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(pillX, top + 2, tw, 17);
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, pillX + tw * 0.5, top + 10.5);
        }
      }
      ctx.globalAlpha = 1;
      if (this.currentCase.hazeLevel > 0.35) {
        const hazeY = yOf(22 + this.currentCase.hazeLevel * 28);
        ctx.fillStyle = "rgba(167, 139, 250, 0.11)";
        ctx.fillRect(left, hazeY, plotW, top + plotH - hazeY);
        ctx.strokeStyle = "rgba(167, 139, 250, 0.45)";
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(left, hazeY);
        ctx.lineTo(left + plotW, hazeY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#c4b5fd";
        ctx.font = '10px "Space Mono", monospace';
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText("PHOTOCHEMICAL HAZE DECK (MUTES PEAKS)", left + 8, hazeY - 4);
      }
      const scanX = left + plotW * this.scanProgress;
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, plotW * this.scanProgress + 2, plotH);
      ctx.clip();
      const errStride = this.instrumentMode === "hwo" ? 3 : 2;
      ctx.strokeStyle = this.instrumentMode === "hwo" ? "rgba(52, 211, 153, 0.36)" : "rgba(148, 163, 184, 0.38)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < points.length; i += errStride) {
        const p = points[i];
        const x = xOf(p.um);
        const yTop = yOf(p.ppm + p.errPpm);
        const yBot = yOf(p.ppm - p.errPpm);
        ctx.beginPath();
        ctx.moveTo(x, yTop);
        ctx.lineTo(x, yBot);
        ctx.moveTo(x - 2.5, yTop);
        ctx.lineTo(x + 2.5, yTop);
        ctx.moveTo(x - 2.5, yBot);
        ctx.lineTo(x + 2.5, yBot);
        ctx.stroke();
      }
      const isHwo = this.instrumentMode === "hwo";
      const areaGrad = ctx.createLinearGradient(0, top, 0, top + plotH);
      if (isHwo) {
        areaGrad.addColorStop(0, "rgba(52, 211, 153, 0.34)");
        areaGrad.addColorStop(1, "rgba(56, 189, 248, 0.02)");
      } else {
        areaGrad.addColorStop(0, "rgba(56, 189, 248, 0.30)");
        areaGrad.addColorStop(1, "rgba(56, 189, 248, 0.02)");
      }
      ctx.beginPath();
      points.forEach((p, idx) => {
        const x = xOf(p.um);
        const y = yOf(p.ppm);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      if (points.length > 0) {
        ctx.lineTo(xOf(points[points.length - 1].um), top + plotH);
        ctx.lineTo(xOf(points[0].um), top + plotH);
        ctx.closePath();
        ctx.fillStyle = areaGrad;
        ctx.fill();
      }
      ctx.beginPath();
      points.forEach((p, idx) => {
        const x = xOf(p.um);
        const y = yOf(p.ppm);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = isHwo ? "#34d399" : "#38bdf8";
      ctx.lineWidth = isHwo ? 2.4 : 2.1;
      ctx.shadowColor = isHwo ? "#34d399" : "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = isHwo ? "#a7f3d0" : "#bae6fd";
      for (let i = 0; i < points.length; i += errStride) {
        const p = points[i];
        ctx.beginPath();
        ctx.arc(xOf(p.um), yOf(p.ppm), isHwo ? 2.1 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (this.scanProgress < 1) {
        const beamGrad = ctx.createLinearGradient(scanX - 28, 0, scanX + 4, 0);
        beamGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        beamGrad.addColorStop(1, "rgba(56, 189, 248, 0.55)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(scanX - 28, top, 32, plotH);
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(scanX, top);
        ctx.lineTo(scanX, top + plotH);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.lineWidth = 1;
      ctx.strokeRect(left, top, plotW, plotH);
      if (this.hoverX !== null && this.hoverY !== null && this.hoverX >= left && this.hoverX <= left + plotW && this.hoverY >= top && this.hoverY <= top + plotH) {
        const norm = (this.hoverX - left) / plotW;
        const hoverUm = this.normToUm(norm, minUm, maxUm);
        let nearest = points[0];
        let bestDist = Infinity;
        for (const p of points) {
          const dist = Math.abs(p.um - hoverUm);
          if (dist < bestDist) {
            bestDist = dist;
            nearest = p;
          }
        }
        if (nearest) {
          const nx = xOf(nearest.um);
          const ny = yOf(nearest.ppm);
          ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nx, top);
          ctx.lineTo(nx, top + plotH);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
          ctx.fill();
          const matches = [];
          for (const gid of GAS_ORDER) {
            const def = GAS_DEFINITIONS[gid];
            for (const b of def.bands) {
              if (Math.abs(b.centerUm - nearest.um) <= b.widthUm * 0.95) {
                matches.push(def.formula);
                break;
              }
            }
          }
          const tipLine1 = `${nearest.um.toFixed(2)} \xB5m  \u2022  ${Math.round(nearest.ppm)} \xB1 ${Math.round(nearest.errPpm)} ppm`;
          const tipLine2 = matches.length > 0 ? `Band zone: ${matches.join(", ")}` : "Baseline continuum";
          ctx.font = 'bold 11px "Space Mono", monospace';
          const boxW = Math.max(ctx.measureText(tipLine1).width, ctx.measureText(tipLine2).width) + 18;
          const boxH = 38;
          const bx = nx + 12 + boxW > left + plotW ? nx - boxW - 12 : nx + 12;
          const by = Math.max(top + 6, Math.min(top + plotH - boxH - 6, ny - 19));
          ctx.fillStyle = "rgba(8, 15, 29, 0.94)";
          ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
          ctx.lineWidth = 1;
          ctx.fillRect(bx, by, boxW, boxH);
          ctx.strokeRect(bx, by, boxW, boxH);
          ctx.fillStyle = "#f8fafc";
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(tipLine1, bx + 9, by + 6);
          ctx.fillStyle = matches.length > 0 ? "#34d399" : "#94a3b8";
          ctx.font = '10px "Space Mono", monospace';
          ctx.fillText(tipLine2, bx + 9, by + 22);
        }
      }
    }
    computeZoomTicks(minUm, maxUm) {
      const out = [];
      const step = (maxUm - minUm) / 5;
      for (let i = 0; i <= 5; i++) {
        out.push(Number((minUm + i * step).toFixed(1)));
      }
      return out;
    }
  };

  // src/ui/tutorial.ts
  function getTutorialStep(isTutorialCase, activeGases, completedExams) {
    if (!isTutorialCase) return null;
    const hasO2AndCh4 = activeGases.has("O2") && activeGases.has("CH4");
    if (!hasO2AndCh4) {
      return {
        step: 1,
        totalSteps: 4,
        title: "Step 1 of 4 \u2022 Match the Gas Barcodes",
        instruction: "Click both O\u2082 (Oxygen) and CH\u2084 (Methane) below the spectrograph to overlay their reference bands and see if they match Veridia-4b\u2019s tall peaks!",
        highlightSelector: "#gas-bar"
      };
    }
    if (!completedExams.has("uv")) {
      return {
        step: 2,
        totalSteps: 4,
        title: "Step 2 of 4 \u2022 Cross-Examine the Host Star",
        instruction: 'Great match! Remember: Oxygen alone can be faked by harsh UV starlight. Click "Check UV Photolysis" on the Evidence Desk to inspect the star.',
        highlightSelector: '[data-exam="uv"]'
      };
    }
    if (!completedExams.has("disequilibrium")) {
      return {
        step: 3,
        totalSteps: 4,
        title: "Step 3 of 4 \u2022 Test Chemical Disequilibrium",
        instruction: 'The star is calm! Now click "Check Chemical Disequilibrium" to test whether O\u2082 and CH\u2084 coexisting requires active life.',
        highlightSelector: '[data-exam="disequilibrium"]'
      };
    }
    return {
      step: 4,
      totalSteps: 4,
      title: "Step 4 of 4 \u2022 Deliver Your First Ruling",
      instruction: 'All clues point to life! Select "Certify Biosignature (Life)", choose the matching scientific reason, and click "SLAM GAVEL & RULE"!',
      highlightSelector: "#verdict-panel"
    };
  }

  // src/main.ts
  var SAVE_KEY = "spectrum_on_trial_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentCaseIndex: 0,
    reputation: 100,
    score: 0,
    hwoUnlocked: false,
    unlockedGlossaryIds: ["transmission_spectrum", "biosignature", "disequilibrium"],
    seenConceptIds: [],
    completedCases: []
  };
  var SpectrumOnTrialGame = class {
    audio = new CourtAudio();
    bg;
    spectrograph;
    planetCanvas;
    planetCtx;
    planetSheet = new Image();
    planetSheetReady = false;
    screen = "title";
    save = structuredClone(DEFAULT_SAVE);
    hasExistingSave = false;
    activeGases = /* @__PURE__ */ new Set();
    completedExams = /* @__PURE__ */ new Set();
    instrumentMode = "jwst";
    zoomed = false;
    selectedVerdict = null;
    selectedReasonId = null;
    modalOpen = false;
    paused = false;
    cursorNorm = null;
    lastTs = 0;
    simTime = 0;
    // DOM references
    elTitleOverlay = document.getElementById("title-overlay");
    elGameShell = document.getElementById("game-shell");
    elBtnStart = document.getElementById("btn-start");
    elBtnContinue = document.getElementById("btn-continue");
    elHdrCaseNum = document.getElementById("hdr-case-num");
    elHdrPlanetName = document.getElementById("hdr-planet-name");
    elHdrStarPill = document.getElementById("hdr-star-pill");
    elHdrRepVal = document.getElementById("hdr-rep-val");
    elHdrRepFill = document.getElementById("hdr-rep-fill");
    elHdrScoreVal = document.getElementById("hdr-score-val");
    elGlossaryCount = document.getElementById("glossary-count");
    elBtnMute = document.getElementById("btn-mute");
    elTutorialBanner = document.getElementById("tutorial-banner");
    elTutorialTitle = document.getElementById("tutorial-step-title");
    elTutorialText = document.getElementById("tutorial-step-text");
    elCaseSubtitle = document.getElementById("case-subtitle");
    elBtnJwst = document.getElementById("btn-mode-jwst");
    elBtnHwo = document.getElementById("btn-mode-hwo");
    elBtnZoom = document.getElementById("btn-zoom");
    elGasBar = document.getElementById("gas-bar");
    elGasHint = document.getElementById("gas-hint");
    elDossierStarName = document.getElementById("dossier-star-name");
    elCaseBriefing = document.getElementById("case-briefing");
    elUvLabel = document.getElementById("uv-label");
    elUvFill = document.getElementById("uv-fill");
    elContextGrid = document.getElementById("context-grid");
    elFindingsList = document.getElementById("findings-list");
    elReasonList = document.getElementById("reason-list");
    elGavelReadiness = document.getElementById("gavel-readiness");
    elBtnSlamGavel = document.getElementById("btn-slam-gavel");
    elModalBackdrop = document.getElementById("modal-backdrop");
    elModalCard = document.getElementById("modal-card");
    elGavelFx = document.getElementById("gavel-fx");
    constructor() {
      const bgCanvas = document.getElementById("bg-canvas");
      const specCanvas = document.getElementById("spectrum-canvas");
      this.planetCanvas = document.getElementById("planet-canvas");
      const pCtx = this.planetCanvas.getContext("2d");
      if (!pCtx) throw new Error("2D context unavailable for planet canvas");
      this.planetCtx = pCtx;
      this.bg = new CourtroomBackground(bgCanvas);
      this.spectrograph = new SpectrographRenderer(specCanvas);
      this.planetSheet.onload = () => {
        this.planetSheetReady = true;
        this.renderPlanetPreview();
      };
      this.planetSheet.src = "assets/sprites/planets_sheet_4x2.png";
      this.buildGasButtons();
      this.bindEvents();
      this.registerWindowHandle();
      void this.hydrateSave();
      window.addEventListener("resize", () => {
        this.bg.resize();
        if (this.screen === "playing") {
          this.spectrograph.resize();
        }
      });
      if (document.fonts?.ready) {
        void document.fonts.ready.then(() => {
          if (this.screen === "playing") {
            this.spectrograph.resize();
          }
        });
      }
      this.lastTs = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }
    getCurrentCase() {
      const idx = Math.max(0, Math.min(CASES.length - 1, this.save.currentCaseIndex));
      return CASES[idx];
    }
    async hydrateSave() {
      const loaded = await loadState(SAVE_KEY, null);
      if (loaded && typeof loaded === "object" && Number.isFinite(loaded.currentCaseIndex)) {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          currentCaseIndex: Math.max(0, Math.min(CASES.length - 1, Math.floor(loaded.currentCaseIndex))),
          reputation: Number.isFinite(loaded.reputation) ? Math.max(0, Math.min(100, loaded.reputation)) : 100,
          score: Number.isFinite(loaded.score) ? Math.max(0, loaded.score) : 0,
          unlockedGlossaryIds: Array.isArray(loaded.unlockedGlossaryIds) ? loaded.unlockedGlossaryIds : [...DEFAULT_SAVE.unlockedGlossaryIds],
          seenConceptIds: Array.isArray(loaded.seenConceptIds) ? loaded.seenConceptIds : [],
          completedCases: Array.isArray(loaded.completedCases) ? loaded.completedCases : []
        };
        if (this.save.currentCaseIndex > 0 || this.save.completedCases.length > 0) {
          this.hasExistingSave = true;
          this.elBtnContinue.classList.remove("hidden");
          this.elBtnContinue.textContent = `CONTINUE CASE ${this.save.currentCaseIndex}`;
        }
      }
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12e3 });
      this.syncAudioButton();
    }
    buildGasButtons() {
      this.elGasBar.innerHTML = "";
      for (const gasId of GAS_ORDER) {
        const def = GAS_DEFINITIONS[gasId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gas-btn";
        btn.dataset.gas = gasId;
        btn.style.setProperty("--gas-color", def.color);
        btn.style.setProperty("--gas-glow", def.glow);
        btn.innerHTML = `<span class="gas-dot"></span><span>${def.formula}</span><span class="gas-name">${def.name}</span>`;
        btn.addEventListener("click", () => this.toggleGas(gasId));
        this.elGasBar.appendChild(btn);
      }
    }
    bindEvents() {
      const startWithFresh = async () => {
        await this.audio.unlockAndStartBgm();
        this.audio.play("click");
        if (this.hasExistingSave) {
          this.save = structuredClone(DEFAULT_SAVE);
          await deleteState(SAVE_KEY);
        }
        this.enterCourtroom(0);
      };
      this.elBtnStart.addEventListener("click", () => void startWithFresh());
      this.elBtnContinue.addEventListener("click", async () => {
        await this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.enterCourtroom(this.save.currentCaseIndex);
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.play("click");
        this.openGlossaryModal();
      });
      this.elBtnMute.addEventListener("click", async () => {
        await this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncAudioButton();
      });
      document.getElementById("btn-reset").addEventListener("click", async () => {
        this.audio.play("click");
        this.save = structuredClone(DEFAULT_SAVE);
        await deleteState(SAVE_KEY);
        this.enterCourtroom(0);
      });
      document.getElementById("btn-clear-gases").addEventListener("click", () => {
        this.audio.play("gasOff");
        this.activeGases.clear();
        this.syncGasButtons();
        this.syncSpectrograph();
        this.elGasHint.textContent = "All gas overlays cleared. Toggle any gas above to compare its barcode against the spectrum.";
        this.updateTutorialUI();
      });
      this.elBtnJwst.addEventListener("click", () => {
        if (this.instrumentMode === "jwst") return;
        this.audio.play("click");
        this.instrumentMode = "jwst";
        this.zoomed = false;
        this.syncInstrumentUI();
        this.syncSpectrograph();
      });
      this.elBtnHwo.addEventListener("click", () => {
        if (!this.save.hwoUnlocked) {
          this.audio.play("error");
          this.elGasHint.textContent = "The Habitable Worlds Observatory (HWO) High-Res Filter unlocks in Case 4!";
          return;
        }
        if (this.instrumentMode === "hwo") return;
        this.audio.play("hwoUpgrade");
        this.instrumentMode = "hwo";
        this.syncInstrumentUI();
        this.syncSpectrograph();
      });
      this.elBtnZoom.addEventListener("click", () => {
        if (!this.save.hwoUnlocked) return;
        this.audio.play("scan");
        if (this.instrumentMode !== "hwo") {
          this.instrumentMode = "hwo";
        }
        this.zoomed = !this.zoomed;
        this.syncInstrumentUI();
        this.syncSpectrograph();
      });
      document.querySelectorAll(".exam-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const examId = btn.dataset.exam;
          this.runCrossExam(examId);
        });
      });
      document.querySelectorAll(".verdict-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.play("click");
          this.selectedVerdict = btn.dataset.verdict;
          this.syncVerdictUI();
        });
      });
      this.elBtnSlamGavel.addEventListener("click", () => this.submitVerdict());
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          void startWithFresh();
          return;
        }
        if (e.key === "Escape" && this.modalOpen) {
          this.closeModal();
          return;
        }
        if (this.screen !== "playing" || this.modalOpen) return;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          this.cursorNorm = Math.min(1, (this.cursorNorm ?? 0.25) + 0.06);
          this.spectrograph.setCursorNorm(this.cursorNorm);
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          this.cursorNorm = Math.max(0, (this.cursorNorm ?? 0.5) - 0.06);
          this.spectrograph.setCursorNorm(this.cursorNorm);
        } else if (e.key === " " || e.key === "Enter") {
          if (this.activeGases.size === 0) {
            this.toggleGas("O2");
          } else {
            this.spectrograph.triggerScan(Array.from(this.activeGases));
          }
        } else if (e.key >= "1" && e.key <= "7") {
          const idx = Number(e.key) - 1;
          if (GAS_ORDER[idx]) this.toggleGas(GAS_ORDER[idx]);
        }
      });
    }
    syncAudioButton() {
      this.elBtnMute.textContent = this.audio.isMuted() ? "Sound: OFF" : "Sound: ON";
    }
    enterCourtroom(caseIndex) {
      this.screen = "playing";
      this.elTitleOverlay.classList.add("hidden");
      this.elGameShell.classList.remove("hidden");
      this.loadCase(caseIndex);
      requestAnimationFrame(() => {
        this.spectrograph.resize();
        this.renderPlanetPreview();
      });
    }
    loadCase(index) {
      const safeIdx = Math.max(0, Math.min(CASES.length - 1, index));
      this.save.currentCaseIndex = safeIdx;
      const c = CASES[safeIdx];
      if (safeIdx >= 4 && !this.save.hwoUnlocked) {
        this.save.hwoUnlocked = true;
      }
      this.activeGases.clear();
      this.completedExams.clear();
      this.instrumentMode = "jwst";
      this.zoomed = false;
      this.selectedVerdict = null;
      this.selectedReasonId = null;
      this.elHdrCaseNum.textContent = c.isTutorial ? "TUTORIAL \u2022 CASE 0 / 5" : `CASE ${c.caseNumber} / 5`;
      this.elHdrPlanetName.textContent = c.planetName;
      this.elHdrStarPill.textContent = c.starType;
      this.elHdrStarPill.style.borderColor = c.starBadgeColor;
      this.elHdrStarPill.style.color = c.starBadgeColor;
      this.elCaseSubtitle.textContent = c.subtitle;
      this.elDossierStarName.textContent = c.starName;
      this.elCaseBriefing.textContent = c.briefing;
      this.elUvLabel.textContent = c.uvLabel;
      this.elUvFill.style.width = `${c.uvFluxPercent}%`;
      this.elUvFill.className = `uv-fill ${c.uvStatus}`;
      this.elContextGrid.innerHTML = "";
      for (const card of c.contextCards) {
        const div = document.createElement("div");
        div.className = `ctx-card tone-${card.tone ?? "neutral"}`;
        div.innerHTML = `<div class="ctx-label">${card.label}</div><div class="ctx-val">${card.value}</div>`;
        this.elContextGrid.appendChild(div);
      }
      document.querySelectorAll(".exam-btn").forEach((b) => {
        b.classList.remove("audited");
      });
      this.elFindingsList.innerHTML = '<div class="findings-empty">No forensic tests run yet. Click a cross-examination check above to audit the atmosphere.</div>';
      this.elReasonList.innerHTML = "";
      for (const opt of c.reasoningOptions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "reason-opt";
        btn.dataset.reason = opt.id;
        btn.textContent = opt.label;
        btn.addEventListener("click", () => {
          this.audio.play("click");
          this.selectedReasonId = opt.id;
          this.syncVerdictUI();
        });
        this.elReasonList.appendChild(btn);
      }
      this.elGasHint.textContent = "Tap any gas button above to overlay its light-absorption barcode on the graph.";
      this.spectrograph.setCase(c);
      this.syncGasButtons();
      this.syncInstrumentUI();
      this.syncSpectrograph();
      this.syncVerdictUI();
      this.syncMetricsUI();
      this.renderPlanetPreview();
      this.updateTutorialUI();
      void saveState(SAVE_KEY, this.save);
      if (c.introConceptId && !this.save.seenConceptIds.includes(c.introConceptId)) {
        this.triggerConceptPopup(c.introConceptId);
      }
    }
    toggleGas(gasId) {
      const def = GAS_DEFINITIONS[gasId];
      if (this.activeGases.has(gasId)) {
        this.activeGases.delete(gasId);
        this.audio.play("gasOff");
      } else {
        this.activeGases.add(gasId);
        this.audio.play("gasOn");
      }
      this.elGasHint.innerHTML = `<strong>${def.formula} (${def.name})</strong>: ${def.plainDefinition}`;
      this.syncGasButtons();
      this.syncSpectrograph();
      this.updateTutorialUI();
    }
    syncGasButtons() {
      document.querySelectorAll(".gas-btn").forEach((btn) => {
        const gid = btn.dataset.gas;
        btn.classList.toggle("active", this.activeGases.has(gid));
      });
    }
    syncInstrumentUI() {
      const unlocked = this.save.hwoUnlocked;
      this.elBtnJwst.classList.toggle("active", this.instrumentMode === "jwst");
      this.elBtnHwo.classList.toggle("locked", !unlocked);
      this.elBtnHwo.classList.toggle("hwo-active", unlocked && this.instrumentMode === "hwo");
      this.elBtnHwo.textContent = unlocked ? "HWO High-Res" : "HWO (Case 4)";
      if (unlocked) {
        this.elBtnZoom.classList.remove("hidden");
        this.elBtnZoom.classList.toggle("active", this.zoomed);
        this.elBtnZoom.textContent = this.zoomed ? "Band Zoom: ON" : "Band Zoom: OFF";
      } else {
        this.elBtnZoom.classList.add("hidden");
      }
    }
    syncSpectrograph() {
      this.spectrograph.setState(this.activeGases, this.instrumentMode, this.zoomed);
    }
    runCrossExam(examId) {
      const c = this.getCurrentCase();
      const finding = c.crossExam[examId];
      this.audio.play("scan");
      const alreadyDone = this.completedExams.has(examId);
      this.completedExams.add(examId);
      const btn = document.querySelector(`.exam-btn[data-exam="${examId}"]`);
      btn?.classList.add("audited");
      this.spectrograph.triggerScan(finding.highlightGases);
      if (!alreadyDone) {
        const empty = this.elFindingsList.querySelector(".findings-empty");
        empty?.remove();
        const card = document.createElement("div");
        card.className = `finding-card status-${finding.status}`;
        card.innerHTML = `
        <div class="finding-top">
          <span class="finding-name">${finding.title}</span>
          <span class="finding-badge">${finding.badge}</span>
        </div>
        <div class="finding-summary">${finding.summary}</div>
        <div class="finding-detail">${finding.detail}</div>
      `;
        this.elFindingsList.prepend(card);
      }
      this.updateTutorialUI();
    }
    syncVerdictUI() {
      document.querySelectorAll(".verdict-btn").forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.verdict === this.selectedVerdict);
      });
      document.querySelectorAll(".reason-opt").forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.reason === this.selectedReasonId);
      });
      const ready = Boolean(this.selectedVerdict && this.selectedReasonId);
      this.elBtnSlamGavel.disabled = !ready;
      if (!this.selectedVerdict) {
        this.elGavelReadiness.textContent = "Step 1: Choose your verdict above.";
      } else if (!this.selectedReasonId) {
        this.elGavelReadiness.textContent = "Step 2: Pick the scientific reason that backs your ruling.";
      } else {
        this.elGavelReadiness.textContent = "Court is ready. Slam the gavel to enter your ruling!";
      }
    }
    syncMetricsUI() {
      this.elHdrRepVal.textContent = `${this.save.reputation}%`;
      this.elHdrRepFill.style.width = `${this.save.reputation}%`;
      this.elHdrScoreVal.textContent = `${this.save.score}`;
      this.elGlossaryCount.textContent = `${this.save.unlockedGlossaryIds.length}/${GLOSSARY_ENTRIES.length}`;
    }
    updateTutorialUI() {
      const c = this.getCurrentCase();
      document.querySelectorAll(".tutorial-pulse").forEach((el) => el.classList.remove("tutorial-pulse"));
      const info = getTutorialStep(Boolean(c.isTutorial), this.activeGases, this.completedExams);
      if (!info) {
        this.elTutorialBanner.classList.add("hidden");
        return;
      }
      this.elTutorialBanner.classList.remove("hidden");
      this.elTutorialTitle.textContent = info.title;
      this.elTutorialText.textContent = info.instruction;
      const target = document.querySelector(info.highlightSelector);
      target?.classList.add("tutorial-pulse");
    }
    renderPlanetPreview() {
      const ctx = this.planetCtx;
      const w = this.planetCanvas.width;
      const h = this.planetCanvas.height;
      ctx.clearRect(0, 0, w, h);
      if (!this.planetSheetReady || this.planetSheet.naturalWidth === 0) return;
      const c = this.getCurrentCase();
      const cellSize = 512;
      const sx = c.spriteCol * cellSize + 118;
      const sy = c.spriteRow * cellSize + 236;
      const sw = 276;
      ctx.drawImage(this.planetSheet, sx, sy, sw, sw, 2, 2, w - 4, h - 4);
    }
    submitVerdict() {
      if (!this.selectedVerdict || !this.selectedReasonId) return;
      const c = this.getCurrentCase();
      const chosenReason = c.reasoningOptions.find((r) => r.id === this.selectedReasonId);
      const verdictMatch = this.selectedVerdict === c.correctVerdict;
      const reasonMatch = Boolean(chosenReason?.isCorrect && chosenReason.verdict === c.correctVerdict);
      const fullCorrect = verdictMatch && reasonMatch;
      this.audio.play("gavel");
      this.playGavelFx();
      let scoreEarned = 0;
      let repDelta = 0;
      if (fullCorrect) {
        const examBonus = this.completedExams.size * 50;
        const hwoBonus = c.requiresHwo && this.instrumentMode === "hwo" ? 100 : 0;
        scoreEarned = 250 + examBonus + hwoBonus;
        repDelta = 5;
        this.save.score += scoreEarned;
        this.save.reputation = Math.min(100, this.save.reputation + repDelta);
        this.audio.play("success");
      } else if (verdictMatch && !reasonMatch) {
        scoreEarned = 100;
        repDelta = -5;
        this.save.score += scoreEarned;
        this.save.reputation = Math.max(20, this.save.reputation + repDelta);
        this.audio.play("error");
      } else {
        repDelta = -15;
        this.save.reputation = Math.max(15, this.save.reputation + repDelta);
        this.audio.play("error");
      }
      const existingIdx = this.save.completedCases.findIndex((o) => o.caseId === c.id);
      const outcome = {
        caseId: c.id,
        verdict: this.selectedVerdict,
        correct: fullCorrect,
        scoreEarned
      };
      if (existingIdx >= 0) this.save.completedCases[existingIdx] = outcome;
      else this.save.completedCases.push(outcome);
      this.syncMetricsUI();
      void saveState(SAVE_KEY, this.save);
      setTimeout(() => {
        this.openDebriefModal(c, fullCorrect, verdictMatch, scoreEarned, repDelta);
      }, 340);
    }
    playGavelFx() {
      this.elGavelFx.classList.remove("hidden");
      setTimeout(() => {
        this.elGavelFx.classList.add("hidden");
      }, 560);
    }
    triggerConceptPopup(conceptId) {
      const popup = CONCEPT_POPUPS[conceptId];
      if (!popup) return;
      if (!this.save.seenConceptIds.includes(conceptId)) {
        this.save.seenConceptIds.push(conceptId);
      }
      for (const gid of popup.glossaryIds) {
        if (!this.save.unlockedGlossaryIds.includes(gid)) {
          this.save.unlockedGlossaryIds.push(gid);
        }
      }
      this.syncMetricsUI();
      void saveState(SAVE_KEY, this.save);
      this.audio.play(conceptId === "hwo_upgrade" ? "hwoUpgrade" : "popup");
      const bodyHtml = popup.body.map((p) => `<p class="modal-p">${p}</p>`).join("");
      this.openModal(`
      <div class="modal-badge">${popup.badge}</div>
      <h2 class="modal-title">${popup.title}</h2>
      ${bodyHtml}
      <div class="takeaway-box">${popup.takeaway}</div>
      <div class="modal-footer">
        <button id="modal-primary-btn" class="btn btn-primary" type="button">${popup.buttonLabel}</button>
      </div>
    `);
      document.getElementById("modal-primary-btn").addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
    }
    openDebriefModal(c, fullCorrect, verdictMatch, scoreEarned, repDelta) {
      const isLastCase = this.save.currentCaseIndex >= CASES.length - 1;
      const headline = fullCorrect ? "RULING UPHELD \u2014 SOUND SCIENCE!" : verdictMatch ? "RIGHT VERDICT \u2014 CHECK YOUR REASONING!" : "RULING OVERRULED BY PEER REVIEW!";
      const deltaText = fullCorrect ? `+${scoreEarned} PTS  \u2022  CONFIDENCE ${repDelta >= 0 ? "+" : ""}${repDelta}%` : `${scoreEarned > 0 ? `+${scoreEarned} PTS \u2022 ` : ""}CONFIDENCE ${repDelta}%`;
      const debriefCopy = fullCorrect ? c.debriefCorrect : verdictMatch ? `You picked the right verdict, but double-check the scientific explanation! ${c.debriefCorrect}` : c.debriefWrong;
      const nextLabel = isLastCase ? "VIEW FINAL COURT RECORD" : `NEXT CASE (${c.caseNumber + 1} / 5)`;
      this.openModal(`
      <div class="debrief-head">
        <img src="assets/sprites/gavel_emblem.png" alt="Court Seal" class="debrief-emblem" />
        <div>
          <div class="modal-badge">${c.planetName.toUpperCase()} \u2022 BENCH DEBRIEF</div>
          <h2 class="modal-title" style="margin-bottom:4px;">${headline}</h2>
          <div class="debrief-delta ${fullCorrect ? "" : "wrong"}">${deltaText}</div>
        </div>
      </div>
      <p class="modal-p">${debriefCopy}</p>
      <div class="realworld-box">
        <strong>Real-World Astrobiology:</strong> ${c.realWorldConnection}
      </div>
      <div class="modal-footer">
        ${!fullCorrect ? '<button id="btn-retry-case" class="btn btn-secondary" type="button">Retry This Case</button>' : ""}
        <button id="btn-next-case" class="btn btn-primary" type="button">${nextLabel}</button>
      </div>
    `);
      document.getElementById("btn-retry-case")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
        this.loadCase(this.save.currentCaseIndex);
      });
      document.getElementById("btn-next-case").addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
        if (isLastCase) {
          this.openCampaignSummary();
        } else {
          this.loadCase(this.save.currentCaseIndex + 1);
        }
      });
    }
    openCampaignSummary() {
      this.screen = "summary";
      const passed = this.save.completedCases.filter((o) => o.correct).length;
      const rank = passed >= 6 ? "Chief Justice of Astrobiology" : passed >= 4 ? "Senior Exoplanet Auditor" : "Junior Spectral Magistrate";
      this.openModal(`
      <div class="debrief-head">
        <img src="assets/sprites/gavel_emblem.png" alt="Court Seal" class="debrief-emblem" />
        <div>
          <div class="modal-badge">SESSION COMPLETE \u2022 FINAL DOCKET</div>
          <h2 class="modal-title" style="margin-bottom:4px;">${rank}</h2>
          <div class="debrief-delta">${passed} / ${CASES.length} Cases Mastered  \u2022  ${this.save.score} PTS  \u2022  ${this.save.reputation}% Confidence</div>
        </div>
      </div>
      <p class="modal-p">
        You have audited six exoplanet atmospheres\u2014separating true O\u2082 + CH\u2084 chemical disequilibrium from Red Dwarf UV photolysis, volcanic SO\u2082 plumes, dry-world CO\u2082 splitting, and hazy inconclusive signals!
      </p>
      <div class="takeaway-box">
        <strong>Core Lesson Mastered:</strong> Oxygen alone is never proof of life. Real astrobiologists pair space-telescope spectra (JWST &amp; HWO) with starlight, geology, and disequilibrium checks before making history.
      </div>
      <div class="modal-footer">
        <button id="btn-review-glossary" class="btn btn-secondary" type="button">Open Astro-Glossary</button>
        <button id="btn-play-again" class="btn btn-primary" type="button">Start New Trial</button>
      </div>
    `);
      document.getElementById("btn-review-glossary").addEventListener("click", () => {
        this.audio.play("click");
        this.openGlossaryModal();
      });
      document.getElementById("btn-play-again").addEventListener("click", async () => {
        this.audio.play("click");
        this.closeModal();
        this.save = structuredClone(DEFAULT_SAVE);
        await deleteState(SAVE_KEY);
        this.screen = "playing";
        this.loadCase(0);
      });
    }
    openGlossaryModal() {
      const itemsHtml = GLOSSARY_ENTRIES.map((entry) => {
        const unlocked = this.save.unlockedGlossaryIds.includes(entry.id);
        if (!unlocked) {
          return `
          <div class="glossary-item locked">
            <div class="glossary-top">
              <span class="glossary-term">${entry.term}</span>
              <span class="glossary-tag">LOCKED</span>
            </div>
            <div class="glossary-def">Unlocks automatically when you reach this concept in an upcoming case.</div>
          </div>
        `;
        }
        return `
        <div class="glossary-item">
          <div class="glossary-top">
            <span class="glossary-term">${entry.term}</span>
            <span class="glossary-tag">${entry.shortTag}</span>
          </div>
          <div class="glossary-def">${entry.plainDefinition}</div>
          <div class="glossary-real">Real-world link: ${entry.realWorldNote}</div>
        </div>
      `;
      }).join("");
      this.openModal(`
      <div class="modal-badge">ASTRO-GLOSSARY \u2022 PLAIN-ENGLISH REFERENCE</div>
      <h2 class="modal-title">Courtroom Science Dictionary (${this.save.unlockedGlossaryIds.length}/${GLOSSARY_ENTRIES.length})</h2>
      <div class="glossary-list">${itemsHtml}</div>
      <div class="modal-footer">
        <button id="btn-close-glossary" class="btn btn-primary" type="button">Back to Bench</button>
      </div>
    `);
      document.getElementById("btn-close-glossary").addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
    }
    openModal(html) {
      this.elModalCard.innerHTML = html;
      this.elModalBackdrop.classList.remove("hidden");
      this.modalOpen = true;
    }
    closeModal() {
      this.elModalBackdrop.classList.add("hidden");
      this.modalOpen = false;
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.simTime += clampedDt;
      this.bg.update(clampedDt);
      this.bg.render(this.screen === "title");
      if (this.screen === "playing") {
        this.spectrograph.update(clampedDt);
        this.spectrograph.render();
      }
    }
    loop(ts) {
      const dt = (ts - this.lastTs) / 1e3;
      this.lastTs = ts;
      this.step(dt);
      requestAnimationFrame((next) => this.loop(next));
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const c = self.getCurrentCase();
          const tut = getTutorialStep(Boolean(c.isTutorial), self.activeGases, self.completedExams);
          return {
            screen: self.screen,
            score: self.save.score,
            reputation: self.save.reputation,
            lives: Math.max(1, Math.ceil(self.save.reputation / 25)),
            caseIndex: self.save.currentCaseIndex,
            caseId: c.id,
            instrumentMode: self.instrumentMode,
            hwoUnlocked: self.save.hwoUnlocked,
            tutorialStep: tut ? tut.step : 0,
            activeGases: Array.from(self.activeGases),
            completedExams: Array.from(self.completedExams),
            selectedVerdict: self.selectedVerdict,
            selectedReasonId: self.selectedReasonId,
            player: { x: Math.round((self.cursorNorm ?? 0) * 1e3), y: self.activeGases.size }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        jumpToCase(index) {
          if (self.screen === "title") {
            self.enterCourtroom(index);
          } else {
            self.closeModal();
            self.loadCase(index);
          }
        }
      };
    }
  };
  new SpectrumOnTrialGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9jYXNlcy50cyIsICIuLi9zcmMvZGF0YS9nYXNlcy50cyIsICIuLi9zcmMvZGF0YS9nbG9zc2FyeS50cyIsICIuLi9zcmMvcmVuZGVyL2JhY2tncm91bmQudHMiLCAiLi4vc3JjL3JlbmRlci9zcGVjdHJvZ3JhcGgudHMiLCAiLi4vc3JjL3VpL3R1dG9yaWFsLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdnYXNPbidcbiAgfCAnZ2FzT2ZmJ1xuICB8ICdzY2FuJ1xuICB8ICdwb3B1cCdcbiAgfCAnZ2F2ZWwnXG4gIHwgJ3N1Y2Nlc3MnXG4gIHwgJ2Vycm9yJ1xuICB8ICdod29VcGdyYWRlJztcblxuZXhwb3J0IGNsYXNzIENvdXJ0QXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3NwZWN0cnVtX29uX3RyaWFsX211dGVkJyxcbiAgfSk7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLm1hbmFnZXJcbiAgICAgICAgLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vY291cnRyb29tX2JnbS5tcDMnIH0pXG4gICAgICAgIC50aGVuKChyZXMpID0+IHtcbiAgICAgICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgICAgIH0pO1xuICAgIH1cbiAgICBhd2FpdCB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIHN3aXRjaCAobmFtZSkge1xuICAgICAgY2FzZSAnY2xpY2snOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDY0MCwgNDgwLCAwLjA1NSwgJ3RyaWFuZ2xlJywgMC4xNiwgbm93KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdnYXNPbic6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNTIwLCA3ODAsIDAuMDksICdzaW5lJywgMC4xOCwgbm93KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAxMDQwLCAxMTgwLCAwLjA4LCAndHJpYW5nbGUnLCAwLjA4LCBub3cgKyAwLjAyKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdnYXNPZmYnOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDU2MCwgMzQwLCAwLjA4LCAnc2luZScsIDAuMTQsIG5vdyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc2Nhbic6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgMjIwLCA2NjAsIDAuMjgsICdzaW5lJywgMC4xNCwgbm93KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAzMzAsIDg4MCwgMC4yOCwgJ3RyaWFuZ2xlJywgMC4wOSwgbm93ICsgMC4wNCk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgODgwLCAxMTIwLCAwLjE0LCAnc2luZScsIDAuMTEsIG5vdyArIDAuMjYpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3BvcHVwJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCA1MjMuMjUsIDUyMy4yNSwgMC4xMiwgJ3NpbmUnLCAwLjE1LCBub3cpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDY1OS4yNSwgNjU5LjI1LCAwLjE0LCAnc2luZScsIDAuMTUsIG5vdyArIDAuMDcpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDc4My45OSwgNzgzLjk5LCAwLjIyLCAndHJpYW5nbGUnLCAwLjE0LCBub3cgKyAwLjE0KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdod29VcGdyYWRlJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAzOTIuMCwgNTIzLjI1LCAwLjE1LCAndHJpYW5nbGUnLCAwLjE2LCBub3cpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDUyMy4yNSwgNzgzLjk5LCAwLjE4LCAnc2luZScsIDAuMTgsIG5vdyArIDAuMSk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNzgzLjk5LCAxMDQ2LjUsIDAuMzQsICdzaW5lJywgMC4xOCwgbm93ICsgMC4yMik7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnZ2F2ZWwnOlxuICAgICAgICAvLyBDcmlzcCB3b29kZW4gaW1wYWN0IHRodWQgKyBicmFzcyBjb3VydHJvb20gcmVzb25hbmNlXG4gICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgMTY1LCA1MiwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4zNiwgbm93KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAxMjAsIDQ0LCAwLjI0LCAndHJpYW5nbGUnLCAwLjMyLCBub3cpO1xuICAgICAgICB0aGlzLm5vaXNlQnVyc3QoY3R4LCBvdXQsIDAuMDksIDkwMCwgMC4zMiwgbm93KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCA4ODAsIDg0MCwgMC4yMiwgJ3NpbmUnLCAwLjA4LCBub3cgKyAwLjAyKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzdWNjZXNzJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCA1MjMuMjUsIDUyMy4yNSwgMC4xNCwgJ3RyaWFuZ2xlJywgMC4xOCwgbm93ICsgMC4wNik7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNjU5LjI1LCA2NTkuMjUsIDAuMTQsICd0cmlhbmdsZScsIDAuMTgsIG5vdyArIDAuMTcpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDc4My45OSwgNzgzLjk5LCAwLjE2LCAndHJpYW5nbGUnLCAwLjE4LCBub3cgKyAwLjI4KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAxMDQ2LjUsIDEwNDYuNSwgMC4zNiwgJ3NpbmUnLCAwLjIsIG5vdyArIDAuMzkpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Vycm9yJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAyODAsIDIxMCwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4xNCwgbm93ICsgMC4wNSk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgMjEwLCAxNTUsIDAuMjgsICdzYXd0b290aCcsIDAuMTYsIG5vdyArIDAuMik7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdG9uZShcbiAgICBjdHg6IEF1ZGlvQ29udGV4dCxcbiAgICBvdXQ6IEdhaW5Ob2RlLFxuICAgIGYwOiBudW1iZXIsXG4gICAgZjE6IG51bWJlcixcbiAgICBkdXI6IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSxcbiAgICB2b2w6IG51bWJlcixcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmMCwgc3RhcnRUaW1lKTtcbiAgICBpZiAoZjEgIT09IGYwKSB7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoMjAsIGYxKSwgc3RhcnRUaW1lICsgZHVyKTtcbiAgICB9XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lKTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodm9sLCBzdGFydFRpbWUgKyBNYXRoLm1pbigwLjAxMiwgZHVyICogMC4yKSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUgKyBkdXIpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChzdGFydFRpbWUpO1xuICAgIG9zYy5zdG9wKHN0YXJ0VGltZSArIGR1ciArIDAuMDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBub2lzZUJ1cnN0KFxuICAgIGN0eDogQXVkaW9Db250ZXh0LFxuICAgIG91dDogR2Fpbk5vZGUsXG4gICAgZHVyOiBudW1iZXIsXG4gICAgY3V0b2ZmSHo6IG51bWJlcixcbiAgICB2b2w6IG51bWJlcixcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2FtcGxlQ291bnQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyKSk7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBzYW1wbGVDb3VudCwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVDb3VudDsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgoLWkgLyBzYW1wbGVDb3VudCkgKiA0LjUpO1xuICAgIH1cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShjdXRvZmZIeiwgc3RhcnRUaW1lKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBzdGFydFRpbWUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lICsgZHVyKTtcbiAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIHNyYy5zdGFydChzdGFydFRpbWUpO1xuICAgIHNyYy5zdG9wKHN0YXJ0VGltZSArIGR1ciArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2FzZURlZmluaXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDQVNFUzogQ2FzZURlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAnY2FzZV8wX3ZlcmlkaWEnLFxuICAgIGNhc2VOdW1iZXI6IDAsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBwbGFuZXROYW1lOiAnVmVyaWRpYS00YicsXG4gICAgc3Rhck5hbWU6ICdTb2xpcy1NaW5vciAoRzJWKScsXG4gICAgc3RhclR5cGU6ICdDYWxtIFN1bi1saWtlIFN0YXInLFxuICAgIHN0YXJCYWRnZUNvbG9yOiAnIzM0ZDM5OScsXG4gICAgc3ByaXRlQ29sOiAwLFxuICAgIHNwcml0ZVJvdzogMCxcbiAgICBzdWJ0aXRsZTogJ1R1dG9yaWFsIEhlYXJpbmcgXHUyMDIyIFRlbXBlcmF0ZSBPY2VhbiBXb3JsZCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnSW5pdGlhbCBzcGFjZS10ZWxlc2NvcGUgc2NhbnMgZmxhZ2dlZCBPeHlnZW4gb24gVmVyaWRpYS00Yi4gRm9sbG93IHRoZSBiZW5jaCBndWlkZSB0byB2ZXJpZnkgdGhlIGdhc2VzLCBjaGVjayB0aGUgaG9zdCBzdGFyXHUyMDE5cyBVViBsaWdodCwgYW5kIHRlc3QgZm9yIGNoZW1pY2FsIGRpc2VxdWlsaWJyaXVtLicsXG4gICAgdXZGbHV4UGVyY2VudDogMTgsXG4gICAgdXZMYWJlbDogJ0xvdyAvIENhbG0gKDAuOVx1MDBENyBTb2xhciknLFxuICAgIHV2U3RhdHVzOiAnY2FsbScsXG4gICAgY29udGV4dENhcmRzOiBbXG4gICAgICB7IGxhYmVsOiAnU3VyZmFjZSBUZW1wJywgdmFsdWU6ICcyODggSyAoMTUgXHUwMEIwQyknLCB0b25lOiAnZ29vZCcgfSxcbiAgICAgIHsgbGFiZWw6ICdIb3N0IFN0YXInLCB2YWx1ZTogJ0NhbG0gRy1UeXBlJywgdG9uZTogJ2dvb2QnIH0sXG4gICAgICB7IGxhYmVsOiAnVm9sY2FuaXNtJywgdmFsdWU6ICdNaWxkIC8gRWFydGgtbGlrZScsIHRvbmU6ICduZXV0cmFsJyB9LFxuICAgICAgeyBsYWJlbDogJ1NreSBDbGFyaXR5JywgdmFsdWU6ICdDbGVhciBTa2llcycsIHRvbmU6ICdnb29kJyB9LFxuICAgIF0sXG4gICAgYWJ1bmRhbmNlczoge1xuICAgICAgTzI6IDAuOTIsXG4gICAgICBPMzogMC42NSxcbiAgICAgIENINDogMC44NSxcbiAgICAgIEgyTzogMC43OCxcbiAgICAgIENPMjogMC4zNSxcbiAgICB9LFxuICAgIGhhemVMZXZlbDogMC4wNCxcbiAgICBqd3N0Tm9pc2VQcG06IDUsXG4gICAgaHdvTm9pc2VQcG06IDIsXG4gICAgcmVxdWlyZXNId286IGZhbHNlLFxuICAgIHpvb21SYW5nZVVtOiBbMC41LCAxMS41XSxcbiAgICBjcm9zc0V4YW06IHtcbiAgICAgIHV2OiB7XG4gICAgICAgIGlkOiAndXYnLFxuICAgICAgICB0aXRsZTogJ1VWIFBob3RvbHlzaXMgQXVkaXQnLFxuICAgICAgICBzdGF0dXM6ICdjbGVhcicsXG4gICAgICAgIGJhZGdlOiAnTE9XIFVWIFJJU0snLFxuICAgICAgICBzdW1tYXJ5OiAnQ2FsbSBTdW4tbGlrZSBzdGFybGlnaHQgXHUyMDE0IE5PVCBzdHJvbmcgZW5vdWdoIHRvIGZha2UgdGhpcyBtdWNoIE94eWdlbi4nLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ1NvbGlzLU1pbm9yIGVtaXRzIHN0ZWFkeSwgZ2VudGxlIFVWIGZsdXguIFBob3RvbHlzaXMgYWxvbmUgY2Fubm90IGJ1aWxkIGEgdGhpY2sgT1x1MjA4MiBsYXllciBoZXJlIHdoaWxlIHdhdGVyIHN0YXlzIHNhZmVseSBuZWFyIHRoZSB3YXJtIG9jZWFuIHN1cmZhY2UuJyxcbiAgICAgICAgaGlnaGxpZ2h0R2FzZXM6IFsnTzInLCAnSDJPJ10sXG4gICAgICB9LFxuICAgICAgdm9sY2FuaXNtOiB7XG4gICAgICAgIGlkOiAndm9sY2FuaXNtJyxcbiAgICAgICAgdGl0bGU6ICdWb2xjYW5pYyBPdXRnYXNzaW5nIEF1ZGl0JyxcbiAgICAgICAgc3RhdHVzOiAnY2xlYXInLFxuICAgICAgICBiYWRnZTogJ05PIFNVTEZVUiBQTFVNRVMnLFxuICAgICAgICBzdW1tYXJ5OiAnTm8gU09cdTIwODIgc3Bpa2UgZGV0ZWN0ZWQ7IG1ldGhhbmUgaXMgTk9UIGNvbWluZyBmcm9tIGV4dHJlbWUgbWVnYS12b2xjYW5vZXMuJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdWb2xjYW5pYyBzdWxmdXIgZGlveGlkZSAoU09cdTIwODIpIGlzIGFic2VudCBhbmQgQ09cdTIwODIgaXMgbW9kZXJhdGUuIEdlb2xvZ3kgYWxvbmUgY2Fubm90IGV4cGxhaW4gdGhpcyBtdWNoIE1ldGhhbmUgYWxvbmdzaWRlIE94eWdlbi4nLFxuICAgICAgICBoaWdobGlnaHRHYXNlczogWydTTzInLCAnQ08yJ10sXG4gICAgICB9LFxuICAgICAgZGlzZXF1aWxpYnJpdW06IHtcbiAgICAgICAgaWQ6ICdkaXNlcXVpbGlicml1bScsXG4gICAgICAgIHRpdGxlOiAnQ2hlbWljYWwgRGlzZXF1aWxpYnJpdW0gQXVkaXQnLFxuICAgICAgICBzdGF0dXM6ICdjbGVhcicsXG4gICAgICAgIGJhZGdlOiAnRElTRVFVSUxJQlJJVU0gQ09ORklSTUVEIScsXG4gICAgICAgIHN1bW1hcnk6ICdTdHJvbmcgT1x1MjA4MiArIENIXHUyMDg0IGNvZXhpc3RpbmchIFNvbWV0aGluZyBsaXZpbmcgbXVzdCBiZSByZWZpbGxpbmcgYm90aCBnYXNlcy4nLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ094eWdlbiBkZXN0cm95cyBNZXRoYW5lIHdpdGhpbiBkZWNhZGVzIHVubGVzcyBhbiBhY3RpdmUgc291cmNlIHJlcGxlbmlzaGVzIGJvdGggYXQgb25jZS4gQ29tYmluZWQgd2l0aCBsaXF1aWQtd2F0ZXIgdGVtcGVyYXR1cmVzIGFuZCBjYWxtIFVWLCB0aGlzIGlzIGEgdGV4dGJvb2sgYmlvc2lnbmF0dXJlIHBhaXIhJyxcbiAgICAgICAgaGlnaGxpZ2h0R2FzZXM6IFsnTzInLCAnQ0g0JywgJ08zJ10sXG4gICAgICB9LFxuICAgIH0sXG4gICAgY29ycmVjdFZlcmRpY3Q6ICdjZXJ0aWZ5X2xpZmUnLFxuICAgIHJlYXNvbmluZ09wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMF9kaXNlcScsXG4gICAgICAgIHZlcmRpY3Q6ICdjZXJ0aWZ5X2xpZmUnLFxuICAgICAgICBsYWJlbDogJ09cdTIwODIgKyBDSFx1MjA4NCBjaGVtaWNhbCBkaXNlcXVpbGlicml1bSB1bmRlciBjYWxtIHN0YXJsaWdodCByZXF1aXJlcyBhY3RpdmUgYmlvbG9neS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IwX28yX2Fsb25lJyxcbiAgICAgICAgdmVyZGljdDogJ2NlcnRpZnlfbGlmZScsXG4gICAgICAgIGxhYmVsOiAnT3h5Z2VuIGFsb25lIGlzIGFsd2F5cyAxMDAlIHByb29mIG9mIGFsaWVuIGZvcmVzdHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjBfdXYnLFxuICAgICAgICB2ZXJkaWN0OiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgICAgIGxhYmVsOiAnRXh0cmVtZSBVViBmbGFyZXMgYXJlIHNwbGl0dGluZyB3YXRlciB2YXBvciBpbnRvIGZha2Ugb3h5Z2VuLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IwX2hhemUnLFxuICAgICAgICB2ZXJkaWN0OiAnaW5jb25jbHVzaXZlJyxcbiAgICAgICAgbGFiZWw6ICdIZWF2eSBjbG91ZHMgaGlkZSB0aGUgZ2FzIHBlYWtzIGJlbG93IGVycm9yIGJhcnMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkZWJyaWVmQ29ycmVjdDpcbiAgICAgICdDYXNlIGNsb3NlZCEgWW91IHByb3ZlZCBWZXJpZGlhLTRiIGhhcyBCT1RIIE94eWdlbiAoT1x1MjA4MikgYW5kIE1ldGhhbmUgKENIXHUyMDg0KSBjb2V4aXN0aW5nIHVuZGVyIGEgY2FsbSBTdW4tbGlrZSBzdGFyXHUyMDE0Y2xhc3NpYyBjaGVtaWNhbCBkaXNlcXVpbGlicml1bSB0aGF0IG5vbi1saXZpbmcgY2hlbWlzdHJ5IGNhbm5vdCBzdXN0YWluLicsXG4gICAgZGVicmllZldyb25nOlxuICAgICAgJ05vdCBxdWl0ZSEgUmVtZW1iZXI6IE94eWdlbiBhbG9uZSBpc25cdTIwMTl0IGVub3VnaCwgYnV0IGhlcmUgeW91IGhhdmUgQk9USCBPXHUyMDgyIGFuZCBDSFx1MjA4NCB0b2dldGhlciB1bmRlciBjYWxtIHN0YXJsaWdodCB3aXRoIG5vIHZvbGNhbmljIFNPXHUyMDgyXHUyMDE0bWFraW5nIFZlcmlkaWEtNGIgYSBzdHJvbmcgY2VydGlmaWVkIGJpb3NpZ25hdHVyZS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBOQVNBIGFzdHJvYmlvbG9naXN0cyBjb25zaWRlciBFYXJ0aFx1MjAxOXMgT1x1MjA4Mi9PXHUyMDgzICsgQ0hcdTIwODQgcGFpciB0aGUgZ29sZC1zdGFuZGFyZCBiaW9zaWduYXR1cmUgdGhleSBob3BlIHRvIGRldGVjdCBvbiBoYWJpdGFibGUtem9uZSB3b3JsZHMgYXJvdW5kIFN1bi1saWtlIHN0YXJzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2VfMV9weXJvcycsXG4gICAgY2FzZU51bWJlcjogMSxcbiAgICBwbGFuZXROYW1lOiAnUHlyb3MtZCcsXG4gICAgc3Rhck5hbWU6ICdHbGllc2UtRmxhcmUgNDQgKE00ViknLFxuICAgIHN0YXJUeXBlOiAnQWN0aXZlIFJlZCBEd2FyZicsXG4gICAgc3RhckJhZGdlQ29sb3I6ICcjZjQzZjVlJyxcbiAgICBzcHJpdGVDb2w6IDEsXG4gICAgc3ByaXRlUm93OiAwLFxuICAgIHN1YnRpdGxlOiAnQ2FzZSAxIFx1MjAyMiBTdGVhbS1SaWNoIFJlZCBEd2FyZiBXb3JsZCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnTWVkaWEgaGVhZGxpbmVzIGFyZSBzaG91dGluZyBcIkFMSUVOIE9YWUdFTiBGT1VORCBPTiBQWVJPUy1EIVwiIEluc3BlY3QgdGhlIHNwZWN0cnVtIGNhcmVmdWxseSBhbmQgY3Jvc3MtZXhhbWluZSB0aGUgc3Rvcm15IFJlZCBEd2FyZiBiZWZvcmUgbWFraW5nIHlvdXIgcnVsaW5nLicsXG4gICAgdXZGbHV4UGVyY2VudDogOTQsXG4gICAgdXZMYWJlbDogJ0VYVFJFTUUgKDg1XHUwMEQ3IFNvbGFyIFVWIEZsYXJlcyknLFxuICAgIHV2U3RhdHVzOiAnZXh0cmVtZScsXG4gICAgY29udGV4dENhcmRzOiBbXG4gICAgICB7IGxhYmVsOiAnU3VyZmFjZSBUZW1wJywgdmFsdWU6ICczMzUgSyAoU3RlYW0tUmljaCknLCB0b25lOiAnd2FybicgfSxcbiAgICAgIHsgbGFiZWw6ICdIb3N0IFN0YXInLCB2YWx1ZTogJ0ZsYXJpbmcgTS1Ed2FyZicsIHRvbmU6ICdkYW5nZXInIH0sXG4gICAgICB7IGxhYmVsOiAnVm9sY2FuaXNtJywgdmFsdWU6ICdMb3cnLCB0b25lOiAnbmV1dHJhbCcgfSxcbiAgICAgIHsgbGFiZWw6ICdNZXRoYW5lIChDSFx1MjA4NCknLCB2YWx1ZTogJ05vdCBEZXRlY3RlZCcsIHRvbmU6ICd3YXJuJyB9LFxuICAgIF0sXG4gICAgYWJ1bmRhbmNlczoge1xuICAgICAgTzI6IDAuOTYsXG4gICAgICBPMzogMC43MixcbiAgICAgIEgyTzogMC45NCxcbiAgICAgIENPMjogMC40MixcbiAgICAgIENINDogMC4wLFxuICAgIH0sXG4gICAgaGF6ZUxldmVsOiAwLjA2LFxuICAgIGp3c3ROb2lzZVBwbTogNyxcbiAgICBod29Ob2lzZVBwbTogMyxcbiAgICByZXF1aXJlc0h3bzogZmFsc2UsXG4gICAgem9vbVJhbmdlVW06IFswLjUsIDExLjVdLFxuICAgIGludHJvQ29uY2VwdElkOiAndXZfcGhvdG9seXNpcycsXG4gICAgY3Jvc3NFeGFtOiB7XG4gICAgICB1djoge1xuICAgICAgICBpZDogJ3V2JyxcbiAgICAgICAgdGl0bGU6ICdVViBQaG90b2x5c2lzIEF1ZGl0JyxcbiAgICAgICAgc3RhdHVzOiAnZGFuZ2VyJyxcbiAgICAgICAgYmFkZ2U6ICdFWFRSRU1FIFBIT1RPTFlTSVMhJyxcbiAgICAgICAgc3VtbWFyeTogJ0hhcnNoIE0tRHdhcmYgVVYgZmxhcmVzIGFyZSBzcGxpdHRpbmcgYWJ1bmRhbnQgSFx1MjA4Mk8gaW50byBmYWtlIE94eWdlbiEnLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ1B5cm9zLWQgb3JiaXRzIGNsb3NlIHRvIGEgZmxhcmluZyBSZWQgRHdhcmYuIEludGVuc2UgVVYgcmF5cyByaXAgYXBhcnQgd2F0ZXIgdmFwb3IgKEhcdTIwODJPKTsgbGlnaHQgaHlkcm9nZW4gZXNjYXBlcyB0byBzcGFjZSB3aGlsZSBoZWF2eSBhYmlvdGljIE9cdTIwODIgcGlsZXMgdXAuJyxcbiAgICAgICAgaGlnaGxpZ2h0R2FzZXM6IFsnTzInLCAnSDJPJ10sXG4gICAgICB9LFxuICAgICAgdm9sY2FuaXNtOiB7XG4gICAgICAgIGlkOiAndm9sY2FuaXNtJyxcbiAgICAgICAgdGl0bGU6ICdWb2xjYW5pYyBPdXRnYXNzaW5nIEF1ZGl0JyxcbiAgICAgICAgc3RhdHVzOiAnY2xlYXInLFxuICAgICAgICBiYWRnZTogJ0xPVyBWT0xDQU5JU00nLFxuICAgICAgICBzdW1tYXJ5OiAnTm8gU09cdTIwODIgc2lnbmF0dXJlIGRldGVjdGVkLiBWb2xjYW5vZXMgYXJlIG5vdCB0aGUgY3VscHJpdCBoZXJlLicsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnU3VsZnVyIGRpb3hpZGUgaXMgZmxhdCBhY3Jvc3MgN1x1MjAxMzkgXHUwMEI1bS4gVGhlIGh1Z2Ugb3h5Z2VuIHBlYWsgaXMgZHJpdmVuIGJ5IHN0YXJsaWdodCBjaGVtaXN0cnksIG5vdCB2b2xjYW5pYyB2ZW50cy4nLFxuICAgICAgICBoaWdobGlnaHRHYXNlczogWydTTzInXSxcbiAgICAgIH0sXG4gICAgICBkaXNlcXVpbGlicml1bToge1xuICAgICAgICBpZDogJ2Rpc2VxdWlsaWJyaXVtJyxcbiAgICAgICAgdGl0bGU6ICdDaGVtaWNhbCBEaXNlcXVpbGlicml1bSBBdWRpdCcsXG4gICAgICAgIHN0YXR1czogJ3dhcm5pbmcnLFxuICAgICAgICBiYWRnZTogJ05PIE1FVEhBTkUgUEFSVE5FUicsXG4gICAgICAgIHN1bW1hcnk6ICdPXHUyMDgyIGlzIGh1Z2UsIGJ1dCBDSFx1MjA4NCBpcyBjb21wbGV0ZWx5IG1pc3NpbmdcdTIwMTRubyBsaXZpbmcgZGlzZXF1aWxpYnJpdW0gcGFpciEnLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ1dpdGhvdXQgTWV0aGFuZSAob3IgYW5vdGhlciByZWR1Y2VkIGdhcykgY29leGlzdGluZyBhbG9uZ3NpZGUgT3h5Z2VuLCB0aGVyZSBpcyBubyBiaW9sb2dpY2FsIGRpc2VxdWlsaWJyaXVtIHRvIHJ1bGUgb3V0IGFiaW90aWMgVVYgcGhvdG9seXNpcy4nLFxuICAgICAgICBoaWdobGlnaHRHYXNlczogWydPMicsICdDSDQnXSxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBjb3JyZWN0VmVyZGljdDogJ2FiaW90aWNfZmFsc2VfcG9zaXRpdmUnLFxuICAgIHJlYXNvbmluZ09wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMV9waG90b2x5c2lzJyxcbiAgICAgICAgdmVyZGljdDogJ2FiaW90aWNfZmFsc2VfcG9zaXRpdmUnLFxuICAgICAgICBsYWJlbDogJ0V4dHJlbWUgUmVkIER3YXJmIFVWIHNwbGl0cyBIXHUyMDgyTyBpbnRvIGZha2UgT1x1MjA4MiwgYW5kIG5vIENIXHUyMDg0IGRpc2VxdWlsaWJyaXVtIGV4aXN0cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IxX3ZvbGMnLFxuICAgICAgICB2ZXJkaWN0OiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgICAgIGxhYmVsOiAnQWN0aXZlIHN1bGZ1ciB2b2xjYW5vZXMgYXJlIHByb2R1Y2luZyBhbGwgb2YgdGhlIG94eWdlbi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMV9saWZlJyxcbiAgICAgICAgdmVyZGljdDogJ2NlcnRpZnlfbGlmZScsXG4gICAgICAgIGxhYmVsOiAnU3Ryb25nIE9cdTIwODIgYW5kIEhcdTIwODJPIHRvZ2V0aGVyIGF1dG9tYXRpY2FsbHkgcHJvdmUgYWxpZW4gb2NlYW4gbGlmZS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMV9pbmMnLFxuICAgICAgICB2ZXJkaWN0OiAnaW5jb25jbHVzaXZlJyxcbiAgICAgICAgbGFiZWw6ICdUaGUgc3BlY3RydW0gaXMgdG9vIGhhenkgdG8gdGVsbCB3aGV0aGVyIE9cdTIwODIgb3IgSFx1MjA4Mk8gaXMgcHJlc2VudC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRlYnJpZWZDb3JyZWN0OlxuICAgICAgJ0JyaWxsaWFudCBydWxpbmcsIEp1ZGdlISBZb3Ugc2F2ZWQgdGhlIGFzdHJvYmlvbG9neSBjb21tdW5pdHkgZnJvbSBhIGZhbHNlIGhlYWRsaW5lLiBPbiBQeXJvcy1kLCB2aW9sZW50IFJlZCBEd2FyZiBVViBmbGFyZXMgc3BsaXQgd2F0ZXIgdmFwb3IgaW50byBmYWtlIGFiaW90aWMgT1x1MjA4Mlx1MjAxNGFuZCB3aXRob3V0IENIXHUyMDg0LCB0aGVyZSBpcyBubyBkaXNlcXVpbGlicml1bSBwcm9vZiBvZiBsaWZlLicsXG4gICAgZGVicmllZldyb25nOlxuICAgICAgJ092ZXJydWxlZCEgUHlyb3MtZCBpcyBhIGNsYXNzaWMgVVYgUGhvdG9seXNpcyBmYWxzZSBwb3NpdGl2ZTogZXh0cmVtZSBNLUR3YXJmIFVWIGZsYXJlcyBzcGxpdCBIXHUyMDgyTyBpbnRvIGxlZnRvdmVyIGFiaW90aWMgT1x1MjA4Miwgd2hpbGUgQ0hcdTIwODQgaXMgY29tcGxldGVseSBhYnNlbnQuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0FzdHJvbm9tZXJzIHN0dWR5aW5nIFJlZCBEd2FyZiB3b3JsZHMgKGxpa2UgUHJveGltYSBDZW50YXVyaSBiIGFuZCBUUkFQUElTVC0xIHBsYW5ldHMpIG1vZGVsIGh5ZHJvZ2VuIGVzY2FwZSBhbmQgVVYgcGhvdG9seXNpcyBjYXJlZnVsbHkgYmVjYXVzZSBNLWR3YXJmcyBjYW4gY3JlYXRlIG1hc3NpdmUgYWJpb3RpYyBPXHUyMDgyIG9jZWFucyBvZiBhaXIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FzZV8yX3Z1bGNhbmlzJyxcbiAgICBjYXNlTnVtYmVyOiAyLFxuICAgIHBsYW5ldE5hbWU6ICdWdWxjYW5pcy05YycsXG4gICAgc3Rhck5hbWU6ICdLZXN0cmVsLTkgKEsxViknLFxuICAgIHN0YXJUeXBlOiAnT3JhbmdlIEstRHdhcmYnLFxuICAgIHN0YXJCYWRnZUNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgc3ByaXRlQ29sOiAyLFxuICAgIHNwcml0ZVJvdzogMCxcbiAgICBzdWJ0aXRsZTogJ0Nhc2UgMiBcdTIwMjIgR2VvbG9naWNhbGx5IEFjdGl2ZSBXb3JsZCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnQSB0ZWxlc2NvcGUgc3VydmV5IHNwb3R0ZWQgYSBiaWcgTWV0aGFuZSAoQ0hcdTIwODQpIHBlYWsgb24gVnVsY2FuaXMtOWMhIENvdWxkIHN1YnRlcnJhbmVhbiBtaWNyb2JlcyBiZSB0aHJpdmluZ1x1MjAxNG9yIGlzIHRoaXMgcGxhbmV0XHUyMDE5cyBmaWVyeSBpbnRlcmlvciBmb29saW5nIHVzPycsXG4gICAgdXZGbHV4UGVyY2VudDogMzQsXG4gICAgdXZMYWJlbDogJ01vZGVyYXRlICgxLjhcdTAwRDcgU29sYXIpJyxcbiAgICB1dlN0YXR1czogJ21vZGVyYXRlJyxcbiAgICBjb250ZXh0Q2FyZHM6IFtcbiAgICAgIHsgbGFiZWw6ICdTdXJmYWNlIFRlbXAnLCB2YWx1ZTogJzM5MCBLIChIb3QgQ3J1c3QpJywgdG9uZTogJ3dhcm4nIH0sXG4gICAgICB7IGxhYmVsOiAnSG9zdCBTdGFyJywgdmFsdWU6ICdPcmFuZ2UgSy1Ed2FyZicsIHRvbmU6ICduZXV0cmFsJyB9LFxuICAgICAgeyBsYWJlbDogJ1RoZXJtYWwgR2xvdycsIHZhbHVlOiAnQWN0aXZlIE1hZ21hIFpvbmVzJywgdG9uZTogJ2RhbmdlcicgfSxcbiAgICAgIHsgbGFiZWw6ICdPeHlnZW4gLyBPXHUyMDgzJywgdmFsdWU6ICdOb3QgRGV0ZWN0ZWQnLCB0b25lOiAnd2FybicgfSxcbiAgICBdLFxuICAgIGFidW5kYW5jZXM6IHtcbiAgICAgIENPMjogMC45NSxcbiAgICAgIFNPMjogMC45MixcbiAgICAgIENINDogMC44NCxcbiAgICAgIEgyTzogMC4zMixcbiAgICAgIE8yOiAwLjAsXG4gICAgICBPMzogMC4wLFxuICAgIH0sXG4gICAgaGF6ZUxldmVsOiAwLjEsXG4gICAgandzdE5vaXNlUHBtOiA4LFxuICAgIGh3b05vaXNlUHBtOiAzLFxuICAgIHJlcXVpcmVzSHdvOiBmYWxzZSxcbiAgICB6b29tUmFuZ2VVbTogWzAuNSwgMTEuNV0sXG4gICAgaW50cm9Db25jZXB0SWQ6ICd2b2xjYW5pY19vdXRnYXNzaW5nJyxcbiAgICBjcm9zc0V4YW06IHtcbiAgICAgIHV2OiB7XG4gICAgICAgIGlkOiAndXYnLFxuICAgICAgICB0aXRsZTogJ1VWIFBob3RvbHlzaXMgQXVkaXQnLFxuICAgICAgICBzdGF0dXM6ICdjbGVhcicsXG4gICAgICAgIGJhZGdlOiAnTU9ERVJBVEUgVVYnLFxuICAgICAgICBzdW1tYXJ5OiAnU3RhcmxpZ2h0IFVWIGlzIG1vZGVyYXRlIGFuZCBubyBmYWtlIE9cdTIwODIgaXMgcHJlc2VudC4nLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ0tlc3RyZWwtOSBpcyBub3QgYmxhc3RpbmcgZXh0cmVtZSBmbGFyZXMsIGFuZCB0aGVyZSBpcyBubyBPXHUyMDgyIHBlYWsgYXQgMC43NiBcdTAwQjVtIGFueXdheS4nLFxuICAgICAgICBoaWdobGlnaHRHYXNlczogWydPMiddLFxuICAgICAgfSxcbiAgICAgIHZvbGNhbmlzbToge1xuICAgICAgICBpZDogJ3ZvbGNhbmlzbScsXG4gICAgICAgIHRpdGxlOiAnVm9sY2FuaWMgT3V0Z2Fzc2luZyBBdWRpdCcsXG4gICAgICAgIHN0YXR1czogJ2RhbmdlcicsXG4gICAgICAgIGJhZGdlOiAnSEVBVlkgVk9MQ0FOSUMgUExVTUVTIScsXG4gICAgICAgIHN1bW1hcnk6ICdIdWdlIFNPXHUyMDgyICsgQ09cdTIwODIgKyBDSFx1MjA4NCBzaWduYXR1cmUgbWF0Y2hlcyByYWdpbmcgdm9sY2FuaWMgb3V0Z2Fzc2luZyEnLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ01hc3NpdmUgU3VsZnVyIERpb3hpZGUgKFNPXHUyMDgyKSBwZWFrcyBhdCA3LjQgJiA4LjcgXHUwMEI1bSBhbG9uZ3NpZGUgZGVuc2UgQ09cdTIwODIgKDQuMyBcdTAwQjVtKSBhbmQgdGhlcm1hbCBtYWdtYSBob3RzcG90cyBzaG93IHZvbGNhbm9lcyBhcmUgcHVtcGluZyBvdXQgZ2VvbG9naWNhbCBtZXRoYW5lLicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ1NPMicsICdDTzInLCAnQ0g0J10sXG4gICAgICB9LFxuICAgICAgZGlzZXF1aWxpYnJpdW06IHtcbiAgICAgICAgaWQ6ICdkaXNlcXVpbGlicml1bScsXG4gICAgICAgIHRpdGxlOiAnQ2hlbWljYWwgRGlzZXF1aWxpYnJpdW0gQXVkaXQnLFxuICAgICAgICBzdGF0dXM6ICd3YXJuaW5nJyxcbiAgICAgICAgYmFkZ2U6ICdOTyBPXHUyMDgyL09cdTIwODMgUEFJUicsXG4gICAgICAgIHN1bW1hcnk6ICdDSFx1MjA4NCBpcyBwcmVzZW50LCBidXQgT1x1MjA4MiBhbmQgT1x1MjA4MyBhcmUgY29tcGxldGVseSBhYnNlbnQuJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdNZXRoYW5lIGFsb25lXHUyMDE0ZXNwZWNpYWxseSBwYWlyZWQgd2l0aCB2b2xjYW5pYyBTT1x1MjA4MiBhbmQgQ09cdTIwODJcdTIwMTRkb2VzIG5vdCBmb3JtIGEgYmlvbG9naWNhbCBkaXNlcXVpbGlicml1bSBwYWlyLicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ0NINCcsICdPMicsICdPMyddLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGNvcnJlY3RWZXJkaWN0OiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgcmVhc29uaW5nT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3IyX3ZvbGMnLFxuICAgICAgICB2ZXJkaWN0OiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgICAgIGxhYmVsOiAnU3Ryb25nIFNPXHUyMDgyICsgQ09cdTIwODIgKyBDSFx1MjA4NCB3aXRob3V0IE9cdTIwODIgcG9pbnRzIHRvIHZvbGNhbmljIG91dGdhc3NpbmcsIG5vdCBsaWZlLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjJfdXYnLFxuICAgICAgICB2ZXJkaWN0OiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgICAgIGxhYmVsOiAnRXh0cmVtZSBSZWQgRHdhcmYgVVYgaXMgc3BsaXR0aW5nIHdhdGVyIHZhcG9yIGludG8gZmFrZSBveHlnZW4uJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjJfbGlmZScsXG4gICAgICAgIHZlcmRpY3Q6ICdjZXJ0aWZ5X2xpZmUnLFxuICAgICAgICBsYWJlbDogJ01ldGhhbmUgaXMgYWx3YXlzIHByb2R1Y2VkIGJ5IGxpdmluZyBtaWNyb2Jlcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMl9pbmMnLFxuICAgICAgICB2ZXJkaWN0OiAnaW5jb25jbHVzaXZlJyxcbiAgICAgICAgbGFiZWw6ICdObyBnYXNlcyBhcmUgdmlzaWJsZSBpbiB0aGUgc3BlY3RydW0gYXQgYWxsLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGVicmllZkNvcnJlY3Q6XG4gICAgICAnU3BvdCBvbiEgVnVsY2FuaXMtOWNcdTIwMTlzIHRvd2VyaW5nIFNPXHUyMDgyIGFuZCBDT1x1MjA4MiBwZWFrcyBleHBvc2UgaXRzIG1ldGhhbmUgYXMgbm9uLWxpdmluZyB2b2xjYW5pYyBvdXRnYXNzaW5nXHUyMDE0cHJvdmluZyB3aHkgZ2VvbG9naWNhbCBjb250ZXh0IG1hdHRlcnMgYXMgbXVjaCBhcyBnYXMgZGV0ZWN0aW9uLicsXG4gICAgZGVicmllZldyb25nOlxuICAgICAgJ0NhcmVmdWwsIEp1ZGdlISBTdHJvbmcgU09cdTIwODIgKyBDT1x1MjA4MiArIENIXHUyMDg0IHdpdGggaG90IG1hZ21hIHpvbmVzIGFuZCB6ZXJvIE9cdTIwODIvT1x1MjA4MyBpcyBhIHRleHRib29rIFZvbGNhbmljIE91dGdhc3NpbmcgZmFsc2UgcG9zaXRpdmUuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ09uIEVhcnRoIGFuZCBpbiBvdXIgU29sYXIgU3lzdGVtIChsaWtlIEp1cGl0ZXJcdTIwMTlzIG1vb24gSW8gb3IgYW5jaWVudCBNYXJzKSwgdm9sY2Fub2VzIHJlbGVhc2UgQ09cdTIwODIsIFNPXHUyMDgyLCBhbmQgZ2VvbG9naWNhbCBDSFx1MjA4NCB3aXRob3V0IGFueSBiaW9sb2d5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2VfM19hcmlkaWEnLFxuICAgIGNhc2VOdW1iZXI6IDMsXG4gICAgcGxhbmV0TmFtZTogJ0FyaWRpYS03YicsXG4gICAgc3Rhck5hbWU6ICdBdXJ1bS03IChLM1YpJyxcbiAgICBzdGFyVHlwZTogJ1dhcm0gSy1Ed2FyZicsXG4gICAgc3RhckJhZGdlQ29sb3I6ICcjZmI5MjNjJyxcbiAgICBzcHJpdGVDb2w6IDAsXG4gICAgc3ByaXRlUm93OiAxLFxuICAgIHN1YnRpdGxlOiAnQ2FzZSAzIFx1MjAyMiBEZXNpY2NhdGVkIERlc2VydCBXb3JsZCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnQXJpZGlhLTdiIHNob3dzIE94eWdlbiAoT1x1MjA4MikgYW5kIENhcmJvbiBEaW94aWRlIChDT1x1MjA4MiksIHlldCBhbG1vc3QgemVybyB3YXRlciB2YXBvciEgQ2hlY2sgdGhlIENhcmJvbiBNb25veGlkZSAoQ08pIG92ZXJsYXkgYW5kIGNyb3NzLWV4YW1pbmUgdGhlIHN0YXIuJyxcbiAgICB1dkZsdXhQZXJjZW50OiA2OCxcbiAgICB1dkxhYmVsOiAnRWxldmF0ZWQgVVYgKDYuNVx1MDBENyBTb2xhciknLFxuICAgIHV2U3RhdHVzOiAnbW9kZXJhdGUnLFxuICAgIGNvbnRleHRDYXJkczogW1xuICAgICAgeyBsYWJlbDogJ1N1cmZhY2UgVGVtcCcsIHZhbHVlOiAnMzA1IEsgKEFyaWQpJywgdG9uZTogJ25ldXRyYWwnIH0sXG4gICAgICB7IGxhYmVsOiAnV2F0ZXIgVmFwb3InLCB2YWx1ZTogJ0JvbmUtRHJ5IChUcmFjZSknLCB0b25lOiAnZGFuZ2VyJyB9LFxuICAgICAgeyBsYWJlbDogJ0NhcmJvbiBNb25veGlkZScsIHZhbHVlOiAnU3Ryb25nIDQuNyBcdTAwQjVtIFBlYWsnLCB0b25lOiAnZGFuZ2VyJyB9LFxuICAgICAgeyBsYWJlbDogJ01ldGhhbmUgKENIXHUyMDg0KScsIHZhbHVlOiAnTm90IERldGVjdGVkJywgdG9uZTogJ3dhcm4nIH0sXG4gICAgXSxcbiAgICBhYnVuZGFuY2VzOiB7XG4gICAgICBDTzI6IDAuOTQsXG4gICAgICBDTzogMC44OCxcbiAgICAgIE8yOiAwLjc4LFxuICAgICAgTzM6IDAuNDUsXG4gICAgICBIMk86IDAuMDQsXG4gICAgICBDSDQ6IDAuMCxcbiAgICB9LFxuICAgIGhhemVMZXZlbDogMC4wNSxcbiAgICBqd3N0Tm9pc2VQcG06IDgsXG4gICAgaHdvTm9pc2VQcG06IDMsXG4gICAgcmVxdWlyZXNId286IGZhbHNlLFxuICAgIHpvb21SYW5nZVVtOiBbMC41LCAxMS41XSxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ2NvMl9waG90b2x5c2lzJyxcbiAgICBjcm9zc0V4YW06IHtcbiAgICAgIHV2OiB7XG4gICAgICAgIGlkOiAndXYnLFxuICAgICAgICB0aXRsZTogJ1VWIFBob3RvbHlzaXMgQXVkaXQnLFxuICAgICAgICBzdGF0dXM6ICdkYW5nZXInLFxuICAgICAgICBiYWRnZTogJ0NPXHUyMDgyIFBIT1RPTFlTSVMgREVURUNURUQhJyxcbiAgICAgICAgc3VtbWFyeTogJ1VWIHN0YXJsaWdodCBpcyBzcGxpdHRpbmcgQ09cdTIwODIgaW50byBDTyArIGZha2UgT1x1MjA4MiBvbiBhIGJvbmUtZHJ5IHdvcmxkIScsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnV2l0aG91dCB3YXRlciB2YXBvciAoSFx1MjA4Mk8pIHRvIGhlbHAgQ08gYW5kIE9cdTIwODIgcmVjb21iaW5lIGJhY2sgaW50byBDT1x1MjA4MiwgYm90aCBDYXJib24gTW9ub3hpZGUgKDQuNyBcdTAwQjVtKSBhbmQgYWJpb3RpYyBPeHlnZW4gcGlsZSB1cCBzdGVhZGlseS4nLFxuICAgICAgICBoaWdobGlnaHRHYXNlczogWydDTzInLCAnQ08nLCAnTzInXSxcbiAgICAgIH0sXG4gICAgICB2b2xjYW5pc206IHtcbiAgICAgICAgaWQ6ICd2b2xjYW5pc20nLFxuICAgICAgICB0aXRsZTogJ1ZvbGNhbmljIE91dGdhc3NpbmcgQXVkaXQnLFxuICAgICAgICBzdGF0dXM6ICdjbGVhcicsXG4gICAgICAgIGJhZGdlOiAnRE9STUFOVCBHRU9MT0dZJyxcbiAgICAgICAgc3VtbWFyeTogJ05vIFNPXHUyMDgyIHBsdW1lcyBkZXRlY3RlZDsgQ09cdTIwODIgaXMgYW4gb2xkIHN0YXRpYyBhdG1vc3BoZXJlLicsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnVm9sY2FuaWMgc3VsZnVyIGlzIGFic2VudC4gVGhlIENPICsgT1x1MjA4MiBwYWlyIGlzIGNyZWF0ZWQgaGlnaCBpbiB0aGUgc2t5IGJ5IHN0YXJsaWdodCBicmVha2luZyBDT1x1MjA4MiBhcGFydC4nLFxuICAgICAgICBoaWdobGlnaHRHYXNlczogWydTTzInLCAnQ08yJ10sXG4gICAgICB9LFxuICAgICAgZGlzZXF1aWxpYnJpdW06IHtcbiAgICAgICAgaWQ6ICdkaXNlcXVpbGlicml1bScsXG4gICAgICAgIHRpdGxlOiAnQ2hlbWljYWwgRGlzZXF1aWxpYnJpdW0gQXVkaXQnLFxuICAgICAgICBzdGF0dXM6ICdkYW5nZXInLFxuICAgICAgICBiYWRnZTogJ0FOVEktQklPU0lHTkFUVVJFIChDTyArIE9cdTIwODIpJyxcbiAgICAgICAgc3VtbWFyeTogJ0hpZ2ggQ08gKyBPXHUyMDgyIHdpdGggbm8gSFx1MjA4Mk8gb3IgQ0hcdTIwODQgaXMgYSBjbGFzc2ljIGxpZmVsZXNzIHJlZCBmbGFnIScsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnTWljcm9iZXMgZWFnZXJseSBjb25zdW1lIENPIGZvciBlYXN5IGNoZW1pY2FsIGVuZXJneS4gU2VlaW5nIGh1Z2UgQ08gc2l0dGluZyB1bnRvdWNoZWQgbmV4dCB0byBPXHUyMDgyIG9uIGEgZHJ5IHBsYW5ldCBhcmd1ZXMgc3Ryb25nbHkgYWdhaW5zdCBsaWZlLicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ0NPJywgJ08yJywgJ0NINCddLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGNvcnJlY3RWZXJkaWN0OiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgcmVhc29uaW5nT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3IzX2NvMicsXG4gICAgICAgIHZlcmRpY3Q6ICdhYmlvdGljX2ZhbHNlX3Bvc2l0aXZlJyxcbiAgICAgICAgbGFiZWw6ICdEZXNpY2NhdGVkIENPXHUyMDgyIHBob3RvbHlzaXMgY3JlYXRlcyBDTyArIGZha2UgT1x1MjA4MiB3aXRob3V0IHdhdGVyIG9yIG1ldGhhbmUuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyM192b2xjJyxcbiAgICAgICAgdmVyZGljdDogJ2FiaW90aWNfZmFsc2VfcG9zaXRpdmUnLFxuICAgICAgICBsYWJlbDogJ01hc3NpdmUgU09cdTIwODIgdm9sY2FuaWMgY2xvdWRzIGFyZSBjcmVhdGluZyBtZXRoYW5lLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IzX2xpZmUnLFxuICAgICAgICB2ZXJkaWN0OiAnY2VydGlmeV9saWZlJyxcbiAgICAgICAgbGFiZWw6ICdPXHUyMDgyIGFuZCBDT1x1MjA4MiB0b2dldGhlciBhbHdheXMgbWVhbiBhbGllbiBmb3Jlc3RzIGFyZSBwaG90b3N5bnRoZXNpemluZy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyM19pbmMnLFxuICAgICAgICB2ZXJkaWN0OiAnaW5jb25jbHVzaXZlJyxcbiAgICAgICAgbGFiZWw6ICdUaGljayBjbG91ZHMgY29tcGxldGVseSBibG9jayB0aGUgQ09cdTIwODIgYW5kIENPIGJhbmRzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGVicmllZkNvcnJlY3Q6XG4gICAgICAnTWFzdGVyZnVsIGRldGVjdGl2ZSB3b3JrISBTcG90dGluZyB0aGUgQ08gYW50aS1iaW9zaWduYXR1cmUgbmV4dCB0byBDT1x1MjA4MiBhbmQgT1x1MjA4MiBvbiBhIGRyeSB3b3JsZCBwcm92ZXMgVVYgc3RhcmxpZ2h0IGlzIHNwbGl0dGluZyBDT1x1MjA4Mlx1MjAxNG5vIGxpZmUgbmVlZGVkLicsXG4gICAgZGVicmllZldyb25nOlxuICAgICAgJ1dhdGNoIHRoYXQgNC43IFx1MDBCNW0gQ2FyYm9uIE1vbm94aWRlIChDTykgcGVhayEgT24gYSBib25lLWRyeSB3b3JsZCB3aXRoIENPXHUyMDgyICsgQ08gKyBPXHUyMDgyIGFuZCBubyBIXHUyMDgyTyBvciBDSFx1MjA4NCwgVVYgcGhvdG9seXNpcyBvZiBDT1x1MjA4MiBpcyBmYWtpbmcgdGhlIG94eWdlbi4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnQXN0cm9iaW9sb2dpc3RzIHNwZWNpZmljYWxseSBjaGVjayBmb3IgQ2FyYm9uIE1vbm94aWRlIChDTykgYXMgYW4gXCJhbnRpLWJpb3NpZ25hdHVyZVwiIHdoZW5ldmVyIHRoZXkgbW9kZWwgb3h5Z2VuLXJpY2ggcGxhbmV0cyBhcm91bmQgSy0gYW5kIE0tZHdhcmYgc3RhcnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FzZV80X3RoYWxhc3NhJyxcbiAgICBjYXNlTnVtYmVyOiA0LFxuICAgIHBsYW5ldE5hbWU6ICdUaGFsYXNzYS1IMicsXG4gICAgc3Rhck5hbWU6ICdDeWduaS1DYWxtIChHNFYpJyxcbiAgICBzdGFyVHlwZTogJ1F1aWV0IFN1bi1saWtlIFN0YXInLFxuICAgIHN0YXJCYWRnZUNvbG9yOiAnIzM4YmRmOCcsXG4gICAgc3ByaXRlQ29sOiAxLFxuICAgIHNwcml0ZVJvdzogMSxcbiAgICBzdWJ0aXRsZTogJ0Nhc2UgNCBcdTIwMjIgSFdPIEhpZ2gtUmVzIE9ic2VydmF0b3J5IFVubG9jaycsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnSW4gSldTVCBTdGFuZGFyZCBtb2RlLCBUaGFsYXNzYS1IMlx1MjAxOXMgbWlkLWluZnJhcmVkIHNwZWN0cnVtIGxvb2tzIG5vaXN5IGFuZCBibHVycnkgYXJvdW5kIDdcdTIwMTMxMCBcdTAwQjVtLiBBY3RpdmF0ZSB5b3VyIG5ldyBIV08gSGlnaC1SZXMgRmlsdGVyIGFuZCBCYW5kIFpvb20gdG8gc2VwYXJhdGUgT3pvbmUgKE9cdTIwODMpIGFuZCBNZXRoYW5lIChDSFx1MjA4NCkhJyxcbiAgICB1dkZsdXhQZXJjZW50OiAyMixcbiAgICB1dkxhYmVsOiAnTG93IC8gQ2FsbSAoMS4wXHUwMEQ3IFNvbGFyKScsXG4gICAgdXZTdGF0dXM6ICdjYWxtJyxcbiAgICBjb250ZXh0Q2FyZHM6IFtcbiAgICAgIHsgbGFiZWw6ICdTdXJmYWNlIFRlbXAnLCB2YWx1ZTogJzI5MiBLIChPY2VhbmljKScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgeyBsYWJlbDogJ0hvc3QgU3RhcicsIHZhbHVlOiAnUXVpZXQgRy1UeXBlJywgdG9uZTogJ2dvb2QnIH0sXG4gICAgICB7IGxhYmVsOiAnSW5zdHJ1bWVudCcsIHZhbHVlOiAnSFdPIFJlYWR5IScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgeyBsYWJlbDogJ1ZvbGNhbmlzbScsIHZhbHVlOiAnTG93IC8gRWFydGgtbGlrZScsIHRvbmU6ICduZXV0cmFsJyB9LFxuICAgIF0sXG4gICAgYWJ1bmRhbmNlczoge1xuICAgICAgTzI6IDAuNzIsXG4gICAgICBPMzogMC44OCxcbiAgICAgIENINDogMC44MixcbiAgICAgIEgyTzogMC44NCxcbiAgICAgIENPMjogMC4zOCxcbiAgICAgIENPOiAwLjAsXG4gICAgICBTTzI6IDAuMCxcbiAgICB9LFxuICAgIGhhemVMZXZlbDogMC4xNCxcbiAgICBqd3N0Tm9pc2VQcG06IDI0LFxuICAgIGh3b05vaXNlUHBtOiAzLjUsXG4gICAgcmVxdWlyZXNId286IHRydWUsXG4gICAgem9vbVJhbmdlVW06IFs2LjAsIDEwLjZdLFxuICAgIGludHJvQ29uY2VwdElkOiAnaHdvX3VwZ3JhZGUnLFxuICAgIGNyb3NzRXhhbToge1xuICAgICAgdXY6IHtcbiAgICAgICAgaWQ6ICd1dicsXG4gICAgICAgIHRpdGxlOiAnVVYgUGhvdG9seXNpcyBBdWRpdCcsXG4gICAgICAgIHN0YXR1czogJ2NsZWFyJyxcbiAgICAgICAgYmFkZ2U6ICdDQUxNIFNPTEFSIFVWJyxcbiAgICAgICAgc3VtbWFyeTogJ0dlbnRsZSBHLXN0YXIgVVYgY2Fubm90IGJ1aWxkIHRoaXMgT1x1MjA4Mi9PXHUyMDgzIGxheWVyIGFiaW90aWNhbGx5LicsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnQ3lnbmktQ2FsbSBoYXMgbG93IGZsYXJlIGFjdGl2aXR5IGFuZCBuZWdsaWdpYmxlIENPLCBydWxpbmcgb3V0IGJvdGggd2F0ZXItc3BsaXR0aW5nIGFuZCBDT1x1MjA4Mi1zcGxpdHRpbmcgZmFsc2UgcG9zaXRpdmVzLicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ08yJywgJ08zJywgJ0NPJ10sXG4gICAgICB9LFxuICAgICAgdm9sY2FuaXNtOiB7XG4gICAgICAgIGlkOiAndm9sY2FuaXNtJyxcbiAgICAgICAgdGl0bGU6ICdWb2xjYW5pYyBPdXRnYXNzaW5nIEF1ZGl0JyxcbiAgICAgICAgc3RhdHVzOiAnY2xlYXInLFxuICAgICAgICBiYWRnZTogJ0NMRUFOIFNQRUNUUlVNJyxcbiAgICAgICAgc3VtbWFyeTogJ05vIHZvbGNhbmljIFNPXHUyMDgyIGRldGVjdGVkIGV2ZW4gdW5kZXIgSFdPIGhpZ2ggcmVzb2x1dGlvbi4nLFxuICAgICAgICBkZXRhaWw6XG4gICAgICAgICAgJ0hpZ2gtcmVzb2x1dGlvbiBtaWQtSVIgc2NhbnMgc2hvdyBjbGVhbiBiYXNlbGluZXMgYXQgNy40IGFuZCA4LjcgXHUwMEI1bVx1MjAxNHJ1bGluZyBvdXQgaGVhdnkgdm9sY2FuaWMgcGx1bWVzLicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ1NPMiddLFxuICAgICAgfSxcbiAgICAgIGRpc2VxdWlsaWJyaXVtOiB7XG4gICAgICAgIGlkOiAnZGlzZXF1aWxpYnJpdW0nLFxuICAgICAgICB0aXRsZTogJ0NoZW1pY2FsIERpc2VxdWlsaWJyaXVtIEF1ZGl0JyxcbiAgICAgICAgc3RhdHVzOiAnY2xlYXInLFxuICAgICAgICBiYWRnZTogJ0hXTyBSRVNPTFZFRDogT1x1MjA4MyArIENIXHUyMDg0IScsXG4gICAgICAgIHN1bW1hcnk6ICdIV08gc2VwYXJhdGVzIGNyaXNwIE9cdTIwODMgKDkuNiBcdTAwQjVtKSwgQ0hcdTIwODQgKDcuNyBcdTAwQjVtKSwgYW5kIE9cdTIwODIgKDAuNzYgXHUwMEI1bSkgcGVha3MhJyxcbiAgICAgICAgZGV0YWlsOlxuICAgICAgICAgICdPbmNlIEhXTyByZWR1Y2VzIG5vaXNlIGFuZCBzaGFycGVucyB0aGUgYmFuZHMsIE96b25lIChPXHUyMDgzLCBpbmRpY2F0aW5nIGFidW5kYW50IE9cdTIwODIpIGFuZCBNZXRoYW5lIChDSFx1MjA4NCkgc3RhbmQgY2xlYW5seSBhYm92ZSBlcnJvciBiYXJzIGFsb25nc2lkZSBvY2VhbiBXYXRlciBWYXBvciAoSFx1MjA4Mk8pXHUyMDE0YSBoaWdoLWNvbmZpZGVuY2UgYmlvc2lnbmF0dXJlIScsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ08zJywgJ0NINCcsICdPMicsICdIMk8nXSxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBjb3JyZWN0VmVyZGljdDogJ2NlcnRpZnlfbGlmZScsXG4gICAgcmVhc29uaW5nT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3I0X2h3b19saWZlJyxcbiAgICAgICAgdmVyZGljdDogJ2NlcnRpZnlfbGlmZScsXG4gICAgICAgIGxhYmVsOiAnSFdPIEhpZ2gtUmVzIHNlcGFyYXRlcyBjbGVhciBPXHUyMDgyL09cdTIwODMgKyBDSFx1MjA4NCBkaXNlcXVpbGlicml1bSB1bmRlciBjYWxtIFVWIHdpdGggbm8gU09cdTIwODIgb3IgQ08uJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNF92b2xjJyxcbiAgICAgICAgdmVyZGljdDogJ2FiaW90aWNfZmFsc2VfcG9zaXRpdmUnLFxuICAgICAgICBsYWJlbDogJ1N0cm9uZyB2b2xjYW5pYyBTT1x1MjA4MiBhbmQgQ08gcHJvdmUgdGhlIHBsYW5ldCBpcyBsaWZlbGVzcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNF91dicsXG4gICAgICAgIHZlcmRpY3Q6ICdhYmlvdGljX2ZhbHNlX3Bvc2l0aXZlJyxcbiAgICAgICAgbGFiZWw6ICdFeHRyZW1lIFJlZCBEd2FyZiBVViBmbGFyZXMgYXJlIGZha2luZyB0aGUgb3pvbmUgcGVhay4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNF9pbmMnLFxuICAgICAgICB2ZXJkaWN0OiAnaW5jb25jbHVzaXZlJyxcbiAgICAgICAgbGFiZWw6ICdFdmVuIHdpdGggSFdPIEhpZ2gtUmVzLCB0aGUgT1x1MjA4MyBhbmQgQ0hcdTIwODQgcGVha3MgY2Fubm90IGJlIHNlZW4uJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkZWJyaWVmQ29ycmVjdDpcbiAgICAgICdFeHRyYW9yZGluYXJ5IHJ1bGluZyEgQnkgc3dpdGNoaW5nIHRvIHRoZSBIYWJpdGFibGUgV29ybGRzIE9ic2VydmF0b3J5IChIV08pIGhpZ2gtcmVzIGZpbHRlciwgeW91IGN1dCB0aHJvdWdoIHRoZSBub2lzZSwgc2VwYXJhdGVkIE9cdTIwODMgYW5kIENIXHUyMDg0LCBydWxlZCBvdXQgVVYgYW5kIHZvbGNhbmlzbSwgYW5kIGNlcnRpZmllZCBhIGhpZ2gtY29uZmlkZW5jZSBiaW9zaWduYXR1cmUhJyxcbiAgICBkZWJyaWVmV3Jvbmc6XG4gICAgICAnU3dpdGNoIG9uIHRoZSBIV08gSGlnaC1SZXMgRmlsdGVyIGFuZCBab29tISBPbmNlIHNoYXJwZW5lZCwgVGhhbGFzc2EtSDIgY2xlYXJseSByZXZlYWxzIE9cdTIwODIsIE9cdTIwODMsIENIXHUyMDg0LCBhbmQgSFx1MjA4Mk8gdW5kZXIgYSBxdWlldCBTdW4tbGlrZSBzdGFyIHdpdGggbm8gdm9sY2FuaWMgU09cdTIwODIgb3IgQ09cdTIwMTRjZXJ0aWZ5aW5nIGEgZ2VudWluZSBiaW9zaWduYXR1cmUuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ05BU0FcdTIwMTlzIHBsYW5uZWQgSGFiaXRhYmxlIFdvcmxkcyBPYnNlcnZhdG9yeSAoSFdPKSBhaW1zIHRvIGRpcmVjdGx5IGltYWdlIGFuZCB0YWtlIGhpZ2gtcmVzb2x1dGlvbiBzcGVjdHJhIG9mIGF0IGxlYXN0IDI1IGhhYml0YWJsZS16b25lIEVhcnRoLWxpa2Ugd29ybGRzIGFyb3VuZCBTdW4tbGlrZSBzdGFycyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlXzVfbnl4JyxcbiAgICBjYXNlTnVtYmVyOiA1LFxuICAgIHBsYW5ldE5hbWU6ICdOeXgtUHJpbWUgZScsXG4gICAgc3Rhck5hbWU6ICdWZXNwZXJhLU0yIChNMlYpJyxcbiAgICBzdGFyVHlwZTogJ01vZGVyYXRlbHkgQWN0aXZlIFJlZCBEd2FyZicsXG4gICAgc3RhckJhZGdlQ29sb3I6ICcjYTc4YmZhJyxcbiAgICBzcHJpdGVDb2w6IDIsXG4gICAgc3ByaXRlUm93OiAxLFxuICAgIHN1YnRpdGxlOiAnRmluYWwgSGVhcmluZyBcdTIwMjIgSGlnaC1TdGFrZXMgQW1iaWd1b3VzIFdvcmxkJyxcbiAgICBicmllZmluZzpcbiAgICAgICdUaGUgZ2FsYXh5IGlzIHdhdGNoaW5nISBOeXgtUHJpbWUgZSBzaG93cyBmYWludCBPeHlnZW4gYW5kIFdhdGVyIFZhcG9yLCBib3JkZXJsaW5lIFVWIGZsYXJlcywgYW5kIHRoaWNrIGhpZ2gtYWx0aXR1ZGUgdmlvbGV0IGhhemUuIENvbWJpbmUgVVYgQ2hlY2ssIFZvbGNhbmljIENoZWNrLCBEaXNlcXVpbGlicml1bSBDaGVjaywgYW5kIEhXTyBIaWdoLVJlcyBab29tIHRvIG1ha2UgdGhlIGZpbmFsIGNhbGwuJyxcbiAgICB1dkZsdXhQZXJjZW50OiA1NixcbiAgICB1dkxhYmVsOiAnQm9yZGVybGluZSAvIFZhcmlhYmxlICg0LjhcdTAwRDcgU29sYXIpJyxcbiAgICB1dlN0YXR1czogJ21vZGVyYXRlJyxcbiAgICBjb250ZXh0Q2FyZHM6IFtcbiAgICAgIHsgbGFiZWw6ICdTdXJmYWNlIFRlbXAnLCB2YWx1ZTogJzI3NiBLIChDb29sKScsIHRvbmU6ICduZXV0cmFsJyB9LFxuICAgICAgeyBsYWJlbDogJ0hvc3QgU3RhcicsIHZhbHVlOiAnVmFyaWFibGUgTTItRHdhcmYnLCB0b25lOiAnd2FybicgfSxcbiAgICAgIHsgbGFiZWw6ICdVcHBlciBIYXplJywgdmFsdWU6ICdUaGljayBQaG90b2NoZW1pY2FsIFZlaWwnLCB0b25lOiAnd2FybicgfSxcbiAgICAgIHsgbGFiZWw6ICdTaWduYWwgTm9pc2UnLCB2YWx1ZTogJ05lYXIgRXJyb3ItQmFyIExpbWl0JywgdG9uZTogJ3dhcm4nIH0sXG4gICAgXSxcbiAgICBhYnVuZGFuY2VzOiB7XG4gICAgICBPMjogMC40MixcbiAgICAgIE8zOiAwLjM0LFxuICAgICAgSDJPOiAwLjQ4LFxuICAgICAgQ0g0OiAwLjE2LFxuICAgICAgQ08yOiAwLjQ0LFxuICAgICAgU08yOiAwLjE4LFxuICAgICAgQ086IDAuMTUsXG4gICAgfSxcbiAgICBoYXplTGV2ZWw6IDAuNTgsXG4gICAgandzdE5vaXNlUHBtOiAyNixcbiAgICBod29Ob2lzZVBwbTogMTQsXG4gICAgcmVxdWlyZXNId286IHRydWUsXG4gICAgem9vbVJhbmdlVW06IFs2LjUsIDEwLjRdLFxuICAgIGludHJvQ29uY2VwdElkOiAnaW5jb25jbHVzaXZlX3NjaWVuY2UnLFxuICAgIGNyb3NzRXhhbToge1xuICAgICAgdXY6IHtcbiAgICAgICAgaWQ6ICd1dicsXG4gICAgICAgIHRpdGxlOiAnVVYgUGhvdG9seXNpcyBBdWRpdCcsXG4gICAgICAgIHN0YXR1czogJ2FtYmlndW91cycsXG4gICAgICAgIGJhZGdlOiAnQk9SREVSTElORSBVVicsXG4gICAgICAgIHN1bW1hcnk6ICdWYXJpYWJsZSBNLUR3YXJmIGZsYXJlcyBNSUdIVCBjcmVhdGUgc29tZSBhYmlvdGljIE9cdTIwODJcdTIwMTR1bmNlcnRhaW4gd2l0aG91dCBsb25nZXIgc3RhciBtb25pdG9yaW5nLicsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnVmVzcGVyYS1NMiBoYXMgb2NjYXNpb25hbCBmbGFyZXMgdGhhdCBzaXQgcmlnaHQgb24gdGhlIGJvdW5kYXJ5IGJldHdlZW4gc2FmZSBhbmQgcGhvdG9seXNpcy1wcm9uZS4gTW9yZSBzdGVsbGFyIFVWIG1vbml0b3JpbmcgaXMgbmVlZGVkLicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ08yJywgJ0gyTyddLFxuICAgICAgfSxcbiAgICAgIHZvbGNhbmlzbToge1xuICAgICAgICBpZDogJ3ZvbGNhbmlzbScsXG4gICAgICAgIHRpdGxlOiAnVm9sY2FuaWMgT3V0Z2Fzc2luZyBBdWRpdCcsXG4gICAgICAgIHN0YXR1czogJ2FtYmlndW91cycsXG4gICAgICAgIGJhZGdlOiAnVFJBQ0UgU09cdTIwODIgVU5DRVJUQUlOJyxcbiAgICAgICAgc3VtbWFyeTogJ0EgdGlueSBidW1wIG5lYXIgOC43IFx1MDBCNW0gaXMgYnVyaWVkIGluc2lkZSBlcnJvciBiYXJzXHUyMDE0Y2Fubm90IHJ1bGUgb3V0IG1pbGQgdm9sY2FuaXNtLicsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnSGlnaC1hbHRpdHVkZSBoYXplIGZsYXR0ZW5zIGxvd2VyLWF0bW9zcGhlcmUgdm9sY2FuaWMgY2x1ZXMsIGxlYXZpbmcgdHJhY2UgU09cdTIwODIgYW5kIENPIHN0YXRpc3RpY2FsbHkgdW5jZXJ0YWluLicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ1NPMicsICdDTyddLFxuICAgICAgfSxcbiAgICAgIGRpc2VxdWlsaWJyaXVtOiB7XG4gICAgICAgIGlkOiAnZGlzZXF1aWxpYnJpdW0nLFxuICAgICAgICB0aXRsZTogJ0NoZW1pY2FsIERpc2VxdWlsaWJyaXVtIEF1ZGl0JyxcbiAgICAgICAgc3RhdHVzOiAnYW1iaWd1b3VzJyxcbiAgICAgICAgYmFkZ2U6ICdDSFx1MjA4NCBCRUxPVyBUSFJFU0hPTEQnLFxuICAgICAgICBzdW1tYXJ5OiAnVGhpY2sgaGF6ZSBtdXRlcyB0aGUgNy43IFx1MDBCNW0gQ0hcdTIwODQgYmFuZFx1MjAxNHNpZ25hbCBzdGF5cyBpbnNpZGUgZXJyb3IgYmFycyBldmVuIHdpdGggSFdPIScsXG4gICAgICAgIGRldGFpbDpcbiAgICAgICAgICAnRXZlbiBhZnRlciBlbmFibGluZyBIV08gSGlnaC1SZXMgWm9vbSwgdGhlIHN1c3BlY3RlZCBNZXRoYW5lIGJ1bXAgaXMgdG9vIHNoYWxsb3cgcmVsYXRpdmUgdG8gdGhlIGVycm9yIGJhcnMgdG8gY29uZmlybSBkaXNlcXVpbGlicml1bVx1MjAxNG9yIHJ1bGUgb3V0IGFiaW90aWMgY2hlbWlzdHJ5LicsXG4gICAgICAgIGhpZ2hsaWdodEdhc2VzOiBbJ0NINCcsICdPMycsICdPMiddLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGNvcnJlY3RWZXJkaWN0OiAnaW5jb25jbHVzaXZlJyxcbiAgICByZWFzb25pbmdPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncjVfaW5jJyxcbiAgICAgICAgdmVyZGljdDogJ2luY29uY2x1c2l2ZScsXG4gICAgICAgIGxhYmVsOiAnVGhpY2sgaGF6ZSAmIGVycm9yIGJhcnMgb2JzY3VyZSBDSFx1MjA4NCBhbmQgU09cdTIwODIgdW5kZXIgYm9yZGVybGluZSBVVlx1MjAxNG9yZGVyIG1vcmUgb2JzZXJ2YXRpb25zIScsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjVfbGlmZScsXG4gICAgICAgIHZlcmRpY3Q6ICdjZXJ0aWZ5X2xpZmUnLFxuICAgICAgICBsYWJlbDogJ0ZhaW50IE9cdTIwODIgYW5kIEhcdTIwODJPIGFyZSBjbG9zZSBlbm91Z2ggdG8gYW5ub3VuY2UgYWxpZW4gbGlmZSByaWdodCBub3cuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjVfdXYnLFxuICAgICAgICB2ZXJkaWN0OiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgICAgIGxhYmVsOiAnRXh0cmVtZSBVViBhbmQgbWFzc2l2ZSBDTyBkZWZpbml0ZWx5IHByb3ZlIHRoZSBwbGFuZXQgaXMgMTAwJSBsaWZlbGVzcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNV92b2xjJyxcbiAgICAgICAgdmVyZGljdDogJ2FiaW90aWNfZmFsc2VfcG9zaXRpdmUnLFxuICAgICAgICBsYWJlbDogJ1Rvd2VyaW5nIGxhdmEgcGx1bWVzIGFuZCBnaWFudCBTT1x1MjA4MiBzcGlrZXMgcHJvdmUgaGVhdnkgdm9sY2FuaXNtLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGVicmllZkNvcnJlY3Q6XG4gICAgICAnVHJ1ZSBzY2llbnRpZmljIGdyZWF0bmVzcywgQ2hpZWYgSnVzdGljZSEgRXZlbiB3aXRoIEhXTyBIaWdoLVJlcyBab29tLCB0aGljayBhdG1vc3BoZXJpYyBoYXplIGtlZXBzIENIXHUyMDg0IGFuZCB0cmFjZSBTT1x1MjA4MiBpbnNpZGUgdGhlIGVycm9yIGJhcnMgd2hpbGUgVVYgZmxhcmVzIHJlbWFpbiBib3JkZXJsaW5lLiBSZXF1ZXN0aW5nIG1vcmUgdHJhbnNpdCBkYXRhIHByZXZlbnRzIGEgcHJlbWF0dXJlIGhlYWRsaW5lIGFuZCB1cGhvbGRzIHJlYWwgYXN0cm9iaW9sb2d5IHN0YW5kYXJkcyEnLFxuICAgIGRlYnJpZWZXcm9uZzpcbiAgICAgICdIb2xkIHRoZSBwcmVzcyEgT24gTnl4LVByaW1lIGUsIHRoaWNrIGhhemUgZmxhdHRlbnMgdGhlIHNwZWN0cnVtIHNvIENIXHUyMDg0IGFuZCB0cmFjZSBTT1x1MjA4MiBzdGF5IHdpdGhpbiB0aGUgZXJyb3IgYmFycywgYW5kIFVWIGZsdXggaXMgYm9yZGVybGluZS4gTmVpdGhlciBsaWZlIG5vciBhIGRlZmluaXRpdmUgZmFsc2UgcG9zaXRpdmUgaXMgcHJvdmVuXHUyMDE0dGhlIHJpZ29yb3VzIHJ1bGluZyBpcyBSZXF1ZXN0IE1vcmUgRGF0YSAvIEluY29uY2x1c2l2ZS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBleG9wbGFuZXQgYW5ub3VuY2VtZW50cyAobGlrZSBLMi0xOGIgb3IgVmVudXMgcGhvc3BoaW5lIGRlYmF0ZXMpIG9mdGVuIHNwYXJrIGludGVuc2Ugc2NpZW50aWZpYyBkZWJhdGUgd2hlbiBzaWduYWxzIHNpdCBuZWFyIGVycm9yIGJhcnNcdTIwMTRhbmQgb3JkZXJpbmcgZm9sbG93LXVwIG9ic2VydmF0aW9ucyBpcyBob3cgc2NpZW5jZSBnZXRzIHRvIHRoZSB0cnV0aCEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7IEdhc0RlZmluaXRpb24sIEdhc0lkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0FTX09SREVSOiBHYXNJZFtdID0gWydPMicsICdPMycsICdDSDQnLCAnSDJPJywgJ0NPMicsICdDTycsICdTTzInXTtcblxuZXhwb3J0IGNvbnN0IEdBU19ERUZJTklUSU9OUzogUmVjb3JkPEdhc0lkLCBHYXNEZWZpbml0aW9uPiA9IHtcbiAgTzI6IHtcbiAgICBpZDogJ08yJyxcbiAgICBmb3JtdWxhOiAnT1x1MjA4MicsXG4gICAgbmFtZTogJ094eWdlbicsXG4gICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICBnbG93OiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzIpJyxcbiAgICBzaG9ydFJvbGU6ICdQb3RlbnRpYWwgYmlvc2lnbmF0dXJlIFx1MjAxNCBvciBVViBmYWtlIScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0JyZWF0aGFibGUgb3h5Z2VuIGdhcy4gUGxhbnRzIGFuZCBtaWNyb2JlcyBtYWtlIGl0IG9uIEVhcnRoLCBidXQgaGFyc2ggVVYgc3RhcmxpZ2h0IGNhbiBhbHNvIGNyZWF0ZSBmYWtlIG94eWdlbiBieSBzcGxpdHRpbmcgd2F0ZXIgb3IgY2FyYm9uIGRpb3hpZGUuJyxcbiAgICBiYW5kczogW1xuICAgICAgeyBjZW50ZXJVbTogMC43Niwgd2lkdGhVbTogMC4xMSwgc3RyZW5ndGg6IDEuMCwgbm90ZTogJ09cdTIwODIgQS1iYW5kICgwLjc2IFx1MDBCNW0pJyB9LFxuICAgICAgeyBjZW50ZXJVbTogMS4yNywgd2lkdGhVbTogMC4xNCwgc3RyZW5ndGg6IDAuNjIsIG5vdGU6ICdPXHUyMDgyIE5JUiBiYW5kICgxLjI3IFx1MDBCNW0pJyB9LFxuICAgIF0sXG4gIH0sXG4gIE8zOiB7XG4gICAgaWQ6ICdPMycsXG4gICAgZm9ybXVsYTogJ09cdTIwODMnLFxuICAgIG5hbWU6ICdPem9uZScsXG4gICAgY29sb3I6ICcjODE4Y2Y4JyxcbiAgICBnbG93OiAncmdiYSgxMjksIDE0MCwgMjQ4LCAwLjMwKScsXG4gICAgc2hvcnRSb2xlOiAnUGhvdG9jaGVtaWNhbCBwcm94eSBmb3IgT3h5Z2VuJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSB0aHJlZS1hdG9tIGNvdXNpbiBvZiBveHlnZW4gZm9ybWVkIHdoZW4gc3RhcmxpZ2h0IHJlYXJyYW5nZXMgT1x1MjA4MiBoaWdoIGluIHRoZSBhaXIuIEV2ZW4gc21hbGwgYW1vdW50cyBvZiBveHlnZW4gbGVhdmUgYSBib2xkIG96b25lIGZpbmdlcnByaW50IGF0IDkuNiBcdTAwQjVtLicsXG4gICAgYmFuZHM6IFtcbiAgICAgIHsgY2VudGVyVW06IDkuNiwgd2lkdGhVbTogMC4zMiwgc3RyZW5ndGg6IDEuMCwgbm90ZTogJ09cdTIwODMgSGFydGxleS9NaWQtSVIgKDkuNiBcdTAwQjVtKScgfSxcbiAgICBdLFxuICB9LFxuICBDSDQ6IHtcbiAgICBpZDogJ0NINCcsXG4gICAgZm9ybXVsYTogJ0NIXHUyMDg0JyxcbiAgICBuYW1lOiAnTWV0aGFuZScsXG4gICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICBnbG93OiAncmdiYSg1MiwgMjExLCAxNTMsIDAuMzIpJyxcbiAgICBzaG9ydFJvbGU6ICdEaXNlcXVpbGlicml1bSBwYXJ0bmVyIHdpdGggT1x1MjA4MicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgcmVhY3RpdmUgZ2FzIG1hZGUgYnkgbWljcm9iZXNcdTIwMTRvciBieSB2b2xjYW5vZXMgYW5kIGhvdCByb2Nrcy4gT3h5Z2VuIGRlc3Ryb3lzIG1ldGhhbmUgcXVpY2tseSwgc28gc2VlaW5nIEJPVEggdG9nZXRoZXIgbWVhbnMgc29tZXRoaW5nIGlzIGFjdGl2ZWx5IHJlZmlsbGluZyB0aGVtIScsXG4gICAgYmFuZHM6IFtcbiAgICAgIHsgY2VudGVyVW06IDIuMzIsIHdpZHRoVW06IDAuMTgsIHN0cmVuZ3RoOiAwLjYyLCBub3RlOiAnQ0hcdTIwODQgYmFuZCAoMi4zIFx1MDBCNW0pJyB9LFxuICAgICAgeyBjZW50ZXJVbTogMy4zMiwgd2lkdGhVbTogMC4yMiwgc3RyZW5ndGg6IDAuOTIsIG5vdGU6ICdDSFx1MjA4NCBiYW5kICgzLjMgXHUwMEI1bSknIH0sXG4gICAgICB7IGNlbnRlclVtOiA3LjcsIHdpZHRoVW06IDAuMzYsIHN0cmVuZ3RoOiAxLjAsIG5vdGU6ICdDSFx1MjA4NCBtaWQtSVIgKDcuNyBcdTAwQjVtKScgfSxcbiAgICBdLFxuICB9LFxuICBIMk86IHtcbiAgICBpZDogJ0gyTycsXG4gICAgZm9ybXVsYTogJ0hcdTIwODJPJyxcbiAgICBuYW1lOiAnV2F0ZXIgVmFwb3InLFxuICAgIGNvbG9yOiAnIzIyZDNlZScsXG4gICAgZ2xvdzogJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjI2KScsXG4gICAgc2hvcnRSb2xlOiAnSGFiaXRhYmlsaXR5IGNsdWUgXHUyMDE0IG9yIFVWIGZ1ZWwnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdHYXNlb3VzIHdhdGVyIGluIHRoZSBhaXIuIExpcXVpZCB3YXRlciBpcyBncmVhdCBmb3IgbGlmZSwgYnV0IHVuZGVyIGV4dHJlbWUgUmVkIER3YXJmIFVWIGZsYXJlcywgd2F0ZXIgdmFwb3IgZ2V0cyBzcGxpdCBhcGFydCBpbnRvIGZha2UgYWJpb3RpYyBveHlnZW4uJyxcbiAgICBiYW5kczogW1xuICAgICAgeyBjZW50ZXJVbTogMS40LCB3aWR0aFVtOiAwLjE2LCBzdHJlbmd0aDogMC43OCwgbm90ZTogJ0hcdTIwODJPIGJhbmQgKDEuNCBcdTAwQjVtKScgfSxcbiAgICAgIHsgY2VudGVyVW06IDEuODgsIHdpZHRoVW06IDAuMTgsIHN0cmVuZ3RoOiAwLjcyLCBub3RlOiAnSFx1MjA4Mk8gYmFuZCAoMS45IFx1MDBCNW0pJyB9LFxuICAgICAgeyBjZW50ZXJVbTogNi4yNSwgd2lkdGhVbTogMC40Miwgc3RyZW5ndGg6IDAuOTUsIG5vdGU6ICdIXHUyMDgyTyBiZW5kICg2LjMgXHUwMEI1bSknIH0sXG4gICAgXSxcbiAgfSxcbiAgQ08yOiB7XG4gICAgaWQ6ICdDTzInLFxuICAgIGZvcm11bGE6ICdDT1x1MjA4MicsXG4gICAgbmFtZTogJ0NhcmJvbiBEaW94aWRlJyxcbiAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgIGdsb3c6ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC4yOCknLFxuICAgIHNob3J0Um9sZTogJ0dyZWVuaG91c2UgJiB2b2xjYW5pYyBnYXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGNvbW1vbiBwbGFuZXRhcnkgZ2FzIHJlbGVhc2VkIGJ5IHZvbGNhbm9lcyBhbmQgcm9ja3kgY3J1c3RzLiBPbiB2ZXJ5IGRyeSBwbGFuZXRzLCBVViBsaWdodCBjYW4gc3BsaXQgQ09cdTIwODIgaW50byBjYXJib24gbW9ub3hpZGUgKENPKSBhbmQgZmFrZSBveHlnZW4uJyxcbiAgICBiYW5kczogW1xuICAgICAgeyBjZW50ZXJVbTogNC4zLCB3aWR0aFVtOiAwLjI2LCBzdHJlbmd0aDogMS4wLCBub3RlOiAnQ09cdTIwODIgc3Ryb25nIHBlYWsgKDQuMyBcdTAwQjVtKScgfSxcbiAgICAgIHsgY2VudGVyVW06IDIuNzUsIHdpZHRoVW06IDAuMTgsIHN0cmVuZ3RoOiAwLjUyLCBub3RlOiAnQ09cdTIwODIgYmFuZCAoMi44IFx1MDBCNW0pJyB9LFxuICAgIF0sXG4gIH0sXG4gIENPOiB7XG4gICAgaWQ6ICdDTycsXG4gICAgZm9ybXVsYTogJ0NPJyxcbiAgICBuYW1lOiAnQ2FyYm9uIE1vbm94aWRlJyxcbiAgICBjb2xvcjogJyNmYjkyM2MnLFxuICAgIGdsb3c6ICdyZ2JhKDI1MSwgMTQ2LCA2MCwgMC4zMCknLFxuICAgIHNob3J0Um9sZTogJ0FudGktYmlvc2lnbmF0dXJlIC8gQ09cdTIwODItc3BsaXR0aW5nIGNsdWUnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHRveGljIGdhcyB0aGF0IHBpbGVzIHVwIHdoZW4gVVYgbGlnaHQgc3BsaXRzIENPXHUyMDgyIG9uIGRyeSwgbGlmZWxlc3Mgd29ybGRzLiBNaWNyb2JlcyBsb3ZlIGVhdGluZyBDTyBmb3IgZW5lcmd5LCBzbyBodWdlIENPICsgT1x1MjA4MiB3aXRob3V0IHdhdGVyIGlzIGEgZmFsc2UtcG9zaXRpdmUgcmVkIGZsYWchJyxcbiAgICBiYW5kczogW1xuICAgICAgeyBjZW50ZXJVbTogNC42OCwgd2lkdGhVbTogMC4yMiwgc3RyZW5ndGg6IDEuMCwgbm90ZTogJ0NPIGJhbmQgKDQuNyBcdTAwQjVtKScgfSxcbiAgICAgIHsgY2VudGVyVW06IDIuMzgsIHdpZHRoVW06IDAuMTUsIHN0cmVuZ3RoOiAwLjQ4LCBub3RlOiAnQ08gb3ZlcnRvbmUgKDIuNCBcdTAwQjVtKScgfSxcbiAgICBdLFxuICB9LFxuICBTTzI6IHtcbiAgICBpZDogJ1NPMicsXG4gICAgZm9ybXVsYTogJ1NPXHUyMDgyJyxcbiAgICBuYW1lOiAnU3VsZnVyIERpb3hpZGUnLFxuICAgIGNvbG9yOiAnI2Y0M2Y1ZScsXG4gICAgZ2xvdzogJ3JnYmEoMjQ0LCA2MywgOTQsIDAuMzApJyxcbiAgICBzaG9ydFJvbGU6ICdBY3RpdmUgdm9sY2FuaXNtIGZpbmdlcnByaW50JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBwdW5nZW50IHZvbGNhbmljIGdhcyBlcnVwdGVkIGZyb20gbWFnbWEgY2hhbWJlcnMuIFN0cm9uZyBTT1x1MjA4MiBhbG9uZ3NpZGUgQ09cdTIwODIgYW5kIENIXHUyMDg0IHBvaW50cyB0byByYWdpbmcgZ2VvbG9naWNhbCB2b2xjYW5vZXMgcmF0aGVyIHRoYW4gYmlvbG9neS4nLFxuICAgIGJhbmRzOiBbXG4gICAgICB7IGNlbnRlclVtOiA3LjM1LCB3aWR0aFVtOiAwLjI4LCBzdHJlbmd0aDogMC44NSwgbm90ZTogJ1NPXHUyMDgyIHBsdW1lICg3LjQgXHUwMEI1bSknIH0sXG4gICAgICB7IGNlbnRlclVtOiA4LjY1LCB3aWR0aFVtOiAwLjMsIHN0cmVuZ3RoOiAxLjAsIG5vdGU6ICdTT1x1MjA4MiBtaWQtSVIgKDguNyBcdTAwQjVtKScgfSxcbiAgICBdLFxuICB9LFxufTtcbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRQb3B1cCwgR2xvc3NhcnlFbnRyeSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAndHJhbnNtaXNzaW9uX3NwZWN0cnVtJyxcbiAgICB0ZXJtOiAnVHJhbnNtaXNzaW9uIFNwZWN0cnVtJyxcbiAgICBjYXRlZ29yeTogJ1NwZWN0cm9zY29weScsXG4gICAgc2hvcnRUYWc6ICdMaWdodCBCYXJjb2RlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2hlbiBhbiBleG9wbGFuZXQgcGFzc2VzIGluIGZyb250IG9mIGl0cyBzdGFyLCBzdGFybGlnaHQgc2hpbmVzIHRocm91Z2ggdGhlIHBsYW5ldFx1MjAxOXMgYXRtb3NwaGVyZS4gRGlmZmVyZW50IGdhc2VzIHNvYWsgdXAgc3BlY2lmaWMgY29sb3JzICh3YXZlbGVuZ3Rocykgb2YgbGlnaHQsIGxlYXZpbmcgcGVha3MgaW4gYWJzb3JwdGlvbiB0aGF0IGFjdCBsaWtlIGEgY2hlbWljYWwgYmFyY29kZS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnU3BhY2UgdGVsZXNjb3BlcyBsaWtlIEpXU1QgbWVhc3VyZSB0aGVzZSB0aW55IGRpcHNcdTIwMTRvZnRlbiBqdXN0IGEgZmV3IGRvemVuIHBhcnRzIHBlciBtaWxsaW9uIChwcG0pIG9mIHN0YXJsaWdodCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaW9zaWduYXR1cmUnLFxuICAgIHRlcm06ICdCaW9zaWduYXR1cmUnLFxuICAgIGNhdGVnb3J5OiAnQmlvc2lnbmF0dXJlcycsXG4gICAgc2hvcnRUYWc6ICdFdmlkZW5jZSBvZiBMaWZlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBnYXMsIG1vbGVjdWxlLCBvciBwYXR0ZXJuIGluIGEgcGxhbmV0XHUyMDE5cyBhdG1vc3BoZXJlIHRoYXQgc3Ryb25nbHkgcG9pbnRzIHRvIGxpdmluZyBvcmdhbmlzbXNcdTIwMTRzdWNoIGFzIGZvcmVzdHMsIG9jZWFuIGFsZ2FlLCBvciBtaWNyb2Jlc1x1MjAxNGFjdGl2ZWx5IGNoYW5naW5nIHRoZSBhaXIuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1NjaWVudGlzdHMgbmV2ZXIgcmVseSBvbiBvbmUgZ2FzIGFsb25lOyB0aGV5IGxvb2sgZm9yIG11bHRpcGxlIG1hdGNoaW5nIGNsdWVzIGFuZCBydWxlIG91dCBub24tbGl2aW5nIGV4cGxhbmF0aW9ucyBmaXJzdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkaXNlcXVpbGlicml1bScsXG4gICAgdGVybTogJ0NoZW1pY2FsIERpc2VxdWlsaWJyaXVtJyxcbiAgICBjYXRlZ29yeTogJ0Jpb3NpZ25hdHVyZXMnLFxuICAgIHNob3J0VGFnOiAnT1x1MjA4MiArIENIXHUyMDg0IFRvZ2V0aGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2hlbiB0d28gZ2FzZXMgdGhhdCBub3JtYWxseSBkZXN0cm95IGVhY2ggb3RoZXIgKGxpa2UgT3h5Z2VuIGFuZCBNZXRoYW5lKSBhcmUgYm90aCBwcmVzZW50IGF0IHRoZSBzYW1lIHRpbWUuIFdpdGhvdXQgbGlmZSBjb25zdGFudGx5IHJlZmlsbGluZyBib3RoIGdhc2VzLCB0aGV5IHdvdWxkIHF1aWNrbHkgcmVhY3QgYW5kIHZhbmlzaCEnLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnT24gRWFydGgsIHBob3Rvc3ludGhldGljIGxpZmUgcHVtcHMgb3V0IE9cdTIwODIgd2hpbGUgbWljcm9iZXMgcmVsZWFzZSBDSFx1MjA4NFx1MjAxNGtlZXBpbmcgb3VyIGF0bW9zcGhlcmUgb3V0IG9mIGNoZW1pY2FsIGJhbGFuY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsXG4gICAgdGVybTogJ0FiaW90aWMgRmFsc2UgUG9zaXRpdmUnLFxuICAgIGNhdGVnb3J5OiAnRmFsc2UgUG9zaXRpdmVzJyxcbiAgICBzaG9ydFRhZzogJ0Zha2UgTGlmZSBTaWduYWwnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIG5vbi1saXZpbmcgKFwiYWJpb3RpY1wiKSBuYXR1cmFsIHByb2Nlc3NcdTIwMTRsaWtlIGhhcnNoIHN0YXJsaWdodCBvciB2b2xjYW5vZXNcdTIwMTR0aGF0IGNyZWF0ZXMgYSBnYXMgd2UgdXN1YWxseSBhc3NvY2lhdGUgd2l0aCBsaWZlLCBmb29saW5nIG9ic2VydmVycyB3aG8gZG9uXHUyMDE5dCBjaGVjayB0aGUgZnVsbCBldmlkZW5jZS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnUnVsaW5nIG91dCBhYmlvdGljIGZhbHNlIHBvc2l0aXZlcyBpcyB0aGUgIzEgY2hhbGxlbmdlIGluIG1vZGVybiBleG9wbGFuZXQgYXN0cm9iaW9sb2d5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Bob3RvbHlzaXMnLFxuICAgIHRlcm06ICdVViBQaG90b2x5c2lzJyxcbiAgICBjYXRlZ29yeTogJ0ZhbHNlIFBvc2l0aXZlcycsXG4gICAgc2hvcnRUYWc6ICdTdGFybGlnaHQgU3BsaXR0aW5nIEFpcicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0hpZ2gtZW5lcmd5IHVsdHJhdmlvbGV0IChVVikgc3RhcmxpZ2h0IGFjdHMgbGlrZSB0aW55IGNoZW1pY2FsIHNjaXNzb3JzLCBzbmFwcGluZyB3YXRlciB2YXBvciAoSFx1MjA4Mk8pIG9yIGNhcmJvbiBkaW94aWRlIChDT1x1MjA4MikgYXBhcnQgaW50byBwaWVjZXNcdTIwMTRsZWF2aW5nIGJlaGluZCBmYWtlIG94eWdlbiAoT1x1MjA4Mikgd2l0aCB6ZXJvIGxpZmUgbmVlZGVkLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdJZiB3YXRlciBpcyBzcGxpdCwgbGlnaHQgaHlkcm9nZW4gYXRvbXMgZXNjYXBlIHRvIHNwYWNlIHdoaWxlIGhlYXZ5IG94eWdlbiBzdGF5cyBiZWhpbmQsIGJ1aWxkaW5nIGEgdGhpY2sgZmFrZS1PXHUyMDgyIGF0bW9zcGhlcmUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWR3YXJmX2ZsYXJlcycsXG4gICAgdGVybTogJ1JlZCBEd2FyZiAoTS1Ed2FyZikgVVYgRmxhcmVzJyxcbiAgICBjYXRlZ29yeTogJ0ZhbHNlIFBvc2l0aXZlcycsXG4gICAgc2hvcnRUYWc6ICdTdG9ybXkgU21hbGwgU3RhcnMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdTbWFsbCwgZGltIHJlZCBzdGFycyAoTS1kd2FyZnMpIGFyZSBmYW1vdXMgZm9yIHZpb2xlbnQgdWx0cmF2aW9sZXQgZmxhcmVzLiBCZWNhdXNlIGhhYml0YWJsZS16b25lIHBsYW5ldHMgb3JiaXQgdmVyeSBjbG9zZSB0byB0aGVtLCB0aG9zZSBmbGFyZXMgY2FuIGJsYXN0IGF0bW9zcGhlcmVzIGFuZCBjcmVhdGUgaHVnZSBhbW91bnRzIG9mIGFiaW90aWMgT1x1MjA4Mi4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnRmFtb3VzIHN5c3RlbXMgbGlrZSBUUkFQUElTVC0xIG9yYml0IE0tZHdhcmZzLCBzbyBhc3Ryb25vbWVycyBjYXJlZnVsbHkgbWVhc3VyZSBzdGVsbGFyIFVWIGFjdGl2aXR5IGJlZm9yZSBjbGFpbWluZyBsaWZlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZvbGNhbmlzbScsXG4gICAgdGVybTogJ1ZvbGNhbmljIE91dGdhc3NpbmcnLFxuICAgIGNhdGVnb3J5OiAnRmFsc2UgUG9zaXRpdmVzJyxcbiAgICBzaG9ydFRhZzogJ0dlb2xvZ2ljYWwgUGx1bWVzJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQWN0aXZlIHZvbGNhbm9lcyByZWxlYXNlIG1hc3NpdmUgY2xvdWRzIG9mIGNhcmJvbiBkaW94aWRlIChDT1x1MjA4MiksIHN1bGZ1ciBkaW94aWRlIChTT1x1MjA4MiksIGFuZCBldmVuIG5vbi1saXZpbmcgbWV0aGFuZSAoQ0hcdTIwODQpIGZyb20gZGVlcCBpbnNpZGUgYSByb2NreSBwbGFuZXRcdTIwMTRubyBiaW9sb2d5IHJlcXVpcmVkLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdKV1NUIGFjdHVhbGx5IGRldGVjdGVkIHBob3RvY2hlbWljYWwgU09cdTIwODIgb24gYW4gZXhvcGxhbmV0IChXQVNQLTM5YiksIHByb3Zpbmcgd2UgY2FuIHNwb3Qgc3VsZnVyIGNoZW1pc3RyeSBmcm9tIGxpZ2h0LXllYXJzIGF3YXkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY28yX3Bob3RvbHlzaXMnLFxuICAgIHRlcm06ICdEZXNpY2NhdGVkIENPXHUyMDgyIFBob3RvbHlzaXMnLFxuICAgIGNhdGVnb3J5OiAnRmFsc2UgUG9zaXRpdmVzJyxcbiAgICBzaG9ydFRhZzogJ0RyeS1Xb3JsZCBGYWtlIE9cdTIwODInLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdPbiBhIGJvbmUtZHJ5IHBsYW5ldCB3aXRoIGFsbW9zdCBubyB3YXRlciB2YXBvciwgVVYgbGlnaHQgc3BsaXRzIENPXHUyMDgyIGludG8gQ2FyYm9uIE1vbm94aWRlIChDTykgYW5kIE94eWdlbiAoT1x1MjA4MikuIFdpdGhvdXQgd2F0ZXIgdG8gaGVscCB0aGVtIHJlY29tYmluZSwgYm90aCBDTyBhbmQgZmFrZSBPXHUyMDgyIGJ1aWxkIHVwIHRvZ2V0aGVyLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdEZXRlY3Rpbmcgc3Ryb25nIENPIGFsb25nc2lkZSBPXHUyMDgyIChhbiBcImFudGktYmlvc2lnbmF0dXJlXCIgcGFpcikgaW1tZWRpYXRlbHkgdGlwcyBvZmYganVkZ2VzIHRoYXQgb3h5Z2VuIGlzIG5vbi1saXZpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaHdvX3Jlc29sdXRpb24nLFxuICAgIHRlcm06ICdIV08gSGlnaC1SZXNvbHV0aW9uIEZpbHRlcicsXG4gICAgY2F0ZWdvcnk6ICdPYnNlcnZhdG9yaWVzJyxcbiAgICBzaG9ydFRhZzogJ05leHQtR2VuIFRlbGVzY29wZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RoZSBIYWJpdGFibGUgV29ybGRzIE9ic2VydmF0b3J5IChIV08pIGlzIE5BU0FcdTIwMTlzIHBsYW5uZWQgbmV4dC1nZW5lcmF0aW9uIHNwYWNlIHRlbGVzY29wZS4gQ29tcGFyZWQgdG8gSldTVCwgSFdPIG9mZmVycyByYXpvci1zaGFycCBzcGVjdHJhbCByZXNvbHV0aW9uIGFuZCBsb3dlciBub2lzZSwgc2VwYXJhdGluZyBibGVuZGVkIGdhcyBwZWFrcyBsaWtlIE9cdTIwODMsIENIXHUyMDg0LCBhbmQgQ08uJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0hXTyBpcyBzcGVjaWZpY2FsbHkgZGVzaWduZWQgdG8gc3R1ZHkgRWFydGgtc2l6ZWQgd29ybGRzIGFyb3VuZCBTdW4tbGlrZSBzdGFycyBhbmQgc2VhcmNoIGZvciB0cnVlIGNoZW1pY2FsIGRpc2VxdWlsaWJyaXVtLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Bob3RvY2hlbWljYWxfaGF6ZScsXG4gICAgdGVybTogJ0F0bW9zcGhlcmljIEhhemUgJiBFcnJvciBCYXJzJyxcbiAgICBjYXRlZ29yeTogJ1NwZWN0cm9zY29weScsXG4gICAgc2hvcnRUYWc6ICdDbG91ZHkgVW5jZXJ0YWludHknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGljayBoaWdoLWFsdGl0dWRlIGNsb3VkcyBvciBoYXplIGJsb2NrIHN0YXJsaWdodCBmcm9tIHJlYWNoaW5nIGxvd2VyIGFpciBsYXllcnMsIG11dGluZyBzcGVjdHJhbCBwZWFrcy4gV2hlbiBhIGZhaW50IGdhcyBzaWduYWwgc3RheXMgc21hbGxlciB0aGFuIHRoZSBtZWFzdXJlbWVudCBlcnJvciBiYXJzLCByZWFsIHNjaWVudGlzdHMgY2FsbCBpdCBJbmNvbmNsdXNpdmUgYW5kIGNvbGxlY3QgbW9yZSBkYXRhLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdTYXlpbmcgXCJXZSBuZWVkIG1vcmUgZGF0YVwiIGlzIGEgaGFsbG1hcmsgb2YgZ3JlYXQgc2NpZW5jZVx1MjAxNHByZXZlbnRpbmcgZmFsc2UgaGVhZGxpbmVzIGFib3V0IGFsaWVuIGxpZmUhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgaW50cm9fc3BlY3RydW06IHtcbiAgICBpZDogJ2ludHJvX3NwZWN0cnVtJyxcbiAgICBnbG9zc2FyeUlkczogWyd0cmFuc21pc3Npb25fc3BlY3RydW0nLCAnYmlvc2lnbmF0dXJlJywgJ2Rpc2VxdWlsaWJyaXVtJ10sXG4gICAgYmFkZ2U6ICdORVcgQ09OQ0VQVCBcdTIwMjIgU1BFQ1RST1NDT1BZIDEwMScsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIHRoZSBBc3Ryb2Jpb2xvZ3kgQ291cnQsIEp1ZGdlIScsXG4gICAgYm9keTogW1xuICAgICAgJ1lvdXIgam9iIGlzIHRvIGluc3BlY3QgZXhvcGxhbmV0IGF0bW9zcGhlcmVzIGFuZCBkZWNpZGUgd2hldGhlciBhIHBsYW5ldCBzaG93cyBnZW51aW5lIGV2aWRlbmNlIG9mIGxpZmUgKGEgQmlvc2lnbmF0dXJlKSBvciBhIG5vbi1saXZpbmcgdHJpY2sgKGFuIEFiaW90aWMgRmFsc2UgUG9zaXRpdmUpLicsXG4gICAgICAnT24gdGhlIGJlbmNoIGlzIGEgVHJhbnNtaXNzaW9uIFNwZWN0cnVtOiB3aGVuIHN0YXJsaWdodCBwYXNzZXMgdGhyb3VnaCBhIHBsYW5ldFx1MjAxOXMgYWlyLCBlYWNoIGdhcyBhYnNvcmJzIHNwZWNpZmljIHdhdmVsZW5ndGhzLCBjcmVhdGluZyB0YWxsIHBlYWtzIG9uIG91ciBncmFwaC4nLFxuICAgICAgJ1JlbWVtYmVyIHRoZSBnb2xkZW4gcnVsZSBvZiBhc3Ryb2Jpb2xvZ3k6IE94eWdlbiAoT1x1MjA4MikgYWxvbmUgaXMgTk9UIHByb29mIG9mIGxpZmUhIExvb2sgZm9yIENoZW1pY2FsIERpc2VxdWlsaWJyaXVtXHUyMDE0bGlrZSBPeHlnZW4gKE9cdTIwODIpIEFORCBNZXRoYW5lIChDSFx1MjA4NCkgY29leGlzdGluZ1x1MjAxNGFuZCBhbHdheXMgY3Jvc3MtZXhhbWluZSB0aGUgc3RhciBmaXJzdC4nLFxuICAgIF0sXG4gICAgdGFrZWF3YXk6XG4gICAgICAnUGxhaW4tRW5nbGlzaCBUYWtlYXdheTogUGVha3Mgb24gdGhlIGdyYXBoIGFyZSBjaGVtaWNhbCBmaW5nZXJwcmludHMuIE94eWdlbiArIE1ldGhhbmUgdG9nZXRoZXIgdW5kZXIgYSBjYWxtIHN0YXIgaXMgYSBzdHJvbmcgY2x1ZSBmb3IgbGlmZSEnLFxuICAgIGJ1dHRvbkxhYmVsOiAnT3BlbiBUdXRvcmlhbCBDYXNlJyxcbiAgfSxcbiAgdXZfcGhvdG9seXNpczoge1xuICAgIGlkOiAndXZfcGhvdG9seXNpcycsXG4gICAgZ2xvc3NhcnlJZHM6IFsnYWJpb3RpY19mYWxzZV9wb3NpdGl2ZScsICdwaG90b2x5c2lzJywgJ21kd2FyZl9mbGFyZXMnXSxcbiAgICBiYWRnZTogJ05FVyBIQVpBUkQgXHUyMDIyIEFCSU9USUMgRkFMU0UgUE9TSVRJVkUnLFxuICAgIHRpdGxlOiAnV2FybmluZzogSGFyc2ggVVYgU3RhcmxpZ2h0IENhbiBGYWtlIE94eWdlbiEnLFxuICAgIGJvZHk6IFtcbiAgICAgICdUaGlzIHBsYW5ldCBvcmJpdHMgYW4gYWN0aXZlIFJlZCBEd2FyZiAoTS1Ed2FyZilcdTIwMTRhIHNtYWxsIHN0YXIga25vd24gZm9yIGJsYXN0aW5nIG5lYXJieSB3b3JsZHMgd2l0aCBpbnRlbnNlIFVsdHJhdmlvbGV0IChVVikgZmxhcmVzLicsXG4gICAgICAnVGhyb3VnaCBhIHByb2Nlc3MgY2FsbGVkIFVWIFBob3RvbHlzaXMsIGhpZ2gtZW5lcmd5IFVWIGxpZ2h0IHNuYXBzIHdhdGVyIHZhcG9yIG1vbGVjdWxlcyAoSFx1MjA4Mk8pIGFwYXJ0LiBUaW55IGh5ZHJvZ2VuIGF0b21zIGZsb2F0IGF3YXkgaW50byBzcGFjZSwgbGVhdmluZyB0b25zIG9mIGxlZnRvdmVyIE94eWdlbiAoT1x1MjA4MikgYmVoaW5kXHUyMDE0d2l0aCB6ZXJvIGFsaWVuIGZvcmVzdHMhJyxcbiAgICBdLFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ1BsYWluLUVuZ2xpc2ggVGFrZWF3YXk6IFN0cm9uZyBPXHUyMDgyICsgSFx1MjA4Mk8gdW5kZXIgZXh0cmVtZSBVViBmbGFyZXMgKGFuZCBOTyBNZXRoYW5lKSBpcyBhIGNsYXNzaWMgZmFrZS1veHlnZW4gZmFsc2UgcG9zaXRpdmUuJyxcbiAgICBidXR0b25MYWJlbDogJ0luc3BlY3QgUHlyb3MtZCcsXG4gIH0sXG4gIHZvbGNhbmljX291dGdhc3Npbmc6IHtcbiAgICBpZDogJ3ZvbGNhbmljX291dGdhc3NpbmcnLFxuICAgIGdsb3NzYXJ5SWRzOiBbJ3ZvbGNhbmlzbSddLFxuICAgIGJhZGdlOiAnTkVXIE1FQ0hBTklDIFx1MjAyMiBHRU9MT0dJQ0FMIEVWSURFTkNFJyxcbiAgICB0aXRsZTogJ05vdCBBbGwgTWV0aGFuZSBDb21lcyBGcm9tIExpdmluZyBNaWNyb2JlcyEnLFxuICAgIGJvZHk6IFtcbiAgICAgICdNZXRoYW5lIChDSFx1MjA4NCkgY2FuIGJlIHByb2R1Y2VkIGJ5IGxpdmluZyBvcmdhbmlzbXNcdTIwMTRidXQgYWN0aXZlIHZvbGNhbm9lcyBhbmQgaG90IHVuZGVyZ3JvdW5kIHJvY2tzIGFsc28gcHVtcCBvdXQgbWV0aGFuZSBhbG9uZ3NpZGUgQ2FyYm9uIERpb3hpZGUgKENPXHUyMDgyKSBhbmQgcHVuZ2VudCBTdWxmdXIgRGlveGlkZSAoU09cdTIwODIpLicsXG4gICAgICAnVXNlIHRoZSBcIkNoZWNrIFZvbGNhbmljIE91dGdhc3NpbmdcIiBidXR0b24gb24gdGhlIENyb3NzLUV4YW1pbmF0aW9uIERlc2sgdG8gdGVzdCB3aGV0aGVyIGEgcGxhbmV0XHUyMDE5cyBnYXNlcyBjb21lIGZyb20gZmllcnkgZ2VvbG9neSBpbnN0ZWFkIG9mIGJpb2xvZ3kuJyxcbiAgICBdLFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ1BsYWluLUVuZ2xpc2ggVGFrZWF3YXk6IE1ldGhhbmUgKyBTdWxmdXIgRGlveGlkZSAoU09cdTIwODIpICsgQ09cdTIwODIgd2l0aG91dCBPeHlnZW4gcG9pbnRzIHRvIGFjdGl2ZSB2b2xjYW5vZXMsIG5vdCBsaWZlLicsXG4gICAgYnV0dG9uTGFiZWw6ICdJbnNwZWN0IFZ1bGNhbmlzLTljJyxcbiAgfSxcbiAgY28yX3Bob3RvbHlzaXM6IHtcbiAgICBpZDogJ2NvMl9waG90b2x5c2lzJyxcbiAgICBnbG9zc2FyeUlkczogWydjbzJfcGhvdG9seXNpcyddLFxuICAgIGJhZGdlOiAnTkVXIENMVUUgXHUyMDIyIEFOVEktQklPU0lHTkFUVVJFJyxcbiAgICB0aXRsZTogJ1dhdGNoIE91dCBmb3IgRHJ5LVdvcmxkIENhcmJvbiBNb25veGlkZSAoQ08pIScsXG4gICAgYm9keTogW1xuICAgICAgJ0V2ZW4gd2l0aG91dCB3YXRlciB2YXBvciwgVVYgc3RhcmxpZ2h0IGNhbiBzdGlsbCBtYW51ZmFjdHVyZSBmYWtlIG94eWdlbiBieSBzcGxpdHRpbmcgQ2FyYm9uIERpb3hpZGUgKENPXHUyMDgyKSBpbnRvIE94eWdlbiAoT1x1MjA4MikgYW5kIENhcmJvbiBNb25veGlkZSAoQ08pLicsXG4gICAgICAnT24gYSBkcnkgKFwiZGVzaWNjYXRlZFwiKSB3b3JsZCwgQ08gcGlsZXMgdXAgcmlnaHQgbmV4dCB0byBPXHUyMDgyLiBMaXZpbmcgbWljcm9iZXMgbm9ybWFsbHkgZWF0IENPIHF1aWNrbHksIHNvIHNlZWluZyBiaWcgQ08gKyBPXHUyMDgyIHBlYWtzIHRvZ2V0aGVyIGlzIGFuIFwiYW50aS1iaW9zaWduYXR1cmVcIiB3YXJuaW5nIScsXG4gICAgXSxcbiAgICB0YWtlYXdheTpcbiAgICAgICdQbGFpbi1FbmdsaXNoIFRha2Vhd2F5OiBTdHJvbmcgQ09cdTIwODIgKyBDTyArIE9cdTIwODIgd2l0aCBubyB3YXRlciB2YXBvciBvciBtZXRoYW5lIG1lYW5zIFVWIGxpZ2h0IGlzIHNwbGl0dGluZyBDT1x1MjA4MiBvbiBhIGxpZmVsZXNzIGRlc2VydCB3b3JsZC4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnSW5zcGVjdCBBcmlkaWEtN2InLFxuICB9LFxuICBod29fdXBncmFkZToge1xuICAgIGlkOiAnaHdvX3VwZ3JhZGUnLFxuICAgIGdsb3NzYXJ5SWRzOiBbJ2h3b19yZXNvbHV0aW9uJ10sXG4gICAgYmFkZ2U6ICdPQlNFUlZBVE9SWSBVUEdSQURFIFVOTE9DS0VEIScsXG4gICAgdGl0bGU6ICdIYWJpdGFibGUgV29ybGRzIE9ic2VydmF0b3J5IChIV08pIE9ubGluZSEnLFxuICAgIGJvZHk6IFtcbiAgICAgICdJbiBKV1NUIFN0YW5kYXJkIG1vZGUsIG5vaXN5IGRhdGEgYW5kIHdpZGVyIHNwZWN0cmFsIGJpbnMgY2FuIGJsdXIgbmVhcmJ5IGdhcyBwZWFrcyB0b2dldGhlclx1MjAxNG1ha2luZyBPem9uZSAoT1x1MjA4MywgYSBwcm94eSBmb3IgT1x1MjA4MikgYW5kIE1ldGhhbmUgKENIXHUyMDg0KSBoYXJkIHRvIHRlbGwgYXBhcnQuJyxcbiAgICAgICdZb3UgaGF2ZSB1bmxvY2tlZCB0aGUgSFdPIEhpZ2gtUmVzb2x1dGlvbiBGaWx0ZXIhIENsaWNrIHRoZSBcIkhXTyBIaWdoLVJlc1wiIHRvZ2dsZSBhYm92ZSB0aGUgc3BlY3Ryb2dyYXBoIChhbmQgdHJ5IFwiQmFuZCBab29tXCIpIHRvIHNoYXJwZW4gdGhlIHNwZWN0cnVtIGFuZCBjdXQgbWVhc3VyZW1lbnQgbm9pc2UuJyxcbiAgICBdLFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ1BsYWluLUVuZ2xpc2ggVGFrZWF3YXk6IFJlYWwgYXN0cm9ub21lcnMgdXBncmFkZSBmcm9tIEpXU1QgdG8gbmV4dC1nZW4gdGVsZXNjb3BlcyBsaWtlIEhXTyB0byBzZXBhcmF0ZSBvdmVybGFwcGluZyBnYXMgZmluZ2VycHJpbnRzIHdpdGggY29uZmlkZW5jZS4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnQWN0aXZhdGUgSFdPIEJlbmNoJyxcbiAgfSxcbiAgaW5jb25jbHVzaXZlX3NjaWVuY2U6IHtcbiAgICBpZDogJ2luY29uY2x1c2l2ZV9zY2llbmNlJyxcbiAgICBnbG9zc2FyeUlkczogWydwaG90b2NoZW1pY2FsX2hhemUnXSxcbiAgICBiYWRnZTogJ0ZJTkFMIEhFQVJJTkcgXHUyMDIyIFNDSUVOVElGSUMgUklHT1InLFxuICAgIHRpdGxlOiAnSGlnaC1TdGFrZXMgQ2FzZTogS25vdyBXaGVuIEV2aWRlbmNlIElzblx1MjAxOXQgRW5vdWdoJyxcbiAgICBib2R5OiBbXG4gICAgICAnVGhpY2sgaGlnaC1hbHRpdHVkZSBoYXplIGNhbiBmbGF0dGVuIHNwZWN0cmFsIHBlYWtzLCBhbmQgbm9pc3kgZXJyb3IgYmFycyBjYW4gaGlkZSBmYWludCBnYXNlcy4gQmVmb3JlIGNlcnRpZnlpbmcgYWxpZW4gbGlmZVx1MjAxNG9yIGRpc21pc3NpbmcgYSB3b3JsZCBmb3JldmVyXHUyMDE0YSBncmVhdCBqdWRnZSBjaGVja3MgZXZlcnkgZm9yZW5zaWMgdGVzdCBBTkQgSFdPIEhpZ2gtUmVzIFpvb20uJyxcbiAgICAgICdJZiBrZXkgZ2FzIHNpZ25hbHMgcmVtYWluIGJ1cmllZCBpbnNpZGUgbWVhc3VyZW1lbnQgdW5jZXJ0YWludHksIHRoZSBicmF2ZXN0IGFuZCBtb3N0IGFjY3VyYXRlIHJ1bGluZyBpbiBzY2llbmNlIGlzOiBcIlJlcXVlc3QgTW9yZSBEYXRhIC8gSW5jb25jbHVzaXZlXCIhJyxcbiAgICBdLFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ1BsYWluLUVuZ2xpc2ggVGFrZWF3YXk6IE5ldmVyIGd1ZXNzIHdoZW4gaGF6ZSBhbmQgZXJyb3IgYmFycyBvYnNjdXJlIHRoZSBwcm9vZlx1MjAxNGNvbWJpbmUgVVYsIFZvbGNhbmlzbSwgYW5kIEhXTyBab29tIHRvIGp1ZGdlIGZhaXJseS4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnQmVnaW4gRmluYWwgSGVhcmluZycsXG4gIH0sXG59O1xuIiwgImludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGh1ZTogc3RyaW5nO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ291cnRyb29tQmFja2dyb3VuZCB7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSByZWFkb25seSBiZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIGJhY2tncm91bmQnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuYmdJbWFnZS5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZ0ltYWdlLnNyYyA9ICdhc3NldHMvYmcvY291cnRyb29tX29ic2VydmF0b3J5LnBuZyc7XG5cbiAgICBjb25zdCBjb2xvcnMgPSBbJyMzOGJkZjgnLCAnIzM0ZDM5OScsICcjZmJiZjI0JywgJyM4MThjZjgnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMDYsXG4gICAgICAgIHZ5OiAtMC4wMDQgLSBNYXRoLnJhbmRvbSgpICogMC4wMDgsXG4gICAgICAgIGFscGhhOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIGh1ZTogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiBkcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgaWYgKHAueSA8IC0wLjA0KSB7XG4gICAgICAgIHAueSA9IDEuMDQ7XG4gICAgICAgIHAueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAocC54IDwgLTAuMDQpIHAueCA9IDEuMDQ7XG4gICAgICBpZiAocC54ID4gMS4wNCkgcC54ID0gLTAuMDQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihpc1RpdGxlU2NyZWVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcwYzE3JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAodGhpcy5iZ1JlYWR5ICYmIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICAvLyBDb3Zlci1maXQgd2l0aCB2ZXJ5IHN1YnRsZSBicmVhdGhpbmcgZHJpZnRcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGgsIGggLyB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodCkgKiAxLjAzO1xuICAgICAgY29uc3QgZHJhd1cgPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkcmF3SCA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsSGVpZ2h0ICogc2NhbGU7XG4gICAgICBjb25zdCBkeCA9ICh3IC0gZHJhd1cpICogMC41ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC4xOCkgKiA2O1xuICAgICAgY29uc3QgZHkgPSAoaCAtIGRyYXdIKSAqIDAuNSArIE1hdGguY29zKHRoaXMudGltZSAqIDAuMTQpICogNDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGlzVGl0bGVTY3JlZW4gPyAwLjcyIDogMC4zNDtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBkeCwgZHksIGRyYXdXLCBkcmF3SCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFZpZ25ldHRlIGFuZCBjb3VydHJvb20gc2xhdGUgdGludCBmb3IgaGlnaCBVSSBjb250cmFzdFxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNDIsIE1hdGgubWluKHcsIGgpICogMC4xMiwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjc4KTtcbiAgICBpZiAoaXNUaXRsZVNjcmVlbikge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNywgMTQsIDI4LCAwLjI1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNCwgOCwgMTgsIDAuODQpJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDgsIDE1LCAzMCwgMC42MiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQsIDgsIDE2LCAwLjkyKScpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBPbiB0aXRsZSBzY3JlZW4sIGRyYXcgYSBsaXZlIGdsb3dpbmcgYW5pbWF0ZWQgc3BlY3RyYWwgd2F2ZSBhY3Jvc3MgdGhlIGNoYW1iZXJcbiAgICBpZiAoaXNUaXRsZVNjcmVlbikge1xuICAgICAgdGhpcy5yZW5kZXJUaXRsZVNwZWN0cnVtUmliYm9uKGN0eCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGZsb2F0aW5nIG9ic2VydmF0b3J5IG1vdGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgcC5waGFzZSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5odWU7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBwLmFscGhhICogcHVsc2UgKiAoaXNUaXRsZVNjcmVlbiA/IDEgOiAwLjY1KTtcbiAgICAgIGN0eC5hcmMocC54ICogdywgcC55ICogaCwgcC5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZVNwZWN0cnVtUmliYm9uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VZID0gaCAqIDAuNjQ7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY29uc3Qgc3RlcHMgPSAxMjA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHggPSB0ICogdztcbiAgICAgIGNvbnN0IHBlYWsxID0gTWF0aC5leHAoLU1hdGgucG93KCh0IC0gMC4yMikgLyAwLjAzMiwgMikpICogNTI7XG4gICAgICBjb25zdCBwZWFrMiA9IE1hdGguZXhwKC1NYXRoLnBvdygodCAtIDAuNDYpIC8gMC4wNCwgMikpICogNjg7XG4gICAgICBjb25zdCBwZWFrMyA9IE1hdGguZXhwKC1NYXRoLnBvdygodCAtIDAuNzEpIC8gMC4wMzYsIDIpKSAqIDU4O1xuICAgICAgY29uc3QgcGVhazQgPSBNYXRoLmV4cCgtTWF0aC5wb3coKHQgLSAwLjg0KSAvIDAuMDI4LCAyKSkgKiA0MjtcbiAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0ICogMTYgKyB0aGlzLnRpbWUgKiAxLjQpICogNSArIE1hdGguY29zKHQgKiAyOCAtIHRoaXMudGltZSAqIDAuOSkgKiAzO1xuICAgICAgY29uc3QgeSA9IGJhc2VZIC0gKHBlYWsxICsgcGVhazIgKyBwZWFrMyArIHBlYWs0KSAqICgwLjg1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDEuMSArIHQgKiA1KSkgKyB3YXZlO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyMzOGJkZjgnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHQVNfREVGSU5JVElPTlMsIEdBU19PUkRFUiB9IGZyb20gJy4uL2RhdGEvZ2FzZXMnO1xuaW1wb3J0IHR5cGUgeyBDYXNlRGVmaW5pdGlvbiwgR2FzSWQsIEluc3RydW1lbnRNb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNwZWN0cnVtUG9pbnQge1xuICB1bTogbnVtYmVyO1xuICBwcG06IG51bWJlcjtcbiAgZXJyUHBtOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTcGVjdHJvZ3JhcGhSZW5kZXJlciB7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDY0MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAyODA7XG4gIHByaXZhdGUgY3VycmVudENhc2U6IENhc2VEZWZpbml0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlR2FzZXMgPSBuZXcgU2V0PEdhc0lkPigpO1xuICBwcml2YXRlIGZsYXNoR2FzZXMgPSBuZXcgU2V0PEdhc0lkPigpO1xuICBwcml2YXRlIGZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGluc3RydW1lbnRNb2RlOiBJbnN0cnVtZW50TW9kZSA9ICdqd3N0JztcbiAgcHJpdmF0ZSB6b29tZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY2FuUHJvZ3Jlc3MgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuXG4gIHByaXZhdGUgaG92ZXJYOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3Zlclk6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNhY2hlZFBvaW50czogU3BlY3RydW1Qb2ludFtdID0gW107XG4gIHByaXZhdGUgY2FjaGVLZXkgPSAnJztcblxuICBwcml2YXRlIHJlYWRvbmx5IHBhZCA9IHsgbGVmdDogNTIsIHJpZ2h0OiAxOCwgdG9wOiAzMCwgYm90dG9tOiAzNCB9O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBzcGVjdHJvZ3JhcGgnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIGNvbnN0IGhhbmRsZVBvaW50ZXJNb3ZlID0gKGV2OiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMuaG92ZXJYID0gZXYuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIHRoaXMuaG92ZXJZID0gZXYuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIH07XG4gICAgY29uc3QgaGFuZGxlUG9pbnRlckxlYXZlID0gKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlclggPSBudWxsO1xuICAgICAgdGhpcy5ob3ZlclkgPSBudWxsO1xuICAgIH07XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCBoYW5kbGVQb2ludGVyTW92ZSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBoYW5kbGVQb2ludGVyTW92ZSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgaGFuZGxlUG9pbnRlckxlYXZlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgyNjAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMTkwLCBNYXRoLmZsb29yKHJlY3QuaGVpZ2h0KSk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q2FzZShjOiBDYXNlRGVmaW5pdGlvbik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudENhc2UgPSBjO1xuICAgIHRoaXMuY2FjaGVLZXkgPSAnJztcbiAgICB0aGlzLnNjYW5Qcm9ncmVzcyA9IDA7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhdGUoYWN0aXZlR2FzZXM6IFNldDxHYXNJZD4sIG1vZGU6IEluc3RydW1lbnRNb2RlLCB6b29tZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUdhc2VzID0gbmV3IFNldChhY3RpdmVHYXNlcyk7XG4gICAgaWYgKHRoaXMuaW5zdHJ1bWVudE1vZGUgIT09IG1vZGUgfHwgdGhpcy56b29tZWQgIT09IHpvb21lZCkge1xuICAgICAgdGhpcy5pbnN0cnVtZW50TW9kZSA9IG1vZGU7XG4gICAgICB0aGlzLnpvb21lZCA9IHpvb21lZDtcbiAgICAgIHRoaXMuY2FjaGVLZXkgPSAnJztcbiAgICAgIHRoaXMuc2NhblByb2dyZXNzID0gMC4xNTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNjYW4oaGlnaGxpZ2h0R2FzZXM6IEdhc0lkW10gPSBbXSk6IHZvaWQge1xuICAgIHRoaXMuc2NhblByb2dyZXNzID0gMDtcbiAgICB0aGlzLmZsYXNoR2FzZXMgPSBuZXcgU2V0KGhpZ2hsaWdodEdhc2VzKTtcbiAgICB0aGlzLmZsYXNoVGltZXIgPSAyLjY7XG4gIH1cblxuICBwdWJsaWMgc2V0Q3Vyc29yTm9ybShub3JtOiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKG5vcm0gPT09IG51bGwpIHtcbiAgICAgIHRoaXMuaG92ZXJYID0gbnVsbDtcbiAgICAgIHRoaXMuaG92ZXJZID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIG5vcm0pKTtcbiAgICBjb25zdCB7IGxlZnQsIHJpZ2h0LCB0b3AsIGJvdHRvbSB9ID0gdGhpcy5wYWQ7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgxMCwgdGhpcy53aWR0aCAtIGxlZnQgLSByaWdodCk7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCgxMCwgdGhpcy5oZWlnaHQgLSB0b3AgLSBib3R0b20pO1xuICAgIHRoaXMuaG92ZXJYID0gbGVmdCArIGNsYW1wZWQgKiBwbG90VztcbiAgICB0aGlzLmhvdmVyWSA9IHRvcCArIHBsb3RIICogMC40NTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5zY2FuUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICB0aGlzLnNjYW5Qcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuc2NhblByb2dyZXNzICsgZHQgKiAxLjQ1KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZmxhc2hUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLmZsYXNoVGltZXIgPT09IDApIHRoaXMuZmxhc2hHYXNlcy5jbGVhcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UmFuZ2UoKTogW251bWJlciwgbnVtYmVyXSB7XG4gICAgaWYgKHRoaXMuem9vbWVkICYmIHRoaXMuY3VycmVudENhc2UpIHtcbiAgICAgIHJldHVybiB0aGlzLmN1cnJlbnRDYXNlLnpvb21SYW5nZVVtO1xuICAgIH1cbiAgICByZXR1cm4gWzAuNSwgMTEuMl07XG4gIH1cblxuICAvKiogUGllY2V3aXNlLWxvZyBtYXBwaW5nIHNvIG9wdGljYWwgTzIgKDAuNzYgdW0pIGFuZCBtaWQtSVIgKDRcdTIwMTMxMCB1bSkgYXJlIGJvdGggY3Jpc3AgKi9cbiAgcHJpdmF0ZSB1bVRvTm9ybSh1bTogbnVtYmVyLCBtaW5VbTogbnVtYmVyLCBtYXhVbTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy56b29tZWQpIHtcbiAgICAgIHJldHVybiAodW0gLSBtaW5VbSkgLyBNYXRoLm1heCgwLjAwMSwgbWF4VW0gLSBtaW5VbSk7XG4gICAgfVxuICAgIGNvbnN0IGEgPSBNYXRoLmxvZyhtaW5VbSArIDAuNjUpO1xuICAgIGNvbnN0IGIgPSBNYXRoLmxvZyhtYXhVbSArIDAuNjUpO1xuICAgIHJldHVybiAoTWF0aC5sb2coTWF0aC5tYXgoMC4xLCB1bSkgKyAwLjY1KSAtIGEpIC8gKGIgLSBhKTtcbiAgfVxuXG4gIHByaXZhdGUgbm9ybVRvVW0obm9ybTogbnVtYmVyLCBtaW5VbTogbnVtYmVyLCBtYXhVbTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy56b29tZWQpIHtcbiAgICAgIHJldHVybiBtaW5VbSArIG5vcm0gKiAobWF4VW0gLSBtaW5VbSk7XG4gICAgfVxuICAgIGNvbnN0IGEgPSBNYXRoLmxvZyhtaW5VbSArIDAuNjUpO1xuICAgIGNvbnN0IGIgPSBNYXRoLmxvZyhtYXhVbSArIDAuNjUpO1xuICAgIHJldHVybiBNYXRoLmV4cChhICsgbm9ybSAqIChiIC0gYSkpIC0gMC42NTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZGVkTm9pc2Uoc2VlZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCB4ID0gTWF0aC5zaW4oc2VlZCAqIDEyLjk4OTggKyA3OC4yMzMpICogNDM3NTguNTQ1MztcbiAgICByZXR1cm4gKHggLSBNYXRoLmZsb29yKHgpKSAqIDIgLSAxO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBvaW50cygpOiBTcGVjdHJ1bVBvaW50W10ge1xuICAgIGlmICghdGhpcy5jdXJyZW50Q2FzZSkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRDYXNlO1xuICAgIGNvbnN0IFttaW5VbSwgbWF4VW1dID0gdGhpcy5nZXRSYW5nZSgpO1xuICAgIGNvbnN0IGtleSA9IGAke2MuaWR9fCR7dGhpcy5pbnN0cnVtZW50TW9kZX18JHt0aGlzLnpvb21lZH1gO1xuICAgIGlmIChrZXkgPT09IHRoaXMuY2FjaGVLZXkgJiYgdGhpcy5jYWNoZWRQb2ludHMubGVuZ3RoID4gMCkge1xuICAgICAgcmV0dXJuIHRoaXMuY2FjaGVkUG9pbnRzO1xuICAgIH1cblxuICAgIGNvbnN0IGlzSHdvID0gdGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2h3byc7XG4gICAgY29uc3QgbnVtU2FtcGxlcyA9IGlzSHdvID8gMTQ4IDogYy5yZXF1aXJlc0h3byA/IDU0IDogODg7XG4gICAgY29uc3QgYnJvYWRlbiA9IGlzSHdvID8gMC44NSA6IGMucmVxdWlyZXNId28gPyAyLjQ1IDogMS4xODtcbiAgICBjb25zdCBub2lzZUFtcCA9IGlzSHdvID8gYy5od29Ob2lzZVBwbSA6IGMuandzdE5vaXNlUHBtO1xuICAgIGNvbnN0IGJhc2VQcG0gPSAyMiArIGMuaGF6ZUxldmVsICogMjg7XG4gICAgY29uc3QgaGF6ZVNjYWxlID0gMSAtIGMuaGF6ZUxldmVsICogMC42ODtcblxuICAgIGNvbnN0IHB0czogU3BlY3RydW1Qb2ludFtdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBudW1TYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IG5vcm0gPSBpIC8gKG51bVNhbXBsZXMgLSAxKTtcbiAgICAgIGNvbnN0IHVtID0gdGhpcy5ub3JtVG9VbShub3JtLCBtaW5VbSwgbWF4VW0pO1xuICAgICAgbGV0IHNpZ25hbCA9IGJhc2VQcG07XG5cbiAgICAgIGZvciAoY29uc3QgZ2FzSWQgb2YgR0FTX09SREVSKSB7XG4gICAgICAgIGNvbnN0IGFidW5kID0gYy5hYnVuZGFuY2VzW2dhc0lkXSA/PyAwO1xuICAgICAgICBpZiAoYWJ1bmQgPD0gMCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGRlZiA9IEdBU19ERUZJTklUSU9OU1tnYXNJZF07XG4gICAgICAgIGZvciAoY29uc3QgYmFuZCBvZiBkZWYuYmFuZHMpIHtcbiAgICAgICAgICBjb25zdCBzaWdtYSA9IChiYW5kLndpZHRoVW0gKiBicm9hZGVuKSAvIDIuMjtcbiAgICAgICAgICBjb25zdCBkID0gKHVtIC0gYmFuZC5jZW50ZXJVbSkgLyBzaWdtYTtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMoZCkgPCA0LjUpIHtcbiAgICAgICAgICAgIGNvbnN0IGFtcCA9IDExMiAqIGFidW5kICogYmFuZC5zdHJlbmd0aCAqIGhhemVTY2FsZTtcbiAgICAgICAgICAgIHNpZ25hbCArPSBhbXAgKiBNYXRoLmV4cCgtMC41ICogZCAqIGQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmlzdGljIGluc3RydW1lbnQgbm9pc2Ugc28gdGhlIGNoYXJ0IGRvZXNuJ3Qgaml0dGVyIHJhbmRvbWx5XG4gICAgICBjb25zdCBuID0gdGhpcy5zZWVkZWROb2lzZShpICogMS4zNyArIGMuY2FzZU51bWJlciAqIDQxLjIgKyAoaXNId28gPyA3IDogMykpO1xuICAgICAgY29uc3QgcHBtID0gTWF0aC5tYXgoOCwgc2lnbmFsICsgbiAqIG5vaXNlQW1wKTtcbiAgICAgIGNvbnN0IGVyclBwbSA9IGlzSHdvID8gYy5od29Ob2lzZVBwbSAqIDEuMTUgOiBjLmp3c3ROb2lzZVBwbSAqIDEuMjU7XG4gICAgICBwdHMucHVzaCh7IHVtLCBwcG0sIGVyclBwbSB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNhY2hlZFBvaW50cyA9IHB0cztcbiAgICB0aGlzLmNhY2hlS2V5ID0ga2V5O1xuICAgIHJldHVybiBwdHM7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjb25zdCB7IGxlZnQsIHJpZ2h0LCB0b3AsIGJvdHRvbSB9ID0gdGhpcy5wYWQ7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgxMCwgdyAtIGxlZnQgLSByaWdodCk7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCgxMCwgaCAtIHRvcCAtIGJvdHRvbSk7XG5cbiAgICAvLyBQYW5lbCBiYWNrZHJvcFxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gICAgY29uc3QgYmcgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAsICcjMDkxMjI0Jyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjMDYwYzE4Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGlmICghdGhpcy5jdXJyZW50Q2FzZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgW21pblVtLCBtYXhVbV0gPSB0aGlzLmdldFJhbmdlKCk7XG4gICAgY29uc3QgbWF4UHBtID0gMTY1O1xuICAgIGNvbnN0IHBvaW50cyA9IHRoaXMuYnVpbGRQb2ludHMoKTtcblxuICAgIGNvbnN0IHhPZiA9ICh1bTogbnVtYmVyKSA9PiBsZWZ0ICsgdGhpcy51bVRvTm9ybSh1bSwgbWluVW0sIG1heFVtKSAqIHBsb3RXO1xuICAgIGNvbnN0IHlPZiA9IChwcG06IG51bWJlcikgPT4gdG9wICsgcGxvdEggLSAoTWF0aC5taW4obWF4UHBtLCBNYXRoLm1heCgwLCBwcG0pKSAvIG1heFBwbSkgKiBwbG90SDtcblxuICAgIC8vIEdyaWQgbGluZXMgKFkpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOGRhMmMwJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgZm9yIChjb25zdCBwcG0gb2YgWzAsIDQwLCA4MCwgMTIwLCAxNjBdKSB7XG4gICAgICBjb25zdCB5ID0geU9mKHBwbSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGxlZnQsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhsZWZ0ICsgcGxvdFcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3BwbX1gLCBsZWZ0IC0gOCwgeSk7XG4gICAgfVxuXG4gICAgLy8gWSBheGlzIHRpdGxlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKDE0LCB0b3AgKyBwbG90SCAqIDAuNSk7XG4gICAgY3R4LnJvdGF0ZSgtTWF0aC5QSSAvIDIpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdBQlNPUlBUSU9OIChwcG0pJywgMCwgMCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEdyaWQgbGluZXMgKFgpXG4gICAgY29uc3QgdGlja3MgPSB0aGlzLnpvb21lZFxuICAgICAgPyB0aGlzLmNvbXB1dGVab29tVGlja3MobWluVW0sIG1heFVtKVxuICAgICAgOiBbMC43LCAxLjQsIDIuMywgMy4zLCA0LjUsIDYuMywgNy43LCA5LjYsIDExLjBdO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgZm9yIChjb25zdCB1bSBvZiB0aWNrcykge1xuICAgICAgaWYgKHVtIDwgbWluVW0gfHwgdW0gPiBtYXhVbSkgY29udGludWU7XG4gICAgICBjb25zdCB4ID0geE9mKHVtKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTEpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgdG9wKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgdG9wICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOGRhMmMwJztcbiAgICAgIGN0eC5maWxsVGV4dChgJHt1bS50b0ZpeGVkKDEpfWAsIHgsIHRvcCArIHBsb3RIICsgNik7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoJ1dBVkVMRU5HVEggKFx1MDBCNW0gXHUyMDE0IE1pY3JvbnMpJywgbGVmdCArIHBsb3RXICogMC41LCBoIC0gMTMpO1xuXG4gICAgLy8gQWN0aXZlICYgZmxhc2hpbmcgcmVmZXJlbmNlIGdhcyBvdmVybGF5IGJhbmRzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJlY3QobGVmdCwgdG9wLCBwbG90VywgcGxvdEgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBmb3IgKGNvbnN0IGdhc0lkIG9mIEdBU19PUkRFUikge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuYWN0aXZlR2FzZXMuaGFzKGdhc0lkKTtcbiAgICAgIGNvbnN0IGlzRmxhc2hpbmcgPSB0aGlzLmZsYXNoR2FzZXMuaGFzKGdhc0lkKSAmJiB0aGlzLmZsYXNoVGltZXIgPiAwO1xuICAgICAgaWYgKCFpc1NlbGVjdGVkICYmICFpc0ZsYXNoaW5nKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRlZiA9IEdBU19ERUZJTklUSU9OU1tnYXNJZF07XG4gICAgICBjb25zdCBwdWxzZSA9IGlzRmxhc2hpbmcgPyAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMudGltZSAqIDEwKSA6IDE7XG5cbiAgICAgIGZvciAoY29uc3QgYmFuZCBvZiBkZWYuYmFuZHMpIHtcbiAgICAgICAgaWYgKGJhbmQuY2VudGVyVW0gKyBiYW5kLndpZHRoVW0gPCBtaW5VbSB8fCBiYW5kLmNlbnRlclVtIC0gYmFuZC53aWR0aFVtID4gbWF4VW0pIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB4MSA9IHhPZihNYXRoLm1heChtaW5VbSwgYmFuZC5jZW50ZXJVbSAtIGJhbmQud2lkdGhVbSAqIDAuNzIpKTtcbiAgICAgICAgY29uc3QgeDIgPSB4T2YoTWF0aC5taW4obWF4VW0sIGJhbmQuY2VudGVyVW0gKyBiYW5kLndpZHRoVW0gKiAwLjcyKSk7XG4gICAgICAgIGNvbnN0IGN4ID0geE9mKGJhbmQuY2VudGVyVW0pO1xuICAgICAgICBjb25zdCBidyA9IE1hdGgubWF4KDgsIHgyIC0geDEpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBkZWYuZ2xvdztcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gKGlzU2VsZWN0ZWQgPyAwLjc4IDogMC41NSkgKiBwdWxzZTtcbiAgICAgICAgY3R4LmZpbGxSZWN0KGN4IC0gYncgKiAwLjUsIHRvcCwgYncsIHBsb3RIKTtcblxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBkZWYuY29sb3I7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuOTIgKiBwdWxzZTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCAzXSk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhjeCwgdG9wICsgMTkpO1xuICAgICAgICBjdHgubGluZVRvKGN4LCB0b3AgKyBwbG90SCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgICAvLyBUb3AgZ2FzIHBpbGwgdGFnXG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDEgKiBwdWxzZTtcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjb25zdCBsYWJlbCA9IGRlZi5mb3JtdWxhO1xuICAgICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGggKyAxMjtcbiAgICAgICAgY29uc3QgcGlsbFggPSBNYXRoLm1heChsZWZ0ICsgMiwgTWF0aC5taW4obGVmdCArIHBsb3RXIC0gdHcgLSAyLCBjeCAtIHR3ICogMC41KSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MTIyNCc7XG4gICAgICAgIGN0eC5maWxsUmVjdChwaWxsWCwgdG9wICsgMiwgdHcsIDE3KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZGVmLmNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgICBjdHguc3Ryb2tlUmVjdChwaWxsWCwgdG9wICsgMiwgdHcsIDE3KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgcGlsbFggKyB0dyAqIDAuNSwgdG9wICsgMTAuNSk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAvLyBIYXplIGNlaWxpbmcgaW5kaWNhdG9yIGlmIGhpZ2ggaGF6ZVxuICAgIGlmICh0aGlzLmN1cnJlbnRDYXNlLmhhemVMZXZlbCA+IDAuMzUpIHtcbiAgICAgIGNvbnN0IGhhemVZID0geU9mKDIyICsgdGhpcy5jdXJyZW50Q2FzZS5oYXplTGV2ZWwgKiAyOCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTY3LCAxMzksIDI1MCwgMC4xMSknO1xuICAgICAgY3R4LmZpbGxSZWN0KGxlZnQsIGhhemVZLCBwbG90VywgdG9wICsgcGxvdEggLSBoYXplWSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjcsIDEzOSwgMjUwLCAwLjQ1KSc7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8obGVmdCwgaGF6ZVkpO1xuICAgICAgY3R4LmxpbmVUbyhsZWZ0ICsgcGxvdFcsIGhhemVZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjNGI1ZmQnO1xuICAgICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gICAgICBjdHguZmlsbFRleHQoJ1BIT1RPQ0hFTUlDQUwgSEFaRSBERUNLIChNVVRFUyBQRUFLUyknLCBsZWZ0ICsgOCwgaGF6ZVkgLSA0KTtcbiAgICB9XG5cbiAgICAvLyBTcGVjdHJ1bSBjdXJ2ZSBjbGlwcGVkIHRvIHNjYW5Qcm9ncmVzc1xuICAgIGNvbnN0IHNjYW5YID0gbGVmdCArIHBsb3RXICogdGhpcy5zY2FuUHJvZ3Jlc3M7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJlY3QobGVmdCwgdG9wLCBwbG90VyAqIHRoaXMuc2NhblByb2dyZXNzICsgMiwgcGxvdEgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBFcnJvciBiYXJzIChzYW1wbGVkIGV2ZXJ5IDJcdTIwMTMzIHBvaW50cyBmb3IgY2xlYW4gcmVhZGFiaWxpdHkpXG4gICAgY29uc3QgZXJyU3RyaWRlID0gdGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2h3bycgPyAzIDogMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgdGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2h3bydcbiAgICAgICAgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuMzYpJ1xuICAgICAgICA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMzgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9pbnRzLmxlbmd0aDsgaSArPSBlcnJTdHJpZGUpIHtcbiAgICAgIGNvbnN0IHAgPSBwb2ludHNbaV07XG4gICAgICBjb25zdCB4ID0geE9mKHAudW0pO1xuICAgICAgY29uc3QgeVRvcCA9IHlPZihwLnBwbSArIHAuZXJyUHBtKTtcbiAgICAgIGNvbnN0IHlCb3QgPSB5T2YocC5wcG0gLSBwLmVyclBwbSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHlUb3ApO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5Qm90KTtcbiAgICAgIGN0eC5tb3ZlVG8oeCAtIDIuNSwgeVRvcCk7XG4gICAgICBjdHgubGluZVRvKHggKyAyLjUsIHlUb3ApO1xuICAgICAgY3R4Lm1vdmVUbyh4IC0gMi41LCB5Qm90KTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDIuNSwgeUJvdCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQXJlYSBmaWxsIHVuZGVyIHNwZWN0cnVtXG4gICAgY29uc3QgaXNId28gPSB0aGlzLmluc3RydW1lbnRNb2RlID09PSAnaHdvJztcbiAgICBjb25zdCBhcmVhR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCB0b3AsIDAsIHRvcCArIHBsb3RIKTtcbiAgICBpZiAoaXNId28pIHtcbiAgICAgIGFyZWFHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1MiwgMjExLCAxNTMsIDAuMzQpJyk7XG4gICAgICBhcmVhR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjAyKScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhcmVhR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjMwKScpO1xuICAgICAgYXJlYUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wMiknKTtcbiAgICB9XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgcG9pbnRzLmZvckVhY2goKHAsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IHhPZihwLnVtKTtcbiAgICAgIGNvbnN0IHkgPSB5T2YocC5wcG0pO1xuICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9KTtcbiAgICBpZiAocG9pbnRzLmxlbmd0aCA+IDApIHtcbiAgICAgIGN0eC5saW5lVG8oeE9mKHBvaW50c1twb2ludHMubGVuZ3RoIC0gMV0udW0pLCB0b3AgKyBwbG90SCk7XG4gICAgICBjdHgubGluZVRvKHhPZihwb2ludHNbMF0udW0pLCB0b3AgKyBwbG90SCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYXJlYUdyYWQ7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIE1haW4gbHVtaW5vdXMgc3BlY3RyYWwgbGluZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBwb2ludHMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB4ID0geE9mKHAudW0pO1xuICAgICAgY29uc3QgeSA9IHlPZihwLnBwbSk7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH0pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzSHdvID8gJyMzNGQzOTknIDogJyMzOGJkZjgnO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0h3byA/IDIuNCA6IDIuMTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBpc0h3byA/ICcjMzRkMzk5JyA6ICcjMzhiZGY4JztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBEYXRhIHBvaW50IG5vZGVzXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzSHdvID8gJyNhN2YzZDAnIDogJyNiYWU2ZmQnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9pbnRzLmxlbmd0aDsgaSArPSBlcnJTdHJpZGUpIHtcbiAgICAgIGNvbnN0IHAgPSBwb2ludHNbaV07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHhPZihwLnVtKSwgeU9mKHAucHBtKSwgaXNId28gPyAyLjEgOiAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBBbmltYXRlZCBzY2FuIGJlYW1cbiAgICBpZiAodGhpcy5zY2FuUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICBjb25zdCBiZWFtR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChzY2FuWCAtIDI4LCAwLCBzY2FuWCArIDQsIDApO1xuICAgICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMCknKTtcbiAgICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNTUpJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYmVhbUdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3Qoc2NhblggLSAyOCwgdG9wLCAzMiwgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3ZGQzZmMnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHNjYW5YLCB0b3ApO1xuICAgICAgY3R4LmxpbmVUbyhzY2FuWCwgdG9wICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBwbG90IGNsaXBcblxuICAgIC8vIFBsb3QgYm9yZGVyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZVJlY3QobGVmdCwgdG9wLCBwbG90VywgcGxvdEgpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgaG92ZXIgLyB0YXAgY3Jvc3NoYWlyIGluc3BlY3RvclxuICAgIGlmIChcbiAgICAgIHRoaXMuaG92ZXJYICE9PSBudWxsICYmXG4gICAgICB0aGlzLmhvdmVyWSAhPT0gbnVsbCAmJlxuICAgICAgdGhpcy5ob3ZlclggPj0gbGVmdCAmJlxuICAgICAgdGhpcy5ob3ZlclggPD0gbGVmdCArIHBsb3RXICYmXG4gICAgICB0aGlzLmhvdmVyWSA+PSB0b3AgJiZcbiAgICAgIHRoaXMuaG92ZXJZIDw9IHRvcCArIHBsb3RIXG4gICAgKSB7XG4gICAgICBjb25zdCBub3JtID0gKHRoaXMuaG92ZXJYIC0gbGVmdCkgLyBwbG90VztcbiAgICAgIGNvbnN0IGhvdmVyVW0gPSB0aGlzLm5vcm1Ub1VtKG5vcm0sIG1pblVtLCBtYXhVbSk7XG4gICAgICBsZXQgbmVhcmVzdCA9IHBvaW50c1swXTtcbiAgICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgICAgZm9yIChjb25zdCBwIG9mIHBvaW50cykge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMocC51bSAtIGhvdmVyVW0pO1xuICAgICAgICBpZiAoZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkaXN0O1xuICAgICAgICAgIG5lYXJlc3QgPSBwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAobmVhcmVzdCkge1xuICAgICAgICBjb25zdCBueCA9IHhPZihuZWFyZXN0LnVtKTtcbiAgICAgICAgY29uc3QgbnkgPSB5T2YobmVhcmVzdC5wcG0pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNjUpJztcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFszLCAzXSk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8obngsIHRvcCk7XG4gICAgICAgIGN0eC5saW5lVG8obngsIHRvcCArIHBsb3RIKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhueCwgbnksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIC8vIEZpbmQgbWF0Y2hpbmcgcmVmZXJlbmNlIGJhbmRzIGF0IHRoaXMgd2F2ZWxlbmd0aFxuICAgICAgICBjb25zdCBtYXRjaGVzOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgICBmb3IgKGNvbnN0IGdpZCBvZiBHQVNfT1JERVIpIHtcbiAgICAgICAgICBjb25zdCBkZWYgPSBHQVNfREVGSU5JVElPTlNbZ2lkXTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGIgb2YgZGVmLmJhbmRzKSB7XG4gICAgICAgICAgICBpZiAoTWF0aC5hYnMoYi5jZW50ZXJVbSAtIG5lYXJlc3QudW0pIDw9IGIud2lkdGhVbSAqIDAuOTUpIHtcbiAgICAgICAgICAgICAgbWF0Y2hlcy5wdXNoKGRlZi5mb3JtdWxhKTtcbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHRpcExpbmUxID0gYCR7bmVhcmVzdC51bS50b0ZpeGVkKDIpfSBcdTAwQjVtICBcdTIwMjIgICR7TWF0aC5yb3VuZChuZWFyZXN0LnBwbSl9IFx1MDBCMSAke01hdGgucm91bmQobmVhcmVzdC5lcnJQcG0pfSBwcG1gO1xuICAgICAgICBjb25zdCB0aXBMaW5lMiA9IG1hdGNoZXMubGVuZ3RoID4gMCA/IGBCYW5kIHpvbmU6ICR7bWF0Y2hlcy5qb2luKCcsICcpfWAgOiAnQmFzZWxpbmUgY29udGludXVtJztcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjb25zdCBib3hXID0gTWF0aC5tYXgoY3R4Lm1lYXN1cmVUZXh0KHRpcExpbmUxKS53aWR0aCwgY3R4Lm1lYXN1cmVUZXh0KHRpcExpbmUyKS53aWR0aCkgKyAxODtcbiAgICAgICAgY29uc3QgYm94SCA9IDM4O1xuICAgICAgICBjb25zdCBieCA9IG54ICsgMTIgKyBib3hXID4gbGVmdCArIHBsb3RXID8gbnggLSBib3hXIC0gMTIgOiBueCArIDEyO1xuICAgICAgICBjb25zdCBieSA9IE1hdGgubWF4KHRvcCArIDYsIE1hdGgubWluKHRvcCArIHBsb3RIIC0gYm94SCAtIDYsIG55IC0gMTkpKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMTUsIDI5LCAwLjk0KSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC42KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICBjdHguZmlsbFJlY3QoYngsIGJ5LCBib3hXLCBib3hIKTtcbiAgICAgICAgY3R4LnN0cm9rZVJlY3QoYngsIGJ5LCBib3hXLCBib3hIKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgICAgIGN0eC5maWxsVGV4dCh0aXBMaW5lMSwgYnggKyA5LCBieSArIDYpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gbWF0Y2hlcy5sZW5ndGggPiAwID8gJyMzNGQzOTknIDogJyM5NGEzYjgnO1xuICAgICAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHguZmlsbFRleHQodGlwTGluZTIsIGJ4ICsgOSwgYnkgKyAyMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlWm9vbVRpY2tzKG1pblVtOiBudW1iZXIsIG1heFVtOiBudW1iZXIpOiBudW1iZXJbXSB7XG4gICAgY29uc3Qgb3V0OiBudW1iZXJbXSA9IFtdO1xuICAgIGNvbnN0IHN0ZXAgPSAobWF4VW0gLSBtaW5VbSkgLyA1O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDU7IGkrKykge1xuICAgICAgb3V0LnB1c2goTnVtYmVyKChtaW5VbSArIGkgKiBzdGVwKS50b0ZpeGVkKDEpKSk7XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENyb3NzRXhhbUlkLCBHYXNJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBUdXRvcmlhbFN0ZXBJbmZvIHtcbiAgc3RlcDogbnVtYmVyO1xuICB0b3RhbFN0ZXBzOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGluc3RydWN0aW9uOiBzdHJpbmc7XG4gIGhpZ2hsaWdodFNlbGVjdG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUdXRvcmlhbFN0ZXAoXG4gIGlzVHV0b3JpYWxDYXNlOiBib29sZWFuLFxuICBhY3RpdmVHYXNlczogU2V0PEdhc0lkPixcbiAgY29tcGxldGVkRXhhbXM6IFNldDxDcm9zc0V4YW1JZD4sXG4pOiBUdXRvcmlhbFN0ZXBJbmZvIHwgbnVsbCB7XG4gIGlmICghaXNUdXRvcmlhbENhc2UpIHJldHVybiBudWxsO1xuXG4gIGNvbnN0IGhhc08yQW5kQ2g0ID0gYWN0aXZlR2FzZXMuaGFzKCdPMicpICYmIGFjdGl2ZUdhc2VzLmhhcygnQ0g0Jyk7XG4gIGlmICghaGFzTzJBbmRDaDQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc3RlcDogMSxcbiAgICAgIHRvdGFsU3RlcHM6IDQsXG4gICAgICB0aXRsZTogJ1N0ZXAgMSBvZiA0IFx1MjAyMiBNYXRjaCB0aGUgR2FzIEJhcmNvZGVzJyxcbiAgICAgIGluc3RydWN0aW9uOlxuICAgICAgICAnQ2xpY2sgYm90aCBPXHUyMDgyIChPeHlnZW4pIGFuZCBDSFx1MjA4NCAoTWV0aGFuZSkgYmVsb3cgdGhlIHNwZWN0cm9ncmFwaCB0byBvdmVybGF5IHRoZWlyIHJlZmVyZW5jZSBiYW5kcyBhbmQgc2VlIGlmIHRoZXkgbWF0Y2ggVmVyaWRpYS00Ylx1MjAxOXMgdGFsbCBwZWFrcyEnLFxuICAgICAgaGlnaGxpZ2h0U2VsZWN0b3I6ICcjZ2FzLWJhcicsXG4gICAgfTtcbiAgfVxuXG4gIGlmICghY29tcGxldGVkRXhhbXMuaGFzKCd1dicpKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN0ZXA6IDIsXG4gICAgICB0b3RhbFN0ZXBzOiA0LFxuICAgICAgdGl0bGU6ICdTdGVwIDIgb2YgNCBcdTIwMjIgQ3Jvc3MtRXhhbWluZSB0aGUgSG9zdCBTdGFyJyxcbiAgICAgIGluc3RydWN0aW9uOlxuICAgICAgICAnR3JlYXQgbWF0Y2ghIFJlbWVtYmVyOiBPeHlnZW4gYWxvbmUgY2FuIGJlIGZha2VkIGJ5IGhhcnNoIFVWIHN0YXJsaWdodC4gQ2xpY2sgXCJDaGVjayBVViBQaG90b2x5c2lzXCIgb24gdGhlIEV2aWRlbmNlIERlc2sgdG8gaW5zcGVjdCB0aGUgc3Rhci4nLFxuICAgICAgaGlnaGxpZ2h0U2VsZWN0b3I6ICdbZGF0YS1leGFtPVwidXZcIl0nLFxuICAgIH07XG4gIH1cblxuICBpZiAoIWNvbXBsZXRlZEV4YW1zLmhhcygnZGlzZXF1aWxpYnJpdW0nKSkge1xuICAgIHJldHVybiB7XG4gICAgICBzdGVwOiAzLFxuICAgICAgdG90YWxTdGVwczogNCxcbiAgICAgIHRpdGxlOiAnU3RlcCAzIG9mIDQgXHUyMDIyIFRlc3QgQ2hlbWljYWwgRGlzZXF1aWxpYnJpdW0nLFxuICAgICAgaW5zdHJ1Y3Rpb246XG4gICAgICAgICdUaGUgc3RhciBpcyBjYWxtISBOb3cgY2xpY2sgXCJDaGVjayBDaGVtaWNhbCBEaXNlcXVpbGlicml1bVwiIHRvIHRlc3Qgd2hldGhlciBPXHUyMDgyIGFuZCBDSFx1MjA4NCBjb2V4aXN0aW5nIHJlcXVpcmVzIGFjdGl2ZSBsaWZlLicsXG4gICAgICBoaWdobGlnaHRTZWxlY3RvcjogJ1tkYXRhLWV4YW09XCJkaXNlcXVpbGlicml1bVwiXScsXG4gICAgfTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc3RlcDogNCxcbiAgICB0b3RhbFN0ZXBzOiA0LFxuICAgIHRpdGxlOiAnU3RlcCA0IG9mIDQgXHUyMDIyIERlbGl2ZXIgWW91ciBGaXJzdCBSdWxpbmcnLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ0FsbCBjbHVlcyBwb2ludCB0byBsaWZlISBTZWxlY3QgXCJDZXJ0aWZ5IEJpb3NpZ25hdHVyZSAoTGlmZSlcIiwgY2hvb3NlIHRoZSBtYXRjaGluZyBzY2llbnRpZmljIHJlYXNvbiwgYW5kIGNsaWNrIFwiU0xBTSBHQVZFTCAmIFJVTEVcIiEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI3ZlcmRpY3QtcGFuZWwnLFxuICB9O1xufVxuIiwgImltcG9ydCB7IGRlbGV0ZVN0YXRlLCBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ291cnRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ0FTRVMgfSBmcm9tICcuL2RhdGEvY2FzZXMnO1xuaW1wb3J0IHsgR0FTX0RFRklOSVRJT05TLCBHQVNfT1JERVIgfSBmcm9tICcuL2RhdGEvZ2FzZXMnO1xuaW1wb3J0IHsgQ09OQ0VQVF9QT1BVUFMsIEdMT1NTQVJZX0VOVFJJRVMgfSBmcm9tICcuL2RhdGEvZ2xvc3NhcnknO1xuaW1wb3J0IHsgQ291cnRyb29tQmFja2dyb3VuZCB9IGZyb20gJy4vcmVuZGVyL2JhY2tncm91bmQnO1xuaW1wb3J0IHsgU3BlY3Ryb2dyYXBoUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci9zcGVjdHJvZ3JhcGgnO1xuaW1wb3J0IHR5cGUge1xuICBDYXNlRGVmaW5pdGlvbixcbiAgQ3Jvc3NFeGFtSWQsXG4gIEdhc0lkLFxuICBJbnN0cnVtZW50TW9kZSxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxuICBWZXJkaWN0SWQsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0VHV0b3JpYWxTdGVwIH0gZnJvbSAnLi91aS90dXRvcmlhbCc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3NwZWN0cnVtX29uX3RyaWFsX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjdXJyZW50Q2FzZUluZGV4OiAwLFxuICByZXB1dGF0aW9uOiAxMDAsXG4gIHNjb3JlOiAwLFxuICBod29VbmxvY2tlZDogZmFsc2UsXG4gIHVubG9ja2VkR2xvc3NhcnlJZHM6IFsndHJhbnNtaXNzaW9uX3NwZWN0cnVtJywgJ2Jpb3NpZ25hdHVyZScsICdkaXNlcXVpbGlicml1bSddLFxuICBzZWVuQ29uY2VwdElkczogW10sXG4gIGNvbXBsZXRlZENhc2VzOiBbXSxcbn07XG5cbmNsYXNzIFNwZWN0cnVtT25UcmlhbEdhbWUge1xuICBwcml2YXRlIHJlYWRvbmx5IGF1ZGlvID0gbmV3IENvdXJ0QXVkaW8oKTtcbiAgcHJpdmF0ZSByZWFkb25seSBiZzogQ291cnRyb29tQmFja2dyb3VuZDtcbiAgcHJpdmF0ZSByZWFkb25seSBzcGVjdHJvZ3JhcGg6IFNwZWN0cm9ncmFwaFJlbmRlcmVyO1xuICBwcml2YXRlIHJlYWRvbmx5IHBsYW5ldENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGxhbmV0Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGxhbmV0U2hlZXQgPSBuZXcgSW1hZ2UoKTtcbiAgcHJpdmF0ZSBwbGFuZXRTaGVldFJlYWR5ID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGhhc0V4aXN0aW5nU2F2ZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgYWN0aXZlR2FzZXMgPSBuZXcgU2V0PEdhc0lkPigpO1xuICBwcml2YXRlIGNvbXBsZXRlZEV4YW1zID0gbmV3IFNldDxDcm9zc0V4YW1JZD4oKTtcbiAgcHJpdmF0ZSBpbnN0cnVtZW50TW9kZTogSW5zdHJ1bWVudE1vZGUgPSAnandzdCc7XG4gIHByaXZhdGUgem9vbWVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRWZXJkaWN0OiBWZXJkaWN0SWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFJlYXNvbklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtb2RhbE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJzb3JOb3JtOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgcmVhZG9ubHkgZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbEdhbWVTaGVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLXNoZWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsQnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxCdG5Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udGludWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBlbEhkckNhc2VOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGRyLWNhc2UtbnVtJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsSGRyUGxhbmV0TmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZHItcGxhbmV0LW5hbWUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxIZHJTdGFyUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZHItc3Rhci1waWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsSGRyUmVwVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hkci1yZXAtdmFsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsSGRyUmVwRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZHItcmVwLWZpbGwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxIZHJTY29yZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZHItc2NvcmUtdmFsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsR2xvc3NhcnlDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1jb3VudCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFR1dG9yaWFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3RlcC10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLXRleHQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxDYXNlU3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FzZS1zdWJ0aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbEJ0bkp3c3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGUtandzdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGVsQnRuSHdvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLWh3bycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGVsQnRuWm9vbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9vbScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGVsR2FzQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhcy1iYXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxHYXNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhcy1oaW50JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsRG9zc2llclN0YXJOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItc3Rhci1uYW1lJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsQ2FzZUJyaWVmaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2UtYnJpZWZpbmcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxVdkxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3V2LWxhYmVsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsVXZGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3V2LWZpbGwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxDb250ZXh0R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250ZXh0LWdyaWQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxGaW5kaW5nc0xpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmluZGluZ3MtbGlzdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFJlYXNvbkxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhc29uLWxpc3QnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxHYXZlbFJlYWRpbmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXZlbC1yZWFkaW5lc3MnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxCdG5TbGFtR2F2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNsYW0tZ2F2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBlbE1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxNb2RhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbEdhdmVsRnggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F2ZWwtZngnKSE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgYmdDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmctY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3Qgc3BlY0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJ1bS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnBsYW5ldENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuZXQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3QgcEN0eCA9IHRoaXMucGxhbmV0Q2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFwQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIHBsYW5ldCBjYW52YXMnKTtcbiAgICB0aGlzLnBsYW5ldEN0eCA9IHBDdHg7XG5cbiAgICB0aGlzLmJnID0gbmV3IENvdXJ0cm9vbUJhY2tncm91bmQoYmdDYW52YXMpO1xuICAgIHRoaXMuc3BlY3Ryb2dyYXBoID0gbmV3IFNwZWN0cm9ncmFwaFJlbmRlcmVyKHNwZWNDYW52YXMpO1xuXG4gICAgdGhpcy5wbGFuZXRTaGVldC5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnBsYW5ldFNoZWV0UmVhZHkgPSB0cnVlO1xuICAgICAgdGhpcy5yZW5kZXJQbGFuZXRQcmV2aWV3KCk7XG4gICAgfTtcbiAgICB0aGlzLnBsYW5ldFNoZWV0LnNyYyA9ICdhc3NldHMvc3ByaXRlcy9wbGFuZXRzX3NoZWV0XzR4Mi5wbmcnO1xuXG4gICAgdGhpcy5idWlsZEdhc0J1dHRvbnMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5iZy5yZXNpemUoKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc3BlY3Ryb2dyYXBoLnJlc2l6ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gV2FpdCBmb3IgZm9udHMgdG8gYmUgcmVhZHkgYmVmb3JlIGNyaXNwIGNhbnZhcyBsYWJlbCByZW5kZXJpbmdcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICB2b2lkIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuc3BlY3Ryb2dyYXBoLnJlc2l6ZSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodHMpID0+IHRoaXMubG9vcCh0cykpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50Q2FzZSgpOiBDYXNlRGVmaW5pdGlvbiB7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oQ0FTRVMubGVuZ3RoIC0gMSwgdGhpcy5zYXZlLmN1cnJlbnRDYXNlSW5kZXgpKTtcbiAgICByZXR1cm4gQ0FTRVNbaWR4XTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhIHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcgJiYgTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5jdXJyZW50Q2FzZUluZGV4KSkge1xuICAgICAgdGhpcy5zYXZlID0ge1xuICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICBjdXJyZW50Q2FzZUluZGV4OiBNYXRoLm1heCgwLCBNYXRoLm1pbihDQVNFUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKGxvYWRlZC5jdXJyZW50Q2FzZUluZGV4KSkpLFxuICAgICAgICByZXB1dGF0aW9uOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLnJlcHV0YXRpb24pXG4gICAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIGxvYWRlZC5yZXB1dGF0aW9uKSlcbiAgICAgICAgICA6IDEwMCxcbiAgICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuc2NvcmUpID8gTWF0aC5tYXgoMCwgbG9hZGVkLnNjb3JlKSA6IDAsXG4gICAgICAgIHVubG9ja2VkR2xvc3NhcnlJZHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnVubG9ja2VkR2xvc3NhcnlJZHMpXG4gICAgICAgICAgPyBsb2FkZWQudW5sb2NrZWRHbG9zc2FyeUlkc1xuICAgICAgICAgIDogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZEdsb3NzYXJ5SWRzXSxcbiAgICAgICAgc2VlbkNvbmNlcHRJZHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnNlZW5Db25jZXB0SWRzKSA/IGxvYWRlZC5zZWVuQ29uY2VwdElkcyA6IFtdLFxuICAgICAgICBjb21wbGV0ZWRDYXNlczogQXJyYXkuaXNBcnJheShsb2FkZWQuY29tcGxldGVkQ2FzZXMpID8gbG9hZGVkLmNvbXBsZXRlZENhc2VzIDogW10sXG4gICAgICB9O1xuICAgICAgaWYgKHRoaXMuc2F2ZS5jdXJyZW50Q2FzZUluZGV4ID4gMCB8fCB0aGlzLnNhdmUuY29tcGxldGVkQ2FzZXMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLmhhc0V4aXN0aW5nU2F2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuZWxCdG5Db250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5lbEJ0bkNvbnRpbnVlLnRleHRDb250ZW50ID0gYENPTlRJTlVFIENBU0UgJHt0aGlzLnNhdmUuY3VycmVudENhc2VJbmRleH1gO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogdGhpcy5zYXZlIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuICAgIHRoaXMuc3luY0F1ZGlvQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR2FzQnV0dG9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmVsR2FzQmFyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZ2FzSWQgb2YgR0FTX09SREVSKSB7XG4gICAgICBjb25zdCBkZWYgPSBHQVNfREVGSU5JVElPTlNbZ2FzSWRdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdnYXMtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LmdhcyA9IGdhc0lkO1xuICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWdhcy1jb2xvcicsIGRlZi5jb2xvcik7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tZ2FzLWdsb3cnLCBkZWYuZ2xvdyk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiZ2FzLWRvdFwiPjwvc3Bhbj48c3Bhbj4ke2RlZi5mb3JtdWxhfTwvc3Bhbj48c3BhbiBjbGFzcz1cImdhcy1uYW1lXCI+JHtkZWYubmFtZX08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlR2FzKGdhc0lkKSk7XG4gICAgICB0aGlzLmVsR2FzQmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0V2l0aEZyZXNoID0gYXN5bmMgKCkgPT4ge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMuaGFzRXhpc3RpbmdTYXZlKSB7XG4gICAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgICAgICBhd2FpdCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gICAgICB9XG4gICAgICB0aGlzLmVudGVyQ291cnRyb29tKDApO1xuICAgIH07XG5cbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB2b2lkIHN0YXJ0V2l0aEZyZXNoKCkpO1xuICAgIHRoaXMuZWxCdG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGFzeW5jICgpID0+IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW50ZXJDb3VydHJvb20odGhpcy5zYXZlLmN1cnJlbnRDYXNlSW5kZXgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgYXN5bmMgKCkgPT4ge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNBdWRpb0J1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGFzeW5jICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgICAgYXdhaXQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuICAgICAgdGhpcy5lbnRlckNvdXJ0cm9vbSgwKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXItZ2FzZXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dhc09mZicpO1xuICAgICAgdGhpcy5hY3RpdmVHYXNlcy5jbGVhcigpO1xuICAgICAgdGhpcy5zeW5jR2FzQnV0dG9ucygpO1xuICAgICAgdGhpcy5zeW5jU3BlY3Ryb2dyYXBoKCk7XG4gICAgICB0aGlzLmVsR2FzSGludC50ZXh0Q29udGVudCA9XG4gICAgICAgICdBbGwgZ2FzIG92ZXJsYXlzIGNsZWFyZWQuIFRvZ2dsZSBhbnkgZ2FzIGFib3ZlIHRvIGNvbXBhcmUgaXRzIGJhcmNvZGUgYWdhaW5zdCB0aGUgc3BlY3RydW0uJztcbiAgICAgIHRoaXMudXBkYXRlVHV0b3JpYWxVSSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkp3c3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2p3c3QnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmluc3RydW1lbnRNb2RlID0gJ2p3c3QnO1xuICAgICAgdGhpcy56b29tZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3luY0luc3RydW1lbnRVSSgpO1xuICAgICAgdGhpcy5zeW5jU3BlY3Ryb2dyYXBoKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuSHdvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNhdmUuaHdvVW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgICB0aGlzLmVsR2FzSGludC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ1RoZSBIYWJpdGFibGUgV29ybGRzIE9ic2VydmF0b3J5IChIV08pIEhpZ2gtUmVzIEZpbHRlciB1bmxvY2tzIGluIENhc2UgNCEnO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2h3bycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnaHdvVXBncmFkZScpO1xuICAgICAgdGhpcy5pbnN0cnVtZW50TW9kZSA9ICdod28nO1xuICAgICAgdGhpcy5zeW5jSW5zdHJ1bWVudFVJKCk7XG4gICAgICB0aGlzLnN5bmNTcGVjdHJvZ3JhcGgoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5ab29tLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNhdmUuaHdvVW5sb2NrZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2NhbicpO1xuICAgICAgaWYgKHRoaXMuaW5zdHJ1bWVudE1vZGUgIT09ICdod28nKSB7XG4gICAgICAgIHRoaXMuaW5zdHJ1bWVudE1vZGUgPSAnaHdvJztcbiAgICAgIH1cbiAgICAgIHRoaXMuem9vbWVkID0gIXRoaXMuem9vbWVkO1xuICAgICAgdGhpcy5zeW5jSW5zdHJ1bWVudFVJKCk7XG4gICAgICB0aGlzLnN5bmNTcGVjdHJvZ3JhcGgoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZXhhbS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgZXhhbUlkID0gYnRuLmRhdGFzZXQuZXhhbSBhcyBDcm9zc0V4YW1JZDtcbiAgICAgICAgdGhpcy5ydW5Dcm9zc0V4YW0oZXhhbUlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy52ZXJkaWN0LWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRWZXJkaWN0ID0gYnRuLmRhdGFzZXQudmVyZGljdCBhcyBWZXJkaWN0SWQ7XG4gICAgICAgIHRoaXMuc3luY1ZlcmRpY3RVSSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuU2xhbUdhdmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdWJtaXRWZXJkaWN0KCkpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzOiBFbnRlci9TcGFjZSBvbiB0aXRsZSBzY3JlZW4sIEVzY2FwZSB0byBjbG9zZSBtb2RhbCxcbiAgICAvLyBBcnJvdy9XQVNEIHRvIHNjYW4gd2F2ZWxlbmd0aCBjdXJzb3IgYWNyb3NzIHRoZSBzcGVjdHJvZ3JhcGgsIDEtNyB0byB0b2dnbGUgZ2FzIG92ZXJsYXlzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHZvaWQgc3RhcnRXaXRoRnJlc2goKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiB0aGlzLm1vZGFsT3Blbikge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbE9wZW4pIHJldHVybjtcblxuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIHRoaXMuY3Vyc29yTm9ybSA9IE1hdGgubWluKDEsICh0aGlzLmN1cnNvck5vcm0gPz8gMC4yNSkgKyAwLjA2KTtcbiAgICAgICAgdGhpcy5zcGVjdHJvZ3JhcGguc2V0Q3Vyc29yTm9ybSh0aGlzLmN1cnNvck5vcm0pO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICAgIHRoaXMuY3Vyc29yTm9ybSA9IE1hdGgubWF4KDAsICh0aGlzLmN1cnNvck5vcm0gPz8gMC41KSAtIDAuMDYpO1xuICAgICAgICB0aGlzLnNwZWN0cm9ncmFwaC5zZXRDdXJzb3JOb3JtKHRoaXMuY3Vyc29yTm9ybSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlR2FzZXMuc2l6ZSA9PT0gMCkge1xuICAgICAgICAgIHRoaXMudG9nZ2xlR2FzKCdPMicpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3BlY3Ryb2dyYXBoLnRyaWdnZXJTY2FuKEFycmF5LmZyb20odGhpcy5hY3RpdmVHYXNlcykpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNycpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUua2V5KSAtIDE7XG4gICAgICAgIGlmIChHQVNfT1JERVJbaWR4XSkgdGhpcy50b2dnbGVHYXMoR0FTX09SREVSW2lkeF0pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQXVkaW9CdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5lbEJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZDogT0ZGJyA6ICdTb3VuZDogT04nO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnRlckNvdXJ0cm9vbShjYXNlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbEdhbWVTaGVsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxvYWRDYXNlKGNhc2VJbmRleCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHtcbiAgICAgIHRoaXMuc3BlY3Ryb2dyYXBoLnJlc2l6ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJQbGFuZXRQcmV2aWV3KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRDYXNlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlSWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oQ0FTRVMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLnNhdmUuY3VycmVudENhc2VJbmRleCA9IHNhZmVJZHg7XG4gICAgY29uc3QgYyA9IENBU0VTW3NhZmVJZHhdO1xuXG4gICAgaWYgKHNhZmVJZHggPj0gNCAmJiAhdGhpcy5zYXZlLmh3b1VubG9ja2VkKSB7XG4gICAgICB0aGlzLnNhdmUuaHdvVW5sb2NrZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlR2FzZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNvbXBsZXRlZEV4YW1zLmNsZWFyKCk7XG4gICAgdGhpcy5pbnN0cnVtZW50TW9kZSA9ICdqd3N0JztcbiAgICB0aGlzLnpvb21lZCA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRWZXJkaWN0ID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkUmVhc29uSWQgPSBudWxsO1xuXG4gICAgLy8gSGVhZGVyXG4gICAgdGhpcy5lbEhkckNhc2VOdW0udGV4dENvbnRlbnQgPSBjLmlzVHV0b3JpYWxcbiAgICAgID8gJ1RVVE9SSUFMIFx1MjAyMiBDQVNFIDAgLyA1J1xuICAgICAgOiBgQ0FTRSAke2MuY2FzZU51bWJlcn0gLyA1YDtcbiAgICB0aGlzLmVsSGRyUGxhbmV0TmFtZS50ZXh0Q29udGVudCA9IGMucGxhbmV0TmFtZTtcbiAgICB0aGlzLmVsSGRyU3RhclBpbGwudGV4dENvbnRlbnQgPSBjLnN0YXJUeXBlO1xuICAgIHRoaXMuZWxIZHJTdGFyUGlsbC5zdHlsZS5ib3JkZXJDb2xvciA9IGMuc3RhckJhZGdlQ29sb3I7XG4gICAgdGhpcy5lbEhkclN0YXJQaWxsLnN0eWxlLmNvbG9yID0gYy5zdGFyQmFkZ2VDb2xvcjtcbiAgICB0aGlzLmVsQ2FzZVN1YnRpdGxlLnRleHRDb250ZW50ID0gYy5zdWJ0aXRsZTtcblxuICAgIC8vIERvc3NpZXJcbiAgICB0aGlzLmVsRG9zc2llclN0YXJOYW1lLnRleHRDb250ZW50ID0gYy5zdGFyTmFtZTtcbiAgICB0aGlzLmVsQ2FzZUJyaWVmaW5nLnRleHRDb250ZW50ID0gYy5icmllZmluZztcbiAgICB0aGlzLmVsVXZMYWJlbC50ZXh0Q29udGVudCA9IGMudXZMYWJlbDtcbiAgICB0aGlzLmVsVXZGaWxsLnN0eWxlLndpZHRoID0gYCR7Yy51dkZsdXhQZXJjZW50fSVgO1xuICAgIHRoaXMuZWxVdkZpbGwuY2xhc3NOYW1lID0gYHV2LWZpbGwgJHtjLnV2U3RhdHVzfWA7XG5cbiAgICB0aGlzLmVsQ29udGV4dEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjYXJkIG9mIGMuY29udGV4dENhcmRzKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSBgY3R4LWNhcmQgdG9uZS0ke2NhcmQudG9uZSA/PyAnbmV1dHJhbCd9YDtcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cImN0eC1sYWJlbFwiPiR7Y2FyZC5sYWJlbH08L2Rpdj48ZGl2IGNsYXNzPVwiY3R4LXZhbFwiPiR7Y2FyZC52YWx1ZX08L2Rpdj5gO1xuICAgICAgdGhpcy5lbENvbnRleHRHcmlkLmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuXG4gICAgLy8gRmluZGluZ3MgcmVzZXRcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmV4YW0tYnRuJykuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi5jbGFzc0xpc3QucmVtb3ZlKCdhdWRpdGVkJyk7XG4gICAgfSk7XG4gICAgdGhpcy5lbEZpbmRpbmdzTGlzdC5pbm5lckhUTUwgPVxuICAgICAgJzxkaXYgY2xhc3M9XCJmaW5kaW5ncy1lbXB0eVwiPk5vIGZvcmVuc2ljIHRlc3RzIHJ1biB5ZXQuIENsaWNrIGEgY3Jvc3MtZXhhbWluYXRpb24gY2hlY2sgYWJvdmUgdG8gYXVkaXQgdGhlIGF0bW9zcGhlcmUuPC9kaXY+JztcblxuICAgIC8vIFJlYXNvbmluZyBvcHRpb25zXG4gICAgdGhpcy5lbFJlYXNvbkxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBvcHQgb2YgYy5yZWFzb25pbmdPcHRpb25zKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3JlYXNvbi1vcHQnO1xuICAgICAgYnRuLmRhdGFzZXQucmVhc29uID0gb3B0LmlkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gb3B0LmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRSZWFzb25JZCA9IG9wdC5pZDtcbiAgICAgICAgdGhpcy5zeW5jVmVyZGljdFVJKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxSZWFzb25MaXN0LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgdGhpcy5lbEdhc0hpbnQudGV4dENvbnRlbnQgPVxuICAgICAgJ1RhcCBhbnkgZ2FzIGJ1dHRvbiBhYm92ZSB0byBvdmVybGF5IGl0cyBsaWdodC1hYnNvcnB0aW9uIGJhcmNvZGUgb24gdGhlIGdyYXBoLic7XG5cbiAgICB0aGlzLnNwZWN0cm9ncmFwaC5zZXRDYXNlKGMpO1xuICAgIHRoaXMuc3luY0dhc0J1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNJbnN0cnVtZW50VUkoKTtcbiAgICB0aGlzLnN5bmNTcGVjdHJvZ3JhcGgoKTtcbiAgICB0aGlzLnN5bmNWZXJkaWN0VUkoKTtcbiAgICB0aGlzLnN5bmNNZXRyaWNzVUkoKTtcbiAgICB0aGlzLnJlbmRlclBsYW5ldFByZXZpZXcoKTtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVUkoKTtcblxuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuXG4gICAgLy8gQXV0b21hdGljYWxseSB0cmlnZ2VyIGNvbmNlcHQgcG9wdXAgZm9yIG5ld2x5IGludHJvZHVjZWQgY29uY2VwdHNcbiAgICBpZiAoYy5pbnRyb0NvbmNlcHRJZCAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0SWRzLmluY2x1ZGVzKGMuaW50cm9Db25jZXB0SWQpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXAoYy5pbnRyb0NvbmNlcHRJZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVHYXMoZ2FzSWQ6IEdhc0lkKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gR0FTX0RFRklOSVRJT05TW2dhc0lkXTtcbiAgICBpZiAodGhpcy5hY3RpdmVHYXNlcy5oYXMoZ2FzSWQpKSB7XG4gICAgICB0aGlzLmFjdGl2ZUdhc2VzLmRlbGV0ZShnYXNJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dhc09mZicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZUdhc2VzLmFkZChnYXNJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dhc09uJyk7XG4gICAgfVxuICAgIHRoaXMuZWxHYXNIaW50LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7ZGVmLmZvcm11bGF9ICgke2RlZi5uYW1lfSk8L3N0cm9uZz46ICR7ZGVmLnBsYWluRGVmaW5pdGlvbn1gO1xuICAgIHRoaXMuc3luY0dhc0J1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNTcGVjdHJvZ3JhcGgoKTtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0dhc0J1dHRvbnMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5nYXMtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBnaWQgPSBidG4uZGF0YXNldC5nYXMgYXMgR2FzSWQ7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5hY3RpdmVHYXNlcy5oYXMoZ2lkKSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNJbnN0cnVtZW50VUkoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUuaHdvVW5sb2NrZWQ7XG4gICAgdGhpcy5lbEJ0bkp3c3QuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2p3c3QnKTtcbiAgICB0aGlzLmVsQnRuSHdvLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICF1bmxvY2tlZCk7XG4gICAgdGhpcy5lbEJ0bkh3by5jbGFzc0xpc3QudG9nZ2xlKCdod28tYWN0aXZlJywgdW5sb2NrZWQgJiYgdGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2h3bycpO1xuICAgIHRoaXMuZWxCdG5Id28udGV4dENvbnRlbnQgPSB1bmxvY2tlZCA/ICdIV08gSGlnaC1SZXMnIDogJ0hXTyAoQ2FzZSA0KSc7XG5cbiAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuZWxCdG5ab29tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbEJ0blpvb20uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy56b29tZWQpO1xuICAgICAgdGhpcy5lbEJ0blpvb20udGV4dENvbnRlbnQgPSB0aGlzLnpvb21lZCA/ICdCYW5kIFpvb206IE9OJyA6ICdCYW5kIFpvb206IE9GRic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxCdG5ab29tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1NwZWN0cm9ncmFwaCgpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWN0cm9ncmFwaC5zZXRTdGF0ZSh0aGlzLmFjdGl2ZUdhc2VzLCB0aGlzLmluc3RydW1lbnRNb2RlLCB0aGlzLnpvb21lZCk7XG4gIH1cblxuICBwcml2YXRlIHJ1bkNyb3NzRXhhbShleGFtSWQ6IENyb3NzRXhhbUlkKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICBjb25zdCBmaW5kaW5nID0gYy5jcm9zc0V4YW1bZXhhbUlkXTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NjYW4nKTtcblxuICAgIGNvbnN0IGFscmVhZHlEb25lID0gdGhpcy5jb21wbGV0ZWRFeGFtcy5oYXMoZXhhbUlkKTtcbiAgICB0aGlzLmNvbXBsZXRlZEV4YW1zLmFkZChleGFtSWQpO1xuXG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oYC5leGFtLWJ0bltkYXRhLWV4YW09XCIke2V4YW1JZH1cIl1gKTtcbiAgICBidG4/LmNsYXNzTGlzdC5hZGQoJ2F1ZGl0ZWQnKTtcblxuICAgIC8vIEF1dG8tZmxhc2ggdGhlIHJlbGV2YW50IGdhcyBiYW5kcyBvbiB0aGUgc3BlY3Ryb2dyYXBoXG4gICAgdGhpcy5zcGVjdHJvZ3JhcGgudHJpZ2dlclNjYW4oZmluZGluZy5oaWdobGlnaHRHYXNlcyk7XG5cbiAgICBpZiAoIWFscmVhZHlEb25lKSB7XG4gICAgICBjb25zdCBlbXB0eSA9IHRoaXMuZWxGaW5kaW5nc0xpc3QucXVlcnlTZWxlY3RvcignLmZpbmRpbmdzLWVtcHR5Jyk7XG4gICAgICBlbXB0eT8ucmVtb3ZlKCk7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGZpbmRpbmctY2FyZCBzdGF0dXMtJHtmaW5kaW5nLnN0YXR1c31gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJmaW5kaW5nLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZmluZGluZy1uYW1lXCI+JHtmaW5kaW5nLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImZpbmRpbmctYmFkZ2VcIj4ke2ZpbmRpbmcuYmFkZ2V9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZpbmRpbmctc3VtbWFyeVwiPiR7ZmluZGluZy5zdW1tYXJ5fTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZmluZGluZy1kZXRhaWxcIj4ke2ZpbmRpbmcuZGV0YWlsfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZWxGaW5kaW5nc0xpc3QucHJlcGVuZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1ZlcmRpY3RVSSgpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnZlcmRpY3QtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC52ZXJkaWN0ID09PSB0aGlzLnNlbGVjdGVkVmVyZGljdCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5yZWFzb24tb3B0JykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC5yZWFzb24gPT09IHRoaXMuc2VsZWN0ZWRSZWFzb25JZCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCByZWFkeSA9IEJvb2xlYW4odGhpcy5zZWxlY3RlZFZlcmRpY3QgJiYgdGhpcy5zZWxlY3RlZFJlYXNvbklkKTtcbiAgICB0aGlzLmVsQnRuU2xhbUdhdmVsLmRpc2FibGVkID0gIXJlYWR5O1xuICAgIGlmICghdGhpcy5zZWxlY3RlZFZlcmRpY3QpIHtcbiAgICAgIHRoaXMuZWxHYXZlbFJlYWRpbmVzcy50ZXh0Q29udGVudCA9ICdTdGVwIDE6IENob29zZSB5b3VyIHZlcmRpY3QgYWJvdmUuJztcbiAgICB9IGVsc2UgaWYgKCF0aGlzLnNlbGVjdGVkUmVhc29uSWQpIHtcbiAgICAgIHRoaXMuZWxHYXZlbFJlYWRpbmVzcy50ZXh0Q29udGVudCA9ICdTdGVwIDI6IFBpY2sgdGhlIHNjaWVudGlmaWMgcmVhc29uIHRoYXQgYmFja3MgeW91ciBydWxpbmcuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEdhdmVsUmVhZGluZXNzLnRleHRDb250ZW50ID0gJ0NvdXJ0IGlzIHJlYWR5LiBTbGFtIHRoZSBnYXZlbCB0byBlbnRlciB5b3VyIHJ1bGluZyEnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY01ldHJpY3NVSSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsSGRyUmVwVmFsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlLnJlcHV0YXRpb259JWA7XG4gICAgdGhpcy5lbEhkclJlcEZpbGwuc3R5bGUud2lkdGggPSBgJHt0aGlzLnNhdmUucmVwdXRhdGlvbn0lYDtcbiAgICB0aGlzLmVsSGRyU2NvcmVWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmUuc2NvcmV9YDtcbiAgICB0aGlzLmVsR2xvc3NhcnlDb3VudC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2F2ZS51bmxvY2tlZEdsb3NzYXJ5SWRzLmxlbmd0aH0vJHtHTE9TU0FSWV9FTlRSSUVTLmxlbmd0aH1gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnR1dG9yaWFsLXB1bHNlJykuZm9yRWFjaCgoZWwpID0+IGVsLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLXB1bHNlJykpO1xuXG4gICAgY29uc3QgaW5mbyA9IGdldFR1dG9yaWFsU3RlcChCb29sZWFuKGMuaXNUdXRvcmlhbCksIHRoaXMuYWN0aXZlR2FzZXMsIHRoaXMuY29tcGxldGVkRXhhbXMpO1xuICAgIGlmICghaW5mbykge1xuICAgICAgdGhpcy5lbFR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZWxUdXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsVHV0b3JpYWxUaXRsZS50ZXh0Q29udGVudCA9IGluZm8udGl0bGU7XG4gICAgdGhpcy5lbFR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9IGluZm8uaW5zdHJ1Y3Rpb247XG5cbiAgICBjb25zdCB0YXJnZXQgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGluZm8uaGlnaGxpZ2h0U2VsZWN0b3IpO1xuICAgIHRhcmdldD8uY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtcHVsc2UnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGxhbmV0UHJldmlldygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnBsYW5ldEN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy5wbGFuZXRDYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMucGxhbmV0Q2FudmFzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgaWYgKCF0aGlzLnBsYW5ldFNoZWV0UmVhZHkgfHwgdGhpcy5wbGFuZXRTaGVldC5uYXR1cmFsV2lkdGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IGNlbGxTaXplID0gNTEyO1xuICAgIGNvbnN0IHN4ID0gYy5zcHJpdGVDb2wgKiBjZWxsU2l6ZSArIDExODtcbiAgICBjb25zdCBzeSA9IGMuc3ByaXRlUm93ICogY2VsbFNpemUgKyAyMzY7XG4gICAgY29uc3Qgc3cgPSAyNzY7XG4gICAgY3R4LmRyYXdJbWFnZSh0aGlzLnBsYW5ldFNoZWV0LCBzeCwgc3ksIHN3LCBzdywgMiwgMiwgdyAtIDQsIGggLSA0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3VibWl0VmVyZGljdCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRWZXJkaWN0IHx8ICF0aGlzLnNlbGVjdGVkUmVhc29uSWQpIHJldHVybjtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IGNob3NlblJlYXNvbiA9IGMucmVhc29uaW5nT3B0aW9ucy5maW5kKChyKSA9PiByLmlkID09PSB0aGlzLnNlbGVjdGVkUmVhc29uSWQpO1xuICAgIGNvbnN0IHZlcmRpY3RNYXRjaCA9IHRoaXMuc2VsZWN0ZWRWZXJkaWN0ID09PSBjLmNvcnJlY3RWZXJkaWN0O1xuICAgIGNvbnN0IHJlYXNvbk1hdGNoID0gQm9vbGVhbihjaG9zZW5SZWFzb24/LmlzQ29ycmVjdCAmJiBjaG9zZW5SZWFzb24udmVyZGljdCA9PT0gYy5jb3JyZWN0VmVyZGljdCk7XG4gICAgY29uc3QgZnVsbENvcnJlY3QgPSB2ZXJkaWN0TWF0Y2ggJiYgcmVhc29uTWF0Y2g7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dhdmVsJyk7XG4gICAgdGhpcy5wbGF5R2F2ZWxGeCgpO1xuXG4gICAgbGV0IHNjb3JlRWFybmVkID0gMDtcbiAgICBsZXQgcmVwRGVsdGEgPSAwO1xuICAgIGlmIChmdWxsQ29ycmVjdCkge1xuICAgICAgY29uc3QgZXhhbUJvbnVzID0gdGhpcy5jb21wbGV0ZWRFeGFtcy5zaXplICogNTA7XG4gICAgICBjb25zdCBod29Cb251cyA9IGMucmVxdWlyZXNId28gJiYgdGhpcy5pbnN0cnVtZW50TW9kZSA9PT0gJ2h3bycgPyAxMDAgOiAwO1xuICAgICAgc2NvcmVFYXJuZWQgPSAyNTAgKyBleGFtQm9udXMgKyBod29Cb251cztcbiAgICAgIHJlcERlbHRhID0gNTtcbiAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSBzY29yZUVhcm5lZDtcbiAgICAgIHRoaXMuc2F2ZS5yZXB1dGF0aW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnNhdmUucmVwdXRhdGlvbiArIHJlcERlbHRhKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VjY2VzcycpO1xuICAgIH0gZWxzZSBpZiAodmVyZGljdE1hdGNoICYmICFyZWFzb25NYXRjaCkge1xuICAgICAgc2NvcmVFYXJuZWQgPSAxMDA7XG4gICAgICByZXBEZWx0YSA9IC01O1xuICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IHNjb3JlRWFybmVkO1xuICAgICAgdGhpcy5zYXZlLnJlcHV0YXRpb24gPSBNYXRoLm1heCgyMCwgdGhpcy5zYXZlLnJlcHV0YXRpb24gKyByZXBEZWx0YSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJlcERlbHRhID0gLTE1O1xuICAgICAgdGhpcy5zYXZlLnJlcHV0YXRpb24gPSBNYXRoLm1heCgxNSwgdGhpcy5zYXZlLnJlcHV0YXRpb24gKyByZXBEZWx0YSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgfVxuXG4gICAgY29uc3QgZXhpc3RpbmdJZHggPSB0aGlzLnNhdmUuY29tcGxldGVkQ2FzZXMuZmluZEluZGV4KChvKSA9PiBvLmNhc2VJZCA9PT0gYy5pZCk7XG4gICAgY29uc3Qgb3V0Y29tZSA9IHtcbiAgICAgIGNhc2VJZDogYy5pZCxcbiAgICAgIHZlcmRpY3Q6IHRoaXMuc2VsZWN0ZWRWZXJkaWN0LFxuICAgICAgY29ycmVjdDogZnVsbENvcnJlY3QsXG4gICAgICBzY29yZUVhcm5lZCxcbiAgICB9O1xuICAgIGlmIChleGlzdGluZ0lkeCA+PSAwKSB0aGlzLnNhdmUuY29tcGxldGVkQ2FzZXNbZXhpc3RpbmdJZHhdID0gb3V0Y29tZTtcbiAgICBlbHNlIHRoaXMuc2F2ZS5jb21wbGV0ZWRDYXNlcy5wdXNoKG91dGNvbWUpO1xuXG4gICAgdGhpcy5zeW5jTWV0cmljc1VJKCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG5cbiAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMub3BlbkRlYnJpZWZNb2RhbChjLCBmdWxsQ29ycmVjdCwgdmVyZGljdE1hdGNoLCBzY29yZUVhcm5lZCwgcmVwRGVsdGEpO1xuICAgIH0sIDM0MCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlHYXZlbEZ4KCk6IHZvaWQge1xuICAgIHRoaXMuZWxHYXZlbEZ4LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5lbEdhdmVsRnguY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgNTYwKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRQb3B1cChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHBvcHVwID0gQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXTtcbiAgICBpZiAoIXBvcHVwKSByZXR1cm47XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdElkcy5pbmNsdWRlcyhjb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRJZHMucHVzaChjb25jZXB0SWQpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGdpZCBvZiBwb3B1cC5nbG9zc2FyeUlkcykge1xuICAgICAgaWYgKCF0aGlzLnNhdmUudW5sb2NrZWRHbG9zc2FyeUlkcy5pbmNsdWRlcyhnaWQpKSB7XG4gICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZEdsb3NzYXJ5SWRzLnB1c2goZ2lkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zeW5jTWV0cmljc1VJKCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoY29uY2VwdElkID09PSAnaHdvX3VwZ3JhZGUnID8gJ2h3b1VwZ3JhZGUnIDogJ3BvcHVwJyk7XG5cbiAgICBjb25zdCBib2R5SHRtbCA9IHBvcHVwLmJvZHkubWFwKChwKSA9PiBgPHAgY2xhc3M9XCJtb2RhbC1wXCI+JHtwfTwvcD5gKS5qb2luKCcnKTtcbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj4ke3BvcHVwLmJhZGdlfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3BvcHVwLnRpdGxlfTwvaDI+XG4gICAgICAke2JvZHlIdG1sfVxuICAgICAgPGRpdiBjbGFzcz1cInRha2Vhd2F5LWJveFwiPiR7cG9wdXAudGFrZWF3YXl9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1wcmltYXJ5LWJ0blwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7cG9wdXAuYnV0dG9uTGFiZWx9PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcHJpbWFyeS1idG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkRlYnJpZWZNb2RhbChcbiAgICBjOiBDYXNlRGVmaW5pdGlvbixcbiAgICBmdWxsQ29ycmVjdDogYm9vbGVhbixcbiAgICB2ZXJkaWN0TWF0Y2g6IGJvb2xlYW4sXG4gICAgc2NvcmVFYXJuZWQ6IG51bWJlcixcbiAgICByZXBEZWx0YTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBpc0xhc3RDYXNlID0gdGhpcy5zYXZlLmN1cnJlbnRDYXNlSW5kZXggPj0gQ0FTRVMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCBoZWFkbGluZSA9IGZ1bGxDb3JyZWN0XG4gICAgICA/ICdSVUxJTkcgVVBIRUxEIFx1MjAxNCBTT1VORCBTQ0lFTkNFISdcbiAgICAgIDogdmVyZGljdE1hdGNoXG4gICAgICAgID8gJ1JJR0hUIFZFUkRJQ1QgXHUyMDE0IENIRUNLIFlPVVIgUkVBU09OSU5HISdcbiAgICAgICAgOiAnUlVMSU5HIE9WRVJSVUxFRCBCWSBQRUVSIFJFVklFVyEnO1xuICAgIGNvbnN0IGRlbHRhVGV4dCA9IGZ1bGxDb3JyZWN0XG4gICAgICA/IGArJHtzY29yZUVhcm5lZH0gUFRTICBcdTIwMjIgIENPTkZJREVOQ0UgJHtyZXBEZWx0YSA+PSAwID8gJysnIDogJyd9JHtyZXBEZWx0YX0lYFxuICAgICAgOiBgJHtzY29yZUVhcm5lZCA+IDAgPyBgKyR7c2NvcmVFYXJuZWR9IFBUUyBcdTIwMjIgYCA6ICcnfUNPTkZJREVOQ0UgJHtyZXBEZWx0YX0lYDtcblxuICAgIGNvbnN0IGRlYnJpZWZDb3B5ID0gZnVsbENvcnJlY3RcbiAgICAgID8gYy5kZWJyaWVmQ29ycmVjdFxuICAgICAgOiB2ZXJkaWN0TWF0Y2hcbiAgICAgICAgPyBgWW91IHBpY2tlZCB0aGUgcmlnaHQgdmVyZGljdCwgYnV0IGRvdWJsZS1jaGVjayB0aGUgc2NpZW50aWZpYyBleHBsYW5hdGlvbiEgJHtjLmRlYnJpZWZDb3JyZWN0fWBcbiAgICAgICAgOiBjLmRlYnJpZWZXcm9uZztcblxuICAgIGNvbnN0IG5leHRMYWJlbCA9IGlzTGFzdENhc2UgPyAnVklFVyBGSU5BTCBDT1VSVCBSRUNPUkQnIDogYE5FWFQgQ0FTRSAoJHtjLmNhc2VOdW1iZXIgKyAxfSAvIDUpYDtcblxuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJkZWJyaWVmLWhlYWRcIj5cbiAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9nYXZlbF9lbWJsZW0ucG5nXCIgYWx0PVwiQ291cnQgU2VhbFwiIGNsYXNzPVwiZGVicmllZi1lbWJsZW1cIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPiR7Yy5wbGFuZXROYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAyMiBCRU5DSCBERUJSSUVGPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206NHB4O1wiPiR7aGVhZGxpbmV9PC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVicmllZi1kZWx0YSAke2Z1bGxDb3JyZWN0ID8gJycgOiAnd3JvbmcnfVwiPiR7ZGVsdGFUZXh0fTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1wXCI+JHtkZWJyaWVmQ29weX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVhbHdvcmxkLWJveFwiPlxuICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgQXN0cm9iaW9sb2d5Ojwvc3Ryb25nPiAke2MucmVhbFdvcmxkQ29ubmVjdGlvbn1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAke1xuICAgICAgICAgICFmdWxsQ29ycmVjdFxuICAgICAgICAgICAgPyAnPGJ1dHRvbiBpZD1cImJ0bi1yZXRyeS1jYXNlXCIgY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5SZXRyeSBUaGlzIENhc2U8L2J1dHRvbj4nXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1uZXh0LWNhc2VcIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj4ke25leHRMYWJlbH08L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeS1jYXNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmxvYWRDYXNlKHRoaXMuc2F2ZS5jdXJyZW50Q2FzZUluZGV4KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1jYXNlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBpZiAoaXNMYXN0Q2FzZSkge1xuICAgICAgICB0aGlzLm9wZW5DYW1wYWlnblN1bW1hcnkoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubG9hZENhc2UodGhpcy5zYXZlLmN1cnJlbnRDYXNlSW5kZXggKyAxKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNhbXBhaWduU3VtbWFyeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdzdW1tYXJ5JztcbiAgICBjb25zdCBwYXNzZWQgPSB0aGlzLnNhdmUuY29tcGxldGVkQ2FzZXMuZmlsdGVyKChvKSA9PiBvLmNvcnJlY3QpLmxlbmd0aDtcbiAgICBjb25zdCByYW5rID1cbiAgICAgIHBhc3NlZCA+PSA2XG4gICAgICAgID8gJ0NoaWVmIEp1c3RpY2Ugb2YgQXN0cm9iaW9sb2d5J1xuICAgICAgICA6IHBhc3NlZCA+PSA0XG4gICAgICAgICAgPyAnU2VuaW9yIEV4b3BsYW5ldCBBdWRpdG9yJ1xuICAgICAgICAgIDogJ0p1bmlvciBTcGVjdHJhbCBNYWdpc3RyYXRlJztcblxuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJkZWJyaWVmLWhlYWRcIj5cbiAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9nYXZlbF9lbWJsZW0ucG5nXCIgYWx0PVwiQ291cnQgU2VhbFwiIGNsYXNzPVwiZGVicmllZi1lbWJsZW1cIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPlNFU1NJT04gQ09NUExFVEUgXHUyMDIyIEZJTkFMIERPQ0tFVDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjRweDtcIj4ke3Jhbmt9PC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVicmllZi1kZWx0YVwiPiR7cGFzc2VkfSAvICR7Q0FTRVMubGVuZ3RofSBDYXNlcyBNYXN0ZXJlZCAgXHUyMDIyICAke3RoaXMuc2F2ZS5zY29yZX0gUFRTICBcdTIwMjIgICR7dGhpcy5zYXZlLnJlcHV0YXRpb259JSBDb25maWRlbmNlPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLXBcIj5cbiAgICAgICAgWW91IGhhdmUgYXVkaXRlZCBzaXggZXhvcGxhbmV0IGF0bW9zcGhlcmVzXHUyMDE0c2VwYXJhdGluZyB0cnVlIE9cdTIwODIgKyBDSFx1MjA4NCBjaGVtaWNhbCBkaXNlcXVpbGlicml1bSBmcm9tIFJlZCBEd2FyZiBVViBwaG90b2x5c2lzLCB2b2xjYW5pYyBTT1x1MjA4MiBwbHVtZXMsIGRyeS13b3JsZCBDT1x1MjA4MiBzcGxpdHRpbmcsIGFuZCBoYXp5IGluY29uY2x1c2l2ZSBzaWduYWxzIVxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInRha2Vhd2F5LWJveFwiPlxuICAgICAgICA8c3Ryb25nPkNvcmUgTGVzc29uIE1hc3RlcmVkOjwvc3Ryb25nPiBPeHlnZW4gYWxvbmUgaXMgbmV2ZXIgcHJvb2Ygb2YgbGlmZS4gUmVhbCBhc3Ryb2Jpb2xvZ2lzdHMgcGFpciBzcGFjZS10ZWxlc2NvcGUgc3BlY3RyYSAoSldTVCAmYW1wOyBIV08pIHdpdGggc3RhcmxpZ2h0LCBnZW9sb2d5LCBhbmQgZGlzZXF1aWxpYnJpdW0gY2hlY2tzIGJlZm9yZSBtYWtpbmcgaGlzdG9yeS5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXJldmlldy1nbG9zc2FyeVwiIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+T3BlbiBBc3Ryby1HbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXBsYXktYWdhaW5cIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5TdGFydCBOZXcgVHJpYWw8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXZpZXctZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgYXN5bmMgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICAgIGF3YWl0IGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5sb2FkQ2FzZSgwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXNIdG1sID0gR0xPU1NBUllfRU5UUklFUy5tYXAoKGVudHJ5KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZS51bmxvY2tlZEdsb3NzYXJ5SWRzLmluY2x1ZGVzKGVudHJ5LmlkKTtcbiAgICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbSBsb2NrZWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10b3BcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtlbnRyeS50ZXJtfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10YWdcIj5MT0NLRUQ8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj5VbmxvY2tzIGF1dG9tYXRpY2FsbHkgd2hlbiB5b3UgcmVhY2ggdGhpcyBjb25jZXB0IGluIGFuIHVwY29taW5nIGNhc2UuPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10b3BcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZW50cnkudGVybX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LXRhZ1wiPiR7ZW50cnkuc2hvcnRUYWd9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2VudHJ5LnBsYWluRGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktcmVhbFwiPlJlYWwtd29ybGQgbGluazogJHtlbnRyeS5yZWFsV29ybGROb3RlfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj5BU1RSTy1HTE9TU0FSWSBcdTIwMjIgUExBSU4tRU5HTElTSCBSRUZFUkVOQ0U8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+Q291cnRyb29tIFNjaWVuY2UgRGljdGlvbmFyeSAoJHt0aGlzLnNhdmUudW5sb2NrZWRHbG9zc2FyeUlkcy5sZW5ndGh9LyR7R0xPU1NBUllfRU5UUklFUy5sZW5ndGh9KTwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktbGlzdFwiPiR7aXRlbXNIdG1sfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNsb3NlLWdsb3NzYXJ5XCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+QmFjayB0byBCZW5jaDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1nbG9zc2FyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTW9kYWwoaHRtbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5lbE1vZGFsQ2FyZC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMuZWxNb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsTW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5zaW1UaW1lICs9IGNsYW1wZWREdDtcbiAgICB0aGlzLmJnLnVwZGF0ZShjbGFtcGVkRHQpO1xuICAgIHRoaXMuYmcucmVuZGVyKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zcGVjdHJvZ3JhcGgudXBkYXRlKGNsYW1wZWREdCk7XG4gICAgICB0aGlzLnNwZWN0cm9ncmFwaC5yZW5kZXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RUcyA9IHRzO1xuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0KSA9PiB0aGlzLmxvb3AobmV4dCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgY29uc3QgYyA9IHNlbGYuZ2V0Q3VycmVudENhc2UoKTtcbiAgICAgICAgY29uc3QgdHV0ID0gZ2V0VHV0b3JpYWxTdGVwKEJvb2xlYW4oYy5pc1R1dG9yaWFsKSwgc2VsZi5hY3RpdmVHYXNlcywgc2VsZi5jb21wbGV0ZWRFeGFtcyk7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBzY29yZTogc2VsZi5zYXZlLnNjb3JlLFxuICAgICAgICAgIHJlcHV0YXRpb246IHNlbGYuc2F2ZS5yZXB1dGF0aW9uLFxuICAgICAgICAgIGxpdmVzOiBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2VsZi5zYXZlLnJlcHV0YXRpb24gLyAyNSkpLFxuICAgICAgICAgIGNhc2VJbmRleDogc2VsZi5zYXZlLmN1cnJlbnRDYXNlSW5kZXgsXG4gICAgICAgICAgY2FzZUlkOiBjLmlkLFxuICAgICAgICAgIGluc3RydW1lbnRNb2RlOiBzZWxmLmluc3RydW1lbnRNb2RlLFxuICAgICAgICAgIGh3b1VubG9ja2VkOiBzZWxmLnNhdmUuaHdvVW5sb2NrZWQsXG4gICAgICAgICAgdHV0b3JpYWxTdGVwOiB0dXQgPyB0dXQuc3RlcCA6IDAsXG4gICAgICAgICAgYWN0aXZlR2FzZXM6IEFycmF5LmZyb20oc2VsZi5hY3RpdmVHYXNlcyksXG4gICAgICAgICAgY29tcGxldGVkRXhhbXM6IEFycmF5LmZyb20oc2VsZi5jb21wbGV0ZWRFeGFtcyksXG4gICAgICAgICAgc2VsZWN0ZWRWZXJkaWN0OiBzZWxmLnNlbGVjdGVkVmVyZGljdCxcbiAgICAgICAgICBzZWxlY3RlZFJlYXNvbklkOiBzZWxmLnNlbGVjdGVkUmVhc29uSWQsXG4gICAgICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQoKHNlbGYuY3Vyc29yTm9ybSA/PyAwKSAqIDEwMDApLCB5OiBzZWxmLmFjdGl2ZUdhc2VzLnNpemUgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBqdW1wVG9DYXNlKGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgaWYgKHNlbGYuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgc2VsZi5lbnRlckNvdXJ0cm9vbShpbmRleCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgc2VsZi5sb2FkQ2FzZShpbmRleCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5uZXcgU3BlY3RydW1PblRyaWFsR2FtZSgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFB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SyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUNsQztBQUVBLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLGNBQVEsTUFBTTtBQUFBLFFBQ1osS0FBSztBQUNILGVBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLE9BQU8sWUFBWSxNQUFNLEdBQUc7QUFDMUQ7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQ3JELGVBQUssS0FBSyxLQUFLLEtBQUssTUFBTSxNQUFNLE1BQU0sWUFBWSxNQUFNLE1BQU0sSUFBSTtBQUNsRTtBQUFBLFFBQ0YsS0FBSztBQUNILGVBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFDckQ7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQ3JELGVBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLE1BQU0sWUFBWSxNQUFNLE1BQU0sSUFBSTtBQUNoRSxlQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssTUFBTSxNQUFNLFFBQVEsTUFBTSxNQUFNLElBQUk7QUFDN0Q7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLEtBQUssS0FBSyxLQUFLLFFBQVEsUUFBUSxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQzNELGVBQUssS0FBSyxLQUFLLEtBQUssUUFBUSxRQUFRLE1BQU0sUUFBUSxNQUFNLE1BQU0sSUFBSTtBQUNsRSxlQUFLLEtBQUssS0FBSyxLQUFLLFFBQVEsUUFBUSxNQUFNLFlBQVksTUFBTSxNQUFNLElBQUk7QUFDdEU7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLEtBQUssS0FBSyxLQUFLLEtBQU8sUUFBUSxNQUFNLFlBQVksTUFBTSxHQUFHO0FBQzlELGVBQUssS0FBSyxLQUFLLEtBQUssUUFBUSxRQUFRLE1BQU0sUUFBUSxNQUFNLE1BQU0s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QUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJBQ0U7QUFBQSxNQUNGLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsaUJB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QyxZQUFNLE9BQU87QUFDYixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBUTtBQUNWLGdCQUFNLElBQUksS0FBSyxlQUFlO0FBQzlCLGdCQUFNLE1BQU0sZ0JBQWdCLFFBQVEsRUFBRSxVQUFVLEdBQUcsS0FBSyxhQUFhLEtBQUssY0FBYztBQUN4RixpQkFBTztBQUFBLFlBQ0wsUUFBUSxLQUFLO0FBQUEsWUFDYixPQUFPLEtBQUssS0FBSztBQUFBLFlBQ2pCLFlBQVksS0FBSyxLQUFLO0FBQUEsWUFDdEIsT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssS0FBSyxLQUFLLGFBQWEsRUFBRSxDQUFDO0FBQUEsWUFDdkQsV0FBVyxLQUFLLEtBQUs7QUFBQSxZQUNyQixRQUFRLEVBQUU7QUFBQSxZQUNWLGdCQUFnQixLQUFLO0FBQUEsWUFDckIsYUFBYSxLQUFLLEtBQUs7QUFBQSxZQUN2QixjQUFjLE1BQU0sSUFBSSxPQUFPO0FBQUEsWUFDL0IsYUFBYSxNQUFNLEtBQUssS0FBSyxXQUFXO0FBQUEsWUFDeEMsZ0JBQWdCLE1BQU0sS0FBSyxLQUFLLGNBQWM7QUFBQSxZQUM5QyxpQkFBaUIsS0FBSztBQUFBLFlBQ3RCLGtCQUFrQixLQUFLO0FBQUEsWUFDdkIsUUFBUSxFQUFFLEdBQUcsS0FBSyxPQUFPLEtBQUssY0FBYyxLQUFLLEdBQUksR0FBRyxHQUFHLEtBQUssWUFBWSxLQUFLO0FBQUEsVUFDbkY7QUFBQSxRQUNGO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsS0FBSyxDQUFDO0FBQ3JELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssS0FBSyxFQUFFO0FBQUEsVUFDZDtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsU0FBUztBQUNQLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxXQUFXLE9BQWU7QUFDeEIsY0FBSSxLQUFLLFdBQVcsU0FBUztBQUMzQixpQkFBSyxlQUFlLEtBQUs7QUFBQSxVQUMzQixPQUFPO0FBQ0wsaUJBQUssV0FBVztBQUNoQixpQkFBSyxTQUFTLEtBQUs7QUFBQSxVQUNyQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLG9CQUFvQjsiLAogICJuYW1lcyI6IFtdCn0K
