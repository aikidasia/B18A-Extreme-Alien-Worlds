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
    mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: "protoplanet_gap_carver_muted",
      defaultSfxMinGapMs: 55
    });
    loaded = false;
    bgmStarted = false;
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load({
          bgm: "assets/audio/bgm_alma_ambient.mp3",
          place: "assets/audio/sfx_place.wav",
          mass: "assets/audio/sfx_mass_up.wav",
          gap_clear: "assets/audio/sfx_gap_clear.wav",
          storm: "assets/audio/sfx_storm.wav",
          quiz_right: "assets/audio/sfx_quiz_right.wav",
          quiz_wrong: "assets/audio/sfx_quiz_wrong.wav",
          paper: "assets/audio/sfx_paper_unlock.wav",
          click: "assets/audio/sfx_ui_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1200 });
      }
    }
    play(key, rate = 1) {
      this.mgr.playSfx(key, { rate, jitter: 0.04 });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/education.ts
  var CONCEPTS = {
    interferometry: {
      id: "interferometry",
      tag: "OBSERVATORY TECH",
      title: "Millimeter-Wave Interferometry",
      plainEnglish: "Linking dozens of radio dishes together so they act like one giant telescope capable of seeing through thick space dust.",
      summary: "Ordinary visible-light telescopes get blocked by dense clouds of dust around newborn stars. Chile's ALMA observatory uses 66 radio antennas working together at millimeter wavelengths (around 1.3 mm) to detect the warm glow of pebble-sized dust grains.",
      realWorldAlma: "ALMA sits 5,000 meters high in Chile's Atacama Desert, where the dry air lets faint millimeter radio waves reach the dishes clearly."
    },
    annular_gaps: {
      id: "annular_gaps",
      tag: "PLANET FORMATION",
      title: "Annular Gaps (Carved Lanes)",
      plainEnglish: "A dark, ring-shaped empty lane swept clear inside a dusty disk by the gravity of a growing baby planet.",
      summary: "As a protoplanet orbits its newborn star, its gravity acts like a cosmic snowplow\u2014pulling nearby dust inward or pushing it outward onto bright ring edges. Heavier planets carve wider, deeper gaps!",
      realWorldAlma: "When ALMA photographed HL Tauri in 2014, astronomers were amazed to see crisp dark concentric lanes around a star less than 1 million years old."
    },
    spiral_waves: {
      id: "spiral_waves",
      tag: "ORBITAL PHYSICS",
      title: "Spiral Density Waves",
      plainEnglish: "Glowing curved ripples of bunched-up dust trailing behind an orbiting planet\u2014just like the V-shaped wake behind a boat on water.",
      summary: "Inner dust orbits faster than outer dust (Kepler's laws). When a protoplanet's gravity tugs on nearby dust, those gravity ripples get stretched into luminous golden spiral arms!",
      realWorldAlma: 'Astronomers look for spiral arms and velocity "kinks" in ALMA data to pinpoint hidden planets that are too faint to see directly.'
    },
    moon_disks: {
      id: "moon_disks",
      tag: "MOON BIRTH",
      title: "Circumplanetary Moon-Disks",
      plainEnglish: "A miniature glowing ring of dust and gas swirling around a giant baby planet\u2014the birthplace of future moons!",
      summary: "While a giant protoplanet clears its lane, some of the swept-up dust falls into orbit around the planet itself. Over millions of years, that mini-disk clumps together into moons.",
      realWorldAlma: "In 2021, ALMA captured the first unmistakable image of a moon-forming disk around exoplanet PDS 70c\u2014big enough to build three moons the size of Earth's Moon!"
    },
    dust_storms: {
      id: "dust_storms",
      tag: "DYNAMIC HAZARD",
      title: "Radial Dust Storm Drift",
      plainEnglish: "Headwinds from swirling gas slow dust pebbles down, making them drift inward toward the star and refill empty lanes.",
      summary: "Dust grains feel friction from the disk's gas and slowly spiral inward. During a Dust Storm Drift wave, cleared gaps begin filling back in unless a heavier protoplanet or shepherd planet traps the dust at a pressure bump.",
      realWorldAlma: "Dust traps created by planet-carved rings are essential in real astronomy\u2014without them, pebbles would fall into the star before planets could finish growing!"
    }
  };
  var QUIZZES = [
    {
      id: "quiz_hl_tauri",
      missionId: "hl_tauri_starter",
      title: "HL Tauri Data Check",
      question: "In ALMA's glowing amber image of HL Tauri, what most likely carved the dark circular gaps between the bright dust rings?",
      options: [
        "Growing baby planets (protoplanets) sweeping dust out of their orbital lanes",
        "Giant black holes passing through the middle of the disk",
        "Shadows cast by asteroids blocking sunlight from behind"
      ],
      correctIndex: 0,
      explanation: "Spot on! Orbiting protoplanets act like cosmic snowplows, using gravity to sweep dust out of their paths and carve crisp annular gaps."
    },
    {
      id: "quiz_pds_70",
      missionId: "pds_70_moons",
      title: "PDS 70 Moon-Disk Check",
      question: 'What is a "circumplanetary disk" like the one ALMA discovered around baby planet PDS 70c?',
      options: [
        "A belt of comets orbiting far outside the entire star system",
        "A miniature ring of dust and gas swirling around a giant planet where moons can form",
        "A solar flare erupting from the central newborn star"
      ],
      correctIndex: 1,
      explanation: "Exactly right! Just as planets form in a disk around a star, moons like Jupiter's Europa and Ganymede form in a mini-disk around a giant baby planet."
    },
    {
      id: "quiz_as_209",
      missionId: "as_209_mystery",
      title: "Interferometry & Profile Check",
      question: "Why does Chile's ALMA observatory use millimeter-wave radio light instead of ordinary visible light to study baby solar systems?",
      options: [
        "Visible light is too slow to travel from distant stars",
        "Millimeter radio waves pierce through thick dust clouds and detect the warm glow of pebble-sized dust",
        "Radio telescopes only work during daytime in Chile"
      ],
      correctIndex: 1,
      explanation: "Great reasoning! Thick cosmic dust blocks visible light, but millimeter-wave radio telescopes like ALMA see straight into the dusty nursery."
    },
    {
      id: "quiz_tw_hydrae",
      missionId: "tw_hydrae_storm",
      title: "Dust Drift & Mass Check",
      question: "If you increase a protoplanet's gravitational mass (from 0.5 M_J to 5.0 M_J), how does its carved gap change?",
      options: [
        "The gap becomes narrower and disappears completely",
        "The gap becomes wider and deeper, trapping more drifting dust at its edges",
        "The planet stops orbiting the central star"
      ],
      correctIndex: 1,
      explanation: "Correct! Stronger gravity extends a protoplanet's Hill sphere, carving a wider, deeper gap and creating stronger pressure-bump dust traps."
    },
    {
      id: "quiz_master_survey",
      missionId: "hl_tauri_deep",
      title: "Spiral Wave Astronomy Check",
      question: "Why do gravity ripples from an orbiting protoplanet curve into spiral density waves instead of straight lines?",
      options: [
        "Because inner dust orbits faster than outer dust, shearing the wave into a spiral",
        "Because the telescope camera spins while taking the photo",
        "Because gravity only pulls in curved circles"
      ],
      correctIndex: 0,
      explanation: "Brilliant! By Kepler's laws, dust closer to the star orbits faster than dust farther out, twisting gravity wakes into graceful golden spiral arms."
    }
  ];
  var RESEARCH_PAPERS = [
    {
      id: "paper_hl_tauri",
      number: "PAPER #01",
      title: "First Light: Concentric Annular Gaps Around HL Tauri",
      journalLine: "ALMA Junior Observatory Letters \u2022 Band 6 (1.3 mm)",
      unlockRequirement: "Complete Mission 1 (HL Tauri: First Light)",
      abstractText: "Using millimeter-wave interferometry, we placed growing protoplanets inside HL Tauri's dusty disk and reproduced two crisp concentric gaps matching ALMA's famous 2014 observation.",
      realWorldLink: "Inspired by the ALMA Partnership (2015) landmark HL Tauri science verification campaign."
    },
    {
      id: "paper_pds_70",
      number: "PAPER #02",
      title: "Moon Nurseries: Circumplanetary Accretion in PDS 70",
      journalLine: "Exoplanet Origins Bulletin \u2022 Band 7 (0.87 mm)",
      unlockRequirement: "Complete Mission 2 (PDS 70: Moon Nursery)",
      abstractText: "High-mass protoplanets cleared a wide orbital cavity around PDS 70 while gathering luminous circumplanetary moon-disks capable of assembling future exomoons.",
      realWorldLink: "Connects directly to Benisty et al. (2021), who imaged PDS 70c's moon-forming disk with ALMA."
    },
    {
      id: "paper_as_209",
      number: "PAPER #03",
      title: "Hidden Worlds Deduced from Radial Brightness Profiles",
      journalLine: "Interferometry Data Journal \u2022 Mystery Survey",
      unlockRequirement: "Complete Mission 3 (AS 209: Hidden Worlds)",
      abstractText: "By reading dips in the millimeter-wave radial brightness profile, we inferred the orbital radii and masses of three unseen planets sculpting the AS 209 dust disk.",
      realWorldLink: "Mirrors real ALMA DSHARP survey workflows where astronomers fit models to radial intensity profiles."
    },
    {
      id: "paper_tw_hydrae",
      number: "PAPER #04",
      title: "Shepherding Dust Traps Against Radial Drift Storms",
      journalLine: "Planetary Dynamics Review \u2022 Nearest Disk Study",
      unlockRequirement: "Complete Mission 4 (TW Hydrae: Dust Storm Drift)",
      abstractText: "Under active inward dust drift, tuned shepherd protoplanets maintained stable pressure-bump rings, preventing pebble-sized dust from spiraling into the host star.",
      realWorldLink: 'Demonstrates how planet-induced dust traps solve the "radial drift barrier" in planet formation.'
    },
    {
      id: "paper_master_survey",
      number: "PAPER #05",
      title: "Full Multi-Ring Architecture & Spiral Wave Synthesis",
      journalLine: "Atacama Lead Astronomer Monograph \u2022 Deep Survey",
      unlockRequirement: "Complete Mission 5 (HL Tauri Deep Band 7 Survey)",
      abstractText: "A four-planet resonant architecture sustained four annular lanes, coherent spiral density waves, and active moon-disk growth across a 110 AU protoplanetary disk.",
      realWorldLink: "Celebrates mastering the full ALMA observational pipeline from raw dust emission to published findings."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to the ALMA Observatory!",
      body: "You are viewing newborn star HL Tauri in glowing amber millimeter-wave radio light. Bright gold rings are cosmic dust; dashed cyan circles show the dark gaps observed by ALMA.",
      nextLabel: "Got It"
    },
    {
      title: "Place Your First Baby Planet",
      body: "Click or tap directly inside one of the dashed cyan target rings to drop a growing protoplanet into orbit!",
      waitForAction: "place_planet",
      nextLabel: "Skip Step"
    },
    {
      title: "Carve the Gap & Tune Mass",
      body: "Watch your protoplanet sweep a dark annular lane and stir up golden spiral density waves! Try sliding the Mass bar below to see how heavier planets carve wider gaps.",
      waitForAction: "adjust_mass",
      nextLabel: "Next"
    },
    {
      title: "Match the ALMA Scan!",
      body: "Place a second protoplanet in the other cyan lane and watch the ALMA Match % climb. Reach 78% to complete the observation and publish your first Research Paper!",
      nextLabel: "Start Observing"
    }
  ];

  // src/missions.ts
  var MISSIONS = [
    {
      id: "hl_tauri_starter",
      order: 1,
      category: "STARTER DISK",
      name: "HL Tauri: First Light",
      starName: "HL Tauri",
      distanceLy: 450,
      maxAu: 100,
      maxPlanets: 3,
      targetMatchPercent: 78,
      hasDustStorm: false,
      showTargetOverlayByDefault: true,
      objectiveText: "Carve 2 annular gaps (~32 AU & ~66 AU) to reach 78% ALMA Match",
      briefing: "In 2014, ALMA took a landmark millimeter-wave image of newborn star HL Tauri, revealing bright golden dust rings separated by dark circular gaps. Place protoplanets inside the cyan target lanes to carve matching gaps!",
      targetGaps: [
        { radiusNorm: 0.32, halfWidth: 0.055, depth: 0.85, auLabel: "32 AU" },
        { radiusNorm: 0.66, halfWidth: 0.068, depth: 0.84, auLabel: "66 AU" }
      ],
      unlockConcept: "annular_gaps",
      paperId: "paper_hl_tauri",
      quizId: "quiz_hl_tauri"
    },
    {
      id: "pds_70_moons",
      order: 2,
      category: "STARTER DISK",
      name: "PDS 70: Moon Nursery",
      starName: "PDS 70",
      distanceLy: 370,
      maxAu: 85,
      maxPlanets: 3,
      targetMatchPercent: 78,
      requireCpdPercent: 70,
      hasDustStorm: false,
      showTargetOverlayByDefault: true,
      objectiveText: "Carve wide PDS 70 lanes (78% Match) & grow a Moon-Disk to 70%",
      briefing: "Around star PDS 70, ALMA directly imaged a glowing circumplanetary moon-disk swirling around baby giant planet PDS 70c! Place massive protoplanets (3\u20137 M_J) to sweep wide lanes and gather a bright moon-disk.",
      targetGaps: [
        { radiusNorm: 0.3, halfWidth: 0.085, depth: 0.9, auLabel: "25 AU" },
        { radiusNorm: 0.54, halfWidth: 0.092, depth: 0.88, auLabel: "46 AU" }
      ],
      unlockConcept: "moon_disks",
      paperId: "paper_pds_70",
      quizId: "quiz_pds_70"
    },
    {
      id: "as_209_mystery",
      order: 3,
      category: "MYSTERY CHALLENGE",
      name: "AS 209: Hidden Worlds",
      starName: "AS 209",
      distanceLy: 400,
      maxAu: 120,
      maxPlanets: 4,
      targetMatchPercent: 80,
      hasDustStorm: false,
      showTargetOverlayByDefault: false,
      objectiveText: "Read the ALMA Radial Profile to find 3 hidden planets (80% Match)",
      briefing: "Mystery Challenge! The cyan guide rings are hidden at first\u2014use the ALMA Radial Brightness Profile (bottom right) to spot where dips in millimeter-wave light reveal 3 unseen baby planets, or toggle ALMA Scan if you want a hint.",
      targetGaps: [
        { radiusNorm: 0.25, halfWidth: 0.045, depth: 0.8, auLabel: "30 AU" },
        { radiusNorm: 0.5, halfWidth: 0.072, depth: 0.88, auLabel: "60 AU" },
        { radiusNorm: 0.76, halfWidth: 0.058, depth: 0.82, auLabel: "91 AU" }
      ],
      unlockConcept: "interferometry",
      paperId: "paper_as_209",
      quizId: "quiz_as_209"
    },
    {
      id: "tw_hydrae_storm",
      order: 4,
      category: "STORM CHALLENGE",
      name: "TW Hydrae: Dust Storm Drift",
      starName: "TW Hydrae",
      distanceLy: 195,
      maxAu: 90,
      maxPlanets: 4,
      targetMatchPercent: 78,
      hasDustStorm: true,
      stormHoldSeconds: 6,
      showTargetOverlayByDefault: true,
      objectiveText: "Hold 78% ALMA Match for 6s during shifting Dust Storm Drift",
      briefing: "Gas drag makes tiny dust grains drift inward like a cosmic dust storm, refilling your cleared lanes! Tune your protoplanets to stronger masses or add a shepherd planet to keep the gaps carved during the storm.",
      targetGaps: [
        { radiusNorm: 0.36, halfWidth: 0.068, depth: 0.86, auLabel: "32 AU" },
        { radiusNorm: 0.68, halfWidth: 0.075, depth: 0.85, auLabel: "61 AU" }
      ],
      unlockConcept: "dust_storms",
      paperId: "paper_tw_hydrae",
      quizId: "quiz_tw_hydrae"
    },
    {
      id: "hl_tauri_deep",
      order: 5,
      category: "MYSTERY CHALLENGE",
      name: "HL Tauri: Deep Band 7 Survey",
      starName: "HL Tauri (Deep)",
      distanceLy: 450,
      maxAu: 110,
      maxPlanets: 5,
      targetMatchPercent: 80,
      requireCpdPercent: 60,
      hasDustStorm: true,
      stormHoldSeconds: 5,
      showTargetOverlayByDefault: true,
      objectiveText: "Carve 4 concentric rings (80% Match for 5s) + 60% Moon-Disk",
      briefing: "Final Observatory Survey! Recreate HL Tauri's iconic multi-ring architecture with 4 concentric annular gaps while balancing dust storm drift and nurturing a circumplanetary moon-disk.",
      targetGaps: [
        { radiusNorm: 0.22, halfWidth: 0.042, depth: 0.8, auLabel: "24 AU" },
        { radiusNorm: 0.41, halfWidth: 0.052, depth: 0.85, auLabel: "45 AU" },
        { radiusNorm: 0.6, halfWidth: 0.058, depth: 0.86, auLabel: "66 AU" },
        { radiusNorm: 0.79, halfWidth: 0.055, depth: 0.82, auLabel: "87 AU" }
      ],
      unlockConcept: "spiral_waves",
      paperId: "paper_master_survey",
      quizId: "quiz_master_survey"
    }
  ];
  function getMissionById(id) {
    return MISSIONS.find((m) => m.id === id) ?? MISSIONS[0];
  }

  // src/simulation.ts
  var RING_BINS = 140;
  var MIN_DISK_R = 0.08;
  var MAX_DISK_R = 0.96;
  var PARTICLE_COUNT = 2600;
  var PLANET_LETTERS = ["b", "c", "d", "e", "f", "g"];
  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function binToRadius(index) {
    const t = index / (RING_BINS - 1);
    return MIN_DISK_R + t * (MAX_DISK_R - MIN_DISK_R);
  }
  function radiusToBin(r) {
    const t = (r - MIN_DISK_R) / (MAX_DISK_R - MIN_DISK_R);
    return Math.max(0, Math.min(RING_BINS - 1, Math.round(t * (RING_BINS - 1))));
  }
  function planetGapHalfWidth(p) {
    return 0.022 + 0.026 * Math.pow(p.massMj, 0.36) * Math.pow(p.radiusNorm, 0.42);
  }
  function planetGapDepth(p) {
    return Math.min(0.95, 0.54 + 0.21 * Math.log1p(p.massMj));
  }
  function keplerOmega(r) {
    return 0.24 / Math.pow(Math.max(0.12, r), 1.35);
  }
  var DiskSimulation = class {
    mission;
    baselineProfile = new Float32Array(RING_BINS);
    targetProfile = new Float32Array(RING_BINS);
    currentProfile = new Float32Array(RING_BINS);
    desiredProfile = new Float32Array(RING_BINS);
    protoplanets = [];
    particles = [];
    nextPlanetId = 1;
    elapsed = 0;
    timeScale = 1;
    matchPercent = 0;
    maxCpdPercent = 0;
    // Dynamic Dust Storm Drift state
    stormTimer = 0;
    stormIntensity = 0;
    // 0..1
    stormActive = false;
    stormHoldSeconds = 0;
    missionCompleted = false;
    // Callbacks for audio / educational triggers
    onGapCleared;
    onCpdMilestone;
    onStormStart;
    onMissionComplete;
    cpdMilestoneNotified = false;
    constructor(mission) {
      this.mission = mission;
      this.initParticles();
      this.loadMission(mission, false);
    }
    initParticles() {
      const rand = seededRandom(12392026);
      this.particles = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const u = rand();
        const r = MIN_DISK_R + 0.03 + Math.pow(u, 0.85) * (MAX_DISK_R - MIN_DISK_R - 0.05);
        this.particles.push({
          r,
          baseR: r,
          theta: rand() * Math.PI * 2,
          size: 1 + rand() * 1.9,
          brightness: 0.42 + rand() * 0.58,
          driftPhase: rand() * Math.PI * 2
        });
      }
    }
    loadMission(mission, isDemo = false) {
      this.mission = mission;
      this.protoplanets = [];
      this.nextPlanetId = 1;
      this.elapsed = 0;
      this.stormTimer = 0;
      this.stormIntensity = 0;
      this.stormActive = false;
      this.stormHoldSeconds = 0;
      this.missionCompleted = false;
      this.cpdMilestoneNotified = false;
      for (let i = 0; i < RING_BINS; i++) {
        const r = binToRadius(i);
        const innerFade = Math.min(1, Math.max(0, (r - MIN_DISK_R) / 0.09));
        const outerFade = Math.min(1, Math.max(0, (MAX_DISK_R - r) / 0.14));
        const radialSlope = 1 - 0.34 * ((r - MIN_DISK_R) / (MAX_DISK_R - MIN_DISK_R));
        const base = Math.max(0.05, innerFade * outerFade * radialSlope * 0.92);
        this.baselineProfile[i] = base;
        this.currentProfile[i] = base;
        this.desiredProfile[i] = base;
      }
      for (let i = 0; i < RING_BINS; i++) {
        const r = binToRadius(i);
        let val = this.baselineProfile[i];
        for (const gap of mission.targetGaps) {
          const d = (r - gap.radiusNorm) / gap.halfWidth;
          const trough = Math.exp(-0.5 * d * d) * gap.depth;
          const dOuter = (Math.abs(r - gap.radiusNorm) - gap.halfWidth * 1.55) / (gap.halfWidth * 0.65);
          const ridge = Math.exp(-0.5 * dOuter * dOuter) * 0.16 * gap.depth;
          val = val * (1 - trough) + ridge * this.baselineProfile[i];
        }
        this.targetProfile[i] = Math.max(0.02, Math.min(1.12, val));
      }
      for (const pt of this.particles) {
        pt.r = pt.baseR;
      }
      if (isDemo) {
        this.addProtoplanet(0.32, 0.8, 1.8);
        this.addProtoplanet(0.66, 3.6, 2.6);
        for (let k = 0; k < 45; k++) {
          this.step(0.08, true);
        }
      } else {
        this.recomputeMatch();
      }
    }
    addProtoplanet(radiusNorm, angleRad = 0, massMj = 1.6) {
      if (this.protoplanets.length >= this.mission.maxPlanets) {
        return null;
      }
      const clampedR = Math.max(0.14, Math.min(0.89, radiusNorm));
      const clampedMass = Math.max(0.2, Math.min(10, massMj));
      const idx = this.protoplanets.length;
      const letter = PLANET_LETTERS[idx] ?? `p${idx + 1}`;
      const planet = {
        id: this.nextPlanetId++,
        name: `${this.mission.starName} ${letter}`,
        radiusNorm: clampedR,
        angle: angleRad,
        massMj: clampedMass,
        cpdProgress: 0.08,
        omega: keplerOmega(clampedR),
        moonPhase: angleRad * 2,
        age: 0,
        clearedChimePlayed: false
      };
      this.protoplanets.push(planet);
      return planet;
    }
    removeProtoplanet(id) {
      const before = this.protoplanets.length;
      this.protoplanets = this.protoplanets.filter((p) => p.id !== id);
      return this.protoplanets.length < before;
    }
    clearProtoplanets() {
      this.protoplanets = [];
      this.stormHoldSeconds = 0;
    }
    moveProtoplanet(id, radiusNorm, angleRad) {
      const p = this.protoplanets.find((item) => item.id === id);
      if (!p) return;
      p.radiusNorm = Math.max(0.14, Math.min(0.89, radiusNorm));
      p.omega = keplerOmega(p.radiusNorm);
      if (angleRad !== void 0) {
        p.angle = angleRad;
      }
    }
    setProtoplanetMass(id, massMj) {
      const p = this.protoplanets.find((item) => item.id === id);
      if (!p) return;
      p.massMj = Math.max(0.2, Math.min(10, Math.round(massMj * 10) / 10));
    }
    step(rawDt, isDemo = false) {
      const dt = Math.min(0.05, Math.max(0, rawDt)) * this.timeScale;
      if (dt <= 0) return;
      this.elapsed += dt;
      if (this.mission.hasDustStorm && !isDemo) {
        this.stormTimer += dt;
        const cyclePos = this.stormTimer % 16;
        const wasActive = this.stormActive;
        this.stormActive = cyclePos >= 5;
        const targetIntensity = this.stormActive ? Math.sin((cyclePos - 5) / 11 * Math.PI) : 0;
        this.stormIntensity += (targetIntensity - this.stormIntensity) * Math.min(1, dt * 2.5);
        if (this.stormActive && !wasActive) {
          this.onStormStart?.();
        }
      } else {
        this.stormActive = false;
        this.stormIntensity = 0;
      }
      let maxCpd = 0;
      for (const p of this.protoplanets) {
        p.age += dt;
        p.omega = keplerOmega(p.radiusNorm);
        p.angle = (p.angle + p.omega * dt) % (Math.PI * 2);
        p.moonPhase = (p.moonPhase + (2.4 + p.massMj * 0.25) * dt) % (Math.PI * 2);
        const cpdCap = Math.min(1, 0.22 + 0.16 * p.massMj);
        const growthRate = (0.045 + 0.022 * Math.sqrt(p.massMj)) * dt;
        if (p.cpdProgress < cpdCap) {
          p.cpdProgress = Math.min(cpdCap, p.cpdProgress + growthRate);
        } else {
          p.cpdProgress = Math.max(cpdCap, p.cpdProgress - 0.03 * dt);
        }
        if (p.cpdProgress > maxCpd) maxCpd = p.cpdProgress;
        if (!isDemo && !p.clearedChimePlayed && p.age > 1.4) {
          p.clearedChimePlayed = true;
          this.onGapCleared?.(p);
        }
        if (!isDemo && !this.cpdMilestoneNotified && p.cpdProgress >= 0.48) {
          this.cpdMilestoneNotified = true;
          this.onCpdMilestone?.(p);
        }
      }
      this.maxCpdPercent = Math.round(maxCpd * 100);
      for (let i = 0; i < RING_BINS; i++) {
        const r = binToRadius(i);
        let val = this.baselineProfile[i];
        for (const p of this.protoplanets) {
          const hw = planetGapHalfWidth(p);
          const stormFillFactor = this.stormIntensity > 0.01 ? Math.max(0.58, 1 - this.stormIntensity * 0.44 / Math.pow(p.massMj + 0.4, 0.55)) : 1;
          const depth = planetGapDepth(p) * stormFillFactor;
          const d = (r - p.radiusNorm) / hw;
          const trough = Math.exp(-0.5 * d * d) * depth;
          const dEdge = (Math.abs(r - p.radiusNorm) - hw * 1.55) / (hw * 0.65);
          const ridge = Math.exp(-0.5 * dEdge * dEdge) * 0.16 * depth;
          val = val * (1 - trough) + ridge * this.baselineProfile[i];
        }
        this.desiredProfile[i] = Math.max(0.02, Math.min(1.15, val));
      }
      const evolveRate = Math.min(1, dt * 1.85);
      for (let i = 0; i < RING_BINS; i++) {
        this.currentProfile[i] += (this.desiredProfile[i] - this.currentProfile[i]) * evolveRate;
      }
      const stormDrift = this.stormIntensity * 0.026 * dt;
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        pt.theta += keplerOmega(pt.r) * dt;
        if (pt.theta > Math.PI * 2) pt.theta -= Math.PI * 2;
        let targetR = pt.baseR;
        if (stormDrift > 0) {
          pt.r -= stormDrift;
          if (pt.r < MIN_DISK_R + 0.02) {
            pt.r = MAX_DISK_R - 0.02;
          }
        }
        for (let j = 0; j < this.protoplanets.length; j++) {
          const p = this.protoplanets[j];
          const hw = planetGapHalfWidth(p);
          const dr = pt.r - p.radiusNorm;
          const absDr = Math.abs(dr);
          if (absDr < hw * 1.45) {
            const pushDir = dr >= 0 ? 1 : -1;
            const strength = (1 - absDr / (hw * 1.45)) * (0.09 + 0.03 * Math.sqrt(p.massMj));
            pt.r += pushDir * strength * dt;
          }
        }
        const bin = radiusToBin(pt.r);
        if (this.currentProfile[bin] > 0.45 && stormDrift === 0) {
          pt.r += (targetR - pt.r) * 0.35 * dt;
        }
        if (pt.r < MIN_DISK_R + 0.015) pt.r = MIN_DISK_R + 0.015;
        if (pt.r > MAX_DISK_R - 0.015) pt.r = MAX_DISK_R - 0.015;
      }
      if (!isDemo) {
        this.recomputeMatch();
        this.checkMissionCompletion(dt);
      }
    }
    recomputeMatch() {
      const startBin = radiusToBin(0.14);
      const endBin = radiusToBin(0.9);
      let weightedError = 0;
      let totalWeight = 0;
      for (let i = startBin; i <= endBin; i++) {
        const target = this.targetProfile[i];
        const current = this.currentProfile[i];
        const base = this.baselineProfile[i];
        const isGapZone = base - target > 0.14 ? 2.6 : 1;
        weightedError += Math.abs(current - target) * isGapZone;
        totalWeight += isGapZone * Math.max(0.25, base);
      }
      const normErr = totalWeight > 0 ? weightedError / totalWeight : 1;
      const rawScore = Math.max(0, Math.min(100, (1 - normErr * 1.45) * 100));
      this.matchPercent = Math.round(rawScore);
    }
    checkMissionCompletion(dt) {
      if (this.missionCompleted) return;
      if (this.protoplanets.length === 0) {
        this.stormHoldSeconds = 0;
        return;
      }
      const meetsMatch = this.matchPercent >= this.mission.targetMatchPercent;
      const meetsCpd = this.mission.requireCpdPercent === void 0 || this.maxCpdPercent >= this.mission.requireCpdPercent;
      if (meetsMatch && meetsCpd) {
        const requiredHold = this.mission.stormHoldSeconds ?? 1.2;
        this.stormHoldSeconds += dt;
        if (this.stormHoldSeconds >= requiredHold) {
          this.missionCompleted = true;
          this.onMissionComplete?.();
        }
      } else {
        this.stormHoldSeconds = Math.max(0, this.stormHoldSeconds - dt * 0.7);
      }
    }
  };

  // src/renderer.ts
  function almaThermalColor(intensity) {
    const t = Math.max(0, Math.min(1, intensity));
    if (t < 0.25) {
      const k2 = t / 0.25;
      return [Math.round(6 + 98 * k2), Math.round(4 + 24 * k2), Math.round(10 + 4 * k2)];
    }
    if (t < 0.58) {
      const k2 = (t - 0.25) / 0.33;
      return [Math.round(104 + 128 * k2), Math.round(28 + 84 * k2), Math.round(14 + 10 * k2)];
    }
    if (t < 0.85) {
      const k2 = (t - 0.58) / 0.27;
      return [Math.round(232 + 23 * k2), Math.round(112 + 92 * k2), Math.round(24 + 54 * k2)];
    }
    const k = (t - 0.85) / 0.15;
    return [255, Math.round(204 + 44 * k), Math.round(78 + 135 * k)];
  }
  var DiskRenderer = class {
    canvas;
    ctx;
    profileCanvas;
    profileCtx;
    // Offscreen cached dust grain glow sprite & continuum disk buffer
    dustSprite;
    continuumCanvas;
    continuumCtx;
    continuumSize = 360;
    bgStars = [];
    width = 1280;
    height = 720;
    dpr = 1;
    centerX = 640;
    centerY = 360;
    diskRadiusPx = 260;
    showTargetOverlay = true;
    selectedPlanetId = null;
    hoverRadiusNorm = null;
    constructor(canvas, profileCanvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.profileCanvas = profileCanvas;
      const pCtx = profileCanvas.getContext("2d");
      if (!pCtx) throw new Error("Profile 2D context unavailable");
      this.profileCtx = pCtx;
      this.dustSprite = this.createDustGlowSprite();
      this.continuumCanvas = document.createElement("canvas");
      this.continuumCanvas.width = this.continuumSize;
      this.continuumCanvas.height = this.continuumSize;
      const cCtx = this.continuumCanvas.getContext("2d");
      if (!cCtx) throw new Error("Continuum 2D context unavailable");
      this.continuumCtx = cCtx;
      this.initBgStars();
      this.resize();
    }
    createDustGlowSprite() {
      const c = document.createElement("canvas");
      c.width = 16;
      c.height = 16;
      const g = c.getContext("2d");
      const grad = g.createRadialGradient(8, 8, 0.5, 8, 8, 8);
      grad.addColorStop(0, "rgba(255, 226, 150, 0.95)");
      grad.addColorStop(0.4, "rgba(255, 148, 38, 0.55)");
      grad.addColorStop(1, "rgba(180, 62, 12, 0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 16, 16);
      return c;
    }
    initBgStars() {
      let s = 918273;
      const rand = () => {
        s = s * 1664525 + 1013904223 >>> 0;
        return s / 4294967296;
      };
      this.bgStars = [];
      for (let i = 0; i < 110; i++) {
        this.bgStars.push({
          x: rand(),
          y: rand(),
          r: 0.5 + rand() * 1.3,
          a: 0.16 + rand() * 0.42,
          phase: rand() * Math.PI * 2
        });
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
      this.height = Math.max(240, Math.floor(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.centerX = this.width * 0.5;
      const isNarrow = this.width < 680;
      this.centerY = isNarrow ? this.height * 0.44 : this.height * 0.5;
      const topReserve = isNarrow ? 116 : 96;
      const bottomReserve = isNarrow ? 168 : 112;
      const availH = Math.max(180, this.height - topReserve - bottomReserve);
      const availW = Math.max(220, this.width - 36);
      this.diskRadiusPx = Math.min(availW * 0.48, availH * 0.5, 340);
    }
    screenToDisk(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left - this.centerX;
      const y = clientY - rect.top - this.centerY;
      const distPx = Math.hypot(x, y);
      const radiusNorm = distPx / Math.max(1, this.diskRadiusPx);
      let angle = Math.atan2(y, x);
      if (angle < 0) angle += Math.PI * 2;
      return { radiusNorm, angle, distPx };
    }
    findPlanetAt(sim, clientX, clientY, hitPx = 28) {
      const rect = this.canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      let best = null;
      let bestDist = hitPx;
      for (const p of sim.protoplanets) {
        const px = this.centerX + Math.cos(p.angle) * p.radiusNorm * this.diskRadiusPx;
        const py = this.centerY + Math.sin(p.angle) * p.radiusNorm * this.diskRadiusPx;
        const d = Math.hypot(mx - px, my - py);
        if (d < bestDist) {
          bestDist = d;
          best = p;
        }
      }
      return best;
    }
    render(sim) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#040308";
      ctx.fillRect(0, 0, this.width, this.height);
      const bgGrad = ctx.createRadialGradient(
        this.centerX,
        this.centerY,
        this.diskRadiusPx * 0.08,
        this.centerX,
        this.centerY,
        this.diskRadiusPx * 1.45
      );
      bgGrad.addColorStop(0, "rgba(92, 34, 8, 0.24)");
      bgGrad.addColorStop(0.65, "rgba(26, 12, 6, 0.10)");
      bgGrad.addColorStop(1, "rgba(4, 3, 8, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const st of this.bgStars) {
        const twinkle = 0.72 + 0.28 * Math.sin(sim.elapsed * 1.4 + st.phase);
        ctx.fillStyle = `rgba(235, 224, 210, ${(st.a * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x * this.width, st.y * this.height, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      this.drawInterferometerGrid(ctx, sim);
      this.drawContinuumDisk(ctx, sim);
      this.drawSpiralDensityWaves(ctx, sim);
      this.drawDustParticles(ctx, sim);
      if (sim.stormIntensity > 0.04) {
        this.drawDustStormOverlay(ctx, sim);
      }
      if (this.showTargetOverlay) {
        this.drawTargetOverlay(ctx, sim);
      }
      if (this.hoverRadiusNorm !== null && this.hoverRadiusNorm >= 0.14 && this.hoverRadiusNorm <= 0.89) {
        this.drawHoverGuide(ctx, sim, this.hoverRadiusNorm);
      }
      this.drawCentralStar(ctx, sim);
      for (const p of sim.protoplanets) {
        this.drawProtoplanet(ctx, sim, p, p.id === this.selectedPlanetId);
      }
      ctx.restore();
      this.renderProfileChart(sim);
    }
    drawInterferometerGrid(ctx, sim) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 170, 70, 0.06)";
      ctx.lineWidth = 1;
      const extent = this.diskRadiusPx * 1.12;
      ctx.beginPath();
      ctx.moveTo(this.centerX - extent, this.centerY);
      ctx.lineTo(this.centerX + extent, this.centerY);
      ctx.moveTo(this.centerX, this.centerY - extent);
      ctx.lineTo(this.centerX, this.centerY + extent);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, this.diskRadiusPx * 1.03, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillStyle = "rgba(190, 175, 165, 0.45)";
      ctx.textAlign = "center";
      const outerAu = `${sim.mission.maxAu} AU`;
      ctx.fillText(outerAu, this.centerX, this.centerY - this.diskRadiusPx * 1.05 - 3);
      ctx.restore();
    }
    drawContinuumDisk(ctx, sim) {
      const cCtx = this.continuumCtx;
      const S = this.continuumSize;
      const half = S * 0.5;
      cCtx.clearRect(0, 0, S, S);
      const ringStepPx = (MAX_DISK_R - MIN_DISK_R) * half / (RING_BINS - 1);
      for (let i = RING_BINS - 1; i >= 0; i--) {
        const rNorm = binToRadius(i);
        const val = sim.currentProfile[i];
        if (val < 0.03) continue;
        const [r, g, b] = almaThermalColor(val * 0.96);
        const alpha = Math.min(0.92, Math.pow(val, 0.78) * 0.88);
        cCtx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
        cCtx.lineWidth = Math.max(2.2, ringStepPx * 1.55);
        cCtx.beginPath();
        cCtx.arc(half, half, rNorm * half, 0, Math.PI * 2);
        cCtx.stroke();
      }
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const drawSize = this.diskRadiusPx * 2;
      ctx.drawImage(
        this.continuumCanvas,
        this.centerX - this.diskRadiusPx,
        this.centerY - this.diskRadiusPx,
        drawSize,
        drawSize
      );
      ctx.restore();
    }
    drawSpiralDensityWaves(ctx, sim) {
      if (sim.protoplanets.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of sim.protoplanets) {
        const hw = planetGapHalfWidth(p);
        const strength = Math.min(0.44, 0.14 + 0.08 * Math.sqrt(p.massMj));
        const segments = 24;
        this.drawWakeArm(ctx, p.radiusNorm, p.angle, 1, hw, strength, segments);
        this.drawWakeArm(ctx, p.radiusNorm, p.angle, -1, hw, strength * 0.85, segments);
      }
      ctx.restore();
    }
    drawWakeArm(ctx, rp, angleP, dir, hw, alpha, segments) {
      const maxSpan = dir === 1 ? Math.min(0.28, MAX_DISK_R - rp - 0.03) : Math.min(0.22, rp - MIN_DISK_R - 0.03);
      if (maxSpan <= 0.03) return;
      ctx.beginPath();
      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const r = rp + dir * (hw * 0.7 + u * maxSpan);
        const twist = -dir * Math.pow(u, 1.35) * 1.65;
        const theta = angleP + twist;
        const x = this.centerX + Math.cos(theta) * r * this.diskRadiusPx;
        const y = this.centerY + Math.sin(theta) * r * this.diskRadiusPx;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(255, 198, 92, ${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(2.5, this.diskRadiusPx * 0.018);
      ctx.lineCap = "round";
      ctx.stroke();
    }
    drawDustParticles(ctx, sim) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const cx = this.centerX;
      const cy = this.centerY;
      const rad = this.diskRadiusPx;
      const sprite = this.dustSprite;
      for (let i = 0; i < sim.particles.length; i++) {
        const pt = sim.particles[i];
        const bin = radiusToBin(pt.r);
        const localDensity = sim.currentProfile[bin];
        if (localDensity < 0.07) continue;
        const x = cx + Math.cos(pt.theta) * pt.r * rad;
        const y = cy + Math.sin(pt.theta) * pt.r * rad;
        const sz = pt.size * (0.85 + 0.55 * localDensity) * 2.1;
        ctx.globalAlpha = Math.min(0.82, pt.brightness * localDensity * 0.72);
        ctx.drawImage(sprite, x - sz * 0.5, y - sz * 0.5, sz, sz);
      }
      ctx.restore();
    }
    drawDustStormOverlay(ctx, sim) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const waves = 4;
      for (let w = 0; w < waves; w++) {
        const phase = (sim.elapsed * 0.28 + w / waves) % 1;
        const rNorm = MAX_DISK_R - phase * (MAX_DISK_R - MIN_DISK_R);
        const alpha = sim.stormIntensity * Math.sin(phase * Math.PI) * 0.24;
        ctx.strokeStyle = `rgba(255, 108, 48, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 5;
        ctx.setLineDash([16, 12]);
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, rNorm * this.diskRadiusPx, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawTargetOverlay(ctx, sim) {
      ctx.save();
      ctx.strokeStyle = "rgba(77, 232, 255, 0.58)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.font = '11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(135, 240, 255, 0.85)";
      ctx.textAlign = "left";
      for (const gap of sim.mission.targetGaps) {
        const rPx = gap.radiusNorm * this.diskRadiusPx;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, rPx, 0, Math.PI * 2);
        ctx.stroke();
        const lx = this.centerX + Math.cos(-0.68) * rPx + 6;
        const ly = this.centerY + Math.sin(-0.68) * rPx - 4;
        const tw = ctx.measureText(gap.auLabel).width;
        ctx.fillStyle = "rgba(6, 5, 12, 0.78)";
        ctx.fillRect(lx - 4, ly - 11, tw + 8, 15);
        ctx.fillStyle = "rgba(135, 240, 255, 0.96)";
        ctx.fillText(gap.auLabel, lx, ly);
      }
      ctx.restore();
    }
    drawHoverGuide(ctx, sim, rNorm) {
      ctx.save();
      const rPx = rNorm * this.diskRadiusPx;
      ctx.strokeStyle = "rgba(255, 224, 125, 0.42)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, rPx, 0, Math.PI * 2);
      ctx.stroke();
      const au = (rNorm * sim.mission.maxAu).toFixed(1);
      ctx.font = '11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(255, 232, 160, 0.88)";
      ctx.textAlign = "center";
      ctx.fillText(`${au} AU`, this.centerX, this.centerY - rPx - 6);
      ctx.restore();
    }
    drawCentralStar(ctx, sim) {
      const pulse = 1 + 0.05 * Math.sin(sim.elapsed * 2.4);
      const starR = Math.max(9, this.diskRadiusPx * 0.055) * pulse;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(
        this.centerX,
        this.centerY,
        starR * 0.15,
        this.centerX,
        this.centerY,
        starR * 3.8
      );
      glow.addColorStop(0, "rgba(255, 252, 238, 1)");
      glow.addColorStop(0.26, "rgba(255, 212, 118, 0.9)");
      glow.addColorStop(0.58, "rgba(255, 132, 32, 0.35)");
      glow.addColorStop(1, "rgba(180, 56, 12, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, starR * 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawProtoplanet(ctx, sim, p, selected) {
      const px = this.centerX + Math.cos(p.angle) * p.radiusNorm * this.diskRadiusPx;
      const py = this.centerY + Math.sin(p.angle) * p.radiusNorm * this.diskRadiusPx;
      const bodyR = Math.max(5.5, 5 + Math.pow(p.massMj, 0.38) * 3);
      ctx.save();
      if (p.cpdProgress > 0.1) {
        const cpdOuter = bodyR * (1.8 + p.cpdProgress * 1.45);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.moonPhase * 0.45);
        ctx.globalCompositeOperation = "lighter";
        const cpdGrad = ctx.createRadialGradient(0, 0, bodyR * 0.9, 0, 0, cpdOuter);
        cpdGrad.addColorStop(0, `rgba(255, 240, 185, ${(0.55 * p.cpdProgress).toFixed(3)})`);
        cpdGrad.addColorStop(0.55, `rgba(255, 168, 56, ${(0.48 * p.cpdProgress).toFixed(3)})`);
        cpdGrad.addColorStop(0.85, `rgba(77, 232, 255, ${(0.28 * p.cpdProgress).toFixed(3)})`);
        cpdGrad.addColorStop(1, "rgba(77, 232, 255, 0)");
        ctx.fillStyle = cpdGrad;
        ctx.beginPath();
        ctx.arc(0, 0, cpdOuter, 0, Math.PI * 2);
        ctx.fill();
        const moonCount = p.cpdProgress > 0.6 ? 3 : p.cpdProgress > 0.35 ? 2 : 1;
        for (let m = 0; m < moonCount; m++) {
          const mAngle = p.moonPhase * (1.2 + m * 0.5) + m * 2.1;
          const mDist = bodyR * (1.4 + m * 0.55);
          ctx.fillStyle = "#e8fbff";
          ctx.beginPath();
          ctx.arc(Math.cos(mAngle) * mDist, Math.sin(mAngle) * mDist, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      const coreGrad = ctx.createRadialGradient(px - bodyR * 0.25, py - bodyR * 0.25, 1, px, py, bodyR);
      coreGrad.addColorStop(0, "#fff9e6");
      coreGrad.addColorStop(0.55, "#ffba52");
      coreGrad.addColorStop(1, "#c95616");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(px, py, bodyR, 0, Math.PI * 2);
      ctx.fill();
      if (selected) {
        const ringR = bodyR + 9 + Math.sin(sim.elapsed * 5) * 1.5;
        ctx.strokeStyle = "#4de8ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, ringR, 0, Math.PI * 2);
        ctx.stroke();
        const au = (p.radiusNorm * sim.mission.maxAu).toFixed(1);
        ctx.font = 'bold 11px "Space Mono", monospace';
        ctx.fillStyle = "#e6fbff";
        ctx.textAlign = "center";
        ctx.fillText(`${p.massMj.toFixed(1)} M_J \u2022 ${au} AU`, px, py - ringR - 6);
      }
      ctx.restore();
    }
    renderProfileChart(sim) {
      const ctx = this.profileCtx;
      const w = this.profileCanvas.width;
      const h = this.profileCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h - 10);
      ctx.lineTo(w, h - 10);
      ctx.stroke();
      const startBin = radiusToBin(0.14);
      const endBin = radiusToBin(0.9);
      const span = Math.max(1, endBin - startBin);
      ctx.beginPath();
      ctx.moveTo(0, h - 10);
      for (let i = startBin; i <= endBin; i++) {
        const x = (i - startBin) / span * w;
        const y = h - 10 - Math.min(1.08, sim.currentProfile[i]) * (h - 18);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h - 10);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, 0, 0, h);
      fillGrad.addColorStop(0, "rgba(255, 178, 64, 0.45)");
      fillGrad.addColorStop(1, "rgba(255, 110, 28, 0.04)");
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.beginPath();
      for (let i = startBin; i <= endBin; i++) {
        const x = (i - startBin) / span * w;
        const y = h - 10 - Math.min(1.08, sim.currentProfile[i]) * (h - 18);
        if (i === startBin) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#ffbe4f";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = startBin; i <= endBin; i++) {
        const x = (i - startBin) / span * w;
        const y = h - 10 - Math.min(1.08, sim.targetProfile[i]) * (h - 18);
        if (i === startBin) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#4de8ff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
      for (const p of sim.protoplanets) {
        const u = (p.radiusNorm - 0.14) / (0.9 - 0.14);
        const x = Math.max(3, Math.min(w - 3, u * w));
        ctx.fillStyle = p.id === this.selectedPlanetId ? "#4de8ff" : "#ffe07d";
        ctx.beginPath();
        ctx.arc(x, h - 5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  // src/storage.ts
  var SAVE_KEY = "protoplanet_gap_carver_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedMissions: [],
    bestMatchByMission: {},
    unlockedPapers: [],
    passedQuizzes: [],
    seenConcepts: [],
    tutorialCompleted: false,
    researchPoints: 0
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    return {
      schemaVersion: 1,
      completedMissions: Array.isArray(raw.completedMissions) ? raw.completedMissions : [],
      bestMatchByMission: raw.bestMatchByMission && typeof raw.bestMatchByMission === "object" ? { ...raw.bestMatchByMission } : {},
      unlockedPapers: Array.isArray(raw.unlockedPapers) ? raw.unlockedPapers : [],
      passedQuizzes: Array.isArray(raw.passedQuizzes) ? raw.passedQuizzes : [],
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
      tutorialCompleted: Boolean(raw.tutorialCompleted),
      researchPoints: Number.isFinite(raw.researchPoints) ? Number(raw.researchPoints) : 0
    };
  }
  async function persistSave(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({
        [SAVE_KEY]: getSnapshot()
      }),
      { intervalMs: 12e3 }
    );
  }

  // src/main.ts
  var ProtoplanetGapCarverApp = class {
    sim;
    renderer;
    audio = new ObservatoryAudio();
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    paused = false;
    modalOpen = false;
    tutorialStep = -1;
    // -1 = inactive, 0..3 = active step
    isCoarsePointer = false;
    // Dragging state for fine-tuning a protoplanet's orbital radius
    draggingPlanetId = null;
    pointerMovedDuringDrag = false;
    dragStartX = 0;
    dragStartY = 0;
    // DOM refs
    simCanvas;
    profileCanvas;
    titleOverlay;
    hudOverlay;
    titleProgressEl;
    titleControlHintEl;
    missionTagEl;
    missionNameEl;
    matchValEl;
    planetsValEl;
    papersValEl;
    objectiveTextEl;
    stormBannerEl;
    tutorialCardEl;
    tutorialStepBadgeEl;
    tutorialTitleEl;
    tutorialBodyEl;
    tutorialNextBtn;
    dockIdleEl;
    dockSelectedEl;
    dockPromptEl;
    selPlanetNameEl;
    selPlanetAuEl;
    selPlanetCpdEl;
    selMassValEl;
    massSliderEl;
    overlayToggleBtn;
    speedBtn;
    muteBtn;
    modalBackdropEl;
    modalTagEl;
    modalTitleEl;
    modalBodyEl;
    modalFooterEl;
    lastFrameTs = 0;
    rafId = 0;
    pendingConceptQueue = [];
    hudTickAccum = 0;
    constructor() {
      this.simCanvas = document.getElementById("sim-canvas");
      this.profileCanvas = document.getElementById("profile-canvas");
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudOverlay = document.getElementById("hud-overlay");
      this.titleProgressEl = document.getElementById("title-progress-summary");
      this.titleControlHintEl = document.getElementById("title-control-hint");
      this.missionTagEl = document.getElementById("hud-mission-tag");
      this.missionNameEl = document.getElementById("hud-mission-name");
      this.matchValEl = document.getElementById("hud-match-val");
      this.planetsValEl = document.getElementById("hud-planets-val");
      this.papersValEl = document.getElementById("hud-papers-val");
      this.objectiveTextEl = document.getElementById("hud-objective-text");
      this.stormBannerEl = document.getElementById("hud-storm-banner");
      this.tutorialCardEl = document.getElementById("tutorial-card");
      this.tutorialStepBadgeEl = document.getElementById("tutorial-step-badge");
      this.tutorialTitleEl = document.getElementById("tutorial-title");
      this.tutorialBodyEl = document.getElementById("tutorial-body");
      this.tutorialNextBtn = document.getElementById("btn-tutorial-next");
      this.dockIdleEl = document.getElementById("dock-idle");
      this.dockSelectedEl = document.getElementById("dock-selected");
      this.dockPromptEl = document.getElementById("dock-prompt-text");
      this.selPlanetNameEl = document.getElementById("sel-planet-name");
      this.selPlanetAuEl = document.getElementById("sel-planet-au");
      this.selPlanetCpdEl = document.getElementById("sel-planet-cpd");
      this.selMassValEl = document.getElementById("sel-mass-val");
      this.massSliderEl = document.getElementById("mass-slider");
      this.overlayToggleBtn = document.getElementById("btn-overlay-toggle");
      this.speedBtn = document.getElementById("btn-speed");
      this.muteBtn = document.getElementById("btn-mute");
      this.modalBackdropEl = document.getElementById("modal-backdrop");
      this.modalTagEl = document.getElementById("modal-tag");
      this.modalTitleEl = document.getElementById("modal-title");
      this.modalBodyEl = document.getElementById("modal-body");
      this.modalFooterEl = document.getElementById("modal-footer");
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.updateDeviceAwareCopy();
      this.sim = new DiskSimulation(MISSIONS[0]);
      this.sim.loadMission(MISSIONS[0], true);
      this.renderer = new DiskRenderer(this.simCanvas, this.profileCanvas);
      this.bindSimulationCallbacks();
      this.bindUiEvents();
      this.bindCanvasEvents();
      this.registerWindowHandle();
      window.addEventListener("resize", () => this.renderer.resize());
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
      this.boot();
    }
    async boot() {
      this.audio.preload();
      this.save = await hydrateSave();
      this.updateTitleProgressSummary();
      this.updateMuteButton();
      attachAutoSave(() => this.save);
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {
        });
      }
      this.renderer.resize();
      this.lastFrameTs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameTs) / 1e3));
        this.lastFrameTs = now;
        if (!this.paused) {
          this.stepFrame(dt);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    stepFrame(dt) {
      const isDemo = this.screen === "title";
      this.sim.step(dt, isDemo);
      this.renderer.render(this.sim);
      if (this.screen === "playing") {
        this.hudTickAccum += dt;
        if (this.hudTickAccum >= 0.12) {
          this.hudTickAccum = 0;
          this.refreshHud();
        }
      }
    }
    updateDeviceAwareCopy() {
      const verb = this.isCoarsePointer ? "Tap" : "Click";
      this.titleControlHintEl.textContent = `${verb} anywhere in the glowing dust disk to place a baby protoplanet`;
      this.dockPromptEl.textContent = `${verb} in the disk to place a protoplanet, or drag one to tune its orbit`;
    }
    updateTitleProgressSummary() {
      const papers = this.save.unlockedPapers.length;
      const missions = this.save.completedMissions.length;
      if (papers === 0 && missions === 0) {
        this.titleProgressEl.textContent = "";
        return;
      }
      this.titleProgressEl.textContent = `MISSIONS CLEARED: ${missions}/${MISSIONS.length}  \u2022  PAPERS PUBLISHED: ${papers}/${RESEARCH_PAPERS.length}  \u2022  RESEARCH PTS: ${this.save.researchPoints}`;
    }
    bindSimulationCallbacks() {
      this.sim.onGapCleared = () => {
        this.audio.play("gap_clear");
        this.enqueueConcept("annular_gaps");
        if (this.sim.protoplanets.length >= 1) {
          this.enqueueConcept("spiral_waves");
        }
      };
      this.sim.onCpdMilestone = () => {
        this.enqueueConcept("moon_disks");
      };
      this.sim.onStormStart = () => {
        this.audio.play("storm");
        this.enqueueConcept("dust_storms");
      };
      this.sim.onMissionComplete = () => {
        this.handleMissionComplete();
      };
    }
    bindUiEvents() {
      const unlock = () => this.audio.unlockAndStartBgm();
      document.getElementById("btn-start")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.startMission(MISSIONS[0].id);
      });
      document.getElementById("btn-title-missions")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.openMissionsModal();
      });
      document.getElementById("btn-missions")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.openMissionsModal();
      });
      document.getElementById("btn-quiz")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.openQuizModal(this.sim.mission.quizId);
      });
      document.getElementById("btn-papers")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.openPapersModal();
      });
      document.getElementById("btn-guide")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.openFieldGuideModal();
      });
      this.muteBtn.addEventListener("click", () => {
        unlock();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.overlayToggleBtn.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.renderer.showTargetOverlay = !this.renderer.showTargetOverlay;
        this.updateOverlayToggleBtn();
      });
      this.speedBtn.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.sim.timeScale = this.sim.timeScale === 1 ? 2 : 1;
        this.speedBtn.textContent = `${this.sim.timeScale}x Speed`;
        this.speedBtn.classList.toggle("active", this.sim.timeScale > 1);
      });
      document.getElementById("btn-clear-disk")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.sim.clearProtoplanets();
        this.selectPlanet(null);
        this.refreshHud();
      });
      this.massSliderEl.addEventListener("input", () => {
        unlock();
        const val = parseFloat(this.massSliderEl.value);
        this.setSelectedMass(val);
      });
      document.getElementById("btn-remove-planet")?.addEventListener("click", () => {
        unlock();
        if (this.renderer.selectedPlanetId !== null) {
          this.audio.play("click");
          this.sim.removeProtoplanet(this.renderer.selectedPlanetId);
          this.selectPlanet(null);
          this.refreshHud();
        }
      });
      document.getElementById("btn-deselect-planet")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.selectPlanet(null);
      });
      this.tutorialNextBtn.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.advanceTutorial();
      });
      document.getElementById("btn-tutorial-skip")?.addEventListener("click", () => {
        unlock();
        this.audio.play("click");
        this.skipTutorial();
      });
      document.getElementById("btn-modal-close")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
      this.modalBackdropEl.addEventListener("click", (e) => {
        if (e.target === this.modalBackdropEl) {
          this.closeModal();
        }
      });
    }
    bindCanvasEvents() {
      this.simCanvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing" || this.modalOpen) return;
        if (e.pointerType === "touch") {
          this.isCoarsePointer = true;
          this.updateDeviceAwareCopy();
        }
        const hit = this.renderer.findPlanetAt(this.sim, e.clientX, e.clientY, this.isCoarsePointer ? 34 : 26);
        if (hit) {
          this.selectPlanet(hit.id);
          this.draggingPlanetId = hit.id;
          this.pointerMovedDuringDrag = false;
          this.dragStartX = e.clientX;
          this.dragStartY = e.clientY;
          this.simCanvas.setPointerCapture?.(e.pointerId);
          this.audio.play("click", 1.1);
          return;
        }
        const { radiusNorm, angle } = this.renderer.screenToDisk(e.clientX, e.clientY);
        if (radiusNorm >= 0.13 && radiusNorm <= 0.91) {
          const defaultMass = this.sim.mission.id === "pds_70_moons" ? 3.5 : 1.6;
          const added = this.placeProtoplanetInternal(radiusNorm, angle, defaultMass);
          if (!added && this.sim.protoplanets.length >= this.sim.mission.maxPlanets) {
            this.dockPromptEl.textContent = `Max ${this.sim.mission.maxPlanets} planets reached \u2014 select one to adjust mass or remove`;
          }
        }
      });
      this.simCanvas.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing" || this.modalOpen) {
          this.renderer.hoverRadiusNorm = null;
          return;
        }
        const { radiusNorm, angle } = this.renderer.screenToDisk(e.clientX, e.clientY);
        if (this.draggingPlanetId !== null) {
          if (Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 6) {
            this.pointerMovedDuringDrag = true;
          }
          if (this.pointerMovedDuringDrag) {
            this.sim.moveProtoplanet(this.draggingPlanetId, radiusNorm, angle);
            this.refreshInspector();
          }
          return;
        }
        if (e.pointerType !== "touch" && radiusNorm >= 0.14 && radiusNorm <= 0.89) {
          this.renderer.hoverRadiusNorm = radiusNorm;
        } else {
          this.renderer.hoverRadiusNorm = null;
        }
      });
      const endDrag = () => {
        this.draggingPlanetId = null;
      };
      this.simCanvas.addEventListener("pointerup", endDrag);
      this.simCanvas.addEventListener("pointercancel", endDrag);
      this.simCanvas.addEventListener("pointerleave", () => {
        this.renderer.hoverRadiusNorm = null;
        this.draggingPlanetId = null;
      });
    }
    handleKeyDown(e) {
      if (e.key === "Escape" && this.modalOpen) {
        this.closeModal();
        return;
      }
      if (this.screen !== "playing" || this.modalOpen) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        if (this.renderer.selectedPlanetId !== null) {
          this.sim.removeProtoplanet(this.renderer.selectedPlanetId);
          this.selectPlanet(null);
          this.refreshHud();
        }
      } else if (e.key === "m" || e.key === "M") {
        this.audio.toggleMute();
        this.updateMuteButton();
      }
    }
    startMission(missionId) {
      const mission = getMissionById(missionId);
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.hudOverlay.classList.remove("hidden");
      this.closeModal();
      this.sim.loadMission(mission, false);
      this.renderer.showTargetOverlay = mission.showTargetOverlayByDefault;
      this.selectPlanet(null);
      this.updateOverlayToggleBtn();
      this.missionTagEl.textContent = mission.category;
      this.missionNameEl.textContent = mission.name;
      this.objectiveTextEl.textContent = mission.objectiveText;
      this.stormBannerEl.classList.add("hidden");
      this.refreshHud();
      this.renderer.resize();
      if (mission.id === "hl_tauri_starter" && !this.save.tutorialCompleted) {
        this.tutorialStep = 0;
        this.renderTutorialCard();
      } else {
        this.tutorialStep = -1;
        this.tutorialCardEl.classList.add("hidden");
        if (mission.unlockConcept) {
          this.enqueueConcept(mission.unlockConcept);
        }
      }
    }
    placeProtoplanetInternal(radiusNorm, angle, massMj) {
      const p = this.sim.addProtoplanet(radiusNorm, angle, massMj);
      if (!p) return null;
      this.audio.play("place");
      this.selectPlanet(p.id);
      this.refreshHud();
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.renderTutorialCard();
      }
      return p.id;
    }
    selectPlanet(id) {
      this.renderer.selectedPlanetId = id;
      this.refreshInspector();
    }
    setSelectedMass(massMj) {
      if (this.renderer.selectedPlanetId === null) return;
      this.sim.setProtoplanetMass(this.renderer.selectedPlanetId, massMj);
      this.audio.play("mass", 0.85 + massMj / 10 * 0.4);
      this.refreshInspector();
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.renderTutorialCard();
      }
    }
    refreshInspector() {
      const selected = this.sim.protoplanets.find((p) => p.id === this.renderer.selectedPlanetId) ?? null;
      if (!selected) {
        this.dockIdleEl.classList.remove("hidden");
        this.dockSelectedEl.classList.add("hidden");
        return;
      }
      this.dockIdleEl.classList.add("hidden");
      this.dockSelectedEl.classList.remove("hidden");
      const au = (selected.radiusNorm * this.sim.mission.maxAu).toFixed(1);
      const cpd = Math.round(selected.cpdProgress * 100);
      this.selPlanetNameEl.textContent = selected.name;
      this.selPlanetAuEl.textContent = `${au} AU`;
      this.selPlanetCpdEl.textContent = `Moon-Disk: ${cpd}%`;
      this.selMassValEl.textContent = `${selected.massMj.toFixed(1)} M_J`;
      this.massSliderEl.value = String(selected.massMj);
    }
    refreshHud() {
      this.matchValEl.textContent = `${this.sim.matchPercent}%`;
      this.planetsValEl.textContent = `${this.sim.protoplanets.length} / ${this.sim.mission.maxPlanets}`;
      this.papersValEl.textContent = `${this.save.unlockedPapers.length} / ${RESEARCH_PAPERS.length}`;
      const m = this.sim.mission;
      if (m.hasDustStorm && m.stormHoldSeconds) {
        const hold = Math.min(m.stormHoldSeconds, this.sim.stormHoldSeconds).toFixed(1);
        this.objectiveTextEl.textContent = `Hold ${m.targetMatchPercent}% ALMA Match during Storm (${hold}s / ${m.stormHoldSeconds}s)`;
      } else if (m.requireCpdPercent) {
        this.objectiveTextEl.textContent = `ALMA Match ${this.sim.matchPercent}%/${m.targetMatchPercent}%  \u2022  Moon-Disk ${this.sim.maxCpdPercent}%/${m.requireCpdPercent}%`;
      } else {
        this.objectiveTextEl.textContent = m.objectiveText;
      }
      this.stormBannerEl.classList.toggle("hidden", !this.sim.stormActive);
      if (this.renderer.selectedPlanetId !== null) {
        this.refreshInspector();
      }
      if (!this.modalOpen && this.tutorialStep === -1 && this.pendingConceptQueue.length > 0) {
        const nextConcept = this.pendingConceptQueue.shift();
        this.showConceptModal(nextConcept);
      }
    }
    updateOverlayToggleBtn() {
      const on = this.renderer.showTargetOverlay;
      this.overlayToggleBtn.textContent = `ALMA Scan: ${on ? "ON" : "OFF"}`;
      this.overlayToggleBtn.classList.toggle("active", on);
    }
    updateMuteButton() {
      this.muteBtn.textContent = this.audio.isMuted() ? "Audio: OFF" : "Audio: ON";
    }
    // ===== ONBOARDING TUTORIAL =====
    renderTutorialCard() {
      if (this.tutorialStep < 0 || this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.tutorialCardEl.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.tutorialStepBadgeEl.textContent = `STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
      this.tutorialTitleEl.textContent = step.title;
      this.tutorialBodyEl.textContent = step.body;
      this.tutorialNextBtn.textContent = step.nextLabel;
      this.tutorialCardEl.classList.remove("hidden");
    }
    advanceTutorial() {
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
        this.renderTutorialCard();
      } else {
        this.skipTutorial();
      }
    }
    skipTutorial() {
      this.tutorialStep = -1;
      this.tutorialCardEl.classList.add("hidden");
      this.save.tutorialCompleted = true;
      persistSave(this.save);
    }
    // ===== CONCEPT DISCOVERY POP-UPS =====
    enqueueConcept(id) {
      if (this.save.seenConcepts.includes(id)) return;
      if (!this.pendingConceptQueue.includes(id)) {
        this.pendingConceptQueue.push(id);
      }
    }
    showConceptModal(id) {
      const c = CONCEPTS[id];
      if (!c) return;
      if (!this.save.seenConcepts.includes(id)) {
        this.save.seenConcepts.push(id);
        this.save.researchPoints += 25;
        persistSave(this.save);
      }
      this.openModal(
        `DISCOVERY \u2022 ${c.tag}`,
        c.title,
        `
        <div class="concept-box">
          <span class="concept-box-label">PLAIN-ENGLISH DEFINITION</span>
          <p>${c.plainEnglish}</p>
        </div>
        <p>${c.summary}</p>
        <div class="concept-box real-world">
          <span class="concept-box-label">REAL-WORLD ALMA CONNECTION</span>
          <p>${c.realWorldAlma}</p>
        </div>
      `,
        [{ label: "Continue Observing", primary: true, onClick: () => this.closeModal() }]
      );
    }
    // ===== MISSION COMPLETE & RESEARCH PAPER PUBLISH =====
    handleMissionComplete() {
      const m = this.sim.mission;
      const isNewCompletion = !this.save.completedMissions.includes(m.id);
      if (isNewCompletion) {
        this.save.completedMissions.push(m.id);
        this.save.researchPoints += 100;
      }
      const prevBest = this.save.bestMatchByMission[m.id] ?? 0;
      this.save.bestMatchByMission[m.id] = Math.max(prevBest, this.sim.matchPercent);
      const paper = RESEARCH_PAPERS.find((p) => p.id === m.paperId);
      const newlyPublished = paper && !this.save.unlockedPapers.includes(paper.id);
      if (paper && newlyPublished) {
        this.save.unlockedPapers.push(paper.id);
        this.save.researchPoints += 75;
      }
      persistSave(this.save);
      this.audio.play("paper");
      this.refreshHud();
      const nextMission = MISSIONS.find((x) => x.order === m.order + 1);
      const paperHtml = paper ? `
        <div class="concept-box">
          <span class="concept-box-label">${newlyPublished ? "NEW RESEARCH PAPER PUBLISHED!" : "RESEARCH PAPER ARCHIVED"} \u2022 ${paper.number}</span>
          <p><strong>${paper.title}</strong></p>
          <p style="margin-top:4px;font-size:13px;color:#cfc4bc;">${paper.abstractText}</p>
        </div>
      ` : "";
      const actions = [
        {
          label: "Take Data Quiz (+50 pts)",
          onClick: () => this.openQuizModal(m.quizId)
        }
      ];
      if (nextMission) {
        actions.push({
          label: `Next: ${nextMission.starName}`,
          primary: true,
          onClick: () => this.startMission(nextMission.id)
        });
      } else {
        actions.push({
          label: "View Published Papers",
          primary: true,
          onClick: () => this.openPapersModal()
        });
      }
      this.openModal(
        "OBSERVATION COMPLETE",
        `${m.name} \u2014 ${this.sim.matchPercent}% Match!`,
        `
        <p>Outstanding millimeter-wave astronomy! Your carved annular gaps and orbiting protoplanets matched the real ALMA observation profile.</p>
        ${paperHtml}
      `,
        actions
      );
    }
    // ===== MISSIONS SELECTOR MODAL =====
    openMissionsModal() {
      const cardsHtml = MISSIONS.map((m) => {
        const done = this.save.completedMissions.includes(m.id);
        const best = this.save.bestMatchByMission[m.id];
        const active = this.screen === "playing" && this.sim.mission.id === m.id;
        return `
        <div class="list-item-card ${active ? "active-mission" : ""}">
          <div class="item-top-row">
            <span class="item-title">${m.order}. ${m.name}</span>
            <span class="item-badge ${done ? "success" : ""}">${done ? `CLEARED (${best ?? m.targetMatchPercent}%)` : m.category}</span>
          </div>
          <p class="item-desc">${m.briefing}</p>
          <div style="margin-top:6px;">
            <button class="btn-secondary btn-small" data-launch-mission="${m.id}" type="button">
              ${active ? "Restart Disk" : "Observe Disk"}
            </button>
          </div>
        </div>
      `;
      }).join("");
      this.openModal("ALMA OBSERVATORY TARGETS", "Select a Protoplanetary Disk", `<div class="card-list">${cardsHtml}</div>`, [
        { label: "Close", onClick: () => this.closeModal() }
      ]);
      this.modalBodyEl.querySelectorAll("[data-launch-mission]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.play("click");
          const id = btn.dataset.launchMission;
          this.startMission(id);
        });
      });
    }
    // ===== STELLAR DATA MATCHING QUIZ MODAL =====
    openQuizModal(quizId) {
      const q = QUIZZES.find((item) => item.id === quizId) ?? QUIZZES[0];
      const alreadyPassed = this.save.passedQuizzes.includes(q.id);
      const optionsHtml = q.options.map(
        (opt, idx) => `<button class="quiz-option" type="button" data-quiz-opt="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`
      ).join("");
      this.openModal(
        `STELLAR DATA QUIZ ${alreadyPassed ? "\u2022 PASSED" : ""}`,
        q.title,
        `
        <p><strong>${q.question}</strong></p>
        <div class="quiz-options">${optionsHtml}</div>
        <div id="quiz-feedback-box" class="quiz-feedback hidden"></div>
      `,
        [{ label: "Back to Disk", primary: true, onClick: () => this.closeModal() }]
      );
      const optButtons = Array.from(this.modalBodyEl.querySelectorAll("[data-quiz-opt]"));
      const fbEl = this.modalBodyEl.querySelector("#quiz-feedback-box");
      optButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.quizOpt);
          const isCorrect = chosen === q.correctIndex;
          optButtons.forEach((b, i) => {
            b.disabled = true;
            if (i === q.correctIndex) b.classList.add("correct");
            else if (i === chosen && !isCorrect) b.classList.add("wrong");
          });
          if (isCorrect) {
            this.audio.play("quiz_right");
            if (!this.save.passedQuizzes.includes(q.id)) {
              this.save.passedQuizzes.push(q.id);
              this.save.researchPoints += 50;
              persistSave(this.save);
              this.refreshHud();
            }
            fbEl.innerHTML = `<strong>Correct! (+50 Research Pts)</strong> ${q.explanation}`;
          } else {
            this.audio.play("quiz_wrong");
            fbEl.innerHTML = `<strong>Good try!</strong> ${q.explanation}`;
          }
          fbEl.classList.remove("hidden");
        });
      });
    }
    // ===== RESEARCH PAPERS MILESTONE JOURNAL =====
    openPapersModal() {
      const html = RESEARCH_PAPERS.map((p) => {
        const unlocked = this.save.unlockedPapers.includes(p.id);
        return `
        <div class="list-item-card ${unlocked ? "unlocked-paper" : "locked"}">
          <div class="item-top-row">
            <span class="item-title">${p.title}</span>
            <span class="item-badge ${unlocked ? "success" : ""}">${unlocked ? "PUBLISHED" : "LOCKED"}</span>
          </div>
          <p class="item-desc" style="color:#4de8ff;font-family:var(--font-mono);font-size:11px;">${p.number} &bull; ${p.journalLine}</p>
          <p class="item-desc">${unlocked ? p.abstractText : `Unlock: ${p.unlockRequirement}`}</p>
          ${unlocked ? `<p class="item-desc" style="color:#ffbe4f;font-size:12px;">${p.realWorldLink}</p>` : ""}
        </div>
      `;
      }).join("");
      this.openModal(
        `PUBLISHED RESEARCH (${this.save.unlockedPapers.length}/${RESEARCH_PAPERS.length})`,
        "Observatory Research Papers",
        `<div class="card-list">${html}</div>`,
        [{ label: "Close", primary: true, onClick: () => this.closeModal() }]
      );
    }
    // ===== K-12 ASTRONOMY FIELD GUIDE (GLOSSARY) =====
    openFieldGuideModal() {
      const html = Object.values(CONCEPTS).map(
        (c) => `
          <div class="list-item-card">
            <div class="item-top-row">
              <span class="item-title">${c.title}</span>
              <span class="item-badge">${c.tag}</span>
            </div>
            <p class="item-desc"><strong>In plain words:</strong> ${c.plainEnglish}</p>
            <p class="item-desc">${c.realWorldAlma}</p>
          </div>
        `
      ).join("");
      this.openModal(
        "STUDENT & PARENT FIELD GUIDE",
        "ALMA Radio Astronomy Glossary",
        `<div class="card-list">${html}</div>`,
        [{ label: "Close", primary: true, onClick: () => this.closeModal() }]
      );
    }
    openModal(tag, title, bodyHtml, actions) {
      this.modalOpen = true;
      this.modalTagEl.textContent = tag;
      this.modalTitleEl.textContent = title;
      this.modalBodyEl.innerHTML = bodyHtml;
      this.modalFooterEl.innerHTML = "";
      for (const act of actions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = act.primary ? "btn-primary btn-small" : "btn-secondary btn-small";
        btn.textContent = act.label;
        btn.addEventListener("click", act.onClick);
        this.modalFooterEl.appendChild(btn);
      }
      this.modalBackdropEl.classList.remove("hidden");
    }
    closeModal() {
      this.modalOpen = false;
      this.modalBackdropEl.classList.add("hidden");
    }
    // ===== DETERMINISTIC WINDOW.GAME HANDLE =====
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.save.researchPoints + this.sim.matchPercent,
        lives: 3,
        player: {
          missionId: this.sim.mission.id,
          selectedPlanetId: this.renderer.selectedPlanetId,
          protoplanetCount: this.sim.protoplanets.length
        },
        missionId: this.sim.mission.id,
        matchPercent: this.sim.matchPercent,
        maxCpdPercent: this.sim.maxCpdPercent,
        stormActive: this.sim.stormActive,
        stormHoldProgress: Number(this.sim.stormHoldSeconds.toFixed(2)),
        papersUnlocked: this.save.unlockedPapers.length,
        quizzesPassed: this.save.passedQuizzes.length,
        tutorialStep: this.tutorialStep,
        paused: this.paused
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.02));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepFrame(dt);
          }
          self.refreshHud();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastFrameTs = performance.now();
        },
        startMission(id) {
          self.startMission(id);
        },
        placeProtoplanet(radiusNorm, angleRad = 0.7, massMj = 1.8) {
          return self.placeProtoplanetInternal(radiusNorm, angleRad, massMj);
        },
        setSelectedMass(massMj) {
          self.setSelectedMass(massMj);
        },
        skipTutorial() {
          self.skipTutorial();
        },
        openQuiz() {
          self.openQuizModal(self.sim.mission.quizId);
        },
        openPapers() {
          self.openPapersModal();
        }
      };
    }
  };
  new ProtoplanetGapCarverApp();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9taXNzaW9ucy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwbGFjZSdcbiAgfCAnbWFzcydcbiAgfCAnZ2FwX2NsZWFyJ1xuICB8ICdzdG9ybSdcbiAgfCAncXVpel9yaWdodCdcbiAgfCAncXVpel93cm9uZydcbiAgfCAncGFwZXInXG4gIHwgJ2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5QXVkaW8ge1xuICBwcml2YXRlIG1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgIG11dGVTdG9yYWdlS2V5OiAncHJvdG9wbGFuZXRfZ2FwX2NhcnZlcl9tdXRlZCcsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgfSk7XG5cbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2FsbWFfYW1iaWVudC5tcDMnLFxuICAgICAgICBwbGFjZTogJ2Fzc2V0cy9hdWRpby9zZnhfcGxhY2Uud2F2JyxcbiAgICAgICAgbWFzczogJ2Fzc2V0cy9hdWRpby9zZnhfbWFzc191cC53YXYnLFxuICAgICAgICBnYXBfY2xlYXI6ICdhc3NldHMvYXVkaW8vc2Z4X2dhcF9jbGVhci53YXYnLFxuICAgICAgICBzdG9ybTogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rvcm0ud2F2JyxcbiAgICAgICAgcXVpel9yaWdodDogJ2Fzc2V0cy9hdWRpby9zZnhfcXVpel9yaWdodC53YXYnLFxuICAgICAgICBxdWl6X3dyb25nOiAnYXNzZXRzL2F1ZGlvL3NmeF9xdWl6X3dyb25nLndhdicsXG4gICAgICAgIHBhcGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXBlcl91bmxvY2sud2F2JyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHMgd2l0aG91dCBhdWRpbyBjb2RlY3NcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgeyByYXRlLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdEVudHJ5LCBDb25jZXB0SWQsIFF1aXpRdWVzdGlvbiwgUmVzZWFyY2hQYXBlciB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRFbnRyeT4gPSB7XG4gIGludGVyZmVyb21ldHJ5OiB7XG4gICAgaWQ6ICdpbnRlcmZlcm9tZXRyeScsXG4gICAgdGFnOiAnT0JTRVJWQVRPUlkgVEVDSCcsXG4gICAgdGl0bGU6ICdNaWxsaW1ldGVyLVdhdmUgSW50ZXJmZXJvbWV0cnknLFxuICAgIHBsYWluRW5nbGlzaDpcbiAgICAgICdMaW5raW5nIGRvemVucyBvZiByYWRpbyBkaXNoZXMgdG9nZXRoZXIgc28gdGhleSBhY3QgbGlrZSBvbmUgZ2lhbnQgdGVsZXNjb3BlIGNhcGFibGUgb2Ygc2VlaW5nIHRocm91Z2ggdGhpY2sgc3BhY2UgZHVzdC4nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnT3JkaW5hcnkgdmlzaWJsZS1saWdodCB0ZWxlc2NvcGVzIGdldCBibG9ja2VkIGJ5IGRlbnNlIGNsb3VkcyBvZiBkdXN0IGFyb3VuZCBuZXdib3JuIHN0YXJzLiBDaGlsZVxcJ3MgQUxNQSBvYnNlcnZhdG9yeSB1c2VzIDY2IHJhZGlvIGFudGVubmFzIHdvcmtpbmcgdG9nZXRoZXIgYXQgbWlsbGltZXRlciB3YXZlbGVuZ3RocyAoYXJvdW5kIDEuMyBtbSkgdG8gZGV0ZWN0IHRoZSB3YXJtIGdsb3cgb2YgcGViYmxlLXNpemVkIGR1c3QgZ3JhaW5zLicsXG4gICAgcmVhbFdvcmxkQWxtYTpcbiAgICAgICdBTE1BIHNpdHMgNSwwMDAgbWV0ZXJzIGhpZ2ggaW4gQ2hpbGVcXCdzIEF0YWNhbWEgRGVzZXJ0LCB3aGVyZSB0aGUgZHJ5IGFpciBsZXRzIGZhaW50IG1pbGxpbWV0ZXIgcmFkaW8gd2F2ZXMgcmVhY2ggdGhlIGRpc2hlcyBjbGVhcmx5LicsXG4gIH0sXG4gIGFubnVsYXJfZ2Fwczoge1xuICAgIGlkOiAnYW5udWxhcl9nYXBzJyxcbiAgICB0YWc6ICdQTEFORVQgRk9STUFUSU9OJyxcbiAgICB0aXRsZTogJ0FubnVsYXIgR2FwcyAoQ2FydmVkIExhbmVzKScsXG4gICAgcGxhaW5FbmdsaXNoOlxuICAgICAgJ0EgZGFyaywgcmluZy1zaGFwZWQgZW1wdHkgbGFuZSBzd2VwdCBjbGVhciBpbnNpZGUgYSBkdXN0eSBkaXNrIGJ5IHRoZSBncmF2aXR5IG9mIGEgZ3Jvd2luZyBiYWJ5IHBsYW5ldC4nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQXMgYSBwcm90b3BsYW5ldCBvcmJpdHMgaXRzIG5ld2Jvcm4gc3RhciwgaXRzIGdyYXZpdHkgYWN0cyBsaWtlIGEgY29zbWljIHNub3dwbG93XHUyMDE0cHVsbGluZyBuZWFyYnkgZHVzdCBpbndhcmQgb3IgcHVzaGluZyBpdCBvdXR3YXJkIG9udG8gYnJpZ2h0IHJpbmcgZWRnZXMuIEhlYXZpZXIgcGxhbmV0cyBjYXJ2ZSB3aWRlciwgZGVlcGVyIGdhcHMhJyxcbiAgICByZWFsV29ybGRBbG1hOlxuICAgICAgJ1doZW4gQUxNQSBwaG90b2dyYXBoZWQgSEwgVGF1cmkgaW4gMjAxNCwgYXN0cm9ub21lcnMgd2VyZSBhbWF6ZWQgdG8gc2VlIGNyaXNwIGRhcmsgY29uY2VudHJpYyBsYW5lcyBhcm91bmQgYSBzdGFyIGxlc3MgdGhhbiAxIG1pbGxpb24geWVhcnMgb2xkLicsXG4gIH0sXG4gIHNwaXJhbF93YXZlczoge1xuICAgIGlkOiAnc3BpcmFsX3dhdmVzJyxcbiAgICB0YWc6ICdPUkJJVEFMIFBIWVNJQ1MnLFxuICAgIHRpdGxlOiAnU3BpcmFsIERlbnNpdHkgV2F2ZXMnLFxuICAgIHBsYWluRW5nbGlzaDpcbiAgICAgICdHbG93aW5nIGN1cnZlZCByaXBwbGVzIG9mIGJ1bmNoZWQtdXAgZHVzdCB0cmFpbGluZyBiZWhpbmQgYW4gb3JiaXRpbmcgcGxhbmV0XHUyMDE0anVzdCBsaWtlIHRoZSBWLXNoYXBlZCB3YWtlIGJlaGluZCBhIGJvYXQgb24gd2F0ZXIuJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0lubmVyIGR1c3Qgb3JiaXRzIGZhc3RlciB0aGFuIG91dGVyIGR1c3QgKEtlcGxlclxcJ3MgbGF3cykuIFdoZW4gYSBwcm90b3BsYW5ldFxcJ3MgZ3Jhdml0eSB0dWdzIG9uIG5lYXJieSBkdXN0LCB0aG9zZSBncmF2aXR5IHJpcHBsZXMgZ2V0IHN0cmV0Y2hlZCBpbnRvIGx1bWlub3VzIGdvbGRlbiBzcGlyYWwgYXJtcyEnLFxuICAgIHJlYWxXb3JsZEFsbWE6XG4gICAgICAnQXN0cm9ub21lcnMgbG9vayBmb3Igc3BpcmFsIGFybXMgYW5kIHZlbG9jaXR5IFwia2lua3NcIiBpbiBBTE1BIGRhdGEgdG8gcGlucG9pbnQgaGlkZGVuIHBsYW5ldHMgdGhhdCBhcmUgdG9vIGZhaW50IHRvIHNlZSBkaXJlY3RseS4nLFxuICB9LFxuICBtb29uX2Rpc2tzOiB7XG4gICAgaWQ6ICdtb29uX2Rpc2tzJyxcbiAgICB0YWc6ICdNT09OIEJJUlRIJyxcbiAgICB0aXRsZTogJ0NpcmN1bXBsYW5ldGFyeSBNb29uLURpc2tzJyxcbiAgICBwbGFpbkVuZ2xpc2g6XG4gICAgICAnQSBtaW5pYXR1cmUgZ2xvd2luZyByaW5nIG9mIGR1c3QgYW5kIGdhcyBzd2lybGluZyBhcm91bmQgYSBnaWFudCBiYWJ5IHBsYW5ldFx1MjAxNHRoZSBiaXJ0aHBsYWNlIG9mIGZ1dHVyZSBtb29ucyEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2hpbGUgYSBnaWFudCBwcm90b3BsYW5ldCBjbGVhcnMgaXRzIGxhbmUsIHNvbWUgb2YgdGhlIHN3ZXB0LXVwIGR1c3QgZmFsbHMgaW50byBvcmJpdCBhcm91bmQgdGhlIHBsYW5ldCBpdHNlbGYuIE92ZXIgbWlsbGlvbnMgb2YgeWVhcnMsIHRoYXQgbWluaS1kaXNrIGNsdW1wcyB0b2dldGhlciBpbnRvIG1vb25zLicsXG4gICAgcmVhbFdvcmxkQWxtYTpcbiAgICAgICdJbiAyMDIxLCBBTE1BIGNhcHR1cmVkIHRoZSBmaXJzdCB1bm1pc3Rha2FibGUgaW1hZ2Ugb2YgYSBtb29uLWZvcm1pbmcgZGlzayBhcm91bmQgZXhvcGxhbmV0IFBEUyA3MGNcdTIwMTRiaWcgZW5vdWdoIHRvIGJ1aWxkIHRocmVlIG1vb25zIHRoZSBzaXplIG9mIEVhcnRoXFwncyBNb29uIScsXG4gIH0sXG4gIGR1c3Rfc3Rvcm1zOiB7XG4gICAgaWQ6ICdkdXN0X3N0b3JtcycsXG4gICAgdGFnOiAnRFlOQU1JQyBIQVpBUkQnLFxuICAgIHRpdGxlOiAnUmFkaWFsIER1c3QgU3Rvcm0gRHJpZnQnLFxuICAgIHBsYWluRW5nbGlzaDpcbiAgICAgICdIZWFkd2luZHMgZnJvbSBzd2lybGluZyBnYXMgc2xvdyBkdXN0IHBlYmJsZXMgZG93biwgbWFraW5nIHRoZW0gZHJpZnQgaW53YXJkIHRvd2FyZCB0aGUgc3RhciBhbmQgcmVmaWxsIGVtcHR5IGxhbmVzLicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdEdXN0IGdyYWlucyBmZWVsIGZyaWN0aW9uIGZyb20gdGhlIGRpc2tcXCdzIGdhcyBhbmQgc2xvd2x5IHNwaXJhbCBpbndhcmQuIER1cmluZyBhIER1c3QgU3Rvcm0gRHJpZnQgd2F2ZSwgY2xlYXJlZCBnYXBzIGJlZ2luIGZpbGxpbmcgYmFjayBpbiB1bmxlc3MgYSBoZWF2aWVyIHByb3RvcGxhbmV0IG9yIHNoZXBoZXJkIHBsYW5ldCB0cmFwcyB0aGUgZHVzdCBhdCBhIHByZXNzdXJlIGJ1bXAuJyxcbiAgICByZWFsV29ybGRBbG1hOlxuICAgICAgJ0R1c3QgdHJhcHMgY3JlYXRlZCBieSBwbGFuZXQtY2FydmVkIHJpbmdzIGFyZSBlc3NlbnRpYWwgaW4gcmVhbCBhc3Ryb25vbXlcdTIwMTR3aXRob3V0IHRoZW0sIHBlYmJsZXMgd291bGQgZmFsbCBpbnRvIHRoZSBzdGFyIGJlZm9yZSBwbGFuZXRzIGNvdWxkIGZpbmlzaCBncm93aW5nIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUVVJWlpFUzogUXVpelF1ZXN0aW9uW10gPSBbXG4gIHtcbiAgICBpZDogJ3F1aXpfaGxfdGF1cmknLFxuICAgIG1pc3Npb25JZDogJ2hsX3RhdXJpX3N0YXJ0ZXInLFxuICAgIHRpdGxlOiAnSEwgVGF1cmkgRGF0YSBDaGVjaycsXG4gICAgcXVlc3Rpb246XG4gICAgICAnSW4gQUxNQVxcJ3MgZ2xvd2luZyBhbWJlciBpbWFnZSBvZiBITCBUYXVyaSwgd2hhdCBtb3N0IGxpa2VseSBjYXJ2ZWQgdGhlIGRhcmsgY2lyY3VsYXIgZ2FwcyBiZXR3ZWVuIHRoZSBicmlnaHQgZHVzdCByaW5ncz8nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgICdHcm93aW5nIGJhYnkgcGxhbmV0cyAocHJvdG9wbGFuZXRzKSBzd2VlcGluZyBkdXN0IG91dCBvZiB0aGVpciBvcmJpdGFsIGxhbmVzJyxcbiAgICAgICdHaWFudCBibGFjayBob2xlcyBwYXNzaW5nIHRocm91Z2ggdGhlIG1pZGRsZSBvZiB0aGUgZGlzaycsXG4gICAgICAnU2hhZG93cyBjYXN0IGJ5IGFzdGVyb2lkcyBibG9ja2luZyBzdW5saWdodCBmcm9tIGJlaGluZCcsXG4gICAgXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnU3BvdCBvbiEgT3JiaXRpbmcgcHJvdG9wbGFuZXRzIGFjdCBsaWtlIGNvc21pYyBzbm93cGxvd3MsIHVzaW5nIGdyYXZpdHkgdG8gc3dlZXAgZHVzdCBvdXQgb2YgdGhlaXIgcGF0aHMgYW5kIGNhcnZlIGNyaXNwIGFubnVsYXIgZ2Fwcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxdWl6X3Bkc183MCcsXG4gICAgbWlzc2lvbklkOiAncGRzXzcwX21vb25zJyxcbiAgICB0aXRsZTogJ1BEUyA3MCBNb29uLURpc2sgQ2hlY2snLFxuICAgIHF1ZXN0aW9uOlxuICAgICAgJ1doYXQgaXMgYSBcImNpcmN1bXBsYW5ldGFyeSBkaXNrXCIgbGlrZSB0aGUgb25lIEFMTUEgZGlzY292ZXJlZCBhcm91bmQgYmFieSBwbGFuZXQgUERTIDcwYz8nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgICdBIGJlbHQgb2YgY29tZXRzIG9yYml0aW5nIGZhciBvdXRzaWRlIHRoZSBlbnRpcmUgc3RhciBzeXN0ZW0nLFxuICAgICAgJ0EgbWluaWF0dXJlIHJpbmcgb2YgZHVzdCBhbmQgZ2FzIHN3aXJsaW5nIGFyb3VuZCBhIGdpYW50IHBsYW5ldCB3aGVyZSBtb29ucyBjYW4gZm9ybScsXG4gICAgICAnQSBzb2xhciBmbGFyZSBlcnVwdGluZyBmcm9tIHRoZSBjZW50cmFsIG5ld2Jvcm4gc3RhcicsXG4gICAgXSxcbiAgICBjb3JyZWN0SW5kZXg6IDEsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnRXhhY3RseSByaWdodCEgSnVzdCBhcyBwbGFuZXRzIGZvcm0gaW4gYSBkaXNrIGFyb3VuZCBhIHN0YXIsIG1vb25zIGxpa2UgSnVwaXRlclxcJ3MgRXVyb3BhIGFuZCBHYW55bWVkZSBmb3JtIGluIGEgbWluaS1kaXNrIGFyb3VuZCBhIGdpYW50IGJhYnkgcGxhbmV0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3F1aXpfYXNfMjA5JyxcbiAgICBtaXNzaW9uSWQ6ICdhc18yMDlfbXlzdGVyeScsXG4gICAgdGl0bGU6ICdJbnRlcmZlcm9tZXRyeSAmIFByb2ZpbGUgQ2hlY2snLFxuICAgIHF1ZXN0aW9uOlxuICAgICAgJ1doeSBkb2VzIENoaWxlXFwncyBBTE1BIG9ic2VydmF0b3J5IHVzZSBtaWxsaW1ldGVyLXdhdmUgcmFkaW8gbGlnaHQgaW5zdGVhZCBvZiBvcmRpbmFyeSB2aXNpYmxlIGxpZ2h0IHRvIHN0dWR5IGJhYnkgc29sYXIgc3lzdGVtcz8nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgICdWaXNpYmxlIGxpZ2h0IGlzIHRvbyBzbG93IHRvIHRyYXZlbCBmcm9tIGRpc3RhbnQgc3RhcnMnLFxuICAgICAgJ01pbGxpbWV0ZXIgcmFkaW8gd2F2ZXMgcGllcmNlIHRocm91Z2ggdGhpY2sgZHVzdCBjbG91ZHMgYW5kIGRldGVjdCB0aGUgd2FybSBnbG93IG9mIHBlYmJsZS1zaXplZCBkdXN0JyxcbiAgICAgICdSYWRpbyB0ZWxlc2NvcGVzIG9ubHkgd29yayBkdXJpbmcgZGF5dGltZSBpbiBDaGlsZScsXG4gICAgXSxcbiAgICBjb3JyZWN0SW5kZXg6IDEsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnR3JlYXQgcmVhc29uaW5nISBUaGljayBjb3NtaWMgZHVzdCBibG9ja3MgdmlzaWJsZSBsaWdodCwgYnV0IG1pbGxpbWV0ZXItd2F2ZSByYWRpbyB0ZWxlc2NvcGVzIGxpa2UgQUxNQSBzZWUgc3RyYWlnaHQgaW50byB0aGUgZHVzdHkgbnVyc2VyeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxdWl6X3R3X2h5ZHJhZScsXG4gICAgbWlzc2lvbklkOiAndHdfaHlkcmFlX3N0b3JtJyxcbiAgICB0aXRsZTogJ0R1c3QgRHJpZnQgJiBNYXNzIENoZWNrJyxcbiAgICBxdWVzdGlvbjpcbiAgICAgICdJZiB5b3UgaW5jcmVhc2UgYSBwcm90b3BsYW5ldFxcJ3MgZ3Jhdml0YXRpb25hbCBtYXNzIChmcm9tIDAuNSBNX0ogdG8gNS4wIE1fSiksIGhvdyBkb2VzIGl0cyBjYXJ2ZWQgZ2FwIGNoYW5nZT8nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgICdUaGUgZ2FwIGJlY29tZXMgbmFycm93ZXIgYW5kIGRpc2FwcGVhcnMgY29tcGxldGVseScsXG4gICAgICAnVGhlIGdhcCBiZWNvbWVzIHdpZGVyIGFuZCBkZWVwZXIsIHRyYXBwaW5nIG1vcmUgZHJpZnRpbmcgZHVzdCBhdCBpdHMgZWRnZXMnLFxuICAgICAgJ1RoZSBwbGFuZXQgc3RvcHMgb3JiaXRpbmcgdGhlIGNlbnRyYWwgc3RhcicsXG4gICAgXSxcbiAgICBjb3JyZWN0SW5kZXg6IDEsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQ29ycmVjdCEgU3Ryb25nZXIgZ3Jhdml0eSBleHRlbmRzIGEgcHJvdG9wbGFuZXRcXCdzIEhpbGwgc3BoZXJlLCBjYXJ2aW5nIGEgd2lkZXIsIGRlZXBlciBnYXAgYW5kIGNyZWF0aW5nIHN0cm9uZ2VyIHByZXNzdXJlLWJ1bXAgZHVzdCB0cmFwcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxdWl6X21hc3Rlcl9zdXJ2ZXknLFxuICAgIG1pc3Npb25JZDogJ2hsX3RhdXJpX2RlZXAnLFxuICAgIHRpdGxlOiAnU3BpcmFsIFdhdmUgQXN0cm9ub215IENoZWNrJyxcbiAgICBxdWVzdGlvbjpcbiAgICAgICdXaHkgZG8gZ3Jhdml0eSByaXBwbGVzIGZyb20gYW4gb3JiaXRpbmcgcHJvdG9wbGFuZXQgY3VydmUgaW50byBzcGlyYWwgZGVuc2l0eSB3YXZlcyBpbnN0ZWFkIG9mIHN0cmFpZ2h0IGxpbmVzPycsXG4gICAgb3B0aW9uczogW1xuICAgICAgJ0JlY2F1c2UgaW5uZXIgZHVzdCBvcmJpdHMgZmFzdGVyIHRoYW4gb3V0ZXIgZHVzdCwgc2hlYXJpbmcgdGhlIHdhdmUgaW50byBhIHNwaXJhbCcsXG4gICAgICAnQmVjYXVzZSB0aGUgdGVsZXNjb3BlIGNhbWVyYSBzcGlucyB3aGlsZSB0YWtpbmcgdGhlIHBob3RvJyxcbiAgICAgICdCZWNhdXNlIGdyYXZpdHkgb25seSBwdWxscyBpbiBjdXJ2ZWQgY2lyY2xlcycsXG4gICAgXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQnJpbGxpYW50ISBCeSBLZXBsZXJcXCdzIGxhd3MsIGR1c3QgY2xvc2VyIHRvIHRoZSBzdGFyIG9yYml0cyBmYXN0ZXIgdGhhbiBkdXN0IGZhcnRoZXIgb3V0LCB0d2lzdGluZyBncmF2aXR5IHdha2VzIGludG8gZ3JhY2VmdWwgZ29sZGVuIHNwaXJhbCBhcm1zLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUkVTRUFSQ0hfUEFQRVJTOiBSZXNlYXJjaFBhcGVyW10gPSBbXG4gIHtcbiAgICBpZDogJ3BhcGVyX2hsX3RhdXJpJyxcbiAgICBudW1iZXI6ICdQQVBFUiAjMDEnLFxuICAgIHRpdGxlOiAnRmlyc3QgTGlnaHQ6IENvbmNlbnRyaWMgQW5udWxhciBHYXBzIEFyb3VuZCBITCBUYXVyaScsXG4gICAgam91cm5hbExpbmU6ICdBTE1BIEp1bmlvciBPYnNlcnZhdG9yeSBMZXR0ZXJzIFx1MjAyMiBCYW5kIDYgKDEuMyBtbSknLFxuICAgIHVubG9ja1JlcXVpcmVtZW50OiAnQ29tcGxldGUgTWlzc2lvbiAxIChITCBUYXVyaTogRmlyc3QgTGlnaHQpJyxcbiAgICBhYnN0cmFjdFRleHQ6XG4gICAgICAnVXNpbmcgbWlsbGltZXRlci13YXZlIGludGVyZmVyb21ldHJ5LCB3ZSBwbGFjZWQgZ3Jvd2luZyBwcm90b3BsYW5ldHMgaW5zaWRlIEhMIFRhdXJpXFwncyBkdXN0eSBkaXNrIGFuZCByZXByb2R1Y2VkIHR3byBjcmlzcCBjb25jZW50cmljIGdhcHMgbWF0Y2hpbmcgQUxNQVxcJ3MgZmFtb3VzIDIwMTQgb2JzZXJ2YXRpb24uJyxcbiAgICByZWFsV29ybGRMaW5rOiAnSW5zcGlyZWQgYnkgdGhlIEFMTUEgUGFydG5lcnNoaXAgKDIwMTUpIGxhbmRtYXJrIEhMIFRhdXJpIHNjaWVuY2UgdmVyaWZpY2F0aW9uIGNhbXBhaWduLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhcGVyX3Bkc183MCcsXG4gICAgbnVtYmVyOiAnUEFQRVIgIzAyJyxcbiAgICB0aXRsZTogJ01vb24gTnVyc2VyaWVzOiBDaXJjdW1wbGFuZXRhcnkgQWNjcmV0aW9uIGluIFBEUyA3MCcsXG4gICAgam91cm5hbExpbmU6ICdFeG9wbGFuZXQgT3JpZ2lucyBCdWxsZXRpbiBcdTIwMjIgQmFuZCA3ICgwLjg3IG1tKScsXG4gICAgdW5sb2NrUmVxdWlyZW1lbnQ6ICdDb21wbGV0ZSBNaXNzaW9uIDIgKFBEUyA3MDogTW9vbiBOdXJzZXJ5KScsXG4gICAgYWJzdHJhY3RUZXh0OlxuICAgICAgJ0hpZ2gtbWFzcyBwcm90b3BsYW5ldHMgY2xlYXJlZCBhIHdpZGUgb3JiaXRhbCBjYXZpdHkgYXJvdW5kIFBEUyA3MCB3aGlsZSBnYXRoZXJpbmcgbHVtaW5vdXMgY2lyY3VtcGxhbmV0YXJ5IG1vb24tZGlza3MgY2FwYWJsZSBvZiBhc3NlbWJsaW5nIGZ1dHVyZSBleG9tb29ucy4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdDb25uZWN0cyBkaXJlY3RseSB0byBCZW5pc3R5IGV0IGFsLiAoMjAyMSksIHdobyBpbWFnZWQgUERTIDcwY1xcJ3MgbW9vbi1mb3JtaW5nIGRpc2sgd2l0aCBBTE1BLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhcGVyX2FzXzIwOScsXG4gICAgbnVtYmVyOiAnUEFQRVIgIzAzJyxcbiAgICB0aXRsZTogJ0hpZGRlbiBXb3JsZHMgRGVkdWNlZCBmcm9tIFJhZGlhbCBCcmlnaHRuZXNzIFByb2ZpbGVzJyxcbiAgICBqb3VybmFsTGluZTogJ0ludGVyZmVyb21ldHJ5IERhdGEgSm91cm5hbCBcdTIwMjIgTXlzdGVyeSBTdXJ2ZXknLFxuICAgIHVubG9ja1JlcXVpcmVtZW50OiAnQ29tcGxldGUgTWlzc2lvbiAzIChBUyAyMDk6IEhpZGRlbiBXb3JsZHMpJyxcbiAgICBhYnN0cmFjdFRleHQ6XG4gICAgICAnQnkgcmVhZGluZyBkaXBzIGluIHRoZSBtaWxsaW1ldGVyLXdhdmUgcmFkaWFsIGJyaWdodG5lc3MgcHJvZmlsZSwgd2UgaW5mZXJyZWQgdGhlIG9yYml0YWwgcmFkaWkgYW5kIG1hc3NlcyBvZiB0aHJlZSB1bnNlZW4gcGxhbmV0cyBzY3VscHRpbmcgdGhlIEFTIDIwOSBkdXN0IGRpc2suJyxcbiAgICByZWFsV29ybGRMaW5rOiAnTWlycm9ycyByZWFsIEFMTUEgRFNIQVJQIHN1cnZleSB3b3JrZmxvd3Mgd2hlcmUgYXN0cm9ub21lcnMgZml0IG1vZGVscyB0byByYWRpYWwgaW50ZW5zaXR5IHByb2ZpbGVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhcGVyX3R3X2h5ZHJhZScsXG4gICAgbnVtYmVyOiAnUEFQRVIgIzA0JyxcbiAgICB0aXRsZTogJ1NoZXBoZXJkaW5nIER1c3QgVHJhcHMgQWdhaW5zdCBSYWRpYWwgRHJpZnQgU3Rvcm1zJyxcbiAgICBqb3VybmFsTGluZTogJ1BsYW5ldGFyeSBEeW5hbWljcyBSZXZpZXcgXHUyMDIyIE5lYXJlc3QgRGlzayBTdHVkeScsXG4gICAgdW5sb2NrUmVxdWlyZW1lbnQ6ICdDb21wbGV0ZSBNaXNzaW9uIDQgKFRXIEh5ZHJhZTogRHVzdCBTdG9ybSBEcmlmdCknLFxuICAgIGFic3RyYWN0VGV4dDpcbiAgICAgICdVbmRlciBhY3RpdmUgaW53YXJkIGR1c3QgZHJpZnQsIHR1bmVkIHNoZXBoZXJkIHByb3RvcGxhbmV0cyBtYWludGFpbmVkIHN0YWJsZSBwcmVzc3VyZS1idW1wIHJpbmdzLCBwcmV2ZW50aW5nIHBlYmJsZS1zaXplZCBkdXN0IGZyb20gc3BpcmFsaW5nIGludG8gdGhlIGhvc3Qgc3Rhci4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdEZW1vbnN0cmF0ZXMgaG93IHBsYW5ldC1pbmR1Y2VkIGR1c3QgdHJhcHMgc29sdmUgdGhlIFwicmFkaWFsIGRyaWZ0IGJhcnJpZXJcIiBpbiBwbGFuZXQgZm9ybWF0aW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhcGVyX21hc3Rlcl9zdXJ2ZXknLFxuICAgIG51bWJlcjogJ1BBUEVSICMwNScsXG4gICAgdGl0bGU6ICdGdWxsIE11bHRpLVJpbmcgQXJjaGl0ZWN0dXJlICYgU3BpcmFsIFdhdmUgU3ludGhlc2lzJyxcbiAgICBqb3VybmFsTGluZTogJ0F0YWNhbWEgTGVhZCBBc3Ryb25vbWVyIE1vbm9ncmFwaCBcdTIwMjIgRGVlcCBTdXJ2ZXknLFxuICAgIHVubG9ja1JlcXVpcmVtZW50OiAnQ29tcGxldGUgTWlzc2lvbiA1IChITCBUYXVyaSBEZWVwIEJhbmQgNyBTdXJ2ZXkpJyxcbiAgICBhYnN0cmFjdFRleHQ6XG4gICAgICAnQSBmb3VyLXBsYW5ldCByZXNvbmFudCBhcmNoaXRlY3R1cmUgc3VzdGFpbmVkIGZvdXIgYW5udWxhciBsYW5lcywgY29oZXJlbnQgc3BpcmFsIGRlbnNpdHkgd2F2ZXMsIGFuZCBhY3RpdmUgbW9vbi1kaXNrIGdyb3d0aCBhY3Jvc3MgYSAxMTAgQVUgcHJvdG9wbGFuZXRhcnkgZGlzay4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdDZWxlYnJhdGVzIG1hc3RlcmluZyB0aGUgZnVsbCBBTE1BIG9ic2VydmF0aW9uYWwgcGlwZWxpbmUgZnJvbSByYXcgZHVzdCBlbWlzc2lvbiB0byBwdWJsaXNoZWQgZmluZGluZ3MuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHV0b3JpYWxTdGVwIHtcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICB3YWl0Rm9yQWN0aW9uPzogJ3BsYWNlX3BsYW5ldCcgfCAnYWRqdXN0X21hc3MnO1xuICBuZXh0TGFiZWw6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgQUxNQSBPYnNlcnZhdG9yeSEnLFxuICAgIGJvZHk6ICdZb3UgYXJlIHZpZXdpbmcgbmV3Ym9ybiBzdGFyIEhMIFRhdXJpIGluIGdsb3dpbmcgYW1iZXIgbWlsbGltZXRlci13YXZlIHJhZGlvIGxpZ2h0LiBCcmlnaHQgZ29sZCByaW5ncyBhcmUgY29zbWljIGR1c3Q7IGRhc2hlZCBjeWFuIGNpcmNsZXMgc2hvdyB0aGUgZGFyayBnYXBzIG9ic2VydmVkIGJ5IEFMTUEuJyxcbiAgICBuZXh0TGFiZWw6ICdHb3QgSXQnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdQbGFjZSBZb3VyIEZpcnN0IEJhYnkgUGxhbmV0JyxcbiAgICBib2R5OiAnQ2xpY2sgb3IgdGFwIGRpcmVjdGx5IGluc2lkZSBvbmUgb2YgdGhlIGRhc2hlZCBjeWFuIHRhcmdldCByaW5ncyB0byBkcm9wIGEgZ3Jvd2luZyBwcm90b3BsYW5ldCBpbnRvIG9yYml0IScsXG4gICAgd2FpdEZvckFjdGlvbjogJ3BsYWNlX3BsYW5ldCcsXG4gICAgbmV4dExhYmVsOiAnU2tpcCBTdGVwJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnQ2FydmUgdGhlIEdhcCAmIFR1bmUgTWFzcycsXG4gICAgYm9keTogJ1dhdGNoIHlvdXIgcHJvdG9wbGFuZXQgc3dlZXAgYSBkYXJrIGFubnVsYXIgbGFuZSBhbmQgc3RpciB1cCBnb2xkZW4gc3BpcmFsIGRlbnNpdHkgd2F2ZXMhIFRyeSBzbGlkaW5nIHRoZSBNYXNzIGJhciBiZWxvdyB0byBzZWUgaG93IGhlYXZpZXIgcGxhbmV0cyBjYXJ2ZSB3aWRlciBnYXBzLicsXG4gICAgd2FpdEZvckFjdGlvbjogJ2FkanVzdF9tYXNzJyxcbiAgICBuZXh0TGFiZWw6ICdOZXh0JyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnTWF0Y2ggdGhlIEFMTUEgU2NhbiEnLFxuICAgIGJvZHk6ICdQbGFjZSBhIHNlY29uZCBwcm90b3BsYW5ldCBpbiB0aGUgb3RoZXIgY3lhbiBsYW5lIGFuZCB3YXRjaCB0aGUgQUxNQSBNYXRjaCAlIGNsaW1iLiBSZWFjaCA3OCUgdG8gY29tcGxldGUgdGhlIG9ic2VydmF0aW9uIGFuZCBwdWJsaXNoIHlvdXIgZmlyc3QgUmVzZWFyY2ggUGFwZXIhJyxcbiAgICBuZXh0TGFiZWw6ICdTdGFydCBPYnNlcnZpbmcnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7IE1pc3Npb25Db25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ2hsX3RhdXJpX3N0YXJ0ZXInLFxuICAgIG9yZGVyOiAxLFxuICAgIGNhdGVnb3J5OiAnU1RBUlRFUiBESVNLJyxcbiAgICBuYW1lOiAnSEwgVGF1cmk6IEZpcnN0IExpZ2h0JyxcbiAgICBzdGFyTmFtZTogJ0hMIFRhdXJpJyxcbiAgICBkaXN0YW5jZUx5OiA0NTAsXG4gICAgbWF4QXU6IDEwMCxcbiAgICBtYXhQbGFuZXRzOiAzLFxuICAgIHRhcmdldE1hdGNoUGVyY2VudDogNzgsXG4gICAgaGFzRHVzdFN0b3JtOiBmYWxzZSxcbiAgICBzaG93VGFyZ2V0T3ZlcmxheUJ5RGVmYXVsdDogdHJ1ZSxcbiAgICBvYmplY3RpdmVUZXh0OiAnQ2FydmUgMiBhbm51bGFyIGdhcHMgKH4zMiBBVSAmIH42NiBBVSkgdG8gcmVhY2ggNzglIEFMTUEgTWF0Y2gnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0luIDIwMTQsIEFMTUEgdG9vayBhIGxhbmRtYXJrIG1pbGxpbWV0ZXItd2F2ZSBpbWFnZSBvZiBuZXdib3JuIHN0YXIgSEwgVGF1cmksIHJldmVhbGluZyBicmlnaHQgZ29sZGVuIGR1c3QgcmluZ3Mgc2VwYXJhdGVkIGJ5IGRhcmsgY2lyY3VsYXIgZ2Fwcy4gUGxhY2UgcHJvdG9wbGFuZXRzIGluc2lkZSB0aGUgY3lhbiB0YXJnZXQgbGFuZXMgdG8gY2FydmUgbWF0Y2hpbmcgZ2FwcyEnLFxuICAgIHRhcmdldEdhcHM6IFtcbiAgICAgIHsgcmFkaXVzTm9ybTogMC4zMiwgaGFsZldpZHRoOiAwLjA1NSwgZGVwdGg6IDAuODUsIGF1TGFiZWw6ICczMiBBVScgfSxcbiAgICAgIHsgcmFkaXVzTm9ybTogMC42NiwgaGFsZldpZHRoOiAwLjA2OCwgZGVwdGg6IDAuODQsIGF1TGFiZWw6ICc2NiBBVScgfSxcbiAgICBdLFxuICAgIHVubG9ja0NvbmNlcHQ6ICdhbm51bGFyX2dhcHMnLFxuICAgIHBhcGVySWQ6ICdwYXBlcl9obF90YXVyaScsXG4gICAgcXVpeklkOiAncXVpel9obF90YXVyaScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Bkc183MF9tb29ucycsXG4gICAgb3JkZXI6IDIsXG4gICAgY2F0ZWdvcnk6ICdTVEFSVEVSIERJU0snLFxuICAgIG5hbWU6ICdQRFMgNzA6IE1vb24gTnVyc2VyeScsXG4gICAgc3Rhck5hbWU6ICdQRFMgNzAnLFxuICAgIGRpc3RhbmNlTHk6IDM3MCxcbiAgICBtYXhBdTogODUsXG4gICAgbWF4UGxhbmV0czogMyxcbiAgICB0YXJnZXRNYXRjaFBlcmNlbnQ6IDc4LFxuICAgIHJlcXVpcmVDcGRQZXJjZW50OiA3MCxcbiAgICBoYXNEdXN0U3Rvcm06IGZhbHNlLFxuICAgIHNob3dUYXJnZXRPdmVybGF5QnlEZWZhdWx0OiB0cnVlLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdDYXJ2ZSB3aWRlIFBEUyA3MCBsYW5lcyAoNzglIE1hdGNoKSAmIGdyb3cgYSBNb29uLURpc2sgdG8gNzAlJyxcbiAgICBicmllZmluZzpcbiAgICAgICdBcm91bmQgc3RhciBQRFMgNzAsIEFMTUEgZGlyZWN0bHkgaW1hZ2VkIGEgZ2xvd2luZyBjaXJjdW1wbGFuZXRhcnkgbW9vbi1kaXNrIHN3aXJsaW5nIGFyb3VuZCBiYWJ5IGdpYW50IHBsYW5ldCBQRFMgNzBjISBQbGFjZSBtYXNzaXZlIHByb3RvcGxhbmV0cyAoM1x1MjAxMzcgTV9KKSB0byBzd2VlcCB3aWRlIGxhbmVzIGFuZCBnYXRoZXIgYSBicmlnaHQgbW9vbi1kaXNrLicsXG4gICAgdGFyZ2V0R2FwczogW1xuICAgICAgeyByYWRpdXNOb3JtOiAwLjMwLCBoYWxmV2lkdGg6IDAuMDg1LCBkZXB0aDogMC45MCwgYXVMYWJlbDogJzI1IEFVJyB9LFxuICAgICAgeyByYWRpdXNOb3JtOiAwLjU0LCBoYWxmV2lkdGg6IDAuMDkyLCBkZXB0aDogMC44OCwgYXVMYWJlbDogJzQ2IEFVJyB9LFxuICAgIF0sXG4gICAgdW5sb2NrQ29uY2VwdDogJ21vb25fZGlza3MnLFxuICAgIHBhcGVySWQ6ICdwYXBlcl9wZHNfNzAnLFxuICAgIHF1aXpJZDogJ3F1aXpfcGRzXzcwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXNfMjA5X215c3RlcnknLFxuICAgIG9yZGVyOiAzLFxuICAgIGNhdGVnb3J5OiAnTVlTVEVSWSBDSEFMTEVOR0UnLFxuICAgIG5hbWU6ICdBUyAyMDk6IEhpZGRlbiBXb3JsZHMnLFxuICAgIHN0YXJOYW1lOiAnQVMgMjA5JyxcbiAgICBkaXN0YW5jZUx5OiA0MDAsXG4gICAgbWF4QXU6IDEyMCxcbiAgICBtYXhQbGFuZXRzOiA0LFxuICAgIHRhcmdldE1hdGNoUGVyY2VudDogODAsXG4gICAgaGFzRHVzdFN0b3JtOiBmYWxzZSxcbiAgICBzaG93VGFyZ2V0T3ZlcmxheUJ5RGVmYXVsdDogZmFsc2UsXG4gICAgb2JqZWN0aXZlVGV4dDogJ1JlYWQgdGhlIEFMTUEgUmFkaWFsIFByb2ZpbGUgdG8gZmluZCAzIGhpZGRlbiBwbGFuZXRzICg4MCUgTWF0Y2gpJyxcbiAgICBicmllZmluZzpcbiAgICAgICdNeXN0ZXJ5IENoYWxsZW5nZSEgVGhlIGN5YW4gZ3VpZGUgcmluZ3MgYXJlIGhpZGRlbiBhdCBmaXJzdFx1MjAxNHVzZSB0aGUgQUxNQSBSYWRpYWwgQnJpZ2h0bmVzcyBQcm9maWxlIChib3R0b20gcmlnaHQpIHRvIHNwb3Qgd2hlcmUgZGlwcyBpbiBtaWxsaW1ldGVyLXdhdmUgbGlnaHQgcmV2ZWFsIDMgdW5zZWVuIGJhYnkgcGxhbmV0cywgb3IgdG9nZ2xlIEFMTUEgU2NhbiBpZiB5b3Ugd2FudCBhIGhpbnQuJyxcbiAgICB0YXJnZXRHYXBzOiBbXG4gICAgICB7IHJhZGl1c05vcm06IDAuMjUsIGhhbGZXaWR0aDogMC4wNDUsIGRlcHRoOiAwLjgwLCBhdUxhYmVsOiAnMzAgQVUnIH0sXG4gICAgICB7IHJhZGl1c05vcm06IDAuNTAsIGhhbGZXaWR0aDogMC4wNzIsIGRlcHRoOiAwLjg4LCBhdUxhYmVsOiAnNjAgQVUnIH0sXG4gICAgICB7IHJhZGl1c05vcm06IDAuNzYsIGhhbGZXaWR0aDogMC4wNTgsIGRlcHRoOiAwLjgyLCBhdUxhYmVsOiAnOTEgQVUnIH0sXG4gICAgXSxcbiAgICB1bmxvY2tDb25jZXB0OiAnaW50ZXJmZXJvbWV0cnknLFxuICAgIHBhcGVySWQ6ICdwYXBlcl9hc18yMDknLFxuICAgIHF1aXpJZDogJ3F1aXpfYXNfMjA5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHdfaHlkcmFlX3N0b3JtJyxcbiAgICBvcmRlcjogNCxcbiAgICBjYXRlZ29yeTogJ1NUT1JNIENIQUxMRU5HRScsXG4gICAgbmFtZTogJ1RXIEh5ZHJhZTogRHVzdCBTdG9ybSBEcmlmdCcsXG4gICAgc3Rhck5hbWU6ICdUVyBIeWRyYWUnLFxuICAgIGRpc3RhbmNlTHk6IDE5NSxcbiAgICBtYXhBdTogOTAsXG4gICAgbWF4UGxhbmV0czogNCxcbiAgICB0YXJnZXRNYXRjaFBlcmNlbnQ6IDc4LFxuICAgIGhhc0R1c3RTdG9ybTogdHJ1ZSxcbiAgICBzdG9ybUhvbGRTZWNvbmRzOiA2LFxuICAgIHNob3dUYXJnZXRPdmVybGF5QnlEZWZhdWx0OiB0cnVlLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdIb2xkIDc4JSBBTE1BIE1hdGNoIGZvciA2cyBkdXJpbmcgc2hpZnRpbmcgRHVzdCBTdG9ybSBEcmlmdCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnR2FzIGRyYWcgbWFrZXMgdGlueSBkdXN0IGdyYWlucyBkcmlmdCBpbndhcmQgbGlrZSBhIGNvc21pYyBkdXN0IHN0b3JtLCByZWZpbGxpbmcgeW91ciBjbGVhcmVkIGxhbmVzISBUdW5lIHlvdXIgcHJvdG9wbGFuZXRzIHRvIHN0cm9uZ2VyIG1hc3NlcyBvciBhZGQgYSBzaGVwaGVyZCBwbGFuZXQgdG8ga2VlcCB0aGUgZ2FwcyBjYXJ2ZWQgZHVyaW5nIHRoZSBzdG9ybS4nLFxuICAgIHRhcmdldEdhcHM6IFtcbiAgICAgIHsgcmFkaXVzTm9ybTogMC4zNiwgaGFsZldpZHRoOiAwLjA2OCwgZGVwdGg6IDAuODYsIGF1TGFiZWw6ICczMiBBVScgfSxcbiAgICAgIHsgcmFkaXVzTm9ybTogMC42OCwgaGFsZldpZHRoOiAwLjA3NSwgZGVwdGg6IDAuODUsIGF1TGFiZWw6ICc2MSBBVScgfSxcbiAgICBdLFxuICAgIHVubG9ja0NvbmNlcHQ6ICdkdXN0X3N0b3JtcycsXG4gICAgcGFwZXJJZDogJ3BhcGVyX3R3X2h5ZHJhZScsXG4gICAgcXVpeklkOiAncXVpel90d19oeWRyYWUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdobF90YXVyaV9kZWVwJyxcbiAgICBvcmRlcjogNSxcbiAgICBjYXRlZ29yeTogJ01ZU1RFUlkgQ0hBTExFTkdFJyxcbiAgICBuYW1lOiAnSEwgVGF1cmk6IERlZXAgQmFuZCA3IFN1cnZleScsXG4gICAgc3Rhck5hbWU6ICdITCBUYXVyaSAoRGVlcCknLFxuICAgIGRpc3RhbmNlTHk6IDQ1MCxcbiAgICBtYXhBdTogMTEwLFxuICAgIG1heFBsYW5ldHM6IDUsXG4gICAgdGFyZ2V0TWF0Y2hQZXJjZW50OiA4MCxcbiAgICByZXF1aXJlQ3BkUGVyY2VudDogNjAsXG4gICAgaGFzRHVzdFN0b3JtOiB0cnVlLFxuICAgIHN0b3JtSG9sZFNlY29uZHM6IDUsXG4gICAgc2hvd1RhcmdldE92ZXJsYXlCeURlZmF1bHQ6IHRydWUsXG4gICAgb2JqZWN0aXZlVGV4dDogJ0NhcnZlIDQgY29uY2VudHJpYyByaW5ncyAoODAlIE1hdGNoIGZvciA1cykgKyA2MCUgTW9vbi1EaXNrJyxcbiAgICBicmllZmluZzpcbiAgICAgICdGaW5hbCBPYnNlcnZhdG9yeSBTdXJ2ZXkhIFJlY3JlYXRlIEhMIFRhdXJpXFwncyBpY29uaWMgbXVsdGktcmluZyBhcmNoaXRlY3R1cmUgd2l0aCA0IGNvbmNlbnRyaWMgYW5udWxhciBnYXBzIHdoaWxlIGJhbGFuY2luZyBkdXN0IHN0b3JtIGRyaWZ0IGFuZCBudXJ0dXJpbmcgYSBjaXJjdW1wbGFuZXRhcnkgbW9vbi1kaXNrLicsXG4gICAgdGFyZ2V0R2FwczogW1xuICAgICAgeyByYWRpdXNOb3JtOiAwLjIyLCBoYWxmV2lkdGg6IDAuMDQyLCBkZXB0aDogMC44MCwgYXVMYWJlbDogJzI0IEFVJyB9LFxuICAgICAgeyByYWRpdXNOb3JtOiAwLjQxLCBoYWxmV2lkdGg6IDAuMDUyLCBkZXB0aDogMC44NSwgYXVMYWJlbDogJzQ1IEFVJyB9LFxuICAgICAgeyByYWRpdXNOb3JtOiAwLjYwLCBoYWxmV2lkdGg6IDAuMDU4LCBkZXB0aDogMC44NiwgYXVMYWJlbDogJzY2IEFVJyB9LFxuICAgICAgeyByYWRpdXNOb3JtOiAwLjc5LCBoYWxmV2lkdGg6IDAuMDU1LCBkZXB0aDogMC44MiwgYXVMYWJlbDogJzg3IEFVJyB9LFxuICAgIF0sXG4gICAgdW5sb2NrQ29uY2VwdDogJ3NwaXJhbF93YXZlcycsXG4gICAgcGFwZXJJZDogJ3BhcGVyX21hc3Rlcl9zdXJ2ZXknLFxuICAgIHF1aXpJZDogJ3F1aXpfbWFzdGVyX3N1cnZleScsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TWlzc2lvbkJ5SWQoaWQ6IHN0cmluZyk6IE1pc3Npb25Db25maWcge1xuICByZXR1cm4gTUlTU0lPTlMuZmluZCgobSkgPT4gbS5pZCA9PT0gaWQpID8/IE1JU1NJT05TWzBdO1xufVxuIiwgImltcG9ydCB0eXBlIHsgRHVzdFBhcnRpY2xlLCBNaXNzaW9uQ29uZmlnLCBQcm90b3BsYW5ldCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUklOR19CSU5TID0gMTQwO1xuZXhwb3J0IGNvbnN0IE1JTl9ESVNLX1IgPSAwLjA4O1xuZXhwb3J0IGNvbnN0IE1BWF9ESVNLX1IgPSAwLjk2O1xuZXhwb3J0IGNvbnN0IFBBUlRJQ0xFX0NPVU5UID0gMjYwMDtcblxuY29uc3QgUExBTkVUX0xFVFRFUlMgPSBbJ2InLCAnYycsICdkJywgJ2UnLCAnZicsICdnJ107XG5cbmZ1bmN0aW9uIHNlZWRlZFJhbmRvbShzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgcyA9IHNlZWQgPj4+IDA7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgcyA9IChzICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiBzIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpblRvUmFkaXVzKGluZGV4OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB0ID0gaW5kZXggLyAoUklOR19CSU5TIC0gMSk7XG4gIHJldHVybiBNSU5fRElTS19SICsgdCAqIChNQVhfRElTS19SIC0gTUlOX0RJU0tfUik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByYWRpdXNUb0JpbihyOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB0ID0gKHIgLSBNSU5fRElTS19SKSAvIChNQVhfRElTS19SIC0gTUlOX0RJU0tfUik7XG4gIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLm1pbihSSU5HX0JJTlMgLSAxLCBNYXRoLnJvdW5kKHQgKiAoUklOR19CSU5TIC0gMSkpKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGFuZXRHYXBIYWxmV2lkdGgocDogUHJvdG9wbGFuZXQpOiBudW1iZXIge1xuICByZXR1cm4gMC4wMjIgKyAwLjAyNiAqIE1hdGgucG93KHAubWFzc01qLCAwLjM2KSAqIE1hdGgucG93KHAucmFkaXVzTm9ybSwgMC40Mik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGFuZXRHYXBEZXB0aChwOiBQcm90b3BsYW5ldCk6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1pbigwLjk1LCAwLjU0ICsgMC4yMSAqIE1hdGgubG9nMXAocC5tYXNzTWopKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGtlcGxlck9tZWdhKHI6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAwLjI0IC8gTWF0aC5wb3coTWF0aC5tYXgoMC4xMiwgciksIDEuMzUpO1xufVxuXG5leHBvcnQgY2xhc3MgRGlza1NpbXVsYXRpb24ge1xuICBtaXNzaW9uOiBNaXNzaW9uQ29uZmlnO1xuICBiYXNlbGluZVByb2ZpbGUgPSBuZXcgRmxvYXQzMkFycmF5KFJJTkdfQklOUyk7XG4gIHRhcmdldFByb2ZpbGUgPSBuZXcgRmxvYXQzMkFycmF5KFJJTkdfQklOUyk7XG4gIGN1cnJlbnRQcm9maWxlID0gbmV3IEZsb2F0MzJBcnJheShSSU5HX0JJTlMpO1xuICBkZXNpcmVkUHJvZmlsZSA9IG5ldyBGbG9hdDMyQXJyYXkoUklOR19CSU5TKTtcbiAgcHJvdG9wbGFuZXRzOiBQcm90b3BsYW5ldFtdID0gW107XG4gIHBhcnRpY2xlczogRHVzdFBhcnRpY2xlW10gPSBbXTtcblxuICBuZXh0UGxhbmV0SWQgPSAxO1xuICBlbGFwc2VkID0gMDtcbiAgdGltZVNjYWxlID0gMTtcbiAgbWF0Y2hQZXJjZW50ID0gMDtcbiAgbWF4Q3BkUGVyY2VudCA9IDA7XG5cbiAgLy8gRHluYW1pYyBEdXN0IFN0b3JtIERyaWZ0IHN0YXRlXG4gIHN0b3JtVGltZXIgPSAwO1xuICBzdG9ybUludGVuc2l0eSA9IDA7IC8vIDAuLjFcbiAgc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgc3Rvcm1Ib2xkU2Vjb25kcyA9IDA7XG4gIG1pc3Npb25Db21wbGV0ZWQgPSBmYWxzZTtcblxuICAvLyBDYWxsYmFja3MgZm9yIGF1ZGlvIC8gZWR1Y2F0aW9uYWwgdHJpZ2dlcnNcbiAgb25HYXBDbGVhcmVkPzogKHBsYW5ldDogUHJvdG9wbGFuZXQpID0+IHZvaWQ7XG4gIG9uQ3BkTWlsZXN0b25lPzogKHBsYW5ldDogUHJvdG9wbGFuZXQpID0+IHZvaWQ7XG4gIG9uU3Rvcm1TdGFydD86ICgpID0+IHZvaWQ7XG4gIG9uTWlzc2lvbkNvbXBsZXRlPzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGNwZE1pbGVzdG9uZU5vdGlmaWVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IobWlzc2lvbjogTWlzc2lvbkNvbmZpZykge1xuICAgIHRoaXMubWlzc2lvbiA9IG1pc3Npb247XG4gICAgdGhpcy5pbml0UGFydGljbGVzKCk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbihtaXNzaW9uLCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGluaXRQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgcmFuZCA9IHNlZWRlZFJhbmRvbSgxMjM5MjAyNik7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFBBUlRJQ0xFX0NPVU5UOyBpKyspIHtcbiAgICAgIC8vIFNsaWdodGx5IGRlbnNlciBpbiBpbm5lci1taWQgZGlza1xuICAgICAgY29uc3QgdSA9IHJhbmQoKTtcbiAgICAgIGNvbnN0IHIgPSBNSU5fRElTS19SICsgMC4wMyArIE1hdGgucG93KHUsIDAuODUpICogKE1BWF9ESVNLX1IgLSBNSU5fRElTS19SIC0gMC4wNSk7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgcixcbiAgICAgICAgYmFzZVI6IHIsXG4gICAgICAgIHRoZXRhOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc2l6ZTogMS4wICsgcmFuZCgpICogMS45LFxuICAgICAgICBicmlnaHRuZXNzOiAwLjQyICsgcmFuZCgpICogMC41OCxcbiAgICAgICAgZHJpZnRQaGFzZTogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBsb2FkTWlzc2lvbihtaXNzaW9uOiBNaXNzaW9uQ29uZmlnLCBpc0RlbW8gPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbiA9IG1pc3Npb247XG4gICAgdGhpcy5wcm90b3BsYW5ldHMgPSBbXTtcbiAgICB0aGlzLm5leHRQbGFuZXRJZCA9IDE7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnN0b3JtVGltZXIgPSAwO1xuICAgIHRoaXMuc3Rvcm1JbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0b3JtSG9sZFNlY29uZHMgPSAwO1xuICAgIHRoaXMubWlzc2lvbkNvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuY3BkTWlsZXN0b25lTm90aWZpZWQgPSBmYWxzZTtcblxuICAgIC8vIEJ1aWxkIHNtb290aCBiYXNlbGluZSBkdXN0IGVtaXNzaW9uIHByb2ZpbGUgKEFMTUEgQmFuZCA2IGNvbnRpbnV1bSlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFJJTkdfQklOUzsgaSsrKSB7XG4gICAgICBjb25zdCByID0gYmluVG9SYWRpdXMoaSk7XG4gICAgICBjb25zdCBpbm5lckZhZGUgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCAociAtIE1JTl9ESVNLX1IpIC8gMC4wOSkpO1xuICAgICAgY29uc3Qgb3V0ZXJGYWRlID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgKE1BWF9ESVNLX1IgLSByKSAvIDAuMTQpKTtcbiAgICAgIGNvbnN0IHJhZGlhbFNsb3BlID0gMS4wIC0gMC4zNCAqICgociAtIE1JTl9ESVNLX1IpIC8gKE1BWF9ESVNLX1IgLSBNSU5fRElTS19SKSk7XG4gICAgICBjb25zdCBiYXNlID0gTWF0aC5tYXgoMC4wNSwgaW5uZXJGYWRlICogb3V0ZXJGYWRlICogcmFkaWFsU2xvcGUgKiAwLjkyKTtcbiAgICAgIHRoaXMuYmFzZWxpbmVQcm9maWxlW2ldID0gYmFzZTtcbiAgICAgIHRoaXMuY3VycmVudFByb2ZpbGVbaV0gPSBiYXNlO1xuICAgICAgdGhpcy5kZXNpcmVkUHJvZmlsZVtpXSA9IGJhc2U7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgVGFyZ2V0IEFMTUEgUHJvZmlsZSBmcm9tIG1pc3Npb24gdGFyZ2V0R2Fwc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgUklOR19CSU5TOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSBiaW5Ub1JhZGl1cyhpKTtcbiAgICAgIGxldCB2YWwgPSB0aGlzLmJhc2VsaW5lUHJvZmlsZVtpXTtcbiAgICAgIGZvciAoY29uc3QgZ2FwIG9mIG1pc3Npb24udGFyZ2V0R2Fwcykge1xuICAgICAgICBjb25zdCBkID0gKHIgLSBnYXAucmFkaXVzTm9ybSkgLyBnYXAuaGFsZldpZHRoO1xuICAgICAgICBjb25zdCB0cm91Z2ggPSBNYXRoLmV4cCgtMC41ICogZCAqIGQpICogZ2FwLmRlcHRoO1xuICAgICAgICAvLyBCcmlnaHQgZHVzdCBwcmVzc3VyZS1idW1wIHJpZGdlcyBmbGFua2luZyB0aGUgZ2FwXG4gICAgICAgIGNvbnN0IGRPdXRlciA9IChNYXRoLmFicyhyIC0gZ2FwLnJhZGl1c05vcm0pIC0gZ2FwLmhhbGZXaWR0aCAqIDEuNTUpIC8gKGdhcC5oYWxmV2lkdGggKiAwLjY1KTtcbiAgICAgICAgY29uc3QgcmlkZ2UgPSBNYXRoLmV4cCgtMC41ICogZE91dGVyICogZE91dGVyKSAqIDAuMTYgKiBnYXAuZGVwdGg7XG4gICAgICAgIHZhbCA9IHZhbCAqICgxIC0gdHJvdWdoKSArIHJpZGdlICogdGhpcy5iYXNlbGluZVByb2ZpbGVbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnRhcmdldFByb2ZpbGVbaV0gPSBNYXRoLm1heCgwLjAyLCBNYXRoLm1pbigxLjEyLCB2YWwpKTtcbiAgICB9XG5cbiAgICAvLyBSZXNldCBwYXJ0aWNsZSBwb3NpdGlvbnMgY2xlYW5seVxuICAgIGZvciAoY29uc3QgcHQgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIHB0LnIgPSBwdC5iYXNlUjtcbiAgICB9XG5cbiAgICBpZiAoaXNEZW1vKSB7XG4gICAgICAvLyBMaXZlIGFuaW1hdGVkIEhMIFRhdXJpIHRpdGxlIHNjcmVlbiBzaG93Y2FzZVxuICAgICAgdGhpcy5hZGRQcm90b3BsYW5ldCgwLjMyLCAwLjgsIDEuOCk7XG4gICAgICB0aGlzLmFkZFByb3RvcGxhbmV0KDAuNjYsIDMuNiwgMi42KTtcbiAgICAgIC8vIFByZS13YXJtIGNhcnZpbmcgc28gdGl0bGUgc2NyZWVuIGltbWVkaWF0ZWx5IGxvb2tzIGljb25pY1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA0NTsgaysrKSB7XG4gICAgICAgIHRoaXMuc3RlcCgwLjA4LCB0cnVlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWNvbXB1dGVNYXRjaCgpO1xuICAgIH1cbiAgfVxuXG4gIGFkZFByb3RvcGxhbmV0KHJhZGl1c05vcm06IG51bWJlciwgYW5nbGVSYWQgPSAwLCBtYXNzTWogPSAxLjYpOiBQcm90b3BsYW5ldCB8IG51bGwge1xuICAgIGlmICh0aGlzLnByb3RvcGxhbmV0cy5sZW5ndGggPj0gdGhpcy5taXNzaW9uLm1heFBsYW5ldHMpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICBjb25zdCBjbGFtcGVkUiA9IE1hdGgubWF4KDAuMTQsIE1hdGgubWluKDAuODksIHJhZGl1c05vcm0pKTtcbiAgICBjb25zdCBjbGFtcGVkTWFzcyA9IE1hdGgubWF4KDAuMiwgTWF0aC5taW4oMTAuMCwgbWFzc01qKSk7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5wcm90b3BsYW5ldHMubGVuZ3RoO1xuICAgIGNvbnN0IGxldHRlciA9IFBMQU5FVF9MRVRURVJTW2lkeF0gPz8gYHAke2lkeCArIDF9YDtcbiAgICBjb25zdCBwbGFuZXQ6IFByb3RvcGxhbmV0ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFBsYW5ldElkKyssXG4gICAgICBuYW1lOiBgJHt0aGlzLm1pc3Npb24uc3Rhck5hbWV9ICR7bGV0dGVyfWAsXG4gICAgICByYWRpdXNOb3JtOiBjbGFtcGVkUixcbiAgICAgIGFuZ2xlOiBhbmdsZVJhZCxcbiAgICAgIG1hc3NNajogY2xhbXBlZE1hc3MsXG4gICAgICBjcGRQcm9ncmVzczogMC4wOCxcbiAgICAgIG9tZWdhOiBrZXBsZXJPbWVnYShjbGFtcGVkUiksXG4gICAgICBtb29uUGhhc2U6IGFuZ2xlUmFkICogMixcbiAgICAgIGFnZTogMCxcbiAgICAgIGNsZWFyZWRDaGltZVBsYXllZDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLnByb3RvcGxhbmV0cy5wdXNoKHBsYW5ldCk7XG4gICAgcmV0dXJuIHBsYW5ldDtcbiAgfVxuXG4gIHJlbW92ZVByb3RvcGxhbmV0KGlkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBiZWZvcmUgPSB0aGlzLnByb3RvcGxhbmV0cy5sZW5ndGg7XG4gICAgdGhpcy5wcm90b3BsYW5ldHMgPSB0aGlzLnByb3RvcGxhbmV0cy5maWx0ZXIoKHApID0+IHAuaWQgIT09IGlkKTtcbiAgICByZXR1cm4gdGhpcy5wcm90b3BsYW5ldHMubGVuZ3RoIDwgYmVmb3JlO1xuICB9XG5cbiAgY2xlYXJQcm90b3BsYW5ldHMoKTogdm9pZCB7XG4gICAgdGhpcy5wcm90b3BsYW5ldHMgPSBbXTtcbiAgICB0aGlzLnN0b3JtSG9sZFNlY29uZHMgPSAwO1xuICB9XG5cbiAgbW92ZVByb3RvcGxhbmV0KGlkOiBudW1iZXIsIHJhZGl1c05vcm06IG51bWJlciwgYW5nbGVSYWQ/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5wcm90b3BsYW5ldHMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gaWQpO1xuICAgIGlmICghcCkgcmV0dXJuO1xuICAgIHAucmFkaXVzTm9ybSA9IE1hdGgubWF4KDAuMTQsIE1hdGgubWluKDAuODksIHJhZGl1c05vcm0pKTtcbiAgICBwLm9tZWdhID0ga2VwbGVyT21lZ2EocC5yYWRpdXNOb3JtKTtcbiAgICBpZiAoYW5nbGVSYWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgcC5hbmdsZSA9IGFuZ2xlUmFkO1xuICAgIH1cbiAgfVxuXG4gIHNldFByb3RvcGxhbmV0TWFzcyhpZDogbnVtYmVyLCBtYXNzTWo6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLnByb3RvcGxhbmV0cy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSBpZCk7XG4gICAgaWYgKCFwKSByZXR1cm47XG4gICAgcC5tYXNzTWogPSBNYXRoLm1heCgwLjIsIE1hdGgubWluKDEwLjAsIE1hdGgucm91bmQobWFzc01qICogMTApIC8gMTApKTtcbiAgfVxuXG4gIHN0ZXAocmF3RHQ6IG51bWJlciwgaXNEZW1vID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIHJhd0R0KSkgKiB0aGlzLnRpbWVTY2FsZTtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gMS4gVXBkYXRlIER1c3QgU3Rvcm0gRHJpZnQgd2F2ZSAod2hlbiBlbmFibGVkIGZvciBtaXNzaW9uKVxuICAgIGlmICh0aGlzLm1pc3Npb24uaGFzRHVzdFN0b3JtICYmICFpc0RlbW8pIHtcbiAgICAgIHRoaXMuc3Rvcm1UaW1lciArPSBkdDtcbiAgICAgIC8vIEN5Y2xlOiA2cyBjYWxtIC0+IDEwcyBhY3RpdmUgc3Rvcm0gd2F2ZSAtPiByZXBlYXRcbiAgICAgIGNvbnN0IGN5Y2xlUG9zID0gdGhpcy5zdG9ybVRpbWVyICUgMTY7XG4gICAgICBjb25zdCB3YXNBY3RpdmUgPSB0aGlzLnN0b3JtQWN0aXZlO1xuICAgICAgdGhpcy5zdG9ybUFjdGl2ZSA9IGN5Y2xlUG9zID49IDUuMDtcbiAgICAgIGNvbnN0IHRhcmdldEludGVuc2l0eSA9IHRoaXMuc3Rvcm1BY3RpdmVcbiAgICAgICAgPyBNYXRoLnNpbigoKGN5Y2xlUG9zIC0gNS4wKSAvIDExLjApICogTWF0aC5QSSlcbiAgICAgICAgOiAwO1xuICAgICAgdGhpcy5zdG9ybUludGVuc2l0eSArPSAodGFyZ2V0SW50ZW5zaXR5IC0gdGhpcy5zdG9ybUludGVuc2l0eSkgKiBNYXRoLm1pbigxLCBkdCAqIDIuNSk7XG4gICAgICBpZiAodGhpcy5zdG9ybUFjdGl2ZSAmJiAhd2FzQWN0aXZlKSB7XG4gICAgICAgIHRoaXMub25TdG9ybVN0YXJ0Py4oKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zdG9ybUludGVuc2l0eSA9IDA7XG4gICAgfVxuXG4gICAgLy8gMi4gT3JiaXQgcHJvdG9wbGFuZXRzICYgYWNjcmV0ZSBDaXJjdW1wbGFuZXRhcnkgTW9vbi1EaXNrc1xuICAgIGxldCBtYXhDcGQgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3RvcGxhbmV0cykge1xuICAgICAgcC5hZ2UgKz0gZHQ7XG4gICAgICBwLm9tZWdhID0ga2VwbGVyT21lZ2EocC5yYWRpdXNOb3JtKTtcbiAgICAgIHAuYW5nbGUgPSAocC5hbmdsZSArIHAub21lZ2EgKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgcC5tb29uUGhhc2UgPSAocC5tb29uUGhhc2UgKyAoMi40ICsgcC5tYXNzTWogKiAwLjI1KSAqIGR0KSAlIChNYXRoLlBJICogMik7XG5cbiAgICAgIC8vIENQRCBncm93dGggc2NhbGVzIHdpdGggbWFzcyBhbmQgdGltZSBzcGVudCBjbGVhcmluZyBkdXN0XG4gICAgICBjb25zdCBjcGRDYXAgPSBNYXRoLm1pbigxLjAsIDAuMjIgKyAwLjE2ICogcC5tYXNzTWopO1xuICAgICAgY29uc3QgZ3Jvd3RoUmF0ZSA9ICgwLjA0NSArIDAuMDIyICogTWF0aC5zcXJ0KHAubWFzc01qKSkgKiBkdDtcbiAgICAgIGlmIChwLmNwZFByb2dyZXNzIDwgY3BkQ2FwKSB7XG4gICAgICAgIHAuY3BkUHJvZ3Jlc3MgPSBNYXRoLm1pbihjcGRDYXAsIHAuY3BkUHJvZ3Jlc3MgKyBncm93dGhSYXRlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAuY3BkUHJvZ3Jlc3MgPSBNYXRoLm1heChjcGRDYXAsIHAuY3BkUHJvZ3Jlc3MgLSAwLjAzICogZHQpO1xuICAgICAgfVxuXG4gICAgICBpZiAocC5jcGRQcm9ncmVzcyA+IG1heENwZCkgbWF4Q3BkID0gcC5jcGRQcm9ncmVzcztcblxuICAgICAgaWYgKCFpc0RlbW8gJiYgIXAuY2xlYXJlZENoaW1lUGxheWVkICYmIHAuYWdlID4gMS40KSB7XG4gICAgICAgIHAuY2xlYXJlZENoaW1lUGxheWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5vbkdhcENsZWFyZWQ/LihwKTtcbiAgICAgIH1cbiAgICAgIGlmICghaXNEZW1vICYmICF0aGlzLmNwZE1pbGVzdG9uZU5vdGlmaWVkICYmIHAuY3BkUHJvZ3Jlc3MgPj0gMC40OCkge1xuICAgICAgICB0aGlzLmNwZE1pbGVzdG9uZU5vdGlmaWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5vbkNwZE1pbGVzdG9uZT8uKHApO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLm1heENwZFBlcmNlbnQgPSBNYXRoLnJvdW5kKG1heENwZCAqIDEwMCk7XG5cbiAgICAvLyAzLiBDb21wdXRlIGRlc2lyZWQgcmFkaWFsIGR1c3QgcHJvZmlsZSBmcm9tIGFsbCBwcm90b3BsYW5ldHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFJJTkdfQklOUzsgaSsrKSB7XG4gICAgICBjb25zdCByID0gYmluVG9SYWRpdXMoaSk7XG4gICAgICBsZXQgdmFsID0gdGhpcy5iYXNlbGluZVByb2ZpbGVbaV07XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm90b3BsYW5ldHMpIHtcbiAgICAgICAgY29uc3QgaHcgPSBwbGFuZXRHYXBIYWxmV2lkdGgocCk7XG4gICAgICAgIC8vIER1c3Qgc3Rvcm0gc2xpZ2h0bHkgbmFycm93cy9maWxscyBsb3ctbWFzcyBwbGFuZXQgZ2FwcyB1bmxlc3MgbWFzcyBpcyB0dW5lZCBoaWdoXG4gICAgICAgIGNvbnN0IHN0b3JtRmlsbEZhY3RvciA9XG4gICAgICAgICAgdGhpcy5zdG9ybUludGVuc2l0eSA+IDAuMDFcbiAgICAgICAgICAgID8gTWF0aC5tYXgoMC41OCwgMS4wIC0gKHRoaXMuc3Rvcm1JbnRlbnNpdHkgKiAwLjQ0KSAvIE1hdGgucG93KHAubWFzc01qICsgMC40LCAwLjU1KSlcbiAgICAgICAgICAgIDogMS4wO1xuICAgICAgICBjb25zdCBkZXB0aCA9IHBsYW5ldEdhcERlcHRoKHApICogc3Rvcm1GaWxsRmFjdG9yO1xuICAgICAgICBjb25zdCBkID0gKHIgLSBwLnJhZGl1c05vcm0pIC8gaHc7XG4gICAgICAgIGNvbnN0IHRyb3VnaCA9IE1hdGguZXhwKC0wLjUgKiBkICogZCkgKiBkZXB0aDtcblxuICAgICAgICBjb25zdCBkRWRnZSA9IChNYXRoLmFicyhyIC0gcC5yYWRpdXNOb3JtKSAtIGh3ICogMS41NSkgLyAoaHcgKiAwLjY1KTtcbiAgICAgICAgY29uc3QgcmlkZ2UgPSBNYXRoLmV4cCgtMC41ICogZEVkZ2UgKiBkRWRnZSkgKiAwLjE2ICogZGVwdGg7XG5cbiAgICAgICAgdmFsID0gdmFsICogKDEgLSB0cm91Z2gpICsgcmlkZ2UgKiB0aGlzLmJhc2VsaW5lUHJvZmlsZVtpXTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVzaXJlZFByb2ZpbGVbaV0gPSBNYXRoLm1heCgwLjAyLCBNYXRoLm1pbigxLjE1LCB2YWwpKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBldm9sdmUgY3VycmVudFByb2ZpbGUgdG93YXJkIGRlc2lyZWRQcm9maWxlXG4gICAgY29uc3QgZXZvbHZlUmF0ZSA9IE1hdGgubWluKDEsIGR0ICogMS44NSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBSSU5HX0JJTlM7IGkrKykge1xuICAgICAgdGhpcy5jdXJyZW50UHJvZmlsZVtpXSArPSAodGhpcy5kZXNpcmVkUHJvZmlsZVtpXSAtIHRoaXMuY3VycmVudFByb2ZpbGVbaV0pICogZXZvbHZlUmF0ZTtcbiAgICB9XG5cbiAgICAvLyA0LiBVcGRhdGUgb3JiaXRpbmcgZHVzdCBwYXJ0aWNsZXMgKEtlcGxlcmlhbiBzaGVhciArIGdhcCBjbGVhcmluZyBwdXNoICsgc3Rvcm0gZHJpZnQpXG4gICAgY29uc3Qgc3Rvcm1EcmlmdCA9IHRoaXMuc3Rvcm1JbnRlbnNpdHkgKiAwLjAyNiAqIGR0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwdC50aGV0YSArPSBrZXBsZXJPbWVnYShwdC5yKSAqIGR0O1xuICAgICAgaWYgKHB0LnRoZXRhID4gTWF0aC5QSSAqIDIpIHB0LnRoZXRhIC09IE1hdGguUEkgKiAyO1xuXG4gICAgICAvLyBHZW50bGUgZWxhc3RpYyBwdWxsIGJhY2sgdG8gYmFzZVIgKG9yIGlud2FyZCBkdXJpbmcgc3Rvcm0pXG4gICAgICBsZXQgdGFyZ2V0UiA9IHB0LmJhc2VSO1xuICAgICAgaWYgKHN0b3JtRHJpZnQgPiAwKSB7XG4gICAgICAgIHB0LnIgLT0gc3Rvcm1EcmlmdDtcbiAgICAgICAgaWYgKHB0LnIgPCBNSU5fRElTS19SICsgMC4wMikge1xuICAgICAgICAgIHB0LnIgPSBNQVhfRElTS19SIC0gMC4wMjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQdXNoIHBhcnRpY2xlcyBvdXQgb2YgY2FydmVkIHByb3RvcGxhbmV0IGxhbmVzIG9udG8gYnJpZ2h0IHJpbmcgcmlkZ2VzXG4gICAgICBmb3IgKGxldCBqID0gMDsgaiA8IHRoaXMucHJvdG9wbGFuZXRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLnByb3RvcGxhbmV0c1tqXTtcbiAgICAgICAgY29uc3QgaHcgPSBwbGFuZXRHYXBIYWxmV2lkdGgocCk7XG4gICAgICAgIGNvbnN0IGRyID0gcHQuciAtIHAucmFkaXVzTm9ybTtcbiAgICAgICAgY29uc3QgYWJzRHIgPSBNYXRoLmFicyhkcik7XG4gICAgICAgIGlmIChhYnNEciA8IGh3ICogMS40NSkge1xuICAgICAgICAgIGNvbnN0IHB1c2hEaXIgPSBkciA+PSAwID8gMSA6IC0xO1xuICAgICAgICAgIGNvbnN0IHN0cmVuZ3RoID0gKDEgLSBhYnNEciAvIChodyAqIDEuNDUpKSAqICgwLjA5ICsgMC4wMyAqIE1hdGguc3FydChwLm1hc3NNaikpO1xuICAgICAgICAgIHB0LnIgKz0gcHVzaERpciAqIHN0cmVuZ3RoICogZHQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2VudGxlIHJldHVybiB0b3dhcmQgYmFzZVIgaWYgbm8gcGxhbmV0IG9jY3VwaWVzIHRoYXQgem9uZVxuICAgICAgY29uc3QgYmluID0gcmFkaXVzVG9CaW4ocHQucik7XG4gICAgICBpZiAodGhpcy5jdXJyZW50UHJvZmlsZVtiaW5dID4gMC40NSAmJiBzdG9ybURyaWZ0ID09PSAwKSB7XG4gICAgICAgIHB0LnIgKz0gKHRhcmdldFIgLSBwdC5yKSAqIDAuMzUgKiBkdDtcbiAgICAgIH1cblxuICAgICAgaWYgKHB0LnIgPCBNSU5fRElTS19SICsgMC4wMTUpIHB0LnIgPSBNSU5fRElTS19SICsgMC4wMTU7XG4gICAgICBpZiAocHQuciA+IE1BWF9ESVNLX1IgLSAwLjAxNSkgcHQuciA9IE1BWF9ESVNLX1IgLSAwLjAxNTtcbiAgICB9XG5cbiAgICAvLyA1LiBFdmFsdWF0ZSBBTE1BIE1hdGNoICUgYW5kIE1pc3Npb24gQ29tcGxldGlvblxuICAgIGlmICghaXNEZW1vKSB7XG4gICAgICB0aGlzLnJlY29tcHV0ZU1hdGNoKCk7XG4gICAgICB0aGlzLmNoZWNrTWlzc2lvbkNvbXBsZXRpb24oZHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWF0Y2goKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCaW4gPSByYWRpdXNUb0JpbigwLjE0KTtcbiAgICBjb25zdCBlbmRCaW4gPSByYWRpdXNUb0JpbigwLjkwKTtcblxuICAgIGxldCB3ZWlnaHRlZEVycm9yID0gMDtcbiAgICBsZXQgdG90YWxXZWlnaHQgPSAwO1xuXG4gICAgZm9yIChsZXQgaSA9IHN0YXJ0QmluOyBpIDw9IGVuZEJpbjsgaSsrKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnRhcmdldFByb2ZpbGVbaV07XG4gICAgICBjb25zdCBjdXJyZW50ID0gdGhpcy5jdXJyZW50UHJvZmlsZVtpXTtcbiAgICAgIGNvbnN0IGJhc2UgPSB0aGlzLmJhc2VsaW5lUHJvZmlsZVtpXTtcbiAgICAgIC8vIFdlaWdodCBnYXAgcmVnaW9ucyBoaWdoZXIgc28gbWF0Y2hpbmcgdGhlIGFjdHVhbCBhbm51bGFyIGdhcHMgZHJpdmVzIHRoZSBzY29yZVxuICAgICAgY29uc3QgaXNHYXBab25lID0gYmFzZSAtIHRhcmdldCA+IDAuMTQgPyAyLjYgOiAxLjA7XG4gICAgICB3ZWlnaHRlZEVycm9yICs9IE1hdGguYWJzKGN1cnJlbnQgLSB0YXJnZXQpICogaXNHYXBab25lO1xuICAgICAgdG90YWxXZWlnaHQgKz0gaXNHYXBab25lICogTWF0aC5tYXgoMC4yNSwgYmFzZSk7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9ybUVyciA9IHRvdGFsV2VpZ2h0ID4gMCA/IHdlaWdodGVkRXJyb3IgLyB0b3RhbFdlaWdodCA6IDE7XG4gICAgLy8gTWFwIG5vcm1hbGl6ZWQgZXJyb3IgY2xlYW5seSBpbnRvIDAuLjEwMCVcbiAgICBjb25zdCByYXdTY29yZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKDEgLSBub3JtRXJyICogMS40NSkgKiAxMDApKTtcbiAgICB0aGlzLm1hdGNoUGVyY2VudCA9IE1hdGgucm91bmQocmF3U2NvcmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pc3Npb25Db21wbGV0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5taXNzaW9uQ29tcGxldGVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMucHJvdG9wbGFuZXRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zdG9ybUhvbGRTZWNvbmRzID0gMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtZWV0c01hdGNoID0gdGhpcy5tYXRjaFBlcmNlbnQgPj0gdGhpcy5taXNzaW9uLnRhcmdldE1hdGNoUGVyY2VudDtcbiAgICBjb25zdCBtZWV0c0NwZCA9XG4gICAgICB0aGlzLm1pc3Npb24ucmVxdWlyZUNwZFBlcmNlbnQgPT09IHVuZGVmaW5lZCB8fFxuICAgICAgdGhpcy5tYXhDcGRQZXJjZW50ID49IHRoaXMubWlzc2lvbi5yZXF1aXJlQ3BkUGVyY2VudDtcblxuICAgIGlmIChtZWV0c01hdGNoICYmIG1lZXRzQ3BkKSB7XG4gICAgICBjb25zdCByZXF1aXJlZEhvbGQgPSB0aGlzLm1pc3Npb24uc3Rvcm1Ib2xkU2Vjb25kcyA/PyAxLjI7XG4gICAgICB0aGlzLnN0b3JtSG9sZFNlY29uZHMgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdG9ybUhvbGRTZWNvbmRzID49IHJlcXVpcmVkSG9sZCkge1xuICAgICAgICB0aGlzLm1pc3Npb25Db21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm9uTWlzc2lvbkNvbXBsZXRlPy4oKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdG9ybUhvbGRTZWNvbmRzID0gTWF0aC5tYXgoMCwgdGhpcy5zdG9ybUhvbGRTZWNvbmRzIC0gZHQgKiAwLjcpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIERpc2tTaW11bGF0aW9uLFxuICBNQVhfRElTS19SLFxuICBNSU5fRElTS19SLFxuICBSSU5HX0JJTlMsXG4gIGJpblRvUmFkaXVzLFxuICBwbGFuZXRHYXBIYWxmV2lkdGgsXG4gIHJhZGl1c1RvQmluLFxufSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBQcm90b3BsYW5ldCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQmdTdGFyIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG4vKiogQXV0aGVudGljIEFMTUEgQmFuZCA2LzcgbWlsbGltZXRlci13YXZlIHRoZXJtYWwgYW1iZXItb24tYmxhY2sgY29sb3IgTFVUICovXG5mdW5jdGlvbiBhbG1hVGhlcm1hbENvbG9yKGludGVuc2l0eTogbnVtYmVyKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGludGVuc2l0eSkpO1xuICBpZiAodCA8IDAuMjUpIHtcbiAgICBjb25zdCBrID0gdCAvIDAuMjU7XG4gICAgcmV0dXJuIFtNYXRoLnJvdW5kKDYgKyA5OCAqIGspLCBNYXRoLnJvdW5kKDQgKyAyNCAqIGspLCBNYXRoLnJvdW5kKDEwICsgNCAqIGspXTtcbiAgfVxuICBpZiAodCA8IDAuNTgpIHtcbiAgICBjb25zdCBrID0gKHQgLSAwLjI1KSAvIDAuMzM7XG4gICAgcmV0dXJuIFtNYXRoLnJvdW5kKDEwNCArIDEyOCAqIGspLCBNYXRoLnJvdW5kKDI4ICsgODQgKiBrKSwgTWF0aC5yb3VuZCgxNCArIDEwICogayldO1xuICB9XG4gIGlmICh0IDwgMC44NSkge1xuICAgIGNvbnN0IGsgPSAodCAtIDAuNTgpIC8gMC4yNztcbiAgICByZXR1cm4gW01hdGgucm91bmQoMjMyICsgMjMgKiBrKSwgTWF0aC5yb3VuZCgxMTIgKyA5MiAqIGspLCBNYXRoLnJvdW5kKDI0ICsgNTQgKiBrKV07XG4gIH1cbiAgY29uc3QgayA9ICh0IC0gMC44NSkgLyAwLjE1O1xuICByZXR1cm4gWzI1NSwgTWF0aC5yb3VuZCgyMDQgKyA0NCAqIGspLCBNYXRoLnJvdW5kKDc4ICsgMTM1ICogayldO1xufVxuXG5leHBvcnQgY2xhc3MgRGlza1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHByb2ZpbGVDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHByb2ZpbGVDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcblxuICAvLyBPZmZzY3JlZW4gY2FjaGVkIGR1c3QgZ3JhaW4gZ2xvdyBzcHJpdGUgJiBjb250aW51dW0gZGlzayBidWZmZXJcbiAgcHJpdmF0ZSBkdXN0U3ByaXRlOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250aW51dW1DYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGNvbnRpbnV1bUN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGNvbnRpbnV1bVNpemUgPSAzNjA7XG5cbiAgcHJpdmF0ZSBiZ1N0YXJzOiBCZ1N0YXJbXSA9IFtdO1xuXG4gIHdpZHRoID0gMTI4MDtcbiAgaGVpZ2h0ID0gNzIwO1xuICBkcHIgPSAxO1xuICBjZW50ZXJYID0gNjQwO1xuICBjZW50ZXJZID0gMzYwO1xuICBkaXNrUmFkaXVzUHggPSAyNjA7XG5cbiAgc2hvd1RhcmdldE92ZXJsYXkgPSB0cnVlO1xuICBzZWxlY3RlZFBsYW5ldElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgaG92ZXJSYWRpdXNOb3JtOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBwcm9maWxlQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcsIHsgYWxwaGE6IGZhbHNlIH0pO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMucHJvZmlsZUNhbnZhcyA9IHByb2ZpbGVDYW52YXM7XG4gICAgY29uc3QgcEN0eCA9IHByb2ZpbGVDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIXBDdHgpIHRocm93IG5ldyBFcnJvcignUHJvZmlsZSAyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5wcm9maWxlQ3R4ID0gcEN0eDtcblxuICAgIHRoaXMuZHVzdFNwcml0ZSA9IHRoaXMuY3JlYXRlRHVzdEdsb3dTcHJpdGUoKTtcblxuICAgIHRoaXMuY29udGludXVtQ2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgdGhpcy5jb250aW51dW1DYW52YXMud2lkdGggPSB0aGlzLmNvbnRpbnV1bVNpemU7XG4gICAgdGhpcy5jb250aW51dW1DYW52YXMuaGVpZ2h0ID0gdGhpcy5jb250aW51dW1TaXplO1xuICAgIGNvbnN0IGNDdHggPSB0aGlzLmNvbnRpbnV1bUNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY0N0eCkgdGhyb3cgbmV3IEVycm9yKCdDb250aW51dW0gMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY29udGludXVtQ3R4ID0gY0N0eDtcblxuICAgIHRoaXMuaW5pdEJnU3RhcnMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEdXN0R2xvd1Nwcml0ZSgpOiBIVE1MQ2FudmFzRWxlbWVudCB7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSAxNjtcbiAgICBjLmhlaWdodCA9IDE2O1xuICAgIGNvbnN0IGcgPSBjLmdldENvbnRleHQoJzJkJykhO1xuICAgIGNvbnN0IGdyYWQgPSBnLmNyZWF0ZVJhZGlhbEdyYWRpZW50KDgsIDgsIDAuNSwgOCwgOCwgOCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMjYsIDE1MCwgMC45NSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQsICdyZ2JhKDI1NSwgMTQ4LCAzOCwgMC41NSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxODAsIDYyLCAxMiwgMCknKTtcbiAgICBnLmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgZy5maWxsUmVjdCgwLCAwLCAxNiwgMTYpO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0QmdTdGFycygpOiB2b2lkIHtcbiAgICBsZXQgcyA9IDkxODI3MztcbiAgICBjb25zdCByYW5kID0gKCkgPT4ge1xuICAgICAgcyA9IChzICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgICAgcmV0dXJuIHMgLyA0Mjk0OTY3Mjk2O1xuICAgIH07XG4gICAgdGhpcy5iZ1N0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMTA7IGkrKykge1xuICAgICAgdGhpcy5iZ1N0YXJzLnB1c2goe1xuICAgICAgICB4OiByYW5kKCksXG4gICAgICAgIHk6IHJhbmQoKSxcbiAgICAgICAgcjogMC41ICsgcmFuZCgpICogMS4zLFxuICAgICAgICBhOiAwLjE2ICsgcmFuZCgpICogMC40MixcbiAgICAgICAgcGhhc2U6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCBNYXRoLmZsb29yKHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpKTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcblxuICAgIHRoaXMuY2VudGVyWCA9IHRoaXMud2lkdGggKiAwLjU7XG4gICAgLy8gU2xpZ2h0bHkgYWJvdmUgdmVydGljYWwgY2VudGVyIG9uIG5hcnJvdyBtb2JpbGUgc28gYm90dG9tIGRvY2sgZG9lc24ndCBvYnNjdXJlIGRpc2tcbiAgICBjb25zdCBpc05hcnJvdyA9IHRoaXMud2lkdGggPCA2ODA7XG4gICAgdGhpcy5jZW50ZXJZID0gaXNOYXJyb3cgPyB0aGlzLmhlaWdodCAqIDAuNDQgOiB0aGlzLmhlaWdodCAqIDAuNTA7XG5cbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaXNOYXJyb3cgPyAxMTYgOiA5NjtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gaXNOYXJyb3cgPyAxNjggOiAxMTI7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCB0aGlzLmhlaWdodCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHRoaXMud2lkdGggLSAzNik7XG4gICAgdGhpcy5kaXNrUmFkaXVzUHggPSBNYXRoLm1pbihhdmFpbFcgKiAwLjQ4LCBhdmFpbEggKiAwLjUwLCAzNDApO1xuICB9XG5cbiAgc2NyZWVuVG9EaXNrKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogeyByYWRpdXNOb3JtOiBudW1iZXI7IGFuZ2xlOiBudW1iZXI7IGRpc3RQeDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdCAtIHRoaXMuY2VudGVyWDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wIC0gdGhpcy5jZW50ZXJZO1xuICAgIGNvbnN0IGRpc3RQeCA9IE1hdGguaHlwb3QoeCwgeSk7XG4gICAgY29uc3QgcmFkaXVzTm9ybSA9IGRpc3RQeCAvIE1hdGgubWF4KDEsIHRoaXMuZGlza1JhZGl1c1B4KTtcbiAgICBsZXQgYW5nbGUgPSBNYXRoLmF0YW4yKHksIHgpO1xuICAgIGlmIChhbmdsZSA8IDApIGFuZ2xlICs9IE1hdGguUEkgKiAyO1xuICAgIHJldHVybiB7IHJhZGl1c05vcm0sIGFuZ2xlLCBkaXN0UHggfTtcbiAgfVxuXG4gIGZpbmRQbGFuZXRBdChzaW06IERpc2tTaW11bGF0aW9uLCBjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlciwgaGl0UHggPSAyOCk6IFByb3RvcGxhbmV0IHwgbnVsbCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IG14ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBteSA9IGNsaWVudFkgLSByZWN0LnRvcDtcbiAgICBsZXQgYmVzdDogUHJvdG9wbGFuZXQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBoaXRQeDtcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc2ltLnByb3RvcGxhbmV0cykge1xuICAgICAgY29uc3QgcHggPSB0aGlzLmNlbnRlclggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHAucmFkaXVzTm9ybSAqIHRoaXMuZGlza1JhZGl1c1B4O1xuICAgICAgY29uc3QgcHkgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihwLmFuZ2xlKSAqIHAucmFkaXVzTm9ybSAqIHRoaXMuZGlza1JhZGl1c1B4O1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QobXggLSBweCwgbXkgLSBweSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IHA7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcmVuZGVyKHNpbTogRGlza1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gMS4gRGVlcCBzcGFjZSBvYnNpZGlhbiBiYWNrZHJvcFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA0MDMwOCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBjb3NtaWMgdmlnbmV0dGUgZ2xvdyBiZWhpbmQgdGhlIGRpc2tcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLmNlbnRlclgsXG4gICAgICB0aGlzLmNlbnRlclksXG4gICAgICB0aGlzLmRpc2tSYWRpdXNQeCAqIDAuMDgsXG4gICAgICB0aGlzLmNlbnRlclgsXG4gICAgICB0aGlzLmNlbnRlclksXG4gICAgICB0aGlzLmRpc2tSYWRpdXNQeCAqIDEuNDUsXG4gICAgKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDkyLCAzNCwgOCwgMC4yNCknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICdyZ2JhKDI2LCAxMiwgNiwgMC4xMCknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQsIDMsIDgsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gMi4gRGlzdGFudCBzdGFyZmllbGRcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuYmdTdGFycykge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNzIgKyAwLjI4ICogTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiAxLjQgKyBzdC5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjM1LCAyMjQsIDIxMCwgJHsoc3QuYSAqIHR3aW5rbGUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN0LnggKiB0aGlzLndpZHRoLCBzdC55ICogdGhpcy5oZWlnaHQsIHN0LnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gMy4gRmFpbnQgQUxNQSBpbnRlcmZlcm9tZXRlciBjYWxpYnJhdGlvbiByZXRpY2xlXG4gICAgdGhpcy5kcmF3SW50ZXJmZXJvbWV0ZXJHcmlkKGN0eCwgc2ltKTtcblxuICAgIC8vIDQuIEdsb3dpbmcgQUxNQSBtaWxsaW1ldGVyLXdhdmUgY29uY2VudHJpYyBkdXN0IGNvbnRpbnV1bVxuICAgIHRoaXMuZHJhd0NvbnRpbnV1bURpc2soY3R4LCBzaW0pO1xuXG4gICAgLy8gNS4gU3BpcmFsIGRlbnNpdHkgd2F2ZXMgKExpbmRibGFkIHdha2VzIHRyYWlsaW5nIGVhY2ggcHJvdG9wbGFuZXQpXG4gICAgdGhpcy5kcmF3U3BpcmFsRGVuc2l0eVdhdmVzKGN0eCwgc2ltKTtcblxuICAgIC8vIDYuIFRob3VzYW5kcyBvZiBvcmJpdGluZyBtaWxsaW1ldGVyLXdhdmUgZHVzdCBncmFpbnNcbiAgICB0aGlzLmRyYXdEdXN0UGFydGljbGVzKGN0eCwgc2ltKTtcblxuICAgIC8vIDcuIER5bmFtaWMgRHVzdCBTdG9ybSBEcmlmdCB3YXZlIG92ZXJsYXkgKHdoZW4gYWN0aXZlKVxuICAgIGlmIChzaW0uc3Rvcm1JbnRlbnNpdHkgPiAwLjA0KSB7XG4gICAgICB0aGlzLmRyYXdEdXN0U3Rvcm1PdmVybGF5KGN0eCwgc2ltKTtcbiAgICB9XG5cbiAgICAvLyA4LiBDeWFuIEFMTUEgVGFyZ2V0IFNjYW4gb3ZlcmxheSByaW5nc1xuICAgIGlmICh0aGlzLnNob3dUYXJnZXRPdmVybGF5KSB7XG4gICAgICB0aGlzLmRyYXdUYXJnZXRPdmVybGF5KGN0eCwgc2ltKTtcbiAgICB9XG5cbiAgICAvLyA5LiBIb3ZlciBwbGFjZW1lbnQgb3JiaXRhbCBndWlkZVxuICAgIGlmICh0aGlzLmhvdmVyUmFkaXVzTm9ybSAhPT0gbnVsbCAmJiB0aGlzLmhvdmVyUmFkaXVzTm9ybSA+PSAwLjE0ICYmIHRoaXMuaG92ZXJSYWRpdXNOb3JtIDw9IDAuODkpIHtcbiAgICAgIHRoaXMuZHJhd0hvdmVyR3VpZGUoY3R4LCBzaW0sIHRoaXMuaG92ZXJSYWRpdXNOb3JtKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gQ2VudHJhbCBuZXdib3JuIHN0YXIgKEhMIFRhdXJpIC8gUERTIDcwKVxuICAgIHRoaXMuZHJhd0NlbnRyYWxTdGFyKGN0eCwgc2ltKTtcblxuICAgIC8vIDExLiBQcm90b3BsYW5ldHMgJiBDaXJjdW1wbGFuZXRhcnkgTW9vbi1EaXNrc1xuICAgIGZvciAoY29uc3QgcCBvZiBzaW0ucHJvdG9wbGFuZXRzKSB7XG4gICAgICB0aGlzLmRyYXdQcm90b3BsYW5ldChjdHgsIHNpbSwgcCwgcC5pZCA9PT0gdGhpcy5zZWxlY3RlZFBsYW5ldElkKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gMTIuIExpdmUgQUxNQSBSYWRpYWwgQnJpZ2h0bmVzcyBQcm9maWxlIG9zY2lsbG9zY29wZVxuICAgIHRoaXMucmVuZGVyUHJvZmlsZUNoYXJ0KHNpbSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdJbnRlcmZlcm9tZXRlckdyaWQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogRGlza1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTcwLCA3MCwgMC4wNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuXG4gICAgLy8gQ3Jvc3NoYWlyIGF4ZXNcbiAgICBjb25zdCBleHRlbnQgPSB0aGlzLmRpc2tSYWRpdXNQeCAqIDEuMTI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5jZW50ZXJYIC0gZXh0ZW50LCB0aGlzLmNlbnRlclkpO1xuICAgIGN0eC5saW5lVG8odGhpcy5jZW50ZXJYICsgZXh0ZW50LCB0aGlzLmNlbnRlclkpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgLSBleHRlbnQpO1xuICAgIGN0eC5saW5lVG8odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgKyBleHRlbnQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE91dGVyIGNhbGlicmF0aW9uIHJpbmcgKyBzdWJ0bGUgQVUgdGlja3NcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgdGhpcy5kaXNrUmFkaXVzUHggKiAxLjAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTkwLCAxNzUsIDE2NSwgMC40NSknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjb25zdCBvdXRlckF1ID0gYCR7c2ltLm1pc3Npb24ubWF4QXV9IEFVYDtcbiAgICBjdHguZmlsbFRleHQob3V0ZXJBdSwgdGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgLSB0aGlzLmRpc2tSYWRpdXNQeCAqIDEuMDUgLSAzKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udGludXVtRGlzayhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBEaXNrU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IGNDdHggPSB0aGlzLmNvbnRpbnV1bUN0eDtcbiAgICBjb25zdCBTID0gdGhpcy5jb250aW51dW1TaXplO1xuICAgIGNvbnN0IGhhbGYgPSBTICogMC41O1xuICAgIGNDdHguY2xlYXJSZWN0KDAsIDAsIFMsIFMpO1xuXG4gICAgLy8gRHJhdyBjb25jZW50cmljIGdsb3dpbmcgdGhlcm1hbCByaW5ncyBmcm9tIG91dGVyIHRvIGlubmVyXG4gICAgY29uc3QgcmluZ1N0ZXBQeCA9ICgoTUFYX0RJU0tfUiAtIE1JTl9ESVNLX1IpICogaGFsZikgLyAoUklOR19CSU5TIC0gMSk7XG4gICAgZm9yIChsZXQgaSA9IFJJTkdfQklOUyAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByTm9ybSA9IGJpblRvUmFkaXVzKGkpO1xuICAgICAgY29uc3QgdmFsID0gc2ltLmN1cnJlbnRQcm9maWxlW2ldO1xuICAgICAgaWYgKHZhbCA8IDAuMDMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBbciwgZywgYl0gPSBhbG1hVGhlcm1hbENvbG9yKHZhbCAqIDAuOTYpO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigwLjkyLCBNYXRoLnBvdyh2YWwsIDAuNzgpICogMC44OCk7XG4gICAgICBjQ3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHtyfSwke2d9LCR7Yn0sJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY0N0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLjIsIHJpbmdTdGVwUHggKiAxLjU1KTtcbiAgICAgIGNDdHguYmVnaW5QYXRoKCk7XG4gICAgICBjQ3R4LmFyYyhoYWxmLCBoYWxmLCByTm9ybSAqIGhhbGYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGNDdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29tcG9zaXRlIHNtb290aCBtaWxsaW1ldGVyLXdhdmUgY29udGludXVtIG9udG8gbWFpbiBjYW52YXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnc2NyZWVuJztcbiAgICBjb25zdCBkcmF3U2l6ZSA9IHRoaXMuZGlza1JhZGl1c1B4ICogMjtcbiAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgdGhpcy5jb250aW51dW1DYW52YXMsXG4gICAgICB0aGlzLmNlbnRlclggLSB0aGlzLmRpc2tSYWRpdXNQeCxcbiAgICAgIHRoaXMuY2VudGVyWSAtIHRoaXMuZGlza1JhZGl1c1B4LFxuICAgICAgZHJhd1NpemUsXG4gICAgICBkcmF3U2l6ZSxcbiAgICApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGlyYWxEZW5zaXR5V2F2ZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogRGlza1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBpZiAoc2ltLnByb3RvcGxhbmV0cy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2Ygc2ltLnByb3RvcGxhbmV0cykge1xuICAgICAgY29uc3QgaHcgPSBwbGFuZXRHYXBIYWxmV2lkdGgocCk7XG4gICAgICBjb25zdCBzdHJlbmd0aCA9IE1hdGgubWluKDAuNDQsIDAuMTQgKyAwLjA4ICogTWF0aC5zcXJ0KHAubWFzc01qKSk7XG4gICAgICBjb25zdCBzZWdtZW50cyA9IDI0O1xuXG4gICAgICAvLyBPdXRlciB0cmFpbGluZyBzcGlyYWwgd2FrZSAocm90YXRlcyBzbG93ZXIgdGhhbiBwbGFuZXQgLT4gdHJhaWxzIGJlaGluZClcbiAgICAgIHRoaXMuZHJhd1dha2VBcm0oY3R4LCBwLnJhZGl1c05vcm0sIHAuYW5nbGUsIDEsIGh3LCBzdHJlbmd0aCwgc2VnbWVudHMpO1xuICAgICAgLy8gSW5uZXIgbGVhZGluZyBzcGlyYWwgd2FrZSAocm90YXRlcyBmYXN0ZXIgdGhhbiBwbGFuZXQgLT4gY3VydmVzIGFoZWFkKVxuICAgICAgdGhpcy5kcmF3V2FrZUFybShjdHgsIHAucmFkaXVzTm9ybSwgcC5hbmdsZSwgLTEsIGh3LCBzdHJlbmd0aCAqIDAuODUsIHNlZ21lbnRzKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2FrZUFybShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBycDogbnVtYmVyLFxuICAgIGFuZ2xlUDogbnVtYmVyLFxuICAgIGRpcjogMSB8IC0xLFxuICAgIGh3OiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBzZWdtZW50czogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBtYXhTcGFuID0gZGlyID09PSAxID8gTWF0aC5taW4oMC4yOCwgTUFYX0RJU0tfUiAtIHJwIC0gMC4wMykgOiBNYXRoLm1pbigwLjIyLCBycCAtIE1JTl9ESVNLX1IgLSAwLjAzKTtcbiAgICBpZiAobWF4U3BhbiA8PSAwLjAzKSByZXR1cm47XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gc2VnbWVudHM7IHMrKykge1xuICAgICAgY29uc3QgdSA9IHMgLyBzZWdtZW50cztcbiAgICAgIGNvbnN0IHIgPSBycCArIGRpciAqIChodyAqIDAuNyArIHUgKiBtYXhTcGFuKTtcbiAgICAgIC8vIEtlcGxlcmlhbiBzaGVhciB0d2lzdHMgdGhlIHNwaXJhbCB3YWtlIGdyYWNlZnVsbHlcbiAgICAgIGNvbnN0IHR3aXN0ID0gLWRpciAqIE1hdGgucG93KHUsIDEuMzUpICogMS42NTtcbiAgICAgIGNvbnN0IHRoZXRhID0gYW5nbGVQICsgdHdpc3Q7XG4gICAgICBjb25zdCB4ID0gdGhpcy5jZW50ZXJYICsgTWF0aC5jb3ModGhldGEpICogciAqIHRoaXMuZGlza1JhZGl1c1B4O1xuICAgICAgY29uc3QgeSA9IHRoaXMuY2VudGVyWSArIE1hdGguc2luKHRoZXRhKSAqIHIgKiB0aGlzLmRpc2tSYWRpdXNQeDtcbiAgICAgIGlmIChzID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDE5OCwgOTIsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMi41LCB0aGlzLmRpc2tSYWRpdXNQeCAqIDAuMDE4KTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHVzdFBhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBEaXNrU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGNvbnN0IGN4ID0gdGhpcy5jZW50ZXJYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5jZW50ZXJZO1xuICAgIGNvbnN0IHJhZCA9IHRoaXMuZGlza1JhZGl1c1B4O1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuZHVzdFNwcml0ZTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2ltLnBhcnRpY2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcHQgPSBzaW0ucGFydGljbGVzW2ldO1xuICAgICAgY29uc3QgYmluID0gcmFkaXVzVG9CaW4ocHQucik7XG4gICAgICBjb25zdCBsb2NhbERlbnNpdHkgPSBzaW0uY3VycmVudFByb2ZpbGVbYmluXTtcbiAgICAgIGlmIChsb2NhbERlbnNpdHkgPCAwLjA3KSBjb250aW51ZTtcblxuICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MocHQudGhldGEpICogcHQuciAqIHJhZDtcbiAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKHB0LnRoZXRhKSAqIHB0LnIgKiByYWQ7XG4gICAgICBjb25zdCBzeiA9IHB0LnNpemUgKiAoMC44NSArIDAuNTUgKiBsb2NhbERlbnNpdHkpICogMi4xO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5taW4oMC44MiwgcHQuYnJpZ2h0bmVzcyAqIGxvY2FsRGVuc2l0eSAqIDAuNzIpO1xuICAgICAgY3R4LmRyYXdJbWFnZShzcHJpdGUsIHggLSBzeiAqIDAuNSwgeSAtIHN6ICogMC41LCBzeiwgc3opO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEdXN0U3Rvcm1PdmVybGF5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IERpc2tTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGNvbnN0IHdhdmVzID0gNDtcbiAgICBmb3IgKGxldCB3ID0gMDsgdyA8IHdhdmVzOyB3KyspIHtcbiAgICAgIGNvbnN0IHBoYXNlID0gKChzaW0uZWxhcHNlZCAqIDAuMjggKyB3IC8gd2F2ZXMpICUgMSk7XG4gICAgICBjb25zdCByTm9ybSA9IE1BWF9ESVNLX1IgLSBwaGFzZSAqIChNQVhfRElTS19SIC0gTUlOX0RJU0tfUik7XG4gICAgICBjb25zdCBhbHBoYSA9IHNpbS5zdG9ybUludGVuc2l0eSAqIE1hdGguc2luKHBoYXNlICogTWF0aC5QSSkgKiAwLjI0O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAxMDgsIDQ4LCAke2FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMTYsIDEyXSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCByTm9ybSAqIHRoaXMuZGlza1JhZGl1c1B4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUYXJnZXRPdmVybGF5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IERpc2tTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3NywgMjMyLCAyNTUsIDAuNTgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzNSwgMjQwLCAyNTUsIDAuODUpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuXG4gICAgZm9yIChjb25zdCBnYXAgb2Ygc2ltLm1pc3Npb24udGFyZ2V0R2Fwcykge1xuICAgICAgY29uc3QgclB4ID0gZ2FwLnJhZGl1c05vcm0gKiB0aGlzLmRpc2tSYWRpdXNQeDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHJQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBMYWJlbCBhdCA0NVx1MDBCMCB0b3AtcmlnaHQgb24gdGhlIHRhcmdldCByaW5nIHdpdGggZGFyayBjb250cmFzdCBwaWxsXG4gICAgICBjb25zdCBseCA9IHRoaXMuY2VudGVyWCArIE1hdGguY29zKC0wLjY4KSAqIHJQeCArIDY7XG4gICAgICBjb25zdCBseSA9IHRoaXMuY2VudGVyWSArIE1hdGguc2luKC0wLjY4KSAqIHJQeCAtIDQ7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChnYXAuYXVMYWJlbCkud2lkdGg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgNSwgMTIsIDAuNzgpJztcbiAgICAgIGN0eC5maWxsUmVjdChseCAtIDQsIGx5IC0gMTEsIHR3ICsgOCwgMTUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzNSwgMjQwLCAyNTUsIDAuOTYpJztcbiAgICAgIGN0eC5maWxsVGV4dChnYXAuYXVMYWJlbCwgbHgsIGx5KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hvdmVyR3VpZGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogRGlza1NpbXVsYXRpb24sIHJOb3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHJQeCA9IHJOb3JtICogdGhpcy5kaXNrUmFkaXVzUHg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyMjQsIDEyNSwgMC40MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNV0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCByUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBhdSA9IChyTm9ybSAqIHNpbS5taXNzaW9uLm1heEF1KS50b0ZpeGVkKDEpO1xuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjMyLCAxNjAsIDAuODgpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGAke2F1fSBBVWAsIHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZIC0gclB4IC0gNik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NlbnRyYWxTdGFyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IERpc2tTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgMC4wNSAqIE1hdGguc2luKHNpbS5lbGFwc2VkICogMi40KTtcbiAgICBjb25zdCBzdGFyUiA9IE1hdGgubWF4KDksIHRoaXMuZGlza1JhZGl1c1B4ICogMC4wNTUpICogcHVsc2U7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMuY2VudGVyWCxcbiAgICAgIHRoaXMuY2VudGVyWSxcbiAgICAgIHN0YXJSICogMC4xNSxcbiAgICAgIHRoaXMuY2VudGVyWCxcbiAgICAgIHRoaXMuY2VudGVyWSxcbiAgICAgIHN0YXJSICogMy44LFxuICAgICk7XG4gICAgZ2xvdy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTIsIDIzOCwgMSknKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLjI2LCAncmdiYSgyNTUsIDIxMiwgMTE4LCAwLjkpJyk7XG4gICAgZ2xvdy5hZGRDb2xvclN0b3AoMC41OCwgJ3JnYmEoMjU1LCAxMzIsIDMyLCAwLjM1KScpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE4MCwgNTYsIDEyLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBnbG93O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBzdGFyUiAqIDMuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb3RvcGxhbmV0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogRGlza1NpbXVsYXRpb24sXG4gICAgcDogUHJvdG9wbGFuZXQsXG4gICAgc2VsZWN0ZWQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB4ID0gdGhpcy5jZW50ZXJYICsgTWF0aC5jb3MocC5hbmdsZSkgKiBwLnJhZGl1c05vcm0gKiB0aGlzLmRpc2tSYWRpdXNQeDtcbiAgICBjb25zdCBweSA9IHRoaXMuY2VudGVyWSArIE1hdGguc2luKHAuYW5nbGUpICogcC5yYWRpdXNOb3JtICogdGhpcy5kaXNrUmFkaXVzUHg7XG4gICAgY29uc3QgYm9keVIgPSBNYXRoLm1heCg1LjUsIDUgKyBNYXRoLnBvdyhwLm1hc3NNaiwgMC4zOCkgKiAzLjApO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIDEuIENpcmN1bXBsYW5ldGFyeSBNb29uLURpc2sgKENQRCkgc3dpcmxpbmcgYXJvdW5kIHRoZSBwcm90b3BsYW5ldFxuICAgIGlmIChwLmNwZFByb2dyZXNzID4gMC4xKSB7XG4gICAgICBjb25zdCBjcGRPdXRlciA9IGJvZHlSICogKDEuOCArIHAuY3BkUHJvZ3Jlc3MgKiAxLjQ1KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHB4LCBweSk7XG4gICAgICBjdHgucm90YXRlKHAubW9vblBoYXNlICogMC40NSk7XG4gICAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuXG4gICAgICBjb25zdCBjcGRHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIGJvZHlSICogMC45LCAwLCAwLCBjcGRPdXRlcik7XG4gICAgICBjcGRHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDI0MCwgMTg1LCAkeygwLjU1ICogcC5jcGRQcm9ncmVzcykudG9GaXhlZCgzKX0pYCk7XG4gICAgICBjcGRHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCBgcmdiYSgyNTUsIDE2OCwgNTYsICR7KDAuNDggKiBwLmNwZFByb2dyZXNzKS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGNwZEdyYWQuYWRkQ29sb3JTdG9wKDAuODUsIGByZ2JhKDc3LCAyMzIsIDI1NSwgJHsoMC4yOCAqIHAuY3BkUHJvZ3Jlc3MpLnRvRml4ZWQoMyl9KWApO1xuICAgICAgY3BkR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNzcsIDIzMiwgMjU1LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNwZEdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIGNwZE91dGVyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBUaW55IG9yYml0aW5nIGJhYnkgbW9vbnMgaW5zaWRlIHRoZSBDUERcbiAgICAgIGNvbnN0IG1vb25Db3VudCA9IHAuY3BkUHJvZ3Jlc3MgPiAwLjYgPyAzIDogcC5jcGRQcm9ncmVzcyA+IDAuMzUgPyAyIDogMTtcbiAgICAgIGZvciAobGV0IG0gPSAwOyBtIDwgbW9vbkNvdW50OyBtKyspIHtcbiAgICAgICAgY29uc3QgbUFuZ2xlID0gcC5tb29uUGhhc2UgKiAoMS4yICsgbSAqIDAuNSkgKyBtICogMi4xO1xuICAgICAgICBjb25zdCBtRGlzdCA9IGJvZHlSICogKDEuNCArIG0gKiAwLjU1KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZThmYmZmJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKE1hdGguY29zKG1BbmdsZSkgKiBtRGlzdCwgTWF0aC5zaW4obUFuZ2xlKSAqIG1EaXN0LCAxLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUHJvdG9wbGFuZXQgZ2xvd2luZyBjb3JlXG4gICAgY29uc3QgY29yZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocHggLSBib2R5UiAqIDAuMjUsIHB5IC0gYm9keVIgKiAwLjI1LCAxLCBweCwgcHksIGJvZHlSKTtcbiAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmY5ZTYnKTtcbiAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyNmZmJhNTInKTtcbiAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNjOTU2MTYnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29yZUdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocHgsIHB5LCBib2R5UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyAzLiBTZWxlY3Rpb24gcmV0aWNsZSAmIHJlYWRvdXQgdGFnXG4gICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICBjb25zdCByaW5nUiA9IGJvZHlSICsgOSArIE1hdGguc2luKHNpbS5lbGFwc2VkICogNSkgKiAxLjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzRkZThmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCByaW5nUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCBhdSA9IChwLnJhZGl1c05vcm0gKiBzaW0ubWlzc2lvbi5tYXhBdSkudG9GaXhlZCgxKTtcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U2ZmJmZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYCR7cC5tYXNzTWoudG9GaXhlZCgxKX0gTV9KIFx1MjAyMiAke2F1fSBBVWAsIHB4LCBweSAtIHJpbmdSIC0gNik7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUHJvZmlsZUNoYXJ0KHNpbTogRGlza1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnByb2ZpbGVDdHg7XG4gICAgY29uc3QgdyA9IHRoaXMucHJvZmlsZUNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5wcm9maWxlQ2FudmFzLmhlaWdodDtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgZ3JpZCBiYXNlbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBoIC0gMTApO1xuICAgIGN0eC5saW5lVG8odywgaCAtIDEwKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBzdGFydEJpbiA9IHJhZGl1c1RvQmluKDAuMTQpO1xuICAgIGNvbnN0IGVuZEJpbiA9IHJhZGl1c1RvQmluKDAuOTApO1xuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxLCBlbmRCaW4gLSBzdGFydEJpbik7XG5cbiAgICAvLyAxLiBQbGF5ZXIncyBjdXJyZW50IGFtYmVyIGR1c3QgcHJvZmlsZSAoZmlsbGVkIGFyZWEgKyBicmlnaHQgc3Ryb2tlKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGggLSAxMCk7XG4gICAgZm9yIChsZXQgaSA9IHN0YXJ0QmluOyBpIDw9IGVuZEJpbjsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gKChpIC0gc3RhcnRCaW4pIC8gc3BhbikgKiB3O1xuICAgICAgY29uc3QgeSA9IGggLSAxMCAtIE1hdGgubWluKDEuMDgsIHNpbS5jdXJyZW50UHJvZmlsZVtpXSkgKiAoaCAtIDE4KTtcbiAgICAgIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5saW5lVG8odywgaCAtIDEwKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY29uc3QgZmlsbEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgZmlsbEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMTc4LCA2NCwgMC40NSknKTtcbiAgICBmaWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxMTAsIDI4LCAwLjA0KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsR3JhZDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSBzdGFydEJpbjsgaSA8PSBlbmRCaW47IGkrKykge1xuICAgICAgY29uc3QgeCA9ICgoaSAtIHN0YXJ0QmluKSAvIHNwYW4pICogdztcbiAgICAgIGNvbnN0IHkgPSBoIC0gMTAgLSBNYXRoLm1pbigxLjA4LCBzaW0uY3VycmVudFByb2ZpbGVbaV0pICogKGggLSAxOCk7XG4gICAgICBpZiAoaSA9PT0gc3RhcnRCaW4pIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZiZTRmJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyAyLiBUYXJnZXQgQUxNQSBvYnNlcnZhdGlvbiBwcm9maWxlIChkYXNoZWQgY3lhbiBsaW5lKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCAzXSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSBzdGFydEJpbjsgaSA8PSBlbmRCaW47IGkrKykge1xuICAgICAgY29uc3QgeCA9ICgoaSAtIHN0YXJ0QmluKSAvIHNwYW4pICogdztcbiAgICAgIGNvbnN0IHkgPSBoIC0gMTAgLSBNYXRoLm1pbigxLjA4LCBzaW0udGFyZ2V0UHJvZmlsZVtpXSkgKiAoaCAtIDE4KTtcbiAgICAgIGlmIChpID09PSBzdGFydEJpbikgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0ZGU4ZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBUaW55IG1hcmtlcnMgZm9yIHBsYWNlZCBwcm90b3BsYW5ldHMgYWxvbmcgYm90dG9tIGF4aXNcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc2ltLnByb3RvcGxhbmV0cykge1xuICAgICAgY29uc3QgdSA9IChwLnJhZGl1c05vcm0gLSAwLjE0KSAvICgwLjkwIC0gMC4xNCk7XG4gICAgICBjb25zdCB4ID0gTWF0aC5tYXgoMywgTWF0aC5taW4odyAtIDMsIHUgKiB3KSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5pZCA9PT0gdGhpcy5zZWxlY3RlZFBsYW5ldElkID8gJyM0ZGU4ZmYnIDogJyNmZmUwN2QnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCBoIC0gNSwgMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3Byb3RvcGxhbmV0X2dhcF9jYXJ2ZXJfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIGJlc3RNYXRjaEJ5TWlzc2lvbjoge30sXG4gIHVubG9ja2VkUGFwZXJzOiBbXSxcbiAgcGFzc2VkUXVpenplczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgcmVzZWFyY2hQb2ludHM6IDAsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjb21wbGV0ZWRNaXNzaW9uczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkTWlzc2lvbnMpID8gcmF3LmNvbXBsZXRlZE1pc3Npb25zIDogW10sXG4gICAgYmVzdE1hdGNoQnlNaXNzaW9uOlxuICAgICAgcmF3LmJlc3RNYXRjaEJ5TWlzc2lvbiAmJiB0eXBlb2YgcmF3LmJlc3RNYXRjaEJ5TWlzc2lvbiA9PT0gJ29iamVjdCdcbiAgICAgICAgPyB7IC4uLnJhdy5iZXN0TWF0Y2hCeU1pc3Npb24gfVxuICAgICAgICA6IHt9LFxuICAgIHVubG9ja2VkUGFwZXJzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZFBhcGVycykgPyByYXcudW5sb2NrZWRQYXBlcnMgOiBbXSxcbiAgICBwYXNzZWRRdWl6emVzOiBBcnJheS5pc0FycmF5KHJhdy5wYXNzZWRRdWl6emVzKSA/IHJhdy5wYXNzZWRRdWl6emVzIDogW10sXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gKHJhdy5zZWVuQ29uY2VwdHMgYXMgQ29uY2VwdElkW10pIDogW10sXG4gICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4ocmF3LnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICByZXNlYXJjaFBvaW50czogTnVtYmVyLmlzRmluaXRlKHJhdy5yZXNlYXJjaFBvaW50cykgPyBOdW1iZXIocmF3LnJlc2VhcmNoUG9pbnRzKSA6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFBsYXRmb3JtIHN0b3JhZ2UgZmFsbGJhY2sgYWxyZWFkeSBoYW5kbGVkIGluc2lkZSB3ZWIta2l0XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGF0dGFjaEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICk7XG59XG4iLCAiaW1wb3J0IHsgT2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ09OQ0VQVFMsIFFVSVpaRVMsIFJFU0VBUkNIX1BBUEVSUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBNSVNTSU9OUywgZ2V0TWlzc2lvbkJ5SWQgfSBmcm9tICcuL21pc3Npb25zJztcbmltcG9ydCB7IERpc2tSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHsgRGlza1NpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBhdHRhY2hBdXRvU2F2ZSwgaHlkcmF0ZVNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgQ29uY2VwdElkLCBHYW1lU3RhdGVTbmFwc2hvdCwgU2F2ZURhdGEsIFNjcmVlbk1vZGUgfSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgUHJvdG9wbGFuZXRHYXBDYXJ2ZXJBcHAge1xuICBwcml2YXRlIHNpbTogRGlza1NpbXVsYXRpb247XG4gIHByaXZhdGUgcmVuZGVyZXI6IERpc2tSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBPYnNlcnZhdG9yeUF1ZGlvKCk7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gLTE7IC8vIC0xID0gaW5hY3RpdmUsIDAuLjMgPSBhY3RpdmUgc3RlcFxuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlIGZvciBmaW5lLXR1bmluZyBhIHByb3RvcGxhbmV0J3Mgb3JiaXRhbCByYWRpdXNcbiAgcHJpdmF0ZSBkcmFnZ2luZ1BsYW5ldElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwb2ludGVyTW92ZWREdXJpbmdEcmFnID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBzaW1DYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHByb2ZpbGVDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVQcm9ncmVzc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRyb2xIaW50RWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbWlzc2lvblRhZ0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uTmFtZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXRjaFZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGFuZXRzVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBhcGVyc1ZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvYmplY3RpdmVUZXh0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0b3JtQmFubmVyRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcEJhZGdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCb2R5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsTmV4dEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkb2NrSWRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkb2NrU2VsZWN0ZWRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZG9ja1Byb21wdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWxQbGFuZXROYW1lRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlbFBsYW5ldEF1RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlbFBsYW5ldENwZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWxNYXNzVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1hc3NTbGlkZXJFbDogSFRNTElucHV0RWxlbWVudDtcblxuICBwcml2YXRlIG92ZXJsYXlUb2dnbGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNwZWVkQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3BFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUYWdFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJvZHlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxGb290ZXJFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0RnJhbWVUcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHBlbmRpbmdDb25jZXB0UXVldWU6IENvbmNlcHRJZFtdID0gW107XG4gIHByaXZhdGUgaHVkVGlja0FjY3VtID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnNpbUNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaW0tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5wcm9maWxlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb2ZpbGUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuaHVkT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudGl0bGVQcm9ncmVzc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXByb2dyZXNzLXN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9sLWhpbnQnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMubWlzc2lvblRhZ0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLXRhZycpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMubWlzc2lvbk5hbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi1uYW1lJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5tYXRjaFZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tYXRjaC12YWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnBsYW5ldHNWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGxhbmV0cy12YWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnBhcGVyc1ZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wYXBlcnMtdmFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5vYmplY3RpdmVUZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9iamVjdGl2ZS10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5zdG9ybUJhbm5lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdG9ybS1iYW5uZXInKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMudHV0b3JpYWxDYXJkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtY2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudHV0b3JpYWxTdGVwQmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLWJhZGdlJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy50dXRvcmlhbFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnR1dG9yaWFsQm9keUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJvZHknKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5kb2NrSWRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2staWRsZScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuZG9ja1NlbGVjdGVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1zZWxlY3RlZCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuZG9ja1Byb21wdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2stcHJvbXB0LXRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnNlbFBsYW5ldE5hbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWwtcGxhbmV0LW5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnNlbFBsYW5ldEF1RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsLXBsYW5ldC1hdScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuc2VsUGxhbmV0Q3BkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsLXBsYW5ldC1jcGQnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnNlbE1hc3NWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWwtbWFzcy12YWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLm1hc3NTbGlkZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXNzLXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgICB0aGlzLm92ZXJsYXlUb2dnbGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW92ZXJsYXktdG9nZ2xlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zcGVlZEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5tb2RhbFRhZ0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRhZycpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMubW9kYWxUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5tb2RhbEJvZHlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5tb2RhbEZvb3RlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWZvb3RlcicpIGFzIEhUTUxFbGVtZW50O1xuXG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VBd2FyZUNvcHkoKTtcblxuICAgIHRoaXMuc2ltID0gbmV3IERpc2tTaW11bGF0aW9uKE1JU1NJT05TWzBdKTtcbiAgICB0aGlzLnNpbS5sb2FkTWlzc2lvbihNSVNTSU9OU1swXSwgdHJ1ZSk7IC8vIFN0YXJ0IHdpdGggbGl2ZSBITCBUYXVyaSBzaG93Y2FzZSBiZWhpbmQgdGl0bGVcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IERpc2tSZW5kZXJlcih0aGlzLnNpbUNhbnZhcywgdGhpcy5wcm9maWxlQ2FudmFzKTtcblxuICAgIHRoaXMuYmluZFNpbXVsYXRpb25DYWxsYmFja3MoKTtcbiAgICB0aGlzLmJpbmRVaUV2ZW50cygpO1xuICAgIHRoaXMuYmluZENhbnZhc0V2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSkpO1xuXG4gICAgdGhpcy5ib290KCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG4gICAgdGhpcy5zYXZlID0gYXdhaXQgaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLnVwZGF0ZVRpdGxlUHJvZ3Jlc3NTdW1tYXJ5KCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgYXR0YWNoQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcblxuICAgIHRoaXMubGFzdEZyYW1lVHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIChub3cgLSB0aGlzLmxhc3RGcmFtZVRzKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdEZyYW1lVHMgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcEZyYW1lKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRnJhbWUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlzRGVtbyA9IHRoaXMuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQsIGlzRGVtbyk7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zaW0pO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuaHVkVGlja0FjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMuaHVkVGlja0FjY3VtID49IDAuMTIpIHtcbiAgICAgICAgdGhpcy5odWRUaWNrQWNjdW0gPSAwO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUF3YXJlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCB2ZXJiID0gdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnVGFwJyA6ICdDbGljayc7XG4gICAgdGhpcy50aXRsZUNvbnRyb2xIaW50RWwudGV4dENvbnRlbnQgPSBgJHt2ZXJifSBhbnl3aGVyZSBpbiB0aGUgZ2xvd2luZyBkdXN0IGRpc2sgdG8gcGxhY2UgYSBiYWJ5IHByb3RvcGxhbmV0YDtcbiAgICB0aGlzLmRvY2tQcm9tcHRFbC50ZXh0Q29udGVudCA9IGAke3ZlcmJ9IGluIHRoZSBkaXNrIHRvIHBsYWNlIGEgcHJvdG9wbGFuZXQsIG9yIGRyYWcgb25lIHRvIHR1bmUgaXRzIG9yYml0YDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGl0bGVQcm9ncmVzc1N1bW1hcnkoKTogdm9pZCB7XG4gICAgY29uc3QgcGFwZXJzID0gdGhpcy5zYXZlLnVubG9ja2VkUGFwZXJzLmxlbmd0aDtcbiAgICBjb25zdCBtaXNzaW9ucyA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5sZW5ndGg7XG4gICAgaWYgKHBhcGVycyA9PT0gMCAmJiBtaXNzaW9ucyA9PT0gMCkge1xuICAgICAgdGhpcy50aXRsZVByb2dyZXNzRWwudGV4dENvbnRlbnQgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy50aXRsZVByb2dyZXNzRWwudGV4dENvbnRlbnQgPSBgTUlTU0lPTlMgQ0xFQVJFRDogJHttaXNzaW9uc30vJHtNSVNTSU9OUy5sZW5ndGh9ICBcdTIwMjIgIFBBUEVSUyBQVUJMSVNIRUQ6ICR7cGFwZXJzfS8ke1JFU0VBUkNIX1BBUEVSUy5sZW5ndGh9ICBcdTIwMjIgIFJFU0VBUkNIIFBUUzogJHt0aGlzLnNhdmUucmVzZWFyY2hQb2ludHN9YDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbXVsYXRpb25DYWxsYmFja3MoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub25HYXBDbGVhcmVkID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdnYXBfY2xlYXInKTtcbiAgICAgIHRoaXMuZW5xdWV1ZUNvbmNlcHQoJ2FubnVsYXJfZ2FwcycpO1xuICAgICAgaWYgKHRoaXMuc2ltLnByb3RvcGxhbmV0cy5sZW5ndGggPj0gMSkge1xuICAgICAgICB0aGlzLmVucXVldWVDb25jZXB0KCdzcGlyYWxfd2F2ZXMnKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5zaW0ub25DcGRNaWxlc3RvbmUgPSAoKSA9PiB7XG4gICAgICB0aGlzLmVucXVldWVDb25jZXB0KCdtb29uX2Rpc2tzJyk7XG4gICAgfTtcblxuICAgIHRoaXMuc2ltLm9uU3Rvcm1TdGFydCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3Rvcm0nKTtcbiAgICAgIHRoaXMuZW5xdWV1ZUNvbmNlcHQoJ2R1c3Rfc3Rvcm1zJyk7XG4gICAgfTtcblxuICAgIHRoaXMuc2ltLm9uTWlzc2lvbkNvbXBsZXRlID0gKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVNaXNzaW9uQ29tcGxldGUoKTtcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVWlFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrID0gKCkgPT4gdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydE1pc3Npb24oTUlTU0lPTlNbMF0uaWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1taXNzaW9ucycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuTWlzc2lvbnNNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1taXNzaW9ucycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuTWlzc2lvbnNNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1xdWl6Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5RdWl6TW9kYWwodGhpcy5zaW0ubWlzc2lvbi5xdWl6SWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXBlcnMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlblBhcGVyc01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMub3ZlcmxheVRvZ2dsZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zaG93VGFyZ2V0T3ZlcmxheSA9ICF0aGlzLnJlbmRlcmVyLnNob3dUYXJnZXRPdmVybGF5O1xuICAgICAgdGhpcy51cGRhdGVPdmVybGF5VG9nZ2xlQnRuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNwZWVkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS50aW1lU2NhbGUgPSB0aGlzLnNpbS50aW1lU2NhbGUgPT09IDEgPyAyIDogMTtcbiAgICAgIHRoaXMuc3BlZWRCdG4udGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS50aW1lU2NhbGV9eCBTcGVlZGA7XG4gICAgICB0aGlzLnNwZWVkQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnRpbWVTY2FsZSA+IDEpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhci1kaXNrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5jbGVhclByb3RvcGxhbmV0cygpO1xuICAgICAgdGhpcy5zZWxlY3RQbGFuZXQobnVsbCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubWFzc1NsaWRlckVsLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KHRoaXMubWFzc1NsaWRlckVsLnZhbHVlKTtcbiAgICAgIHRoaXMuc2V0U2VsZWN0ZWRNYXNzKHZhbCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlbW92ZS1wbGFuZXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnJlbmRlcmVyLnNlbGVjdGVkUGxhbmV0SWQgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNpbS5yZW1vdmVQcm90b3BsYW5ldCh0aGlzLnJlbmRlcmVyLnNlbGVjdGVkUGxhbmV0SWQpO1xuICAgICAgICB0aGlzLnNlbGVjdFBsYW5ldChudWxsKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlc2VsZWN0LXBsYW5ldCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zZWxlY3RQbGFuZXQobnVsbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbW9kYWwtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbEJhY2tkcm9wRWwpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDYW52YXNFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW1DYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbE9wZW4pIHJldHVybjtcblxuICAgICAgaWYgKGUucG9pbnRlclR5cGUgPT09ICd0b3VjaCcpIHtcbiAgICAgICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB0cnVlO1xuICAgICAgICB0aGlzLnVwZGF0ZURldmljZUF3YXJlQ29weSgpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmZpbmRQbGFuZXRBdCh0aGlzLnNpbSwgZS5jbGllbnRYLCBlLmNsaWVudFksIHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gMzQgOiAyNik7XG4gICAgICBpZiAoaGl0KSB7XG4gICAgICAgIHRoaXMuc2VsZWN0UGxhbmV0KGhpdC5pZCk7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdQbGFuZXRJZCA9IGhpdC5pZDtcbiAgICAgICAgdGhpcy5wb2ludGVyTW92ZWREdXJpbmdEcmFnID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGUuY2xpZW50WDtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRZID0gZS5jbGllbnRZO1xuICAgICAgICB0aGlzLnNpbUNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZT8uKGUucG9pbnRlcklkKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDEuMSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlIHBsYWNlIGEgbmV3IHByb3RvcGxhbmV0IGF0IHRoZSB0YXBwZWQvY2xpY2tlZCBvcmJpdGFsIHJhZGl1c1xuICAgICAgY29uc3QgeyByYWRpdXNOb3JtLCBhbmdsZSB9ID0gdGhpcy5yZW5kZXJlci5zY3JlZW5Ub0Rpc2soZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKHJhZGl1c05vcm0gPj0gMC4xMyAmJiByYWRpdXNOb3JtIDw9IDAuOTEpIHtcbiAgICAgICAgY29uc3QgZGVmYXVsdE1hc3MgPSB0aGlzLnNpbS5taXNzaW9uLmlkID09PSAncGRzXzcwX21vb25zJyA/IDMuNSA6IDEuNjtcbiAgICAgICAgY29uc3QgYWRkZWQgPSB0aGlzLnBsYWNlUHJvdG9wbGFuZXRJbnRlcm5hbChyYWRpdXNOb3JtLCBhbmdsZSwgZGVmYXVsdE1hc3MpO1xuICAgICAgICBpZiAoIWFkZGVkICYmIHRoaXMuc2ltLnByb3RvcGxhbmV0cy5sZW5ndGggPj0gdGhpcy5zaW0ubWlzc2lvbi5tYXhQbGFuZXRzKSB7XG4gICAgICAgICAgdGhpcy5kb2NrUHJvbXB0RWwudGV4dENvbnRlbnQgPSBgTWF4ICR7dGhpcy5zaW0ubWlzc2lvbi5tYXhQbGFuZXRzfSBwbGFuZXRzIHJlYWNoZWQgXHUyMDE0IHNlbGVjdCBvbmUgdG8gYWRqdXN0IG1hc3Mgb3IgcmVtb3ZlYDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW1DYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbE9wZW4pIHtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlclJhZGl1c05vcm0gPSBudWxsO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHsgcmFkaXVzTm9ybSwgYW5nbGUgfSA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9EaXNrKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nUGxhbmV0SWQgIT09IG51bGwpIHtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoZS5jbGllbnRYIC0gdGhpcy5kcmFnU3RhcnRYLCBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFkpID4gNikge1xuICAgICAgICAgIHRoaXMucG9pbnRlck1vdmVkRHVyaW5nRHJhZyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMucG9pbnRlck1vdmVkRHVyaW5nRHJhZykge1xuICAgICAgICAgIHRoaXMuc2ltLm1vdmVQcm90b3BsYW5ldCh0aGlzLmRyYWdnaW5nUGxhbmV0SWQsIHJhZGl1c05vcm0sIGFuZ2xlKTtcbiAgICAgICAgICB0aGlzLnJlZnJlc2hJbnNwZWN0b3IoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLnBvaW50ZXJUeXBlICE9PSAndG91Y2gnICYmIHJhZGl1c05vcm0gPj0gMC4xNCAmJiByYWRpdXNOb3JtIDw9IDAuODkpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlclJhZGl1c05vcm0gPSByYWRpdXNOb3JtO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlclJhZGl1c05vcm0gPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQbGFuZXRJZCA9IG51bGw7XG4gICAgfTtcbiAgICB0aGlzLnNpbUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICB0aGlzLnNpbUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG4gICAgdGhpcy5zaW1DYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlclJhZGl1c05vcm0gPSBudWxsO1xuICAgICAgdGhpcy5kcmFnZ2luZ1BsYW5ldElkID0gbnVsbDtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiB0aGlzLm1vZGFsT3Blbikge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxPcGVuKSByZXR1cm47XG5cbiAgICBpZiAoZS5rZXkgPT09ICdEZWxldGUnIHx8IGUua2V5ID09PSAnQmFja3NwYWNlJykge1xuICAgICAgaWYgKHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRQbGFuZXRJZCAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLnNpbS5yZW1vdmVQcm90b3BsYW5ldCh0aGlzLnJlbmRlcmVyLnNlbGVjdGVkUGxhbmV0SWQpO1xuICAgICAgICB0aGlzLnNlbGVjdFBsYW5ldChudWxsKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfVxuICB9XG5cbiAgc3RhcnRNaXNzaW9uKG1pc3Npb25JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IGdldE1pc3Npb25CeUlkKG1pc3Npb25JZCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuXG4gICAgdGhpcy5zaW0ubG9hZE1pc3Npb24obWlzc2lvbiwgZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyZXIuc2hvd1RhcmdldE92ZXJsYXkgPSBtaXNzaW9uLnNob3dUYXJnZXRPdmVybGF5QnlEZWZhdWx0O1xuICAgIHRoaXMuc2VsZWN0UGxhbmV0KG51bGwpO1xuICAgIHRoaXMudXBkYXRlT3ZlcmxheVRvZ2dsZUJ0bigpO1xuXG4gICAgdGhpcy5taXNzaW9uVGFnRWwudGV4dENvbnRlbnQgPSBtaXNzaW9uLmNhdGVnb3J5O1xuICAgIHRoaXMubWlzc2lvbk5hbWVFbC50ZXh0Q29udGVudCA9IG1pc3Npb24ubmFtZTtcbiAgICB0aGlzLm9iamVjdGl2ZVRleHRFbC50ZXh0Q29udGVudCA9IG1pc3Npb24ub2JqZWN0aXZlVGV4dDtcbiAgICB0aGlzLnN0b3JtQmFubmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuXG4gICAgLy8gTGF1bmNoIGludGVyYWN0aXZlIG9uYm9hcmRpbmcgb24gTWlzc2lvbiAxIGlmIG5vdCB5ZXQgY29tcGxldGVkXG4gICAgaWYgKG1pc3Npb24uaWQgPT09ICdobF90YXVyaV9zdGFydGVyJyAmJiAhdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLnJlbmRlclR1dG9yaWFsQ2FyZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgdGhpcy50dXRvcmlhbENhcmRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgc2hvdyB0aGUgbmV3IGNvbmNlcHQgZXhwbGFuYXRpb24gd2l6YXJkIGlmIHRoaXMgbWlzc2lvbiBpbnRyb2R1Y2VzIG9uZVxuICAgICAgaWYgKG1pc3Npb24udW5sb2NrQ29uY2VwdCkge1xuICAgICAgICB0aGlzLmVucXVldWVDb25jZXB0KG1pc3Npb24udW5sb2NrQ29uY2VwdCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVByb3RvcGxhbmV0SW50ZXJuYWwocmFkaXVzTm9ybTogbnVtYmVyLCBhbmdsZTogbnVtYmVyLCBtYXNzTWo6IG51bWJlcik6IG51bWJlciB8IG51bGwge1xuICAgIGNvbnN0IHAgPSB0aGlzLnNpbS5hZGRQcm90b3BsYW5ldChyYWRpdXNOb3JtLCBhbmdsZSwgbWFzc01qKTtcbiAgICBpZiAoIXApIHJldHVybiBudWxsO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdwbGFjZScpO1xuICAgIHRoaXMuc2VsZWN0UGxhbmV0KHAuaWQpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgLy8gQXV0by1hZHZhbmNlIG9uYm9hcmRpbmcgc3RlcCAxIC0+IDIgd2hlbiBwbGF5ZXIgcGxhY2VzIGZpcnN0IHBsYW5ldFxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbENhcmQoKTtcbiAgICB9XG4gICAgcmV0dXJuIHAuaWQ7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFBsYW5ldChpZDogbnVtYmVyIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRQbGFuZXRJZCA9IGlkO1xuICAgIHRoaXMucmVmcmVzaEluc3BlY3RvcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTZWxlY3RlZE1hc3MobWFzc01qOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yZW5kZXJlci5zZWxlY3RlZFBsYW5ldElkID09PSBudWxsKSByZXR1cm47XG4gICAgdGhpcy5zaW0uc2V0UHJvdG9wbGFuZXRNYXNzKHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRQbGFuZXRJZCwgbWFzc01qKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ21hc3MnLCAwLjg1ICsgKG1hc3NNaiAvIDEwKSAqIDAuNCk7XG4gICAgdGhpcy5yZWZyZXNoSW5zcGVjdG9yKCk7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxDYXJkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSW5zcGVjdG9yKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5zaW0ucHJvdG9wbGFuZXRzLmZpbmQoKHApID0+IHAuaWQgPT09IHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRQbGFuZXRJZCkgPz8gbnVsbDtcbiAgICBpZiAoIXNlbGVjdGVkKSB7XG4gICAgICB0aGlzLmRvY2tJZGxlRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmRvY2tTZWxlY3RlZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZG9ja0lkbGVFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmRvY2tTZWxlY3RlZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgYXUgPSAoc2VsZWN0ZWQucmFkaXVzTm9ybSAqIHRoaXMuc2ltLm1pc3Npb24ubWF4QXUpLnRvRml4ZWQoMSk7XG4gICAgY29uc3QgY3BkID0gTWF0aC5yb3VuZChzZWxlY3RlZC5jcGRQcm9ncmVzcyAqIDEwMCk7XG4gICAgdGhpcy5zZWxQbGFuZXROYW1lRWwudGV4dENvbnRlbnQgPSBzZWxlY3RlZC5uYW1lO1xuICAgIHRoaXMuc2VsUGxhbmV0QXVFbC50ZXh0Q29udGVudCA9IGAke2F1fSBBVWA7XG4gICAgdGhpcy5zZWxQbGFuZXRDcGRFbC50ZXh0Q29udGVudCA9IGBNb29uLURpc2s6ICR7Y3BkfSVgO1xuICAgIHRoaXMuc2VsTWFzc1ZhbEVsLnRleHRDb250ZW50ID0gYCR7c2VsZWN0ZWQubWFzc01qLnRvRml4ZWQoMSl9IE1fSmA7XG4gICAgdGhpcy5tYXNzU2xpZGVyRWwudmFsdWUgPSBTdHJpbmcoc2VsZWN0ZWQubWFzc01qKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hdGNoVmFsRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5tYXRjaFBlcmNlbnR9JWA7XG4gICAgdGhpcy5wbGFuZXRzVmFsRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5wcm90b3BsYW5ldHMubGVuZ3RofSAvICR7dGhpcy5zaW0ubWlzc2lvbi5tYXhQbGFuZXRzfWA7XG4gICAgdGhpcy5wYXBlcnNWYWxFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2F2ZS51bmxvY2tlZFBhcGVycy5sZW5ndGh9IC8gJHtSRVNFQVJDSF9QQVBFUlMubGVuZ3RofWA7XG5cbiAgICAvLyBEeW5hbWljIG9iamVjdGl2ZSBwcm9ncmVzcyBoaW50XG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLm1pc3Npb247XG4gICAgaWYgKG0uaGFzRHVzdFN0b3JtICYmIG0uc3Rvcm1Ib2xkU2Vjb25kcykge1xuICAgICAgY29uc3QgaG9sZCA9IE1hdGgubWluKG0uc3Rvcm1Ib2xkU2Vjb25kcywgdGhpcy5zaW0uc3Rvcm1Ib2xkU2Vjb25kcykudG9GaXhlZCgxKTtcbiAgICAgIHRoaXMub2JqZWN0aXZlVGV4dEVsLnRleHRDb250ZW50ID0gYEhvbGQgJHttLnRhcmdldE1hdGNoUGVyY2VudH0lIEFMTUEgTWF0Y2ggZHVyaW5nIFN0b3JtICgke2hvbGR9cyAvICR7bS5zdG9ybUhvbGRTZWNvbmRzfXMpYDtcbiAgICB9IGVsc2UgaWYgKG0ucmVxdWlyZUNwZFBlcmNlbnQpIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlVGV4dEVsLnRleHRDb250ZW50ID0gYEFMTUEgTWF0Y2ggJHt0aGlzLnNpbS5tYXRjaFBlcmNlbnR9JS8ke20udGFyZ2V0TWF0Y2hQZXJjZW50fSUgIFx1MjAyMiAgTW9vbi1EaXNrICR7dGhpcy5zaW0ubWF4Q3BkUGVyY2VudH0lLyR7bS5yZXF1aXJlQ3BkUGVyY2VudH0lYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vYmplY3RpdmVUZXh0RWwudGV4dENvbnRlbnQgPSBtLm9iamVjdGl2ZVRleHQ7XG4gICAgfVxuXG4gICAgdGhpcy5zdG9ybUJhbm5lckVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnNpbS5zdG9ybUFjdGl2ZSk7XG5cbiAgICBpZiAodGhpcy5yZW5kZXJlci5zZWxlY3RlZFBsYW5ldElkICE9PSBudWxsKSB7XG4gICAgICB0aGlzLnJlZnJlc2hJbnNwZWN0b3IoKTtcbiAgICB9XG5cbiAgICAvLyBTaG93IHF1ZXVlZCBjb25jZXB0IGRpc2NvdmVyeSBwb3AtdXAgb25jZSB0dXRvcmlhbCBmaW5pc2hlcyBhbmQgbm8gbW9kYWwgaXMgb3BlblxuICAgIGlmICghdGhpcy5tb2RhbE9wZW4gJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IC0xICYmIHRoaXMucGVuZGluZ0NvbmNlcHRRdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBuZXh0Q29uY2VwdCA9IHRoaXMucGVuZGluZ0NvbmNlcHRRdWV1ZS5zaGlmdCgpITtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChuZXh0Q29uY2VwdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPdmVybGF5VG9nZ2xlQnRuKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uID0gdGhpcy5yZW5kZXJlci5zaG93VGFyZ2V0T3ZlcmxheTtcbiAgICB0aGlzLm92ZXJsYXlUb2dnbGVCdG4udGV4dENvbnRlbnQgPSBgQUxNQSBTY2FuOiAke29uID8gJ09OJyA6ICdPRkYnfWA7XG4gICAgdGhpcy5vdmVybGF5VG9nZ2xlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG9uKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdBdWRpbzogT0ZGJyA6ICdBdWRpbzogT04nO1xuICB9XG5cbiAgLy8gPT09PT0gT05CT0FSRElORyBUVVRPUklBTCA9PT09PVxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsQ2FyZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCAwIHx8IHRoaXMudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEJhZGdlRWwudGV4dENvbnRlbnQgPSBgU1RFUCAke3RoaXMudHV0b3JpYWxTdGVwICsgMX0gT0YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGVFbC50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRvcmlhbEJvZHlFbC50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0bi50ZXh0Q29udGVudCA9IHN0ZXAubmV4dExhYmVsO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbENhcmQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5za2lwVHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICB0aGlzLnR1dG9yaWFsQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgcGVyc2lzdFNhdmUodGhpcy5zYXZlKTtcbiAgfVxuXG4gIC8vID09PT09IENPTkNFUFQgRElTQ09WRVJZIFBPUC1VUFMgPT09PT1cbiAgcHJpdmF0ZSBlbnF1ZXVlQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUuaW5jbHVkZXMoaWQpKSB7XG4gICAgICB0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUucHVzaChpZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdE1vZGFsKGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gQ09OQ0VQVFNbaWRdO1xuICAgIGlmICghYykgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChpZCk7XG4gICAgICB0aGlzLnNhdmUucmVzZWFyY2hQb2ludHMgKz0gMjU7XG4gICAgICBwZXJzaXN0U2F2ZSh0aGlzLnNhdmUpO1xuICAgIH1cblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgYERJU0NPVkVSWSBcdTIwMjIgJHtjLnRhZ31gLFxuICAgICAgYy50aXRsZSxcbiAgICAgIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtYm94XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjb25jZXB0LWJveC1sYWJlbFwiPlBMQUlOLUVOR0xJU0ggREVGSU5JVElPTjwvc3Bhbj5cbiAgICAgICAgICA8cD4ke2MucGxhaW5FbmdsaXNofTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwPiR7Yy5zdW1tYXJ5fTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtYm94IHJlYWwtd29ybGRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNvbmNlcHQtYm94LWxhYmVsXCI+UkVBTC1XT1JMRCBBTE1BIENPTk5FQ1RJT048L3NwYW4+XG4gICAgICAgICAgPHA+JHtjLnJlYWxXb3JsZEFsbWF9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGAsXG4gICAgICBbeyBsYWJlbDogJ0NvbnRpbnVlIE9ic2VydmluZycsIHByaW1hcnk6IHRydWUsIG9uQ2xpY2s6ICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpIH1dLFxuICAgICk7XG4gIH1cblxuICAvLyA9PT09PSBNSVNTSU9OIENPTVBMRVRFICYgUkVTRUFSQ0ggUEFQRVIgUFVCTElTSCA9PT09PVxuICBwcml2YXRlIGhhbmRsZU1pc3Npb25Db21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5zaW0ubWlzc2lvbjtcbiAgICBjb25zdCBpc05ld0NvbXBsZXRpb24gPSAhdGhpcy5zYXZlLmNvbXBsZXRlZE1pc3Npb25zLmluY2x1ZGVzKG0uaWQpO1xuICAgIGlmIChpc05ld0NvbXBsZXRpb24pIHtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5wdXNoKG0uaWQpO1xuICAgICAgdGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzICs9IDEwMDtcbiAgICB9XG4gICAgY29uc3QgcHJldkJlc3QgPSB0aGlzLnNhdmUuYmVzdE1hdGNoQnlNaXNzaW9uW20uaWRdID8/IDA7XG4gICAgdGhpcy5zYXZlLmJlc3RNYXRjaEJ5TWlzc2lvblttLmlkXSA9IE1hdGgubWF4KHByZXZCZXN0LCB0aGlzLnNpbS5tYXRjaFBlcmNlbnQpO1xuXG4gICAgY29uc3QgcGFwZXIgPSBSRVNFQVJDSF9QQVBFUlMuZmluZCgocCkgPT4gcC5pZCA9PT0gbS5wYXBlcklkKTtcbiAgICBjb25zdCBuZXdseVB1Ymxpc2hlZCA9IHBhcGVyICYmICF0aGlzLnNhdmUudW5sb2NrZWRQYXBlcnMuaW5jbHVkZXMocGFwZXIuaWQpO1xuICAgIGlmIChwYXBlciAmJiBuZXdseVB1Ymxpc2hlZCkge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkUGFwZXJzLnB1c2gocGFwZXIuaWQpO1xuICAgICAgdGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzICs9IDc1O1xuICAgIH1cblxuICAgIHBlcnNpc3RTYXZlKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdwYXBlcicpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgY29uc3QgbmV4dE1pc3Npb24gPSBNSVNTSU9OUy5maW5kKCh4KSA9PiB4Lm9yZGVyID09PSBtLm9yZGVyICsgMSk7XG4gICAgY29uc3QgcGFwZXJIdG1sID0gcGFwZXJcbiAgICAgID8gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ib3hcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNvbmNlcHQtYm94LWxhYmVsXCI+JHtuZXdseVB1Ymxpc2hlZCA/ICdORVcgUkVTRUFSQ0ggUEFQRVIgUFVCTElTSEVEIScgOiAnUkVTRUFSQ0ggUEFQRVIgQVJDSElWRUQnfSBcdTIwMjIgJHtwYXBlci5udW1iZXJ9PC9zcGFuPlxuICAgICAgICAgIDxwPjxzdHJvbmc+JHtwYXBlci50aXRsZX08L3N0cm9uZz48L3A+XG4gICAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDtmb250LXNpemU6MTNweDtjb2xvcjojY2ZjNGJjO1wiPiR7cGFwZXIuYWJzdHJhY3RUZXh0fTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICA6ICcnO1xuXG4gICAgY29uc3QgYWN0aW9uczogQXJyYXk8eyBsYWJlbDogc3RyaW5nOyBwcmltYXJ5PzogYm9vbGVhbjsgb25DbGljazogKCkgPT4gdm9pZCB9PiA9IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdUYWtlIERhdGEgUXVpeiAoKzUwIHB0cyknLFxuICAgICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLm9wZW5RdWl6TW9kYWwobS5xdWl6SWQpLFxuICAgICAgfSxcbiAgICBdO1xuICAgIGlmIChuZXh0TWlzc2lvbikge1xuICAgICAgYWN0aW9ucy5wdXNoKHtcbiAgICAgICAgbGFiZWw6IGBOZXh0OiAke25leHRNaXNzaW9uLnN0YXJOYW1lfWAsXG4gICAgICAgIHByaW1hcnk6IHRydWUsXG4gICAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuc3RhcnRNaXNzaW9uKG5leHRNaXNzaW9uLmlkKSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBhY3Rpb25zLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1ZpZXcgUHVibGlzaGVkIFBhcGVycycsXG4gICAgICAgIHByaW1hcnk6IHRydWUsXG4gICAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMub3BlblBhcGVyc01vZGFsKCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICdPQlNFUlZBVElPTiBDT01QTEVURScsXG4gICAgICBgJHttLm5hbWV9IFx1MjAxNCAke3RoaXMuc2ltLm1hdGNoUGVyY2VudH0lIE1hdGNoIWAsXG4gICAgICBgXG4gICAgICAgIDxwPk91dHN0YW5kaW5nIG1pbGxpbWV0ZXItd2F2ZSBhc3Ryb25vbXkhIFlvdXIgY2FydmVkIGFubnVsYXIgZ2FwcyBhbmQgb3JiaXRpbmcgcHJvdG9wbGFuZXRzIG1hdGNoZWQgdGhlIHJlYWwgQUxNQSBvYnNlcnZhdGlvbiBwcm9maWxlLjwvcD5cbiAgICAgICAgJHtwYXBlckh0bWx9XG4gICAgICBgLFxuICAgICAgYWN0aW9ucyxcbiAgICApO1xuICB9XG5cbiAgLy8gPT09PT0gTUlTU0lPTlMgU0VMRUNUT1IgTU9EQUwgPT09PT1cbiAgcHJpdmF0ZSBvcGVuTWlzc2lvbnNNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkc0h0bWwgPSBNSVNTSU9OUy5tYXAoKG0pID0+IHtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNhdmUuY29tcGxldGVkTWlzc2lvbnMuaW5jbHVkZXMobS5pZCk7XG4gICAgICBjb25zdCBiZXN0ID0gdGhpcy5zYXZlLmJlc3RNYXRjaEJ5TWlzc2lvblttLmlkXTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zaW0ubWlzc2lvbi5pZCA9PT0gbS5pZDtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsaXN0LWl0ZW0tY2FyZCAke2FjdGl2ZSA/ICdhY3RpdmUtbWlzc2lvbicgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaXRlbS10b3Atcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIml0ZW0tdGl0bGVcIj4ke20ub3JkZXJ9LiAke20ubmFtZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIml0ZW0tYmFkZ2UgJHtkb25lID8gJ3N1Y2Nlc3MnIDogJyd9XCI+JHtkb25lID8gYENMRUFSRUQgKCR7YmVzdCA/PyBtLnRhcmdldE1hdGNoUGVyY2VudH0lKWAgOiBtLmNhdGVnb3J5fTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cIml0ZW0tZGVzY1wiPiR7bS5icmllZmluZ308L3A+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6NnB4O1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnkgYnRuLXNtYWxsXCIgZGF0YS1sYXVuY2gtbWlzc2lvbj1cIiR7bS5pZH1cIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICAgICR7YWN0aXZlID8gJ1Jlc3RhcnQgRGlzaycgOiAnT2JzZXJ2ZSBEaXNrJ31cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbCgnQUxNQSBPQlNFUlZBVE9SWSBUQVJHRVRTJywgJ1NlbGVjdCBhIFByb3RvcGxhbmV0YXJ5IERpc2snLCBgPGRpdiBjbGFzcz1cImNhcmQtbGlzdFwiPiR7Y2FyZHNIdG1sfTwvZGl2PmAsIFtcbiAgICAgIHsgbGFiZWw6ICdDbG9zZScsIG9uQ2xpY2s6ICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpIH0sXG4gICAgXSk7XG5cbiAgICB0aGlzLm1vZGFsQm9keUVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1sYXVuY2gtbWlzc2lvbl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LmxhdW5jaE1pc3Npb24hO1xuICAgICAgICB0aGlzLnN0YXJ0TWlzc2lvbihpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vID09PT09IFNURUxMQVIgREFUQSBNQVRDSElORyBRVUlaIE1PREFMID09PT09XG4gIG9wZW5RdWl6TW9kYWwocXVpeklkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcSA9IFFVSVpaRVMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gcXVpeklkKSA/PyBRVUlaWkVTWzBdO1xuICAgIGNvbnN0IGFscmVhZHlQYXNzZWQgPSB0aGlzLnNhdmUucGFzc2VkUXVpenplcy5pbmNsdWRlcyhxLmlkKTtcblxuICAgIGNvbnN0IG9wdGlvbnNIdG1sID0gcS5vcHRpb25zXG4gICAgICAubWFwKFxuICAgICAgICAob3B0LCBpZHgpID0+XG4gICAgICAgICAgYDxidXR0b24gY2xhc3M9XCJxdWl6LW9wdGlvblwiIHR5cGU9XCJidXR0b25cIiBkYXRhLXF1aXotb3B0PVwiJHtpZHh9XCI+JHtTdHJpbmcuZnJvbUNoYXJDb2RlKDY1ICsgaWR4KX0uICR7b3B0fTwvYnV0dG9uPmAsXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgIGBTVEVMTEFSIERBVEEgUVVJWiAke2FscmVhZHlQYXNzZWQgPyAnXHUyMDIyIFBBU1NFRCcgOiAnJ31gLFxuICAgICAgcS50aXRsZSxcbiAgICAgIGBcbiAgICAgICAgPHA+PHN0cm9uZz4ke3EucXVlc3Rpb259PC9zdHJvbmc+PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1vcHRpb25zXCI+JHtvcHRpb25zSHRtbH08L2Rpdj5cbiAgICAgICAgPGRpdiBpZD1cInF1aXotZmVlZGJhY2stYm94XCIgY2xhc3M9XCJxdWl6LWZlZWRiYWNrIGhpZGRlblwiPjwvZGl2PlxuICAgICAgYCxcbiAgICAgIFt7IGxhYmVsOiAnQmFjayB0byBEaXNrJywgcHJpbWFyeTogdHJ1ZSwgb25DbGljazogKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkgfV0sXG4gICAgKTtcblxuICAgIGNvbnN0IG9wdEJ1dHRvbnMgPSBBcnJheS5mcm9tKHRoaXMubW9kYWxCb2R5RWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXF1aXotb3B0XScpKTtcbiAgICBjb25zdCBmYkVsID0gdGhpcy5tb2RhbEJvZHlFbC5xdWVyeVNlbGVjdG9yKCcjcXVpei1mZWVkYmFjay1ib3gnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIG9wdEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNob3NlbiA9IE51bWJlcihidG4uZGF0YXNldC5xdWl6T3B0KTtcbiAgICAgICAgY29uc3QgaXNDb3JyZWN0ID0gY2hvc2VuID09PSBxLmNvcnJlY3RJbmRleDtcbiAgICAgICAgb3B0QnV0dG9ucy5mb3JFYWNoKChiLCBpKSA9PiB7XG4gICAgICAgICAgYi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgICAgaWYgKGkgPT09IHEuY29ycmVjdEluZGV4KSBiLmNsYXNzTGlzdC5hZGQoJ2NvcnJlY3QnKTtcbiAgICAgICAgICBlbHNlIGlmIChpID09PSBjaG9zZW4gJiYgIWlzQ29ycmVjdCkgYi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdxdWl6X3JpZ2h0Jyk7XG4gICAgICAgICAgaWYgKCF0aGlzLnNhdmUucGFzc2VkUXVpenplcy5pbmNsdWRlcyhxLmlkKSkge1xuICAgICAgICAgICAgdGhpcy5zYXZlLnBhc3NlZFF1aXp6ZXMucHVzaChxLmlkKTtcbiAgICAgICAgICAgIHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyArPSA1MDtcbiAgICAgICAgICAgIHBlcnNpc3RTYXZlKHRoaXMuc2F2ZSk7XG4gICAgICAgICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZmJFbC5pbm5lckhUTUwgPSBgPHN0cm9uZz5Db3JyZWN0ISAoKzUwIFJlc2VhcmNoIFB0cyk8L3N0cm9uZz4gJHtxLmV4cGxhbmF0aW9ufWA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdxdWl6X3dyb25nJyk7XG4gICAgICAgICAgZmJFbC5pbm5lckhUTUwgPSBgPHN0cm9uZz5Hb29kIHRyeSE8L3N0cm9uZz4gJHtxLmV4cGxhbmF0aW9ufWA7XG4gICAgICAgIH1cbiAgICAgICAgZmJFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT0gUkVTRUFSQ0ggUEFQRVJTIE1JTEVTVE9ORSBKT1VSTkFMID09PT09XG4gIG9wZW5QYXBlcnNNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBodG1sID0gUkVTRUFSQ0hfUEFQRVJTLm1hcCgocCkgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRQYXBlcnMuaW5jbHVkZXMocC5pZCk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibGlzdC1pdGVtLWNhcmQgJHt1bmxvY2tlZCA/ICd1bmxvY2tlZC1wYXBlcicgOiAnbG9ja2VkJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaXRlbS10b3Atcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIml0ZW0tdGl0bGVcIj4ke3AudGl0bGV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJpdGVtLWJhZGdlICR7dW5sb2NrZWQgPyAnc3VjY2VzcycgOiAnJ31cIj4ke3VubG9ja2VkID8gJ1BVQkxJU0hFRCcgOiAnTE9DS0VEJ308L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJpdGVtLWRlc2NcIiBzdHlsZT1cImNvbG9yOiM0ZGU4ZmY7Zm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTtmb250LXNpemU6MTFweDtcIj4ke3AubnVtYmVyfSAmYnVsbDsgJHtwLmpvdXJuYWxMaW5lfTwvcD5cbiAgICAgICAgICA8cCBjbGFzcz1cIml0ZW0tZGVzY1wiPiR7dW5sb2NrZWQgPyBwLmFic3RyYWN0VGV4dCA6IGBVbmxvY2s6ICR7cC51bmxvY2tSZXF1aXJlbWVudH1gfTwvcD5cbiAgICAgICAgICAke3VubG9ja2VkID8gYDxwIGNsYXNzPVwiaXRlbS1kZXNjXCIgc3R5bGU9XCJjb2xvcjojZmZiZTRmO2ZvbnQtc2l6ZToxMnB4O1wiPiR7cC5yZWFsV29ybGRMaW5rfTwvcD5gIDogJyd9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgYFBVQkxJU0hFRCBSRVNFQVJDSCAoJHt0aGlzLnNhdmUudW5sb2NrZWRQYXBlcnMubGVuZ3RofS8ke1JFU0VBUkNIX1BBUEVSUy5sZW5ndGh9KWAsXG4gICAgICAnT2JzZXJ2YXRvcnkgUmVzZWFyY2ggUGFwZXJzJyxcbiAgICAgIGA8ZGl2IGNsYXNzPVwiY2FyZC1saXN0XCI+JHtodG1sfTwvZGl2PmAsXG4gICAgICBbeyBsYWJlbDogJ0Nsb3NlJywgcHJpbWFyeTogdHJ1ZSwgb25DbGljazogKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkgfV0sXG4gICAgKTtcbiAgfVxuXG4gIC8vID09PT09IEstMTIgQVNUUk9OT01ZIEZJRUxEIEdVSURFIChHTE9TU0FSWSkgPT09PT1cbiAgcHJpdmF0ZSBvcGVuRmllbGRHdWlkZU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGh0bWwgPSBPYmplY3QudmFsdWVzKENPTkNFUFRTKVxuICAgICAgLm1hcChcbiAgICAgICAgKGMpID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGlzdC1pdGVtLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJpdGVtLXRvcC1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJpdGVtLXRpdGxlXCI+JHtjLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJpdGVtLWJhZGdlXCI+JHtjLnRhZ308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwiaXRlbS1kZXNjXCI+PHN0cm9uZz5JbiBwbGFpbiB3b3Jkczo8L3N0cm9uZz4gJHtjLnBsYWluRW5nbGlzaH08L3A+XG4gICAgICAgICAgICA8cCBjbGFzcz1cIml0ZW0tZGVzY1wiPiR7Yy5yZWFsV29ybGRBbG1hfTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCxcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgJ1NUVURFTlQgJiBQQVJFTlQgRklFTEQgR1VJREUnLFxuICAgICAgJ0FMTUEgUmFkaW8gQXN0cm9ub215IEdsb3NzYXJ5JyxcbiAgICAgIGA8ZGl2IGNsYXNzPVwiY2FyZC1saXN0XCI+JHtodG1sfTwvZGl2PmAsXG4gICAgICBbeyBsYWJlbDogJ0Nsb3NlJywgcHJpbWFyeTogdHJ1ZSwgb25DbGljazogKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkgfV0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1vZGFsKFxuICAgIHRhZzogc3RyaW5nLFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgYm9keUh0bWw6IHN0cmluZyxcbiAgICBhY3Rpb25zOiBBcnJheTx7IGxhYmVsOiBzdHJpbmc7IHByaW1hcnk/OiBib29sZWFuOyBvbkNsaWNrOiAoKSA9PiB2b2lkIH0+LFxuICApOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5tb2RhbFRhZ0VsLnRleHRDb250ZW50ID0gdGFnO1xuICAgIHRoaXMubW9kYWxUaXRsZUVsLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgdGhpcy5tb2RhbEJvZHlFbC5pbm5lckhUTUwgPSBib2R5SHRtbDtcbiAgICB0aGlzLm1vZGFsRm9vdGVyRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGFjdCBvZiBhY3Rpb25zKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYWN0LnByaW1hcnkgPyAnYnRuLXByaW1hcnkgYnRuLXNtYWxsJyA6ICdidG4tc2Vjb25kYXJ5IGJ0bi1zbWFsbCc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBhY3QubGFiZWw7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBhY3Qub25DbGljayk7XG4gICAgICB0aGlzLm1vZGFsRm9vdGVyRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3BFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgLy8gPT09PT0gREVURVJNSU5JU1RJQyBXSU5ET1cuR0FNRSBIQU5ETEUgPT09PT1cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUucmVzZWFyY2hQb2ludHMgKyB0aGlzLnNpbS5tYXRjaFBlcmNlbnQsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBtaXNzaW9uSWQ6IHRoaXMuc2ltLm1pc3Npb24uaWQsXG4gICAgICAgIHNlbGVjdGVkUGxhbmV0SWQ6IHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRQbGFuZXRJZCxcbiAgICAgICAgcHJvdG9wbGFuZXRDb3VudDogdGhpcy5zaW0ucHJvdG9wbGFuZXRzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgICBtaXNzaW9uSWQ6IHRoaXMuc2ltLm1pc3Npb24uaWQsXG4gICAgICBtYXRjaFBlcmNlbnQ6IHRoaXMuc2ltLm1hdGNoUGVyY2VudCxcbiAgICAgIG1heENwZFBlcmNlbnQ6IHRoaXMuc2ltLm1heENwZFBlcmNlbnQsXG4gICAgICBzdG9ybUFjdGl2ZTogdGhpcy5zaW0uc3Rvcm1BY3RpdmUsXG4gICAgICBzdG9ybUhvbGRQcm9ncmVzczogTnVtYmVyKHRoaXMuc2ltLnN0b3JtSG9sZFNlY29uZHMudG9GaXhlZCgyKSksXG4gICAgICBwYXBlcnNVbmxvY2tlZDogdGhpcy5zYXZlLnVubG9ja2VkUGFwZXJzLmxlbmd0aCxcbiAgICAgIHF1aXp6ZXNQYXNzZWQ6IHRoaXMuc2F2ZS5wYXNzZWRRdWl6emVzLmxlbmd0aCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wMikpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwRnJhbWUoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYucmVmcmVzaEh1ZCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLmxhc3RGcmFtZVRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRNaXNzaW9uKGlkOiBzdHJpbmcpIHtcbiAgICAgICAgc2VsZi5zdGFydE1pc3Npb24oaWQpO1xuICAgICAgfSxcbiAgICAgIHBsYWNlUHJvdG9wbGFuZXQocmFkaXVzTm9ybTogbnVtYmVyLCBhbmdsZVJhZCA9IDAuNywgbWFzc01qID0gMS44KSB7XG4gICAgICAgIHJldHVybiBzZWxmLnBsYWNlUHJvdG9wbGFuZXRJbnRlcm5hbChyYWRpdXNOb3JtLCBhbmdsZVJhZCwgbWFzc01qKTtcbiAgICAgIH0sXG4gICAgICBzZXRTZWxlY3RlZE1hc3MobWFzc01qOiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZXRTZWxlY3RlZE1hc3MobWFzc01qKTtcbiAgICAgIH0sXG4gICAgICBza2lwVHV0b3JpYWwoKSB7XG4gICAgICAgIHNlbGYuc2tpcFR1dG9yaWFsKCk7XG4gICAgICB9LFxuICAgICAgb3BlblF1aXooKSB7XG4gICAgICAgIHNlbGYub3BlblF1aXpNb2RhbChzZWxmLnNpbS5taXNzaW9uLnF1aXpJZCk7XG4gICAgICB9LFxuICAgICAgb3BlblBhcGVycygpIHtcbiAgICAgICAgc2VsZi5vcGVuUGFwZXJzTW9kYWwoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5uZXcgUHJvdG9wbGFuZXRHYXBDYXJ2ZXJBcHAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtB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
