(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-gm373t/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-gm373t/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/astronomyData.ts
  var STARS = {
    A: {
      id: "A",
      name: "Alpha Centauri A",
      properName: "Rigil Kentaurus",
      spectralType: "G2V Yellow-Gold",
      massSolar: 1.1,
      luminositySolar: 1.52,
      tempK: 5790,
      colorHex: 16766308,
      colorCss: "#ffd564",
      habitableInnerAU: 1,
      habitableOuterAU: 1.7,
      stabilityLimitAU: 2.75,
      summary: "A bright sun-like golden star, slightly larger and warmer than our own Sun."
    },
    B: {
      id: "B",
      name: "Alpha Centauri B",
      properName: "Toliman",
      spectralType: "K1V Orange-Amber",
      massSolar: 0.91,
      luminositySolar: 0.5,
      tempK: 5260,
      colorHex: 16747835,
      colorCss: "#ff8d3b",
      habitableInnerAU: 0.55,
      habitableOuterAU: 1.05,
      stabilityLimitAU: 2.45,
      summary: "A warm orange-amber star orbiting Alpha Centauri A every 79.9 Earth years."
    },
    P: {
      id: "P",
      name: "Proxima Centauri",
      properName: "Proxima",
      spectralType: "M5.5V Crimson Red Dwarf",
      massSolar: 0.12,
      luminositySolar: 17e-4,
      tempK: 3042,
      colorHex: 16726876,
      colorCss: "#ff3b5c",
      habitableInnerAU: 0.04,
      habitableOuterAU: 0.08,
      stabilityLimitAU: 0.4,
      summary: "The closest star to Earth! A dim red dwarf circling A & B on a 550,000-year loop with fiery solar flares."
    }
  };
  var PLANET_TYPES = {
    terrestrial: {
      id: "terrestrial",
      label: "Rocky World",
      frameIndex: 0,
      unlockXP: 0,
      desc: "Earth-sized rocky planet with golden continents and liquid oceans."
    },
    superearth: {
      id: "superearth",
      label: "Super-Earth",
      frameIndex: 1,
      unlockXP: 120,
      desc: "Dense world with thick amber clouds and strong gravity that holds its atmosphere."
    },
    iceworld: {
      id: "iceworld",
      label: "Ice World",
      frameIndex: 2,
      unlockXP: 260,
      desc: "Frozen crystalline outer planet ideal for studying wide S-type orbits."
    }
  };
  var ORBIT_TOOLS = {
    standard: {
      id: "standard",
      label: "Standard Drive",
      unlockXP: 0,
      speedC: 0.12,
      deltaV: 42,
      flareResist: 0,
      desc: "Reliable fusion recon thruster for short binary hops."
    },
    slingshot: {
      id: "slingshot",
      label: "Gravity Slingshot",
      unlockXP: 150,
      speedC: 0.2,
      deltaV: 28,
      flareResist: 0.35,
      desc: "Steals orbital momentum from Alpha Cen A & B to save fuel (\u0394v) and boost speed."
    },
    solarsail: {
      id: "solarsail",
      label: "Solar Sail",
      unlockXP: 300,
      speedC: 0.28,
      deltaV: 14,
      flareResist: 0.85,
      desc: "Ultra-thin reflective gold sail pushed by starlight with built-in flare deflection."
    }
  };
  var GLOSSARY = {
    barycenter: {
      key: "barycenter",
      title: "Barycenter (Shared Balance Point)",
      plainDefinition: "Instead of one star sitting still, Alpha Centauri A and B both dance around an invisible center of mass called the barycenter\u2014just like two skaters holding hands and spinning.",
      realWorldNote: "Because Cen A is slightly heavier (1.1 Suns) than Cen B (0.91 Suns), the barycenter sits slightly closer to A."
    },
    s_type_orbit: {
      key: "s_type_orbit",
      title: "S-Type Planetary Orbit",
      plainDefinition: 'An "S-Type" (Satellite-type) orbit means a planet loops tightly around just ONE star in a binary pair, while the second star shines farther away like a super-bright beacon.',
      realWorldNote: "Astronomers use S-type models to search for Earth-like worlds around Alpha Centauri A and B."
    },
    habitable_zone: {
      key: "habitable_zone",
      title: 'Habitable ("Goldilocks") Zone',
      plainDefinition: "The cozy distance ring around a star where temperatures are not too hot and not too cold\u2014just right for liquid water to pool on a rocky planet.",
      realWorldNote: "Because Alpha Cen A is brighter than our Sun, its habitable zone sits slightly farther out (1.0\u20131.7 AU) than Earth\u2019s 1.0 AU orbit."
    },
    stability_limit: {
      key: "stability_limit",
      title: "Gravitational Stability Limit",
      plainDefinition: "If a planet orbits too far from its host star, the neighbor star\u2019s gravity tugs on it every 80-year pass and flings it out of the system!",
      realWorldNote: "Real astrophysics simulations (Holman & Wiegert) show planets stay safe inside ~2.7 AU of Cen A and ~2.4 AU of Cen B."
    },
    relativistic_flyby: {
      key: "relativistic_flyby",
      title: "Relativistic Flyby Trajectory",
      plainDefinition: "A high-speed reconnaissance path traveling at a noticeable fraction of the speed of light (like 12% to 28% of c) so a probe can visit all three stars within one human lifetime.",
      realWorldNote: "Real concepts like Breakthrough Starshot aim to send tiny light-sail probes to Alpha Centauri at ~20% lightspeed!"
    },
    red_dwarf_flare: {
      key: "red_dwarf_flare",
      title: "Red Dwarf Solar Flare",
      plainDefinition: "Proxima Centauri is small and cool, but its tangled magnetic fields erupt with violent crimson plasma shockwaves that can scramble probe electronics.",
      realWorldNote: "Spacecraft engineers time launches during calm intervals and use magnetic or reflective shields to survive stellar storms."
    },
    twin_beacons: {
      key: "twin_beacons",
      title: "Twin Beacons in the Sky",
      plainDefinition: 'From a planet orbiting Alpha Cen A, its partner Alpha Cen B shines hundreds of times brighter than Earth\u2019s full Moon\u2014turning "night" into a glowing golden-orange twilight!',
      realWorldNote: "Depending on where A and B are in their 80-year orbit, the companion star can look like a dazzling second sun in the sky."
    },
    gravity_assist: {
      key: "gravity_assist",
      title: "Gravity-Assist Slingshot",
      plainDefinition: "By skimming close past a moving star or planet, a spacecraft borrows a tiny bit of its orbital momentum\u2014gaining speed without burning extra rocket fuel!",
      realWorldNote: "NASA\u2019s Voyager and Parker Solar Probe missions used gravity assists to reach extreme speeds across the Solar System."
    },
    delta_v: {
      key: "delta_v",
      title: "Delta-v (\u0394v) Fuel Budget",
      plainDefinition: 'Delta-v means "change in velocity." Mission planners measure rocket fuel in km/s of speed change rather than gallons, because every turn or boost in space costs \u0394v.',
      realWorldNote: "Efficient routes and gravity assists shrink the \u0394v needed, letting smaller probes travel much farther."
    },
    solar_sail: {
      key: "solar_sail",
      title: "Photon Solar Sail",
      plainDefinition: "Light itself carries tiny amounts of push! A giant ultra-thin mirror sail catches starlight photons to accelerate continuously without carrying heavy fuel tanks.",
      realWorldNote: "Japan\u2019s IKAROS and The Planetary Society\u2019s LightSail 2 proved solar sailing works in real spaceflight."
    }
  };
  var MISSIONS = [
    {
      id: "plot_cen_a",
      title: "First Goldilocks World",
      description: "Plot a stable habitable S-type planet around Alpha Centauri A.",
      xpReward: 70
    },
    {
      id: "open_sky_view",
      title: "Witness the Twin Beacons",
      description: "Open Twin-Beacon Sky View from a plotted planet surface.",
      xpReward: 50
    },
    {
      id: "plot_cen_b",
      title: "Toliman Companion World",
      description: "Plot a stable S-type planet around orange Alpha Centauri B.",
      xpReward: 70
    },
    {
      id: "flyby_binary",
      title: "Binary Reconnaissance",
      description: "Complete a relativistic probe flyby linking Alpha Cen A and B.",
      xpReward: 80
    },
    {
      id: "flyby_grand",
      title: "Triple-Star Grand Tour",
      description: "Send a probe across all three stars: Cen A \u2192 Cen B \u2192 Proxima!",
      xpReward: 110
    },
    {
      id: "survive_flare",
      title: "Flare Storm Navigator",
      description: "Shield a probe through a crimson Proxima solar flare shockwave.",
      xpReward: 90
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "1. Meet Our Nearest Triple-Star System",
      body: "Alpha Centauri is not one star\u2014it is a dazzling trio! Sun-like golden Alpha Centauri A (Rigil Kentaurus) and orange Alpha Centauri B (Toliman) orbit their shared barycenter every 80 years, while dim crimson Proxima Centauri loops far outside.",
      tip: 'Tip: Use "Full System" in the top bar anytime to zoom out and see Proxima Centauri\u2019s wide crimson orbit!'
    },
    {
      title: "2. Plot Stable S-Type Planetary Orbits",
      body: 'In the "Plot S-Type Orbit" tab, pick Alpha Cen A or B, adjust the Orbit Radius (AU) and Eccentricity sliders (or click directly on the orrery), and watch the color ring: Green/Gold means a safe orbit, while Red warns that the companion star\u2019s gravity will destabilize it!',
      tip: 'Goal: Aim for the glowing Habitable ("Goldilocks") Zone, then press "Deploy Planet"!'
    },
    {
      title: "3. Witness Twin Beacons in the Sky",
      body: 'What does sunset look like when two suns share your neighborhood? After deploying a planet, tap "Twin-Beacon Sky View" to stand on its surface and watch Alpha Cen A and B shine together across the alien horizon.',
      tip: "Drag the Local Time slider to see how the companion star lights up the night sky!"
    },
    {
      title: "4. Launch Relativistic Flybys & Dodge Flares",
      body: 'Switch to the "Relativistic Flyby" tab to send a reconnaissance probe between A, B, and Proxima. Watch out for Proxima\u2019s bright crimson solar flare shockwaves\u2014time your launch or tap "Activate Shield Pulse" to protect your probe!',
      tip: "Earn Star System Mastery XP to unlock Super-Earths, Ice Worlds, Gravity Slingshots, and Photon Solar Sails!"
    }
  ];
  function evaluateOrbitStability(host, semiMajorAU, eccentricity) {
    const star = STARS[host];
    const apoastron = semiMajorAU * (1 + eccentricity);
    const periastron = semiMajorAU * (1 - eccentricity);
    if (apoastron > star.stabilityLimitAU || periastron < 0.25) {
      return "unstable";
    }
    if (semiMajorAU >= star.habitableInnerAU && semiMajorAU <= star.habitableOuterAU && eccentricity <= 0.24) {
      return "habitable";
    }
    return "safe";
  }
  function getMasteryRank(xp) {
    if (xp < 120) return { rank: "Cadet", nextThreshold: 120, pct: xp / 120 * 100 };
    if (xp < 260) return { rank: "Navigator", nextThreshold: 260, pct: (xp - 120) / 140 * 100 };
    if (xp < 400) return { rank: "Astrophysicist", nextThreshold: 400, pct: (xp - 260) / 140 * 100 };
    return { rank: "Star Master", nextThreshold: 500, pct: 100 };
  }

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
  var OrreryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "alpha_centauri_surveyor_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/orrery_bgm.mp3",
          click: "assets/audio/sfx_click.wav",
          chime: "assets/audio/sfx_chime.wav",
          orbitLock: "assets/audio/sfx_orbit_lock.wav",
          launch: "assets/audio/sfx_launch.wav",
          flare: "assets/audio/sfx_flare.wav",
          warn: "assets/audio/sfx_warn.wav",
          mastery: "assets/audio/sfx_mastery.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 700 });
      }
    }
    play(name, volume = 0.7) {
      this.audio.unlock();
      this.audio.playSfx(name, { volume, jitter: 0.03 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/OrreryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var AU_TO_PX = 42;
  var BINARY_A_SEMI_PX = 165;
  var BINARY_B_SEMI_PX = 200;
  var BINARY_ECC = 0.42;
  var PROXIMA_ORBIT_RX = 790;
  var PROXIMA_ORBIT_RY = 620;
  var OrreryScene = class extends import_phaser.default.Scene {
    callbacks;
    bgTile;
    orbitGfx;
    previewGfx;
    flareGfx;
    starSprites = {};
    starGlows = {};
    starLabels = {};
    baryLabel;
    starPos = {
      A: { x: -150, y: 0 },
      B: { x: 180, y: 0 },
      P: { x: 640, y: -380 }
    };
    planetSprites = /* @__PURE__ */ new Map();
    planetTrails = /* @__PURE__ */ new Map();
    probeSprites = /* @__PURE__ */ new Map();
    probeTrails = /* @__PURE__ */ new Map();
    year = 0;
    binaryPhaseRad = 0.6;
    proximaPhaseRad = -0.58;
    timeScale = 1;
    viewScale = "binary";
    isPlaying = false;
    paused = false;
    // Draft orbit state
    draftHost = "A";
    draftPlanetType = "terrestrial";
    draftRadiusAU = 1.25;
    draftEccentricity = 0.08;
    activeTab = "orbit";
    // Draft flyby state
    draftRoute = "binary";
    draftTool = "standard";
    // Live simulation collections
    planets = [];
    probes = [];
    flares = [];
    flareParticles = [];
    flareCooldown = 9.5;
    flareWarningTimer = 0;
    targetZoom = 0.95;
    targetScrollX = 0;
    targetScrollY = 0;
    uiTickAccum = 0;
    isDraggingPan = false;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    constructor() {
      super({ key: "OrreryScene" });
    }
    bindCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("starfield_bg", "assets/backgrounds/starfield_bg.png");
      this.load.image("star_cen_a", "assets/sprites/star_cen_a.png");
      this.load.image("star_cen_b", "assets/sprites/star_cen_b.png");
      this.load.image("star_proxima", "assets/sprites/star_proxima.png");
      this.load.spritesheet("planets_sheet", "assets/sprites/planets_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("probe_sprite", "assets/sprites/probe.png");
    }
    create() {
      this.planetSprites.clear();
      this.planetTrails.clear();
      this.probeSprites.clear();
      this.probeTrails.clear();
      this.planets = [];
      this.probes = [];
      this.flares = [];
      this.flareParticles = [];
      this.year = 0;
      this.binaryPhaseRad = 0.55;
      this.proximaPhaseRad = -0.58;
      this.flareCooldown = 10;
      this.flareWarningTimer = 0;
      this.draftRadiusAU = 1.25;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.isDraggingPan = false;
      this.dragMoved = false;
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "starfield_bg").setOrigin(0, 0).setScrollFactor(0).setDepth(-20);
      this.orbitGfx = this.add.graphics().setDepth(1);
      this.previewGfx = this.add.graphics().setDepth(4);
      this.flareGfx = this.add.graphics().setDepth(9);
      this.createStarVisual("A", "star_cen_a", 0.21, 16766308, "Alpha Cen A (Rigil Kentaurus)");
      this.createStarVisual("B", "star_cen_b", 0.17, 16747835, "Alpha Cen B (Toliman)");
      this.createStarVisual("P", "star_proxima", 0.135, 16726876, "Proxima Centauri (Red Dwarf)");
      this.baryLabel = this.add.text(0, 18, "Barycenter", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        color: "#ffe29c",
        stroke: "#0b0e1f",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(5);
      this.cameras.main.centerOn(0, 0);
      this.updateCameraTargets();
      this.cameras.main.setZoom(this.targetZoom);
      this.input.on("pointerdown", (pointer) => {
        this.isDraggingPan = true;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.dragMoved = false;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingPan || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          const z = this.cameras.main.zoom;
          this.targetScrollX -= (pointer.x - pointer.prevPosition.x) / z;
          this.targetScrollY -= (pointer.y - pointer.prevPosition.y) / z;
          this.targetScrollX = import_phaser.default.Math.Clamp(this.targetScrollX, -760, 760);
          this.targetScrollY = import_phaser.default.Math.Clamp(this.targetScrollY, -540, 540);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.dragMoved && this.isPlaying && this.activeTab === "orbit") {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          const dA = import_phaser.default.Math.Distance.Between(worldPt.x, worldPt.y, this.starPos.A.x, this.starPos.A.y);
          const dB = import_phaser.default.Math.Distance.Between(worldPt.x, worldPt.y, this.starPos.B.x, this.starPos.B.y);
          const chosen = dA <= dB ? "A" : "B";
          const distPx = Math.min(dA, dB);
          if (distPx >= 18 && distPx <= 190) {
            this.draftHost = chosen;
            this.draftRadiusAU = Number(import_phaser.default.Math.Clamp(distPx / AU_TO_PX, 0.4, 3.8).toFixed(2));
            this.callbacks?.onPlaySfx("click");
            this.callbacks?.onTelemetryTick();
          }
        }
        this.isDraggingPan = false;
      });
      this.input.on("wheel", (_pointer, _gos, _dx, dy) => {
        if (!this.isPlaying) return;
        this.targetZoom = import_phaser.default.Math.Clamp(this.targetZoom * (dy > 0 ? 0.9 : 1.1), 0.36, 1.8);
      });
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.handleResize();
      this.updateStarPositions();
      this.redrawOrrery();
    }
    createStarVisual(id, textureKey, scale, glowColor, labelText) {
      const glow = this.add.circle(0, 0, 512 * scale * 0.72, glowColor, 0.22).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(2);
      const sprite = this.add.image(0, 0, textureKey).setScale(scale).setDepth(3);
      const label = this.add.text(0, 512 * scale * 0.52 + 8, labelText, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fff6e0",
        stroke: "#090c1c",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(6);
      this.starGlows[id] = glow;
      this.starSprites[id] = sprite;
      this.starLabels[id] = label;
    }
    handleResize() {
      if (!this.bgTile) return;
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile.setSize(w, h);
      this.updateCameraTargets();
    }
    setViewScale(scale) {
      this.viewScale = scale;
      this.targetScrollX = 0;
      this.targetScrollY = 0;
      this.updateCameraTargets();
      if (scale === "system") {
        this.callbacks?.onGlossaryTrigger("red_dwarf_flare");
      }
    }
    updateCameraTargets() {
      const minDim = Math.min(this.scale.width, this.scale.height);
      if (this.viewScale === "binary") {
        this.targetZoom = import_phaser.default.Math.Clamp(minDim / 720, 0.52, 1.15);
      } else {
        this.targetZoom = import_phaser.default.Math.Clamp(minDim / 1580, 0.34, 0.62);
      }
    }
    getDraftStability() {
      return evaluateOrbitStability(this.draftHost, this.draftRadiusAU, this.draftEccentricity);
    }
    deployDraftPlanet() {
      const stability = this.getDraftStability();
      if (stability === "unstable") {
        this.callbacks?.onPlaySfx("warn");
        this.callbacks?.onGlossaryTrigger("stability_limit");
        this.spawnFloatingText(
          this.starPos[this.draftHost].x,
          this.starPos[this.draftHost].y - 54,
          "Unstable! Companion gravity perturbs this orbit!",
          "#ff6b86"
        );
        return null;
      }
      const planetId = `pl_${Date.now()}_${this.planets.length}`;
      const hostStar = STARS[this.draftHost];
      const typeInfo = PLANET_TYPES[this.draftPlanetType];
      const planet = {
        id: planetId,
        name: `${hostStar.properName} ${String.fromCharCode(98 + this.planets.length)}`,
        host: this.draftHost,
        planetType: this.draftPlanetType,
        semiMajorAU: this.draftRadiusAU,
        eccentricity: this.draftEccentricity,
        angleRad: Math.random() * Math.PI * 2,
        stability,
        angularSpeed: 1.55 / Math.pow(this.draftRadiusAU, 1.5)
      };
      this.planets.push(planet);
      const sprite = this.add.image(0, 0, "planets_sheet", typeInfo.frameIndex).setScale(0.064).setDepth(7);
      this.planetSprites.set(planet.id, sprite);
      this.planetTrails.set(planet.id, []);
      this.callbacks?.onPlaySfx("orbitLock");
      this.callbacks?.onGlossaryTrigger(stability === "habitable" ? "habitable_zone" : "s_type_orbit");
      this.callbacks?.onPlanetDeployed(planet);
      this.spawnFloatingText(
        this.starPos[this.draftHost].x,
        this.starPos[this.draftHost].y - 50,
        stability === "habitable" ? `Habitable World Deployed! +XP` : `Safe S-Type Orbit Locked!`,
        stability === "habitable" ? "#44e5a0" : "#ffca57"
      );
      return planet;
    }
    launchProbe() {
      const toolSpec = ORBIT_TOOLS[this.draftTool];
      if (this.draftRoute === "grand" && this.viewScale !== "system") {
        this.setViewScale("system");
      }
      const probe = {
        id: `pr_${Date.now()}_${this.probes.length}`,
        route: this.draftRoute,
        tool: this.draftTool,
        progress: 0,
        speedC: toolSpec.speedC,
        deltaV: toolSpec.deltaV,
        x: this.starPos.A.x,
        y: this.starPos.A.y,
        vx: 1,
        vy: 0,
        shieldTimer: this.draftTool === "solarsail" ? 12 : 0,
        disruptedTimer: 0,
        visitedStars: ["A"],
        completed: false,
        flaresSurvived: 0
      };
      this.probes.push(probe);
      const sprite = this.add.image(probe.x, probe.y, "probe_sprite").setScale(0.16).setDepth(8);
      this.probeSprites.set(probe.id, sprite);
      this.probeTrails.set(probe.id, [{ x: probe.x, y: probe.y }]);
      this.callbacks?.onPlaySfx("launch");
      this.callbacks?.onGlossaryTrigger("relativistic_flyby");
      if (this.draftTool === "slingshot") {
        this.callbacks?.onGlossaryTrigger("gravity_assist");
      } else if (this.draftTool === "solarsail") {
        this.callbacks?.onGlossaryTrigger("solar_sail");
      }
      this.spawnFloatingText(probe.x, probe.y - 36, `Probe Launched (${toolSpec.speedC}c)!`, "#5ce1ff");
      return probe;
    }
    activatePulseShield() {
      if (this.probes.length === 0) return false;
      let activated = false;
      for (const p of this.probes) {
        if (!p.completed) {
          p.shieldTimer = Math.max(p.shieldTimer, 4.5);
          activated = true;
        }
      }
      if (activated) {
        this.callbacks?.onPlaySfx("chime");
        const p0 = this.probes.find((p) => !p.completed);
        if (p0) {
          this.spawnFloatingText(p0.x, p0.y - 30, "Magnetic Pulse Shield Active!", "#5ce1ff");
        }
      }
      return activated;
    }
    triggerSolarFlare(source = "P") {
      const pos = this.starPos[source];
      const flare = {
        id: `fl_${Date.now()}_${this.flares.length}`,
        source,
        x: pos.x,
        y: pos.y,
        radius: 26,
        maxRadius: source === "P" ? 1180 : 460,
        speed: source === "P" ? 240 : 185,
        alpha: 0.95,
        active: true,
        hitProbeIds: []
      };
      this.flares.push(flare);
      this.flareWarningTimer = 0;
      for (let i = 0; i < 36; i++) {
        const ang = i / 36 * Math.PI * 2 + Math.random() * 0.14;
        const spd = 85 + Math.random() * 190;
        this.flareParticles.push({
          x: pos.x + Math.cos(ang) * 20,
          y: pos.y + Math.sin(ang) * 20,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.9,
          color: i % 3 === 0 ? 16751186 : 16722517,
          size: 2.5 + Math.random() * 3.5
        });
      }
      this.callbacks?.onPlaySfx("flare");
      this.callbacks?.onFlareTriggered(source);
      this.callbacks?.onGlossaryTrigger("red_dwarf_flare");
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#090c1c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(15);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 1850,
        ease: "Cubic.Out",
        onComplete: () => txt.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    stepSim(dt) {
      if (this.paused) return;
      const simDt = dt * this.timeScale;
      const cam = this.cameras.main;
      cam.zoom = import_phaser.default.Math.Linear(cam.zoom, this.targetZoom, Math.min(1, dt * 6));
      const desiredCenterX = this.targetScrollX;
      const desiredCenterY = this.targetScrollY;
      cam.scrollX = import_phaser.default.Math.Linear(
        cam.scrollX,
        desiredCenterX - cam.width / 2,
        Math.min(1, dt * 6)
      );
      cam.scrollY = import_phaser.default.Math.Linear(
        cam.scrollY,
        desiredCenterY - cam.height / 2,
        Math.min(1, dt * 6)
      );
      if (this.bgTile) {
        this.bgTile.tilePositionX += dt * 4;
        this.bgTile.tilePositionY += dt * 1.5;
      }
      const yearsDelta = simDt * 0.55;
      this.year += yearsDelta;
      this.binaryPhaseRad += yearsDelta / 79.91 * Math.PI * 2;
      this.proximaPhaseRad += yearsDelta / 5500 * Math.PI * 2;
      this.updateStarPositions();
      this.updatePlanets(simDt);
      this.updateProbes(simDt);
      this.updateFlares(simDt);
      this.redrawOrrery();
      this.uiTickAccum += dt;
      if (this.uiTickAccum >= 0.14) {
        this.uiTickAccum = 0;
        this.callbacks?.onTelemetryTick();
      }
    }
    updateStarPositions() {
      const cosT = Math.cos(this.binaryPhaseRad);
      const sinT = Math.sin(this.binaryPhaseRad);
      const rA = BINARY_A_SEMI_PX * (1 - BINARY_ECC * BINARY_ECC) / (1 + BINARY_ECC * cosT);
      const rB = BINARY_B_SEMI_PX * (1 - BINARY_ECC * BINARY_ECC) / (1 + BINARY_ECC * cosT);
      this.starPos.A.x = -rA * cosT;
      this.starPos.A.y = -rA * sinT * 0.86;
      this.starPos.B.x = rB * cosT;
      this.starPos.B.y = rB * sinT * 0.86;
      this.starPos.P.x = Math.cos(this.proximaPhaseRad) * PROXIMA_ORBIT_RX;
      this.starPos.P.y = Math.sin(this.proximaPhaseRad) * PROXIMA_ORBIT_RY;
      const pulse = 1 + Math.sin(this.year * 6) * 0.04;
      ["A", "B", "P"].forEach((id) => {
        const p = this.starPos[id];
        const sprite = this.starSprites[id];
        const glow = this.starGlows[id];
        const label = this.starLabels[id];
        if (!sprite) return;
        sprite.setPosition(p.x, p.y);
        sprite.rotation += 25e-4;
        glow.setPosition(p.x, p.y);
        glow.setScale(pulse);
        label.setPosition(p.x, p.y + sprite.displayHeight * 0.5 + 7);
      });
    }
    updatePlanets(simDt) {
      for (const pl of this.planets) {
        pl.angleRad += pl.angularSpeed * simDt;
        const host = this.starPos[pl.host];
        const aPx = pl.semiMajorAU * AU_TO_PX;
        const bPx = aPx * Math.sqrt(1 - pl.eccentricity * pl.eccentricity);
        const focusShift = aPx * pl.eccentricity;
        const px = host.x + Math.cos(pl.angleRad) * aPx - focusShift;
        const py = host.y + Math.sin(pl.angleRad) * bPx;
        const sp = this.planetSprites.get(pl.id);
        if (sp) {
          sp.setPosition(px, py);
          sp.rotation += simDt * 0.7;
        }
        const trail = this.planetTrails.get(pl.id);
        if (trail) {
          trail.push({ x: px, y: py });
          if (trail.length > 28) trail.shift();
        }
      }
    }
    sampleProbeRoute(route, t) {
      const pA = this.starPos.A;
      const pB = this.starPos.B;
      const pP = this.starPos.P;
      if (route === "binary") {
        const ctrlX = (pA.x + pB.x) * 0.5;
        const ctrlY = (pA.y + pB.y) * 0.5 - 150;
        const u = 1 - t;
        return {
          x: u * u * pA.x + 2 * u * t * ctrlX + t * t * pB.x,
          y: u * u * pA.y + 2 * u * t * ctrlY + t * t * pB.y
        };
      }
      if (t <= 0.45) {
        const lt = t / 0.45;
        const ctrlX = (pA.x + pB.x) * 0.5;
        const ctrlY = (pA.y + pB.y) * 0.5 - 135;
        const u = 1 - lt;
        return {
          x: u * u * pA.x + 2 * u * lt * ctrlX + lt * lt * pB.x,
          y: u * u * pA.y + 2 * u * lt * ctrlY + lt * lt * pB.y
        };
      } else {
        const lt = (t - 0.45) / 0.55;
        const ctrlX = (pB.x + pP.x) * 0.5 + 140;
        const ctrlY = (pB.y + pP.y) * 0.5 - 160;
        const u = 1 - lt;
        return {
          x: u * u * pB.x + 2 * u * lt * ctrlX + lt * lt * pP.x,
          y: u * u * pB.y + 2 * u * lt * ctrlY + lt * lt * pP.y
        };
      }
    }
    updateProbes(simDt) {
      for (const pr of this.probes) {
        if (pr.completed) continue;
        if (pr.shieldTimer > 0) pr.shieldTimer = Math.max(0, pr.shieldTimer - simDt);
        if (pr.disruptedTimer > 0) pr.disruptedTimer = Math.max(0, pr.disruptedTimer - simDt);
        const slowFactor = pr.disruptedTimer > 0 ? 0.38 : 1;
        const baseRate = pr.route === "binary" ? 0.17 : 0.115;
        const speedMult = pr.speedC / 0.12;
        pr.progress = Math.min(1, pr.progress + simDt * baseRate * speedMult * slowFactor);
        const prevX = pr.x;
        const prevY = pr.y;
        const pt = this.sampleProbeRoute(pr.route, pr.progress);
        pr.x = pt.x;
        pr.y = pt.y;
        pr.vx = pr.x - prevX;
        pr.vy = pr.y - prevY;
        const sp = this.probeSprites.get(pr.id);
        if (sp) {
          sp.setPosition(pr.x, pr.y);
          if (Math.hypot(pr.vx, pr.vy) > 0.05) {
            sp.rotation = Math.atan2(pr.vy, pr.vx);
          }
          if (pr.disruptedTimer > 0) {
            sp.setTint(16731501);
          } else if (pr.shieldTimer > 0) {
            sp.setTint(8122111);
          } else {
            sp.clearTint();
          }
        }
        const trail = this.probeTrails.get(pr.id);
        if (trail) {
          trail.push({ x: pr.x, y: pr.y });
          if (trail.length > 42) trail.shift();
        }
        const checkVisit = (starId, thresh) => {
          if (pr.visitedStars.includes(starId)) return;
          const d = import_phaser.default.Math.Distance.Between(pr.x, pr.y, this.starPos[starId].x, this.starPos[starId].y);
          if (d < thresh) {
            pr.visitedStars.push(starId);
            this.callbacks?.onPlaySfx("chime");
            this.callbacks?.onProbeStarVisited(pr, starId);
            this.spawnFloatingText(pr.x, pr.y - 30, `${STARS[starId].properName} Surveyed!`, "#44e5a0");
          }
        };
        checkVisit("B", 75);
        if (pr.route === "grand") checkVisit("P", 90);
        if (pr.progress >= 1) {
          pr.completed = true;
          this.callbacks?.onPlaySfx("mastery");
          this.callbacks?.onProbeCompleted(pr);
          this.spawnFloatingText(pr.x, pr.y - 34, "Flyby Telemetry Complete!", "#ffca57");
          const oldSprite = this.probeSprites.get(pr.id);
          if (oldSprite) {
            this.tweens.add({
              targets: oldSprite,
              alpha: 0,
              duration: 700,
              onComplete: () => {
                oldSprite.destroy();
                this.probeSprites.delete(pr.id);
                this.probeTrails.delete(pr.id);
              }
            });
          }
        }
      }
    }
    updateFlares(simDt) {
      if (this.isPlaying) {
        this.flareCooldown -= simDt;
        if (this.flareCooldown <= 3 && this.flareCooldown > 0) {
          this.flareWarningTimer = this.flareCooldown;
        }
        if (this.flareCooldown <= 0) {
          this.triggerSolarFlare("P");
          this.flareCooldown = 13 + Math.random() * 7;
        }
      }
      for (const f of this.flares) {
        if (!f.active) continue;
        f.radius += f.speed * simDt;
        f.alpha = Math.max(0, 1 - f.radius / f.maxRadius);
        if (f.radius >= f.maxRadius) {
          f.active = false;
          continue;
        }
        for (const pr of this.probes) {
          if (pr.completed || f.hitProbeIds.includes(pr.id)) continue;
          const dist = import_phaser.default.Math.Distance.Between(pr.x, pr.y, f.x, f.y);
          if (Math.abs(dist - f.radius) < 26) {
            f.hitProbeIds.push(pr.id);
            const resist = ORBIT_TOOLS[pr.tool].flareResist;
            if (pr.shieldTimer > 0 || resist >= 0.8) {
              pr.flaresSurvived += 1;
              this.callbacks?.onPlaySfx("chime");
              this.callbacks?.onFlareShielded();
              this.spawnFloatingText(pr.x, pr.y - 32, "Flare Deflected! +Bonus XP", "#5ce1ff");
            } else {
              pr.disruptedTimer = 3.2 * (1 - resist);
              this.callbacks?.onPlaySfx("warn");
              this.callbacks?.onFlareHitProbe();
              this.spawnFloatingText(pr.x, pr.y - 32, "Crimson Flare Disruption!", "#ff4769");
            }
          }
        }
      }
      this.flares = this.flares.filter((f) => f.active);
      for (const pt of this.flareParticles) {
        pt.life += simDt;
        pt.x += pt.vx * simDt;
        pt.y += pt.vy * simDt;
        pt.vx *= 0.985;
        pt.vy *= 0.985;
      }
      this.flareParticles = this.flareParticles.filter((pt) => pt.life < pt.maxLife);
    }
    redrawOrrery() {
      const g = this.orbitGfx;
      g.clear();
      g.lineStyle(2, 16726876, 0.28);
      g.strokeEllipse(0, 0, PROXIMA_ORBIT_RX * 2, PROXIMA_ORBIT_RY * 2);
      g.lineStyle(1.6, 16766308, 0.34);
      this.drawKeplerEllipse(g, -BINARY_A_SEMI_PX, BINARY_ECC);
      g.lineStyle(1.6, 16747835, 0.34);
      this.drawKeplerEllipse(g, BINARY_B_SEMI_PX, BINARY_ECC);
      g.lineStyle(1.5, 16769692, 0.85);
      g.lineBetween(-9, 0, 9, 0);
      g.lineBetween(0, -9, 0, 9);
      g.strokeCircle(0, 0, 5);
      for (const pl of this.planets) {
        const host = this.starPos[pl.host];
        const aPx = pl.semiMajorAU * AU_TO_PX;
        const bPx = aPx * Math.sqrt(1 - pl.eccentricity * pl.eccentricity);
        const focusShift = aPx * pl.eccentricity;
        const col = pl.stability === "habitable" ? 4515232 : 16763479;
        g.lineStyle(1.5, col, 0.55);
        g.strokeEllipse(host.x - focusShift, host.y, aPx * 2, bPx * 2);
        const trail = this.planetTrails.get(pl.id);
        if (trail && trail.length > 2) {
          g.lineStyle(2.2, col, 0.45);
          g.beginPath();
          g.moveTo(trail[0].x, trail[0].y);
          for (let i = 1; i < trail.length; i++) {
            g.lineTo(trail[i].x, trail[i].y);
          }
          g.strokePath();
        }
      }
      const pg = this.previewGfx;
      pg.clear();
      if (this.isPlaying && this.activeTab === "orbit") {
        const host = this.starPos[this.draftHost];
        const spec = STARS[this.draftHost];
        const habInner = spec.habitableInnerAU * AU_TO_PX;
        const habOuter = spec.habitableOuterAU * AU_TO_PX;
        const habMid = (habInner + habOuter) * 0.5;
        pg.lineStyle(habOuter - habInner, 4515232, 0.14);
        pg.strokeCircle(host.x, host.y, habMid);
        pg.lineStyle(1.5, 16729961, 0.45);
        pg.strokeCircle(host.x, host.y, spec.stabilityLimitAU * AU_TO_PX);
        const stab = this.getDraftStability();
        const draftCol = stab === "habitable" ? 4515232 : stab === "safe" ? 16763479 : 16726876;
        const aPx = this.draftRadiusAU * AU_TO_PX;
        const bPx = aPx * Math.sqrt(1 - this.draftEccentricity * this.draftEccentricity);
        const focusShift = aPx * this.draftEccentricity;
        pg.lineStyle(2.6, draftCol, 0.92);
        pg.strokeEllipse(host.x - focusShift, host.y, aPx * 2, bPx * 2);
      }
      if (this.isPlaying && this.activeTab === "flyby") {
        pg.lineStyle(2.4, 6087167, 0.65);
        pg.beginPath();
        const steps = 40;
        for (let i = 0; i <= steps; i++) {
          const pt = this.sampleProbeRoute(this.draftRoute, i / steps);
          if (i === 0) pg.moveTo(pt.x, pt.y);
          else pg.lineTo(pt.x, pt.y);
        }
        pg.strokePath();
      }
      for (const pr of this.probes) {
        const trail = this.probeTrails.get(pr.id);
        if (trail && trail.length > 1) {
          pg.lineStyle(2.5, 6087167, 0.72);
          pg.beginPath();
          pg.moveTo(trail[0].x, trail[0].y);
          for (let i = 1; i < trail.length; i++) {
            pg.lineTo(trail[i].x, trail[i].y);
          }
          pg.strokePath();
        }
        if (!pr.completed && pr.shieldTimer > 0) {
          pg.lineStyle(2.2, 6087167, 0.85);
          pg.strokeCircle(pr.x, pr.y, 26);
        }
      }
      const fg = this.flareGfx;
      fg.clear();
      if (this.flareWarningTimer > 0) {
        const pPos = this.starPos.P;
        const pulseR = 45 + Math.sin(this.year * 24) * 10;
        fg.lineStyle(3, 16726876, 0.85);
        fg.strokeCircle(pPos.x, pPos.y, pulseR);
      }
      for (const f of this.flares) {
        fg.lineStyle(5, 16722517, f.alpha * 0.88);
        fg.strokeCircle(f.x, f.y, f.radius);
        if (f.radius > 22) {
          fg.lineStyle(2.5, 16747586, f.alpha * 0.55);
          fg.strokeCircle(f.x, f.y, f.radius - 18);
        }
      }
      for (const pt of this.flareParticles) {
        const a = Math.max(0, 1 - pt.life / pt.maxLife);
        fg.fillStyle(pt.color, a);
        fg.fillCircle(pt.x, pt.y, pt.size);
      }
    }
    drawKeplerEllipse(g, signedSemiPx, ecc) {
      const steps = 64;
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const ang = i / steps * Math.PI * 2;
        const r = Math.abs(signedSemiPx) * (1 - ecc * ecc) / (1 + ecc * Math.cos(ang));
        const sign = signedSemiPx < 0 ? -1 : 1;
        const x = sign * r * Math.cos(ang);
        const y = sign * r * Math.sin(ang) * 0.86;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      g.strokePath();
    }
  };

  // src/storage.ts
  var SAVE_KEY = "alpha_centauri_mastery_v1";
  var DEFAULT_MASTERY_SAVE = {
    schemaVersion: 1,
    xp: 0,
    completedMissions: [],
    discoveredTerms: ["barycenter"],
    planetsPlottedCount: 0,
    flybysCompletedCount: 0,
    flaresShieldedCount: 0,
    skyViewsOpenedCount: 0,
    tutorialDone: false
  };
  async function loadMasteryData() {
    const raw = await loadState(SAVE_KEY, DEFAULT_MASTERY_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_MASTERY_SAVE, completedMissions: [], discoveredTerms: ["barycenter"] };
    }
    return {
      schemaVersion: 1,
      xp: Number.isFinite(raw.xp) && raw.xp >= 0 ? raw.xp : 0,
      completedMissions: Array.isArray(raw.completedMissions) ? [...raw.completedMissions] : [],
      discoveredTerms: Array.isArray(raw.discoveredTerms) ? raw.discoveredTerms : ["barycenter"],
      planetsPlottedCount: Number.isFinite(raw.planetsPlottedCount) ? raw.planetsPlottedCount : 0,
      flybysCompletedCount: Number.isFinite(raw.flybysCompletedCount) ? raw.flybysCompletedCount : 0,
      flaresShieldedCount: Number.isFinite(raw.flaresShieldedCount) ? raw.flaresShieldedCount : 0,
      skyViewsOpenedCount: Number.isFinite(raw.skyViewsOpenedCount) ? raw.skyViewsOpenedCount : 0,
      tutorialDone: Boolean(raw.tutorialDone)
    };
  }
  async function saveMasteryData(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }
  function attachAutoSave(getData) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getData() }), { intervalMs: 12e3 });
  }

  // src/skyView.ts
  var SkyViewRenderer = class {
    canvas;
    ctx;
    starsBg = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for SkyViewRenderer");
      this.ctx = ctx;
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 110; i++) {
        this.starsBg.push({
          x: rand(),
          y: rand() * 0.68,
          r: 0.6 + rand() * 1.4,
          a: 0.35 + rand() * 0.65
        });
      }
    }
    render(planet, localHour, binaryPhaseRad) {
      const w = this.canvas.width;
      const h = this.canvas.height;
      const ctx = this.ctx;
      const horizonY = h * 0.68;
      const hostId = planet.host;
      const compId = hostId === "A" ? "B" : "A";
      const hostStar = STARS[hostId];
      const compStar = STARS[compId];
      const hostAngle = (localHour - 6) / 24 * Math.PI * 2;
      const hostAlt = Math.sin(hostAngle);
      const hostAz = 0.5 - 0.38 * Math.cos(hostAngle);
      const compOffsetRad = 0.68 + Math.sin(binaryPhaseRad) * 0.28;
      const compAngle = hostAngle - compOffsetRad;
      const compAlt = Math.sin(compAngle);
      const compAz = 0.5 - 0.38 * Math.cos(compAngle);
      const proxAngle = hostAngle + 2.3;
      const proxAlt = Math.sin(proxAngle);
      const proxAz = 0.5 - 0.4 * Math.cos(proxAngle);
      const sepAU = 23.4 * (1 - 0.518 * Math.cos(binaryPhaseRad));
      const hostFlux = hostStar.luminositySolar / Math.max(0.15, planet.semiMajorAU * planet.semiMajorAU);
      const compFlux = compStar.luminositySolar / Math.max(100, sepAU * sepAU);
      const hostMag = (-26.74 - 2.5 * Math.log10(Math.max(0.01, hostFlux))).toFixed(1);
      const compMag = (-26.74 - 2.5 * Math.log10(Math.max(1e-6, compFlux))).toFixed(1);
      const fullMoons = Math.max(40, Math.round(compFlux * 4e5));
      const dayFactor = Math.max(0, Math.min(1, (hostAlt + 0.14) / 0.55));
      const compGlow = Math.max(0, Math.min(1, (compAlt + 0.12) / 0.65));
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      if (dayFactor > 0.25) {
        const topR = Math.round(18 + dayFactor * (hostId === "A" ? 54 : 74));
        const topG = Math.round(28 + dayFactor * (hostId === "A" ? 92 : 66));
        const topB = Math.round(62 + dayFactor * (hostId === "A" ? 128 : 88));
        const botR = Math.round(68 + dayFactor * (hostId === "A" ? 170 : 178));
        const botG = Math.round(52 + dayFactor * (hostId === "A" ? 132 : 102));
        const botB = Math.round(74 + dayFactor * (hostId === "A" ? 88 : 54));
        skyGrad.addColorStop(0, `rgb(${topR},${topG},${topB})`);
        skyGrad.addColorStop(1, `rgb(${botR},${botG},${botB})`);
      } else {
        const twR = Math.round(14 + compGlow * (compId === "A" ? 68 : 78));
        const twG = Math.round(16 + compGlow * (compId === "A" ? 52 : 36));
        const twB = Math.round(42 + compGlow * 24);
        skyGrad.addColorStop(0, "#090d22");
        skyGrad.addColorStop(1, `rgb(${twR},${twG},${twB})`);
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, horizonY);
      const starVis = Math.max(0.08, 1 - dayFactor * 0.92);
      ctx.fillStyle = "#fff8e8";
      for (const s of this.starsBg) {
        ctx.globalAlpha = s.a * starVis;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (proxAlt > -0.05) {
        const px = proxAz * w;
        const py = horizonY - proxAlt * (horizonY * 0.82);
        const pGrad = ctx.createRadialGradient(px, py, 0, px, py, 12);
        pGrad.addColorStop(0, "#ff7b96");
        pGrad.addColorStop(0.4, "rgba(255,59,92,0.55)");
        pGrad.addColorStop(1, "rgba(255,59,92,0)");
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffb3c1";
        ctx.font = 'bold 11px "Chakra Petch", sans-serif';
        ctx.fillText("Proxima (Red Dwarf)", Math.min(w - 125, Math.max(8, px + 10)), Math.max(16, py + 4));
      }
      if (compAlt > -0.1) {
        const cx = compAz * w;
        const cy = horizonY - compAlt * (horizonY * 0.84);
        const beaconR = compId === "A" ? 11 : 9;
        const haloR = compId === "A" ? 62 : 52;
        const halo = ctx.createRadialGradient(cx, cy, beaconR * 0.2, cx, cy, haloR);
        halo.addColorStop(0, "#ffffff");
        halo.addColorStop(0.25, compStar.colorCss);
        halo.addColorStop(0.55, compId === "A" ? "rgba(255,213,100,0.28)" : "rgba(255,140,56,0.28)");
        halo.addColorStop(1, "rgba(255,140,56,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = compId === "A" ? "rgba(255,240,180,0.75)" : "rgba(255,180,110,0.75)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy);
        ctx.lineTo(cx + 24, cy);
        ctx.moveTo(cx, cy - 24);
        ctx.lineTo(cx, cy + 24);
        ctx.stroke();
        ctx.fillStyle = "#fff7e6";
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.fillText(
          `${compStar.name} (Twin Beacon)`,
          Math.min(w - 175, Math.max(8, cx + 16)),
          Math.max(18, cy - 12)
        );
      }
      if (hostAlt > -0.15) {
        const sx = hostAz * w;
        const sy = horizonY - hostAlt * (horizonY * 0.82);
        const discR = Math.max(18, Math.min(34, 24 / Math.sqrt(planet.semiMajorAU)));
        const glow = ctx.createRadialGradient(sx, sy, discR * 0.3, sx, sy, discR * 3.4);
        glow.addColorStop(0, "#fffef2");
        glow.addColorStop(0.32, hostStar.colorCss);
        glow.addColorStop(0.65, hostId === "A" ? "rgba(255,204,88,0.26)" : "rgba(255,128,44,0.26)");
        glow.addColorStop(1, "rgba(255,140,56,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, discR * 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff9de";
        ctx.beginPath();
        ctx.arc(sx, sy, discR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fffdf2";
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.fillText(
          `${hostStar.name} (Host Sun)`,
          Math.min(w - 165, Math.max(8, sx + discR + 8)),
          Math.max(18, sy - discR * 0.4)
        );
      }
      const groundGrad = ctx.createLinearGradient(0, horizonY - 18, 0, h);
      if (planet.planetType === "iceworld") {
        groundGrad.addColorStop(0, dayFactor > 0.2 ? "#4d7c99" : "#243a54");
        groundGrad.addColorStop(1, "#101c2e");
      } else if (planet.planetType === "superearth") {
        groundGrad.addColorStop(0, dayFactor > 0.2 ? "#4e6e58" : "#1f332c");
        groundGrad.addColorStop(1, "#101c1a");
      } else {
        groundGrad.addColorStop(0, dayFactor > 0.2 ? "#7a523c" : "#2e202c");
        groundGrad.addColorStop(1, "#16111c");
      }
      ctx.fillStyle = groundGrad;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, horizonY + 8);
      const peaks = planet.planetType === "iceworld" ? [0.1, 0.22, 0.36, 0.52, 0.67, 0.81, 0.93, 1] : [0.14, 0.28, 0.44, 0.6, 0.76, 0.89, 1];
      peaks.forEach((px, idx) => {
        const ridgeH = planet.planetType === "iceworld" ? idx % 2 === 0 ? -36 : -10 : idx % 2 === 0 ? -24 : -6;
        ctx.lineTo(px * w, horizonY + ridgeH);
      });
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = dayFactor > 0.2 ? hostStar.colorCss : compGlow > 0.1 ? compStar.colorCss : "rgba(130, 150, 210, 0.35)";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 8);
      peaks.forEach((px, idx) => {
        const ridgeH = planet.planetType === "iceworld" ? idx % 2 === 0 ? -36 : -10 : idx % 2 === 0 ? -24 : -6;
        ctx.lineTo(px * w, horizonY + ridgeH);
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
      const skyPhaseDesc = hostAlt > 0 && compAlt > 0 ? `Both ${hostStar.properName} and ${compStar.properName} are shining in the sky at once\u2014casting double shadows across the landscape!` : hostAlt <= 0 && compAlt > 0 ? `Your host sun has set, but ${compStar.name} shines like a dazzling golden-orange beacon (~${fullMoons}\xD7 brighter than Earth's full Moon)\u2014there is no true pitch-black night right now!` : hostAlt > 0 ? `${hostStar.name} dominates the daytime sky while ${compStar.name} is currently below the horizon.` : `Both bright stars are temporarily below the horizon, leaving deep space and faint crimson Proxima visible overhead.`;
      return {
        hostLabel: `${hostStar.name} \xB7 ${hostMag} mag`,
        companionLabel: `${compStar.name} \xB7 ${compMag} mag`,
        nightBrightnessLabel: `~${fullMoons}\xD7 Full Moon`,
        explainer: skyPhaseDesc
      };
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    mastery;
    titleOverlay;
    uiRoot;
    hudRank;
    hudXpFill;
    hudYear;
    hudMissionText;
    btnViewToggle;
    btnSpeedToggle;
    btnMute;
    flareAlert;
    glossaryPopup;
    popupTitle;
    popupBody;
    popupNote;
    dockContent;
    btnToggleDock;
    tabOrbit;
    tabFlyby;
    tabMastery;
    panelOrbit;
    panelFlyby;
    panelMastery;
    btnHostA;
    btnHostB;
    orbitStatusChip;
    sliderRadius;
    sliderEcc;
    valRadius;
    valEcc;
    planetBtns;
    btnRouteBinary;
    btnRouteGrand;
    toolBtns;
    flybyTelemetry;
    flareForecast;
    missionCardList;
    tutorialModal;
    tutTitle;
    tutSteps;
    tutBody;
    tutTip;
    btnTutPrev;
    btnTutNext;
    tutorialStepIndex = 0;
    skyModal;
    skyRenderer;
    skyTimeSlider;
    skyTimeVal;
    btnSkyPlay;
    skyHostStat;
    skyCompStat;
    skyNightStat;
    skyExplainer;
    skyModalTitle;
    skyPlaying = true;
    skyLocalHour = 13.8;
    skyRafId = 0;
    glossaryModal;
    glossaryList;
    dockCollapsed = false;
    popupTimer = null;
    constructor(scene, audio, initialMastery) {
      this.scene = scene;
      this.audio = audio;
      this.mastery = initialMastery;
      const $ = (id) => document.getElementById(id);
      this.titleOverlay = $("title-overlay");
      this.uiRoot = $("ui-root");
      this.hudRank = $("hud-rank");
      this.hudXpFill = $("hud-xp-fill");
      this.hudYear = $("hud-year");
      this.hudMissionText = $("hud-mission-text");
      this.btnViewToggle = $("btn-view-toggle");
      this.btnSpeedToggle = $("btn-speed-toggle");
      this.btnMute = $("btn-mute");
      this.flareAlert = $("flare-alert");
      this.glossaryPopup = $("glossary-popup");
      this.popupTitle = $("popup-term-title");
      this.popupBody = $("popup-term-body");
      this.popupNote = $("popup-term-note");
      this.dockContent = $("dock-content");
      this.btnToggleDock = $("btn-toggle-dock");
      this.tabOrbit = $("tab-orbit");
      this.tabFlyby = $("tab-flyby");
      this.tabMastery = $("tab-mastery");
      this.panelOrbit = $("panel-orbit");
      this.panelFlyby = $("panel-flyby");
      this.panelMastery = $("panel-mastery");
      this.btnHostA = $("btn-host-a");
      this.btnHostB = $("btn-host-b");
      this.orbitStatusChip = $("orbit-status-chip");
      this.sliderRadius = $("slider-radius");
      this.sliderEcc = $("slider-ecc");
      this.valRadius = $("val-radius");
      this.valEcc = $("val-ecc");
      this.planetBtns = {
        terrestrial: $("btn-planet-terrestrial"),
        superearth: $("btn-planet-superearth"),
        iceworld: $("btn-planet-iceworld")
      };
      this.btnRouteBinary = $("btn-route-binary");
      this.btnRouteGrand = $("btn-route-grand");
      this.toolBtns = {
        standard: $("btn-tool-standard"),
        slingshot: $("btn-tool-slingshot"),
        solarsail: $("btn-tool-solarsail")
      };
      this.flybyTelemetry = $("flyby-telemetry");
      this.flareForecast = $("flare-forecast");
      this.missionCardList = $("mission-card-list");
      this.tutorialModal = $("tutorial-card");
      this.tutTitle = $("tut-title");
      this.tutSteps = $("tut-steps");
      this.tutBody = $("tut-body");
      this.tutTip = $("tut-tip");
      this.btnTutPrev = $("btn-tut-prev");
      this.btnTutNext = $("btn-tut-next");
      this.skyModal = $("skyview-modal");
      this.skyRenderer = new SkyViewRenderer($("skyview-canvas"));
      this.skyTimeSlider = $("sky-time-slider");
      this.skyTimeVal = $("sky-time-val");
      this.btnSkyPlay = $("btn-sky-play");
      this.skyHostStat = $("sky-host-stat");
      this.skyCompStat = $("sky-comp-stat");
      this.skyNightStat = $("sky-night-stat");
      this.skyExplainer = $("sky-explainer");
      this.skyModalTitle = $("sky-modal-title");
      this.glossaryModal = $("glossary-modal");
      this.glossaryList = $("glossary-list");
      this.bindEvents();
      this.refreshUI();
    }
    bindEvents() {
      const $ = (id) => document.getElementById(id);
      $("btn-start-game")?.addEventListener("click", () => this.startGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.startGame();
      });
      this.btnViewToggle.addEventListener("click", () => {
        this.audio.play("click");
        const next = this.scene.viewScale === "binary" ? "system" : "binary";
        this.scene.setViewScale(next);
        this.refreshUI();
      });
      this.btnSpeedToggle.addEventListener("click", () => {
        this.audio.play("click");
        const speeds = [1, 3, 0];
        const idx = speeds.indexOf(this.scene.timeScale);
        this.scene.timeScale = speeds[(idx + 1) % speeds.length];
        this.refreshUI();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Audio";
        this.btnMute.classList.toggle("active", !muted);
      });
      $("btn-open-glossary")?.addEventListener("click", () => {
        this.audio.play("click");
        this.openGlossaryModal();
      });
      $("btn-close-glossary")?.addEventListener("click", () => {
        this.audio.play("click");
        this.glossaryModal.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
      });
      $("btn-open-tutorial")?.addEventListener("click", () => {
        this.audio.play("click");
        this.openTutorial(0);
      });
      $("btn-tut-skip")?.addEventListener("click", () => this.closeTutorial());
      this.btnTutPrev.addEventListener("click", () => {
        this.audio.play("click");
        if (this.tutorialStepIndex > 0) this.openTutorial(this.tutorialStepIndex - 1);
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.play("click");
        if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
          this.openTutorial(this.tutorialStepIndex + 1);
        } else {
          this.closeTutorial();
        }
      });
      $("btn-dismiss-popup")?.addEventListener("click", () => {
        this.audio.play("click");
        this.glossaryPopup.classList.add("hidden");
      });
      this.tabOrbit.addEventListener("click", () => this.setTab("orbit"));
      this.tabFlyby.addEventListener("click", () => this.setTab("flyby"));
      this.tabMastery.addEventListener("click", () => this.setTab("mastery"));
      this.btnToggleDock.addEventListener("click", () => {
        this.audio.play("click");
        this.dockCollapsed = !this.dockCollapsed;
        this.dockContent.classList.toggle("hidden", this.dockCollapsed);
        this.btnToggleDock.textContent = this.dockCollapsed ? "Show" : "Hide";
      });
      this.btnHostA.addEventListener("click", () => {
        this.audio.play("click");
        this.scene.draftHost = "A";
        this.scene.draftRadiusAU = 1.25;
        this.refreshUI();
      });
      this.btnHostB.addEventListener("click", () => {
        this.audio.play("click");
        this.scene.draftHost = "B";
        this.scene.draftRadiusAU = 0.8;
        this.refreshUI();
      });
      ["terrestrial", "superearth", "iceworld"].forEach((pt) => {
        this.planetBtns[pt].addEventListener("click", () => {
          if (this.mastery.xp < PLANET_TYPES[pt].unlockXP) {
            this.audio.play("warn");
            return;
          }
          this.audio.play("click");
          this.scene.draftPlanetType = pt;
          this.refreshUI();
        });
      });
      this.sliderRadius.addEventListener("input", () => {
        this.scene.draftRadiusAU = parseFloat(this.sliderRadius.value);
        this.refreshUI();
      });
      this.sliderEcc.addEventListener("input", () => {
        this.scene.draftEccentricity = parseFloat(this.sliderEcc.value);
        this.refreshUI();
      });
      $("btn-deploy-planet")?.addEventListener("click", () => {
        this.scene.deployDraftPlanet();
        this.refreshUI();
      });
      $("btn-open-skyview")?.addEventListener("click", () => this.openSkyView());
      $("btn-quick-skyview")?.addEventListener("click", () => this.openSkyView());
      $("btn-close-skyview")?.addEventListener("click", () => this.closeSkyView());
      this.skyTimeSlider.addEventListener("input", () => {
        this.skyLocalHour = parseFloat(this.skyTimeSlider.value);
        this.skyPlaying = false;
        this.btnSkyPlay.textContent = "Play Day Cycle";
        this.btnSkyPlay.classList.remove("active");
        this.renderSkyFrame();
      });
      this.btnSkyPlay.addEventListener("click", () => {
        this.audio.play("click");
        this.skyPlaying = !this.skyPlaying;
        this.btnSkyPlay.textContent = this.skyPlaying ? "Pause Day Cycle" : "Play Day Cycle";
        this.btnSkyPlay.classList.toggle("active", this.skyPlaying);
      });
      this.btnRouteBinary.addEventListener("click", () => {
        this.audio.play("click");
        this.scene.draftRoute = "binary";
        this.refreshUI();
      });
      this.btnRouteGrand.addEventListener("click", () => {
        this.audio.play("click");
        this.scene.draftRoute = "grand";
        this.scene.setViewScale("system");
        this.refreshUI();
      });
      ["standard", "slingshot", "solarsail"].forEach((tool) => {
        this.toolBtns[tool].addEventListener("click", () => {
          if (this.mastery.xp < ORBIT_TOOLS[tool].unlockXP) {
            this.audio.play("warn");
            return;
          }
          this.audio.play("click");
          this.scene.draftTool = tool;
          this.refreshUI();
        });
      });
      $("btn-launch-probe")?.addEventListener("click", () => {
        this.scene.launchProbe();
        this.refreshUI();
      });
      const triggerShield = () => {
        this.scene.activatePulseShield();
        this.refreshUI();
      };
      $("btn-shield-probe")?.addEventListener("click", triggerShield);
      $("btn-pulse-shield")?.addEventListener("click", triggerShield);
    }
    startGame() {
      if (this.scene.isPlaying) return;
      this.audio.unlockAndStartBgm();
      this.audio.play("chime");
      this.scene.isPlaying = true;
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      if (!this.mastery.tutorialDone) {
        this.openTutorial(0);
      } else {
        this.triggerGlossary("barycenter");
      }
      this.refreshUI();
    }
    setTab(tab) {
      this.audio.play("click");
      this.scene.activeTab = tab;
      this.dockCollapsed = false;
      this.dockContent.classList.remove("hidden");
      this.btnToggleDock.textContent = "Hide";
      this.tabOrbit.classList.toggle("active", tab === "orbit");
      this.tabFlyby.classList.toggle("active", tab === "flyby");
      this.tabMastery.classList.toggle("active", tab === "mastery");
      this.panelOrbit.classList.toggle("hidden", tab !== "orbit");
      this.panelFlyby.classList.toggle("hidden", tab !== "flyby");
      this.panelMastery.classList.toggle("hidden", tab !== "mastery");
      if (tab === "flyby") {
        this.triggerGlossary("delta_v");
      }
      this.refreshUI();
    }
    openTutorial(step) {
      this.tutorialStepIndex = step;
      const item = TUTORIAL_STEPS[step];
      this.tutTitle.textContent = item.title;
      this.tutBody.textContent = item.body;
      this.tutTip.textContent = item.tip;
      this.tutSteps.innerHTML = TUTORIAL_STEPS.map(
        (_, i) => `<div class="step-pill ${i < step ? "done" : i === step ? "current" : ""}"></div>`
      ).join("");
      this.btnTutPrev.disabled = step === 0;
      this.btnTutNext.textContent = step === TUTORIAL_STEPS.length - 1 ? "Start Exploring!" : "Next Step";
      this.glossaryPopup.classList.add("hidden");
      if (window.innerHeight < 540) {
        this.dockCollapsed = true;
        this.dockContent.classList.add("hidden");
        this.btnToggleDock.textContent = "Show";
      }
      this.tutorialModal.classList.remove("hidden");
    }
    closeTutorial() {
      this.audio.play("click");
      this.tutorialModal.classList.add("hidden");
      if (this.dockCollapsed) {
        this.dockCollapsed = false;
        this.dockContent.classList.remove("hidden");
        this.btnToggleDock.textContent = "Hide";
      }
      if (!this.mastery.tutorialDone) {
        this.mastery.tutorialDone = true;
        void saveMasteryData(this.mastery);
        this.triggerGlossary("barycenter");
      }
    }
    triggerGlossary(key, force = false) {
      if (!force && this.mastery.discoveredTerms.includes(key)) return;
      if (!this.mastery.discoveredTerms.includes(key)) {
        this.mastery.discoveredTerms.push(key);
        void saveMasteryData(this.mastery);
      }
      if (!this.tutorialModal.classList.contains("hidden")) return;
      const term = GLOSSARY[key];
      this.popupTitle.textContent = term.title;
      this.popupBody.textContent = term.plainDefinition;
      this.popupNote.textContent = `Real-World Connection: ${term.realWorldNote}`;
      this.glossaryPopup.classList.remove("hidden");
      this.audio.play("chime", 0.55);
      if (this.popupTimer !== null) window.clearTimeout(this.popupTimer);
      this.popupTimer = window.setTimeout(() => {
        this.glossaryPopup.classList.add("hidden");
      }, 10500);
    }
    openGlossaryModal() {
      const keys = Object.keys(GLOSSARY);
      this.glossaryList.innerHTML = keys.map((k) => {
        const t = GLOSSARY[k];
        return `<div class="glossary-item">
          <h4>${t.title}</h4>
          <p>${t.plainDefinition}</p>
          <small>Real-World Science: ${t.realWorldNote}</small>
        </div>`;
      }).join("");
      this.uiRoot.classList.add("hidden");
      this.glossaryModal.classList.remove("hidden");
    }
    openSkyView() {
      this.audio.play("chime");
      this.triggerGlossary("twin_beacons");
      this.mastery.skyViewsOpenedCount += 1;
      this.completeMission("open_sky_view");
      this.uiRoot.classList.add("hidden");
      this.skyModal.classList.remove("hidden");
      this.renderSkyFrame();
      this.startSkyLoop();
    }
    closeSkyView() {
      this.audio.play("click");
      this.skyModal.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      if (this.skyRafId) {
        cancelAnimationFrame(this.skyRafId);
        this.skyRafId = 0;
      }
    }
    startSkyLoop() {
      if (this.skyRafId) cancelAnimationFrame(this.skyRafId);
      const tick = () => {
        if (this.skyModal.classList.contains("hidden")) return;
        if (this.skyPlaying) {
          this.skyLocalHour = (this.skyLocalHour + 0.045) % 24;
          this.skyTimeSlider.value = this.skyLocalHour.toFixed(1);
        }
        this.renderSkyFrame();
        this.skyRafId = requestAnimationFrame(tick);
      };
      this.skyRafId = requestAnimationFrame(tick);
    }
    renderSkyFrame() {
      const targetPlanet = this.scene.planets[this.scene.planets.length - 1] ?? {
        id: "preview",
        name: `Preview World (${this.scene.draftHost === "A" ? "Rigil Kentaurus" : "Toliman"})`,
        host: this.scene.draftHost,
        planetType: this.scene.draftPlanetType,
        semiMajorAU: this.scene.draftRadiusAU,
        eccentricity: this.scene.draftEccentricity,
        angleRad: 0,
        stability: this.scene.getDraftStability(),
        angularSpeed: 1
      };
      this.skyModalTitle.textContent = `Twin-Beacon Sky \xB7 ${targetPlanet.name}`;
      const hrs = Math.floor(this.skyLocalHour);
      const mins = Math.floor((this.skyLocalHour - hrs) * 60);
      this.skyTimeVal.textContent = `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")} Local`;
      const stats = this.skyRenderer.render(
        targetPlanet,
        this.skyLocalHour,
        this.scene.binaryPhaseRad
      );
      this.skyHostStat.textContent = stats.hostLabel;
      this.skyCompStat.textContent = stats.companionLabel;
      this.skyNightStat.textContent = stats.nightBrightnessLabel;
      this.skyExplainer.textContent = stats.explainer;
    }
    addXp(amount) {
      const prevRank = getMasteryRank(this.mastery.xp).rank;
      this.mastery.xp += amount;
      const newRank = getMasteryRank(this.mastery.xp).rank;
      if (newRank !== prevRank) {
        this.audio.play("mastery");
      }
      void saveMasteryData(this.mastery);
      this.refreshUI();
    }
    completeMission(id) {
      if (this.mastery.completedMissions.includes(id)) return;
      const def = MISSIONS.find((m) => m.id === id);
      if (!def) return;
      this.mastery.completedMissions.push(id);
      this.addXp(def.xpReward);
      this.audio.play("mastery");
    }
    handlePlanetDeployed(pl) {
      this.mastery.planetsPlottedCount += 1;
      this.addXp(pl.stability === "habitable" ? 35 : 20);
      if (pl.host === "A" && pl.stability === "habitable") {
        this.completeMission("plot_cen_a");
      }
      if (pl.host === "B") {
        this.completeMission("plot_cen_b");
      }
      this.refreshUI();
    }
    handleProbeCompleted(route) {
      this.mastery.flybysCompletedCount += 1;
      this.addXp(route === "grand" ? 50 : 30);
      if (route === "binary") this.completeMission("flyby_binary");
      if (route === "grand") this.completeMission("flyby_grand");
      this.refreshUI();
    }
    handleFlareShielded() {
      this.mastery.flaresShieldedCount += 1;
      this.addXp(30);
      this.completeMission("survive_flare");
      this.refreshUI();
    }
    refreshUI() {
      const { rank, pct } = getMasteryRank(this.mastery.xp);
      this.hudRank.textContent = `${rank} \xB7 ${this.mastery.xp} XP`;
      this.hudXpFill.style.width = `${Math.min(100, Math.round(pct))}%`;
      this.hudYear.textContent = `Yr ${this.scene.year.toFixed(1)}`;
      this.btnViewToggle.textContent = this.scene.viewScale === "binary" ? "Full System" : "Inner Binary";
      this.btnViewToggle.classList.toggle("active", this.scene.viewScale === "system");
      this.btnSpeedToggle.textContent = this.scene.timeScale === 0 ? "Paused" : `${this.scene.timeScale}\xD7`;
      const nextMission = MISSIONS.find((m) => !this.mastery.completedMissions.includes(m.id));
      this.hudMissionText.innerHTML = nextMission ? `<strong>Goal:</strong> ${nextMission.description}` : `<strong>All Missions Complete!</strong> You mastered Alpha Centauri!`;
      const hasActiveFlare = this.scene.flares.length > 0 || this.scene.flareWarningTimer > 0;
      this.flareAlert.classList.toggle("hidden", !hasActiveFlare);
      this.btnHostA.classList.toggle("active", this.scene.draftHost === "A");
      this.btnHostB.classList.toggle("active", this.scene.draftHost === "B");
      this.sliderRadius.value = this.scene.draftRadiusAU.toFixed(2);
      this.sliderEcc.value = this.scene.draftEccentricity.toFixed(2);
      this.valRadius.textContent = `${this.scene.draftRadiusAU.toFixed(2)} AU`;
      this.valEcc.textContent = this.scene.draftEccentricity.toFixed(2);
      const stab = this.scene.getDraftStability();
      this.orbitStatusChip.className = `status-chip ${stab === "habitable" ? "status-stable" : stab === "safe" ? "status-warn" : "status-danger"}`;
      this.orbitStatusChip.textContent = stab === "habitable" ? "Habitable S-Type" : stab === "safe" ? "Safe S-Type Orbit" : "Unstable! Too Close to Partner";
      ["terrestrial", "superearth", "iceworld"].forEach((pt) => {
        const spec = PLANET_TYPES[pt];
        const unlocked = this.mastery.xp >= spec.unlockXP;
        const btn = this.planetBtns[pt];
        btn.classList.toggle("locked", !unlocked);
        btn.classList.toggle("active", unlocked && this.scene.draftPlanetType === pt);
        btn.textContent = unlocked ? spec.label : `${spec.label} (${spec.unlockXP} XP)`;
      });
      this.btnRouteBinary.classList.toggle("active", this.scene.draftRoute === "binary");
      this.btnRouteGrand.classList.toggle("active", this.scene.draftRoute === "grand");
      ["standard", "slingshot", "solarsail"].forEach((t) => {
        const spec = ORBIT_TOOLS[t];
        const unlocked = this.mastery.xp >= spec.unlockXP;
        const btn = this.toolBtns[t];
        btn.classList.toggle("locked", !unlocked);
        btn.classList.toggle("active", unlocked && this.scene.draftTool === t);
        btn.textContent = unlocked ? spec.label : `${spec.label} (${spec.unlockXP} XP)`;
      });
      const activeTool = ORBIT_TOOLS[this.scene.draftTool];
      this.flybyTelemetry.textContent = `Speed: ${activeTool.speedC}c \xB7 \u0394v: ${activeTool.deltaV} km/s`;
      this.flareForecast.className = `status-chip ${hasActiveFlare ? "status-danger" : "status-stable"}`;
      this.flareForecast.textContent = hasActiveFlare ? "Proxima Flare: ACTIVE!" : "Proxima Flare: Calm";
      this.missionCardList.innerHTML = MISSIONS.map((m) => {
        const done = this.mastery.completedMissions.includes(m.id);
        return `<div class="mission-item ${done ? "done" : ""}">
        <div>
          <strong>${done ? "\u2713 " : ""}${m.title}</strong><br />
          <span style="color:#c7c1d6;font-size:12px;">${m.description}</span>
        </div>
        <span style="color:${done ? "#44e5a0" : "#ffca57"};font-weight:700;white-space:nowrap;">+${m.xpReward} XP</span>
      </div>`;
      }).join("");
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new OrreryAudio();
    void audio.init();
    const savedMastery = await loadMasteryData();
    const orreryScene = new OrreryScene();
    const hud = new HudController(orreryScene, audio, savedMastery);
    orreryScene.bindCallbacks({
      onTelemetryTick: () => hud.refreshUI(),
      onGlossaryTrigger: (key) => hud.triggerGlossary(key),
      onPlanetDeployed: (pl) => hud.handlePlanetDeployed(pl),
      onProbeStarVisited: (_probe, _star) => hud.addXp(15),
      onProbeCompleted: (probe) => hud.handleProbeCompleted(probe.route),
      onFlareTriggered: () => hud.refreshUI(),
      onFlareShielded: () => hud.handleFlareShielded(),
      onFlareHitProbe: () => hud.refreshUI(),
      onPlaySfx: (name) => audio.play(name)
    });
    attachAutoSave(() => hud.mastery);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0b0e1f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          g.canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [orreryScene]
    });
    const handle = {
      get state() {
        const { rank } = getMasteryRank(hud.mastery.xp);
        const screen = orreryScene.isPlaying ? "playing" : "title";
        return {
          screen,
          score: hud.mastery.xp,
          lives: 3,
          xp: hud.mastery.xp,
          rank,
          year: Number(orreryScene.year.toFixed(2)),
          viewScale: orreryScene.viewScale,
          timeScale: orreryScene.timeScale,
          planetsCount: orreryScene.planets.length,
          activeProbes: orreryScene.probes.filter((p) => !p.completed).length,
          activeFlares: orreryScene.flares.length,
          completedMissions: [...hud.mastery.completedMissions],
          player: {
            hostStar: orreryScene.draftHost,
            radiusAU: orreryScene.draftRadiusAU,
            eccentricity: orreryScene.draftEccentricity,
            stability: orreryScene.getDraftStability(),
            selectedTool: orreryScene.draftTool
          }
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          orreryScene.stepSim(step);
        }
        hud.refreshUI();
      },
      pause() {
        orreryScene.paused = true;
      },
      resume() {
        orreryScene.paused = false;
      },
      startGame() {
        hud.startGame();
      },
      deployDraftPlanet() {
        return orreryScene.deployDraftPlanet() !== null;
      },
      launchCurrentProbe() {
        orreryScene.launchProbe();
        return true;
      },
      openSkyView() {
        hud.openSkyView();
      },
      triggerFlare() {
        orreryScene.triggerSolarFlare("P");
      }
    };
    window.game = handle;
    void game;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWdtMzczdC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hc3Ryb25vbXlEYXRhLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9PcnJlcnlTY2VuZS50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvc2t5Vmlldy50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnZXRNYXN0ZXJ5UmFuayB9IGZyb20gJy4vYXN0cm9ub215RGF0YSc7XG5pbXBvcnQgeyBPcnJlcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgT3JyZXJ5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PcnJlcnlTY2VuZSc7XG5pbXBvcnQgeyBhdHRhY2hBdXRvU2F2ZSwgbG9hZE1hc3RlcnlEYXRhIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250IGlmIGZvbnQgbG9hZCBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IE9ycmVyeUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuICBjb25zdCBzYXZlZE1hc3RlcnkgPSBhd2FpdCBsb2FkTWFzdGVyeURhdGEoKTtcblxuICBjb25zdCBvcnJlcnlTY2VuZSA9IG5ldyBPcnJlcnlTY2VuZSgpO1xuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihvcnJlcnlTY2VuZSwgYXVkaW8sIHNhdmVkTWFzdGVyeSk7XG5cbiAgb3JyZXJ5U2NlbmUuYmluZENhbGxiYWNrcyh7XG4gICAgb25UZWxlbWV0cnlUaWNrOiAoKSA9PiBodWQucmVmcmVzaFVJKCksXG4gICAgb25HbG9zc2FyeVRyaWdnZXI6IChrZXkpID0+IGh1ZC50cmlnZ2VyR2xvc3Nhcnkoa2V5KSxcbiAgICBvblBsYW5ldERlcGxveWVkOiAocGwpID0+IGh1ZC5oYW5kbGVQbGFuZXREZXBsb3llZChwbCksXG4gICAgb25Qcm9iZVN0YXJWaXNpdGVkOiAoX3Byb2JlLCBfc3RhcikgPT4gaHVkLmFkZFhwKDE1KSxcbiAgICBvblByb2JlQ29tcGxldGVkOiAocHJvYmUpID0+IGh1ZC5oYW5kbGVQcm9iZUNvbXBsZXRlZChwcm9iZS5yb3V0ZSksXG4gICAgb25GbGFyZVRyaWdnZXJlZDogKCkgPT4gaHVkLnJlZnJlc2hVSSgpLFxuICAgIG9uRmxhcmVTaGllbGRlZDogKCkgPT4gaHVkLmhhbmRsZUZsYXJlU2hpZWxkZWQoKSxcbiAgICBvbkZsYXJlSGl0UHJvYmU6ICgpID0+IGh1ZC5yZWZyZXNoVUkoKSxcbiAgICBvblBsYXlTZng6IChuYW1lKSA9PiBhdWRpby5wbGF5KG5hbWUpLFxuICB9KTtcblxuICBhdHRhY2hBdXRvU2F2ZSgoKSA9PiBodWQubWFzdGVyeSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjBlMWYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnKTtcbiAgICAgICAgZy5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtvcnJlcnlTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCB7IHJhbmsgfSA9IGdldE1hc3RlcnlSYW5rKGh1ZC5tYXN0ZXJ5LnhwKTtcbiAgICAgIGNvbnN0IHNjcmVlbjogJ3BsYXlpbmcnIHwgJ3RpdGxlJyA9IG9ycmVyeVNjZW5lLmlzUGxheWluZyA/ICdwbGF5aW5nJyA6ICd0aXRsZSc7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW4sXG4gICAgICAgIHNjb3JlOiBodWQubWFzdGVyeS54cCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHhwOiBodWQubWFzdGVyeS54cCxcbiAgICAgICAgcmFuayxcbiAgICAgICAgeWVhcjogTnVtYmVyKG9ycmVyeVNjZW5lLnllYXIudG9GaXhlZCgyKSksXG4gICAgICAgIHZpZXdTY2FsZTogb3JyZXJ5U2NlbmUudmlld1NjYWxlLFxuICAgICAgICB0aW1lU2NhbGU6IG9ycmVyeVNjZW5lLnRpbWVTY2FsZSxcbiAgICAgICAgcGxhbmV0c0NvdW50OiBvcnJlcnlTY2VuZS5wbGFuZXRzLmxlbmd0aCxcbiAgICAgICAgYWN0aXZlUHJvYmVzOiBvcnJlcnlTY2VuZS5wcm9iZXMuZmlsdGVyKChwKSA9PiAhcC5jb21wbGV0ZWQpLmxlbmd0aCxcbiAgICAgICAgYWN0aXZlRmxhcmVzOiBvcnJlcnlTY2VuZS5mbGFyZXMubGVuZ3RoLFxuICAgICAgICBjb21wbGV0ZWRNaXNzaW9uczogWy4uLmh1ZC5tYXN0ZXJ5LmNvbXBsZXRlZE1pc3Npb25zXSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgaG9zdFN0YXI6IG9ycmVyeVNjZW5lLmRyYWZ0SG9zdCxcbiAgICAgICAgICByYWRpdXNBVTogb3JyZXJ5U2NlbmUuZHJhZnRSYWRpdXNBVSxcbiAgICAgICAgICBlY2NlbnRyaWNpdHk6IG9ycmVyeVNjZW5lLmRyYWZ0RWNjZW50cmljaXR5LFxuICAgICAgICAgIHN0YWJpbGl0eTogb3JyZXJ5U2NlbmUuZ2V0RHJhZnRTdGFiaWxpdHkoKSxcbiAgICAgICAgICBzZWxlY3RlZFRvb2w6IG9ycmVyeVNjZW5lLmRyYWZ0VG9vbCxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgb3JyZXJ5U2NlbmUuc3RlcFNpbShzdGVwKTtcbiAgICAgIH1cbiAgICAgIGh1ZC5yZWZyZXNoVUkoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgb3JyZXJ5U2NlbmUucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIG9ycmVyeVNjZW5lLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgaHVkLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgZGVwbG95RHJhZnRQbGFuZXQoKSB7XG4gICAgICByZXR1cm4gb3JyZXJ5U2NlbmUuZGVwbG95RHJhZnRQbGFuZXQoKSAhPT0gbnVsbDtcbiAgICB9LFxuICAgIGxhdW5jaEN1cnJlbnRQcm9iZSgpIHtcbiAgICAgIG9ycmVyeVNjZW5lLmxhdW5jaFByb2JlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9LFxuICAgIG9wZW5Ta3lWaWV3KCkge1xuICAgICAgaHVkLm9wZW5Ta3lWaWV3KCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyRmxhcmUoKSB7XG4gICAgICBvcnJlcnlTY2VuZS50cmlnZ2VyU29sYXJGbGFyZSgnUCcpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgLy8gS2VlcCBQaGFzZXIgYWxpdmUgYWNyb3NzIHJlc2l6ZSB3aXRob3V0IGVhcmx5IHJlZnJlc2ggY2FsbHNcbiAgdm9pZCBnYW1lO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQge1xuICBHbG9zc2FyeUtleSxcbiAgR2xvc3NhcnlUZXJtLFxuICBNaXNzaW9uRGVmLFxuICBQbGFuZXRUeXBlSWQsXG4gIFN0YWJpbGl0eVpvbmUsXG4gIFN0YXJJZCxcbiAgU3RhclNwZWMsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEFSUzogUmVjb3JkPFN0YXJJZCwgU3RhclNwZWM+ID0ge1xuICBBOiB7XG4gICAgaWQ6ICdBJyxcbiAgICBuYW1lOiAnQWxwaGEgQ2VudGF1cmkgQScsXG4gICAgcHJvcGVyTmFtZTogJ1JpZ2lsIEtlbnRhdXJ1cycsXG4gICAgc3BlY3RyYWxUeXBlOiAnRzJWIFllbGxvdy1Hb2xkJyxcbiAgICBtYXNzU29sYXI6IDEuMSxcbiAgICBsdW1pbm9zaXR5U29sYXI6IDEuNTIsXG4gICAgdGVtcEs6IDU3OTAsXG4gICAgY29sb3JIZXg6IDB4ZmZkNTY0LFxuICAgIGNvbG9yQ3NzOiAnI2ZmZDU2NCcsXG4gICAgaGFiaXRhYmxlSW5uZXJBVTogMS4wLFxuICAgIGhhYml0YWJsZU91dGVyQVU6IDEuNyxcbiAgICBzdGFiaWxpdHlMaW1pdEFVOiAyLjc1LFxuICAgIHN1bW1hcnk6ICdBIGJyaWdodCBzdW4tbGlrZSBnb2xkZW4gc3Rhciwgc2xpZ2h0bHkgbGFyZ2VyIGFuZCB3YXJtZXIgdGhhbiBvdXIgb3duIFN1bi4nLFxuICB9LFxuICBCOiB7XG4gICAgaWQ6ICdCJyxcbiAgICBuYW1lOiAnQWxwaGEgQ2VudGF1cmkgQicsXG4gICAgcHJvcGVyTmFtZTogJ1RvbGltYW4nLFxuICAgIHNwZWN0cmFsVHlwZTogJ0sxViBPcmFuZ2UtQW1iZXInLFxuICAgIG1hc3NTb2xhcjogMC45MSxcbiAgICBsdW1pbm9zaXR5U29sYXI6IDAuNSxcbiAgICB0ZW1wSzogNTI2MCxcbiAgICBjb2xvckhleDogMHhmZjhkM2IsXG4gICAgY29sb3JDc3M6ICcjZmY4ZDNiJyxcbiAgICBoYWJpdGFibGVJbm5lckFVOiAwLjU1LFxuICAgIGhhYml0YWJsZU91dGVyQVU6IDEuMDUsXG4gICAgc3RhYmlsaXR5TGltaXRBVTogMi40NSxcbiAgICBzdW1tYXJ5OiAnQSB3YXJtIG9yYW5nZS1hbWJlciBzdGFyIG9yYml0aW5nIEFscGhhIENlbnRhdXJpIEEgZXZlcnkgNzkuOSBFYXJ0aCB5ZWFycy4nLFxuICB9LFxuICBQOiB7XG4gICAgaWQ6ICdQJyxcbiAgICBuYW1lOiAnUHJveGltYSBDZW50YXVyaScsXG4gICAgcHJvcGVyTmFtZTogJ1Byb3hpbWEnLFxuICAgIHNwZWN0cmFsVHlwZTogJ001LjVWIENyaW1zb24gUmVkIER3YXJmJyxcbiAgICBtYXNzU29sYXI6IDAuMTIsXG4gICAgbHVtaW5vc2l0eVNvbGFyOiAwLjAwMTcsXG4gICAgdGVtcEs6IDMwNDIsXG4gICAgY29sb3JIZXg6IDB4ZmYzYjVjLFxuICAgIGNvbG9yQ3NzOiAnI2ZmM2I1YycsXG4gICAgaGFiaXRhYmxlSW5uZXJBVTogMC4wNCxcbiAgICBoYWJpdGFibGVPdXRlckFVOiAwLjA4LFxuICAgIHN0YWJpbGl0eUxpbWl0QVU6IDAuNCxcbiAgICBzdW1tYXJ5OiAnVGhlIGNsb3Nlc3Qgc3RhciB0byBFYXJ0aCEgQSBkaW0gcmVkIGR3YXJmIGNpcmNsaW5nIEEgJiBCIG9uIGEgNTUwLDAwMC15ZWFyIGxvb3Agd2l0aCBmaWVyeSBzb2xhciBmbGFyZXMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBQTEFORVRfVFlQRVM6IFJlY29yZDxcbiAgUGxhbmV0VHlwZUlkLFxuICB7IGlkOiBQbGFuZXRUeXBlSWQ7IGxhYmVsOiBzdHJpbmc7IGZyYW1lSW5kZXg6IG51bWJlcjsgdW5sb2NrWFA6IG51bWJlcjsgZGVzYzogc3RyaW5nIH1cbj4gPSB7XG4gIHRlcnJlc3RyaWFsOiB7XG4gICAgaWQ6ICd0ZXJyZXN0cmlhbCcsXG4gICAgbGFiZWw6ICdSb2NreSBXb3JsZCcsXG4gICAgZnJhbWVJbmRleDogMCxcbiAgICB1bmxvY2tYUDogMCxcbiAgICBkZXNjOiAnRWFydGgtc2l6ZWQgcm9ja3kgcGxhbmV0IHdpdGggZ29sZGVuIGNvbnRpbmVudHMgYW5kIGxpcXVpZCBvY2VhbnMuJyxcbiAgfSxcbiAgc3VwZXJlYXJ0aDoge1xuICAgIGlkOiAnc3VwZXJlYXJ0aCcsXG4gICAgbGFiZWw6ICdTdXBlci1FYXJ0aCcsXG4gICAgZnJhbWVJbmRleDogMSxcbiAgICB1bmxvY2tYUDogMTIwLFxuICAgIGRlc2M6ICdEZW5zZSB3b3JsZCB3aXRoIHRoaWNrIGFtYmVyIGNsb3VkcyBhbmQgc3Ryb25nIGdyYXZpdHkgdGhhdCBob2xkcyBpdHMgYXRtb3NwaGVyZS4nLFxuICB9LFxuICBpY2V3b3JsZDoge1xuICAgIGlkOiAnaWNld29ybGQnLFxuICAgIGxhYmVsOiAnSWNlIFdvcmxkJyxcbiAgICBmcmFtZUluZGV4OiAyLFxuICAgIHVubG9ja1hQOiAyNjAsXG4gICAgZGVzYzogJ0Zyb3plbiBjcnlzdGFsbGluZSBvdXRlciBwbGFuZXQgaWRlYWwgZm9yIHN0dWR5aW5nIHdpZGUgUy10eXBlIG9yYml0cy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE9SQklUX1RPT0xTOiBSZWNvcmQ8XG4gIFRvb2xJZCxcbiAge1xuICAgIGlkOiBUb29sSWQ7XG4gICAgbGFiZWw6IHN0cmluZztcbiAgICB1bmxvY2tYUDogbnVtYmVyO1xuICAgIHNwZWVkQzogbnVtYmVyO1xuICAgIGRlbHRhVjogbnVtYmVyO1xuICAgIGZsYXJlUmVzaXN0OiBudW1iZXI7XG4gICAgZGVzYzogc3RyaW5nO1xuICB9XG4+ID0ge1xuICBzdGFuZGFyZDoge1xuICAgIGlkOiAnc3RhbmRhcmQnLFxuICAgIGxhYmVsOiAnU3RhbmRhcmQgRHJpdmUnLFxuICAgIHVubG9ja1hQOiAwLFxuICAgIHNwZWVkQzogMC4xMixcbiAgICBkZWx0YVY6IDQyLFxuICAgIGZsYXJlUmVzaXN0OiAwLFxuICAgIGRlc2M6ICdSZWxpYWJsZSBmdXNpb24gcmVjb24gdGhydXN0ZXIgZm9yIHNob3J0IGJpbmFyeSBob3BzLicsXG4gIH0sXG4gIHNsaW5nc2hvdDoge1xuICAgIGlkOiAnc2xpbmdzaG90JyxcbiAgICBsYWJlbDogJ0dyYXZpdHkgU2xpbmdzaG90JyxcbiAgICB1bmxvY2tYUDogMTUwLFxuICAgIHNwZWVkQzogMC4yLFxuICAgIGRlbHRhVjogMjgsXG4gICAgZmxhcmVSZXNpc3Q6IDAuMzUsXG4gICAgZGVzYzogJ1N0ZWFscyBvcmJpdGFsIG1vbWVudHVtIGZyb20gQWxwaGEgQ2VuIEEgJiBCIHRvIHNhdmUgZnVlbCAoXHUwMzk0dikgYW5kIGJvb3N0IHNwZWVkLicsXG4gIH0sXG4gIHNvbGFyc2FpbDoge1xuICAgIGlkOiAnc29sYXJzYWlsJyxcbiAgICBsYWJlbDogJ1NvbGFyIFNhaWwnLFxuICAgIHVubG9ja1hQOiAzMDAsXG4gICAgc3BlZWRDOiAwLjI4LFxuICAgIGRlbHRhVjogMTQsXG4gICAgZmxhcmVSZXNpc3Q6IDAuODUsXG4gICAgZGVzYzogJ1VsdHJhLXRoaW4gcmVmbGVjdGl2ZSBnb2xkIHNhaWwgcHVzaGVkIGJ5IHN0YXJsaWdodCB3aXRoIGJ1aWx0LWluIGZsYXJlIGRlZmxlY3Rpb24uJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogUmVjb3JkPEdsb3NzYXJ5S2V5LCBHbG9zc2FyeVRlcm0+ID0ge1xuICBiYXJ5Y2VudGVyOiB7XG4gICAga2V5OiAnYmFyeWNlbnRlcicsXG4gICAgdGl0bGU6ICdCYXJ5Y2VudGVyIChTaGFyZWQgQmFsYW5jZSBQb2ludCknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdJbnN0ZWFkIG9mIG9uZSBzdGFyIHNpdHRpbmcgc3RpbGwsIEFscGhhIENlbnRhdXJpIEEgYW5kIEIgYm90aCBkYW5jZSBhcm91bmQgYW4gaW52aXNpYmxlIGNlbnRlciBvZiBtYXNzIGNhbGxlZCB0aGUgYmFyeWNlbnRlclx1MjAxNGp1c3QgbGlrZSB0d28gc2thdGVycyBob2xkaW5nIGhhbmRzIGFuZCBzcGlubmluZy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnQmVjYXVzZSBDZW4gQSBpcyBzbGlnaHRseSBoZWF2aWVyICgxLjEgU3VucykgdGhhbiBDZW4gQiAoMC45MSBTdW5zKSwgdGhlIGJhcnljZW50ZXIgc2l0cyBzbGlnaHRseSBjbG9zZXIgdG8gQS4nLFxuICB9LFxuICBzX3R5cGVfb3JiaXQ6IHtcbiAgICBrZXk6ICdzX3R5cGVfb3JiaXQnLFxuICAgIHRpdGxlOiAnUy1UeXBlIFBsYW5ldGFyeSBPcmJpdCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0FuIFwiUy1UeXBlXCIgKFNhdGVsbGl0ZS10eXBlKSBvcmJpdCBtZWFucyBhIHBsYW5ldCBsb29wcyB0aWdodGx5IGFyb3VuZCBqdXN0IE9ORSBzdGFyIGluIGEgYmluYXJ5IHBhaXIsIHdoaWxlIHRoZSBzZWNvbmQgc3RhciBzaGluZXMgZmFydGhlciBhd2F5IGxpa2UgYSBzdXBlci1icmlnaHQgYmVhY29uLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdBc3Ryb25vbWVycyB1c2UgUy10eXBlIG1vZGVscyB0byBzZWFyY2ggZm9yIEVhcnRoLWxpa2Ugd29ybGRzIGFyb3VuZCBBbHBoYSBDZW50YXVyaSBBIGFuZCBCLicsXG4gIH0sXG4gIGhhYml0YWJsZV96b25lOiB7XG4gICAga2V5OiAnaGFiaXRhYmxlX3pvbmUnLFxuICAgIHRpdGxlOiAnSGFiaXRhYmxlIChcIkdvbGRpbG9ja3NcIikgWm9uZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RoZSBjb3p5IGRpc3RhbmNlIHJpbmcgYXJvdW5kIGEgc3RhciB3aGVyZSB0ZW1wZXJhdHVyZXMgYXJlIG5vdCB0b28gaG90IGFuZCBub3QgdG9vIGNvbGRcdTIwMTRqdXN0IHJpZ2h0IGZvciBsaXF1aWQgd2F0ZXIgdG8gcG9vbCBvbiBhIHJvY2t5IHBsYW5ldC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnQmVjYXVzZSBBbHBoYSBDZW4gQSBpcyBicmlnaHRlciB0aGFuIG91ciBTdW4sIGl0cyBoYWJpdGFibGUgem9uZSBzaXRzIHNsaWdodGx5IGZhcnRoZXIgb3V0ICgxLjBcdTIwMTMxLjcgQVUpIHRoYW4gRWFydGhcdTIwMTlzIDEuMCBBVSBvcmJpdC4nLFxuICB9LFxuICBzdGFiaWxpdHlfbGltaXQ6IHtcbiAgICBrZXk6ICdzdGFiaWxpdHlfbGltaXQnLFxuICAgIHRpdGxlOiAnR3Jhdml0YXRpb25hbCBTdGFiaWxpdHkgTGltaXQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdJZiBhIHBsYW5ldCBvcmJpdHMgdG9vIGZhciBmcm9tIGl0cyBob3N0IHN0YXIsIHRoZSBuZWlnaGJvciBzdGFyXHUyMDE5cyBncmF2aXR5IHR1Z3Mgb24gaXQgZXZlcnkgODAteWVhciBwYXNzIGFuZCBmbGluZ3MgaXQgb3V0IG9mIHRoZSBzeXN0ZW0hJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWwgYXN0cm9waHlzaWNzIHNpbXVsYXRpb25zIChIb2xtYW4gJiBXaWVnZXJ0KSBzaG93IHBsYW5ldHMgc3RheSBzYWZlIGluc2lkZSB+Mi43IEFVIG9mIENlbiBBIGFuZCB+Mi40IEFVIG9mIENlbiBCLicsXG4gIH0sXG4gIHJlbGF0aXZpc3RpY19mbHlieToge1xuICAgIGtleTogJ3JlbGF0aXZpc3RpY19mbHlieScsXG4gICAgdGl0bGU6ICdSZWxhdGl2aXN0aWMgRmx5YnkgVHJhamVjdG9yeScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgaGlnaC1zcGVlZCByZWNvbm5haXNzYW5jZSBwYXRoIHRyYXZlbGluZyBhdCBhIG5vdGljZWFibGUgZnJhY3Rpb24gb2YgdGhlIHNwZWVkIG9mIGxpZ2h0IChsaWtlIDEyJSB0byAyOCUgb2YgYykgc28gYSBwcm9iZSBjYW4gdmlzaXQgYWxsIHRocmVlIHN0YXJzIHdpdGhpbiBvbmUgaHVtYW4gbGlmZXRpbWUuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWwgY29uY2VwdHMgbGlrZSBCcmVha3Rocm91Z2ggU3RhcnNob3QgYWltIHRvIHNlbmQgdGlueSBsaWdodC1zYWlsIHByb2JlcyB0byBBbHBoYSBDZW50YXVyaSBhdCB+MjAlIGxpZ2h0c3BlZWQhJyxcbiAgfSxcbiAgcmVkX2R3YXJmX2ZsYXJlOiB7XG4gICAga2V5OiAncmVkX2R3YXJmX2ZsYXJlJyxcbiAgICB0aXRsZTogJ1JlZCBEd2FyZiBTb2xhciBGbGFyZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1Byb3hpbWEgQ2VudGF1cmkgaXMgc21hbGwgYW5kIGNvb2wsIGJ1dCBpdHMgdGFuZ2xlZCBtYWduZXRpYyBmaWVsZHMgZXJ1cHQgd2l0aCB2aW9sZW50IGNyaW1zb24gcGxhc21hIHNob2Nrd2F2ZXMgdGhhdCBjYW4gc2NyYW1ibGUgcHJvYmUgZWxlY3Ryb25pY3MuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1NwYWNlY3JhZnQgZW5naW5lZXJzIHRpbWUgbGF1bmNoZXMgZHVyaW5nIGNhbG0gaW50ZXJ2YWxzIGFuZCB1c2UgbWFnbmV0aWMgb3IgcmVmbGVjdGl2ZSBzaGllbGRzIHRvIHN1cnZpdmUgc3RlbGxhciBzdG9ybXMuJyxcbiAgfSxcbiAgdHdpbl9iZWFjb25zOiB7XG4gICAga2V5OiAndHdpbl9iZWFjb25zJyxcbiAgICB0aXRsZTogJ1R3aW4gQmVhY29ucyBpbiB0aGUgU2t5JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRnJvbSBhIHBsYW5ldCBvcmJpdGluZyBBbHBoYSBDZW4gQSwgaXRzIHBhcnRuZXIgQWxwaGEgQ2VuIEIgc2hpbmVzIGh1bmRyZWRzIG9mIHRpbWVzIGJyaWdodGVyIHRoYW4gRWFydGhcdTIwMTlzIGZ1bGwgTW9vblx1MjAxNHR1cm5pbmcgXCJuaWdodFwiIGludG8gYSBnbG93aW5nIGdvbGRlbi1vcmFuZ2UgdHdpbGlnaHQhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0RlcGVuZGluZyBvbiB3aGVyZSBBIGFuZCBCIGFyZSBpbiB0aGVpciA4MC15ZWFyIG9yYml0LCB0aGUgY29tcGFuaW9uIHN0YXIgY2FuIGxvb2sgbGlrZSBhIGRhenpsaW5nIHNlY29uZCBzdW4gaW4gdGhlIHNreS4nLFxuICB9LFxuICBncmF2aXR5X2Fzc2lzdDoge1xuICAgIGtleTogJ2dyYXZpdHlfYXNzaXN0JyxcbiAgICB0aXRsZTogJ0dyYXZpdHktQXNzaXN0IFNsaW5nc2hvdCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0J5IHNraW1taW5nIGNsb3NlIHBhc3QgYSBtb3Zpbmcgc3RhciBvciBwbGFuZXQsIGEgc3BhY2VjcmFmdCBib3Jyb3dzIGEgdGlueSBiaXQgb2YgaXRzIG9yYml0YWwgbW9tZW50dW1cdTIwMTRnYWluaW5nIHNwZWVkIHdpdGhvdXQgYnVybmluZyBleHRyYSByb2NrZXQgZnVlbCEnLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnTkFTQVx1MjAxOXMgVm95YWdlciBhbmQgUGFya2VyIFNvbGFyIFByb2JlIG1pc3Npb25zIHVzZWQgZ3Jhdml0eSBhc3Npc3RzIHRvIHJlYWNoIGV4dHJlbWUgc3BlZWRzIGFjcm9zcyB0aGUgU29sYXIgU3lzdGVtLicsXG4gIH0sXG4gIGRlbHRhX3Y6IHtcbiAgICBrZXk6ICdkZWx0YV92JyxcbiAgICB0aXRsZTogJ0RlbHRhLXYgKFx1MDM5NHYpIEZ1ZWwgQnVkZ2V0JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRGVsdGEtdiBtZWFucyBcImNoYW5nZSBpbiB2ZWxvY2l0eS5cIiBNaXNzaW9uIHBsYW5uZXJzIG1lYXN1cmUgcm9ja2V0IGZ1ZWwgaW4ga20vcyBvZiBzcGVlZCBjaGFuZ2UgcmF0aGVyIHRoYW4gZ2FsbG9ucywgYmVjYXVzZSBldmVyeSB0dXJuIG9yIGJvb3N0IGluIHNwYWNlIGNvc3RzIFx1MDM5NHYuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0VmZmljaWVudCByb3V0ZXMgYW5kIGdyYXZpdHkgYXNzaXN0cyBzaHJpbmsgdGhlIFx1MDM5NHYgbmVlZGVkLCBsZXR0aW5nIHNtYWxsZXIgcHJvYmVzIHRyYXZlbCBtdWNoIGZhcnRoZXIuJyxcbiAgfSxcbiAgc29sYXJfc2FpbDoge1xuICAgIGtleTogJ3NvbGFyX3NhaWwnLFxuICAgIHRpdGxlOiAnUGhvdG9uIFNvbGFyIFNhaWwnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdMaWdodCBpdHNlbGYgY2FycmllcyB0aW55IGFtb3VudHMgb2YgcHVzaCEgQSBnaWFudCB1bHRyYS10aGluIG1pcnJvciBzYWlsIGNhdGNoZXMgc3RhcmxpZ2h0IHBob3RvbnMgdG8gYWNjZWxlcmF0ZSBjb250aW51b3VzbHkgd2l0aG91dCBjYXJyeWluZyBoZWF2eSBmdWVsIHRhbmtzLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdKYXBhblx1MjAxOXMgSUtBUk9TIGFuZCBUaGUgUGxhbmV0YXJ5IFNvY2lldHlcdTIwMTlzIExpZ2h0U2FpbCAyIHByb3ZlZCBzb2xhciBzYWlsaW5nIHdvcmtzIGluIHJlYWwgc3BhY2VmbGlnaHQuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdwbG90X2Nlbl9hJyxcbiAgICB0aXRsZTogJ0ZpcnN0IEdvbGRpbG9ja3MgV29ybGQnLFxuICAgIGRlc2NyaXB0aW9uOiAnUGxvdCBhIHN0YWJsZSBoYWJpdGFibGUgUy10eXBlIHBsYW5ldCBhcm91bmQgQWxwaGEgQ2VudGF1cmkgQS4nLFxuICAgIHhwUmV3YXJkOiA3MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3Blbl9za3lfdmlldycsXG4gICAgdGl0bGU6ICdXaXRuZXNzIHRoZSBUd2luIEJlYWNvbnMnLFxuICAgIGRlc2NyaXB0aW9uOiAnT3BlbiBUd2luLUJlYWNvbiBTa3kgVmlldyBmcm9tIGEgcGxvdHRlZCBwbGFuZXQgc3VyZmFjZS4nLFxuICAgIHhwUmV3YXJkOiA1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAncGxvdF9jZW5fYicsXG4gICAgdGl0bGU6ICdUb2xpbWFuIENvbXBhbmlvbiBXb3JsZCcsXG4gICAgZGVzY3JpcHRpb246ICdQbG90IGEgc3RhYmxlIFMtdHlwZSBwbGFuZXQgYXJvdW5kIG9yYW5nZSBBbHBoYSBDZW50YXVyaSBCLicsXG4gICAgeHBSZXdhcmQ6IDcwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmbHlieV9iaW5hcnknLFxuICAgIHRpdGxlOiAnQmluYXJ5IFJlY29ubmFpc3NhbmNlJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbXBsZXRlIGEgcmVsYXRpdmlzdGljIHByb2JlIGZseWJ5IGxpbmtpbmcgQWxwaGEgQ2VuIEEgYW5kIEIuJyxcbiAgICB4cFJld2FyZDogODAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZseWJ5X2dyYW5kJyxcbiAgICB0aXRsZTogJ1RyaXBsZS1TdGFyIEdyYW5kIFRvdXInLFxuICAgIGRlc2NyaXB0aW9uOiAnU2VuZCBhIHByb2JlIGFjcm9zcyBhbGwgdGhyZWUgc3RhcnM6IENlbiBBIFx1MjE5MiBDZW4gQiBcdTIxOTIgUHJveGltYSEnLFxuICAgIHhwUmV3YXJkOiAxMTAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N1cnZpdmVfZmxhcmUnLFxuICAgIHRpdGxlOiAnRmxhcmUgU3Rvcm0gTmF2aWdhdG9yJyxcbiAgICBkZXNjcmlwdGlvbjogJ1NoaWVsZCBhIHByb2JlIHRocm91Z2ggYSBjcmltc29uIFByb3hpbWEgc29sYXIgZmxhcmUgc2hvY2t3YXZlLicsXG4gICAgeHBSZXdhcmQ6IDkwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTID0gW1xuICB7XG4gICAgdGl0bGU6ICcxLiBNZWV0IE91ciBOZWFyZXN0IFRyaXBsZS1TdGFyIFN5c3RlbScsXG4gICAgYm9keTogJ0FscGhhIENlbnRhdXJpIGlzIG5vdCBvbmUgc3Rhclx1MjAxNGl0IGlzIGEgZGF6emxpbmcgdHJpbyEgU3VuLWxpa2UgZ29sZGVuIEFscGhhIENlbnRhdXJpIEEgKFJpZ2lsIEtlbnRhdXJ1cykgYW5kIG9yYW5nZSBBbHBoYSBDZW50YXVyaSBCIChUb2xpbWFuKSBvcmJpdCB0aGVpciBzaGFyZWQgYmFyeWNlbnRlciBldmVyeSA4MCB5ZWFycywgd2hpbGUgZGltIGNyaW1zb24gUHJveGltYSBDZW50YXVyaSBsb29wcyBmYXIgb3V0c2lkZS4nLFxuICAgIHRpcDogJ1RpcDogVXNlIFwiRnVsbCBTeXN0ZW1cIiBpbiB0aGUgdG9wIGJhciBhbnl0aW1lIHRvIHpvb20gb3V0IGFuZCBzZWUgUHJveGltYSBDZW50YXVyaVx1MjAxOXMgd2lkZSBjcmltc29uIG9yYml0IScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzIuIFBsb3QgU3RhYmxlIFMtVHlwZSBQbGFuZXRhcnkgT3JiaXRzJyxcbiAgICBib2R5OiAnSW4gdGhlIFwiUGxvdCBTLVR5cGUgT3JiaXRcIiB0YWIsIHBpY2sgQWxwaGEgQ2VuIEEgb3IgQiwgYWRqdXN0IHRoZSBPcmJpdCBSYWRpdXMgKEFVKSBhbmQgRWNjZW50cmljaXR5IHNsaWRlcnMgKG9yIGNsaWNrIGRpcmVjdGx5IG9uIHRoZSBvcnJlcnkpLCBhbmQgd2F0Y2ggdGhlIGNvbG9yIHJpbmc6IEdyZWVuL0dvbGQgbWVhbnMgYSBzYWZlIG9yYml0LCB3aGlsZSBSZWQgd2FybnMgdGhhdCB0aGUgY29tcGFuaW9uIHN0YXJcdTIwMTlzIGdyYXZpdHkgd2lsbCBkZXN0YWJpbGl6ZSBpdCEnLFxuICAgIHRpcDogJ0dvYWw6IEFpbSBmb3IgdGhlIGdsb3dpbmcgSGFiaXRhYmxlIChcIkdvbGRpbG9ja3NcIikgWm9uZSwgdGhlbiBwcmVzcyBcIkRlcGxveSBQbGFuZXRcIiEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBXaXRuZXNzIFR3aW4gQmVhY29ucyBpbiB0aGUgU2t5JyxcbiAgICBib2R5OiAnV2hhdCBkb2VzIHN1bnNldCBsb29rIGxpa2Ugd2hlbiB0d28gc3VucyBzaGFyZSB5b3VyIG5laWdoYm9yaG9vZD8gQWZ0ZXIgZGVwbG95aW5nIGEgcGxhbmV0LCB0YXAgXCJUd2luLUJlYWNvbiBTa3kgVmlld1wiIHRvIHN0YW5kIG9uIGl0cyBzdXJmYWNlIGFuZCB3YXRjaCBBbHBoYSBDZW4gQSBhbmQgQiBzaGluZSB0b2dldGhlciBhY3Jvc3MgdGhlIGFsaWVuIGhvcml6b24uJyxcbiAgICB0aXA6ICdEcmFnIHRoZSBMb2NhbCBUaW1lIHNsaWRlciB0byBzZWUgaG93IHRoZSBjb21wYW5pb24gc3RhciBsaWdodHMgdXAgdGhlIG5pZ2h0IHNreSEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICc0LiBMYXVuY2ggUmVsYXRpdmlzdGljIEZseWJ5cyAmIERvZGdlIEZsYXJlcycsXG4gICAgYm9keTogJ1N3aXRjaCB0byB0aGUgXCJSZWxhdGl2aXN0aWMgRmx5YnlcIiB0YWIgdG8gc2VuZCBhIHJlY29ubmFpc3NhbmNlIHByb2JlIGJldHdlZW4gQSwgQiwgYW5kIFByb3hpbWEuIFdhdGNoIG91dCBmb3IgUHJveGltYVx1MjAxOXMgYnJpZ2h0IGNyaW1zb24gc29sYXIgZmxhcmUgc2hvY2t3YXZlc1x1MjAxNHRpbWUgeW91ciBsYXVuY2ggb3IgdGFwIFwiQWN0aXZhdGUgU2hpZWxkIFB1bHNlXCIgdG8gcHJvdGVjdCB5b3VyIHByb2JlIScsXG4gICAgdGlwOiAnRWFybiBTdGFyIFN5c3RlbSBNYXN0ZXJ5IFhQIHRvIHVubG9jayBTdXBlci1FYXJ0aHMsIEljZSBXb3JsZHMsIEdyYXZpdHkgU2xpbmdzaG90cywgYW5kIFBob3RvbiBTb2xhciBTYWlscyEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlT3JiaXRTdGFiaWxpdHkoXG4gIGhvc3Q6ICdBJyB8ICdCJyxcbiAgc2VtaU1ham9yQVU6IG51bWJlcixcbiAgZWNjZW50cmljaXR5OiBudW1iZXIsXG4pOiBTdGFiaWxpdHlab25lIHtcbiAgY29uc3Qgc3RhciA9IFNUQVJTW2hvc3RdO1xuICBjb25zdCBhcG9hc3Ryb24gPSBzZW1pTWFqb3JBVSAqICgxICsgZWNjZW50cmljaXR5KTtcbiAgY29uc3QgcGVyaWFzdHJvbiA9IHNlbWlNYWpvckFVICogKDEgLSBlY2NlbnRyaWNpdHkpO1xuICBpZiAoYXBvYXN0cm9uID4gc3Rhci5zdGFiaWxpdHlMaW1pdEFVIHx8IHBlcmlhc3Ryb24gPCAwLjI1KSB7XG4gICAgcmV0dXJuICd1bnN0YWJsZSc7XG4gIH1cbiAgaWYgKHNlbWlNYWpvckFVID49IHN0YXIuaGFiaXRhYmxlSW5uZXJBVSAmJiBzZW1pTWFqb3JBVSA8PSBzdGFyLmhhYml0YWJsZU91dGVyQVUgJiYgZWNjZW50cmljaXR5IDw9IDAuMjQpIHtcbiAgICByZXR1cm4gJ2hhYml0YWJsZSc7XG4gIH1cbiAgcmV0dXJuICdzYWZlJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldE1hc3RlcnlSYW5rKHhwOiBudW1iZXIpOiB7IHJhbms6IHN0cmluZzsgbmV4dFRocmVzaG9sZDogbnVtYmVyOyBwY3Q6IG51bWJlciB9IHtcbiAgaWYgKHhwIDwgMTIwKSByZXR1cm4geyByYW5rOiAnQ2FkZXQnLCBuZXh0VGhyZXNob2xkOiAxMjAsIHBjdDogKHhwIC8gMTIwKSAqIDEwMCB9O1xuICBpZiAoeHAgPCAyNjApIHJldHVybiB7IHJhbms6ICdOYXZpZ2F0b3InLCBuZXh0VGhyZXNob2xkOiAyNjAsIHBjdDogKCh4cCAtIDEyMCkgLyAxNDApICogMTAwIH07XG4gIGlmICh4cCA8IDQwMCkgcmV0dXJuIHsgcmFuazogJ0FzdHJvcGh5c2ljaXN0JywgbmV4dFRocmVzaG9sZDogNDAwLCBwY3Q6ICgoeHAgLSAyNjApIC8gMTQwKSAqIDEwMCB9O1xuICByZXR1cm4geyByYW5rOiAnU3RhciBNYXN0ZXInLCBuZXh0VGhyZXNob2xkOiA1MDAsIHBjdDogMTAwIH07XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnY2xpY2snXG4gIHwgJ2NoaW1lJ1xuICB8ICdvcmJpdExvY2snXG4gIHwgJ2xhdW5jaCdcbiAgfCAnZmxhcmUnXG4gIHwgJ3dhcm4nXG4gIHwgJ21hc3RlcnknO1xuXG5leHBvcnQgY2xhc3MgT3JyZXJ5QXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2FscGhhX2NlbnRhdXJpX3N1cnZleW9yX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL29ycmVyeV9iZ20ubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgICAgICBvcmJpdExvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X29yYml0X2xvY2sud2F2JyxcbiAgICAgICAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2JyxcbiAgICAgICAgZmxhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZsYXJlLndhdicsXG4gICAgICAgIHdhcm46ICdhc3NldHMvYXVkaW8vc2Z4X3dhcm4ud2F2JyxcbiAgICAgICAgbWFzdGVyeTogJ2Fzc2V0cy9hdWRpby9zZnhfbWFzdGVyeS53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYXVkaW8gbG9hZCBpcyBibG9ja2VkIGluIGhlYWRsZXNzIGVudmlyb25tZW50XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkobmFtZTogU2Z4TmFtZSwgdm9sdW1lID0gMC43KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngobmFtZSwgeyB2b2x1bWUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBldmFsdWF0ZU9yYml0U3RhYmlsaXR5LFxuICBPUkJJVF9UT09MUyxcbiAgUExBTkVUX1RZUEVTLFxuICBTVEFSUyxcbn0gZnJvbSAnLi4vYXN0cm9ub215RGF0YSc7XG5pbXBvcnQge1xuICBGbHlieVJvdXRlSWQsXG4gIEdsb3NzYXJ5S2V5LFxuICBQbGFuZXRUeXBlSWQsXG4gIFBsb3R0ZWRQbGFuZXQsXG4gIFByb2JlRmxpZ2h0LFxuICBTb2xhckZsYXJlV2F2ZSxcbiAgU3RhYmlsaXR5Wm9uZSxcbiAgU3RhcklkLFxuICBUb29sSWQsXG4gIFZpZXdTY2FsZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE9ycmVyeUNhbGxiYWNrcyB7XG4gIG9uVGVsZW1ldHJ5VGljazogKCkgPT4gdm9pZDtcbiAgb25HbG9zc2FyeVRyaWdnZXI6IChrZXk6IEdsb3NzYXJ5S2V5KSA9PiB2b2lkO1xuICBvblBsYW5ldERlcGxveWVkOiAocGxhbmV0OiBQbG90dGVkUGxhbmV0KSA9PiB2b2lkO1xuICBvblByb2JlU3RhclZpc2l0ZWQ6IChwcm9iZTogUHJvYmVGbGlnaHQsIHN0YXI6IFN0YXJJZCkgPT4gdm9pZDtcbiAgb25Qcm9iZUNvbXBsZXRlZDogKHByb2JlOiBQcm9iZUZsaWdodCkgPT4gdm9pZDtcbiAgb25GbGFyZVRyaWdnZXJlZDogKHNvdXJjZTogU3RhcklkKSA9PiB2b2lkO1xuICBvbkZsYXJlU2hpZWxkZWQ6ICgpID0+IHZvaWQ7XG4gIG9uRmxhcmVIaXRQcm9iZTogKCkgPT4gdm9pZDtcbiAgb25QbGF5U2Z4OiAobmFtZTogJ2NsaWNrJyB8ICdjaGltZScgfCAnb3JiaXRMb2NrJyB8ICdsYXVuY2gnIHwgJ2ZsYXJlJyB8ICd3YXJuJyB8ICdtYXN0ZXJ5JykgPT4gdm9pZDtcbn1cblxuY29uc3QgQVVfVE9fUFggPSA0MjsgLy8gMSBBVSBhcm91bmQgaG9zdCBzdGFyIGluIG9ycmVyeSBsb2NhbCBzY2FsZVxuY29uc3QgQklOQVJZX0FfU0VNSV9QWCA9IDE2NTtcbmNvbnN0IEJJTkFSWV9CX1NFTUlfUFggPSAyMDA7XG5jb25zdCBCSU5BUllfRUNDID0gMC40MjsgLy8gVmlzdWFsIGNsYXJpdHkgd2hpbGUgcHJlc2VydmluZyBkaXN0aW5jdCBlbGxpcHRpY2FsIDgwLXlyIGJpbmFyeSBkYW5jZVxuY29uc3QgUFJPWElNQV9PUkJJVF9SWCA9IDc5MDtcbmNvbnN0IFBST1hJTUFfT1JCSVRfUlkgPSA2MjA7XG5cbmV4cG9ydCBjbGFzcyBPcnJlcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogT3JyZXJ5Q2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgb3JiaXRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJldmlld0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmbGFyZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHN0YXJTcHJpdGVzOiBSZWNvcmQ8U3RhcklkLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+ID0ge30gYXMgUmVjb3JkPFxuICAgIFN0YXJJZCxcbiAgICBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VcbiAgPjtcbiAgcHJpdmF0ZSBzdGFyR2xvd3M6IFJlY29yZDxTdGFySWQsIFBoYXNlci5HYW1lT2JqZWN0cy5BcmM+ID0ge30gYXMgUmVjb3JkPFxuICAgIFN0YXJJZCxcbiAgICBQaGFzZXIuR2FtZU9iamVjdHMuQXJjXG4gID47XG4gIHByaXZhdGUgc3RhckxhYmVsczogUmVjb3JkPFN0YXJJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+ID0ge30gYXMgUmVjb3JkPFxuICAgIFN0YXJJZCxcbiAgICBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFxuICA+O1xuICBwcml2YXRlIGJhcnlMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgc3RhclBvczogUmVjb3JkPFN0YXJJZCwgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IHtcbiAgICBBOiB7IHg6IC0xNTAsIHk6IDAgfSxcbiAgICBCOiB7IHg6IDE4MCwgeTogMCB9LFxuICAgIFA6IHsgeDogNjQwLCB5OiAtMzgwIH0sXG4gIH07XG5cbiAgcHJpdmF0ZSBwbGFuZXRTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBwbGFuZXRUcmFpbHMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9Pj4oKTtcbiAgcHJpdmF0ZSBwcm9iZVNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIHByb2JlVHJhaWxzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4+KCk7XG5cbiAgcHVibGljIHllYXIgPSAwO1xuICBwdWJsaWMgYmluYXJ5UGhhc2VSYWQgPSAwLjY7XG4gIHB1YmxpYyBwcm94aW1hUGhhc2VSYWQgPSAtMC41ODtcbiAgcHVibGljIHRpbWVTY2FsZSA9IDE7XG4gIHB1YmxpYyB2aWV3U2NhbGU6IFZpZXdTY2FsZSA9ICdiaW5hcnknO1xuICBwdWJsaWMgaXNQbGF5aW5nID0gZmFsc2U7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBEcmFmdCBvcmJpdCBzdGF0ZVxuICBwdWJsaWMgZHJhZnRIb3N0OiAnQScgfCAnQicgPSAnQSc7XG4gIHB1YmxpYyBkcmFmdFBsYW5ldFR5cGU6IFBsYW5ldFR5cGVJZCA9ICd0ZXJyZXN0cmlhbCc7XG4gIHB1YmxpYyBkcmFmdFJhZGl1c0FVID0gMS4yNTtcbiAgcHVibGljIGRyYWZ0RWNjZW50cmljaXR5ID0gMC4wODtcbiAgcHVibGljIGFjdGl2ZVRhYjogJ29yYml0JyB8ICdmbHlieScgfCAnbWFzdGVyeScgPSAnb3JiaXQnO1xuXG4gIC8vIERyYWZ0IGZseWJ5IHN0YXRlXG4gIHB1YmxpYyBkcmFmdFJvdXRlOiBGbHlieVJvdXRlSWQgPSAnYmluYXJ5JztcbiAgcHVibGljIGRyYWZ0VG9vbDogVG9vbElkID0gJ3N0YW5kYXJkJztcblxuICAvLyBMaXZlIHNpbXVsYXRpb24gY29sbGVjdGlvbnNcbiAgcHVibGljIHBsYW5ldHM6IFBsb3R0ZWRQbGFuZXRbXSA9IFtdO1xuICBwdWJsaWMgcHJvYmVzOiBQcm9iZUZsaWdodFtdID0gW107XG4gIHB1YmxpYyBmbGFyZXM6IFNvbGFyRmxhcmVXYXZlW10gPSBbXTtcbiAgcHVibGljIGZsYXJlUGFydGljbGVzOiBBcnJheTx7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICB2eDogbnVtYmVyO1xuICAgIHZ5OiBudW1iZXI7XG4gICAgbGlmZTogbnVtYmVyO1xuICAgIG1heExpZmU6IG51bWJlcjtcbiAgICBjb2xvcjogbnVtYmVyO1xuICAgIHNpemU6IG51bWJlcjtcbiAgfT4gPSBbXTtcblxuICBwcml2YXRlIGZsYXJlQ29vbGRvd24gPSA5LjU7XG4gIHB1YmxpYyBmbGFyZVdhcm5pbmdUaW1lciA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0Wm9vbSA9IDAuOTU7XG4gIHByaXZhdGUgdGFyZ2V0U2Nyb2xsWCA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0U2Nyb2xsWSA9IDA7XG4gIHByaXZhdGUgdWlUaWNrQWNjdW0gPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdQYW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09ycmVyeVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kQ2FsbGJhY2tzKGNiOiBPcnJlcnlDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNiO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXJmaWVsZF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc3RhcmZpZWxkX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl9jZW5fYScsICdhc3NldHMvc3ByaXRlcy9zdGFyX2Nlbl9hLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl9jZW5fYicsICdhc3NldHMvc3ByaXRlcy9zdGFyX2Nlbl9iLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl9wcm94aW1hJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXJfcHJveGltYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3BsYW5ldHNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0c19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb2JlX3Nwcml0ZScsICdhc3NldHMvc3ByaXRlcy9wcm9iZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnBsYW5ldFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnBsYW5ldFRyYWlscy5jbGVhcigpO1xuICAgIHRoaXMucHJvYmVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5wcm9iZVRyYWlscy5jbGVhcigpO1xuICAgIHRoaXMucGxhbmV0cyA9IFtdO1xuICAgIHRoaXMucHJvYmVzID0gW107XG4gICAgdGhpcy5mbGFyZXMgPSBbXTtcbiAgICB0aGlzLmZsYXJlUGFydGljbGVzID0gW107XG4gICAgdGhpcy55ZWFyID0gMDtcbiAgICB0aGlzLmJpbmFyeVBoYXNlUmFkID0gMC41NTtcbiAgICB0aGlzLnByb3hpbWFQaGFzZVJhZCA9IC0wLjU4O1xuICAgIHRoaXMuZmxhcmVDb29sZG93biA9IDEwO1xuICAgIHRoaXMuZmxhcmVXYXJuaW5nVGltZXIgPSAwO1xuICAgIHRoaXMuZHJhZnRSYWRpdXNBVSA9IDEuMjU7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gMDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSAwO1xuICAgIHRoaXMuaXNEcmFnZ2luZ1BhbiA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgICAvLyBTZWFtbGVzcyB0aWxpbmcgc3RhcmZpZWxkIGJhY2tkcm9wIGZpeGVkIHRvIHZpZXdwb3J0XG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQsICdzdGFyZmllbGRfYmcnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldERlcHRoKC0yMCk7XG5cbiAgICB0aGlzLm9yYml0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLnByZXZpZXdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZmxhcmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgLy8gQ3JlYXRlIHN0YXIgZ2xvd3MgKyBzcHJpdGVzICsgY3Jpc3AgbGFiZWxzXG4gICAgdGhpcy5jcmVhdGVTdGFyVmlzdWFsKCdBJywgJ3N0YXJfY2VuX2EnLCAwLjIxLCAweGZmZDU2NCwgJ0FscGhhIENlbiBBIChSaWdpbCBLZW50YXVydXMpJyk7XG4gICAgdGhpcy5jcmVhdGVTdGFyVmlzdWFsKCdCJywgJ3N0YXJfY2VuX2InLCAwLjE3LCAweGZmOGQzYiwgJ0FscGhhIENlbiBCIChUb2xpbWFuKScpO1xuICAgIHRoaXMuY3JlYXRlU3RhclZpc3VhbCgnUCcsICdzdGFyX3Byb3hpbWEnLCAwLjEzNSwgMHhmZjNiNWMsICdQcm94aW1hIENlbnRhdXJpIChSZWQgRHdhcmYpJyk7XG5cbiAgICB0aGlzLmJhcnlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxOCwgJ0JhcnljZW50ZXInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMjljJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBiMGUxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKDAsIDApO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhVGFyZ2V0cygpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20odGhpcy50YXJnZXRab29tKTtcblxuICAgIC8vIElucHV0OiBjbGljayBvbiBjYW52YXMgdG8gc2V0IGRyYWZ0IG9yYml0IHJhZGl1cyBhcm91bmQgbmVhcmVzdCBpbm5lciBzdGFyLCBvciBkcmFnIHRvIHBhblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdQYW4gPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ1BhbiB8fCAhcG9pbnRlci5pc0Rvd24pIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnU3RhcnRYO1xuICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgICAgY29uc3QgeiA9IHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICAgIHRoaXMudGFyZ2V0U2Nyb2xsWCAtPSAocG9pbnRlci54IC0gcG9pbnRlci5wcmV2UG9zaXRpb24ueCkgLyB6O1xuICAgICAgICB0aGlzLnRhcmdldFNjcm9sbFkgLT0gKHBvaW50ZXIueSAtIHBvaW50ZXIucHJldlBvc2l0aW9uLnkpIC8gejtcbiAgICAgICAgdGhpcy50YXJnZXRTY3JvbGxYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy50YXJnZXRTY3JvbGxYLCAtNzYwLCA3NjApO1xuICAgICAgICB0aGlzLnRhcmdldFNjcm9sbFkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRhcmdldFNjcm9sbFksIC01NDAsIDU0MCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnTW92ZWQgJiYgdGhpcy5pc1BsYXlpbmcgJiYgdGhpcy5hY3RpdmVUYWIgPT09ICdvcmJpdCcpIHtcbiAgICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICBjb25zdCBkQSA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od29ybGRQdC54LCB3b3JsZFB0LnksIHRoaXMuc3RhclBvcy5BLngsIHRoaXMuc3RhclBvcy5BLnkpO1xuICAgICAgICBjb25zdCBkQiA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od29ybGRQdC54LCB3b3JsZFB0LnksIHRoaXMuc3RhclBvcy5CLngsIHRoaXMuc3RhclBvcy5CLnkpO1xuICAgICAgICBjb25zdCBjaG9zZW46ICdBJyB8ICdCJyA9IGRBIDw9IGRCID8gJ0EnIDogJ0InO1xuICAgICAgICBjb25zdCBkaXN0UHggPSBNYXRoLm1pbihkQSwgZEIpO1xuICAgICAgICBpZiAoZGlzdFB4ID49IDE4ICYmIGRpc3RQeCA8PSAxOTApIHtcbiAgICAgICAgICB0aGlzLmRyYWZ0SG9zdCA9IGNob3NlbjtcbiAgICAgICAgICB0aGlzLmRyYWZ0UmFkaXVzQVUgPSBOdW1iZXIoUGhhc2VyLk1hdGguQ2xhbXAoZGlzdFB4IC8gQVVfVE9fUFgsIDAuNCwgMy44KS50b0ZpeGVkKDIpKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25QbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblRlbGVtZXRyeVRpY2soKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5pc0RyYWdnaW5nUGFuID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCd3aGVlbCcsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9nb3M6IHVua25vd24sIF9keDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nKSByZXR1cm47XG4gICAgICB0aGlzLnRhcmdldFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRhcmdldFpvb20gKiAoZHkgPiAwID8gMC45IDogMS4xKSwgMC4zNiwgMS44KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMudXBkYXRlU3RhclBvc2l0aW9ucygpO1xuICAgIHRoaXMucmVkcmF3T3JyZXJ5KCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVN0YXJWaXN1YWwoXG4gICAgaWQ6IFN0YXJJZCxcbiAgICB0ZXh0dXJlS2V5OiBzdHJpbmcsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgICBnbG93Q29sb3I6IG51bWJlcixcbiAgICBsYWJlbFRleHQ6IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDUxMiAqIHNjYWxlICogMC43MiwgZ2xvd0NvbG9yLCAwLjIyKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0RGVwdGgoMik7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGV4dHVyZUtleSkuc2V0U2NhbGUoc2NhbGUpLnNldERlcHRoKDMpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDUxMiAqIHNjYWxlICogMC41MiArIDgsIGxhYmVsVGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICBzdHJva2U6ICcjMDkwYzFjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgdGhpcy5zdGFyR2xvd3NbaWRdID0gZ2xvdztcbiAgICB0aGlzLnN0YXJTcHJpdGVzW2lkXSA9IHNwcml0ZTtcbiAgICB0aGlzLnN0YXJMYWJlbHNbaWRdID0gbGFiZWw7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdUaWxlKSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFUYXJnZXRzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Vmlld1NjYWxlKHNjYWxlOiBWaWV3U2NhbGUpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdTY2FsZSA9IHNjYWxlO1xuICAgIHRoaXMudGFyZ2V0U2Nyb2xsWCA9IDA7XG4gICAgdGhpcy50YXJnZXRTY3JvbGxZID0gMDtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYVRhcmdldHMoKTtcbiAgICBpZiAoc2NhbGUgPT09ICdzeXN0ZW0nKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25HbG9zc2FyeVRyaWdnZXIoJ3JlZF9kd2FyZl9mbGFyZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FtZXJhVGFyZ2V0cygpOiB2b2lkIHtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgaWYgKHRoaXMudmlld1NjYWxlID09PSAnYmluYXJ5Jykge1xuICAgICAgdGhpcy50YXJnZXRab29tID0gUGhhc2VyLk1hdGguQ2xhbXAobWluRGltIC8gNzIwLCAwLjUyLCAxLjE1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50YXJnZXRab29tID0gUGhhc2VyLk1hdGguQ2xhbXAobWluRGltIC8gMTU4MCwgMC4zNCwgMC42Mik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldERyYWZ0U3RhYmlsaXR5KCk6IFN0YWJpbGl0eVpvbmUge1xuICAgIHJldHVybiBldmFsdWF0ZU9yYml0U3RhYmlsaXR5KHRoaXMuZHJhZnRIb3N0LCB0aGlzLmRyYWZ0UmFkaXVzQVUsIHRoaXMuZHJhZnRFY2NlbnRyaWNpdHkpO1xuICB9XG5cbiAgcHVibGljIGRlcGxveURyYWZ0UGxhbmV0KCk6IFBsb3R0ZWRQbGFuZXQgfCBudWxsIHtcbiAgICBjb25zdCBzdGFiaWxpdHkgPSB0aGlzLmdldERyYWZ0U3RhYmlsaXR5KCk7XG4gICAgaWYgKHN0YWJpbGl0eSA9PT0gJ3Vuc3RhYmxlJykge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUGxheVNmeCgnd2FybicpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uR2xvc3NhcnlUcmlnZ2VyKCdzdGFiaWxpdHlfbGltaXQnKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMuc3RhclBvc1t0aGlzLmRyYWZ0SG9zdF0ueCxcbiAgICAgICAgdGhpcy5zdGFyUG9zW3RoaXMuZHJhZnRIb3N0XS55IC0gNTQsXG4gICAgICAgICdVbnN0YWJsZSEgQ29tcGFuaW9uIGdyYXZpdHkgcGVydHVyYnMgdGhpcyBvcmJpdCEnLFxuICAgICAgICAnI2ZmNmI4NicsXG4gICAgICApO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgcGxhbmV0SWQgPSBgcGxfJHtEYXRlLm5vdygpfV8ke3RoaXMucGxhbmV0cy5sZW5ndGh9YDtcbiAgICBjb25zdCBob3N0U3RhciA9IFNUQVJTW3RoaXMuZHJhZnRIb3N0XTtcbiAgICBjb25zdCB0eXBlSW5mbyA9IFBMQU5FVF9UWVBFU1t0aGlzLmRyYWZ0UGxhbmV0VHlwZV07XG4gICAgY29uc3QgcGxhbmV0OiBQbG90dGVkUGxhbmV0ID0ge1xuICAgICAgaWQ6IHBsYW5ldElkLFxuICAgICAgbmFtZTogYCR7aG9zdFN0YXIucHJvcGVyTmFtZX0gJHtTdHJpbmcuZnJvbUNoYXJDb2RlKDk4ICsgdGhpcy5wbGFuZXRzLmxlbmd0aCl9YCxcbiAgICAgIGhvc3Q6IHRoaXMuZHJhZnRIb3N0LFxuICAgICAgcGxhbmV0VHlwZTogdGhpcy5kcmFmdFBsYW5ldFR5cGUsXG4gICAgICBzZW1pTWFqb3JBVTogdGhpcy5kcmFmdFJhZGl1c0FVLFxuICAgICAgZWNjZW50cmljaXR5OiB0aGlzLmRyYWZ0RWNjZW50cmljaXR5LFxuICAgICAgYW5nbGVSYWQ6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHN0YWJpbGl0eSxcbiAgICAgIGFuZ3VsYXJTcGVlZDogMS41NSAvIE1hdGgucG93KHRoaXMuZHJhZnRSYWRpdXNBVSwgMS41KSxcbiAgICB9O1xuXG4gICAgdGhpcy5wbGFuZXRzLnB1c2gocGxhbmV0KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwbGFuZXRzX3NoZWV0JywgdHlwZUluZm8uZnJhbWVJbmRleClcbiAgICAgIC5zZXRTY2FsZSgwLjA2NClcbiAgICAgIC5zZXREZXB0aCg3KTtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZXMuc2V0KHBsYW5ldC5pZCwgc3ByaXRlKTtcbiAgICB0aGlzLnBsYW5ldFRyYWlscy5zZXQocGxhbmV0LmlkLCBbXSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25QbGF5U2Z4KCdvcmJpdExvY2snKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25HbG9zc2FyeVRyaWdnZXIoc3RhYmlsaXR5ID09PSAnaGFiaXRhYmxlJyA/ICdoYWJpdGFibGVfem9uZScgOiAnc190eXBlX29yYml0Jyk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uUGxhbmV0RGVwbG95ZWQocGxhbmV0KTtcblxuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICB0aGlzLnN0YXJQb3NbdGhpcy5kcmFmdEhvc3RdLngsXG4gICAgICB0aGlzLnN0YXJQb3NbdGhpcy5kcmFmdEhvc3RdLnkgLSA1MCxcbiAgICAgIHN0YWJpbGl0eSA9PT0gJ2hhYml0YWJsZScgPyBgSGFiaXRhYmxlIFdvcmxkIERlcGxveWVkISArWFBgIDogYFNhZmUgUy1UeXBlIE9yYml0IExvY2tlZCFgLFxuICAgICAgc3RhYmlsaXR5ID09PSAnaGFiaXRhYmxlJyA/ICcjNDRlNWEwJyA6ICcjZmZjYTU3JyxcbiAgICApO1xuICAgIHJldHVybiBwbGFuZXQ7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoUHJvYmUoKTogUHJvYmVGbGlnaHQge1xuICAgIGNvbnN0IHRvb2xTcGVjID0gT1JCSVRfVE9PTFNbdGhpcy5kcmFmdFRvb2xdO1xuICAgIGlmICh0aGlzLmRyYWZ0Um91dGUgPT09ICdncmFuZCcgJiYgdGhpcy52aWV3U2NhbGUgIT09ICdzeXN0ZW0nKSB7XG4gICAgICB0aGlzLnNldFZpZXdTY2FsZSgnc3lzdGVtJyk7XG4gICAgfVxuXG4gICAgY29uc3QgcHJvYmU6IFByb2JlRmxpZ2h0ID0ge1xuICAgICAgaWQ6IGBwcl8ke0RhdGUubm93KCl9XyR7dGhpcy5wcm9iZXMubGVuZ3RofWAsXG4gICAgICByb3V0ZTogdGhpcy5kcmFmdFJvdXRlLFxuICAgICAgdG9vbDogdGhpcy5kcmFmdFRvb2wsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHNwZWVkQzogdG9vbFNwZWMuc3BlZWRDLFxuICAgICAgZGVsdGFWOiB0b29sU3BlYy5kZWx0YVYsXG4gICAgICB4OiB0aGlzLnN0YXJQb3MuQS54LFxuICAgICAgeTogdGhpcy5zdGFyUG9zLkEueSxcbiAgICAgIHZ4OiAxLFxuICAgICAgdnk6IDAsXG4gICAgICBzaGllbGRUaW1lcjogdGhpcy5kcmFmdFRvb2wgPT09ICdzb2xhcnNhaWwnID8gMTIgOiAwLFxuICAgICAgZGlzcnVwdGVkVGltZXI6IDAsXG4gICAgICB2aXNpdGVkU3RhcnM6IFsnQSddLFxuICAgICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICAgIGZsYXJlc1N1cnZpdmVkOiAwLFxuICAgIH07XG5cbiAgICB0aGlzLnByb2Jlcy5wdXNoKHByb2JlKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShwcm9iZS54LCBwcm9iZS55LCAncHJvYmVfc3ByaXRlJykuc2V0U2NhbGUoMC4xNikuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZXMuc2V0KHByb2JlLmlkLCBzcHJpdGUpO1xuICAgIHRoaXMucHJvYmVUcmFpbHMuc2V0KHByb2JlLmlkLCBbeyB4OiBwcm9iZS54LCB5OiBwcm9iZS55IH1dKTtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblBsYXlTZngoJ2xhdW5jaCcpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vbkdsb3NzYXJ5VHJpZ2dlcigncmVsYXRpdmlzdGljX2ZseWJ5Jyk7XG4gICAgaWYgKHRoaXMuZHJhZnRUb29sID09PSAnc2xpbmdzaG90Jykge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uR2xvc3NhcnlUcmlnZ2VyKCdncmF2aXR5X2Fzc2lzdCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5kcmFmdFRvb2wgPT09ICdzb2xhcnNhaWwnKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25HbG9zc2FyeVRyaWdnZXIoJ3NvbGFyX3NhaWwnKTtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwcm9iZS54LCBwcm9iZS55IC0gMzYsIGBQcm9iZSBMYXVuY2hlZCAoJHt0b29sU3BlYy5zcGVlZEN9YykhYCwgJyM1Y2UxZmYnKTtcbiAgICByZXR1cm4gcHJvYmU7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVQdWxzZVNoaWVsZCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5wcm9iZXMubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgbGV0IGFjdGl2YXRlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb2Jlcykge1xuICAgICAgaWYgKCFwLmNvbXBsZXRlZCkge1xuICAgICAgICBwLnNoaWVsZFRpbWVyID0gTWF0aC5tYXgocC5zaGllbGRUaW1lciwgNC41KTtcbiAgICAgICAgYWN0aXZhdGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGFjdGl2YXRlZCkge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUGxheVNmeCgnY2hpbWUnKTtcbiAgICAgIGNvbnN0IHAwID0gdGhpcy5wcm9iZXMuZmluZCgocCkgPT4gIXAuY29tcGxldGVkKTtcbiAgICAgIGlmIChwMCkge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHAwLngsIHAwLnkgLSAzMCwgJ01hZ25ldGljIFB1bHNlIFNoaWVsZCBBY3RpdmUhJywgJyM1Y2UxZmYnKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGFjdGl2YXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU29sYXJGbGFyZShzb3VyY2U6IFN0YXJJZCA9ICdQJyk6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuc3RhclBvc1tzb3VyY2VdO1xuICAgIGNvbnN0IGZsYXJlOiBTb2xhckZsYXJlV2F2ZSA9IHtcbiAgICAgIGlkOiBgZmxfJHtEYXRlLm5vdygpfV8ke3RoaXMuZmxhcmVzLmxlbmd0aH1gLFxuICAgICAgc291cmNlLFxuICAgICAgeDogcG9zLngsXG4gICAgICB5OiBwb3MueSxcbiAgICAgIHJhZGl1czogMjYsXG4gICAgICBtYXhSYWRpdXM6IHNvdXJjZSA9PT0gJ1AnID8gMTE4MCA6IDQ2MCxcbiAgICAgIHNwZWVkOiBzb3VyY2UgPT09ICdQJyA/IDI0MCA6IDE4NSxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgaGl0UHJvYmVJZHM6IFtdLFxuICAgIH07XG4gICAgdGhpcy5mbGFyZXMucHVzaChmbGFyZSk7XG4gICAgdGhpcy5mbGFyZVdhcm5pbmdUaW1lciA9IDA7XG5cbiAgICAvLyBDcmltc29uIHJhZGlhbCBidXJzdCBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gMzYpICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC4xNDtcbiAgICAgIGNvbnN0IHNwZCA9IDg1ICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMuZmxhcmVQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHBvcy54ICsgTWF0aC5jb3MoYW5nKSAqIDIwLFxuICAgICAgICB5OiBwb3MueSArIE1hdGguc2luKGFuZykgKiAyMCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAweGZmOWE1MiA6IDB4ZmYyYTU1LFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uUGxheVNmeCgnZmxhcmUnKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25GbGFyZVRyaWdnZXJlZChzb3VyY2UpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vbkdsb3NzYXJ5VHJpZ2dlcigncmVkX2R3YXJmX2ZsYXJlJyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGMxYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTg1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBzaW1EdCA9IGR0ICogdGhpcy50aW1lU2NhbGU7XG4gICAgLy8gU21vb3RoIGNhbWVyYSBlYXNpbmdcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjYW0uem9vbSA9IFBoYXNlci5NYXRoLkxpbmVhcihjYW0uem9vbSwgdGhpcy50YXJnZXRab29tLCBNYXRoLm1pbigxLCBkdCAqIDYpKTtcbiAgICBjb25zdCBkZXNpcmVkQ2VudGVyWCA9IHRoaXMudGFyZ2V0U2Nyb2xsWDtcbiAgICBjb25zdCBkZXNpcmVkQ2VudGVyWSA9IHRoaXMudGFyZ2V0U2Nyb2xsWTtcbiAgICBjYW0uc2Nyb2xsWCA9IFBoYXNlci5NYXRoLkxpbmVhcihcbiAgICAgIGNhbS5zY3JvbGxYLFxuICAgICAgZGVzaXJlZENlbnRlclggLSBjYW0ud2lkdGggLyAyLFxuICAgICAgTWF0aC5taW4oMSwgZHQgKiA2KSxcbiAgICApO1xuICAgIGNhbS5zY3JvbGxZID0gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgY2FtLnNjcm9sbFksXG4gICAgICBkZXNpcmVkQ2VudGVyWSAtIGNhbS5oZWlnaHQgLyAyLFxuICAgICAgTWF0aC5taW4oMSwgZHQgKiA2KSxcbiAgICApO1xuXG4gICAgLy8gU3VidGxlIHBhcmFsbGF4IHNjcm9sbCBvZiBzdGFyZmllbGRcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiA0O1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSArPSBkdCAqIDEuNTtcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIGJpbmFyeSA4MC15ZWFyIG9yYml0ICgxIHNpbSBzZWNvbmQgPSB+MC41NSBFYXJ0aCB5ZWFycyBhdCAxeClcbiAgICBjb25zdCB5ZWFyc0RlbHRhID0gc2ltRHQgKiAwLjU1O1xuICAgIHRoaXMueWVhciArPSB5ZWFyc0RlbHRhO1xuICAgIHRoaXMuYmluYXJ5UGhhc2VSYWQgKz0gKHllYXJzRGVsdGEgLyA3OS45MSkgKiBNYXRoLlBJICogMjtcbiAgICB0aGlzLnByb3hpbWFQaGFzZVJhZCArPSAoeWVhcnNEZWx0YSAvIDU1MDApICogTWF0aC5QSSAqIDI7IC8vIENvbXByZXNzZWQgdmlzdWFsIGFuZ3VsYXIgbW90aW9uXG5cbiAgICB0aGlzLnVwZGF0ZVN0YXJQb3NpdGlvbnMoKTtcbiAgICB0aGlzLnVwZGF0ZVBsYW5ldHMoc2ltRHQpO1xuICAgIHRoaXMudXBkYXRlUHJvYmVzKHNpbUR0KTtcbiAgICB0aGlzLnVwZGF0ZUZsYXJlcyhzaW1EdCk7XG4gICAgdGhpcy5yZWRyYXdPcnJlcnkoKTtcblxuICAgIHRoaXMudWlUaWNrQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMudWlUaWNrQWNjdW0gPj0gMC4xNCkge1xuICAgICAgdGhpcy51aVRpY2tBY2N1bSA9IDA7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25UZWxlbWV0cnlUaWNrKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdGFyUG9zaXRpb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvc1QgPSBNYXRoLmNvcyh0aGlzLmJpbmFyeVBoYXNlUmFkKTtcbiAgICBjb25zdCBzaW5UID0gTWF0aC5zaW4odGhpcy5iaW5hcnlQaGFzZVJhZCk7XG5cbiAgICAvLyBBbHBoYSBDZW4gQSBhbmQgQiBvcmJpdCBzaGFyZWQgYmFyeWNlbnRlciAoMCwgMCkgb24gb3Bwb3NpdGUgc2lkZXNcbiAgICBjb25zdCByQSA9IChCSU5BUllfQV9TRU1JX1BYICogKDEgLSBCSU5BUllfRUNDICogQklOQVJZX0VDQykpIC8gKDEgKyBCSU5BUllfRUNDICogY29zVCk7XG4gICAgY29uc3QgckIgPSAoQklOQVJZX0JfU0VNSV9QWCAqICgxIC0gQklOQVJZX0VDQyAqIEJJTkFSWV9FQ0MpKSAvICgxICsgQklOQVJZX0VDQyAqIGNvc1QpO1xuXG4gICAgdGhpcy5zdGFyUG9zLkEueCA9IC1yQSAqIGNvc1Q7XG4gICAgdGhpcy5zdGFyUG9zLkEueSA9IC1yQSAqIHNpblQgKiAwLjg2O1xuICAgIHRoaXMuc3RhclBvcy5CLnggPSByQiAqIGNvc1Q7XG4gICAgdGhpcy5zdGFyUG9zLkIueSA9IHJCICogc2luVCAqIDAuODY7XG5cbiAgICAvLyBEaXN0YW50IFByb3hpbWEgQ2VudGF1cmlcbiAgICB0aGlzLnN0YXJQb3MuUC54ID0gTWF0aC5jb3ModGhpcy5wcm94aW1hUGhhc2VSYWQpICogUFJPWElNQV9PUkJJVF9SWDtcbiAgICB0aGlzLnN0YXJQb3MuUC55ID0gTWF0aC5zaW4odGhpcy5wcm94aW1hUGhhc2VSYWQpICogUFJPWElNQV9PUkJJVF9SWTtcblxuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMueWVhciAqIDYpICogMC4wNDtcbiAgICAoWydBJywgJ0InLCAnUCddIGFzIFN0YXJJZFtdKS5mb3JFYWNoKChpZCkgPT4ge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3RhclBvc1tpZF07XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLnN0YXJTcHJpdGVzW2lkXTtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLnN0YXJHbG93c1tpZF07XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuc3RhckxhYmVsc1tpZF07XG4gICAgICBpZiAoIXNwcml0ZSkgcmV0dXJuO1xuICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIHNwcml0ZS5yb3RhdGlvbiArPSAwLjAwMjU7XG4gICAgICBnbG93LnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIGdsb3cuc2V0U2NhbGUocHVsc2UpO1xuICAgICAgbGFiZWwuc2V0UG9zaXRpb24ocC54LCBwLnkgKyBzcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNSArIDcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGFuZXRzKHNpbUR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHBsIG9mIHRoaXMucGxhbmV0cykge1xuICAgICAgcGwuYW5nbGVSYWQgKz0gcGwuYW5ndWxhclNwZWVkICogc2ltRHQ7XG4gICAgICBjb25zdCBob3N0ID0gdGhpcy5zdGFyUG9zW3BsLmhvc3RdO1xuICAgICAgY29uc3QgYVB4ID0gcGwuc2VtaU1ham9yQVUgKiBBVV9UT19QWDtcbiAgICAgIGNvbnN0IGJQeCA9IGFQeCAqIE1hdGguc3FydCgxIC0gcGwuZWNjZW50cmljaXR5ICogcGwuZWNjZW50cmljaXR5KTtcbiAgICAgIGNvbnN0IGZvY3VzU2hpZnQgPSBhUHggKiBwbC5lY2NlbnRyaWNpdHk7XG4gICAgICBjb25zdCBweCA9IGhvc3QueCArIE1hdGguY29zKHBsLmFuZ2xlUmFkKSAqIGFQeCAtIGZvY3VzU2hpZnQ7XG4gICAgICBjb25zdCBweSA9IGhvc3QueSArIE1hdGguc2luKHBsLmFuZ2xlUmFkKSAqIGJQeDtcblxuICAgICAgY29uc3Qgc3AgPSB0aGlzLnBsYW5ldFNwcml0ZXMuZ2V0KHBsLmlkKTtcbiAgICAgIGlmIChzcCkge1xuICAgICAgICBzcC5zZXRQb3NpdGlvbihweCwgcHkpO1xuICAgICAgICBzcC5yb3RhdGlvbiArPSBzaW1EdCAqIDAuNztcbiAgICAgIH1cblxuICAgICAgY29uc3QgdHJhaWwgPSB0aGlzLnBsYW5ldFRyYWlscy5nZXQocGwuaWQpO1xuICAgICAgaWYgKHRyYWlsKSB7XG4gICAgICAgIHRyYWlsLnB1c2goeyB4OiBweCwgeTogcHkgfSk7XG4gICAgICAgIGlmICh0cmFpbC5sZW5ndGggPiAyOCkgdHJhaWwuc2hpZnQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNhbXBsZVByb2JlUm91dGUocm91dGU6IEZseWJ5Um91dGVJZCwgdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBwQSA9IHRoaXMuc3RhclBvcy5BO1xuICAgIGNvbnN0IHBCID0gdGhpcy5zdGFyUG9zLkI7XG4gICAgY29uc3QgcFAgPSB0aGlzLnN0YXJQb3MuUDtcblxuICAgIGlmIChyb3V0ZSA9PT0gJ2JpbmFyeScpIHtcbiAgICAgIC8vIFNtb290aCBjdXJ2ZWQgYXJjIGZyb20gQ2VuIEEgYXJvdW5kIENlbiBCIGFuZCBiYWNrIHRvd2FyZCBiYXJ5Y2VudGVyIG9ic2VydmF0b3J5XG4gICAgICBjb25zdCBjdHJsWCA9IChwQS54ICsgcEIueCkgKiAwLjU7XG4gICAgICBjb25zdCBjdHJsWSA9IChwQS55ICsgcEIueSkgKiAwLjUgLSAxNTA7XG4gICAgICBjb25zdCB1ID0gMSAtIHQ7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiB1ICogdSAqIHBBLnggKyAyICogdSAqIHQgKiBjdHJsWCArIHQgKiB0ICogcEIueCxcbiAgICAgICAgeTogdSAqIHUgKiBwQS55ICsgMiAqIHUgKiB0ICogY3RybFkgKyB0ICogdCAqIHBCLnksXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIEdyYW5kIHRvdXI6IEEgLT4gQiAtPiBQcm94aW1hXG4gICAgaWYgKHQgPD0gMC40NSkge1xuICAgICAgY29uc3QgbHQgPSB0IC8gMC40NTtcbiAgICAgIGNvbnN0IGN0cmxYID0gKHBBLnggKyBwQi54KSAqIDAuNTtcbiAgICAgIGNvbnN0IGN0cmxZID0gKHBBLnkgKyBwQi55KSAqIDAuNSAtIDEzNTtcbiAgICAgIGNvbnN0IHUgPSAxIC0gbHQ7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiB1ICogdSAqIHBBLnggKyAyICogdSAqIGx0ICogY3RybFggKyBsdCAqIGx0ICogcEIueCxcbiAgICAgICAgeTogdSAqIHUgKiBwQS55ICsgMiAqIHUgKiBsdCAqIGN0cmxZICsgbHQgKiBsdCAqIHBCLnksXG4gICAgICB9O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBsdCA9ICh0IC0gMC40NSkgLyAwLjU1O1xuICAgICAgY29uc3QgY3RybFggPSAocEIueCArIHBQLngpICogMC41ICsgMTQwO1xuICAgICAgY29uc3QgY3RybFkgPSAocEIueSArIHBQLnkpICogMC41IC0gMTYwO1xuICAgICAgY29uc3QgdSA9IDEgLSBsdDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IHUgKiB1ICogcEIueCArIDIgKiB1ICogbHQgKiBjdHJsWCArIGx0ICogbHQgKiBwUC54LFxuICAgICAgICB5OiB1ICogdSAqIHBCLnkgKyAyICogdSAqIGx0ICogY3RybFkgKyBsdCAqIGx0ICogcFAueSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcm9iZXMoc2ltRHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcHIgb2YgdGhpcy5wcm9iZXMpIHtcbiAgICAgIGlmIChwci5jb21wbGV0ZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHByLnNoaWVsZFRpbWVyID4gMCkgcHIuc2hpZWxkVGltZXIgPSBNYXRoLm1heCgwLCBwci5zaGllbGRUaW1lciAtIHNpbUR0KTtcbiAgICAgIGlmIChwci5kaXNydXB0ZWRUaW1lciA+IDApIHByLmRpc3J1cHRlZFRpbWVyID0gTWF0aC5tYXgoMCwgcHIuZGlzcnVwdGVkVGltZXIgLSBzaW1EdCk7XG5cbiAgICAgIGNvbnN0IHNsb3dGYWN0b3IgPSBwci5kaXNydXB0ZWRUaW1lciA+IDAgPyAwLjM4IDogMTtcbiAgICAgIGNvbnN0IGJhc2VSYXRlID0gcHIucm91dGUgPT09ICdiaW5hcnknID8gMC4xNyA6IDAuMTE1O1xuICAgICAgY29uc3Qgc3BlZWRNdWx0ID0gcHIuc3BlZWRDIC8gMC4xMjtcbiAgICAgIHByLnByb2dyZXNzID0gTWF0aC5taW4oMSwgcHIucHJvZ3Jlc3MgKyBzaW1EdCAqIGJhc2VSYXRlICogc3BlZWRNdWx0ICogc2xvd0ZhY3Rvcik7XG5cbiAgICAgIGNvbnN0IHByZXZYID0gcHIueDtcbiAgICAgIGNvbnN0IHByZXZZID0gcHIueTtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5zYW1wbGVQcm9iZVJvdXRlKHByLnJvdXRlLCBwci5wcm9ncmVzcyk7XG4gICAgICBwci54ID0gcHQueDtcbiAgICAgIHByLnkgPSBwdC55O1xuICAgICAgcHIudnggPSBwci54IC0gcHJldlg7XG4gICAgICBwci52eSA9IHByLnkgLSBwcmV2WTtcblxuICAgICAgY29uc3Qgc3AgPSB0aGlzLnByb2JlU3ByaXRlcy5nZXQocHIuaWQpO1xuICAgICAgaWYgKHNwKSB7XG4gICAgICAgIHNwLnNldFBvc2l0aW9uKHByLngsIHByLnkpO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChwci52eCwgcHIudnkpID4gMC4wNSkge1xuICAgICAgICAgIHNwLnJvdGF0aW9uID0gTWF0aC5hdGFuMihwci52eSwgcHIudngpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChwci5kaXNydXB0ZWRUaW1lciA+IDApIHtcbiAgICAgICAgICBzcC5zZXRUaW50KDB4ZmY0ZDZkKTtcbiAgICAgICAgfSBlbHNlIGlmIChwci5zaGllbGRUaW1lciA+IDApIHtcbiAgICAgICAgICBzcC5zZXRUaW50KDB4N2JlZWZmKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcC5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCB0cmFpbCA9IHRoaXMucHJvYmVUcmFpbHMuZ2V0KHByLmlkKTtcbiAgICAgIGlmICh0cmFpbCkge1xuICAgICAgICB0cmFpbC5wdXNoKHsgeDogcHIueCwgeTogcHIueSB9KTtcbiAgICAgICAgaWYgKHRyYWlsLmxlbmd0aCA+IDQyKSB0cmFpbC5zaGlmdCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBzdGFyIGZseWJ5IG1pbGVzdG9uZXNcbiAgICAgIGNvbnN0IGNoZWNrVmlzaXQgPSAoc3RhcklkOiBTdGFySWQsIHRocmVzaDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmIChwci52aXNpdGVkU3RhcnMuaW5jbHVkZXMoc3RhcklkKSkgcmV0dXJuO1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwci54LCBwci55LCB0aGlzLnN0YXJQb3Nbc3RhcklkXS54LCB0aGlzLnN0YXJQb3Nbc3RhcklkXS55KTtcbiAgICAgICAgaWYgKGQgPCB0aHJlc2gpIHtcbiAgICAgICAgICBwci52aXNpdGVkU3RhcnMucHVzaChzdGFySWQpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUHJvYmVTdGFyVmlzaXRlZChwciwgc3RhcklkKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHByLngsIHByLnkgLSAzMCwgYCR7U1RBUlNbc3RhcklkXS5wcm9wZXJOYW1lfSBTdXJ2ZXllZCFgLCAnIzQ0ZTVhMCcpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgY2hlY2tWaXNpdCgnQicsIDc1KTtcbiAgICAgIGlmIChwci5yb3V0ZSA9PT0gJ2dyYW5kJykgY2hlY2tWaXNpdCgnUCcsIDkwKTtcblxuICAgICAgaWYgKHByLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgcHIuY29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUGxheVNmeCgnbWFzdGVyeScpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25Qcm9iZUNvbXBsZXRlZChwcik7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocHIueCwgcHIueSAtIDM0LCAnRmx5YnkgVGVsZW1ldHJ5IENvbXBsZXRlIScsICcjZmZjYTU3Jyk7XG4gICAgICAgIGNvbnN0IG9sZFNwcml0ZSA9IHRoaXMucHJvYmVTcHJpdGVzLmdldChwci5pZCk7XG4gICAgICAgIGlmIChvbGRTcHJpdGUpIHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogb2xkU3ByaXRlLFxuICAgICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgICBkdXJhdGlvbjogNzAwLFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICBvbGRTcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgICAgICB0aGlzLnByb2JlU3ByaXRlcy5kZWxldGUocHIuaWQpO1xuICAgICAgICAgICAgICB0aGlzLnByb2JlVHJhaWxzLmRlbGV0ZShwci5pZCk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGbGFyZXMoc2ltRHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFBlcmlvZGljIFByb3hpbWEgc29sYXIgZmxhcmVzIGR1cmluZyBnYW1lcGxheVxuICAgIGlmICh0aGlzLmlzUGxheWluZykge1xuICAgICAgdGhpcy5mbGFyZUNvb2xkb3duIC09IHNpbUR0O1xuICAgICAgaWYgKHRoaXMuZmxhcmVDb29sZG93biA8PSAzLjAgJiYgdGhpcy5mbGFyZUNvb2xkb3duID4gMCkge1xuICAgICAgICB0aGlzLmZsYXJlV2FybmluZ1RpbWVyID0gdGhpcy5mbGFyZUNvb2xkb3duO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZmxhcmVDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclNvbGFyRmxhcmUoJ1AnKTtcbiAgICAgICAgdGhpcy5mbGFyZUNvb2xkb3duID0gMTMgKyBNYXRoLnJhbmRvbSgpICogNztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbGFyZXMpIHtcbiAgICAgIGlmICghZi5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgZi5yYWRpdXMgKz0gZi5zcGVlZCAqIHNpbUR0O1xuICAgICAgZi5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBmLnJhZGl1cyAvIGYubWF4UmFkaXVzKTtcbiAgICAgIGlmIChmLnJhZGl1cyA+PSBmLm1heFJhZGl1cykge1xuICAgICAgICBmLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgc2hvY2t3YXZlIGNvbGxpc2lvbiB3aXRoIGFjdGl2ZSBwcm9iZXNcbiAgICAgIGZvciAoY29uc3QgcHIgb2YgdGhpcy5wcm9iZXMpIHtcbiAgICAgICAgaWYgKHByLmNvbXBsZXRlZCB8fCBmLmhpdFByb2JlSWRzLmluY2x1ZGVzKHByLmlkKSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHByLngsIHByLnksIGYueCwgZi55KTtcbiAgICAgICAgaWYgKE1hdGguYWJzKGRpc3QgLSBmLnJhZGl1cykgPCAyNikge1xuICAgICAgICAgIGYuaGl0UHJvYmVJZHMucHVzaChwci5pZCk7XG4gICAgICAgICAgY29uc3QgcmVzaXN0ID0gT1JCSVRfVE9PTFNbcHIudG9vbF0uZmxhcmVSZXNpc3Q7XG4gICAgICAgICAgaWYgKHByLnNoaWVsZFRpbWVyID4gMCB8fCByZXNpc3QgPj0gMC44KSB7XG4gICAgICAgICAgICBwci5mbGFyZXNTdXJ2aXZlZCArPSAxO1xuICAgICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUGxheVNmeCgnY2hpbWUnKTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkZsYXJlU2hpZWxkZWQoKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocHIueCwgcHIueSAtIDMyLCAnRmxhcmUgRGVmbGVjdGVkISArQm9udXMgWFAnLCAnIzVjZTFmZicpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBwci5kaXNydXB0ZWRUaW1lciA9IDMuMiAqICgxIC0gcmVzaXN0KTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblBsYXlTZngoJ3dhcm4nKTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkZsYXJlSGl0UHJvYmUoKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocHIueCwgcHIueSAtIDMyLCAnQ3JpbXNvbiBGbGFyZSBEaXNydXB0aW9uIScsICcjZmY0NzY5Jyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZmxhcmVzID0gdGhpcy5mbGFyZXMuZmlsdGVyKChmKSA9PiBmLmFjdGl2ZSk7XG5cbiAgICAvLyBVcGRhdGUgY3JpbXNvbiBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHB0IG9mIHRoaXMuZmxhcmVQYXJ0aWNsZXMpIHtcbiAgICAgIHB0LmxpZmUgKz0gc2ltRHQ7XG4gICAgICBwdC54ICs9IHB0LnZ4ICogc2ltRHQ7XG4gICAgICBwdC55ICs9IHB0LnZ5ICogc2ltRHQ7XG4gICAgICBwdC52eCAqPSAwLjk4NTtcbiAgICAgIHB0LnZ5ICo9IDAuOTg1O1xuICAgIH1cbiAgICB0aGlzLmZsYXJlUGFydGljbGVzID0gdGhpcy5mbGFyZVBhcnRpY2xlcy5maWx0ZXIoKHB0KSA9PiBwdC5saWZlIDwgcHQubWF4TGlmZSk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd09ycmVyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5vcmJpdEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyAxLiBQcm94aW1hIHdpZGUgY3JpbXNvbiBvdXRlciBvcmJpdCBsb29wXG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZjNiNWMsIDAuMjgpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZSgwLCAwLCBQUk9YSU1BX09SQklUX1JYICogMiwgUFJPWElNQV9PUkJJVF9SWSAqIDIpO1xuXG4gICAgLy8gMi4gQmluYXJ5IG9yYml0YWwgcGF0aHMgb2YgQ2VuIEEgKGdvbGQpICYgQ2VuIEIgKG9yYW5nZSlcbiAgICBnLmxpbmVTdHlsZSgxLjYsIDB4ZmZkNTY0LCAwLjM0KTtcbiAgICB0aGlzLmRyYXdLZXBsZXJFbGxpcHNlKGcsIC1CSU5BUllfQV9TRU1JX1BYLCBCSU5BUllfRUNDKTtcbiAgICBnLmxpbmVTdHlsZSgxLjYsIDB4ZmY4ZDNiLCAwLjM0KTtcbiAgICB0aGlzLmRyYXdLZXBsZXJFbGxpcHNlKGcsIEJJTkFSWV9CX1NFTUlfUFgsIEJJTkFSWV9FQ0MpO1xuXG4gICAgLy8gMy4gU2hhcmVkIEJhcnljZW50ZXIgY3Jvc3NoYWlyXG4gICAgZy5saW5lU3R5bGUoMS41LCAweGZmZTI5YywgMC44NSk7XG4gICAgZy5saW5lQmV0d2VlbigtOSwgMCwgOSwgMCk7XG4gICAgZy5saW5lQmV0d2VlbigwLCAtOSwgMCwgOSk7XG4gICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgNSk7XG5cbiAgICAvLyA0LiBQbG90dGVkIHBsYW5ldHMnIHN0YWJsZSBvcmJpdCBlbGxpcHNlcyAmIHRyYWlsc1xuICAgIGZvciAoY29uc3QgcGwgb2YgdGhpcy5wbGFuZXRzKSB7XG4gICAgICBjb25zdCBob3N0ID0gdGhpcy5zdGFyUG9zW3BsLmhvc3RdO1xuICAgICAgY29uc3QgYVB4ID0gcGwuc2VtaU1ham9yQVUgKiBBVV9UT19QWDtcbiAgICAgIGNvbnN0IGJQeCA9IGFQeCAqIE1hdGguc3FydCgxIC0gcGwuZWNjZW50cmljaXR5ICogcGwuZWNjZW50cmljaXR5KTtcbiAgICAgIGNvbnN0IGZvY3VzU2hpZnQgPSBhUHggKiBwbC5lY2NlbnRyaWNpdHk7XG4gICAgICBjb25zdCBjb2wgPSBwbC5zdGFiaWxpdHkgPT09ICdoYWJpdGFibGUnID8gMHg0NGU1YTAgOiAweGZmY2E1NztcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgY29sLCAwLjU1KTtcbiAgICAgIGcuc3Ryb2tlRWxsaXBzZShob3N0LnggLSBmb2N1c1NoaWZ0LCBob3N0LnksIGFQeCAqIDIsIGJQeCAqIDIpO1xuXG4gICAgICBjb25zdCB0cmFpbCA9IHRoaXMucGxhbmV0VHJhaWxzLmdldChwbC5pZCk7XG4gICAgICBpZiAodHJhaWwgJiYgdHJhaWwubGVuZ3RoID4gMikge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjIsIGNvbCwgMC40NSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHRyYWlsWzBdLngsIHRyYWlsWzBdLnkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgZy5saW5lVG8odHJhaWxbaV0ueCwgdHJhaWxbaV0ueSk7XG4gICAgICAgIH1cbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gUHJldmlldyBsYXllciAoZWl0aGVyIFMtVHlwZSBPcmJpdCB6b25lcyArIGRyYWZ0IGVsbGlwc2UgT1IgRmx5YnkgdHJhamVjdG9yeSBhcmMpXG4gICAgY29uc3QgcGcgPSB0aGlzLnByZXZpZXdHZng7XG4gICAgcGcuY2xlYXIoKTtcblxuICAgIGlmICh0aGlzLmlzUGxheWluZyAmJiB0aGlzLmFjdGl2ZVRhYiA9PT0gJ29yYml0Jykge1xuICAgICAgY29uc3QgaG9zdCA9IHRoaXMuc3RhclBvc1t0aGlzLmRyYWZ0SG9zdF07XG4gICAgICBjb25zdCBzcGVjID0gU1RBUlNbdGhpcy5kcmFmdEhvc3RdO1xuXG4gICAgICAvLyBIYWJpdGFibGUgWm9uZSBsdW1pbm91cyByaW5nXG4gICAgICBjb25zdCBoYWJJbm5lciA9IHNwZWMuaGFiaXRhYmxlSW5uZXJBVSAqIEFVX1RPX1BYO1xuICAgICAgY29uc3QgaGFiT3V0ZXIgPSBzcGVjLmhhYml0YWJsZU91dGVyQVUgKiBBVV9UT19QWDtcbiAgICAgIGNvbnN0IGhhYk1pZCA9IChoYWJJbm5lciArIGhhYk91dGVyKSAqIDAuNTtcbiAgICAgIHBnLmxpbmVTdHlsZShoYWJPdXRlciAtIGhhYklubmVyLCAweDQ0ZTVhMCwgMC4xNCk7XG4gICAgICBwZy5zdHJva2VDaXJjbGUoaG9zdC54LCBob3N0LnksIGhhYk1pZCk7XG5cbiAgICAgIC8vIFN0YWJpbGl0eSBsaW1pdCB3YXJuaW5nIHJpbmdcbiAgICAgIHBnLmxpbmVTdHlsZSgxLjUsIDB4ZmY0NzY5LCAwLjQ1KTtcbiAgICAgIHBnLnN0cm9rZUNpcmNsZShob3N0LngsIGhvc3QueSwgc3BlYy5zdGFiaWxpdHlMaW1pdEFVICogQVVfVE9fUFgpO1xuXG4gICAgICAvLyBEcmFmdCBvcmJpdCBlbGxpcHNlXG4gICAgICBjb25zdCBzdGFiID0gdGhpcy5nZXREcmFmdFN0YWJpbGl0eSgpO1xuICAgICAgY29uc3QgZHJhZnRDb2wgPSBzdGFiID09PSAnaGFiaXRhYmxlJyA/IDB4NDRlNWEwIDogc3RhYiA9PT0gJ3NhZmUnID8gMHhmZmNhNTcgOiAweGZmM2I1YztcbiAgICAgIGNvbnN0IGFQeCA9IHRoaXMuZHJhZnRSYWRpdXNBVSAqIEFVX1RPX1BYO1xuICAgICAgY29uc3QgYlB4ID0gYVB4ICogTWF0aC5zcXJ0KDEgLSB0aGlzLmRyYWZ0RWNjZW50cmljaXR5ICogdGhpcy5kcmFmdEVjY2VudHJpY2l0eSk7XG4gICAgICBjb25zdCBmb2N1c1NoaWZ0ID0gYVB4ICogdGhpcy5kcmFmdEVjY2VudHJpY2l0eTtcbiAgICAgIHBnLmxpbmVTdHlsZSgyLjYsIGRyYWZ0Q29sLCAwLjkyKTtcbiAgICAgIHBnLnN0cm9rZUVsbGlwc2UoaG9zdC54IC0gZm9jdXNTaGlmdCwgaG9zdC55LCBhUHggKiAyLCBiUHggKiAyKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc1BsYXlpbmcgJiYgdGhpcy5hY3RpdmVUYWIgPT09ICdmbHlieScpIHtcbiAgICAgIC8vIERyYXcgcGxhbm5lZCByZWxhdGl2aXN0aWMgZmx5YnkgY3VydmVcbiAgICAgIHBnLmxpbmVTdHlsZSgyLjQsIDB4NWNlMWZmLCAwLjY1KTtcbiAgICAgIHBnLmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc3RlcHMgPSA0MDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLnNhbXBsZVByb2JlUm91dGUodGhpcy5kcmFmdFJvdXRlLCBpIC8gc3RlcHMpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgcGcubW92ZVRvKHB0LngsIHB0LnkpO1xuICAgICAgICBlbHNlIHBnLmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICAgIH1cbiAgICAgIHBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgcHJvYmUgdHJhaWxzICYgc2hpZWxkIHJpbmdzXG4gICAgZm9yIChjb25zdCBwciBvZiB0aGlzLnByb2Jlcykge1xuICAgICAgY29uc3QgdHJhaWwgPSB0aGlzLnByb2JlVHJhaWxzLmdldChwci5pZCk7XG4gICAgICBpZiAodHJhaWwgJiYgdHJhaWwubGVuZ3RoID4gMSkge1xuICAgICAgICBwZy5saW5lU3R5bGUoMi41LCAweDVjZTFmZiwgMC43Mik7XG4gICAgICAgIHBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBwZy5tb3ZlVG8odHJhaWxbMF0ueCwgdHJhaWxbMF0ueSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBwZy5saW5lVG8odHJhaWxbaV0ueCwgdHJhaWxbaV0ueSk7XG4gICAgICAgIH1cbiAgICAgICAgcGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgICAgaWYgKCFwci5jb21wbGV0ZWQgJiYgcHIuc2hpZWxkVGltZXIgPiAwKSB7XG4gICAgICAgIHBnLmxpbmVTdHlsZSgyLjIsIDB4NWNlMWZmLCAwLjg1KTtcbiAgICAgICAgcGcuc3Ryb2tlQ2lyY2xlKHByLngsIHByLnksIDI2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBDcmltc29uIEZsYXJlIFNob2Nrd2F2ZXMgJiBQYXJ0aWNsZXNcbiAgICBjb25zdCBmZyA9IHRoaXMuZmxhcmVHZng7XG4gICAgZmcuY2xlYXIoKTtcblxuICAgIC8vIFRlbGVncmFwaCByaW5nIGFyb3VuZCBQcm94aW1hIGJlZm9yZSBlcnVwdGlvblxuICAgIGlmICh0aGlzLmZsYXJlV2FybmluZ1RpbWVyID4gMCkge1xuICAgICAgY29uc3QgcFBvcyA9IHRoaXMuc3RhclBvcy5QO1xuICAgICAgY29uc3QgcHVsc2VSID0gNDUgKyBNYXRoLnNpbih0aGlzLnllYXIgKiAyNCkgKiAxMDtcbiAgICAgIGZnLmxpbmVTdHlsZSgzLCAweGZmM2I1YywgMC44NSk7XG4gICAgICBmZy5zdHJva2VDaXJjbGUocFBvcy54LCBwUG9zLnksIHB1bHNlUik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxhcmVzKSB7XG4gICAgICAvLyBPdXRlciBicmlnaHQgY3JpbXNvbiBlbmVyZ3kgcmlwcGxlXG4gICAgICBmZy5saW5lU3R5bGUoNSwgMHhmZjJhNTUsIGYuYWxwaGEgKiAwLjg4KTtcbiAgICAgIGZnLnN0cm9rZUNpcmNsZShmLngsIGYueSwgZi5yYWRpdXMpO1xuICAgICAgLy8gU2Vjb25kYXJ5IHRyYWlsaW5nIG9yYW5nZS1jcmltc29uIGhhcm1vbmljIHJpcHBsZVxuICAgICAgaWYgKGYucmFkaXVzID4gMjIpIHtcbiAgICAgICAgZmcubGluZVN0eWxlKDIuNSwgMHhmZjhjNDIsIGYuYWxwaGEgKiAwLjU1KTtcbiAgICAgICAgZmcuc3Ryb2tlQ2lyY2xlKGYueCwgZi55LCBmLnJhZGl1cyAtIDE4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHB0IG9mIHRoaXMuZmxhcmVQYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCAxIC0gcHQubGlmZSAvIHB0Lm1heExpZmUpO1xuICAgICAgZmcuZmlsbFN0eWxlKHB0LmNvbG9yLCBhKTtcbiAgICAgIGZnLmZpbGxDaXJjbGUocHQueCwgcHQueSwgcHQuc2l6ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3S2VwbGVyRWxsaXBzZShnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHNpZ25lZFNlbWlQeDogbnVtYmVyLCBlY2M6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gNjQ7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoaSAvIHN0ZXBzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgciA9IChNYXRoLmFicyhzaWduZWRTZW1pUHgpICogKDEgLSBlY2MgKiBlY2MpKSAvICgxICsgZWNjICogTWF0aC5jb3MoYW5nKSk7XG4gICAgICBjb25zdCBzaWduID0gc2lnbmVkU2VtaVB4IDwgMCA/IC0xIDogMTtcbiAgICAgIGNvbnN0IHggPSBzaWduICogciAqIE1hdGguY29zKGFuZyk7XG4gICAgICBjb25zdCB5ID0gc2lnbiAqIHIgKiBNYXRoLnNpbihhbmcpICogMC44NjtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2xvc3NhcnlLZXksIE1hc3RlcnlTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdhbHBoYV9jZW50YXVyaV9tYXN0ZXJ5X3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfTUFTVEVSWV9TQVZFOiBNYXN0ZXJ5U2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHhwOiAwLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIGRpc2NvdmVyZWRUZXJtczogWydiYXJ5Y2VudGVyJ10sXG4gIHBsYW5ldHNQbG90dGVkQ291bnQ6IDAsXG4gIGZseWJ5c0NvbXBsZXRlZENvdW50OiAwLFxuICBmbGFyZXNTaGllbGRlZENvdW50OiAwLFxuICBza3lWaWV3c09wZW5lZENvdW50OiAwLFxuICB0dXRvcmlhbERvbmU6IGZhbHNlLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRNYXN0ZXJ5RGF0YSgpOiBQcm9taXNlPE1hc3RlcnlTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxNYXN0ZXJ5U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9NQVNURVJZX1NBVkUpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfTUFTVEVSWV9TQVZFLCBjb21wbGV0ZWRNaXNzaW9uczogW10sIGRpc2NvdmVyZWRUZXJtczogWydiYXJ5Y2VudGVyJ10gfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgeHA6IE51bWJlci5pc0Zpbml0ZShyYXcueHApICYmIChyYXcueHAgYXMgbnVtYmVyKSA+PSAwID8gKHJhdy54cCBhcyBudW1iZXIpIDogMCxcbiAgICBjb21wbGV0ZWRNaXNzaW9uczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkTWlzc2lvbnMpID8gWy4uLnJhdy5jb21wbGV0ZWRNaXNzaW9uc10gOiBbXSxcbiAgICBkaXNjb3ZlcmVkVGVybXM6IEFycmF5LmlzQXJyYXkocmF3LmRpc2NvdmVyZWRUZXJtcylcbiAgICAgID8gKHJhdy5kaXNjb3ZlcmVkVGVybXMgYXMgR2xvc3NhcnlLZXlbXSlcbiAgICAgIDogWydiYXJ5Y2VudGVyJ10sXG4gICAgcGxhbmV0c1Bsb3R0ZWRDb3VudDogTnVtYmVyLmlzRmluaXRlKHJhdy5wbGFuZXRzUGxvdHRlZENvdW50KVxuICAgICAgPyAocmF3LnBsYW5ldHNQbG90dGVkQ291bnQgYXMgbnVtYmVyKVxuICAgICAgOiAwLFxuICAgIGZseWJ5c0NvbXBsZXRlZENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3LmZseWJ5c0NvbXBsZXRlZENvdW50KVxuICAgICAgPyAocmF3LmZseWJ5c0NvbXBsZXRlZENvdW50IGFzIG51bWJlcilcbiAgICAgIDogMCxcbiAgICBmbGFyZXNTaGllbGRlZENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3LmZsYXJlc1NoaWVsZGVkQ291bnQpXG4gICAgICA/IChyYXcuZmxhcmVzU2hpZWxkZWRDb3VudCBhcyBudW1iZXIpXG4gICAgICA6IDAsXG4gICAgc2t5Vmlld3NPcGVuZWRDb3VudDogTnVtYmVyLmlzRmluaXRlKHJhdy5za3lWaWV3c09wZW5lZENvdW50KVxuICAgICAgPyAocmF3LnNreVZpZXdzT3BlbmVkQ291bnQgYXMgbnVtYmVyKVxuICAgICAgOiAwLFxuICAgIHR1dG9yaWFsRG9uZTogQm9vbGVhbihyYXcudHV0b3JpYWxEb25lKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVNYXN0ZXJ5RGF0YShkYXRhOiBNYXN0ZXJ5U2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgdHJhbnNpZW50IHN0b3JhZ2UgZXJyb3JzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGF0dGFjaEF1dG9TYXZlKGdldERhdGE6ICgpID0+IE1hc3RlcnlTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXREYXRhKCkgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG59XG4iLCAiaW1wb3J0IHsgU1RBUlMgfSBmcm9tICcuL2FzdHJvbm9teURhdGEnO1xuaW1wb3J0IHsgUGxvdHRlZFBsYW5ldCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNreVZpZXdTdGF0cyB7XG4gIGhvc3RMYWJlbDogc3RyaW5nO1xuICBjb21wYW5pb25MYWJlbDogc3RyaW5nO1xuICBuaWdodEJyaWdodG5lc3NMYWJlbDogc3RyaW5nO1xuICBleHBsYWluZXI6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIFNreVZpZXdSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBzdGFyc0JnOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IGE6IG51bWJlciB9PiA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBTa3lWaWV3UmVuZGVyZXInKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICAvLyBEZXRlcm1pbmlzdGljIGJhY2tncm91bmQgc3RhcmZpZWxkXG4gICAgbGV0IHNlZWQgPSAxMzM3O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMTA7IGkrKykge1xuICAgICAgdGhpcy5zdGFyc0JnLnB1c2goe1xuICAgICAgICB4OiByYW5kKCksXG4gICAgICAgIHk6IHJhbmQoKSAqIDAuNjgsXG4gICAgICAgIHI6IDAuNiArIHJhbmQoKSAqIDEuNCxcbiAgICAgICAgYTogMC4zNSArIHJhbmQoKSAqIDAuNjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIocGxhbmV0OiBQbG90dGVkUGxhbmV0LCBsb2NhbEhvdXI6IG51bWJlciwgYmluYXJ5UGhhc2VSYWQ6IG51bWJlcik6IFNreVZpZXdTdGF0cyB7XG4gICAgY29uc3QgdyA9IHRoaXMuY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmNhbnZhcy5oZWlnaHQ7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgaG9yaXpvblkgPSBoICogMC42ODtcblxuICAgIGNvbnN0IGhvc3RJZCA9IHBsYW5ldC5ob3N0O1xuICAgIGNvbnN0IGNvbXBJZCA9IGhvc3RJZCA9PT0gJ0EnID8gJ0InIDogJ0EnO1xuICAgIGNvbnN0IGhvc3RTdGFyID0gU1RBUlNbaG9zdElkXTtcbiAgICBjb25zdCBjb21wU3RhciA9IFNUQVJTW2NvbXBJZF07XG5cbiAgICAvLyBIb3N0IHN1biBhbHRpdHVkZSBmcm9tIGxvY2FsSG91ciAobm9vbiA9IDEyKVxuICAgIGNvbnN0IGhvc3RBbmdsZSA9ICgobG9jYWxIb3VyIC0gNikgLyAyNCkgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCBob3N0QWx0ID0gTWF0aC5zaW4oaG9zdEFuZ2xlKTsgLy8gLTEuLjFcbiAgICBjb25zdCBob3N0QXogPSAwLjUgLSAwLjM4ICogTWF0aC5jb3MoaG9zdEFuZ2xlKTtcblxuICAgIC8vIENvbXBhbmlvbiBiZWFjb24gb2Zmc2V0IGJ5IGJpbmFyeSBwaGFzZSBzbyBib3RoIHR3aW4gc3VucyBzaGFyZSB0aGUgc2t5IGFuZCBhbHNvIGxpZ2h0IHVwIHR3aWxpZ2h0IVxuICAgIGNvbnN0IGNvbXBPZmZzZXRSYWQgPSAwLjY4ICsgTWF0aC5zaW4oYmluYXJ5UGhhc2VSYWQpICogMC4yODtcbiAgICBjb25zdCBjb21wQW5nbGUgPSBob3N0QW5nbGUgLSBjb21wT2Zmc2V0UmFkO1xuICAgIGNvbnN0IGNvbXBBbHQgPSBNYXRoLnNpbihjb21wQW5nbGUpO1xuICAgIGNvbnN0IGNvbXBBeiA9IDAuNSAtIDAuMzggKiBNYXRoLmNvcyhjb21wQW5nbGUpO1xuXG4gICAgLy8gUHJveGltYSBmYWludCBjcmltc29uIHN0YXIgaGlnaCBpbiBza3lcbiAgICBjb25zdCBwcm94QW5nbGUgPSBob3N0QW5nbGUgKyAyLjM7XG4gICAgY29uc3QgcHJveEFsdCA9IE1hdGguc2luKHByb3hBbmdsZSk7XG4gICAgY29uc3QgcHJveEF6ID0gMC41IC0gMC40ICogTWF0aC5jb3MocHJveEFuZ2xlKTtcblxuICAgIC8vIEJpbmFyeSBzZXBhcmF0aW9uIGluIEFVICgxMS4yIHRvIDM1LjYgQVUpXG4gICAgY29uc3Qgc2VwQVUgPSAyMy40ICogKDEgLSAwLjUxOCAqIE1hdGguY29zKGJpbmFyeVBoYXNlUmFkKSk7XG4gICAgY29uc3QgaG9zdEZsdXggPSBob3N0U3Rhci5sdW1pbm9zaXR5U29sYXIgLyBNYXRoLm1heCgwLjE1LCBwbGFuZXQuc2VtaU1ham9yQVUgKiBwbGFuZXQuc2VtaU1ham9yQVUpO1xuICAgIGNvbnN0IGNvbXBGbHV4ID0gY29tcFN0YXIubHVtaW5vc2l0eVNvbGFyIC8gTWF0aC5tYXgoMTAwLCBzZXBBVSAqIHNlcEFVKTtcbiAgICBjb25zdCBob3N0TWFnID0gKC0yNi43NCAtIDIuNSAqIE1hdGgubG9nMTAoTWF0aC5tYXgoMC4wMSwgaG9zdEZsdXgpKSkudG9GaXhlZCgxKTtcbiAgICBjb25zdCBjb21wTWFnID0gKC0yNi43NCAtIDIuNSAqIE1hdGgubG9nMTAoTWF0aC5tYXgoMWUtNiwgY29tcEZsdXgpKSkudG9GaXhlZCgxKTtcbiAgICBjb25zdCBmdWxsTW9vbnMgPSBNYXRoLm1heCg0MCwgTWF0aC5yb3VuZChjb21wRmx1eCAqIDQwMDAwMCkpO1xuXG4gICAgLy8gU2t5IGdyYWRpZW50IGJsZW5kcyBob3N0IGRheWxpZ2h0ICsgY29tcGFuaW9uIGdvbGRlbi9vcmFuZ2UgdHdpbGlnaHQgKyBkZWVwIGNvc21pYyBuaWdodFxuICAgIGNvbnN0IGRheUZhY3RvciA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChob3N0QWx0ICsgMC4xNCkgLyAwLjU1KSk7XG4gICAgY29uc3QgY29tcEdsb3cgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoY29tcEFsdCArIDAuMTIpIC8gMC42NSkpO1xuXG4gICAgY29uc3Qgc2t5R3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBob3Jpem9uWSk7XG4gICAgaWYgKGRheUZhY3RvciA+IDAuMjUpIHtcbiAgICAgIGNvbnN0IHRvcFIgPSBNYXRoLnJvdW5kKDE4ICsgZGF5RmFjdG9yICogKGhvc3RJZCA9PT0gJ0EnID8gNTQgOiA3NCkpO1xuICAgICAgY29uc3QgdG9wRyA9IE1hdGgucm91bmQoMjggKyBkYXlGYWN0b3IgKiAoaG9zdElkID09PSAnQScgPyA5MiA6IDY2KSk7XG4gICAgICBjb25zdCB0b3BCID0gTWF0aC5yb3VuZCg2MiArIGRheUZhY3RvciAqIChob3N0SWQgPT09ICdBJyA/IDEyOCA6IDg4KSk7XG4gICAgICBjb25zdCBib3RSID0gTWF0aC5yb3VuZCg2OCArIGRheUZhY3RvciAqIChob3N0SWQgPT09ICdBJyA/IDE3MCA6IDE3OCkpO1xuICAgICAgY29uc3QgYm90RyA9IE1hdGgucm91bmQoNTIgKyBkYXlGYWN0b3IgKiAoaG9zdElkID09PSAnQScgPyAxMzIgOiAxMDIpKTtcbiAgICAgIGNvbnN0IGJvdEIgPSBNYXRoLnJvdW5kKDc0ICsgZGF5RmFjdG9yICogKGhvc3RJZCA9PT0gJ0EnID8gODggOiA1NCkpO1xuICAgICAgc2t5R3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYigke3RvcFJ9LCR7dG9wR30sJHt0b3BCfSlgKTtcbiAgICAgIHNreUdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2IoJHtib3RSfSwke2JvdEd9LCR7Ym90Qn0pYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHR3UiA9IE1hdGgucm91bmQoMTQgKyBjb21wR2xvdyAqIChjb21wSWQgPT09ICdBJyA/IDY4IDogNzgpKTtcbiAgICAgIGNvbnN0IHR3RyA9IE1hdGgucm91bmQoMTYgKyBjb21wR2xvdyAqIChjb21wSWQgPT09ICdBJyA/IDUyIDogMzYpKTtcbiAgICAgIGNvbnN0IHR3QiA9IE1hdGgucm91bmQoNDIgKyBjb21wR2xvdyAqIDI0KTtcbiAgICAgIHNreUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMDkwZDIyJyk7XG4gICAgICBza3lHcmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiKCR7dHdSfSwke3R3R30sJHt0d0J9KWApO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gc2t5R3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaG9yaXpvblkpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBzdGFycyBmYWRlIGR1cmluZyBob3N0IGRheWxpZ2h0XG4gICAgY29uc3Qgc3RhclZpcyA9IE1hdGgubWF4KDAuMDgsIDEgLSBkYXlGYWN0b3IgKiAwLjkyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY4ZTgnO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzQmcpIHtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHMuYSAqIHN0YXJWaXM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHcsIHMueSAqIGgsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcblxuICAgIC8vIERpc3RhbnQgUHJveGltYSBDZW50YXVyaSAoY3JpbXNvbiBnbGludClcbiAgICBpZiAocHJveEFsdCA+IC0wLjA1KSB7XG4gICAgICBjb25zdCBweCA9IHByb3hBeiAqIHc7XG4gICAgICBjb25zdCBweSA9IGhvcml6b25ZIC0gcHJveEFsdCAqIChob3Jpem9uWSAqIDAuODIpO1xuICAgICAgY29uc3QgcEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocHgsIHB5LCAwLCBweCwgcHksIDEyKTtcbiAgICAgIHBHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmN2I5NicpO1xuICAgICAgcEdyYWQuYWRkQ29sb3JTdG9wKDAuNCwgJ3JnYmEoMjU1LDU5LDkyLDAuNTUpJyk7XG4gICAgICBwR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDU5LDkyLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcEdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgMTIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmIzYzEnO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdQcm94aW1hIChSZWQgRHdhcmYpJywgTWF0aC5taW4odyAtIDEyNSwgTWF0aC5tYXgoOCwgcHggKyAxMCkpLCBNYXRoLm1heCgxNiwgcHkgKyA0KSk7XG4gICAgfVxuXG4gICAgLy8gQ29tcGFuaW9uIFR3aW4gQmVhY29uIChBbHBoYSBDZW4gQiBvciBBKVxuICAgIGlmIChjb21wQWx0ID4gLTAuMSkge1xuICAgICAgY29uc3QgY3ggPSBjb21wQXogKiB3O1xuICAgICAgY29uc3QgY3kgPSBob3Jpem9uWSAtIGNvbXBBbHQgKiAoaG9yaXpvblkgKiAwLjg0KTtcbiAgICAgIGNvbnN0IGJlYWNvblIgPSBjb21wSWQgPT09ICdBJyA/IDExIDogOTtcbiAgICAgIGNvbnN0IGhhbG9SID0gY29tcElkID09PSAnQScgPyA2MiA6IDUyO1xuICAgICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIGJlYWNvblIgKiAwLjIsIGN4LCBjeSwgaGFsb1IpO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAuMjUsIGNvbXBTdGFyLmNvbG9yQ3NzKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAuNTUsIGNvbXBJZCA9PT0gJ0EnID8gJ3JnYmEoMjU1LDIxMywxMDAsMC4yOCknIDogJ3JnYmEoMjU1LDE0MCw1NiwwLjI4KScpO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDE0MCw1NiwwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgaGFsb1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFN0YXJidXJzdCBkaWZmcmFjdGlvbiBzcGlrZXMgZm9yIGJsYXppbmcgdHdpbiBiZWFjb25cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbXBJZCA9PT0gJ0EnID8gJ3JnYmEoMjU1LDI0MCwxODAsMC43NSknIDogJ3JnYmEoMjU1LDE4MCwxMTAsMC43NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSAyNCwgY3kpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIDI0LCBjeSk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSAtIDI0KTtcbiAgICAgIGN0eC5saW5lVG8oY3gsIGN5ICsgMjQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY3ZTYnO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBgJHtjb21wU3Rhci5uYW1lfSAoVHdpbiBCZWFjb24pYCxcbiAgICAgICAgTWF0aC5taW4odyAtIDE3NSwgTWF0aC5tYXgoOCwgY3ggKyAxNikpLFxuICAgICAgICBNYXRoLm1heCgxOCwgY3kgLSAxMiksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEhvc3QgU3VuIChQcmltYXJ5IGRpc2MpXG4gICAgaWYgKGhvc3RBbHQgPiAtMC4xNSkge1xuICAgICAgY29uc3Qgc3ggPSBob3N0QXogKiB3O1xuICAgICAgY29uc3Qgc3kgPSBob3Jpem9uWSAtIGhvc3RBbHQgKiAoaG9yaXpvblkgKiAwLjgyKTtcbiAgICAgIGNvbnN0IGRpc2NSID0gTWF0aC5tYXgoMTgsIE1hdGgubWluKDM0LCAyNCAvIE1hdGguc3FydChwbGFuZXQuc2VtaU1ham9yQVUpKSk7XG4gICAgICBjb25zdCBnbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN4LCBzeSwgZGlzY1IgKiAwLjMsIHN4LCBzeSwgZGlzY1IgKiAzLjQpO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMCwgJyNmZmZlZjInKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAuMzIsIGhvc3RTdGFyLmNvbG9yQ3NzKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAuNjUsIGhvc3RJZCA9PT0gJ0EnID8gJ3JnYmEoMjU1LDIwNCw4OCwwLjI2KScgOiAncmdiYSgyNTUsMTI4LDQ0LDAuMjYpJyk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMTQwLDU2LDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3gsIHN5LCBkaXNjUiAqIDMuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmOWRlJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3gsIHN5LCBkaXNjUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZGYyJztcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsVGV4dChcbiAgICAgICAgYCR7aG9zdFN0YXIubmFtZX0gKEhvc3QgU3VuKWAsXG4gICAgICAgIE1hdGgubWluKHcgLSAxNjUsIE1hdGgubWF4KDgsIHN4ICsgZGlzY1IgKyA4KSksXG4gICAgICAgIE1hdGgubWF4KDE4LCBzeSAtIGRpc2NSICogMC40KSxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gUGxhbmV0YXJ5IExhbmRzY2FwZSBTaWxob3VldHRlIG1hdGNoZWQgdG8gUGxhbmV0VHlwZUlkXG4gICAgY29uc3QgZ3JvdW5kR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBob3Jpem9uWSAtIDE4LCAwLCBoKTtcbiAgICBpZiAocGxhbmV0LnBsYW5ldFR5cGUgPT09ICdpY2V3b3JsZCcpIHtcbiAgICAgIGdyb3VuZEdyYWQuYWRkQ29sb3JTdG9wKDAsIGRheUZhY3RvciA+IDAuMiA/ICcjNGQ3Yzk5JyA6ICcjMjQzYTU0Jyk7XG4gICAgICBncm91bmRHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzEwMWMyZScpO1xuICAgIH0gZWxzZSBpZiAocGxhbmV0LnBsYW5ldFR5cGUgPT09ICdzdXBlcmVhcnRoJykge1xuICAgICAgZ3JvdW5kR3JhZC5hZGRDb2xvclN0b3AoMCwgZGF5RmFjdG9yID4gMC4yID8gJyM0ZTZlNTgnIDogJyMxZjMzMmMnKTtcbiAgICAgIGdyb3VuZEdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTAxYzFhJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdyb3VuZEdyYWQuYWRkQ29sb3JTdG9wKDAsIGRheUZhY3RvciA+IDAuMiA/ICcjN2E1MjNjJyA6ICcjMmUyMDJjJyk7XG4gICAgICBncm91bmRHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzE2MTExYycpO1xuICAgIH1cblxuICAgIGN0eC5maWxsU3R5bGUgPSBncm91bmRHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGgpO1xuICAgIGN0eC5saW5lVG8oMCwgaG9yaXpvblkgKyA4KTtcbiAgICBjb25zdCBwZWFrcyA9XG4gICAgICBwbGFuZXQucGxhbmV0VHlwZSA9PT0gJ2ljZXdvcmxkJ1xuICAgICAgICA/IFswLjEsIDAuMjIsIDAuMzYsIDAuNTIsIDAuNjcsIDAuODEsIDAuOTMsIDFdXG4gICAgICAgIDogWzAuMTQsIDAuMjgsIDAuNDQsIDAuNiwgMC43NiwgMC44OSwgMV07XG4gICAgcGVha3MuZm9yRWFjaCgocHgsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcmlkZ2VIID1cbiAgICAgICAgcGxhbmV0LnBsYW5ldFR5cGUgPT09ICdpY2V3b3JsZCdcbiAgICAgICAgICA/IChpZHggJSAyID09PSAwID8gLTM2IDogLTEwKVxuICAgICAgICAgIDogKGlkeCAlIDIgPT09IDAgPyAtMjQgOiAtNik7XG4gICAgICBjdHgubGluZVRvKHB4ICogdywgaG9yaXpvblkgKyByaWRnZUgpO1xuICAgIH0pO1xuICAgIGN0eC5saW5lVG8odywgaCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBSaW0tbGlnaHQgYWxvbmcgdGhlIGhvcml6b24gZnJvbSB3aGljaGV2ZXIgc3RhciBpcyB1cFxuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBkYXlGYWN0b3IgPiAwLjJcbiAgICAgICAgPyBob3N0U3Rhci5jb2xvckNzc1xuICAgICAgICA6IGNvbXBHbG93ID4gMC4xXG4gICAgICAgICAgPyBjb21wU3Rhci5jb2xvckNzc1xuICAgICAgICAgIDogJ3JnYmEoMTMwLCAxNTAsIDIxMCwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgaG9yaXpvblkgKyA4KTtcbiAgICBwZWFrcy5mb3JFYWNoKChweCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCByaWRnZUggPVxuICAgICAgICBwbGFuZXQucGxhbmV0VHlwZSA9PT0gJ2ljZXdvcmxkJ1xuICAgICAgICAgID8gKGlkeCAlIDIgPT09IDAgPyAtMzYgOiAtMTApXG4gICAgICAgICAgOiAoaWR4ICUgMiA9PT0gMCA/IC0yNCA6IC02KTtcbiAgICAgIGN0eC5saW5lVG8ocHggKiB3LCBob3Jpem9uWSArIHJpZGdlSCk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICBjb25zdCBza3lQaGFzZURlc2MgPVxuICAgICAgaG9zdEFsdCA+IDAgJiYgY29tcEFsdCA+IDBcbiAgICAgICAgPyBgQm90aCAke2hvc3RTdGFyLnByb3Blck5hbWV9IGFuZCAke2NvbXBTdGFyLnByb3Blck5hbWV9IGFyZSBzaGluaW5nIGluIHRoZSBza3kgYXQgb25jZVx1MjAxNGNhc3RpbmcgZG91YmxlIHNoYWRvd3MgYWNyb3NzIHRoZSBsYW5kc2NhcGUhYFxuICAgICAgICA6IGhvc3RBbHQgPD0gMCAmJiBjb21wQWx0ID4gMFxuICAgICAgICAgID8gYFlvdXIgaG9zdCBzdW4gaGFzIHNldCwgYnV0ICR7Y29tcFN0YXIubmFtZX0gc2hpbmVzIGxpa2UgYSBkYXp6bGluZyBnb2xkZW4tb3JhbmdlIGJlYWNvbiAofiR7ZnVsbE1vb25zfVx1MDBENyBicmlnaHRlciB0aGFuIEVhcnRoJ3MgZnVsbCBNb29uKVx1MjAxNHRoZXJlIGlzIG5vIHRydWUgcGl0Y2gtYmxhY2sgbmlnaHQgcmlnaHQgbm93IWBcbiAgICAgICAgICA6IGhvc3RBbHQgPiAwXG4gICAgICAgICAgICA/IGAke2hvc3RTdGFyLm5hbWV9IGRvbWluYXRlcyB0aGUgZGF5dGltZSBza3kgd2hpbGUgJHtjb21wU3Rhci5uYW1lfSBpcyBjdXJyZW50bHkgYmVsb3cgdGhlIGhvcml6b24uYFxuICAgICAgICAgICAgOiBgQm90aCBicmlnaHQgc3RhcnMgYXJlIHRlbXBvcmFyaWx5IGJlbG93IHRoZSBob3Jpem9uLCBsZWF2aW5nIGRlZXAgc3BhY2UgYW5kIGZhaW50IGNyaW1zb24gUHJveGltYSB2aXNpYmxlIG92ZXJoZWFkLmA7XG5cbiAgICByZXR1cm4ge1xuICAgICAgaG9zdExhYmVsOiBgJHtob3N0U3Rhci5uYW1lfSBcdTAwQjcgJHtob3N0TWFnfSBtYWdgLFxuICAgICAgY29tcGFuaW9uTGFiZWw6IGAke2NvbXBTdGFyLm5hbWV9IFx1MDBCNyAke2NvbXBNYWd9IG1hZ2AsXG4gICAgICBuaWdodEJyaWdodG5lc3NMYWJlbDogYH4ke2Z1bGxNb29uc31cdTAwRDcgRnVsbCBNb29uYCxcbiAgICAgIGV4cGxhaW5lcjogc2t5UGhhc2VEZXNjLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBnZXRNYXN0ZXJ5UmFuayxcbiAgR0xPU1NBUlksXG4gIE1JU1NJT05TLFxuICBPUkJJVF9UT09MUyxcbiAgUExBTkVUX1RZUEVTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vYXN0cm9ub215RGF0YSc7XG5pbXBvcnQgeyBPcnJlcnlBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IE9ycmVyeVNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL09ycmVyeVNjZW5lJztcbmltcG9ydCB7IFNreVZpZXdSZW5kZXJlciB9IGZyb20gJy4uL3NreVZpZXcnO1xuaW1wb3J0IHsgc2F2ZU1hc3RlcnlEYXRhIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQge1xuICBHbG9zc2FyeUtleSxcbiAgTWFzdGVyeVNhdmVEYXRhLFxuICBQbGFuZXRUeXBlSWQsXG4gIFBsb3R0ZWRQbGFuZXQsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IE9ycmVyeVNjZW5lO1xuICBwcml2YXRlIGF1ZGlvOiBPcnJlcnlBdWRpbztcbiAgcHVibGljIG1hc3Rlcnk6IE1hc3RlcnlTYXZlRGF0YTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdWlSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSYW5rOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRYcEZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFllYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE1pc3Npb25UZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5WaWV3VG9nZ2xlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZFRvZ2dsZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmbGFyZUFsZXJ0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeVBvcHVwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3B1cFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3B1cEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvcHVwTm90ZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkb2NrQ29udGVudDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVG9nZ2xlRG9jazogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGFiT3JiaXQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRhYkZseWJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0YWJNYXN0ZXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBwYW5lbE9yYml0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYW5lbEZseWJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYW5lbE1hc3Rlcnk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuSG9zdEE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkhvc3RCOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBvcmJpdFN0YXR1c0NoaXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclJhZGl1czogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJFY2M6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsUmFkaXVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxFY2M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBsYW5ldEJ0bnM6IFJlY29yZDxQbGFuZXRUeXBlSWQsIEhUTUxCdXR0b25FbGVtZW50PjtcblxuICBwcml2YXRlIGJ0blJvdXRlQmluYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Sb3V0ZUdyYW5kOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0b29sQnRuczogUmVjb3JkPFRvb2xJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+O1xuICBwcml2YXRlIGZseWJ5VGVsZW1ldHJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmbGFyZUZvcmVjYXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uQ2FyZExpc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFN0ZXBzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRUaXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dFByZXY6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dE5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcEluZGV4ID0gMDtcblxuICBwcml2YXRlIHNreU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBza3lSZW5kZXJlcjogU2t5Vmlld1JlbmRlcmVyO1xuICBwcml2YXRlIHNreVRpbWVTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2t5VGltZVZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2t5UGxheTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2t5SG9zdFN0YXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNreUNvbXBTdGF0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBza3lOaWdodFN0YXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNreUV4cGxhaW5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2t5TW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2t5UGxheWluZyA9IHRydWU7XG4gIHByaXZhdGUgc2t5TG9jYWxIb3VyID0gMTMuODtcbiAgcHJpdmF0ZSBza3lSYWZJZCA9IDA7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZG9ja0NvbGxhcHNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBvcHVwVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBPcnJlcnlTY2VuZSwgYXVkaW86IE9ycmVyeUF1ZGlvLCBpbml0aWFsTWFzdGVyeTogTWFzdGVyeVNhdmVEYXRhKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm1hc3RlcnkgPSBpbml0aWFsTWFzdGVyeTtcblxuICAgIGNvbnN0ICQgPSA8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCA9PiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCkgYXMgVDtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9ICQoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnVpUm9vdCA9ICQoJ3VpLXJvb3QnKTtcbiAgICB0aGlzLmh1ZFJhbmsgPSAkKCdodWQtcmFuaycpO1xuICAgIHRoaXMuaHVkWHBGaWxsID0gJCgnaHVkLXhwLWZpbGwnKTtcbiAgICB0aGlzLmh1ZFllYXIgPSAkKCdodWQteWVhcicpO1xuICAgIHRoaXMuaHVkTWlzc2lvblRleHQgPSAkKCdodWQtbWlzc2lvbi10ZXh0Jyk7XG4gICAgdGhpcy5idG5WaWV3VG9nZ2xlID0gJCgnYnRuLXZpZXctdG9nZ2xlJyk7XG4gICAgdGhpcy5idG5TcGVlZFRvZ2dsZSA9ICQoJ2J0bi1zcGVlZC10b2dnbGUnKTtcbiAgICB0aGlzLmJ0bk11dGUgPSAkKCdidG4tbXV0ZScpO1xuXG4gICAgdGhpcy5mbGFyZUFsZXJ0ID0gJCgnZmxhcmUtYWxlcnQnKTtcbiAgICB0aGlzLmdsb3NzYXJ5UG9wdXAgPSAkKCdnbG9zc2FyeS1wb3B1cCcpO1xuICAgIHRoaXMucG9wdXBUaXRsZSA9ICQoJ3BvcHVwLXRlcm0tdGl0bGUnKTtcbiAgICB0aGlzLnBvcHVwQm9keSA9ICQoJ3BvcHVwLXRlcm0tYm9keScpO1xuICAgIHRoaXMucG9wdXBOb3RlID0gJCgncG9wdXAtdGVybS1ub3RlJyk7XG5cbiAgICB0aGlzLmRvY2tDb250ZW50ID0gJCgnZG9jay1jb250ZW50Jyk7XG4gICAgdGhpcy5idG5Ub2dnbGVEb2NrID0gJCgnYnRuLXRvZ2dsZS1kb2NrJyk7XG4gICAgdGhpcy50YWJPcmJpdCA9ICQoJ3RhYi1vcmJpdCcpO1xuICAgIHRoaXMudGFiRmx5YnkgPSAkKCd0YWItZmx5YnknKTtcbiAgICB0aGlzLnRhYk1hc3RlcnkgPSAkKCd0YWItbWFzdGVyeScpO1xuICAgIHRoaXMucGFuZWxPcmJpdCA9ICQoJ3BhbmVsLW9yYml0Jyk7XG4gICAgdGhpcy5wYW5lbEZseWJ5ID0gJCgncGFuZWwtZmx5YnknKTtcbiAgICB0aGlzLnBhbmVsTWFzdGVyeSA9ICQoJ3BhbmVsLW1hc3RlcnknKTtcblxuICAgIHRoaXMuYnRuSG9zdEEgPSAkKCdidG4taG9zdC1hJyk7XG4gICAgdGhpcy5idG5Ib3N0QiA9ICQoJ2J0bi1ob3N0LWInKTtcbiAgICB0aGlzLm9yYml0U3RhdHVzQ2hpcCA9ICQoJ29yYml0LXN0YXR1cy1jaGlwJyk7XG4gICAgdGhpcy5zbGlkZXJSYWRpdXMgPSAkKCdzbGlkZXItcmFkaXVzJyk7XG4gICAgdGhpcy5zbGlkZXJFY2MgPSAkKCdzbGlkZXItZWNjJyk7XG4gICAgdGhpcy52YWxSYWRpdXMgPSAkKCd2YWwtcmFkaXVzJyk7XG4gICAgdGhpcy52YWxFY2MgPSAkKCd2YWwtZWNjJyk7XG4gICAgdGhpcy5wbGFuZXRCdG5zID0ge1xuICAgICAgdGVycmVzdHJpYWw6ICQoJ2J0bi1wbGFuZXQtdGVycmVzdHJpYWwnKSxcbiAgICAgIHN1cGVyZWFydGg6ICQoJ2J0bi1wbGFuZXQtc3VwZXJlYXJ0aCcpLFxuICAgICAgaWNld29ybGQ6ICQoJ2J0bi1wbGFuZXQtaWNld29ybGQnKSxcbiAgICB9O1xuXG4gICAgdGhpcy5idG5Sb3V0ZUJpbmFyeSA9ICQoJ2J0bi1yb3V0ZS1iaW5hcnknKTtcbiAgICB0aGlzLmJ0blJvdXRlR3JhbmQgPSAkKCdidG4tcm91dGUtZ3JhbmQnKTtcbiAgICB0aGlzLnRvb2xCdG5zID0ge1xuICAgICAgc3RhbmRhcmQ6ICQoJ2J0bi10b29sLXN0YW5kYXJkJyksXG4gICAgICBzbGluZ3Nob3Q6ICQoJ2J0bi10b29sLXNsaW5nc2hvdCcpLFxuICAgICAgc29sYXJzYWlsOiAkKCdidG4tdG9vbC1zb2xhcnNhaWwnKSxcbiAgICB9O1xuICAgIHRoaXMuZmx5YnlUZWxlbWV0cnkgPSAkKCdmbHlieS10ZWxlbWV0cnknKTtcbiAgICB0aGlzLmZsYXJlRm9yZWNhc3QgPSAkKCdmbGFyZS1mb3JlY2FzdCcpO1xuICAgIHRoaXMubWlzc2lvbkNhcmRMaXN0ID0gJCgnbWlzc2lvbi1jYXJkLWxpc3QnKTtcblxuICAgIHRoaXMudHV0b3JpYWxNb2RhbCA9ICQoJ3R1dG9yaWFsLWNhcmQnKTtcbiAgICB0aGlzLnR1dFRpdGxlID0gJCgndHV0LXRpdGxlJyk7XG4gICAgdGhpcy50dXRTdGVwcyA9ICQoJ3R1dC1zdGVwcycpO1xuICAgIHRoaXMudHV0Qm9keSA9ICQoJ3R1dC1ib2R5Jyk7XG4gICAgdGhpcy50dXRUaXAgPSAkKCd0dXQtdGlwJyk7XG4gICAgdGhpcy5idG5UdXRQcmV2ID0gJCgnYnRuLXR1dC1wcmV2Jyk7XG4gICAgdGhpcy5idG5UdXROZXh0ID0gJCgnYnRuLXR1dC1uZXh0Jyk7XG5cbiAgICB0aGlzLnNreU1vZGFsID0gJCgnc2t5dmlldy1tb2RhbCcpO1xuICAgIHRoaXMuc2t5UmVuZGVyZXIgPSBuZXcgU2t5Vmlld1JlbmRlcmVyKCQ8SFRNTENhbnZhc0VsZW1lbnQ+KCdza3l2aWV3LWNhbnZhcycpKTtcbiAgICB0aGlzLnNreVRpbWVTbGlkZXIgPSAkKCdza3ktdGltZS1zbGlkZXInKTtcbiAgICB0aGlzLnNreVRpbWVWYWwgPSAkKCdza3ktdGltZS12YWwnKTtcbiAgICB0aGlzLmJ0blNreVBsYXkgPSAkKCdidG4tc2t5LXBsYXknKTtcbiAgICB0aGlzLnNreUhvc3RTdGF0ID0gJCgnc2t5LWhvc3Qtc3RhdCcpO1xuICAgIHRoaXMuc2t5Q29tcFN0YXQgPSAkKCdza3ktY29tcC1zdGF0Jyk7XG4gICAgdGhpcy5za3lOaWdodFN0YXQgPSAkKCdza3ktbmlnaHQtc3RhdCcpO1xuICAgIHRoaXMuc2t5RXhwbGFpbmVyID0gJCgnc2t5LWV4cGxhaW5lcicpO1xuICAgIHRoaXMuc2t5TW9kYWxUaXRsZSA9ICQoJ3NreS1tb2RhbC10aXRsZScpO1xuXG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsID0gJCgnZ2xvc3NhcnktbW9kYWwnKTtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdCA9ICQoJ2dsb3NzYXJ5LWxpc3QnKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgJCA9IChpZDogc3RyaW5nKSA9PiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG5cbiAgICAkKCdidG4tc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blZpZXdUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5zY2VuZS52aWV3U2NhbGUgPT09ICdiaW5hcnknID8gJ3N5c3RlbScgOiAnYmluYXJ5JztcbiAgICAgIHRoaXMuc2NlbmUuc2V0Vmlld1NjYWxlKG5leHQpO1xuICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3BlZWRUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBjb25zdCBzcGVlZHMgPSBbMSwgMywgMF07XG4gICAgICBjb25zdCBpZHggPSBzcGVlZHMuaW5kZXhPZih0aGlzLnNjZW5lLnRpbWVTY2FsZSk7XG4gICAgICB0aGlzLnNjZW5lLnRpbWVTY2FsZSA9IHNwZWVkc1soaWR4ICsgMSkgJSBzcGVlZHMubGVuZ3RoXTtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ0F1ZGlvJztcbiAgICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhbXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgJCgnYnRuLW9wZW4tZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgfSk7XG4gICAgJCgnYnRuLWNsb3NlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAkKCdidG4tb3Blbi10dXRvcmlhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsKDApO1xuICAgIH0pO1xuICAgICQoJ2J0bi10dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VUdXRvcmlhbCgpKTtcbiAgICB0aGlzLmJ0blR1dFByZXYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXBJbmRleCA+IDApIHRoaXMub3BlblR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwSW5kZXggLSAxKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXBJbmRleCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5vcGVuVHV0b3JpYWwodGhpcy50dXRvcmlhbFN0ZXBJbmRleCArIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jbG9zZVR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAkKCdidG4tZGlzbWlzcy1wb3B1cCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlQb3B1cC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIERvY2sgdGFic1xuICAgIHRoaXMudGFiT3JiaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNldFRhYignb3JiaXQnKSk7XG4gICAgdGhpcy50YWJGbHlieS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2V0VGFiKCdmbHlieScpKTtcbiAgICB0aGlzLnRhYk1hc3RlcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNldFRhYignbWFzdGVyeScpKTtcblxuICAgIHRoaXMuYnRuVG9nZ2xlRG9jay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZG9ja0NvbGxhcHNlZCA9ICF0aGlzLmRvY2tDb2xsYXBzZWQ7XG4gICAgICB0aGlzLmRvY2tDb250ZW50LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuZG9ja0NvbGxhcHNlZCk7XG4gICAgICB0aGlzLmJ0blRvZ2dsZURvY2sudGV4dENvbnRlbnQgPSB0aGlzLmRvY2tDb2xsYXBzZWQgPyAnU2hvdycgOiAnSGlkZSc7XG4gICAgfSk7XG5cbiAgICAvLyBPcmJpdCBjb250cm9sc1xuICAgIHRoaXMuYnRuSG9zdEEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNjZW5lLmRyYWZ0SG9zdCA9ICdBJztcbiAgICAgIHRoaXMuc2NlbmUuZHJhZnRSYWRpdXNBVSA9IDEuMjU7XG4gICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuSG9zdEIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNjZW5lLmRyYWZ0SG9zdCA9ICdCJztcbiAgICAgIHRoaXMuc2NlbmUuZHJhZnRSYWRpdXNBVSA9IDAuODtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgfSk7XG5cbiAgICAoWyd0ZXJyZXN0cmlhbCcsICdzdXBlcmVhcnRoJywgJ2ljZXdvcmxkJ10gYXMgUGxhbmV0VHlwZUlkW10pLmZvckVhY2goKHB0KSA9PiB7XG4gICAgICB0aGlzLnBsYW5ldEJ0bnNbcHRdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5tYXN0ZXJ5LnhwIDwgUExBTkVUX1RZUEVTW3B0XS51bmxvY2tYUCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2FybicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2NlbmUuZHJhZnRQbGFuZXRUeXBlID0gcHQ7XG4gICAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyUmFkaXVzLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5kcmFmdFJhZGl1c0FVID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlclJhZGl1cy52YWx1ZSk7XG4gICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyRWNjLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5kcmFmdEVjY2VudHJpY2l0eSA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJFY2MudmFsdWUpO1xuICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB9KTtcblxuICAgICQoJ2J0bi1kZXBsb3ktcGxhbmV0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5kZXBsb3lEcmFmdFBsYW5ldCgpO1xuICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB9KTtcblxuICAgICQoJ2J0bi1vcGVuLXNreXZpZXcnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5Ta3lWaWV3KCkpO1xuICAgICQoJ2J0bi1xdWljay1za3l2aWV3Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuU2t5VmlldygpKTtcbiAgICAkKCdidG4tY2xvc2Utc2t5dmlldycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VTa3lWaWV3KCkpO1xuXG4gICAgdGhpcy5za3lUaW1lU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5za3lMb2NhbEhvdXIgPSBwYXJzZUZsb2F0KHRoaXMuc2t5VGltZVNsaWRlci52YWx1ZSk7XG4gICAgICB0aGlzLnNreVBsYXlpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuU2t5UGxheS50ZXh0Q29udGVudCA9ICdQbGF5IERheSBDeWNsZSc7XG4gICAgICB0aGlzLmJ0blNreVBsYXkuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICB0aGlzLnJlbmRlclNreUZyYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNreVBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNreVBsYXlpbmcgPSAhdGhpcy5za3lQbGF5aW5nO1xuICAgICAgdGhpcy5idG5Ta3lQbGF5LnRleHRDb250ZW50ID0gdGhpcy5za3lQbGF5aW5nID8gJ1BhdXNlIERheSBDeWNsZScgOiAnUGxheSBEYXkgQ3ljbGUnO1xuICAgICAgdGhpcy5idG5Ta3lQbGF5LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2t5UGxheWluZyk7XG4gICAgfSk7XG5cbiAgICAvLyBGbHlieSBjb250cm9sc1xuICAgIHRoaXMuYnRuUm91dGVCaW5hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNjZW5lLmRyYWZ0Um91dGUgPSAnYmluYXJ5JztcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Sb3V0ZUdyYW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5kcmFmdFJvdXRlID0gJ2dyYW5kJztcbiAgICAgIHRoaXMuc2NlbmUuc2V0Vmlld1NjYWxlKCdzeXN0ZW0nKTtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgfSk7XG5cbiAgICAoWydzdGFuZGFyZCcsICdzbGluZ3Nob3QnLCAnc29sYXJzYWlsJ10gYXMgVG9vbElkW10pLmZvckVhY2goKHRvb2wpID0+IHtcbiAgICAgIHRoaXMudG9vbEJ0bnNbdG9vbF0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLm1hc3RlcnkueHAgPCBPUkJJVF9UT09MU1t0b29sXS51bmxvY2tYUCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2FybicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2NlbmUuZHJhZnRUb29sID0gdG9vbDtcbiAgICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgJCgnYnRuLWxhdW5jaC1wcm9iZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUubGF1bmNoUHJvYmUoKTtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0cmlnZ2VyU2hpZWxkID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5hY3RpdmF0ZVB1bHNlU2hpZWxkKCk7XG4gICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIH07XG4gICAgJCgnYnRuLXNoaWVsZC1wcm9iZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHRyaWdnZXJTaGllbGQpO1xuICAgICQoJ2J0bi1wdWxzZS1zaGllbGQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB0cmlnZ2VyU2hpZWxkKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NlbmUuaXNQbGF5aW5nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2hpbWUnKTtcbiAgICB0aGlzLnNjZW5lLmlzUGxheWluZyA9IHRydWU7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBpZiAoIXRoaXMubWFzdGVyeS50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsKDApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyaWdnZXJHbG9zc2FyeSgnYmFyeWNlbnRlcicpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHVibGljIHNldFRhYih0YWI6ICdvcmJpdCcgfCAnZmx5YnknIHwgJ21hc3RlcnknKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuc2NlbmUuYWN0aXZlVGFiID0gdGFiO1xuICAgIHRoaXMuZG9ja0NvbGxhcHNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZG9ja0NvbnRlbnQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5idG5Ub2dnbGVEb2NrLnRleHRDb250ZW50ID0gJ0hpZGUnO1xuICAgIHRoaXMudGFiT3JiaXQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGFiID09PSAnb3JiaXQnKTtcbiAgICB0aGlzLnRhYkZseWJ5LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRhYiA9PT0gJ2ZseWJ5Jyk7XG4gICAgdGhpcy50YWJNYXN0ZXJ5LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRhYiA9PT0gJ21hc3RlcnknKTtcbiAgICB0aGlzLnBhbmVsT3JiaXQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGFiICE9PSAnb3JiaXQnKTtcbiAgICB0aGlzLnBhbmVsRmx5YnkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGFiICE9PSAnZmx5YnknKTtcbiAgICB0aGlzLnBhbmVsTWFzdGVyeS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0YWIgIT09ICdtYXN0ZXJ5Jyk7XG4gICAgaWYgKHRhYiA9PT0gJ2ZseWJ5Jykge1xuICAgICAgdGhpcy50cmlnZ2VyR2xvc3NhcnkoJ2RlbHRhX3YnKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuVHV0b3JpYWwoc3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IHN0ZXA7XG4gICAgY29uc3QgaXRlbSA9IFRVVE9SSUFMX1NURVBTW3N0ZXBdO1xuICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBpdGVtLnRpdGxlO1xuICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IGl0ZW0uYm9keTtcbiAgICB0aGlzLnR1dFRpcC50ZXh0Q29udGVudCA9IGl0ZW0udGlwO1xuICAgIHRoaXMudHV0U3RlcHMuaW5uZXJIVE1MID0gVFVUT1JJQUxfU1RFUFMubWFwKFxuICAgICAgKF8sIGkpID0+XG4gICAgICAgIGA8ZGl2IGNsYXNzPVwic3RlcC1waWxsICR7aSA8IHN0ZXAgPyAnZG9uZScgOiBpID09PSBzdGVwID8gJ2N1cnJlbnQnIDogJyd9XCI+PC9kaXY+YCxcbiAgICApLmpvaW4oJycpO1xuICAgIHRoaXMuYnRuVHV0UHJldi5kaXNhYmxlZCA9IHN0ZXAgPT09IDA7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID1cbiAgICAgIHN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnU3RhcnQgRXhwbG9yaW5nIScgOiAnTmV4dCBTdGVwJztcbiAgICB0aGlzLmdsb3NzYXJ5UG9wdXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHdpbmRvdy5pbm5lckhlaWdodCA8IDU0MCkge1xuICAgICAgdGhpcy5kb2NrQ29sbGFwc2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZG9ja0NvbnRlbnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0blRvZ2dsZURvY2sudGV4dENvbnRlbnQgPSAnU2hvdyc7XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLmRvY2tDb2xsYXBzZWQpIHtcbiAgICAgIHRoaXMuZG9ja0NvbGxhcHNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5kb2NrQ29udGVudC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuVG9nZ2xlRG9jay50ZXh0Q29udGVudCA9ICdIaWRlJztcbiAgICB9XG4gICAgaWYgKCF0aGlzLm1hc3RlcnkudHV0b3JpYWxEb25lKSB7XG4gICAgICB0aGlzLm1hc3RlcnkudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICAgIHZvaWQgc2F2ZU1hc3RlcnlEYXRhKHRoaXMubWFzdGVyeSk7XG4gICAgICB0aGlzLnRyaWdnZXJHbG9zc2FyeSgnYmFyeWNlbnRlcicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyR2xvc3Nhcnkoa2V5OiBHbG9zc2FyeUtleSwgZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5tYXN0ZXJ5LmRpc2NvdmVyZWRUZXJtcy5pbmNsdWRlcyhrZXkpKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLm1hc3RlcnkuZGlzY292ZXJlZFRlcm1zLmluY2x1ZGVzKGtleSkpIHtcbiAgICAgIHRoaXMubWFzdGVyeS5kaXNjb3ZlcmVkVGVybXMucHVzaChrZXkpO1xuICAgICAgdm9pZCBzYXZlTWFzdGVyeURhdGEodGhpcy5tYXN0ZXJ5KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuICAgIGNvbnN0IHRlcm0gPSBHTE9TU0FSWVtrZXldO1xuICAgIHRoaXMucG9wdXBUaXRsZS50ZXh0Q29udGVudCA9IHRlcm0udGl0bGU7XG4gICAgdGhpcy5wb3B1cEJvZHkudGV4dENvbnRlbnQgPSB0ZXJtLnBsYWluRGVmaW5pdGlvbjtcbiAgICB0aGlzLnBvcHVwTm90ZS50ZXh0Q29udGVudCA9IGBSZWFsLVdvcmxkIENvbm5lY3Rpb246ICR7dGVybS5yZWFsV29ybGROb3RlfWA7XG4gICAgdGhpcy5nbG9zc2FyeVBvcHVwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2hpbWUnLCAwLjU1KTtcblxuICAgIGlmICh0aGlzLnBvcHVwVGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5wb3B1cFRpbWVyKTtcbiAgICB0aGlzLnBvcHVwVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmdsb3NzYXJ5UG9wdXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgMTA1MDApO1xuICB9XG5cbiAgcHVibGljIG9wZW5HbG9zc2FyeU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGtleXMgPSBPYmplY3Qua2V5cyhHTE9TU0FSWSkgYXMgR2xvc3NhcnlLZXlbXTtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSBrZXlzXG4gICAgICAubWFwKChrKSA9PiB7XG4gICAgICAgIGNvbnN0IHQgPSBHTE9TU0FSWVtrXTtcbiAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxoND4ke3QudGl0bGV9PC9oND5cbiAgICAgICAgICA8cD4ke3QucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICA8c21hbGw+UmVhbC1Xb3JsZCBTY2llbmNlOiAke3QucmVhbFdvcmxkTm90ZX08L3NtYWxsPlxuICAgICAgICA8L2Rpdj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgb3BlblNreVZpZXcoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjaGltZScpO1xuICAgIHRoaXMudHJpZ2dlckdsb3NzYXJ5KCd0d2luX2JlYWNvbnMnKTtcbiAgICB0aGlzLm1hc3Rlcnkuc2t5Vmlld3NPcGVuZWRDb3VudCArPSAxO1xuICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCdvcGVuX3NreV92aWV3Jyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5za3lNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlclNreUZyYW1lKCk7XG4gICAgdGhpcy5zdGFydFNreUxvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VTa3lWaWV3KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnNreU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnNreVJhZklkKSB7XG4gICAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnNreVJhZklkKTtcbiAgICAgIHRoaXMuc2t5UmFmSWQgPSAwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRTa3lMb29wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNreVJhZklkKSBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnNreVJhZklkKTtcbiAgICBjb25zdCB0aWNrID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2t5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2t5UGxheWluZykge1xuICAgICAgICB0aGlzLnNreUxvY2FsSG91ciA9ICh0aGlzLnNreUxvY2FsSG91ciArIDAuMDQ1KSAlIDI0O1xuICAgICAgICB0aGlzLnNreVRpbWVTbGlkZXIudmFsdWUgPSB0aGlzLnNreUxvY2FsSG91ci50b0ZpeGVkKDEpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJTa3lGcmFtZSgpO1xuICAgICAgdGhpcy5za3lSYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMuc2t5UmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNreUZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldFBsYW5ldDogUGxvdHRlZFBsYW5ldCA9XG4gICAgICB0aGlzLnNjZW5lLnBsYW5ldHNbdGhpcy5zY2VuZS5wbGFuZXRzLmxlbmd0aCAtIDFdID8/IHtcbiAgICAgICAgaWQ6ICdwcmV2aWV3JyxcbiAgICAgICAgbmFtZTogYFByZXZpZXcgV29ybGQgKCR7dGhpcy5zY2VuZS5kcmFmdEhvc3QgPT09ICdBJyA/ICdSaWdpbCBLZW50YXVydXMnIDogJ1RvbGltYW4nfSlgLFxuICAgICAgICBob3N0OiB0aGlzLnNjZW5lLmRyYWZ0SG9zdCxcbiAgICAgICAgcGxhbmV0VHlwZTogdGhpcy5zY2VuZS5kcmFmdFBsYW5ldFR5cGUsXG4gICAgICAgIHNlbWlNYWpvckFVOiB0aGlzLnNjZW5lLmRyYWZ0UmFkaXVzQVUsXG4gICAgICAgIGVjY2VudHJpY2l0eTogdGhpcy5zY2VuZS5kcmFmdEVjY2VudHJpY2l0eSxcbiAgICAgICAgYW5nbGVSYWQ6IDAsXG4gICAgICAgIHN0YWJpbGl0eTogdGhpcy5zY2VuZS5nZXREcmFmdFN0YWJpbGl0eSgpLFxuICAgICAgICBhbmd1bGFyU3BlZWQ6IDEsXG4gICAgICB9O1xuXG4gICAgdGhpcy5za3lNb2RhbFRpdGxlLnRleHRDb250ZW50ID0gYFR3aW4tQmVhY29uIFNreSBcdTAwQjcgJHt0YXJnZXRQbGFuZXQubmFtZX1gO1xuICAgIGNvbnN0IGhycyA9IE1hdGguZmxvb3IodGhpcy5za3lMb2NhbEhvdXIpO1xuICAgIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKCh0aGlzLnNreUxvY2FsSG91ciAtIGhycykgKiA2MCk7XG4gICAgdGhpcy5za3lUaW1lVmFsLnRleHRDb250ZW50ID0gYCR7U3RyaW5nKGhycykucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcobWlucykucGFkU3RhcnQoMiwgJzAnKX0gTG9jYWxgO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLnNreVJlbmRlcmVyLnJlbmRlcihcbiAgICAgIHRhcmdldFBsYW5ldCxcbiAgICAgIHRoaXMuc2t5TG9jYWxIb3VyLFxuICAgICAgdGhpcy5zY2VuZS5iaW5hcnlQaGFzZVJhZCxcbiAgICApO1xuICAgIHRoaXMuc2t5SG9zdFN0YXQudGV4dENvbnRlbnQgPSBzdGF0cy5ob3N0TGFiZWw7XG4gICAgdGhpcy5za3lDb21wU3RhdC50ZXh0Q29udGVudCA9IHN0YXRzLmNvbXBhbmlvbkxhYmVsO1xuICAgIHRoaXMuc2t5TmlnaHRTdGF0LnRleHRDb250ZW50ID0gc3RhdHMubmlnaHRCcmlnaHRuZXNzTGFiZWw7XG4gICAgdGhpcy5za3lFeHBsYWluZXIudGV4dENvbnRlbnQgPSBzdGF0cy5leHBsYWluZXI7XG4gIH1cblxuICBwdWJsaWMgYWRkWHAoYW1vdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2UmFuayA9IGdldE1hc3RlcnlSYW5rKHRoaXMubWFzdGVyeS54cCkucmFuaztcbiAgICB0aGlzLm1hc3RlcnkueHAgKz0gYW1vdW50O1xuICAgIGNvbnN0IG5ld1JhbmsgPSBnZXRNYXN0ZXJ5UmFuayh0aGlzLm1hc3RlcnkueHApLnJhbms7XG4gICAgaWYgKG5ld1JhbmsgIT09IHByZXZSYW5rKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ21hc3RlcnknKTtcbiAgICB9XG4gICAgdm9pZCBzYXZlTWFzdGVyeURhdGEodGhpcy5tYXN0ZXJ5KTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHVibGljIGNvbXBsZXRlTWlzc2lvbihpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWFzdGVyeS5jb21wbGV0ZWRNaXNzaW9ucy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICBjb25zdCBkZWYgPSBNSVNTSU9OUy5maW5kKChtKSA9PiBtLmlkID09PSBpZCk7XG4gICAgaWYgKCFkZWYpIHJldHVybjtcbiAgICB0aGlzLm1hc3RlcnkuY29tcGxldGVkTWlzc2lvbnMucHVzaChpZCk7XG4gICAgdGhpcy5hZGRYcChkZWYueHBSZXdhcmQpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbWFzdGVyeScpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZVBsYW5ldERlcGxveWVkKHBsOiBQbG90dGVkUGxhbmV0KTogdm9pZCB7XG4gICAgdGhpcy5tYXN0ZXJ5LnBsYW5ldHNQbG90dGVkQ291bnQgKz0gMTtcbiAgICB0aGlzLmFkZFhwKHBsLnN0YWJpbGl0eSA9PT0gJ2hhYml0YWJsZScgPyAzNSA6IDIwKTtcbiAgICBpZiAocGwuaG9zdCA9PT0gJ0EnICYmIHBsLnN0YWJpbGl0eSA9PT0gJ2hhYml0YWJsZScpIHtcbiAgICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCdwbG90X2Nlbl9hJyk7XG4gICAgfVxuICAgIGlmIChwbC5ob3N0ID09PSAnQicpIHtcbiAgICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCdwbG90X2Nlbl9iJyk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlUHJvYmVDb21wbGV0ZWQocm91dGU6ICdiaW5hcnknIHwgJ2dyYW5kJyk6IHZvaWQge1xuICAgIHRoaXMubWFzdGVyeS5mbHlieXNDb21wbGV0ZWRDb3VudCArPSAxO1xuICAgIHRoaXMuYWRkWHAocm91dGUgPT09ICdncmFuZCcgPyA1MCA6IDMwKTtcbiAgICBpZiAocm91dGUgPT09ICdiaW5hcnknKSB0aGlzLmNvbXBsZXRlTWlzc2lvbignZmx5YnlfYmluYXJ5Jyk7XG4gICAgaWYgKHJvdXRlID09PSAnZ3JhbmQnKSB0aGlzLmNvbXBsZXRlTWlzc2lvbignZmx5YnlfZ3JhbmQnKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUZsYXJlU2hpZWxkZWQoKTogdm9pZCB7XG4gICAgdGhpcy5tYXN0ZXJ5LmZsYXJlc1NoaWVsZGVkQ291bnQgKz0gMTtcbiAgICB0aGlzLmFkZFhwKDMwKTtcbiAgICB0aGlzLmNvbXBsZXRlTWlzc2lvbignc3Vydml2ZV9mbGFyZScpO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwdWJsaWMgcmVmcmVzaFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgcmFuaywgcGN0IH0gPSBnZXRNYXN0ZXJ5UmFuayh0aGlzLm1hc3RlcnkueHApO1xuICAgIHRoaXMuaHVkUmFuay50ZXh0Q29udGVudCA9IGAke3Jhbmt9IFx1MDBCNyAke3RoaXMubWFzdGVyeS54cH0gWFBgO1xuICAgIHRoaXMuaHVkWHBGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHBjdCkpfSVgO1xuICAgIHRoaXMuaHVkWWVhci50ZXh0Q29udGVudCA9IGBZciAke3RoaXMuc2NlbmUueWVhci50b0ZpeGVkKDEpfWA7XG5cbiAgICB0aGlzLmJ0blZpZXdUb2dnbGUudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zY2VuZS52aWV3U2NhbGUgPT09ICdiaW5hcnknID8gJ0Z1bGwgU3lzdGVtJyA6ICdJbm5lciBCaW5hcnknO1xuICAgIHRoaXMuYnRuVmlld1RvZ2dsZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNjZW5lLnZpZXdTY2FsZSA9PT0gJ3N5c3RlbScpO1xuICAgIHRoaXMuYnRuU3BlZWRUb2dnbGUudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zY2VuZS50aW1lU2NhbGUgPT09IDAgPyAnUGF1c2VkJyA6IGAke3RoaXMuc2NlbmUudGltZVNjYWxlfVx1MDBEN2A7XG5cbiAgICAvLyBOZXh0IGluY29tcGxldGUgbWlzc2lvbiBiYW5uZXJcbiAgICBjb25zdCBuZXh0TWlzc2lvbiA9IE1JU1NJT05TLmZpbmQoKG0pID0+ICF0aGlzLm1hc3RlcnkuY29tcGxldGVkTWlzc2lvbnMuaW5jbHVkZXMobS5pZCkpO1xuICAgIHRoaXMuaHVkTWlzc2lvblRleHQuaW5uZXJIVE1MID0gbmV4dE1pc3Npb25cbiAgICAgID8gYDxzdHJvbmc+R29hbDo8L3N0cm9uZz4gJHtuZXh0TWlzc2lvbi5kZXNjcmlwdGlvbn1gXG4gICAgICA6IGA8c3Ryb25nPkFsbCBNaXNzaW9ucyBDb21wbGV0ZSE8L3N0cm9uZz4gWW91IG1hc3RlcmVkIEFscGhhIENlbnRhdXJpIWA7XG5cbiAgICAvLyBGbGFyZSBhbGVydCB2aXNpYmlsaXR5XG4gICAgY29uc3QgaGFzQWN0aXZlRmxhcmUgPSB0aGlzLnNjZW5lLmZsYXJlcy5sZW5ndGggPiAwIHx8IHRoaXMuc2NlbmUuZmxhcmVXYXJuaW5nVGltZXIgPiAwO1xuICAgIHRoaXMuZmxhcmVBbGVydC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaGFzQWN0aXZlRmxhcmUpO1xuXG4gICAgLy8gT3JiaXQgY29udHJvbHMgc3luY1xuICAgIHRoaXMuYnRuSG9zdEEuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zY2VuZS5kcmFmdEhvc3QgPT09ICdBJyk7XG4gICAgdGhpcy5idG5Ib3N0Qi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNjZW5lLmRyYWZ0SG9zdCA9PT0gJ0InKTtcbiAgICB0aGlzLnNsaWRlclJhZGl1cy52YWx1ZSA9IHRoaXMuc2NlbmUuZHJhZnRSYWRpdXNBVS50b0ZpeGVkKDIpO1xuICAgIHRoaXMuc2xpZGVyRWNjLnZhbHVlID0gdGhpcy5zY2VuZS5kcmFmdEVjY2VudHJpY2l0eS50b0ZpeGVkKDIpO1xuICAgIHRoaXMudmFsUmFkaXVzLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY2VuZS5kcmFmdFJhZGl1c0FVLnRvRml4ZWQoMil9IEFVYDtcbiAgICB0aGlzLnZhbEVjYy50ZXh0Q29udGVudCA9IHRoaXMuc2NlbmUuZHJhZnRFY2NlbnRyaWNpdHkudG9GaXhlZCgyKTtcblxuICAgIGNvbnN0IHN0YWIgPSB0aGlzLnNjZW5lLmdldERyYWZ0U3RhYmlsaXR5KCk7XG4gICAgdGhpcy5vcmJpdFN0YXR1c0NoaXAuY2xhc3NOYW1lID0gYHN0YXR1cy1jaGlwICR7XG4gICAgICBzdGFiID09PSAnaGFiaXRhYmxlJ1xuICAgICAgICA/ICdzdGF0dXMtc3RhYmxlJ1xuICAgICAgICA6IHN0YWIgPT09ICdzYWZlJ1xuICAgICAgICAgID8gJ3N0YXR1cy13YXJuJ1xuICAgICAgICAgIDogJ3N0YXR1cy1kYW5nZXInXG4gICAgfWA7XG4gICAgdGhpcy5vcmJpdFN0YXR1c0NoaXAudGV4dENvbnRlbnQgPVxuICAgICAgc3RhYiA9PT0gJ2hhYml0YWJsZSdcbiAgICAgICAgPyAnSGFiaXRhYmxlIFMtVHlwZSdcbiAgICAgICAgOiBzdGFiID09PSAnc2FmZSdcbiAgICAgICAgICA/ICdTYWZlIFMtVHlwZSBPcmJpdCdcbiAgICAgICAgICA6ICdVbnN0YWJsZSEgVG9vIENsb3NlIHRvIFBhcnRuZXInO1xuXG4gICAgLy8gUGxhbmV0IHVubG9jayBidXR0b25zXG4gICAgKFsndGVycmVzdHJpYWwnLCAnc3VwZXJlYXJ0aCcsICdpY2V3b3JsZCddIGFzIFBsYW5ldFR5cGVJZFtdKS5mb3JFYWNoKChwdCkgPT4ge1xuICAgICAgY29uc3Qgc3BlYyA9IFBMQU5FVF9UWVBFU1twdF07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMubWFzdGVyeS54cCA+PSBzcGVjLnVubG9ja1hQO1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5wbGFuZXRCdG5zW3B0XTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhdW5sb2NrZWQpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHVubG9ja2VkICYmIHRoaXMuc2NlbmUuZHJhZnRQbGFuZXRUeXBlID09PSBwdCk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSB1bmxvY2tlZCA/IHNwZWMubGFiZWwgOiBgJHtzcGVjLmxhYmVsfSAoJHtzcGVjLnVubG9ja1hQfSBYUClgO1xuICAgIH0pO1xuXG4gICAgLy8gRmx5YnkgY29udHJvbHMgc3luY1xuICAgIHRoaXMuYnRuUm91dGVCaW5hcnkuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zY2VuZS5kcmFmdFJvdXRlID09PSAnYmluYXJ5Jyk7XG4gICAgdGhpcy5idG5Sb3V0ZUdyYW5kLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2NlbmUuZHJhZnRSb3V0ZSA9PT0gJ2dyYW5kJyk7XG5cbiAgICAoWydzdGFuZGFyZCcsICdzbGluZ3Nob3QnLCAnc29sYXJzYWlsJ10gYXMgVG9vbElkW10pLmZvckVhY2goKHQpID0+IHtcbiAgICAgIGNvbnN0IHNwZWMgPSBPUkJJVF9UT09MU1t0XTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5tYXN0ZXJ5LnhwID49IHNwZWMudW5sb2NrWFA7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnRvb2xCdG5zW3RdO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICF1bmxvY2tlZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdW5sb2NrZWQgJiYgdGhpcy5zY2VuZS5kcmFmdFRvb2wgPT09IHQpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gdW5sb2NrZWQgPyBzcGVjLmxhYmVsIDogYCR7c3BlYy5sYWJlbH0gKCR7c3BlYy51bmxvY2tYUH0gWFApYDtcbiAgICB9KTtcblxuICAgIGNvbnN0IGFjdGl2ZVRvb2wgPSBPUkJJVF9UT09MU1t0aGlzLnNjZW5lLmRyYWZ0VG9vbF07XG4gICAgdGhpcy5mbHlieVRlbGVtZXRyeS50ZXh0Q29udGVudCA9IGBTcGVlZDogJHthY3RpdmVUb29sLnNwZWVkQ31jIFx1MDBCNyBcdTAzOTR2OiAke2FjdGl2ZVRvb2wuZGVsdGFWfSBrbS9zYDtcbiAgICB0aGlzLmZsYXJlRm9yZWNhc3QuY2xhc3NOYW1lID0gYHN0YXR1cy1jaGlwICR7XG4gICAgICBoYXNBY3RpdmVGbGFyZSA/ICdzdGF0dXMtZGFuZ2VyJyA6ICdzdGF0dXMtc3RhYmxlJ1xuICAgIH1gO1xuICAgIHRoaXMuZmxhcmVGb3JlY2FzdC50ZXh0Q29udGVudCA9IGhhc0FjdGl2ZUZsYXJlXG4gICAgICA/ICdQcm94aW1hIEZsYXJlOiBBQ1RJVkUhJ1xuICAgICAgOiAnUHJveGltYSBGbGFyZTogQ2FsbSc7XG5cbiAgICAvLyBNaXNzaW9ucyBsaXN0XG4gICAgdGhpcy5taXNzaW9uQ2FyZExpc3QuaW5uZXJIVE1MID0gTUlTU0lPTlMubWFwKChtKSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5tYXN0ZXJ5LmNvbXBsZXRlZE1pc3Npb25zLmluY2x1ZGVzKG0uaWQpO1xuICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwibWlzc2lvbi1pdGVtICR7ZG9uZSA/ICdkb25lJyA6ICcnfVwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxzdHJvbmc+JHtkb25lID8gJ1x1MjcxMyAnIDogJyd9JHttLnRpdGxlfTwvc3Ryb25nPjxiciAvPlxuICAgICAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6I2M3YzFkNjtmb250LXNpemU6MTJweDtcIj4ke20uZGVzY3JpcHRpb259PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjoke2RvbmUgPyAnIzQ0ZTVhMCcgOiAnI2ZmY2E1Nyd9O2ZvbnQtd2VpZ2h0OjcwMDt3aGl0ZS1zcGFjZTpub3dyYXA7XCI+KyR7bS54cFJld2FyZH0gWFA8L3NwYW4+XG4gICAgICA8L2Rpdj5gO1xuICAgIH0pLmpvaW4oJycpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ1daLE1BQU0sUUFBa0M7QUFBQSxJQUM3QyxHQUFHO0FBQUEsTUFDRCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixrQkFBa0I7QUFBQSxNQUNsQixrQkFBa0I7QUFBQSxNQUNsQixrQkFBa0I7QUFBQSxNQUNsQixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsR0FBRztBQUFBLE1BQ0QsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osY0FBYztBQUFBLE1BQ2QsV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFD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QUEsUUFDMUI7QUFDQSxZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLFNBQVM7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLFNBQVM7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxvQkFBb0I7QUFDbEIsZUFBTyxZQUFZLGtCQUFrQixNQUFNO0FBQUEsTUFDN0M7QUFBQSxNQUNBLHFCQUFxQjtBQUNuQixvQkFBWSxZQUFZO0FBQ3hCLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxjQUFjO0FBQ1osWUFBSSxZQUFZO0FBQUEsTUFDbEI7QUFBQSxNQUNBLGVBQWU7QUFDYixvQkFBWSxrQkFBa0IsR0FBRztBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUdkLFNBQUs7QUFBQSxFQUNQO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
