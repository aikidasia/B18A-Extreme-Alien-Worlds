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

  // src/data/education.ts
  var GLOSSARY = [
    {
      key: "phase_curve",
      term: "Phase Curve",
      definition: "A graph showing how the total brightness of a planet changes as it orbits its star and shows us different sides\u2014just like the phases of Earth\u2019s Moon.",
      analogy: "Imagine holding a warm lamp-lit basketball in a dark room and walking around it. Even from far away, you can tell which side is brightest by watching the glow rise and fall.",
      mission: "Measured by Spitzer, Hubble, and the James Webb Space Telescope (JWST)."
    },
    {
      key: "tidally_locked",
      term: "Tidally Locked",
      definition: "When a planet\u2019s spin matches its orbit so the exact same side always faces its star (permanent day) and the opposite side faces deep space (permanent night).",
      analogy: "Earth\u2019s Moon is tidally locked to Earth\u2014that is why we always see the same face of the Moon in the night sky.",
      mission: 'Most close-orbiting "Hot Jupiter" exoplanets are tidally locked.'
    },
    {
      key: "substellar_point",
      term: "Substellar Point (0\xB0 Longitude)",
      definition: "The spot on a planet where the host star hangs directly overhead at high noon, receiving the strongest starlight.",
      analogy: 'Think of it as the "permanent noon" bullseye on a tidally locked planet.',
      mission: "Maps of tidally locked worlds place 0\xB0 longitude right at the Substellar Point."
    },
    {
      key: "jet_stream",
      term: "Eastward Jet Stream (Hotspot Shift)",
      definition: "Super-fast winds blowing thousands of miles per hour around the equator that push the hottest air east of the Substellar Point.",
      analogy: "Like blowing across the top of a hot cup of soup\u2014the warmest steam drifts downwind instead of staying straight in the middle!",
      mission: "First mapped on HD 189733b, where the hotspot sits ~30\xB0\u201340\xB0 East of noon."
    },
    {
      key: "morning_clouds",
      term: "Morning Cloud Deck",
      definition: 'Bright, reflective clouds made of tiny mineral droplets (like liquid rock or silicates) that form on the cooler western "morning" side of a hot exoplanet.',
      analogy: "Just like cool morning fog forms before sunrise on Earth, alien mineral clouds condense where hot nightside winds cool down.",
      mission: "Kepler-7b revealed huge reflective cloud decks covering its western hemisphere."
    },
    {
      key: "infrared",
      term: "Infrared Light (Thermal Glow)",
      definition: "A kind of light invisible to human eyes that warm objects glow with. Hotter regions shine much brighter in infrared than cooler regions.",
      analogy: "Thermal night-vision cameras use infrared light to see warm animals or heat leaks in a dark house.",
      mission: "JWST observes in infrared so exoplanets shine brighter compared to their stars."
    },
    {
      key: "adaptive_optics",
      term: "Adaptive Optics (Deformable Mirrors)",
      definition: 'Special flexible telescope mirrors on Earth that bend hundreds of times per second to cancel out the blurry "twinkling" caused by Earth\u2019s moving air.',
      analogy: "Like noise-canceling headphones, but for starlight\u2014the mirror creates the exact opposite wiggle to flatten out atmospheric jitter!",
      mission: "Used at giant mountain observatories like the Very Large Telescope (VLT) and Keck."
    },
    {
      key: "secondary_eclipse",
      term: "Secondary Eclipse (Ingress & Egress)",
      definition: "The moment an exoplanet slides behind its host star (Ingress) and then peeks back out on the other side (Egress).",
      analogy: "Like slowly sliding a curtain across a glowing painting\u2014watching how fast the brightness drops tells you exactly where the brightest spots are, slice by slice!",
      mission: "Eclipse mapping lets astronomers resolve both latitude (north\u2013south) and longitude (east\u2013west)."
    },
    {
      key: "inverse_mapping",
      term: "Inverse Mapping",
      definition: "Working backward from a 1D brightness wave (the data) to reconstruct a 2D picture of the planet\u2019s weather.",
      analogy: "Like figuring out the shape of an object by studying its shadow from every angle.",
      mission: "Core technique of modern exoplanet meteorology."
    }
  ];
  var STAGES = [
    {
      id: 1,
      code: "STAGE 1",
      name: "HD-189b: Scorching Super-Rotator",
      subtitle: "Phase Curves & Eastward Jet Streams",
      targetAccuracy: 90,
      unlocksClouds: false,
      hasAdaptiveOptics: false,
      hasEclipseSlicer: false,
      aoTargetFreq: 50,
      aoTargetDamp: 50,
      starColor: "#fbbf24",
      starCoreColor: "#fef9c3",
      discoveryTitle: "Super-Rotating Jet Stream Discovered!",
      discoverySummary: "You inverted the 1-pixel phase curve and uncovered a scorching 2,100 K hotspot blown +35\xB0 East of the Substellar Point!",
      realWorldNote: "Real astronomers made this exact discovery on exoplanet HD 189733b using the Spitzer Space Telescope: because the infrared peak arrived BEFORE the secondary eclipse, they proved supersonic 5,000 mph winds were pushing heat eastward!",
      wizardSteps: [
        {
          badge: "TUTORIAL \u2022 STEP 1 OF 3",
          title: "Smaller Than One Single Pixel!",
          body: "Look at the top-left panel: our exoplanet HD-189b is 64 light-years away. Even to a giant space telescope, it is a single glowing dot\u2014a 1\xD71 pixel! Yet we can still map its weather by tracking how its infrared glow rises and falls as it orbits.",
          analogy: "Think of walking around a warm campfire with your eyes closed: you can still tell which side is hottest just by feeling the warmth rise and fall!",
          vocabKeys: ["tidally_locked", "infrared"],
          highlightPanel: "orbital"
        },
        {
          badge: "TUTORIAL \u2022 STEP 2 OF 3",
          title: "Read the Optics Wave Oscilloscope",
          body: "In the bottom-left Oscilloscope, the glowing cyan wave is the Observed Phase Curve from the telescope. Notice how the brightness peaks BEFORE Phase 0.50 (Secondary Eclipse)\u2014that is a clue that the hottest spot is pushed East of 0\xB0!",
          analogy: "When the orange Model Curve lines up right on top of the cyan Observed Curve, your weather map matches the real planet!",
          vocabKeys: ["phase_curve", "jet_stream"],
          highlightPanel: "scope"
        },
        {
          badge: "TUTORIAL \u2022 STEP 3 OF 3",
          title: "Paint the Alien Weather Map",
          body: "Drag across the Exoplanet Weather Map on the right with the Heat + brush to paint the scorching hotspot (and Cool - if you paint too much). Watch your orange Model Curve shift in real time. Reach 90% Match to lock in your discovery!",
          analogy: "Tip: 0\xB0 is permanent noon (Substellar Point). Try painting a bright equatorial hotspot shifted slightly East (toward +35\xB0) and keeping the nightside (-180\xB0 / +180\xB0) cool!",
          vocabKeys: ["substellar_point", "inverse_mapping"],
          highlightPanel: "map"
        }
      ]
    },
    {
      id: 2,
      code: "STAGE 2",
      name: "Kepler-7b: Morning Cloud Deck",
      subtitle: "Reflective Clouds on the Western Terminator",
      targetAccuracy: 90,
      unlocksClouds: true,
      hasAdaptiveOptics: false,
      hasEclipseSlicer: false,
      aoTargetFreq: 50,
      aoTargetDamp: 50,
      starColor: "#fde047",
      starCoreColor: "#ffffff",
      discoveryTitle: "Alien Morning Cloud Deck Mapped!",
      discoverySummary: "You combined thermal heat mapping with reflective mineral clouds on the cooler western morning hemisphere (-110\xB0 to -20\xB0), explaining the lopsided dip in the phase curve!",
      realWorldNote: 'On the real exoplanet Kepler-7b, astronomers used Kepler and Spitzer together to discover huge, bright clouds covering the western "morning" half of the planet, while the eastern "evening" half stays clear and blazing hot.',
      wizardSteps: [
        {
          badge: "NEW SYSTEM UNLOCKED \u2022 CLOUDS",
          title: "Reflective Morning Clouds",
          body: 'New tool unlocked: Cloud + and Clear Cloud! On hot exoplanets, vaporized rock and minerals blow around to the cooler western "morning" side (-90\xB0 longitude) and condense into thick, reflective cloud decks.',
          analogy: "Like cool morning fog blanketing a valley before sunrise, thick clouds trap heat below and make the morning side look dimmer in infrared\u2014creating a dip after Phase 0.50!",
          vocabKeys: ["morning_clouds", "phase_curve"],
          highlightPanel: "map"
        },
        {
          badge: "STAGE 2 OBJECTIVE",
          title: "Balance Heat & Clouds",
          body: "First paint the hot dayside and eastward jet stream (+30\xB0 East) with Heat +. Then switch to the Cloud + brush and paint a cloud deck across the morning side (-110\xB0 to -20\xB0) until your orange wave hugs the cyan Observed Curve at \u226590%!",
          analogy: "Hint: If your orange curve is too high between Phase 0.60 and 0.85, add more reflective clouds on the morning (-90\xB0) side!",
          vocabKeys: ["substellar_point", "jet_stream"],
          highlightPanel: "scope"
        }
      ]
    },
    {
      id: 3,
      code: "STAGE 3",
      name: "WASP-43b: Ground Array & Mirrors",
      subtitle: "Adaptive Optics Atmospheric De-Jittering",
      targetAccuracy: 90,
      unlocksClouds: true,
      hasAdaptiveOptics: true,
      hasEclipseSlicer: false,
      aoTargetFreq: 74,
      aoTargetDamp: 62,
      starColor: "#fb923c",
      starCoreColor: "#ffedd5",
      discoveryTitle: "Ground Array Signal Cleared & Inverted!",
      discoverySummary: "You tuned the mountain observatory\u2019s Adaptive Optics deformable mirrors to cancel Earth\u2019s atmospheric turbulence, then mapped WASP-43b\u2019s intense dayside-nightside contrast and morning clouds!",
      realWorldNote: "Giant mountain observatories like the Very Large Telescope (VLT) in Chile fire laser guide stars into the sky and flex thin glass mirrors 1,000 times per second to undo the twinkling of Earth\u2019s atmosphere.",
      wizardSteps: [
        {
          badge: "NEW TOOL UNLOCKED \u2022 ADAPTIVE OPTICS",
          title: "Taming Earth\u2019s Twinkling Air",
          body: "You are now observing from a Ground Telescope Array high on a desert mountain! Look at the cyan Observed Curve\u2014Earth\u2019s turbulent air is making the signal jitter wildly.",
          analogy: "It is like trying to read a street sign through shimmering heat waves over a summer highway. Adaptive Optics mirrors bend in real time to cancel the shimmer!",
          vocabKeys: ["adaptive_optics", "infrared"],
          highlightPanel: "scope"
        },
        {
          badge: "STAGE 3 OBJECTIVE",
          title: "Tune the Deformable Mirrors First",
          body: "Slide the AO Mirror Freq and Damping controls under the Oscilloscope until the jitter drops and the badge turns green (AO LOCKED). Once the cyan wave is crystal clear, paint WASP-43b\u2019s scorching eastern hotspot and chilly cloudy nightside to reach \u226590%!",
          analogy: "Watch the cyan wave steady itself as you approach the sweet spot on both sliders!",
          vocabKeys: ["adaptive_optics", "inverse_mapping"],
          highlightPanel: "scope"
        }
      ]
    },
    {
      id: 4,
      code: "STAGE 4",
      name: "HD-209b: Eclipse Slicer Finale",
      subtitle: "Secondary Eclipse Ingress & Egress Mapping",
      targetAccuracy: 90,
      unlocksClouds: true,
      hasAdaptiveOptics: true,
      hasEclipseSlicer: true,
      aoTargetFreq: 38,
      aoTargetDamp: 80,
      starColor: "#facc15",
      starCoreColor: "#fefce8",
      discoveryTitle: "Full 2D Eclipse Weather Map Complete!",
      discoverySummary: "Master Astronomer! By combining Adaptive Optics, full-orbit Phase Curves, and Secondary Eclipse Ingress/Egress slicing, you resolved both longitude AND latitude\u2014pinpointing an equatorial jet stream plus cool polar cloud caps!",
      realWorldNote: "Eclipse mapping with JWST is how astronomers create true 2D latitude-and-longitude weather maps of planets hundreds of light-years away, without ever resolving a single pixel!",
      wizardSteps: [
        {
          badge: "FINAL TOOL UNLOCKED \u2022 ECLIPSE SLICER",
          title: "Slicing the Planet Behind Its Star",
          body: "A normal phase curve blends north and south latitudes together. To map latitude too, astronomers zoom into the Secondary Eclipse\u2014when the star\u2019s curved edge sweeps across the planet during Ingress (hiding) and Egress (reappearing)!",
          analogy: "Imagine sliding a curved curtain across a glowing lantern: the exact shape of the dimming curve reveals whether the glow is concentrated near the equator or spread toward the poles!",
          vocabKeys: ["secondary_eclipse", "inverse_mapping"],
          highlightPanel: "scope"
        },
        {
          badge: "FINAL CHALLENGE",
          title: "Full Observatory Workflow",
          body: '1) Lock in the Adaptive Optics mirrors to clear atmospheric jitter. 2) Click "Eclipse Slicer" on the Oscilloscope to inspect the zoomed Ingress/Egress steps. 3) Paint a tight scorching equatorial hotspot (+25\xB0 East) with cool polar cloud caps near the top & bottom latitudes to hit \u226590%!',
          analogy: "You now command the complete toolkit of a real-world exoplanet meteorologist!",
          vocabKeys: ["secondary_eclipse", "morning_clouds"],
          highlightPanel: "map"
        }
      ]
    }
  ];

  // src/types.ts
  var LON_CELLS = 36;
  var LAT_CELLS = 12;
  var CURVE_SAMPLES = 96;
  var ECLIPSE_SAMPLES = 48;

  // src/sim/physics.ts
  function cellIndex(lonIdx, latIdx) {
    return latIdx * LON_CELLS + lonIdx;
  }
  function createEmptyMap(baseHeat = 0.14) {
    const size = LON_CELLS * LAT_CELLS;
    const heat = new Float32Array(size);
    const cloud = new Float32Array(size);
    for (let lat = 0; lat < LAT_CELLS; lat++) {
      const phi = ((lat + 0.5) / LAT_CELLS - 0.5) * Math.PI;
      const cosPhi = Math.cos(phi);
      for (let lon = 0; lon < LON_CELLS; lon++) {
        const lam = ((lon + 0.5) / LON_CELLS - 0.5) * 2 * Math.PI;
        const day = Math.max(0, Math.cos(lam)) * cosPhi;
        heat[cellIndex(lon, lat)] = Math.min(1, baseHeat + day * 0.22);
        cloud[cellIndex(lon, lat)] = 0;
      }
    }
    return { heat, cloud };
  }
  function cloneMap(src) {
    return {
      heat: new Float32Array(src.heat),
      cloud: new Float32Array(src.cloud)
    };
  }
  function generateTargetMap(stageId) {
    const size = LON_CELLS * LAT_CELLS;
    const heat = new Float32Array(size);
    const cloud = new Float32Array(size);
    for (let lat = 0; lat < LAT_CELLS; lat++) {
      const latDeg = ((lat + 0.5) / LAT_CELLS - 0.5) * 180;
      const latRad = latDeg * Math.PI / 180;
      for (let lon = 0; lon < LON_CELLS; lon++) {
        const lonDeg = ((lon + 0.5) / LON_CELLS - 0.5) * 360;
        const idx = cellIndex(lon, lat);
        if (stageId === 1) {
          const dLon = wrapDeg(lonDeg - 35);
          const hotspot = Math.exp(-(dLon * dLon) / (2 * 48 * 48)) * Math.exp(-(latDeg * latDeg) / (2 * 42 * 42));
          const dayWarm = Math.max(0, Math.cos((lonDeg - 15) * Math.PI / 180)) * Math.cos(latRad) * 0.32;
          heat[idx] = clamp012(0.12 + dayWarm + hotspot * 0.72);
          cloud[idx] = 0;
        } else if (stageId === 2) {
          const dLon = wrapDeg(lonDeg - 30);
          const hotspot = Math.exp(-(dLon * dLon) / (2 * 44 * 44)) * Math.exp(-(latDeg * latDeg) / (2 * 40 * 40));
          const dayWarm = Math.max(0, Math.cos((lonDeg - 10) * Math.PI / 180)) * Math.cos(latRad) * 0.35;
          heat[idx] = clamp012(0.14 + dayWarm + hotspot * 0.68);
          const cLon = wrapDeg(lonDeg + 68);
          const cloudDeck = Math.exp(-(cLon * cLon) / (2 * 38 * 38)) * Math.exp(-(latDeg * latDeg) / (2 * 52 * 52));
          cloud[idx] = clamp012(cloudDeck * 0.95);
        } else if (stageId === 3) {
          const dLon = wrapDeg(lonDeg - 22);
          const hotspot = Math.exp(-(dLon * dLon) / (2 * 38 * 38)) * Math.exp(-(latDeg * latDeg) / (2 * 36 * 36));
          const dayWarm = Math.max(0, Math.cos(lonDeg * Math.PI / 180)) * Math.cos(latRad) * 0.25;
          heat[idx] = clamp012(0.06 + dayWarm + hotspot * 0.8);
          const cLon = wrapDeg(lonDeg + 85);
          const cloudDeck = Math.exp(-(cLon * cLon) / (2 * 42 * 42)) * Math.exp(-(latDeg * latDeg) / (2 * 58 * 58));
          cloud[idx] = clamp012(cloudDeck * 0.85);
        } else {
          const dLon = wrapDeg(lonDeg - 28);
          const eqJet = Math.exp(-(dLon * dLon) / (2 * 42 * 42)) * Math.exp(-(latDeg * latDeg) / (2 * 24 * 24));
          const dayWarm = Math.max(0, Math.cos((lonDeg - 12) * Math.PI / 180)) * Math.cos(latRad) * 0.28;
          heat[idx] = clamp012(0.08 + dayWarm + eqJet * 0.78);
          const polar = Math.max(0, (Math.abs(latDeg) - 36) / 36);
          const cLon = wrapDeg(lonDeg + 65);
          const morningCloud = Math.exp(-(cLon * cLon) / (2 * 35 * 35)) * 0.65;
          cloud[idx] = clamp012(polar * 0.92 + morningCloud * 0.55);
        }
      }
    }
    return { heat, cloud };
  }
  function wrapDeg(deg) {
    let d = ((deg + 180) % 360 + 360) % 360 - 180;
    return d;
  }
  function clamp012(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function phaseToSubObserverLonDeg(alpha) {
    return wrapDeg((0.5 - alpha) * 360);
  }
  function computeFluxAtPhase(map, alpha, fineEclipseSlice) {
    const obsLonRad = phaseToSubObserverLonDeg(alpha) * Math.PI / 180;
    const inIngress = alpha >= 0.455 && alpha < 0.488;
    const inFullEclipse = alpha >= 0.488 && alpha <= 0.512;
    const inEgress = alpha > 0.512 && alpha <= 0.545;
    if (inFullEclipse) {
      return 0;
    }
    let sweepX = 2;
    if (inIngress) {
      const t = (alpha - 0.455) / (0.488 - 0.455);
      sweepX = 1 - 2 * t;
    } else if (inEgress) {
      const t = (alpha - 0.512) / (0.545 - 0.512);
      sweepX = 1 - 2 * t;
    }
    let weightedFlux = 0;
    let totalWeight = 0;
    for (let lat = 0; lat < LAT_CELLS; lat++) {
      const phi = ((lat + 0.5) / LAT_CELLS - 0.5) * Math.PI;
      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);
      const latWeight = cosPhi * cosPhi;
      for (let lon = 0; lon < LON_CELLS; lon++) {
        const lam = ((lon + 0.5) / LON_CELLS - 0.5) * 2 * Math.PI;
        const dLam = lam - obsLonRad;
        const cosDLam = Math.cos(dLam);
        if (cosDLam <= 0) continue;
        const vis = cosDLam * latWeight;
        totalWeight += vis;
        let occultFactor = 1;
        if (inIngress || inEgress) {
          const diskX = Math.sin(dLam) * cosPhi;
          const limbCurve = fineEclipseSlice ? 0.28 * sinPhi * sinPhi : 0;
          const effectiveX = diskX + (inIngress ? limbCurve : -limbCurve);
          if (inIngress) {
            occultFactor = clamp012((sweepX - effectiveX) / 0.18 + 0.5);
          } else {
            occultFactor = clamp012((effectiveX - sweepX) / 0.18 + 0.5);
          }
        }
        const idx = cellIndex(lon, lat);
        const h = map.heat[idx];
        const c = map.cloud[idx];
        const emissivity = 0.06 + h * (1 - 0.58 * c);
        weightedFlux += vis * occultFactor * emissivity;
      }
    }
    return totalWeight > 0 ? weightedFlux / totalWeight : 0;
  }
  function computePhaseCurve(map, fineEclipseSlice = false) {
    const curve = new Float32Array(CURVE_SAMPLES);
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const alpha = i / (CURVE_SAMPLES - 1);
      curve[i] = computeFluxAtPhase(map, alpha, fineEclipseSlice);
    }
    return curve;
  }
  function computeEclipseSliceCurve(map) {
    const curve = new Float32Array(ECLIPSE_SAMPLES);
    for (let i = 0; i < ECLIPSE_SAMPLES; i++) {
      const t = i / (ECLIPSE_SAMPLES - 1);
      const alpha = 0.445 + t * (0.555 - 0.445);
      curve[i] = computeFluxAtPhase(map, alpha, true);
    }
    return curve;
  }
  function computeAoJitter(stage, freq, damp) {
    if (!stage.hasAdaptiveOptics) return 0;
    const df = (freq - stage.aoTargetFreq) / 45;
    const dd = (damp - stage.aoTargetDamp) / 45;
    const dist = Math.sqrt(df * df + dd * dd);
    return clamp012(dist);
  }
  function applyAdaptiveOpticsNoise(cleanCurve, jitter, timeSec) {
    if (jitter <= 0.04) return cleanCurve;
    const noisy = new Float32Array(cleanCurve.length);
    const amp = jitter * 0.14;
    for (let i = 0; i < cleanCurve.length; i++) {
      const w1 = Math.sin(i * 1.7 + timeSec * 14);
      const w2 = Math.cos(i * 3.1 - timeSec * 19.3) * 0.6;
      const w3 = Math.sin(i * 5.3 + timeSec * 9.7) * 0.35;
      noisy[i] = clamp012(cleanCurve[i] + (w1 + w2 + w3) * amp);
    }
    return noisy;
  }
  function paintOnMap(map, lonNorm, latNorm, tool, brushSizeLevel, strength = 0.24) {
    const radiusLon = brushSizeLevel === 1 ? 2.1 : brushSizeLevel === 2 ? 3.8 : 6;
    const radiusLat = brushSizeLevel === 1 ? 1.3 : brushSizeLevel === 2 ? 2.2 : 3.4;
    const centerLon = lonNorm * LON_CELLS;
    const centerLat = latNorm * LAT_CELLS;
    for (let lat = 0; lat < LAT_CELLS; lat++) {
      const dLat = (lat + 0.5 - centerLat) / radiusLat;
      if (Math.abs(dLat) > 2.2) continue;
      for (let lon = 0; lon < LON_CELLS; lon++) {
        let rawDLon = lon + 0.5 - centerLon;
        if (rawDLon > LON_CELLS / 2) rawDLon -= LON_CELLS;
        if (rawDLon < -LON_CELLS / 2) rawDLon += LON_CELLS;
        const dLon = rawDLon / radiusLon;
        if (Math.abs(dLon) > 2.2) continue;
        const distSq = dLon * dLon + dLat * dLat;
        if (distSq > 4.2) continue;
        const falloff = Math.exp(-distSq * 1.15) * strength;
        const idx = cellIndex(lon, lat);
        if (tool === "heat") {
          map.heat[idx] = clamp012(map.heat[idx] + falloff);
        } else if (tool === "cool") {
          map.heat[idx] = clamp012(map.heat[idx] - falloff);
        } else if (tool === "cloud") {
          map.cloud[idx] = clamp012(map.cloud[idx] + falloff * 1.15);
        } else if (tool === "clearCloud") {
          map.cloud[idx] = clamp012(map.cloud[idx] - falloff * 1.25);
        }
      }
    }
  }
  function evaluateMatch(playerMap, targetMap, playerCurve, targetCurve, stage, aoJitter) {
    let sqErr = 0;
    let count = 0;
    let maxErr = 0;
    let maxErrIdx = 0;
    let maxErrSign = 0;
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const alpha = i / (CURVE_SAMPLES - 1);
      if (alpha >= 0.488 && alpha <= 0.512) continue;
      const diff = playerCurve[i] - targetCurve[i];
      sqErr += diff * diff;
      count++;
      if (Math.abs(diff) > maxErr) {
        maxErr = Math.abs(diff);
        maxErrIdx = i;
        maxErrSign = diff > 0 ? 1 : -1;
      }
    }
    const rmse = Math.sqrt(sqErr / Math.max(1, count));
    const curveAccuracy = clamp012(1 - rmse / 0.24) * 100;
    let heatErr = 0;
    let cloudErr = 0;
    const total = LON_CELLS * LAT_CELLS;
    for (let i = 0; i < total; i++) {
      heatErr += Math.abs(playerMap.heat[i] - targetMap.heat[i]);
      cloudErr += Math.abs(playerMap.cloud[i] - targetMap.cloud[i]);
    }
    const meanHeatErr = heatErr / total;
    const meanCloudErr = cloudErr / total;
    const spatialErr = stage.unlocksClouds ? meanHeatErr * 0.62 + meanCloudErr * 0.38 : meanHeatErr;
    const spatialAccuracy = clamp012(1 - spatialErr / 0.42) * 100;
    let eclipseAccuracy = curveAccuracy;
    if (stage.hasEclipseSlicer) {
      const pSlice = computeEclipseSliceCurve(playerMap);
      const tSlice = computeEclipseSliceCurve(targetMap);
      let eSq = 0;
      for (let i = 0; i < ECLIPSE_SAMPLES; i++) {
        const d = pSlice[i] - tSlice[i];
        eSq += d * d;
      }
      const eRmse = Math.sqrt(eSq / ECLIPSE_SAMPLES);
      eclipseAccuracy = clamp012(1 - eRmse / 0.22) * 100;
    }
    let rawAcc = stage.hasEclipseSlicer ? curveAccuracy * 0.5 + eclipseAccuracy * 0.25 + spatialAccuracy * 0.25 : curveAccuracy * 0.72 + spatialAccuracy * 0.28;
    if (stage.hasAdaptiveOptics && aoJitter > 0.14) {
      rawAcc = Math.min(rawAcc, 82);
    }
    const accuracy = Math.round(clamp012(rawAcc / 100) * 100);
    let hint = "";
    if (stage.hasAdaptiveOptics && aoJitter > 0.14) {
      hint = "Earth\u2019s atmosphere is scrambling the signal! Adjust the AO Mirror Freq and Damping sliders below the Oscilloscope until AO LOCKED turns green.";
    } else if (accuracy >= stage.targetAccuracy) {
      hint = 'Spot-on inversion! Click "Lock In Discovery" to record your exoplanet weather map.';
    } else {
      const errAlpha = maxErrIdx / (CURVE_SAMPLES - 1);
      const errLon = Math.round(phaseToSubObserverLonDeg(errAlpha));
      const regionName = errLon > 15 && errLon < 110 ? `East of noon (around +${errLon}\xB0)` : errLon < -15 && errLon > -110 ? `the Morning/West side (around ${errLon}\xB0)` : Math.abs(errLon) <= 15 ? "near the Substellar Point (0\xB0)" : "the Nightside (\xB1180\xB0)";
      if (maxErrSign < 0) {
        hint = `Your orange Model Curve is too LOW around Phase ${errAlpha.toFixed(2)}. Try painting more Heat + on ${regionName}!`;
      } else if (stage.unlocksClouds && errLon < -15 && errLon > -120) {
        hint = `Your orange Model Curve is too BRIGHT on the morning side (Phase ${errAlpha.toFixed(2)}). Try adding reflective Cloud + between -100\xB0 and -30\xB0!`;
      } else if (stage.hasEclipseSlicer && eclipseAccuracy < curveAccuracy - 6) {
        hint = "Check the Eclipse Slicer! Concentrate the Heat + closer to the equator (0\xB0 latitude) and paint Cloud + caps near the top and bottom poles.";
      } else {
        hint = `Your orange Model Curve is too HIGH around Phase ${errAlpha.toFixed(2)}. Try using Cool - on ${regionName}!`;
      }
    }
    return {
      accuracy,
      curveAccuracy: Math.round(curveAccuracy),
      spatialAccuracy: Math.round(spatialAccuracy),
      eclipseAccuracy: Math.round(eclipseAccuracy),
      hint
    };
  }

  // src/render/colors.ts
  var STOPS = [
    { t: 0, r: 12, g: 20, b: 58 },
    { t: 0.22, r: 30, g: 58, b: 138 },
    { t: 0.45, r: 147, g: 31, b: 108 },
    { t: 0.68, r: 234, g: 88, b: 12 },
    { t: 0.86, r: 251, g: 191, b: 36 },
    { t: 1, r: 254, g: 249, b: 195 }
  ];
  function heatToRGB(heat, cloud = 0) {
    const h = clamp012(heat);
    let lo = STOPS[0];
    let hi = STOPS[STOPS.length - 1];
    for (let i = 0; i < STOPS.length - 1; i++) {
      if (h >= STOPS[i].t && h <= STOPS[i + 1].t) {
        lo = STOPS[i];
        hi = STOPS[i + 1];
        break;
      }
    }
    const span = Math.max(1e-4, hi.t - lo.t);
    const f = (h - lo.t) / span;
    let r = lo.r + (hi.r - lo.r) * f;
    let g = lo.g + (hi.g - lo.g) * f;
    let b = lo.b + (hi.b - lo.b) * f;
    const c = clamp012(cloud);
    if (c > 0.01) {
      const cloudBlend = c * 0.78;
      const cr = 186;
      const cg = 230;
      const cb = 253;
      r = r * (1 - cloudBlend) + cr * cloudBlend;
      g = g * (1 - cloudBlend) + cg * cloudBlend;
      b = b * (1 - cloudBlend) + cb * cloudBlend;
    }
    return {
      r: Math.round(r),
      g: Math.round(g),
      b: Math.round(b)
    };
  }
  function rgbToCss(rgb, alpha = 1) {
    return alpha >= 1 ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  }

  // src/render/orbitalCanvas.ts
  function drawThermalGlobe(ctx, cx, cy, radius, map, subObsLonDeg) {
    if (radius < 4) return;
    const subObsRad = subObsLonDeg * Math.PI / 180;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#0a1128";
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    const step = radius > 34 ? 2 : 1.5;
    for (let py = -radius; py <= radius; py += step) {
      const ny = py / radius;
      const ny2 = ny * ny;
      if (ny2 >= 1) continue;
      const latRad = Math.asin(ny);
      const latIdx = Math.min(
        LAT_CELLS - 1,
        Math.max(0, Math.floor((latRad / Math.PI + 0.5) * LAT_CELLS))
      );
      const maxX = Math.sqrt(1 - ny2);
      for (let px = -radius; px <= radius; px += step) {
        const nx = px / radius;
        if (Math.abs(nx) > maxX) continue;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny2));
        const dLon = Math.atan2(nx, nz);
        let lonRad = subObsRad + dLon;
        while (lonRad > Math.PI) lonRad -= Math.PI * 2;
        while (lonRad < -Math.PI) lonRad += Math.PI * 2;
        const lonIdx = Math.min(
          LON_CELLS - 1,
          Math.max(0, Math.floor((lonRad / (Math.PI * 2) + 0.5) * LON_CELLS))
        );
        const idx = cellIndex(lonIdx, latIdx);
        const rgb = heatToRGB(map.heat[idx], map.cloud[idx]);
        const limb = 0.58 + 0.42 * Math.pow(nz, 0.55);
        ctx.fillStyle = `rgb(${Math.round(rgb.r * limb)},${Math.round(rgb.g * limb)},${Math.round(rgb.b * limb)})`;
        ctx.fillRect(cx + px, cy + py, step + 0.6, step + 0.6);
      }
    }
    const rimGrad = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
    rimGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
    rimGrad.addColorStop(1, "rgba(125, 211, 252, 0.35)");
    ctx.fillStyle = rimGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  function renderOrbitalCanvas(canvas, state) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * 0.42, h * 0.5, 10, w * 0.42, h * 0.5, Math.max(w, h) * 0.7);
    bg.addColorStop(0, "rgba(18, 29, 64, 0.55)");
    bg.addColorStop(1, "rgba(5, 8, 20, 0.35)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const insetW = Math.min(132, Math.max(92, w * 0.25));
    const orbitAreaW = w - insetW - 12;
    const cx = orbitAreaW * 0.52;
    const cy = h * 0.52;
    const orbitRx = Math.min(orbitAreaW * 0.4, h * 0.72);
    const orbitRy = Math.max(18, Math.min(h * 0.27, orbitRx * 0.32));
    const theta = state.phase * Math.PI * 2;
    const px = cx + Math.sin(theta) * orbitRx;
    const py = cy + Math.cos(theta) * orbitRy;
    const inFront = Math.cos(theta) >= 0;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, orbitRx, orbitRy, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.28)";
    ctx.lineWidth = 1.25;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.restore();
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
    ctx.textAlign = "center";
    ctx.fillText("0.50 ECLIPSE", cx, Math.max(13, cy - orbitRy - 7));
    ctx.fillText("0.00 TRANSIT", cx, Math.min(h - 6, cy + orbitRy + 14));
    const starR = Math.max(16, Math.min(28, h * 0.17));
    const planetR = Math.max(11, Math.min(18, h * 0.115));
    const drawStar = () => {
      const pulse = 1 + Math.sin(state.time * 2.4) * 0.03;
      const glow = ctx.createRadialGradient(cx, cy, starR * 0.2, cx, cy, starR * 2.5 * pulse);
      glow.addColorStop(0, state.stage.starCoreColor);
      glow.addColorStop(0.35, state.stage.starColor);
      glow.addColorStop(0.7, "rgba(251, 146, 60, 0.2)");
      glow.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, starR * 2.5 * pulse, 0, Math.PI * 2);
      ctx.fill();
      const body = ctx.createRadialGradient(cx - starR * 0.25, cy - starR * 0.25, starR * 0.1, cx, cy, starR);
      body.addColorStop(0, state.stage.starCoreColor);
      body.addColorStop(0.7, state.stage.starColor);
      body.addColorStop(1, "#ea580c");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, starR, 0, Math.PI * 2);
      ctx.fill();
    };
    const drawPlanet = () => {
      const subObsLon = phaseToSubObserverLonDeg(state.phase);
      const depthScale = 1 + Math.cos(theta) * 0.12;
      const r = planetR * depthScale;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px, py);
      const dx = cx - px;
      const dy = cy - py;
      const dist = Math.hypot(dx, dy) || 1;
      ctx.lineTo(px + dx / dist * (r + 12), py + dy / dist * (r + 12));
      ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      drawThermalGlobe(ctx, px, py, r, state.playerMap, subObsLon);
    };
    if (inFront) {
      drawStar();
      drawPlanet();
    } else {
      drawPlanet();
      drawStar();
    }
    if (state.stage.hasAdaptiveOptics && h > 95) {
      const gx = 16;
      const gy = h - 10;
      ctx.save();
      ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
      ctx.beginPath();
      ctx.arc(gx, gy, 6, Math.PI, 0);
      ctx.arc(gx + 18, gy, 5, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = state.aoJitter < 0.14 ? "rgba(52, 211, 153, 0.85)" : "rgba(251, 191, 36, 0.7)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 5);
      ctx.lineTo(gx + 12, gy - 32);
      ctx.moveTo(gx + 18, gy - 4);
      ctx.lineTo(gx + 28, gy - 28);
      ctx.stroke();
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.fillStyle = state.aoJitter < 0.14 ? "#6ee7b7" : "#fde68a";
      ctx.textAlign = "left";
      ctx.fillText("GROUND ARRAY", gx, gy - 36);
      ctx.restore();
    }
    const boxX = w - insetW - 6;
    const boxY = 8;
    const boxW = insetW;
    const boxH = h - 16;
    ctx.save();
    ctx.fillStyle = "rgba(4, 8, 22, 0.92)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = "#7dd3fc";
    ctx.textAlign = "center";
    ctx.fillText("1\xD71 PIXEL VIEW", boxX + boxW / 2, boxY + 14);
    const flux = computeFluxAtPhase(state.targetMap, state.phase, state.stage.hasEclipseSlicer);
    const jitterOffset = state.aoJitter > 0.04 ? Math.sin(state.time * 21) * state.aoJitter * 3.5 : 0;
    const jitterOffsetY = state.aoJitter > 0.04 ? Math.cos(state.time * 17) * state.aoJitter * 3.5 : 0;
    const dotX = boxX + boxW / 2 + jitterOffset;
    const dotY = boxY + boxH * 0.5 + jitterOffsetY;
    const glowR = Math.max(10, Math.min(boxW, boxH) * (0.16 + flux * 0.22));
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(boxX + 10, boxY + boxH * 0.5);
    ctx.lineTo(boxX + boxW - 10, boxY + boxH * 0.5);
    ctx.moveTo(boxX + boxW / 2, boxY + 22);
    ctx.lineTo(boxX + boxW / 2, boxY + boxH - 22);
    ctx.stroke();
    const pixRgb = heatToRGB(Math.min(1, 0.2 + flux * 0.85), 0);
    const airGlow = ctx.createRadialGradient(dotX, dotY, 1, dotX, dotY, glowR);
    airGlow.addColorStop(0, "#ffffff");
    airGlow.addColorStop(0.28, rgbToCss(pixRgb, 0.92));
    airGlow.addColorStop(0.65, rgbToCss(pixRgb, 0.24));
    airGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = airGlow;
    ctx.beginPath();
    ctx.arc(dotX, dotY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(dotX - 2, dotY - 2, 4, 4);
    const ppm = Math.round(flux * 3200);
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = "#fde047";
    ctx.fillText(`${ppm} ppm`, boxX + boxW / 2, boxY + boxH - 8);
    ctx.restore();
    ctx.restore();
  }

  // src/render/mapCanvas.ts
  function getMapLayout(w, h) {
    const padL = 34;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    return {
      mapX: padL,
      mapY: padT,
      mapW: Math.max(40, w - padL - padR),
      mapH: Math.max(40, h - padT - padB)
    };
  }
  function renderMapCanvas(canvas, state) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(10, Math.round(rect.width));
    const h = Math.max(10, Math.round(rect.height));
    const layout = getMapLayout(w, h);
    if (rect.width < 10 || rect.height < 10) return layout;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return layout;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    const { mapX, mapY, mapW, mapH } = layout;
    const cellW = mapW / LON_CELLS;
    const cellH = mapH / LAT_CELLS;
    for (let lat = 0; lat < LAT_CELLS; lat++) {
      for (let lon = 0; lon < LON_CELLS; lon++) {
        const idx = cellIndex(lon, lat);
        const heat = state.map.heat[idx];
        const cloud = state.map.cloud[idx];
        const rgb = heatToRGB(heat, cloud);
        const x = mapX + lon * cellW;
        const y = mapY + lat * cellH;
        ctx.fillStyle = rgbToCss(rgb);
        ctx.fillRect(x, y, cellW + 0.8, cellH + 0.8);
        if (cloud > 0.22) {
          ctx.fillStyle = `rgba(240, 249, 255, ${(cloud - 0.15) * 0.42})`;
          ctx.beginPath();
          ctx.ellipse(
            x + cellW * 0.5,
            y + cellH * 0.5,
            cellW * 0.42,
            cellH * 0.22,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(mapX, mapY, mapW, mapH);
    ctx.clip();
    const drift = state.time * 26 % mapW;
    ctx.strokeStyle = "rgba(254, 249, 195, 0.36)";
    ctx.lineWidth = 1.4;
    for (let band = -1; band <= 1; band++) {
      const by = mapY + mapH * (0.5 + band * 0.14);
      for (let i = 0; i < 9; i++) {
        const bx = mapX + (i * (mapW / 9) + drift) % mapW;
        const lonIdx = Math.min(LON_CELLS - 1, Math.floor((bx - mapX) / mapW * LON_CELLS));
        const latIdx = Math.min(LAT_CELLS - 1, Math.floor((by - mapY) / mapH * LAT_CELLS));
        if (state.map.heat[cellIndex(lonIdx, latIdx)] > 0.42) {
          ctx.beginPath();
          ctx.moveTo(bx - 5, by - 3);
          ctx.lineTo(bx + 2, by);
          ctx.lineTo(bx - 5, by + 3);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const gx = mapX + i / 4 * mapW;
      ctx.beginPath();
      ctx.moveTo(gx, mapY);
      ctx.lineTo(gx, mapY + mapH);
      ctx.stroke();
    }
    for (let j = 1; j < 4; j++) {
      const gy = mapY + j / 4 * mapH;
      ctx.beginPath();
      ctx.moveTo(mapX, gy);
      ctx.lineTo(mapX + mapW, gy);
      ctx.stroke();
    }
    const subX = mapX + mapW * 0.5;
    const subY = mapY + mapH * 0.5;
    ctx.save();
    ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(subX, mapY);
    ctx.lineTo(subX, mapY + mapH);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(subX, subY, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const subObsLon = phaseToSubObserverLonDeg(state.phase);
    const obsX = mapX + (subObsLon + 180) / 360 * mapW;
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(obsX, mapY);
    ctx.lineTo(obsX, mapY + mapH);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(obsX, mapY - 2);
    ctx.lineTo(obsX - 5, mapY - 9);
    ctx.lineTo(obsX + 5, mapY - 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (state.stage.hasEclipseSlicer && state.eclipseZoom) {
      const t = state.time * 0.45 % 1;
      const sweepX = mapX + mapW * (0.28 + t * 0.44);
      ctx.save();
      ctx.beginPath();
      ctx.rect(mapX, mapY, mapW, mapH);
      ctx.clip();
      ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sweepX + 18, mapY);
      ctx.quadraticCurveTo(sweepX - 16, mapY + mapH * 0.5, sweepX + 18, mapY + mapH);
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = "rgba(125, 211, 252, 0.5)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(mapX, mapY, mapW, mapH);
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "right";
    ctx.fillText("+90\xB0", mapX - 5, mapY + 10);
    ctx.fillText("0\xB0", mapX - 5, mapY + mapH * 0.5 + 3);
    ctx.fillText("-90\xB0", mapX - 5, mapY + mapH - 2);
    ctx.textAlign = "center";
    const lonMarks = [
      { f: 0, text: "-180\xB0", sub: "Night" },
      { f: 0.25, text: "-90\xB0", sub: "Morning" },
      { f: 0.5, text: "0\xB0", sub: "Substellar" },
      { f: 0.75, text: "+90\xB0", sub: "Evening" },
      { f: 1, text: "+180\xB0", sub: "Night" }
    ];
    for (const m of lonMarks) {
      const x = mapX + m.f * mapW;
      ctx.textAlign = m.f === 0 ? "left" : m.f === 1 ? "right" : "center";
      ctx.fillStyle = m.f === 0.5 ? "#fde047" : "#cbd5e1";
      ctx.fillText(m.text, x, mapY + mapH + 13);
      ctx.fillStyle = "#64748b";
      ctx.font = '400 9px "Chakra Petch", sans-serif';
      ctx.fillText(m.sub, x, mapY + mapH + 24);
      ctx.font = '700 10px "Space Mono", monospace';
    }
    if (mapW > 240 && mapH > 140) {
      const globeR = Math.min(34, Math.max(22, mapH * 0.14));
      const gx = mapX + mapW - globeR - 10;
      const gy = mapY + mapH - globeR - 10;
      ctx.save();
      ctx.fillStyle = "rgba(4, 8, 22, 0.78)";
      ctx.beginPath();
      ctx.arc(gx, gy, globeR + 5, 0, Math.PI * 2);
      ctx.fill();
      drawThermalGlobe(ctx, gx, gy, globeR, state.map, subObsLon);
      ctx.restore();
    }
    ctx.restore();
    return layout;
  }

  // src/render/oscilloscopeCanvas.ts
  function renderOscilloscopeCanvas(canvas, state) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(4, 9, 24, 0.9)";
    ctx.fillRect(0, 0, w, h);
    const padL = 38;
    const padR = 14;
    const padT = 16;
    const padB = 26;
    const plotW = Math.max(20, w - padL - padR);
    const plotH = Math.max(20, h - padT - padB);
    const obs = state.eclipseZoom ? state.observedEclipse : state.observedCurve;
    const mod = state.eclipseZoom ? state.modelEclipse : state.modelCurve;
    const sampleCount = state.eclipseZoom ? ECLIPSE_SAMPLES : CURVE_SAMPLES;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.13)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= 4; gx++) {
      const x = padL + gx / 4 * plotW;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }
    for (let gy = 0; gy <= 4; gy++) {
      const y = padT + gy / 4 * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    }
    if (!state.eclipseZoom) {
      const ex1 = padL + 0.455 * plotW;
      const ex2 = padL + 0.545 * plotW;
      ctx.fillStyle = "rgba(251, 191, 36, 0.09)";
      ctx.fillRect(ex1, padT, ex2 - ex1, plotH);
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.fillStyle = "rgba(253, 224, 71, 0.8)";
      ctx.textAlign = "center";
      ctx.fillText("ECLIPSE", (ex1 + ex2) / 2, padT + 10);
    } else {
      const ix1 = padL + 0.09 * plotW;
      const ix2 = padL + 0.39 * plotW;
      const ex1 = padL + 0.61 * plotW;
      const ex2 = padL + 0.91 * plotW;
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.fillRect(ix1, padT, ix2 - ix1, plotH);
      ctx.fillRect(ex1, padT, ex2 - ex1, plotH);
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = "#7dd3fc";
      ctx.textAlign = "center";
      ctx.fillText("INGRESS SLICE", (ix1 + ix2) / 2, padT + 11);
      ctx.fillText("EGRESS SLICE", (ex1 + ex2) / 2, padT + 11);
    }
    const yOf = (val) => padT + plotH - Math.max(0, Math.min(1, val)) * plotH * 0.92 - plotH * 0.04;
    const xOf = (i) => padL + i / (sampleCount - 1) * plotW;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < sampleCount; i++) {
      const x = xOf(i);
      const y = yOf(obs[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = sampleCount - 1; i >= 0; i--) {
      ctx.lineTo(xOf(i), yOf(mod[i]));
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(251, 146, 60, 0.14)";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < sampleCount; i++) {
      const x = xOf(i);
      const y = yOf(obs[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = state.aoJitter > 0.14 ? "#67e8f9" : "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < sampleCount; i++) {
      const x = xOf(i);
      const y = yOf(mod[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 2.4;
    ctx.shadowColor = "#fb923c";
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.restore();
    if (!state.eclipseZoom) {
      const cx = padL + state.phase * plotW;
      ctx.save();
      ctx.strokeStyle = "rgba(254, 240, 138, 0.75)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, padT + plotH);
      ctx.stroke();
      ctx.restore();
      const idx = Math.min(sampleCount - 1, Math.round(state.phase * (sampleCount - 1)));
      ctx.beginPath();
      ctx.arc(cx, yOf(obs[idx]), 4.2, 0, Math.PI * 2);
      ctx.fillStyle = "#e0f2fe";
      ctx.fill();
    } else if (state.phase >= 0.445 && state.phase <= 0.555) {
      const t = (state.phase - 0.445) / (0.555 - 0.445);
      const cx = padL + t * plotW;
      ctx.strokeStyle = "rgba(254, 240, 138, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, padT + plotH);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(padL, padT, plotW, plotH);
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "right";
    ctx.fillText("HIGH", padL - 5, padT + 10);
    ctx.fillText("IR", padL - 7, padT + plotH * 0.5 + 3);
    ctx.fillText("0", padL - 6, padT + plotH - 2);
    ctx.textAlign = "center";
    if (!state.eclipseZoom) {
      const labels = [
        { f: 0, text: "0.00" },
        { f: 0.25, text: "0.25 East" },
        { f: 0.5, text: "0.50 Noon" },
        { f: 0.75, text: "0.75 West" },
        { f: 1, text: "1.00" }
      ];
      for (const lb of labels) {
        const x = padL + lb.f * plotW;
        ctx.textAlign = lb.f === 0 ? "left" : lb.f === 1 ? "right" : "center";
        ctx.fillText(lb.text, x, h - 8);
      }
    } else {
      ctx.fillText("0.445", padL + 10, h - 8);
      ctx.fillText("0.500 (Mid-Eclipse)", padL + plotW * 0.5, h - 8);
      ctx.fillText("0.555", padL + plotW - 12, h - 8);
    }
    ctx.restore();
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedStage: 1,
    completedStages: [],
    bestAccuracies: {},
    seenWizards: []
  };
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: "exoplanet_weather_muted",
      defaultSfxMinGapMs: 45
    });
    let audioLoaded = false;
    let audioReady = false;
    let bgmStarted = false;
    const playSfxSafe = (key, opts) => {
      if (!audioReady) return;
      audio.playSfx(key, opts);
    };
    const ensureAudioStarted = () => {
      audio.unlock();
      if (!audioLoaded) {
        audioLoaded = true;
        audio.load({
          bgm: "assets/audio/observatory_bgm.mp3",
          click: "assets/audio/sfx_click.wav",
          heat: "assets/audio/sfx_paint_heat.wav",
          cloud: "assets/audio/sfx_paint_cloud.wav",
          aoLock: "assets/audio/sfx_ao_lock.wav",
          clear: "assets/audio/sfx_stage_clear.wav",
          popup: "assets/audio/sfx_popup.wav"
        }).then(() => {
          audioReady = true;
          if (!bgmStarted && !audio.isMuted()) {
            bgmStarted = true;
            audio.playBgm("bgm", { loop: true, volume: 0.38, fadeMs: 900 });
          }
        }).catch(() => {
        });
      } else if (audioReady && !bgmStarted && !audio.isMuted()) {
        bgmStarted = true;
        audio.playBgm("bgm", { loop: true, volume: 0.38, fadeMs: 600 });
      }
    };
    const rawSave = await loadState("save_slot_1", DEFAULT_SAVE);
    const save = {
      schemaVersion: 1,
      unlockedStage: typeof rawSave?.unlockedStage === "number" && Number.isFinite(rawSave.unlockedStage) ? Math.max(1, Math.min(STAGES.length, rawSave.unlockedStage)) : 1,
      completedStages: Array.isArray(rawSave?.completedStages) ? [...rawSave.completedStages] : [],
      bestAccuracies: rawSave?.bestAccuracies && typeof rawSave.bestAccuracies === "object" ? { ...rawSave.bestAccuracies } : {},
      seenWizards: Array.isArray(rawSave?.seenWizards) ? [...rawSave.seenWizards] : []
    };
    const orbitalCanvas = byId("orbitalCanvas");
    const scopeCanvas = byId("scopeCanvas");
    const mapCanvas = byId("mapCanvas");
    const panelOrbital = byId("panelOrbital");
    const panelScope = byId("panelScope");
    const panelMap = byId("panelMap");
    const stageSelect = byId("stageSelect");
    const stageTitle = byId("stageTitle");
    const accFill = byId("accFill");
    const accValue = byId("accValue");
    const phaseReadout = byId("phaseReadout");
    const btnStartGame = byId("btnStartGame");
    const btnPlayPause = byId("btnPlayPause");
    const btnHint = byId("btnHint");
    const btnGlossary = byId("btnGlossary");
    const btnGuide = byId("btnGuide");
    const btnMute = byId("btnMute");
    const btnEclipseZoom = byId("btnEclipseZoom");
    const btnResetMap = byId("btnResetMap");
    const btnCompleteStage = byId("btnCompleteStage");
    const btnCloseHint = byId("btnCloseHint");
    const toolHeat = byId("toolHeat");
    const toolCool = byId("toolCool");
    const toolCloud = byId("toolCloud");
    const toolClearCloud = byId("toolClearCloud");
    const aoBar = byId("aoBar");
    const aoFreq = byId("aoFreq");
    const aoDamp = byId("aoDamp");
    const aoStatus = byId("aoStatus");
    const hintBanner = byId("hintBanner");
    const hintText = byId("hintText");
    const titleOverlay = byId("titleOverlay");
    const wizardOverlay = byId("wizardOverlay");
    const wizardBadge = byId("wizardBadge");
    const wizardTitle = byId("wizardTitle");
    const wizardBody = byId("wizardBody");
    const wizardAnalogy = byId("wizardAnalogy");
    const wizardVocab = byId("wizardVocab");
    const wizardDots = byId("wizardDots");
    const btnWizardPrev = byId("btnWizardPrev");
    const btnWizardNext = byId("btnWizardNext");
    const completeOverlay = byId("completeOverlay");
    const completeTitle = byId("completeTitle");
    const completeSummary = byId("completeSummary");
    const completeScience = byId("completeScience");
    const btnKeepExploring = byId("btnKeepExploring");
    const btnNextStage = byId("btnNextStage");
    const glossaryOverlay = byId("glossaryOverlay");
    const glossaryList = byId("glossaryList");
    const btnCloseGlossary = byId("btnCloseGlossary");
    let screen = "title";
    let currentStage = STAGES[0];
    let targetMap = generateTargetMap(1);
    let playerMap = createEmptyMap();
    let targetCurve = computePhaseCurve(targetMap, false);
    let modelCurve = computePhaseCurve(playerMap, false);
    let targetEclipse = computeEclipseSliceCurve(targetMap);
    let modelEclipse = computeEclipseSliceCurve(playerMap);
    let phase = 0.25;
    let timeSec = 0;
    let orbitPlaying = true;
    let activeTool = "heat";
    let brushSize = 2;
    let eclipseZoom = false;
    let aoJitter = 0;
    let aoLocked = true;
    let wasAoLocked = true;
    let lastAccuracy = 0;
    let lastHint = "";
    let stageClearedCelebrated = false;
    let wizardOpen = false;
    let wizardStepIdx = 0;
    let glossaryOpen = false;
    let totalScore = 0;
    function renderGlossary(highlightKey) {
      glossaryList.innerHTML = "";
      for (const item of GLOSSARY) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        if (highlightKey && item.key === highlightKey) {
          div.style.borderColor = "#fde047";
          div.style.boxShadow = "0 0 14px rgba(253, 224, 71, 0.28)";
        }
        div.innerHTML = `
        <div class="glossary-term">${item.term}</div>
        <div class="glossary-def">${item.definition}</div>
        <div class="glossary-analogy"><strong>Real-World Analogy:</strong> ${item.analogy}</div>
        <div class="glossary-mission">${item.mission}</div>
      `;
        glossaryList.appendChild(div);
        if (highlightKey && item.key === highlightKey) {
          setTimeout(() => div.scrollIntoView({ behavior: "smooth", block: "center" }), 40);
        }
      }
    }
    renderGlossary();
    function refreshStageDropdown() {
      stageSelect.innerHTML = "";
      for (const st of STAGES) {
        const opt = document.createElement("option");
        opt.value = String(st.id);
        const done = save.completedStages.includes(st.id) ? " \u2713" : "";
        const locked = st.id > save.unlockedStage ? " (Locked)" : "";
        opt.textContent = `${st.code}${done}${locked}`;
        opt.disabled = st.id > save.unlockedStage;
        if (st.id === currentStage.id) opt.selected = true;
        stageSelect.appendChild(opt);
      }
    }
    function clearPanelHighlights() {
      panelOrbital.classList.remove("tutorial-highlight");
      panelScope.classList.remove("tutorial-highlight");
      panelMap.classList.remove("tutorial-highlight");
    }
    function openWizard(stepIndex = 0) {
      wizardStepIdx = Math.max(0, Math.min(currentStage.wizardSteps.length - 1, stepIndex));
      wizardOpen = true;
      wizardOverlay.classList.remove("hidden");
      renderWizardStep();
      playSfxSafe("popup", { volume: 0.55 });
    }
    function closeWizard() {
      wizardOpen = false;
      wizardOverlay.classList.add("hidden");
      clearPanelHighlights();
      if (!save.seenWizards.includes(currentStage.id)) {
        save.seenWizards.push(currentStage.id);
        saveState("save_slot_1", save).catch(() => {
        });
      }
    }
    function renderWizardStep() {
      const steps = currentStage.wizardSteps;
      const step = steps[wizardStepIdx];
      wizardBadge.textContent = step.badge;
      wizardTitle.textContent = step.title;
      wizardBody.textContent = step.body;
      wizardAnalogy.textContent = step.analogy;
      wizardVocab.innerHTML = "";
      if (step.vocabKeys.length > 0) {
        const label = document.createElement("span");
        label.style.fontSize = "12px";
        label.style.color = "#94a3b8";
        label.style.marginRight = "6px";
        label.textContent = "Key Terms (click to define):";
        wizardVocab.appendChild(label);
        for (const vk of step.vocabKeys) {
          const entry = GLOSSARY.find((g) => g.key === vk);
          if (!entry) continue;
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "vocab-chip";
          chip.textContent = entry.term;
          chip.addEventListener("click", () => {
            playSfxSafe("click");
            openGlossary(vk);
          });
          wizardVocab.appendChild(chip);
        }
      }
      wizardDots.innerHTML = "";
      for (let i = 0; i < steps.length; i++) {
        const dot = document.createElement("div");
        dot.className = i === wizardStepIdx ? "step-dot active" : "step-dot";
        wizardDots.appendChild(dot);
      }
      btnWizardPrev.style.visibility = wizardStepIdx > 0 ? "visible" : "hidden";
      btnWizardNext.textContent = wizardStepIdx < steps.length - 1 ? "Next" : "Start Mapping";
      clearPanelHighlights();
      if (step.highlightPanel === "orbital") panelOrbital.classList.add("tutorial-highlight");
      if (step.highlightPanel === "scope") panelScope.classList.add("tutorial-highlight");
      if (step.highlightPanel === "map") panelMap.classList.add("tutorial-highlight");
    }
    function openGlossary(highlightKey) {
      glossaryOpen = true;
      renderGlossary(highlightKey);
      glossaryOverlay.classList.remove("hidden");
    }
    function closeGlossary() {
      glossaryOpen = false;
      glossaryOverlay.classList.add("hidden");
    }
    function updateToolButtons() {
      const toolMap = [
        [toolHeat, "heat"],
        [toolCool, "cool"],
        [toolCloud, "cloud"],
        [toolClearCloud, "clearCloud"]
      ];
      for (const [btn, tool] of toolMap) {
        btn.classList.toggle("btn-active", activeTool === tool);
      }
      const sizeBtns = [
        byId("sizeS"),
        byId("sizeM"),
        byId("sizeL")
      ];
      sizeBtns.forEach((b, i) => b.classList.toggle("btn-active", brushSize === i + 1));
    }
    function updateAoState() {
      if (!currentStage.hasAdaptiveOptics) {
        aoJitter = 0;
        aoLocked = true;
        wasAoLocked = true;
        return;
      }
      const f = Number(aoFreq.value);
      const d = Number(aoDamp.value);
      aoJitter = computeAoJitter(currentStage, f, d);
      aoLocked = aoJitter <= 0.14;
      if (aoLocked) {
        aoStatus.textContent = "AO LOCKED";
        aoStatus.classList.add("locked");
        if (!wasAoLocked) {
          playSfxSafe("aoLock", { volume: 0.65 });
        }
      } else {
        const pct = Math.round(aoJitter * 100);
        aoStatus.textContent = `JITTER: ${pct}%`;
        aoStatus.classList.remove("locked");
      }
      wasAoLocked = aoLocked;
    }
    function recomputeModelAndScore() {
      modelCurve = computePhaseCurve(playerMap, currentStage.hasEclipseSlicer);
      if (currentStage.hasEclipseSlicer) {
        modelEclipse = computeEclipseSliceCurve(playerMap);
      }
      const match = evaluateMatch(
        playerMap,
        targetMap,
        modelCurve,
        targetCurve,
        currentStage,
        aoJitter
      );
      lastAccuracy = match.accuracy;
      lastHint = match.hint;
      accFill.style.width = `${lastAccuracy}%`;
      accValue.textContent = `${lastAccuracy}%`;
      const matched = lastAccuracy >= currentStage.targetAccuracy;
      accValue.classList.toggle("matched", matched);
      btnCompleteStage.style.display = matched ? "inline-flex" : "none";
      const prevBest = save.bestAccuracies[currentStage.id] ?? 0;
      if (lastAccuracy > prevBest) {
        save.bestAccuracies[currentStage.id] = lastAccuracy;
      }
      totalScore = Object.values(save.bestAccuracies).reduce((sum, v) => sum + v * 10, 0);
      if (matched && !stageClearedCelebrated && screen === "playing") {
        stageClearedCelebrated = true;
        triggerStageComplete();
      }
    }
    function triggerStageComplete() {
      if (!save.completedStages.includes(currentStage.id)) {
        save.completedStages.push(currentStage.id);
      }
      if (currentStage.id < STAGES.length && save.unlockedStage < currentStage.id + 1) {
        save.unlockedStage = currentStage.id + 1;
      }
      saveState("save_slot_1", save).catch(() => {
      });
      refreshStageDropdown();
      completeTitle.textContent = currentStage.discoveryTitle;
      completeSummary.textContent = currentStage.discoverySummary;
      completeScience.textContent = `Real-World Astronomy: ${currentStage.realWorldNote}`;
      btnNextStage.textContent = currentStage.id < STAGES.length ? `Next: Stage ${currentStage.id + 1}` : "Replay from Stage 1";
      completeOverlay.classList.remove("hidden");
      playSfxSafe("clear", { volume: 0.7 });
    }
    function loadStage(stageId, showWizardIfUnseen = true) {
      const found = STAGES.find((s) => s.id === stageId) ?? STAGES[0];
      currentStage = found;
      targetMap = generateTargetMap(found.id);
      playerMap = createEmptyMap(found.id === 3 ? 0.1 : 0.14);
      targetCurve = computePhaseCurve(targetMap, found.hasEclipseSlicer);
      targetEclipse = computeEclipseSliceCurve(targetMap);
      stageTitle.textContent = found.name;
      stageClearedCelebrated = false;
      eclipseZoom = false;
      hintBanner.classList.remove("visible");
      completeOverlay.classList.add("hidden");
      toolCloud.style.display = found.unlocksClouds ? "inline-flex" : "none";
      toolClearCloud.style.display = found.unlocksClouds ? "inline-flex" : "none";
      if (!found.unlocksClouds && (activeTool === "cloud" || activeTool === "clearCloud")) {
        activeTool = "heat";
      }
      aoBar.classList.toggle("visible", found.hasAdaptiveOptics);
      if (found.hasAdaptiveOptics) {
        aoFreq.value = found.id === 3 ? "18" : "78";
        aoDamp.value = found.id === 3 ? "22" : "25";
        wasAoLocked = false;
      }
      updateAoState();
      btnEclipseZoom.style.display = found.hasEclipseSlicer ? "inline-flex" : "none";
      btnEclipseZoom.classList.remove("btn-active");
      updateToolButtons();
      refreshStageDropdown();
      recomputeModelAndScore();
      if (showWizardIfUnseen && screen === "playing" && !save.seenWizards.includes(found.id)) {
        openWizard(0);
      }
    }
    let isPainting = false;
    let lastPaintSfxTime = 0;
    function applyPaintAtEvent(e) {
      const rect = mapCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const layout = getMapLayout(rect.width, rect.height);
      if (x < layout.mapX || x > layout.mapX + layout.mapW || y < layout.mapY || y > layout.mapY + layout.mapH) {
        return;
      }
      const lonNorm = (x - layout.mapX) / layout.mapW;
      const latNorm = (y - layout.mapY) / layout.mapH;
      paintOnMap(playerMap, lonNorm, latNorm, activeTool, brushSize, 0.22);
      recomputeModelAndScore();
      const now = performance.now();
      if (now - lastPaintSfxTime > 90) {
        lastPaintSfxTime = now;
        const sfxKey = activeTool === "cloud" || activeTool === "clearCloud" ? "cloud" : "heat";
        playSfxSafe(sfxKey, { volume: 0.35, jitter: 0.12 });
      }
    }
    mapCanvas.addEventListener("pointerdown", (e) => {
      ensureAudioStarted();
      isPainting = true;
      mapCanvas.setPointerCapture(e.pointerId);
      applyPaintAtEvent(e);
    });
    mapCanvas.addEventListener("pointermove", (e) => {
      if (!isPainting) return;
      applyPaintAtEvent(e);
    });
    const stopPainting = () => {
      isPainting = false;
    };
    mapCanvas.addEventListener("pointerup", stopPainting);
    mapCanvas.addEventListener("pointercancel", stopPainting);
    let isScrubbingScope = false;
    function scrubPhaseAtEvent(e) {
      const rect = scopeCanvas.getBoundingClientRect();
      const padL = 38;
      const padR = 14;
      const plotW = Math.max(20, rect.width - padL - padR);
      const norm = Math.max(0, Math.min(1, (e.clientX - rect.left - padL) / plotW));
      if (eclipseZoom) {
        phase = 0.445 + norm * (0.555 - 0.445);
      } else {
        phase = norm;
      }
    }
    scopeCanvas.addEventListener("pointerdown", (e) => {
      ensureAudioStarted();
      isScrubbingScope = true;
      orbitPlaying = false;
      btnPlayPause.textContent = "Play";
      scopeCanvas.setPointerCapture(e.pointerId);
      scrubPhaseAtEvent(e);
    });
    scopeCanvas.addEventListener("pointermove", (e) => {
      if (!isScrubbingScope) return;
      scrubPhaseAtEvent(e);
    });
    scopeCanvas.addEventListener("pointerup", () => {
      isScrubbingScope = false;
    });
    btnStartGame.addEventListener("click", () => {
      ensureAudioStarted();
      playSfxSafe("click");
      screen = "playing";
      titleOverlay.classList.add("hidden");
      loadStage(save.unlockedStage > 1 ? 1 : 1, true);
    });
    titleOverlay.addEventListener("click", (e) => {
      if (e.target === titleOverlay) {
        btnStartGame.click();
      }
    });
    btnPlayPause.addEventListener("click", () => {
      ensureAudioStarted();
      playSfxSafe("click");
      orbitPlaying = !orbitPlaying;
      btnPlayPause.textContent = orbitPlaying ? "Pause" : "Play";
    });
    stageSelect.addEventListener("change", () => {
      ensureAudioStarted();
      playSfxSafe("click");
      const id = Number(stageSelect.value);
      if (Number.isFinite(id)) {
        loadStage(id, true);
      }
    });
    btnHint.addEventListener("click", () => {
      ensureAudioStarted();
      playSfxSafe("popup", { volume: 0.45 });
      recomputeModelAndScore();
      hintText.textContent = lastHint;
      hintBanner.classList.add("visible");
    });
    btnCloseHint.addEventListener("click", () => {
      playSfxSafe("click");
      hintBanner.classList.remove("visible");
    });
    btnGlossary.addEventListener("click", () => {
      ensureAudioStarted();
      playSfxSafe("click");
      openGlossary();
    });
    btnCloseGlossary.addEventListener("click", () => {
      playSfxSafe("click");
      closeGlossary();
    });
    btnGuide.addEventListener("click", () => {
      ensureAudioStarted();
      openWizard(0);
    });
    const updateMuteLabel = () => {
      btnMute.textContent = audio.isMuted() ? "Audio: OFF" : "Audio: ON";
    };
    updateMuteLabel();
    btnMute.addEventListener("click", () => {
      ensureAudioStarted();
      audio.toggleMute();
      updateMuteLabel();
      if (!audio.isMuted() && !bgmStarted) {
        bgmStarted = true;
        audio.playBgm("bgm", { loop: true, volume: 0.38, fadeMs: 500 });
      }
    });
    btnEclipseZoom.addEventListener("click", () => {
      ensureAudioStarted();
      playSfxSafe("click");
      eclipseZoom = !eclipseZoom;
      btnEclipseZoom.classList.toggle("btn-active", eclipseZoom);
      btnEclipseZoom.textContent = eclipseZoom ? "Full Orbit" : "Eclipse Slicer";
      if (eclipseZoom && (phase < 0.445 || phase > 0.555)) {
        phase = 0.475;
      }
    });
    [toolHeat, toolCool, toolCloud, toolClearCloud].forEach((btn) => {
      btn.addEventListener("click", () => {
        ensureAudioStarted();
        playSfxSafe("click");
        activeTool = btn.dataset.tool;
        updateToolButtons();
      });
    });
    ["sizeS", "sizeM", "sizeL"].forEach((id) => {
      const btn = byId(id);
      btn.addEventListener("click", () => {
        ensureAudioStarted();
        playSfxSafe("click");
        brushSize = Number(btn.dataset.size) || 2;
        updateToolButtons();
      });
    });
    btnResetMap.addEventListener("click", () => {
      ensureAudioStarted();
      playSfxSafe("click");
      playerMap = createEmptyMap(currentStage.id === 3 ? 0.1 : 0.14);
      stageClearedCelebrated = false;
      recomputeModelAndScore();
    });
    btnCompleteStage.addEventListener("click", () => {
      ensureAudioStarted();
      triggerStageComplete();
    });
    const onAoChange = () => {
      ensureAudioStarted();
      updateAoState();
      recomputeModelAndScore();
    };
    aoFreq.addEventListener("input", onAoChange);
    aoDamp.addEventListener("input", onAoChange);
    btnWizardPrev.addEventListener("click", () => {
      playSfxSafe("click");
      if (wizardStepIdx > 0) {
        wizardStepIdx--;
        renderWizardStep();
      }
    });
    btnWizardNext.addEventListener("click", () => {
      playSfxSafe("click");
      if (wizardStepIdx < currentStage.wizardSteps.length - 1) {
        wizardStepIdx++;
        renderWizardStep();
      } else {
        closeWizard();
      }
    });
    btnKeepExploring.addEventListener("click", () => {
      playSfxSafe("click");
      completeOverlay.classList.add("hidden");
    });
    btnNextStage.addEventListener("click", () => {
      playSfxSafe("click");
      completeOverlay.classList.add("hidden");
      const nextId = currentStage.id < STAGES.length ? currentStage.id + 1 : 1;
      loadStage(nextId, true);
    });
    window.addEventListener("keydown", (e) => {
      if (screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        btnStartGame.click();
        return;
      }
      if (e.key === "Escape") {
        if (glossaryOpen) closeGlossary();
        else if (wizardOpen) closeWizard();
        else completeOverlay.classList.add("hidden");
        return;
      }
      if (screen !== "playing" || wizardOpen || glossaryOpen) return;
      if (e.key === " ") {
        e.preventDefault();
        btnPlayPause.click();
      } else if (e.key === "1") {
        toolHeat.click();
      } else if (e.key === "2") {
        toolCool.click();
      } else if (e.key === "3" && currentStage.unlocksClouds) {
        toolCloud.click();
      } else if (e.key === "4" && currentStage.unlocksClouds) {
        toolClearCloud.click();
      } else if (e.key.toLowerCase() === "h") {
        btnHint.click();
      } else if (e.key.toLowerCase() === "g") {
        btnGlossary.click();
      } else if (e.key.toLowerCase() === "m") {
        btnMute.click();
      }
    });
    registerAutoSave(() => ({ save_slot_1: save }), { intervalMs: 12e3 });
    function stepSim(dt) {
      timeSec += dt;
      if (orbitPlaying && !isScrubbingScope) {
        const speed = eclipseZoom ? 0.018 : 0.065;
        phase = (phase + dt * speed) % 1;
        if (eclipseZoom && (phase < 0.445 || phase > 0.555)) {
          phase = 0.445;
        }
      }
      phaseReadout.textContent = `PHASE ${phase.toFixed(2)}`;
    }
    function renderAll() {
      const displayedObserved = applyAdaptiveOpticsNoise(targetCurve, aoJitter, timeSec);
      const displayedObsEclipse = applyAdaptiveOpticsNoise(targetEclipse, aoJitter, timeSec);
      renderOrbitalCanvas(orbitalCanvas, {
        phase,
        time: timeSec,
        stage: currentStage,
        playerMap,
        targetMap,
        aoJitter
      });
      renderOscilloscopeCanvas(scopeCanvas, {
        phase,
        observedCurve: displayedObserved,
        modelCurve,
        observedEclipse: displayedObsEclipse,
        modelEclipse,
        eclipseZoom,
        aoJitter,
        hasAdaptiveOptics: currentStage.hasAdaptiveOptics
      });
      renderMapCanvas(mapCanvas, {
        map: playerMap,
        phase,
        time: timeSec,
        stage: currentStage,
        eclipseZoom
      });
    }
    loadStage(1, false);
    let lastTs = performance.now();
    function frame(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      stepSim(dt);
      renderAll();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.game = {
      get state() {
        return {
          screen,
          stageId: currentStage.id,
          score: totalScore,
          accuracy: lastAccuracy,
          phase: Number(phase.toFixed(3)),
          aoJitter: Number(aoJitter.toFixed(3)),
          aoLocked,
          eclipseZoom,
          completedStages: [...save.completedStages],
          wizardOpen,
          glossaryOpen
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSim(dt);
        }
        renderAll();
      },
      pause() {
        orbitPlaying = false;
        btnPlayPause.textContent = "Play";
      },
      resume() {
        orbitPlaying = true;
        btnPlayPause.textContent = "Pause";
      },
      setStage(stageId) {
        if (stageId > save.unlockedStage) {
          save.unlockedStage = Math.min(STAGES.length, stageId);
        }
        screen = "playing";
        titleOverlay.classList.add("hidden");
        loadStage(stageId, false);
        renderAll();
      },
      applyTargetMap() {
        playerMap = cloneMap(targetMap);
        if (currentStage.hasAdaptiveOptics) {
          aoFreq.value = String(currentStage.aoTargetFreq);
          aoDamp.value = String(currentStage.aoTargetDamp);
          updateAoState();
        }
        recomputeModelAndScore();
        renderAll();
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL3NpbS9waHlzaWNzLnRzIiwgIi4uL3NyYy9yZW5kZXIvY29sb3JzLnRzIiwgIi4uL3NyYy9yZW5kZXIvb3JiaXRhbENhbnZhcy50cyIsICIuLi9zcmMvcmVuZGVyL21hcENhbnZhcy50cyIsICIuLi9zcmMvcmVuZGVyL29zY2lsbG9zY29wZUNhbnZhcy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IEdsb3NzYXJ5RW50cnksIFN0YWdlQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUlk6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGtleTogJ3BoYXNlX2N1cnZlJyxcbiAgICB0ZXJtOiAnUGhhc2UgQ3VydmUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBncmFwaCBzaG93aW5nIGhvdyB0aGUgdG90YWwgYnJpZ2h0bmVzcyBvZiBhIHBsYW5ldCBjaGFuZ2VzIGFzIGl0IG9yYml0cyBpdHMgc3RhciBhbmQgc2hvd3MgdXMgZGlmZmVyZW50IHNpZGVzXHUyMDE0anVzdCBsaWtlIHRoZSBwaGFzZXMgb2YgRWFydGhcdTIwMTlzIE1vb24uJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0ltYWdpbmUgaG9sZGluZyBhIHdhcm0gbGFtcC1saXQgYmFza2V0YmFsbCBpbiBhIGRhcmsgcm9vbSBhbmQgd2Fsa2luZyBhcm91bmQgaXQuIEV2ZW4gZnJvbSBmYXIgYXdheSwgeW91IGNhbiB0ZWxsIHdoaWNoIHNpZGUgaXMgYnJpZ2h0ZXN0IGJ5IHdhdGNoaW5nIHRoZSBnbG93IHJpc2UgYW5kIGZhbGwuJyxcbiAgICBtaXNzaW9uOiAnTWVhc3VyZWQgYnkgU3BpdHplciwgSHViYmxlLCBhbmQgdGhlIEphbWVzIFdlYmIgU3BhY2UgVGVsZXNjb3BlIChKV1NUKS4nLFxuICB9LFxuICB7XG4gICAga2V5OiAndGlkYWxseV9sb2NrZWQnLFxuICAgIHRlcm06ICdUaWRhbGx5IExvY2tlZCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGEgcGxhbmV0XHUyMDE5cyBzcGluIG1hdGNoZXMgaXRzIG9yYml0IHNvIHRoZSBleGFjdCBzYW1lIHNpZGUgYWx3YXlzIGZhY2VzIGl0cyBzdGFyIChwZXJtYW5lbnQgZGF5KSBhbmQgdGhlIG9wcG9zaXRlIHNpZGUgZmFjZXMgZGVlcCBzcGFjZSAocGVybWFuZW50IG5pZ2h0KS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnRWFydGhcdTIwMTlzIE1vb24gaXMgdGlkYWxseSBsb2NrZWQgdG8gRWFydGhcdTIwMTR0aGF0IGlzIHdoeSB3ZSBhbHdheXMgc2VlIHRoZSBzYW1lIGZhY2Ugb2YgdGhlIE1vb24gaW4gdGhlIG5pZ2h0IHNreS4nLFxuICAgIG1pc3Npb246ICdNb3N0IGNsb3NlLW9yYml0aW5nIFwiSG90IEp1cGl0ZXJcIiBleG9wbGFuZXRzIGFyZSB0aWRhbGx5IGxvY2tlZC4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnc3Vic3RlbGxhcl9wb2ludCcsXG4gICAgdGVybTogJ1N1YnN0ZWxsYXIgUG9pbnQgKDBcdTAwQjAgTG9uZ2l0dWRlKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgc3BvdCBvbiBhIHBsYW5ldCB3aGVyZSB0aGUgaG9zdCBzdGFyIGhhbmdzIGRpcmVjdGx5IG92ZXJoZWFkIGF0IGhpZ2ggbm9vbiwgcmVjZWl2aW5nIHRoZSBzdHJvbmdlc3Qgc3RhcmxpZ2h0LicsXG4gICAgYW5hbG9neTpcbiAgICAgICdUaGluayBvZiBpdCBhcyB0aGUgXCJwZXJtYW5lbnQgbm9vblwiIGJ1bGxzZXllIG9uIGEgdGlkYWxseSBsb2NrZWQgcGxhbmV0LicsXG4gICAgbWlzc2lvbjogJ01hcHMgb2YgdGlkYWxseSBsb2NrZWQgd29ybGRzIHBsYWNlIDBcdTAwQjAgbG9uZ2l0dWRlIHJpZ2h0IGF0IHRoZSBTdWJzdGVsbGFyIFBvaW50LicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdqZXRfc3RyZWFtJyxcbiAgICB0ZXJtOiAnRWFzdHdhcmQgSmV0IFN0cmVhbSAoSG90c3BvdCBTaGlmdCknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3VwZXItZmFzdCB3aW5kcyBibG93aW5nIHRob3VzYW5kcyBvZiBtaWxlcyBwZXIgaG91ciBhcm91bmQgdGhlIGVxdWF0b3IgdGhhdCBwdXNoIHRoZSBob3R0ZXN0IGFpciBlYXN0IG9mIHRoZSBTdWJzdGVsbGFyIFBvaW50LicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIGJsb3dpbmcgYWNyb3NzIHRoZSB0b3Agb2YgYSBob3QgY3VwIG9mIHNvdXBcdTIwMTR0aGUgd2FybWVzdCBzdGVhbSBkcmlmdHMgZG93bndpbmQgaW5zdGVhZCBvZiBzdGF5aW5nIHN0cmFpZ2h0IGluIHRoZSBtaWRkbGUhJyxcbiAgICBtaXNzaW9uOiAnRmlyc3QgbWFwcGVkIG9uIEhEIDE4OTczM2IsIHdoZXJlIHRoZSBob3RzcG90IHNpdHMgfjMwXHUwMEIwXHUyMDEzNDBcdTAwQjAgRWFzdCBvZiBub29uLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdtb3JuaW5nX2Nsb3VkcycsXG4gICAgdGVybTogJ01vcm5pbmcgQ2xvdWQgRGVjaycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdCcmlnaHQsIHJlZmxlY3RpdmUgY2xvdWRzIG1hZGUgb2YgdGlueSBtaW5lcmFsIGRyb3BsZXRzIChsaWtlIGxpcXVpZCByb2NrIG9yIHNpbGljYXRlcykgdGhhdCBmb3JtIG9uIHRoZSBjb29sZXIgd2VzdGVybiBcIm1vcm5pbmdcIiBzaWRlIG9mIGEgaG90IGV4b3BsYW5ldC4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnSnVzdCBsaWtlIGNvb2wgbW9ybmluZyBmb2cgZm9ybXMgYmVmb3JlIHN1bnJpc2Ugb24gRWFydGgsIGFsaWVuIG1pbmVyYWwgY2xvdWRzIGNvbmRlbnNlIHdoZXJlIGhvdCBuaWdodHNpZGUgd2luZHMgY29vbCBkb3duLicsXG4gICAgbWlzc2lvbjogJ0tlcGxlci03YiByZXZlYWxlZCBodWdlIHJlZmxlY3RpdmUgY2xvdWQgZGVja3MgY292ZXJpbmcgaXRzIHdlc3Rlcm4gaGVtaXNwaGVyZS4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnaW5mcmFyZWQnLFxuICAgIHRlcm06ICdJbmZyYXJlZCBMaWdodCAoVGhlcm1hbCBHbG93KScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGtpbmQgb2YgbGlnaHQgaW52aXNpYmxlIHRvIGh1bWFuIGV5ZXMgdGhhdCB3YXJtIG9iamVjdHMgZ2xvdyB3aXRoLiBIb3R0ZXIgcmVnaW9ucyBzaGluZSBtdWNoIGJyaWdodGVyIGluIGluZnJhcmVkIHRoYW4gY29vbGVyIHJlZ2lvbnMuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ1RoZXJtYWwgbmlnaHQtdmlzaW9uIGNhbWVyYXMgdXNlIGluZnJhcmVkIGxpZ2h0IHRvIHNlZSB3YXJtIGFuaW1hbHMgb3IgaGVhdCBsZWFrcyBpbiBhIGRhcmsgaG91c2UuJyxcbiAgICBtaXNzaW9uOiAnSldTVCBvYnNlcnZlcyBpbiBpbmZyYXJlZCBzbyBleG9wbGFuZXRzIHNoaW5lIGJyaWdodGVyIGNvbXBhcmVkIHRvIHRoZWlyIHN0YXJzLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdhZGFwdGl2ZV9vcHRpY3MnLFxuICAgIHRlcm06ICdBZGFwdGl2ZSBPcHRpY3MgKERlZm9ybWFibGUgTWlycm9ycyknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3BlY2lhbCBmbGV4aWJsZSB0ZWxlc2NvcGUgbWlycm9ycyBvbiBFYXJ0aCB0aGF0IGJlbmQgaHVuZHJlZHMgb2YgdGltZXMgcGVyIHNlY29uZCB0byBjYW5jZWwgb3V0IHRoZSBibHVycnkgXCJ0d2lua2xpbmdcIiBjYXVzZWQgYnkgRWFydGhcdTIwMTlzIG1vdmluZyBhaXIuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2Ugbm9pc2UtY2FuY2VsaW5nIGhlYWRwaG9uZXMsIGJ1dCBmb3Igc3RhcmxpZ2h0XHUyMDE0dGhlIG1pcnJvciBjcmVhdGVzIHRoZSBleGFjdCBvcHBvc2l0ZSB3aWdnbGUgdG8gZmxhdHRlbiBvdXQgYXRtb3NwaGVyaWMgaml0dGVyIScsXG4gICAgbWlzc2lvbjogJ1VzZWQgYXQgZ2lhbnQgbW91bnRhaW4gb2JzZXJ2YXRvcmllcyBsaWtlIHRoZSBWZXJ5IExhcmdlIFRlbGVzY29wZSAoVkxUKSBhbmQgS2Vjay4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnc2Vjb25kYXJ5X2VjbGlwc2UnLFxuICAgIHRlcm06ICdTZWNvbmRhcnkgRWNsaXBzZSAoSW5ncmVzcyAmIEVncmVzcyknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIG1vbWVudCBhbiBleG9wbGFuZXQgc2xpZGVzIGJlaGluZCBpdHMgaG9zdCBzdGFyIChJbmdyZXNzKSBhbmQgdGhlbiBwZWVrcyBiYWNrIG91dCBvbiB0aGUgb3RoZXIgc2lkZSAoRWdyZXNzKS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnTGlrZSBzbG93bHkgc2xpZGluZyBhIGN1cnRhaW4gYWNyb3NzIGEgZ2xvd2luZyBwYWludGluZ1x1MjAxNHdhdGNoaW5nIGhvdyBmYXN0IHRoZSBicmlnaHRuZXNzIGRyb3BzIHRlbGxzIHlvdSBleGFjdGx5IHdoZXJlIHRoZSBicmlnaHRlc3Qgc3BvdHMgYXJlLCBzbGljZSBieSBzbGljZSEnLFxuICAgIG1pc3Npb246ICdFY2xpcHNlIG1hcHBpbmcgbGV0cyBhc3Ryb25vbWVycyByZXNvbHZlIGJvdGggbGF0aXR1ZGUgKG5vcnRoXHUyMDEzc291dGgpIGFuZCBsb25naXR1ZGUgKGVhc3RcdTIwMTN3ZXN0KS4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnaW52ZXJzZV9tYXBwaW5nJyxcbiAgICB0ZXJtOiAnSW52ZXJzZSBNYXBwaW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1dvcmtpbmcgYmFja3dhcmQgZnJvbSBhIDFEIGJyaWdodG5lc3Mgd2F2ZSAodGhlIGRhdGEpIHRvIHJlY29uc3RydWN0IGEgMkQgcGljdHVyZSBvZiB0aGUgcGxhbmV0XHUyMDE5cyB3ZWF0aGVyLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIGZpZ3VyaW5nIG91dCB0aGUgc2hhcGUgb2YgYW4gb2JqZWN0IGJ5IHN0dWR5aW5nIGl0cyBzaGFkb3cgZnJvbSBldmVyeSBhbmdsZS4nLFxuICAgIG1pc3Npb246ICdDb3JlIHRlY2huaXF1ZSBvZiBtb2Rlcm4gZXhvcGxhbmV0IG1ldGVvcm9sb2d5LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY29kZTogJ1NUQUdFIDEnLFxuICAgIG5hbWU6ICdIRC0xODliOiBTY29yY2hpbmcgU3VwZXItUm90YXRvcicsXG4gICAgc3VidGl0bGU6ICdQaGFzZSBDdXJ2ZXMgJiBFYXN0d2FyZCBKZXQgU3RyZWFtcycsXG4gICAgdGFyZ2V0QWNjdXJhY3k6IDkwLFxuICAgIHVubG9ja3NDbG91ZHM6IGZhbHNlLFxuICAgIGhhc0FkYXB0aXZlT3B0aWNzOiBmYWxzZSxcbiAgICBoYXNFY2xpcHNlU2xpY2VyOiBmYWxzZSxcbiAgICBhb1RhcmdldEZyZXE6IDUwLFxuICAgIGFvVGFyZ2V0RGFtcDogNTAsXG4gICAgc3RhckNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgc3RhckNvcmVDb2xvcjogJyNmZWY5YzMnLFxuICAgIGRpc2NvdmVyeVRpdGxlOiAnU3VwZXItUm90YXRpbmcgSmV0IFN0cmVhbSBEaXNjb3ZlcmVkIScsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdZb3UgaW52ZXJ0ZWQgdGhlIDEtcGl4ZWwgcGhhc2UgY3VydmUgYW5kIHVuY292ZXJlZCBhIHNjb3JjaGluZyAyLDEwMCBLIGhvdHNwb3QgYmxvd24gKzM1XHUwMEIwIEVhc3Qgb2YgdGhlIFN1YnN0ZWxsYXIgUG9pbnQhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWwgYXN0cm9ub21lcnMgbWFkZSB0aGlzIGV4YWN0IGRpc2NvdmVyeSBvbiBleG9wbGFuZXQgSEQgMTg5NzMzYiB1c2luZyB0aGUgU3BpdHplciBTcGFjZSBUZWxlc2NvcGU6IGJlY2F1c2UgdGhlIGluZnJhcmVkIHBlYWsgYXJyaXZlZCBCRUZPUkUgdGhlIHNlY29uZGFyeSBlY2xpcHNlLCB0aGV5IHByb3ZlZCBzdXBlcnNvbmljIDUsMDAwIG1waCB3aW5kcyB3ZXJlIHB1c2hpbmcgaGVhdCBlYXN0d2FyZCEnLFxuICAgIHdpemFyZFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGJhZGdlOiAnVFVUT1JJQUwgXHUyMDIyIFNURVAgMSBPRiAzJyxcbiAgICAgICAgdGl0bGU6ICdTbWFsbGVyIFRoYW4gT25lIFNpbmdsZSBQaXhlbCEnLFxuICAgICAgICBib2R5OiAnTG9vayBhdCB0aGUgdG9wLWxlZnQgcGFuZWw6IG91ciBleG9wbGFuZXQgSEQtMTg5YiBpcyA2NCBsaWdodC15ZWFycyBhd2F5LiBFdmVuIHRvIGEgZ2lhbnQgc3BhY2UgdGVsZXNjb3BlLCBpdCBpcyBhIHNpbmdsZSBnbG93aW5nIGRvdFx1MjAxNGEgMVx1MDBENzEgcGl4ZWwhIFlldCB3ZSBjYW4gc3RpbGwgbWFwIGl0cyB3ZWF0aGVyIGJ5IHRyYWNraW5nIGhvdyBpdHMgaW5mcmFyZWQgZ2xvdyByaXNlcyBhbmQgZmFsbHMgYXMgaXQgb3JiaXRzLicsXG4gICAgICAgIGFuYWxvZ3k6XG4gICAgICAgICAgJ1RoaW5rIG9mIHdhbGtpbmcgYXJvdW5kIGEgd2FybSBjYW1wZmlyZSB3aXRoIHlvdXIgZXllcyBjbG9zZWQ6IHlvdSBjYW4gc3RpbGwgdGVsbCB3aGljaCBzaWRlIGlzIGhvdHRlc3QganVzdCBieSBmZWVsaW5nIHRoZSB3YXJtdGggcmlzZSBhbmQgZmFsbCEnLFxuICAgICAgICB2b2NhYktleXM6IFsndGlkYWxseV9sb2NrZWQnLCAnaW5mcmFyZWQnXSxcbiAgICAgICAgaGlnaGxpZ2h0UGFuZWw6ICdvcmJpdGFsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGJhZGdlOiAnVFVUT1JJQUwgXHUyMDIyIFNURVAgMiBPRiAzJyxcbiAgICAgICAgdGl0bGU6ICdSZWFkIHRoZSBPcHRpY3MgV2F2ZSBPc2NpbGxvc2NvcGUnLFxuICAgICAgICBib2R5OiAnSW4gdGhlIGJvdHRvbS1sZWZ0IE9zY2lsbG9zY29wZSwgdGhlIGdsb3dpbmcgY3lhbiB3YXZlIGlzIHRoZSBPYnNlcnZlZCBQaGFzZSBDdXJ2ZSBmcm9tIHRoZSB0ZWxlc2NvcGUuIE5vdGljZSBob3cgdGhlIGJyaWdodG5lc3MgcGVha3MgQkVGT1JFIFBoYXNlIDAuNTAgKFNlY29uZGFyeSBFY2xpcHNlKVx1MjAxNHRoYXQgaXMgYSBjbHVlIHRoYXQgdGhlIGhvdHRlc3Qgc3BvdCBpcyBwdXNoZWQgRWFzdCBvZiAwXHUwMEIwIScsXG4gICAgICAgIGFuYWxvZ3k6XG4gICAgICAgICAgJ1doZW4gdGhlIG9yYW5nZSBNb2RlbCBDdXJ2ZSBsaW5lcyB1cCByaWdodCBvbiB0b3Agb2YgdGhlIGN5YW4gT2JzZXJ2ZWQgQ3VydmUsIHlvdXIgd2VhdGhlciBtYXAgbWF0Y2hlcyB0aGUgcmVhbCBwbGFuZXQhJyxcbiAgICAgICAgdm9jYWJLZXlzOiBbJ3BoYXNlX2N1cnZlJywgJ2pldF9zdHJlYW0nXSxcbiAgICAgICAgaGlnaGxpZ2h0UGFuZWw6ICdzY29wZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBiYWRnZTogJ1RVVE9SSUFMIFx1MjAyMiBTVEVQIDMgT0YgMycsXG4gICAgICAgIHRpdGxlOiAnUGFpbnQgdGhlIEFsaWVuIFdlYXRoZXIgTWFwJyxcbiAgICAgICAgYm9keTogJ0RyYWcgYWNyb3NzIHRoZSBFeG9wbGFuZXQgV2VhdGhlciBNYXAgb24gdGhlIHJpZ2h0IHdpdGggdGhlIEhlYXQgKyBicnVzaCB0byBwYWludCB0aGUgc2NvcmNoaW5nIGhvdHNwb3QgKGFuZCBDb29sIC0gaWYgeW91IHBhaW50IHRvbyBtdWNoKS4gV2F0Y2ggeW91ciBvcmFuZ2UgTW9kZWwgQ3VydmUgc2hpZnQgaW4gcmVhbCB0aW1lLiBSZWFjaCA5MCUgTWF0Y2ggdG8gbG9jayBpbiB5b3VyIGRpc2NvdmVyeSEnLFxuICAgICAgICBhbmFsb2d5OlxuICAgICAgICAgICdUaXA6IDBcdTAwQjAgaXMgcGVybWFuZW50IG5vb24gKFN1YnN0ZWxsYXIgUG9pbnQpLiBUcnkgcGFpbnRpbmcgYSBicmlnaHQgZXF1YXRvcmlhbCBob3RzcG90IHNoaWZ0ZWQgc2xpZ2h0bHkgRWFzdCAodG93YXJkICszNVx1MDBCMCkgYW5kIGtlZXBpbmcgdGhlIG5pZ2h0c2lkZSAoLTE4MFx1MDBCMCAvICsxODBcdTAwQjApIGNvb2whJyxcbiAgICAgICAgdm9jYWJLZXlzOiBbJ3N1YnN0ZWxsYXJfcG9pbnQnLCAnaW52ZXJzZV9tYXBwaW5nJ10sXG4gICAgICAgIGhpZ2hsaWdodFBhbmVsOiAnbWFwJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIGNvZGU6ICdTVEFHRSAyJyxcbiAgICBuYW1lOiAnS2VwbGVyLTdiOiBNb3JuaW5nIENsb3VkIERlY2snLFxuICAgIHN1YnRpdGxlOiAnUmVmbGVjdGl2ZSBDbG91ZHMgb24gdGhlIFdlc3Rlcm4gVGVybWluYXRvcicsXG4gICAgdGFyZ2V0QWNjdXJhY3k6IDkwLFxuICAgIHVubG9ja3NDbG91ZHM6IHRydWUsXG4gICAgaGFzQWRhcHRpdmVPcHRpY3M6IGZhbHNlLFxuICAgIGhhc0VjbGlwc2VTbGljZXI6IGZhbHNlLFxuICAgIGFvVGFyZ2V0RnJlcTogNTAsXG4gICAgYW9UYXJnZXREYW1wOiA1MCxcbiAgICBzdGFyQ29sb3I6ICcjZmRlMDQ3JyxcbiAgICBzdGFyQ29yZUNvbG9yOiAnI2ZmZmZmZicsXG4gICAgZGlzY292ZXJ5VGl0bGU6ICdBbGllbiBNb3JuaW5nIENsb3VkIERlY2sgTWFwcGVkIScsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdZb3UgY29tYmluZWQgdGhlcm1hbCBoZWF0IG1hcHBpbmcgd2l0aCByZWZsZWN0aXZlIG1pbmVyYWwgY2xvdWRzIG9uIHRoZSBjb29sZXIgd2VzdGVybiBtb3JuaW5nIGhlbWlzcGhlcmUgKC0xMTBcdTAwQjAgdG8gLTIwXHUwMEIwKSwgZXhwbGFpbmluZyB0aGUgbG9wc2lkZWQgZGlwIGluIHRoZSBwaGFzZSBjdXJ2ZSEnLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnT24gdGhlIHJlYWwgZXhvcGxhbmV0IEtlcGxlci03YiwgYXN0cm9ub21lcnMgdXNlZCBLZXBsZXIgYW5kIFNwaXR6ZXIgdG9nZXRoZXIgdG8gZGlzY292ZXIgaHVnZSwgYnJpZ2h0IGNsb3VkcyBjb3ZlcmluZyB0aGUgd2VzdGVybiBcIm1vcm5pbmdcIiBoYWxmIG9mIHRoZSBwbGFuZXQsIHdoaWxlIHRoZSBlYXN0ZXJuIFwiZXZlbmluZ1wiIGhhbGYgc3RheXMgY2xlYXIgYW5kIGJsYXppbmcgaG90LicsXG4gICAgd2l6YXJkU3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgYmFkZ2U6ICdORVcgU1lTVEVNIFVOTE9DS0VEIFx1MjAyMiBDTE9VRFMnLFxuICAgICAgICB0aXRsZTogJ1JlZmxlY3RpdmUgTW9ybmluZyBDbG91ZHMnLFxuICAgICAgICBib2R5OiAnTmV3IHRvb2wgdW5sb2NrZWQ6IENsb3VkICsgYW5kIENsZWFyIENsb3VkISBPbiBob3QgZXhvcGxhbmV0cywgdmFwb3JpemVkIHJvY2sgYW5kIG1pbmVyYWxzIGJsb3cgYXJvdW5kIHRvIHRoZSBjb29sZXIgd2VzdGVybiBcIm1vcm5pbmdcIiBzaWRlICgtOTBcdTAwQjAgbG9uZ2l0dWRlKSBhbmQgY29uZGVuc2UgaW50byB0aGljaywgcmVmbGVjdGl2ZSBjbG91ZCBkZWNrcy4nLFxuICAgICAgICBhbmFsb2d5OlxuICAgICAgICAgICdMaWtlIGNvb2wgbW9ybmluZyBmb2cgYmxhbmtldGluZyBhIHZhbGxleSBiZWZvcmUgc3VucmlzZSwgdGhpY2sgY2xvdWRzIHRyYXAgaGVhdCBiZWxvdyBhbmQgbWFrZSB0aGUgbW9ybmluZyBzaWRlIGxvb2sgZGltbWVyIGluIGluZnJhcmVkXHUyMDE0Y3JlYXRpbmcgYSBkaXAgYWZ0ZXIgUGhhc2UgMC41MCEnLFxuICAgICAgICB2b2NhYktleXM6IFsnbW9ybmluZ19jbG91ZHMnLCAncGhhc2VfY3VydmUnXSxcbiAgICAgICAgaGlnaGxpZ2h0UGFuZWw6ICdtYXAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYmFkZ2U6ICdTVEFHRSAyIE9CSkVDVElWRScsXG4gICAgICAgIHRpdGxlOiAnQmFsYW5jZSBIZWF0ICYgQ2xvdWRzJyxcbiAgICAgICAgYm9keTogJ0ZpcnN0IHBhaW50IHRoZSBob3QgZGF5c2lkZSBhbmQgZWFzdHdhcmQgamV0IHN0cmVhbSAoKzMwXHUwMEIwIEVhc3QpIHdpdGggSGVhdCArLiBUaGVuIHN3aXRjaCB0byB0aGUgQ2xvdWQgKyBicnVzaCBhbmQgcGFpbnQgYSBjbG91ZCBkZWNrIGFjcm9zcyB0aGUgbW9ybmluZyBzaWRlICgtMTEwXHUwMEIwIHRvIC0yMFx1MDBCMCkgdW50aWwgeW91ciBvcmFuZ2Ugd2F2ZSBodWdzIHRoZSBjeWFuIE9ic2VydmVkIEN1cnZlIGF0IFx1MjI2NTkwJSEnLFxuICAgICAgICBhbmFsb2d5OlxuICAgICAgICAgICdIaW50OiBJZiB5b3VyIG9yYW5nZSBjdXJ2ZSBpcyB0b28gaGlnaCBiZXR3ZWVuIFBoYXNlIDAuNjAgYW5kIDAuODUsIGFkZCBtb3JlIHJlZmxlY3RpdmUgY2xvdWRzIG9uIHRoZSBtb3JuaW5nICgtOTBcdTAwQjApIHNpZGUhJyxcbiAgICAgICAgdm9jYWJLZXlzOiBbJ3N1YnN0ZWxsYXJfcG9pbnQnLCAnamV0X3N0cmVhbSddLFxuICAgICAgICBoaWdobGlnaHRQYW5lbDogJ3Njb3BlJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGNvZGU6ICdTVEFHRSAzJyxcbiAgICBuYW1lOiAnV0FTUC00M2I6IEdyb3VuZCBBcnJheSAmIE1pcnJvcnMnLFxuICAgIHN1YnRpdGxlOiAnQWRhcHRpdmUgT3B0aWNzIEF0bW9zcGhlcmljIERlLUppdHRlcmluZycsXG4gICAgdGFyZ2V0QWNjdXJhY3k6IDkwLFxuICAgIHVubG9ja3NDbG91ZHM6IHRydWUsXG4gICAgaGFzQWRhcHRpdmVPcHRpY3M6IHRydWUsXG4gICAgaGFzRWNsaXBzZVNsaWNlcjogZmFsc2UsXG4gICAgYW9UYXJnZXRGcmVxOiA3NCxcbiAgICBhb1RhcmdldERhbXA6IDYyLFxuICAgIHN0YXJDb2xvcjogJyNmYjkyM2MnLFxuICAgIHN0YXJDb3JlQ29sb3I6ICcjZmZlZGQ1JyxcbiAgICBkaXNjb3ZlcnlUaXRsZTogJ0dyb3VuZCBBcnJheSBTaWduYWwgQ2xlYXJlZCAmIEludmVydGVkIScsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdZb3UgdHVuZWQgdGhlIG1vdW50YWluIG9ic2VydmF0b3J5XHUyMDE5cyBBZGFwdGl2ZSBPcHRpY3MgZGVmb3JtYWJsZSBtaXJyb3JzIHRvIGNhbmNlbCBFYXJ0aFx1MjAxOXMgYXRtb3NwaGVyaWMgdHVyYnVsZW5jZSwgdGhlbiBtYXBwZWQgV0FTUC00M2JcdTIwMTlzIGludGVuc2UgZGF5c2lkZS1uaWdodHNpZGUgY29udHJhc3QgYW5kIG1vcm5pbmcgY2xvdWRzIScsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdHaWFudCBtb3VudGFpbiBvYnNlcnZhdG9yaWVzIGxpa2UgdGhlIFZlcnkgTGFyZ2UgVGVsZXNjb3BlIChWTFQpIGluIENoaWxlIGZpcmUgbGFzZXIgZ3VpZGUgc3RhcnMgaW50byB0aGUgc2t5IGFuZCBmbGV4IHRoaW4gZ2xhc3MgbWlycm9ycyAxLDAwMCB0aW1lcyBwZXIgc2Vjb25kIHRvIHVuZG8gdGhlIHR3aW5rbGluZyBvZiBFYXJ0aFx1MjAxOXMgYXRtb3NwaGVyZS4nLFxuICAgIHdpemFyZFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGJhZGdlOiAnTkVXIFRPT0wgVU5MT0NLRUQgXHUyMDIyIEFEQVBUSVZFIE9QVElDUycsXG4gICAgICAgIHRpdGxlOiAnVGFtaW5nIEVhcnRoXHUyMDE5cyBUd2lua2xpbmcgQWlyJyxcbiAgICAgICAgYm9keTogJ1lvdSBhcmUgbm93IG9ic2VydmluZyBmcm9tIGEgR3JvdW5kIFRlbGVzY29wZSBBcnJheSBoaWdoIG9uIGEgZGVzZXJ0IG1vdW50YWluISBMb29rIGF0IHRoZSBjeWFuIE9ic2VydmVkIEN1cnZlXHUyMDE0RWFydGhcdTIwMTlzIHR1cmJ1bGVudCBhaXIgaXMgbWFraW5nIHRoZSBzaWduYWwgaml0dGVyIHdpbGRseS4nLFxuICAgICAgICBhbmFsb2d5OlxuICAgICAgICAgICdJdCBpcyBsaWtlIHRyeWluZyB0byByZWFkIGEgc3RyZWV0IHNpZ24gdGhyb3VnaCBzaGltbWVyaW5nIGhlYXQgd2F2ZXMgb3ZlciBhIHN1bW1lciBoaWdod2F5LiBBZGFwdGl2ZSBPcHRpY3MgbWlycm9ycyBiZW5kIGluIHJlYWwgdGltZSB0byBjYW5jZWwgdGhlIHNoaW1tZXIhJyxcbiAgICAgICAgdm9jYWJLZXlzOiBbJ2FkYXB0aXZlX29wdGljcycsICdpbmZyYXJlZCddLFxuICAgICAgICBoaWdobGlnaHRQYW5lbDogJ3Njb3BlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGJhZGdlOiAnU1RBR0UgMyBPQkpFQ1RJVkUnLFxuICAgICAgICB0aXRsZTogJ1R1bmUgdGhlIERlZm9ybWFibGUgTWlycm9ycyBGaXJzdCcsXG4gICAgICAgIGJvZHk6ICdTbGlkZSB0aGUgQU8gTWlycm9yIEZyZXEgYW5kIERhbXBpbmcgY29udHJvbHMgdW5kZXIgdGhlIE9zY2lsbG9zY29wZSB1bnRpbCB0aGUgaml0dGVyIGRyb3BzIGFuZCB0aGUgYmFkZ2UgdHVybnMgZ3JlZW4gKEFPIExPQ0tFRCkuIE9uY2UgdGhlIGN5YW4gd2F2ZSBpcyBjcnlzdGFsIGNsZWFyLCBwYWludCBXQVNQLTQzYlx1MjAxOXMgc2NvcmNoaW5nIGVhc3Rlcm4gaG90c3BvdCBhbmQgY2hpbGx5IGNsb3VkeSBuaWdodHNpZGUgdG8gcmVhY2ggXHUyMjY1OTAlIScsXG4gICAgICAgIGFuYWxvZ3k6XG4gICAgICAgICAgJ1dhdGNoIHRoZSBjeWFuIHdhdmUgc3RlYWR5IGl0c2VsZiBhcyB5b3UgYXBwcm9hY2ggdGhlIHN3ZWV0IHNwb3Qgb24gYm90aCBzbGlkZXJzIScsXG4gICAgICAgIHZvY2FiS2V5czogWydhZGFwdGl2ZV9vcHRpY3MnLCAnaW52ZXJzZV9tYXBwaW5nJ10sXG4gICAgICAgIGhpZ2hsaWdodFBhbmVsOiAnc2NvcGUnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ1NUQUdFIDQnLFxuICAgIG5hbWU6ICdIRC0yMDliOiBFY2xpcHNlIFNsaWNlciBGaW5hbGUnLFxuICAgIHN1YnRpdGxlOiAnU2Vjb25kYXJ5IEVjbGlwc2UgSW5ncmVzcyAmIEVncmVzcyBNYXBwaW5nJyxcbiAgICB0YXJnZXRBY2N1cmFjeTogOTAsXG4gICAgdW5sb2Nrc0Nsb3VkczogdHJ1ZSxcbiAgICBoYXNBZGFwdGl2ZU9wdGljczogdHJ1ZSxcbiAgICBoYXNFY2xpcHNlU2xpY2VyOiB0cnVlLFxuICAgIGFvVGFyZ2V0RnJlcTogMzgsXG4gICAgYW9UYXJnZXREYW1wOiA4MCxcbiAgICBzdGFyQ29sb3I6ICcjZmFjYzE1JyxcbiAgICBzdGFyQ29yZUNvbG9yOiAnI2ZlZmNlOCcsXG4gICAgZGlzY292ZXJ5VGl0bGU6ICdGdWxsIDJEIEVjbGlwc2UgV2VhdGhlciBNYXAgQ29tcGxldGUhJyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ01hc3RlciBBc3Ryb25vbWVyISBCeSBjb21iaW5pbmcgQWRhcHRpdmUgT3B0aWNzLCBmdWxsLW9yYml0IFBoYXNlIEN1cnZlcywgYW5kIFNlY29uZGFyeSBFY2xpcHNlIEluZ3Jlc3MvRWdyZXNzIHNsaWNpbmcsIHlvdSByZXNvbHZlZCBib3RoIGxvbmdpdHVkZSBBTkQgbGF0aXR1ZGVcdTIwMTRwaW5wb2ludGluZyBhbiBlcXVhdG9yaWFsIGpldCBzdHJlYW0gcGx1cyBjb29sIHBvbGFyIGNsb3VkIGNhcHMhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0VjbGlwc2UgbWFwcGluZyB3aXRoIEpXU1QgaXMgaG93IGFzdHJvbm9tZXJzIGNyZWF0ZSB0cnVlIDJEIGxhdGl0dWRlLWFuZC1sb25naXR1ZGUgd2VhdGhlciBtYXBzIG9mIHBsYW5ldHMgaHVuZHJlZHMgb2YgbGlnaHQteWVhcnMgYXdheSwgd2l0aG91dCBldmVyIHJlc29sdmluZyBhIHNpbmdsZSBwaXhlbCEnLFxuICAgIHdpemFyZFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGJhZGdlOiAnRklOQUwgVE9PTCBVTkxPQ0tFRCBcdTIwMjIgRUNMSVBTRSBTTElDRVInLFxuICAgICAgICB0aXRsZTogJ1NsaWNpbmcgdGhlIFBsYW5ldCBCZWhpbmQgSXRzIFN0YXInLFxuICAgICAgICBib2R5OiAnQSBub3JtYWwgcGhhc2UgY3VydmUgYmxlbmRzIG5vcnRoIGFuZCBzb3V0aCBsYXRpdHVkZXMgdG9nZXRoZXIuIFRvIG1hcCBsYXRpdHVkZSB0b28sIGFzdHJvbm9tZXJzIHpvb20gaW50byB0aGUgU2Vjb25kYXJ5IEVjbGlwc2VcdTIwMTR3aGVuIHRoZSBzdGFyXHUyMDE5cyBjdXJ2ZWQgZWRnZSBzd2VlcHMgYWNyb3NzIHRoZSBwbGFuZXQgZHVyaW5nIEluZ3Jlc3MgKGhpZGluZykgYW5kIEVncmVzcyAocmVhcHBlYXJpbmcpIScsXG4gICAgICAgIGFuYWxvZ3k6XG4gICAgICAgICAgJ0ltYWdpbmUgc2xpZGluZyBhIGN1cnZlZCBjdXJ0YWluIGFjcm9zcyBhIGdsb3dpbmcgbGFudGVybjogdGhlIGV4YWN0IHNoYXBlIG9mIHRoZSBkaW1taW5nIGN1cnZlIHJldmVhbHMgd2hldGhlciB0aGUgZ2xvdyBpcyBjb25jZW50cmF0ZWQgbmVhciB0aGUgZXF1YXRvciBvciBzcHJlYWQgdG93YXJkIHRoZSBwb2xlcyEnLFxuICAgICAgICB2b2NhYktleXM6IFsnc2Vjb25kYXJ5X2VjbGlwc2UnLCAnaW52ZXJzZV9tYXBwaW5nJ10sXG4gICAgICAgIGhpZ2hsaWdodFBhbmVsOiAnc2NvcGUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYmFkZ2U6ICdGSU5BTCBDSEFMTEVOR0UnLFxuICAgICAgICB0aXRsZTogJ0Z1bGwgT2JzZXJ2YXRvcnkgV29ya2Zsb3cnLFxuICAgICAgICBib2R5OiAnMSkgTG9jayBpbiB0aGUgQWRhcHRpdmUgT3B0aWNzIG1pcnJvcnMgdG8gY2xlYXIgYXRtb3NwaGVyaWMgaml0dGVyLiAyKSBDbGljayBcIkVjbGlwc2UgU2xpY2VyXCIgb24gdGhlIE9zY2lsbG9zY29wZSB0byBpbnNwZWN0IHRoZSB6b29tZWQgSW5ncmVzcy9FZ3Jlc3Mgc3RlcHMuIDMpIFBhaW50IGEgdGlnaHQgc2NvcmNoaW5nIGVxdWF0b3JpYWwgaG90c3BvdCAoKzI1XHUwMEIwIEVhc3QpIHdpdGggY29vbCBwb2xhciBjbG91ZCBjYXBzIG5lYXIgdGhlIHRvcCAmIGJvdHRvbSBsYXRpdHVkZXMgdG8gaGl0IFx1MjI2NTkwJSEnLFxuICAgICAgICBhbmFsb2d5OlxuICAgICAgICAgICdZb3Ugbm93IGNvbW1hbmQgdGhlIGNvbXBsZXRlIHRvb2xraXQgb2YgYSByZWFsLXdvcmxkIGV4b3BsYW5ldCBtZXRlb3JvbG9naXN0IScsXG4gICAgICAgIHZvY2FiS2V5czogWydzZWNvbmRhcnlfZWNsaXBzZScsICdtb3JuaW5nX2Nsb3VkcyddLFxuICAgICAgICBoaWdobGlnaHRQYW5lbDogJ21hcCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImV4cG9ydCBjb25zdCBMT05fQ0VMTFMgPSAzNjsgLy8gMTAgZGVncmVlcyBwZXIgY2VsbCwgZnJvbSAtMTgwIHRvICsxODBcbmV4cG9ydCBjb25zdCBMQVRfQ0VMTFMgPSAxMjsgLy8gMTUgZGVncmVlcyBwZXIgY2VsbCwgZnJvbSAtOTAgdG8gKzkwXG5leHBvcnQgY29uc3QgQ1VSVkVfU0FNUExFUyA9IDk2O1xuZXhwb3J0IGNvbnN0IEVDTElQU0VfU0FNUExFUyA9IDQ4O1xuXG5leHBvcnQgdHlwZSBCcnVzaFRvb2wgPSAnaGVhdCcgfCAnY29vbCcgfCAnY2xvdWQnIHwgJ2NsZWFyQ2xvdWQnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBsYW5ldE1hcCB7XG4gIC8qKiAwLi4xIG5vcm1hbGl6ZWQgaW5mcmFyZWQgaGVhdCAobWFwcyB0byB+NjAwSy4uMjQwMEspICovXG4gIGhlYXQ6IEZsb2F0MzJBcnJheTtcbiAgLyoqIDAuLjEgcmVmbGVjdGl2ZSBjbG91ZCBvcGFjaXR5IChibG9ja3MgZGVlcCB0aGVybWFsIGVtaXNzaW9uKSAqL1xuICBjbG91ZDogRmxvYXQzMkFycmF5O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFdpemFyZFN0ZXAge1xuICBiYWRnZTogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIGFuYWxvZ3k6IHN0cmluZztcbiAgdm9jYWJLZXlzOiBzdHJpbmdbXTtcbiAgaGlnaGxpZ2h0UGFuZWw/OiAnb3JiaXRhbCcgfCAnc2NvcGUnIHwgJ21hcCcgfCBudWxsO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdsb3NzYXJ5RW50cnkge1xuICBrZXk6IHN0cmluZztcbiAgdGVybTogc3RyaW5nO1xuICBkZWZpbml0aW9uOiBzdHJpbmc7XG4gIGFuYWxvZ3k6IHN0cmluZztcbiAgbWlzc2lvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN0YWdlQ29uZmlnIHtcbiAgaWQ6IG51bWJlcjtcbiAgY29kZTogc3RyaW5nO1xuICBuYW1lOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIHRhcmdldEFjY3VyYWN5OiBudW1iZXI7XG4gIHVubG9ja3NDbG91ZHM6IGJvb2xlYW47XG4gIGhhc0FkYXB0aXZlT3B0aWNzOiBib29sZWFuO1xuICBoYXNFY2xpcHNlU2xpY2VyOiBib29sZWFuO1xuICBhb1RhcmdldEZyZXE6IG51bWJlcjtcbiAgYW9UYXJnZXREYW1wOiBudW1iZXI7XG4gIHN0YXJDb2xvcjogc3RyaW5nO1xuICBzdGFyQ29yZUNvbG9yOiBzdHJpbmc7XG4gIGRpc2NvdmVyeVRpdGxlOiBzdHJpbmc7XG4gIGRpc2NvdmVyeVN1bW1hcnk6IHN0cmluZztcbiAgcmVhbFdvcmxkTm90ZTogc3RyaW5nO1xuICB3aXphcmRTdGVwczogV2l6YXJkU3RlcFtdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE1hdGNoUmVzdWx0IHtcbiAgYWNjdXJhY3k6IG51bWJlcjtcbiAgY3VydmVBY2N1cmFjeTogbnVtYmVyO1xuICBzcGF0aWFsQWNjdXJhY3k6IG51bWJlcjtcbiAgZWNsaXBzZUFjY3VyYWN5OiBudW1iZXI7XG4gIGhpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTYXZlRGF0YSB7XG4gIHNjaGVtYVZlcnNpb246IG51bWJlcjtcbiAgdW5sb2NrZWRTdGFnZTogbnVtYmVyO1xuICBjb21wbGV0ZWRTdGFnZXM6IG51bWJlcltdO1xuICBiZXN0QWNjdXJhY2llczogUmVjb3JkPG51bWJlciwgbnVtYmVyPjtcbiAgc2VlbldpemFyZHM6IG51bWJlcltdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gICAgc3RhZ2VJZDogbnVtYmVyO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgYWNjdXJhY3k6IG51bWJlcjtcbiAgICBwaGFzZTogbnVtYmVyO1xuICAgIGFvSml0dGVyOiBudW1iZXI7XG4gICAgYW9Mb2NrZWQ6IGJvb2xlYW47XG4gICAgZWNsaXBzZVpvb206IGJvb2xlYW47XG4gICAgY29tcGxldGVkU3RhZ2VzOiBudW1iZXJbXTtcbiAgICB3aXphcmRPcGVuOiBib29sZWFuO1xuICAgIGdsb3NzYXJ5T3BlbjogYm9vbGVhbjtcbiAgfTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzZXRTdGFnZShzdGFnZUlkOiBudW1iZXIpOiB2b2lkO1xuICBhcHBseVRhcmdldE1hcCgpOiB2b2lkO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQnJ1c2hUb29sLFxuICBDVVJWRV9TQU1QTEVTLFxuICBFQ0xJUFNFX1NBTVBMRVMsXG4gIExBVF9DRUxMUyxcbiAgTE9OX0NFTExTLFxuICBNYXRjaFJlc3VsdCxcbiAgUGxhbmV0TWFwLFxuICBTdGFnZUNvbmZpZyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgZnVuY3Rpb24gY2VsbEluZGV4KGxvbklkeDogbnVtYmVyLCBsYXRJZHg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBsYXRJZHggKiBMT05fQ0VMTFMgKyBsb25JZHg7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVFbXB0eU1hcChiYXNlSGVhdCA9IDAuMTQpOiBQbGFuZXRNYXAge1xuICBjb25zdCBzaXplID0gTE9OX0NFTExTICogTEFUX0NFTExTO1xuICBjb25zdCBoZWF0ID0gbmV3IEZsb2F0MzJBcnJheShzaXplKTtcbiAgY29uc3QgY2xvdWQgPSBuZXcgRmxvYXQzMkFycmF5KHNpemUpO1xuICBmb3IgKGxldCBsYXQgPSAwOyBsYXQgPCBMQVRfQ0VMTFM7IGxhdCsrKSB7XG4gICAgY29uc3QgcGhpID0gKChsYXQgKyAwLjUpIC8gTEFUX0NFTExTIC0gMC41KSAqIE1hdGguUEk7XG4gICAgY29uc3QgY29zUGhpID0gTWF0aC5jb3MocGhpKTtcbiAgICBmb3IgKGxldCBsb24gPSAwOyBsb24gPCBMT05fQ0VMTFM7IGxvbisrKSB7XG4gICAgICBjb25zdCBsYW0gPSAoKGxvbiArIDAuNSkgLyBMT05fQ0VMTFMgLSAwLjUpICogMiAqIE1hdGguUEk7XG4gICAgICAvLyBHZW50bGUgZGVmYXVsdCBkYXlzaWRlIHdhcm10aCBzbyBwbGF5ZXJzIHNlZSBhIGxpdmUgc3RhcnRlciBzaW5lIHdhdmUgaW1tZWRpYXRlbHlcbiAgICAgIGNvbnN0IGRheSA9IE1hdGgubWF4KDAsIE1hdGguY29zKGxhbSkpICogY29zUGhpO1xuICAgICAgaGVhdFtjZWxsSW5kZXgobG9uLCBsYXQpXSA9IE1hdGgubWluKDEsIGJhc2VIZWF0ICsgZGF5ICogMC4yMik7XG4gICAgICBjbG91ZFtjZWxsSW5kZXgobG9uLCBsYXQpXSA9IDA7XG4gICAgfVxuICB9XG4gIHJldHVybiB7IGhlYXQsIGNsb3VkIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbG9uZU1hcChzcmM6IFBsYW5ldE1hcCk6IFBsYW5ldE1hcCB7XG4gIHJldHVybiB7XG4gICAgaGVhdDogbmV3IEZsb2F0MzJBcnJheShzcmMuaGVhdCksXG4gICAgY2xvdWQ6IG5ldyBGbG9hdDMyQXJyYXkoc3JjLmNsb3VkKSxcbiAgfTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgdGhlIGdyb3VuZC10cnV0aCBhbGllbiB3ZWF0aGVyIG1hcCBmb3IgZWFjaCBzdGFnZS5cbiAqIExvbmdpdHVkZTogLTE4MFx1MDBCMCAobGVmdCwgV2VzdC9OaWdodCkgLi4gMFx1MDBCMCAoY2VudGVyLCBTdWJzdGVsbGFyKSAuLiArMTgwXHUwMEIwIChyaWdodCwgRWFzdC9OaWdodClcbiAqIExhdGl0dWRlOiAgLTkwXHUwMEIwICh0b3AvTm9ydGggaW4gZGlzcGxheSkgLi4gMFx1MDBCMCAoRXF1YXRvcikgLi4gKzkwXHUwMEIwIChib3R0b20vU291dGgpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVRhcmdldE1hcChzdGFnZUlkOiBudW1iZXIpOiBQbGFuZXRNYXAge1xuICBjb25zdCBzaXplID0gTE9OX0NFTExTICogTEFUX0NFTExTO1xuICBjb25zdCBoZWF0ID0gbmV3IEZsb2F0MzJBcnJheShzaXplKTtcbiAgY29uc3QgY2xvdWQgPSBuZXcgRmxvYXQzMkFycmF5KHNpemUpO1xuXG4gIGZvciAobGV0IGxhdCA9IDA7IGxhdCA8IExBVF9DRUxMUzsgbGF0KyspIHtcbiAgICBjb25zdCBsYXREZWcgPSAoKGxhdCArIDAuNSkgLyBMQVRfQ0VMTFMgLSAwLjUpICogMTgwOyAvLyAtOTAuLis5MFxuICAgIGNvbnN0IGxhdFJhZCA9IChsYXREZWcgKiBNYXRoLlBJKSAvIDE4MDtcblxuICAgIGZvciAobGV0IGxvbiA9IDA7IGxvbiA8IExPTl9DRUxMUzsgbG9uKyspIHtcbiAgICAgIGNvbnN0IGxvbkRlZyA9ICgobG9uICsgMC41KSAvIExPTl9DRUxMUyAtIDAuNSkgKiAzNjA7IC8vIC0xODAuLisxODBcbiAgICAgIGNvbnN0IGlkeCA9IGNlbGxJbmRleChsb24sIGxhdCk7XG5cbiAgICAgIGlmIChzdGFnZUlkID09PSAxKSB7XG4gICAgICAgIC8vIFN0YWdlIDE6IEhELTE4OWIgXHUyMDE0IFRpZGFsbHkgbG9ja2VkIGhvdCBKdXBpdGVyIHdpdGggKzM1XHUwMEIwIEVhc3QgamV0LXN0cmVhbSBob3RzcG90XG4gICAgICAgIGNvbnN0IGRMb24gPSB3cmFwRGVnKGxvbkRlZyAtIDM1KTtcbiAgICAgICAgY29uc3QgaG90c3BvdCA9IE1hdGguZXhwKC0oZExvbiAqIGRMb24pIC8gKDIgKiA0OCAqIDQ4KSkgKiBNYXRoLmV4cCgtKGxhdERlZyAqIGxhdERlZykgLyAoMiAqIDQyICogNDIpKTtcbiAgICAgICAgY29uc3QgZGF5V2FybSA9IE1hdGgubWF4KDAsIE1hdGguY29zKCgobG9uRGVnIC0gMTUpICogTWF0aC5QSSkgLyAxODApKSAqIE1hdGguY29zKGxhdFJhZCkgKiAwLjMyO1xuICAgICAgICBoZWF0W2lkeF0gPSBjbGFtcDAxKDAuMTIgKyBkYXlXYXJtICsgaG90c3BvdCAqIDAuNzIpO1xuICAgICAgICBjbG91ZFtpZHhdID0gMDtcbiAgICAgIH0gZWxzZSBpZiAoc3RhZ2VJZCA9PT0gMikge1xuICAgICAgICAvLyBTdGFnZSAyOiBLZXBsZXItN2IgXHUyMDE0IEVhc3R3YXJkIGhvdHNwb3QgKCszMFx1MDBCMCkgKyByZWZsZWN0aXZlIHdlc3Rlcm4gbW9ybmluZyBjbG91ZCBkZWNrICgtODVcdTAwQjAgdG8gLTE1XHUwMEIwKVxuICAgICAgICBjb25zdCBkTG9uID0gd3JhcERlZyhsb25EZWcgLSAzMCk7XG4gICAgICAgIGNvbnN0IGhvdHNwb3QgPSBNYXRoLmV4cCgtKGRMb24gKiBkTG9uKSAvICgyICogNDQgKiA0NCkpICogTWF0aC5leHAoLShsYXREZWcgKiBsYXREZWcpIC8gKDIgKiA0MCAqIDQwKSk7XG4gICAgICAgIGNvbnN0IGRheVdhcm0gPSBNYXRoLm1heCgwLCBNYXRoLmNvcygoKGxvbkRlZyAtIDEwKSAqIE1hdGguUEkpIC8gMTgwKSkgKiBNYXRoLmNvcyhsYXRSYWQpICogMC4zNTtcbiAgICAgICAgaGVhdFtpZHhdID0gY2xhbXAwMSgwLjE0ICsgZGF5V2FybSArIGhvdHNwb3QgKiAwLjY4KTtcblxuICAgICAgICBjb25zdCBjTG9uID0gd3JhcERlZyhsb25EZWcgKyA2OCk7IC8vIGNlbnRlcmVkIGF0IC02OFx1MDBCMCAobW9ybmluZy93ZXN0KVxuICAgICAgICBjb25zdCBjbG91ZERlY2sgPSBNYXRoLmV4cCgtKGNMb24gKiBjTG9uKSAvICgyICogMzggKiAzOCkpICogTWF0aC5leHAoLShsYXREZWcgKiBsYXREZWcpIC8gKDIgKiA1MiAqIDUyKSk7XG4gICAgICAgIGNsb3VkW2lkeF0gPSBjbGFtcDAxKGNsb3VkRGVjayAqIDAuOTUpO1xuICAgICAgfSBlbHNlIGlmIChzdGFnZUlkID09PSAzKSB7XG4gICAgICAgIC8vIFN0YWdlIDM6IFdBU1AtNDNiIFx1MjAxNCBJbnRlbnNlIGNvbXBhY3QgKzIyXHUwMEIwIEVhc3QgaG90c3BvdCwgdmVyeSBjb2xkIG5pZ2h0c2lkZSwgcGF0Y2h5IG1vcm5pbmcgY2xvdWRzXG4gICAgICAgIGNvbnN0IGRMb24gPSB3cmFwRGVnKGxvbkRlZyAtIDIyKTtcbiAgICAgICAgY29uc3QgaG90c3BvdCA9IE1hdGguZXhwKC0oZExvbiAqIGRMb24pIC8gKDIgKiAzOCAqIDM4KSkgKiBNYXRoLmV4cCgtKGxhdERlZyAqIGxhdERlZykgLyAoMiAqIDM2ICogMzYpKTtcbiAgICAgICAgY29uc3QgZGF5V2FybSA9IE1hdGgubWF4KDAsIE1hdGguY29zKChsb25EZWcgKiBNYXRoLlBJKSAvIDE4MCkpICogTWF0aC5jb3MobGF0UmFkKSAqIDAuMjU7XG4gICAgICAgIGhlYXRbaWR4XSA9IGNsYW1wMDEoMC4wNiArIGRheVdhcm0gKyBob3RzcG90ICogMC44KTtcblxuICAgICAgICBjb25zdCBjTG9uID0gd3JhcERlZyhsb25EZWcgKyA4NSk7IC8vIGNlbnRlcmVkIGF0IC04NVx1MDBCMCBtb3JuaW5nIHRlcm1pbmF0b3JcbiAgICAgICAgY29uc3QgY2xvdWREZWNrID0gTWF0aC5leHAoLShjTG9uICogY0xvbikgLyAoMiAqIDQyICogNDIpKSAqIE1hdGguZXhwKC0obGF0RGVnICogbGF0RGVnKSAvICgyICogNTggKiA1OCkpO1xuICAgICAgICBjbG91ZFtpZHhdID0gY2xhbXAwMShjbG91ZERlY2sgKiAwLjg1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN0YWdlIDQ6IEhELTIwOWIgXHUyMDE0IFRpZ2h0IGVxdWF0b3JpYWwgamV0IGhvdHNwb3QgKCsyOFx1MDBCMCBFYXN0KSArIHBvbGFyIGNsb3VkIGNhcHMgKG5vcnRoICYgc291dGgpXG4gICAgICAgIGNvbnN0IGRMb24gPSB3cmFwRGVnKGxvbkRlZyAtIDI4KTtcbiAgICAgICAgY29uc3QgZXFKZXQgPSBNYXRoLmV4cCgtKGRMb24gKiBkTG9uKSAvICgyICogNDIgKiA0MikpICogTWF0aC5leHAoLShsYXREZWcgKiBsYXREZWcpIC8gKDIgKiAyNCAqIDI0KSk7XG4gICAgICAgIGNvbnN0IGRheVdhcm0gPSBNYXRoLm1heCgwLCBNYXRoLmNvcygoKGxvbkRlZyAtIDEyKSAqIE1hdGguUEkpIC8gMTgwKSkgKiBNYXRoLmNvcyhsYXRSYWQpICogMC4yODtcbiAgICAgICAgaGVhdFtpZHhdID0gY2xhbXAwMSgwLjA4ICsgZGF5V2FybSArIGVxSmV0ICogMC43OCk7XG5cbiAgICAgICAgLy8gUG9sYXIgY2xvdWQgY2FwcyArIHN1YnRsZSBtb3JuaW5nIGNsb3VkIGJhbmRcbiAgICAgICAgY29uc3QgcG9sYXIgPSBNYXRoLm1heCgwLCAoTWF0aC5hYnMobGF0RGVnKSAtIDM2KSAvIDM2KTtcbiAgICAgICAgY29uc3QgY0xvbiA9IHdyYXBEZWcobG9uRGVnICsgNjUpO1xuICAgICAgICBjb25zdCBtb3JuaW5nQ2xvdWQgPSBNYXRoLmV4cCgtKGNMb24gKiBjTG9uKSAvICgyICogMzUgKiAzNSkpICogMC42NTtcbiAgICAgICAgY2xvdWRbaWR4XSA9IGNsYW1wMDEocG9sYXIgKiAwLjkyICsgbW9ybmluZ0Nsb3VkICogMC41NSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHsgaGVhdCwgY2xvdWQgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdyYXBEZWcoZGVnOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgZCA9ICgoZGVnICsgMTgwKSAlIDM2MCArIDM2MCkgJSAzNjAgLSAxODA7XG4gIHJldHVybiBkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gdiA8IDAgPyAwIDogdiA+IDEgPyAxIDogdjtcbn1cblxuLyoqXG4gKiBDb21wdXRlcyB0aGUgc3ViLW9ic2VydmVyIGxvbmdpdHVkZSBpbiBkZWdyZWVzIGZvciBvcmJpdGFsIHBoYXNlIGFscGhhIGluIFswLCAxKS5cbiAqIGFscGhhID0gMC4wIC0+IFRyYW5zaXQgKDE4MFx1MDBCMCBuaWdodHNpZGUgZmFjZXMgRWFydGgpXG4gKiBhbHBoYSA9IDAuMjUgLT4gRWFzdCBxdWFkcmF0dXJlICgrOTBcdTAwQjAgZXZlbmluZyBsaW1iIGZhY2VzIEVhcnRoKVxuICogYWxwaGEgPSAwLjUwIC0+IFNlY29uZGFyeSBFY2xpcHNlICgwXHUwMEIwIHN1YnN0ZWxsYXIgcG9pbnQgZmFjZXMgRWFydGgsIHRoZW4gZ29lcyBiZWhpbmQgc3RhcilcbiAqIGFscGhhID0gMC43NSAtPiBXZXN0IHF1YWRyYXR1cmUgKC05MFx1MDBCMCBtb3JuaW5nIGxpbWIgZmFjZXMgRWFydGgpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwaGFzZVRvU3ViT2JzZXJ2ZXJMb25EZWcoYWxwaGE6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiB3cmFwRGVnKCgwLjUgLSBhbHBoYSkgKiAzNjApO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIGluZnJhcmVkIGZsdXggZm9yIGEgZ2l2ZW4gb3JiaXRhbCBwaGFzZSBhbHBoYSBpbiBbMCwgMSkuXG4gKiBJbmNsdWRlcyBzZWNvbmRhcnkgZWNsaXBzZSBvY2N1bHRhdGlvbiBiZXR3ZWVuIGFscGhhID0gMC40NTUgYW5kIDAuNTQ1LlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUZsdXhBdFBoYXNlKG1hcDogUGxhbmV0TWFwLCBhbHBoYTogbnVtYmVyLCBmaW5lRWNsaXBzZVNsaWNlOiBib29sZWFuKTogbnVtYmVyIHtcbiAgY29uc3Qgb2JzTG9uUmFkID0gKHBoYXNlVG9TdWJPYnNlcnZlckxvbkRlZyhhbHBoYSkgKiBNYXRoLlBJKSAvIDE4MDtcblxuICAvLyBTZWNvbmRhcnkgZWNsaXBzZSBvY2N1bHRhdGlvbiBnZW9tZXRyeTpcbiAgLy8gSW5ncmVzczogMC40NTUgLi4gMC40ODggKHN0YXIgbGltYiBzd2VlcHMgZnJvbSB4ID0gKzEgdG8geCA9IC0xIGFjcm9zcyBwbGFuZXQgZGlzaylcbiAgLy8gRnVsbCBlY2xpcHNlOiAwLjQ4OCAuLiAwLjUxMlxuICAvLyBFZ3Jlc3M6IDAuNTEyIC4uIDAuNTQ1IChzdGFyIGxpbWIgdW5jb3ZlcnMgZnJvbSB4ID0gKzEgdG8geCA9IC0xKVxuICBjb25zdCBpbkluZ3Jlc3MgPSBhbHBoYSA+PSAwLjQ1NSAmJiBhbHBoYSA8IDAuNDg4O1xuICBjb25zdCBpbkZ1bGxFY2xpcHNlID0gYWxwaGEgPj0gMC40ODggJiYgYWxwaGEgPD0gMC41MTI7XG4gIGNvbnN0IGluRWdyZXNzID0gYWxwaGEgPiAwLjUxMiAmJiBhbHBoYSA8PSAwLjU0NTtcblxuICBpZiAoaW5GdWxsRWNsaXBzZSkge1xuICAgIHJldHVybiAwLjA7XG4gIH1cblxuICBsZXQgc3dlZXBYID0gMjsgLy8gZGlzayBjb29yZGluYXRlIGluIFstMSwgMV1cbiAgaWYgKGluSW5ncmVzcykge1xuICAgIGNvbnN0IHQgPSAoYWxwaGEgLSAwLjQ1NSkgLyAoMC40ODggLSAwLjQ1NSk7IC8vIDAuLjFcbiAgICBzd2VlcFggPSAxIC0gMiAqIHQ7IC8vICsxIGRvd24gdG8gLTEgKG9jY3VsdHMgY2VsbHMgd2l0aCBkaXNrWCA+IHN3ZWVwWClcbiAgfSBlbHNlIGlmIChpbkVncmVzcykge1xuICAgIGNvbnN0IHQgPSAoYWxwaGEgLSAwLjUxMikgLyAoMC41NDUgLSAwLjUxMik7IC8vIDAuLjFcbiAgICBzd2VlcFggPSAxIC0gMiAqIHQ7IC8vICsxIGRvd24gdG8gLTEgKHVuY292ZXJzIGNlbGxzIHdpdGggZGlza1ggPiBzd2VlcFgpXG4gIH1cblxuICBsZXQgd2VpZ2h0ZWRGbHV4ID0gMDtcbiAgbGV0IHRvdGFsV2VpZ2h0ID0gMDtcblxuICBmb3IgKGxldCBsYXQgPSAwOyBsYXQgPCBMQVRfQ0VMTFM7IGxhdCsrKSB7XG4gICAgY29uc3QgcGhpID0gKChsYXQgKyAwLjUpIC8gTEFUX0NFTExTIC0gMC41KSAqIE1hdGguUEk7XG4gICAgY29uc3QgY29zUGhpID0gTWF0aC5jb3MocGhpKTtcbiAgICBjb25zdCBzaW5QaGkgPSBNYXRoLnNpbihwaGkpO1xuICAgIGNvbnN0IGxhdFdlaWdodCA9IGNvc1BoaSAqIGNvc1BoaTtcblxuICAgIGZvciAobGV0IGxvbiA9IDA7IGxvbiA8IExPTl9DRUxMUzsgbG9uKyspIHtcbiAgICAgIGNvbnN0IGxhbSA9ICgobG9uICsgMC41KSAvIExPTl9DRUxMUyAtIDAuNSkgKiAyICogTWF0aC5QSTtcbiAgICAgIGNvbnN0IGRMYW0gPSBsYW0gLSBvYnNMb25SYWQ7XG4gICAgICBjb25zdCBjb3NETGFtID0gTWF0aC5jb3MoZExhbSk7XG4gICAgICBpZiAoY29zRExhbSA8PSAwKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgdmlzID0gY29zRExhbSAqIGxhdFdlaWdodDtcbiAgICAgIHRvdGFsV2VpZ2h0ICs9IHZpcztcblxuICAgICAgLy8gQ2hlY2sgZWNsaXBzZSBsaW1iIG9jY3VsdGF0aW9uXG4gICAgICBsZXQgb2NjdWx0RmFjdG9yID0gMS4wO1xuICAgICAgaWYgKGluSW5ncmVzcyB8fCBpbkVncmVzcykge1xuICAgICAgICAvLyBQcm9qZWN0ZWQgZGlzayBYIGNvb3JkaW5hdGUgb2YgdGhpcyBzdXJmYWNlIGNlbGxcbiAgICAgICAgY29uc3QgZGlza1ggPSBNYXRoLnNpbihkTGFtKSAqIGNvc1BoaTtcbiAgICAgICAgLy8gU2xpZ2h0IGN1cnZlZCBzdGFyIGxpbWIgdGlsdCBzbyBsYXRpdHVkZSBhZmZlY3RzIGluZ3Jlc3MvZWdyZXNzIHRpbWluZyFcbiAgICAgICAgY29uc3QgbGltYkN1cnZlID0gZmluZUVjbGlwc2VTbGljZSA/IDAuMjggKiBzaW5QaGkgKiBzaW5QaGkgOiAwLjA7XG4gICAgICAgIGNvbnN0IGVmZmVjdGl2ZVggPSBkaXNrWCArIChpbkluZ3Jlc3MgPyBsaW1iQ3VydmUgOiAtbGltYkN1cnZlKTtcblxuICAgICAgICBpZiAoaW5JbmdyZXNzKSB7XG4gICAgICAgICAgLy8gU29mdCBlZGdlIG92ZXIgMC4xNCBkaXNrIHVuaXRzIGZvciBzbW9vdGggY3VydmVcbiAgICAgICAgICBvY2N1bHRGYWN0b3IgPSBjbGFtcDAxKChzd2VlcFggLSBlZmZlY3RpdmVYKSAvIDAuMTggKyAwLjUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG9jY3VsdEZhY3RvciA9IGNsYW1wMDEoKGVmZmVjdGl2ZVggLSBzd2VlcFgpIC8gMC4xOCArIDAuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgaWR4ID0gY2VsbEluZGV4KGxvbiwgbGF0KTtcbiAgICAgIGNvbnN0IGggPSBtYXAuaGVhdFtpZHhdO1xuICAgICAgY29uc3QgYyA9IG1hcC5jbG91ZFtpZHhdO1xuICAgICAgLy8gQ2xvdWRzIGJsb2NrIGRlZXAgdGhlcm1hbCBlbWlzc2lvbiBvbiBjb29sZXIvbW9ybmluZyB6b25lc1xuICAgICAgY29uc3QgZW1pc3Npdml0eSA9IDAuMDYgKyBoICogKDEgLSAwLjU4ICogYyk7XG4gICAgICB3ZWlnaHRlZEZsdXggKz0gdmlzICogb2NjdWx0RmFjdG9yICogZW1pc3Npdml0eTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gdG90YWxXZWlnaHQgPiAwID8gd2VpZ2h0ZWRGbHV4IC8gdG90YWxXZWlnaHQgOiAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVBoYXNlQ3VydmUobWFwOiBQbGFuZXRNYXAsIGZpbmVFY2xpcHNlU2xpY2UgPSBmYWxzZSk6IEZsb2F0MzJBcnJheSB7XG4gIGNvbnN0IGN1cnZlID0gbmV3IEZsb2F0MzJBcnJheShDVVJWRV9TQU1QTEVTKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBDVVJWRV9TQU1QTEVTOyBpKyspIHtcbiAgICBjb25zdCBhbHBoYSA9IGkgLyAoQ1VSVkVfU0FNUExFUyAtIDEpO1xuICAgIGN1cnZlW2ldID0gY29tcHV0ZUZsdXhBdFBoYXNlKG1hcCwgYWxwaGEsIGZpbmVFY2xpcHNlU2xpY2UpO1xuICB9XG4gIHJldHVybiBjdXJ2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVFY2xpcHNlU2xpY2VDdXJ2ZShtYXA6IFBsYW5ldE1hcCk6IEZsb2F0MzJBcnJheSB7XG4gIGNvbnN0IGN1cnZlID0gbmV3IEZsb2F0MzJBcnJheShFQ0xJUFNFX1NBTVBMRVMpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IEVDTElQU0VfU0FNUExFUzsgaSsrKSB7XG4gICAgY29uc3QgdCA9IGkgLyAoRUNMSVBTRV9TQU1QTEVTIC0gMSk7XG4gICAgY29uc3QgYWxwaGEgPSAwLjQ0NSArIHQgKiAoMC41NTUgLSAwLjQ0NSk7XG4gICAgY3VydmVbaV0gPSBjb21wdXRlRmx1eEF0UGhhc2UobWFwLCBhbHBoYSwgdHJ1ZSk7XG4gIH1cbiAgcmV0dXJuIGN1cnZlO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIGF0bW9zcGhlcmljIGppdHRlciBsZXZlbCBbMC4uMV0gZnJvbSBBZGFwdGl2ZSBPcHRpY3Mgc2xpZGVycyBpbiBTdGFnZSAzICYgNC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVBb0ppdHRlcihzdGFnZTogU3RhZ2VDb25maWcsIGZyZXE6IG51bWJlciwgZGFtcDogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKCFzdGFnZS5oYXNBZGFwdGl2ZU9wdGljcykgcmV0dXJuIDA7XG4gIGNvbnN0IGRmID0gKGZyZXEgLSBzdGFnZS5hb1RhcmdldEZyZXEpIC8gNDU7XG4gIGNvbnN0IGRkID0gKGRhbXAgLSBzdGFnZS5hb1RhcmdldERhbXApIC8gNDU7XG4gIGNvbnN0IGRpc3QgPSBNYXRoLnNxcnQoZGYgKiBkZiArIGRkICogZGQpO1xuICByZXR1cm4gY2xhbXAwMShkaXN0KTtcbn1cblxuLyoqXG4gKiBBZGRzIGxpdmVseSBhdG1vc3BoZXJpYyBzY2ludGlsbGF0aW9uIG5vaXNlIHRvIHRoZSBkaXNwbGF5ZWQgb2JzZXJ2ZWQgY3VydmUgd2hlbiBBTyBqaXR0ZXIgPiAwLlxuICovXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlBZGFwdGl2ZU9wdGljc05vaXNlKFxuICBjbGVhbkN1cnZlOiBGbG9hdDMyQXJyYXksXG4gIGppdHRlcjogbnVtYmVyLFxuICB0aW1lU2VjOiBudW1iZXIsXG4pOiBGbG9hdDMyQXJyYXkge1xuICBpZiAoaml0dGVyIDw9IDAuMDQpIHJldHVybiBjbGVhbkN1cnZlO1xuICBjb25zdCBub2lzeSA9IG5ldyBGbG9hdDMyQXJyYXkoY2xlYW5DdXJ2ZS5sZW5ndGgpO1xuICBjb25zdCBhbXAgPSBqaXR0ZXIgKiAwLjE0O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGNsZWFuQ3VydmUubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCB3MSA9IE1hdGguc2luKGkgKiAxLjcgKyB0aW1lU2VjICogMTQuMCk7XG4gICAgY29uc3QgdzIgPSBNYXRoLmNvcyhpICogMy4xIC0gdGltZVNlYyAqIDE5LjMpICogMC42O1xuICAgIGNvbnN0IHczID0gTWF0aC5zaW4oaSAqIDUuMyArIHRpbWVTZWMgKiA5LjcpICogMC4zNTtcbiAgICBub2lzeVtpXSA9IGNsYW1wMDEoY2xlYW5DdXJ2ZVtpXSArICh3MSArIHcyICsgdzMpICogYW1wKTtcbiAgfVxuICByZXR1cm4gbm9pc3k7XG59XG5cbi8qKlxuICogU21vb3RoIEdhdXNzaWFuIGJydXNoIHBhaW50IHdpdGggc2VhbWxlc3MgbG9uZ2l0dWRlIHdyYXBwaW5nIGF0IFx1MDBCMTE4MFx1MDBCMC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBhaW50T25NYXAoXG4gIG1hcDogUGxhbmV0TWFwLFxuICBsb25Ob3JtOiBudW1iZXIsXG4gIGxhdE5vcm06IG51bWJlcixcbiAgdG9vbDogQnJ1c2hUb29sLFxuICBicnVzaFNpemVMZXZlbDogbnVtYmVyLFxuICBzdHJlbmd0aCA9IDAuMjQsXG4pOiB2b2lkIHtcbiAgY29uc3QgcmFkaXVzTG9uID0gYnJ1c2hTaXplTGV2ZWwgPT09IDEgPyAyLjEgOiBicnVzaFNpemVMZXZlbCA9PT0gMiA/IDMuOCA6IDYuMDtcbiAgY29uc3QgcmFkaXVzTGF0ID0gYnJ1c2hTaXplTGV2ZWwgPT09IDEgPyAxLjMgOiBicnVzaFNpemVMZXZlbCA9PT0gMiA/IDIuMiA6IDMuNDtcblxuICBjb25zdCBjZW50ZXJMb24gPSBsb25Ob3JtICogTE9OX0NFTExTO1xuICBjb25zdCBjZW50ZXJMYXQgPSBsYXROb3JtICogTEFUX0NFTExTO1xuXG4gIGZvciAobGV0IGxhdCA9IDA7IGxhdCA8IExBVF9DRUxMUzsgbGF0KyspIHtcbiAgICBjb25zdCBkTGF0ID0gKGxhdCArIDAuNSAtIGNlbnRlckxhdCkgLyByYWRpdXNMYXQ7XG4gICAgaWYgKE1hdGguYWJzKGRMYXQpID4gMi4yKSBjb250aW51ZTtcblxuICAgIGZvciAobGV0IGxvbiA9IDA7IGxvbiA8IExPTl9DRUxMUzsgbG9uKyspIHtcbiAgICAgIGxldCByYXdETG9uID0gbG9uICsgMC41IC0gY2VudGVyTG9uO1xuICAgICAgaWYgKHJhd0RMb24gPiBMT05fQ0VMTFMgLyAyKSByYXdETG9uIC09IExPTl9DRUxMUztcbiAgICAgIGlmIChyYXdETG9uIDwgLUxPTl9DRUxMUyAvIDIpIHJhd0RMb24gKz0gTE9OX0NFTExTO1xuICAgICAgY29uc3QgZExvbiA9IHJhd0RMb24gLyByYWRpdXNMb247XG4gICAgICBpZiAoTWF0aC5hYnMoZExvbikgPiAyLjIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBkaXN0U3EgPSBkTG9uICogZExvbiArIGRMYXQgKiBkTGF0O1xuICAgICAgaWYgKGRpc3RTcSA+IDQuMikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGZhbGxvZmYgPSBNYXRoLmV4cCgtZGlzdFNxICogMS4xNSkgKiBzdHJlbmd0aDtcbiAgICAgIGNvbnN0IGlkeCA9IGNlbGxJbmRleChsb24sIGxhdCk7XG5cbiAgICAgIGlmICh0b29sID09PSAnaGVhdCcpIHtcbiAgICAgICAgbWFwLmhlYXRbaWR4XSA9IGNsYW1wMDEobWFwLmhlYXRbaWR4XSArIGZhbGxvZmYpO1xuICAgICAgfSBlbHNlIGlmICh0b29sID09PSAnY29vbCcpIHtcbiAgICAgICAgbWFwLmhlYXRbaWR4XSA9IGNsYW1wMDEobWFwLmhlYXRbaWR4XSAtIGZhbGxvZmYpO1xuICAgICAgfSBlbHNlIGlmICh0b29sID09PSAnY2xvdWQnKSB7XG4gICAgICAgIG1hcC5jbG91ZFtpZHhdID0gY2xhbXAwMShtYXAuY2xvdWRbaWR4XSArIGZhbGxvZmYgKiAxLjE1KTtcbiAgICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ2NsZWFyQ2xvdWQnKSB7XG4gICAgICAgIG1hcC5jbG91ZFtpZHhdID0gY2xhbXAwMShtYXAuY2xvdWRbaWR4XSAtIGZhbGxvZmYgKiAxLjI1KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgbWF0Y2ggYWNjdXJhY3kgKDAuLjEwMCUpIGFuZCBnZW5lcmF0ZXMgYW4gZW5jb3VyYWdpbmcsIHNwZWNpZmljIEstMTIgYXN0cm9ub215IGhpbnQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZU1hdGNoKFxuICBwbGF5ZXJNYXA6IFBsYW5ldE1hcCxcbiAgdGFyZ2V0TWFwOiBQbGFuZXRNYXAsXG4gIHBsYXllckN1cnZlOiBGbG9hdDMyQXJyYXksXG4gIHRhcmdldEN1cnZlOiBGbG9hdDMyQXJyYXksXG4gIHN0YWdlOiBTdGFnZUNvbmZpZyxcbiAgYW9KaXR0ZXI6IG51bWJlcixcbik6IE1hdGNoUmVzdWx0IHtcbiAgLy8gMS4gUGhhc2UgQ3VydmUgUk1TRSAoZXhjbHVkaW5nIGZ1bGwgZWNsaXBzZSB6ZXJvIHBvaW50cylcbiAgbGV0IHNxRXJyID0gMDtcbiAgbGV0IGNvdW50ID0gMDtcbiAgbGV0IG1heEVyciA9IDA7XG4gIGxldCBtYXhFcnJJZHggPSAwO1xuICBsZXQgbWF4RXJyU2lnbiA9IDA7IC8vICsxIG1lYW5zIG1vZGVsIHRvbyBoaWdoLCAtMSBtZWFucyBtb2RlbCB0b28gbG93XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBDVVJWRV9TQU1QTEVTOyBpKyspIHtcbiAgICBjb25zdCBhbHBoYSA9IGkgLyAoQ1VSVkVfU0FNUExFUyAtIDEpO1xuICAgIGlmIChhbHBoYSA+PSAwLjQ4OCAmJiBhbHBoYSA8PSAwLjUxMikgY29udGludWU7XG4gICAgY29uc3QgZGlmZiA9IHBsYXllckN1cnZlW2ldIC0gdGFyZ2V0Q3VydmVbaV07XG4gICAgc3FFcnIgKz0gZGlmZiAqIGRpZmY7XG4gICAgY291bnQrKztcbiAgICBpZiAoTWF0aC5hYnMoZGlmZikgPiBtYXhFcnIpIHtcbiAgICAgIG1heEVyciA9IE1hdGguYWJzKGRpZmYpO1xuICAgICAgbWF4RXJySWR4ID0gaTtcbiAgICAgIG1heEVyclNpZ24gPSBkaWZmID4gMCA/IDEgOiAtMTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBybXNlID0gTWF0aC5zcXJ0KHNxRXJyIC8gTWF0aC5tYXgoMSwgY291bnQpKTtcbiAgY29uc3QgY3VydmVBY2N1cmFjeSA9IGNsYW1wMDEoMSAtIHJtc2UgLyAwLjI0KSAqIDEwMDtcblxuICAvLyAyLiBTcGF0aWFsIG1hcCBzaW1pbGFyaXR5IChoZWF0ICsgY2xvdWRzIHdoZW4gdW5sb2NrZWQpXG4gIGxldCBoZWF0RXJyID0gMDtcbiAgbGV0IGNsb3VkRXJyID0gMDtcbiAgY29uc3QgdG90YWwgPSBMT05fQ0VMTFMgKiBMQVRfQ0VMTFM7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgdG90YWw7IGkrKykge1xuICAgIGhlYXRFcnIgKz0gTWF0aC5hYnMocGxheWVyTWFwLmhlYXRbaV0gLSB0YXJnZXRNYXAuaGVhdFtpXSk7XG4gICAgY2xvdWRFcnIgKz0gTWF0aC5hYnMocGxheWVyTWFwLmNsb3VkW2ldIC0gdGFyZ2V0TWFwLmNsb3VkW2ldKTtcbiAgfVxuICBjb25zdCBtZWFuSGVhdEVyciA9IGhlYXRFcnIgLyB0b3RhbDtcbiAgY29uc3QgbWVhbkNsb3VkRXJyID0gY2xvdWRFcnIgLyB0b3RhbDtcbiAgY29uc3Qgc3BhdGlhbEVyciA9IHN0YWdlLnVubG9ja3NDbG91ZHMgPyBtZWFuSGVhdEVyciAqIDAuNjIgKyBtZWFuQ2xvdWRFcnIgKiAwLjM4IDogbWVhbkhlYXRFcnI7XG4gIGNvbnN0IHNwYXRpYWxBY2N1cmFjeSA9IGNsYW1wMDEoMSAtIHNwYXRpYWxFcnIgLyAwLjQyKSAqIDEwMDtcblxuICAvLyAzLiBTdGFnZSA0IEVjbGlwc2UgU2xpY2UgYWNjdXJhY3lcbiAgbGV0IGVjbGlwc2VBY2N1cmFjeSA9IGN1cnZlQWNjdXJhY3k7XG4gIGlmIChzdGFnZS5oYXNFY2xpcHNlU2xpY2VyKSB7XG4gICAgY29uc3QgcFNsaWNlID0gY29tcHV0ZUVjbGlwc2VTbGljZUN1cnZlKHBsYXllck1hcCk7XG4gICAgY29uc3QgdFNsaWNlID0gY29tcHV0ZUVjbGlwc2VTbGljZUN1cnZlKHRhcmdldE1hcCk7XG4gICAgbGV0IGVTcSA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBFQ0xJUFNFX1NBTVBMRVM7IGkrKykge1xuICAgICAgY29uc3QgZCA9IHBTbGljZVtpXSAtIHRTbGljZVtpXTtcbiAgICAgIGVTcSArPSBkICogZDtcbiAgICB9XG4gICAgY29uc3QgZVJtc2UgPSBNYXRoLnNxcnQoZVNxIC8gRUNMSVBTRV9TQU1QTEVTKTtcbiAgICBlY2xpcHNlQWNjdXJhY3kgPSBjbGFtcDAxKDEgLSBlUm1zZSAvIDAuMjIpICogMTAwO1xuICB9XG5cbiAgLy8gQmxlbmQgYWNjdXJhY2llc1xuICBsZXQgcmF3QWNjID0gc3RhZ2UuaGFzRWNsaXBzZVNsaWNlclxuICAgID8gY3VydmVBY2N1cmFjeSAqIDAuNSArIGVjbGlwc2VBY2N1cmFjeSAqIDAuMjUgKyBzcGF0aWFsQWNjdXJhY3kgKiAwLjI1XG4gICAgOiBjdXJ2ZUFjY3VyYWN5ICogMC43MiArIHNwYXRpYWxBY2N1cmFjeSAqIDAuMjg7XG5cbiAgLy8gSWYgQU8gaXMgbm90IHlldCBsb2NrZWQgb24gU3RhZ2UgMyssIGNhcCBhY2N1cmFjeSBiZWxvdyA4NSUgc28gcGxheWVycyBtdXN0IHR1bmUgQU8gbWlycm9ycyFcbiAgaWYgKHN0YWdlLmhhc0FkYXB0aXZlT3B0aWNzICYmIGFvSml0dGVyID4gMC4xNCkge1xuICAgIHJhd0FjYyA9IE1hdGgubWluKHJhd0FjYywgODIpO1xuICB9XG5cbiAgY29uc3QgYWNjdXJhY3kgPSBNYXRoLnJvdW5kKGNsYW1wMDEocmF3QWNjIC8gMTAwKSAqIDEwMCk7XG5cbiAgLy8gQnVpbGQgZHluYW1pYyBlZHVjYXRpb25hbCBoaW50XG4gIGxldCBoaW50ID0gJyc7XG4gIGlmIChzdGFnZS5oYXNBZGFwdGl2ZU9wdGljcyAmJiBhb0ppdHRlciA+IDAuMTQpIHtcbiAgICBoaW50ID1cbiAgICAgICdFYXJ0aFx1MjAxOXMgYXRtb3NwaGVyZSBpcyBzY3JhbWJsaW5nIHRoZSBzaWduYWwhIEFkanVzdCB0aGUgQU8gTWlycm9yIEZyZXEgYW5kIERhbXBpbmcgc2xpZGVycyBiZWxvdyB0aGUgT3NjaWxsb3Njb3BlIHVudGlsIEFPIExPQ0tFRCB0dXJucyBncmVlbi4nO1xuICB9IGVsc2UgaWYgKGFjY3VyYWN5ID49IHN0YWdlLnRhcmdldEFjY3VyYWN5KSB7XG4gICAgaGludCA9ICdTcG90LW9uIGludmVyc2lvbiEgQ2xpY2sgXCJMb2NrIEluIERpc2NvdmVyeVwiIHRvIHJlY29yZCB5b3VyIGV4b3BsYW5ldCB3ZWF0aGVyIG1hcC4nO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGVyckFscGhhID0gbWF4RXJySWR4IC8gKENVUlZFX1NBTVBMRVMgLSAxKTtcbiAgICBjb25zdCBlcnJMb24gPSBNYXRoLnJvdW5kKHBoYXNlVG9TdWJPYnNlcnZlckxvbkRlZyhlcnJBbHBoYSkpO1xuICAgIGNvbnN0IHJlZ2lvbk5hbWUgPVxuICAgICAgZXJyTG9uID4gMTUgJiYgZXJyTG9uIDwgMTEwXG4gICAgICAgID8gYEVhc3Qgb2Ygbm9vbiAoYXJvdW5kICske2Vyckxvbn1cdTAwQjApYFxuICAgICAgICA6IGVyckxvbiA8IC0xNSAmJiBlcnJMb24gPiAtMTEwXG4gICAgICAgICAgPyBgdGhlIE1vcm5pbmcvV2VzdCBzaWRlIChhcm91bmQgJHtlcnJMb259XHUwMEIwKWBcbiAgICAgICAgICA6IE1hdGguYWJzKGVyckxvbikgPD0gMTVcbiAgICAgICAgICAgID8gJ25lYXIgdGhlIFN1YnN0ZWxsYXIgUG9pbnQgKDBcdTAwQjApJ1xuICAgICAgICAgICAgOiAndGhlIE5pZ2h0c2lkZSAoXHUwMEIxMTgwXHUwMEIwKSc7XG5cbiAgICBpZiAobWF4RXJyU2lnbiA8IDApIHtcbiAgICAgIGhpbnQgPSBgWW91ciBvcmFuZ2UgTW9kZWwgQ3VydmUgaXMgdG9vIExPVyBhcm91bmQgUGhhc2UgJHtlcnJBbHBoYS50b0ZpeGVkKDIpfS4gVHJ5IHBhaW50aW5nIG1vcmUgSGVhdCArIG9uICR7cmVnaW9uTmFtZX0hYDtcbiAgICB9IGVsc2UgaWYgKHN0YWdlLnVubG9ja3NDbG91ZHMgJiYgZXJyTG9uIDwgLTE1ICYmIGVyckxvbiA+IC0xMjApIHtcbiAgICAgIGhpbnQgPSBgWW91ciBvcmFuZ2UgTW9kZWwgQ3VydmUgaXMgdG9vIEJSSUdIVCBvbiB0aGUgbW9ybmluZyBzaWRlIChQaGFzZSAke2VyckFscGhhLnRvRml4ZWQoMil9KS4gVHJ5IGFkZGluZyByZWZsZWN0aXZlIENsb3VkICsgYmV0d2VlbiAtMTAwXHUwMEIwIGFuZCAtMzBcdTAwQjAhYDtcbiAgICB9IGVsc2UgaWYgKHN0YWdlLmhhc0VjbGlwc2VTbGljZXIgJiYgZWNsaXBzZUFjY3VyYWN5IDwgY3VydmVBY2N1cmFjeSAtIDYpIHtcbiAgICAgIGhpbnQgPVxuICAgICAgICAnQ2hlY2sgdGhlIEVjbGlwc2UgU2xpY2VyISBDb25jZW50cmF0ZSB0aGUgSGVhdCArIGNsb3NlciB0byB0aGUgZXF1YXRvciAoMFx1MDBCMCBsYXRpdHVkZSkgYW5kIHBhaW50IENsb3VkICsgY2FwcyBuZWFyIHRoZSB0b3AgYW5kIGJvdHRvbSBwb2xlcy4nO1xuICAgIH0gZWxzZSB7XG4gICAgICBoaW50ID0gYFlvdXIgb3JhbmdlIE1vZGVsIEN1cnZlIGlzIHRvbyBISUdIIGFyb3VuZCBQaGFzZSAke2VyckFscGhhLnRvRml4ZWQoMil9LiBUcnkgdXNpbmcgQ29vbCAtIG9uICR7cmVnaW9uTmFtZX0hYDtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGFjY3VyYWN5LFxuICAgIGN1cnZlQWNjdXJhY3k6IE1hdGgucm91bmQoY3VydmVBY2N1cmFjeSksXG4gICAgc3BhdGlhbEFjY3VyYWN5OiBNYXRoLnJvdW5kKHNwYXRpYWxBY2N1cmFjeSksXG4gICAgZWNsaXBzZUFjY3VyYWN5OiBNYXRoLnJvdW5kKGVjbGlwc2VBY2N1cmFjeSksXG4gICAgaGludCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjbGFtcDAxIH0gZnJvbSAnLi4vc2ltL3BoeXNpY3MnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJHQiB7XG4gIHI6IG51bWJlcjtcbiAgZzogbnVtYmVyO1xuICBiOiBudW1iZXI7XG59XG5cbi8vIEluZnJhcmVkIHRoZXJtYWwgZ3JhZGllbnQgc3RvcHM6IGRlZXAgc3BhY2UgaW5kaWdvIC0+IHJveWFsIGJsdWUgLT4gbWFnZW50YSAtPiBvcmFuZ2UgLT4gYW1iZXIgLT4gc2NvcmNoaW5nIHdoaXRlXG5jb25zdCBTVE9QUzogQXJyYXk8eyB0OiBudW1iZXI7IHI6IG51bWJlcjsgZzogbnVtYmVyOyBiOiBudW1iZXIgfT4gPSBbXG4gIHsgdDogMC4wLCByOiAxMiwgZzogMjAsIGI6IDU4IH0sXG4gIHsgdDogMC4yMiwgcjogMzAsIGc6IDU4LCBiOiAxMzggfSxcbiAgeyB0OiAwLjQ1LCByOiAxNDcsIGc6IDMxLCBiOiAxMDggfSxcbiAgeyB0OiAwLjY4LCByOiAyMzQsIGc6IDg4LCBiOiAxMiB9LFxuICB7IHQ6IDAuODYsIHI6IDI1MSwgZzogMTkxLCBiOiAzNiB9LFxuICB7IHQ6IDEuMCwgcjogMjU0LCBnOiAyNDksIGI6IDE5NSB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGhlYXRUb1JHQihoZWF0OiBudW1iZXIsIGNsb3VkID0gMCk6IFJHQiB7XG4gIGNvbnN0IGggPSBjbGFtcDAxKGhlYXQpO1xuICBsZXQgbG8gPSBTVE9QU1swXTtcbiAgbGV0IGhpID0gU1RPUFNbU1RPUFMubGVuZ3RoIC0gMV07XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgU1RPUFMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgaWYgKGggPj0gU1RPUFNbaV0udCAmJiBoIDw9IFNUT1BTW2kgKyAxXS50KSB7XG4gICAgICBsbyA9IFNUT1BTW2ldO1xuICAgICAgaGkgPSBTVE9QU1tpICsgMV07XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbiAgY29uc3Qgc3BhbiA9IE1hdGgubWF4KDAuMDAwMSwgaGkudCAtIGxvLnQpO1xuICBjb25zdCBmID0gKGggLSBsby50KSAvIHNwYW47XG4gIGxldCByID0gbG8uciArIChoaS5yIC0gbG8ucikgKiBmO1xuICBsZXQgZyA9IGxvLmcgKyAoaGkuZyAtIGxvLmcpICogZjtcbiAgbGV0IGIgPSBsby5iICsgKGhpLmIgLSBsby5iKSAqIGY7XG5cbiAgLy8gQmxlbmQgcmVmbGVjdGl2ZSBzaWx2ZXJ5LWN5YW4gbWluZXJhbCBjbG91ZHMgb24gdG9wXG4gIGNvbnN0IGMgPSBjbGFtcDAxKGNsb3VkKTtcbiAgaWYgKGMgPiAwLjAxKSB7XG4gICAgY29uc3QgY2xvdWRCbGVuZCA9IGMgKiAwLjc4O1xuICAgIGNvbnN0IGNyID0gMTg2O1xuICAgIGNvbnN0IGNnID0gMjMwO1xuICAgIGNvbnN0IGNiID0gMjUzO1xuICAgIHIgPSByICogKDEgLSBjbG91ZEJsZW5kKSArIGNyICogY2xvdWRCbGVuZDtcbiAgICBnID0gZyAqICgxIC0gY2xvdWRCbGVuZCkgKyBjZyAqIGNsb3VkQmxlbmQ7XG4gICAgYiA9IGIgKiAoMSAtIGNsb3VkQmxlbmQpICsgY2IgKiBjbG91ZEJsZW5kO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICByOiBNYXRoLnJvdW5kKHIpLFxuICAgIGc6IE1hdGgucm91bmQoZyksXG4gICAgYjogTWF0aC5yb3VuZChiKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJnYlRvQ3NzKHJnYjogUkdCLCBhbHBoYSA9IDEpOiBzdHJpbmcge1xuICByZXR1cm4gYWxwaGEgPj0gMVxuICAgID8gYHJnYigke3JnYi5yfSwgJHtyZ2IuZ30sICR7cmdiLmJ9KWBcbiAgICA6IGByZ2JhKCR7cmdiLnJ9LCAke3JnYi5nfSwgJHtyZ2IuYn0sICR7YWxwaGF9KWA7XG59XG4iLCAiaW1wb3J0IHsgTEFUX0NFTExTLCBMT05fQ0VMTFMsIFBsYW5ldE1hcCwgU3RhZ2VDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBjZWxsSW5kZXgsIGNvbXB1dGVGbHV4QXRQaGFzZSwgcGhhc2VUb1N1Yk9ic2VydmVyTG9uRGVnIH0gZnJvbSAnLi4vc2ltL3BoeXNpY3MnO1xuaW1wb3J0IHsgaGVhdFRvUkdCLCByZ2JUb0NzcyB9IGZyb20gJy4vY29sb3JzJztcblxuZXhwb3J0IGludGVyZmFjZSBPcmJpdGFsUmVuZGVyU3RhdGUge1xuICBwaGFzZTogbnVtYmVyO1xuICB0aW1lOiBudW1iZXI7XG4gIHN0YWdlOiBTdGFnZUNvbmZpZztcbiAgcGxheWVyTWFwOiBQbGFuZXRNYXA7XG4gIHRhcmdldE1hcDogUGxhbmV0TWFwO1xuICBhb0ppdHRlcjogbnVtYmVyO1xufVxuXG4vKipcbiAqIERyYXdzIGEgbGl2ZSAyRCBzaGFkZWQgdGhlcm1hbC1hbmQtY2xvdWQgZ2xvYmUgY2VudGVyZWQgYXQgKGN4LCBjeSkgd2l0aCByYWRpdXMgUixcbiAqIHNob3dpbmcgdGhlIGhlbWlzcGhlcmUgZmFjaW5nIHRoZSBvYnNlcnZlciBhdCBzdWJPYnNlcnZlckxvbkRlZy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdUaGVybWFsR2xvYmUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICByYWRpdXM6IG51bWJlcixcbiAgbWFwOiBQbGFuZXRNYXAsXG4gIHN1Yk9ic0xvbkRlZzogbnVtYmVyLFxuKTogdm9pZCB7XG4gIGlmIChyYWRpdXMgPCA0KSByZXR1cm47XG4gIGNvbnN0IHN1Yk9ic1JhZCA9IChzdWJPYnNMb25EZWcgKiBNYXRoLlBJKSAvIDE4MDtcblxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmNsaXAoKTtcblxuICAvLyBCYXNlIGRhcmsgc3BoZXJlIGZpbGxcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMGExMTI4JztcbiAgY3R4LmZpbGxSZWN0KGN4IC0gcmFkaXVzLCBjeSAtIHJhZGl1cywgcmFkaXVzICogMiwgcmFkaXVzICogMik7XG5cbiAgLy8gU2FtcGxlIHNwaGVyaWNhbCBwcm9qZWN0aW9uIG9uIGEgY3Jpc3AgcGl4ZWwgZ3JpZCBzdGVwIChmYXN0IGF0IDYwZnBzKVxuICBjb25zdCBzdGVwID0gcmFkaXVzID4gMzQgPyAyIDogMS41O1xuICBmb3IgKGxldCBweSA9IC1yYWRpdXM7IHB5IDw9IHJhZGl1czsgcHkgKz0gc3RlcCkge1xuICAgIGNvbnN0IG55ID0gcHkgLyByYWRpdXM7XG4gICAgY29uc3QgbnkyID0gbnkgKiBueTtcbiAgICBpZiAobnkyID49IDEpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGxhdFJhZCA9IE1hdGguYXNpbihueSk7IC8vIC1waS8yIC4uICtwaS8yXG4gICAgY29uc3QgbGF0SWR4ID0gTWF0aC5taW4oXG4gICAgICBMQVRfQ0VMTFMgLSAxLFxuICAgICAgTWF0aC5tYXgoMCwgTWF0aC5mbG9vcigoKGxhdFJhZCAvIE1hdGguUEkpICsgMC41KSAqIExBVF9DRUxMUykpLFxuICAgICk7XG4gICAgY29uc3QgbWF4WCA9IE1hdGguc3FydCgxIC0gbnkyKTtcblxuICAgIGZvciAobGV0IHB4ID0gLXJhZGl1czsgcHggPD0gcmFkaXVzOyBweCArPSBzdGVwKSB7XG4gICAgICBjb25zdCBueCA9IHB4IC8gcmFkaXVzO1xuICAgICAgaWYgKE1hdGguYWJzKG54KSA+IG1heFgpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbnogPSBNYXRoLnNxcnQoTWF0aC5tYXgoMCwgMSAtIG54ICogbnggLSBueTIpKTtcbiAgICAgIGNvbnN0IGRMb24gPSBNYXRoLmF0YW4yKG54LCBueik7IC8vIC1waS8yIC4uICtwaS8yXG4gICAgICBsZXQgbG9uUmFkID0gc3ViT2JzUmFkICsgZExvbjtcbiAgICAgIC8vIHdyYXAgdG8gWy1waSwgcGldXG4gICAgICB3aGlsZSAobG9uUmFkID4gTWF0aC5QSSkgbG9uUmFkIC09IE1hdGguUEkgKiAyO1xuICAgICAgd2hpbGUgKGxvblJhZCA8IC1NYXRoLlBJKSBsb25SYWQgKz0gTWF0aC5QSSAqIDI7XG5cbiAgICAgIGNvbnN0IGxvbklkeCA9IE1hdGgubWluKFxuICAgICAgICBMT05fQ0VMTFMgLSAxLFxuICAgICAgICBNYXRoLm1heCgwLCBNYXRoLmZsb29yKCgobG9uUmFkIC8gKE1hdGguUEkgKiAyKSkgKyAwLjUpICogTE9OX0NFTExTKSksXG4gICAgICApO1xuXG4gICAgICBjb25zdCBpZHggPSBjZWxsSW5kZXgobG9uSWR4LCBsYXRJZHgpO1xuICAgICAgY29uc3QgcmdiID0gaGVhdFRvUkdCKG1hcC5oZWF0W2lkeF0sIG1hcC5jbG91ZFtpZHhdKTtcbiAgICAgIC8vIFN1YnRsZSBzcGhlcmljYWwgbGltYiBkYXJrZW5pbmdcbiAgICAgIGNvbnN0IGxpbWIgPSAwLjU4ICsgMC40MiAqIE1hdGgucG93KG56LCAwLjU1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiKCR7TWF0aC5yb3VuZChyZ2IuciAqIGxpbWIpfSwke01hdGgucm91bmQocmdiLmcgKiBsaW1iKX0sJHtNYXRoLnJvdW5kKHJnYi5iICogbGltYil9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoY3ggKyBweCwgY3kgKyBweSwgc3RlcCArIDAuNiwgc3RlcCArIDAuNik7XG4gICAgfVxuICB9XG5cbiAgLy8gUmltIGF0bW9zcGhlcmUgZ2xvd1xuICBjb25zdCByaW1HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgcmFkaXVzICogMC43MiwgY3gsIGN5LCByYWRpdXMpO1xuICByaW1HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gIHJpbUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuMzUpJyk7XG4gIGN0eC5maWxsU3R5bGUgPSByaW1HcmFkO1xuICBjdHguZmlsbFJlY3QoY3ggLSByYWRpdXMsIGN5IC0gcmFkaXVzLCByYWRpdXMgKiAyLCByYWRpdXMgKiAyKTtcblxuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIENyaXNwIHN1YnRsZSBvdXRsaW5lXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjQ1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gIGN0eC5zdHJva2UoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlck9yYml0YWxDYW52YXMoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIHN0YXRlOiBPcmJpdGFsUmVuZGVyU3RhdGUsXG4pOiB2b2lkIHtcbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG5cbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IHcgPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpO1xuICBjb25zdCBoID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCk7XG4gIGlmIChjYW52YXMud2lkdGggIT09IE1hdGgucm91bmQodyAqIGRwcikgfHwgY2FudmFzLmhlaWdodCAhPT0gTWF0aC5yb3VuZChoICogZHByKSkge1xuICAgIGNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodyAqIGRwcik7XG4gICAgY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIGRwcik7XG4gIH1cblxuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnNjYWxlKGRwciwgZHByKTtcblxuICAvLyBDbGVhciB3aXRoIHN1YnRsZSByYWRpYWwgb2JzZXJ2YXRvcnkgYmFja2Ryb3BcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcbiAgY29uc3QgYmcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNDIsIGggKiAwLjUsIDEwLCB3ICogMC40MiwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjcpO1xuICBiZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTgsIDI5LCA2NCwgMC41NSknKTtcbiAgYmcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDUsIDgsIDIwLCAwLjM1KScpO1xuICBjdHguZmlsbFN0eWxlID0gYmc7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAvLyBMYXlvdXQ6IGxlZnQgfjczJSBpcyAyRCBzaWRlLW9uIG9yYml0LCByaWdodCB+MjclIGlzIFNpbmdsZS1QaXhlbCBUZWxlc2NvcGUgaW5zZXRcbiAgY29uc3QgaW5zZXRXID0gTWF0aC5taW4oMTMyLCBNYXRoLm1heCg5MiwgdyAqIDAuMjUpKTtcbiAgY29uc3Qgb3JiaXRBcmVhVyA9IHcgLSBpbnNldFcgLSAxMjtcbiAgY29uc3QgY3ggPSBvcmJpdEFyZWFXICogMC41MjtcbiAgY29uc3QgY3kgPSBoICogMC41MjtcblxuICBjb25zdCBvcmJpdFJ4ID0gTWF0aC5taW4ob3JiaXRBcmVhVyAqIDAuNCwgaCAqIDAuNzIpO1xuICBjb25zdCBvcmJpdFJ5ID0gTWF0aC5tYXgoMTgsIE1hdGgubWluKGggKiAwLjI3LCBvcmJpdFJ4ICogMC4zMikpO1xuXG4gIC8vIE9yYml0IGFuZ2xlOiBhbHBoYT0wIC0+IGZyb250ICh0cmFuc2l0LCBib3R0b20gb2YgZWxsaXBzZSksIGFscGhhPTAuNSAtPiBiYWNrIChzZWNvbmRhcnkgZWNsaXBzZSwgdG9wKVxuICBjb25zdCB0aGV0YSA9IHN0YXRlLnBoYXNlICogTWF0aC5QSSAqIDI7XG4gIC8vIHggPSBzaW4odGhldGEpLCB6ID0gY29zKHRoZXRhKSB3aGVyZSB6PjAgaXMgaW4gZnJvbnQgb2Ygc3RhciwgejwwIGlzIGJlaGluZCBzdGFyXG4gIGNvbnN0IHB4ID0gY3ggKyBNYXRoLnNpbih0aGV0YSkgKiBvcmJpdFJ4O1xuICBjb25zdCBweSA9IGN5ICsgTWF0aC5jb3ModGhldGEpICogb3JiaXRSeTtcbiAgY29uc3QgaW5Gcm9udCA9IE1hdGguY29zKHRoZXRhKSA+PSAwO1xuXG4gIC8vIERyYXcgZGFzaGVkIG9yYml0YWwgcGF0aFxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKGN4LCBjeSwgb3JiaXRSeCwgb3JiaXRSeSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjI4KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICBjdHguc2V0TGluZURhc2goWzUsIDVdKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIFBoYXNlIHJlZmVyZW5jZSBtYXJrZXJzIG9uIG9yYml0XG4gIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC44NSknO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC5maWxsVGV4dCgnMC41MCBFQ0xJUFNFJywgY3gsIE1hdGgubWF4KDEzLCBjeSAtIG9yYml0UnkgLSA3KSk7XG4gIGN0eC5maWxsVGV4dCgnMC4wMCBUUkFOU0lUJywgY3gsIE1hdGgubWluKGggLSA2LCBjeSArIG9yYml0UnkgKyAxNCkpO1xuXG4gIGNvbnN0IHN0YXJSID0gTWF0aC5tYXgoMTYsIE1hdGgubWluKDI4LCBoICogMC4xNykpO1xuICBjb25zdCBwbGFuZXRSID0gTWF0aC5tYXgoMTEsIE1hdGgubWluKDE4LCBoICogMC4xMTUpKTtcblxuICBjb25zdCBkcmF3U3RhciA9ICgpID0+IHtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihzdGF0ZS50aW1lICogMi40KSAqIDAuMDM7XG4gICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHN0YXJSICogMC4yLCBjeCwgY3ksIHN0YXJSICogMi41ICogcHVsc2UpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIHN0YXRlLnN0YWdlLnN0YXJDb3JlQ29sb3IpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAuMzUsIHN0YXRlLnN0YWdlLnN0YXJDb2xvcik7XG4gICAgZ2xvdy5hZGRDb2xvclN0b3AoMC43LCAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMiknKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTEsIDE0NiwgNjAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBzdGFyUiAqIDIuNSAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGNvbnN0IGJvZHkgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3ggLSBzdGFyUiAqIDAuMjUsIGN5IC0gc3RhclIgKiAwLjI1LCBzdGFyUiAqIDAuMSwgY3gsIGN5LCBzdGFyUik7XG4gICAgYm9keS5hZGRDb2xvclN0b3AoMCwgc3RhdGUuc3RhZ2Uuc3RhckNvcmVDb2xvcik7XG4gICAgYm9keS5hZGRDb2xvclN0b3AoMC43LCBzdGF0ZS5zdGFnZS5zdGFyQ29sb3IpO1xuICAgIGJvZHkuYWRkQ29sb3JTdG9wKDEsICcjZWE1ODBjJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJvZHk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBzdGFyUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH07XG5cbiAgY29uc3QgZHJhd1BsYW5ldCA9ICgpID0+IHtcbiAgICBjb25zdCBzdWJPYnNMb24gPSBwaGFzZVRvU3ViT2JzZXJ2ZXJMb25EZWcoc3RhdGUucGhhc2UpO1xuICAgIC8vIERlcHRoIHNjYWxlIHNsaWdodGx5IHNtYWxsZXIgYmVoaW5kIHN0YXIsIHNsaWdodGx5IGxhcmdlciBpbiBmcm9udFxuICAgIGNvbnN0IGRlcHRoU2NhbGUgPSAxICsgTWF0aC5jb3ModGhldGEpICogMC4xMjtcbiAgICBjb25zdCByID0gcGxhbmV0UiAqIGRlcHRoU2NhbGU7XG5cbiAgICAvLyBTdWJ0bGUgdGlkYWwtbG9jayBsaW5lIGZyb20gcGxhbmV0IHRvIHN0YXIgc2hvd2luZyBwZXJtYW5lbnQgZGF5IHNpZGVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgY29uc3QgZHggPSBjeCAtIHB4O1xuICAgIGNvbnN0IGR5ID0gY3kgLSBweTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgY3R4LmxpbmVUbyhweCArIChkeCAvIGRpc3QpICogKHIgKyAxMiksIHB5ICsgKGR5IC8gZGlzdCkgKiAociArIDEyKSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgZHJhd1RoZXJtYWxHbG9iZShjdHgsIHB4LCBweSwgciwgc3RhdGUucGxheWVyTWFwLCBzdWJPYnNMb24pO1xuICB9O1xuXG4gIC8vIENvcnJlY3Qgei1vcmRlcjogcGxhbmV0IGJlaGluZCBzdGFyIGR1cmluZyBzZWNvbmRhcnkgZWNsaXBzZSFcbiAgaWYgKGluRnJvbnQpIHtcbiAgICBkcmF3U3RhcigpO1xuICAgIGRyYXdQbGFuZXQoKTtcbiAgfSBlbHNlIHtcbiAgICBkcmF3UGxhbmV0KCk7XG4gICAgZHJhd1N0YXIoKTtcbiAgfVxuXG4gIC8vIFN0YWdlIDMgR3JvdW5kIEFycmF5IExhc2VyIEd1aWRlIFN0YXJzIGluZGljYXRvciBhdCBib3R0b20tbGVmdFxuICBpZiAoc3RhdGUuc3RhZ2UuaGFzQWRhcHRpdmVPcHRpY3MgJiYgaCA+IDk1KSB7XG4gICAgY29uc3QgZ3ggPSAxNjtcbiAgICBjb25zdCBneSA9IGggLSAxMDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjY1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZ3gsIGd5LCA2LCBNYXRoLlBJLCAwKTtcbiAgICBjdHguYXJjKGd4ICsgMTgsIGd5LCA1LCBNYXRoLlBJLCAwKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIC8vIEdyZWVuIGxhc2VyIGJlYW1zIHBvaW50aW5nIHNreXdhcmRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGF0ZS5hb0ppdHRlciA8IDAuMTQgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuODUpJyA6ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC43KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhneCwgZ3kgLSA1KTtcbiAgICBjdHgubGluZVRvKGd4ICsgMTIsIGd5IC0gMzIpO1xuICAgIGN0eC5tb3ZlVG8oZ3ggKyAxOCwgZ3kgLSA0KTtcbiAgICBjdHgubGluZVRvKGd4ICsgMjgsIGd5IC0gMjgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdGF0ZS5hb0ppdHRlciA8IDAuMTQgPyAnIzZlZTdiNycgOiAnI2ZkZTY4YSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ0dST1VORCBBUlJBWScsIGd4LCBneSAtIDM2KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gLS0tIFNpbmdsZS1QaXhlbCBUZWxlc2NvcGUgVmlldyBJbnNldCAoUmlnaHQgc2lkZSkgLS0tXG4gIGNvbnN0IGJveFggPSB3IC0gaW5zZXRXIC0gNjtcbiAgY29uc3QgYm94WSA9IDg7XG4gIGNvbnN0IGJveFcgPSBpbnNldFc7XG4gIGNvbnN0IGJveEggPSBoIC0gMTY7XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDgsIDIyLCAwLjkyKSc7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC40NSknO1xuICBjdHgubGluZVdpZHRoID0gMS4yO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5yb3VuZFJlY3QoYm94WCwgYm94WSwgYm94VywgYm94SCwgOCk7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgY3R4LmZpbGxTdHlsZSA9ICcjN2RkM2ZjJztcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjdHguZmlsbFRleHQoJzFcdTAwRDcxIFBJWEVMIFZJRVcnLCBib3hYICsgYm94VyAvIDIsIGJveFkgKyAxNCk7XG5cbiAgLy8gQ29tcHV0ZSBvYnNlcnZlZCBzaW5nbGUtcGl4ZWwgYnJpZ2h0bmVzcyBhdCBjdXJyZW50IHBoYXNlXG4gIGNvbnN0IGZsdXggPSBjb21wdXRlRmx1eEF0UGhhc2Uoc3RhdGUudGFyZ2V0TWFwLCBzdGF0ZS5waGFzZSwgc3RhdGUuc3RhZ2UuaGFzRWNsaXBzZVNsaWNlcik7XG4gIGNvbnN0IGppdHRlck9mZnNldCA9XG4gICAgc3RhdGUuYW9KaXR0ZXIgPiAwLjA0XG4gICAgICA/IE1hdGguc2luKHN0YXRlLnRpbWUgKiAyMSkgKiBzdGF0ZS5hb0ppdHRlciAqIDMuNVxuICAgICAgOiAwO1xuICBjb25zdCBqaXR0ZXJPZmZzZXRZID1cbiAgICBzdGF0ZS5hb0ppdHRlciA+IDAuMDRcbiAgICAgID8gTWF0aC5jb3Moc3RhdGUudGltZSAqIDE3KSAqIHN0YXRlLmFvSml0dGVyICogMy41XG4gICAgICA6IDA7XG5cbiAgY29uc3QgZG90WCA9IGJveFggKyBib3hXIC8gMiArIGppdHRlck9mZnNldDtcbiAgY29uc3QgZG90WSA9IGJveFkgKyBib3hIICogMC41ICsgaml0dGVyT2Zmc2V0WTtcbiAgY29uc3QgZ2xvd1IgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oYm94VywgYm94SCkgKiAoMC4xNiArIGZsdXggKiAwLjIyKSk7XG5cbiAgLy8gQ3Jvc3NoYWlyIHRpY2tzXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yMiknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKGJveFggKyAxMCwgYm94WSArIGJveEggKiAwLjUpO1xuICBjdHgubGluZVRvKGJveFggKyBib3hXIC0gMTAsIGJveFkgKyBib3hIICogMC41KTtcbiAgY3R4Lm1vdmVUbyhib3hYICsgYm94VyAvIDIsIGJveFkgKyAyMik7XG4gIGN0eC5saW5lVG8oYm94WCArIGJveFcgLyAyLCBib3hZICsgYm94SCAtIDIyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEFpcnkgZGlmZnJhY3Rpb24gZ2xvd1xuICBjb25zdCBwaXhSZ2IgPSBoZWF0VG9SR0IoTWF0aC5taW4oMSwgMC4yICsgZmx1eCAqIDAuODUpLCAwKTtcbiAgY29uc3QgYWlyR2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChkb3RYLCBkb3RZLCAxLCBkb3RYLCBkb3RZLCBnbG93Uik7XG4gIGFpckdsb3cuYWRkQ29sb3JTdG9wKDAsICcjZmZmZmZmJyk7XG4gIGFpckdsb3cuYWRkQ29sb3JTdG9wKDAuMjgsIHJnYlRvQ3NzKHBpeFJnYiwgMC45MikpO1xuICBhaXJHbG93LmFkZENvbG9yU3RvcCgwLjY1LCByZ2JUb0NzcyhwaXhSZ2IsIDAuMjQpKTtcbiAgYWlyR2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGFpckdsb3c7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhkb3RYLCBkb3RZLCBnbG93UiwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIENyaXNwIHNpbmdsZSBwaXhlbCBzcXVhcmUgYXQgY2VudGVyXG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gIGN0eC5maWxsUmVjdChkb3RYIC0gMiwgZG90WSAtIDIsIDQsIDQpO1xuXG4gIC8vIEZsdXggdGVsZW1ldHJ5IHJlYWRvdXQgaW4gcHBtIChwYXJ0cyBwZXIgbWlsbGlvbiwgcmVhbCBleG9wbGFuZXQgSVIgdW5pdHMhKVxuICBjb25zdCBwcG0gPSBNYXRoLnJvdW5kKGZsdXggKiAzMjAwKTtcbiAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gIGN0eC5maWxsVGV4dChgJHtwcG19IHBwbWAsIGJveFggKyBib3hXIC8gMiwgYm94WSArIGJveEggLSA4KTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuIiwgImltcG9ydCB7IExBVF9DRUxMUywgTE9OX0NFTExTLCBQbGFuZXRNYXAsIFN0YWdlQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY2VsbEluZGV4LCBwaGFzZVRvU3ViT2JzZXJ2ZXJMb25EZWcgfSBmcm9tICcuLi9zaW0vcGh5c2ljcyc7XG5pbXBvcnQgeyBoZWF0VG9SR0IsIHJnYlRvQ3NzIH0gZnJvbSAnLi9jb2xvcnMnO1xuaW1wb3J0IHsgZHJhd1RoZXJtYWxHbG9iZSB9IGZyb20gJy4vb3JiaXRhbENhbnZhcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWFwTGF5b3V0IHtcbiAgbWFwWDogbnVtYmVyO1xuICBtYXBZOiBudW1iZXI7XG4gIG1hcFc6IG51bWJlcjtcbiAgbWFwSDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE1hcFJlbmRlclN0YXRlIHtcbiAgbWFwOiBQbGFuZXRNYXA7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHRpbWU6IG51bWJlcjtcbiAgc3RhZ2U6IFN0YWdlQ29uZmlnO1xuICBlY2xpcHNlWm9vbTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldE1hcExheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IE1hcExheW91dCB7XG4gIGNvbnN0IHBhZEwgPSAzNDtcbiAgY29uc3QgcGFkUiA9IDE0O1xuICBjb25zdCBwYWRUID0gMTg7XG4gIGNvbnN0IHBhZEIgPSAzNDtcbiAgcmV0dXJuIHtcbiAgICBtYXBYOiBwYWRMLFxuICAgIG1hcFk6IHBhZFQsXG4gICAgbWFwVzogTWF0aC5tYXgoNDAsIHcgLSBwYWRMIC0gcGFkUiksXG4gICAgbWFwSDogTWF0aC5tYXgoNDAsIGggLSBwYWRUIC0gcGFkQiksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJNYXBDYW52YXMoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIHN0YXRlOiBNYXBSZW5kZXJTdGF0ZSxcbik6IE1hcExheW91dCB7XG4gIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gIGNvbnN0IHcgPSBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZChyZWN0LndpZHRoKSk7XG4gIGNvbnN0IGggPSBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCkpO1xuICBjb25zdCBsYXlvdXQgPSBnZXRNYXBMYXlvdXQodywgaCk7XG4gIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuIGxheW91dDtcblxuICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgaWYgKGNhbnZhcy53aWR0aCAhPT0gTWF0aC5yb3VuZCh3ICogZHByKSB8fCBjYW52YXMuaGVpZ2h0ICE9PSBNYXRoLnJvdW5kKGggKiBkcHIpKSB7XG4gICAgY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgICBjYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChoICogZHByKTtcbiAgfVxuXG4gIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICBpZiAoIWN0eCkgcmV0dXJuIGxheW91dDtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnNjYWxlKGRwciwgZHByKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICBjb25zdCB7IG1hcFgsIG1hcFksIG1hcFcsIG1hcEggfSA9IGxheW91dDtcbiAgY29uc3QgY2VsbFcgPSBtYXBXIC8gTE9OX0NFTExTO1xuICBjb25zdCBjZWxsSCA9IG1hcEggLyBMQVRfQ0VMTFM7XG5cbiAgLy8gRHJhdyB0aGVybWFsICYgY2xvdWQgZ3JpZCBjZWxsc1xuICBmb3IgKGxldCBsYXQgPSAwOyBsYXQgPCBMQVRfQ0VMTFM7IGxhdCsrKSB7XG4gICAgZm9yIChsZXQgbG9uID0gMDsgbG9uIDwgTE9OX0NFTExTOyBsb24rKykge1xuICAgICAgY29uc3QgaWR4ID0gY2VsbEluZGV4KGxvbiwgbGF0KTtcbiAgICAgIGNvbnN0IGhlYXQgPSBzdGF0ZS5tYXAuaGVhdFtpZHhdO1xuICAgICAgY29uc3QgY2xvdWQgPSBzdGF0ZS5tYXAuY2xvdWRbaWR4XTtcbiAgICAgIGNvbnN0IHJnYiA9IGhlYXRUb1JHQihoZWF0LCBjbG91ZCk7XG5cbiAgICAgIGNvbnN0IHggPSBtYXBYICsgbG9uICogY2VsbFc7XG4gICAgICBjb25zdCB5ID0gbWFwWSArIGxhdCAqIGNlbGxIO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHJnYlRvQ3NzKHJnYik7XG4gICAgICBjdHguZmlsbFJlY3QoeCwgeSwgY2VsbFcgKyAwLjgsIGNlbGxIICsgMC44KTtcblxuICAgICAgLy8gU3VidGxlIGNsb3VkIGRlY2sgc3RpcHBsZSBzaGVlblxuICAgICAgaWYgKGNsb3VkID4gMC4yMikge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQwLCAyNDksIDI1NSwgJHsoY2xvdWQgLSAwLjE1KSAqIDAuNDJ9KWA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoXG4gICAgICAgICAgeCArIGNlbGxXICogMC41LFxuICAgICAgICAgIHkgKyBjZWxsSCAqIDAuNSxcbiAgICAgICAgICBjZWxsVyAqIDAuNDIsXG4gICAgICAgICAgY2VsbEggKiAwLjIyLFxuICAgICAgICAgIDAsXG4gICAgICAgICAgMCxcbiAgICAgICAgICBNYXRoLlBJICogMixcbiAgICAgICAgKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBBbmltYXRlZCBlYXN0d2FyZCBqZXQtc3RyZWFtIHdpbmQgY2hldnJvbnMgYWxvbmcgdGhlIGVxdWF0b3Igd2hlcmUgaGVhdCA+IDAuNDJcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgucmVjdChtYXBYLCBtYXBZLCBtYXBXLCBtYXBIKTtcbiAgY3R4LmNsaXAoKTtcbiAgY29uc3QgZHJpZnQgPSAoc3RhdGUudGltZSAqIDI2KSAlIG1hcFc7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NCwgMjQ5LCAxOTUsIDAuMzYpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgZm9yIChsZXQgYmFuZCA9IC0xOyBiYW5kIDw9IDE7IGJhbmQrKykge1xuICAgIGNvbnN0IGJ5ID0gbWFwWSArIG1hcEggKiAoMC41ICsgYmFuZCAqIDAuMTQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgICBjb25zdCBieCA9IG1hcFggKyAoKGkgKiAobWFwVyAvIDkpICsgZHJpZnQpICUgbWFwVyk7XG4gICAgICBjb25zdCBsb25JZHggPSBNYXRoLm1pbihMT05fQ0VMTFMgLSAxLCBNYXRoLmZsb29yKCgoYnggLSBtYXBYKSAvIG1hcFcpICogTE9OX0NFTExTKSk7XG4gICAgICBjb25zdCBsYXRJZHggPSBNYXRoLm1pbihMQVRfQ0VMTFMgLSAxLCBNYXRoLmZsb29yKCgoYnkgLSBtYXBZKSAvIG1hcEgpICogTEFUX0NFTExTKSk7XG4gICAgICBpZiAoc3RhdGUubWFwLmhlYXRbY2VsbEluZGV4KGxvbklkeCwgbGF0SWR4KV0gPiAwLjQyKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhieCAtIDUsIGJ5IC0gMyk7XG4gICAgICAgIGN0eC5saW5lVG8oYnggKyAyLCBieSk7XG4gICAgICAgIGN0eC5saW5lVG8oYnggLSA1LCBieSArIDMpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gQ29vcmRpbmF0ZSBncmlkIG92ZXJsYXlcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yMiknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCA0OyBpKyspIHtcbiAgICBjb25zdCBneCA9IG1hcFggKyAoaSAvIDQpICogbWFwVztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhneCwgbWFwWSk7XG4gICAgY3R4LmxpbmVUbyhneCwgbWFwWSArIG1hcEgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuICBmb3IgKGxldCBqID0gMTsgaiA8IDQ7IGorKykge1xuICAgIGNvbnN0IGd5ID0gbWFwWSArIChqIC8gNCkgKiBtYXBIO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG1hcFgsIGd5KTtcbiAgICBjdHgubGluZVRvKG1hcFggKyBtYXBXLCBneSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gSGlnaGxpZ2h0IFN1YnN0ZWxsYXIgUG9pbnQgKDBcdTAwQjAgbG9uZ2l0dWRlLCBlcXVhdG9yKVxuICBjb25zdCBzdWJYID0gbWFwWCArIG1hcFcgKiAwLjU7XG4gIGNvbnN0IHN1YlkgPSBtYXBZICsgbWFwSCAqIDAuNTtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUzLCAyMjQsIDcxLCAwLjg1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oc3ViWCwgbWFwWSk7XG4gIGN0eC5saW5lVG8oc3ViWCwgbWFwWSArIG1hcEgpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhzdWJYLCBzdWJZLCA1LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBMaXZlIFN1Yi1PYnNlcnZlciBMb25naXR1ZGUgTWFya2VyIChzaG93cyB3aGljaCBzaWRlIGZhY2VzIEVhcnRoIHJpZ2h0IG5vdylcbiAgY29uc3Qgc3ViT2JzTG9uID0gcGhhc2VUb1N1Yk9ic2VydmVyTG9uRGVnKHN0YXRlLnBoYXNlKTtcbiAgY29uc3Qgb2JzWCA9IG1hcFggKyAoKHN1Yk9ic0xvbiArIDE4MCkgLyAzNjApICogbWFwVztcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjkpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhvYnNYLCBtYXBZKTtcbiAgY3R4LmxpbmVUbyhvYnNYLCBtYXBZICsgbWFwSCk7XG4gIGN0eC5zdHJva2UoKTtcbiAgLy8gU21hbGwgZXllL2RpYW1vbmQgaW5kaWNhdG9yIGF0IHRvcFxuICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8ob2JzWCwgbWFwWSAtIDIpO1xuICBjdHgubGluZVRvKG9ic1ggLSA1LCBtYXBZIC0gOSk7XG4gIGN0eC5saW5lVG8ob2JzWCArIDUsIG1hcFkgLSA5KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIFN0YWdlIDQgRWNsaXBzZSBTbGljZXIgY3VydmVkIHN0YXItbGltYiBzd2VlcCB2aXN1YWxpemF0aW9uXG4gIGlmIChzdGF0ZS5zdGFnZS5oYXNFY2xpcHNlU2xpY2VyICYmIHN0YXRlLmVjbGlwc2Vab29tKSB7XG4gICAgY29uc3QgdCA9ICgoc3RhdGUudGltZSAqIDAuNDUpICUgMSk7XG4gICAgY29uc3Qgc3dlZXBYID0gbWFwWCArIG1hcFcgKiAoMC4yOCArIHQgKiAwLjQ0KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucmVjdChtYXBYLCBtYXBZLCBtYXBXLCBtYXBIKTtcbiAgICBjdHguY2xpcCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MywgMjI0LCA3MSwgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc3dlZXBYICsgMTgsIG1hcFkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHN3ZWVwWCAtIDE2LCBtYXBZICsgbWFwSCAqIDAuNSwgc3dlZXBYICsgMTgsIG1hcFkgKyBtYXBIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIEJvcmRlciBmcmFtZVxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgY3R4LnN0cm9rZVJlY3QobWFwWCwgbWFwWSwgbWFwVywgbWFwSCk7XG5cbiAgLy8gTGF0aXR1ZGUgbGFiZWxzIG9uIGxlZnRcbiAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHguZmlsbFRleHQoJys5MFx1MDBCMCcsIG1hcFggLSA1LCBtYXBZICsgMTApO1xuICBjdHguZmlsbFRleHQoJzBcdTAwQjAnLCBtYXBYIC0gNSwgbWFwWSArIG1hcEggKiAwLjUgKyAzKTtcbiAgY3R4LmZpbGxUZXh0KCctOTBcdTAwQjAnLCBtYXBYIC0gNSwgbWFwWSArIG1hcEggLSAyKTtcblxuICAvLyBMb25naXR1ZGUgbGFiZWxzIGFsb25nIGJvdHRvbVxuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGNvbnN0IGxvbk1hcmtzID0gW1xuICAgIHsgZjogMC4wLCB0ZXh0OiAnLTE4MFx1MDBCMCcsIHN1YjogJ05pZ2h0JyB9LFxuICAgIHsgZjogMC4yNSwgdGV4dDogJy05MFx1MDBCMCcsIHN1YjogJ01vcm5pbmcnIH0sXG4gICAgeyBmOiAwLjUsIHRleHQ6ICcwXHUwMEIwJywgc3ViOiAnU3Vic3RlbGxhcicgfSxcbiAgICB7IGY6IDAuNzUsIHRleHQ6ICcrOTBcdTAwQjAnLCBzdWI6ICdFdmVuaW5nJyB9LFxuICAgIHsgZjogMS4wLCB0ZXh0OiAnKzE4MFx1MDBCMCcsIHN1YjogJ05pZ2h0JyB9LFxuICBdO1xuICBmb3IgKGNvbnN0IG0gb2YgbG9uTWFya3MpIHtcbiAgICBjb25zdCB4ID0gbWFwWCArIG0uZiAqIG1hcFc7XG4gICAgY3R4LnRleHRBbGlnbiA9IG0uZiA9PT0gMCA/ICdsZWZ0JyA6IG0uZiA9PT0gMSA/ICdyaWdodCcgOiAnY2VudGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gbS5mID09PSAwLjUgPyAnI2ZkZTA0NycgOiAnI2NiZDVlMSc7XG4gICAgY3R4LmZpbGxUZXh0KG0udGV4dCwgeCwgbWFwWSArIG1hcEggKyAxMyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNjQ3NDhiJztcbiAgICBjdHguZm9udCA9ICc0MDAgOXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dChtLnN1YiwgeCwgbWFwWSArIG1hcEggKyAyNCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gIH1cblxuICAvLyBNaW5pIGxpdmUgMkQgVGhlcm1hbCBHbG9iZSBwcmV2aWV3IHR1Y2tlZCBuZWF0bHkgaW50byBib3R0b20tcmlnaHQgY29ybmVyIG9mIHRoZSBtYXBcbiAgaWYgKG1hcFcgPiAyNDAgJiYgbWFwSCA+IDE0MCkge1xuICAgIGNvbnN0IGdsb2JlUiA9IE1hdGgubWluKDM0LCBNYXRoLm1heCgyMiwgbWFwSCAqIDAuMTQpKTtcbiAgICBjb25zdCBneCA9IG1hcFggKyBtYXBXIC0gZ2xvYmVSIC0gMTA7XG4gICAgY29uc3QgZ3kgPSBtYXBZICsgbWFwSCAtIGdsb2JlUiAtIDEwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNCwgOCwgMjIsIDAuNzgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhneCwgZ3ksIGdsb2JlUiArIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGRyYXdUaGVybWFsR2xvYmUoY3R4LCBneCwgZ3ksIGdsb2JlUiwgc3RhdGUubWFwLCBzdWJPYnNMb24pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xuICByZXR1cm4gbGF5b3V0O1xufVxuIiwgImltcG9ydCB7IENVUlZFX1NBTVBMRVMsIEVDTElQU0VfU0FNUExFUyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTY29wZVJlbmRlclN0YXRlIHtcbiAgcGhhc2U6IG51bWJlcjtcbiAgb2JzZXJ2ZWRDdXJ2ZTogRmxvYXQzMkFycmF5O1xuICBtb2RlbEN1cnZlOiBGbG9hdDMyQXJyYXk7XG4gIG9ic2VydmVkRWNsaXBzZTogRmxvYXQzMkFycmF5O1xuICBtb2RlbEVjbGlwc2U6IEZsb2F0MzJBcnJheTtcbiAgZWNsaXBzZVpvb206IGJvb2xlYW47XG4gIGFvSml0dGVyOiBudW1iZXI7XG4gIGhhc0FkYXB0aXZlT3B0aWNzOiBib29sZWFuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyT3NjaWxsb3Njb3BlQ2FudmFzKFxuICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICBzdGF0ZTogU2NvcGVSZW5kZXJTdGF0ZSxcbik6IHZvaWQge1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBpZiAocmVjdC53aWR0aCA8IDEwIHx8IHJlY3QuaGVpZ2h0IDwgMTApIHJldHVybjtcblxuICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgY29uc3QgdyA9IE1hdGgucm91bmQocmVjdC53aWR0aCk7XG4gIGNvbnN0IGggPSBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0KTtcbiAgaWYgKGNhbnZhcy53aWR0aCAhPT0gTWF0aC5yb3VuZCh3ICogZHByKSB8fCBjYW52YXMuaGVpZ2h0ICE9PSBNYXRoLnJvdW5kKGggKiBkcHIpKSB7XG4gICAgY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgICBjYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChoICogZHByKTtcbiAgfVxuXG4gIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICBpZiAoIWN0eCkgcmV0dXJuO1xuICBjdHguc2F2ZSgpO1xuICBjdHguc2NhbGUoZHByLCBkcHIpO1xuICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIC8vIERhcmsgcGhvc3Bob3Igc2NyZWVuIGJhY2tkcm9wXG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0LCA5LCAyNCwgMC45KSc7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICBjb25zdCBwYWRMID0gMzg7XG4gIGNvbnN0IHBhZFIgPSAxNDtcbiAgY29uc3QgcGFkVCA9IDE2O1xuICBjb25zdCBwYWRCID0gMjY7XG4gIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMjAsIHcgLSBwYWRMIC0gcGFkUik7XG4gIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoMjAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgY29uc3Qgb2JzID0gc3RhdGUuZWNsaXBzZVpvb20gPyBzdGF0ZS5vYnNlcnZlZEVjbGlwc2UgOiBzdGF0ZS5vYnNlcnZlZEN1cnZlO1xuICBjb25zdCBtb2QgPSBzdGF0ZS5lY2xpcHNlWm9vbSA/IHN0YXRlLm1vZGVsRWNsaXBzZSA6IHN0YXRlLm1vZGVsQ3VydmU7XG4gIGNvbnN0IHNhbXBsZUNvdW50ID0gc3RhdGUuZWNsaXBzZVpvb20gPyBFQ0xJUFNFX1NBTVBMRVMgOiBDVVJWRV9TQU1QTEVTO1xuXG4gIC8vIEdyaWRsaW5lc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTMpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGZvciAobGV0IGd4ID0gMDsgZ3ggPD0gNDsgZ3grKykge1xuICAgIGNvbnN0IHggPSBwYWRMICsgKGd4IC8gNCkgKiBwbG90VztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4LCBwYWRUKTtcbiAgICBjdHgubGluZVRvKHgsIHBhZFQgKyBwbG90SCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG4gIGZvciAobGV0IGd5ID0gMDsgZ3kgPD0gNDsgZ3krKykge1xuICAgIGNvbnN0IHkgPSBwYWRUICsgKGd5IC8gNCkgKiBwbG90SDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCB5KTtcbiAgICBjdHgubGluZVRvKHBhZEwgKyBwbG90VywgeSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gU2Vjb25kYXJ5IGVjbGlwc2Ugc2hhZGVkIGJhbmRcbiAgaWYgKCFzdGF0ZS5lY2xpcHNlWm9vbSkge1xuICAgIGNvbnN0IGV4MSA9IHBhZEwgKyAwLjQ1NSAqIHBsb3RXO1xuICAgIGNvbnN0IGV4MiA9IHBhZEwgKyAwLjU0NSAqIHBsb3RXO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMDkpJztcbiAgICBjdHguZmlsbFJlY3QoZXgxLCBwYWRULCBleDIgLSBleDEsIHBsb3RIKTtcbiAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTMsIDIyNCwgNzEsIDAuOCknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ0VDTElQU0UnLCAoZXgxICsgZXgyKSAvIDIsIHBhZFQgKyAxMCk7XG4gIH0gZWxzZSB7XG4gICAgLy8gSW5ncmVzcyAmIEVncmVzcyB6b25lIG1hcmtlcnNcbiAgICBjb25zdCBpeDEgPSBwYWRMICsgMC4wOSAqIHBsb3RXO1xuICAgIGNvbnN0IGl4MiA9IHBhZEwgKyAwLjM5ICogcGxvdFc7XG4gICAgY29uc3QgZXgxID0gcGFkTCArIDAuNjEgKiBwbG90VztcbiAgICBjb25zdCBleDIgPSBwYWRMICsgMC45MSAqIHBsb3RXO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDgpJztcbiAgICBjdHguZmlsbFJlY3QoaXgxLCBwYWRULCBpeDIgLSBpeDEsIHBsb3RIKTtcbiAgICBjdHguZmlsbFJlY3QoZXgxLCBwYWRULCBleDIgLSBleDEsIHBsb3RIKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3ZGQzZmMnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ0lOR1JFU1MgU0xJQ0UnLCAoaXgxICsgaXgyKSAvIDIsIHBhZFQgKyAxMSk7XG4gICAgY3R4LmZpbGxUZXh0KCdFR1JFU1MgU0xJQ0UnLCAoZXgxICsgZXgyKSAvIDIsIHBhZFQgKyAxMSk7XG4gIH1cblxuICBjb25zdCB5T2YgPSAodmFsOiBudW1iZXIpID0+IHBhZFQgKyBwbG90SCAtIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHZhbCkpICogcGxvdEggKiAwLjkyIC0gcGxvdEggKiAwLjA0O1xuICBjb25zdCB4T2YgPSAoaTogbnVtYmVyKSA9PiBwYWRMICsgKGkgLyAoc2FtcGxlQ291bnQgLSAxKSkgKiBwbG90VztcblxuICAvLyBUcmFuc2x1Y2VudCByZXNpZHVhbCBlcnJvciByaWJib24gYmV0d2VlbiBPYnNlcnZlZCBhbmQgTW9kZWwgY3VydmVzXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVDb3VudDsgaSsrKSB7XG4gICAgY29uc3QgeCA9IHhPZihpKTtcbiAgICBjb25zdCB5ID0geU9mKG9ic1tpXSk7XG4gICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICB9XG4gIGZvciAobGV0IGkgPSBzYW1wbGVDb3VudCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgY3R4LmxpbmVUbyh4T2YoaSksIHlPZihtb2RbaV0pKTtcbiAgfVxuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMTQpJztcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBEcmF3IE9ic2VydmVkIFBoYXNlIEN1cnZlIChHbG93aW5nIEN5YW4pXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVDb3VudDsgaSsrKSB7XG4gICAgY29uc3QgeCA9IHhPZihpKTtcbiAgICBjb25zdCB5ID0geU9mKG9ic1tpXSk7XG4gICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICB9XG4gIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLmFvSml0dGVyID4gMC4xNCA/ICcjNjdlOGY5JyA6ICcjMzhiZGY4JztcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgY3R4LnNoYWRvd0NvbG9yID0gJyMzOGJkZjgnO1xuICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gRHJhdyBQbGF5ZXIgTW9kZWwgQ3VydmUgKEdsb3dpbmcgQW1iZXItT3JhbmdlKVxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc2FtcGxlQ291bnQ7IGkrKykge1xuICAgIGNvbnN0IHggPSB4T2YoaSk7XG4gICAgY29uc3QgeSA9IHlPZihtb2RbaV0pO1xuICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiOTIzYyc7XG4gIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gIGN0eC5zaGFkb3dDb2xvciA9ICcjZmI5MjNjJztcbiAgY3R4LnNoYWRvd0JsdXIgPSA4O1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gTGl2ZSBPcmJpdGFsIFBoYXNlIEN1cnNvclxuICBpZiAoIXN0YXRlLmVjbGlwc2Vab29tKSB7XG4gICAgY29uc3QgY3ggPSBwYWRMICsgc3RhdGUucGhhc2UgKiBwbG90VztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NCwgMjQwLCAxMzgsIDAuNzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBwYWRUKTtcbiAgICBjdHgubGluZVRvKGN4LCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY29uc3QgaWR4ID0gTWF0aC5taW4oc2FtcGxlQ291bnQgLSAxLCBNYXRoLnJvdW5kKHN0YXRlLnBoYXNlICogKHNhbXBsZUNvdW50IC0gMSkpKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgeU9mKG9ic1tpZHhdKSwgNC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTBmMmZlJztcbiAgICBjdHguZmlsbCgpO1xuICB9IGVsc2UgaWYgKHN0YXRlLnBoYXNlID49IDAuNDQ1ICYmIHN0YXRlLnBoYXNlIDw9IDAuNTU1KSB7XG4gICAgY29uc3QgdCA9IChzdGF0ZS5waGFzZSAtIDAuNDQ1KSAvICgwLjU1NSAtIDAuNDQ1KTtcbiAgICBjb25zdCBjeCA9IHBhZEwgKyB0ICogcGxvdFc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU0LCAyNDAsIDEzOCwgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIHBhZFQpO1xuICAgIGN0eC5saW5lVG8oY3gsIHBhZFQgKyBwbG90SCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gQXhlcyAmIExhYmVsc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjQ1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBjdHguc3Ryb2tlUmVjdChwYWRMLCBwYWRULCBwbG90VywgcGxvdEgpO1xuXG4gIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgY3R4LmZpbGxUZXh0KCdISUdIJywgcGFkTCAtIDUsIHBhZFQgKyAxMCk7XG4gIGN0eC5maWxsVGV4dCgnSVInLCBwYWRMIC0gNywgcGFkVCArIHBsb3RIICogMC41ICsgMyk7XG4gIGN0eC5maWxsVGV4dCgnMCcsIHBhZEwgLSA2LCBwYWRUICsgcGxvdEggLSAyKTtcblxuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGlmICghc3RhdGUuZWNsaXBzZVpvb20pIHtcbiAgICBjb25zdCBsYWJlbHMgPSBbXG4gICAgICB7IGY6IDAuMCwgdGV4dDogJzAuMDAnIH0sXG4gICAgICB7IGY6IDAuMjUsIHRleHQ6ICcwLjI1IEVhc3QnIH0sXG4gICAgICB7IGY6IDAuNSwgdGV4dDogJzAuNTAgTm9vbicgfSxcbiAgICAgIHsgZjogMC43NSwgdGV4dDogJzAuNzUgV2VzdCcgfSxcbiAgICAgIHsgZjogMS4wLCB0ZXh0OiAnMS4wMCcgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgbGIgb2YgbGFiZWxzKSB7XG4gICAgICBjb25zdCB4ID0gcGFkTCArIGxiLmYgKiBwbG90VztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSBsYi5mID09PSAwID8gJ2xlZnQnIDogbGIuZiA9PT0gMSA/ICdyaWdodCcgOiAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChsYi50ZXh0LCB4LCBoIC0gOCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGN0eC5maWxsVGV4dCgnMC40NDUnLCBwYWRMICsgMTAsIGggLSA4KTtcbiAgICBjdHguZmlsbFRleHQoJzAuNTAwIChNaWQtRWNsaXBzZSknLCBwYWRMICsgcGxvdFcgKiAwLjUsIGggLSA4KTtcbiAgICBjdHguZmlsbFRleHQoJzAuNTU1JywgcGFkTCArIHBsb3RXIC0gMTIsIGggLSA4KTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHTE9TU0FSWSwgU1RBR0VTIH0gZnJvbSAnLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQge1xuICBhcHBseUFkYXB0aXZlT3B0aWNzTm9pc2UsXG4gIGNsb25lTWFwLFxuICBjb21wdXRlQW9KaXR0ZXIsXG4gIGNvbXB1dGVFY2xpcHNlU2xpY2VDdXJ2ZSxcbiAgY29tcHV0ZVBoYXNlQ3VydmUsXG4gIGNyZWF0ZUVtcHR5TWFwLFxuICBldmFsdWF0ZU1hdGNoLFxuICBnZW5lcmF0ZVRhcmdldE1hcCxcbiAgcGFpbnRPbk1hcCxcbn0gZnJvbSAnLi9zaW0vcGh5c2ljcyc7XG5pbXBvcnQgeyBnZXRNYXBMYXlvdXQsIHJlbmRlck1hcENhbnZhcyB9IGZyb20gJy4vcmVuZGVyL21hcENhbnZhcyc7XG5pbXBvcnQgeyByZW5kZXJPcmJpdGFsQ2FudmFzIH0gZnJvbSAnLi9yZW5kZXIvb3JiaXRhbENhbnZhcyc7XG5pbXBvcnQgeyByZW5kZXJPc2NpbGxvc2NvcGVDYW52YXMgfSBmcm9tICcuL3JlbmRlci9vc2NpbGxvc2NvcGVDYW52YXMnO1xuaW1wb3J0IHsgQnJ1c2hUb29sLCBQbGFuZXRNYXAsIFNhdmVEYXRhLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFN0YWdlOiAxLFxuICBjb21wbGV0ZWRTdGFnZXM6IFtdLFxuICBiZXN0QWNjdXJhY2llczoge30sXG4gIHNlZW5XaXphcmRzOiBbXSxcbn07XG5cbmZ1bmN0aW9uIGJ5SWQ8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIGVsIGFzIFQ7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCB1c2VzIENoYWtyYSBQZXRjaCAmIFNwYWNlIE1vbm9cbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlXG4gIH1cblxuICAvLyAtLS0gQXVkaW8gc2V0dXAgKEBwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8pIC0tLVxuICBjb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAnZXhvcGxhbmV0X3dlYXRoZXJfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gIH0pO1xuXG4gIGxldCBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuICBsZXQgYXVkaW9SZWFkeSA9IGZhbHNlO1xuICBsZXQgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBjb25zdCBwbGF5U2Z4U2FmZSA9IChrZXk6IHN0cmluZywgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSkgPT4ge1xuICAgIGlmICghYXVkaW9SZWFkeSkgcmV0dXJuO1xuICAgIGF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfTtcbiAgY29uc3QgZW5zdXJlQXVkaW9TdGFydGVkID0gKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghYXVkaW9Mb2FkZWQpIHtcbiAgICAgIGF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF1ZGlvXG4gICAgICAgIC5sb2FkKHtcbiAgICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vb2JzZXJ2YXRvcnlfYmdtLm1wMycsXG4gICAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgICAgaGVhdDogJ2Fzc2V0cy9hdWRpby9zZnhfcGFpbnRfaGVhdC53YXYnLFxuICAgICAgICAgIGNsb3VkOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYWludF9jbG91ZC53YXYnLFxuICAgICAgICAgIGFvTG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfYW9fbG9jay53YXYnLFxuICAgICAgICAgIGNsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFnZV9jbGVhci53YXYnLFxuICAgICAgICAgIHBvcHVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3B1cC53YXYnLFxuICAgICAgICB9KVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgYXVkaW9SZWFkeSA9IHRydWU7XG4gICAgICAgICAgaWYgKCFiZ21TdGFydGVkICYmICFhdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgICAgIGJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzgsIGZhZGVNczogOTAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9IGVsc2UgaWYgKGF1ZGlvUmVhZHkgJiYgIWJnbVN0YXJ0ZWQgJiYgIWF1ZGlvLmlzTXV0ZWQoKSkge1xuICAgICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9O1xuXG4gIC8vIC0tLSBQZXJzaXN0ZW50IFNhdmUgSHlkcmF0aW9uIC0tLVxuICBjb25zdCByYXdTYXZlID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+Pignc2F2ZV9zbG90XzEnLCBERUZBVUxUX1NBVkUpO1xuICBjb25zdCBzYXZlOiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkU3RhZ2U6XG4gICAgICB0eXBlb2YgcmF3U2F2ZT8udW5sb2NrZWRTdGFnZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhd1NhdmUudW5sb2NrZWRTdGFnZSlcbiAgICAgICAgPyBNYXRoLm1heCgxLCBNYXRoLm1pbihTVEFHRVMubGVuZ3RoLCByYXdTYXZlLnVubG9ja2VkU3RhZ2UpKVxuICAgICAgICA6IDEsXG4gICAgY29tcGxldGVkU3RhZ2VzOiBBcnJheS5pc0FycmF5KHJhd1NhdmU/LmNvbXBsZXRlZFN0YWdlcykgPyBbLi4ucmF3U2F2ZS5jb21wbGV0ZWRTdGFnZXNdIDogW10sXG4gICAgYmVzdEFjY3VyYWNpZXM6XG4gICAgICByYXdTYXZlPy5iZXN0QWNjdXJhY2llcyAmJiB0eXBlb2YgcmF3U2F2ZS5iZXN0QWNjdXJhY2llcyA9PT0gJ29iamVjdCdcbiAgICAgICAgPyB7IC4uLnJhd1NhdmUuYmVzdEFjY3VyYWNpZXMgfVxuICAgICAgICA6IHt9LFxuICAgIHNlZW5XaXphcmRzOiBBcnJheS5pc0FycmF5KHJhd1NhdmU/LnNlZW5XaXphcmRzKSA/IFsuLi5yYXdTYXZlLnNlZW5XaXphcmRzXSA6IFtdLFxuICB9O1xuXG4gIC8vIC0tLSBET00gUmVmZXJlbmNlcyAtLS1cbiAgY29uc3Qgb3JiaXRhbENhbnZhcyA9IGJ5SWQ8SFRNTENhbnZhc0VsZW1lbnQ+KCdvcmJpdGFsQ2FudmFzJyk7XG4gIGNvbnN0IHNjb3BlQ2FudmFzID0gYnlJZDxIVE1MQ2FudmFzRWxlbWVudD4oJ3Njb3BlQ2FudmFzJyk7XG4gIGNvbnN0IG1hcENhbnZhcyA9IGJ5SWQ8SFRNTENhbnZhc0VsZW1lbnQ+KCdtYXBDYW52YXMnKTtcblxuICBjb25zdCBwYW5lbE9yYml0YWwgPSBieUlkPEhUTUxFbGVtZW50PigncGFuZWxPcmJpdGFsJyk7XG4gIGNvbnN0IHBhbmVsU2NvcGUgPSBieUlkPEhUTUxFbGVtZW50PigncGFuZWxTY29wZScpO1xuICBjb25zdCBwYW5lbE1hcCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdwYW5lbE1hcCcpO1xuXG4gIGNvbnN0IHN0YWdlU2VsZWN0ID0gYnlJZDxIVE1MU2VsZWN0RWxlbWVudD4oJ3N0YWdlU2VsZWN0Jyk7XG4gIGNvbnN0IHN0YWdlVGl0bGUgPSBieUlkPEhUTUxFbGVtZW50Pignc3RhZ2VUaXRsZScpO1xuICBjb25zdCBhY2NGaWxsID0gYnlJZDxIVE1MRWxlbWVudD4oJ2FjY0ZpbGwnKTtcbiAgY29uc3QgYWNjVmFsdWUgPSBieUlkPEhUTUxFbGVtZW50PignYWNjVmFsdWUnKTtcbiAgY29uc3QgcGhhc2VSZWFkb3V0ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3BoYXNlUmVhZG91dCcpO1xuXG4gIGNvbnN0IGJ0blN0YXJ0R2FtZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG5TdGFydEdhbWUnKTtcbiAgY29uc3QgYnRuUGxheVBhdXNlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0blBsYXlQYXVzZScpO1xuICBjb25zdCBidG5IaW50ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bkhpbnQnKTtcbiAgY29uc3QgYnRuR2xvc3NhcnkgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuR2xvc3NhcnknKTtcbiAgY29uc3QgYnRuR3VpZGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuR3VpZGUnKTtcbiAgY29uc3QgYnRuTXV0ZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG5NdXRlJyk7XG4gIGNvbnN0IGJ0bkVjbGlwc2Vab29tID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bkVjbGlwc2Vab29tJyk7XG4gIGNvbnN0IGJ0blJlc2V0TWFwID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0blJlc2V0TWFwJyk7XG4gIGNvbnN0IGJ0bkNvbXBsZXRlU3RhZ2UgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuQ29tcGxldGVTdGFnZScpO1xuICBjb25zdCBidG5DbG9zZUhpbnQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuQ2xvc2VIaW50Jyk7XG5cbiAgY29uc3QgdG9vbEhlYXQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PigndG9vbEhlYXQnKTtcbiAgY29uc3QgdG9vbENvb2wgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PigndG9vbENvb2wnKTtcbiAgY29uc3QgdG9vbENsb3VkID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ3Rvb2xDbG91ZCcpO1xuICBjb25zdCB0b29sQ2xlYXJDbG91ZCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCd0b29sQ2xlYXJDbG91ZCcpO1xuXG4gIGNvbnN0IGFvQmFyID0gYnlJZDxIVE1MRWxlbWVudD4oJ2FvQmFyJyk7XG4gIGNvbnN0IGFvRnJlcSA9IGJ5SWQ8SFRNTElucHV0RWxlbWVudD4oJ2FvRnJlcScpO1xuICBjb25zdCBhb0RhbXAgPSBieUlkPEhUTUxJbnB1dEVsZW1lbnQ+KCdhb0RhbXAnKTtcbiAgY29uc3QgYW9TdGF0dXMgPSBieUlkPEhUTUxFbGVtZW50PignYW9TdGF0dXMnKTtcblxuICBjb25zdCBoaW50QmFubmVyID0gYnlJZDxIVE1MRWxlbWVudD4oJ2hpbnRCYW5uZXInKTtcbiAgY29uc3QgaGludFRleHQgPSBieUlkPEhUTUxFbGVtZW50PignaGludFRleHQnKTtcblxuICBjb25zdCB0aXRsZU92ZXJsYXkgPSBieUlkPEhUTUxFbGVtZW50PigndGl0bGVPdmVybGF5Jyk7XG4gIGNvbnN0IHdpemFyZE92ZXJsYXkgPSBieUlkPEhUTUxFbGVtZW50Pignd2l6YXJkT3ZlcmxheScpO1xuICBjb25zdCB3aXphcmRCYWRnZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCd3aXphcmRCYWRnZScpO1xuICBjb25zdCB3aXphcmRUaXRsZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCd3aXphcmRUaXRsZScpO1xuICBjb25zdCB3aXphcmRCb2R5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3dpemFyZEJvZHknKTtcbiAgY29uc3Qgd2l6YXJkQW5hbG9neSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCd3aXphcmRBbmFsb2d5Jyk7XG4gIGNvbnN0IHdpemFyZFZvY2FiID0gYnlJZDxIVE1MRWxlbWVudD4oJ3dpemFyZFZvY2FiJyk7XG4gIGNvbnN0IHdpemFyZERvdHMgPSBieUlkPEhUTUxFbGVtZW50Pignd2l6YXJkRG90cycpO1xuICBjb25zdCBidG5XaXphcmRQcmV2ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bldpemFyZFByZXYnKTtcbiAgY29uc3QgYnRuV2l6YXJkTmV4dCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG5XaXphcmROZXh0Jyk7XG5cbiAgY29uc3QgY29tcGxldGVPdmVybGF5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ2NvbXBsZXRlT3ZlcmxheScpO1xuICBjb25zdCBjb21wbGV0ZVRpdGxlID0gYnlJZDxIVE1MRWxlbWVudD4oJ2NvbXBsZXRlVGl0bGUnKTtcbiAgY29uc3QgY29tcGxldGVTdW1tYXJ5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ2NvbXBsZXRlU3VtbWFyeScpO1xuICBjb25zdCBjb21wbGV0ZVNjaWVuY2UgPSBieUlkPEhUTUxFbGVtZW50PignY29tcGxldGVTY2llbmNlJyk7XG4gIGNvbnN0IGJ0bktlZXBFeHBsb3JpbmcgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuS2VlcEV4cGxvcmluZycpO1xuICBjb25zdCBidG5OZXh0U3RhZ2UgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuTmV4dFN0YWdlJyk7XG5cbiAgY29uc3QgZ2xvc3NhcnlPdmVybGF5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ2dsb3NzYXJ5T3ZlcmxheScpO1xuICBjb25zdCBnbG9zc2FyeUxpc3QgPSBieUlkPEhUTUxFbGVtZW50PignZ2xvc3NhcnlMaXN0Jyk7XG4gIGNvbnN0IGJ0bkNsb3NlR2xvc3NhcnkgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuQ2xvc2VHbG9zc2FyeScpO1xuXG4gIC8vIC0tLSBSdW50aW1lIEdhbWUgU3RhdGUgLS0tXG4gIGxldCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgbGV0IGN1cnJlbnRTdGFnZTogU3RhZ2VDb25maWcgPSBTVEFHRVNbMF07XG4gIGxldCB0YXJnZXRNYXA6IFBsYW5ldE1hcCA9IGdlbmVyYXRlVGFyZ2V0TWFwKDEpO1xuICBsZXQgcGxheWVyTWFwOiBQbGFuZXRNYXAgPSBjcmVhdGVFbXB0eU1hcCgpO1xuICBsZXQgdGFyZ2V0Q3VydmUgPSBjb21wdXRlUGhhc2VDdXJ2ZSh0YXJnZXRNYXAsIGZhbHNlKTtcbiAgbGV0IG1vZGVsQ3VydmUgPSBjb21wdXRlUGhhc2VDdXJ2ZShwbGF5ZXJNYXAsIGZhbHNlKTtcbiAgbGV0IHRhcmdldEVjbGlwc2UgPSBjb21wdXRlRWNsaXBzZVNsaWNlQ3VydmUodGFyZ2V0TWFwKTtcbiAgbGV0IG1vZGVsRWNsaXBzZSA9IGNvbXB1dGVFY2xpcHNlU2xpY2VDdXJ2ZShwbGF5ZXJNYXApO1xuXG4gIGxldCBwaGFzZSA9IDAuMjU7XG4gIGxldCB0aW1lU2VjID0gMDtcbiAgbGV0IG9yYml0UGxheWluZyA9IHRydWU7XG4gIGxldCBhY3RpdmVUb29sOiBCcnVzaFRvb2wgPSAnaGVhdCc7XG4gIGxldCBicnVzaFNpemUgPSAyO1xuICBsZXQgZWNsaXBzZVpvb20gPSBmYWxzZTtcbiAgbGV0IGFvSml0dGVyID0gMDtcbiAgbGV0IGFvTG9ja2VkID0gdHJ1ZTtcbiAgbGV0IHdhc0FvTG9ja2VkID0gdHJ1ZTtcbiAgbGV0IGxhc3RBY2N1cmFjeSA9IDA7XG4gIGxldCBsYXN0SGludCA9ICcnO1xuICBsZXQgc3RhZ2VDbGVhcmVkQ2VsZWJyYXRlZCA9IGZhbHNlO1xuXG4gIGxldCB3aXphcmRPcGVuID0gZmFsc2U7XG4gIGxldCB3aXphcmRTdGVwSWR4ID0gMDtcbiAgbGV0IGdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICBsZXQgdG90YWxTY29yZSA9IDA7XG5cbiAgLy8gUG9wdWxhdGUgR2xvc3NhcnlcbiAgZnVuY3Rpb24gcmVuZGVyR2xvc3NhcnkoaGlnaGxpZ2h0S2V5Pzogc3RyaW5nKTogdm9pZCB7XG4gICAgZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBHTE9TU0FSWSkge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgaWYgKGhpZ2hsaWdodEtleSAmJiBpdGVtLmtleSA9PT0gaGlnaGxpZ2h0S2V5KSB7XG4gICAgICAgIGRpdi5zdHlsZS5ib3JkZXJDb2xvciA9ICcjZmRlMDQ3JztcbiAgICAgICAgZGl2LnN0eWxlLmJveFNoYWRvdyA9ICcwIDAgMTRweCByZ2JhKDI1MywgMjI0LCA3MSwgMC4yOCknO1xuICAgICAgfVxuICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2l0ZW0udGVybX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7aXRlbS5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktYW5hbG9neVwiPjxzdHJvbmc+UmVhbC1Xb3JsZCBBbmFsb2d5Ojwvc3Ryb25nPiAke2l0ZW0uYW5hbG9neX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LW1pc3Npb25cIj4ke2l0ZW0ubWlzc2lvbn08L2Rpdj5cbiAgICAgIGA7XG4gICAgICBnbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICAgIGlmIChoaWdobGlnaHRLZXkgJiYgaXRlbS5rZXkgPT09IGhpZ2hsaWdodEtleSkge1xuICAgICAgICBzZXRUaW1lb3V0KCgpID0+IGRpdi5zY3JvbGxJbnRvVmlldyh7IGJlaGF2aW9yOiAnc21vb3RoJywgYmxvY2s6ICdjZW50ZXInIH0pLCA0MCk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJlbmRlckdsb3NzYXJ5KCk7XG5cbiAgZnVuY3Rpb24gcmVmcmVzaFN0YWdlRHJvcGRvd24oKTogdm9pZCB7XG4gICAgc3RhZ2VTZWxlY3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzdCBvZiBTVEFHRVMpIHtcbiAgICAgIGNvbnN0IG9wdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ29wdGlvbicpO1xuICAgICAgb3B0LnZhbHVlID0gU3RyaW5nKHN0LmlkKTtcbiAgICAgIGNvbnN0IGRvbmUgPSBzYXZlLmNvbXBsZXRlZFN0YWdlcy5pbmNsdWRlcyhzdC5pZCkgPyAnIFx1MjcxMycgOiAnJztcbiAgICAgIGNvbnN0IGxvY2tlZCA9IHN0LmlkID4gc2F2ZS51bmxvY2tlZFN0YWdlID8gJyAoTG9ja2VkKScgOiAnJztcbiAgICAgIG9wdC50ZXh0Q29udGVudCA9IGAke3N0LmNvZGV9JHtkb25lfSR7bG9ja2VkfWA7XG4gICAgICBvcHQuZGlzYWJsZWQgPSBzdC5pZCA+IHNhdmUudW5sb2NrZWRTdGFnZTtcbiAgICAgIGlmIChzdC5pZCA9PT0gY3VycmVudFN0YWdlLmlkKSBvcHQuc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgc3RhZ2VTZWxlY3QuYXBwZW5kQ2hpbGQob3B0KTtcbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBjbGVhclBhbmVsSGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBwYW5lbE9yYml0YWwuY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgcGFuZWxTY29wZS5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICBwYW5lbE1hcC5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIG9wZW5XaXphcmQoc3RlcEluZGV4ID0gMCk6IHZvaWQge1xuICAgIHdpemFyZFN0ZXBJZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihjdXJyZW50U3RhZ2Uud2l6YXJkU3RlcHMubGVuZ3RoIC0gMSwgc3RlcEluZGV4KSk7XG4gICAgd2l6YXJkT3BlbiA9IHRydWU7XG4gICAgd2l6YXJkT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICByZW5kZXJXaXphcmRTdGVwKCk7XG4gICAgcGxheVNmeFNhZmUoJ3BvcHVwJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBjbG9zZVdpemFyZCgpOiB2b2lkIHtcbiAgICB3aXphcmRPcGVuID0gZmFsc2U7XG4gICAgd2l6YXJkT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBjbGVhclBhbmVsSGlnaGxpZ2h0cygpO1xuICAgIGlmICghc2F2ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcyhjdXJyZW50U3RhZ2UuaWQpKSB7XG4gICAgICBzYXZlLnNlZW5XaXphcmRzLnB1c2goY3VycmVudFN0YWdlLmlkKTtcbiAgICAgIHNhdmVTdGF0ZSgnc2F2ZV9zbG90XzEnLCBzYXZlKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gcmVuZGVyV2l6YXJkU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IGN1cnJlbnRTdGFnZS53aXphcmRTdGVwcztcbiAgICBjb25zdCBzdGVwID0gc3RlcHNbd2l6YXJkU3RlcElkeF07XG4gICAgd2l6YXJkQmFkZ2UudGV4dENvbnRlbnQgPSBzdGVwLmJhZGdlO1xuICAgIHdpemFyZFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB3aXphcmRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHdpemFyZEFuYWxvZ3kudGV4dENvbnRlbnQgPSBzdGVwLmFuYWxvZ3k7XG5cbiAgICB3aXphcmRWb2NhYi5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoc3RlcC52b2NhYktleXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbGFiZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBsYWJlbC5zdHlsZS5mb250U2l6ZSA9ICcxMnB4JztcbiAgICAgIGxhYmVsLnN0eWxlLmNvbG9yID0gJyM5NGEzYjgnO1xuICAgICAgbGFiZWwuc3R5bGUubWFyZ2luUmlnaHQgPSAnNnB4JztcbiAgICAgIGxhYmVsLnRleHRDb250ZW50ID0gJ0tleSBUZXJtcyAoY2xpY2sgdG8gZGVmaW5lKTonO1xuICAgICAgd2l6YXJkVm9jYWIuYXBwZW5kQ2hpbGQobGFiZWwpO1xuXG4gICAgICBmb3IgKGNvbnN0IHZrIG9mIHN0ZXAudm9jYWJLZXlzKSB7XG4gICAgICAgIGNvbnN0IGVudHJ5ID0gR0xPU1NBUlkuZmluZCgoZykgPT4gZy5rZXkgPT09IHZrKTtcbiAgICAgICAgaWYgKCFlbnRyeSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgY2hpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ3ZvY2FiLWNoaXAnO1xuICAgICAgICBjaGlwLnRleHRDb250ZW50ID0gZW50cnkudGVybTtcbiAgICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBwbGF5U2Z4U2FmZSgnY2xpY2snKTtcbiAgICAgICAgICBvcGVuR2xvc3NhcnkodmspO1xuICAgICAgICB9KTtcbiAgICAgICAgd2l6YXJkVm9jYWIuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgd2l6YXJkRG90cy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRvdC5jbGFzc05hbWUgPSBpID09PSB3aXphcmRTdGVwSWR4ID8gJ3N0ZXAtZG90IGFjdGl2ZScgOiAnc3RlcC1kb3QnO1xuICAgICAgd2l6YXJkRG90cy5hcHBlbmRDaGlsZChkb3QpO1xuICAgIH1cblxuICAgIGJ0bldpemFyZFByZXYuc3R5bGUudmlzaWJpbGl0eSA9IHdpemFyZFN0ZXBJZHggPiAwID8gJ3Zpc2libGUnIDogJ2hpZGRlbic7XG4gICAgYnRuV2l6YXJkTmV4dC50ZXh0Q29udGVudCA9IHdpemFyZFN0ZXBJZHggPCBzdGVwcy5sZW5ndGggLSAxID8gJ05leHQnIDogJ1N0YXJ0IE1hcHBpbmcnO1xuXG4gICAgY2xlYXJQYW5lbEhpZ2hsaWdodHMoKTtcbiAgICBpZiAoc3RlcC5oaWdobGlnaHRQYW5lbCA9PT0gJ29yYml0YWwnKSBwYW5lbE9yYml0YWwuY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0UGFuZWwgPT09ICdzY29wZScpIHBhbmVsU2NvcGUuY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0UGFuZWwgPT09ICdtYXAnKSBwYW5lbE1hcC5jbGFzc0xpc3QuYWRkKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIG9wZW5HbG9zc2FyeShoaWdobGlnaHRLZXk/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBnbG9zc2FyeU9wZW4gPSB0cnVlO1xuICAgIHJlbmRlckdsb3NzYXJ5KGhpZ2hsaWdodEtleSk7XG4gICAgZ2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgZnVuY3Rpb24gY2xvc2VHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBnbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgICBnbG9zc2FyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBmdW5jdGlvbiB1cGRhdGVUb29sQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCB0b29sTWFwOiBBcnJheTxbSFRNTEJ1dHRvbkVsZW1lbnQsIEJydXNoVG9vbF0+ID0gW1xuICAgICAgW3Rvb2xIZWF0LCAnaGVhdCddLFxuICAgICAgW3Rvb2xDb29sLCAnY29vbCddLFxuICAgICAgW3Rvb2xDbG91ZCwgJ2Nsb3VkJ10sXG4gICAgICBbdG9vbENsZWFyQ2xvdWQsICdjbGVhckNsb3VkJ10sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtidG4sIHRvb2xdIG9mIHRvb2xNYXApIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdidG4tYWN0aXZlJywgYWN0aXZlVG9vbCA9PT0gdG9vbCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2l6ZUJ0bnMgPSBbXG4gICAgICBieUlkPEhUTUxCdXR0b25FbGVtZW50Pignc2l6ZVMnKSxcbiAgICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdzaXplTScpLFxuICAgICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ3NpemVMJyksXG4gICAgXTtcbiAgICBzaXplQnRucy5mb3JFYWNoKChiLCBpKSA9PiBiLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBicnVzaFNpemUgPT09IGkgKyAxKSk7XG4gIH1cblxuICBmdW5jdGlvbiB1cGRhdGVBb1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghY3VycmVudFN0YWdlLmhhc0FkYXB0aXZlT3B0aWNzKSB7XG4gICAgICBhb0ppdHRlciA9IDA7XG4gICAgICBhb0xvY2tlZCA9IHRydWU7XG4gICAgICB3YXNBb0xvY2tlZCA9IHRydWU7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGYgPSBOdW1iZXIoYW9GcmVxLnZhbHVlKTtcbiAgICBjb25zdCBkID0gTnVtYmVyKGFvRGFtcC52YWx1ZSk7XG4gICAgYW9KaXR0ZXIgPSBjb21wdXRlQW9KaXR0ZXIoY3VycmVudFN0YWdlLCBmLCBkKTtcbiAgICBhb0xvY2tlZCA9IGFvSml0dGVyIDw9IDAuMTQ7XG5cbiAgICBpZiAoYW9Mb2NrZWQpIHtcbiAgICAgIGFvU3RhdHVzLnRleHRDb250ZW50ID0gJ0FPIExPQ0tFRCc7XG4gICAgICBhb1N0YXR1cy5jbGFzc0xpc3QuYWRkKCdsb2NrZWQnKTtcbiAgICAgIGlmICghd2FzQW9Mb2NrZWQpIHtcbiAgICAgICAgcGxheVNmeFNhZmUoJ2FvTG9jaycsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKGFvSml0dGVyICogMTAwKTtcbiAgICAgIGFvU3RhdHVzLnRleHRDb250ZW50ID0gYEpJVFRFUjogJHtwY3R9JWA7XG4gICAgICBhb1N0YXR1cy5jbGFzc0xpc3QucmVtb3ZlKCdsb2NrZWQnKTtcbiAgICB9XG4gICAgd2FzQW9Mb2NrZWQgPSBhb0xvY2tlZDtcbiAgfVxuXG4gIGZ1bmN0aW9uIHJlY29tcHV0ZU1vZGVsQW5kU2NvcmUoKTogdm9pZCB7XG4gICAgbW9kZWxDdXJ2ZSA9IGNvbXB1dGVQaGFzZUN1cnZlKHBsYXllck1hcCwgY3VycmVudFN0YWdlLmhhc0VjbGlwc2VTbGljZXIpO1xuICAgIGlmIChjdXJyZW50U3RhZ2UuaGFzRWNsaXBzZVNsaWNlcikge1xuICAgICAgbW9kZWxFY2xpcHNlID0gY29tcHV0ZUVjbGlwc2VTbGljZUN1cnZlKHBsYXllck1hcCk7XG4gICAgfVxuXG4gICAgY29uc3QgbWF0Y2ggPSBldmFsdWF0ZU1hdGNoKFxuICAgICAgcGxheWVyTWFwLFxuICAgICAgdGFyZ2V0TWFwLFxuICAgICAgbW9kZWxDdXJ2ZSxcbiAgICAgIHRhcmdldEN1cnZlLFxuICAgICAgY3VycmVudFN0YWdlLFxuICAgICAgYW9KaXR0ZXIsXG4gICAgKTtcbiAgICBsYXN0QWNjdXJhY3kgPSBtYXRjaC5hY2N1cmFjeTtcbiAgICBsYXN0SGludCA9IG1hdGNoLmhpbnQ7XG5cbiAgICBhY2NGaWxsLnN0eWxlLndpZHRoID0gYCR7bGFzdEFjY3VyYWN5fSVgO1xuICAgIGFjY1ZhbHVlLnRleHRDb250ZW50ID0gYCR7bGFzdEFjY3VyYWN5fSVgO1xuICAgIGNvbnN0IG1hdGNoZWQgPSBsYXN0QWNjdXJhY3kgPj0gY3VycmVudFN0YWdlLnRhcmdldEFjY3VyYWN5O1xuICAgIGFjY1ZhbHVlLmNsYXNzTGlzdC50b2dnbGUoJ21hdGNoZWQnLCBtYXRjaGVkKTtcbiAgICBidG5Db21wbGV0ZVN0YWdlLnN0eWxlLmRpc3BsYXkgPSBtYXRjaGVkID8gJ2lubGluZS1mbGV4JyA6ICdub25lJztcblxuICAgIC8vIFRyYWNrIGJlc3QgYWNjdXJhY3kgJiB0b3RhbCBzY29yZVxuICAgIGNvbnN0IHByZXZCZXN0ID0gc2F2ZS5iZXN0QWNjdXJhY2llc1tjdXJyZW50U3RhZ2UuaWRdID8/IDA7XG4gICAgaWYgKGxhc3RBY2N1cmFjeSA+IHByZXZCZXN0KSB7XG4gICAgICBzYXZlLmJlc3RBY2N1cmFjaWVzW2N1cnJlbnRTdGFnZS5pZF0gPSBsYXN0QWNjdXJhY3k7XG4gICAgfVxuICAgIHRvdGFsU2NvcmUgPSBPYmplY3QudmFsdWVzKHNhdmUuYmVzdEFjY3VyYWNpZXMpLnJlZHVjZSgoc3VtLCB2KSA9PiBzdW0gKyB2ICogMTAsIDApO1xuXG4gICAgaWYgKG1hdGNoZWQgJiYgIXN0YWdlQ2xlYXJlZENlbGVicmF0ZWQgJiYgc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHN0YWdlQ2xlYXJlZENlbGVicmF0ZWQgPSB0cnVlO1xuICAgICAgdHJpZ2dlclN0YWdlQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiB0cmlnZ2VyU3RhZ2VDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXNhdmUuY29tcGxldGVkU3RhZ2VzLmluY2x1ZGVzKGN1cnJlbnRTdGFnZS5pZCkpIHtcbiAgICAgIHNhdmUuY29tcGxldGVkU3RhZ2VzLnB1c2goY3VycmVudFN0YWdlLmlkKTtcbiAgICB9XG4gICAgaWYgKGN1cnJlbnRTdGFnZS5pZCA8IFNUQUdFUy5sZW5ndGggJiYgc2F2ZS51bmxvY2tlZFN0YWdlIDwgY3VycmVudFN0YWdlLmlkICsgMSkge1xuICAgICAgc2F2ZS51bmxvY2tlZFN0YWdlID0gY3VycmVudFN0YWdlLmlkICsgMTtcbiAgICB9XG4gICAgc2F2ZVN0YXRlKCdzYXZlX3Nsb3RfMScsIHNhdmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgICByZWZyZXNoU3RhZ2VEcm9wZG93bigpO1xuXG4gICAgY29tcGxldGVUaXRsZS50ZXh0Q29udGVudCA9IGN1cnJlbnRTdGFnZS5kaXNjb3ZlcnlUaXRsZTtcbiAgICBjb21wbGV0ZVN1bW1hcnkudGV4dENvbnRlbnQgPSBjdXJyZW50U3RhZ2UuZGlzY292ZXJ5U3VtbWFyeTtcbiAgICBjb21wbGV0ZVNjaWVuY2UudGV4dENvbnRlbnQgPSBgUmVhbC1Xb3JsZCBBc3Ryb25vbXk6ICR7Y3VycmVudFN0YWdlLnJlYWxXb3JsZE5vdGV9YDtcbiAgICBidG5OZXh0U3RhZ2UudGV4dENvbnRlbnQgPVxuICAgICAgY3VycmVudFN0YWdlLmlkIDwgU1RBR0VTLmxlbmd0aCA/IGBOZXh0OiBTdGFnZSAke2N1cnJlbnRTdGFnZS5pZCArIDF9YCA6ICdSZXBsYXkgZnJvbSBTdGFnZSAxJztcblxuICAgIGNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBwbGF5U2Z4U2FmZSgnY2xlYXInLCB7IHZvbHVtZTogMC43IH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gbG9hZFN0YWdlKHN0YWdlSWQ6IG51bWJlciwgc2hvd1dpemFyZElmVW5zZWVuID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IGZvdW5kID0gU1RBR0VTLmZpbmQoKHMpID0+IHMuaWQgPT09IHN0YWdlSWQpID8/IFNUQUdFU1swXTtcbiAgICBjdXJyZW50U3RhZ2UgPSBmb3VuZDtcbiAgICB0YXJnZXRNYXAgPSBnZW5lcmF0ZVRhcmdldE1hcChmb3VuZC5pZCk7XG4gICAgcGxheWVyTWFwID0gY3JlYXRlRW1wdHlNYXAoZm91bmQuaWQgPT09IDMgPyAwLjEgOiAwLjE0KTtcbiAgICB0YXJnZXRDdXJ2ZSA9IGNvbXB1dGVQaGFzZUN1cnZlKHRhcmdldE1hcCwgZm91bmQuaGFzRWNsaXBzZVNsaWNlcik7XG4gICAgdGFyZ2V0RWNsaXBzZSA9IGNvbXB1dGVFY2xpcHNlU2xpY2VDdXJ2ZSh0YXJnZXRNYXApO1xuXG4gICAgc3RhZ2VUaXRsZS50ZXh0Q29udGVudCA9IGZvdW5kLm5hbWU7XG4gICAgc3RhZ2VDbGVhcmVkQ2VsZWJyYXRlZCA9IGZhbHNlO1xuICAgIGVjbGlwc2Vab29tID0gZmFsc2U7XG4gICAgaGludEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgLy8gVG9vbCB2aXNpYmlsaXR5IHBlciBzdGFnZSBwcm9ncmVzc2lvblxuICAgIHRvb2xDbG91ZC5zdHlsZS5kaXNwbGF5ID0gZm91bmQudW5sb2Nrc0Nsb3VkcyA/ICdpbmxpbmUtZmxleCcgOiAnbm9uZSc7XG4gICAgdG9vbENsZWFyQ2xvdWQuc3R5bGUuZGlzcGxheSA9IGZvdW5kLnVubG9ja3NDbG91ZHMgPyAnaW5saW5lLWZsZXgnIDogJ25vbmUnO1xuICAgIGlmICghZm91bmQudW5sb2Nrc0Nsb3VkcyAmJiAoYWN0aXZlVG9vbCA9PT0gJ2Nsb3VkJyB8fCBhY3RpdmVUb29sID09PSAnY2xlYXJDbG91ZCcpKSB7XG4gICAgICBhY3RpdmVUb29sID0gJ2hlYXQnO1xuICAgIH1cblxuICAgIC8vIEFkYXB0aXZlIE9wdGljcyBiYXIgdmlzaWJpbGl0eVxuICAgIGFvQmFyLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBmb3VuZC5oYXNBZGFwdGl2ZU9wdGljcyk7XG4gICAgaWYgKGZvdW5kLmhhc0FkYXB0aXZlT3B0aWNzKSB7XG4gICAgICBhb0ZyZXEudmFsdWUgPSBmb3VuZC5pZCA9PT0gMyA/ICcxOCcgOiAnNzgnO1xuICAgICAgYW9EYW1wLnZhbHVlID0gZm91bmQuaWQgPT09IDMgPyAnMjInIDogJzI1JztcbiAgICAgIHdhc0FvTG9ja2VkID0gZmFsc2U7XG4gICAgfVxuICAgIHVwZGF0ZUFvU3RhdGUoKTtcblxuICAgIC8vIEVjbGlwc2UgU2xpY2VyIGJ1dHRvbiB2aXNpYmlsaXR5XG4gICAgYnRuRWNsaXBzZVpvb20uc3R5bGUuZGlzcGxheSA9IGZvdW5kLmhhc0VjbGlwc2VTbGljZXIgPyAnaW5saW5lLWZsZXgnIDogJ25vbmUnO1xuICAgIGJ0bkVjbGlwc2Vab29tLmNsYXNzTGlzdC5yZW1vdmUoJ2J0bi1hY3RpdmUnKTtcblxuICAgIHVwZGF0ZVRvb2xCdXR0b25zKCk7XG4gICAgcmVmcmVzaFN0YWdlRHJvcGRvd24oKTtcbiAgICByZWNvbXB1dGVNb2RlbEFuZFNjb3JlKCk7XG5cbiAgICBpZiAoc2hvd1dpemFyZElmVW5zZWVuICYmIHNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzYXZlLnNlZW5XaXphcmRzLmluY2x1ZGVzKGZvdW5kLmlkKSkge1xuICAgICAgb3BlbldpemFyZCgwKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gSW50ZXJhY3RpdmUgUGFpbnRpbmcgb24gV2VhdGhlciBNYXAgQ2FudmFzIC0tLVxuICBsZXQgaXNQYWludGluZyA9IGZhbHNlO1xuICBsZXQgbGFzdFBhaW50U2Z4VGltZSA9IDA7XG5cbiAgZnVuY3Rpb24gYXBwbHlQYWludEF0RXZlbnQoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IG1hcENhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHkgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICBjb25zdCBsYXlvdXQgPSBnZXRNYXBMYXlvdXQocmVjdC53aWR0aCwgcmVjdC5oZWlnaHQpO1xuICAgIGlmIChcbiAgICAgIHggPCBsYXlvdXQubWFwWCB8fFxuICAgICAgeCA+IGxheW91dC5tYXBYICsgbGF5b3V0Lm1hcFcgfHxcbiAgICAgIHkgPCBsYXlvdXQubWFwWSB8fFxuICAgICAgeSA+IGxheW91dC5tYXBZICsgbGF5b3V0Lm1hcEhcbiAgICApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBsb25Ob3JtID0gKHggLSBsYXlvdXQubWFwWCkgLyBsYXlvdXQubWFwVztcbiAgICBjb25zdCBsYXROb3JtID0gKHkgLSBsYXlvdXQubWFwWSkgLyBsYXlvdXQubWFwSDtcbiAgICBwYWludE9uTWFwKHBsYXllck1hcCwgbG9uTm9ybSwgbGF0Tm9ybSwgYWN0aXZlVG9vbCwgYnJ1c2hTaXplLCAwLjIyKTtcbiAgICByZWNvbXB1dGVNb2RlbEFuZFNjb3JlKCk7XG5cbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gbGFzdFBhaW50U2Z4VGltZSA+IDkwKSB7XG4gICAgICBsYXN0UGFpbnRTZnhUaW1lID0gbm93O1xuICAgICAgY29uc3Qgc2Z4S2V5ID0gYWN0aXZlVG9vbCA9PT0gJ2Nsb3VkJyB8fCBhY3RpdmVUb29sID09PSAnY2xlYXJDbG91ZCcgPyAnY2xvdWQnIDogJ2hlYXQnO1xuICAgICAgcGxheVNmeFNhZmUoc2Z4S2V5LCB7IHZvbHVtZTogMC4zNSwgaml0dGVyOiAwLjEyIH0pO1xuICAgIH1cbiAgfVxuXG4gIG1hcENhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgaXNQYWludGluZyA9IHRydWU7XG4gICAgbWFwQ2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICBhcHBseVBhaW50QXRFdmVudChlKTtcbiAgfSk7XG4gIG1hcENhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgaWYgKCFpc1BhaW50aW5nKSByZXR1cm47XG4gICAgYXBwbHlQYWludEF0RXZlbnQoZSk7XG4gIH0pO1xuICBjb25zdCBzdG9wUGFpbnRpbmcgPSAoKSA9PiB7XG4gICAgaXNQYWludGluZyA9IGZhbHNlO1xuICB9O1xuICBtYXBDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgc3RvcFBhaW50aW5nKTtcbiAgbWFwQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBzdG9wUGFpbnRpbmcpO1xuXG4gIC8vIC0tLSBJbnRlcmFjdGl2ZSBQaGFzZSBTY3J1YmJpbmcgb24gT3NjaWxsb3Njb3BlIC0tLVxuICBsZXQgaXNTY3J1YmJpbmdTY29wZSA9IGZhbHNlO1xuICBmdW5jdGlvbiBzY3J1YlBoYXNlQXRFdmVudChlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gc2NvcGVDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgcGFkTCA9IDM4O1xuICAgIGNvbnN0IHBhZFIgPSAxNDtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDIwLCByZWN0LndpZHRoIC0gcGFkTCAtIHBhZFIpO1xuICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoZS5jbGllbnRYIC0gcmVjdC5sZWZ0IC0gcGFkTCkgLyBwbG90VykpO1xuICAgIGlmIChlY2xpcHNlWm9vbSkge1xuICAgICAgcGhhc2UgPSAwLjQ0NSArIG5vcm0gKiAoMC41NTUgLSAwLjQ0NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBoYXNlID0gbm9ybTtcbiAgICB9XG4gIH1cbiAgc2NvcGVDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICAgIGlzU2NydWJiaW5nU2NvcGUgPSB0cnVlO1xuICAgIG9yYml0UGxheWluZyA9IGZhbHNlO1xuICAgIGJ0blBsYXlQYXVzZS50ZXh0Q29udGVudCA9ICdQbGF5JztcbiAgICBzY29wZUNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgc2NydWJQaGFzZUF0RXZlbnQoZSk7XG4gIH0pO1xuICBzY29wZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgaWYgKCFpc1NjcnViYmluZ1Njb3BlKSByZXR1cm47XG4gICAgc2NydWJQaGFzZUF0RXZlbnQoZSk7XG4gIH0pO1xuICBzY29wZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgaXNTY3J1YmJpbmdTY29wZSA9IGZhbHNlO1xuICB9KTtcblxuICAvLyAtLS0gVUkgRXZlbnQgTGlzdGVuZXJzIC0tLVxuICBidG5TdGFydEdhbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgcGxheVNmeFNhZmUoJ2NsaWNrJyk7XG4gICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBsb2FkU3RhZ2Uoc2F2ZS51bmxvY2tlZFN0YWdlID4gMSA/IDEgOiAxLCB0cnVlKTtcbiAgfSk7XG5cbiAgLy8gQWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIG92ZXJsYXkgdG8gc3RhcnQgcXVpY2tseVxuICB0aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgIGlmIChlLnRhcmdldCA9PT0gdGl0bGVPdmVybGF5KSB7XG4gICAgICBidG5TdGFydEdhbWUuY2xpY2soKTtcbiAgICB9XG4gIH0pO1xuXG4gIGJ0blBsYXlQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICBwbGF5U2Z4U2FmZSgnY2xpY2snKTtcbiAgICBvcmJpdFBsYXlpbmcgPSAhb3JiaXRQbGF5aW5nO1xuICAgIGJ0blBsYXlQYXVzZS50ZXh0Q29udGVudCA9IG9yYml0UGxheWluZyA/ICdQYXVzZScgOiAnUGxheSc7XG4gIH0pO1xuXG4gIHN0YWdlU2VsZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHtcbiAgICBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICBwbGF5U2Z4U2FmZSgnY2xpY2snKTtcbiAgICBjb25zdCBpZCA9IE51bWJlcihzdGFnZVNlbGVjdC52YWx1ZSk7XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkpIHtcbiAgICAgIGxvYWRTdGFnZShpZCwgdHJ1ZSk7XG4gICAgfVxuICB9KTtcblxuICBidG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICAgIHBsYXlTZnhTYWZlKCdwb3B1cCcsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIHJlY29tcHV0ZU1vZGVsQW5kU2NvcmUoKTtcbiAgICBoaW50VGV4dC50ZXh0Q29udGVudCA9IGxhc3RIaW50O1xuICAgIGhpbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICB9KTtcblxuICBidG5DbG9zZUhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgcGxheVNmeFNhZmUoJ2NsaWNrJyk7XG4gICAgaGludEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gIH0pO1xuXG4gIGJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICAgIHBsYXlTZnhTYWZlKCdjbGljaycpO1xuICAgIG9wZW5HbG9zc2FyeSgpO1xuICB9KTtcblxuICBidG5DbG9zZUdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHBsYXlTZnhTYWZlKCdjbGljaycpO1xuICAgIGNsb3NlR2xvc3NhcnkoKTtcbiAgfSk7XG5cbiAgYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgb3BlbldpemFyZCgwKTtcbiAgfSk7XG5cbiAgY29uc3QgdXBkYXRlTXV0ZUxhYmVsID0gKCkgPT4ge1xuICAgIGJ0bk11dGUudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnQXVkaW86IE9GRicgOiAnQXVkaW86IE9OJztcbiAgfTtcbiAgdXBkYXRlTXV0ZUxhYmVsKCk7XG5cbiAgYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgaWYgKCFhdWRpby5pc011dGVkKCkgJiYgIWJnbVN0YXJ0ZWQpIHtcbiAgICAgIGJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzgsIGZhZGVNczogNTAwIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgYnRuRWNsaXBzZVpvb20uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgcGxheVNmeFNhZmUoJ2NsaWNrJyk7XG4gICAgZWNsaXBzZVpvb20gPSAhZWNsaXBzZVpvb207XG4gICAgYnRuRWNsaXBzZVpvb20uY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLWFjdGl2ZScsIGVjbGlwc2Vab29tKTtcbiAgICBidG5FY2xpcHNlWm9vbS50ZXh0Q29udGVudCA9IGVjbGlwc2Vab29tID8gJ0Z1bGwgT3JiaXQnIDogJ0VjbGlwc2UgU2xpY2VyJztcbiAgICBpZiAoZWNsaXBzZVpvb20gJiYgKHBoYXNlIDwgMC40NDUgfHwgcGhhc2UgPiAwLjU1NSkpIHtcbiAgICAgIHBoYXNlID0gMC40NzU7XG4gICAgfVxuICB9KTtcblxuICAvLyBCcnVzaCB0b29sIGJ1dHRvbnNcbiAgW3Rvb2xIZWF0LCB0b29sQ29vbCwgdG9vbENsb3VkLCB0b29sQ2xlYXJDbG91ZF0uZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICBwbGF5U2Z4U2FmZSgnY2xpY2snKTtcbiAgICAgIGFjdGl2ZVRvb2wgPSBidG4uZGF0YXNldC50b29sIGFzIEJydXNoVG9vbDtcbiAgICAgIHVwZGF0ZVRvb2xCdXR0b25zKCk7XG4gICAgfSk7XG4gIH0pO1xuXG4gIC8vIEJydXNoIHNpemUgYnV0dG9uc1xuICBbJ3NpemVTJywgJ3NpemVNJywgJ3NpemVMJ10uZm9yRWFjaCgoaWQpID0+IHtcbiAgICBjb25zdCBidG4gPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PihpZCk7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICBwbGF5U2Z4U2FmZSgnY2xpY2snKTtcbiAgICAgIGJydXNoU2l6ZSA9IE51bWJlcihidG4uZGF0YXNldC5zaXplKSB8fCAyO1xuICAgICAgdXBkYXRlVG9vbEJ1dHRvbnMoKTtcbiAgICB9KTtcbiAgfSk7XG5cbiAgYnRuUmVzZXRNYXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgcGxheVNmeFNhZmUoJ2NsaWNrJyk7XG4gICAgcGxheWVyTWFwID0gY3JlYXRlRW1wdHlNYXAoY3VycmVudFN0YWdlLmlkID09PSAzID8gMC4xIDogMC4xNCk7XG4gICAgc3RhZ2VDbGVhcmVkQ2VsZWJyYXRlZCA9IGZhbHNlO1xuICAgIHJlY29tcHV0ZU1vZGVsQW5kU2NvcmUoKTtcbiAgfSk7XG5cbiAgYnRuQ29tcGxldGVTdGFnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICB0cmlnZ2VyU3RhZ2VDb21wbGV0ZSgpO1xuICB9KTtcblxuICAvLyBBZGFwdGl2ZSBPcHRpY3Mgc2xpZGVyc1xuICBjb25zdCBvbkFvQ2hhbmdlID0gKCkgPT4ge1xuICAgIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICAgIHVwZGF0ZUFvU3RhdGUoKTtcbiAgICByZWNvbXB1dGVNb2RlbEFuZFNjb3JlKCk7XG4gIH07XG4gIGFvRnJlcS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIG9uQW9DaGFuZ2UpO1xuICBhb0RhbXAuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvbkFvQ2hhbmdlKTtcblxuICAvLyBXaXphcmQgbmF2aWdhdGlvblxuICBidG5XaXphcmRQcmV2LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHBsYXlTZnhTYWZlKCdjbGljaycpO1xuICAgIGlmICh3aXphcmRTdGVwSWR4ID4gMCkge1xuICAgICAgd2l6YXJkU3RlcElkeC0tO1xuICAgICAgcmVuZGVyV2l6YXJkU3RlcCgpO1xuICAgIH1cbiAgfSk7XG4gIGJ0bldpemFyZE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgcGxheVNmeFNhZmUoJ2NsaWNrJyk7XG4gICAgaWYgKHdpemFyZFN0ZXBJZHggPCBjdXJyZW50U3RhZ2Uud2l6YXJkU3RlcHMubGVuZ3RoIC0gMSkge1xuICAgICAgd2l6YXJkU3RlcElkeCsrO1xuICAgICAgcmVuZGVyV2l6YXJkU3RlcCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjbG9zZVdpemFyZCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gU3RhZ2UgQ29tcGxldGUgYnV0dG9uc1xuICBidG5LZWVwRXhwbG9yaW5nLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHBsYXlTZnhTYWZlKCdjbGljaycpO1xuICAgIGNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfSk7XG4gIGJ0bk5leHRTdGFnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBwbGF5U2Z4U2FmZSgnY2xpY2snKTtcbiAgICBjb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgY29uc3QgbmV4dElkID0gY3VycmVudFN0YWdlLmlkIDwgU1RBR0VTLmxlbmd0aCA/IGN1cnJlbnRTdGFnZS5pZCArIDEgOiAxO1xuICAgIGxvYWRTdGFnZShuZXh0SWQsIHRydWUpO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBidG5TdGFydEdhbWUuY2xpY2soKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgaWYgKGdsb3NzYXJ5T3BlbikgY2xvc2VHbG9zc2FyeSgpO1xuICAgICAgZWxzZSBpZiAod2l6YXJkT3BlbikgY2xvc2VXaXphcmQoKTtcbiAgICAgIGVsc2UgY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycgfHwgd2l6YXJkT3BlbiB8fCBnbG9zc2FyeU9wZW4pIHJldHVybjtcblxuICAgIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBidG5QbGF5UGF1c2UuY2xpY2soKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHRvb2xIZWF0LmNsaWNrKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICB0b29sQ29vbC5jbGljaygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJyAmJiBjdXJyZW50U3RhZ2UudW5sb2Nrc0Nsb3Vkcykge1xuICAgICAgdG9vbENsb3VkLmNsaWNrKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzQnICYmIGN1cnJlbnRTdGFnZS51bmxvY2tzQ2xvdWRzKSB7XG4gICAgICB0b29sQ2xlYXJDbG91ZC5jbGljaygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2gnKSB7XG4gICAgICBidG5IaW50LmNsaWNrKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZycpIHtcbiAgICAgIGJ0bkdsb3NzYXJ5LmNsaWNrKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIGJ0bk11dGUuY2xpY2soKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEF1dG8tc2F2ZSBsaWZlY3ljbGVcbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBzYXZlX3Nsb3RfMTogc2F2ZSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcblxuICAvLyAtLS0gU2ltdWxhdGlvbiBTdGVwICYgUmVuZGVyIExvb3AgLS0tXG4gIGZ1bmN0aW9uIHN0ZXBTaW0oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRpbWVTZWMgKz0gZHQ7XG4gICAgaWYgKG9yYml0UGxheWluZyAmJiAhaXNTY3J1YmJpbmdTY29wZSkge1xuICAgICAgY29uc3Qgc3BlZWQgPSBlY2xpcHNlWm9vbSA/IDAuMDE4IDogMC4wNjU7XG4gICAgICBwaGFzZSA9IChwaGFzZSArIGR0ICogc3BlZWQpICUgMTtcbiAgICAgIGlmIChlY2xpcHNlWm9vbSAmJiAocGhhc2UgPCAwLjQ0NSB8fCBwaGFzZSA+IDAuNTU1KSkge1xuICAgICAgICBwaGFzZSA9IDAuNDQ1O1xuICAgICAgfVxuICAgIH1cbiAgICBwaGFzZVJlYWRvdXQudGV4dENvbnRlbnQgPSBgUEhBU0UgJHtwaGFzZS50b0ZpeGVkKDIpfWA7XG4gIH1cblxuICBmdW5jdGlvbiByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgY29uc3QgZGlzcGxheWVkT2JzZXJ2ZWQgPSBhcHBseUFkYXB0aXZlT3B0aWNzTm9pc2UodGFyZ2V0Q3VydmUsIGFvSml0dGVyLCB0aW1lU2VjKTtcbiAgICBjb25zdCBkaXNwbGF5ZWRPYnNFY2xpcHNlID0gYXBwbHlBZGFwdGl2ZU9wdGljc05vaXNlKHRhcmdldEVjbGlwc2UsIGFvSml0dGVyLCB0aW1lU2VjKTtcblxuICAgIHJlbmRlck9yYml0YWxDYW52YXMob3JiaXRhbENhbnZhcywge1xuICAgICAgcGhhc2UsXG4gICAgICB0aW1lOiB0aW1lU2VjLFxuICAgICAgc3RhZ2U6IGN1cnJlbnRTdGFnZSxcbiAgICAgIHBsYXllck1hcCxcbiAgICAgIHRhcmdldE1hcCxcbiAgICAgIGFvSml0dGVyLFxuICAgIH0pO1xuXG4gICAgcmVuZGVyT3NjaWxsb3Njb3BlQ2FudmFzKHNjb3BlQ2FudmFzLCB7XG4gICAgICBwaGFzZSxcbiAgICAgIG9ic2VydmVkQ3VydmU6IGRpc3BsYXllZE9ic2VydmVkLFxuICAgICAgbW9kZWxDdXJ2ZSxcbiAgICAgIG9ic2VydmVkRWNsaXBzZTogZGlzcGxheWVkT2JzRWNsaXBzZSxcbiAgICAgIG1vZGVsRWNsaXBzZSxcbiAgICAgIGVjbGlwc2Vab29tLFxuICAgICAgYW9KaXR0ZXIsXG4gICAgICBoYXNBZGFwdGl2ZU9wdGljczogY3VycmVudFN0YWdlLmhhc0FkYXB0aXZlT3B0aWNzLFxuICAgIH0pO1xuXG4gICAgcmVuZGVyTWFwQ2FudmFzKG1hcENhbnZhcywge1xuICAgICAgbWFwOiBwbGF5ZXJNYXAsXG4gICAgICBwaGFzZSxcbiAgICAgIHRpbWU6IHRpbWVTZWMsXG4gICAgICBzdGFnZTogY3VycmVudFN0YWdlLFxuICAgICAgZWNsaXBzZVpvb20sXG4gICAgfSk7XG4gIH1cblxuICAvLyBJbml0aWFsIGxvYWQgc28gYW5pbWF0ZWQgYmFja2dyb3VuZCB3b3JsZCBpcyBsaXZlIGJlaGluZCB0aXRsZSBzY3JlZW5cbiAgbG9hZFN0YWdlKDEsIGZhbHNlKTtcblxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGZ1bmN0aW9uIGZyYW1lKHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsICh0cyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gdHM7XG4gICAgc3RlcFNpbShkdCk7XG4gICAgcmVuZGVyQWxsKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfVxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW4sXG4gICAgICAgIHN0YWdlSWQ6IGN1cnJlbnRTdGFnZS5pZCxcbiAgICAgICAgc2NvcmU6IHRvdGFsU2NvcmUsXG4gICAgICAgIGFjY3VyYWN5OiBsYXN0QWNjdXJhY3ksXG4gICAgICAgIHBoYXNlOiBOdW1iZXIocGhhc2UudG9GaXhlZCgzKSksXG4gICAgICAgIGFvSml0dGVyOiBOdW1iZXIoYW9KaXR0ZXIudG9GaXhlZCgzKSksXG4gICAgICAgIGFvTG9ja2VkLFxuICAgICAgICBlY2xpcHNlWm9vbSxcbiAgICAgICAgY29tcGxldGVkU3RhZ2VzOiBbLi4uc2F2ZS5jb21wbGV0ZWRTdGFnZXNdLFxuICAgICAgICB3aXphcmRPcGVuLFxuICAgICAgICBnbG9zc2FyeU9wZW4sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc3RlcFNpbShkdCk7XG4gICAgICB9XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgb3JiaXRQbGF5aW5nID0gZmFsc2U7XG4gICAgICBidG5QbGF5UGF1c2UudGV4dENvbnRlbnQgPSAnUGxheSc7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBvcmJpdFBsYXlpbmcgPSB0cnVlO1xuICAgICAgYnRuUGxheVBhdXNlLnRleHRDb250ZW50ID0gJ1BhdXNlJztcbiAgICB9LFxuICAgIHNldFN0YWdlKHN0YWdlSWQ6IG51bWJlcikge1xuICAgICAgaWYgKHN0YWdlSWQgPiBzYXZlLnVubG9ja2VkU3RhZ2UpIHtcbiAgICAgICAgc2F2ZS51bmxvY2tlZFN0YWdlID0gTWF0aC5taW4oU1RBR0VTLmxlbmd0aCwgc3RhZ2VJZCk7XG4gICAgICB9XG4gICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBsb2FkU3RhZ2Uoc3RhZ2VJZCwgZmFsc2UpO1xuICAgICAgcmVuZGVyQWxsKCk7XG4gICAgfSxcbiAgICBhcHBseVRhcmdldE1hcCgpIHtcbiAgICAgIHBsYXllck1hcCA9IGNsb25lTWFwKHRhcmdldE1hcCk7XG4gICAgICBpZiAoY3VycmVudFN0YWdlLmhhc0FkYXB0aXZlT3B0aWNzKSB7XG4gICAgICAgIGFvRnJlcS52YWx1ZSA9IFN0cmluZyhjdXJyZW50U3RhZ2UuYW9UYXJnZXRGcmVxKTtcbiAgICAgICAgYW9EYW1wLnZhbHVlID0gU3RyaW5nKGN1cnJlbnRTdGFnZS5hb1RhcmdldERhbXApO1xuICAgICAgICB1cGRhdGVBb1N0YXRlKCk7XG4gICAgICB9XG4gICAgICByZWNvbXB1dGVNb2RlbEFuZFNjb3JlKCk7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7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
