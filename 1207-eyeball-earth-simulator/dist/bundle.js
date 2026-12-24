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
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "eyeball_earth_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async initAndUnlock() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load({
          bgm: "assets/audio/bgm_eyeball_ambient.mp3",
          slider: "assets/audio/sfx_slider.wav",
          button: "assets/audio/sfx_button.wav",
          popup: "assets/audio/sfx_popup.wav",
          flare: "assets/audio/sfx_flare.wav",
          medal: "assets/audio/sfx_medal.wav",
          warning: "assets/audio/sfx_warning.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.unlock();
      const muted = this.mgr.toggleMute();
      if (!muted && this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
      return muted;
    }
    playSlider(valueNorm) {
      const rate = 0.86 + valueNorm * 0.34;
      this.mgr.playSfx("slider", { volume: 0.42, rate, minGapMs: 75 });
    }
    playButton() {
      this.mgr.playSfx("button", { volume: 0.55, jitter: 0.04, minGapMs: 60 });
    }
    playPopup() {
      this.mgr.playSfx("popup", { volume: 0.62, minGapMs: 250 });
    }
    playFlare() {
      this.mgr.playSfx("flare", { volume: 0.72, minGapMs: 1200 });
    }
    playMedal() {
      this.mgr.playSfx("medal", { volume: 0.74, minGapMs: 500 });
    }
    playWarning() {
      this.mgr.playSfx("warning", { volume: 0.58, minGapMs: 3200 });
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/content.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedMissions: [],
    unlockedMedals: [],
    unlockedLogs: [],
    seenConcepts: [],
    bestHabitability: 0,
    flaresSurvived: 0,
    tutorialCompleted: false
  };
  var MISSIONS = [
    {
      id: "aurelia",
      index: 0,
      name: "Aurelia-b",
      subtitle: "Guided Calibration \xB7 Classic Eyeball World",
      starName: "Gliese-412 Red Dwarf",
      baseFlux: 1.04,
      targetHabitability: 75,
      targetDuration: 18,
      greenhouseUnlocked: false,
      defaultControls: { oceanCurrents: 24, cloudAlbedo: 22, greenhouse: 48 },
      flareInterval: [16, 24],
      flareStrength: 0.34,
      medalId: "terminator_steward",
      logId: "log_eyeball_world",
      debriefSummary: "Brilliant calibration, Climatologist! Aurelia-b now maintains a lush, golden eternal-sunset twilight belt with flowing oceans and a stable atmosphere.",
      debriefScience: "Real-World Science: Around dim M-dwarf stars, habitable planets orbit so close that gravity locks one face to the star. Ocean heat transport and bright substellar clouds work together like a natural planetary thermostat."
    },
    {
      id: "ember",
      index: 1,
      name: "Ember-d",
      subtitle: "Inner-Edge Furnace \xB7 Greenhouse Control Unlocked",
      starName: "Proxima-Class Red Dwarf",
      baseFlux: 1.24,
      targetHabitability: 78,
      targetDuration: 24,
      greenhouseUnlocked: true,
      defaultControls: { oceanCurrents: 36, cloudAlbedo: 30, greenhouse: 72 },
      flareInterval: [14, 20],
      flareStrength: 0.48,
      medalId: "solar_shield",
      logId: "log_cloud_albedo",
      debriefSummary: "Outstanding! You tamed Ember-d\u2019s intense red-dwarf radiation by pairing reflective substellar clouds with careful greenhouse tuning.",
      debriefScience: "Real-World Science: NASA climate models show that thick reflective clouds forming right over the substellar ocean bounce away extra heat\u2014actually widening the inner habitable zone of red dwarf stars!"
    },
    {
      id: "glacis",
      index: 2,
      name: "Glacis-c",
      subtitle: "Frost-Edge Frontier \xB7 Freeze-Out & Superflares",
      starName: "Trappist-Analog Red Dwarf",
      baseFlux: 0.85,
      targetHabitability: 80,
      targetDuration: 28,
      greenhouseUnlocked: true,
      defaultControls: { oceanCurrents: 22, cloudAlbedo: 58, greenhouse: 28 },
      flareInterval: [13, 19],
      flareStrength: 0.56,
      medalId: "exoplanet_master",
      logId: "log_freeze_out",
      debriefSummary: "Masterful planetary engineering! Even on the chilly outer edge of the habitable zone, you prevented atmospheric freeze-out and shielded Glacis-c from superflares.",
      debriefScience: "Real-World Science: Astronomers using the James Webb Space Telescope study nearby red-dwarf exoplanets like TRAPPIST-1e to test whether they kept thick atmospheres or froze out on their dark hemispheres."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: "intro",
      title: "STEP 1 OF 4 \xB7 MEET AN EYEBALL WORLD",
      body: "<strong>Aurelia-b</strong> is <strong>tidally locked</strong>\u2014one side faces its red dwarf forever, while the back stays frozen night. Our goal is to keep the golden <strong>twilight ring</strong> between them thriving!",
      highlightControl: null,
      requiresAction: null
    },
    {
      id: "ocean",
      title: "STEP 2 OF 4 \xB7 WARM THE FROZEN NIGHT",
      body: "Drag <strong>Ocean Heat Currents</strong> up to around <strong>55%\u201370%</strong>. Warm currents carry heat from the scorching day side toward the dark glaciers so the air doesn\u2019t freeze solid.",
      highlightControl: "ocean",
      requiresAction: "ocean"
    },
    {
      id: "clouds",
      title: "STEP 3 OF 4 \xB7 RAISE REFLECTIVE CLOUDS",
      body: "Now raise <strong>Cloud Albedo</strong> to around <strong>48%\u201368%</strong>. Bright clouds over the sunny pupil bounce extra starlight back to space, cooling the twilight ring to a comfy <strong>10\xB0C\u201326\xB0C</strong>.",
      highlightControl: "clouds",
      requiresAction: "clouds"
    },
    {
      id: "hold",
      title: "STEP 4 OF 4 \xB7 HOLD THE HABITABLE RING",
      body: "Great balance! Keep <strong>Twilight Habitability at 75%+</strong> until the top timer fills. Watch for a <strong>Solar Flare</strong>\u2014boost Cloud Albedo if a sudden heat wave arrives!",
      highlightControl: null,
      requiresAction: "stabilize"
    }
  ];
  var CONCEPT_POPUPS = {
    tidally_locked: {
      id: "tidally_locked",
      kicker: "CONCEPT UNLOCKED \xB7 PLANETARY ORBITS",
      title: "Tidally Locked & The Twilight Ring",
      body: "Red dwarf stars are much smaller and dimmer than our Sun. For a planet to stay warm enough for liquid water, it must orbit very close\u2014so close that gravity locks one side permanently toward the star!",
      vocab: "<strong>Substellar Point:</strong> The center of the permanent day side where the star sits directly overhead.<br><strong>Terminator:</strong> The golden twilight ring dividing eternal day from eternal night.",
      realWorld: "Earth\u2019s Moon is tidally locked to Earth in the exact same way\u2014that\u2019s why we always see the same side of the Moon from our backyard!"
    },
    freeze_out: {
      id: "freeze_out",
      kicker: "CLIMATE ALERT \xB7 ATMOSPHERIC FREEZE-OUT",
      title: "Warning: Atmospheric Freeze-Out!",
      body: "The dark night side has dropped below -65\xB0C! When a tidally locked planet\u2019s night side gets too cold, gases in the air literally freeze into snow and dry-ice glaciers, slowly draining the whole atmosphere.",
      vocab: "<strong>Atmospheric Freeze-Out:</strong> When a planet\u2019s air condenses and freezes onto its cold night side, causing air pressure to collapse.",
      realWorld: "Solution: Increase <strong>Ocean Heat Currents</strong> (or Greenhouse Balance) to carry warm energy from the sunny side into the frozen night."
    },
    solar_flare: {
      id: "solar_flare",
      kicker: "SPACE WEATHER ALERT \xB7 RED DWARF FLARE",
      title: "Incoming Solar Flare!",
      body: "Young red dwarf stars are famous for sudden magnetic storms called solar flares! For the next few seconds, extra stellar heat will surge onto the day side and push twilight temperatures up.",
      vocab: "<strong>Albedo:</strong> How much sunlight a surface reflects. Bright white clouds have high albedo and act like a giant space umbrella!",
      realWorld: "Quick Tip: Temporarily raise <strong>Cloud Albedo</strong> during the flare to reflect the heat spike, then ease it back down once the star calms."
    },
    greenhouse: {
      id: "greenhouse",
      kicker: "NEW INSTRUMENT \xB7 ATMOSPHERIC CONTROL",
      title: "Greenhouse Balance Unlocked",
      body: "Welcome to Ember-d! You now have control over the planet\u2019s <strong>Greenhouse Balance</strong>\u2014how strongly atmospheric gases trap heat like a blanket around the globe.",
      vocab: "<strong>Greenhouse Effect:</strong> Heat-trapping gases (like water vapor and CO\u2082) keep a planet warm. Too little causes a deep freeze; too much causes a scorching runaway greenhouse.",
      realWorld: "Earth\u2019s natural greenhouse effect keeps our average temperature around 15\xB0C instead of a chilly -18\xB0C\u2014balance is everything!"
    }
  };
  var MEDALS = [
    {
      id: "terminator_steward",
      name: "Terminator Steward",
      icon: "\u2600",
      description: "Stabilized Aurelia-b and balanced your first Eyeball World."
    },
    {
      id: "solar_shield",
      name: "Solar Shield Specialist",
      icon: "\u2601",
      description: "Stabilized Ember-d on the hot inner edge of the habitable zone."
    },
    {
      id: "exoplanet_master",
      name: "Master Exoplanet Climatologist",
      icon: "\u2726",
      description: "Stabilized Glacis-c and prevented outer-edge atmospheric freeze-out."
    },
    {
      id: "flare_defender",
      name: "Flare Defender",
      icon: "\u26A1",
      description: "Survived a Red Dwarf Solar Flare while keeping habitability at 70%+."
    },
    {
      id: "golden_balance",
      name: "Golden Sunset Harmony",
      icon: "\u25CE",
      description: "Achieved 95%+ Twilight Habitability on any exoplanet."
    },
    {
      id: "deep_space_scholar",
      name: "Deep-Space Scholar",
      icon: "\u2605",
      description: "Unlocked all 3 Exoplanet Discovery Logs."
    }
  ];
  var DISCOVERY_LOGS = [
    {
      id: "log_eyeball_world",
      title: "Discovery Log #1: Anatomy of an Eyeball World",
      subtitle: "Unlocked by stabilizing Aurelia-b",
      missionId: "aurelia",
      body: "Because red dwarfs make up about 75% of all stars in the Milky Way, tidally locked Eyeball Worlds may be the most common potentially habitable planets in our galaxy! Their warm substellar ocean acts like a glowing pupil, surrounded by a ring of eternal golden sunset and a frozen icy backside.",
      funFact: "Fun Fact: On an Eyeball World\u2019s twilight ring, the red star never rises or sets\u2014it hangs forever near the horizon, casting long golden shadows!"
    },
    {
      id: "log_cloud_albedo",
      title: "Discovery Log #2: The Substellar Cloud Umbrella",
      subtitle: "Unlocked by stabilizing Ember-d",
      missionId: "ember",
      body: "At first, astronomers worried planets orbiting close to red dwarfs would boil dry. Later 3D climate simulations revealed a surprise: warm air rising directly under the star creates a thick, bright deck of reflective clouds! Those clouds bounce away excess starlight and double the safe inner habitable zone.",
      funFact: "Fun Fact: Just like white clothes keep you cooler in summer than black clothes, high-albedo clouds reflect solar energy back into space."
    },
    {
      id: "log_freeze_out",
      title: "Discovery Log #3: Fighting Freeze-Out & Real Exoplanets",
      subtitle: "Unlocked by stabilizing Glacis-c",
      missionId: "glacis",
      body: "Without ocean currents and wind carrying heat to the dark side, an Eyeball World\u2019s night hemisphere can plunge cold enough to freeze carbon dioxide into dry ice. Real exoplanets like Proxima Centauri b (just 4.2 light-years away) and TRAPPIST-1e are top targets for telescopes searching for stable atmospheres.",
      funFact: "Fun Fact: On Earth, ocean currents like the Gulf Stream work the same way\u2014moving tropical heat toward northern Europe to keep winters milder!"
    }
  ];

  // src/renderer.ts
  var PlanetRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    stars = [];
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
      this.seedStars();
      this.resize();
    }
    seedStars() {
      const tints = ["#ffffff", "#ffe5c4", "#c9e6ff", "#ffd2b8"];
      this.stars = [];
      for (let i = 0; i < 140; i++) {
        const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
        const s3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
        this.stars.push({
          x: s1 - Math.floor(s1),
          y: s2 - Math.floor(s2),
          r: 0.6 + (s3 - Math.floor(s3)) * 1.5,
          alpha: 0.25 + i * 37 % 100 / 140,
          phase: i * 1.73 % (Math.PI * 2),
          tint: tints[i % tints.length]
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.max(1, Math.round(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.round(this.height * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    render(dt, controls, telemetry, flare, isTitle) {
      this.time += Math.min(dt, 0.1);
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const bgGrad = ctx.createRadialGradient(
        w * 0.08,
        h * 0.5,
        10,
        w * 0.52,
        h * 0.5,
        Math.max(w, h) * 0.95
      );
      const flareBoost = flare.active ? flare.currentIntensity * 0.45 : 0;
      bgGrad.addColorStop(0, flareBoost > 0.05 ? "#3a110e" : "#210a10");
      bgGrad.addColorStop(0.28, "#0b0c1e");
      bgGrad.addColorStop(1, "#040712");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      for (const st of this.stars) {
        const tw = 0.65 + 0.35 * Math.sin(this.time * 1.6 + st.phase);
        ctx.globalAlpha = st.alpha * tw;
        ctx.fillStyle = st.tint;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const isPortrait = h > w * 1.05;
      const isCompactLandscape = h < 460 && w > h;
      let cx = w * 0.45;
      let cy = h * 0.41;
      let radius = Math.min(w * 0.21, h * 0.22);
      if (isTitle) {
        cx = w * 0.5;
        cy = h * 0.5;
        radius = Math.min(w, h) * 0.37;
      } else if (isPortrait) {
        cx = w * 0.5;
        cy = h * 0.46;
        radius = Math.min(w * 0.32, h * 0.165);
      } else if (isCompactLandscape) {
        cx = w * 0.43;
        cy = h * 0.44;
        radius = Math.min(w * 0.19, h * 0.22);
      } else {
        cx = w < 960 ? w * 0.41 : w * 0.46;
        cy = h * 0.41;
        radius = Math.min(w * 0.21, h * 0.22);
      }
      radius = Math.max(60, Math.min(radius, 210));
      this.drawRedDwarf(ctx, w, h, cx, cy, radius, flare);
      this.drawOrbitalReticle(ctx, cx, cy, radius, telemetry);
      this.drawEyeballPlanet(ctx, cx, cy, radius, controls, telemetry, flare);
      if (flare.active || flare.warning) {
        this.drawFlareWaves(ctx, w, h, cx, cy, radius, flare);
      }
      if (!isTitle && radius >= 95) {
        this.drawZoneCallouts(ctx, cx, cy, radius, telemetry);
      }
    }
    drawRedDwarf(ctx, w, h, cx, cy, radius, flare) {
      const starX = -w * 0.06;
      const starY = cy;
      const flareScale = flare.active ? 1 + flare.currentIntensity * 1.15 : flare.warning ? 1.12 : 1;
      const coronaR = Math.max(w * 0.36, radius * 2.4) * flareScale;
      const corona = ctx.createRadialGradient(starX, starY, 12, starX, starY, coronaR);
      corona.addColorStop(0, "rgba(255, 228, 175, 0.92)");
      corona.addColorStop(0.14, "rgba(255, 118, 56, 0.62)");
      corona.addColorStop(0.42, "rgba(214, 48, 38, 0.24)");
      corona.addColorStop(1, "rgba(214, 48, 38, 0)");
      ctx.fillStyle = corona;
      ctx.fillRect(0, 0, w, h);
      const limbR = Math.max(46, Math.min(w * 0.11, h * 0.19));
      const limbGrad = ctx.createRadialGradient(starX, starY, limbR * 0.2, starX, starY, limbR);
      limbGrad.addColorStop(0, "#fff4d6");
      limbGrad.addColorStop(0.55, "#ff8742");
      limbGrad.addColorStop(0.88, "#d93226");
      limbGrad.addColorStop(1, "rgba(217, 50, 38, 0)");
      ctx.fillStyle = limbGrad;
      ctx.beginPath();
      ctx.arc(starX, starY, limbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.globalAlpha = flare.active ? 0.22 : 0.08;
      ctx.strokeStyle = flare.active ? "#ff9d5c" : "#ffb870";
      ctx.lineWidth = flare.active ? 2.2 : 1.2;
      for (let i = -2; i <= 2; i++) {
        const yOff = i * radius * 0.36;
        ctx.beginPath();
        ctx.moveTo(0, starY + yOff * 0.45);
        ctx.lineTo(cx - radius * 0.85, cy + yOff);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawOrbitalReticle(ctx, cx, cy, r, telemetry) {
      ctx.save();
      ctx.strokeStyle = telemetry.thriving ? "rgba(62, 224, 156, 0.24)" : telemetry.thermalAlert ? "rgba(255, 106, 61, 0.28)" : telemetry.freezeAlert ? "rgba(139, 212, 255, 0.28)" : "rgba(247, 190, 89, 0.18)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let a = 0; a < 8; a++) {
        const ang = a * Math.PI / 4;
        const r0 = r * 1.14;
        const r1 = r * 1.22;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
        ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawEyeballPlanet(ctx, cx, cy, r, controls, telemetry, flare) {
      const oceanNorm = controls.oceanCurrents / 100;
      const cloudNorm = controls.cloudAlbedo / 100;
      const atmosNorm = telemetry.atmosphereStability / 100;
      const heatNorm = Math.max(0, Math.min(1, (telemetry.dayTemp - 20) / 85));
      const habNorm = telemetry.habitability / 100;
      const auraR = r * (1.13 + atmosNorm * 0.05);
      const aura = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, auraR);
      let haloRgb = "247, 190, 89";
      if (telemetry.thermalAlert) haloRgb = "255, 96, 56";
      else if (telemetry.freezeAlert) haloRgb = "126, 208, 255";
      else if (telemetry.thriving) haloRgb = "68, 232, 164";
      const pulse = 0.78 + 0.22 * Math.sin(this.time * (telemetry.thermalAlert || telemetry.freezeAlert ? 5.2 : 2.1));
      aura.addColorStop(0, `rgba(${haloRgb}, ${0.52 * atmosNorm * pulse})`);
      aura.addColorStop(0.55, `rgba(${haloRgb}, ${0.22 * atmosNorm * pulse})`);
      aura.addColorStop(1, `rgba(${haloRgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const pupilX = cx - r * 0.42;
      const pupilY = cy;
      const surfGrad = ctx.createRadialGradient(
        pupilX,
        pupilY,
        r * 0.06,
        pupilX,
        pupilY,
        r * 1.56
      );
      if (heatNorm > 0.72) {
        surfGrad.addColorStop(0, "#fff2b0");
        surfGrad.addColorStop(0.18, "#ff9438");
        surfGrad.addColorStop(0.36, "#d94d26");
      } else {
        surfGrad.addColorStop(0, "#ffe89e");
        surfGrad.addColorStop(0.16, "#f4a942");
        surfGrad.addColorStop(0.34, "#247f9e");
      }
      const ringInner = 0.44 + (1 - telemetry.iceCoverage) * 0.06;
      const ringPeak = ringInner + 0.14;
      const ringOuter = ringPeak + 0.14;
      if (habNorm >= 0.65) {
        surfGrad.addColorStop(ringInner, "#e8a83e");
        surfGrad.addColorStop(ringPeak, "#2ca87a");
        surfGrad.addColorStop(ringOuter, "#183f66");
      } else if (telemetry.freezeAlert) {
        surfGrad.addColorStop(ringInner, "#c9934c");
        surfGrad.addColorStop(ringPeak, "#48799e");
        surfGrad.addColorStop(ringOuter, "#1a2e4f");
      } else {
        surfGrad.addColorStop(ringInner, "#e58e39");
        surfGrad.addColorStop(ringPeak, "#9e7c3e");
        surfGrad.addColorStop(ringOuter, "#1a243d");
      }
      surfGrad.addColorStop(Math.min(0.95, ringOuter + 0.14), "#0c152b");
      surfGrad.addColorStop(1, "#050914");
      ctx.fillStyle = surfGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      this.drawTwilightContinents(ctx, cx, cy, r, habNorm, telemetry.freezeAlert);
      this.drawGlacialNightIce(ctx, cx, cy, r, telemetry.iceCoverage, telemetry.freezeAlert);
      this.drawOceanCurrents(ctx, cx, cy, r, pupilX, pupilY, oceanNorm);
      this.drawTerminatorGlow(ctx, pupilX, pupilY, r, habNorm, telemetry.thermalAlert);
      this.drawSubstellarClouds(ctx, pupilX, pupilY, r, cloudNorm, flare.active);
      const shadeGrad = ctx.createRadialGradient(
        cx - r * 0.55,
        cy - r * 0.12,
        r * 0.25,
        cx + r * 0.15,
        cy,
        r * 1.18
      );
      shadeGrad.addColorStop(0, "rgba(255, 240, 200, 0.12)");
      shadeGrad.addColorStop(0.58, "rgba(0, 0, 0, 0)");
      shadeGrad.addColorStop(0.86, "rgba(3, 6, 16, 0.45)");
      shadeGrad.addColorStop(1, "rgba(2, 4, 12, 0.78)");
      ctx.fillStyle = shadeGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = telemetry.thermalAlert ? "rgba(255, 130, 82, 0.85)" : telemetry.freezeAlert ? "rgba(155, 222, 255, 0.85)" : "rgba(255, 224, 148, 0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    drawTwilightContinents(ctx, cx, cy, r, habNorm, freezeAlert) {
      ctx.save();
      const lushColor = habNorm >= 0.7 ? "rgba(68, 224, 148, 0.46)" : freezeAlert ? "rgba(148, 198, 228, 0.36)" : "rgba(224, 168, 76, 0.36)";
      ctx.fillStyle = lushColor;
      const islands = [
        { ang: -0.95, dist: 0.74, rx: 0.19, ry: 0.08, rot: 0.45 },
        { ang: -0.35, dist: 0.78, rx: 0.16, ry: 0.07, rot: 1.15 },
        { ang: 0.32, dist: 0.76, rx: 0.21, ry: 0.085, rot: -1.1 },
        { ang: 0.92, dist: 0.72, rx: 0.17, ry: 0.075, rot: -0.5 }
      ];
      const px = cx - r * 0.42;
      for (const isl of islands) {
        const ix = px + Math.cos(isl.ang) * r * isl.dist;
        const iy = cy + Math.sin(isl.ang) * r * isl.dist;
        ctx.save();
        ctx.translate(ix, iy);
        ctx.rotate(isl.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * isl.rx, r * isl.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawGlacialNightIce(ctx, cx, cy, r, iceCoverage, freezeAlert) {
      ctx.save();
      const iceFrontX = cx + r * (0.68 - iceCoverage * 0.95);
      ctx.beginPath();
      ctx.moveTo(cx + r * 1.1, cy - r * 1.1);
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = cy - r * 1.05 + t * r * 2.1;
        const dy = (y - cy) / r;
        const curve = dy * dy * r * 0.42;
        const jag = Math.sin(i * 2.7 + 0.5) * r * 0.055;
        const x = iceFrontX - curve + jag;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(cx + r * 1.1, cy + r * 1.1);
      ctx.closePath();
      const iceGrad = ctx.createLinearGradient(iceFrontX - r * 0.1, cy, cx + r, cy);
      iceGrad.addColorStop(0, freezeAlert ? "rgba(186, 236, 255, 0.88)" : "rgba(140, 208, 245, 0.72)");
      iceGrad.addColorStop(0.28, "rgba(64, 118, 178, 0.65)");
      iceGrad.addColorStop(0.75, "rgba(18, 34, 68, 0.86)");
      iceGrad.addColorStop(1, "rgba(7, 13, 28, 0.95)");
      ctx.fillStyle = iceGrad;
      ctx.fill();
      ctx.strokeStyle = freezeAlert ? "rgba(218, 246, 255, 0.85)" : "rgba(155, 222, 255, 0.45)";
      ctx.lineWidth = freezeAlert ? 2.4 : 1.5;
      ctx.stroke();
      ctx.restore();
    }
    drawOceanCurrents(ctx, cx, cy, r, pupilX, pupilY, oceanNorm) {
      if (oceanNorm < 0.04) return;
      ctx.save();
      const speed = 0.28 + oceanNorm * 1.15;
      const alpha = 0.2 + oceanNorm * 0.68;
      const lanes = [-0.66, -0.34, 0, 0.34, 0.66];
      for (let i = 0; i < lanes.length; i++) {
        const lane = lanes[i];
        const startX = pupilX + r * 0.14;
        const startY = pupilY + lane * r * 0.44;
        const ctrlX = cx + r * 0.06;
        const ctrlY = cy + lane * r * 0.88;
        const endX = cx + r * (0.48 + oceanNorm * 0.24);
        const endY = cy + lane * r * 0.64;
        ctx.strokeStyle = `rgba(255, 166, 77, ${alpha * 0.55})`;
        ctx.lineWidth = 1.6 + oceanNorm * 2.2;
        ctx.setLineDash([r * 0.09, r * 0.08]);
        ctx.lineDashOffset = -this.time * r * speed * 0.45 - i * 14;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        ctx.stroke();
        ctx.strokeStyle = `rgba(92, 214, 240, ${alpha * 0.36})`;
        ctx.lineWidth = 1.2 + oceanNorm * 1.2;
        ctx.lineDashOffset = this.time * r * speed * 0.35 + i * 19;
        ctx.beginPath();
        ctx.moveTo(startX, startY + (lane >= 0 ? 7 : -7));
        ctx.quadraticCurveTo(ctrlX, ctrlY + (lane >= 0 ? 9 : -9), endX, endY + (lane >= 0 ? 6 : -6));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawTerminatorGlow(ctx, pupilX, pupilY, r, habNorm, thermalAlert) {
      ctx.save();
      const ringR = r * 0.77;
      ctx.strokeStyle = thermalAlert ? "rgba(255, 134, 66, 0.48)" : habNorm >= 0.7 ? "rgba(255, 220, 120, 0.56)" : "rgba(247, 190, 89, 0.32)";
      ctx.lineWidth = r * (0.075 + habNorm * 0.055);
      ctx.beginPath();
      ctx.arc(pupilX, pupilY, ringR, -Math.PI * 0.58, Math.PI * 0.58);
      ctx.stroke();
      ctx.restore();
    }
    drawSubstellarClouds(ctx, pupilX, pupilY, r, cloudNorm, flareActive) {
      if (cloudNorm < 0.05) return;
      ctx.save();
      ctx.translate(pupilX, pupilY);
      const deckR = r * (0.24 + cloudNorm * 0.34);
      const core = ctx.createRadialGradient(0, 0, deckR * 0.05, 0, 0, deckR);
      const boost = flareActive ? 1.15 : 1;
      core.addColorStop(0, `rgba(255, 252, 244, ${Math.min(0.92, (0.22 + cloudNorm * 0.68) * boost)})`);
      core.addColorStop(0.55, `rgba(232, 244, 255, ${Math.min(0.74, (0.14 + cloudNorm * 0.52) * boost)})`);
      core.addColorStop(1, "rgba(232, 244, 255, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, deckR, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(this.time * 0.22);
      const arms = 4;
      ctx.strokeStyle = `rgba(255, 253, 248, ${0.22 + cloudNorm * 0.56})`;
      ctx.lineCap = "round";
      for (let a = 0; a < arms; a++) {
        ctx.save();
        ctx.rotate(a * Math.PI * 2 / arms);
        ctx.lineWidth = Math.max(2, r * (0.02 + cloudNorm * 0.032));
        ctx.beginPath();
        ctx.arc(deckR * 0.16, 0, deckR * 0.56, 0.2, 2.05);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    drawFlareWaves(ctx, w, _h, cx, cy, r, flare) {
      ctx.save();
      const intensity = flare.active ? 0.5 + flare.currentIntensity : 0.28;
      for (let i = 0; i < 3; i++) {
        const phase = (this.time * 0.9 + i * 0.33) % 1;
        const waveR = w * 0.08 + phase * (cx - r * 0.4 + w * 0.14);
        const alpha = (1 - phase) * intensity * 0.65;
        ctx.strokeStyle = `rgba(255, 122, 62, ${alpha})`;
        ctx.lineWidth = 2.5 + (1 - phase) * 4;
        ctx.beginPath();
        ctx.arc(-w * 0.06, cy, waveR, -0.52, 0.52);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawZoneCallouts(ctx, cx, cy, r, telemetry) {
      ctx.save();
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const drawTag = (text, x, y, color) => {
        const padX = 7;
        const metrics = ctx.measureText(text);
        const bw = metrics.width + padX * 2;
        const bh = 20;
        ctx.fillStyle = "rgba(6, 11, 24, 0.78)";
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillText(text, x, y + 0.5);
      };
      const yBottom = cy + r + 22;
      drawTag(`DAY ${Math.round(telemetry.dayTemp)}\xB0C`, cx - r * 0.62, yBottom, "#ffb067");
      drawTag(`TWILIGHT ${Math.round(telemetry.twilightTemp)}\xB0C`, cx + r * 0.02, yBottom, "#54edb0");
      drawTag(`NIGHT ${Math.round(telemetry.nightTemp)}\xB0C`, cx + r * 0.68, yBottom, "#8bd4ff");
      ctx.restore();
    }
  };

  // src/simulation.ts
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  var ClimateSimulation = class {
    mission = MISSIONS[0];
    controls = { ...MISSIONS[0].defaultControls };
    telemetry;
    flare;
    stabilityTimer = 0;
    elapsedTime = 0;
    tutorialIndex = -1;
    // -1 = inactive, 0..3 = active steps
    score = 0;
    ended = false;
    freezeConceptTimer = 0;
    warningCooldown = 0;
    save;
    cb;
    constructor(save, callbacks) {
      this.save = save;
      this.cb = callbacks;
      this.telemetry = this.createInitialTelemetry();
      this.flare = this.createInitialFlare(this.mission);
      this.loadMission(MISSIONS[0].id, !save.tutorialCompleted);
    }
    createInitialTelemetry() {
      return {
        dayTemp: 62,
        nightTemp: -72,
        twilightTemp: 12,
        atmosphereStability: 94,
        habitability: 45,
        solarFlux: 1,
        iceCoverage: 0.42,
        thermalAlert: false,
        freezeAlert: false,
        thriving: false
      };
    }
    createInitialFlare(m) {
      const [minI, maxI] = m.flareInterval;
      return {
        active: false,
        warning: false,
        timeUntilNext: (minI + maxI) * 0.52,
        remaining: 0,
        duration: 7.5,
        peakIntensity: m.flareStrength,
        currentIntensity: 0,
        survivedCount: 0,
        minHabDuringFlare: 100
      };
    }
    loadMission(missionId, enableTutorial = false) {
      const found = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
      this.mission = found;
      this.controls = { ...found.defaultControls };
      this.stabilityTimer = 0;
      this.elapsedTime = 0;
      this.ended = false;
      this.freezeConceptTimer = 0;
      this.warningCooldown = 0;
      this.flare = this.createInitialFlare(found);
      this.tutorialIndex = enableTutorial && found.id === "aurelia" ? 0 : -1;
      const eq = this.computeTargets(0);
      this.telemetry = {
        dayTemp: eq.dayTemp,
        nightTemp: eq.nightTemp,
        twilightTemp: eq.twilightTemp,
        atmosphereStability: 92,
        habitability: eq.habitability,
        solarFlux: eq.solarFlux,
        iceCoverage: eq.iceCoverage,
        thermalAlert: eq.dayTemp > 82 || eq.twilightTemp > 36,
        freezeAlert: eq.nightTemp < -65,
        thriving: eq.habitability >= found.targetHabitability
      };
      if (found.greenhouseUnlocked && !this.save.seenConcepts.includes("greenhouse")) {
        this.cb.onConceptTrigger("greenhouse");
      }
      this.cb.onTutorialChanged();
    }
    advanceTutorial() {
      if (this.tutorialIndex < 0) return;
      if (this.tutorialIndex === 0) {
        this.tutorialIndex = 1;
        if (!this.save.seenConcepts.includes("tidally_locked")) {
          this.cb.onConceptTrigger("tidally_locked");
        }
      } else if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialIndex++;
      } else {
        this.tutorialIndex = -1;
        this.save.tutorialCompleted = true;
      }
      this.cb.onTutorialChanged();
    }
    setControls(partial) {
      if (typeof partial.oceanCurrents === "number") {
        this.controls.oceanCurrents = clamp(Math.round(partial.oceanCurrents), 0, 100);
      }
      if (typeof partial.cloudAlbedo === "number") {
        this.controls.cloudAlbedo = clamp(Math.round(partial.cloudAlbedo), 0, 100);
      }
      if (typeof partial.greenhouse === "number" && this.mission.greenhouseUnlocked) {
        this.controls.greenhouse = clamp(Math.round(partial.greenhouse), 0, 100);
      }
      if (this.tutorialIndex === 1 && this.controls.oceanCurrents >= 50) {
        this.tutorialIndex = 2;
        this.cb.onTutorialChanged();
      } else if (this.tutorialIndex === 2 && this.controls.cloudAlbedo >= 44) {
        this.tutorialIndex = 3;
        this.cb.onTutorialChanged();
      }
    }
    triggerSolarFlare() {
      if (this.flare.active) return;
      this.flare.warning = false;
      this.flare.active = true;
      this.flare.duration = 7.5;
      this.flare.remaining = this.flare.duration;
      this.flare.peakIntensity = this.mission.flareStrength;
      this.flare.minHabDuringFlare = this.telemetry.habitability;
      this.cb.onFlareStart();
      if (!this.save.seenConcepts.includes("solar_flare")) {
        this.cb.onConceptTrigger("solar_flare");
      }
    }
    computeTargets(flareIntensity) {
      const ocean = this.controls.oceanCurrents / 100;
      const clouds = this.controls.cloudAlbedo / 100;
      const gh = this.controls.greenhouse / 100;
      const solarFlux = this.mission.baseFlux + flareIntensity;
      const absorbedFlux = solarFlux * (1 - clouds * 0.44);
      const ghShift = (gh - 0.48) * 52;
      const dayTemp = clamp(
        -8 + absorbedFlux * 114 - ocean * 40 + ghShift * 0.72,
        -45,
        155
      );
      const nightTemp = clamp(
        -106 + ocean * 68 + absorbedFlux * 22 + ghShift * 0.62 - clouds * 6,
        -140,
        35
      );
      const twilightTemp = clamp(
        -34 + absorbedFlux * 66 + (ocean - 0.5) * 14 + ghShift * 0.85,
        -70,
        95
      );
      const tempDist = Math.abs(twilightTemp - 18);
      const tempScore = clamp(100 - tempDist * 3.1, 0, 100);
      let balancePenalty = 0;
      if (nightTemp < -65) balancePenalty += (-65 - nightTemp) * 1.4;
      if (dayTemp > 86) balancePenalty += (dayTemp - 86) * 1.1;
      if (ocean > 0.86) balancePenalty += (ocean - 0.86) * 120;
      if (ocean < 0.25) balancePenalty += (0.25 - ocean) * 70;
      const atmosFactor = clamp(this.telemetry ? this.telemetry.atmosphereStability / 100 : 1, 0.2, 1);
      const habitability = clamp((tempScore - balancePenalty) * (0.45 + 0.55 * atmosFactor), 0, 100);
      const iceCoverage = clamp(0.55 - (nightTemp + 50) * 85e-4 - (twilightTemp - 5) * 4e-3, 0.14, 0.9);
      return {
        solarFlux,
        dayTemp,
        nightTemp,
        twilightTemp,
        habitability,
        iceCoverage
      };
    }
    step(dt, paused) {
      if (paused || this.ended) return;
      const clampedDt = Math.min(dt, 0.1);
      this.elapsedTime += clampedDt;
      this.warningCooldown = Math.max(0, this.warningCooldown - clampedDt);
      const allowFlares = this.tutorialIndex < 0 || this.tutorialIndex >= 3;
      if (allowFlares) {
        if (this.flare.active) {
          this.flare.remaining -= clampedDt;
          const progress = 1 - clamp(this.flare.remaining / this.flare.duration, 0, 1);
          const envelope = Math.sin(progress * Math.PI);
          this.flare.currentIntensity = this.flare.peakIntensity * Math.pow(envelope, 0.75);
          this.flare.minHabDuringFlare = Math.min(
            this.flare.minHabDuringFlare,
            this.telemetry.habitability
          );
          if (this.flare.remaining <= 0) {
            this.flare.active = false;
            this.flare.currentIntensity = 0;
            this.flare.survivedCount++;
            this.save.flaresSurvived++;
            const [minI, maxI] = this.mission.flareInterval;
            this.flare.timeUntilNext = lerp(minI, maxI, Math.random());
            if (this.flare.minHabDuringFlare >= 70) {
              this.unlockMedal("flare_defender");
            }
          }
        } else {
          this.flare.timeUntilNext -= clampedDt;
          this.flare.warning = this.flare.timeUntilNext <= 3;
          if (this.flare.timeUntilNext <= 0) {
            this.triggerSolarFlare();
          }
        }
      } else {
        this.flare.warning = false;
        this.flare.currentIntensity = 0;
      }
      const targets = this.computeTargets(this.flare.currentIntensity);
      const rate = 1 - Math.exp(-clampedDt * 2.4);
      this.telemetry.solarFlux = targets.solarFlux;
      this.telemetry.dayTemp = lerp(this.telemetry.dayTemp, targets.dayTemp, rate);
      this.telemetry.nightTemp = lerp(this.telemetry.nightTemp, targets.nightTemp, rate);
      this.telemetry.twilightTemp = lerp(this.telemetry.twilightTemp, targets.twilightTemp, rate);
      this.telemetry.iceCoverage = lerp(this.telemetry.iceCoverage, targets.iceCoverage, rate);
      let atmosDelta = 0;
      const isFreezingOut = this.telemetry.nightTemp < -65;
      const isRunawayHeat = this.telemetry.dayTemp > 96 || this.telemetry.twilightTemp > 44;
      if (isFreezingOut) {
        const severity = clamp((-65 - this.telemetry.nightTemp) / 35, 0.2, 2.2);
        atmosDelta -= severity * 4.2;
        if (this.tutorialIndex !== 0) {
          this.freezeConceptTimer += clampedDt;
          if (this.freezeConceptTimer > 1.8 && !this.save.seenConcepts.includes("freeze_out")) {
            this.cb.onConceptTrigger("freeze_out");
          }
        }
      } else {
        this.freezeConceptTimer = Math.max(0, this.freezeConceptTimer - clampedDt);
      }
      if (isRunawayHeat) {
        const severity = clamp(
          Math.max((this.telemetry.dayTemp - 96) / 30, (this.telemetry.twilightTemp - 44) / 20),
          0.2,
          2.2
        );
        atmosDelta -= severity * 4.4;
      }
      if (!isFreezingOut && !isRunawayHeat) {
        atmosDelta += 3.2;
      }
      const minAtmos = this.tutorialIndex >= 0 && this.tutorialIndex < 3 ? 28 : 0;
      this.telemetry.atmosphereStability = clamp(
        this.telemetry.atmosphereStability + atmosDelta * clampedDt,
        minAtmos,
        100
      );
      const freshTargets = this.computeTargets(this.flare.currentIntensity);
      this.telemetry.habitability = lerp(
        this.telemetry.habitability,
        freshTargets.habitability,
        rate
      );
      this.telemetry.thermalAlert = this.telemetry.dayTemp > 84 || this.telemetry.twilightTemp > 34 || this.flare.active;
      this.telemetry.freezeAlert = isFreezingOut || this.telemetry.twilightTemp < 2;
      this.telemetry.thriving = this.telemetry.habitability >= this.mission.targetHabitability && !isFreezingOut && !isRunawayHeat;
      if ((isFreezingOut || isRunawayHeat) && this.warningCooldown <= 0 && this.tutorialIndex !== 0) {
        this.warningCooldown = 4.5;
        this.cb.onWarningPulse();
      }
      if (this.telemetry.habitability > this.save.bestHabitability) {
        this.save.bestHabitability = Math.round(this.telemetry.habitability);
      }
      if (this.telemetry.habitability >= 95) {
        this.unlockMedal("golden_balance");
      }
      if (this.telemetry.habitability >= this.mission.targetHabitability) {
        this.stabilityTimer = Math.min(
          this.mission.targetDuration,
          this.stabilityTimer + clampedDt
        );
        this.score += Math.round(this.telemetry.habitability * clampedDt * 1.5);
      } else {
        this.stabilityTimer = Math.max(0, this.stabilityTimer - clampedDt * 0.35);
      }
      if (this.stabilityTimer >= this.mission.targetDuration) {
        this.ended = true;
        this.score += 1e3;
        if (this.tutorialIndex >= 0) {
          this.tutorialIndex = -1;
          this.save.tutorialCompleted = true;
          this.cb.onTutorialChanged();
        }
        const newMedals = [];
        if (!this.save.completedMissions.includes(this.mission.id)) {
          this.save.completedMissions.push(this.mission.id);
        }
        if (!this.save.unlockedLogs.includes(this.mission.logId)) {
          this.save.unlockedLogs.push(this.mission.logId);
        }
        if (this.unlockMedal(this.mission.medalId)) {
          newMedals.push(this.mission.medalId);
        }
        if (this.save.unlockedLogs.length >= 3 && this.unlockMedal("deep_space_scholar")) {
          newMedals.push("deep_space_scholar");
        }
        this.cb.onOutcome({
          type: "victory",
          missionId: this.mission.id,
          newMedals,
          unlockedLogId: this.mission.logId
        });
        return;
      }
      if (this.telemetry.atmosphereStability <= 0) {
        this.ended = true;
        const froze = this.telemetry.nightTemp < -65;
        this.cb.onOutcome({
          type: "collapse",
          missionId: this.mission.id,
          reason: froze ? "Atmospheric Freeze-Out! The frozen night side dropped below -65\xB0C for too long, causing atmospheric gases to freeze into glaciers." : "Thermal Runaway Collapse! Intense heat overwhelmed the day side and boiled the twilight ring.",
          advice: froze ? "Next attempt: Increase Ocean Heat Currents to carry warm water into the dark hemisphere, and keep Greenhouse Balance supportive." : "Next attempt: Raise Cloud Albedo to reflect excess red-dwarf radiation\u2014especially during Solar Flares!",
          newMedals: []
        });
      }
    }
    unlockMedal(medalId) {
      if (this.save.unlockedMedals.includes(medalId)) return false;
      this.save.unlockedMedals.push(medalId);
      this.cb.onMedalUnlocked(medalId);
      return true;
    }
  };

  // src/ui.ts
  var GameUI = class {
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start");
    btnTitleMute = document.getElementById("btn-title-mute");
    hudMissionName = document.getElementById("hud-mission-name");
    hudMissionBadge = document.getElementById("hud-mission-badge");
    hudStabilityText = document.getElementById("hud-stability-text");
    hudStabilityFill = document.getElementById("hud-stability-fill");
    hudMedalCount = document.getElementById("hud-medal-count");
    btnLogs = document.getElementById("btn-logs");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    eventBanner = document.getElementById("event-banner");
    eventBannerText = document.getElementById("event-banner-text");
    valHab = document.getElementById("val-habitability");
    barHab = document.getElementById("bar-habitability");
    valTwilight = document.getElementById("val-twilight-temp");
    barTwilight = document.getElementById("bar-twilight-temp");
    valDayNight = document.getElementById("val-day-night");
    barDayNight = document.getElementById("bar-day-night");
    valAtmos = document.getElementById("val-atmos");
    barAtmos = document.getElementById("bar-atmos");
    tutorialCard = document.getElementById("tutorial-card");
    tutStepLabel = document.getElementById("tut-step-label");
    tutStepBody = document.getElementById("tut-step-body");
    btnTutNext = document.getElementById("btn-tut-next");
    cardOcean = document.getElementById("card-ocean");
    cardClouds = document.getElementById("card-clouds");
    cardGreenhouse = document.getElementById("card-greenhouse");
    sliderOcean = document.getElementById("slider-ocean");
    sliderClouds = document.getElementById("slider-clouds");
    sliderGreenhouse = document.getElementById("slider-greenhouse");
    outOcean = document.getElementById("out-ocean");
    outClouds = document.getElementById("out-clouds");
    outGreenhouse = document.getElementById("out-greenhouse");
    hintGreenhouse = document.getElementById("hint-greenhouse");
    conceptModal = document.getElementById("concept-modal");
    conceptKicker = document.getElementById("concept-kicker");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptVocab = document.getElementById("concept-vocab");
    conceptRealWorld = document.getElementById("concept-realworld");
    btnConceptOk = document.getElementById("btn-concept-ok");
    outcomeModal = document.getElementById("outcome-modal");
    outcomeKicker = document.getElementById("outcome-kicker");
    outcomeTitle = document.getElementById("outcome-title");
    outcomeMedalBox = document.getElementById("outcome-medal-box");
    outcomeMedalIcon = document.getElementById("outcome-medal-icon");
    outcomeMedalName = document.getElementById("outcome-medal-name");
    outcomeMedalDesc = document.getElementById("outcome-medal-desc");
    outcomeBody = document.getElementById("outcome-body");
    outcomeScience = document.getElementById("outcome-science");
    btnOutcomeSecondary = document.getElementById("btn-outcome-secondary");
    btnOutcomePrimary = document.getElementById("btn-outcome-primary");
    logsModal = document.getElementById("logs-modal");
    logsContent = document.getElementById("logs-content");
    btnLogsClose = document.getElementById("btn-logs-close");
    tabBtns = {
      worlds: document.getElementById("tab-worlds"),
      medals: document.getElementById("tab-medals"),
      logs: document.getElementById("tab-logs"),
      glossary: document.getElementById("tab-glossary")
    };
    activeTab = "worlds";
    handlers;
    currentOutcome = null;
    lastSim = null;
    lastSave = null;
    constructor(handlers) {
      this.handlers = handlers;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.handlers.onStart());
      this.btnTitleMute.addEventListener("click", () => this.handlers.onToggleMute());
      this.sliderOcean.addEventListener("input", () => {
        const val = Number(this.sliderOcean.value);
        this.handlers.onSliderChange({ oceanCurrents: val }, val / 100);
      });
      this.sliderClouds.addEventListener("input", () => {
        const val = Number(this.sliderClouds.value);
        this.handlers.onSliderChange({ cloudAlbedo: val }, val / 100);
      });
      this.sliderGreenhouse.addEventListener("input", () => {
        const val = Number(this.sliderGreenhouse.value);
        this.handlers.onSliderChange({ greenhouse: val }, val / 100);
      });
      this.btnTutNext.addEventListener("click", () => {
        this.handlers.onButtonClick();
        this.handlers.onTutorialNext();
      });
      this.btnPause.addEventListener("click", () => {
        this.handlers.onButtonClick();
        this.handlers.onTogglePause();
      });
      this.btnMute.addEventListener("click", () => this.handlers.onToggleMute());
      this.btnLogs.addEventListener("click", () => {
        this.handlers.onButtonClick();
        this.openArchive("worlds");
      });
      this.btnLogsClose.addEventListener("click", () => {
        this.handlers.onButtonClick();
        this.closeArchive();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.handlers.onButtonClick();
        this.hideConceptPopup();
        this.handlers.onConceptDismiss();
      });
      this.btnOutcomePrimary.addEventListener("click", () => {
        this.handlers.onButtonClick();
        const out = this.currentOutcome;
        this.hideOutcomeModal();
        if (out?.type === "victory") {
          const curIdx = MISSIONS.findIndex((m) => m.id === out.missionId);
          const nextMission = MISSIONS[(curIdx + 1) % MISSIONS.length];
          this.handlers.onSelectMission(nextMission.id);
        } else {
          this.handlers.onRetryMission();
        }
      });
      this.btnOutcomeSecondary.addEventListener("click", () => {
        this.handlers.onButtonClick();
        this.hideOutcomeModal();
        this.openArchive("logs");
      });
      Object.keys(this.tabBtns).forEach((tab) => {
        this.tabBtns[tab].addEventListener("click", () => {
          this.handlers.onButtonClick();
          this.activeTab = tab;
          this.renderArchiveContent();
        });
      });
    }
    setScreen(screen) {
      if (screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.uiRoot.classList.add("hidden");
      } else {
        this.titleOverlay.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
      }
    }
    setMutedLabel(muted) {
      this.btnTitleMute.textContent = muted ? "Audio: Off" : "Audio: On";
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    setPausedLabel(paused) {
      this.btnPause.textContent = paused ? "Resume" : "Pause";
    }
    syncMissionControls(sim) {
      this.hudMissionName.textContent = sim.mission.name;
      this.hudMissionBadge.textContent = `MISSION ${sim.mission.index + 1}/${MISSIONS.length}`;
      this.sliderOcean.value = String(sim.controls.oceanCurrents);
      this.sliderClouds.value = String(sim.controls.cloudAlbedo);
      this.sliderGreenhouse.value = String(sim.controls.greenhouse);
      this.outOcean.textContent = `${sim.controls.oceanCurrents}%`;
      this.outClouds.textContent = `${sim.controls.cloudAlbedo}%`;
      if (sim.mission.greenhouseUnlocked) {
        this.cardGreenhouse.classList.remove("locked");
        this.sliderGreenhouse.disabled = false;
        this.outGreenhouse.textContent = `${sim.controls.greenhouse}%`;
        this.hintGreenhouse.textContent = "Traps twilight warmth; too high causes runaway heat.";
      } else {
        this.cardGreenhouse.classList.add("locked");
        this.sliderGreenhouse.disabled = true;
        this.outGreenhouse.textContent = `Auto (${sim.controls.greenhouse}%)`;
        this.hintGreenhouse.textContent = "Unlocks in Mission 2 to balance atmospheric warmth.";
      }
      this.syncTutorial(sim);
    }
    syncTutorial(sim) {
      this.cardOcean.classList.remove("highlight");
      this.cardClouds.classList.remove("highlight");
      this.cardGreenhouse.classList.remove("highlight");
      if (sim.tutorialIndex < 0 || sim.tutorialIndex >= TUTORIAL_STEPS.length) {
        this.tutorialCard.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[sim.tutorialIndex];
      this.tutorialCard.classList.remove("hidden");
      this.tutStepLabel.textContent = step.title;
      this.tutStepBody.innerHTML = step.body;
      if (step.highlightControl === "ocean") this.cardOcean.classList.add("highlight");
      if (step.highlightControl === "clouds") this.cardClouds.classList.add("highlight");
      if (step.highlightControl === "greenhouse") this.cardGreenhouse.classList.add("highlight");
      if (step.requiresAction === "ocean") {
        this.btnTutNext.textContent = "Skip";
      } else if (step.requiresAction === "clouds") {
        this.btnTutNext.textContent = "Skip";
      } else if (step.requiresAction === "stabilize") {
        this.btnTutNext.textContent = "Hide Tip";
      } else {
        this.btnTutNext.textContent = "Next";
      }
    }
    updateHUD(sim, save) {
      this.lastSim = sim;
      this.lastSave = save;
      const t = sim.telemetry;
      const pct = Math.min(100, sim.stabilityTimer / sim.mission.targetDuration * 100);
      this.hudStabilityText.textContent = `${sim.stabilityTimer.toFixed(1)}s / ${sim.mission.targetDuration}s (\u2265${sim.mission.targetHabitability}%)`;
      this.hudStabilityFill.style.width = `${pct.toFixed(1)}%`;
      this.hudMedalCount.textContent = `${save.unlockedMedals.length}/${MEDALS.length}`;
      this.outOcean.textContent = `${sim.controls.oceanCurrents}%`;
      this.outClouds.textContent = `${sim.controls.cloudAlbedo}%`;
      this.outGreenhouse.textContent = sim.mission.greenhouseUnlocked ? `${sim.controls.greenhouse}%` : `Auto (${sim.controls.greenhouse}%)`;
      const hab = Math.round(t.habitability);
      this.valHab.textContent = `${hab}%`;
      this.barHab.style.width = `${hab}%`;
      this.barHab.style.background = hab >= sim.mission.targetHabitability ? "#3ee09c" : hab >= 48 ? "#f7be59" : "#ff5c5c";
      const tw = Math.round(t.twilightTemp);
      this.valTwilight.textContent = `${tw}\xB0C`;
      const twNorm = Math.max(0, Math.min(100, (tw + 30) / 85 * 100));
      this.barTwilight.style.width = `${twNorm}%`;
      this.barTwilight.style.background = tw >= 10 && tw <= 26 ? "#3ee09c" : tw > 26 ? "#ff7c43" : "#73c6ff";
      this.valDayNight.textContent = `${Math.round(t.dayTemp)}\xB0 / ${Math.round(t.nightTemp)}\xB0`;
      const dayNorm = Math.max(0, Math.min(100, (t.dayTemp + 20) / 140 * 100));
      this.barDayNight.style.width = `${dayNorm}%`;
      this.barDayNight.style.background = t.dayTemp > 84 ? "#ff4f5e" : "#f7be59";
      const atm = Math.round(t.atmosphereStability);
      this.valAtmos.textContent = `${atm}%`;
      this.barAtmos.style.width = `${atm}%`;
      this.barAtmos.style.background = atm < 40 ? "#ff5c5c" : "#5cd6f0";
      this.eventBanner.classList.remove("hidden", "freeze", "thriving");
      if (sim.flare.active) {
        this.eventBannerText.textContent = `SOLAR FLARE ACTIVE (${sim.flare.remaining.toFixed(1)}s) \u2014 Raise Cloud Albedo!`;
      } else if (sim.flare.warning) {
        this.eventBannerText.textContent = `Red Dwarf Flare Incoming in ${Math.ceil(sim.flare.timeUntilNext)}s!`;
      } else if (t.freezeAlert) {
        this.eventBanner.classList.add("freeze");
        this.eventBannerText.textContent = "ATMOSPHERIC FREEZE-OUT RISK \u2014 Boost Ocean Heat Currents!";
      } else if (t.thermalAlert) {
        this.eventBannerText.textContent = "THERMAL ALERT \u2014 Substellar Day Side Overheating!";
      } else if (t.thriving) {
        this.eventBanner.classList.add("thriving");
        this.eventBannerText.textContent = "TWILIGHT RING THRIVING \u2014 Hold Steady to Lock Climate!";
      } else {
        this.eventBanner.classList.add("hidden");
      }
    }
    showConceptPopup(conceptId) {
      const data = CONCEPT_POPUPS[conceptId];
      if (!data) return;
      this.conceptKicker.textContent = data.kicker;
      this.conceptTitle.textContent = data.title;
      this.conceptBody.textContent = data.body;
      this.conceptVocab.innerHTML = data.vocab;
      this.conceptRealWorld.innerHTML = data.realWorld;
      this.conceptModal.classList.remove("hidden");
    }
    hideConceptPopup() {
      this.conceptModal.classList.add("hidden");
    }
    isAnyModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.outcomeModal.classList.contains("hidden") || !this.logsModal.classList.contains("hidden");
    }
    dismissActiveModal() {
      if (!this.conceptModal.classList.contains("hidden")) {
        this.hideConceptPopup();
        this.handlers.onConceptDismiss();
      } else if (!this.logsModal.classList.contains("hidden")) {
        this.closeArchive();
      }
    }
    showOutcomeModal(outcome) {
      this.currentOutcome = outcome;
      const mission = MISSIONS.find((m) => m.id === outcome.missionId) ?? MISSIONS[0];
      if (outcome.type === "victory") {
        this.outcomeKicker.textContent = "CLIMATE CALIBRATION COMPLETE";
        this.outcomeTitle.textContent = `${mission.name} Stabilized!`;
        this.outcomeBody.textContent = mission.debriefSummary;
        this.outcomeScience.textContent = mission.debriefScience;
        const medal = MEDALS.find((m) => m.id === mission.medalId);
        if (medal) {
          this.outcomeMedalBox.classList.remove("hidden");
          this.outcomeMedalIcon.textContent = medal.icon;
          this.outcomeMedalName.textContent = `Medal Earned: ${medal.name}`;
          this.outcomeMedalDesc.textContent = `${medal.description} + Discovery Log unlocked!`;
        } else {
          this.outcomeMedalBox.classList.add("hidden");
        }
        const isLast = mission.index >= MISSIONS.length - 1;
        this.btnOutcomePrimary.textContent = isLast ? "Replay Aurelia-b" : `Next: ${MISSIONS[mission.index + 1].name}`;
        this.btnOutcomeSecondary.classList.remove("hidden");
        this.btnOutcomeSecondary.textContent = "Discovery Log";
      } else {
        this.outcomeKicker.textContent = "CLIMATE COLLAPSE DIAGNOSTIC";
        this.outcomeTitle.textContent = `${mission.name} Lost Balance`;
        this.outcomeMedalBox.classList.add("hidden");
        this.outcomeBody.textContent = outcome.reason ?? "The planet\u2019s atmosphere collapsed.";
        this.outcomeScience.textContent = outcome.advice ?? "Adjust ocean currents and clouds to restore balance.";
        this.btnOutcomePrimary.textContent = "Retry Calibration";
        this.btnOutcomeSecondary.classList.add("hidden");
      }
      this.outcomeModal.classList.remove("hidden");
    }
    hideOutcomeModal() {
      this.outcomeModal.classList.add("hidden");
    }
    openArchive(tab = "worlds") {
      this.activeTab = tab;
      this.logsModal.classList.remove("hidden");
      this.handlers.onLogsOpen(true);
      this.renderArchiveContent();
    }
    closeArchive() {
      this.logsModal.classList.add("hidden");
      this.handlers.onLogsOpen(false);
    }
    renderArchiveContent() {
      Object.keys(this.tabBtns).forEach((t) => {
        this.tabBtns[t].classList.toggle("active", t === this.activeTab);
      });
      const save = this.lastSave;
      const sim = this.lastSim;
      if (!save || !sim) return;
      if (this.activeTab === "worlds") {
        const cards = MISSIONS.map((m) => {
          const done = save.completedMissions.includes(m.id);
          const active = sim.mission.id === m.id;
          return `
          <button type="button" class="mission-chip ${active ? "active" : ""}" data-mission="${m.id}">
            <strong>${m.name} ${done ? "\u2713" : ""}</strong>
            <small>${m.subtitle}</small>
            <small style="color:#5cd6f0;">Target: \u2265${m.targetHabitability}% for ${m.targetDuration}s</small>
          </button>
        `;
        }).join("");
        this.logsContent.innerHTML = `
        <p class="modal-body" style="margin-bottom:10px;">Select an exoplanet to calibrate or replay:</p>
        <div class="mission-selector">${cards}</div>
        <div class="realworld-box" style="margin-bottom:0;">
          <strong>Observatory Record:</strong> Best Habitability ${save.bestHabitability}% \xB7 Solar Flares Survived: ${save.flaresSurvived} \xB7 Medals: ${save.unlockedMedals.length}/${MEDALS.length}
        </div>
      `;
        this.logsContent.querySelectorAll("[data-mission]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const mid = btn.dataset.mission;
            if (!mid) return;
            this.handlers.onButtonClick();
            this.closeArchive();
            this.handlers.onSelectMission(mid);
          });
        });
        return;
      }
      if (this.activeTab === "medals") {
        this.logsContent.innerHTML = MEDALS.map((m) => {
          const earned = save.unlockedMedals.includes(m.id);
          return `
          <div class="log-entry ${earned ? "unlocked" : ""}" style="opacity:${earned ? 1 : 0.52};display:flex;gap:12px;align-items:center;">
            <div class="medal-emblem" style="width:40px;height:40px;font-size:18px;${earned ? "" : "filter:grayscale(1);"}">${m.icon}</div>
            <div>
              <h4>${m.name} ${earned ? "\xB7 EARNED" : "\xB7 LOCKED"}</h4>
              <p>${m.description}</p>
            </div>
          </div>
        `;
        }).join("");
        return;
      }
      if (this.activeTab === "logs") {
        this.logsContent.innerHTML = DISCOVERY_LOGS.map((log) => {
          const unlocked = save.unlockedLogs.includes(log.id);
          return `
          <div class="log-entry ${unlocked ? "unlocked" : ""}">
            <h4>${log.title}</h4>
            ${unlocked ? `<p style="margin-bottom:8px;">${log.body}</p><p style="color:#ffe094;">${log.funFact}</p>` : `<p style="color:#8da0c4;">Locked \u2014 ${log.subtitle} to decrypt this deep-space climate report.</p>`}
          </div>
        `;
        }).join("");
        return;
      }
      const entries = Object.values(CONCEPT_POPUPS);
      this.logsContent.innerHTML = entries.map(
        (c) => `
      <div class="log-entry unlocked">
        <h4>${c.title}</h4>
        <p style="margin-bottom:6px;">${c.vocab}</p>
        <p style="color:#ffe094;">${c.realWorld}</p>
      </div>
    `
      ).join("");
    }
  };

  // src/main.ts
  var SAVE_KEY = "eyeball_earth_progress_v1";
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SAVE);
    const r = raw;
    return {
      schemaVersion: 1,
      completedMissions: Array.isArray(r.completedMissions) ? [...r.completedMissions] : [],
      unlockedMedals: Array.isArray(r.unlockedMedals) ? [...r.unlockedMedals] : [],
      unlockedLogs: Array.isArray(r.unlockedLogs) ? [...r.unlockedLogs] : [],
      seenConcepts: Array.isArray(r.seenConcepts) ? [...r.seenConcepts] : [],
      bestHabitability: Number.isFinite(r.bestHabitability) ? Number(r.bestHabitability) : 0,
      flaresSurvived: Number.isFinite(r.flaresSurvived) ? Number(r.flaresSurvived) : 0,
      tutorialCompleted: Boolean(r.tutorialCompleted)
    };
  }
  var EyeballEarthApp = class {
    renderer;
    sound = new SoundController();
    save = structuredClone(DEFAULT_SAVE);
    sim;
    ui;
    screen = "title";
    userPaused = false;
    modalPaused = false;
    conceptQueue = [];
    activeConcept = null;
    rafId = 0;
    lastFrameMs = 0;
    constructor() {
      const canvas = document.getElementById("game-canvas");
      this.renderer = new PlanetRenderer(canvas);
      this.sim = new ClimateSimulation(this.save, {
        onConceptTrigger: (id) => this.enqueueConcept(id),
        onFlareStart: () => this.sound.playFlare(),
        onWarningPulse: () => this.sound.playWarning(),
        onMedalUnlocked: () => {
          this.sound.playMedal();
          void this.persistSave();
        },
        onOutcome: (outcome) => {
          this.screen = outcome.type === "collapse" ? "gameover" : "playing";
          this.modalPaused = true;
          if (outcome.type === "victory") {
            this.sound.playMedal();
          } else {
            this.sound.playWarning();
          }
          void this.persistSave();
          this.ui.showOutcomeModal(outcome);
          this.syncWindowHandle();
        },
        onTutorialChanged: () => {
          this.ui?.syncTutorial(this.sim);
        }
      });
      this.ui = new GameUI({
        onStart: () => this.startGame(),
        onSliderChange: (partial, norm) => {
          void this.sound.initAndUnlock();
          this.sound.playSlider(norm);
          this.sim.setControls(partial);
          this.ui.updateHUD(this.sim, this.save);
          this.syncWindowHandle();
        },
        onTutorialNext: () => this.sim.advanceTutorial(),
        onTogglePause: () => {
          this.userPaused = !this.userPaused;
          this.ui.setPausedLabel(this.userPaused);
          this.syncWindowHandle();
        },
        onToggleMute: () => {
          const muted = this.sound.toggleMute();
          this.ui.setMutedLabel(muted);
        },
        onConceptDismiss: () => {
          this.activeConcept = null;
          this.showNextConceptOrResume();
        },
        onSelectMission: (missionId) => this.startMission(missionId),
        onRetryMission: () => this.startMission(this.sim.mission.id),
        onLogsOpen: (open) => {
          this.modalPaused = open || this.activeConcept !== null;
          this.syncWindowHandle();
        },
        onButtonClick: () => {
          void this.sound.initAndUnlock();
          this.sound.playButton();
        }
      });
      this.ui.setMutedLabel(this.sound.isMuted());
      this.ui.syncMissionControls(this.sim);
      this.ui.updateHUD(this.sim, this.save);
      window.addEventListener("resize", () => this.renderer.resize());
      window.addEventListener("keydown", (e) => this.onKeyDown(e));
      this.exposeWindowHandle();
      void this.hydrateAndRegisterSave();
      this.lastFrameMs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    async hydrateAndRegisterSave() {
      try {
        const loaded = await loadState(SAVE_KEY, null);
        const hydrated = hydrateSave(loaded);
        Object.assign(this.save, hydrated);
        this.ui.updateHUD(this.sim, this.save);
      } catch {
      }
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12e3 });
    }
    async persistSave() {
      try {
        await saveState(SAVE_KEY, this.save);
      } catch {
      }
    }
    startGame() {
      void this.sound.initAndUnlock();
      this.sound.playButton();
      this.screen = "playing";
      this.userPaused = false;
      this.modalPaused = false;
      this.ui.setScreen("playing");
      this.ui.setPausedLabel(false);
      this.sim.loadMission(MISSIONS[0].id, !this.save.tutorialCompleted);
      this.ui.syncMissionControls(this.sim);
      this.ui.updateHUD(this.sim, this.save);
      this.syncWindowHandle();
    }
    startMission(missionId) {
      this.screen = "playing";
      this.userPaused = false;
      this.modalPaused = false;
      this.conceptQueue = [];
      this.activeConcept = null;
      this.ui.hideConceptPopup();
      this.ui.hideOutcomeModal();
      this.ui.setScreen("playing");
      this.ui.setPausedLabel(false);
      this.sim.loadMission(missionId, missionId === "aurelia" && !this.save.tutorialCompleted);
      this.ui.syncMissionControls(this.sim);
      this.ui.updateHUD(this.sim, this.save);
      this.syncWindowHandle();
    }
    enqueueConcept(conceptId) {
      if (this.save.seenConcepts.includes(conceptId)) return;
      if (this.activeConcept === conceptId || this.conceptQueue.includes(conceptId)) return;
      this.save.seenConcepts.push(conceptId);
      this.conceptQueue.push(conceptId);
      if (!this.activeConcept && this.screen === "playing") {
        this.showNextConceptOrResume();
      }
    }
    showNextConceptOrResume() {
      const next = this.conceptQueue.shift() ?? null;
      if (next) {
        this.activeConcept = next;
        this.modalPaused = true;
        this.sound.playPopup();
        this.ui.showConceptPopup(next);
      } else {
        this.modalPaused = this.ui.isAnyModalOpen();
      }
      this.syncWindowHandle();
    }
    onKeyDown(e) {
      if (e.code === "Space" || e.code === "Enter") {
        if (this.screen === "title") {
          e.preventDefault();
          this.startGame();
        } else if (this.activeConcept) {
          e.preventDefault();
          this.ui.dismissActiveModal();
        }
      } else if (e.code === "KeyP" && this.screen === "playing" && !this.ui.isAnyModalOpen()) {
        this.userPaused = !this.userPaused;
        this.ui.setPausedLabel(this.userPaused);
      } else if (e.code === "KeyM") {
        const muted = this.sound.toggleMute();
        this.ui.setMutedLabel(muted);
      }
    }
    isSimPaused() {
      return this.screen !== "playing" || this.userPaused || this.modalPaused;
    }
    stepSimulation(dt) {
      if (!this.isSimPaused()) {
        this.sim.step(dt, false);
        this.ui.updateHUD(this.sim, this.save);
      }
      this.syncWindowHandle();
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastFrameMs) / 1e3));
      this.lastFrameMs = ts;
      this.stepSimulation(dt);
      this.renderer.render(
        dt,
        this.sim.controls,
        this.sim.telemetry,
        this.sim.flare,
        this.screen === "title"
      );
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.sim.score,
          lives: 1,
          missionId: this.sim.mission.id,
          habitability: Math.round(this.sim.telemetry.habitability),
          atmosphereStability: Math.round(this.sim.telemetry.atmosphereStability),
          stabilityProgress: Number(this.sim.stabilityTimer.toFixed(2)),
          paused: this.isSimPaused(),
          player: {
            oceanCurrents: this.sim.controls.oceanCurrents,
            cloudAlbedo: this.sim.controls.cloudAlbedo,
            greenhouse: this.sim.controls.greenhouse
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
            this.renderer.render(
              dt,
              this.sim.controls,
              this.sim.telemetry,
              this.sim.flare,
              this.screen === "title"
            );
          }
        },
        pause: () => {
          this.userPaused = true;
          this.ui.setPausedLabel(true);
          this.syncWindowHandle();
        },
        resume: () => {
          this.userPaused = false;
          this.ui.setPausedLabel(false);
          this.syncWindowHandle();
        },
        setControls: (partial) => {
          this.sim.setControls(partial);
          this.ui.syncMissionControls(this.sim);
          this.ui.updateHUD(this.sim, this.save);
          this.syncWindowHandle();
        },
        triggerFlare: () => {
          this.sim.triggerSolarFlare();
          this.ui.updateHUD(this.sim, this.save);
        },
        startMission: (missionId) => this.startMission(missionId),
        dismissModal: () => this.ui.dismissActiveModal()
      };
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.sim.score;
      window.game.state.lives = this.sim.telemetry.atmosphereStability > 0 ? 1 : 0;
      window.game.state.missionId = this.sim.mission.id;
      window.game.state.habitability = Math.round(this.sim.telemetry.habitability);
      window.game.state.atmosphereStability = Math.round(this.sim.telemetry.atmosphereStability);
      window.game.state.stabilityProgress = Number(this.sim.stabilityTimer.toFixed(2));
      window.game.state.paused = this.isSimPaused();
      window.game.state.player = {
        oceanCurrents: this.sim.controls.oceanCurrents,
        cloudAlbedo: this.sim.controls.cloudAlbedo,
        greenhouse: this.sim.controls.greenhouse
      };
    }
  };
  document.fonts?.ready?.finally(() => {
    new EyeballEarthApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29udGVudC50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZXllYmFsbF9lYXJ0aF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdEFuZFVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9leWViYWxsX2FtYmllbnQubXAzJyxcbiAgICAgICAgc2xpZGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGlkZXIud2F2JyxcbiAgICAgICAgYnV0dG9uOiAnYXNzZXRzL2F1ZGlvL3NmeF9idXR0b24ud2F2JyxcbiAgICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gICAgICAgIGZsYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mbGFyZS53YXYnLFxuICAgICAgICBtZWRhbDogJ2Fzc2V0cy9hdWRpby9zZnhfbWVkYWwud2F2JyxcbiAgICAgICAgd2FybmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwbGF5U2xpZGVyKHZhbHVlTm9ybTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmF0ZSA9IDAuODYgKyB2YWx1ZU5vcm0gKiAwLjM0O1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NsaWRlcicsIHsgdm9sdW1lOiAwLjQyLCByYXRlLCBtaW5HYXBNczogNzUgfSk7XG4gIH1cblxuICBwbGF5QnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2J1dHRvbicsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiA2MCB9KTtcbiAgfVxuXG4gIHBsYXlQb3B1cCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwb3B1cCcsIHsgdm9sdW1lOiAwLjYyLCBtaW5HYXBNczogMjUwIH0pO1xuICB9XG5cbiAgcGxheUZsYXJlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2ZsYXJlJywgeyB2b2x1bWU6IDAuNzIsIG1pbkdhcE1zOiAxMjAwIH0pO1xuICB9XG5cbiAgcGxheU1lZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ21lZGFsJywgeyB2b2x1bWU6IDAuNzQsIG1pbkdhcE1zOiA1MDAgfSk7XG4gIH1cblxuICBwbGF5V2FybmluZygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd3YXJuaW5nJywgeyB2b2x1bWU6IDAuNTgsIG1pbkdhcE1zOiAzMjAwIH0pO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDb25jZXB0UG9wdXAsXG4gIERpc2NvdmVyeUxvZ0RlZixcbiAgTWVkYWxEZWYsXG4gIE1pc3Npb25Db25maWcsXG4gIFNhdmVQcm9ncmVzcyxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZVByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIHVubG9ja2VkTWVkYWxzOiBbXSxcbiAgdW5sb2NrZWRMb2dzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgYmVzdEhhYml0YWJpbGl0eTogMCxcbiAgZmxhcmVzU3Vydml2ZWQ6IDAsXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdhdXJlbGlhJyxcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnQXVyZWxpYS1iJyxcbiAgICBzdWJ0aXRsZTogJ0d1aWRlZCBDYWxpYnJhdGlvbiBcdTAwQjcgQ2xhc3NpYyBFeWViYWxsIFdvcmxkJyxcbiAgICBzdGFyTmFtZTogJ0dsaWVzZS00MTIgUmVkIER3YXJmJyxcbiAgICBiYXNlRmx1eDogMS4wNCxcbiAgICB0YXJnZXRIYWJpdGFiaWxpdHk6IDc1LFxuICAgIHRhcmdldER1cmF0aW9uOiAxOCxcbiAgICBncmVlbmhvdXNlVW5sb2NrZWQ6IGZhbHNlLFxuICAgIGRlZmF1bHRDb250cm9sczogeyBvY2VhbkN1cnJlbnRzOiAyNCwgY2xvdWRBbGJlZG86IDIyLCBncmVlbmhvdXNlOiA0OCB9LFxuICAgIGZsYXJlSW50ZXJ2YWw6IFsxNiwgMjRdLFxuICAgIGZsYXJlU3RyZW5ndGg6IDAuMzQsXG4gICAgbWVkYWxJZDogJ3Rlcm1pbmF0b3Jfc3Rld2FyZCcsXG4gICAgbG9nSWQ6ICdsb2dfZXllYmFsbF93b3JsZCcsXG4gICAgZGVicmllZlN1bW1hcnk6XG4gICAgICAnQnJpbGxpYW50IGNhbGlicmF0aW9uLCBDbGltYXRvbG9naXN0ISBBdXJlbGlhLWIgbm93IG1haW50YWlucyBhIGx1c2gsIGdvbGRlbiBldGVybmFsLXN1bnNldCB0d2lsaWdodCBiZWx0IHdpdGggZmxvd2luZyBvY2VhbnMgYW5kIGEgc3RhYmxlIGF0bW9zcGhlcmUuJyxcbiAgICBkZWJyaWVmU2NpZW5jZTpcbiAgICAgICdSZWFsLVdvcmxkIFNjaWVuY2U6IEFyb3VuZCBkaW0gTS1kd2FyZiBzdGFycywgaGFiaXRhYmxlIHBsYW5ldHMgb3JiaXQgc28gY2xvc2UgdGhhdCBncmF2aXR5IGxvY2tzIG9uZSBmYWNlIHRvIHRoZSBzdGFyLiBPY2VhbiBoZWF0IHRyYW5zcG9ydCBhbmQgYnJpZ2h0IHN1YnN0ZWxsYXIgY2xvdWRzIHdvcmsgdG9nZXRoZXIgbGlrZSBhIG5hdHVyYWwgcGxhbmV0YXJ5IHRoZXJtb3N0YXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZW1iZXInLFxuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdFbWJlci1kJyxcbiAgICBzdWJ0aXRsZTogJ0lubmVyLUVkZ2UgRnVybmFjZSBcdTAwQjcgR3JlZW5ob3VzZSBDb250cm9sIFVubG9ja2VkJyxcbiAgICBzdGFyTmFtZTogJ1Byb3hpbWEtQ2xhc3MgUmVkIER3YXJmJyxcbiAgICBiYXNlRmx1eDogMS4yNCxcbiAgICB0YXJnZXRIYWJpdGFiaWxpdHk6IDc4LFxuICAgIHRhcmdldER1cmF0aW9uOiAyNCxcbiAgICBncmVlbmhvdXNlVW5sb2NrZWQ6IHRydWUsXG4gICAgZGVmYXVsdENvbnRyb2xzOiB7IG9jZWFuQ3VycmVudHM6IDM2LCBjbG91ZEFsYmVkbzogMzAsIGdyZWVuaG91c2U6IDcyIH0sXG4gICAgZmxhcmVJbnRlcnZhbDogWzE0LCAyMF0sXG4gICAgZmxhcmVTdHJlbmd0aDogMC40OCxcbiAgICBtZWRhbElkOiAnc29sYXJfc2hpZWxkJyxcbiAgICBsb2dJZDogJ2xvZ19jbG91ZF9hbGJlZG8nLFxuICAgIGRlYnJpZWZTdW1tYXJ5OlxuICAgICAgJ091dHN0YW5kaW5nISBZb3UgdGFtZWQgRW1iZXItZFx1MjAxOXMgaW50ZW5zZSByZWQtZHdhcmYgcmFkaWF0aW9uIGJ5IHBhaXJpbmcgcmVmbGVjdGl2ZSBzdWJzdGVsbGFyIGNsb3VkcyB3aXRoIGNhcmVmdWwgZ3JlZW5ob3VzZSB0dW5pbmcuJyxcbiAgICBkZWJyaWVmU2NpZW5jZTpcbiAgICAgICdSZWFsLVdvcmxkIFNjaWVuY2U6IE5BU0EgY2xpbWF0ZSBtb2RlbHMgc2hvdyB0aGF0IHRoaWNrIHJlZmxlY3RpdmUgY2xvdWRzIGZvcm1pbmcgcmlnaHQgb3ZlciB0aGUgc3Vic3RlbGxhciBvY2VhbiBib3VuY2UgYXdheSBleHRyYSBoZWF0XHUyMDE0YWN0dWFsbHkgd2lkZW5pbmcgdGhlIGlubmVyIGhhYml0YWJsZSB6b25lIG9mIHJlZCBkd2FyZiBzdGFycyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbGFjaXMnLFxuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdHbGFjaXMtYycsXG4gICAgc3VidGl0bGU6ICdGcm9zdC1FZGdlIEZyb250aWVyIFx1MDBCNyBGcmVlemUtT3V0ICYgU3VwZXJmbGFyZXMnLFxuICAgIHN0YXJOYW1lOiAnVHJhcHBpc3QtQW5hbG9nIFJlZCBEd2FyZicsXG4gICAgYmFzZUZsdXg6IDAuODUsXG4gICAgdGFyZ2V0SGFiaXRhYmlsaXR5OiA4MCxcbiAgICB0YXJnZXREdXJhdGlvbjogMjgsXG4gICAgZ3JlZW5ob3VzZVVubG9ja2VkOiB0cnVlLFxuICAgIGRlZmF1bHRDb250cm9sczogeyBvY2VhbkN1cnJlbnRzOiAyMiwgY2xvdWRBbGJlZG86IDU4LCBncmVlbmhvdXNlOiAyOCB9LFxuICAgIGZsYXJlSW50ZXJ2YWw6IFsxMywgMTldLFxuICAgIGZsYXJlU3RyZW5ndGg6IDAuNTYsXG4gICAgbWVkYWxJZDogJ2V4b3BsYW5ldF9tYXN0ZXInLFxuICAgIGxvZ0lkOiAnbG9nX2ZyZWV6ZV9vdXQnLFxuICAgIGRlYnJpZWZTdW1tYXJ5OlxuICAgICAgJ01hc3RlcmZ1bCBwbGFuZXRhcnkgZW5naW5lZXJpbmchIEV2ZW4gb24gdGhlIGNoaWxseSBvdXRlciBlZGdlIG9mIHRoZSBoYWJpdGFibGUgem9uZSwgeW91IHByZXZlbnRlZCBhdG1vc3BoZXJpYyBmcmVlemUtb3V0IGFuZCBzaGllbGRlZCBHbGFjaXMtYyBmcm9tIHN1cGVyZmxhcmVzLicsXG4gICAgZGVicmllZlNjaWVuY2U6XG4gICAgICAnUmVhbC1Xb3JsZCBTY2llbmNlOiBBc3Ryb25vbWVycyB1c2luZyB0aGUgSmFtZXMgV2ViYiBTcGFjZSBUZWxlc2NvcGUgc3R1ZHkgbmVhcmJ5IHJlZC1kd2FyZiBleG9wbGFuZXRzIGxpa2UgVFJBUFBJU1QtMWUgdG8gdGVzdCB3aGV0aGVyIHRoZXkga2VwdCB0aGljayBhdG1vc3BoZXJlcyBvciBmcm96ZSBvdXQgb24gdGhlaXIgZGFyayBoZW1pc3BoZXJlcy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAnaW50cm8nLFxuICAgIHRpdGxlOiAnU1RFUCAxIE9GIDQgXHUwMEI3IE1FRVQgQU4gRVlFQkFMTCBXT1JMRCcsXG4gICAgYm9keTpcbiAgICAgICc8c3Ryb25nPkF1cmVsaWEtYjwvc3Ryb25nPiBpcyA8c3Ryb25nPnRpZGFsbHkgbG9ja2VkPC9zdHJvbmc+XHUyMDE0b25lIHNpZGUgZmFjZXMgaXRzIHJlZCBkd2FyZiBmb3JldmVyLCB3aGlsZSB0aGUgYmFjayBzdGF5cyBmcm96ZW4gbmlnaHQuIE91ciBnb2FsIGlzIHRvIGtlZXAgdGhlIGdvbGRlbiA8c3Ryb25nPnR3aWxpZ2h0IHJpbmc8L3N0cm9uZz4gYmV0d2VlbiB0aGVtIHRocml2aW5nIScsXG4gICAgaGlnaGxpZ2h0Q29udHJvbDogbnVsbCxcbiAgICByZXF1aXJlc0FjdGlvbjogbnVsbCxcbiAgfSxcbiAge1xuICAgIGlkOiAnb2NlYW4nLFxuICAgIHRpdGxlOiAnU1RFUCAyIE9GIDQgXHUwMEI3IFdBUk0gVEhFIEZST1pFTiBOSUdIVCcsXG4gICAgYm9keTpcbiAgICAgICdEcmFnIDxzdHJvbmc+T2NlYW4gSGVhdCBDdXJyZW50czwvc3Ryb25nPiB1cCB0byBhcm91bmQgPHN0cm9uZz41NSVcdTIwMTM3MCU8L3N0cm9uZz4uIFdhcm0gY3VycmVudHMgY2FycnkgaGVhdCBmcm9tIHRoZSBzY29yY2hpbmcgZGF5IHNpZGUgdG93YXJkIHRoZSBkYXJrIGdsYWNpZXJzIHNvIHRoZSBhaXIgZG9lc25cdTIwMTl0IGZyZWV6ZSBzb2xpZC4nLFxuICAgIGhpZ2hsaWdodENvbnRyb2w6ICdvY2VhbicsXG4gICAgcmVxdWlyZXNBY3Rpb246ICdvY2VhbicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nsb3VkcycsXG4gICAgdGl0bGU6ICdTVEVQIDMgT0YgNCBcdTAwQjcgUkFJU0UgUkVGTEVDVElWRSBDTE9VRFMnLFxuICAgIGJvZHk6XG4gICAgICAnTm93IHJhaXNlIDxzdHJvbmc+Q2xvdWQgQWxiZWRvPC9zdHJvbmc+IHRvIGFyb3VuZCA8c3Ryb25nPjQ4JVx1MjAxMzY4JTwvc3Ryb25nPi4gQnJpZ2h0IGNsb3VkcyBvdmVyIHRoZSBzdW5ueSBwdXBpbCBib3VuY2UgZXh0cmEgc3RhcmxpZ2h0IGJhY2sgdG8gc3BhY2UsIGNvb2xpbmcgdGhlIHR3aWxpZ2h0IHJpbmcgdG8gYSBjb21meSA8c3Ryb25nPjEwXHUwMEIwQ1x1MjAxMzI2XHUwMEIwQzwvc3Ryb25nPi4nLFxuICAgIGhpZ2hsaWdodENvbnRyb2w6ICdjbG91ZHMnLFxuICAgIHJlcXVpcmVzQWN0aW9uOiAnY2xvdWRzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaG9sZCcsXG4gICAgdGl0bGU6ICdTVEVQIDQgT0YgNCBcdTAwQjcgSE9MRCBUSEUgSEFCSVRBQkxFIFJJTkcnLFxuICAgIGJvZHk6XG4gICAgICAnR3JlYXQgYmFsYW5jZSEgS2VlcCA8c3Ryb25nPlR3aWxpZ2h0IEhhYml0YWJpbGl0eSBhdCA3NSUrPC9zdHJvbmc+IHVudGlsIHRoZSB0b3AgdGltZXIgZmlsbHMuIFdhdGNoIGZvciBhIDxzdHJvbmc+U29sYXIgRmxhcmU8L3N0cm9uZz5cdTIwMTRib29zdCBDbG91ZCBBbGJlZG8gaWYgYSBzdWRkZW4gaGVhdCB3YXZlIGFycml2ZXMhJyxcbiAgICBoaWdobGlnaHRDb250cm9sOiBudWxsLFxuICAgIHJlcXVpcmVzQWN0aW9uOiAnc3RhYmlsaXplJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgdGlkYWxseV9sb2NrZWQ6IHtcbiAgICBpZDogJ3RpZGFsbHlfbG9ja2VkJyxcbiAgICBraWNrZXI6ICdDT05DRVBUIFVOTE9DS0VEIFx1MDBCNyBQTEFORVRBUlkgT1JCSVRTJyxcbiAgICB0aXRsZTogJ1RpZGFsbHkgTG9ja2VkICYgVGhlIFR3aWxpZ2h0IFJpbmcnLFxuICAgIGJvZHk6XG4gICAgICAnUmVkIGR3YXJmIHN0YXJzIGFyZSBtdWNoIHNtYWxsZXIgYW5kIGRpbW1lciB0aGFuIG91ciBTdW4uIEZvciBhIHBsYW5ldCB0byBzdGF5IHdhcm0gZW5vdWdoIGZvciBsaXF1aWQgd2F0ZXIsIGl0IG11c3Qgb3JiaXQgdmVyeSBjbG9zZVx1MjAxNHNvIGNsb3NlIHRoYXQgZ3Jhdml0eSBsb2NrcyBvbmUgc2lkZSBwZXJtYW5lbnRseSB0b3dhcmQgdGhlIHN0YXIhJyxcbiAgICB2b2NhYjpcbiAgICAgICc8c3Ryb25nPlN1YnN0ZWxsYXIgUG9pbnQ6PC9zdHJvbmc+IFRoZSBjZW50ZXIgb2YgdGhlIHBlcm1hbmVudCBkYXkgc2lkZSB3aGVyZSB0aGUgc3RhciBzaXRzIGRpcmVjdGx5IG92ZXJoZWFkLjxicj48c3Ryb25nPlRlcm1pbmF0b3I6PC9zdHJvbmc+IFRoZSBnb2xkZW4gdHdpbGlnaHQgcmluZyBkaXZpZGluZyBldGVybmFsIGRheSBmcm9tIGV0ZXJuYWwgbmlnaHQuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRWFydGhcdTIwMTlzIE1vb24gaXMgdGlkYWxseSBsb2NrZWQgdG8gRWFydGggaW4gdGhlIGV4YWN0IHNhbWUgd2F5XHUyMDE0dGhhdFx1MjAxOXMgd2h5IHdlIGFsd2F5cyBzZWUgdGhlIHNhbWUgc2lkZSBvZiB0aGUgTW9vbiBmcm9tIG91ciBiYWNreWFyZCEnLFxuICB9LFxuICBmcmVlemVfb3V0OiB7XG4gICAgaWQ6ICdmcmVlemVfb3V0JyxcbiAgICBraWNrZXI6ICdDTElNQVRFIEFMRVJUIFx1MDBCNyBBVE1PU1BIRVJJQyBGUkVFWkUtT1VUJyxcbiAgICB0aXRsZTogJ1dhcm5pbmc6IEF0bW9zcGhlcmljIEZyZWV6ZS1PdXQhJyxcbiAgICBib2R5OlxuICAgICAgJ1RoZSBkYXJrIG5pZ2h0IHNpZGUgaGFzIGRyb3BwZWQgYmVsb3cgLTY1XHUwMEIwQyEgV2hlbiBhIHRpZGFsbHkgbG9ja2VkIHBsYW5ldFx1MjAxOXMgbmlnaHQgc2lkZSBnZXRzIHRvbyBjb2xkLCBnYXNlcyBpbiB0aGUgYWlyIGxpdGVyYWxseSBmcmVlemUgaW50byBzbm93IGFuZCBkcnktaWNlIGdsYWNpZXJzLCBzbG93bHkgZHJhaW5pbmcgdGhlIHdob2xlIGF0bW9zcGhlcmUuJyxcbiAgICB2b2NhYjpcbiAgICAgICc8c3Ryb25nPkF0bW9zcGhlcmljIEZyZWV6ZS1PdXQ6PC9zdHJvbmc+IFdoZW4gYSBwbGFuZXRcdTIwMTlzIGFpciBjb25kZW5zZXMgYW5kIGZyZWV6ZXMgb250byBpdHMgY29sZCBuaWdodCBzaWRlLCBjYXVzaW5nIGFpciBwcmVzc3VyZSB0byBjb2xsYXBzZS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdTb2x1dGlvbjogSW5jcmVhc2UgPHN0cm9uZz5PY2VhbiBIZWF0IEN1cnJlbnRzPC9zdHJvbmc+IChvciBHcmVlbmhvdXNlIEJhbGFuY2UpIHRvIGNhcnJ5IHdhcm0gZW5lcmd5IGZyb20gdGhlIHN1bm55IHNpZGUgaW50byB0aGUgZnJvemVuIG5pZ2h0LicsXG4gIH0sXG4gIHNvbGFyX2ZsYXJlOiB7XG4gICAgaWQ6ICdzb2xhcl9mbGFyZScsXG4gICAga2lja2VyOiAnU1BBQ0UgV0VBVEhFUiBBTEVSVCBcdTAwQjcgUkVEIERXQVJGIEZMQVJFJyxcbiAgICB0aXRsZTogJ0luY29taW5nIFNvbGFyIEZsYXJlIScsXG4gICAgYm9keTpcbiAgICAgICdZb3VuZyByZWQgZHdhcmYgc3RhcnMgYXJlIGZhbW91cyBmb3Igc3VkZGVuIG1hZ25ldGljIHN0b3JtcyBjYWxsZWQgc29sYXIgZmxhcmVzISBGb3IgdGhlIG5leHQgZmV3IHNlY29uZHMsIGV4dHJhIHN0ZWxsYXIgaGVhdCB3aWxsIHN1cmdlIG9udG8gdGhlIGRheSBzaWRlIGFuZCBwdXNoIHR3aWxpZ2h0IHRlbXBlcmF0dXJlcyB1cC4nLFxuICAgIHZvY2FiOlxuICAgICAgJzxzdHJvbmc+QWxiZWRvOjwvc3Ryb25nPiBIb3cgbXVjaCBzdW5saWdodCBhIHN1cmZhY2UgcmVmbGVjdHMuIEJyaWdodCB3aGl0ZSBjbG91ZHMgaGF2ZSBoaWdoIGFsYmVkbyBhbmQgYWN0IGxpa2UgYSBnaWFudCBzcGFjZSB1bWJyZWxsYSEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdRdWljayBUaXA6IFRlbXBvcmFyaWx5IHJhaXNlIDxzdHJvbmc+Q2xvdWQgQWxiZWRvPC9zdHJvbmc+IGR1cmluZyB0aGUgZmxhcmUgdG8gcmVmbGVjdCB0aGUgaGVhdCBzcGlrZSwgdGhlbiBlYXNlIGl0IGJhY2sgZG93biBvbmNlIHRoZSBzdGFyIGNhbG1zLicsXG4gIH0sXG4gIGdyZWVuaG91c2U6IHtcbiAgICBpZDogJ2dyZWVuaG91c2UnLFxuICAgIGtpY2tlcjogJ05FVyBJTlNUUlVNRU5UIFx1MDBCNyBBVE1PU1BIRVJJQyBDT05UUk9MJyxcbiAgICB0aXRsZTogJ0dyZWVuaG91c2UgQmFsYW5jZSBVbmxvY2tlZCcsXG4gICAgYm9keTpcbiAgICAgICdXZWxjb21lIHRvIEVtYmVyLWQhIFlvdSBub3cgaGF2ZSBjb250cm9sIG92ZXIgdGhlIHBsYW5ldFx1MjAxOXMgPHN0cm9uZz5HcmVlbmhvdXNlIEJhbGFuY2U8L3N0cm9uZz5cdTIwMTRob3cgc3Ryb25nbHkgYXRtb3NwaGVyaWMgZ2FzZXMgdHJhcCBoZWF0IGxpa2UgYSBibGFua2V0IGFyb3VuZCB0aGUgZ2xvYmUuJyxcbiAgICB2b2NhYjpcbiAgICAgICc8c3Ryb25nPkdyZWVuaG91c2UgRWZmZWN0Ojwvc3Ryb25nPiBIZWF0LXRyYXBwaW5nIGdhc2VzIChsaWtlIHdhdGVyIHZhcG9yIGFuZCBDT1x1MjA4Mikga2VlcCBhIHBsYW5ldCB3YXJtLiBUb28gbGl0dGxlIGNhdXNlcyBhIGRlZXAgZnJlZXplOyB0b28gbXVjaCBjYXVzZXMgYSBzY29yY2hpbmcgcnVuYXdheSBncmVlbmhvdXNlLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0VhcnRoXHUyMDE5cyBuYXR1cmFsIGdyZWVuaG91c2UgZWZmZWN0IGtlZXBzIG91ciBhdmVyYWdlIHRlbXBlcmF0dXJlIGFyb3VuZCAxNVx1MDBCMEMgaW5zdGVhZCBvZiBhIGNoaWxseSAtMThcdTAwQjBDXHUyMDE0YmFsYW5jZSBpcyBldmVyeXRoaW5nIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUVEQUxTOiBNZWRhbERlZltdID0gW1xuICB7XG4gICAgaWQ6ICd0ZXJtaW5hdG9yX3N0ZXdhcmQnLFxuICAgIG5hbWU6ICdUZXJtaW5hdG9yIFN0ZXdhcmQnLFxuICAgIGljb246ICdcdTI2MDAnLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RhYmlsaXplZCBBdXJlbGlhLWIgYW5kIGJhbGFuY2VkIHlvdXIgZmlyc3QgRXllYmFsbCBXb3JsZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2xhcl9zaGllbGQnLFxuICAgIG5hbWU6ICdTb2xhciBTaGllbGQgU3BlY2lhbGlzdCcsXG4gICAgaWNvbjogJ1x1MjYwMScsXG4gICAgZGVzY3JpcHRpb246ICdTdGFiaWxpemVkIEVtYmVyLWQgb24gdGhlIGhvdCBpbm5lciBlZGdlIG9mIHRoZSBoYWJpdGFibGUgem9uZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdleG9wbGFuZXRfbWFzdGVyJyxcbiAgICBuYW1lOiAnTWFzdGVyIEV4b3BsYW5ldCBDbGltYXRvbG9naXN0JyxcbiAgICBpY29uOiAnXHUyNzI2JyxcbiAgICBkZXNjcmlwdGlvbjogJ1N0YWJpbGl6ZWQgR2xhY2lzLWMgYW5kIHByZXZlbnRlZCBvdXRlci1lZGdlIGF0bW9zcGhlcmljIGZyZWV6ZS1vdXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmxhcmVfZGVmZW5kZXInLFxuICAgIG5hbWU6ICdGbGFyZSBEZWZlbmRlcicsXG4gICAgaWNvbjogJ1x1MjZBMScsXG4gICAgZGVzY3JpcHRpb246ICdTdXJ2aXZlZCBhIFJlZCBEd2FyZiBTb2xhciBGbGFyZSB3aGlsZSBrZWVwaW5nIGhhYml0YWJpbGl0eSBhdCA3MCUrLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dvbGRlbl9iYWxhbmNlJyxcbiAgICBuYW1lOiAnR29sZGVuIFN1bnNldCBIYXJtb255JyxcbiAgICBpY29uOiAnXHUyNUNFJyxcbiAgICBkZXNjcmlwdGlvbjogJ0FjaGlldmVkIDk1JSsgVHdpbGlnaHQgSGFiaXRhYmlsaXR5IG9uIGFueSBleG9wbGFuZXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVlcF9zcGFjZV9zY2hvbGFyJyxcbiAgICBuYW1lOiAnRGVlcC1TcGFjZSBTY2hvbGFyJyxcbiAgICBpY29uOiAnXHUyNjA1JyxcbiAgICBkZXNjcmlwdGlvbjogJ1VubG9ja2VkIGFsbCAzIEV4b3BsYW5ldCBEaXNjb3ZlcnkgTG9ncy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IERJU0NPVkVSWV9MT0dTOiBEaXNjb3ZlcnlMb2dEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbG9nX2V5ZWJhbGxfd29ybGQnLFxuICAgIHRpdGxlOiAnRGlzY292ZXJ5IExvZyAjMTogQW5hdG9teSBvZiBhbiBFeWViYWxsIFdvcmxkJyxcbiAgICBzdWJ0aXRsZTogJ1VubG9ja2VkIGJ5IHN0YWJpbGl6aW5nIEF1cmVsaWEtYicsXG4gICAgbWlzc2lvbklkOiAnYXVyZWxpYScsXG4gICAgYm9keTpcbiAgICAgICdCZWNhdXNlIHJlZCBkd2FyZnMgbWFrZSB1cCBhYm91dCA3NSUgb2YgYWxsIHN0YXJzIGluIHRoZSBNaWxreSBXYXksIHRpZGFsbHkgbG9ja2VkIEV5ZWJhbGwgV29ybGRzIG1heSBiZSB0aGUgbW9zdCBjb21tb24gcG90ZW50aWFsbHkgaGFiaXRhYmxlIHBsYW5ldHMgaW4gb3VyIGdhbGF4eSEgVGhlaXIgd2FybSBzdWJzdGVsbGFyIG9jZWFuIGFjdHMgbGlrZSBhIGdsb3dpbmcgcHVwaWwsIHN1cnJvdW5kZWQgYnkgYSByaW5nIG9mIGV0ZXJuYWwgZ29sZGVuIHN1bnNldCBhbmQgYSBmcm96ZW4gaWN5IGJhY2tzaWRlLicsXG4gICAgZnVuRmFjdDpcbiAgICAgICdGdW4gRmFjdDogT24gYW4gRXllYmFsbCBXb3JsZFx1MjAxOXMgdHdpbGlnaHQgcmluZywgdGhlIHJlZCBzdGFyIG5ldmVyIHJpc2VzIG9yIHNldHNcdTIwMTRpdCBoYW5ncyBmb3JldmVyIG5lYXIgdGhlIGhvcml6b24sIGNhc3RpbmcgbG9uZyBnb2xkZW4gc2hhZG93cyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfY2xvdWRfYWxiZWRvJyxcbiAgICB0aXRsZTogJ0Rpc2NvdmVyeSBMb2cgIzI6IFRoZSBTdWJzdGVsbGFyIENsb3VkIFVtYnJlbGxhJyxcbiAgICBzdWJ0aXRsZTogJ1VubG9ja2VkIGJ5IHN0YWJpbGl6aW5nIEVtYmVyLWQnLFxuICAgIG1pc3Npb25JZDogJ2VtYmVyJyxcbiAgICBib2R5OlxuICAgICAgJ0F0IGZpcnN0LCBhc3Ryb25vbWVycyB3b3JyaWVkIHBsYW5ldHMgb3JiaXRpbmcgY2xvc2UgdG8gcmVkIGR3YXJmcyB3b3VsZCBib2lsIGRyeS4gTGF0ZXIgM0QgY2xpbWF0ZSBzaW11bGF0aW9ucyByZXZlYWxlZCBhIHN1cnByaXNlOiB3YXJtIGFpciByaXNpbmcgZGlyZWN0bHkgdW5kZXIgdGhlIHN0YXIgY3JlYXRlcyBhIHRoaWNrLCBicmlnaHQgZGVjayBvZiByZWZsZWN0aXZlIGNsb3VkcyEgVGhvc2UgY2xvdWRzIGJvdW5jZSBhd2F5IGV4Y2VzcyBzdGFybGlnaHQgYW5kIGRvdWJsZSB0aGUgc2FmZSBpbm5lciBoYWJpdGFibGUgem9uZS4nLFxuICAgIGZ1bkZhY3Q6XG4gICAgICAnRnVuIEZhY3Q6IEp1c3QgbGlrZSB3aGl0ZSBjbG90aGVzIGtlZXAgeW91IGNvb2xlciBpbiBzdW1tZXIgdGhhbiBibGFjayBjbG90aGVzLCBoaWdoLWFsYmVkbyBjbG91ZHMgcmVmbGVjdCBzb2xhciBlbmVyZ3kgYmFjayBpbnRvIHNwYWNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ19mcmVlemVfb3V0JyxcbiAgICB0aXRsZTogJ0Rpc2NvdmVyeSBMb2cgIzM6IEZpZ2h0aW5nIEZyZWV6ZS1PdXQgJiBSZWFsIEV4b3BsYW5ldHMnLFxuICAgIHN1YnRpdGxlOiAnVW5sb2NrZWQgYnkgc3RhYmlsaXppbmcgR2xhY2lzLWMnLFxuICAgIG1pc3Npb25JZDogJ2dsYWNpcycsXG4gICAgYm9keTpcbiAgICAgICdXaXRob3V0IG9jZWFuIGN1cnJlbnRzIGFuZCB3aW5kIGNhcnJ5aW5nIGhlYXQgdG8gdGhlIGRhcmsgc2lkZSwgYW4gRXllYmFsbCBXb3JsZFx1MjAxOXMgbmlnaHQgaGVtaXNwaGVyZSBjYW4gcGx1bmdlIGNvbGQgZW5vdWdoIHRvIGZyZWV6ZSBjYXJib24gZGlveGlkZSBpbnRvIGRyeSBpY2UuIFJlYWwgZXhvcGxhbmV0cyBsaWtlIFByb3hpbWEgQ2VudGF1cmkgYiAoanVzdCA0LjIgbGlnaHQteWVhcnMgYXdheSkgYW5kIFRSQVBQSVNULTFlIGFyZSB0b3AgdGFyZ2V0cyBmb3IgdGVsZXNjb3BlcyBzZWFyY2hpbmcgZm9yIHN0YWJsZSBhdG1vc3BoZXJlcy4nLFxuICAgIGZ1bkZhY3Q6XG4gICAgICAnRnVuIEZhY3Q6IE9uIEVhcnRoLCBvY2VhbiBjdXJyZW50cyBsaWtlIHRoZSBHdWxmIFN0cmVhbSB3b3JrIHRoZSBzYW1lIHdheVx1MjAxNG1vdmluZyB0cm9waWNhbCBoZWF0IHRvd2FyZCBub3J0aGVybiBFdXJvcGUgdG8ga2VlcCB3aW50ZXJzIG1pbGRlciEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBDbGltYXRlQ29udHJvbHMsIENsaW1hdGVUZWxlbWV0cnksIFNvbGFyRmxhcmVTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3RhciB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHRpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIFBsYW5ldFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBzdGFyczogU3RhcltdID0gW107XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5zZWVkU3RhcnMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkU3RhcnMoKTogdm9pZCB7XG4gICAgY29uc3QgdGludHMgPSBbJyNmZmZmZmYnLCAnI2ZmZTVjNCcsICcjYzllNmZmJywgJyNmZmQyYjgnXTtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDA7IGkrKykge1xuICAgICAgLy8gRGV0ZXJtaW5pc3RpYyBwc2V1ZG8tcmFuZG9tIGRpc3RyaWJ1dGlvblxuICAgICAgY29uc3QgczEgPSBNYXRoLnNpbihpICogMTI3LjEgKyAzMTEuNykgKiA0Mzc1OC41NDUzO1xuICAgICAgY29uc3QgczIgPSBNYXRoLnNpbihpICogMjY5LjUgKyAxODMuMykgKiA0Mzc1OC41NDUzO1xuICAgICAgY29uc3QgczMgPSBNYXRoLnNpbihpICogNDE5LjIgKyA5Ny4xKSAqIDQzNzU4LjU0NTM7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiBzMSAtIE1hdGguZmxvb3IoczEpLFxuICAgICAgICB5OiBzMiAtIE1hdGguZmxvb3IoczIpLFxuICAgICAgICByOiAwLjYgKyAoczMgLSBNYXRoLmZsb29yKHMzKSkgKiAxLjUsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgKChpICogMzcpICUgMTAwKSAvIDE0MCxcbiAgICAgICAgcGhhc2U6IChpICogMS43MykgJSAoTWF0aC5QSSAqIDIpLFxuICAgICAgICB0aW50OiB0aW50c1tpICUgdGludHMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICByZW5kZXIoXG4gICAgZHQ6IG51bWJlcixcbiAgICBjb250cm9sczogQ2xpbWF0ZUNvbnRyb2xzLFxuICAgIHRlbGVtZXRyeTogQ2xpbWF0ZVRlbGVtZXRyeSxcbiAgICBmbGFyZTogU29sYXJGbGFyZVN0YXRlLFxuICAgIGlzVGl0bGU6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICAvLyAxLiBEZWVwIHNwYWNlIGJhY2tkcm9wXG4gICAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdyAqIDAuMDgsXG4gICAgICBoICogMC41LFxuICAgICAgMTAsXG4gICAgICB3ICogMC41MixcbiAgICAgIGggKiAwLjUsXG4gICAgICBNYXRoLm1heCh3LCBoKSAqIDAuOTUsXG4gICAgKTtcbiAgICBjb25zdCBmbGFyZUJvb3N0ID0gZmxhcmUuYWN0aXZlID8gZmxhcmUuY3VycmVudEludGVuc2l0eSAqIDAuNDUgOiAwO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgZmxhcmVCb29zdCA+IDAuMDUgPyAnIzNhMTEwZScgOiAnIzIxMGExMCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC4yOCwgJyMwYjBjMWUnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQwNzEyJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAyLiBUd2lua2xpbmcgc3RhcmZpZWxkXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCB0dyA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS42ICsgc3QucGhhc2UpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gc3QuYWxwaGEgKiB0dztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzdC50aW50O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzdC54ICogdywgc3QueSAqIGgsIHN0LnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAvLyBDb21wdXRlIEV5ZWJhbGwgV29ybGQgcGxhY2VtZW50IHNvIGl0IHNpdHMgY2xlYW5seSBiZXR3ZWVuIHRvcCBiYXIsIHJpZ2h0IHRlbGVtZXRyeSwgYW5kIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBjb25zdCBpc0NvbXBhY3RMYW5kc2NhcGUgPSBoIDwgNDYwICYmIHcgPiBoO1xuICAgIGxldCBjeCA9IHcgKiAwLjQ1O1xuICAgIGxldCBjeSA9IGggKiAwLjQxO1xuICAgIGxldCByYWRpdXMgPSBNYXRoLm1pbih3ICogMC4yMSwgaCAqIDAuMjIpO1xuXG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIGN4ID0gdyAqIDAuNTtcbiAgICAgIGN5ID0gaCAqIDAuNTtcbiAgICAgIHJhZGl1cyA9IE1hdGgubWluKHcsIGgpICogMC4zNztcbiAgICB9IGVsc2UgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIGN4ID0gdyAqIDAuNTtcbiAgICAgIGN5ID0gaCAqIDAuNDY7XG4gICAgICByYWRpdXMgPSBNYXRoLm1pbih3ICogMC4zMiwgaCAqIDAuMTY1KTtcbiAgICB9IGVsc2UgaWYgKGlzQ29tcGFjdExhbmRzY2FwZSkge1xuICAgICAgY3ggPSB3ICogMC40MztcbiAgICAgIGN5ID0gaCAqIDAuNDQ7XG4gICAgICByYWRpdXMgPSBNYXRoLm1pbih3ICogMC4xOSwgaCAqIDAuMjIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjeCA9IHcgPCA5NjAgPyB3ICogMC40MSA6IHcgKiAwLjQ2O1xuICAgICAgY3kgPSBoICogMC40MTtcbiAgICAgIHJhZGl1cyA9IE1hdGgubWluKHcgKiAwLjIxLCBoICogMC4yMik7XG4gICAgfVxuICAgIHJhZGl1cyA9IE1hdGgubWF4KDYwLCBNYXRoLm1pbihyYWRpdXMsIDIxMCkpO1xuXG4gICAgLy8gMy4gUmVkIER3YXJmIFN0YXIgR2xvdyBvbiB0aGUgbGVmdC9kYXktc2lkZSBlZGdlXG4gICAgdGhpcy5kcmF3UmVkRHdhcmYoY3R4LCB3LCBoLCBjeCwgY3ksIHJhZGl1cywgZmxhcmUpO1xuXG4gICAgLy8gNC4gU3VidGxlIG9yYml0YWwgcmVmZXJlbmNlIHJpbmcgJiB0ZWxlbWV0cnkgcmV0aWNsZSBiZWhpbmQgcGxhbmV0XG4gICAgdGhpcy5kcmF3T3JiaXRhbFJldGljbGUoY3R4LCBjeCwgY3ksIHJhZGl1cywgdGVsZW1ldHJ5KTtcblxuICAgIC8vIDUuIEV5ZWJhbGwgV29ybGQgYm9keSAoY2xpcHBlZCBzcGhlcmUpXG4gICAgdGhpcy5kcmF3RXllYmFsbFBsYW5ldChjdHgsIGN4LCBjeSwgcmFkaXVzLCBjb250cm9scywgdGVsZW1ldHJ5LCBmbGFyZSk7XG5cbiAgICAvLyA2LiBTb2xhciBGbGFyZSByYWRpYXRpb24gYXJjcyBzd2VlcGluZyBhY3Jvc3Mgc3BhY2Ugb250byB0aGUgZGF5IHNpZGVcbiAgICBpZiAoZmxhcmUuYWN0aXZlIHx8IGZsYXJlLndhcm5pbmcpIHtcbiAgICAgIHRoaXMuZHJhd0ZsYXJlV2F2ZXMoY3R4LCB3LCBoLCBjeCwgY3ksIHJhZGl1cywgZmxhcmUpO1xuICAgIH1cblxuICAgIC8vIDcuIENyaXNwIGRpZWdldGljIHpvbmUgY2FsbG91dHMgb24gZGVza3RvcC9sYXJnZXIgdmlld3BvcnRzIGR1cmluZyBnYW1lcGxheVxuICAgIGlmICghaXNUaXRsZSAmJiByYWRpdXMgPj0gOTUpIHtcbiAgICAgIHRoaXMuZHJhd1pvbmVDYWxsb3V0cyhjdHgsIGN4LCBjeSwgcmFkaXVzLCB0ZWxlbWV0cnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JlZER3YXJmKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGZsYXJlOiBTb2xhckZsYXJlU3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJYID0gLXcgKiAwLjA2O1xuICAgIGNvbnN0IHN0YXJZID0gY3k7XG4gICAgY29uc3QgZmxhcmVTY2FsZSA9IGZsYXJlLmFjdGl2ZSA/IDEgKyBmbGFyZS5jdXJyZW50SW50ZW5zaXR5ICogMS4xNSA6IGZsYXJlLndhcm5pbmcgPyAxLjEyIDogMTtcbiAgICBjb25zdCBjb3JvbmFSID0gTWF0aC5tYXgodyAqIDAuMzYsIHJhZGl1cyAqIDIuNCkgKiBmbGFyZVNjYWxlO1xuXG4gICAgLy8gV2FybSBjcmltc29uLWFtYmVyIHN0ZWxsYXIgY29yb25hXG4gICAgY29uc3QgY29yb25hID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN0YXJYLCBzdGFyWSwgMTIsIHN0YXJYLCBzdGFyWSwgY29yb25hUik7XG4gICAgY29yb25hLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIyOCwgMTc1LCAwLjkyKScpO1xuICAgIGNvcm9uYS5hZGRDb2xvclN0b3AoMC4xNCwgJ3JnYmEoMjU1LCAxMTgsIDU2LCAwLjYyKScpO1xuICAgIGNvcm9uYS5hZGRDb2xvclN0b3AoMC40MiwgJ3JnYmEoMjE0LCA0OCwgMzgsIDAuMjQpJyk7XG4gICAgY29yb25hLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMTQsIDQ4LCAzOCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29yb25hO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBSZWQgRHdhcmYgcGhvdG9zcGhlcmUgbGltYiBwZWVraW5nIGF0IGxlZnQgZWRnZVxuICAgIGNvbnN0IGxpbWJSID0gTWF0aC5tYXgoNDYsIE1hdGgubWluKHcgKiAwLjExLCBoICogMC4xOSkpO1xuICAgIGNvbnN0IGxpbWJHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN0YXJYLCBzdGFyWSwgbGltYlIgKiAwLjIsIHN0YXJYLCBzdGFyWSwgbGltYlIpO1xuICAgIGxpbWJHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZjRkNicpO1xuICAgIGxpbWJHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnI2ZmODc0MicpO1xuICAgIGxpbWJHcmFkLmFkZENvbG9yU3RvcCgwLjg4LCAnI2Q5MzIyNicpO1xuICAgIGxpbWJHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMTcsIDUwLCAzOCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGltYkdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3RhclgsIHN0YXJZLCBsaW1iUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTdWJ0bGUgaW5jb21pbmcgc3VubGlnaHQgcmF5cyB0b3dhcmQgdGhlIHBsYW5ldCdzIGRheSBzaWRlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBmbGFyZS5hY3RpdmUgPyAwLjIyIDogMC4wODtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBmbGFyZS5hY3RpdmUgPyAnI2ZmOWQ1YycgOiAnI2ZmYjg3MCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGZsYXJlLmFjdGl2ZSA/IDIuMiA6IDEuMjtcbiAgICBmb3IgKGxldCBpID0gLTI7IGkgPD0gMjsgaSsrKSB7XG4gICAgICBjb25zdCB5T2ZmID0gaSAqIHJhZGl1cyAqIDAuMzY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHN0YXJZICsgeU9mZiAqIDAuNDUpO1xuICAgICAgY3R4LmxpbmVUbyhjeCAtIHJhZGl1cyAqIDAuODUsIGN5ICsgeU9mZik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsUmV0aWNsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHRlbGVtZXRyeTogQ2xpbWF0ZVRlbGVtZXRyeSxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBTdWJ0bGUgb3V0ZXIgdmVjdG9yIGluc3RydW1lbnRhdGlvbiByaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGVsZW1ldHJ5LnRocml2aW5nXG4gICAgICA/ICdyZ2JhKDYyLCAyMjQsIDE1NiwgMC4yNCknXG4gICAgICA6IHRlbGVtZXRyeS50aGVybWFsQWxlcnRcbiAgICAgID8gJ3JnYmEoMjU1LCAxMDYsIDYxLCAwLjI4KSdcbiAgICAgIDogdGVsZW1ldHJ5LmZyZWV6ZUFsZXJ0XG4gICAgICA/ICdyZ2JhKDEzOSwgMjEyLCAyNTUsIDAuMjgpJ1xuICAgICAgOiAncmdiYSgyNDcsIDE5MCwgODksIDAuMTgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgOF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAqIDEuMTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFNtYWxsIGNhcmRpbmFsIHRpY2sgbWFya3NcbiAgICBmb3IgKGxldCBhID0gMDsgYSA8IDg7IGErKykge1xuICAgICAgY29uc3QgYW5nID0gKGEgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICBjb25zdCByMCA9IHIgKiAxLjE0O1xuICAgICAgY29uc3QgcjEgPSByICogMS4yMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggKyBNYXRoLmNvcyhhbmcpICogcjAsIGN5ICsgTWF0aC5zaW4oYW5nKSAqIHIwKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhhbmcpICogcjEsIGN5ICsgTWF0aC5zaW4oYW5nKSAqIHIxKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0V5ZWJhbGxQbGFuZXQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBjb250cm9sczogQ2xpbWF0ZUNvbnRyb2xzLFxuICAgIHRlbGVtZXRyeTogQ2xpbWF0ZVRlbGVtZXRyeSxcbiAgICBmbGFyZTogU29sYXJGbGFyZVN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBvY2Vhbk5vcm0gPSBjb250cm9scy5vY2VhbkN1cnJlbnRzIC8gMTAwO1xuICAgIGNvbnN0IGNsb3VkTm9ybSA9IGNvbnRyb2xzLmNsb3VkQWxiZWRvIC8gMTAwO1xuICAgIGNvbnN0IGF0bW9zTm9ybSA9IHRlbGVtZXRyeS5hdG1vc3BoZXJlU3RhYmlsaXR5IC8gMTAwO1xuICAgIGNvbnN0IGhlYXROb3JtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHRlbGVtZXRyeS5kYXlUZW1wIC0gMjApIC8gODUpKTtcbiAgICBjb25zdCBoYWJOb3JtID0gdGVsZW1ldHJ5LmhhYml0YWJpbGl0eSAvIDEwMDtcblxuICAgIC8vIE91dGVyIEF0bW9zcGhlcmljIEF1cmEgLyBTdGF0dXMgSGFsb1xuICAgIGNvbnN0IGF1cmFSID0gciAqICgxLjEzICsgYXRtb3NOb3JtICogMC4wNSk7XG4gICAgY29uc3QgYXVyYSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHIgKiAwLjkyLCBjeCwgY3ksIGF1cmFSKTtcbiAgICBsZXQgaGFsb1JnYiA9ICcyNDcsIDE5MCwgODknO1xuICAgIGlmICh0ZWxlbWV0cnkudGhlcm1hbEFsZXJ0KSBoYWxvUmdiID0gJzI1NSwgOTYsIDU2JztcbiAgICBlbHNlIGlmICh0ZWxlbWV0cnkuZnJlZXplQWxlcnQpIGhhbG9SZ2IgPSAnMTI2LCAyMDgsIDI1NSc7XG4gICAgZWxzZSBpZiAodGVsZW1ldHJ5LnRocml2aW5nKSBoYWxvUmdiID0gJzY4LCAyMzIsIDE2NCc7XG5cbiAgICBjb25zdCBwdWxzZSA9IDAuNzggKyAwLjIyICogTWF0aC5zaW4odGhpcy50aW1lICogKHRlbGVtZXRyeS50aGVybWFsQWxlcnQgfHwgdGVsZW1ldHJ5LmZyZWV6ZUFsZXJ0ID8gNS4yIDogMi4xKSk7XG4gICAgYXVyYS5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHtoYWxvUmdifSwgJHswLjUyICogYXRtb3NOb3JtICogcHVsc2V9KWApO1xuICAgIGF1cmEuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKCR7aGFsb1JnYn0sICR7MC4yMiAqIGF0bW9zTm9ybSAqIHB1bHNlfSlgKTtcbiAgICBhdXJhLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgke2hhbG9SZ2J9LCAwKWApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhdXJhO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgYXVyYVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ2xpcCB0byBwbGFuZXQgZGlzY1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIFN1YnN0ZWxsYXIgcHVwaWwgY2VudGVyIHNpdHMgdG93YXJkIHRoZSBsZWZ0LWNlbnRlciBmYWNpbmcgdGhlIFJlZCBEd2FyZlxuICAgIGNvbnN0IHB1cGlsWCA9IGN4IC0gciAqIDAuNDI7XG4gICAgY29uc3QgcHVwaWxZID0gY3k7XG5cbiAgICAvLyBBLiBCYXNlIFBsYW5ldGFyeSBTdXJmYWNlIEdyYWRpZW50IChCbGF6aW5nIERheSBQdXBpbCAtPiBHb2xkZW4tRW1lcmFsZCBUd2lsaWdodCBSaW5nIC0+IFBpdGNoLUJsYWNrIEdsYWNpYWwgTmlnaHQpXG4gICAgY29uc3Qgc3VyZkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBwdXBpbFgsXG4gICAgICBwdXBpbFksXG4gICAgICByICogMC4wNixcbiAgICAgIHB1cGlsWCxcbiAgICAgIHB1cGlsWSxcbiAgICAgIHIgKiAxLjU2LFxuICAgICk7XG5cbiAgICAvLyBEYXkgcHVwaWwgc2hpZnRzIGZyb20gd2FybSB0cm9waWNhbCBvY2Vhbi1nb2xkIHRvIHBhcmNoZWQgZW1iZXIgZGVzZXJ0IHdoZW4gb3ZlcmhlYXRpbmdcbiAgICBpZiAoaGVhdE5vcm0gPiAwLjcyKSB7XG4gICAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmYyYjAnKTtcbiAgICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcCgwLjE4LCAnI2ZmOTQzOCcpO1xuICAgICAgc3VyZkdyYWQuYWRkQ29sb3JTdG9wKDAuMzYsICcjZDk0ZDI2Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZTg5ZScpO1xuICAgICAgc3VyZkdyYWQuYWRkQ29sb3JTdG9wKDAuMTYsICcjZjRhOTQyJyk7XG4gICAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AoMC4zNCwgJyMyNDdmOWUnKTsgLy8gV2FybSBzdWJzdGVsbGFyIG9wZW4gb2NlYW4gcHVwaWxcbiAgICB9XG5cbiAgICAvLyBMdXNoIEdvbGRlbi1FbWVyYWxkIFR3aWxpZ2h0IFRlcm1pbmF0b3IgUmluZyFcbiAgICBjb25zdCByaW5nSW5uZXIgPSAwLjQ0ICsgKDEgLSB0ZWxlbWV0cnkuaWNlQ292ZXJhZ2UpICogMC4wNjtcbiAgICBjb25zdCByaW5nUGVhayA9IHJpbmdJbm5lciArIDAuMTQ7XG4gICAgY29uc3QgcmluZ091dGVyID0gcmluZ1BlYWsgKyAwLjE0O1xuXG4gICAgaWYgKGhhYk5vcm0gPj0gMC42NSkge1xuICAgICAgc3VyZkdyYWQuYWRkQ29sb3JTdG9wKHJpbmdJbm5lciwgJyNlOGE4M2UnKTsgLy8gR29sZGVuIGV0ZXJuYWwgc3Vuc2V0IGVkZ2VcbiAgICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcChyaW5nUGVhaywgJyMyY2E4N2EnKTsgIC8vIEx1c2ggdGhyaXZpbmcgYmlvc3BoZXJlIHJpbmdcbiAgICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcChyaW5nT3V0ZXIsICcjMTgzZjY2Jyk7IC8vIENvb2wgdHdpbGlnaHQgb2NlYW5cbiAgICB9IGVsc2UgaWYgKHRlbGVtZXRyeS5mcmVlemVBbGVydCkge1xuICAgICAgc3VyZkdyYWQuYWRkQ29sb3JTdG9wKHJpbmdJbm5lciwgJyNjOTkzNGMnKTtcbiAgICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcChyaW5nUGVhaywgJyM0ODc5OWUnKTtcbiAgICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcChyaW5nT3V0ZXIsICcjMWEyZTRmJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcChyaW5nSW5uZXIsICcjZTU4ZTM5Jyk7XG4gICAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AocmluZ1BlYWssICcjOWU3YzNlJyk7XG4gICAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AocmluZ091dGVyLCAnIzFhMjQzZCcpO1xuICAgIH1cblxuICAgIC8vIFBpdGNoLWJsYWNrIGdsYWNpYWwgbmlnaHQgc2lkZVxuICAgIHN1cmZHcmFkLmFkZENvbG9yU3RvcChNYXRoLm1pbigwLjk1LCByaW5nT3V0ZXIgKyAwLjE0KSwgJyMwYzE1MmInKTtcbiAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTA5MTQnKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBzdXJmR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSByLCBjeSAtIHIsIHIgKiAyLCByICogMik7XG5cbiAgICAvLyBCLiBTdHlsaXplZCBWZWN0b3IgQ29udGluZW50cyAvIExhbmRtYXNzZXMgaW4gdGhlIFR3aWxpZ2h0IFJpbmdcbiAgICB0aGlzLmRyYXdUd2lsaWdodENvbnRpbmVudHMoY3R4LCBjeCwgY3ksIHIsIGhhYk5vcm0sIHRlbGVtZXRyeS5mcmVlemVBbGVydCk7XG5cbiAgICAvLyBDLiBFbmNyb2FjaGluZyBHbGFjaWFsIEljZSBTaGVldCBvbiB0aGUgRnJvemVuIE5pZ2h0IFNpZGVcbiAgICB0aGlzLmRyYXdHbGFjaWFsTmlnaHRJY2UoY3R4LCBjeCwgY3ksIHIsIHRlbGVtZXRyeS5pY2VDb3ZlcmFnZSwgdGVsZW1ldHJ5LmZyZWV6ZUFsZXJ0KTtcblxuICAgIC8vIEQuIEFuaW1hdGVkIE9jZWFuIEhlYXQtVHJhbnNwb3J0IEN1cnJlbnRzIChmbG93aW5nIGZyb20gRGF5IFB1cGlsIC0+IFR3aWxpZ2h0IC0+IE5pZ2h0KVxuICAgIHRoaXMuZHJhd09jZWFuQ3VycmVudHMoY3R4LCBjeCwgY3ksIHIsIHB1cGlsWCwgcHVwaWxZLCBvY2Vhbk5vcm0pO1xuXG4gICAgLy8gRS4gR29sZGVuIEV0ZXJuYWwtU3Vuc2V0IFRlcm1pbmF0b3IgR2xvdyBCYW5kXG4gICAgdGhpcy5kcmF3VGVybWluYXRvckdsb3coY3R4LCBwdXBpbFgsIHB1cGlsWSwgciwgaGFiTm9ybSwgdGVsZW1ldHJ5LnRoZXJtYWxBbGVydCk7XG5cbiAgICAvLyBGLiBTd2lybGluZyBSZWZsZWN0aXZlIFN1YnN0ZWxsYXIgQ2xvdWQgRGVjayAoc2NhbGVzIHdpdGggQ2xvdWQgQWxiZWRvKVxuICAgIHRoaXMuZHJhd1N1YnN0ZWxsYXJDbG91ZHMoY3R4LCBwdXBpbFgsIHB1cGlsWSwgciwgY2xvdWROb3JtLCBmbGFyZS5hY3RpdmUpO1xuXG4gICAgLy8gRy4gU3VidGxlIDNEIFNwaGVyaWNhbCBTaGFkaW5nIChsaW1iIGRhcmtlbmluZyBvbiB0aGUgZGFyayByaWdodCBlZGdlICsgYnJpZ2h0IHN1bmxpdCByaW0gb24gdGhlIGxlZnQpXG4gICAgY29uc3Qgc2hhZGVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgY3ggLSByICogMC41NSxcbiAgICAgIGN5IC0gciAqIDAuMTIsXG4gICAgICByICogMC4yNSxcbiAgICAgIGN4ICsgciAqIDAuMTUsXG4gICAgICBjeSxcbiAgICAgIHIgKiAxLjE4LFxuICAgICk7XG4gICAgc2hhZGVHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI0MCwgMjAwLCAwLjEyKScpO1xuICAgIHNoYWRlR3JhZC5hZGRDb2xvclN0b3AoMC41OCwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICBzaGFkZUdyYWQuYWRkQ29sb3JTdG9wKDAuODYsICdyZ2JhKDMsIDYsIDE2LCAwLjQ1KScpO1xuICAgIHNoYWRlR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMiwgNCwgMTIsIDAuNzgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNoYWRlR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSByLCBjeSAtIHIsIHIgKiAyLCByICogMik7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ3Jpc3AgdmVjdG9yIHBsYW5ldCByaW0gc3Ryb2tlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB0ZWxlbWV0cnkudGhlcm1hbEFsZXJ0XG4gICAgICA/ICdyZ2JhKDI1NSwgMTMwLCA4MiwgMC44NSknXG4gICAgICA6IHRlbGVtZXRyeS5mcmVlemVBbGVydFxuICAgICAgPyAncmdiYSgxNTUsIDIyMiwgMjU1LCAwLjg1KSdcbiAgICAgIDogJ3JnYmEoMjU1LCAyMjQsIDE0OCwgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHdpbGlnaHRDb250aW5lbnRzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgaGFiTm9ybTogbnVtYmVyLFxuICAgIGZyZWV6ZUFsZXJ0OiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGx1c2hDb2xvciA9XG4gICAgICBoYWJOb3JtID49IDAuN1xuICAgICAgICA/ICdyZ2JhKDY4LCAyMjQsIDE0OCwgMC40NiknXG4gICAgICAgIDogZnJlZXplQWxlcnRcbiAgICAgICAgPyAncmdiYSgxNDgsIDE5OCwgMjI4LCAwLjM2KSdcbiAgICAgICAgOiAncmdiYSgyMjQsIDE2OCwgNzYsIDAuMzYpJztcbiAgICBjdHguZmlsbFN0eWxlID0gbHVzaENvbG9yO1xuXG4gICAgLy8gU3R5bGl6ZWQgdmVjdG9yIGFyY3MgcmVwcmVzZW50aW5nIHZlZ2V0YXRlZCBpc2xhbmRzL2NvYXN0bGluZXMgYWxvbmcgdGhlIHRlcm1pbmF0b3IgcmluZ1xuICAgIGNvbnN0IGlzbGFuZHMgPSBbXG4gICAgICB7IGFuZzogLTAuOTUsIGRpc3Q6IDAuNzQsIHJ4OiAwLjE5LCByeTogMC4wOCwgcm90OiAwLjQ1IH0sXG4gICAgICB7IGFuZzogLTAuMzUsIGRpc3Q6IDAuNzgsIHJ4OiAwLjE2LCByeTogMC4wNywgcm90OiAxLjE1IH0sXG4gICAgICB7IGFuZzogMC4zMiwgZGlzdDogMC43Niwgcng6IDAuMjEsIHJ5OiAwLjA4NSwgcm90OiAtMS4xIH0sXG4gICAgICB7IGFuZzogMC45MiwgZGlzdDogMC43Miwgcng6IDAuMTcsIHJ5OiAwLjA3NSwgcm90OiAtMC41IH0sXG4gICAgXTtcbiAgICBjb25zdCBweCA9IGN4IC0gciAqIDAuNDI7XG4gICAgZm9yIChjb25zdCBpc2wgb2YgaXNsYW5kcykge1xuICAgICAgY29uc3QgaXggPSBweCArIE1hdGguY29zKGlzbC5hbmcpICogciAqIGlzbC5kaXN0O1xuICAgICAgY29uc3QgaXkgPSBjeSArIE1hdGguc2luKGlzbC5hbmcpICogciAqIGlzbC5kaXN0O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoaXgsIGl5KTtcbiAgICAgIGN0eC5yb3RhdGUoaXNsLnJvdCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCAwLCByICogaXNsLnJ4LCByICogaXNsLnJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dsYWNpYWxOaWdodEljZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGljZUNvdmVyYWdlOiBudW1iZXIsXG4gICAgZnJlZXplQWxlcnQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gR2xhY2llciBmcm9udCBzaGlmdHMgbGVmdCBhcyBpY2VDb3ZlcmFnZSByaXNlc1xuICAgIGNvbnN0IGljZUZyb250WCA9IGN4ICsgciAqICgwLjY4IC0gaWNlQ292ZXJhZ2UgKiAwLjk1KTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4ICsgciAqIDEuMSwgY3kgLSByICogMS4xKTtcbiAgICBjb25zdCBzdGVwcyA9IDE2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCB5ID0gY3kgLSByICogMS4wNSArIHQgKiByICogMi4xO1xuICAgICAgY29uc3QgZHkgPSAoeSAtIGN5KSAvIHI7XG4gICAgICAvLyBDdXJ2ZWQgZ2xhY2lhbCBmcm9udCB3aXRoIGNyaXNwIGdlb21ldHJpYyBpY2UgZmFjZXRzXG4gICAgICBjb25zdCBjdXJ2ZSA9IGR5ICogZHkgKiByICogMC40MjtcbiAgICAgIGNvbnN0IGphZyA9IE1hdGguc2luKGkgKiAyLjcgKyAwLjUpICogciAqIDAuMDU1O1xuICAgICAgY29uc3QgeCA9IGljZUZyb250WCAtIGN1cnZlICsgamFnO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LmxpbmVUbyhjeCArIHIgKiAxLjEsIGN5ICsgciAqIDEuMSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgY29uc3QgaWNlR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChpY2VGcm9udFggLSByICogMC4xLCBjeSwgY3ggKyByLCBjeSk7XG4gICAgaWNlR3JhZC5hZGRDb2xvclN0b3AoMCwgZnJlZXplQWxlcnQgPyAncmdiYSgxODYsIDIzNiwgMjU1LCAwLjg4KScgOiAncmdiYSgxNDAsIDIwOCwgMjQ1LCAwLjcyKScpO1xuICAgIGljZUdyYWQuYWRkQ29sb3JTdG9wKDAuMjgsICdyZ2JhKDY0LCAxMTgsIDE3OCwgMC42NSknKTtcbiAgICBpY2VHcmFkLmFkZENvbG9yU3RvcCgwLjc1LCAncmdiYSgxOCwgMzQsIDY4LCAwLjg2KScpO1xuICAgIGljZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDcsIDEzLCAyOCwgMC45NSknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaWNlR3JhZDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ3Jpc3AgY3J5c3RhbGxpbmUgZ2xhY2llciBlZGdlIGhpZ2hsaWdodFxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGZyZWV6ZUFsZXJ0ID8gJ3JnYmEoMjE4LCAyNDYsIDI1NSwgMC44NSknIDogJ3JnYmEoMTU1LCAyMjIsIDI1NSwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSBmcmVlemVBbGVydCA/IDIuNCA6IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09jZWFuQ3VycmVudHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBwdXBpbFg6IG51bWJlcixcbiAgICBwdXBpbFk6IG51bWJlcixcbiAgICBvY2Vhbk5vcm06IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgaWYgKG9jZWFuTm9ybSA8IDAuMDQpIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHNwZWVkID0gMC4yOCArIG9jZWFuTm9ybSAqIDEuMTU7XG4gICAgY29uc3QgYWxwaGEgPSAwLjIgKyBvY2Vhbk5vcm0gKiAwLjY4O1xuICAgIGNvbnN0IGxhbmVzID0gWy0wLjY2LCAtMC4zNCwgMCwgMC4zNCwgMC42Nl07XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxhbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBsYW5lID0gbGFuZXNbaV07XG4gICAgICBjb25zdCBzdGFydFggPSBwdXBpbFggKyByICogMC4xNDtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHB1cGlsWSArIGxhbmUgKiByICogMC40NDtcbiAgICAgIGNvbnN0IGN0cmxYID0gY3ggKyByICogMC4wNjtcbiAgICAgIGNvbnN0IGN0cmxZID0gY3kgKyBsYW5lICogciAqIDAuODg7XG4gICAgICBjb25zdCBlbmRYID0gY3ggKyByICogKDAuNDggKyBvY2Vhbk5vcm0gKiAwLjI0KTtcbiAgICAgIGNvbnN0IGVuZFkgPSBjeSArIGxhbmUgKiByICogMC42NDtcblxuICAgICAgLy8gV2FybSBvdXRmbG93IGN1cnJlbnQgcmliYm9uXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDE2NiwgNzcsICR7YWxwaGEgKiAwLjU1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNiArIG9jZWFuTm9ybSAqIDIuMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbciAqIDAuMDksIHIgKiAwLjA4XSk7XG4gICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy50aW1lICogciAqIHNwZWVkICogMC40NSAtIGkgKiAxNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCBzdGFydFkpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3RybFgsIGN0cmxZLCBlbmRYLCBlbmRZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQ29vbCByZXR1cm4gY3VycmVudCAoc3VidGxlIGN5YW4gb2Zmc2V0KVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoOTIsIDIxNCwgMjQwLCAke2FscGhhICogMC4zNn0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjIgKyBvY2Vhbk5vcm0gKiAxLjI7XG4gICAgICBjdHgubGluZURhc2hPZmZzZXQgPSB0aGlzLnRpbWUgKiByICogc3BlZWQgKiAwLjM1ICsgaSAqIDE5O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzdGFydFgsIHN0YXJ0WSArIChsYW5lID49IDAgPyA3IDogLTcpKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN0cmxYLCBjdHJsWSArIChsYW5lID49IDAgPyA5IDogLTkpLCBlbmRYLCBlbmRZICsgKGxhbmUgPj0gMCA/IDYgOiAtNikpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUZXJtaW5hdG9yR2xvdyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwdXBpbFg6IG51bWJlcixcbiAgICBwdXBpbFk6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgaGFiTm9ybTogbnVtYmVyLFxuICAgIHRoZXJtYWxBbGVydDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCByaW5nUiA9IHIgKiAwLjc3O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoZXJtYWxBbGVydFxuICAgICAgPyAncmdiYSgyNTUsIDEzNCwgNjYsIDAuNDgpJ1xuICAgICAgOiBoYWJOb3JtID49IDAuN1xuICAgICAgPyAncmdiYSgyNTUsIDIyMCwgMTIwLCAwLjU2KSdcbiAgICAgIDogJ3JnYmEoMjQ3LCAxOTAsIDg5LCAwLjMyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHIgKiAoMC4wNzUgKyBoYWJOb3JtICogMC4wNTUpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHB1cGlsWCwgcHVwaWxZLCByaW5nUiwgLU1hdGguUEkgKiAwLjU4LCBNYXRoLlBJICogMC41OCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdWJzdGVsbGFyQ2xvdWRzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHB1cGlsWDogbnVtYmVyLFxuICAgIHB1cGlsWTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBjbG91ZE5vcm06IG51bWJlcixcbiAgICBmbGFyZUFjdGl2ZTogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgaWYgKGNsb3VkTm9ybSA8IDAuMDUpIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUocHVwaWxYLCBwdXBpbFkpO1xuICAgIGNvbnN0IGRlY2tSID0gciAqICgwLjI0ICsgY2xvdWROb3JtICogMC4zNCk7XG5cbiAgICAvLyBCcmlnaHQgcmVmbGVjdGl2ZSBjbG91ZCBjb3JlXG4gICAgY29uc3QgY29yZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCBkZWNrUiAqIDAuMDUsIDAsIDAsIGRlY2tSKTtcbiAgICBjb25zdCBib29zdCA9IGZsYXJlQWN0aXZlID8gMS4xNSA6IDEuMDtcbiAgICBjb3JlLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDI1MiwgMjQ0LCAke01hdGgubWluKDAuOTIsICgwLjIyICsgY2xvdWROb3JtICogMC42OCkgKiBib29zdCl9KWApO1xuICAgIGNvcmUuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDIzMiwgMjQ0LCAyNTUsICR7TWF0aC5taW4oMC43NCwgKDAuMTQgKyBjbG91ZE5vcm0gKiAwLjUyKSAqIGJvb3N0KX0pYCk7XG4gICAgY29yZS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjMyLCAyNDQsIDI1NSwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29yZTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBkZWNrUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTd2lybGluZyB2ZWN0b3Igc3BpcmFsIGNsb3VkIGFybXNcbiAgICBjdHgucm90YXRlKHRoaXMudGltZSAqIDAuMjIpO1xuICAgIGNvbnN0IGFybXMgPSA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMjUzLCAyNDgsICR7MC4yMiArIGNsb3VkTm9ybSAqIDAuNTZ9KWA7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGZvciAobGV0IGEgPSAwOyBhIDwgYXJtczsgYSsrKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnJvdGF0ZSgoYSAqIE1hdGguUEkgKiAyKSAvIGFybXMpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDIsIHIgKiAoMC4wMiArIGNsb3VkTm9ybSAqIDAuMDMyKSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGRlY2tSICogMC4xNiwgMCwgZGVja1IgKiAwLjU2LCAwLjIsIDIuMDUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZsYXJlV2F2ZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIF9oOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBmbGFyZTogU29sYXJGbGFyZVN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGludGVuc2l0eSA9IGZsYXJlLmFjdGl2ZSA/IDAuNSArIGZsYXJlLmN1cnJlbnRJbnRlbnNpdHkgOiAwLjI4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBwaGFzZSA9ICh0aGlzLnRpbWUgKiAwLjkgKyBpICogMC4zMykgJSAxO1xuICAgICAgY29uc3Qgd2F2ZVIgPSB3ICogMC4wOCArIHBoYXNlICogKGN4IC0gciAqIDAuNCArIHcgKiAwLjE0KTtcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBwaGFzZSkgKiBpbnRlbnNpdHkgKiAwLjY1O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAxMjIsIDYyLCAke2FscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNSArICgxIC0gcGhhc2UpICogNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoLXcgKiAwLjA2LCBjeSwgd2F2ZVIsIC0wLjUyLCAwLjUyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1pvbmVDYWxsb3V0cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHRlbGVtZXRyeTogQ2xpbWF0ZVRlbGVtZXRyeSxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgY29uc3QgZHJhd1RhZyA9ICh0ZXh0OiBzdHJpbmcsIHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCBwYWRYID0gNztcbiAgICAgIGNvbnN0IG1ldHJpY3MgPSBjdHgubWVhc3VyZVRleHQodGV4dCk7XG4gICAgICBjb25zdCBidyA9IG1ldHJpY3Mud2lkdGggKyBwYWRYICogMjtcbiAgICAgIGNvbnN0IGJoID0gMjA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgMTEsIDI0LCAwLjc4KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdCh4IC0gYncgLyAyLCB5IC0gYmggLyAyLCBidywgYmgsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dCh0ZXh0LCB4LCB5ICsgMC41KTtcbiAgICB9O1xuXG4gICAgY29uc3QgeUJvdHRvbSA9IGN5ICsgciArIDIyO1xuICAgIGRyYXdUYWcoYERBWSAke01hdGgucm91bmQodGVsZW1ldHJ5LmRheVRlbXApfVx1MDBCMENgLCBjeCAtIHIgKiAwLjYyLCB5Qm90dG9tLCAnI2ZmYjA2NycpO1xuICAgIGRyYXdUYWcoYFRXSUxJR0hUICR7TWF0aC5yb3VuZCh0ZWxlbWV0cnkudHdpbGlnaHRUZW1wKX1cdTAwQjBDYCwgY3ggKyByICogMC4wMiwgeUJvdHRvbSwgJyM1NGVkYjAnKTtcbiAgICBkcmF3VGFnKGBOSUdIVCAke01hdGgucm91bmQodGVsZW1ldHJ5Lm5pZ2h0VGVtcCl9XHUwMEIwQ2AsIGN4ICsgciAqIDAuNjgsIHlCb3R0b20sICcjOGJkNGZmJyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IE1JU1NJT05TLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vY29udGVudCc7XG5pbXBvcnQge1xuICBDbGltYXRlQ29udHJvbHMsXG4gIENsaW1hdGVUZWxlbWV0cnksXG4gIE1pc3Npb25Db25maWcsXG4gIFNhdmVQcm9ncmVzcyxcbiAgU2ltT3V0Y29tZSxcbiAgU29sYXJGbGFyZVN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xufVxuXG5mdW5jdGlvbiBsZXJwKGE6IG51bWJlciwgYjogbnVtYmVyLCB0OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gYSArIChiIC0gYSkgKiB0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uQ29uY2VwdFRyaWdnZXI6IChjb25jZXB0SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25GbGFyZVN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbldhcm5pbmdQdWxzZTogKCkgPT4gdm9pZDtcbiAgb25NZWRhbFVubG9ja2VkOiAobWVkYWxJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvbk91dGNvbWU6IChvdXRjb21lOiBTaW1PdXRjb21lKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsQ2hhbmdlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIENsaW1hdGVTaW11bGF0aW9uIHtcbiAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyA9IE1JU1NJT05TWzBdO1xuICBjb250cm9sczogQ2xpbWF0ZUNvbnRyb2xzID0geyAuLi5NSVNTSU9OU1swXS5kZWZhdWx0Q29udHJvbHMgfTtcbiAgdGVsZW1ldHJ5OiBDbGltYXRlVGVsZW1ldHJ5O1xuICBmbGFyZTogU29sYXJGbGFyZVN0YXRlO1xuXG4gIHN0YWJpbGl0eVRpbWVyID0gMDtcbiAgZWxhcHNlZFRpbWUgPSAwO1xuICB0dXRvcmlhbEluZGV4ID0gLTE7IC8vIC0xID0gaW5hY3RpdmUsIDAuLjMgPSBhY3RpdmUgc3RlcHNcbiAgc2NvcmUgPSAwO1xuICBlbmRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZnJlZXplQ29uY2VwdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB3YXJuaW5nQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHNhdmU6IFNhdmVQcm9ncmVzcztcbiAgcHJpdmF0ZSBjYjogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKHNhdmU6IFNhdmVQcm9ncmVzcywgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MpIHtcbiAgICB0aGlzLnNhdmUgPSBzYXZlO1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy50ZWxlbWV0cnkgPSB0aGlzLmNyZWF0ZUluaXRpYWxUZWxlbWV0cnkoKTtcbiAgICB0aGlzLmZsYXJlID0gdGhpcy5jcmVhdGVJbml0aWFsRmxhcmUodGhpcy5taXNzaW9uKTtcbiAgICB0aGlzLmxvYWRNaXNzaW9uKE1JU1NJT05TWzBdLmlkLCAhc2F2ZS50dXRvcmlhbENvbXBsZXRlZCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxUZWxlbWV0cnkoKTogQ2xpbWF0ZVRlbGVtZXRyeSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGRheVRlbXA6IDYyLFxuICAgICAgbmlnaHRUZW1wOiAtNzIsXG4gICAgICB0d2lsaWdodFRlbXA6IDEyLFxuICAgICAgYXRtb3NwaGVyZVN0YWJpbGl0eTogOTQsXG4gICAgICBoYWJpdGFiaWxpdHk6IDQ1LFxuICAgICAgc29sYXJGbHV4OiAxLjAsXG4gICAgICBpY2VDb3ZlcmFnZTogMC40MixcbiAgICAgIHRoZXJtYWxBbGVydDogZmFsc2UsXG4gICAgICBmcmVlemVBbGVydDogZmFsc2UsXG4gICAgICB0aHJpdmluZzogZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbEZsYXJlKG06IE1pc3Npb25Db25maWcpOiBTb2xhckZsYXJlU3RhdGUge1xuICAgIGNvbnN0IFttaW5JLCBtYXhJXSA9IG0uZmxhcmVJbnRlcnZhbDtcbiAgICByZXR1cm4ge1xuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIHdhcm5pbmc6IGZhbHNlLFxuICAgICAgdGltZVVudGlsTmV4dDogKG1pbkkgKyBtYXhJKSAqIDAuNTIsXG4gICAgICByZW1haW5pbmc6IDAsXG4gICAgICBkdXJhdGlvbjogNy41LFxuICAgICAgcGVha0ludGVuc2l0eTogbS5mbGFyZVN0cmVuZ3RoLFxuICAgICAgY3VycmVudEludGVuc2l0eTogMCxcbiAgICAgIHN1cnZpdmVkQ291bnQ6IDAsXG4gICAgICBtaW5IYWJEdXJpbmdGbGFyZTogMTAwLFxuICAgIH07XG4gIH1cblxuICBsb2FkTWlzc2lvbihtaXNzaW9uSWQ6IHN0cmluZywgZW5hYmxlVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGZvdW5kID0gTUlTU0lPTlMuZmluZCgobSkgPT4gbS5pZCA9PT0gbWlzc2lvbklkKSA/PyBNSVNTSU9OU1swXTtcbiAgICB0aGlzLm1pc3Npb24gPSBmb3VuZDtcbiAgICB0aGlzLmNvbnRyb2xzID0geyAuLi5mb3VuZC5kZWZhdWx0Q29udHJvbHMgfTtcbiAgICB0aGlzLnN0YWJpbGl0eVRpbWVyID0gMDtcbiAgICB0aGlzLmVsYXBzZWRUaW1lID0gMDtcbiAgICB0aGlzLmVuZGVkID0gZmFsc2U7XG4gICAgdGhpcy5mcmVlemVDb25jZXB0VGltZXIgPSAwO1xuICAgIHRoaXMud2FybmluZ0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLmZsYXJlID0gdGhpcy5jcmVhdGVJbml0aWFsRmxhcmUoZm91bmQpO1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IGVuYWJsZVR1dG9yaWFsICYmIGZvdW5kLmlkID09PSAnYXVyZWxpYScgPyAwIDogLTE7XG5cbiAgICAvLyBTbmFwIGluaXRpYWwgdGVsZW1ldHJ5IGNsb3NlIHRvIHN0YXJ0aW5nIGNvbnRyb2xzXG4gICAgY29uc3QgZXEgPSB0aGlzLmNvbXB1dGVUYXJnZXRzKDApO1xuICAgIHRoaXMudGVsZW1ldHJ5ID0ge1xuICAgICAgZGF5VGVtcDogZXEuZGF5VGVtcCxcbiAgICAgIG5pZ2h0VGVtcDogZXEubmlnaHRUZW1wLFxuICAgICAgdHdpbGlnaHRUZW1wOiBlcS50d2lsaWdodFRlbXAsXG4gICAgICBhdG1vc3BoZXJlU3RhYmlsaXR5OiA5MixcbiAgICAgIGhhYml0YWJpbGl0eTogZXEuaGFiaXRhYmlsaXR5LFxuICAgICAgc29sYXJGbHV4OiBlcS5zb2xhckZsdXgsXG4gICAgICBpY2VDb3ZlcmFnZTogZXEuaWNlQ292ZXJhZ2UsXG4gICAgICB0aGVybWFsQWxlcnQ6IGVxLmRheVRlbXAgPiA4MiB8fCBlcS50d2lsaWdodFRlbXAgPiAzNixcbiAgICAgIGZyZWV6ZUFsZXJ0OiBlcS5uaWdodFRlbXAgPCAtNjUsXG4gICAgICB0aHJpdmluZzogZXEuaGFiaXRhYmlsaXR5ID49IGZvdW5kLnRhcmdldEhhYml0YWJpbGl0eSxcbiAgICB9O1xuXG4gICAgaWYgKGZvdW5kLmdyZWVuaG91c2VVbmxvY2tlZCAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcygnZ3JlZW5ob3VzZScpKSB7XG4gICAgICB0aGlzLmNiLm9uQ29uY2VwdFRyaWdnZXIoJ2dyZWVuaG91c2UnKTtcbiAgICB9XG4gICAgdGhpcy5jYi5vblR1dG9yaWFsQ2hhbmdlZCgpO1xuICB9XG5cbiAgYWR2YW5jZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggPCAwKSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA9PT0gMCkge1xuICAgICAgdGhpcy50dXRvcmlhbEluZGV4ID0gMTtcbiAgICAgIGlmICghdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcygndGlkYWxseV9sb2NrZWQnKSkge1xuICAgICAgICB0aGlzLmNiLm9uQ29uY2VwdFRyaWdnZXIoJ3RpZGFsbHlfbG9ja2VkJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXgrKztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEluZGV4ID0gLTE7XG4gICAgICB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmNiLm9uVHV0b3JpYWxDaGFuZ2VkKCk7XG4gIH1cblxuICBzZXRDb250cm9scyhwYXJ0aWFsOiBQYXJ0aWFsPENsaW1hdGVDb250cm9scz4pOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIHBhcnRpYWwub2NlYW5DdXJyZW50cyA9PT0gJ251bWJlcicpIHtcbiAgICAgIHRoaXMuY29udHJvbHMub2NlYW5DdXJyZW50cyA9IGNsYW1wKE1hdGgucm91bmQocGFydGlhbC5vY2VhbkN1cnJlbnRzKSwgMCwgMTAwKTtcbiAgICB9XG4gICAgaWYgKHR5cGVvZiBwYXJ0aWFsLmNsb3VkQWxiZWRvID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5jb250cm9scy5jbG91ZEFsYmVkbyA9IGNsYW1wKE1hdGgucm91bmQocGFydGlhbC5jbG91ZEFsYmVkbyksIDAsIDEwMCk7XG4gICAgfVxuICAgIGlmICh0eXBlb2YgcGFydGlhbC5ncmVlbmhvdXNlID09PSAnbnVtYmVyJyAmJiB0aGlzLm1pc3Npb24uZ3JlZW5ob3VzZVVubG9ja2VkKSB7XG4gICAgICB0aGlzLmNvbnRyb2xzLmdyZWVuaG91c2UgPSBjbGFtcChNYXRoLnJvdW5kKHBhcnRpYWwuZ3JlZW5ob3VzZSksIDAsIDEwMCk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaW50ZXJhY3RpdmUgdHV0b3JpYWwgY29tcGxldGlvbiBjcml0ZXJpYVxuICAgIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggPT09IDEgJiYgdGhpcy5jb250cm9scy5vY2VhbkN1cnJlbnRzID49IDUwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAyO1xuICAgICAgdGhpcy5jYi5vblR1dG9yaWFsQ2hhbmdlZCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbEluZGV4ID09PSAyICYmIHRoaXMuY29udHJvbHMuY2xvdWRBbGJlZG8gPj0gNDQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IDM7XG4gICAgICB0aGlzLmNiLm9uVHV0b3JpYWxDaGFuZ2VkKCk7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlclNvbGFyRmxhcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmxhcmUuYWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5mbGFyZS53YXJuaW5nID0gZmFsc2U7XG4gICAgdGhpcy5mbGFyZS5hY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuZmxhcmUuZHVyYXRpb24gPSA3LjU7XG4gICAgdGhpcy5mbGFyZS5yZW1haW5pbmcgPSB0aGlzLmZsYXJlLmR1cmF0aW9uO1xuICAgIHRoaXMuZmxhcmUucGVha0ludGVuc2l0eSA9IHRoaXMubWlzc2lvbi5mbGFyZVN0cmVuZ3RoO1xuICAgIHRoaXMuZmxhcmUubWluSGFiRHVyaW5nRmxhcmUgPSB0aGlzLnRlbGVtZXRyeS5oYWJpdGFiaWxpdHk7XG4gICAgdGhpcy5jYi5vbkZsYXJlU3RhcnQoKTtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ3NvbGFyX2ZsYXJlJykpIHtcbiAgICAgIHRoaXMuY2Iub25Db25jZXB0VHJpZ2dlcignc29sYXJfZmxhcmUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVUYXJnZXRzKGZsYXJlSW50ZW5zaXR5OiBudW1iZXIpIHtcbiAgICBjb25zdCBvY2VhbiA9IHRoaXMuY29udHJvbHMub2NlYW5DdXJyZW50cyAvIDEwMDsgLy8gMC4uMVxuICAgIGNvbnN0IGNsb3VkcyA9IHRoaXMuY29udHJvbHMuY2xvdWRBbGJlZG8gLyAxMDA7ICAvLyAwLi4xXG4gICAgY29uc3QgZ2ggPSB0aGlzLmNvbnRyb2xzLmdyZWVuaG91c2UgLyAxMDA7ICAgICAgIC8vIDAuLjFcblxuICAgIGNvbnN0IHNvbGFyRmx1eCA9IHRoaXMubWlzc2lvbi5iYXNlRmx1eCArIGZsYXJlSW50ZW5zaXR5O1xuICAgIC8vIFN1YnN0ZWxsYXIgY2xvdWRzIHJlZmxlY3QgaW5jb21pbmcgc3RlbGxhciByYWRpYXRpb24gKGhpZ2ggYWxiZWRvIHdpZGVucyBpbm5lciBoYWJpdGFibGUgem9uZSlcbiAgICBjb25zdCBhYnNvcmJlZEZsdXggPSBzb2xhckZsdXggKiAoMS4wIC0gY2xvdWRzICogMC40NCk7XG4gICAgLy8gR3JlZW5ob3VzZSBnYXMgYmxhbmtldCBzaGlmdHMgZ2xvYmFsIHdhcm10aFxuICAgIGNvbnN0IGdoU2hpZnQgPSAoZ2ggLSAwLjQ4KSAqIDUyO1xuXG4gICAgLy8gRGF5LXNpZGUgc3Vic3RlbGxhciBwdXBpbCB0ZW1wZXJhdHVyZSAoXHUwMEIwQylcbiAgICAvLyBIaWdoZXIgb2NlYW4gY3VycmVudHMgY2FycnkgaGVhdCBhd2F5IGZyb20gZGF5IHNpZGU7IGhpZ2hlciBjbG91ZHMgY29vbCBpdCBkcmFtYXRpY2FsbHkuXG4gICAgY29uc3QgZGF5VGVtcCA9IGNsYW1wKFxuICAgICAgLTggKyBhYnNvcmJlZEZsdXggKiAxMTQgLSBvY2VhbiAqIDQwICsgZ2hTaGlmdCAqIDAuNzIsXG4gICAgICAtNDUsXG4gICAgICAxNTUsXG4gICAgKTtcblxuICAgIC8vIE5pZ2h0LXNpZGUgYW50aXN0ZWxsYXIgZ2xhY2llciB0ZW1wZXJhdHVyZSAoXHUwMEIwQylcbiAgICAvLyBOZWVkcyBzdHJvbmcgb2NlYW4gaGVhdCB0cmFuc3BvcnQgKyBncmVlbmhvdXNlIGJsYW5rZXQgdG8gc3RheSBhYm92ZSAtNjVcdTAwQjBDIGZyZWV6ZS1vdXQgdGhyZXNob2xkLlxuICAgIGNvbnN0IG5pZ2h0VGVtcCA9IGNsYW1wKFxuICAgICAgLTEwNiArIG9jZWFuICogNjggKyBhYnNvcmJlZEZsdXggKiAyMiArIGdoU2hpZnQgKiAwLjYyIC0gY2xvdWRzICogNixcbiAgICAgIC0xNDAsXG4gICAgICAzNSxcbiAgICApO1xuXG4gICAgLy8gR29sZGVuIHR3aWxpZ2h0IHRlcm1pbmF0b3IgcmluZyB0ZW1wZXJhdHVyZSAoXHUwMEIwQykgXHUyMDE0IGlkZWFsIGlzIH4xOFx1MDBCMEMgKDEwXHUwMEIwQy4uMjZcdTAwQjBDKVxuICAgIGNvbnN0IHR3aWxpZ2h0VGVtcCA9IGNsYW1wKFxuICAgICAgLTM0ICsgYWJzb3JiZWRGbHV4ICogNjYgKyAob2NlYW4gLSAwLjUpICogMTQgKyBnaFNoaWZ0ICogMC44NSxcbiAgICAgIC03MCxcbiAgICAgIDk1LFxuICAgICk7XG5cbiAgICAvLyBIYWJpdGFiaWxpdHkgc2NvcmUgKDAuLjEwMClcbiAgICAvLyAxLiBUd2lsaWdodCB0ZW1wZXJhdHVyZSBjbG9zZW5lc3MgdG8gMThcdTAwQjBDXG4gICAgY29uc3QgdGVtcERpc3QgPSBNYXRoLmFicyh0d2lsaWdodFRlbXAgLSAxOCk7XG4gICAgY29uc3QgdGVtcFNjb3JlID0gY2xhbXAoMTAwIC0gdGVtcERpc3QgKiAzLjEsIDAsIDEwMCk7XG5cbiAgICAvLyAyLiBEYXkvbmlnaHQgaGVhbHRoIChwZW5hbGl6ZSBleHRyZW1lIGJvaWxpbmcgZGF5ID4gODhcdTAwQjBDLCBuaWdodCBmcmVlemUgPCAtNjVcdTAwQjBDLCBvciBjaGFvdGljIG92ZXItbWl4aW5nID4gODglKVxuICAgIGxldCBiYWxhbmNlUGVuYWx0eSA9IDA7XG4gICAgaWYgKG5pZ2h0VGVtcCA8IC02NSkgYmFsYW5jZVBlbmFsdHkgKz0gKC02NSAtIG5pZ2h0VGVtcCkgKiAxLjQ7XG4gICAgaWYgKGRheVRlbXAgPiA4NikgYmFsYW5jZVBlbmFsdHkgKz0gKGRheVRlbXAgLSA4NikgKiAxLjE7XG4gICAgaWYgKG9jZWFuID4gMC44NikgYmFsYW5jZVBlbmFsdHkgKz0gKG9jZWFuIC0gMC44NikgKiAxMjA7IC8vIGN1cnJlbnQgdHVyYnVsZW5jZSBkZXN0YWJpbGl6ZXMgcmluZ1xuICAgIGlmIChvY2VhbiA8IDAuMjUpIGJhbGFuY2VQZW5hbHR5ICs9ICgwLjI1IC0gb2NlYW4pICogNzA7XG5cbiAgICAvLyAzLiBBdG1vc3BoZXJpYyBzdGFiaWxpdHkgZmFjdG9yXG4gICAgY29uc3QgYXRtb3NGYWN0b3IgPSBjbGFtcCh0aGlzLnRlbGVtZXRyeSA/IHRoaXMudGVsZW1ldHJ5LmF0bW9zcGhlcmVTdGFiaWxpdHkgLyAxMDAgOiAxLCAwLjIsIDEpO1xuXG4gICAgY29uc3QgaGFiaXRhYmlsaXR5ID0gY2xhbXAoKHRlbXBTY29yZSAtIGJhbGFuY2VQZW5hbHR5KSAqICgwLjQ1ICsgMC41NSAqIGF0bW9zRmFjdG9yKSwgMCwgMTAwKTtcblxuICAgIC8vIFZpc3VhbCBpY2UgY292ZXJhZ2Ugb24gZGFyayBzaWRlICgwLjE4ID0gcmVjZXNzZWQgaGVhbHRoeSBnbGFjaWVycywgMC44NSA9IHNub3diYWxsIGZyZWV6ZS1vdXQpXG4gICAgY29uc3QgaWNlQ292ZXJhZ2UgPSBjbGFtcCgwLjU1IC0gKG5pZ2h0VGVtcCArIDUwKSAqIDAuMDA4NSAtICh0d2lsaWdodFRlbXAgLSA1KSAqIDAuMDA0LCAwLjE0LCAwLjkpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNvbGFyRmx1eCxcbiAgICAgIGRheVRlbXAsXG4gICAgICBuaWdodFRlbXAsXG4gICAgICB0d2lsaWdodFRlbXAsXG4gICAgICBoYWJpdGFiaWxpdHksXG4gICAgICBpY2VDb3ZlcmFnZSxcbiAgICB9O1xuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyLCBwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAocGF1c2VkIHx8IHRoaXMuZW5kZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGNsYW1wZWREdDtcbiAgICB0aGlzLndhcm5pbmdDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMud2FybmluZ0Nvb2xkb3duIC0gY2xhbXBlZER0KTtcblxuICAgIC8vIFVwZGF0ZSBzb2xhciBmbGFyZSBjeWNsZSAoZGVsYXkgZmxhcmVzIGR1cmluZyBlYXJseSB0dXRvcmlhbCBzdGVwcyAwLi4yIHNvIHBsYXllciBsZWFybnMgY2FsbWx5KVxuICAgIGNvbnN0IGFsbG93RmxhcmVzID0gdGhpcy50dXRvcmlhbEluZGV4IDwgMCB8fCB0aGlzLnR1dG9yaWFsSW5kZXggPj0gMztcbiAgICBpZiAoYWxsb3dGbGFyZXMpIHtcbiAgICAgIGlmICh0aGlzLmZsYXJlLmFjdGl2ZSkge1xuICAgICAgICB0aGlzLmZsYXJlLnJlbWFpbmluZyAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIGNsYW1wKHRoaXMuZmxhcmUucmVtYWluaW5nIC8gdGhpcy5mbGFyZS5kdXJhdGlvbiwgMCwgMSk7XG4gICAgICAgIC8vIFNtb290aCBiZWxsIGN1cnZlIGZsYXJlIHByb2ZpbGVcbiAgICAgICAgY29uc3QgZW52ZWxvcGUgPSBNYXRoLnNpbihwcm9ncmVzcyAqIE1hdGguUEkpO1xuICAgICAgICB0aGlzLmZsYXJlLmN1cnJlbnRJbnRlbnNpdHkgPSB0aGlzLmZsYXJlLnBlYWtJbnRlbnNpdHkgKiBNYXRoLnBvdyhlbnZlbG9wZSwgMC43NSk7XG4gICAgICAgIHRoaXMuZmxhcmUubWluSGFiRHVyaW5nRmxhcmUgPSBNYXRoLm1pbihcbiAgICAgICAgICB0aGlzLmZsYXJlLm1pbkhhYkR1cmluZ0ZsYXJlLFxuICAgICAgICAgIHRoaXMudGVsZW1ldHJ5LmhhYml0YWJpbGl0eSxcbiAgICAgICAgKTtcblxuICAgICAgICBpZiAodGhpcy5mbGFyZS5yZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZmxhcmUuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5mbGFyZS5jdXJyZW50SW50ZW5zaXR5ID0gMDtcbiAgICAgICAgICB0aGlzLmZsYXJlLnN1cnZpdmVkQ291bnQrKztcbiAgICAgICAgICB0aGlzLnNhdmUuZmxhcmVzU3Vydml2ZWQrKztcbiAgICAgICAgICBjb25zdCBbbWluSSwgbWF4SV0gPSB0aGlzLm1pc3Npb24uZmxhcmVJbnRlcnZhbDtcbiAgICAgICAgICB0aGlzLmZsYXJlLnRpbWVVbnRpbE5leHQgPSBsZXJwKG1pbkksIG1heEksIE1hdGgucmFuZG9tKCkpO1xuXG4gICAgICAgICAgaWYgKHRoaXMuZmxhcmUubWluSGFiRHVyaW5nRmxhcmUgPj0gNzApIHtcbiAgICAgICAgICAgIHRoaXMudW5sb2NrTWVkYWwoJ2ZsYXJlX2RlZmVuZGVyJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZsYXJlLnRpbWVVbnRpbE5leHQgLT0gY2xhbXBlZER0O1xuICAgICAgICB0aGlzLmZsYXJlLndhcm5pbmcgPSB0aGlzLmZsYXJlLnRpbWVVbnRpbE5leHQgPD0gMy4wO1xuICAgICAgICBpZiAodGhpcy5mbGFyZS50aW1lVW50aWxOZXh0IDw9IDApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJTb2xhckZsYXJlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mbGFyZS53YXJuaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmZsYXJlLmN1cnJlbnRJbnRlbnNpdHkgPSAwO1xuICAgIH1cblxuICAgIC8vIFNtb290aGx5IGFwcHJvYWNoIGNsaW1hdGUgZXF1aWxpYnJpdW1cbiAgICBjb25zdCB0YXJnZXRzID0gdGhpcy5jb21wdXRlVGFyZ2V0cyh0aGlzLmZsYXJlLmN1cnJlbnRJbnRlbnNpdHkpO1xuICAgIGNvbnN0IHJhdGUgPSAxIC0gTWF0aC5leHAoLWNsYW1wZWREdCAqIDIuNCk7XG5cbiAgICB0aGlzLnRlbGVtZXRyeS5zb2xhckZsdXggPSB0YXJnZXRzLnNvbGFyRmx1eDtcbiAgICB0aGlzLnRlbGVtZXRyeS5kYXlUZW1wID0gbGVycCh0aGlzLnRlbGVtZXRyeS5kYXlUZW1wLCB0YXJnZXRzLmRheVRlbXAsIHJhdGUpO1xuICAgIHRoaXMudGVsZW1ldHJ5Lm5pZ2h0VGVtcCA9IGxlcnAodGhpcy50ZWxlbWV0cnkubmlnaHRUZW1wLCB0YXJnZXRzLm5pZ2h0VGVtcCwgcmF0ZSk7XG4gICAgdGhpcy50ZWxlbWV0cnkudHdpbGlnaHRUZW1wID0gbGVycCh0aGlzLnRlbGVtZXRyeS50d2lsaWdodFRlbXAsIHRhcmdldHMudHdpbGlnaHRUZW1wLCByYXRlKTtcbiAgICB0aGlzLnRlbGVtZXRyeS5pY2VDb3ZlcmFnZSA9IGxlcnAodGhpcy50ZWxlbWV0cnkuaWNlQ292ZXJhZ2UsIHRhcmdldHMuaWNlQ292ZXJhZ2UsIHJhdGUpO1xuXG4gICAgLy8gQXRtb3NwaGVyaWMgc3RhYmlsaXR5IGR5bmFtaWNzIChGcmVlemUtb3V0IG9uIGNvbGQgbmlnaHQgc2lkZSBvciB0aGVybWFsIGVzY2FwZSBvbiBzY29yY2hpbmcgZGF5IHNpZGUpXG4gICAgbGV0IGF0bW9zRGVsdGEgPSAwO1xuICAgIGNvbnN0IGlzRnJlZXppbmdPdXQgPSB0aGlzLnRlbGVtZXRyeS5uaWdodFRlbXAgPCAtNjU7XG4gICAgY29uc3QgaXNSdW5hd2F5SGVhdCA9IHRoaXMudGVsZW1ldHJ5LmRheVRlbXAgPiA5NiB8fCB0aGlzLnRlbGVtZXRyeS50d2lsaWdodFRlbXAgPiA0NDtcblxuICAgIGlmIChpc0ZyZWV6aW5nT3V0KSB7XG4gICAgICBjb25zdCBzZXZlcml0eSA9IGNsYW1wKCgtNjUgLSB0aGlzLnRlbGVtZXRyeS5uaWdodFRlbXApIC8gMzUsIDAuMiwgMi4yKTtcbiAgICAgIGF0bW9zRGVsdGEgLT0gc2V2ZXJpdHkgKiA0LjI7XG4gICAgICAvLyBPbmx5IHRyaWdnZXIgZnJlZXplLW91dCBlZHVjYXRpb25hbCBwb3B1cCBhZnRlciB0dXRvcmlhbCBzdGVwIDBcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggIT09IDApIHtcbiAgICAgICAgdGhpcy5mcmVlemVDb25jZXB0VGltZXIgKz0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5mcmVlemVDb25jZXB0VGltZXIgPiAxLjggJiYgIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ2ZyZWV6ZV9vdXQnKSkge1xuICAgICAgICAgIHRoaXMuY2Iub25Db25jZXB0VHJpZ2dlcignZnJlZXplX291dCcpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZnJlZXplQ29uY2VwdFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5mcmVlemVDb25jZXB0VGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIGlmIChpc1J1bmF3YXlIZWF0KSB7XG4gICAgICBjb25zdCBzZXZlcml0eSA9IGNsYW1wKFxuICAgICAgICBNYXRoLm1heCgodGhpcy50ZWxlbWV0cnkuZGF5VGVtcCAtIDk2KSAvIDMwLCAodGhpcy50ZWxlbWV0cnkudHdpbGlnaHRUZW1wIC0gNDQpIC8gMjApLFxuICAgICAgICAwLjIsXG4gICAgICAgIDIuMixcbiAgICAgICk7XG4gICAgICBhdG1vc0RlbHRhIC09IHNldmVyaXR5ICogNC40O1xuICAgIH1cblxuICAgIGlmICghaXNGcmVlemluZ091dCAmJiAhaXNSdW5hd2F5SGVhdCkge1xuICAgICAgYXRtb3NEZWx0YSArPSAzLjI7IC8vIFN0ZWFkeSBhdG1vc3BoZXJpYyByZWNvdmVyeSB3aGVuIGJhbGFuY2VkXG4gICAgfVxuXG4gICAgLy8gUHJvdGVjdCBwbGF5ZXIgZnJvbSBkeWluZyBkdXJpbmcgdHV0b3JpYWwgc3RlcHMgMC4uMlxuICAgIGNvbnN0IG1pbkF0bW9zID0gdGhpcy50dXRvcmlhbEluZGV4ID49IDAgJiYgdGhpcy50dXRvcmlhbEluZGV4IDwgMyA/IDI4IDogMDtcbiAgICB0aGlzLnRlbGVtZXRyeS5hdG1vc3BoZXJlU3RhYmlsaXR5ID0gY2xhbXAoXG4gICAgICB0aGlzLnRlbGVtZXRyeS5hdG1vc3BoZXJlU3RhYmlsaXR5ICsgYXRtb3NEZWx0YSAqIGNsYW1wZWREdCxcbiAgICAgIG1pbkF0bW9zLFxuICAgICAgMTAwLFxuICAgICk7XG5cbiAgICAvLyBSZWNvbXB1dGUgc21vb3RoZWQgaGFiaXRhYmlsaXR5IHdpdGggdXBkYXRlZCBhdG1vc3BoZXJlIHN0YWJpbGl0eVxuICAgIGNvbnN0IGZyZXNoVGFyZ2V0cyA9IHRoaXMuY29tcHV0ZVRhcmdldHModGhpcy5mbGFyZS5jdXJyZW50SW50ZW5zaXR5KTtcbiAgICB0aGlzLnRlbGVtZXRyeS5oYWJpdGFiaWxpdHkgPSBsZXJwKFxuICAgICAgdGhpcy50ZWxlbWV0cnkuaGFiaXRhYmlsaXR5LFxuICAgICAgZnJlc2hUYXJnZXRzLmhhYml0YWJpbGl0eSxcbiAgICAgIHJhdGUsXG4gICAgKTtcblxuICAgIHRoaXMudGVsZW1ldHJ5LnRoZXJtYWxBbGVydCA9IHRoaXMudGVsZW1ldHJ5LmRheVRlbXAgPiA4NCB8fCB0aGlzLnRlbGVtZXRyeS50d2lsaWdodFRlbXAgPiAzNCB8fCB0aGlzLmZsYXJlLmFjdGl2ZTtcbiAgICB0aGlzLnRlbGVtZXRyeS5mcmVlemVBbGVydCA9IGlzRnJlZXppbmdPdXQgfHwgdGhpcy50ZWxlbWV0cnkudHdpbGlnaHRUZW1wIDwgMjtcbiAgICB0aGlzLnRlbGVtZXRyeS50aHJpdmluZyA9XG4gICAgICB0aGlzLnRlbGVtZXRyeS5oYWJpdGFiaWxpdHkgPj0gdGhpcy5taXNzaW9uLnRhcmdldEhhYml0YWJpbGl0eSAmJlxuICAgICAgIWlzRnJlZXppbmdPdXQgJiZcbiAgICAgICFpc1J1bmF3YXlIZWF0O1xuXG4gICAgaWYgKChpc0ZyZWV6aW5nT3V0IHx8IGlzUnVuYXdheUhlYXQpICYmIHRoaXMud2FybmluZ0Nvb2xkb3duIDw9IDAgJiYgdGhpcy50dXRvcmlhbEluZGV4ICE9PSAwKSB7XG4gICAgICB0aGlzLndhcm5pbmdDb29sZG93biA9IDQuNTtcbiAgICAgIHRoaXMuY2Iub25XYXJuaW5nUHVsc2UoKTtcbiAgICB9XG5cbiAgICAvLyBUcmFjayBsaWZldGltZSBiZXN0IGhhYml0YWJpbGl0eSAmIEdvbGRlbiBTdW5zZXQgSGFybW9ueSBtZWRhbFxuICAgIGlmICh0aGlzLnRlbGVtZXRyeS5oYWJpdGFiaWxpdHkgPiB0aGlzLnNhdmUuYmVzdEhhYml0YWJpbGl0eSkge1xuICAgICAgdGhpcy5zYXZlLmJlc3RIYWJpdGFiaWxpdHkgPSBNYXRoLnJvdW5kKHRoaXMudGVsZW1ldHJ5LmhhYml0YWJpbGl0eSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnRlbGVtZXRyeS5oYWJpdGFiaWxpdHkgPj0gOTUpIHtcbiAgICAgIHRoaXMudW5sb2NrTWVkYWwoJ2dvbGRlbl9iYWxhbmNlJyk7XG4gICAgfVxuXG4gICAgLy8gU3RhYmlsaXR5IHRhcmdldCB0aW1lclxuICAgIGlmICh0aGlzLnRlbGVtZXRyeS5oYWJpdGFiaWxpdHkgPj0gdGhpcy5taXNzaW9uLnRhcmdldEhhYml0YWJpbGl0eSkge1xuICAgICAgdGhpcy5zdGFiaWxpdHlUaW1lciA9IE1hdGgubWluKFxuICAgICAgICB0aGlzLm1pc3Npb24udGFyZ2V0RHVyYXRpb24sXG4gICAgICAgIHRoaXMuc3RhYmlsaXR5VGltZXIgKyBjbGFtcGVkRHQsXG4gICAgICApO1xuICAgICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKHRoaXMudGVsZW1ldHJ5LmhhYml0YWJpbGl0eSAqIGNsYW1wZWREdCAqIDEuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdlbnRsZSBkZWNheSBzbyBicmllZiBzb2xhciBmbGFyZXMgZmVlbCB0ZW5zZSB3aXRob3V0IGVyYXNpbmcgYWxsIHByb2dyZXNzXG4gICAgICB0aGlzLnN0YWJpbGl0eVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHlUaW1lciAtIGNsYW1wZWREdCAqIDAuMzUpO1xuICAgIH1cblxuICAgIC8vIFZpY3RvcnkgY2hlY2tcbiAgICBpZiAodGhpcy5zdGFiaWxpdHlUaW1lciA+PSB0aGlzLm1pc3Npb24udGFyZ2V0RHVyYXRpb24pIHtcbiAgICAgIHRoaXMuZW5kZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDAwO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA+PSAwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IC0xO1xuICAgICAgICB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmNiLm9uVHV0b3JpYWxDaGFuZ2VkKCk7XG4gICAgICB9XG4gICAgICBjb25zdCBuZXdNZWRhbHM6IHN0cmluZ1tdID0gW107XG4gICAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5pbmNsdWRlcyh0aGlzLm1pc3Npb24uaWQpKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5wdXNoKHRoaXMubWlzc2lvbi5pZCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZExvZ3MuaW5jbHVkZXModGhpcy5taXNzaW9uLmxvZ0lkKSkge1xuICAgICAgICB0aGlzLnNhdmUudW5sb2NrZWRMb2dzLnB1c2godGhpcy5taXNzaW9uLmxvZ0lkKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVubG9ja01lZGFsKHRoaXMubWlzc2lvbi5tZWRhbElkKSkge1xuICAgICAgICBuZXdNZWRhbHMucHVzaCh0aGlzLm1pc3Npb24ubWVkYWxJZCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zYXZlLnVubG9ja2VkTG9ncy5sZW5ndGggPj0gMyAmJiB0aGlzLnVubG9ja01lZGFsKCdkZWVwX3NwYWNlX3NjaG9sYXInKSkge1xuICAgICAgICBuZXdNZWRhbHMucHVzaCgnZGVlcF9zcGFjZV9zY2hvbGFyJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmNiLm9uT3V0Y29tZSh7XG4gICAgICAgIHR5cGU6ICd2aWN0b3J5JyxcbiAgICAgICAgbWlzc2lvbklkOiB0aGlzLm1pc3Npb24uaWQsXG4gICAgICAgIG5ld01lZGFscyxcbiAgICAgICAgdW5sb2NrZWRMb2dJZDogdGhpcy5taXNzaW9uLmxvZ0lkLFxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQXRtb3NwaGVyaWMgY29sbGFwc2UgY2hlY2tcbiAgICBpZiAodGhpcy50ZWxlbWV0cnkuYXRtb3NwaGVyZVN0YWJpbGl0eSA8PSAwKSB7XG4gICAgICB0aGlzLmVuZGVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGZyb3plID0gdGhpcy50ZWxlbWV0cnkubmlnaHRUZW1wIDwgLTY1O1xuICAgICAgdGhpcy5jYi5vbk91dGNvbWUoe1xuICAgICAgICB0eXBlOiAnY29sbGFwc2UnLFxuICAgICAgICBtaXNzaW9uSWQ6IHRoaXMubWlzc2lvbi5pZCxcbiAgICAgICAgcmVhc29uOiBmcm96ZVxuICAgICAgICAgID8gJ0F0bW9zcGhlcmljIEZyZWV6ZS1PdXQhIFRoZSBmcm96ZW4gbmlnaHQgc2lkZSBkcm9wcGVkIGJlbG93IC02NVx1MDBCMEMgZm9yIHRvbyBsb25nLCBjYXVzaW5nIGF0bW9zcGhlcmljIGdhc2VzIHRvIGZyZWV6ZSBpbnRvIGdsYWNpZXJzLidcbiAgICAgICAgICA6ICdUaGVybWFsIFJ1bmF3YXkgQ29sbGFwc2UhIEludGVuc2UgaGVhdCBvdmVyd2hlbG1lZCB0aGUgZGF5IHNpZGUgYW5kIGJvaWxlZCB0aGUgdHdpbGlnaHQgcmluZy4nLFxuICAgICAgICBhZHZpY2U6IGZyb3plXG4gICAgICAgICAgPyAnTmV4dCBhdHRlbXB0OiBJbmNyZWFzZSBPY2VhbiBIZWF0IEN1cnJlbnRzIHRvIGNhcnJ5IHdhcm0gd2F0ZXIgaW50byB0aGUgZGFyayBoZW1pc3BoZXJlLCBhbmQga2VlcCBHcmVlbmhvdXNlIEJhbGFuY2Ugc3VwcG9ydGl2ZS4nXG4gICAgICAgICAgOiAnTmV4dCBhdHRlbXB0OiBSYWlzZSBDbG91ZCBBbGJlZG8gdG8gcmVmbGVjdCBleGNlc3MgcmVkLWR3YXJmIHJhZGlhdGlvblx1MjAxNGVzcGVjaWFsbHkgZHVyaW5nIFNvbGFyIEZsYXJlcyEnLFxuICAgICAgICBuZXdNZWRhbHM6IFtdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tNZWRhbChtZWRhbElkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zYXZlLnVubG9ja2VkTWVkYWxzLmluY2x1ZGVzKG1lZGFsSWQpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zYXZlLnVubG9ja2VkTWVkYWxzLnB1c2gobWVkYWxJZCk7XG4gICAgdGhpcy5jYi5vbk1lZGFsVW5sb2NrZWQobWVkYWxJZCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDT05DRVBUX1BPUFVQUyxcbiAgRElTQ09WRVJZX0xPR1MsXG4gIE1FREFMUyxcbiAgTUlTU0lPTlMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuL2NvbnRlbnQnO1xuaW1wb3J0IHsgQ2xpbWF0ZVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQ2xpbWF0ZUNvbnRyb2xzLCBTYXZlUHJvZ3Jlc3MsIFNpbU91dGNvbWUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVaUhhbmRsZXJzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25TbGlkZXJDaGFuZ2U6IChwYXJ0aWFsOiBQYXJ0aWFsPENsaW1hdGVDb250cm9scz4sIG5vcm06IG51bWJlcikgPT4gdm9pZDtcbiAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25Db25jZXB0RGlzbWlzczogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RNaXNzaW9uOiAobWlzc2lvbklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uUmV0cnlNaXNzaW9uOiAoKSA9PiB2b2lkO1xuICBvbkxvZ3NPcGVuOiAob3BlbjogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25CdXR0b25DbGljazogKCkgPT4gdm9pZDtcbn1cblxudHlwZSBBcmNoaXZlVGFiID0gJ3dvcmxkcycgfCAnbWVkYWxzJyB8ICdsb2dzJyB8ICdnbG9zc2FyeSc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkTWlzc2lvbk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24tbmFtZScpITtcbiAgcHJpdmF0ZSBodWRNaXNzaW9uQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24tYmFkZ2UnKSE7XG4gIHByaXZhdGUgaHVkU3RhYmlsaXR5VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhYmlsaXR5LXRleHQnKSE7XG4gIHByaXZhdGUgaHVkU3RhYmlsaXR5RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhYmlsaXR5LWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkTWVkYWxDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWVkYWwtY291bnQnKSE7XG5cbiAgcHJpdmF0ZSBidG5Mb2dzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb2dzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZXZlbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYmFubmVyJykhO1xuICBwcml2YXRlIGV2ZW50QmFubmVyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1iYW5uZXItdGV4dCcpITtcblxuICBwcml2YXRlIHZhbEhhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaGFiaXRhYmlsaXR5JykhO1xuICBwcml2YXRlIGJhckhhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItaGFiaXRhYmlsaXR5JykhO1xuICBwcml2YXRlIHZhbFR3aWxpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10d2lsaWdodC10ZW1wJykhO1xuICBwcml2YXRlIGJhclR3aWxpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci10d2lsaWdodC10ZW1wJykhO1xuICBwcml2YXRlIHZhbERheU5pZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kYXktbmlnaHQnKSE7XG4gIHByaXZhdGUgYmFyRGF5TmlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWRheS1uaWdodCcpITtcbiAgcHJpdmF0ZSB2YWxBdG1vcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYXRtb3MnKSE7XG4gIHByaXZhdGUgYmFyQXRtb3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWF0bW9zJykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNhcmQnKSE7XG4gIHByaXZhdGUgdHV0U3RlcExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWxhYmVsJykhO1xuICBwcml2YXRlIHR1dFN0ZXBCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWJvZHknKSE7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNhcmRPY2VhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLW9jZWFuJykhO1xuICBwcml2YXRlIGNhcmRDbG91ZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1jbG91ZHMnKSE7XG4gIHByaXZhdGUgY2FyZEdyZWVuaG91c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1ncmVlbmhvdXNlJykhO1xuXG4gIHByaXZhdGUgc2xpZGVyT2NlYW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLW9jZWFuJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJDbG91ZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWNsb3VkcycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyR3JlZW5ob3VzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItZ3JlZW5ob3VzZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgb3V0T2NlYW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0LW9jZWFuJykhO1xuICBwcml2YXRlIG91dENsb3VkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdXQtY2xvdWRzJykhO1xuICBwcml2YXRlIG91dEdyZWVuaG91c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0LWdyZWVuaG91c2UnKSE7XG4gIHByaXZhdGUgaGludEdyZWVuaG91c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1ncmVlbmhvdXNlJykhO1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWtpY2tlcicpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFZvY2FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdm9jYWInKSE7XG4gIHByaXZhdGUgY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBidG5Db25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG91dGNvbWVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdXRjb21lLW1vZGFsJykhO1xuICBwcml2YXRlIG91dGNvbWVLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0Y29tZS1raWNrZXInKSE7XG4gIHByaXZhdGUgb3V0Y29tZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ291dGNvbWUtdGl0bGUnKSE7XG4gIHByaXZhdGUgb3V0Y29tZU1lZGFsQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ291dGNvbWUtbWVkYWwtYm94JykhO1xuICBwcml2YXRlIG91dGNvbWVNZWRhbEljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0Y29tZS1tZWRhbC1pY29uJykhO1xuICBwcml2YXRlIG91dGNvbWVNZWRhbE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0Y29tZS1tZWRhbC1uYW1lJykhO1xuICBwcml2YXRlIG91dGNvbWVNZWRhbERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0Y29tZS1tZWRhbC1kZXNjJykhO1xuICBwcml2YXRlIG91dGNvbWVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ291dGNvbWUtYm9keScpITtcbiAgcHJpdmF0ZSBvdXRjb21lU2NpZW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdXRjb21lLXNjaWVuY2UnKSE7XG4gIHByaXZhdGUgYnRuT3V0Y29tZVNlY29uZGFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3V0Y29tZS1zZWNvbmRhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5PdXRjb21lUHJpbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3V0Y29tZS1wcmltYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsb2dzTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9ncy1tb2RhbCcpITtcbiAgcHJpdmF0ZSBsb2dzQ29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2dzLWNvbnRlbnQnKSE7XG4gIHByaXZhdGUgYnRuTG9nc0Nsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb2dzLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGFiQnRuczogUmVjb3JkPEFyY2hpdmVUYWIsIEhUTUxCdXR0b25FbGVtZW50PiA9IHtcbiAgICB3b3JsZHM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItd29ybGRzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgbWVkYWxzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLW1lZGFscycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGxvZ3M6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItbG9ncycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGdsb3NzYXJ5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gIH07XG5cbiAgcHJpdmF0ZSBhY3RpdmVUYWI6IEFyY2hpdmVUYWIgPSAnd29ybGRzJztcbiAgcHJpdmF0ZSBoYW5kbGVyczogVWlIYW5kbGVycztcbiAgcHJpdmF0ZSBjdXJyZW50T3V0Y29tZTogU2ltT3V0Y29tZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RTaW06IENsaW1hdGVTaW11bGF0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNhdmU6IFNhdmVQcm9ncmVzcyB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGhhbmRsZXJzOiBVaUhhbmRsZXJzKSB7XG4gICAgdGhpcy5oYW5kbGVycyA9IGhhbmRsZXJzO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy5idG5UaXRsZU11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMuc2xpZGVyT2NlYW4uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodGhpcy5zbGlkZXJPY2Vhbi52YWx1ZSk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU2xpZGVyQ2hhbmdlKHsgb2NlYW5DdXJyZW50czogdmFsIH0sIHZhbCAvIDEwMCk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJDbG91ZHMuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodGhpcy5zbGlkZXJDbG91ZHMudmFsdWUpO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblNsaWRlckNoYW5nZSh7IGNsb3VkQWxiZWRvOiB2YWwgfSwgdmFsIC8gMTAwKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckdyZWVuaG91c2UuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodGhpcy5zbGlkZXJHcmVlbmhvdXNlLnZhbHVlKTtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25TbGlkZXJDaGFuZ2UoeyBncmVlbmhvdXNlOiB2YWwgfSwgdmFsIC8gMTAwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25CdXR0b25DbGljaygpO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblR1dG9yaWFsTmV4dCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25CdXR0b25DbGljaygpO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblRvZ2dsZVBhdXNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMuYnRuTG9ncy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25CdXR0b25DbGljaygpO1xuICAgICAgdGhpcy5vcGVuQXJjaGl2ZSgnd29ybGRzJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkxvZ3NDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25CdXR0b25DbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUFyY2hpdmUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29uY2VwdE9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vbkJ1dHRvbkNsaWNrKCk7XG4gICAgICB0aGlzLmhpZGVDb25jZXB0UG9wdXAoKTtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25Db25jZXB0RGlzbWlzcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5PdXRjb21lUHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25CdXR0b25DbGljaygpO1xuICAgICAgY29uc3Qgb3V0ID0gdGhpcy5jdXJyZW50T3V0Y29tZTtcbiAgICAgIHRoaXMuaGlkZU91dGNvbWVNb2RhbCgpO1xuICAgICAgaWYgKG91dD8udHlwZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIGNvbnN0IGN1cklkeCA9IE1JU1NJT05TLmZpbmRJbmRleCgobSkgPT4gbS5pZCA9PT0gb3V0Lm1pc3Npb25JZCk7XG4gICAgICAgIGNvbnN0IG5leHRNaXNzaW9uID0gTUlTU0lPTlNbKGN1cklkeCArIDEpICUgTUlTU0lPTlMubGVuZ3RoXTtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblNlbGVjdE1pc3Npb24obmV4dE1pc3Npb24uaWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblJldHJ5TWlzc2lvbigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5PdXRjb21lU2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vbkJ1dHRvbkNsaWNrKCk7XG4gICAgICB0aGlzLmhpZGVPdXRjb21lTW9kYWwoKTtcbiAgICAgIHRoaXMub3BlbkFyY2hpdmUoJ2xvZ3MnKTtcbiAgICB9KTtcblxuICAgIChPYmplY3Qua2V5cyh0aGlzLnRhYkJ0bnMpIGFzIEFyY2hpdmVUYWJbXSkuZm9yRWFjaCgodGFiKSA9PiB7XG4gICAgICB0aGlzLnRhYkJ0bnNbdGFiXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vbkJ1dHRvbkNsaWNrKCk7XG4gICAgICAgIHRoaXMuYWN0aXZlVGFiID0gdGFiO1xuICAgICAgICB0aGlzLnJlbmRlckFyY2hpdmVDb250ZW50KCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHNldFNjcmVlbihzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycpOiB2b2lkIHtcbiAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHNldE11dGVkTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blRpdGxlTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0F1ZGlvOiBPZmYnIDogJ0F1ZGlvOiBPbic7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHNldFBhdXNlZExhYmVsKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuUGF1c2UudGV4dENvbnRlbnQgPSBwYXVzZWQgPyAnUmVzdW1lJyA6ICdQYXVzZSc7XG4gIH1cblxuICBzeW5jTWlzc2lvbkNvbnRyb2xzKHNpbTogQ2xpbWF0ZVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLmh1ZE1pc3Npb25OYW1lLnRleHRDb250ZW50ID0gc2ltLm1pc3Npb24ubmFtZTtcbiAgICB0aGlzLmh1ZE1pc3Npb25CYWRnZS50ZXh0Q29udGVudCA9IGBNSVNTSU9OICR7c2ltLm1pc3Npb24uaW5kZXggKyAxfS8ke01JU1NJT05TLmxlbmd0aH1gO1xuXG4gICAgdGhpcy5zbGlkZXJPY2Vhbi52YWx1ZSA9IFN0cmluZyhzaW0uY29udHJvbHMub2NlYW5DdXJyZW50cyk7XG4gICAgdGhpcy5zbGlkZXJDbG91ZHMudmFsdWUgPSBTdHJpbmcoc2ltLmNvbnRyb2xzLmNsb3VkQWxiZWRvKTtcbiAgICB0aGlzLnNsaWRlckdyZWVuaG91c2UudmFsdWUgPSBTdHJpbmcoc2ltLmNvbnRyb2xzLmdyZWVuaG91c2UpO1xuXG4gICAgdGhpcy5vdXRPY2Vhbi50ZXh0Q29udGVudCA9IGAke3NpbS5jb250cm9scy5vY2VhbkN1cnJlbnRzfSVgO1xuICAgIHRoaXMub3V0Q2xvdWRzLnRleHRDb250ZW50ID0gYCR7c2ltLmNvbnRyb2xzLmNsb3VkQWxiZWRvfSVgO1xuXG4gICAgaWYgKHNpbS5taXNzaW9uLmdyZWVuaG91c2VVbmxvY2tlZCkge1xuICAgICAgdGhpcy5jYXJkR3JlZW5ob3VzZS5jbGFzc0xpc3QucmVtb3ZlKCdsb2NrZWQnKTtcbiAgICAgIHRoaXMuc2xpZGVyR3JlZW5ob3VzZS5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5vdXRHcmVlbmhvdXNlLnRleHRDb250ZW50ID0gYCR7c2ltLmNvbnRyb2xzLmdyZWVuaG91c2V9JWA7XG4gICAgICB0aGlzLmhpbnRHcmVlbmhvdXNlLnRleHRDb250ZW50ID0gJ1RyYXBzIHR3aWxpZ2h0IHdhcm10aDsgdG9vIGhpZ2ggY2F1c2VzIHJ1bmF3YXkgaGVhdC4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhcmRHcmVlbmhvdXNlLmNsYXNzTGlzdC5hZGQoJ2xvY2tlZCcpO1xuICAgICAgdGhpcy5zbGlkZXJHcmVlbmhvdXNlLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMub3V0R3JlZW5ob3VzZS50ZXh0Q29udGVudCA9IGBBdXRvICgke3NpbS5jb250cm9scy5ncmVlbmhvdXNlfSUpYDtcbiAgICAgIHRoaXMuaGludEdyZWVuaG91c2UudGV4dENvbnRlbnQgPSAnVW5sb2NrcyBpbiBNaXNzaW9uIDIgdG8gYmFsYW5jZSBhdG1vc3BoZXJpYyB3YXJtdGguJztcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNUdXRvcmlhbChzaW0pO1xuICB9XG5cbiAgc3luY1R1dG9yaWFsKHNpbTogQ2xpbWF0ZVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLmNhcmRPY2Vhbi5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQnKTtcbiAgICB0aGlzLmNhcmRDbG91ZHMuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0Jyk7XG4gICAgdGhpcy5jYXJkR3JlZW5ob3VzZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQnKTtcblxuICAgIGlmIChzaW0udHV0b3JpYWxJbmRleCA8IDAgfHwgc2ltLnR1dG9yaWFsSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc2ltLnR1dG9yaWFsSW5kZXhdO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0U3RlcExhYmVsLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLnR1dFN0ZXBCb2R5LmlubmVySFRNTCA9IHN0ZXAuYm9keTtcblxuICAgIGlmIChzdGVwLmhpZ2hsaWdodENvbnRyb2wgPT09ICdvY2VhbicpIHRoaXMuY2FyZE9jZWFuLmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodCcpO1xuICAgIGlmIChzdGVwLmhpZ2hsaWdodENvbnRyb2wgPT09ICdjbG91ZHMnKSB0aGlzLmNhcmRDbG91ZHMuY2xhc3NMaXN0LmFkZCgnaGlnaGxpZ2h0Jyk7XG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0Q29udHJvbCA9PT0gJ2dyZWVuaG91c2UnKSB0aGlzLmNhcmRHcmVlbmhvdXNlLmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodCcpO1xuXG4gICAgaWYgKHN0ZXAucmVxdWlyZXNBY3Rpb24gPT09ICdvY2VhbicpIHtcbiAgICAgIHRoaXMuYnRuVHV0TmV4dC50ZXh0Q29udGVudCA9ICdTa2lwJztcbiAgICB9IGVsc2UgaWYgKHN0ZXAucmVxdWlyZXNBY3Rpb24gPT09ICdjbG91ZHMnKSB7XG4gICAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPSAnU2tpcCc7XG4gICAgfSBlbHNlIGlmIChzdGVwLnJlcXVpcmVzQWN0aW9uID09PSAnc3RhYmlsaXplJykge1xuICAgICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gJ0hpZGUgVGlwJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gJ05leHQnO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZUhVRChzaW06IENsaW1hdGVTaW11bGF0aW9uLCBzYXZlOiBTYXZlUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTaW0gPSBzaW07XG4gICAgdGhpcy5sYXN0U2F2ZSA9IHNhdmU7XG4gICAgY29uc3QgdCA9IHNpbS50ZWxlbWV0cnk7XG5cbiAgICAvLyBTdGFiaWxpdHkgcHJvZ3Jlc3MgYmFyXG4gICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCAoc2ltLnN0YWJpbGl0eVRpbWVyIC8gc2ltLm1pc3Npb24udGFyZ2V0RHVyYXRpb24pICogMTAwKTtcbiAgICB0aGlzLmh1ZFN0YWJpbGl0eVRleHQudGV4dENvbnRlbnQgPSBgJHtzaW0uc3RhYmlsaXR5VGltZXIudG9GaXhlZCgxKX1zIC8gJHtzaW0ubWlzc2lvbi50YXJnZXREdXJhdGlvbn1zIChcdTIyNjUke3NpbS5taXNzaW9uLnRhcmdldEhhYml0YWJpbGl0eX0lKWA7XG4gICAgdGhpcy5odWRTdGFiaWxpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5odWRNZWRhbENvdW50LnRleHRDb250ZW50ID0gYCR7c2F2ZS51bmxvY2tlZE1lZGFscy5sZW5ndGh9LyR7TUVEQUxTLmxlbmd0aH1gO1xuXG4gICAgLy8gU2xpZGVycyBvdXRwdXQgdGV4dFxuICAgIHRoaXMub3V0T2NlYW4udGV4dENvbnRlbnQgPSBgJHtzaW0uY29udHJvbHMub2NlYW5DdXJyZW50c30lYDtcbiAgICB0aGlzLm91dENsb3Vkcy50ZXh0Q29udGVudCA9IGAke3NpbS5jb250cm9scy5jbG91ZEFsYmVkb30lYDtcbiAgICB0aGlzLm91dEdyZWVuaG91c2UudGV4dENvbnRlbnQgPSBzaW0ubWlzc2lvbi5ncmVlbmhvdXNlVW5sb2NrZWRcbiAgICAgID8gYCR7c2ltLmNvbnRyb2xzLmdyZWVuaG91c2V9JWBcbiAgICAgIDogYEF1dG8gKCR7c2ltLmNvbnRyb2xzLmdyZWVuaG91c2V9JSlgO1xuXG4gICAgLy8gVGVsZW1ldHJ5IGdhdWdlc1xuICAgIGNvbnN0IGhhYiA9IE1hdGgucm91bmQodC5oYWJpdGFiaWxpdHkpO1xuICAgIHRoaXMudmFsSGFiLnRleHRDb250ZW50ID0gYCR7aGFifSVgO1xuICAgIHRoaXMuYmFySGFiLnN0eWxlLndpZHRoID0gYCR7aGFifSVgO1xuICAgIHRoaXMuYmFySGFiLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgaGFiID49IHNpbS5taXNzaW9uLnRhcmdldEhhYml0YWJpbGl0eVxuICAgICAgICA/ICcjM2VlMDljJ1xuICAgICAgICA6IGhhYiA+PSA0OFxuICAgICAgICA/ICcjZjdiZTU5J1xuICAgICAgICA6ICcjZmY1YzVjJztcblxuICAgIGNvbnN0IHR3ID0gTWF0aC5yb3VuZCh0LnR3aWxpZ2h0VGVtcCk7XG4gICAgdGhpcy52YWxUd2lsaWdodC50ZXh0Q29udGVudCA9IGAke3R3fVx1MDBCMENgO1xuICAgIGNvbnN0IHR3Tm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKCh0dyArIDMwKSAvIDg1KSAqIDEwMCkpO1xuICAgIHRoaXMuYmFyVHdpbGlnaHQuc3R5bGUud2lkdGggPSBgJHt0d05vcm19JWA7XG4gICAgdGhpcy5iYXJUd2lsaWdodC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHR3ID49IDEwICYmIHR3IDw9IDI2ID8gJyMzZWUwOWMnIDogdHcgPiAyNiA/ICcjZmY3YzQzJyA6ICcjNzNjNmZmJztcblxuICAgIHRoaXMudmFsRGF5TmlnaHQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHQuZGF5VGVtcCl9XHUwMEIwIC8gJHtNYXRoLnJvdW5kKHQubmlnaHRUZW1wKX1cdTAwQjBgO1xuICAgIGNvbnN0IGRheU5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICgodC5kYXlUZW1wICsgMjApIC8gMTQwKSAqIDEwMCkpO1xuICAgIHRoaXMuYmFyRGF5TmlnaHQuc3R5bGUud2lkdGggPSBgJHtkYXlOb3JtfSVgO1xuICAgIHRoaXMuYmFyRGF5TmlnaHQuc3R5bGUuYmFja2dyb3VuZCA9IHQuZGF5VGVtcCA+IDg0ID8gJyNmZjRmNWUnIDogJyNmN2JlNTknO1xuXG4gICAgY29uc3QgYXRtID0gTWF0aC5yb3VuZCh0LmF0bW9zcGhlcmVTdGFiaWxpdHkpO1xuICAgIHRoaXMudmFsQXRtb3MudGV4dENvbnRlbnQgPSBgJHthdG19JWA7XG4gICAgdGhpcy5iYXJBdG1vcy5zdHlsZS53aWR0aCA9IGAke2F0bX0lYDtcbiAgICB0aGlzLmJhckF0bW9zLnN0eWxlLmJhY2tncm91bmQgPSBhdG0gPCA0MCA/ICcjZmY1YzVjJyA6ICcjNWNkNmYwJztcblxuICAgIC8vIENvbnRleHR1YWwgYWxlcnQgYmFubmVyXG4gICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nLCAnZnJlZXplJywgJ3Rocml2aW5nJyk7XG4gICAgaWYgKHNpbS5mbGFyZS5hY3RpdmUpIHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gYFNPTEFSIEZMQVJFIEFDVElWRSAoJHtzaW0uZmxhcmUucmVtYWluaW5nLnRvRml4ZWQoMSl9cykgXHUyMDE0IFJhaXNlIENsb3VkIEFsYmVkbyFgO1xuICAgIH0gZWxzZSBpZiAoc2ltLmZsYXJlLndhcm5pbmcpIHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gYFJlZCBEd2FyZiBGbGFyZSBJbmNvbWluZyBpbiAke01hdGguY2VpbChzaW0uZmxhcmUudGltZVVudGlsTmV4dCl9cyFgO1xuICAgIH0gZWxzZSBpZiAodC5mcmVlemVBbGVydCkge1xuICAgICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QuYWRkKCdmcmVlemUnKTtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gJ0FUTU9TUEhFUklDIEZSRUVaRS1PVVQgUklTSyBcdTIwMTQgQm9vc3QgT2NlYW4gSGVhdCBDdXJyZW50cyEnO1xuICAgIH0gZWxzZSBpZiAodC50aGVybWFsQWxlcnQpIHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gJ1RIRVJNQUwgQUxFUlQgXHUyMDE0IFN1YnN0ZWxsYXIgRGF5IFNpZGUgT3ZlcmhlYXRpbmchJztcbiAgICB9IGVsc2UgaWYgKHQudGhyaXZpbmcpIHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgndGhyaXZpbmcnKTtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gJ1RXSUxJR0hUIFJJTkcgVEhSSVZJTkcgXHUyMDE0IEhvbGQgU3RlYWR5IHRvIExvY2sgQ2xpbWF0ZSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHNob3dDb25jZXB0UG9wdXAoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBkYXRhID0gQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWRhdGEpIHJldHVybjtcbiAgICB0aGlzLmNvbmNlcHRLaWNrZXIudGV4dENvbnRlbnQgPSBkYXRhLmtpY2tlcjtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGRhdGEudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGRhdGEuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRWb2NhYi5pbm5lckhUTUwgPSBkYXRhLnZvY2FiO1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZC5pbm5lckhUTUwgPSBkYXRhLnJlYWxXb3JsZDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVDb25jZXB0UG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBpc0FueU1vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm91dGNvbWVNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5sb2dzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBkaXNtaXNzQWN0aXZlTW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmhpZGVDb25jZXB0UG9wdXAoKTtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25Db25jZXB0RGlzbWlzcygpO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMubG9nc01vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuY2xvc2VBcmNoaXZlKCk7XG4gICAgfVxuICB9XG5cbiAgc2hvd091dGNvbWVNb2RhbChvdXRjb21lOiBTaW1PdXRjb21lKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50T3V0Y29tZSA9IG91dGNvbWU7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TLmZpbmQoKG0pID0+IG0uaWQgPT09IG91dGNvbWUubWlzc2lvbklkKSA/PyBNSVNTSU9OU1swXTtcblxuICAgIGlmIChvdXRjb21lLnR5cGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5vdXRjb21lS2lja2VyLnRleHRDb250ZW50ID0gJ0NMSU1BVEUgQ0FMSUJSQVRJT04gQ09NUExFVEUnO1xuICAgICAgdGhpcy5vdXRjb21lVGl0bGUudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLm5hbWV9IFN0YWJpbGl6ZWQhYDtcbiAgICAgIHRoaXMub3V0Y29tZUJvZHkudGV4dENvbnRlbnQgPSBtaXNzaW9uLmRlYnJpZWZTdW1tYXJ5O1xuICAgICAgdGhpcy5vdXRjb21lU2NpZW5jZS50ZXh0Q29udGVudCA9IG1pc3Npb24uZGVicmllZlNjaWVuY2U7XG5cbiAgICAgIGNvbnN0IG1lZGFsID0gTUVEQUxTLmZpbmQoKG0pID0+IG0uaWQgPT09IG1pc3Npb24ubWVkYWxJZCk7XG4gICAgICBpZiAobWVkYWwpIHtcbiAgICAgICAgdGhpcy5vdXRjb21lTWVkYWxCb3guY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMub3V0Y29tZU1lZGFsSWNvbi50ZXh0Q29udGVudCA9IG1lZGFsLmljb247XG4gICAgICAgIHRoaXMub3V0Y29tZU1lZGFsTmFtZS50ZXh0Q29udGVudCA9IGBNZWRhbCBFYXJuZWQ6ICR7bWVkYWwubmFtZX1gO1xuICAgICAgICB0aGlzLm91dGNvbWVNZWRhbERlc2MudGV4dENvbnRlbnQgPSBgJHttZWRhbC5kZXNjcmlwdGlvbn0gKyBEaXNjb3ZlcnkgTG9nIHVubG9ja2VkIWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm91dGNvbWVNZWRhbEJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaXNMYXN0ID0gbWlzc2lvbi5pbmRleCA+PSBNSVNTSU9OUy5sZW5ndGggLSAxO1xuICAgICAgdGhpcy5idG5PdXRjb21lUHJpbWFyeS50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdSZXBsYXkgQXVyZWxpYS1iJyA6IGBOZXh0OiAke01JU1NJT05TW21pc3Npb24uaW5kZXggKyAxXS5uYW1lfWA7XG4gICAgICB0aGlzLmJ0bk91dGNvbWVTZWNvbmRhcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0bk91dGNvbWVTZWNvbmRhcnkudGV4dENvbnRlbnQgPSAnRGlzY292ZXJ5IExvZyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3V0Y29tZUtpY2tlci50ZXh0Q29udGVudCA9ICdDTElNQVRFIENPTExBUFNFIERJQUdOT1NUSUMnO1xuICAgICAgdGhpcy5vdXRjb21lVGl0bGUudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLm5hbWV9IExvc3QgQmFsYW5jZWA7XG4gICAgICB0aGlzLm91dGNvbWVNZWRhbEJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub3V0Y29tZUJvZHkudGV4dENvbnRlbnQgPSBvdXRjb21lLnJlYXNvbiA/PyAnVGhlIHBsYW5ldFx1MjAxOXMgYXRtb3NwaGVyZSBjb2xsYXBzZWQuJztcbiAgICAgIHRoaXMub3V0Y29tZVNjaWVuY2UudGV4dENvbnRlbnQgPSBvdXRjb21lLmFkdmljZSA/PyAnQWRqdXN0IG9jZWFuIGN1cnJlbnRzIGFuZCBjbG91ZHMgdG8gcmVzdG9yZSBiYWxhbmNlLic7XG4gICAgICB0aGlzLmJ0bk91dGNvbWVQcmltYXJ5LnRleHRDb250ZW50ID0gJ1JldHJ5IENhbGlicmF0aW9uJztcbiAgICAgIHRoaXMuYnRuT3V0Y29tZVNlY29uZGFyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLm91dGNvbWVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVPdXRjb21lTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5vdXRjb21lTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBvcGVuQXJjaGl2ZSh0YWI6IEFyY2hpdmVUYWIgPSAnd29ybGRzJyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVGFiID0gdGFiO1xuICAgIHRoaXMubG9nc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGxlcnMub25Mb2dzT3Blbih0cnVlKTtcbiAgICB0aGlzLnJlbmRlckFyY2hpdmVDb250ZW50KCk7XG4gIH1cblxuICBjbG9zZUFyY2hpdmUoKTogdm9pZCB7XG4gICAgdGhpcy5sb2dzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oYW5kbGVycy5vbkxvZ3NPcGVuKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXJjaGl2ZUNvbnRlbnQoKTogdm9pZCB7XG4gICAgKE9iamVjdC5rZXlzKHRoaXMudGFiQnRucykgYXMgQXJjaGl2ZVRhYltdKS5mb3JFYWNoKCh0KSA9PiB7XG4gICAgICB0aGlzLnRhYkJ0bnNbdF0uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdCA9PT0gdGhpcy5hY3RpdmVUYWIpO1xuICAgIH0pO1xuXG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMubGFzdFNhdmU7XG4gICAgY29uc3Qgc2ltID0gdGhpcy5sYXN0U2ltO1xuICAgIGlmICghc2F2ZSB8fCAhc2ltKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUYWIgPT09ICd3b3JsZHMnKSB7XG4gICAgICBjb25zdCBjYXJkcyA9IE1JU1NJT05TLm1hcCgobSkgPT4ge1xuICAgICAgICBjb25zdCBkb25lID0gc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5pbmNsdWRlcyhtLmlkKTtcbiAgICAgICAgY29uc3QgYWN0aXZlID0gc2ltLm1pc3Npb24uaWQgPT09IG0uaWQ7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtaXNzaW9uLWNoaXAgJHthY3RpdmUgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtbWlzc2lvbj1cIiR7bS5pZH1cIj5cbiAgICAgICAgICAgIDxzdHJvbmc+JHttLm5hbWV9ICR7ZG9uZSA/ICdcdTI3MTMnIDogJyd9PC9zdHJvbmc+XG4gICAgICAgICAgICA8c21hbGw+JHttLnN1YnRpdGxlfTwvc21hbGw+XG4gICAgICAgICAgICA8c21hbGwgc3R5bGU9XCJjb2xvcjojNWNkNmYwO1wiPlRhcmdldDogXHUyMjY1JHttLnRhcmdldEhhYml0YWJpbGl0eX0lIGZvciAke20udGFyZ2V0RHVyYXRpb259czwvc21hbGw+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIGA7XG4gICAgICB9KS5qb2luKCcnKTtcbiAgICAgIHRoaXMubG9nc0NvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MTBweDtcIj5TZWxlY3QgYW4gZXhvcGxhbmV0IHRvIGNhbGlicmF0ZSBvciByZXBsYXk6PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWlzc2lvbi1zZWxlY3RvclwiPiR7Y2FyZHN9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZWFsd29ybGQtYm94XCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjA7XCI+XG4gICAgICAgICAgPHN0cm9uZz5PYnNlcnZhdG9yeSBSZWNvcmQ6PC9zdHJvbmc+IEJlc3QgSGFiaXRhYmlsaXR5ICR7c2F2ZS5iZXN0SGFiaXRhYmlsaXR5fSUgXHUwMEI3IFNvbGFyIEZsYXJlcyBTdXJ2aXZlZDogJHtzYXZlLmZsYXJlc1N1cnZpdmVkfSBcdTAwQjcgTWVkYWxzOiAke3NhdmUudW5sb2NrZWRNZWRhbHMubGVuZ3RofS8ke01FREFMUy5sZW5ndGh9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMubG9nc0NvbnRlbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLW1pc3Npb25dJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBjb25zdCBtaWQgPSBidG4uZGF0YXNldC5taXNzaW9uO1xuICAgICAgICAgIGlmICghbWlkKSByZXR1cm47XG4gICAgICAgICAgdGhpcy5oYW5kbGVycy5vbkJ1dHRvbkNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5jbG9zZUFyY2hpdmUoKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0TWlzc2lvbihtaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ21lZGFscycpIHtcbiAgICAgIHRoaXMubG9nc0NvbnRlbnQuaW5uZXJIVE1MID0gTUVEQUxTLm1hcCgobSkgPT4ge1xuICAgICAgICBjb25zdCBlYXJuZWQgPSBzYXZlLnVubG9ja2VkTWVkYWxzLmluY2x1ZGVzKG0uaWQpO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctZW50cnkgJHtlYXJuZWQgPyAndW5sb2NrZWQnIDogJyd9XCIgc3R5bGU9XCJvcGFjaXR5OiR7ZWFybmVkID8gMSA6IDAuNTJ9O2Rpc3BsYXk6ZmxleDtnYXA6MTJweDthbGlnbi1pdGVtczpjZW50ZXI7XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVkYWwtZW1ibGVtXCIgc3R5bGU9XCJ3aWR0aDo0MHB4O2hlaWdodDo0MHB4O2ZvbnQtc2l6ZToxOHB4OyR7ZWFybmVkID8gJycgOiAnZmlsdGVyOmdyYXlzY2FsZSgxKTsnfVwiPiR7bS5pY29ufTwvZGl2PlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGg0PiR7bS5uYW1lfSAke2Vhcm5lZCA/ICdcdTAwQjcgRUFSTkVEJyA6ICdcdTAwQjcgTE9DS0VEJ308L2g0PlxuICAgICAgICAgICAgICA8cD4ke20uZGVzY3JpcHRpb259PC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KS5qb2luKCcnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUYWIgPT09ICdsb2dzJykge1xuICAgICAgdGhpcy5sb2dzQ29udGVudC5pbm5lckhUTUwgPSBESVNDT1ZFUllfTE9HUy5tYXAoKGxvZykgPT4ge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHNhdmUudW5sb2NrZWRMb2dzLmluY2x1ZGVzKGxvZy5pZCk7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxvZy1lbnRyeSAke3VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgICAgPGg0PiR7bG9nLnRpdGxlfTwvaDQ+XG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICB1bmxvY2tlZFxuICAgICAgICAgICAgICAgID8gYDxwIHN0eWxlPVwibWFyZ2luLWJvdHRvbTo4cHg7XCI+JHtsb2cuYm9keX08L3A+PHAgc3R5bGU9XCJjb2xvcjojZmZlMDk0O1wiPiR7bG9nLmZ1bkZhY3R9PC9wPmBcbiAgICAgICAgICAgICAgICA6IGA8cCBzdHlsZT1cImNvbG9yOiM4ZGEwYzQ7XCI+TG9ja2VkIFx1MjAxNCAke2xvZy5zdWJ0aXRsZX0gdG8gZGVjcnlwdCB0aGlzIGRlZXAtc3BhY2UgY2xpbWF0ZSByZXBvcnQuPC9wPmBcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pLmpvaW4oJycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNjaWVuY2UgR2xvc3NhcnkgdGFiXG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVF9QT1BVUFMpO1xuICAgIHRoaXMubG9nc0NvbnRlbnQuaW5uZXJIVE1MID0gZW50cmllc1xuICAgICAgLm1hcChcbiAgICAgICAgKGMpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJsb2ctZW50cnkgdW5sb2NrZWRcIj5cbiAgICAgICAgPGg0PiR7Yy50aXRsZX08L2g0PlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi1ib3R0b206NnB4O1wiPiR7Yy52b2NhYn08L3A+XG4gICAgICAgIDxwIHN0eWxlPVwiY29sb3I6I2ZmZTA5NDtcIj4ke2MucmVhbFdvcmxkfTwvcD5cbiAgICAgIDwvZGl2PlxuICAgIGAsXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIE1JU1NJT05TIH0gZnJvbSAnLi9jb250ZW50JztcbmltcG9ydCB7IFBsYW5ldFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBDbGltYXRlU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBDbGltYXRlQ29udHJvbHMsIFNhdmVQcm9ncmVzcywgU2NyZWVuTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2V5ZWJhbGxfZWFydGhfcHJvZ3Jlc3NfdjEnO1xuXG5mdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IHVua25vd24pOiBTYXZlUHJvZ3Jlc3Mge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBjb25zdCByID0gcmF3IGFzIFBhcnRpYWw8U2F2ZVByb2dyZXNzPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGNvbXBsZXRlZE1pc3Npb25zOiBBcnJheS5pc0FycmF5KHIuY29tcGxldGVkTWlzc2lvbnMpID8gWy4uLnIuY29tcGxldGVkTWlzc2lvbnNdIDogW10sXG4gICAgdW5sb2NrZWRNZWRhbHM6IEFycmF5LmlzQXJyYXkoci51bmxvY2tlZE1lZGFscykgPyBbLi4uci51bmxvY2tlZE1lZGFsc10gOiBbXSxcbiAgICB1bmxvY2tlZExvZ3M6IEFycmF5LmlzQXJyYXkoci51bmxvY2tlZExvZ3MpID8gWy4uLnIudW5sb2NrZWRMb2dzXSA6IFtdLFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyLnNlZW5Db25jZXB0cykgPyBbLi4uci5zZWVuQ29uY2VwdHNdIDogW10sXG4gICAgYmVzdEhhYml0YWJpbGl0eTogTnVtYmVyLmlzRmluaXRlKHIuYmVzdEhhYml0YWJpbGl0eSkgPyBOdW1iZXIoci5iZXN0SGFiaXRhYmlsaXR5KSA6IDAsXG4gICAgZmxhcmVzU3Vydml2ZWQ6IE51bWJlci5pc0Zpbml0ZShyLmZsYXJlc1N1cnZpdmVkKSA/IE51bWJlcihyLmZsYXJlc1N1cnZpdmVkKSA6IDAsXG4gICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4oci50dXRvcmlhbENvbXBsZXRlZCksXG4gIH07XG59XG5cbmNsYXNzIEV5ZWJhbGxFYXJ0aEFwcCB7XG4gIHByaXZhdGUgcmVuZGVyZXI6IFBsYW5ldFJlbmRlcmVyO1xuICBwcml2YXRlIHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICBwcml2YXRlIHNhdmU6IFNhdmVQcm9ncmVzcyA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHNpbTogQ2xpbWF0ZVNpbXVsYXRpb247XG4gIHByaXZhdGUgdWk6IEdhbWVVSTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgdXNlclBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIG1vZGFsUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBQbGFuZXRSZW5kZXJlcihjYW52YXMpO1xuXG4gICAgdGhpcy5zaW0gPSBuZXcgQ2xpbWF0ZVNpbXVsYXRpb24odGhpcy5zYXZlLCB7XG4gICAgICBvbkNvbmNlcHRUcmlnZ2VyOiAoaWQpID0+IHRoaXMuZW5xdWV1ZUNvbmNlcHQoaWQpLFxuICAgICAgb25GbGFyZVN0YXJ0OiAoKSA9PiB0aGlzLnNvdW5kLnBsYXlGbGFyZSgpLFxuICAgICAgb25XYXJuaW5nUHVsc2U6ICgpID0+IHRoaXMuc291bmQucGxheVdhcm5pbmcoKSxcbiAgICAgIG9uTWVkYWxVbmxvY2tlZDogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlNZWRhbCgpO1xuICAgICAgICB2b2lkIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIH0sXG4gICAgICBvbk91dGNvbWU6IChvdXRjb21lKSA9PiB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gb3V0Y29tZS50eXBlID09PSAnY29sbGFwc2UnID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy5tb2RhbFBhdXNlZCA9IHRydWU7XG4gICAgICAgIGlmIChvdXRjb21lLnR5cGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheU1lZGFsKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5V2FybmluZygpO1xuICAgICAgICB9XG4gICAgICAgIHZvaWQgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgICB0aGlzLnVpLnNob3dPdXRjb21lTW9kYWwob3V0Y29tZSk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgfSxcbiAgICAgIG9uVHV0b3JpYWxDaGFuZ2VkOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudWk/LnN5bmNUdXRvcmlhbCh0aGlzLnNpbSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy51aSA9IG5ldyBHYW1lVUkoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uU2xpZGVyQ2hhbmdlOiAocGFydGlhbCwgbm9ybSkgPT4ge1xuICAgICAgICB2b2lkIHRoaXMuc291bmQuaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTbGlkZXIobm9ybSk7XG4gICAgICAgIHRoaXMuc2ltLnNldENvbnRyb2xzKHBhcnRpYWwpO1xuICAgICAgICB0aGlzLnVpLnVwZGF0ZUhVRCh0aGlzLnNpbSwgdGhpcy5zYXZlKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHRoaXMuc2ltLmFkdmFuY2VUdXRvcmlhbCgpLFxuICAgICAgb25Ub2dnbGVQYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnVzZXJQYXVzZWQgPSAhdGhpcy51c2VyUGF1c2VkO1xuICAgICAgICB0aGlzLnVpLnNldFBhdXNlZExhYmVsKHRoaXMudXNlclBhdXNlZCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgICAgfSxcbiAgICAgIG9uQ29uY2VwdERpc21pc3M6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHRPclJlc3VtZSgpO1xuICAgICAgfSxcbiAgICAgIG9uU2VsZWN0TWlzc2lvbjogKG1pc3Npb25JZCkgPT4gdGhpcy5zdGFydE1pc3Npb24obWlzc2lvbklkKSxcbiAgICAgIG9uUmV0cnlNaXNzaW9uOiAoKSA9PiB0aGlzLnN0YXJ0TWlzc2lvbih0aGlzLnNpbS5taXNzaW9uLmlkKSxcbiAgICAgIG9uTG9nc09wZW46IChvcGVuKSA9PiB7XG4gICAgICAgIHRoaXMubW9kYWxQYXVzZWQgPSBvcGVuIHx8IHRoaXMuYWN0aXZlQ29uY2VwdCAhPT0gbnVsbDtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgb25CdXR0b25DbGljazogKCkgPT4ge1xuICAgICAgICB2b2lkIHRoaXMuc291bmQuaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlCdXR0b24oKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLnNldE11dGVkTGFiZWwodGhpcy5zb3VuZC5pc011dGVkKCkpO1xuICAgIHRoaXMudWkuc3luY01pc3Npb25Db250cm9scyh0aGlzLnNpbSk7XG4gICAgdGhpcy51aS51cGRhdGVIVUQodGhpcy5zaW0sIHRoaXMuc2F2ZSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5yZW5kZXJlci5yZXNpemUoKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4gdGhpcy5vbktleURvd24oZSkpO1xuXG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZUFuZFJlZ2lzdGVyU2F2ZSgpO1xuXG4gICAgLy8gU3RhcnQgbGl2ZSBhbmltYXRlZCBwbGFuZXRhcnkgYmFja2Ryb3AgaW1tZWRpYXRlbHlcbiAgICB0aGlzLmxhc3RGcmFtZU1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgodHMpID0+IHRoaXMubG9vcCh0cykpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlQW5kUmVnaXN0ZXJTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8dW5rbm93bj4oU0FWRV9LRVksIG51bGwpO1xuICAgICAgY29uc3QgaHlkcmF0ZWQgPSBoeWRyYXRlU2F2ZShsb2FkZWQpO1xuICAgICAgT2JqZWN0LmFzc2lnbih0aGlzLnNhdmUsIGh5ZHJhdGVkKTtcbiAgICAgIHRoaXMudWkudXBkYXRlSFVEKHRoaXMuc2ltLCB0aGlzLnNhdmUpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgdG8gZGVmYXVsdCBzYXZlIGNsZWFubHlcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuc2F2ZSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcGVyc2lzdFNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpbiByZXN0cmljdGVkIHByZXZpZXdzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLnNvdW5kLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlCdXR0b24oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVpLnNldFBhdXNlZExhYmVsKGZhbHNlKTtcbiAgICB0aGlzLnNpbS5sb2FkTWlzc2lvbihNSVNTSU9OU1swXS5pZCwgIXRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCk7XG4gICAgdGhpcy51aS5zeW5jTWlzc2lvbkNvbnRyb2xzKHRoaXMuc2ltKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUhVRCh0aGlzLnNpbSwgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRNaXNzaW9uKG1pc3Npb25JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51c2VyUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlID0gW107XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnVpLmhpZGVDb25jZXB0UG9wdXAoKTtcbiAgICB0aGlzLnVpLmhpZGVPdXRjb21lTW9kYWwoKTtcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMudWkuc2V0UGF1c2VkTGFiZWwoZmFsc2UpO1xuICAgIHRoaXMuc2ltLmxvYWRNaXNzaW9uKG1pc3Npb25JZCwgbWlzc2lvbklkID09PSAnYXVyZWxpYScgJiYgIXRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCk7XG4gICAgdGhpcy51aS5zeW5jTWlzc2lvbkNvbnRyb2xzKHRoaXMuc2ltKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUhVRCh0aGlzLnNpbSwgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5xdWV1ZUNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdCA9PT0gY29uY2VwdElkIHx8IHRoaXMuY29uY2VwdFF1ZXVlLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGNvbmNlcHRJZCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNvbmNlcHQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHRPclJlc3VtZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd05leHRDb25jZXB0T3JSZXN1bWUoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCkgPz8gbnVsbDtcbiAgICBpZiAobmV4dCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbmV4dDtcbiAgICAgIHRoaXMubW9kYWxQYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UG9wdXAoKTtcbiAgICAgIHRoaXMudWkuc2hvd0NvbmNlcHRQb3B1cChuZXh0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbFBhdXNlZCA9IHRoaXMudWkuaXNBbnlNb2RhbE9wZW4oKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIG9uS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudWkuZGlzbWlzc0FjdGl2ZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlQJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnVpLmlzQW55TW9kYWxPcGVuKCkpIHtcbiAgICAgIHRoaXMudXNlclBhdXNlZCA9ICF0aGlzLnVzZXJQYXVzZWQ7XG4gICAgICB0aGlzLnVpLnNldFBhdXNlZExhYmVsKHRoaXMudXNlclBhdXNlZCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudWkuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc1NpbVBhdXNlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVzZXJQYXVzZWQgfHwgdGhpcy5tb2RhbFBhdXNlZDtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc1NpbVBhdXNlZCgpKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0LCBmYWxzZSk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZUhVRCh0aGlzLnNpbSwgdGhpcy5zYXZlKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsICh0cyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSB0cztcblxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKFxuICAgICAgZHQsXG4gICAgICB0aGlzLnNpbS5jb250cm9scyxcbiAgICAgIHRoaXMuc2ltLnRlbGVtZXRyeSxcbiAgICAgIHRoaXMuc2ltLmZsYXJlLFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScsXG4gICAgKTtcblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKG5leHRUcykgPT4gdGhpcy5sb29wKG5leHRUcykpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogdGhpcy5zaW0uc2NvcmUsXG4gICAgICAgIGxpdmVzOiAxLFxuICAgICAgICBtaXNzaW9uSWQ6IHRoaXMuc2ltLm1pc3Npb24uaWQsXG4gICAgICAgIGhhYml0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnNpbS50ZWxlbWV0cnkuaGFiaXRhYmlsaXR5KSxcbiAgICAgICAgYXRtb3NwaGVyZVN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnNpbS50ZWxlbWV0cnkuYXRtb3NwaGVyZVN0YWJpbGl0eSksXG4gICAgICAgIHN0YWJpbGl0eVByb2dyZXNzOiBOdW1iZXIodGhpcy5zaW0uc3RhYmlsaXR5VGltZXIudG9GaXhlZCgyKSksXG4gICAgICAgIHBhdXNlZDogdGhpcy5pc1NpbVBhdXNlZCgpLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBvY2VhbkN1cnJlbnRzOiB0aGlzLnNpbS5jb250cm9scy5vY2VhbkN1cnJlbnRzLFxuICAgICAgICAgIGNsb3VkQWxiZWRvOiB0aGlzLnNpbS5jb250cm9scy5jbG91ZEFsYmVkbyxcbiAgICAgICAgICBncmVlbmhvdXNlOiB0aGlzLnNpbS5jb250cm9scy5ncmVlbmhvdXNlLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoXG4gICAgICAgICAgICBkdCxcbiAgICAgICAgICAgIHRoaXMuc2ltLmNvbnRyb2xzLFxuICAgICAgICAgICAgdGhpcy5zaW0udGVsZW1ldHJ5LFxuICAgICAgICAgICAgdGhpcy5zaW0uZmxhcmUsXG4gICAgICAgICAgICB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyxcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy51c2VyUGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy51aS5zZXRQYXVzZWRMYWJlbCh0cnVlKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudXNlclBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnVpLnNldFBhdXNlZExhYmVsKGZhbHNlKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgc2V0Q29udHJvbHM6IChwYXJ0aWFsOiBQYXJ0aWFsPENsaW1hdGVDb250cm9scz4pID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2V0Q29udHJvbHMocGFydGlhbCk7XG4gICAgICAgIHRoaXMudWkuc3luY01pc3Npb25Db250cm9scyh0aGlzLnNpbSk7XG4gICAgICAgIHRoaXMudWkudXBkYXRlSFVEKHRoaXMuc2ltLCB0aGlzLnNhdmUpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyRmxhcmU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0udHJpZ2dlclNvbGFyRmxhcmUoKTtcbiAgICAgICAgdGhpcy51aS51cGRhdGVIVUQodGhpcy5zaW0sIHRoaXMuc2F2ZSk7XG4gICAgICB9LFxuICAgICAgc3RhcnRNaXNzaW9uOiAobWlzc2lvbklkOiBzdHJpbmcpID0+IHRoaXMuc3RhcnRNaXNzaW9uKG1pc3Npb25JZCksXG4gICAgICBkaXNtaXNzTW9kYWw6ICgpID0+IHRoaXMudWkuZGlzbWlzc0FjdGl2ZU1vZGFsKCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNpbS5zY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5saXZlcyA9IHRoaXMuc2ltLnRlbGVtZXRyeS5hdG1vc3BoZXJlU3RhYmlsaXR5ID4gMCA/IDEgOiAwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1pc3Npb25JZCA9IHRoaXMuc2ltLm1pc3Npb24uaWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuaGFiaXRhYmlsaXR5ID0gTWF0aC5yb3VuZCh0aGlzLnNpbS50ZWxlbWV0cnkuaGFiaXRhYmlsaXR5KTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5hdG1vc3BoZXJlU3RhYmlsaXR5ID0gTWF0aC5yb3VuZCh0aGlzLnNpbS50ZWxlbWV0cnkuYXRtb3NwaGVyZVN0YWJpbGl0eSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc3RhYmlsaXR5UHJvZ3Jlc3MgPSBOdW1iZXIodGhpcy5zaW0uc3RhYmlsaXR5VGltZXIudG9GaXhlZCgyKSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGF1c2VkID0gdGhpcy5pc1NpbVBhdXNlZCgpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IHtcbiAgICAgIG9jZWFuQ3VycmVudHM6IHRoaXMuc2ltLmNvbnRyb2xzLm9jZWFuQ3VycmVudHMsXG4gICAgICBjbG91ZEFsYmVkbzogdGhpcy5zaW0uY29udHJvbHMuY2xvdWRBbGJlZG8sXG4gICAgICBncmVlbmhvdXNlOiB0aGlzLnNpbS5jb250cm9scy5ncmVlbmhvdXNlLFxuICAgIH07XG4gIH1cbn1cblxuZG9jdW1lbnQuZm9udHM/LnJlYWR5Py5maW5hbGx5KCgpID0+IHtcbiAgbmV3IEV5ZWJhbGxFYXJ0aEFwcCgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJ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
