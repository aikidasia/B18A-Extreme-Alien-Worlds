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

  // src/climate.ts
  var LAT_BANDS = 36;
  var DEG2RAD = Math.PI / 180;
  var ORBIT_BASE_PERIOD = 16;
  function createDefaultParams() {
    return {
      axialTilt: 23.5,
      eccentricity: 0.05,
      oceanCapacity: 0.65,
      ringDensity: 0,
      hasMoon: true,
      speed: 1,
      paused: false
    };
  }
  var ClimateSimulation = class {
    params;
    snapshot;
    elapsedSimTime = 0;
    // Internal trackers for milestone/badge holds
    holdTimers = {
      temperate_haven: 0,
      equatorial_ice: 0,
      polar_summer: 0,
      moon_stabilized: 0,
      ring_shade: 0,
      flare_survivor: 0
    };
    flareMinHabitability = 100;
    wobblePhase1 = 0.7;
    wobblePhase2 = 2.1;
    flareTimer = 20;
    // seconds until first flare warning
    constructor(initial) {
      this.params = { ...createDefaultParams(), ...initial };
      const bandTemps = new Array(LAT_BANDS).fill(14);
      const bandShadows = new Array(LAT_BANDS).fill(0);
      for (let i = 0; i < LAT_BANDS; i++) {
        const latDeg = -87.5 + i / (LAT_BANDS - 1) * 175;
        bandTemps[i] = 26 * Math.cos(latDeg * DEG2RAD) - 10 * Math.pow(Math.abs(latDeg) / 90, 1.5);
      }
      this.snapshot = {
        orbitalAngle: 0.4,
        orbitalDistance: 1,
        orbitalYear: 1,
        dayOfYear: 23,
        seasonLabel: "N. Spring",
        spinAngle: 0,
        moonAngle: 0.5,
        effectiveTilt: this.params.axialTilt,
        wobbleOffset: 0,
        wobbleActive: false,
        bandTemps,
        bandShadows,
        northPoleTemp: -10,
        equatorTemp: 25,
        southPoleTemp: -12,
        globalAvgTemp: 14,
        habitablePercent: 68,
        stabilityScore: 76,
        tempGradient: 35,
        stormIntensity: 0,
        storms: this.createInitialStorms(),
        flarePhase: "calm",
        flareStrength: 0,
        flareCooldown: this.flareTimer,
        flaresSurvived: 0
      };
      this.computeDerivedMetrics();
    }
    createInitialStorms() {
      return [
        { latDeg: 34, lonRad: 0.4, radius: 0.17, spin: 0, intensity: 0, clockwise: false },
        { latDeg: -38, lonRad: 2.3, radius: 0.19, spin: 1.2, intensity: 0, clockwise: true },
        { latDeg: 18, lonRad: 4.1, radius: 0.15, spin: 2.4, intensity: 0, clockwise: false },
        { latDeg: -22, lonRad: 5.2, radius: 0.16, spin: 3.6, intensity: 0, clockwise: true }
      ];
    }
    reset() {
      this.params = createDefaultParams();
      this.elapsedSimTime = 0;
      this.flareTimer = 22;
      this.flareMinHabitability = 100;
      this.snapshot.orbitalAngle = 0.4;
      this.snapshot.orbitalYear = 1;
      this.snapshot.wobbleOffset = 0;
      this.snapshot.wobbleActive = false;
      this.snapshot.flarePhase = "calm";
      this.snapshot.flareStrength = 0;
      this.snapshot.flareCooldown = this.flareTimer;
      this.snapshot.stormIntensity = 0;
      for (let i = 0; i < LAT_BANDS; i++) {
        const latDeg = -87.5 + i / (LAT_BANDS - 1) * 175;
        this.snapshot.bandTemps[i] = 26 * Math.cos(latDeg * DEG2RAD) - 10 * Math.pow(Math.abs(latDeg) / 90, 1.5);
        this.snapshot.bandShadows[i] = 0;
      }
      this.computeDerivedMetrics();
    }
    triggerFlareNow() {
      if (this.snapshot.flarePhase === "calm") {
        this.flareTimer = 0.05;
      }
    }
    step(realDt) {
      const dt = Math.min(realDt, 0.05) * (this.params.paused ? 0 : this.params.speed);
      const prevFlarePhase = this.snapshot.flarePhase;
      const prevStormActive = this.snapshot.stormIntensity > 0.35;
      const prevWobbleActive = this.snapshot.wobbleActive;
      const unlockedBadges = [];
      if (dt <= 0) {
        return {
          unlockedBadges,
          flareStarted: false,
          flareEnded: false,
          stormStarted: false,
          wobbleStarted: false
        };
      }
      this.elapsedSimTime += dt;
      const e = this.params.eccentricity;
      const perihelionOffset = Math.PI * 0.45;
      const r = (1 - e * e) / (1 + e * Math.cos(this.snapshot.orbitalAngle - perihelionOffset));
      this.snapshot.orbitalDistance = r;
      const baseOmega = Math.PI * 2 / ORBIT_BASE_PERIOD;
      const omega = baseOmega * Math.sqrt(1 - e * e) / (r * r);
      const prevAngle = this.snapshot.orbitalAngle;
      this.snapshot.orbitalAngle = (this.snapshot.orbitalAngle + omega * dt) % (Math.PI * 2);
      if (this.snapshot.orbitalAngle < prevAngle) {
        this.snapshot.orbitalYear += 1;
      }
      this.snapshot.dayOfYear = Math.floor(this.snapshot.orbitalAngle / (Math.PI * 2) * 365) + 1;
      this.snapshot.spinAngle = (this.snapshot.spinAngle + dt * 0.55) % (Math.PI * 2);
      this.snapshot.moonAngle = (this.snapshot.moonAngle + dt * 1.15) % (Math.PI * 2);
      const a = this.snapshot.orbitalAngle;
      if (a < Math.PI * 0.25 || a >= Math.PI * 1.75) {
        this.snapshot.seasonLabel = "N. Spring";
      } else if (a < Math.PI * 0.75) {
        this.snapshot.seasonLabel = "N. Summer";
      } else if (a < Math.PI * 1.25) {
        this.snapshot.seasonLabel = "N. Autumn";
      } else {
        this.snapshot.seasonLabel = "N. Winter";
      }
      const shouldWobble = !this.params.hasMoon && this.params.axialTilt >= 30;
      this.snapshot.wobbleActive = shouldWobble;
      if (shouldWobble) {
        this.wobblePhase1 += dt * 0.62;
        this.wobblePhase2 += dt * 1.07;
        const amp = 8 + this.params.axialTilt / 90 * 10;
        const targetOffset = Math.sin(this.wobblePhase1) * amp * 0.65 + Math.cos(this.wobblePhase2) * amp * 0.35;
        this.snapshot.wobbleOffset += (targetOffset - this.snapshot.wobbleOffset) * Math.min(1, dt * 1.6);
      } else {
        this.snapshot.wobbleOffset += (0 - this.snapshot.wobbleOffset) * Math.min(1, dt * 2.5);
        if (Math.abs(this.snapshot.wobbleOffset) < 0.05) this.snapshot.wobbleOffset = 0;
      }
      this.snapshot.effectiveTilt = Math.max(
        0,
        Math.min(90, this.params.axialTilt + this.snapshot.wobbleOffset)
      );
      let flareEnded = false;
      if (this.snapshot.flarePhase === "calm") {
        this.flareTimer -= dt;
        this.snapshot.flareCooldown = Math.max(0, this.flareTimer);
        this.snapshot.flareStrength = Math.max(0, this.snapshot.flareStrength - dt * 1.5);
        if (this.flareTimer <= 0) {
          this.snapshot.flarePhase = "warning";
          this.flareTimer = 2.6;
        }
      } else if (this.snapshot.flarePhase === "warning") {
        this.flareTimer -= dt;
        this.snapshot.flareCooldown = 0;
        this.snapshot.flareStrength = Math.min(0.25, this.snapshot.flareStrength + dt * 0.15);
        if (this.flareTimer <= 0) {
          this.snapshot.flarePhase = "active";
          this.flareTimer = 5.5;
          this.flareMinHabitability = this.snapshot.habitablePercent;
        }
      } else {
        this.flareTimer -= dt;
        this.snapshot.flareCooldown = 0;
        const pulse = 0.85 + 0.15 * Math.sin(this.elapsedSimTime * 9);
        this.snapshot.flareStrength = Math.min(1, pulse);
        this.flareMinHabitability = Math.min(this.flareMinHabitability, this.snapshot.habitablePercent);
        if (this.flareTimer <= 0) {
          this.snapshot.flarePhase = "calm";
          this.flareTimer = 26;
          flareEnded = true;
          if (this.flareMinHabitability >= 42) {
            this.snapshot.flaresSurvived += 1;
            unlockedBadges.push("flare_survivor");
          }
        }
      }
      const tiltRad = this.snapshot.effectiveTilt * DEG2RAD;
      const sinDec = Math.sin(tiltRad) * Math.sin(this.snapshot.orbitalAngle);
      const cosDec = Math.sqrt(Math.max(0, 1 - sinDec * sinDec));
      const decRad = Math.asin(sinDec);
      const flareMultiplier = this.snapshot.flarePhase === "active" ? 1 + 0.44 * this.snapshot.flareStrength : this.snapshot.flarePhase === "warning" ? 1 + 0.08 * this.snapshot.flareStrength : 1;
      const solarFlux = 1 / (r * r) * flareMultiplier;
      const thermalRate = 1.65 - this.params.oceanCapacity * 1.28;
      const baseDiff = 0.14 + this.params.oceanCapacity * 0.16;
      const stormDiff = this.snapshot.stormIntensity * 0.42;
      const diffusion = baseDiff + stormDiff;
      const prevTemps = this.snapshot.bandTemps.slice();
      const ringD = this.params.ringDensity;
      for (let i = 0; i < LAT_BANDS; i++) {
        const latDeg = -87.5 + i / (LAT_BANDS - 1) * 175;
        const latRad = latDeg * DEG2RAD;
        const sinLat = Math.sin(latRad);
        const cosLat = Math.cos(latRad);
        const tanProd = -Math.tan(latRad) * Math.tan(decRad);
        let H;
        if (tanProd <= -1) {
          H = Math.PI;
        } else if (tanProd >= 1) {
          H = 0;
        } else {
          H = Math.acos(tanProd);
        }
        const dailyQ = (H * sinLat * sinDec + cosLat * cosDec * Math.sin(H)) / Math.PI;
        let shadow = 0;
        if (ringD > 0.01) {
          const absDecDeg = Math.abs(decRad / DEG2RAD);
          if (absDecDeg < 8) {
            const dist = Math.abs(latDeg);
            shadow = Math.max(0, 1 - dist / 18) * 0.65 * ringD;
          } else {
            const shadowCenter = -Math.sign(decRad) * Math.min(62, 12 + absDecDeg * 0.65);
            const shadowWidth = 18 + ringD * 14;
            const dist = Math.abs(latDeg - shadowCenter);
            if (dist < shadowWidth) {
              shadow = Math.cos(dist / shadowWidth * (Math.PI / 2)) * 0.58 * ringD;
            }
          }
        }
        this.snapshot.bandShadows[i] = shadow;
        const curT = prevTemps[i];
        const iceFactor = Math.max(0, Math.min(1, (-curT + 2) / 18));
        const albedo = 0.24 + iceFactor * 0.34;
        const absorbed = dailyQ * solarFlux * (1 - shadow) * (1 - albedo);
        const targetTemp = -58 + Math.pow(Math.max(0, absorbed), 0.86) * 212;
        const leftT = prevTemps[Math.max(0, i - 1)];
        const rightT = prevTemps[Math.min(LAT_BANDS - 1, i + 1)];
        const laplacian = (leftT + rightT) * 0.5 - curT;
        const dT = ((targetTemp - curT) * thermalRate + laplacian * diffusion * 3.4) * dt;
        this.snapshot.bandTemps[i] = Math.max(-75, Math.min(95, curT + dT));
      }
      this.computeDerivedMetrics();
      const targetStorm = Math.max(0, Math.min(1, (this.snapshot.tempGradient - 42) / 36));
      this.snapshot.stormIntensity += (targetStorm - this.snapshot.stormIntensity) * Math.min(1, dt * 1.4);
      for (const s2 of this.snapshot.storms) {
        s2.intensity = this.snapshot.stormIntensity;
        s2.lonRad = (s2.lonRad + dt * (0.28 + s2.intensity * 0.85)) % (Math.PI * 2);
        s2.spin += dt * (s2.clockwise ? 1 : -1) * (1.8 + s2.intensity * 4.5);
      }
      const s = this.snapshot;
      const p = this.params;
      const checkHold = (id, condition, requiredSec) => {
        if (condition) {
          this.holdTimers[id] += dt;
          if (this.holdTimers[id] >= requiredSec) {
            unlockedBadges.push(id);
          }
        } else {
          this.holdTimers[id] = Math.max(0, this.holdTimers[id] - dt * 0.5);
        }
      };
      checkHold("temperate_haven", s.habitablePercent >= 62 && !s.wobbleActive, 4);
      checkHold(
        "equatorial_ice",
        s.effectiveTilt >= 68 && s.equatorTemp <= 0 && Math.max(s.northPoleTemp, s.southPoleTemp) >= 22,
        2.5
      );
      checkHold("polar_summer", Math.max(s.northPoleTemp, s.southPoleTemp) >= 35, 2);
      checkHold("moon_stabilized", p.hasMoon && p.axialTilt >= 45, 3);
      checkHold("ring_shade", p.ringDensity >= 0.4 && s.habitablePercent >= 48, 3);
      return {
        unlockedBadges,
        flareStarted: prevFlarePhase !== "active" && s.flarePhase === "active",
        flareEnded,
        stormStarted: !prevStormActive && s.stormIntensity > 0.35,
        wobbleStarted: !prevWobbleActive && s.wobbleActive
      };
    }
    computeDerivedMetrics() {
      const temps = this.snapshot.bandTemps;
      const south = (temps[0] + temps[1] + temps[2]) / 3;
      const north = (temps[LAT_BANDS - 1] + temps[LAT_BANDS - 2] + temps[LAT_BANDS - 3]) / 3;
      const mid = Math.floor(LAT_BANDS / 2);
      const eq = (temps[mid - 2] + temps[mid - 1] + temps[mid] + temps[mid + 1]) / 4;
      let areaSum = 0;
      let weightedTemp = 0;
      let habitableArea = 0;
      for (let i = 0; i < LAT_BANDS; i++) {
        const latDeg = -87.5 + i / (LAT_BANDS - 1) * 175;
        const w = Math.cos(latDeg * DEG2RAD);
        areaSum += w;
        weightedTemp += temps[i] * w;
        if (temps[i] >= 0 && temps[i] <= 38) {
          habitableArea += w;
        }
      }
      const habPct = habitableArea / areaSum * 100;
      const grad = Math.max(Math.abs(north - eq), Math.abs(south - eq), Math.abs(north - south));
      let stability = habPct * 0.72 + Math.max(0, 28 - grad * 0.32);
      if (this.snapshot.wobbleActive) stability -= 22;
      if (this.snapshot.flarePhase === "active") {
        stability -= (1 - this.params.oceanCapacity) * 14;
      }
      this.snapshot.northPoleTemp = north;
      this.snapshot.equatorTemp = eq;
      this.snapshot.southPoleTemp = south;
      this.snapshot.globalAvgTemp = weightedTemp / areaSum;
      this.snapshot.habitablePercent = Math.max(0, Math.min(100, habPct));
      this.snapshot.tempGradient = grad;
      this.snapshot.stabilityScore = Math.max(0, Math.min(100, stability));
    }
  };

  // src/education.ts
  var BADGES = [
    {
      id: "temperate_haven",
      title: "Temperate Haven",
      subtitle: "Balanced Liquid-Water World",
      icon: "\u{1F30D}",
      accent: "#34d399",
      summary: "Over 62% of your planet stayed in the liquid-water habitable zone (0\xB0C to 38\xB0C) with a steady, non-wobbling spin axis.",
      scienceFact: "Earth\u2019s 23.5\xB0 axial tilt and deep oceans create mild seasons where liquid water persists across most latitudes all year.",
      goalHint: "Keep Habitability \u2265 62% with a stable axis (try 15\xB0\u201330\xB0 tilt + Giant Moon)."
    },
    {
      id: "equatorial_ice",
      title: "Equatorial Ice Belt",
      subtitle: "Flipped Alien Climate",
      icon: "\u2744\uFE0F",
      accent: "#38bdf8",
      summary: "At extreme tilt (\u2265 68\xB0), your equator froze below 0\xB0C into a gleaming ice belt while a pole baked above 22\xB0C!",
      scienceFact: "Above 54\xB0 obliquity, a planet\u2019s poles actually receive MORE total sunlight per year than its equator\u2014flipping Earth\u2019s climate upside down!",
      goalHint: "Set Axial Tilt to 75\xB0\u201390\xB0 (try the 85\xB0 preset) and watch the equator freeze."
    },
    {
      id: "polar_summer",
      title: "Polar Summer",
      subtitle: "Midnight-Sun Heatwave",
      icon: "\u2600\uFE0F",
      accent: "#fb923c",
      summary: "Your tilted pole pointed directly toward the star, heating past 35\xB0C under continuous 24-hour polar daylight.",
      scienceFact: "On Uranus (98\xB0 tilt), each pole experiences 42 continuous Earth years of sunlight followed by 42 years of freezing darkness.",
      goalHint: "Push Axial Tilt \u2265 55\xB0 and lower Ocean Heat Capacity to bake a summer pole past 35\xB0C."
    },
    {
      id: "moon_stabilized",
      title: "Moon-Stabilized World",
      subtitle: "Gravitational Anchor",
      icon: "\u{1F319}",
      accent: "#a78bfa",
      summary: "You engaged a Giant Moon to anchor a high-tilt world (\u2265 45\xB0), stopping chaotic spin-axis wobbles.",
      scienceFact: "Earth\u2019s unusually large Moon tugs on our equatorial bulge, keeping our tilt near 23.5\xB0 instead of swinging wildly like Mars.",
      goalHint: "Set Axial Tilt \u2265 45\xB0 and turn ON the Giant Moon Stabilizer."
    },
    {
      id: "ring_shade",
      title: "Ring-Shaded Oasis",
      subtitle: "Planetary Sun-Umbrella",
      icon: "\u{1FA90}",
      accent: "#facc15",
      summary: "You deployed a dense Planetary Ring system (\u2265 40%) that cast cooling shadows while keeping \u2265 48% of the world habitable.",
      scienceFact: "Saturn\u2019s icy rings cast sharp shadows across its winter hemisphere, cooling upper clouds by tens of degrees.",
      goalHint: "Raise Planetary Rings to \u2265 40% while maintaining \u2265 48% Habitability."
    },
    {
      id: "flare_survivor",
      title: "Flare Survivor",
      subtitle: "Resilient Biosphere",
      icon: "\u26A1",
      accent: "#f472b6",
      summary: "Your ocean heat buffer and climate defenses survived a full Stellar Flare radiation spike above 42% habitability!",
      scienceFact: "Deep oceans have enormous heat capacity, absorbing sudden bursts of starlight energy like a giant planetary thermal sponge.",
      goalHint: "Survive a Stellar Flare cycle while keeping Habitability \u2265 42% (boost Ocean Capacity!)."
    }
  ];
  var BADGE_MAP = Object.fromEntries(
    BADGES.map((b) => [b.id, b])
  );
  var CONCEPTS = {
    obliquity: {
      id: "obliquity",
      term: "Obliquity (Axial Tilt)",
      title: "How Axial Tilt Sculpts Seasons",
      icon: "\u{1F9ED}",
      accent: "#38bdf8",
      plainDefinition: "Obliquity is the angle a planet leans sideways compared to its orbit. At 0\xB0, sunlight hits the equator evenly all year (perpetual spring).",
      inGameEffect: "Past 54\xB0, the poles face the star directly in summer and bake, while the equator receives grazing sunlight and can freeze into an icy belt!",
      realWorldLink: "Earth leans at 23.5\xB0 (mild seasons), while Uranus leans at 98\xB0\u2014basically rolling on its side around the Sun."
    },
    eccentricity: {
      id: "eccentricity",
      term: "Orbital Eccentricity",
      title: "Stretched Orbits & Uneven Seasons",
      icon: "\u{1F6F8}",
      accent: "#f59e0b",
      plainDefinition: "Eccentricity measures how stretched an orbit is: 0.0 is a perfect circle, while 0.6 is a long oval (ellipse).",
      inGameEffect: "By Kepler\u2019s 2nd Law, your planet whips faster and hotter when close to the star, then lingers slower and colder far away!",
      realWorldLink: "Many discovered exoplanets follow highly eccentric orbits, causing brief scorching summers and long deep-freeze winters."
    },
    ocean_buffer: {
      id: "ocean_buffer",
      term: "Ocean Heat Capacity",
      title: "Oceans as a Thermal Sponge",
      icon: "\u{1F30A}",
      accent: "#2dd4bf",
      plainDefinition: "Heat capacity is how much energy water can soak up before its temperature changes. Deep oceans warm up and cool down very slowly.",
      inGameEffect: "High Ocean Capacity smooths out harsh summer/winter extremes and shields your world during Stellar Flares. Low capacity creates wild desert swings!",
      realWorldLink: "Coastal cities on Earth stay much milder than inland deserts because nearby oceans store and release heat gently."
    },
    ring_shadow: {
      id: "ring_shadow",
      term: "Ring Shadows & Albedo",
      title: "Cooling Shadows & Ice Reflection",
      icon: "\u{1FA90}",
      accent: "#facc15",
      plainDefinition: "Planetary rings block incoming starlight, casting a cool shadow band. Albedo is how much sunlight bright ice reflects back into space.",
      inGameEffect: "Deploying rings cools shaded latitudes\u2014helping tame hot zones\u2014while freezing ice raises albedo and keeps cold belts frosty.",
      realWorldLink: "Earth\u2019s bright polar ice caps have high albedo; when ice melts, darker ocean absorbs more heat, speeding up warming."
    },
    chaotic_wobble: {
      id: "chaotic_wobble",
      term: "Chaotic Tilt Wobble",
      title: "Why Giant Moons Matter!",
      icon: "\u{1F300}",
      accent: "#c084fc",
      plainDefinition: "Without a large moon\u2019s steady gravitational tug, a high-tilt planet\u2019s spin axis can wobble chaotically over time.",
      inGameEffect: "Notice the amber wobble arc on the axis! Unpredictable tilt swings lower your Climate Stability. Turn ON the Giant Moon Stabilizer to lock it steady.",
      realWorldLink: "Mars lacks a giant moon, so its axial tilt has swung between 15\xB0 and 45\xB0 over millions of years, shifting its ice caps."
    },
    super_storm: {
      id: "super_storm",
      term: "Super-Storm Heat Transfer",
      title: "Massive Super-Storms Forming!",
      icon: "\u{1F32A}\uFE0F",
      accent: "#60a5fa",
      plainDefinition: "When one part of a planet is scorching hot and another is freezing cold, giant winds rush between them\u2014creating massive super-storms.",
      inGameEffect: "Swirling cyclones appear when the pole-to-equator temperature gap exceeds 42\xB0C. They actively carry heat from hot zones toward cold zones!",
      realWorldLink: "On Earth, hurricanes and jet streams move tropical heat toward the poles, acting like a giant atmospheric radiator."
    },
    stellar_flare: {
      id: "stellar_flare",
      term: "Stellar Flare Cycle",
      title: "Incoming Radiation Spike!",
      icon: "\u26A1",
      accent: "#fb7185",
      plainDefinition: "A stellar flare is a sudden burst of intense light and energy erupting from a host star\u2019s magnetic field.",
      inGameEffect: "Flares temporarily boost incoming starlight by +44%. High Ocean Heat Capacity and Ring Shadows help your biosphere survive without overheating!",
      realWorldLink: "Red dwarf stars (like Proxima Centauri) erupt with frequent super-flares that challenge the habitability of nearby exoplanets."
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "1. Axial Tilt Sculpting",
      subtitle: "Compare 0\xB0 vs. 85\xB0 Obliquity",
      body: "A planet\u2019s axial tilt (obliquity) controls where direct starlight lands. At 0\xB0, the equator stays warm all year. Tilt to 85\xB0 like Uranus and the poles bake in 24-hour summer while the equator freezes into an ice belt!",
      tip: "Use the Axial Tilt slider or quick presets (0\xB0, 23.5\xB0, 60\xB0, 85\xB0) to test extreme seasons.",
      mode: "tilt"
    },
    {
      title: "2. Orbits, Oceans & Protectors",
      subtitle: "Balance Heat & Stop Chaotic Wobbles",
      body: "Stretch the orbit with Eccentricity for faster, hotter summers. Raise Ocean Heat Capacity to buffer harsh swings, deploy Planetary Rings for cooling shadows, and activate a Giant Moon to stop chaotic tilt wobbles.",
      tip: "Watch the Orbital Mini-View and temperature gauges respond in real time!",
      mode: "systems"
    },
    {
      title: "3. Weather Flares & Earn Badges",
      subtitle: "Unlock All 6 Habitability Badges",
      body: "Extreme temperature gaps trigger Massive Super-Storms that redistribute heat, and periodic Stellar Flares test your climate resilience. Stabilize alien climate zones to unlock glowing badges and science summary cards!",
      tip: "New concept pop-ups will explain each climate phenomenon as you discover it.",
      mode: "goals"
    }
  ];
  function drawTutorialDiagram(ctx, width, height, mode, t) {
    ctx.clearRect(0, 0, width, height);
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#0a1228");
    bg.addColorStop(1, "#131d3a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width / 2, 12);
    ctx.lineTo(width / 2, height - 12);
    ctx.stroke();
    if (mode === "tilt") {
      drawMiniPlanetPanel(ctx, width * 0.25, height * 0.43, Math.min(width * 0.11, height * 0.25), 0, "0\xB0 Perpetual Spring", "Warm Equator \u2022 Cool Poles", t, false);
      drawMiniPlanetPanel(ctx, width * 0.75, height * 0.43, Math.min(width * 0.11, height * 0.25), -85, "85\xB0 Extreme Tilt", "Baking Pole \u2022 Equatorial Ice!", t, true);
    } else if (mode === "systems") {
      const lx = width * 0.25;
      const ly = height * 0.44;
      const rx = Math.min(width * 0.18, 82);
      const ry = rx * 0.6;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(lx, ly, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      const fx = lx - rx * 0.42;
      const starGrad = ctx.createRadialGradient(fx, ly, 2, fx, ly, 18);
      starGrad.addColorStop(0, "#fff7ed");
      starGrad.addColorStop(0.45, "#f59e0b");
      starGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(fx, ly, 18, 0, Math.PI * 2);
      ctx.fill();
      const ang = t * 1.4;
      const px = lx + Math.cos(ang) * rx;
      const py = ly + Math.sin(ang) * ry;
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("Stretched Eccentric Orbit", lx, height - 18);
      const rxCenter = width * 0.75;
      const r = Math.min(width * 0.105, height * 0.24);
      drawMiniPlanetPanel(ctx, rxCenter, ly, r, -23.5, "Rings + Giant Moon", "Shade & Steady Axis", t, false, true);
    } else {
      const lx = width * 0.25;
      const ly = height * 0.43;
      const r = Math.min(width * 0.105, height * 0.24);
      const wave = t * 0.9 % 1;
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.85 * (1 - wave)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(10, ly, 24 + wave * (width * 0.36), -0.55, 0.55);
      ctx.stroke();
      drawMiniPlanetPanel(ctx, lx + 12, ly, r, -55, "Flares & Super-Storms", "Oceans Buffer Heat Spikes", t, true);
      const rxCenter = width * 0.75;
      const icons = ["\u{1F30D}", "\u2744\uFE0F", "\u2600\uFE0F", "\u{1F319}", "\u{1FA90}", "\u26A1"];
      const colors = ["#34d399", "#38bdf8", "#fb923c", "#a78bfa", "#facc15", "#f472b6"];
      for (let i = 0; i < 6; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const bx = rxCenter + (col - 1) * 46;
        const by = height * 0.36 + row * 46 + Math.sin(t * 2.5 + i) * 3;
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(icons[i], bx, by + 1);
        ctx.restore();
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("6 Unlockable Climate Badges", rxCenter, height - 14);
    }
  }
  function drawMiniPlanetPanel(ctx, cx, cy, r, tiltDeg, title, caption, t, extreme, withRingAndMoon = false) {
    ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      const ry = cy + i * (r * 0.65);
      const shift = t * 24 % 16;
      ctx.beginPath();
      ctx.moveTo(cx - r * 2.1 + shift * 0.3, ry);
      ctx.lineTo(cx - r * 1.25 + shift * 0.3, ry);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(cx, cy);
    const tiltRad = tiltDeg * Math.PI / 180;
    ctx.rotate(tiltRad);
    const grad = ctx.createLinearGradient(0, -r, 0, r);
    if (extreme) {
      grad.addColorStop(0, "#ef4444");
      grad.addColorStop(0.28, "#f59e0b");
      grad.addColorStop(0.5, "#e0f2fe");
      grad.addColorStop(0.72, "#38bdf8");
      grad.addColorStop(1, "#1d4ed8");
    } else {
      grad.addColorStop(0, "#bae6fd");
      grad.addColorStop(0.22, "#34d399");
      grad.addColorStop(0.5, "#f59e0b");
      grad.addColorStop(0.78, "#34d399");
      grad.addColorStop(1, "#bae6fd");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    if (withRingAndMoon) {
      ctx.strokeStyle = "rgba(250, 204, 21, 0.78)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.65, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.38);
    ctx.lineTo(0, r * 1.38);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, -r * 1.38, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (withRingAndMoon) {
      const mx = cx + Math.cos(t * 1.8) * (r * 1.85);
      const my = cy + Math.sin(t * 1.8) * (r * 0.75);
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(title, cx, cy + r + 24);
    ctx.fillStyle = "#94a3b8";
    ctx.font = '11px "Varela Round", sans-serif';
    ctx.fillText(caption, cx, cy + r + 39);
  }

  // src/renderer.ts
  function tempToColor(tempC) {
    const stops = [
      [-45, [195, 232, 255]],
      // Bright polar glacier ice
      [-12, [120, 205, 252]],
      // Icy sky blue
      [-1, [56, 178, 224]],
      // Freezing coastal cyan
      [5, [28, 176, 176]],
      // Cool ocean teal
      [16, [44, 198, 134]],
      // Lush habitable emerald
      [27, [166, 214, 78]],
      // Warm temperate lime-gold
      [37, [245, 168, 44]],
      // Hot desert amber
      [52, [239, 86, 48]],
      // Scorching orange-red
      [72, [198, 32, 54]]
      // Baking crimson
    ];
    if (tempC <= stops[0][0]) return stops[0][1];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (tempC <= t1) {
        const f = (tempC - t0) / (t1 - t0);
        return [
          Math.round(c0[0] + (c1[0] - c0[0]) * f),
          Math.round(c0[1] + (c1[1] - c0[1]) * f),
          Math.round(c0[2] + (c1[2] - c0[2]) * f)
        ];
      }
    }
    return stops[stops.length - 1][1];
  }
  var ExoplanetRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    backdrop;
    backdropLoaded = false;
    stars = [];
    // Offscreen continent texture (simple procedural organic silhouettes for globe depth)
    landCanvas;
    // Offscreen globe buffer for crisp pixel-smooth latitudinal heatmap
    globeBuffer;
    globeCtx;
    globeSize = 256;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");
      this.ctx = ctx;
      this.backdrop = new Image();
      this.backdrop.onload = () => {
        this.backdropLoaded = true;
      };
      this.backdrop.src = "assets/space_backdrop.png";
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 1 + Math.random() * 2.2
        });
      }
      this.landCanvas = document.createElement("canvas");
      this.landCanvas.width = 512;
      this.landCanvas.height = 256;
      this.bakeContinents();
      this.globeBuffer = document.createElement("canvas");
      this.globeBuffer.width = this.globeSize;
      this.globeBuffer.height = this.globeSize;
      const gCtx = this.globeBuffer.getContext("2d");
      if (!gCtx) throw new Error("Could not acquire offscreen globe context");
      this.globeCtx = gCtx;
      this.resize();
    }
    bakeContinents() {
      const ctx = this.landCanvas.getContext("2d");
      if (!ctx) return;
      const w = this.landCanvas.width;
      const h = this.landCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const blobs = [
        [85, 92, 58, 34, 0.25],
        [125, 118, 42, 26, -0.2],
        [155, 165, 38, 46, 0.35],
        [270, 74, 74, 38, -0.1],
        [310, 128, 52, 44, 0.2],
        [285, 178, 44, 24, -0.25],
        [415, 106, 56, 32, 0.15],
        [445, 168, 42, 28, -0.15],
        [35, 155, 34, 22, 0.3]
      ];
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      for (const [x, y, rx, ry, rot] of blobs) {
        for (const offset of [-w, 0, w]) {
          ctx.save();
          ctx.translate(x + offset, y);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    render(snap, params, timeSec, isTitle) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const w = this.width;
      const h = this.height;
      const isPortrait = w < 680;
      const isCompactLandscape = !isPortrait && h < 480;
      this.drawBackdrop(ctx, w, h, timeSec, snap.flareStrength);
      let cx;
      let cy;
      let radius;
      if (isTitle) {
        cx = w * 0.5;
        cy = h * 0.48;
        radius = Math.min(w, h) * 0.27;
      } else if (isPortrait) {
        cx = w * 0.5;
        cy = h * 0.29;
        radius = Math.min(w * 0.27, h * 0.145);
      } else if (isCompactLandscape) {
        const usableW = w - 285;
        cx = usableW * 0.55;
        cy = h * 0.48;
        radius = Math.min(usableW * 0.24, h * 0.29);
      } else {
        const dockW = w < 960 ? 285 : 325;
        const usableW = w - dockW;
        cx = usableW * 0.54;
        cy = h * 0.47;
        radius = Math.min(usableW * 0.26, h * 0.295);
      }
      radius = Math.max(54, Math.min(185, radius));
      this.drawSunlightAndFlare(ctx, w, h, cx, cy, radius, timeSec, snap);
      const moonOrbitRx = radius * 1.88;
      const moonOrbitRy = radius * 0.62;
      const moonX = cx + Math.cos(snap.moonAngle) * moonOrbitRx;
      const moonY = cy + Math.sin(snap.moonAngle) * moonOrbitRy;
      const moonInFront = Math.sin(snap.moonAngle) >= 0;
      if (params.hasMoon) {
        this.drawMoonOrbit(ctx, cx, cy, moonOrbitRx, moonOrbitRy);
        if (!moonInFront) {
          this.drawMoon(ctx, moonX, moonY, radius * 0.14, cx, cy, snap.flareStrength);
        }
      }
      const seasonalProj = -Math.sin(snap.orbitalAngle);
      const visualTiltDeg = snap.effectiveTilt * (0.78 * seasonalProj + 0.22 * (seasonalProj >= 0 ? 1 : -1));
      const visualTiltRad = visualTiltDeg * Math.PI / 180;
      if (params.ringDensity > 0.01) {
        this.drawRings(ctx, cx, cy, radius, visualTiltRad, params.ringDensity, "back");
      }
      this.drawHeatmapGlobe(ctx, cx, cy, radius, visualTiltRad, snap, timeSec);
      if (params.ringDensity > 0.01) {
        this.drawRings(ctx, cx, cy, radius, visualTiltRad, params.ringDensity, "front");
      }
      this.drawAxialVector(ctx, cx, cy, radius, visualTiltRad, snap, isCompactLandscape || isPortrait);
      if (params.hasMoon && moonInFront) {
        this.drawMoon(ctx, moonX, moonY, radius * 0.14, cx, cy, snap.flareStrength);
      }
      if (!isTitle && !isPortrait) {
        const miniW = isCompactLandscape ? 148 : Math.min(188, w * 0.17);
        const miniH = isCompactLandscape ? 92 : 112;
        const miniX = 16;
        const miniY = h - miniH - 16;
        this.drawOrbitalMiniView(ctx, miniX, miniY, miniW, miniH, snap, params, timeSec);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, w, h, timeSec, flareStrength) {
      if (this.backdropLoaded) {
        const imgRatio = this.backdrop.width / this.backdrop.height;
        const viewRatio = w / h;
        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dh = w / imgRatio;
          dy = (h - dh) * 0.5;
        } else {
          dw = h * imgRatio;
          dx = (w - dw) * 0.5;
        }
        ctx.drawImage(this.backdrop, dx, dy, dw, dh);
      } else {
        const grad = ctx.createRadialGradient(0, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h));
        grad.addColorStop(0, "#2a1d1a");
        grad.addColorStop(0.28, "#0b1224");
        grad.addColorStop(1, "#050814");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const vig = ctx.createRadialGradient(w * 0.42, h * 0.5, Math.min(w, h) * 0.15, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, "rgba(6, 11, 24, 0.08)");
      vig.addColorStop(1, "rgba(4, 8, 18, 0.58)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      const glowR = Math.min(w, h) * (0.42 + flareStrength * 0.35);
      const starGlow = ctx.createRadialGradient(-20, h * 0.48, 10, -20, h * 0.48, glowR);
      starGlow.addColorStop(0, `rgba(255, 232, 165, ${0.42 + flareStrength * 0.45})`);
      starGlow.addColorStop(0.4, `rgba(251, 146, 60, ${0.14 + flareStrength * 0.25})`);
      starGlow.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = starGlow;
      ctx.fillRect(0, 0, glowR, h);
      for (const st of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase));
        ctx.fillStyle = `rgba(226, 238, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawSunlightAndFlare(ctx, w, _h, cx, cy, radius, timeSec, snap) {
      const rayCount = 5;
      const isFlare = snap.flarePhase === "active";
      const isWarn = snap.flarePhase === "warning";
      const rayColor = isFlare ? "rgba(251, 113, 133, 0.55)" : isWarn ? "rgba(251, 191, 36, 0.48)" : "rgba(253, 224, 71, 0.26)";
      ctx.save();
      ctx.strokeStyle = rayColor;
      ctx.lineWidth = isFlare ? 2.4 : 1.5;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -timeSec * (isFlare ? 130 : 48);
      const startX = Math.max(12, cx - radius * 2.55);
      const endX = cx - radius * 1.12;
      if (endX > startX + 20) {
        for (let i = 0; i < rayCount; i++) {
          const frac = i / (rayCount - 1) * 2 - 1;
          const ry = cy + frac * radius * 0.82;
          ctx.beginPath();
          ctx.moveTo(startX, ry);
          ctx.lineTo(endX, ry);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = rayColor;
          ctx.beginPath();
          ctx.moveTo(endX + 6, ry);
          ctx.lineTo(endX - 3, ry - 4);
          ctx.lineTo(endX - 3, ry + 4);
          ctx.closePath();
          ctx.fill();
          ctx.setLineDash([12, 10]);
        }
      }
      ctx.restore();
      if (snap.flareStrength > 0.05) {
        ctx.save();
        for (let k = 0; k < 2; k++) {
          const phase = (timeSec * 0.75 + k * 0.5) % 1;
          const rWave = 60 + phase * w * 0.72;
          const alpha = snap.flareStrength * (1 - phase) * 0.55;
          ctx.strokeStyle = `rgba(251, 146, 60, ${alpha})`;
          ctx.lineWidth = 4 + snap.flareStrength * 4;
          ctx.beginPath();
          ctx.arc(-30, cy, rWave, -0.65, 0.65);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    drawHeatmapGlobe(ctx, cx, cy, radius, visualTiltRad, snap, timeSec) {
      const gs = this.globeSize;
      const gCtx = this.globeCtx;
      gCtx.clearRect(0, 0, gs, gs);
      const grad = gCtx.createLinearGradient(0, 0, 0, gs);
      for (let i = 0; i < LAT_BANDS; i++) {
        const bandIdx = LAT_BANDS - 1 - i;
        const stop = i / (LAT_BANDS - 1);
        const [r, g, b] = tempToColor(snap.bandTemps[bandIdx]);
        grad.addColorStop(stop, `rgb(${r},${g},${b})`);
      }
      gCtx.fillStyle = grad;
      gCtx.fillRect(0, 0, gs, gs);
      const scrollPx = Math.floor(snap.spinAngle / (Math.PI * 2) * this.landCanvas.width);
      gCtx.save();
      gCtx.globalCompositeOperation = "overlay";
      gCtx.globalAlpha = 0.55;
      gCtx.drawImage(this.landCanvas, -scrollPx, 0, this.landCanvas.width, gs);
      gCtx.drawImage(this.landCanvas, this.landCanvas.width - scrollPx, 0, this.landCanvas.width, gs);
      gCtx.restore();
      gCtx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      gCtx.lineWidth = 1.2;
      gCtx.beginPath();
      gCtx.moveTo(0, gs * 0.5);
      gCtx.lineTo(gs, gs * 0.5);
      gCtx.stroke();
      gCtx.strokeStyle = "rgba(255, 255, 255, 0.11)";
      gCtx.setLineDash([4, 5]);
      for (const frac of [0.22, 0.78]) {
        gCtx.beginPath();
        gCtx.moveTo(0, gs * frac);
        gCtx.lineTo(gs, gs * frac);
        gCtx.stroke();
      }
      gCtx.setLineDash([]);
      for (let i = 0; i < LAT_BANDS; i++) {
        const sh = snap.bandShadows[LAT_BANDS - 1 - i];
        if (sh > 0.02) {
          const y0 = i / LAT_BANDS * gs;
          const bh = gs / LAT_BANDS + 1;
          gCtx.fillStyle = `rgba(6, 12, 28, ${sh * 0.62})`;
          gCtx.fillRect(0, y0, gs, bh);
        }
      }
      const haloColor = snap.flarePhase === "active" ? "rgba(251, 146, 60, 0.42)" : snap.habitablePercent >= 55 ? "rgba(56, 189, 248, 0.34)" : "rgba(148, 163, 184, 0.24)";
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.24);
      halo.addColorStop(0, haloColor);
      halo.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(visualTiltRad);
      ctx.drawImage(this.globeBuffer, -radius, -radius, radius * 2, radius * 2);
      if (snap.stormIntensity > 0.06) {
        for (const st of snap.storms) {
          const visLon = Math.sin(st.lonRad);
          const depth = Math.cos(st.lonRad);
          if (depth < -0.15) continue;
          const sx = visLon * radius * 0.78;
          const sy = -(st.latDeg / 90) * radius * 0.82;
          const sr = st.radius * radius * (0.6 + 0.55 * st.intensity);
          const alpha = Math.min(0.88, st.intensity * (0.55 + depth * 0.45));
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(st.spin);
          ctx.strokeStyle = `rgba(241, 245, 249, ${alpha})`;
          ctx.lineWidth = Math.max(1.5, radius * 0.018);
          for (let arm = 0; arm < 3; arm++) {
            ctx.rotate(Math.PI * 2 / 3);
            ctx.beginPath();
            for (let p = 0; p < 12; p++) {
              const frac = p / 11;
              const ang = frac * 2.4 * (st.clockwise ? 1 : -1);
              const dist = sr * (0.14 + frac * 0.86);
              const px = Math.cos(ang) * dist;
              const py = Math.sin(ang) * dist;
              if (p === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(224, 242, 254, ${alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(0, 0, sr * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
      for (let c = 0; c < 4; c++) {
        const cyOff = (-0.55 + c * 0.36) * radius;
        const cxOff = (timeSec * 14 + c * 75) % (radius * 2.6) - radius * 1.3;
        ctx.beginPath();
        ctx.ellipse(cxOff, cyOff, radius * 0.34, radius * 0.055, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const shade = ctx.createRadialGradient(
        cx - radius * 0.46,
        cy - radius * 0.2,
        radius * 0.12,
        cx + radius * 0.25,
        cy + radius * 0.1,
        radius * 1.45
      );
      shade.addColorStop(0, "rgba(255, 252, 235, 0.18)");
      shade.addColorStop(0.52, "rgba(0, 0, 0, 0)");
      shade.addColorStop(0.84, "rgba(5, 10, 26, 0.48)");
      shade.addColorStop(1, "rgba(3, 6, 18, 0.78)");
      ctx.fillStyle = shade;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawRings(ctx, cx, cy, radius, visualTiltRad, density, half) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(visualTiltRad);
      const startAng = half === "back" ? Math.PI : 0;
      const endAng = half === "back" ? Math.PI * 2 : Math.PI;
      const bands = [
        { rx: radius * 1.36, ry: radius * 0.32, w: radius * 0.12, col: `rgba(254, 240, 138, ${0.32 * density})` },
        { rx: radius * 1.54, ry: radius * 0.36, w: radius * 0.16, col: `rgba(253, 224, 71, ${0.46 * density})` },
        { rx: radius * 1.74, ry: radius * 0.41, w: radius * 0.09, col: `rgba(186, 230, 253, ${0.35 * density})` }
      ];
      for (const b of bands) {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = b.w;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.rx, b.ry, 0, startAng, endAng);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawAxialVector(ctx, cx, cy, radius, visualTiltRad, snap, compact) {
      const axisLen = radius * 1.36;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(0, -axisLen);
      ctx.lineTo(0, axisLen * 0.65);
      ctx.stroke();
      ctx.setLineDash([]);
      if (Math.abs(visualTiltRad) > 0.04) {
        const arcR = radius * 0.66;
        const startA = -Math.PI / 2;
        const endA = -Math.PI / 2 + visualTiltRad;
        ctx.strokeStyle = snap.wobbleActive ? "#fbbf24" : "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, Math.min(startA, endA), Math.max(startA, endA));
        ctx.stroke();
      }
      ctx.rotate(visualTiltRad);
      const axisColor = snap.wobbleActive ? "#fbbf24" : "#38bdf8";
      ctx.shadowColor = axisColor;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = axisColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -axisLen);
      ctx.lineTo(0, axisLen);
      ctx.stroke();
      ctx.fillStyle = axisColor;
      ctx.beginPath();
      ctx.moveTo(0, -axisLen - 7);
      ctx.lineTo(-5.5, -axisLen + 4);
      ctx.lineTo(5.5, -axisLen + 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, axisLen, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.save();
      ctx.translate(0, -axisLen - 16);
      ctx.rotate(-visualTiltRad);
      ctx.font = `700 ${compact ? 11 : 12}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = snap.wobbleActive ? `N \u2022 ${snap.effectiveTilt.toFixed(1)}\xB0 WOBBLE` : `N \u2022 ${snap.effectiveTilt.toFixed(1)}\xB0`;
      const padX = 7;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(10, 16, 34, 0.84)";
      ctx.strokeStyle = snap.wobbleActive ? "rgba(251, 191, 36, 0.7)" : "rgba(56, 189, 248, 0.65)";
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, -tw / 2 - padX, -10, tw + padX * 2, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = snap.wobbleActive ? "#fde68a" : "#e0f2fe";
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
      ctx.restore();
    }
    drawMoonOrbit(ctx, cx, cy, rx, ry) {
      ctx.save();
      ctx.strokeStyle = "rgba(167, 139, 250, 0.25)";
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawMoon(ctx, mx, my, r, planetX, planetY, flareStrength) {
      ctx.save();
      ctx.strokeStyle = "rgba(167, 139, 250, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(planetX, planetY);
      ctx.stroke();
      const grad = ctx.createRadialGradient(mx - r * 0.35, my - r * 0.25, r * 0.1, mx, my, r);
      grad.addColorStop(0, flareStrength > 0.3 ? "#fef3c7" : "#f1f5f9");
      grad.addColorStop(0.65, "#94a3b8");
      grad.addColorStop(1, "#334155");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(51, 65, 85, 0.35)";
      ctx.beginPath();
      ctx.arc(mx - r * 0.22, my - r * 0.1, r * 0.22, 0, Math.PI * 2);
      ctx.arc(mx + r * 0.25, my + r * 0.24, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawOrbitalMiniView(ctx, x, y, w, h, snap, params, timeSec) {
      ctx.save();
      ctx.fillStyle = "rgba(10, 17, 36, 0.82)";
      ctx.strokeStyle = snap.flarePhase === "active" ? "rgba(251, 146, 60, 0.78)" : "rgba(148, 163, 184, 0.28)";
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, x, y, w, h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText("ORBITAL VIEW", x + 10, y + 16);
      ctx.fillStyle = "#38bdf8";
      ctx.textAlign = "right";
      ctx.fillText(`e = ${params.eccentricity.toFixed(2)}`, x + w - 10, y + 16);
      const ox = x + w * 0.5;
      const oy = y + h * 0.57;
      const a = w * 0.37;
      const e = params.eccentricity;
      const b = Math.max(14, a * Math.sqrt(1 - e * e));
      const focusOffset = a * e;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(ox, oy, a, b, 0, 0, Math.PI * 2);
      ctx.stroke();
      const starX = ox - focusOffset;
      const starY = oy;
      const starR = 8 + snap.flareStrength * 4 + Math.sin(timeSec * 5) * 0.6;
      const starGrad = ctx.createRadialGradient(starX, starY, 1, starX, starY, starR * 2.2);
      starGrad.addColorStop(0, "#fffbeb");
      starGrad.addColorStop(0.4, snap.flarePhase === "active" ? "#fb7185" : "#fbbf24");
      starGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(starX, starY, starR * 2.2, 0, Math.PI * 2);
      ctx.fill();
      const theta = snap.orbitalAngle - Math.PI * 0.45;
      const rNorm = (1 - e * e) / (1 + e * Math.cos(theta));
      const px = starX + Math.cos(theta) * rNorm * a;
      const py = starY + Math.sin(theta) * rNorm * a;
      ctx.strokeStyle = snap.flarePhase === "active" ? "rgba(251, 113, 133, 0.65)" : "rgba(253, 224, 71, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(starX, starY);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#34d399";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = '10px "Varela Round", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(snap.seasonLabel, x + 10, y + h - 8);
      ctx.textAlign = "right";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`${snap.orbitalDistance.toFixed(2)} AU`, x + w - 10, y + h - 8);
      ctx.restore();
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

  // src/ui.ts
  var LabUI = class {
    root;
    cb;
    // Cached DOM references
    titleOverlay;
    hudLayer;
    tutorialModal;
    tutorialCanvas;
    tutorialCtx;
    tutorialTitle;
    tutorialSubtitle;
    tutorialBody;
    tutorialTip;
    tutorialDots;
    tutorialPrevBtn;
    tutorialNextBtn;
    conceptModal;
    conceptContent;
    badgesModal;
    badgesGrid;
    toastEl;
    // Telemetry refs
    seasonText;
    eventPill;
    badgeCountEl;
    muteBtn;
    northVal;
    northBar;
    eqVal;
    eqBar;
    southVal;
    southBar;
    habVal;
    habBar;
    stabVal;
    // Control refs
    tiltSlider;
    tiltReadout;
    eccSlider;
    eccReadout;
    oceanSlider;
    oceanReadout;
    ringSlider;
    ringReadout;
    moonBtn;
    pauseBtn;
    presetBtns = [];
    speedBtns = [];
    mobileTab = "climate";
    toastTimeout = null;
    tutorialStep = 0;
    constructor(root, cb) {
      this.root = root;
      this.cb = cb;
      this.buildDOM();
      this.bindEvents();
    }
    buildDOM() {
      this.root.innerHTML = `
      <!-- TITLE OVERLAY -->
      <div id="title-overlay" class="overlay title-overlay">
        <div class="title-card">
          <div class="title-eyebrow">K\u201312 PLANETARY CLIMATE SANDBOX</div>
          <h1 class="title-heading">EXOPLANET TILT LAB</h1>
          <p class="title-tagline">
            Tilt an ocean world from 0\xB0 to 90\xB0, stretch its orbit, and discover how axial tilt,
            oceans, rings, and giant moons sculpt wild alien seasons.
          </p>
          <div class="title-legend">
            <span>\u2744\uFE0F Icy Belts</span>
            <span>\u{1F30D} Habitable Zones</span>
            <span>\u2600\uFE0F Baking Poles</span>
          </div>
          <button id="btn-launch" class="btn-primary btn-launch" type="button">
            Launch Lab
          </button>
        </div>
      </div>

      <!-- IN-GAME HUD -->
      <div id="hud-layer" class="hud-layer hidden">
        <!-- Top-Left Status & Actions -->
        <div class="top-bar">
          <div class="status-pill">
            <span class="status-dot"></span>
            <span id="season-text">Year 1 \u2022 Day 1 \u2022 N. Spring</span>
          </div>
          <div id="event-pill" class="event-pill hidden"></div>
          <div class="top-actions">
            <button id="btn-badges" class="btn-chip" type="button" title="Habitability Badges & Summary Cards">
              \u{1F3C6} <span id="badge-count">0/6</span>
            </button>
            <button id="btn-guide" class="btn-chip" type="button" title="Interactive Tutorial">
              ? Guide
            </button>
            <button id="btn-mute" class="btn-chip btn-icon" type="button" title="Toggle Audio">
              \u{1F50A}
            </button>
          </div>
        </div>

        <!-- Bottom-Left Temperature & Habitability Gauges -->
        <div class="gauges-panel">
          <div class="gauge-row">
            <span class="gauge-label">N. Pole</span>
            <div class="gauge-track"><div id="bar-north" class="gauge-fill"></div></div>
            <span id="val-north" class="gauge-val">-10\xB0C</span>
          </div>
          <div class="gauge-row">
            <span class="gauge-label">Equator</span>
            <div class="gauge-track"><div id="bar-eq" class="gauge-fill"></div></div>
            <span id="val-eq" class="gauge-val">25\xB0C</span>
          </div>
          <div class="gauge-row">
            <span class="gauge-label">S. Pole</span>
            <div class="gauge-track"><div id="bar-south" class="gauge-fill"></div></div>
            <span id="val-south" class="gauge-val">-12\xB0C</span>
          </div>
          <div class="gauge-divider"></div>
          <div class="gauge-row hab-row">
            <span class="gauge-label">Habitable</span>
            <div class="gauge-track hab-track"><div id="bar-hab" class="gauge-fill hab-fill"></div></div>
            <span id="val-hab" class="gauge-val hab-val">68%</span>
          </div>
          <div class="stability-line">
            <span>Climate Stability</span>
            <strong id="val-stab">76%</strong>
          </div>
        </div>

        <!-- Right-Side / Bottom Control Dock -->
        <aside class="control-dock">
          <div class="mobile-tabs">
            <button class="tab-btn active" data-tab="climate" type="button">Orbit & Tilt</button>
            <button class="tab-btn" data-tab="defenses" type="button">Oceans & Shields</button>
          </div>

          <div class="dock-section" data-section="climate">
            <div class="control-group">
              <div class="control-header">
                <label for="slider-tilt">Axial Tilt (Obliquity)</label>
                <span id="readout-tilt" class="control-val">23.5\xB0</span>
              </div>
              <input id="slider-tilt" type="range" min="0" max="90" step="0.5" value="23.5" />
              <div class="preset-row">
                <button class="preset-btn" data-tilt="0" type="button">0\xB0 Spring</button>
                <button class="preset-btn active" data-tilt="23.5" type="button">23.5\xB0 Earth</button>
                <button class="preset-btn" data-tilt="60" type="button">60\xB0 Wild</button>
                <button class="preset-btn" data-tilt="85" type="button">85\xB0 Uranus</button>
              </div>
            </div>

            <div class="control-group">
              <div class="control-header">
                <label for="slider-ecc">Orbital Eccentricity</label>
                <span id="readout-ecc" class="control-val">0.05</span>
              </div>
              <input id="slider-ecc" type="range" min="0" max="0.6" step="0.01" value="0.05" />
            </div>
          </div>

          <div class="dock-section" data-section="defenses">
            <div class="control-group">
              <div class="control-header">
                <label for="slider-ocean">Ocean Heat Capacity</label>
                <span id="readout-ocean" class="control-val">65%</span>
              </div>
              <input id="slider-ocean" type="range" min="0.1" max="1" step="0.05" value="0.65" />
            </div>

            <div class="control-group">
              <div class="control-header">
                <label for="slider-ring">Planetary Ring Shade</label>
                <span id="readout-ring" class="control-val">0%</span>
              </div>
              <input id="slider-ring" type="range" min="0" max="1" step="0.05" value="0" />
            </div>

            <div class="control-group moon-group">
              <button id="btn-moon" class="moon-toggle active" type="button">
                <span class="moon-icon">\u{1F319}</span>
                <span class="moon-text">
                  <strong>Giant Moon Stabilizer</strong>
                  <small id="moon-sub">ON \u2014 Axis Locked Steady</small>
                </span>
              </button>
            </div>
          </div>

          <div class="sim-controls">
            <button id="btn-pause" class="sim-btn" type="button">\u23F8 Pause</button>
            <div class="speed-group">
              <button class="speed-btn active" data-speed="1" type="button">1\xD7</button>
              <button class="speed-btn" data-speed="2" type="button">2\xD7</button>
              <button class="speed-btn" data-speed="4" type="button">4\xD7</button>
            </div>
            <button id="btn-reset" class="sim-btn sim-reset" type="button">\u21BA Reset</button>
          </div>
        </aside>
      </div>

      <!-- BADGE UNLOCK TOAST -->
      <div id="badge-toast" class="badge-toast hidden" role="status"></div>

      <!-- ANIMATED SIDE-BY-SIDE ONBOARDING TUTORIAL MODAL -->
      <div id="tutorial-modal" class="overlay modal-backdrop hidden">
        <div class="modal-card tutorial-card">
          <div class="modal-top">
            <div>
              <div class="modal-eyebrow">INTERACTIVE LAB BRIEFING</div>
              <h2 id="tut-title" class="modal-title"></h2>
              <div id="tut-subtitle" class="modal-subtitle"></div>
            </div>
            <button id="btn-tut-skip" class="btn-ghost" type="button">Skip</button>
          </div>
          <canvas id="tut-canvas" class="tut-canvas" width="520" height="190"></canvas>
          <p id="tut-body" class="modal-body"></p>
          <div id="tut-tip" class="tut-tip"></div>
          <div class="modal-footer">
            <div id="tut-dots" class="tut-dots"></div>
            <div class="modal-nav">
              <button id="btn-tut-prev" class="btn-secondary" type="button">Back</button>
              <button id="btn-tut-next" class="btn-primary" type="button">Next</button>
            </div>
          </div>
        </div>
      </div>

      <!-- IN-GAME EDUCATIONAL CONCEPT POP-UP -->
      <div id="concept-modal" class="overlay modal-backdrop hidden">
        <div class="modal-card concept-card">
          <div id="concept-content"></div>
          <div class="concept-footer">
            <button id="btn-concept-ok" class="btn-primary" type="button">Got It!</button>
          </div>
        </div>
      </div>

      <!-- HABITABILITY BADGES & SUMMARY CARDS MODAL -->
      <div id="badges-modal" class="overlay modal-backdrop hidden">
        <div class="modal-card badges-card">
          <div class="modal-top">
            <div>
              <div class="modal-eyebrow">CLIMATE DISCOVERY LOG</div>
              <h2 class="modal-title">Habitability Badges & Summary Cards</h2>
            </div>
            <button id="btn-badges-close" class="btn-secondary" type="button">Close</button>
          </div>
          <div id="badges-grid" class="badges-grid"></div>
        </div>
      </div>
    `;
      this.titleOverlay = this.q("#title-overlay");
      this.hudLayer = this.q("#hud-layer");
      this.tutorialModal = this.q("#tutorial-modal");
      this.tutorialCanvas = this.q("#tut-canvas");
      this.tutorialCtx = this.tutorialCanvas.getContext("2d");
      this.tutorialTitle = this.q("#tut-title");
      this.tutorialSubtitle = this.q("#tut-subtitle");
      this.tutorialBody = this.q("#tut-body");
      this.tutorialTip = this.q("#tut-tip");
      this.tutorialDots = this.q("#tut-dots");
      this.tutorialPrevBtn = this.q("#btn-tut-prev");
      this.tutorialNextBtn = this.q("#btn-tut-next");
      this.conceptModal = this.q("#concept-modal");
      this.conceptContent = this.q("#concept-content");
      this.badgesModal = this.q("#badges-modal");
      this.badgesGrid = this.q("#badges-grid");
      this.toastEl = this.q("#badge-toast");
      this.seasonText = this.q("#season-text");
      this.eventPill = this.q("#event-pill");
      this.badgeCountEl = this.q("#badge-count");
      this.muteBtn = this.q("#btn-mute");
      this.northVal = this.q("#val-north");
      this.northBar = this.q("#bar-north");
      this.eqVal = this.q("#val-eq");
      this.eqBar = this.q("#bar-eq");
      this.southVal = this.q("#val-south");
      this.southBar = this.q("#bar-south");
      this.habVal = this.q("#val-hab");
      this.habBar = this.q("#bar-hab");
      this.stabVal = this.q("#val-stab");
      this.tiltSlider = this.q("#slider-tilt");
      this.tiltReadout = this.q("#readout-tilt");
      this.eccSlider = this.q("#slider-ecc");
      this.eccReadout = this.q("#readout-ecc");
      this.oceanSlider = this.q("#slider-ocean");
      this.oceanReadout = this.q("#readout-ocean");
      this.ringSlider = this.q("#slider-ring");
      this.ringReadout = this.q("#readout-ring");
      this.moonBtn = this.q("#btn-moon");
      this.pauseBtn = this.q("#btn-pause");
      this.presetBtns = Array.from(this.root.querySelectorAll(".preset-btn"));
      this.speedBtns = Array.from(this.root.querySelectorAll(".speed-btn"));
    }
    q(sel) {
      const el = this.root.querySelector(sel);
      if (!el) throw new Error(`Missing UI element: ${sel}`);
      return el;
    }
    bindEvents() {
      this.q("#btn-launch").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onStartLab();
      });
      this.q("#btn-tut-skip").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onFinishTutorial();
      });
      this.tutorialPrevBtn.addEventListener("click", () => {
        this.cb.onClickSfx();
        if (this.tutorialStep > 0) {
          this.tutorialStep -= 1;
          this.renderTutorialStep();
        }
      });
      this.tutorialNextBtn.addEventListener("click", () => {
        this.cb.onClickSfx();
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.tutorialStep += 1;
          this.renderTutorialStep();
        } else {
          this.cb.onFinishTutorial();
        }
      });
      this.q("#btn-concept-ok").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onDismissConcept();
      });
      this.q("#btn-badges").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.badgesModal.classList.remove("hidden");
      });
      this.q("#btn-badges-close").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.badgesModal.classList.add("hidden");
      });
      this.toastEl.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.badgesModal.classList.remove("hidden");
      });
      this.q("#btn-guide").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.tutorialStep = 0;
        this.renderTutorialStep();
        this.cb.onOpenTutorial();
      });
      this.muteBtn.addEventListener("click", () => {
        this.cb.onToggleMute();
      });
      this.tiltSlider.addEventListener("input", () => {
        const val = parseFloat(this.tiltSlider.value);
        this.cb.onTickSfx();
        this.cb.onParamChange({ axialTilt: val }, "obliquity");
      });
      this.presetBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = parseFloat(btn.dataset.tilt || "23.5");
          this.cb.onClickSfx();
          this.cb.onParamChange({ axialTilt: val }, "obliquity");
        });
      });
      this.eccSlider.addEventListener("input", () => {
        const val = parseFloat(this.eccSlider.value);
        this.cb.onTickSfx();
        this.cb.onParamChange({ eccentricity: val }, val >= 0.18 ? "eccentricity" : void 0);
      });
      this.oceanSlider.addEventListener("input", () => {
        const val = parseFloat(this.oceanSlider.value);
        this.cb.onTickSfx();
        this.cb.onParamChange({ oceanCapacity: val }, "ocean_buffer");
      });
      this.ringSlider.addEventListener("input", () => {
        const val = parseFloat(this.ringSlider.value);
        this.cb.onTickSfx();
        this.cb.onParamChange({ ringDensity: val }, val >= 0.2 ? "ring_shadow" : void 0);
      });
      this.moonBtn.addEventListener("click", () => {
        this.cb.onClickSfx();
        const next = !this.moonBtn.classList.contains("active");
        this.cb.onParamChange({ hasMoon: next });
      });
      this.pauseBtn.addEventListener("click", () => {
        this.cb.onClickSfx();
        const currentlyPaused = this.pauseBtn.dataset.paused === "true";
        this.cb.onParamChange({ paused: !currentlyPaused });
      });
      this.speedBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.cb.onClickSfx();
          const spd = parseInt(btn.dataset.speed || "1", 10);
          this.cb.onParamChange({ speed: spd });
        });
      });
      this.q("#btn-reset").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onReset();
      });
      const tabBtns = Array.from(this.root.querySelectorAll(".tab-btn"));
      tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.mobileTab = btn.dataset.tab || "climate";
          tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
          this.applyMobileTabs();
        });
      });
      this.applyMobileTabs();
    }
    applyMobileTabs() {
      const sections = Array.from(this.root.querySelectorAll(".dock-section"));
      sections.forEach((sec) => {
        sec.classList.toggle("mobile-active", sec.dataset.section === this.mobileTab);
      });
    }
    setScreen(screen) {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudLayer.classList.toggle("hidden", screen !== "playing");
      this.tutorialModal.classList.toggle("hidden", screen !== "tutorial");
      if (screen === "tutorial") {
        this.renderTutorialStep();
      }
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.tutorialTitle.textContent = step.title;
      this.tutorialSubtitle.textContent = step.subtitle;
      this.tutorialBody.textContent = step.body;
      this.tutorialTip.textContent = `Lab Tip: ${step.tip}`;
      this.tutorialPrevBtn.disabled = this.tutorialStep === 0;
      this.tutorialNextBtn.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Exploring" : "Next";
      this.tutorialDots.innerHTML = TUTORIAL_STEPS.map(
        (_, idx) => `<span class="tut-dot ${idx === this.tutorialStep ? "active" : ""}"></span>`
      ).join("");
    }
    renderTutorialAnimation(timeSec) {
      if (this.tutorialModal.classList.contains("hidden")) return;
      const step = TUTORIAL_STEPS[this.tutorialStep];
      drawTutorialDiagram(
        this.tutorialCtx,
        this.tutorialCanvas.width,
        this.tutorialCanvas.height,
        step.mode,
        timeSec
      );
    }
    showConcept(id) {
      if (!id) {
        this.conceptModal.classList.add("hidden");
        return;
      }
      const c = CONCEPTS[id];
      this.conceptContent.innerHTML = `
      <div class="concept-header">
        <span class="concept-icon" style="border-color:${c.accent}">${c.icon}</span>
        <div>
          <div class="concept-term" style="color:${c.accent}">${c.term}</div>
          <h3 class="concept-title">${c.title}</h3>
        </div>
      </div>
      <div class="concept-block">
        <strong>What it means:</strong>
        <p>${c.plainDefinition}</p>
      </div>
      <div class="concept-block">
        <strong>In Your Lab:</strong>
        <p>${c.inGameEffect}</p>
      </div>
      <div class="concept-block real-world">
        <strong>Real-World Space Link:</strong>
        <p>${c.realWorldLink}</p>
      </div>
    `;
      this.conceptModal.classList.remove("hidden");
    }
    syncControls(params) {
      this.tiltSlider.value = String(params.axialTilt);
      this.tiltReadout.textContent = `${params.axialTilt.toFixed(1)}\xB0`;
      this.presetBtns.forEach((btn) => {
        const target = parseFloat(btn.dataset.tilt || "-1");
        btn.classList.toggle("active", Math.abs(target - params.axialTilt) < 0.6);
      });
      this.eccSlider.value = String(params.eccentricity);
      this.eccReadout.textContent = params.eccentricity.toFixed(2);
      this.oceanSlider.value = String(params.oceanCapacity);
      this.oceanReadout.textContent = `${Math.round(params.oceanCapacity * 100)}%`;
      this.ringSlider.value = String(params.ringDensity);
      this.ringReadout.textContent = `${Math.round(params.ringDensity * 100)}%`;
      this.moonBtn.classList.toggle("active", params.hasMoon);
      const moonSub = this.q("#moon-sub");
      moonSub.textContent = params.hasMoon ? "ON \u2014 Axis Locked Steady" : "OFF \u2014 Chaotic Wobble Risk!";
      this.pauseBtn.dataset.paused = String(params.paused);
      this.pauseBtn.textContent = params.paused ? "\u25B6 Play" : "\u23F8 Pause";
      this.speedBtns.forEach((btn) => {
        btn.classList.toggle("active", parseInt(btn.dataset.speed || "1", 10) === params.speed);
      });
    }
    syncTelemetry(snap) {
      this.seasonText.textContent = `Yr ${snap.orbitalYear} \u2022 Day ${snap.dayOfYear} \u2022 ${snap.seasonLabel}`;
      if (snap.flarePhase === "active") {
        this.eventPill.textContent = "\u26A1 Stellar Flare Active!";
        this.eventPill.className = "event-pill event-flare";
      } else if (snap.flarePhase === "warning") {
        this.eventPill.textContent = "\u26A0\uFE0F Stellar Flare Incoming...";
        this.eventPill.className = "event-pill event-warn";
      } else if (snap.wobbleActive) {
        this.eventPill.textContent = "\u{1F300} Chaotic Tilt Wobble!";
        this.eventPill.className = "event-pill event-wobble";
      } else if (snap.stormIntensity > 0.35) {
        this.eventPill.textContent = "\u{1F32A}\uFE0F Super-Storms Active";
        this.eventPill.className = "event-pill event-storm";
      } else {
        this.eventPill.className = "event-pill hidden";
      }
      this.updateTempGauge(this.northVal, this.northBar, snap.northPoleTemp);
      this.updateTempGauge(this.eqVal, this.eqBar, snap.equatorTemp);
      this.updateTempGauge(this.southVal, this.southBar, snap.southPoleTemp);
      const hab = Math.round(snap.habitablePercent);
      this.habVal.textContent = `${hab}%`;
      this.habBar.style.width = `${hab}%`;
      this.habBar.style.background = hab >= 60 ? "#34d399" : hab >= 35 ? "#fbbf24" : "#f87171";
      this.stabVal.textContent = `${Math.round(snap.stabilityScore)}%`;
    }
    updateTempGauge(valEl, barEl, tempC) {
      const rounded = Math.round(tempC);
      valEl.textContent = `${rounded > 0 ? "+" : ""}${rounded}\xB0C`;
      const pct = Math.max(4, Math.min(100, (tempC + 55) / 130 * 100));
      barEl.style.width = `${pct}%`;
      let col = "#34d399";
      if (tempC < -5) col = "#7dd3fc";
      else if (tempC < 5) col = "#38bdf8";
      else if (tempC <= 32) col = "#34d399";
      else if (tempC <= 46) col = "#fbbf24";
      else col = "#f87171";
      barEl.style.background = col;
    }
    syncBadges(unlocked) {
      this.badgeCountEl.textContent = `${unlocked.size}/${BADGES.length}`;
      this.badgesGrid.innerHTML = BADGES.map((b) => {
        const isUnlocked = unlocked.has(b.id);
        return `
        <div class="badge-card ${isUnlocked ? "unlocked" : "locked"}" style="--accent:${b.accent}">
          <div class="badge-head">
            <span class="badge-icon">${b.icon}</span>
            <div>
              <div class="badge-title">${b.title}</div>
              <div class="badge-sub">${isUnlocked ? b.subtitle : "Locked Milestone"}</div>
            </div>
            <span class="badge-status">${isUnlocked ? "UNLOCKED" : "LOCKED"}</span>
          </div>
          ${isUnlocked ? `<p class="badge-summary">${b.summary}</p>
                 <div class="badge-fact"><strong>Science Fact:</strong> ${b.scienceFact}</div>` : `<p class="badge-hint"><strong>Goal:</strong> ${b.goalHint}</p>`}
        </div>
      `;
      }).join("");
    }
    showBadgeToast(id) {
      const b = BADGE_MAP[id];
      this.toastEl.innerHTML = `
      <span class="toast-icon">${b.icon}</span>
      <div>
        <div class="toast-eyebrow">HABITABILITY BADGE UNLOCKED!</div>
        <div class="toast-title">${b.title} \u2014 ${b.subtitle}</div>
      </div>
    `;
      this.toastEl.style.borderColor = b.accent;
      this.toastEl.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.add("hidden");
        this.toastTimeout = null;
      }, 4400);
    }
    setMuted(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
  };

  // src/main.ts
  var STORAGE_KEY = "exoplanet_tilt_lab_v1";
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 400))
      ]);
    }
    const canvas = document.getElementById("sim-canvas");
    const uiRoot = document.getElementById("ui-root");
    const sim = new ClimateSimulation();
    const renderer = new ExoplanetRenderer(canvas);
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: "exoplanet_tilt_lab_mute",
      defaultSfxMinGapMs: 45
    });
    void audio.load({
      bgm: "assets/audio/ambient_cosmos.mp3",
      tick: "assets/audio/sfx_tick.wav",
      click: "assets/audio/sfx_click.wav",
      badge: "assets/audio/sfx_badge.wav",
      flare: "assets/audio/sfx_flare.wav",
      storm: "assets/audio/sfx_storm.wav",
      ring: "assets/audio/sfx_ring.wav",
      wobble: "assets/audio/sfx_wobble.wav"
    });
    let screen = "title";
    let activeConcept = null;
    let audioStarted = false;
    let timeSec = 0;
    const unlockedBadges = /* @__PURE__ */ new Set();
    const seenConcepts = /* @__PURE__ */ new Set();
    let tutorialCompleted = false;
    try {
      const saved = await loadState(STORAGE_KEY, {
        badges: [],
        seenConcepts: [],
        tutorialCompleted: false
      });
      if (Array.isArray(saved.badges)) {
        saved.badges.forEach((b) => unlockedBadges.add(b));
      }
      if (Array.isArray(saved.seenConcepts)) {
        saved.seenConcepts.forEach((c) => seenConcepts.add(c));
      }
      tutorialCompleted = Boolean(saved.tutorialCompleted);
    } catch {
    }
    const persist = () => {
      void saveState(STORAGE_KEY, {
        badges: Array.from(unlockedBadges),
        seenConcepts: Array.from(seenConcepts),
        tutorialCompleted
      });
    };
    const ensureAudioUnlocked = () => {
      audio.unlock();
      if (!audioStarted) {
        audioStarted = true;
        audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 700 });
      }
    };
    const maybeTriggerConcept = (id) => {
      if (!id || screen !== "playing" || activeConcept !== null || seenConcepts.has(id)) return;
      seenConcepts.add(id);
      activeConcept = id;
      ui.showConcept(id);
      persist();
    };
    const ui = new LabUI(uiRoot, {
      onStartLab: () => {
        ensureAudioUnlocked();
        if (!tutorialCompleted) {
          screen = "tutorial";
          ui.tutorialStep = 0;
          ui.setScreen("tutorial");
        } else {
          screen = "playing";
          ui.setScreen("playing");
        }
        syncGameHandle();
      },
      onFinishTutorial: () => {
        ensureAudioUnlocked();
        tutorialCompleted = true;
        screen = "playing";
        ui.setScreen("playing");
        persist();
        syncGameHandle();
      },
      onParamChange: (partial, triggerConcept) => {
        ensureAudioUnlocked();
        const prevRing = sim.params.ringDensity;
        Object.assign(sim.params, partial);
        ui.syncControls(sim.params);
        if (partial.ringDensity !== void 0 && prevRing < 0.05 && partial.ringDensity >= 0.05) {
          audio.playSfx("ring", { volume: 0.55 });
        }
        if (triggerConcept) {
          maybeTriggerConcept(triggerConcept);
        }
        syncGameHandle();
      },
      onReset: () => {
        ensureAudioUnlocked();
        sim.reset();
        ui.syncControls(sim.params);
        ui.syncTelemetry(sim.snapshot);
        syncGameHandle();
      },
      onToggleMute: () => {
        ensureAudioUnlocked();
        const nextMuted = audio.toggleMute();
        ui.setMuted(nextMuted);
      },
      onDismissConcept: () => {
        activeConcept = null;
        ui.showConcept(null);
        syncGameHandle();
      },
      onOpenTutorial: () => {
        ensureAudioUnlocked();
        screen = "tutorial";
        ui.setScreen("tutorial");
        syncGameHandle();
      },
      onClickSfx: () => {
        ensureAudioUnlocked();
        audio.playSfx("click", { volume: 0.55 });
      },
      onTickSfx: () => {
        ensureAudioUnlocked();
        audio.playSfx("tick", { volume: 0.35, minGapMs: 55 });
      }
    });
    ui.setScreen("title");
    ui.syncControls(sim.params);
    ui.syncTelemetry(sim.snapshot);
    ui.syncBadges(unlockedBadges);
    ui.setMuted(audio.isMuted());
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        if (screen === "title") {
          e.preventDefault();
          ensureAudioUnlocked();
          screen = tutorialCompleted ? "playing" : "tutorial";
          ui.setScreen(screen);
          syncGameHandle();
          return;
        }
        if (e.code === "Space" && screen === "playing" && !activeConcept) {
          e.preventDefault();
          sim.params.paused = !sim.params.paused;
          ui.syncControls(sim.params);
          syncGameHandle();
        }
      } else if (e.code === "Escape") {
        if (activeConcept) {
          activeConcept = null;
          ui.showConcept(null);
          syncGameHandle();
        } else if (screen === "tutorial") {
          tutorialCompleted = true;
          screen = "playing";
          ui.setScreen("playing");
          persist();
          syncGameHandle();
        }
      }
    });
    const stepSimulation = (dt) => {
      timeSec += dt;
      const simDt = screen === "playing" && activeConcept === null ? dt : screen === "title" ? dt * 0.45 : 0;
      if (simDt > 0) {
        const events = sim.step(simDt);
        if (screen === "playing") {
          if (events.flareStarted) {
            audio.playSfx("flare", { volume: 0.6 });
            maybeTriggerConcept("stellar_flare");
          }
          if (events.stormStarted) {
            audio.playSfx("storm", { volume: 0.5 });
            maybeTriggerConcept("super_storm");
          }
          if (events.wobbleStarted) {
            audio.playSfx("wobble", { volume: 0.55 });
            maybeTriggerConcept("chaotic_wobble");
          }
          let badgeChanged = false;
          for (const bId of events.unlockedBadges) {
            if (!unlockedBadges.has(bId)) {
              unlockedBadges.add(bId);
              badgeChanged = true;
              audio.playSfx("badge", { volume: 0.72 });
              ui.showBadgeToast(bId);
            }
          }
          if (badgeChanged) {
            ui.syncBadges(unlockedBadges);
            persist();
          }
        }
      }
      ui.syncTelemetry(sim.snapshot);
      renderer.render(sim.snapshot, sim.params, timeSec, screen === "title");
      if (screen === "tutorial") {
        ui.renderTutorialAnimation(timeSec);
      }
      syncGameHandle();
    };
    const syncGameHandle = () => {
      if (!window.game) return;
      const s = sim.snapshot;
      const p = sim.params;
      window.game.state = {
        screen,
        score: unlockedBadges.size * 100 + Math.round(s.stabilityScore),
        badgesUnlocked: unlockedBadges.size,
        totalBadges: BADGES.length,
        axialTilt: p.axialTilt,
        effectiveTilt: Number(s.effectiveTilt.toFixed(1)),
        eccentricity: p.eccentricity,
        oceanCapacity: p.oceanCapacity,
        ringDensity: p.ringDensity,
        hasMoon: p.hasMoon,
        northPoleTemp: Math.round(s.northPoleTemp),
        equatorTemp: Math.round(s.equatorTemp),
        southPoleTemp: Math.round(s.southPoleTemp),
        habitablePercent: Math.round(s.habitablePercent),
        stabilityScore: Math.round(s.stabilityScore),
        flarePhase: s.flarePhase,
        stormIntensity: Number(s.stormIntensity.toFixed(2)),
        paused: p.paused,
        tutorialStep: ui.tutorialStep,
        activeConcept
      };
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        badgesUnlocked: 0,
        totalBadges: BADGES.length,
        axialTilt: sim.params.axialTilt,
        effectiveTilt: sim.snapshot.effectiveTilt,
        eccentricity: sim.params.eccentricity,
        oceanCapacity: sim.params.oceanCapacity,
        ringDensity: sim.params.ringDensity,
        hasMoon: sim.params.hasMoon,
        northPoleTemp: Math.round(sim.snapshot.northPoleTemp),
        equatorTemp: Math.round(sim.snapshot.equatorTemp),
        southPoleTemp: Math.round(sim.snapshot.southPoleTemp),
        habitablePercent: Math.round(sim.snapshot.habitablePercent),
        stabilityScore: Math.round(sim.snapshot.stabilityScore),
        flarePhase: sim.snapshot.flarePhase,
        stormIntensity: sim.snapshot.stormIntensity,
        paused: sim.params.paused,
        tutorialStep: 0,
        activeConcept: null
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.04));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(dt);
        }
      },
      pause() {
        sim.params.paused = true;
        ui.syncControls(sim.params);
        syncGameHandle();
      },
      resume() {
        sim.params.paused = false;
        ui.syncControls(sim.params);
        syncGameHandle();
      },
      setParams(partial) {
        Object.assign(sim.params, partial);
        ui.syncControls(sim.params);
        syncGameHandle();
      },
      startLab() {
        screen = "playing";
        tutorialCompleted = true;
        ui.setScreen("playing");
        syncGameHandle();
      },
      skipTutorial() {
        tutorialCompleted = true;
        screen = "playing";
        ui.setScreen("playing");
        syncGameHandle();
      },
      triggerFlare() {
        sim.triggerFlareNow();
      }
    };
    syncGameHandle();
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - lastTs) / 1e3));
      lastTs = ts;
      stepSimulation(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9jbGltYXRlLnRzIiwgIi4uL3NyYy9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IEJhZGdlSWQsIFNpbVBhcmFtcywgU2ltU25hcHNob3QsIFN0b3JtQ2VsbCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEFUX0JBTkRTID0gMzY7XG5jb25zdCBERUcyUkFEID0gTWF0aC5QSSAvIDE4MDtcbmNvbnN0IE9SQklUX0JBU0VfUEVSSU9EID0gMTY7IC8vIHNlY29uZHMgcGVyIHNpbXVsYXRlZCB5ZWFyIGF0IDF4IHNwZWVkXG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0UGFyYW1zKCk6IFNpbVBhcmFtcyB7XG4gIHJldHVybiB7XG4gICAgYXhpYWxUaWx0OiAyMy41LFxuICAgIGVjY2VudHJpY2l0eTogMC4wNSxcbiAgICBvY2VhbkNhcGFjaXR5OiAwLjY1LFxuICAgIHJpbmdEZW5zaXR5OiAwLjAsXG4gICAgaGFzTW9vbjogdHJ1ZSxcbiAgICBzcGVlZDogMSxcbiAgICBwYXVzZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgY2xhc3MgQ2xpbWF0ZVNpbXVsYXRpb24ge1xuICBwdWJsaWMgcGFyYW1zOiBTaW1QYXJhbXM7XG4gIHB1YmxpYyBzbmFwc2hvdDogU2ltU25hcHNob3Q7XG4gIHB1YmxpYyBlbGFwc2VkU2ltVGltZSA9IDA7XG5cbiAgLy8gSW50ZXJuYWwgdHJhY2tlcnMgZm9yIG1pbGVzdG9uZS9iYWRnZSBob2xkc1xuICBwcml2YXRlIGhvbGRUaW1lcnM6IFJlY29yZDxCYWRnZUlkLCBudW1iZXI+ID0ge1xuICAgIHRlbXBlcmF0ZV9oYXZlbjogMCxcbiAgICBlcXVhdG9yaWFsX2ljZTogMCxcbiAgICBwb2xhcl9zdW1tZXI6IDAsXG4gICAgbW9vbl9zdGFiaWxpemVkOiAwLFxuICAgIHJpbmdfc2hhZGU6IDAsXG4gICAgZmxhcmVfc3Vydml2b3I6IDAsXG4gIH07XG4gIHByaXZhdGUgZmxhcmVNaW5IYWJpdGFiaWxpdHkgPSAxMDA7XG4gIHByaXZhdGUgd29iYmxlUGhhc2UxID0gMC43O1xuICBwcml2YXRlIHdvYmJsZVBoYXNlMiA9IDIuMTtcbiAgcHJpdmF0ZSBmbGFyZVRpbWVyID0gMjA7IC8vIHNlY29uZHMgdW50aWwgZmlyc3QgZmxhcmUgd2FybmluZ1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWw/OiBQYXJ0aWFsPFNpbVBhcmFtcz4pIHtcbiAgICB0aGlzLnBhcmFtcyA9IHsgLi4uY3JlYXRlRGVmYXVsdFBhcmFtcygpLCAuLi5pbml0aWFsIH07XG4gICAgY29uc3QgYmFuZFRlbXBzID0gbmV3IEFycmF5PG51bWJlcj4oTEFUX0JBTkRTKS5maWxsKDE0KTtcbiAgICBjb25zdCBiYW5kU2hhZG93cyA9IG5ldyBBcnJheTxudW1iZXI+KExBVF9CQU5EUykuZmlsbCgwKTtcblxuICAgIC8vIFNlZWQgcmVhbGlzdGljIGluaXRpYWwgdGVtcGVyYXR1cmUgY3VydmUgZm9yIDIzLjVcdTAwQjAgRWFydGgtbGlrZSB3b3JsZFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTEFUX0JBTkRTOyBpKyspIHtcbiAgICAgIGNvbnN0IGxhdERlZyA9IC04Ny41ICsgKGkgLyAoTEFUX0JBTkRTIC0gMSkpICogMTc1O1xuICAgICAgYmFuZFRlbXBzW2ldID0gMjYgKiBNYXRoLmNvcyhsYXREZWcgKiBERUcyUkFEKSAtIDEwICogTWF0aC5wb3coTWF0aC5hYnMobGF0RGVnKSAvIDkwLCAxLjUpO1xuICAgIH1cblxuICAgIHRoaXMuc25hcHNob3QgPSB7XG4gICAgICBvcmJpdGFsQW5nbGU6IDAuNCxcbiAgICAgIG9yYml0YWxEaXN0YW5jZTogMS4wLFxuICAgICAgb3JiaXRhbFllYXI6IDEsXG4gICAgICBkYXlPZlllYXI6IDIzLFxuICAgICAgc2Vhc29uTGFiZWw6ICdOLiBTcHJpbmcnLFxuICAgICAgc3BpbkFuZ2xlOiAwLFxuICAgICAgbW9vbkFuZ2xlOiAwLjUsXG4gICAgICBlZmZlY3RpdmVUaWx0OiB0aGlzLnBhcmFtcy5heGlhbFRpbHQsXG4gICAgICB3b2JibGVPZmZzZXQ6IDAsXG4gICAgICB3b2JibGVBY3RpdmU6IGZhbHNlLFxuICAgICAgYmFuZFRlbXBzLFxuICAgICAgYmFuZFNoYWRvd3MsXG4gICAgICBub3J0aFBvbGVUZW1wOiAtMTAsXG4gICAgICBlcXVhdG9yVGVtcDogMjUsXG4gICAgICBzb3V0aFBvbGVUZW1wOiAtMTIsXG4gICAgICBnbG9iYWxBdmdUZW1wOiAxNCxcbiAgICAgIGhhYml0YWJsZVBlcmNlbnQ6IDY4LFxuICAgICAgc3RhYmlsaXR5U2NvcmU6IDc2LFxuICAgICAgdGVtcEdyYWRpZW50OiAzNSxcbiAgICAgIHN0b3JtSW50ZW5zaXR5OiAwLFxuICAgICAgc3Rvcm1zOiB0aGlzLmNyZWF0ZUluaXRpYWxTdG9ybXMoKSxcbiAgICAgIGZsYXJlUGhhc2U6ICdjYWxtJyxcbiAgICAgIGZsYXJlU3RyZW5ndGg6IDAsXG4gICAgICBmbGFyZUNvb2xkb3duOiB0aGlzLmZsYXJlVGltZXIsXG4gICAgICBmbGFyZXNTdXJ2aXZlZDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5jb21wdXRlRGVyaXZlZE1ldHJpY3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFN0b3JtcygpOiBTdG9ybUNlbGxbXSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIHsgbGF0RGVnOiAzNCwgbG9uUmFkOiAwLjQsIHJhZGl1czogMC4xNywgc3BpbjogMCwgaW50ZW5zaXR5OiAwLCBjbG9ja3dpc2U6IGZhbHNlIH0sXG4gICAgICB7IGxhdERlZzogLTM4LCBsb25SYWQ6IDIuMywgcmFkaXVzOiAwLjE5LCBzcGluOiAxLjIsIGludGVuc2l0eTogMCwgY2xvY2t3aXNlOiB0cnVlIH0sXG4gICAgICB7IGxhdERlZzogMTgsIGxvblJhZDogNC4xLCByYWRpdXM6IDAuMTUsIHNwaW46IDIuNCwgaW50ZW5zaXR5OiAwLCBjbG9ja3dpc2U6IGZhbHNlIH0sXG4gICAgICB7IGxhdERlZzogLTIyLCBsb25SYWQ6IDUuMiwgcmFkaXVzOiAwLjE2LCBzcGluOiAzLjYsIGludGVuc2l0eTogMCwgY2xvY2t3aXNlOiB0cnVlIH0sXG4gICAgXTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLnBhcmFtcyA9IGNyZWF0ZURlZmF1bHRQYXJhbXMoKTtcbiAgICB0aGlzLmVsYXBzZWRTaW1UaW1lID0gMDtcbiAgICB0aGlzLmZsYXJlVGltZXIgPSAyMjtcbiAgICB0aGlzLmZsYXJlTWluSGFiaXRhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMuc25hcHNob3Qub3JiaXRhbEFuZ2xlID0gMC40O1xuICAgIHRoaXMuc25hcHNob3Qub3JiaXRhbFllYXIgPSAxO1xuICAgIHRoaXMuc25hcHNob3Qud29iYmxlT2Zmc2V0ID0gMDtcbiAgICB0aGlzLnNuYXBzaG90LndvYmJsZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc25hcHNob3QuZmxhcmVQaGFzZSA9ICdjYWxtJztcbiAgICB0aGlzLnNuYXBzaG90LmZsYXJlU3RyZW5ndGggPSAwO1xuICAgIHRoaXMuc25hcHNob3QuZmxhcmVDb29sZG93biA9IHRoaXMuZmxhcmVUaW1lcjtcbiAgICB0aGlzLnNuYXBzaG90LnN0b3JtSW50ZW5zaXR5ID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IExBVF9CQU5EUzsgaSsrKSB7XG4gICAgICBjb25zdCBsYXREZWcgPSAtODcuNSArIChpIC8gKExBVF9CQU5EUyAtIDEpKSAqIDE3NTtcbiAgICAgIHRoaXMuc25hcHNob3QuYmFuZFRlbXBzW2ldID1cbiAgICAgICAgMjYgKiBNYXRoLmNvcyhsYXREZWcgKiBERUcyUkFEKSAtIDEwICogTWF0aC5wb3coTWF0aC5hYnMobGF0RGVnKSAvIDkwLCAxLjUpO1xuICAgICAgdGhpcy5zbmFwc2hvdC5iYW5kU2hhZG93c1tpXSA9IDA7XG4gICAgfVxuICAgIHRoaXMuY29tcHV0ZURlcml2ZWRNZXRyaWNzKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckZsYXJlTm93KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNuYXBzaG90LmZsYXJlUGhhc2UgPT09ICdjYWxtJykge1xuICAgICAgdGhpcy5mbGFyZVRpbWVyID0gMC4wNTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChyZWFsRHQ6IG51bWJlcik6IHtcbiAgICB1bmxvY2tlZEJhZGdlczogQmFkZ2VJZFtdO1xuICAgIGZsYXJlU3RhcnRlZDogYm9vbGVhbjtcbiAgICBmbGFyZUVuZGVkOiBib29sZWFuO1xuICAgIHN0b3JtU3RhcnRlZDogYm9vbGVhbjtcbiAgICB3b2JibGVTdGFydGVkOiBib29sZWFuO1xuICB9IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHJlYWxEdCwgMC4wNSkgKiAodGhpcy5wYXJhbXMucGF1c2VkID8gMCA6IHRoaXMucGFyYW1zLnNwZWVkKTtcbiAgICBjb25zdCBwcmV2RmxhcmVQaGFzZSA9IHRoaXMuc25hcHNob3QuZmxhcmVQaGFzZTtcbiAgICBjb25zdCBwcmV2U3Rvcm1BY3RpdmUgPSB0aGlzLnNuYXBzaG90LnN0b3JtSW50ZW5zaXR5ID4gMC4zNTtcbiAgICBjb25zdCBwcmV2V29iYmxlQWN0aXZlID0gdGhpcy5zbmFwc2hvdC53b2JibGVBY3RpdmU7XG5cbiAgICBjb25zdCB1bmxvY2tlZEJhZGdlczogQmFkZ2VJZFtdID0gW107XG4gICAgaWYgKGR0IDw9IDApIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHVubG9ja2VkQmFkZ2VzLFxuICAgICAgICBmbGFyZVN0YXJ0ZWQ6IGZhbHNlLFxuICAgICAgICBmbGFyZUVuZGVkOiBmYWxzZSxcbiAgICAgICAgc3Rvcm1TdGFydGVkOiBmYWxzZSxcbiAgICAgICAgd29iYmxlU3RhcnRlZDogZmFsc2UsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuZWxhcHNlZFNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyAxLiBPcmJpdGFsIG1lY2hhbmljcyAoS2VwbGVyJ3MgMm5kIGxhdyBhcHByb3hpbWF0aW9uKVxuICAgIGNvbnN0IGUgPSB0aGlzLnBhcmFtcy5lY2NlbnRyaWNpdHk7XG4gICAgY29uc3QgcGVyaWhlbGlvbk9mZnNldCA9IE1hdGguUEkgKiAwLjQ1OyAvLyBOZWFyIE5vcnRoZXJuIFN1bW1lciBmb3Igdml2aWQgYXN5bW1ldHJpYyBzZWFzb25zXG4gICAgY29uc3QgciA9ICgxIC0gZSAqIGUpIC8gKDEgKyBlICogTWF0aC5jb3ModGhpcy5zbmFwc2hvdC5vcmJpdGFsQW5nbGUgLSBwZXJpaGVsaW9uT2Zmc2V0KSk7XG4gICAgdGhpcy5zbmFwc2hvdC5vcmJpdGFsRGlzdGFuY2UgPSByO1xuXG4gICAgY29uc3QgYmFzZU9tZWdhID0gKE1hdGguUEkgKiAyKSAvIE9SQklUX0JBU0VfUEVSSU9EO1xuICAgIC8vIEFuZ3VsYXIgdmVsb2NpdHkgc2NhbGVzIHdpdGggMSAvIHJeMlxuICAgIGNvbnN0IG9tZWdhID0gKGJhc2VPbWVnYSAqIE1hdGguc3FydCgxIC0gZSAqIGUpKSAvIChyICogcik7XG4gICAgY29uc3QgcHJldkFuZ2xlID0gdGhpcy5zbmFwc2hvdC5vcmJpdGFsQW5nbGU7XG4gICAgdGhpcy5zbmFwc2hvdC5vcmJpdGFsQW5nbGUgPSAodGhpcy5zbmFwc2hvdC5vcmJpdGFsQW5nbGUgKyBvbWVnYSAqIGR0KSAlIChNYXRoLlBJICogMik7XG4gICAgaWYgKHRoaXMuc25hcHNob3Qub3JiaXRhbEFuZ2xlIDwgcHJldkFuZ2xlKSB7XG4gICAgICB0aGlzLnNuYXBzaG90Lm9yYml0YWxZZWFyICs9IDE7XG4gICAgfVxuXG4gICAgdGhpcy5zbmFwc2hvdC5kYXlPZlllYXIgPSBNYXRoLmZsb29yKCh0aGlzLnNuYXBzaG90Lm9yYml0YWxBbmdsZSAvIChNYXRoLlBJICogMikpICogMzY1KSArIDE7XG4gICAgdGhpcy5zbmFwc2hvdC5zcGluQW5nbGUgPSAodGhpcy5zbmFwc2hvdC5zcGluQW5nbGUgKyBkdCAqIDAuNTUpICUgKE1hdGguUEkgKiAyKTtcbiAgICB0aGlzLnNuYXBzaG90Lm1vb25BbmdsZSA9ICh0aGlzLnNuYXBzaG90Lm1vb25BbmdsZSArIGR0ICogMS4xNSkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gICAgLy8gU2Vhc29uIGxhYmVsIChOb3J0aGVybiBIZW1pc3BoZXJlIHJlZmVyZW5jZSlcbiAgICBjb25zdCBhID0gdGhpcy5zbmFwc2hvdC5vcmJpdGFsQW5nbGU7XG4gICAgaWYgKGEgPCBNYXRoLlBJICogMC4yNSB8fCBhID49IE1hdGguUEkgKiAxLjc1KSB7XG4gICAgICB0aGlzLnNuYXBzaG90LnNlYXNvbkxhYmVsID0gJ04uIFNwcmluZyc7XG4gICAgfSBlbHNlIGlmIChhIDwgTWF0aC5QSSAqIDAuNzUpIHtcbiAgICAgIHRoaXMuc25hcHNob3Quc2Vhc29uTGFiZWwgPSAnTi4gU3VtbWVyJztcbiAgICB9IGVsc2UgaWYgKGEgPCBNYXRoLlBJICogMS4yNSkge1xuICAgICAgdGhpcy5zbmFwc2hvdC5zZWFzb25MYWJlbCA9ICdOLiBBdXR1bW4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNuYXBzaG90LnNlYXNvbkxhYmVsID0gJ04uIFdpbnRlcic7XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hhb3RpYyBPYmxpcXVpdHkgV29iYmxlIHdoZW4gR2lhbnQgTW9vbiBpcyBhYnNlbnRcbiAgICBjb25zdCBzaG91bGRXb2JibGUgPSAhdGhpcy5wYXJhbXMuaGFzTW9vbiAmJiB0aGlzLnBhcmFtcy5heGlhbFRpbHQgPj0gMzA7XG4gICAgdGhpcy5zbmFwc2hvdC53b2JibGVBY3RpdmUgPSBzaG91bGRXb2JibGU7XG4gICAgaWYgKHNob3VsZFdvYmJsZSkge1xuICAgICAgdGhpcy53b2JibGVQaGFzZTEgKz0gZHQgKiAwLjYyO1xuICAgICAgdGhpcy53b2JibGVQaGFzZTIgKz0gZHQgKiAxLjA3O1xuICAgICAgY29uc3QgYW1wID0gOCArICh0aGlzLnBhcmFtcy5heGlhbFRpbHQgLyA5MCkgKiAxMDtcbiAgICAgIGNvbnN0IHRhcmdldE9mZnNldCA9XG4gICAgICAgIE1hdGguc2luKHRoaXMud29iYmxlUGhhc2UxKSAqIGFtcCAqIDAuNjUgKyBNYXRoLmNvcyh0aGlzLndvYmJsZVBoYXNlMikgKiBhbXAgKiAwLjM1O1xuICAgICAgdGhpcy5zbmFwc2hvdC53b2JibGVPZmZzZXQgKz0gKHRhcmdldE9mZnNldCAtIHRoaXMuc25hcHNob3Qud29iYmxlT2Zmc2V0KSAqIE1hdGgubWluKDEsIGR0ICogMS42KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbmFwc2hvdC53b2JibGVPZmZzZXQgKz0gKDAgLSB0aGlzLnNuYXBzaG90LndvYmJsZU9mZnNldCkgKiBNYXRoLm1pbigxLCBkdCAqIDIuNSk7XG4gICAgICBpZiAoTWF0aC5hYnModGhpcy5zbmFwc2hvdC53b2JibGVPZmZzZXQpIDwgMC4wNSkgdGhpcy5zbmFwc2hvdC53b2JibGVPZmZzZXQgPSAwO1xuICAgIH1cbiAgICB0aGlzLnNuYXBzaG90LmVmZmVjdGl2ZVRpbHQgPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBNYXRoLm1pbig5MCwgdGhpcy5wYXJhbXMuYXhpYWxUaWx0ICsgdGhpcy5zbmFwc2hvdC53b2JibGVPZmZzZXQpLFxuICAgICk7XG5cbiAgICAvLyAzLiBQZXJpb2RpYyBTdGVsbGFyIEZsYXJlIEN5Y2xlXG4gICAgbGV0IGZsYXJlRW5kZWQgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC5mbGFyZVBoYXNlID09PSAnY2FsbScpIHtcbiAgICAgIHRoaXMuZmxhcmVUaW1lciAtPSBkdDtcbiAgICAgIHRoaXMuc25hcHNob3QuZmxhcmVDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZmxhcmVUaW1lcik7XG4gICAgICB0aGlzLnNuYXBzaG90LmZsYXJlU3RyZW5ndGggPSBNYXRoLm1heCgwLCB0aGlzLnNuYXBzaG90LmZsYXJlU3RyZW5ndGggLSBkdCAqIDEuNSk7XG4gICAgICBpZiAodGhpcy5mbGFyZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zbmFwc2hvdC5mbGFyZVBoYXNlID0gJ3dhcm5pbmcnO1xuICAgICAgICB0aGlzLmZsYXJlVGltZXIgPSAyLjY7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNuYXBzaG90LmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgdGhpcy5mbGFyZVRpbWVyIC09IGR0O1xuICAgICAgdGhpcy5zbmFwc2hvdC5mbGFyZUNvb2xkb3duID0gMDtcbiAgICAgIHRoaXMuc25hcHNob3QuZmxhcmVTdHJlbmd0aCA9IE1hdGgubWluKDAuMjUsIHRoaXMuc25hcHNob3QuZmxhcmVTdHJlbmd0aCArIGR0ICogMC4xNSk7XG4gICAgICBpZiAodGhpcy5mbGFyZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zbmFwc2hvdC5mbGFyZVBoYXNlID0gJ2FjdGl2ZSc7XG4gICAgICAgIHRoaXMuZmxhcmVUaW1lciA9IDUuNTtcbiAgICAgICAgdGhpcy5mbGFyZU1pbkhhYml0YWJpbGl0eSA9IHRoaXMuc25hcHNob3QuaGFiaXRhYmxlUGVyY2VudDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gYWN0aXZlIGZsYXJlXG4gICAgICB0aGlzLmZsYXJlVGltZXIgLT0gZHQ7XG4gICAgICB0aGlzLnNuYXBzaG90LmZsYXJlQ29vbGRvd24gPSAwO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjg1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFNpbVRpbWUgKiA5KTtcbiAgICAgIHRoaXMuc25hcHNob3QuZmxhcmVTdHJlbmd0aCA9IE1hdGgubWluKDEsIHB1bHNlKTtcbiAgICAgIHRoaXMuZmxhcmVNaW5IYWJpdGFiaWxpdHkgPSBNYXRoLm1pbih0aGlzLmZsYXJlTWluSGFiaXRhYmlsaXR5LCB0aGlzLnNuYXBzaG90LmhhYml0YWJsZVBlcmNlbnQpO1xuICAgICAgaWYgKHRoaXMuZmxhcmVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc25hcHNob3QuZmxhcmVQaGFzZSA9ICdjYWxtJztcbiAgICAgICAgdGhpcy5mbGFyZVRpbWVyID0gMjY7XG4gICAgICAgIGZsYXJlRW5kZWQgPSB0cnVlO1xuICAgICAgICBpZiAodGhpcy5mbGFyZU1pbkhhYml0YWJpbGl0eSA+PSA0Mikge1xuICAgICAgICAgIHRoaXMuc25hcHNob3QuZmxhcmVzU3Vydml2ZWQgKz0gMTtcbiAgICAgICAgICB1bmxvY2tlZEJhZGdlcy5wdXNoKCdmbGFyZV9zdXJ2aXZvcicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gTGF0aXR1ZGluYWwgRW5lcmd5IEJhbGFuY2UgTW9kZWxcbiAgICBjb25zdCB0aWx0UmFkID0gdGhpcy5zbmFwc2hvdC5lZmZlY3RpdmVUaWx0ICogREVHMlJBRDtcbiAgICBjb25zdCBzaW5EZWMgPSBNYXRoLnNpbih0aWx0UmFkKSAqIE1hdGguc2luKHRoaXMuc25hcHNob3Qub3JiaXRhbEFuZ2xlKTtcbiAgICBjb25zdCBjb3NEZWMgPSBNYXRoLnNxcnQoTWF0aC5tYXgoMCwgMSAtIHNpbkRlYyAqIHNpbkRlYykpO1xuICAgIGNvbnN0IGRlY1JhZCA9IE1hdGguYXNpbihzaW5EZWMpO1xuXG4gICAgLy8gU3RlbGxhciBmbHV4IHNjYWxlcyBhcyAxIC8gcl4yLCBwbHVzIGZsYXJlIHJhZGlhdGlvbiBzcGlrZVxuICAgIGNvbnN0IGZsYXJlTXVsdGlwbGllciA9XG4gICAgICB0aGlzLnNuYXBzaG90LmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnXG4gICAgICAgID8gMSArIDAuNDQgKiB0aGlzLnNuYXBzaG90LmZsYXJlU3RyZW5ndGhcbiAgICAgICAgOiB0aGlzLnNuYXBzaG90LmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJ1xuICAgICAgICAgID8gMSArIDAuMDggKiB0aGlzLnNuYXBzaG90LmZsYXJlU3RyZW5ndGhcbiAgICAgICAgICA6IDEuMDtcbiAgICBjb25zdCBzb2xhckZsdXggPSAoMSAvIChyICogcikpICogZmxhcmVNdWx0aXBsaWVyO1xuXG4gICAgLy8gVGhlcm1hbCBpbmVydGlhIGZyb20gb2NlYW4gaGVhdCBjYXBhY2l0eSAoMC4xID0gZmFzdCBzd2luZ3MsIDEuMCA9IHNsb3cgYnVmZmVyZWQgb2NlYW5zKVxuICAgIGNvbnN0IHRoZXJtYWxSYXRlID0gMS42NSAtIHRoaXMucGFyYW1zLm9jZWFuQ2FwYWNpdHkgKiAxLjI4OyAvLyAwLjM3IHRvIDEuNTJcblxuICAgIC8vIE1lcmlkaW9uYWwgaGVhdCBkaWZmdXNpb24gaW5jcmVhc2VzIHdpdGggb2NlYW5zICsgc3VwZXItc3Rvcm1zXG4gICAgY29uc3QgYmFzZURpZmYgPSAwLjE0ICsgdGhpcy5wYXJhbXMub2NlYW5DYXBhY2l0eSAqIDAuMTY7XG4gICAgY29uc3Qgc3Rvcm1EaWZmID0gdGhpcy5zbmFwc2hvdC5zdG9ybUludGVuc2l0eSAqIDAuNDI7XG4gICAgY29uc3QgZGlmZnVzaW9uID0gYmFzZURpZmYgKyBzdG9ybURpZmY7XG5cbiAgICBjb25zdCBwcmV2VGVtcHMgPSB0aGlzLnNuYXBzaG90LmJhbmRUZW1wcy5zbGljZSgpO1xuICAgIGNvbnN0IHJpbmdEID0gdGhpcy5wYXJhbXMucmluZ0RlbnNpdHk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IExBVF9CQU5EUzsgaSsrKSB7XG4gICAgICBjb25zdCBsYXREZWcgPSAtODcuNSArIChpIC8gKExBVF9CQU5EUyAtIDEpKSAqIDE3NTtcbiAgICAgIGNvbnN0IGxhdFJhZCA9IGxhdERlZyAqIERFRzJSQUQ7XG4gICAgICBjb25zdCBzaW5MYXQgPSBNYXRoLnNpbihsYXRSYWQpO1xuICAgICAgY29uc3QgY29zTGF0ID0gTWF0aC5jb3MobGF0UmFkKTtcblxuICAgICAgLy8gRGFpbHktYXZlcmFnZSBpbnNvbGF0aW9uIGZhY3RvciBRKGxhdCwgZGVjKVxuICAgICAgY29uc3QgdGFuUHJvZCA9IC1NYXRoLnRhbihsYXRSYWQpICogTWF0aC50YW4oZGVjUmFkKTtcbiAgICAgIGxldCBIOiBudW1iZXI7XG4gICAgICBpZiAodGFuUHJvZCA8PSAtMSkge1xuICAgICAgICBIID0gTWF0aC5QSTsgLy8gMjQtaG91ciBwb2xhciBkYXlcbiAgICAgIH0gZWxzZSBpZiAodGFuUHJvZCA+PSAxKSB7XG4gICAgICAgIEggPSAwOyAvLyAyNC1ob3VyIHBvbGFyIG5pZ2h0XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIID0gTWF0aC5hY29zKHRhblByb2QpO1xuICAgICAgfVxuICAgICAgY29uc3QgZGFpbHlRID0gKEggKiBzaW5MYXQgKiBzaW5EZWMgKyBjb3NMYXQgKiBjb3NEZWMgKiBNYXRoLnNpbihIKSkgLyBNYXRoLlBJO1xuXG4gICAgICAvLyBQbGFuZXRhcnkgUmluZyBzaGFkb3cgYmFuZCAoY2FzdHMgc2hhZG93IG9udG8gd2ludGVyIGhlbWlzcGhlcmUgJiBuZWFyIGVxdWF0b3IgYXQgZXF1aW5veClcbiAgICAgIGxldCBzaGFkb3cgPSAwO1xuICAgICAgaWYgKHJpbmdEID4gMC4wMSkge1xuICAgICAgICBjb25zdCBhYnNEZWNEZWcgPSBNYXRoLmFicyhkZWNSYWQgLyBERUcyUkFEKTtcbiAgICAgICAgaWYgKGFic0RlY0RlZyA8IDgpIHtcbiAgICAgICAgICAvLyBFcXVpbm94OiBuYXJyb3cgZXF1YXRvcmlhbCBzaGFkb3cgYmFuZFxuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhsYXREZWcpO1xuICAgICAgICAgIHNoYWRvdyA9IE1hdGgubWF4KDAsIDEgLSBkaXN0IC8gMTgpICogMC42NSAqIHJpbmdEO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFNoYWRvdyBmYWxscyBvbiB3aW50ZXIgaGVtaXNwaGVyZSAob3Bwb3NpdGUgc2lnbiB0byBkZWNsaW5hdGlvbilcbiAgICAgICAgICBjb25zdCBzaGFkb3dDZW50ZXIgPSAtTWF0aC5zaWduKGRlY1JhZCkgKiBNYXRoLm1pbig2MiwgMTIgKyBhYnNEZWNEZWcgKiAwLjY1KTtcbiAgICAgICAgICBjb25zdCBzaGFkb3dXaWR0aCA9IDE4ICsgcmluZ0QgKiAxNDtcbiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMobGF0RGVnIC0gc2hhZG93Q2VudGVyKTtcbiAgICAgICAgICBpZiAoZGlzdCA8IHNoYWRvd1dpZHRoKSB7XG4gICAgICAgICAgICBzaGFkb3cgPSBNYXRoLmNvcygoZGlzdCAvIHNoYWRvd1dpZHRoKSAqIChNYXRoLlBJIC8gMikpICogMC41OCAqIHJpbmdEO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5zbmFwc2hvdC5iYW5kU2hhZG93c1tpXSA9IHNoYWRvdztcblxuICAgICAgLy8gSWNlLWFsYmVkbyBmZWVkYmFjazogZnJlZXppbmcgYmFuZHMgcmVmbGVjdCBtb3JlIHN1bmxpZ2h0XG4gICAgICBjb25zdCBjdXJUID0gcHJldlRlbXBzW2ldO1xuICAgICAgY29uc3QgaWNlRmFjdG9yID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKC1jdXJUICsgMikgLyAxOCkpO1xuICAgICAgY29uc3QgYWxiZWRvID0gMC4yNCArIGljZUZhY3RvciAqIDAuMzQ7IC8vIDAuMjQgb3BlbiBvY2Vhbi9sYW5kIC0+IDAuNTggYnJpZ2h0IGljZVxuXG4gICAgICAvLyBFZmZlY3RpdmUgYWJzb3JiZWQgZW5lcmd5IC0+IGVxdWlsaWJyaXVtIHRhcmdldCB0ZW1wZXJhdHVyZSAoXHUwMEIwQylcbiAgICAgIGNvbnN0IGFic29yYmVkID0gZGFpbHlRICogc29sYXJGbHV4ICogKDEgLSBzaGFkb3cpICogKDEgLSBhbGJlZG8pO1xuICAgICAgLy8gQ2FsaWJyYXRlZCBzbyBFYXJ0aC1saWtlICgyMy41XHUwMEIwLCBlPTAuMDUsIG9jZWFuPTAuNjUpIGF2ZXJhZ2VzIH4xNFx1MDBCMEMsXG4gICAgICAvLyBFcXVhdG9yIH4yNVx1MDBCMEMsIFBvbGVzIH4tMTRcdTAwQjBDLi4rNFx1MDBCMEMsIGFuZCA4NVx1MDBCMCB0aWx0IGJha2VzIHN1bW1lciBwb2xlIHRvIH4rNjBcdTAwQjBDICYgZnJlZXplcyBlcXVhdG9yIGJlbG93IDBcdTAwQjBDXG4gICAgICBjb25zdCB0YXJnZXRUZW1wID0gLTU4ICsgTWF0aC5wb3coTWF0aC5tYXgoMCwgYWJzb3JiZWQpLCAwLjg2KSAqIDIxMjtcblxuICAgICAgLy8gTGF0aXR1ZGluYWwgaGVhdCBkaWZmdXNpb24gd2l0aCBuZWlnaGJvcnNcbiAgICAgIGNvbnN0IGxlZnRUID0gcHJldlRlbXBzW01hdGgubWF4KDAsIGkgLSAxKV07XG4gICAgICBjb25zdCByaWdodFQgPSBwcmV2VGVtcHNbTWF0aC5taW4oTEFUX0JBTkRTIC0gMSwgaSArIDEpXTtcbiAgICAgIGNvbnN0IGxhcGxhY2lhbiA9IChsZWZ0VCArIHJpZ2h0VCkgKiAwLjUgLSBjdXJUO1xuXG4gICAgICBjb25zdCBkVCA9ICgodGFyZ2V0VGVtcCAtIGN1clQpICogdGhlcm1hbFJhdGUgKyBsYXBsYWNpYW4gKiBkaWZmdXNpb24gKiAzLjQpICogZHQ7XG4gICAgICB0aGlzLnNuYXBzaG90LmJhbmRUZW1wc1tpXSA9IE1hdGgubWF4KC03NSwgTWF0aC5taW4oOTUsIGN1clQgKyBkVCkpO1xuICAgIH1cblxuICAgIHRoaXMuY29tcHV0ZURlcml2ZWRNZXRyaWNzKCk7XG5cbiAgICAvLyA1LiBTdXBlci1TdG9ybSBkeW5hbWljcyBkcml2ZW4gYnkgcG9sZS1lcXVhdG9yIHRlbXBlcmF0dXJlIGdyYWRpZW50XG4gICAgY29uc3QgdGFyZ2V0U3Rvcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAodGhpcy5zbmFwc2hvdC50ZW1wR3JhZGllbnQgLSA0MikgLyAzNikpO1xuICAgIHRoaXMuc25hcHNob3Quc3Rvcm1JbnRlbnNpdHkgKz0gKHRhcmdldFN0b3JtIC0gdGhpcy5zbmFwc2hvdC5zdG9ybUludGVuc2l0eSkgKiBNYXRoLm1pbigxLCBkdCAqIDEuNCk7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbmFwc2hvdC5zdG9ybXMpIHtcbiAgICAgIHMuaW50ZW5zaXR5ID0gdGhpcy5zbmFwc2hvdC5zdG9ybUludGVuc2l0eTtcbiAgICAgIHMubG9uUmFkID0gKHMubG9uUmFkICsgZHQgKiAoMC4yOCArIHMuaW50ZW5zaXR5ICogMC44NSkpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIHMuc3BpbiArPSBkdCAqIChzLmNsb2Nrd2lzZSA/IDEgOiAtMSkgKiAoMS44ICsgcy5pbnRlbnNpdHkgKiA0LjUpO1xuICAgIH1cblxuICAgIC8vIDYuIENoZWNrIEJhZGdlIE1pbGVzdG9uZSBIb2xkIENvbmRpdGlvbnNcbiAgICBjb25zdCBzID0gdGhpcy5zbmFwc2hvdDtcbiAgICBjb25zdCBwID0gdGhpcy5wYXJhbXM7XG5cbiAgICBjb25zdCBjaGVja0hvbGQgPSAoaWQ6IEJhZGdlSWQsIGNvbmRpdGlvbjogYm9vbGVhbiwgcmVxdWlyZWRTZWM6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKGNvbmRpdGlvbikge1xuICAgICAgICB0aGlzLmhvbGRUaW1lcnNbaWRdICs9IGR0O1xuICAgICAgICBpZiAodGhpcy5ob2xkVGltZXJzW2lkXSA+PSByZXF1aXJlZFNlYykge1xuICAgICAgICAgIHVubG9ja2VkQmFkZ2VzLnB1c2goaWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhvbGRUaW1lcnNbaWRdID0gTWF0aC5tYXgoMCwgdGhpcy5ob2xkVGltZXJzW2lkXSAtIGR0ICogMC41KTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgY2hlY2tIb2xkKCd0ZW1wZXJhdGVfaGF2ZW4nLCBzLmhhYml0YWJsZVBlcmNlbnQgPj0gNjIgJiYgIXMud29iYmxlQWN0aXZlLCA0LjApO1xuICAgIGNoZWNrSG9sZChcbiAgICAgICdlcXVhdG9yaWFsX2ljZScsXG4gICAgICBzLmVmZmVjdGl2ZVRpbHQgPj0gNjggJiYgcy5lcXVhdG9yVGVtcCA8PSAwICYmIE1hdGgubWF4KHMubm9ydGhQb2xlVGVtcCwgcy5zb3V0aFBvbGVUZW1wKSA+PSAyMixcbiAgICAgIDIuNSxcbiAgICApO1xuICAgIGNoZWNrSG9sZCgncG9sYXJfc3VtbWVyJywgTWF0aC5tYXgocy5ub3J0aFBvbGVUZW1wLCBzLnNvdXRoUG9sZVRlbXApID49IDM1LCAyLjApO1xuICAgIGNoZWNrSG9sZCgnbW9vbl9zdGFiaWxpemVkJywgcC5oYXNNb29uICYmIHAuYXhpYWxUaWx0ID49IDQ1LCAzLjApO1xuICAgIGNoZWNrSG9sZCgncmluZ19zaGFkZScsIHAucmluZ0RlbnNpdHkgPj0gMC40ICYmIHMuaGFiaXRhYmxlUGVyY2VudCA+PSA0OCwgMy4wKTtcblxuICAgIHJldHVybiB7XG4gICAgICB1bmxvY2tlZEJhZGdlcyxcbiAgICAgIGZsYXJlU3RhcnRlZDogcHJldkZsYXJlUGhhc2UgIT09ICdhY3RpdmUnICYmIHMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScsXG4gICAgICBmbGFyZUVuZGVkLFxuICAgICAgc3Rvcm1TdGFydGVkOiAhcHJldlN0b3JtQWN0aXZlICYmIHMuc3Rvcm1JbnRlbnNpdHkgPiAwLjM1LFxuICAgICAgd29iYmxlU3RhcnRlZDogIXByZXZXb2JibGVBY3RpdmUgJiYgcy53b2JibGVBY3RpdmUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZURlcml2ZWRNZXRyaWNzKCk6IHZvaWQge1xuICAgIGNvbnN0IHRlbXBzID0gdGhpcy5zbmFwc2hvdC5iYW5kVGVtcHM7XG4gICAgLy8gU291dGggUG9sZTogaW5kaWNlcyAwLi4yLCBOb3J0aCBQb2xlOiBpbmRpY2VzIDMzLi4zNSwgRXF1YXRvcjogaW5kaWNlcyAxNi4uMTlcbiAgICBjb25zdCBzb3V0aCA9ICh0ZW1wc1swXSArIHRlbXBzWzFdICsgdGVtcHNbMl0pIC8gMztcbiAgICBjb25zdCBub3J0aCA9ICh0ZW1wc1tMQVRfQkFORFMgLSAxXSArIHRlbXBzW0xBVF9CQU5EUyAtIDJdICsgdGVtcHNbTEFUX0JBTkRTIC0gM10pIC8gMztcbiAgICBjb25zdCBtaWQgPSBNYXRoLmZsb29yKExBVF9CQU5EUyAvIDIpO1xuICAgIGNvbnN0IGVxID0gKHRlbXBzW21pZCAtIDJdICsgdGVtcHNbbWlkIC0gMV0gKyB0ZW1wc1ttaWRdICsgdGVtcHNbbWlkICsgMV0pIC8gNDtcblxuICAgIGxldCBhcmVhU3VtID0gMDtcbiAgICBsZXQgd2VpZ2h0ZWRUZW1wID0gMDtcbiAgICBsZXQgaGFiaXRhYmxlQXJlYSA9IDA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IExBVF9CQU5EUzsgaSsrKSB7XG4gICAgICBjb25zdCBsYXREZWcgPSAtODcuNSArIChpIC8gKExBVF9CQU5EUyAtIDEpKSAqIDE3NTtcbiAgICAgIGNvbnN0IHcgPSBNYXRoLmNvcyhsYXREZWcgKiBERUcyUkFEKTtcbiAgICAgIGFyZWFTdW0gKz0gdztcbiAgICAgIHdlaWdodGVkVGVtcCArPSB0ZW1wc1tpXSAqIHc7XG4gICAgICBpZiAodGVtcHNbaV0gPj0gMCAmJiB0ZW1wc1tpXSA8PSAzOCkge1xuICAgICAgICBoYWJpdGFibGVBcmVhICs9IHc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgaGFiUGN0ID0gKGhhYml0YWJsZUFyZWEgLyBhcmVhU3VtKSAqIDEwMDtcbiAgICBjb25zdCBncmFkID0gTWF0aC5tYXgoTWF0aC5hYnMobm9ydGggLSBlcSksIE1hdGguYWJzKHNvdXRoIC0gZXEpLCBNYXRoLmFicyhub3J0aCAtIHNvdXRoKSk7XG5cbiAgICAvLyBTdGFiaWxpdHkgcGVuYWxpemVzIGNoYW90aWMgd29iYmxlLCBleHRyZW1lIGZsYXJlcyB3aXRob3V0IGJ1ZmZlcmluZywgYW5kIGV4dHJlbWUgZ3JhZGllbnRzXG4gICAgbGV0IHN0YWJpbGl0eSA9IGhhYlBjdCAqIDAuNzIgKyBNYXRoLm1heCgwLCAyOCAtIGdyYWQgKiAwLjMyKTtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC53b2JibGVBY3RpdmUpIHN0YWJpbGl0eSAtPSAyMjtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC5mbGFyZVBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgc3RhYmlsaXR5IC09ICgxIC0gdGhpcy5wYXJhbXMub2NlYW5DYXBhY2l0eSkgKiAxNDtcbiAgICB9XG5cbiAgICB0aGlzLnNuYXBzaG90Lm5vcnRoUG9sZVRlbXAgPSBub3J0aDtcbiAgICB0aGlzLnNuYXBzaG90LmVxdWF0b3JUZW1wID0gZXE7XG4gICAgdGhpcy5zbmFwc2hvdC5zb3V0aFBvbGVUZW1wID0gc291dGg7XG4gICAgdGhpcy5zbmFwc2hvdC5nbG9iYWxBdmdUZW1wID0gd2VpZ2h0ZWRUZW1wIC8gYXJlYVN1bTtcbiAgICB0aGlzLnNuYXBzaG90LmhhYml0YWJsZVBlcmNlbnQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIGhhYlBjdCkpO1xuICAgIHRoaXMuc25hcHNob3QudGVtcEdyYWRpZW50ID0gZ3JhZDtcbiAgICB0aGlzLnNuYXBzaG90LnN0YWJpbGl0eVNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzdGFiaWxpdHkpKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJhZGdlRGVmLCBCYWRnZUlkLCBDb25jZXB0RGVmLCBDb25jZXB0SWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJBREdFUzogQmFkZ2VEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAndGVtcGVyYXRlX2hhdmVuJyxcbiAgICB0aXRsZTogJ1RlbXBlcmF0ZSBIYXZlbicsXG4gICAgc3VidGl0bGU6ICdCYWxhbmNlZCBMaXF1aWQtV2F0ZXIgV29ybGQnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMEQnLFxuICAgIGFjY2VudDogJyMzNGQzOTknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnT3ZlciA2MiUgb2YgeW91ciBwbGFuZXQgc3RheWVkIGluIHRoZSBsaXF1aWQtd2F0ZXIgaGFiaXRhYmxlIHpvbmUgKDBcdTAwQjBDIHRvIDM4XHUwMEIwQykgd2l0aCBhIHN0ZWFkeSwgbm9uLXdvYmJsaW5nIHNwaW4gYXhpcy4nLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0VhcnRoXHUyMDE5cyAyMy41XHUwMEIwIGF4aWFsIHRpbHQgYW5kIGRlZXAgb2NlYW5zIGNyZWF0ZSBtaWxkIHNlYXNvbnMgd2hlcmUgbGlxdWlkIHdhdGVyIHBlcnNpc3RzIGFjcm9zcyBtb3N0IGxhdGl0dWRlcyBhbGwgeWVhci4nLFxuICAgIGdvYWxIaW50OiAnS2VlcCBIYWJpdGFiaWxpdHkgXHUyMjY1IDYyJSB3aXRoIGEgc3RhYmxlIGF4aXMgKHRyeSAxNVx1MDBCMFx1MjAxMzMwXHUwMEIwIHRpbHQgKyBHaWFudCBNb29uKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcXVhdG9yaWFsX2ljZScsXG4gICAgdGl0bGU6ICdFcXVhdG9yaWFsIEljZSBCZWx0JyxcbiAgICBzdWJ0aXRsZTogJ0ZsaXBwZWQgQWxpZW4gQ2xpbWF0ZScsXG4gICAgaWNvbjogJ1x1Mjc0NFx1RkUwRicsXG4gICAgYWNjZW50OiAnIzM4YmRmOCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBdCBleHRyZW1lIHRpbHQgKFx1MjI2NSA2OFx1MDBCMCksIHlvdXIgZXF1YXRvciBmcm96ZSBiZWxvdyAwXHUwMEIwQyBpbnRvIGEgZ2xlYW1pbmcgaWNlIGJlbHQgd2hpbGUgYSBwb2xlIGJha2VkIGFib3ZlIDIyXHUwMEIwQyEnLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0Fib3ZlIDU0XHUwMEIwIG9ibGlxdWl0eSwgYSBwbGFuZXRcdTIwMTlzIHBvbGVzIGFjdHVhbGx5IHJlY2VpdmUgTU9SRSB0b3RhbCBzdW5saWdodCBwZXIgeWVhciB0aGFuIGl0cyBlcXVhdG9yXHUyMDE0ZmxpcHBpbmcgRWFydGhcdTIwMTlzIGNsaW1hdGUgdXBzaWRlIGRvd24hJyxcbiAgICBnb2FsSGludDogJ1NldCBBeGlhbCBUaWx0IHRvIDc1XHUwMEIwXHUyMDEzOTBcdTAwQjAgKHRyeSB0aGUgODVcdTAwQjAgcHJlc2V0KSBhbmQgd2F0Y2ggdGhlIGVxdWF0b3IgZnJlZXplLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BvbGFyX3N1bW1lcicsXG4gICAgdGl0bGU6ICdQb2xhciBTdW1tZXInLFxuICAgIHN1YnRpdGxlOiAnTWlkbmlnaHQtU3VuIEhlYXR3YXZlJyxcbiAgICBpY29uOiAnXHUyNjAwXHVGRTBGJyxcbiAgICBhY2NlbnQ6ICcjZmI5MjNjJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1lvdXIgdGlsdGVkIHBvbGUgcG9pbnRlZCBkaXJlY3RseSB0b3dhcmQgdGhlIHN0YXIsIGhlYXRpbmcgcGFzdCAzNVx1MDBCMEMgdW5kZXIgY29udGludW91cyAyNC1ob3VyIHBvbGFyIGRheWxpZ2h0LicsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnT24gVXJhbnVzICg5OFx1MDBCMCB0aWx0KSwgZWFjaCBwb2xlIGV4cGVyaWVuY2VzIDQyIGNvbnRpbnVvdXMgRWFydGggeWVhcnMgb2Ygc3VubGlnaHQgZm9sbG93ZWQgYnkgNDIgeWVhcnMgb2YgZnJlZXppbmcgZGFya25lc3MuJyxcbiAgICBnb2FsSGludDogJ1B1c2ggQXhpYWwgVGlsdCBcdTIyNjUgNTVcdTAwQjAgYW5kIGxvd2VyIE9jZWFuIEhlYXQgQ2FwYWNpdHkgdG8gYmFrZSBhIHN1bW1lciBwb2xlIHBhc3QgMzVcdTAwQjBDLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vb25fc3RhYmlsaXplZCcsXG4gICAgdGl0bGU6ICdNb29uLVN0YWJpbGl6ZWQgV29ybGQnLFxuICAgIHN1YnRpdGxlOiAnR3Jhdml0YXRpb25hbCBBbmNob3InLFxuICAgIGljb246ICdcdUQ4M0NcdURGMTknLFxuICAgIGFjY2VudDogJyNhNzhiZmEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnWW91IGVuZ2FnZWQgYSBHaWFudCBNb29uIHRvIGFuY2hvciBhIGhpZ2gtdGlsdCB3b3JsZCAoXHUyMjY1IDQ1XHUwMEIwKSwgc3RvcHBpbmcgY2hhb3RpYyBzcGluLWF4aXMgd29iYmxlcy4nLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0VhcnRoXHUyMDE5cyB1bnVzdWFsbHkgbGFyZ2UgTW9vbiB0dWdzIG9uIG91ciBlcXVhdG9yaWFsIGJ1bGdlLCBrZWVwaW5nIG91ciB0aWx0IG5lYXIgMjMuNVx1MDBCMCBpbnN0ZWFkIG9mIHN3aW5naW5nIHdpbGRseSBsaWtlIE1hcnMuJyxcbiAgICBnb2FsSGludDogJ1NldCBBeGlhbCBUaWx0IFx1MjI2NSA0NVx1MDBCMCBhbmQgdHVybiBPTiB0aGUgR2lhbnQgTW9vbiBTdGFiaWxpemVyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Jpbmdfc2hhZGUnLFxuICAgIHRpdGxlOiAnUmluZy1TaGFkZWQgT2FzaXMnLFxuICAgIHN1YnRpdGxlOiAnUGxhbmV0YXJ5IFN1bi1VbWJyZWxsYScsXG4gICAgaWNvbjogJ1x1RDgzRVx1REU5MCcsXG4gICAgYWNjZW50OiAnI2ZhY2MxNScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdZb3UgZGVwbG95ZWQgYSBkZW5zZSBQbGFuZXRhcnkgUmluZyBzeXN0ZW0gKFx1MjI2NSA0MCUpIHRoYXQgY2FzdCBjb29saW5nIHNoYWRvd3Mgd2hpbGUga2VlcGluZyBcdTIyNjUgNDglIG9mIHRoZSB3b3JsZCBoYWJpdGFibGUuJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdTYXR1cm5cdTIwMTlzIGljeSByaW5ncyBjYXN0IHNoYXJwIHNoYWRvd3MgYWNyb3NzIGl0cyB3aW50ZXIgaGVtaXNwaGVyZSwgY29vbGluZyB1cHBlciBjbG91ZHMgYnkgdGVucyBvZiBkZWdyZWVzLicsXG4gICAgZ29hbEhpbnQ6ICdSYWlzZSBQbGFuZXRhcnkgUmluZ3MgdG8gXHUyMjY1IDQwJSB3aGlsZSBtYWludGFpbmluZyBcdTIyNjUgNDglIEhhYml0YWJpbGl0eS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmbGFyZV9zdXJ2aXZvcicsXG4gICAgdGl0bGU6ICdGbGFyZSBTdXJ2aXZvcicsXG4gICAgc3VidGl0bGU6ICdSZXNpbGllbnQgQmlvc3BoZXJlJyxcbiAgICBpY29uOiAnXHUyNkExJyxcbiAgICBhY2NlbnQ6ICcjZjQ3MmI2JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1lvdXIgb2NlYW4gaGVhdCBidWZmZXIgYW5kIGNsaW1hdGUgZGVmZW5zZXMgc3Vydml2ZWQgYSBmdWxsIFN0ZWxsYXIgRmxhcmUgcmFkaWF0aW9uIHNwaWtlIGFib3ZlIDQyJSBoYWJpdGFiaWxpdHkhJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdEZWVwIG9jZWFucyBoYXZlIGVub3Jtb3VzIGhlYXQgY2FwYWNpdHksIGFic29yYmluZyBzdWRkZW4gYnVyc3RzIG9mIHN0YXJsaWdodCBlbmVyZ3kgbGlrZSBhIGdpYW50IHBsYW5ldGFyeSB0aGVybWFsIHNwb25nZS4nLFxuICAgIGdvYWxIaW50OiAnU3Vydml2ZSBhIFN0ZWxsYXIgRmxhcmUgY3ljbGUgd2hpbGUga2VlcGluZyBIYWJpdGFiaWxpdHkgXHUyMjY1IDQyJSAoYm9vc3QgT2NlYW4gQ2FwYWNpdHkhKS4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEJBREdFX01BUDogUmVjb3JkPEJhZGdlSWQsIEJhZGdlRGVmPiA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgQkFER0VTLm1hcCgoYikgPT4gW2IuaWQsIGJdKSxcbikgYXMgUmVjb3JkPEJhZGdlSWQsIEJhZGdlRGVmPjtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdElkLCBDb25jZXB0RGVmPiA9IHtcbiAgb2JsaXF1aXR5OiB7XG4gICAgaWQ6ICdvYmxpcXVpdHknLFxuICAgIHRlcm06ICdPYmxpcXVpdHkgKEF4aWFsIFRpbHQpJyxcbiAgICB0aXRsZTogJ0hvdyBBeGlhbCBUaWx0IFNjdWxwdHMgU2Vhc29ucycsXG4gICAgaWNvbjogJ1x1RDgzRVx1RERFRCcsXG4gICAgYWNjZW50OiAnIzM4YmRmOCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ09ibGlxdWl0eSBpcyB0aGUgYW5nbGUgYSBwbGFuZXQgbGVhbnMgc2lkZXdheXMgY29tcGFyZWQgdG8gaXRzIG9yYml0LiBBdCAwXHUwMEIwLCBzdW5saWdodCBoaXRzIHRoZSBlcXVhdG9yIGV2ZW5seSBhbGwgeWVhciAocGVycGV0dWFsIHNwcmluZykuJyxcbiAgICBpbkdhbWVFZmZlY3Q6XG4gICAgICAnUGFzdCA1NFx1MDBCMCwgdGhlIHBvbGVzIGZhY2UgdGhlIHN0YXIgZGlyZWN0bHkgaW4gc3VtbWVyIGFuZCBiYWtlLCB3aGlsZSB0aGUgZXF1YXRvciByZWNlaXZlcyBncmF6aW5nIHN1bmxpZ2h0IGFuZCBjYW4gZnJlZXplIGludG8gYW4gaWN5IGJlbHQhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0VhcnRoIGxlYW5zIGF0IDIzLjVcdTAwQjAgKG1pbGQgc2Vhc29ucyksIHdoaWxlIFVyYW51cyBsZWFucyBhdCA5OFx1MDBCMFx1MjAxNGJhc2ljYWxseSByb2xsaW5nIG9uIGl0cyBzaWRlIGFyb3VuZCB0aGUgU3VuLicsXG4gIH0sXG4gIGVjY2VudHJpY2l0eToge1xuICAgIGlkOiAnZWNjZW50cmljaXR5JyxcbiAgICB0ZXJtOiAnT3JiaXRhbCBFY2NlbnRyaWNpdHknLFxuICAgIHRpdGxlOiAnU3RyZXRjaGVkIE9yYml0cyAmIFVuZXZlbiBTZWFzb25zJyxcbiAgICBpY29uOiAnXHVEODNEXHVERUY4JyxcbiAgICBhY2NlbnQ6ICcjZjU5ZTBiJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRWNjZW50cmljaXR5IG1lYXN1cmVzIGhvdyBzdHJldGNoZWQgYW4gb3JiaXQgaXM6IDAuMCBpcyBhIHBlcmZlY3QgY2lyY2xlLCB3aGlsZSAwLjYgaXMgYSBsb25nIG92YWwgKGVsbGlwc2UpLicsXG4gICAgaW5HYW1lRWZmZWN0OlxuICAgICAgJ0J5IEtlcGxlclx1MjAxOXMgMm5kIExhdywgeW91ciBwbGFuZXQgd2hpcHMgZmFzdGVyIGFuZCBob3R0ZXIgd2hlbiBjbG9zZSB0byB0aGUgc3RhciwgdGhlbiBsaW5nZXJzIHNsb3dlciBhbmQgY29sZGVyIGZhciBhd2F5IScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdNYW55IGRpc2NvdmVyZWQgZXhvcGxhbmV0cyBmb2xsb3cgaGlnaGx5IGVjY2VudHJpYyBvcmJpdHMsIGNhdXNpbmcgYnJpZWYgc2NvcmNoaW5nIHN1bW1lcnMgYW5kIGxvbmcgZGVlcC1mcmVlemUgd2ludGVycy4nLFxuICB9LFxuICBvY2Vhbl9idWZmZXI6IHtcbiAgICBpZDogJ29jZWFuX2J1ZmZlcicsXG4gICAgdGVybTogJ09jZWFuIEhlYXQgQ2FwYWNpdHknLFxuICAgIHRpdGxlOiAnT2NlYW5zIGFzIGEgVGhlcm1hbCBTcG9uZ2UnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMEEnLFxuICAgIGFjY2VudDogJyMyZGQ0YmYnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIZWF0IGNhcGFjaXR5IGlzIGhvdyBtdWNoIGVuZXJneSB3YXRlciBjYW4gc29hayB1cCBiZWZvcmUgaXRzIHRlbXBlcmF0dXJlIGNoYW5nZXMuIERlZXAgb2NlYW5zIHdhcm0gdXAgYW5kIGNvb2wgZG93biB2ZXJ5IHNsb3dseS4nLFxuICAgIGluR2FtZUVmZmVjdDpcbiAgICAgICdIaWdoIE9jZWFuIENhcGFjaXR5IHNtb290aHMgb3V0IGhhcnNoIHN1bW1lci93aW50ZXIgZXh0cmVtZXMgYW5kIHNoaWVsZHMgeW91ciB3b3JsZCBkdXJpbmcgU3RlbGxhciBGbGFyZXMuIExvdyBjYXBhY2l0eSBjcmVhdGVzIHdpbGQgZGVzZXJ0IHN3aW5ncyEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnQ29hc3RhbCBjaXRpZXMgb24gRWFydGggc3RheSBtdWNoIG1pbGRlciB0aGFuIGlubGFuZCBkZXNlcnRzIGJlY2F1c2UgbmVhcmJ5IG9jZWFucyBzdG9yZSBhbmQgcmVsZWFzZSBoZWF0IGdlbnRseS4nLFxuICB9LFxuICByaW5nX3NoYWRvdzoge1xuICAgIGlkOiAncmluZ19zaGFkb3cnLFxuICAgIHRlcm06ICdSaW5nIFNoYWRvd3MgJiBBbGJlZG8nLFxuICAgIHRpdGxlOiAnQ29vbGluZyBTaGFkb3dzICYgSWNlIFJlZmxlY3Rpb24nLFxuICAgIGljb246ICdcdUQ4M0VcdURFOTAnLFxuICAgIGFjY2VudDogJyNmYWNjMTUnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdQbGFuZXRhcnkgcmluZ3MgYmxvY2sgaW5jb21pbmcgc3RhcmxpZ2h0LCBjYXN0aW5nIGEgY29vbCBzaGFkb3cgYmFuZC4gQWxiZWRvIGlzIGhvdyBtdWNoIHN1bmxpZ2h0IGJyaWdodCBpY2UgcmVmbGVjdHMgYmFjayBpbnRvIHNwYWNlLicsXG4gICAgaW5HYW1lRWZmZWN0OlxuICAgICAgJ0RlcGxveWluZyByaW5ncyBjb29scyBzaGFkZWQgbGF0aXR1ZGVzXHUyMDE0aGVscGluZyB0YW1lIGhvdCB6b25lc1x1MjAxNHdoaWxlIGZyZWV6aW5nIGljZSByYWlzZXMgYWxiZWRvIGFuZCBrZWVwcyBjb2xkIGJlbHRzIGZyb3N0eS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnRWFydGhcdTIwMTlzIGJyaWdodCBwb2xhciBpY2UgY2FwcyBoYXZlIGhpZ2ggYWxiZWRvOyB3aGVuIGljZSBtZWx0cywgZGFya2VyIG9jZWFuIGFic29yYnMgbW9yZSBoZWF0LCBzcGVlZGluZyB1cCB3YXJtaW5nLicsXG4gIH0sXG4gIGNoYW90aWNfd29iYmxlOiB7XG4gICAgaWQ6ICdjaGFvdGljX3dvYmJsZScsXG4gICAgdGVybTogJ0NoYW90aWMgVGlsdCBXb2JibGUnLFxuICAgIHRpdGxlOiAnV2h5IEdpYW50IE1vb25zIE1hdHRlciEnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMDAnLFxuICAgIGFjY2VudDogJyNjMDg0ZmMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaXRob3V0IGEgbGFyZ2UgbW9vblx1MjAxOXMgc3RlYWR5IGdyYXZpdGF0aW9uYWwgdHVnLCBhIGhpZ2gtdGlsdCBwbGFuZXRcdTIwMTlzIHNwaW4gYXhpcyBjYW4gd29iYmxlIGNoYW90aWNhbGx5IG92ZXIgdGltZS4nLFxuICAgIGluR2FtZUVmZmVjdDpcbiAgICAgICdOb3RpY2UgdGhlIGFtYmVyIHdvYmJsZSBhcmMgb24gdGhlIGF4aXMhIFVucHJlZGljdGFibGUgdGlsdCBzd2luZ3MgbG93ZXIgeW91ciBDbGltYXRlIFN0YWJpbGl0eS4gVHVybiBPTiB0aGUgR2lhbnQgTW9vbiBTdGFiaWxpemVyIHRvIGxvY2sgaXQgc3RlYWR5LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdNYXJzIGxhY2tzIGEgZ2lhbnQgbW9vbiwgc28gaXRzIGF4aWFsIHRpbHQgaGFzIHN3dW5nIGJldHdlZW4gMTVcdTAwQjAgYW5kIDQ1XHUwMEIwIG92ZXIgbWlsbGlvbnMgb2YgeWVhcnMsIHNoaWZ0aW5nIGl0cyBpY2UgY2Fwcy4nLFxuICB9LFxuICBzdXBlcl9zdG9ybToge1xuICAgIGlkOiAnc3VwZXJfc3Rvcm0nLFxuICAgIHRlcm06ICdTdXBlci1TdG9ybSBIZWF0IFRyYW5zZmVyJyxcbiAgICB0aXRsZTogJ01hc3NpdmUgU3VwZXItU3Rvcm1zIEZvcm1pbmchJyxcbiAgICBpY29uOiAnXHVEODNDXHVERjJBXHVGRTBGJyxcbiAgICBhY2NlbnQ6ICcjNjBhNWZhJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2hlbiBvbmUgcGFydCBvZiBhIHBsYW5ldCBpcyBzY29yY2hpbmcgaG90IGFuZCBhbm90aGVyIGlzIGZyZWV6aW5nIGNvbGQsIGdpYW50IHdpbmRzIHJ1c2ggYmV0d2VlbiB0aGVtXHUyMDE0Y3JlYXRpbmcgbWFzc2l2ZSBzdXBlci1zdG9ybXMuJyxcbiAgICBpbkdhbWVFZmZlY3Q6XG4gICAgICAnU3dpcmxpbmcgY3ljbG9uZXMgYXBwZWFyIHdoZW4gdGhlIHBvbGUtdG8tZXF1YXRvciB0ZW1wZXJhdHVyZSBnYXAgZXhjZWVkcyA0Mlx1MDBCMEMuIFRoZXkgYWN0aXZlbHkgY2FycnkgaGVhdCBmcm9tIGhvdCB6b25lcyB0b3dhcmQgY29sZCB6b25lcyEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnT24gRWFydGgsIGh1cnJpY2FuZXMgYW5kIGpldCBzdHJlYW1zIG1vdmUgdHJvcGljYWwgaGVhdCB0b3dhcmQgdGhlIHBvbGVzLCBhY3RpbmcgbGlrZSBhIGdpYW50IGF0bW9zcGhlcmljIHJhZGlhdG9yLicsXG4gIH0sXG4gIHN0ZWxsYXJfZmxhcmU6IHtcbiAgICBpZDogJ3N0ZWxsYXJfZmxhcmUnLFxuICAgIHRlcm06ICdTdGVsbGFyIEZsYXJlIEN5Y2xlJyxcbiAgICB0aXRsZTogJ0luY29taW5nIFJhZGlhdGlvbiBTcGlrZSEnLFxuICAgIGljb246ICdcdTI2QTEnLFxuICAgIGFjY2VudDogJyNmYjcxODUnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHN0ZWxsYXIgZmxhcmUgaXMgYSBzdWRkZW4gYnVyc3Qgb2YgaW50ZW5zZSBsaWdodCBhbmQgZW5lcmd5IGVydXB0aW5nIGZyb20gYSBob3N0IHN0YXJcdTIwMTlzIG1hZ25ldGljIGZpZWxkLicsXG4gICAgaW5HYW1lRWZmZWN0OlxuICAgICAgJ0ZsYXJlcyB0ZW1wb3JhcmlseSBib29zdCBpbmNvbWluZyBzdGFybGlnaHQgYnkgKzQ0JS4gSGlnaCBPY2VhbiBIZWF0IENhcGFjaXR5IGFuZCBSaW5nIFNoYWRvd3MgaGVscCB5b3VyIGJpb3NwaGVyZSBzdXJ2aXZlIHdpdGhvdXQgb3ZlcmhlYXRpbmchJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlZCBkd2FyZiBzdGFycyAobGlrZSBQcm94aW1hIENlbnRhdXJpKSBlcnVwdCB3aXRoIGZyZXF1ZW50IHN1cGVyLWZsYXJlcyB0aGF0IGNoYWxsZW5nZSB0aGUgaGFiaXRhYmlsaXR5IG9mIG5lYXJieSBleG9wbGFuZXRzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcCB7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgdGlwOiBzdHJpbmc7XG4gIG1vZGU6ICd0aWx0JyB8ICdzeXN0ZW1zJyB8ICdnb2Fscyc7XG59XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJzEuIEF4aWFsIFRpbHQgU2N1bHB0aW5nJyxcbiAgICBzdWJ0aXRsZTogJ0NvbXBhcmUgMFx1MDBCMCB2cy4gODVcdTAwQjAgT2JsaXF1aXR5JyxcbiAgICBib2R5OiAnQSBwbGFuZXRcdTIwMTlzIGF4aWFsIHRpbHQgKG9ibGlxdWl0eSkgY29udHJvbHMgd2hlcmUgZGlyZWN0IHN0YXJsaWdodCBsYW5kcy4gQXQgMFx1MDBCMCwgdGhlIGVxdWF0b3Igc3RheXMgd2FybSBhbGwgeWVhci4gVGlsdCB0byA4NVx1MDBCMCBsaWtlIFVyYW51cyBhbmQgdGhlIHBvbGVzIGJha2UgaW4gMjQtaG91ciBzdW1tZXIgd2hpbGUgdGhlIGVxdWF0b3IgZnJlZXplcyBpbnRvIGFuIGljZSBiZWx0IScsXG4gICAgdGlwOiAnVXNlIHRoZSBBeGlhbCBUaWx0IHNsaWRlciBvciBxdWljayBwcmVzZXRzICgwXHUwMEIwLCAyMy41XHUwMEIwLCA2MFx1MDBCMCwgODVcdTAwQjApIHRvIHRlc3QgZXh0cmVtZSBzZWFzb25zLicsXG4gICAgbW9kZTogJ3RpbHQnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICcyLiBPcmJpdHMsIE9jZWFucyAmIFByb3RlY3RvcnMnLFxuICAgIHN1YnRpdGxlOiAnQmFsYW5jZSBIZWF0ICYgU3RvcCBDaGFvdGljIFdvYmJsZXMnLFxuICAgIGJvZHk6ICdTdHJldGNoIHRoZSBvcmJpdCB3aXRoIEVjY2VudHJpY2l0eSBmb3IgZmFzdGVyLCBob3R0ZXIgc3VtbWVycy4gUmFpc2UgT2NlYW4gSGVhdCBDYXBhY2l0eSB0byBidWZmZXIgaGFyc2ggc3dpbmdzLCBkZXBsb3kgUGxhbmV0YXJ5IFJpbmdzIGZvciBjb29saW5nIHNoYWRvd3MsIGFuZCBhY3RpdmF0ZSBhIEdpYW50IE1vb24gdG8gc3RvcCBjaGFvdGljIHRpbHQgd29iYmxlcy4nLFxuICAgIHRpcDogJ1dhdGNoIHRoZSBPcmJpdGFsIE1pbmktVmlldyBhbmQgdGVtcGVyYXR1cmUgZ2F1Z2VzIHJlc3BvbmQgaW4gcmVhbCB0aW1lIScsXG4gICAgbW9kZTogJ3N5c3RlbXMnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBXZWF0aGVyIEZsYXJlcyAmIEVhcm4gQmFkZ2VzJyxcbiAgICBzdWJ0aXRsZTogJ1VubG9jayBBbGwgNiBIYWJpdGFiaWxpdHkgQmFkZ2VzJyxcbiAgICBib2R5OiAnRXh0cmVtZSB0ZW1wZXJhdHVyZSBnYXBzIHRyaWdnZXIgTWFzc2l2ZSBTdXBlci1TdG9ybXMgdGhhdCByZWRpc3RyaWJ1dGUgaGVhdCwgYW5kIHBlcmlvZGljIFN0ZWxsYXIgRmxhcmVzIHRlc3QgeW91ciBjbGltYXRlIHJlc2lsaWVuY2UuIFN0YWJpbGl6ZSBhbGllbiBjbGltYXRlIHpvbmVzIHRvIHVubG9jayBnbG93aW5nIGJhZGdlcyBhbmQgc2NpZW5jZSBzdW1tYXJ5IGNhcmRzIScsXG4gICAgdGlwOiAnTmV3IGNvbmNlcHQgcG9wLXVwcyB3aWxsIGV4cGxhaW4gZWFjaCBjbGltYXRlIHBoZW5vbWVub24gYXMgeW91IGRpc2NvdmVyIGl0LicsXG4gICAgbW9kZTogJ2dvYWxzJyxcbiAgfSxcbl07XG5cbi8qKlxuICogUmVuZGVycyB0aGUgYW5pbWF0ZWQgc2lkZS1ieS1zaWRlIGVkdWNhdGlvbmFsIGRpYWdyYW0gaW5zaWRlIHRoZSBvbmJvYXJkaW5nIHR1dG9yaWFsIGNhbnZhcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdUdXRvcmlhbERpYWdyYW0oXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB3aWR0aDogbnVtYmVyLFxuICBoZWlnaHQ6IG51bWJlcixcbiAgbW9kZTogVHV0b3JpYWxTdGVwWydtb2RlJ10sXG4gIHQ6IG51bWJlcixcbik6IHZvaWQge1xuICBjdHguY2xlYXJSZWN0KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuXG4gIC8vIFN1YnRsZSBzdGFyZmllbGQgYmFja2dyb3VuZFxuICBjb25zdCBiZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcbiAgYmcuYWRkQ29sb3JTdG9wKDAsICcjMGExMjI4Jyk7XG4gIGJnLmFkZENvbG9yU3RvcCgxLCAnIzEzMWQzYScpO1xuICBjdHguZmlsbFN0eWxlID0gYmc7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjE4KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8od2lkdGggLyAyLCAxMik7XG4gIGN0eC5saW5lVG8od2lkdGggLyAyLCBoZWlnaHQgLSAxMik7XG4gIGN0eC5zdHJva2UoKTtcblxuICBpZiAobW9kZSA9PT0gJ3RpbHQnKSB7XG4gICAgZHJhd01pbmlQbGFuZXRQYW5lbChjdHgsIHdpZHRoICogMC4yNSwgaGVpZ2h0ICogMC40MywgTWF0aC5taW4od2lkdGggKiAwLjExLCBoZWlnaHQgKiAwLjI1KSwgMCwgJzBcdTAwQjAgUGVycGV0dWFsIFNwcmluZycsICdXYXJtIEVxdWF0b3IgXHUyMDIyIENvb2wgUG9sZXMnLCB0LCBmYWxzZSk7XG4gICAgZHJhd01pbmlQbGFuZXRQYW5lbChjdHgsIHdpZHRoICogMC43NSwgaGVpZ2h0ICogMC40MywgTWF0aC5taW4od2lkdGggKiAwLjExLCBoZWlnaHQgKiAwLjI1KSwgLTg1LCAnODVcdTAwQjAgRXh0cmVtZSBUaWx0JywgJ0Jha2luZyBQb2xlIFx1MjAyMiBFcXVhdG9yaWFsIEljZSEnLCB0LCB0cnVlKTtcbiAgfSBlbHNlIGlmIChtb2RlID09PSAnc3lzdGVtcycpIHtcbiAgICAvLyBMZWZ0OiBFY2NlbnRyaWMgb3JiaXQgZGlhZ3JhbVxuICAgIGNvbnN0IGx4ID0gd2lkdGggKiAwLjI1O1xuICAgIGNvbnN0IGx5ID0gaGVpZ2h0ICogMC40NDtcbiAgICBjb25zdCByeCA9IE1hdGgubWluKHdpZHRoICogMC4xOCwgODIpO1xuICAgIGNvbnN0IHJ5ID0gcnggKiAwLjY7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGx4LCBseSwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3RhciBhdCBmb2N1c1xuICAgIGNvbnN0IGZ4ID0gbHggLSByeCAqIDAuNDI7XG4gICAgY29uc3Qgc3RhckdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoZngsIGx5LCAyLCBmeCwgbHksIDE4KTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmY3ZWQnKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJyNmNTllMGInKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ1LCAxNTgsIDExLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdGFyR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhmeCwgbHksIDE4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIE9yYml0aW5nIHBsYW5ldCBmYXN0ZXIgbmVhciBzdGFyXG4gICAgY29uc3QgYW5nID0gdCAqIDEuNDtcbiAgICBjb25zdCBweCA9IGx4ICsgTWF0aC5jb3MoYW5nKSAqIHJ4O1xuICAgIGNvbnN0IHB5ID0gbHkgKyBNYXRoLnNpbihhbmcpICogcnk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzRkMzk5JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhweCwgcHksIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTJlOGYwJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdTdHJldGNoZWQgRWNjZW50cmljIE9yYml0JywgbHgsIGhlaWdodCAtIDE4KTtcblxuICAgIC8vIFJpZ2h0OiBSaW5nICsgTW9vbiBwbGFuZXRcbiAgICBjb25zdCByeENlbnRlciA9IHdpZHRoICogMC43NTtcbiAgICBjb25zdCByID0gTWF0aC5taW4od2lkdGggKiAwLjEwNSwgaGVpZ2h0ICogMC4yNCk7XG4gICAgZHJhd01pbmlQbGFuZXRQYW5lbChjdHgsIHJ4Q2VudGVyLCBseSwgciwgLTIzLjUsICdSaW5ncyArIEdpYW50IE1vb24nLCAnU2hhZGUgJiBTdGVhZHkgQXhpcycsIHQsIGZhbHNlLCB0cnVlKTtcbiAgfSBlbHNlIHtcbiAgICAvLyBMZWZ0OiBTdXBlci1zdG9ybSArIFN0ZWxsYXIgZmxhcmVcbiAgICBjb25zdCBseCA9IHdpZHRoICogMC4yNTtcbiAgICBjb25zdCBseSA9IGhlaWdodCAqIDAuNDM7XG4gICAgY29uc3QgciA9IE1hdGgubWluKHdpZHRoICogMC4xMDUsIGhlaWdodCAqIDAuMjQpO1xuXG4gICAgLy8gRmxhcmUgd2F2ZSBmcm9tIGxlZnRcbiAgICBjb25zdCB3YXZlID0gKHQgKiAwLjkpICUgMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTEsIDE0NiwgNjAsICR7MC44NSAqICgxIC0gd2F2ZSl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMTAsIGx5LCAyNCArIHdhdmUgKiAod2lkdGggKiAwLjM2KSwgLTAuNTUsIDAuNTUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGRyYXdNaW5pUGxhbmV0UGFuZWwoY3R4LCBseCArIDEyLCBseSwgciwgLTU1LCAnRmxhcmVzICYgU3VwZXItU3Rvcm1zJywgJ09jZWFucyBCdWZmZXIgSGVhdCBTcGlrZXMnLCB0LCB0cnVlKTtcblxuICAgIC8vIFJpZ2h0OiBHbG93aW5nIEhhYml0YWJpbGl0eSBCYWRnZXMgc2hvd2Nhc2VcbiAgICBjb25zdCByeENlbnRlciA9IHdpZHRoICogMC43NTtcbiAgICBjb25zdCBpY29ucyA9IFsnXHVEODNDXHVERjBEJywgJ1x1Mjc0NFx1RkUwRicsICdcdTI2MDBcdUZFMEYnLCAnXHVEODNDXHVERjE5JywgJ1x1RDgzRVx1REU5MCcsICdcdTI2QTEnXTtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyMzNGQzOTknLCAnIzM4YmRmOCcsICcjZmI5MjNjJywgJyNhNzhiZmEnLCAnI2ZhY2MxNScsICcjZjQ3MmI2J107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGNvbCA9IGkgJSAzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpIC8gMyk7XG4gICAgICBjb25zdCBieCA9IHJ4Q2VudGVyICsgKGNvbCAtIDEpICogNDY7XG4gICAgICBjb25zdCBieSA9IGhlaWdodCAqIDAuMzYgKyByb3cgKiA0NiArIE1hdGguc2luKHQgKiAyLjUgKyBpKSAqIDM7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuODUpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yc1tpXTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhieCwgYnksIDE3LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZvbnQgPSAnMTZweCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChpY29uc1tpXSwgYngsIGJ5ICsgMSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gJyNlMmU4ZjAnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJzYgVW5sb2NrYWJsZSBDbGltYXRlIEJhZGdlcycsIHJ4Q2VudGVyLCBoZWlnaHQgLSAxNCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd01pbmlQbGFuZXRQYW5lbChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgdGlsdERlZzogbnVtYmVyLFxuICB0aXRsZTogc3RyaW5nLFxuICBjYXB0aW9uOiBzdHJpbmcsXG4gIHQ6IG51bWJlcixcbiAgZXh0cmVtZTogYm9vbGVhbixcbiAgd2l0aFJpbmdBbmRNb29uID0gZmFsc2UsXG4pOiB2b2lkIHtcbiAgLy8gSW5jb21pbmcgc3VubGlnaHQgYXJyb3dzIGZyb20gbGVmdFxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTMsIDIyNCwgNzEsIDAuNTUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgIGNvbnN0IHJ5ID0gY3kgKyBpICogKHIgKiAwLjY1KTtcbiAgICBjb25zdCBzaGlmdCA9ICh0ICogMjQpICUgMTY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggLSByICogMi4xICsgc2hpZnQgKiAwLjMsIHJ5KTtcbiAgICBjdHgubGluZVRvKGN4IC0gciAqIDEuMjUgKyBzaGlmdCAqIDAuMywgcnkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgY29uc3QgdGlsdFJhZCA9ICh0aWx0RGVnICogTWF0aC5QSSkgLyAxODA7XG4gIGN0eC5yb3RhdGUodGlsdFJhZCk7XG5cbiAgLy8gUGxhbmV0IGhlYXRtYXAgZ3JhZGllbnQgYWxvbmcgbG9jYWwgTi1TIGF4aXNcbiAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAtciwgMCwgcik7XG4gIGlmIChleHRyZW1lKSB7XG4gICAgLy8gQmFraW5nIHBvbGUsIGljeSBlcXVhdG9yIVxuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZWY0NDQ0Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4yOCwgJyNmNTllMGInKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICcjZTBmMmZlJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43MiwgJyMzOGJkZjgnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzFkNGVkOCcpO1xuICB9IGVsc2Uge1xuICAgIC8vIENvb2wgcG9sZXMsIGdyZWVuL3dhcm0gZXF1YXRvclxuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjYmFlNmZkJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4yMiwgJyMzNGQzOTknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICcjZjU5ZTBiJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43OCwgJyMzNGQzOTknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnI2JhZTZmZCcpO1xuICB9XG5cbiAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG5cbiAgaWYgKHdpdGhSaW5nQW5kTW9vbikge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MCwgMjA0LCAyMSwgMC43OCknO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCAwLCByICogMS42NSwgciAqIDAuMzQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBHbG93aW5nIGF4aWFsLXRpbHQgdmVjdG9yXG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygwLCAtciAqIDEuMzgpO1xuICBjdHgubGluZVRvKDAsIHIgKiAxLjM4KTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygwLCAtciAqIDEuMzgsIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICBpZiAod2l0aFJpbmdBbmRNb29uKSB7XG4gICAgY29uc3QgbXggPSBjeCArIE1hdGguY29zKHQgKiAxLjgpICogKHIgKiAxLjg1KTtcbiAgICBjb25zdCBteSA9IGN5ICsgTWF0aC5zaW4odCAqIDEuOCkgKiAociAqIDAuNzUpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2UyZThmMCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMobXgsIG15LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LmZpbGxUZXh0KHRpdGxlLCBjeCwgY3kgKyByICsgMjQpO1xuICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICBjdHguZm9udCA9ICcxMXB4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICBjdHguZmlsbFRleHQoY2FwdGlvbiwgY3gsIGN5ICsgciArIDM5KTtcbn1cbiIsICJpbXBvcnQgeyBMQVRfQkFORFMgfSBmcm9tICcuL2NsaW1hdGUnO1xuaW1wb3J0IHsgU2ltUGFyYW1zLCBTaW1TbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3RhclBvaW50IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBNYXBzIGEgdGVtcGVyYXR1cmUgaW4gXHUwMEIwQyAoLTU1IHRvICs3MCkgdG8gYSB2aXZpZCBzZWFzb25hbC1oZWF0bWFwIFJHQiBjb2xvcjpcbiAqIERlZXAgUG9sYXIgRnJlZXplIC0+IEdsYWNpZXIgSWNlIC0+IENvb2wgVGVhbCAtPiBIYWJpdGFibGUgRW1lcmFsZCAtPiBXYXJtIEFtYmVyIC0+IEJha2luZyBDcmltc29uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB0ZW1wVG9Db2xvcih0ZW1wQzogbnVtYmVyKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3Qgc3RvcHM6IEFycmF5PFtudW1iZXIsIFtudW1iZXIsIG51bWJlciwgbnVtYmVyXV0+ID0gW1xuICAgIFstNDUsIFsxOTUsIDIzMiwgMjU1XV0sIC8vIEJyaWdodCBwb2xhciBnbGFjaWVyIGljZVxuICAgIFstMTIsIFsxMjAsIDIwNSwgMjUyXV0sIC8vIEljeSBza3kgYmx1ZVxuICAgIFstMSwgWzU2LCAxNzgsIDIyNF1dLCAgIC8vIEZyZWV6aW5nIGNvYXN0YWwgY3lhblxuICAgIFs1LCBbMjgsIDE3NiwgMTc2XV0sICAgIC8vIENvb2wgb2NlYW4gdGVhbFxuICAgIFsxNiwgWzQ0LCAxOTgsIDEzNF1dLCAgIC8vIEx1c2ggaGFiaXRhYmxlIGVtZXJhbGRcbiAgICBbMjcsIFsxNjYsIDIxNCwgNzhdXSwgICAvLyBXYXJtIHRlbXBlcmF0ZSBsaW1lLWdvbGRcbiAgICBbMzcsIFsyNDUsIDE2OCwgNDRdXSwgICAvLyBIb3QgZGVzZXJ0IGFtYmVyXG4gICAgWzUyLCBbMjM5LCA4NiwgNDhdXSwgICAgLy8gU2NvcmNoaW5nIG9yYW5nZS1yZWRcbiAgICBbNzIsIFsxOTgsIDMyLCA1NF1dLCAgICAvLyBCYWtpbmcgY3JpbXNvblxuICBdO1xuXG4gIGlmICh0ZW1wQyA8PSBzdG9wc1swXVswXSkgcmV0dXJuIHN0b3BzWzBdWzFdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHN0b3BzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGNvbnN0IFt0MCwgYzBdID0gc3RvcHNbaV07XG4gICAgY29uc3QgW3QxLCBjMV0gPSBzdG9wc1tpICsgMV07XG4gICAgaWYgKHRlbXBDIDw9IHQxKSB7XG4gICAgICBjb25zdCBmID0gKHRlbXBDIC0gdDApIC8gKHQxIC0gdDApO1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgTWF0aC5yb3VuZChjMFswXSArIChjMVswXSAtIGMwWzBdKSAqIGYpLFxuICAgICAgICBNYXRoLnJvdW5kKGMwWzFdICsgKGMxWzFdIC0gYzBbMV0pICogZiksXG4gICAgICAgIE1hdGgucm91bmQoYzBbMl0gKyAoYzFbMl0gLSBjMFsyXSkgKiBmKSxcbiAgICAgIF07XG4gICAgfVxuICB9XG4gIHJldHVybiBzdG9wc1tzdG9wcy5sZW5ndGggLSAxXVsxXTtcbn1cblxuZXhwb3J0IGNsYXNzIEV4b3BsYW5ldFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGJhY2tkcm9wOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJhY2tkcm9wTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJQb2ludFtdID0gW107XG5cbiAgLy8gT2Zmc2NyZWVuIGNvbnRpbmVudCB0ZXh0dXJlIChzaW1wbGUgcHJvY2VkdXJhbCBvcmdhbmljIHNpbGhvdWV0dGVzIGZvciBnbG9iZSBkZXB0aClcbiAgcHJpdmF0ZSBsYW5kQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgLy8gT2Zmc2NyZWVuIGdsb2JlIGJ1ZmZlciBmb3IgY3Jpc3AgcGl4ZWwtc21vb3RoIGxhdGl0dWRpbmFsIGhlYXRtYXBcbiAgcHJpdmF0ZSBnbG9iZUJ1ZmZlcjogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvYmVDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBnbG9iZVNpemUgPSAyNTY7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJhY2tkcm9wID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iYWNrZHJvcC5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJhY2tkcm9wTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmFja2Ryb3Auc3JjID0gJ2Fzc2V0cy9zcGFjZV9iYWNrZHJvcC5wbmcnO1xuXG4gICAgLy8gUHJvY2VkdXJhbCB0d2lua2xpbmcgc3RhcnNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAxLjAgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gT2Zmc2NyZWVuIGNvbnRpbmVudCBjb250b3VyIHBhdHRlcm4gKGVxdWlyZWN0YW5ndWxhci1pc2ggcmVwZWF0aW5nIHRleHR1cmUpXG4gICAgdGhpcy5sYW5kQ2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgdGhpcy5sYW5kQ2FudmFzLndpZHRoID0gNTEyO1xuICAgIHRoaXMubGFuZENhbnZhcy5oZWlnaHQgPSAyNTY7XG4gICAgdGhpcy5iYWtlQ29udGluZW50cygpO1xuXG4gICAgdGhpcy5nbG9iZUJ1ZmZlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIHRoaXMuZ2xvYmVCdWZmZXIud2lkdGggPSB0aGlzLmdsb2JlU2l6ZTtcbiAgICB0aGlzLmdsb2JlQnVmZmVyLmhlaWdodCA9IHRoaXMuZ2xvYmVTaXplO1xuICAgIGNvbnN0IGdDdHggPSB0aGlzLmdsb2JlQnVmZmVyLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFnQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIG9mZnNjcmVlbiBnbG9iZSBjb250ZXh0Jyk7XG4gICAgdGhpcy5nbG9iZUN0eCA9IGdDdHg7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiYWtlQ29udGluZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmxhbmRDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLmxhbmRDYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMubGFuZENhbnZhcy5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIERyYXcgb3JnYW5pYyBzdHlsaXplZCBjb250aW5lbnQgY2x1c3RlcnMgKHJlcGVhdGVkIHNlYW1sZXNzbHkgaG9yaXpvbnRhbGx5KVxuICAgIGNvbnN0IGJsb2JzOiBBcnJheTxbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICAgIFs4NSwgOTIsIDU4LCAzNCwgMC4yNV0sXG4gICAgICBbMTI1LCAxMTgsIDQyLCAyNiwgLTAuMl0sXG4gICAgICBbMTU1LCAxNjUsIDM4LCA0NiwgMC4zNV0sXG4gICAgICBbMjcwLCA3NCwgNzQsIDM4LCAtMC4xXSxcbiAgICAgIFszMTAsIDEyOCwgNTIsIDQ0LCAwLjJdLFxuICAgICAgWzI4NSwgMTc4LCA0NCwgMjQsIC0wLjI1XSxcbiAgICAgIFs0MTUsIDEwNiwgNTYsIDMyLCAwLjE1XSxcbiAgICAgIFs0NDUsIDE2OCwgNDIsIDI4LCAtMC4xNV0sXG4gICAgICBbMzUsIDE1NSwgMzQsIDIyLCAwLjNdLFxuICAgIF07XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4yMiknO1xuICAgIGZvciAoY29uc3QgW3gsIHksIHJ4LCByeSwgcm90XSBvZiBibG9icykge1xuICAgICAgZm9yIChjb25zdCBvZmZzZXQgb2YgWy13LCAwLCB3XSkge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHgudHJhbnNsYXRlKHggKyBvZmZzZXQsIHkpO1xuICAgICAgICBjdHgucm90YXRlKHJvdCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbmFwOiBTaW1TbmFwc2hvdCwgcGFyYW1zOiBTaW1QYXJhbXMsIHRpbWVTZWM6IG51bWJlciwgaXNUaXRsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHcgPCA2ODA7XG4gICAgY29uc3QgaXNDb21wYWN0TGFuZHNjYXBlID0gIWlzUG9ydHJhaXQgJiYgaCA8IDQ4MDtcblxuICAgIC8vIDEuIFNwYWNlIEJhY2tkcm9wXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCB3LCBoLCB0aW1lU2VjLCBzbmFwLmZsYXJlU3RyZW5ndGgpO1xuXG4gICAgLy8gQ29tcHV0ZSBnbG9iZSBjZW50ZXIgJiByYWRpdXMgY2xlYW5seSBhdm9pZGluZyBIVUQgZG9ja3NcbiAgICBsZXQgY3g6IG51bWJlcjtcbiAgICBsZXQgY3k6IG51bWJlcjtcbiAgICBsZXQgcmFkaXVzOiBudW1iZXI7XG5cbiAgICBpZiAoaXNUaXRsZSkge1xuICAgICAgY3ggPSB3ICogMC41O1xuICAgICAgY3kgPSBoICogMC40ODtcbiAgICAgIHJhZGl1cyA9IE1hdGgubWluKHcsIGgpICogMC4yNztcbiAgICB9IGVsc2UgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFBvcnRyYWl0IHBob25lOiB1cHBlci1taWRkbGUgYXJlYSwgbGVhdmluZyByb29tIGZvciB0b3AgYmFyICsgYm90dG9tIGNvbnRyb2xzXG4gICAgICBjeCA9IHcgKiAwLjU7XG4gICAgICBjeSA9IGggKiAwLjI5O1xuICAgICAgcmFkaXVzID0gTWF0aC5taW4odyAqIDAuMjcsIGggKiAwLjE0NSk7XG4gICAgfSBlbHNlIGlmIChpc0NvbXBhY3RMYW5kc2NhcGUpIHtcbiAgICAgIC8vIFBob25lIGxhbmRzY2FwZSAoZS5nLiA4NDR4MzkwKTogbGVmdC1jZW50ZXIsIHJpZ2h0IGRvY2sgaXMgfjI3NXB4XG4gICAgICBjb25zdCB1c2FibGVXID0gdyAtIDI4NTtcbiAgICAgIGN4ID0gdXNhYmxlVyAqIDAuNTU7XG4gICAgICBjeSA9IGggKiAwLjQ4O1xuICAgICAgcmFkaXVzID0gTWF0aC5taW4odXNhYmxlVyAqIDAuMjQsIGggKiAwLjI5KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRGVza3RvcCAvIGVkaXRvciBwYW5lOiByaWdodCBkb2NrIGlzIH4zMTVweCAob3IgfjI4NXB4IG9uIG5hcnJvdyBlZGl0b3IpXG4gICAgICBjb25zdCBkb2NrVyA9IHcgPCA5NjAgPyAyODUgOiAzMjU7XG4gICAgICBjb25zdCB1c2FibGVXID0gdyAtIGRvY2tXO1xuICAgICAgY3ggPSB1c2FibGVXICogMC41NDtcbiAgICAgIGN5ID0gaCAqIDAuNDc7XG4gICAgICByYWRpdXMgPSBNYXRoLm1pbih1c2FibGVXICogMC4yNiwgaCAqIDAuMjk1KTtcbiAgICB9XG4gICAgcmFkaXVzID0gTWF0aC5tYXgoNTQsIE1hdGgubWluKDE4NSwgcmFkaXVzKSk7XG5cbiAgICAvLyAyLiBJbmNvbWluZyBTdW5saWdodCBSYXlzICYgU3RlbGxhciBGbGFyZSBXYXZlXG4gICAgdGhpcy5kcmF3U3VubGlnaHRBbmRGbGFyZShjdHgsIHcsIGgsIGN4LCBjeSwgcmFkaXVzLCB0aW1lU2VjLCBzbmFwKTtcblxuICAgIC8vIDMuIEdpYW50IE1vb24gT3JiaXQgVHJhY2sgKGJhY2sgYXJjKVxuICAgIGNvbnN0IG1vb25PcmJpdFJ4ID0gcmFkaXVzICogMS44ODtcbiAgICBjb25zdCBtb29uT3JiaXRSeSA9IHJhZGl1cyAqIDAuNjI7XG4gICAgY29uc3QgbW9vblggPSBjeCArIE1hdGguY29zKHNuYXAubW9vbkFuZ2xlKSAqIG1vb25PcmJpdFJ4O1xuICAgIGNvbnN0IG1vb25ZID0gY3kgKyBNYXRoLnNpbihzbmFwLm1vb25BbmdsZSkgKiBtb29uT3JiaXRSeTtcbiAgICBjb25zdCBtb29uSW5Gcm9udCA9IE1hdGguc2luKHNuYXAubW9vbkFuZ2xlKSA+PSAwO1xuXG4gICAgaWYgKHBhcmFtcy5oYXNNb29uKSB7XG4gICAgICB0aGlzLmRyYXdNb29uT3JiaXQoY3R4LCBjeCwgY3ksIG1vb25PcmJpdFJ4LCBtb29uT3JiaXRSeSk7XG4gICAgICBpZiAoIW1vb25JbkZyb250KSB7XG4gICAgICAgIHRoaXMuZHJhd01vb24oY3R4LCBtb29uWCwgbW9vblksIHJhZGl1cyAqIDAuMTQsIGN4LCBjeSwgc25hcC5mbGFyZVN0cmVuZ3RoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBWaXN1YWwgdGlsdCBwcm9qZWN0aW9uOlxuICAgIC8vIEFwcGFyZW50IHRpbHQgdG93YXJkL2F3YXkgZnJvbSB0aGUgbGVmdC1zaWRlIHN0YXIgY2hhbmdlcyBvdmVyIHRoZSBvcmJpdCFcbiAgICAvLyBBdCBvcmJpdGFsQW5nbGUgPSBQSS8yIChOLiBTdW1tZXIpLCBOb3J0aCBQb2xlIGxlYW5zIHRvd2FyZCB0aGUgbGVmdCBzdGFyICgtZWZmZWN0aXZlVGlsdCkuXG4gICAgLy8gQXQgb3JiaXRhbEFuZ2xlID0gMypQSS8yIChOLiBXaW50ZXIpLCBOb3J0aCBQb2xlIGxlYW5zIGF3YXkgZnJvbSB0aGUgc3RhciAoK2VmZmVjdGl2ZVRpbHQpLlxuICAgIC8vIFdlIGFsc28ga2VlcCBhIHNtYWxsIDIyJSBiYXNlbGluZSB0aWx0IGJpYXMgc28gdGhlIHVzZXIgQUxXQVlTIHNlZXMgdGhlIHNsaWRlciB0aWx0IHJlc3BvbmQgaW1tZWRpYXRlbHkhXG4gICAgY29uc3Qgc2Vhc29uYWxQcm9qID0gLU1hdGguc2luKHNuYXAub3JiaXRhbEFuZ2xlKTtcbiAgICBjb25zdCB2aXN1YWxUaWx0RGVnID1cbiAgICAgIHNuYXAuZWZmZWN0aXZlVGlsdCAqICgwLjc4ICogc2Vhc29uYWxQcm9qICsgMC4yMiAqIChzZWFzb25hbFByb2ogPj0gMCA/IDEgOiAtMSkpO1xuICAgIGNvbnN0IHZpc3VhbFRpbHRSYWQgPSAodmlzdWFsVGlsdERlZyAqIE1hdGguUEkpIC8gMTgwO1xuXG4gICAgLy8gNS4gQmFjayBoYWxmIG9mIFBsYW5ldGFyeSBSaW5nc1xuICAgIGlmIChwYXJhbXMucmluZ0RlbnNpdHkgPiAwLjAxKSB7XG4gICAgICB0aGlzLmRyYXdSaW5ncyhjdHgsIGN4LCBjeSwgcmFkaXVzLCB2aXN1YWxUaWx0UmFkLCBwYXJhbXMucmluZ0RlbnNpdHksICdiYWNrJyk7XG4gICAgfVxuXG4gICAgLy8gNi4gVml2aWQgMkQgU2Vhc29uYWwtSGVhdG1hcCBHbG9iZVxuICAgIHRoaXMuZHJhd0hlYXRtYXBHbG9iZShjdHgsIGN4LCBjeSwgcmFkaXVzLCB2aXN1YWxUaWx0UmFkLCBzbmFwLCB0aW1lU2VjKTtcblxuICAgIC8vIDcuIEZyb250IGhhbGYgb2YgUGxhbmV0YXJ5IFJpbmdzXG4gICAgaWYgKHBhcmFtcy5yaW5nRGVuc2l0eSA+IDAuMDEpIHtcbiAgICAgIHRoaXMuZHJhd1JpbmdzKGN0eCwgY3gsIGN5LCByYWRpdXMsIHZpc3VhbFRpbHRSYWQsIHBhcmFtcy5yaW5nRGVuc2l0eSwgJ2Zyb250Jyk7XG4gICAgfVxuXG4gICAgLy8gOC4gQ3Jpc3AgR2xvd2luZyBBeGlhbC1UaWx0IFZlY3RvciAmIEFuZ2xlIEFyY1xuICAgIHRoaXMuZHJhd0F4aWFsVmVjdG9yKGN0eCwgY3gsIGN5LCByYWRpdXMsIHZpc3VhbFRpbHRSYWQsIHNuYXAsIGlzQ29tcGFjdExhbmRzY2FwZSB8fCBpc1BvcnRyYWl0KTtcblxuICAgIC8vIDkuIEdpYW50IE1vb24gKGluIGZyb250IG9mIHBsYW5ldClcbiAgICBpZiAocGFyYW1zLmhhc01vb24gJiYgbW9vbkluRnJvbnQpIHtcbiAgICAgIHRoaXMuZHJhd01vb24oY3R4LCBtb29uWCwgbW9vblksIHJhZGl1cyAqIDAuMTQsIGN4LCBjeSwgc25hcC5mbGFyZVN0cmVuZ3RoKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gQ29tcGFjdCBPcmJpdGFsIE1pbmktVmlldyAoYm90dG9tLWxlZnQgb24gZGVza3RvcC9sYW5kc2NhcGUsIHRvcC1yaWdodCBtaW5pIG9uIHBvcnRyYWl0KVxuICAgIGlmICghaXNUaXRsZSAmJiAhaXNQb3J0cmFpdCkge1xuICAgICAgY29uc3QgbWluaVcgPSBpc0NvbXBhY3RMYW5kc2NhcGUgPyAxNDggOiBNYXRoLm1pbigxODgsIHcgKiAwLjE3KTtcbiAgICAgIGNvbnN0IG1pbmlIID0gaXNDb21wYWN0TGFuZHNjYXBlID8gOTIgOiAxMTI7XG4gICAgICBjb25zdCBtaW5pWCA9IDE2O1xuICAgICAgY29uc3QgbWluaVkgPSBoIC0gbWluaUggLSAxNjtcbiAgICAgIHRoaXMuZHJhd09yYml0YWxNaW5pVmlldyhjdHgsIG1pbmlYLCBtaW5pWSwgbWluaVcsIG1pbmlILCBzbmFwLCBwYXJhbXMsIHRpbWVTZWMpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHRpbWVTZWM6IG51bWJlcixcbiAgICBmbGFyZVN0cmVuZ3RoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJhY2tkcm9wTG9hZGVkKSB7XG4gICAgICAvLyBDb3Zlci1maXQgdGhlIGdlbmVyYXRlZCBzcGFjZSBiYWNrZHJvcFxuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmJhY2tkcm9wLndpZHRoIC8gdGhpcy5iYWNrZHJvcC5oZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB3IC8gaDtcbiAgICAgIGxldCBkdyA9IHc7XG4gICAgICBsZXQgZGggPSBoO1xuICAgICAgbGV0IGR4ID0gMDtcbiAgICAgIGxldCBkeSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZGggPSB3IC8gaW1nUmF0aW87XG4gICAgICAgIGR5ID0gKGggLSBkaCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkdyA9IGggKiBpbWdSYXRpbztcbiAgICAgICAgZHggPSAodyAtIGR3KSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iYWNrZHJvcCwgZHgsIGR5LCBkdywgZGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIGggKiAwLjUsIDIwLCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzJhMWQxYScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4yOCwgJyMwYjEyMjQnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDUwODE0Jyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZGFyayB2aWduZXR0ZSBmb3IgbWF4aW11bSBIVUQgbGVnaWJpbGl0eVxuICAgIGNvbnN0IHZpZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC40MiwgaCAqIDAuNSwgTWF0aC5taW4odywgaCkgKiAwLjE1LCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuNzgpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNiwgMTEsIDI0LCAwLjA4KScpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNCwgOCwgMTgsIDAuNTgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZpZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBFeHRyYSB3YXJtIHN0YXJsaWdodCBnbG93IGFsb25nIGxlZnQgZWRnZSAoaW50ZW5zaWZpZXMgZHVyaW5nIHN0ZWxsYXIgZmxhcmVzISlcbiAgICBjb25zdCBnbG93UiA9IE1hdGgubWluKHcsIGgpICogKDAuNDIgKyBmbGFyZVN0cmVuZ3RoICogMC4zNSk7XG4gICAgY29uc3Qgc3Rhckdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoLTIwLCBoICogMC40OCwgMTAsIC0yMCwgaCAqIDAuNDgsIGdsb3dSKTtcbiAgICBzdGFyR2xvdy5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMzIsIDE2NSwgJHswLjQyICsgZmxhcmVTdHJlbmd0aCAqIDAuNDV9KWApO1xuICAgIHN0YXJHbG93LmFkZENvbG9yU3RvcCgwLjQsIGByZ2JhKDI1MSwgMTQ2LCA2MCwgJHswLjE0ICsgZmxhcmVTdHJlbmd0aCAqIDAuMjV9KWApO1xuICAgIHN0YXJHbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTEsIDE0NiwgNjAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXJHbG93O1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBnbG93UiwgaCk7XG5cbiAgICAvLyBUd2lua2xpbmcgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGltZVNlYyAqIHN0LnNwZWVkICsgc3QucGhhc2UpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMjYsIDIzOCwgMjU1LCAke2FscGhhfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzdC54ICogdywgc3QueSAqIGgsIHN0LnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3VubGlnaHRBbmRGbGFyZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgX2g6IG51bWJlcixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgdGltZVNlYzogbnVtYmVyLFxuICAgIHNuYXA6IFNpbVNuYXBzaG90LFxuICApOiB2b2lkIHtcbiAgICAvLyBDcmlzcCBwYXJhbGxlbCBzdW5saWdodCByYXlzIGFwcHJvYWNoaW5nIGZyb20gdGhlIGxlZnQgc3RhclxuICAgIGNvbnN0IHJheUNvdW50ID0gNTtcbiAgICBjb25zdCBpc0ZsYXJlID0gc25hcC5mbGFyZVBoYXNlID09PSAnYWN0aXZlJztcbiAgICBjb25zdCBpc1dhcm4gPSBzbmFwLmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJztcbiAgICBjb25zdCByYXlDb2xvciA9IGlzRmxhcmVcbiAgICAgID8gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC41NSknXG4gICAgICA6IGlzV2FyblxuICAgICAgICA/ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC40OCknXG4gICAgICAgIDogJ3JnYmEoMjUzLCAyMjQsIDcxLCAwLjI2KSc7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJheUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0ZsYXJlID8gMi40IDogMS41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMTIsIDEwXSk7XG4gICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRpbWVTZWMgKiAoaXNGbGFyZSA/IDEzMCA6IDQ4KTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IE1hdGgubWF4KDEyLCBjeCAtIHJhZGl1cyAqIDIuNTUpO1xuICAgIGNvbnN0IGVuZFggPSBjeCAtIHJhZGl1cyAqIDEuMTI7XG4gICAgaWYgKGVuZFggPiBzdGFydFggKyAyMCkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByYXlDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSAoaSAvIChyYXlDb3VudCAtIDEpKSAqIDIgLSAxOyAvLyAtMS4uMVxuICAgICAgICBjb25zdCByeSA9IGN5ICsgZnJhYyAqIHJhZGl1cyAqIDAuODI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzdGFydFgsIHJ5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhlbmRYLCByeSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBBcnJvd2hlYWRcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHJheUNvbG9yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oZW5kWCArIDYsIHJ5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhlbmRYIC0gMywgcnkgLSA0KTtcbiAgICAgICAgY3R4LmxpbmVUbyhlbmRYIC0gMywgcnkgKyA0KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzEyLCAxMF0pO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRXhwYW5kaW5nIFN0ZWxsYXIgRmxhcmUgc2hvY2t3YXZlcyBmcm9tIGxlZnQgZWRnZVxuICAgIGlmIChzbmFwLmZsYXJlU3RyZW5ndGggPiAwLjA1KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCAyOyBrKyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAodGltZVNlYyAqIDAuNzUgKyBrICogMC41KSAlIDE7XG4gICAgICAgIGNvbnN0IHJXYXZlID0gNjAgKyBwaGFzZSAqIHcgKiAwLjcyO1xuICAgICAgICBjb25zdCBhbHBoYSA9IHNuYXAuZmxhcmVTdHJlbmd0aCAqICgxIC0gcGhhc2UpICogMC41NTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjUxLCAxNDYsIDYwLCAke2FscGhhfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNCArIHNuYXAuZmxhcmVTdHJlbmd0aCAqIDQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygtMzAsIGN5LCByV2F2ZSwgLTAuNjUsIDAuNjUpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hlYXRtYXBHbG9iZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgdmlzdWFsVGlsdFJhZDogbnVtYmVyLFxuICAgIHNuYXA6IFNpbVNuYXBzaG90LFxuICAgIHRpbWVTZWM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgLy8gMS4gVXBkYXRlIG9mZnNjcmVlbiBsYXRpdHVkaW5hbCBoZWF0bWFwIG9udG8gZ2xvYmVCdWZmZXJcbiAgICBjb25zdCBncyA9IHRoaXMuZ2xvYmVTaXplO1xuICAgIGNvbnN0IGdDdHggPSB0aGlzLmdsb2JlQ3R4O1xuICAgIGdDdHguY2xlYXJSZWN0KDAsIDAsIGdzLCBncyk7XG5cbiAgICAvLyBEcmF3IHNtb290aCBob3Jpem9udGFsIGxhdGl0dWRpbmFsIGdyYWRpZW50IGZyb20gTm9ydGggUG9sZSAoeT0wLCBpbmRleCBMQVRfQkFORFMtMSkgdG8gU291dGggUG9sZSAoeT1ncywgaW5kZXggMClcbiAgICBjb25zdCBncmFkID0gZ0N0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBncyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBMQVRfQkFORFM7IGkrKykge1xuICAgICAgY29uc3QgYmFuZElkeCA9IExBVF9CQU5EUyAtIDEgLSBpOyAvLyB0b3AgPSBOb3J0aFxuICAgICAgY29uc3Qgc3RvcCA9IGkgLyAoTEFUX0JBTkRTIC0gMSk7XG4gICAgICBjb25zdCBbciwgZywgYl0gPSB0ZW1wVG9Db2xvcihzbmFwLmJhbmRUZW1wc1tiYW5kSWR4XSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcChzdG9wLCBgcmdiKCR7cn0sJHtnfSwke2J9KWApO1xuICAgIH1cbiAgICBnQ3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgZ0N0eC5maWxsUmVjdCgwLCAwLCBncywgZ3MpO1xuXG4gICAgLy8gT3ZlcmxheSBzdWJ0bGUgc2Nyb2xsaW5nIGNvbnRpbmVudCBzaWxob3VldHRlcyBmb3IgcGxhbmV0YXJ5IHRleHR1cmVcbiAgICBjb25zdCBzY3JvbGxQeCA9IE1hdGguZmxvb3IoKHNuYXAuc3BpbkFuZ2xlIC8gKE1hdGguUEkgKiAyKSkgKiB0aGlzLmxhbmRDYW52YXMud2lkdGgpO1xuICAgIGdDdHguc2F2ZSgpO1xuICAgIGdDdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ292ZXJsYXknO1xuICAgIGdDdHguZ2xvYmFsQWxwaGEgPSAwLjU1O1xuICAgIGdDdHguZHJhd0ltYWdlKHRoaXMubGFuZENhbnZhcywgLXNjcm9sbFB4LCAwLCB0aGlzLmxhbmRDYW52YXMud2lkdGgsIGdzKTtcbiAgICBnQ3R4LmRyYXdJbWFnZSh0aGlzLmxhbmRDYW52YXMsIHRoaXMubGFuZENhbnZhcy53aWR0aCAtIHNjcm9sbFB4LCAwLCB0aGlzLmxhbmRDYW52YXMud2lkdGgsIGdzKTtcbiAgICBnQ3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIERyYXcgY3Jpc3AgbGF0aXR1ZGUgcmVmZXJlbmNlIGxpbmVzIChFcXVhdG9yICsgXHUwMEIxMzBcdTAwQjAgKyBcdTAwQjE2MFx1MDBCMClcbiAgICBnQ3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4yMiknO1xuICAgIGdDdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGdDdHguYmVnaW5QYXRoKCk7XG4gICAgZ0N0eC5tb3ZlVG8oMCwgZ3MgKiAwLjUpO1xuICAgIGdDdHgubGluZVRvKGdzLCBncyAqIDAuNSk7XG4gICAgZ0N0eC5zdHJva2UoKTtcblxuICAgIGdDdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjExKSc7XG4gICAgZ0N0eC5zZXRMaW5lRGFzaChbNCwgNV0pO1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4yMiwgMC43OF0pIHtcbiAgICAgIGdDdHguYmVnaW5QYXRoKCk7XG4gICAgICBnQ3R4Lm1vdmVUbygwLCBncyAqIGZyYWMpO1xuICAgICAgZ0N0eC5saW5lVG8oZ3MsIGdzICogZnJhYyk7XG4gICAgICBnQ3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBnQ3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIERyYXcgUGxhbmV0YXJ5IFJpbmcgU2hhZG93IEJhbmQgb24gdGhlIHN1cmZhY2VcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IExBVF9CQU5EUzsgaSsrKSB7XG4gICAgICBjb25zdCBzaCA9IHNuYXAuYmFuZFNoYWRvd3NbTEFUX0JBTkRTIC0gMSAtIGldO1xuICAgICAgaWYgKHNoID4gMC4wMikge1xuICAgICAgICBjb25zdCB5MCA9IChpIC8gTEFUX0JBTkRTKSAqIGdzO1xuICAgICAgICBjb25zdCBiaCA9IGdzIC8gTEFUX0JBTkRTICsgMTtcbiAgICAgICAgZ0N0eC5maWxsU3R5bGUgPSBgcmdiYSg2LCAxMiwgMjgsICR7c2ggKiAwLjYyfSlgO1xuICAgICAgICBnQ3R4LmZpbGxSZWN0KDAsIHkwLCBncywgYmgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIE91dGVyIEF0bW9zcGhlcmUgSGFsb1xuICAgIGNvbnN0IGhhbG9Db2xvciA9XG4gICAgICBzbmFwLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnXG4gICAgICAgID8gJ3JnYmEoMjUxLCAxNDYsIDYwLCAwLjQyKSdcbiAgICAgICAgOiBzbmFwLmhhYml0YWJsZVBlcmNlbnQgPj0gNTVcbiAgICAgICAgICA/ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNCknXG4gICAgICAgICAgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjI0KSc7XG4gICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJhZGl1cyAqIDAuODgsIGN4LCBjeSwgcmFkaXVzICogMS4yNCk7XG4gICAgaGFsby5hZGRDb2xvclN0b3AoMCwgaGFsb0NvbG9yKTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMgKiAxLjI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIDMuIENsaXAgdG8gc3BoZXJlLCByb3RhdGUgYnkgdmlzdWFsIHRpbHQsIGFuZCBkcmF3IGhlYXRtYXAgKyBzdXBlci1zdG9ybXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5yb3RhdGUodmlzdWFsVGlsdFJhZCk7XG4gICAgY3R4LmRyYXdJbWFnZSh0aGlzLmdsb2JlQnVmZmVyLCAtcmFkaXVzLCAtcmFkaXVzLCByYWRpdXMgKiAyLCByYWRpdXMgKiAyKTtcblxuICAgIC8vIERyYXcgYW5pbWF0ZWQgU3VwZXItU3Rvcm0gc3dpcmxpbmcgY3ljbG9uZXNcbiAgICBpZiAoc25hcC5zdG9ybUludGVuc2l0eSA+IDAuMDYpIHtcbiAgICAgIGZvciAoY29uc3Qgc3Qgb2Ygc25hcC5zdG9ybXMpIHtcbiAgICAgICAgY29uc3QgdmlzTG9uID0gTWF0aC5zaW4oc3QubG9uUmFkKTtcbiAgICAgICAgY29uc3QgZGVwdGggPSBNYXRoLmNvcyhzdC5sb25SYWQpO1xuICAgICAgICBpZiAoZGVwdGggPCAtMC4xNSkgY29udGludWU7IC8vIG9uIGZhciBzaWRlIG9mIGdsb2JlXG4gICAgICAgIGNvbnN0IHN4ID0gdmlzTG9uICogcmFkaXVzICogMC43ODtcbiAgICAgICAgY29uc3Qgc3kgPSAtKHN0LmxhdERlZyAvIDkwKSAqIHJhZGl1cyAqIDAuODI7XG4gICAgICAgIGNvbnN0IHNyID0gc3QucmFkaXVzICogcmFkaXVzICogKDAuNiArIDAuNTUgKiBzdC5pbnRlbnNpdHkpO1xuICAgICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDAuODgsIHN0LmludGVuc2l0eSAqICgwLjU1ICsgZGVwdGggKiAwLjQ1KSk7XG5cbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgICAgICBjdHgucm90YXRlKHN0LnNwaW4pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNDEsIDI0NSwgMjQ5LCAke2FscGhhfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMS41LCByYWRpdXMgKiAwLjAxOCk7XG4gICAgICAgIGZvciAobGV0IGFybSA9IDA7IGFybSA8IDM7IGFybSsrKSB7XG4gICAgICAgICAgY3R4LnJvdGF0ZSgoTWF0aC5QSSAqIDIpIC8gMyk7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGZvciAobGV0IHAgPSAwOyBwIDwgMTI7IHArKykge1xuICAgICAgICAgICAgY29uc3QgZnJhYyA9IHAgLyAxMTtcbiAgICAgICAgICAgIGNvbnN0IGFuZyA9IGZyYWMgKiAyLjQgKiAoc3QuY2xvY2t3aXNlID8gMSA6IC0xKTtcbiAgICAgICAgICAgIGNvbnN0IGRpc3QgPSBzciAqICgwLjE0ICsgZnJhYyAqIDAuODYpO1xuICAgICAgICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhhbmcpICogZGlzdDtcbiAgICAgICAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4oYW5nKSAqIGRpc3Q7XG4gICAgICAgICAgICBpZiAocCA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuICAgICAgICAvLyBTdG9ybSBleWVcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIyNCwgMjQyLCAyNTQsICR7YWxwaGEgKiAwLjg1fSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgc3IgKiAwLjE2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHdpc3B5IGNsb3VkcyBkcmlmdGluZyBhY3Jvc3MgZ2xvYmVcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4xMiknO1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgNDsgYysrKSB7XG4gICAgICBjb25zdCBjeU9mZiA9ICgtMC41NSArIGMgKiAwLjM2KSAqIHJhZGl1cztcbiAgICAgIGNvbnN0IGN4T2ZmID0gKCgodGltZVNlYyAqIDE0ICsgYyAqIDc1KSAlIChyYWRpdXMgKiAyLjYpKSAtIHJhZGl1cyAqIDEuMyk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShjeE9mZiwgY3lPZmYsIHJhZGl1cyAqIDAuMzQsIHJhZGl1cyAqIDAuMDU1LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gNC4gU3BoZXJpY2FsIDNEIHNoYWRpbmcgKyBEYXkvTmlnaHQgVGVybWluYXRvciAoc3VubGlnaHQgZnJvbSB0aGUgTEVGVClcbiAgICBjb25zdCBzaGFkZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGN4IC0gcmFkaXVzICogMC40NixcbiAgICAgIGN5IC0gcmFkaXVzICogMC4yLFxuICAgICAgcmFkaXVzICogMC4xMixcbiAgICAgIGN4ICsgcmFkaXVzICogMC4yNSxcbiAgICAgIGN5ICsgcmFkaXVzICogMC4xLFxuICAgICAgcmFkaXVzICogMS40NSxcbiAgICApO1xuICAgIHNoYWRlLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1MiwgMjM1LCAwLjE4KScpO1xuICAgIHNoYWRlLmFkZENvbG9yU3RvcCgwLjUyLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIHNoYWRlLmFkZENvbG9yU3RvcCgwLjg0LCAncmdiYSg1LCAxMCwgMjYsIDAuNDgpJyk7XG4gICAgc2hhZGUuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMsIDYsIDE4LCAwLjc4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzaGFkZTtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSByYWRpdXMsIGN5IC0gcmFkaXVzLCByYWRpdXMgKiAyLCByYWRpdXMgKiAyKTtcblxuICAgIC8vIENyaXNwIHN1bmxpdCBpbm5lciByaW1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMgLSAxLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpbmdzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICB2aXN1YWxUaWx0UmFkOiBudW1iZXIsXG4gICAgZGVuc2l0eTogbnVtYmVyLFxuICAgIGhhbGY6ICdiYWNrJyB8ICdmcm9udCcsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5yb3RhdGUodmlzdWFsVGlsdFJhZCk7XG5cbiAgICBjb25zdCBzdGFydEFuZyA9IGhhbGYgPT09ICdiYWNrJyA/IE1hdGguUEkgOiAwO1xuICAgIGNvbnN0IGVuZEFuZyA9IGhhbGYgPT09ICdiYWNrJyA/IE1hdGguUEkgKiAyIDogTWF0aC5QSTtcblxuICAgIGNvbnN0IGJhbmRzID0gW1xuICAgICAgeyByeDogcmFkaXVzICogMS4zNiwgcnk6IHJhZGl1cyAqIDAuMzIsIHc6IHJhZGl1cyAqIDAuMTIsIGNvbDogYHJnYmEoMjU0LCAyNDAsIDEzOCwgJHswLjMyICogZGVuc2l0eX0pYCB9LFxuICAgICAgeyByeDogcmFkaXVzICogMS41NCwgcnk6IHJhZGl1cyAqIDAuMzYsIHc6IHJhZGl1cyAqIDAuMTYsIGNvbDogYHJnYmEoMjUzLCAyMjQsIDcxLCAkezAuNDYgKiBkZW5zaXR5fSlgIH0sXG4gICAgICB7IHJ4OiByYWRpdXMgKiAxLjc0LCByeTogcmFkaXVzICogMC40MSwgdzogcmFkaXVzICogMC4wOSwgY29sOiBgcmdiYSgxODYsIDIzMCwgMjUzLCAkezAuMzUgKiBkZW5zaXR5fSlgIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgYiBvZiBiYW5kcykge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYi5jb2w7XG4gICAgICBjdHgubGluZVdpZHRoID0gYi53O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgYi5yeCwgYi5yeSwgMCwgc3RhcnRBbmcsIGVuZEFuZyk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBeGlhbFZlY3RvcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgdmlzdWFsVGlsdFJhZDogbnVtYmVyLFxuICAgIHNuYXA6IFNpbVNuYXBzaG90LFxuICAgIGNvbXBhY3Q6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGF4aXNMZW4gPSByYWRpdXMgKiAxLjM2O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG5cbiAgICAvLyBWZXJ0aWNhbCBvcmJpdGFsLW5vcm1hbCByZWZlcmVuY2UgZGFzaGVkIGxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjMyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDVdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAtYXhpc0xlbik7XG4gICAgY3R4LmxpbmVUbygwLCBheGlzTGVuICogMC42NSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBBbmdsZSBhcmMgYmV0d2VlbiB2ZXJ0aWNhbCBub3JtYWwgYW5kIHRpbHRlZCBheGlzXG4gICAgaWYgKE1hdGguYWJzKHZpc3VhbFRpbHRSYWQpID4gMC4wNCkge1xuICAgICAgY29uc3QgYXJjUiA9IHJhZGl1cyAqIDAuNjY7XG4gICAgICBjb25zdCBzdGFydEEgPSAtTWF0aC5QSSAvIDI7XG4gICAgICBjb25zdCBlbmRBID0gLU1hdGguUEkgLyAyICsgdmlzdWFsVGlsdFJhZDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNuYXAud29iYmxlQWN0aXZlID8gJyNmYmJmMjQnIDogJyMzOGJkZjgnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIGFyY1IsIE1hdGgubWluKHN0YXJ0QSwgZW5kQSksIE1hdGgubWF4KHN0YXJ0QSwgZW5kQSkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEdsb3dpbmcgdGlsdGVkIHNwaW4gYXhpc1xuICAgIGN0eC5yb3RhdGUodmlzdWFsVGlsdFJhZCk7XG4gICAgY29uc3QgYXhpc0NvbG9yID0gc25hcC53b2JibGVBY3RpdmUgPyAnI2ZiYmYyNCcgOiAnIzM4YmRmOCc7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gYXhpc0NvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYXhpc0NvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgLWF4aXNMZW4pO1xuICAgIGN0eC5saW5lVG8oMCwgYXhpc0xlbik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTm9ydGggQXJyb3doZWFkXG4gICAgY3R4LmZpbGxTdHlsZSA9IGF4aXNDb2xvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAtYXhpc0xlbiAtIDcpO1xuICAgIGN0eC5saW5lVG8oLTUuNSwgLWF4aXNMZW4gKyA0KTtcbiAgICBjdHgubGluZVRvKDUuNSwgLWF4aXNMZW4gKyA0KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFNvdXRoIFBvbGUgZG90XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgYXhpc0xlbiwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBDcmlzcCBOIC8gUyBwb2xlIGxhYmVscyAodW5yb3RhdGVkIGZvciByZWFkYWJpbGl0eSlcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoMCwgLWF4aXNMZW4gLSAxNik7XG4gICAgY3R4LnJvdGF0ZSgtdmlzdWFsVGlsdFJhZCk7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTJ9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjb25zdCBsYWJlbCA9IHNuYXAud29iYmxlQWN0aXZlXG4gICAgICA/IGBOIFx1MjAyMiAke3NuYXAuZWZmZWN0aXZlVGlsdC50b0ZpeGVkKDEpfVx1MDBCMCBXT0JCTEVgXG4gICAgICA6IGBOIFx1MjAyMiAke3NuYXAuZWZmZWN0aXZlVGlsdC50b0ZpeGVkKDEpfVx1MDBCMGA7XG4gICAgY29uc3QgcGFkWCA9IDc7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMCwgMTYsIDM0LCAwLjg0KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc25hcC53b2JibGVBY3RpdmUgPyAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNyknIDogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC10dyAvIDIgLSBwYWRYLCAtMTAsIHR3ICsgcGFkWCAqIDIsIDIwLCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc25hcC53b2JibGVBY3RpdmUgPyAnI2ZkZTY4YScgOiAnI2UwZjJmZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsLCAwLCAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TW9vbk9yYml0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByeDogbnVtYmVyLFxuICAgIHJ5OiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTY3LCAxMzksIDI1MCwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjM7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA2XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNb29uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIG14OiBudW1iZXIsXG4gICAgbXk6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgcGxhbmV0WDogbnVtYmVyLFxuICAgIHBsYW5ldFk6IG51bWJlcixcbiAgICBmbGFyZVN0cmVuZ3RoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gU3VidGxlIGdyYXZpdGF0aW9uYWwgc3RhYmlsaXppbmcgdGV0aGVyIHNoaW1tZXJcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjcsIDEzOSwgMjUwLCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhteCwgbXkpO1xuICAgIGN0eC5saW5lVG8ocGxhbmV0WCwgcGxhbmV0WSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChteCAtIHIgKiAwLjM1LCBteSAtIHIgKiAwLjI1LCByICogMC4xLCBteCwgbXksIHIpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGZsYXJlU3RyZW5ndGggPiAwLjMgPyAnI2ZlZjNjNycgOiAnI2YxZjVmOScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICcjOTRhM2I4Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMzMzQxNTUnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhteCwgbXksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gTW9vbiBjcmF0ZXJzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUxLCA2NSwgODUsIDAuMzUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhteCAtIHIgKiAwLjIyLCBteSAtIHIgKiAwLjEsIHIgKiAwLjIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYyhteCArIHIgKiAwLjI1LCBteSArIHIgKiAwLjI0LCByICogMC4xNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09yYml0YWxNaW5pVmlldyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc25hcDogU2ltU25hcHNob3QsXG4gICAgcGFyYW1zOiBTaW1QYXJhbXMsXG4gICAgdGltZVNlYzogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIEdsYXNzIGNhcmQgYmFja2Ryb3BcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE3LCAzNiwgMC44MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBzbmFwLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnXG4gICAgICAgID8gJ3JnYmEoMjUxLCAxNDYsIDYwLCAwLjc4KSdcbiAgICAgICAgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDEyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEhlYWRlclxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ09SQklUQUwgVklFVycsIHggKyAxMCwgeSArIDE2KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGBlID0gJHtwYXJhbXMuZWNjZW50cmljaXR5LnRvRml4ZWQoMil9YCwgeCArIHcgLSAxMCwgeSArIDE2KTtcblxuICAgIC8vIEVsbGlwc2UgY2VudGVyZWQgaW4gbG93ZXIgYXJlYSBvZiBtaW5pLXZpZXdcbiAgICBjb25zdCBveCA9IHggKyB3ICogMC41O1xuICAgIGNvbnN0IG95ID0geSArIGggKiAwLjU3O1xuICAgIGNvbnN0IGEgPSB3ICogMC4zNztcbiAgICBjb25zdCBlID0gcGFyYW1zLmVjY2VudHJpY2l0eTtcbiAgICBjb25zdCBiID0gTWF0aC5tYXgoMTQsIGEgKiBNYXRoLnNxcnQoMSAtIGUgKiBlKSk7XG4gICAgY29uc3QgZm9jdXNPZmZzZXQgPSBhICogZTtcblxuICAgIC8vIEVsbGlwc2Ugb3JiaXQgcGF0aFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKG94LCBveSwgYSwgYiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEhvc3QgU3RhciBhdCBmb2N1c1xuICAgIGNvbnN0IHN0YXJYID0gb3ggLSBmb2N1c09mZnNldDtcbiAgICBjb25zdCBzdGFyWSA9IG95O1xuICAgIGNvbnN0IHN0YXJSID0gOCArIHNuYXAuZmxhcmVTdHJlbmd0aCAqIDQgKyBNYXRoLnNpbih0aW1lU2VjICogNSkgKiAwLjY7XG4gICAgY29uc3Qgc3RhckdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3RhclgsIHN0YXJZLCAxLCBzdGFyWCwgc3RhclksIHN0YXJSICogMi4yKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZiZWInKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMC40LCBzbmFwLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnID8gJyNmYjcxODUnIDogJyNmYmJmMjQnKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjUxLCAxOTEsIDM2LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdGFyR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzdGFyWCwgc3RhclksIHN0YXJSICogMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFBsYW5ldCBwb3NpdGlvbiBvbiBlbGxpcHNlXG4gICAgY29uc3QgdGhldGEgPSBzbmFwLm9yYml0YWxBbmdsZSAtIE1hdGguUEkgKiAwLjQ1O1xuICAgIGNvbnN0IHJOb3JtID0gKDEgLSBlICogZSkgLyAoMSArIGUgKiBNYXRoLmNvcyh0aGV0YSkpO1xuICAgIGNvbnN0IHB4ID0gc3RhclggKyBNYXRoLmNvcyh0aGV0YSkgKiByTm9ybSAqIGE7XG4gICAgY29uc3QgcHkgPSBzdGFyWSArIE1hdGguc2luKHRoZXRhKSAqIHJOb3JtICogYTtcblxuICAgIC8vIFN1bmxpZ2h0IHJheSBmcm9tIHN0YXIgdG8gcGxhbmV0XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIHNuYXAuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZSdcbiAgICAgICAgPyAncmdiYSgyNTEsIDExMywgMTMzLCAwLjY1KSdcbiAgICAgICAgOiAncmdiYSgyNTMsIDIyNCwgNzEsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN0YXJYLCBzdGFyWSk7XG4gICAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gUGxhbmV0IGRvdFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlMGYyZmUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocHgsIHB5LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBGb290ZXIgc2Vhc29uICsgZGlzdGFuY2VcbiAgICBjdHguZmlsbFN0eWxlID0gJyNjYmQ1ZTEnO1xuICAgIGN0eC5mb250ID0gJzEwcHggXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoc25hcC5zZWFzb25MYWJlbCwgeCArIDEwLCB5ICsgaCAtIDgpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3NuYXAub3JiaXRhbERpc3RhbmNlLnRvRml4ZWQoMil9IEFVYCwgeCArIHcgLSAxMCwgeSArIGggLSA4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJBREdFUywgQkFER0VfTUFQLCBDT05DRVBUUywgVFVUT1JJQUxfU1RFUFMsIGRyYXdUdXRvcmlhbERpYWdyYW0gfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBCYWRnZUlkLCBDb25jZXB0SWQsIFNjcmVlblN0YXRlLCBTaW1QYXJhbXMsIFNpbVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0TGFiOiAoKSA9PiB2b2lkO1xuICBvbkZpbmlzaFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvblBhcmFtQ2hhbmdlOiAocGFydGlhbDogUGFydGlhbDxTaW1QYXJhbXM+LCB0cmlnZ2VyQ29uY2VwdD86IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgb25SZXNldDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkRpc21pc3NDb25jZXB0OiAoKSA9PiB2b2lkO1xuICBvbk9wZW5UdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25DbGlja1NmeDogKCkgPT4gdm9pZDtcbiAgb25UaWNrU2Z4OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiVUkge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNiOiBVSUNhbGxiYWNrcztcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMYXllciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbENhbnZhcyE6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQ3R4ITogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHR1dG9yaWFsVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN1YnRpdGxlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCb2R5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXAhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbERvdHMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFByZXZCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbE5leHRCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRDb250ZW50ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFkZ2VzTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWRnZXNHcmlkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RFbCE6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFRlbGVtZXRyeSByZWZzXG4gIHByaXZhdGUgc2Vhc29uVGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGV2ZW50UGlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhZGdlQ291bnRFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG5vcnRoVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbm9ydGhCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlcVZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxQmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc291dGhWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzb3V0aEJhciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhhYlZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhhYkJhciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YWJWYWwhOiBIVE1MRWxlbWVudDtcblxuICAvLyBDb250cm9sIHJlZnNcbiAgcHJpdmF0ZSB0aWx0U2xpZGVyITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB0aWx0UmVhZG91dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVjY1NsaWRlciE6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgZWNjUmVhZG91dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9jZWFuU2xpZGVyITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBvY2VhblJlYWRvdXQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByaW5nU2xpZGVyITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByaW5nUmVhZG91dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vb25CdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXVzZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHByZXNldEJ0bnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGVlZEJ0bnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcblxuICBwcml2YXRlIG1vYmlsZVRhYjogJ2NsaW1hdGUnIHwgJ2RlZmVuc2VzJyA9ICdjbGltYXRlJztcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwID0gMDtcblxuICBjb25zdHJ1Y3Rvcihyb290OiBIVE1MRWxlbWVudCwgY2I6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmNiID0gY2I7XG4gICAgdGhpcy5idWlsZERPTSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERPTSgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPCEtLSBUSVRMRSBPVkVSTEFZIC0tPlxuICAgICAgPGRpdiBpZD1cInRpdGxlLW92ZXJsYXlcIiBjbGFzcz1cIm92ZXJsYXkgdGl0bGUtb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1leWVicm93XCI+S1x1MjAxMzEyIFBMQU5FVEFSWSBDTElNQVRFIFNBTkRCT1g8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+RVhPUExBTkVUIFRJTFQgTEFCPC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXRhZ2xpbmVcIj5cbiAgICAgICAgICAgIFRpbHQgYW4gb2NlYW4gd29ybGQgZnJvbSAwXHUwMEIwIHRvIDkwXHUwMEIwLCBzdHJldGNoIGl0cyBvcmJpdCwgYW5kIGRpc2NvdmVyIGhvdyBheGlhbCB0aWx0LFxuICAgICAgICAgICAgb2NlYW5zLCByaW5ncywgYW5kIGdpYW50IG1vb25zIHNjdWxwdCB3aWxkIGFsaWVuIHNlYXNvbnMuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1sZWdlbmRcIj5cbiAgICAgICAgICAgIDxzcGFuPlx1Mjc0NFx1RkUwRiBJY3kgQmVsdHM8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5cdUQ4M0NcdURGMEQgSGFiaXRhYmxlIFpvbmVzPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+XHUyNjAwXHVGRTBGIEJha2luZyBQb2xlczwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWxhdW5jaFwiIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLWxhdW5jaFwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgIExhdW5jaCBMYWJcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBJTi1HQU1FIEhVRCAtLT5cbiAgICAgIDxkaXYgaWQ9XCJodWQtbGF5ZXJcIiBjbGFzcz1cImh1ZC1sYXllciBoaWRkZW5cIj5cbiAgICAgICAgPCEtLSBUb3AtTGVmdCBTdGF0dXMgJiBBY3Rpb25zIC0tPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9wLWJhclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0dXMtcGlsbFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0dXMtZG90XCI+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJzZWFzb24tdGV4dFwiPlllYXIgMSBcdTIwMjIgRGF5IDEgXHUyMDIyIE4uIFNwcmluZzwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGlkPVwiZXZlbnQtcGlsbFwiIGNsYXNzPVwiZXZlbnQtcGlsbCBoaWRkZW5cIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidG9wLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tYmFkZ2VzXCIgY2xhc3M9XCJidG4tY2hpcFwiIHR5cGU9XCJidXR0b25cIiB0aXRsZT1cIkhhYml0YWJpbGl0eSBCYWRnZXMgJiBTdW1tYXJ5IENhcmRzXCI+XG4gICAgICAgICAgICAgIFx1RDgzQ1x1REZDNiA8c3BhbiBpZD1cImJhZGdlLWNvdW50XCI+MC82PC9zcGFuPlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWd1aWRlXCIgY2xhc3M9XCJidG4tY2hpcFwiIHR5cGU9XCJidXR0b25cIiB0aXRsZT1cIkludGVyYWN0aXZlIFR1dG9yaWFsXCI+XG4gICAgICAgICAgICAgID8gR3VpZGVcbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1tdXRlXCIgY2xhc3M9XCJidG4tY2hpcCBidG4taWNvblwiIHR5cGU9XCJidXR0b25cIiB0aXRsZT1cIlRvZ2dsZSBBdWRpb1wiPlxuICAgICAgICAgICAgICBcdUQ4M0RcdUREMEFcbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8IS0tIEJvdHRvbS1MZWZ0IFRlbXBlcmF0dXJlICYgSGFiaXRhYmlsaXR5IEdhdWdlcyAtLT5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlcy1wYW5lbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtbGFiZWxcIj5OLiBQb2xlPC9zcGFuPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXRyYWNrXCI+PGRpdiBpZD1cImJhci1ub3J0aFwiIGNsYXNzPVwiZ2F1Z2UtZmlsbFwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ2YWwtbm9ydGhcIiBjbGFzcz1cImdhdWdlLXZhbFwiPi0xMFx1MDBCMEM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXVnZS1sYWJlbFwiPkVxdWF0b3I8L3NwYW4+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtdHJhY2tcIj48ZGl2IGlkPVwiYmFyLWVxXCIgY2xhc3M9XCJnYXVnZS1maWxsXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBpZD1cInZhbC1lcVwiIGNsYXNzPVwiZ2F1Z2UtdmFsXCI+MjVcdTAwQjBDPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtbGFiZWxcIj5TLiBQb2xlPC9zcGFuPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXRyYWNrXCI+PGRpdiBpZD1cImJhci1zb3V0aFwiIGNsYXNzPVwiZ2F1Z2UtZmlsbFwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ2YWwtc291dGhcIiBjbGFzcz1cImdhdWdlLXZhbFwiPi0xMlx1MDBCMEM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLWRpdmlkZXJcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2Utcm93IGhhYi1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtbGFiZWxcIj5IYWJpdGFibGU8L3NwYW4+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtdHJhY2sgaGFiLXRyYWNrXCI+PGRpdiBpZD1cImJhci1oYWJcIiBjbGFzcz1cImdhdWdlLWZpbGwgaGFiLWZpbGxcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwidmFsLWhhYlwiIGNsYXNzPVwiZ2F1Z2UtdmFsIGhhYi12YWxcIj42OCU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YWJpbGl0eS1saW5lXCI+XG4gICAgICAgICAgICA8c3Bhbj5DbGltYXRlIFN0YWJpbGl0eTwvc3Bhbj5cbiAgICAgICAgICAgIDxzdHJvbmcgaWQ9XCJ2YWwtc3RhYlwiPjc2JTwvc3Ryb25nPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8IS0tIFJpZ2h0LVNpZGUgLyBCb3R0b20gQ29udHJvbCBEb2NrIC0tPlxuICAgICAgICA8YXNpZGUgY2xhc3M9XCJjb250cm9sLWRvY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9iaWxlLXRhYnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0YWItYnRuIGFjdGl2ZVwiIGRhdGEtdGFiPVwiY2xpbWF0ZVwiIHR5cGU9XCJidXR0b25cIj5PcmJpdCAmIFRpbHQ8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0YWItYnRuXCIgZGF0YS10YWI9XCJkZWZlbnNlc1wiIHR5cGU9XCJidXR0b25cIj5PY2VhbnMgJiBTaGllbGRzPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZG9jay1zZWN0aW9uXCIgZGF0YS1zZWN0aW9uPVwiY2xpbWF0ZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtZ3JvdXBcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPGxhYmVsIGZvcj1cInNsaWRlci10aWx0XCI+QXhpYWwgVGlsdCAoT2JsaXF1aXR5KTwvbGFiZWw+XG4gICAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJyZWFkb3V0LXRpbHRcIiBjbGFzcz1cImNvbnRyb2wtdmFsXCI+MjMuNVx1MDBCMDwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsaWRlci10aWx0XCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjkwXCIgc3RlcD1cIjAuNVwiIHZhbHVlPVwiMjMuNVwiIC8+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcmVzZXQtcm93XCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByZXNldC1idG5cIiBkYXRhLXRpbHQ9XCIwXCIgdHlwZT1cImJ1dHRvblwiPjBcdTAwQjAgU3ByaW5nPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByZXNldC1idG4gYWN0aXZlXCIgZGF0YS10aWx0PVwiMjMuNVwiIHR5cGU9XCJidXR0b25cIj4yMy41XHUwMEIwIEVhcnRoPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByZXNldC1idG5cIiBkYXRhLXRpbHQ9XCI2MFwiIHR5cGU9XCJidXR0b25cIj42MFx1MDBCMCBXaWxkPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByZXNldC1idG5cIiBkYXRhLXRpbHQ9XCI4NVwiIHR5cGU9XCJidXR0b25cIj44NVx1MDBCMCBVcmFudXM8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtZ3JvdXBcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPGxhYmVsIGZvcj1cInNsaWRlci1lY2NcIj5PcmJpdGFsIEVjY2VudHJpY2l0eTwvbGFiZWw+XG4gICAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJyZWFkb3V0LWVjY1wiIGNsYXNzPVwiY29udHJvbC12YWxcIj4wLjA1PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGlucHV0IGlkPVwic2xpZGVyLWVjY1wiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIwLjZcIiBzdGVwPVwiMC4wMVwiIHZhbHVlPVwiMC4wNVwiIC8+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb2NrLXNlY3Rpb25cIiBkYXRhLXNlY3Rpb249XCJkZWZlbnNlc1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtZ3JvdXBcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPGxhYmVsIGZvcj1cInNsaWRlci1vY2VhblwiPk9jZWFuIEhlYXQgQ2FwYWNpdHk8L2xhYmVsPlxuICAgICAgICAgICAgICAgIDxzcGFuIGlkPVwicmVhZG91dC1vY2VhblwiIGNsYXNzPVwiY29udHJvbC12YWxcIj42NSU8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8aW5wdXQgaWQ9XCJzbGlkZXItb2NlYW5cIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwLjFcIiBtYXg9XCIxXCIgc3RlcD1cIjAuMDVcIiB2YWx1ZT1cIjAuNjVcIiAvPlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLWdyb3VwXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgIDxsYWJlbCBmb3I9XCJzbGlkZXItcmluZ1wiPlBsYW5ldGFyeSBSaW5nIFNoYWRlPC9sYWJlbD5cbiAgICAgICAgICAgICAgICA8c3BhbiBpZD1cInJlYWRvdXQtcmluZ1wiIGNsYXNzPVwiY29udHJvbC12YWxcIj4wJTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsaWRlci1yaW5nXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjFcIiBzdGVwPVwiMC4wNVwiIHZhbHVlPVwiMFwiIC8+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtZ3JvdXAgbW9vbi1ncm91cFwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW1vb25cIiBjbGFzcz1cIm1vb24tdG9nZ2xlIGFjdGl2ZVwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vb24taWNvblwiPlx1RDgzQ1x1REYxOTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vb24tdGV4dFwiPlxuICAgICAgICAgICAgICAgICAgPHN0cm9uZz5HaWFudCBNb29uIFN0YWJpbGl6ZXI8L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAgIDxzbWFsbCBpZD1cIm1vb24tc3ViXCI+T04gXHUyMDE0IEF4aXMgTG9ja2VkIFN0ZWFkeTwvc21hbGw+XG4gICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNpbS1jb250cm9sc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1wYXVzZVwiIGNsYXNzPVwic2ltLWJ0blwiIHR5cGU9XCJidXR0b25cIj5cdTIzRjggUGF1c2U8L2J1dHRvbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVlZC1ncm91cFwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3BlZWQtYnRuIGFjdGl2ZVwiIGRhdGEtc3BlZWQ9XCIxXCIgdHlwZT1cImJ1dHRvblwiPjFcdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNwZWVkLWJ0blwiIGRhdGEtc3BlZWQ9XCIyXCIgdHlwZT1cImJ1dHRvblwiPjJcdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNwZWVkLWJ0blwiIGRhdGEtc3BlZWQ9XCI0XCIgdHlwZT1cImJ1dHRvblwiPjRcdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1yZXNldFwiIGNsYXNzPVwic2ltLWJ0biBzaW0tcmVzZXRcIiB0eXBlPVwiYnV0dG9uXCI+XHUyMUJBIFJlc2V0PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvYXNpZGU+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBCQURHRSBVTkxPQ0sgVE9BU1QgLS0+XG4gICAgICA8ZGl2IGlkPVwiYmFkZ2UtdG9hc3RcIiBjbGFzcz1cImJhZGdlLXRvYXN0IGhpZGRlblwiIHJvbGU9XCJzdGF0dXNcIj48L2Rpdj5cblxuICAgICAgPCEtLSBBTklNQVRFRCBTSURFLUJZLVNJREUgT05CT0FSRElORyBUVVRPUklBTCBNT0RBTCAtLT5cbiAgICAgIDxkaXYgaWQ9XCJ0dXRvcmlhbC1tb2RhbFwiIGNsYXNzPVwib3ZlcmxheSBtb2RhbC1iYWNrZHJvcCBoaWRkZW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgdHV0b3JpYWwtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10b3BcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+SU5URVJBQ1RJVkUgTEFCIEJSSUVGSU5HPC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBpZD1cInR1dC10aXRsZVwiIGNsYXNzPVwibW9kYWwtdGl0bGVcIj48L2gyPlxuICAgICAgICAgICAgICA8ZGl2IGlkPVwidHV0LXN1YnRpdGxlXCIgY2xhc3M9XCJtb2RhbC1zdWJ0aXRsZVwiPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXR1dC1za2lwXCIgY2xhc3M9XCJidG4tZ2hvc3RcIiB0eXBlPVwiYnV0dG9uXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxjYW52YXMgaWQ9XCJ0dXQtY2FudmFzXCIgY2xhc3M9XCJ0dXQtY2FudmFzXCIgd2lkdGg9XCI1MjBcIiBoZWlnaHQ9XCIxOTBcIj48L2NhbnZhcz5cbiAgICAgICAgICA8cCBpZD1cInR1dC1ib2R5XCIgY2xhc3M9XCJtb2RhbC1ib2R5XCI+PC9wPlxuICAgICAgICAgIDxkaXYgaWQ9XCJ0dXQtdGlwXCIgY2xhc3M9XCJ0dXQtdGlwXCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPGRpdiBpZD1cInR1dC1kb3RzXCIgY2xhc3M9XCJ0dXQtZG90c1wiPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLW5hdlwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXR1dC1wcmV2XCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkJhY2s8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10dXQtbmV4dFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+TmV4dDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gSU4tR0FNRSBFRFVDQVRJT05BTCBDT05DRVBUIFBPUC1VUCAtLT5cbiAgICAgIDxkaXYgaWQ9XCJjb25jZXB0LW1vZGFsXCIgY2xhc3M9XCJvdmVybGF5IG1vZGFsLWJhY2tkcm9wIGhpZGRlblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCBjb25jZXB0LWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGlkPVwiY29uY2VwdC1jb250ZW50XCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtZm9vdGVyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNvbmNlcHQtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBIQUJJVEFCSUxJVFkgQkFER0VTICYgU1VNTUFSWSBDQVJEUyBNT0RBTCAtLT5cbiAgICAgIDxkaXYgaWQ9XCJiYWRnZXMtbW9kYWxcIiBjbGFzcz1cIm92ZXJsYXkgbW9kYWwtYmFja2Ryb3AgaGlkZGVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGJhZGdlcy1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRvcFwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5DTElNQVRFIERJU0NPVkVSWSBMT0c8L2Rpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5IYWJpdGFiaWxpdHkgQmFkZ2VzICYgU3VtbWFyeSBDYXJkczwvaDI+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tYmFkZ2VzLWNsb3NlXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkNsb3NlPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBpZD1cImJhZGdlcy1ncmlkXCIgY2xhc3M9XCJiYWRnZXMtZ3JpZFwiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucSgnI3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmh1ZExheWVyID0gdGhpcy5xKCcjaHVkLWxheWVyJyk7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsID0gdGhpcy5xKCcjdHV0b3JpYWwtbW9kYWwnKTtcbiAgICB0aGlzLnR1dG9yaWFsQ2FudmFzID0gdGhpcy5xKCcjdHV0LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMudHV0b3JpYWxDdHggPSB0aGlzLnR1dG9yaWFsQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICAgIHRoaXMudHV0b3JpYWxUaXRsZSA9IHRoaXMucSgnI3R1dC10aXRsZScpO1xuICAgIHRoaXMudHV0b3JpYWxTdWJ0aXRsZSA9IHRoaXMucSgnI3R1dC1zdWJ0aXRsZScpO1xuICAgIHRoaXMudHV0b3JpYWxCb2R5ID0gdGhpcy5xKCcjdHV0LWJvZHknKTtcbiAgICB0aGlzLnR1dG9yaWFsVGlwID0gdGhpcy5xKCcjdHV0LXRpcCcpO1xuICAgIHRoaXMudHV0b3JpYWxEb3RzID0gdGhpcy5xKCcjdHV0LWRvdHMnKTtcbiAgICB0aGlzLnR1dG9yaWFsUHJldkJ0biA9IHRoaXMucSgnI2J0bi10dXQtcHJldicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudHV0b3JpYWxOZXh0QnRuID0gdGhpcy5xKCcjYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNvbmNlcHRNb2RhbCA9IHRoaXMucSgnI2NvbmNlcHQtbW9kYWwnKTtcbiAgICB0aGlzLmNvbmNlcHRDb250ZW50ID0gdGhpcy5xKCcjY29uY2VwdC1jb250ZW50Jyk7XG4gICAgdGhpcy5iYWRnZXNNb2RhbCA9IHRoaXMucSgnI2JhZGdlcy1tb2RhbCcpO1xuICAgIHRoaXMuYmFkZ2VzR3JpZCA9IHRoaXMucSgnI2JhZGdlcy1ncmlkJyk7XG4gICAgdGhpcy50b2FzdEVsID0gdGhpcy5xKCcjYmFkZ2UtdG9hc3QnKTtcblxuICAgIHRoaXMuc2Vhc29uVGV4dCA9IHRoaXMucSgnI3NlYXNvbi10ZXh0Jyk7XG4gICAgdGhpcy5ldmVudFBpbGwgPSB0aGlzLnEoJyNldmVudC1waWxsJyk7XG4gICAgdGhpcy5iYWRnZUNvdW50RWwgPSB0aGlzLnEoJyNiYWRnZS1jb3VudCcpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMucSgnI2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLm5vcnRoVmFsID0gdGhpcy5xKCcjdmFsLW5vcnRoJyk7XG4gICAgdGhpcy5ub3J0aEJhciA9IHRoaXMucSgnI2Jhci1ub3J0aCcpO1xuICAgIHRoaXMuZXFWYWwgPSB0aGlzLnEoJyN2YWwtZXEnKTtcbiAgICB0aGlzLmVxQmFyID0gdGhpcy5xKCcjYmFyLWVxJyk7XG4gICAgdGhpcy5zb3V0aFZhbCA9IHRoaXMucSgnI3ZhbC1zb3V0aCcpO1xuICAgIHRoaXMuc291dGhCYXIgPSB0aGlzLnEoJyNiYXItc291dGgnKTtcbiAgICB0aGlzLmhhYlZhbCA9IHRoaXMucSgnI3ZhbC1oYWInKTtcbiAgICB0aGlzLmhhYkJhciA9IHRoaXMucSgnI2Jhci1oYWInKTtcbiAgICB0aGlzLnN0YWJWYWwgPSB0aGlzLnEoJyN2YWwtc3RhYicpO1xuXG4gICAgdGhpcy50aWx0U2xpZGVyID0gdGhpcy5xKCcjc2xpZGVyLXRpbHQnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMudGlsdFJlYWRvdXQgPSB0aGlzLnEoJyNyZWFkb3V0LXRpbHQnKTtcbiAgICB0aGlzLmVjY1NsaWRlciA9IHRoaXMucSgnI3NsaWRlci1lY2MnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuZWNjUmVhZG91dCA9IHRoaXMucSgnI3JlYWRvdXQtZWNjJyk7XG4gICAgdGhpcy5vY2VhblNsaWRlciA9IHRoaXMucSgnI3NsaWRlci1vY2VhbicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5vY2VhblJlYWRvdXQgPSB0aGlzLnEoJyNyZWFkb3V0LW9jZWFuJyk7XG4gICAgdGhpcy5yaW5nU2xpZGVyID0gdGhpcy5xKCcjc2xpZGVyLXJpbmcnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMucmluZ1JlYWRvdXQgPSB0aGlzLnEoJyNyZWFkb3V0LXJpbmcnKTtcbiAgICB0aGlzLm1vb25CdG4gPSB0aGlzLnEoJyNidG4tbW9vbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucGF1c2VCdG4gPSB0aGlzLnEoJyNidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnByZXNldEJ0bnMgPSBBcnJheS5mcm9tKHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsKCcucHJlc2V0LWJ0bicpKTtcbiAgICB0aGlzLnNwZWVkQnRucyA9IEFycmF5LmZyb20odGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGwoJy5zcGVlZC1idG4nKSk7XG4gIH1cblxuICBwcml2YXRlIHEoc2VsOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oc2VsKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgVUkgZWxlbWVudDogJHtzZWx9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMucSgnI2J0bi1sYXVuY2gnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TGFiKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnEoJyNidG4tdHV0LXNraXAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgdGhpcy5jYi5vbkZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR1dG9yaWFsUHJldkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID4gMCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCAtPSAxO1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy50dXRvcmlhbE5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2Iub25GaW5pc2hUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5xKCcjYnRuLWNvbmNlcHQtb2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgdGhpcy5jYi5vbkRpc21pc3NDb25jZXB0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnEoJyNidG4tYmFkZ2VzJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuYmFkZ2VzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnEoJyNidG4tYmFkZ2VzLWNsb3NlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuYmFkZ2VzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRvYXN0RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuYmFkZ2VzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnEoJyNidG4tZ3VpZGUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIHRoaXMuY2Iub25PcGVuVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy50aWx0U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdCh0aGlzLnRpbHRTbGlkZXIudmFsdWUpO1xuICAgICAgdGhpcy5jYi5vblRpY2tTZngoKTtcbiAgICAgIHRoaXMuY2Iub25QYXJhbUNoYW5nZSh7IGF4aWFsVGlsdDogdmFsIH0sICdvYmxpcXVpdHknKTtcbiAgICB9KTtcblxuICAgIHRoaXMucHJlc2V0QnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC50aWx0IHx8ICcyMy41Jyk7XG4gICAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgICB0aGlzLmNiLm9uUGFyYW1DaGFuZ2UoeyBheGlhbFRpbHQ6IHZhbCB9LCAnb2JsaXF1aXR5Jyk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWNjU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdCh0aGlzLmVjY1NsaWRlci52YWx1ZSk7XG4gICAgICB0aGlzLmNiLm9uVGlja1NmeCgpO1xuICAgICAgdGhpcy5jYi5vblBhcmFtQ2hhbmdlKHsgZWNjZW50cmljaXR5OiB2YWwgfSwgdmFsID49IDAuMTggPyAnZWNjZW50cmljaXR5JyA6IHVuZGVmaW5lZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm9jZWFuU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdCh0aGlzLm9jZWFuU2xpZGVyLnZhbHVlKTtcbiAgICAgIHRoaXMuY2Iub25UaWNrU2Z4KCk7XG4gICAgICB0aGlzLmNiLm9uUGFyYW1DaGFuZ2UoeyBvY2VhbkNhcGFjaXR5OiB2YWwgfSwgJ29jZWFuX2J1ZmZlcicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yaW5nU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdCh0aGlzLnJpbmdTbGlkZXIudmFsdWUpO1xuICAgICAgdGhpcy5jYi5vblRpY2tTZngoKTtcbiAgICAgIHRoaXMuY2Iub25QYXJhbUNoYW5nZSh7IHJpbmdEZW5zaXR5OiB2YWwgfSwgdmFsID49IDAuMiA/ICdyaW5nX3NoYWRvdycgOiB1bmRlZmluZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb29uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkNsaWNrU2Z4KCk7XG4gICAgICBjb25zdCBuZXh0ID0gIXRoaXMubW9vbkJ0bi5jbGFzc0xpc3QuY29udGFpbnMoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5jYi5vblBhcmFtQ2hhbmdlKHsgaGFzTW9vbjogbmV4dCB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucGF1c2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIGNvbnN0IGN1cnJlbnRseVBhdXNlZCA9IHRoaXMucGF1c2VCdG4uZGF0YXNldC5wYXVzZWQgPT09ICd0cnVlJztcbiAgICAgIHRoaXMuY2Iub25QYXJhbUNoYW5nZSh7IHBhdXNlZDogIWN1cnJlbnRseVBhdXNlZCB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3BlZWRCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgICAgY29uc3Qgc3BkID0gcGFyc2VJbnQoYnRuLmRhdGFzZXQuc3BlZWQgfHwgJzEnLCAxMCkgYXMgMSB8IDIgfCA0O1xuICAgICAgICB0aGlzLmNiLm9uUGFyYW1DaGFuZ2UoeyBzcGVlZDogc3BkIH0pO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnEoJyNidG4tcmVzZXQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgdGhpcy5jYi5vblJlc2V0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2JpbGUgcG9ydHJhaXQgdGFic1xuICAgIGNvbnN0IHRhYkJ0bnMgPSBBcnJheS5mcm9tKHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRhYi1idG4nKSk7XG4gICAgdGFiQnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYi5vbkNsaWNrU2Z4KCk7XG4gICAgICAgIHRoaXMubW9iaWxlVGFiID0gKGJ0bi5kYXRhc2V0LnRhYiBhcyAnY2xpbWF0ZScgfCAnZGVmZW5zZXMnKSB8fCAnY2xpbWF0ZSc7XG4gICAgICAgIHRhYkJ0bnMuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiID09PSBidG4pKTtcbiAgICAgICAgdGhpcy5hcHBseU1vYmlsZVRhYnMoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICAgIHRoaXMuYXBwbHlNb2JpbGVUYWJzKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TW9iaWxlVGFicygpOiB2b2lkIHtcbiAgICBjb25zdCBzZWN0aW9ucyA9IEFycmF5LmZyb20odGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuZG9jay1zZWN0aW9uJykpO1xuICAgIHNlY3Rpb25zLmZvckVhY2goKHNlYykgPT4ge1xuICAgICAgc2VjLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1hY3RpdmUnLCBzZWMuZGF0YXNldC5zZWN0aW9uID09PSB0aGlzLm1vYmlsZVRhYik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogU2NyZWVuU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0dXRvcmlhbCcpO1xuICAgIGlmIChzY3JlZW4gPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0b3JpYWxTdWJ0aXRsZS50ZXh0Q29udGVudCA9IHN0ZXAuc3VidGl0bGU7XG4gICAgdGhpcy50dXRvcmlhbEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy50dXRvcmlhbFRpcC50ZXh0Q29udGVudCA9IGBMYWIgVGlwOiAke3N0ZXAudGlwfWA7XG4gICAgdGhpcy50dXRvcmlhbFByZXZCdG4uZGlzYWJsZWQgPSB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMDtcbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBFeHBsb3JpbmcnIDogJ05leHQnO1xuXG4gICAgdGhpcy50dXRvcmlhbERvdHMuaW5uZXJIVE1MID0gVFVUT1JJQUxfU1RFUFMubWFwKFxuICAgICAgKF8sIGlkeCkgPT4gYDxzcGFuIGNsYXNzPVwidHV0LWRvdCAke2lkeCA9PT0gdGhpcy50dXRvcmlhbFN0ZXAgPyAnYWN0aXZlJyA6ICcnfVwiPjwvc3Bhbj5gLFxuICAgICkuam9pbignJyk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyVHV0b3JpYWxBbmltYXRpb24odGltZVNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICBkcmF3VHV0b3JpYWxEaWFncmFtKFxuICAgICAgdGhpcy50dXRvcmlhbEN0eCxcbiAgICAgIHRoaXMudHV0b3JpYWxDYW52YXMud2lkdGgsXG4gICAgICB0aGlzLnR1dG9yaWFsQ2FudmFzLmhlaWdodCxcbiAgICAgIHN0ZXAubW9kZSxcbiAgICAgIHRpbWVTZWMsXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdChpZDogQ29uY2VwdElkIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghaWQpIHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjID0gQ09OQ0VQVFNbaWRdO1xuICAgIHRoaXMuY29uY2VwdENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtaGVhZGVyXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY29uY2VwdC1pY29uXCIgc3R5bGU9XCJib3JkZXItY29sb3I6JHtjLmFjY2VudH1cIj4ke2MuaWNvbn08L3NwYW4+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtdGVybVwiIHN0eWxlPVwiY29sb3I6JHtjLmFjY2VudH1cIj4ke2MudGVybX08L2Rpdj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJjb25jZXB0LXRpdGxlXCI+JHtjLnRpdGxlfTwvaDM+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ibG9ja1wiPlxuICAgICAgICA8c3Ryb25nPldoYXQgaXQgbWVhbnM6PC9zdHJvbmc+XG4gICAgICAgIDxwPiR7Yy5wbGFpbkRlZmluaXRpb259PC9wPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ibG9ja1wiPlxuICAgICAgICA8c3Ryb25nPkluIFlvdXIgTGFiOjwvc3Ryb25nPlxuICAgICAgICA8cD4ke2MuaW5HYW1lRWZmZWN0fTwvcD5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtYmxvY2sgcmVhbC13b3JsZFwiPlxuICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgU3BhY2UgTGluazo8L3N0cm9uZz5cbiAgICAgICAgPHA+JHtjLnJlYWxXb3JsZExpbmt9PC9wPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jQ29udHJvbHMocGFyYW1zOiBTaW1QYXJhbXMpOiB2b2lkIHtcbiAgICB0aGlzLnRpbHRTbGlkZXIudmFsdWUgPSBTdHJpbmcocGFyYW1zLmF4aWFsVGlsdCk7XG4gICAgdGhpcy50aWx0UmVhZG91dC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5heGlhbFRpbHQudG9GaXhlZCgxKX1cdTAwQjBgO1xuXG4gICAgdGhpcy5wcmVzZXRCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC50aWx0IHx8ICctMScpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIE1hdGguYWJzKHRhcmdldCAtIHBhcmFtcy5heGlhbFRpbHQpIDwgMC42KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWNjU2xpZGVyLnZhbHVlID0gU3RyaW5nKHBhcmFtcy5lY2NlbnRyaWNpdHkpO1xuICAgIHRoaXMuZWNjUmVhZG91dC50ZXh0Q29udGVudCA9IHBhcmFtcy5lY2NlbnRyaWNpdHkudG9GaXhlZCgyKTtcblxuICAgIHRoaXMub2NlYW5TbGlkZXIudmFsdWUgPSBTdHJpbmcocGFyYW1zLm9jZWFuQ2FwYWNpdHkpO1xuICAgIHRoaXMub2NlYW5SZWFkb3V0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwYXJhbXMub2NlYW5DYXBhY2l0eSAqIDEwMCl9JWA7XG5cbiAgICB0aGlzLnJpbmdTbGlkZXIudmFsdWUgPSBTdHJpbmcocGFyYW1zLnJpbmdEZW5zaXR5KTtcbiAgICB0aGlzLnJpbmdSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwYXJhbXMucmluZ0RlbnNpdHkgKiAxMDApfSVgO1xuXG4gICAgdGhpcy5tb29uQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHBhcmFtcy5oYXNNb29uKTtcbiAgICBjb25zdCBtb29uU3ViID0gdGhpcy5xKCcjbW9vbi1zdWInKTtcbiAgICBtb29uU3ViLnRleHRDb250ZW50ID0gcGFyYW1zLmhhc01vb24gPyAnT04gXHUyMDE0IEF4aXMgTG9ja2VkIFN0ZWFkeScgOiAnT0ZGIFx1MjAxNCBDaGFvdGljIFdvYmJsZSBSaXNrISc7XG5cbiAgICB0aGlzLnBhdXNlQnRuLmRhdGFzZXQucGF1c2VkID0gU3RyaW5nKHBhcmFtcy5wYXVzZWQpO1xuICAgIHRoaXMucGF1c2VCdG4udGV4dENvbnRlbnQgPSBwYXJhbXMucGF1c2VkID8gJ1x1MjVCNiBQbGF5JyA6ICdcdTIzRjggUGF1c2UnO1xuXG4gICAgdGhpcy5zcGVlZEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcGFyc2VJbnQoYnRuLmRhdGFzZXQuc3BlZWQgfHwgJzEnLCAxMCkgPT09IHBhcmFtcy5zcGVlZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3luY1RlbGVtZXRyeShzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuc2Vhc29uVGV4dC50ZXh0Q29udGVudCA9IGBZciAke3NuYXAub3JiaXRhbFllYXJ9IFx1MjAyMiBEYXkgJHtzbmFwLmRheU9mWWVhcn0gXHUyMDIyICR7c25hcC5zZWFzb25MYWJlbH1gO1xuXG4gICAgLy8gQWN0aXZlIEV2ZW50IEFsZXJ0IFBpbGxcbiAgICBpZiAoc25hcC5mbGFyZVBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgdGhpcy5ldmVudFBpbGwudGV4dENvbnRlbnQgPSAnXHUyNkExIFN0ZWxsYXIgRmxhcmUgQWN0aXZlISc7XG4gICAgICB0aGlzLmV2ZW50UGlsbC5jbGFzc05hbWUgPSAnZXZlbnQtcGlsbCBldmVudC1mbGFyZSc7XG4gICAgfSBlbHNlIGlmIChzbmFwLmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgdGhpcy5ldmVudFBpbGwudGV4dENvbnRlbnQgPSAnXHUyNkEwXHVGRTBGIFN0ZWxsYXIgRmxhcmUgSW5jb21pbmcuLi4nO1xuICAgICAgdGhpcy5ldmVudFBpbGwuY2xhc3NOYW1lID0gJ2V2ZW50LXBpbGwgZXZlbnQtd2Fybic7XG4gICAgfSBlbHNlIGlmIChzbmFwLndvYmJsZUFjdGl2ZSkge1xuICAgICAgdGhpcy5ldmVudFBpbGwudGV4dENvbnRlbnQgPSAnXHVEODNDXHVERjAwIENoYW90aWMgVGlsdCBXb2JibGUhJztcbiAgICAgIHRoaXMuZXZlbnRQaWxsLmNsYXNzTmFtZSA9ICdldmVudC1waWxsIGV2ZW50LXdvYmJsZSc7XG4gICAgfSBlbHNlIGlmIChzbmFwLnN0b3JtSW50ZW5zaXR5ID4gMC4zNSkge1xuICAgICAgdGhpcy5ldmVudFBpbGwudGV4dENvbnRlbnQgPSAnXHVEODNDXHVERjJBXHVGRTBGIFN1cGVyLVN0b3JtcyBBY3RpdmUnO1xuICAgICAgdGhpcy5ldmVudFBpbGwuY2xhc3NOYW1lID0gJ2V2ZW50LXBpbGwgZXZlbnQtc3Rvcm0nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV2ZW50UGlsbC5jbGFzc05hbWUgPSAnZXZlbnQtcGlsbCBoaWRkZW4nO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVGVtcEdhdWdlKHRoaXMubm9ydGhWYWwsIHRoaXMubm9ydGhCYXIsIHNuYXAubm9ydGhQb2xlVGVtcCk7XG4gICAgdGhpcy51cGRhdGVUZW1wR2F1Z2UodGhpcy5lcVZhbCwgdGhpcy5lcUJhciwgc25hcC5lcXVhdG9yVGVtcCk7XG4gICAgdGhpcy51cGRhdGVUZW1wR2F1Z2UodGhpcy5zb3V0aFZhbCwgdGhpcy5zb3V0aEJhciwgc25hcC5zb3V0aFBvbGVUZW1wKTtcblxuICAgIGNvbnN0IGhhYiA9IE1hdGgucm91bmQoc25hcC5oYWJpdGFibGVQZXJjZW50KTtcbiAgICB0aGlzLmhhYlZhbC50ZXh0Q29udGVudCA9IGAke2hhYn0lYDtcbiAgICB0aGlzLmhhYkJhci5zdHlsZS53aWR0aCA9IGAke2hhYn0lYDtcbiAgICB0aGlzLmhhYkJhci5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIGhhYiA+PSA2MCA/ICcjMzRkMzk5JyA6IGhhYiA+PSAzNSA/ICcjZmJiZjI0JyA6ICcjZjg3MTcxJztcblxuICAgIHRoaXMuc3RhYlZhbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc25hcC5zdGFiaWxpdHlTY29yZSl9JWA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRlbXBHYXVnZSh2YWxFbDogSFRNTEVsZW1lbnQsIGJhckVsOiBIVE1MRWxlbWVudCwgdGVtcEM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kZWQgPSBNYXRoLnJvdW5kKHRlbXBDKTtcbiAgICB2YWxFbC50ZXh0Q29udGVudCA9IGAke3JvdW5kZWQgPiAwID8gJysnIDogJyd9JHtyb3VuZGVkfVx1MDBCMENgO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDQsIE1hdGgubWluKDEwMCwgKCh0ZW1wQyArIDU1KSAvIDEzMCkgKiAxMDApKTtcbiAgICBiYXJFbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIGxldCBjb2wgPSAnIzM0ZDM5OSc7XG4gICAgaWYgKHRlbXBDIDwgLTUpIGNvbCA9ICcjN2RkM2ZjJztcbiAgICBlbHNlIGlmICh0ZW1wQyA8IDUpIGNvbCA9ICcjMzhiZGY4JztcbiAgICBlbHNlIGlmICh0ZW1wQyA8PSAzMikgY29sID0gJyMzNGQzOTknO1xuICAgIGVsc2UgaWYgKHRlbXBDIDw9IDQ2KSBjb2wgPSAnI2ZiYmYyNCc7XG4gICAgZWxzZSBjb2wgPSAnI2Y4NzE3MSc7XG4gICAgYmFyRWwuc3R5bGUuYmFja2dyb3VuZCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jQmFkZ2VzKHVubG9ja2VkOiBTZXQ8QmFkZ2VJZD4pOiB2b2lkIHtcbiAgICB0aGlzLmJhZGdlQ291bnRFbC50ZXh0Q29udGVudCA9IGAke3VubG9ja2VkLnNpemV9LyR7QkFER0VTLmxlbmd0aH1gO1xuICAgIHRoaXMuYmFkZ2VzR3JpZC5pbm5lckhUTUwgPSBCQURHRVMubWFwKChiKSA9PiB7XG4gICAgICBjb25zdCBpc1VubG9ja2VkID0gdW5sb2NrZWQuaGFzKGIuaWQpO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLWNhcmQgJHtpc1VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICdsb2NrZWQnfVwiIHN0eWxlPVwiLS1hY2NlbnQ6JHtiLmFjY2VudH1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFkZ2UtaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZS1pY29uXCI+JHtiLmljb259PC9zcGFuPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLXRpdGxlXCI+JHtiLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFkZ2Utc3ViXCI+JHtpc1VubG9ja2VkID8gYi5zdWJ0aXRsZSA6ICdMb2NrZWQgTWlsZXN0b25lJ308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZS1zdGF0dXNcIj4ke2lzVW5sb2NrZWQgPyAnVU5MT0NLRUQnIDogJ0xPQ0tFRCd9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBpc1VubG9ja2VkXG4gICAgICAgICAgICAgID8gYDxwIGNsYXNzPVwiYmFkZ2Utc3VtbWFyeVwiPiR7Yi5zdW1tYXJ5fTwvcD5cbiAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLWZhY3RcIj48c3Ryb25nPlNjaWVuY2UgRmFjdDo8L3N0cm9uZz4gJHtiLnNjaWVuY2VGYWN0fTwvZGl2PmBcbiAgICAgICAgICAgICAgOiBgPHAgY2xhc3M9XCJiYWRnZS1oaW50XCI+PHN0cm9uZz5Hb2FsOjwvc3Ryb25nPiAke2IuZ29hbEhpbnR9PC9wPmBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93QmFkZ2VUb2FzdChpZDogQmFkZ2VJZCk6IHZvaWQge1xuICAgIGNvbnN0IGIgPSBCQURHRV9NQVBbaWRdO1xuICAgIHRoaXMudG9hc3RFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8c3BhbiBjbGFzcz1cInRvYXN0LWljb25cIj4ke2IuaWNvbn08L3NwYW4+XG4gICAgICA8ZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9hc3QtZXllYnJvd1wiPkhBQklUQUJJTElUWSBCQURHRSBVTkxPQ0tFRCE8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvYXN0LXRpdGxlXCI+JHtiLnRpdGxlfSBcdTIwMTQgJHtiLnN1YnRpdGxlfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnRvYXN0RWwuc3R5bGUuYm9yZGVyQ29sb3IgPSBiLmFjY2VudDtcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gbnVsbDtcbiAgICB9LCA0NDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgfVxufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ2xpbWF0ZVNpbXVsYXRpb24gfSBmcm9tICcuL2NsaW1hdGUnO1xuaW1wb3J0IHsgQkFER0VTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHsgRXhvcGxhbmV0UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IEJhZGdlSWQsIENvbmNlcHRJZCwgU2NyZWVuU3RhdGUsIFNpbVBhcmFtcyB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTGFiVUkgfSBmcm9tICcuL3VpJztcblxuaW50ZXJmYWNlIFBlcnNpc3RlZFByb2dyZXNzIHtcbiAgYmFkZ2VzOiBCYWRnZUlkW107XG4gIHNlZW5Db25jZXB0czogQ29uY2VwdElkW107XG4gIHR1dG9yaWFsQ29tcGxldGVkOiBib29sZWFuO1xufVxuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdleG9wbGFuZXRfdGlsdF9sYWJfdjEnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGZvbnRzIHRvIGJlIHJlYWR5IGZvciBjcmlzcCBDYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocikgPT4gd2luZG93LnNldFRpbWVvdXQociwgNDAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBDbGltYXRlU2ltdWxhdGlvbigpO1xuICBjb25zdCByZW5kZXJlciA9IG5ldyBFeG9wbGFuZXRSZW5kZXJlcihjYW52YXMpO1xuXG4gIGNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdleG9wbGFuZXRfdGlsdF9sYWJfbXV0ZScsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgfSk7XG5cbiAgLy8gTG9hZCBhdWRpbyBhc3NldHMgYXN5bmNocm9ub3VzbHkgKG5vbi1ibG9ja2luZylcbiAgdm9pZCBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9jb3Ntb3MubXAzJyxcbiAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgYmFkZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X2JhZGdlLndhdicsXG4gICAgZmxhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZsYXJlLndhdicsXG4gICAgc3Rvcm06ICdhc3NldHMvYXVkaW8vc2Z4X3N0b3JtLndhdicsXG4gICAgcmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfcmluZy53YXYnLFxuICAgIHdvYmJsZTogJ2Fzc2V0cy9hdWRpby9zZnhfd29iYmxlLndhdicsXG4gIH0pO1xuXG4gIGxldCBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgbGV0IGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuICBsZXQgYXVkaW9TdGFydGVkID0gZmFsc2U7XG4gIGxldCB0aW1lU2VjID0gMDtcblxuICBjb25zdCB1bmxvY2tlZEJhZGdlcyA9IG5ldyBTZXQ8QmFkZ2VJZD4oKTtcbiAgY29uc3Qgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIGxldCB0dXRvcmlhbENvbXBsZXRlZCA9IGZhbHNlO1xuXG4gIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3Mgc2FmZWx5XG4gIHRyeSB7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGVyc2lzdGVkUHJvZ3Jlc3M+KFNUT1JBR0VfS0VZLCB7XG4gICAgICBiYWRnZXM6IFtdLFxuICAgICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgICB9KTtcbiAgICBpZiAoQXJyYXkuaXNBcnJheShzYXZlZC5iYWRnZXMpKSB7XG4gICAgICBzYXZlZC5iYWRnZXMuZm9yRWFjaCgoYikgPT4gdW5sb2NrZWRCYWRnZXMuYWRkKGIpKTtcbiAgICB9XG4gICAgaWYgKEFycmF5LmlzQXJyYXkoc2F2ZWQuc2VlbkNvbmNlcHRzKSkge1xuICAgICAgc2F2ZWQuc2VlbkNvbmNlcHRzLmZvckVhY2goKGMpID0+IHNlZW5Db25jZXB0cy5hZGQoYykpO1xuICAgIH1cbiAgICB0dXRvcmlhbENvbXBsZXRlZCA9IEJvb2xlYW4oc2F2ZWQudHV0b3JpYWxDb21wbGV0ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayB0byBjbGVhbiBzdGF0ZVxuICB9XG5cbiAgY29uc3QgcGVyc2lzdCA9ICgpID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZTxQZXJzaXN0ZWRQcm9ncmVzcz4oU1RPUkFHRV9LRVksIHtcbiAgICAgIGJhZGdlczogQXJyYXkuZnJvbSh1bmxvY2tlZEJhZGdlcyksXG4gICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmZyb20oc2VlbkNvbmNlcHRzKSxcbiAgICAgIHR1dG9yaWFsQ29tcGxldGVkLFxuICAgIH0pO1xuICB9O1xuXG4gIGNvbnN0IGVuc3VyZUF1ZGlvVW5sb2NrZWQgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCFhdWRpb1N0YXJ0ZWQpIHtcbiAgICAgIGF1ZGlvU3RhcnRlZCA9IHRydWU7XG4gICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA3MDAgfSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IG1heWJlVHJpZ2dlckNvbmNlcHQgPSAoaWQ/OiBDb25jZXB0SWQpID0+IHtcbiAgICBpZiAoIWlkIHx8IHNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IGFjdGl2ZUNvbmNlcHQgIT09IG51bGwgfHwgc2VlbkNvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICBzZWVuQ29uY2VwdHMuYWRkKGlkKTtcbiAgICBhY3RpdmVDb25jZXB0ID0gaWQ7XG4gICAgdWkuc2hvd0NvbmNlcHQoaWQpO1xuICAgIHBlcnNpc3QoKTtcbiAgfTtcblxuICBjb25zdCB1aSA9IG5ldyBMYWJVSSh1aVJvb3QsIHtcbiAgICBvblN0YXJ0TGFiOiAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICBpZiAoIXR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICAgIHNjcmVlbiA9ICd0dXRvcmlhbCc7XG4gICAgICAgIHVpLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICAgIHVpLnNldFNjcmVlbigndHV0b3JpYWwnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgdWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgICB9XG4gICAgICBzeW5jR2FtZUhhbmRsZSgpO1xuICAgIH0sXG4gICAgb25GaW5pc2hUdXRvcmlhbDogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgdHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgICBwZXJzaXN0KCk7XG4gICAgICBzeW5jR2FtZUhhbmRsZSgpO1xuICAgIH0sXG4gICAgb25QYXJhbUNoYW5nZTogKHBhcnRpYWw6IFBhcnRpYWw8U2ltUGFyYW1zPiwgdHJpZ2dlckNvbmNlcHQ/OiBDb25jZXB0SWQpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIGNvbnN0IHByZXZSaW5nID0gc2ltLnBhcmFtcy5yaW5nRGVuc2l0eTtcbiAgICAgIE9iamVjdC5hc3NpZ24oc2ltLnBhcmFtcywgcGFydGlhbCk7XG4gICAgICB1aS5zeW5jQ29udHJvbHMoc2ltLnBhcmFtcyk7XG5cbiAgICAgIGlmIChwYXJ0aWFsLnJpbmdEZW5zaXR5ICE9PSB1bmRlZmluZWQgJiYgcHJldlJpbmcgPCAwLjA1ICYmIHBhcnRpYWwucmluZ0RlbnNpdHkgPj0gMC4wNSkge1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdyaW5nJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICB9XG4gICAgICBpZiAodHJpZ2dlckNvbmNlcHQpIHtcbiAgICAgICAgbWF5YmVUcmlnZ2VyQ29uY2VwdCh0cmlnZ2VyQ29uY2VwdCk7XG4gICAgICB9XG4gICAgICBzeW5jR2FtZUhhbmRsZSgpO1xuICAgIH0sXG4gICAgb25SZXNldDogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgc2ltLnJlc2V0KCk7XG4gICAgICB1aS5zeW5jQ29udHJvbHMoc2ltLnBhcmFtcyk7XG4gICAgICB1aS5zeW5jVGVsZW1ldHJ5KHNpbS5zbmFwc2hvdCk7XG4gICAgICBzeW5jR2FtZUhhbmRsZSgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICBjb25zdCBuZXh0TXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB1aS5zZXRNdXRlZChuZXh0TXV0ZWQpO1xuICAgIH0sXG4gICAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4ge1xuICAgICAgYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICB1aS5zaG93Q29uY2VwdChudWxsKTtcbiAgICAgIHN5bmNHYW1lSGFuZGxlKCk7XG4gICAgfSxcbiAgICBvbk9wZW5UdXRvcmlhbDogKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgc2NyZWVuID0gJ3R1dG9yaWFsJztcbiAgICAgIHVpLnNldFNjcmVlbigndHV0b3JpYWwnKTtcbiAgICAgIHN5bmNHYW1lSGFuZGxlKCk7XG4gICAgfSxcbiAgICBvbkNsaWNrU2Z4OiAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIH0sXG4gICAgb25UaWNrU2Z4OiAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuMzUsIG1pbkdhcE1zOiA1NSB9KTtcbiAgICB9LFxuICB9KTtcblxuICB1aS5zZXRTY3JlZW4oJ3RpdGxlJyk7XG4gIHVpLnN5bmNDb250cm9scyhzaW0ucGFyYW1zKTtcbiAgdWkuc3luY1RlbGVtZXRyeShzaW0uc25hcHNob3QpO1xuICB1aS5zeW5jQmFkZ2VzKHVubG9ja2VkQmFkZ2VzKTtcbiAgdWkuc2V0TXV0ZWQoYXVkaW8uaXNNdXRlZCgpKTtcblxuICAvLyBIYW5kbGUgdmlld3BvcnQgcmVzaXplIGNsZWFubHlcbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiByZW5kZXJlci5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKFNwYWNlOiBQbGF5L1BhdXNlIG9yIExhdW5jaCwgRW50ZXI6IExhdW5jaCwgRXNjYXBlOiBkaXNtaXNzIG1vZGFsKVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBlbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICAgIHNjcmVlbiA9IHR1dG9yaWFsQ29tcGxldGVkID8gJ3BsYXlpbmcnIDogJ3R1dG9yaWFsJztcbiAgICAgICAgdWkuc2V0U2NyZWVuKHNjcmVlbik7XG4gICAgICAgIHN5bmNHYW1lSGFuZGxlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgJiYgc2NyZWVuID09PSAncGxheWluZycgJiYgIWFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzaW0ucGFyYW1zLnBhdXNlZCA9ICFzaW0ucGFyYW1zLnBhdXNlZDtcbiAgICAgICAgdWkuc3luY0NvbnRyb2xzKHNpbS5wYXJhbXMpO1xuICAgICAgICBzeW5jR2FtZUhhbmRsZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgaWYgKGFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgICAgYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICAgIHVpLnNob3dDb25jZXB0KG51bGwpO1xuICAgICAgICBzeW5jR2FtZUhhbmRsZSgpO1xuICAgICAgfSBlbHNlIGlmIChzY3JlZW4gPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgICAgdHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgICAgICBwZXJzaXN0KCk7XG4gICAgICAgIHN5bmNHYW1lSGFuZGxlKCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBzdGVwU2ltdWxhdGlvbiA9IChkdDogbnVtYmVyKSA9PiB7XG4gICAgdGltZVNlYyArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBsaXZlIGdsb2JlIHJvdGF0aW9uIG9uIHRpdGxlIHNjcmVlbjsgZnVsbCBwaHlzaWNzIGR1cmluZyBnYW1lcGxheSAocGF1c2VkIHdoaWxlIGNvbmNlcHQgcG9wLXVwIGlzIG9wZW4pXG4gICAgY29uc3Qgc2ltRHQgPSBzY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBhY3RpdmVDb25jZXB0ID09PSBudWxsID8gZHQgOiBzY3JlZW4gPT09ICd0aXRsZScgPyBkdCAqIDAuNDUgOiAwO1xuICAgIGlmIChzaW1EdCA+IDApIHtcbiAgICAgIGNvbnN0IGV2ZW50cyA9IHNpbS5zdGVwKHNpbUR0KTtcblxuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChldmVudHMuZmxhcmVTdGFydGVkKSB7XG4gICAgICAgICAgYXVkaW8ucGxheVNmeCgnZmxhcmUnLCB7IHZvbHVtZTogMC42IH0pO1xuICAgICAgICAgIG1heWJlVHJpZ2dlckNvbmNlcHQoJ3N0ZWxsYXJfZmxhcmUnKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZXZlbnRzLnN0b3JtU3RhcnRlZCkge1xuICAgICAgICAgIGF1ZGlvLnBsYXlTZngoJ3N0b3JtJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICAgICAgICBtYXliZVRyaWdnZXJDb25jZXB0KCdzdXBlcl9zdG9ybScpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChldmVudHMud29iYmxlU3RhcnRlZCkge1xuICAgICAgICAgIGF1ZGlvLnBsYXlTZngoJ3dvYmJsZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgICAgIG1heWJlVHJpZ2dlckNvbmNlcHQoJ2NoYW90aWNfd29iYmxlJyk7XG4gICAgICAgIH1cblxuICAgICAgICBsZXQgYmFkZ2VDaGFuZ2VkID0gZmFsc2U7XG4gICAgICAgIGZvciAoY29uc3QgYklkIG9mIGV2ZW50cy51bmxvY2tlZEJhZGdlcykge1xuICAgICAgICAgIGlmICghdW5sb2NrZWRCYWRnZXMuaGFzKGJJZCkpIHtcbiAgICAgICAgICAgIHVubG9ja2VkQmFkZ2VzLmFkZChiSWQpO1xuICAgICAgICAgICAgYmFkZ2VDaGFuZ2VkID0gdHJ1ZTtcbiAgICAgICAgICAgIGF1ZGlvLnBsYXlTZngoJ2JhZGdlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICAgICAgICB1aS5zaG93QmFkZ2VUb2FzdChiSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoYmFkZ2VDaGFuZ2VkKSB7XG4gICAgICAgICAgdWkuc3luY0JhZGdlcyh1bmxvY2tlZEJhZGdlcyk7XG4gICAgICAgICAgcGVyc2lzdCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdWkuc3luY1RlbGVtZXRyeShzaW0uc25hcHNob3QpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihzaW0uc25hcHNob3QsIHNpbS5wYXJhbXMsIHRpbWVTZWMsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3R1dG9yaWFsJykge1xuICAgICAgdWkucmVuZGVyVHV0b3JpYWxBbmltYXRpb24odGltZVNlYyk7XG4gICAgfVxuICAgIHN5bmNHYW1lSGFuZGxlKCk7XG4gIH07XG5cbiAgY29uc3Qgc3luY0dhbWVIYW5kbGUgPSAoKSA9PiB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSBzaW0uc25hcHNob3Q7XG4gICAgY29uc3QgcCA9IHNpbS5wYXJhbXM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW4sXG4gICAgICBzY29yZTogdW5sb2NrZWRCYWRnZXMuc2l6ZSAqIDEwMCArIE1hdGgucm91bmQocy5zdGFiaWxpdHlTY29yZSksXG4gICAgICBiYWRnZXNVbmxvY2tlZDogdW5sb2NrZWRCYWRnZXMuc2l6ZSxcbiAgICAgIHRvdGFsQmFkZ2VzOiBCQURHRVMubGVuZ3RoLFxuICAgICAgYXhpYWxUaWx0OiBwLmF4aWFsVGlsdCxcbiAgICAgIGVmZmVjdGl2ZVRpbHQ6IE51bWJlcihzLmVmZmVjdGl2ZVRpbHQudG9GaXhlZCgxKSksXG4gICAgICBlY2NlbnRyaWNpdHk6IHAuZWNjZW50cmljaXR5LFxuICAgICAgb2NlYW5DYXBhY2l0eTogcC5vY2VhbkNhcGFjaXR5LFxuICAgICAgcmluZ0RlbnNpdHk6IHAucmluZ0RlbnNpdHksXG4gICAgICBoYXNNb29uOiBwLmhhc01vb24sXG4gICAgICBub3J0aFBvbGVUZW1wOiBNYXRoLnJvdW5kKHMubm9ydGhQb2xlVGVtcCksXG4gICAgICBlcXVhdG9yVGVtcDogTWF0aC5yb3VuZChzLmVxdWF0b3JUZW1wKSxcbiAgICAgIHNvdXRoUG9sZVRlbXA6IE1hdGgucm91bmQocy5zb3V0aFBvbGVUZW1wKSxcbiAgICAgIGhhYml0YWJsZVBlcmNlbnQ6IE1hdGgucm91bmQocy5oYWJpdGFibGVQZXJjZW50KSxcbiAgICAgIHN0YWJpbGl0eVNjb3JlOiBNYXRoLnJvdW5kKHMuc3RhYmlsaXR5U2NvcmUpLFxuICAgICAgZmxhcmVQaGFzZTogcy5mbGFyZVBoYXNlLFxuICAgICAgc3Rvcm1JbnRlbnNpdHk6IE51bWJlcihzLnN0b3JtSW50ZW5zaXR5LnRvRml4ZWQoMikpLFxuICAgICAgcGF1c2VkOiBwLnBhdXNlZCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdWkudHV0b3JpYWxTdGVwLFxuICAgICAgYWN0aXZlQ29uY2VwdCxcbiAgICB9O1xuICB9O1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGJhZGdlc1VubG9ja2VkOiAwLFxuICAgICAgdG90YWxCYWRnZXM6IEJBREdFUy5sZW5ndGgsXG4gICAgICBheGlhbFRpbHQ6IHNpbS5wYXJhbXMuYXhpYWxUaWx0LFxuICAgICAgZWZmZWN0aXZlVGlsdDogc2ltLnNuYXBzaG90LmVmZmVjdGl2ZVRpbHQsXG4gICAgICBlY2NlbnRyaWNpdHk6IHNpbS5wYXJhbXMuZWNjZW50cmljaXR5LFxuICAgICAgb2NlYW5DYXBhY2l0eTogc2ltLnBhcmFtcy5vY2VhbkNhcGFjaXR5LFxuICAgICAgcmluZ0RlbnNpdHk6IHNpbS5wYXJhbXMucmluZ0RlbnNpdHksXG4gICAgICBoYXNNb29uOiBzaW0ucGFyYW1zLmhhc01vb24sXG4gICAgICBub3J0aFBvbGVUZW1wOiBNYXRoLnJvdW5kKHNpbS5zbmFwc2hvdC5ub3J0aFBvbGVUZW1wKSxcbiAgICAgIGVxdWF0b3JUZW1wOiBNYXRoLnJvdW5kKHNpbS5zbmFwc2hvdC5lcXVhdG9yVGVtcCksXG4gICAgICBzb3V0aFBvbGVUZW1wOiBNYXRoLnJvdW5kKHNpbS5zbmFwc2hvdC5zb3V0aFBvbGVUZW1wKSxcbiAgICAgIGhhYml0YWJsZVBlcmNlbnQ6IE1hdGgucm91bmQoc2ltLnNuYXBzaG90LmhhYml0YWJsZVBlcmNlbnQpLFxuICAgICAgc3RhYmlsaXR5U2NvcmU6IE1hdGgucm91bmQoc2ltLnNuYXBzaG90LnN0YWJpbGl0eVNjb3JlKSxcbiAgICAgIGZsYXJlUGhhc2U6IHNpbS5zbmFwc2hvdC5mbGFyZVBoYXNlLFxuICAgICAgc3Rvcm1JbnRlbnNpdHk6IHNpbS5zbmFwc2hvdC5zdG9ybUludGVuc2l0eSxcbiAgICAgIHBhdXNlZDogc2ltLnBhcmFtcy5wYXVzZWQsXG4gICAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgICBhY3RpdmVDb25jZXB0OiBudWxsLFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDQpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhcmFtcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgdWkuc3luY0NvbnRyb2xzKHNpbS5wYXJhbXMpO1xuICAgICAgc3luY0dhbWVIYW5kbGUoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXJhbXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS5zeW5jQ29udHJvbHMoc2ltLnBhcmFtcyk7XG4gICAgICBzeW5jR2FtZUhhbmRsZSgpO1xuICAgIH0sXG4gICAgc2V0UGFyYW1zKHBhcnRpYWw6IFBhcnRpYWw8U2ltUGFyYW1zPikge1xuICAgICAgT2JqZWN0LmFzc2lnbihzaW0ucGFyYW1zLCBwYXJ0aWFsKTtcbiAgICAgIHVpLnN5bmNDb250cm9scyhzaW0ucGFyYW1zKTtcbiAgICAgIHN5bmNHYW1lSGFuZGxlKCk7XG4gICAgfSxcbiAgICBzdGFydExhYigpIHtcbiAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgICAgc3luY0dhbWVIYW5kbGUoKTtcbiAgICB9LFxuICAgIHNraXBUdXRvcmlhbCgpIHtcbiAgICAgIHR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgICAgc3luY0dhbWVIYW5kbGUoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJGbGFyZSgpIHtcbiAgICAgIHNpbS50cmlnZ2VyRmxhcmVOb3coKTtcbiAgICB9LFxuICB9O1xuICBzeW5jR2FtZUhhbmRsZSgpO1xuXG4gIC8vIE1haW4gNjBmcHMgbG9vcFxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGNvbnN0IGxvb3AgPSAodHM6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsICh0cyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gdHM7XG4gICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FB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QUFBLElBRVEsV0FBaUI7QUFDdkIsV0FBSyxLQUFLLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFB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
