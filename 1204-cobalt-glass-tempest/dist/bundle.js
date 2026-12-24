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

  // src/renderer.ts
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  var PlanetRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 400;
    dpr = 1;
    stars = [];
    // Cached geometry for direct planet tap/drag interaction
    cx = 320;
    cy = 200;
    radius = 140;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for planet-canvas");
      this.ctx = ctx;
      let seed = 4242;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967295;
      };
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: rand(),
          y: rand(),
          r: 0.6 + rand() * 1.4,
          a: 0.25 + rand() * 0.7
        });
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.round(rect.width);
      this.height = Math.round(rect.height);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.cx = this.width * 0.52;
      this.cy = this.height * 0.52;
      this.radius = Math.max(54, Math.min(this.width * 0.34, this.height * 0.4));
    }
    screenXToLongitude(clientX) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const substellarX = this.cx - this.radius * 0.38;
      const eastEdgeX = this.cx + this.radius * 0.82;
      const norm = (x - substellarX) / (eastEdgeX - substellarX);
      return Math.round(clamp(norm * 60, 0, 60));
    }
    longitudeToX(deg) {
      const substellarX = this.cx - this.radius * 0.38;
      const eastEdgeX = this.cx + this.radius * 0.82;
      return substellarX + clamp(deg, 0, 60) / 60 * (eastEdgeX - substellarX);
    }
    render(sim) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = this.cx;
      const cy = this.cy;
      const r = this.radius;
      const t = sim.elapsed;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#030816";
      ctx.fillRect(0, 0, w, h);
      for (const st of this.stars) {
        const tw = 0.72 + 0.28 * Math.sin(t * 2.1 + st.x * 20);
        ctx.fillStyle = `rgba(175, 220, 255, ${(st.a * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const starGlow = ctx.createRadialGradient(0, cy, r * 0.1, 0, cy, Math.max(w * 0.45, r * 2.2));
      starGlow.addColorStop(0, "rgba(255, 190, 95, 0.34)");
      starGlow.addColorStop(0.35, "rgba(255, 120, 40, 0.12)");
      starGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = starGlow;
      ctx.fillRect(0, 0, w, h);
      const scatterBoost = sim.activeTab === "silicate" ? sim.getCobaltScatterPct() / 100 : 0.72;
      const haloGrad = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * (1.24 + scatterBoost * 0.16));
      haloGrad.addColorStop(0, `rgba(68, 178, 255, ${(0.42 + scatterBoost * 0.25).toFixed(3)})`);
      haloGrad.addColorStop(0.5, `rgba(22, 95, 235, ${(0.22 + scatterBoost * 0.14).toFixed(3)})`);
      haloGrad.addColorStop(1, "rgba(6, 20, 60, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const baseGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.25, r * 0.12, cx, cy, r * 1.15);
      baseGrad.addColorStop(0, "#2a80ff");
      baseGrad.addColorStop(0.45, "#1246b5");
      baseGrad.addColorStop(0.82, "#092266");
      baseGrad.addColorStop(1, "#040e30");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      const bandCount = 9;
      for (let i = 0; i < bandCount; i++) {
        const latNorm = (i + 0.5) / bandCount * 2 - 1;
        const bandY = cy + latNorm * r * 0.92;
        const bandH = r * 0.22 * (1 - Math.abs(latNorm) * 0.35);
        const speed = (1.15 - Math.abs(latNorm) * 0.55) * (sim.surge.active ? 1.55 : 1);
        ctx.beginPath();
        for (let px = -r - 8; px <= r + 8; px += 10) {
          const wave = Math.sin(px * 0.032 - t * 2.2 * speed + i * 1.7) * (4 + (1 - Math.abs(latNorm)) * 5) + Math.cos(px * 0.018 - t * 1.3 * speed + i) * 3;
          const y = bandY + wave;
          if (px === -r - 8) ctx.moveTo(cx + px, y);
          else ctx.lineTo(cx + px, y);
        }
        ctx.lineWidth = bandH;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(72, 184, 255, ${(0.14 + scatterBoost * 0.1).toFixed(3)})` : "rgba(10, 32, 98, 0.32)";
        ctx.stroke();
      }
      const targetLon = sim.screen === "playing" ? sim.getEffectiveTargetLongitude() : 34;
      const hotspotX = this.longitudeToX(targetLon);
      const hotspotR = r * (sim.surge.active ? 0.62 : 0.48);
      const heatGrad = ctx.createRadialGradient(hotspotX, cy, hotspotR * 0.08, hotspotX, cy, hotspotR);
      heatGrad.addColorStop(0, sim.surge.active ? "rgba(255, 250, 220, 0.92)" : "rgba(255, 236, 175, 0.78)");
      heatGrad.addColorStop(0.28, "rgba(255, 148, 36, 0.64)");
      heatGrad.addColorStop(0.62, "rgba(235, 52, 24, 0.34)");
      heatGrad.addColorStop(1, "rgba(180, 20, 20, 0)");
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = heatGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.globalCompositeOperation = "lighter";
      for (const s of sim.streaks) {
        const sx = cx + s.x * r;
        const sy = cy + s.y * r;
        const slen = s.len * r;
        const nearHotspot = Math.max(0, 1 - Math.hypot(sx - hotspotX, sy - cy) / (r * 0.65));
        const g = ctx.createLinearGradient(sx, sy, sx + slen, sy);
        if (nearHotspot > 0.35 || s.warmth > 0.65) {
          g.addColorStop(0, "rgba(255, 150, 40, 0)");
          g.addColorStop(0.7, `rgba(255, 188, 92, ${(s.alpha * 0.75).toFixed(3)})`);
          g.addColorStop(1, `rgba(255, 246, 215, ${(s.alpha * 0.95).toFixed(3)})`);
        } else {
          g.addColorStop(0, "rgba(90, 200, 255, 0)");
          g.addColorStop(0.75, `rgba(130, 224, 255, ${(s.alpha * 0.65).toFixed(3)})`);
          g.addColorStop(1, `rgba(225, 248, 255, ${(s.alpha * 0.9).toFixed(3)})`);
        }
        ctx.strokeStyle = g;
        ctx.lineWidth = nearHotspot > 0.35 ? 2.1 : 1.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + slen, sy + Math.sin(t * 4 + s.y * 8) * 1.2);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      const shadeGrad = ctx.createRadialGradient(cx - r * 0.32, cy, r * 0.45, cx, cy, r * 1.05);
      shadeGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      shadeGrad.addColorStop(0.72, "rgba(2, 8, 28, 0.22)");
      shadeGrad.addColorStop(1, "rgba(2, 6, 20, 0.72)");
      ctx.fillStyle = shadeGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.strokeStyle = "rgba(110, 195, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.stroke();
      for (const f of [-0.42, 0.42]) {
        ctx.beginPath();
        ctx.moveTo(cx - r, cy + r * f);
        ctx.lineTo(cx + r, cy + r * f);
        ctx.stroke();
      }
      const substellarX = this.longitudeToX(0);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(115, 225, 255, 0.68)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(substellarX, cy - r);
      ctx.lineTo(substellarX, cy + r);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "rgba(255, 210, 120, 0.55)";
      ctx.lineWidth = 1.6;
      const chevPhase = t * 48 % 28;
      for (let x = substellarX + chevPhase; x < hotspotX - 8; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x - 5, cy - 5);
        ctx.lineTo(x + 2, cy);
        ctx.lineTo(x - 5, cy + 5);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = sim.surge.active ? "rgba(255, 130, 60, 0.85)" : "rgba(105, 205, 255, 0.68)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (const p of sim.pulseWaves) {
        const prog = p.age / p.maxAge;
        const waveR = r * (0.2 + prog * 1.25);
        const alpha = (1 - prog) * 0.85;
        ctx.strokeStyle = `rgba(255, 110, 42, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 3.5 * (1 - prog * 0.6);
        ctx.beginPath();
        ctx.arc(hotspotX, cy, waveR, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (sim.screen === "playing") {
        ctx.font = "700 11px ChakraPetch, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#8ce0ff";
        ctx.fillText("0\xB0 SUBSTAR", substellarX, cy - r - 8);
        const reticleX = this.longitudeToX(sim.playerLongitude);
        const lockedClose = Math.abs(sim.playerLongitude - targetLon) <= 4;
        const retColor = lockedClose ? "#38e59d" : "#58d5ff";
        ctx.strokeStyle = retColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(reticleX, cy, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(reticleX - 24, cy);
        ctx.lineTo(reticleX - 11, cy);
        ctx.moveTo(reticleX + 11, cy);
        ctx.lineTo(reticleX + 24, cy);
        ctx.moveTo(reticleX, cy - 24);
        ctx.lineTo(reticleX, cy - 11);
        ctx.moveTo(reticleX, cy + 11);
        ctx.lineTo(reticleX, cy + 24);
        ctx.stroke();
        ctx.font = "400 11px SpaceMono, monospace";
        ctx.fillStyle = retColor;
        ctx.fillText(`+${sim.playerLongitude}\xB0E`, reticleX, cy + 36);
        if (sim.activeTab === "silicate") {
          const altNorm = (sim.playerAltitudeKm - 15) / 100;
          const ringR = r + 6 + altNorm * 22;
          ctx.save();
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = "#6fe2ff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, -Math.PI * 0.35, Math.PI * 0.35);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }
  };
  var PhaseCurveRenderer = class {
    canvas;
    ctx;
    width = 400;
    height = 110;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for phase-canvas");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.round(rect.width);
      this.height = Math.round(rect.height);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    phaseFlux(phase, shiftDeg, amp) {
      const peakPhase = 0.5 - shiftDeg / 360;
      const cosVal = Math.cos((phase - peakPhase) * Math.PI * 2);
      return 0.24 + (0.5 + 0.5 * cosVal) * amp;
    }
    render(sim) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const padL = 34;
      const padR = 12;
      const padT = 10;
      const padB = 22;
      const gw = Math.max(20, w - padL - padR);
      const gh = Math.max(20, h - padT - padB);
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#050d22";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(90, 175, 255, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const x = padL + gw * i / 4;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + gh);
        ctx.stroke();
      }
      for (let j = 0; j <= 2; j++) {
        const y = padT + gh * j / 2;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + gw, y);
        ctx.stroke();
      }
      const midX = padL + gw * 0.5;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(140, 210, 255, 0.4)";
      ctx.beginPath();
      ctx.moveTo(midX, padT);
      ctx.lineTo(midX, padT + gh);
      ctx.stroke();
      ctx.restore();
      const drawCurve = (shiftDeg, amp, color, dashed, lineW) => {
        ctx.save();
        if (dashed) ctx.setLineDash([4, 4]);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineW;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const ph = i / 80;
          const flux = this.phaseFlux(ph, shiftDeg, amp);
          const x = padL + ph * gw;
          const y = padT + gh * (1 - clamp(flux, 0, 1));
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };
      drawCurve(0, 0.62, "rgba(130, 185, 235, 0.42)", true, 1.3);
      const obsLon = sim.getEffectiveTargetLongitude();
      const obsAmp = 0.42 + (sim.getEffectiveTargetWindKmh() - 4e3) / 6500 * 0.3;
      drawCurve(obsLon, obsAmp, sim.surge.active ? "#ff4f2e" : "#ff9c2a", false, 2.5);
      const plAmp = 0.42 + (sim.playerWindKmh - 4e3) / 6500 * 0.3;
      drawCurve(sim.playerLongitude, plAmp, "#49e0ff", false, 2);
      ctx.font = "400 10px SpaceMono, monospace";
      ctx.fillStyle = "#9bc0e8";
      ctx.textAlign = "center";
      ctx.fillText("0.0", padL, h - 6);
      ctx.fillText("0.5 (Substar)", midX, h - 6);
      ctx.fillText("1.0", padL + gw, h - 6);
      ctx.textAlign = "left";
      ctx.fillStyle = "#ff9c2a";
      ctx.fillText("\u25A0 Observed", padL + 4, padT + 11);
      ctx.fillStyle = "#49e0ff";
      ctx.fillText("\u25A0 Your Model", padL + 84, padT + 11);
      ctx.restore();
    }
  };
  var SpectrometerRenderer = class {
    canvas;
    ctx;
    width = 320;
    height = 115;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for spec-canvas");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.round(rect.width);
      this.height = Math.round(rect.height);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    evalSpectrum(xNorm, bands) {
      const p0 = bands[0] / 100 * Math.exp(-Math.pow((xNorm - 0.22) / 0.13, 2));
      const p1 = bands[1] / 100 * Math.exp(-Math.pow((xNorm - 0.52) / 0.14, 2));
      const p2 = bands[2] / 100 * Math.exp(-Math.pow((xNorm - 0.82) / 0.15, 2));
      return clamp(0.12 + (p0 + p1 + p2) * 0.82, 0.08, 0.98);
    }
    render(sim) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const padL = 10;
      const padR = 10;
      const padT = 18;
      const padB = 18;
      const gw = Math.max(20, w - padL - padR);
      const gh = Math.max(20, h - padT - padB);
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#040b1d";
      ctx.fillRect(0, 0, w, h);
      const centers = [
        { pos: 0.22, label: "2.4\xB5m" },
        { pos: 0.52, label: "4.5\xB5m" },
        { pos: 0.82, label: "8.0\xB5m" }
      ];
      ctx.font = "400 10px SpaceMono, monospace";
      ctx.textAlign = "center";
      for (const c of centers) {
        const cx = padL + c.pos * gw;
        ctx.strokeStyle = "rgba(100, 185, 255, 0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, padT);
        ctx.lineTo(cx, padT + gh);
        ctx.stroke();
        ctx.fillStyle = "#8db4db";
        ctx.fillText(c.label, cx, h - 4);
      }
      const targetBands = sim.getEffectiveTargetSpec();
      ctx.beginPath();
      ctx.moveTo(padL, padT + gh);
      for (let i = 0; i <= 70; i++) {
        const xn = i / 70;
        const val = this.evalSpectrum(xn, targetBands);
        const x = padL + xn * gw;
        const y = padT + gh * (1 - val);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(padL + gw, padT + gh);
      ctx.closePath();
      const fillG = ctx.createLinearGradient(0, padT, 0, padT + gh);
      fillG.addColorStop(0, sim.surge.active ? "rgba(255, 72, 36, 0.45)" : "rgba(255, 162, 42, 0.38)");
      fillG.addColorStop(1, "rgba(255, 90, 20, 0.04)");
      ctx.fillStyle = fillG;
      ctx.fill();
      ctx.strokeStyle = sim.surge.active ? "#ff5733" : "#ffa233";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const xn = i / 70;
        const val = this.evalSpectrum(xn, targetBands);
        const x = padL + xn * gw;
        const y = padT + gh * (1 - val);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "#4be3ff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const xn = i / 70;
        const val = this.evalSpectrum(xn, sim.playerSpec);
        const x = padL + xn * gw;
        const y = padT + gh * (1 - val);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/data.ts
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to HD 189733b",
      body: 'From a distance, this exoplanet looks like a calm, deep-cobalt marble like Earth. In reality, it is a "Hot Jupiter" gas giant orbiting scorchingly close to its star\u2014with temperatures over 1,000\xB0C and winds whipping sideways at 8,700 km/h (seven times the speed of sound)!',
      callout: "Your Mission: Act as an exoplanet meteorologist. Decode infrared heat maps, track molten silicate glass clouds, and keep your sensors calibrated during sudden Thermal Surges."
    },
    {
      title: "Reading the Phase-Curve Heat Map",
      body: "HD 189733b is tidally locked, so one side always faces its star (the 0\xB0 Substellar Point). Normally, the hottest spot would sit right at 0\xB0. Instead, fierce supersonic winds blow the hottest gas eastward (+20\xB0 to +45\xB0E), shifting the infrared brightness peak earlier in the Phase Curve graph.",
      callout: 'Try It: Drag directly on the glowing cobalt planet (or move the sliders) to line up your cyan reticle with the orange thermal hotspot, then press "Lock Jet Telemetry".'
    },
    {
      title: "Instruments & Thermal Surges",
      body: "As your shift progresses, you will unlock the Silicate Layer scanner (to see why glass rain makes the planet cobalt blue) and the Thermal Spectrometer (to measure infrared heat peaks).",
      callout: "Watch Out: Sudden Thermal Surges send red-gold shockwaves across the planet and shove the hotspot eastward. Recalibrate quickly before Sensor Integrity drops!"
    }
  ];
  var STAGES = [
    {
      index: 0,
      name: "Baseline Scan",
      unlockedTabs: ["phase"],
      lesson: {
        badge: "SHIFT 1 \xB7 PHASE-CURVE MAPPER",
        title: "How Supersonic Winds Shift a Planet\u2019s Hotspot",
        body: 'A "phase curve" tracks how bright a planet glows in infrared heat as it orbits its star. Because HD 189733b has an 8,700 km/h equatorial jet stream, the hottest glowing patch is pushed east of the point directly facing the star.',
        analogy: "Real-World Connection: Think of holding a marshmallow near a campfire while spinning it fast\u2014the hottest scorch mark shifts away from the flame in the direction of motion."
      },
      tasks: [
        {
          id: "s1_t1",
          tab: "phase",
          prompt: "Lock the eastward Hotspot Shift and supersonic Jet Speed",
          targetLongitude: 28,
          targetWindKmh: 7800,
          targetAltitudeKm: 62,
          targetSpec: [48, 76, 62],
          baseTempC: 1020
        },
        {
          id: "s1_t2",
          tab: "phase",
          prompt: "Jet stream accelerating! Track the new Mach 7 hotspot shift",
          targetLongitude: 36,
          targetWindKmh: 8700,
          targetAltitudeKm: 64,
          targetSpec: [52, 82, 68],
          baseTempC: 1085
        }
      ]
    },
    {
      index: 1,
      name: "Silicate Glass Rain",
      unlockedTabs: ["phase", "silicate"],
      lesson: {
        badge: "SHIFT 2 \xB7 SILICATE CONDENSATION",
        title: "Why HD 189733b Looks Cobalt Blue",
        body: "Earth looks blue because of oceans and nitrogen air. HD 189733b has no oceans\u2014at 1,000\xB0C, tiny grains of silicate mineral (the same stuff in sand and glass) vaporize, rise, and cool into microscopic molten glass droplets that scatter deep cobalt-blue starlight.",
        analogy: "Real-World Connection: Just like water vapor condenses into rain clouds at a specific altitude on Earth, silicate rock vapor condenses into sideways-blowing glass rain in HD 189733b\u2019s upper clouds."
      },
      tasks: [
        {
          id: "s2_t1",
          tab: "silicate",
          prompt: "Match the Silicate Condensation Altitude for peak cobalt scattering",
          targetLongitude: 34,
          targetWindKmh: 8500,
          targetAltitudeKm: 68,
          targetSpec: [55, 80, 64],
          baseTempC: 1065
        },
        {
          id: "s2_t2",
          tab: "silicate",
          prompt: "Upper clouds warming\u2014find the higher silicate glass deck",
          targetLongitude: 38,
          targetWindKmh: 8900,
          targetAltitudeKm: 82,
          targetSpec: [58, 86, 70],
          baseTempC: 1110
        }
      ]
    },
    {
      index: 2,
      name: "Thermal Spectrometer",
      unlockedTabs: ["phase", "silicate", "spectrometer"],
      lesson: {
        badge: "SHIFT 3 \xB7 THERMAL SPECTROMETER",
        title: "Reading Infrared Fingerprints of Molten Glass",
        body: "A Thermal Spectrometer splits invisible infrared heat light into separate wavelength bands (measured in micrometers, \xB5m). Each gas and cloud layer\u2014water vapor, silicate glass, and deep thermal friction\u2014leaves a unique peak on the graph.",
        analogy: "Real-World Connection: Space telescopes like Hubble, Spitzer, and JWST use spectrometers to figure out what distant alien atmospheres are made of without ever flying there."
      },
      tasks: [
        {
          id: "s3_t1",
          tab: "spectrometer",
          prompt: "Tune all 3 infrared bands to match the 1,140\xB0C silicate signature",
          targetLongitude: 37,
          targetWindKmh: 8800,
          targetAltitudeKm: 74,
          targetSpec: [42, 84, 60],
          baseTempC: 1140
        },
        {
          id: "s3_t2",
          tab: "spectrometer",
          prompt: "Atmospheric friction rising! Calibrate the high-heat IR profile",
          targetLongitude: 41,
          targetWindKmh: 9200,
          targetAltitudeKm: 78,
          targetSpec: [66, 90, 78],
          baseTempC: 1210
        }
      ]
    },
    {
      index: 3,
      name: "Thermal Surge Crisis",
      unlockedTabs: ["phase", "silicate", "spectrometer"],
      lesson: {
        badge: "SHIFT 4 \xB7 THERMAL SURGE CRISIS",
        title: "Surviving Supersonic Hotspot Shifts",
        body: "Sudden energy bursts in the equatorial jet stream trigger Thermal Surges: glowing heat pulses ripple across the planet, shoving the hotspot further east and spiking infrared temperatures above 1,250\xB0C.",
        analogy: "Mission Alert: When a Thermal Surge hits, watch the red alert banner and rapidly recalibrate the active instrument before Sensor Integrity drops to zero!"
      },
      tasks: [
        {
          id: "s4_t1",
          tab: "phase",
          prompt: "Stabilize the surging equatorial jet and shifted hotspot!",
          targetLongitude: 42,
          targetWindKmh: 9400,
          targetAltitudeKm: 76,
          targetSpec: [60, 88, 74],
          baseTempC: 1245,
          allowSurge: true
        },
        {
          id: "s4_t2",
          tab: "spectrometer",
          prompt: "Final Crisis Scan: Calibrate the Spectrometer during peak surge!",
          targetLongitude: 46,
          targetWindKmh: 9800,
          targetAltitudeKm: 84,
          targetSpec: [74, 92, 82],
          baseTempC: 1310,
          allowSurge: true
        }
      ]
    }
  ];
  var GLOSSARY_ENTRIES = [
    {
      term: "Hot Jupiter",
      definition: "A giant gas planet similar in size to Jupiter that orbits extremely close to its host star\u2014completing an entire year in just a few Earth days and heating up to over 1,000\xB0C."
    },
    {
      term: "Substellar Point (0\xB0)",
      definition: "The spot on a planet where its star shines directly overhead. Because HD 189733b is tidally locked, the same substellar face always points toward its star."
    },
    {
      term: "Phase Curve",
      definition: "A graph showing how a planet\u2019s total infrared brightness rises and falls as it orbits its star. Astronomers use phase curves to map heat across planets too far away to photograph directly."
    },
    {
      term: "Hotspot Shift",
      definition: "When powerful eastward winds carry the hottest patch of atmosphere away from the 0\xB0 substellar point\u2014causing the infrared phase curve to peak earlier than expected."
    },
    {
      term: "Supersonic Equatorial Jet (8,700 km/h)",
      definition: "A planet-circling river of scorching wind along the equator moving at roughly Mach 7 (seven times the speed of sound on Earth), fast enough to circle Earth in under 5 hours."
    },
    {
      term: "Silicate Condensation",
      definition: "At around 1,000\xB0C, rocky silicate minerals (like enstatite, the building block of glass) turn from gas into tiny liquid/solid droplets\u2014creating sideways molten-glass rain."
    },
    {
      term: "Cobalt Light Scattering",
      definition: "Microscopic silicate glass particles in the upper haze scatter short blue wavelengths of starlight (Rayleigh scattering), giving HD 189733b its iconic deep cobalt-blue color."
    },
    {
      term: "Thermal Spectrometer",
      definition: "A scientific instrument that measures how much infrared heat light is emitted at different wavelengths (in micrometers, \xB5m), revealing atmospheric temperature, friction, and chemical makeup."
    },
    {
      term: "Thermal Surge",
      definition: "A sudden wave of superheated gas racing through the equatorial jet stream, rapidly shifting the hotspot longitude and spiking infrared radiation across the planet."
    }
  ];

  // src/simulation.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    completedExpeditions: 0,
    bestSurgesStabilized: 0
  };
  function clamp2(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  var MeteorologySim = class {
    screen = "title";
    paused = false;
    tutorialOpen = false;
    lessonOpen = false;
    guideOpen = false;
    score = 0;
    integrity = 100;
    stageIndex = 0;
    taskIndex = 0;
    activeTab = "phase";
    surgesStabilized = 0;
    wonExpedition = false;
    highScore = 0;
    completedExpeditions = 0;
    bestSurgesStabilized = 0;
    // Player-controlled instrument settings
    playerLongitude = 12;
    playerWindKmh = 6200;
    playerAltitudeKm = 36;
    playerSpec = [30, 45, 35];
    // Visual / time state
    elapsed = 0;
    streaks = [];
    pulseWaves = [];
    surgeCooldown = 3;
    surge = {
      active: false,
      timeRemaining: 0,
      maxDuration: 16,
      shiftDeltaDeg: 0,
      windBoostKmh: 0,
      specShift: [0, 0, 0],
      pulseAge: 0
    };
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.initStreaks();
    }
    initStreaks() {
      this.streaks = [];
      let seed = 189733;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967295;
      };
      for (let i = 0; i < 68; i++) {
        const lat = (rand() - 0.5) * 1.48;
        const equatorialWeight = Math.max(0, 1 - Math.abs(lat) * 1.25);
        this.streaks.push({
          x: rand() * 2 - 1,
          y: lat,
          len: 0.08 + rand() * 0.16 + equatorialWeight * 0.1,
          speed: 0.55 + rand() * 0.65 + equatorialWeight * 0.85,
          alpha: 0.25 + rand() * 0.55,
          warmth: equatorialWeight * rand()
        });
      }
    }
    hydrateSave(saved) {
      if (!saved || typeof saved !== "object") return;
      this.highScore = Number.isFinite(saved.highScore) ? Math.max(0, saved.highScore) : 0;
      this.completedExpeditions = Number.isFinite(saved.completedExpeditions) ? Math.max(0, saved.completedExpeditions) : 0;
      this.bestSurgesStabilized = Number.isFinite(saved.bestSurgesStabilized) ? Math.max(0, saved.bestSurgesStabilized) : 0;
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.score),
        completedExpeditions: this.completedExpeditions,
        bestSurgesStabilized: Math.max(this.bestSurgesStabilized, this.surgesStabilized)
      };
    }
    getCurrentStage() {
      return STAGES[clamp2(this.stageIndex, 0, STAGES.length - 1)];
    }
    getCurrentTask() {
      const stage = this.getCurrentStage();
      return stage.tasks[clamp2(this.taskIndex, 0, stage.tasks.length - 1)];
    }
    isModalBlocking() {
      return this.guideOpen;
    }
    startNewExpedition(showTutorial) {
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.integrity = 100;
      this.stageIndex = 0;
      this.taskIndex = 0;
      this.surgesStabilized = 0;
      this.wonExpedition = false;
      this.activeTab = "phase";
      this.resetSurge();
      this.pulseWaves = [];
      this.resetPlayerForTask(this.getCurrentTask());
      this.guideOpen = false;
      if (showTutorial) {
        this.tutorialOpen = true;
        this.lessonOpen = false;
      } else {
        this.tutorialOpen = false;
        this.lessonOpen = false;
      }
    }
    resetPlayerForTask(task) {
      this.activeTab = task.tab;
      this.playerLongitude = clamp2(task.targetLongitude - 18, 4, 54);
      this.playerWindKmh = clamp2(task.targetWindKmh - 1800, 4400, 9800);
      this.playerAltitudeKm = clamp2(task.targetAltitudeKm - 26, 20, 105);
      this.playerSpec = [
        clamp2(task.targetSpec[0] - 24, 15, 85),
        clamp2(task.targetSpec[1] - 32, 15, 85),
        clamp2(task.targetSpec[2] - 22, 15, 85)
      ];
      this.surgeCooldown = task.allowSurge ? 2.6 : 999;
    }
    resetSurge() {
      this.surge.active = false;
      this.surge.timeRemaining = 0;
      this.surge.shiftDeltaDeg = 0;
      this.surge.windBoostKmh = 0;
      this.surge.specShift = [0, 0, 0];
      this.surge.pulseAge = 0;
    }
    triggerThermalSurge() {
      if (this.screen !== "playing" || this.surge.active) return;
      this.surge.active = true;
      this.surge.maxDuration = 16;
      this.surge.timeRemaining = 16;
      this.surge.shiftDeltaDeg = 9;
      this.surge.windBoostKmh = 500;
      this.surge.specShift = [8, 6, 10];
      this.surge.pulseAge = 0;
      this.pulseWaves.push({ age: 0, maxAge: 2.2 });
      this.callbacks.onSurgeStart?.();
    }
    // Effective target values (including any active Thermal Surge shift)
    getEffectiveTargetLongitude() {
      const t = this.getCurrentTask();
      return clamp2(t.targetLongitude + (this.surge.active ? this.surge.shiftDeltaDeg : 0), 0, 60);
    }
    getEffectiveTargetWindKmh() {
      const t = this.getCurrentTask();
      return clamp2(t.targetWindKmh + (this.surge.active ? this.surge.windBoostKmh : 0), 4e3, 10500);
    }
    getEffectiveTargetAltitudeKm() {
      return this.getCurrentTask().targetAltitudeKm;
    }
    getEffectiveTargetSpec() {
      const base = this.getCurrentTask().targetSpec;
      if (!this.surge.active) return [base[0], base[1], base[2]];
      return [
        clamp2(base[0] + this.surge.specShift[0], 10, 98),
        clamp2(base[1] + this.surge.specShift[1], 10, 98),
        clamp2(base[2] + this.surge.specShift[2], 10, 98)
      ];
    }
    getEffectiveTempC() {
      const base = this.getCurrentTask().baseTempC;
      return base + (this.surge.active ? 115 : 0);
    }
    // Instrument Match Computations (0..100%)
    getPhaseMatchPct() {
      const lonDiff = Math.abs(this.playerLongitude - this.getEffectiveTargetLongitude());
      const windDiff = Math.abs(this.playerWindKmh - this.getEffectiveTargetWindKmh());
      const lonScore = clamp2(1 - lonDiff / 22, 0, 1);
      const windScore = clamp2(1 - windDiff / 2200, 0, 1);
      return Math.round((lonScore * 0.58 + windScore * 0.42) * 100);
    }
    getSilicateLayerTempC() {
      const normAlt = (this.playerAltitudeKm - 15) / 100;
      return Math.round(1340 - normAlt * 620);
    }
    getCobaltScatterPct() {
      const altDiff = Math.abs(this.playerAltitudeKm - this.getEffectiveTargetAltitudeKm());
      const scatter = Math.exp(-(altDiff * altDiff) / (2 * 16 * 16));
      return Math.round(clamp2(scatter * 100, 5, 100));
    }
    getSilicateMatchPct() {
      const altDiff = Math.abs(this.playerAltitudeKm - this.getEffectiveTargetAltitudeKm());
      return Math.round(clamp2(1 - altDiff / 32, 0, 1) * 100);
    }
    getSpectrometerMatchPct() {
      const target = this.getEffectiveTargetSpec();
      const d0 = Math.abs(this.playerSpec[0] - target[0]);
      const d1 = Math.abs(this.playerSpec[1] - target[1]);
      const d2 = Math.abs(this.playerSpec[2] - target[2]);
      const avgErr = (d0 + d1 + d2) / 3;
      return Math.round(clamp2(1 - avgErr / 36, 0, 1) * 100);
    }
    attemptLock(tab) {
      if (this.screen !== "playing") {
        return { ok: false, matchPct: 0, message: "Start an expedition first." };
      }
      const task = this.getCurrentTask();
      if (tab !== task.tab) {
        return {
          ok: false,
          matchPct: 0,
          message: `Switch to the ${task.tab === "phase" ? "Jet Map" : task.tab === "silicate" ? "Silicate" : "Spectrometer"} tab for this scan.`
        };
      }
      let matchPct = 0;
      let threshold = 86;
      if (tab === "phase") {
        matchPct = this.getPhaseMatchPct();
        threshold = 86;
      } else if (tab === "silicate") {
        matchPct = this.getSilicateMatchPct();
        threshold = 88;
      } else {
        matchPct = this.getSpectrometerMatchPct();
        threshold = 87;
      }
      if (matchPct < threshold) {
        this.integrity = clamp2(this.integrity - 4, 0, 100);
        if (this.integrity <= 0) {
          this.finishExpedition(false);
        }
        return {
          ok: false,
          matchPct,
          message: `Alignment ${matchPct}% \u2014 tune closer to ${threshold}%+ before locking!`
        };
      }
      const wasSurge = this.surge.active;
      const basePoints = 250 + Math.round((matchPct - threshold) * 12);
      const surgeBonus = wasSurge ? 350 : 0;
      const totalPoints = basePoints + surgeBonus;
      this.score += totalPoints;
      this.highScore = Math.max(this.highScore, this.score);
      this.integrity = clamp2(this.integrity + (wasSurge ? 18 : 8), 0, 100);
      if (wasSurge) {
        this.surgesStabilized += 1;
        this.bestSurgesStabilized = Math.max(this.bestSurgesStabilized, this.surgesStabilized);
        this.resetSurge();
        this.callbacks.onSurgeStabilized?.();
      }
      this.callbacks.onTaskLocked?.(totalPoints, wasSurge);
      this.advanceTask();
      return {
        ok: true,
        matchPct,
        message: wasSurge ? `Surge Stabilized! +${totalPoints} Science Score` : `Telemetry Locked (${matchPct}%)! +${totalPoints} Score`
      };
    }
    advanceTask() {
      const stage = this.getCurrentStage();
      if (this.taskIndex + 1 < stage.tasks.length) {
        this.taskIndex += 1;
        this.resetPlayerForTask(this.getCurrentTask());
        return;
      }
      if (this.stageIndex + 1 < STAGES.length) {
        this.stageIndex += 1;
        this.taskIndex = 0;
        const nextStage = this.getCurrentStage();
        this.resetPlayerForTask(this.getCurrentTask());
        this.lessonOpen = true;
        this.callbacks.onStageChange?.(nextStage);
        return;
      }
      this.finishExpedition(true);
    }
    finishExpedition(won) {
      this.screen = "gameover";
      this.wonExpedition = won;
      this.resetSurge();
      if (won) {
        this.completedExpeditions += 1;
        this.score += Math.round(this.integrity * 5);
      }
      this.highScore = Math.max(this.highScore, this.score);
      this.callbacks.onGameOver?.(won);
    }
    step(dt) {
      if (this.paused) return;
      const safeDt = clamp2(dt, 0, 0.1);
      this.elapsed += safeDt;
      const windFactor = this.screen === "playing" ? this.getEffectiveTargetWindKmh() / 8700 : 1;
      for (const s of this.streaks) {
        s.x += s.speed * windFactor * 0.62 * safeDt;
        if (s.x > 1.2) {
          s.x = -1.2 - s.len;
        }
      }
      for (let i = this.pulseWaves.length - 1; i >= 0; i--) {
        this.pulseWaves[i].age += safeDt;
        if (this.pulseWaves[i].age >= this.pulseWaves[i].maxAge) {
          this.pulseWaves.splice(i, 1);
        }
      }
      if (this.screen !== "playing" || this.isModalBlocking()) {
        return;
      }
      if (this.surge.active) {
        this.surge.timeRemaining -= safeDt;
        this.surge.pulseAge += safeDt;
        if (this.surge.pulseAge >= 1.35) {
          this.surge.pulseAge = 0;
          this.pulseWaves.push({ age: 0, maxAge: 2 });
        }
        this.integrity = clamp2(this.integrity - safeDt * 1.15, 0, 100);
        if (this.surge.timeRemaining <= 0) {
          this.integrity = clamp2(this.integrity - 24, 0, 100);
          this.resetSurge();
          this.surgeCooldown = 4.5;
          this.callbacks.onSurgeMissed?.();
        }
        if (this.integrity <= 0) {
          this.finishExpedition(false);
        }
      } else if (this.getCurrentTask().allowSurge) {
        this.surgeCooldown -= safeDt;
        if (this.surgeCooldown <= 0) {
          this.triggerThermalSurge();
        }
      }
    }
  };

  // src/ui.ts
  var ConsoleUI = class {
    sim;
    cb;
    tutorialStepIdx = 0;
    feedbackTimeout = null;
    // Cached DOM references
    topHud = document.getElementById("top-hud");
    stageBadge = document.getElementById("hud-stage-badge");
    stageName = document.getElementById("hud-stage-name");
    taskText = document.getElementById("hud-task-text");
    scoreEl = document.getElementById("hud-score");
    integrityFill = document.getElementById("hud-integrity-fill");
    integrityText = document.getElementById("hud-integrity-text");
    muteIcon = document.getElementById("mute-icon");
    surgeBanner = document.getElementById("surge-banner");
    surgeTimer = document.getElementById("surge-timer");
    surgeDesc = document.getElementById("surge-desc");
    planetReadout = document.getElementById("planet-readout");
    planetTelemetry = document.getElementById("planet-telemetry");
    planetHint = document.getElementById("planet-hint");
    phaseDock = document.getElementById("phase-dock");
    phaseStatus = document.getElementById("phase-status");
    instrumentDock = document.getElementById("instrument-dock");
    tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
    tabPanels = {
      phase: document.getElementById("tab-phase"),
      silicate: document.getElementById("tab-silicate"),
      spectrometer: document.getElementById("tab-spectrometer")
    };
    // Sliders & readouts
    sliderLon = document.getElementById("slider-longitude");
    valLon = document.getElementById("val-longitude");
    sliderWind = document.getElementById("slider-wind");
    valWind = document.getElementById("val-wind");
    valPhaseMatch = document.getElementById("val-phase-match");
    barPhaseMatch = document.getElementById("bar-phase-match");
    btnLockPhase = document.getElementById("btn-lock-phase");
    sliderAlt = document.getElementById("slider-altitude");
    valAlt = document.getElementById("val-altitude");
    valLayerTemp = document.getElementById("val-layer-temp");
    valScatter = document.getElementById("val-scatter");
    valSilicateMatch = document.getElementById("val-silicate-match");
    barSilicateMatch = document.getElementById("bar-silicate-match");
    btnLockSilicate = document.getElementById("btn-lock-silicate");
    sliderIr1 = document.getElementById("slider-ir1");
    sliderIr2 = document.getElementById("slider-ir2");
    sliderIr3 = document.getElementById("slider-ir3");
    valIr1 = document.getElementById("val-ir1");
    valIr2 = document.getElementById("val-ir2");
    valIr3 = document.getElementById("val-ir3");
    valSpecTemp = document.getElementById("val-spec-temp");
    valSpecMatch = document.getElementById("val-spec-match");
    barSpecMatch = document.getElementById("bar-spec-match");
    btnLockSpec = document.getElementById("btn-lock-spec");
    feedbackEl = document.getElementById("console-feedback");
    // Overlays & Non-occluding Edu Dock
    titleOverlay = document.getElementById("title-overlay");
    titleHighscore = document.getElementById("title-highscore");
    eduDock = document.getElementById("edu-dock");
    eduBadge = document.getElementById("edu-badge");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    btnEduPrev = document.getElementById("btn-edu-prev");
    btnEduNext = document.getElementById("btn-edu-next");
    btnEduDismiss = document.getElementById("btn-edu-dismiss");
    guideOverlay = document.getElementById("guide-overlay");
    guideList = document.getElementById("guide-list");
    gameoverOverlay = document.getElementById("gameover-overlay");
    summaryBadge = document.getElementById("summary-badge");
    summaryTitle = document.getElementById("summary-title");
    summaryBody = document.getElementById("summary-body");
    summaryScore = document.getElementById("summary-score");
    summaryBest = document.getElementById("summary-best");
    summarySurges = document.getElementById("summary-surges");
    summaryFacts = document.getElementById("summary-facts");
    constructor(sim, cb) {
      this.sim = sim;
      this.cb = cb;
      this.populateGlossary();
      this.bindEvents();
    }
    populateGlossary() {
      this.guideList.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const card = document.createElement("div");
        card.className = "guide-item";
        const term = document.createElement("div");
        term.className = "guide-term";
        term.textContent = entry.term;
        const def = document.createElement("div");
        def.className = "guide-def";
        def.textContent = entry.definition;
        card.append(term, def);
        this.guideList.append(card);
      }
    }
    bindEvents() {
      document.getElementById("btn-start").addEventListener("click", () => {
        this.cb.onPlaySfx("click");
        this.cb.onStartClicked();
      });
      document.getElementById("btn-restart").addEventListener("click", () => {
        this.cb.onPlaySfx("click");
        this.cb.onRestartClicked();
      });
      const openGuide = () => {
        this.cb.onPlaySfx("click");
        this.sim.guideOpen = true;
        this.guideOverlay.classList.remove("hidden");
      };
      const closeGuide = () => {
        this.cb.onPlaySfx("click");
        this.sim.guideOpen = false;
        this.guideOverlay.classList.add("hidden");
      };
      document.getElementById("btn-guide").addEventListener("click", openGuide);
      document.getElementById("btn-title-guide").addEventListener("click", openGuide);
      document.getElementById("btn-summary-guide").addEventListener("click", openGuide);
      document.getElementById("btn-guide-close").addEventListener("click", closeGuide);
      document.getElementById("btn-mute").addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMuteIcon(muted);
      });
      this.btnEduDismiss.addEventListener("click", () => {
        this.cb.onPlaySfx("click");
        this.hideEduDock();
      });
      this.btnEduPrev.addEventListener("click", () => {
        this.cb.onPlaySfx("click");
        if (this.sim.tutorialOpen && this.tutorialStepIdx > 0) {
          this.tutorialStepIdx--;
          this.renderTutorialStep();
        }
      });
      this.btnEduNext.addEventListener("click", () => {
        this.cb.onPlaySfx("click");
        if (this.sim.tutorialOpen) {
          if (this.tutorialStepIdx + 1 < TUTORIAL_STEPS.length) {
            this.tutorialStepIdx++;
            this.renderTutorialStep();
          } else {
            this.sim.tutorialOpen = false;
            this.showLesson(this.sim.getCurrentStage().lesson);
          }
        } else {
          this.hideEduDock();
        }
      });
      for (const btn of this.tabBtns) {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tab;
          if (!this.sim.getCurrentStage().unlockedTabs.includes(tab)) {
            this.cb.onPlaySfx("error");
            this.showFeedback("Complete the current shift to unlock this instrument.", "err");
            return;
          }
          this.cb.onPlaySfx("click");
          this.sim.activeTab = tab;
          this.cb.onTabSwitched(tab);
          this.syncAll();
        });
      }
      this.sliderLon.addEventListener("input", () => {
        this.sim.playerLongitude = Number(this.sliderLon.value);
        this.cb.onPlaySfx("scan");
        this.syncAll();
      });
      this.sliderWind.addEventListener("input", () => {
        this.sim.playerWindKmh = Number(this.sliderWind.value);
        this.cb.onPlaySfx("scan");
        this.syncAll();
      });
      this.sliderAlt.addEventListener("input", () => {
        this.sim.playerAltitudeKm = Number(this.sliderAlt.value);
        this.cb.onPlaySfx("scan");
        this.syncAll();
      });
      const onSpecInput = () => {
        this.sim.playerSpec = [
          Number(this.sliderIr1.value),
          Number(this.sliderIr2.value),
          Number(this.sliderIr3.value)
        ];
        this.cb.onPlaySfx("scan");
        this.syncAll();
      };
      this.sliderIr1.addEventListener("input", onSpecInput);
      this.sliderIr2.addEventListener("input", onSpecInput);
      this.sliderIr3.addEventListener("input", onSpecInput);
      const handleLock = (tab) => {
        const res = this.sim.attemptLock(tab);
        this.showFeedback(res.message, res.ok ? "ok" : "err");
        this.cb.onPlaySfx(res.ok ? "lock" : "error");
        this.syncAll();
      };
      this.btnLockPhase.addEventListener("click", () => handleLock("phase"));
      this.btnLockSilicate.addEventListener("click", () => handleLock("silicate"));
      this.btnLockSpec.addEventListener("click", () => handleLock("spectrometer"));
    }
    setMuteIcon(muted) {
      this.muteIcon.textContent = muted ? "\u2715" : "\u266A";
    }
    openTutorial() {
      this.tutorialStepIdx = 0;
      this.sim.tutorialOpen = true;
      this.sim.lessonOpen = false;
      this.renderTutorialStep();
      this.eduDock.classList.remove("hidden");
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStepIdx];
      this.eduBadge.textContent = `TUTORIAL ${this.tutorialStepIdx + 1}/${TUTORIAL_STEPS.length}`;
      this.eduTitle.textContent = step.title;
      this.eduBody.textContent = step.callout;
      this.btnEduPrev.classList.toggle("hidden", this.tutorialStepIdx === 0);
      this.btnEduNext.textContent = this.tutorialStepIdx + 1 < TUTORIAL_STEPS.length ? "Next" : "Got It";
      this.btnEduDismiss.classList.remove("hidden");
    }
    showLesson(lesson) {
      this.sim.tutorialOpen = false;
      this.sim.lessonOpen = true;
      this.eduBadge.textContent = lesson.badge;
      this.eduTitle.textContent = lesson.title;
      this.eduBody.textContent = lesson.analogy;
      this.btnEduPrev.classList.add("hidden");
      this.btnEduNext.textContent = "Got It";
      this.btnEduDismiss.classList.add("hidden");
      this.eduDock.classList.remove("hidden");
    }
    hideEduDock() {
      this.sim.tutorialOpen = false;
      this.sim.lessonOpen = false;
      this.eduDock.classList.add("hidden");
      window.dispatchEvent(new Event("resize"));
    }
    showGameOver(won) {
      this.summaryBadge.textContent = won ? "EXPEDITION COMPLETE" : "SENSORS OVERLOADED";
      this.summaryTitle.textContent = won ? "HD 189733b Weather Report Logged!" : "Thermal Surge Overwhelmed Sensors";
      this.summaryBody.textContent = won ? "Outstanding meteorology work! You decoded the shifted infrared phase curve, pinpointed the cobalt silicate-glass rain deck, and calibrated the Thermal Spectrometer through supersonic surges." : "The scorching 1,250\xB0C thermal surges drained your Sensor Integrity. Review the Field Guide and launch a fresh orbital scan!";
      this.summaryScore.textContent = String(this.sim.score);
      this.summaryBest.textContent = String(this.sim.highScore);
      this.summarySurges.textContent = String(this.sim.surgesStabilized);
      this.summaryFacts.textContent = "Key Discovery: HD 189733b\u2019s deep cobalt-blue hue is scattered by tiny molten silicate glass droplets racing sideways at ~8,700 km/h (Mach 7), pushing its hottest infrared spot far east of the substellar point.";
      this.gameoverOverlay.classList.remove("hidden");
    }
    showFeedback(msg, tone = "info") {
      this.feedbackEl.textContent = msg;
      this.feedbackEl.className = `console-feedback ${tone === "info" ? "" : tone}`;
      if (this.feedbackTimeout !== null) {
        window.clearTimeout(this.feedbackTimeout);
      }
      this.feedbackTimeout = window.setTimeout(() => {
        this.feedbackEl.textContent = "";
      }, 3400);
    }
    syncAll() {
      const isPlaying = this.sim.screen === "playing";
      const isTitle = this.sim.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.titleHighscore.textContent = `Best Score: ${this.sim.highScore}`;
      this.topHud.classList.toggle("hidden", isTitle);
      this.planetReadout.classList.toggle("hidden", !isPlaying);
      this.planetHint.classList.toggle("hidden", !isPlaying || this.sim.activeTab !== "phase");
      this.phaseDock.classList.toggle("hidden", isTitle);
      this.instrumentDock.classList.toggle("hidden", isTitle);
      if (this.sim.screen !== "gameover") {
        this.gameoverOverlay.classList.add("hidden");
      }
      if (!isPlaying) {
        this.surgeBanner.classList.add("hidden");
        this.eduDock.classList.add("hidden");
        return;
      }
      const stage = this.sim.getCurrentStage();
      const task = this.sim.getCurrentTask();
      this.stageBadge.textContent = `SHIFT ${stage.index + 1}/${STAGES.length}`;
      this.stageName.textContent = stage.name;
      this.taskText.textContent = task.prompt;
      this.scoreEl.textContent = String(this.sim.score);
      const integ = Math.round(this.sim.integrity);
      this.integrityFill.style.width = `${integ}%`;
      this.integrityFill.classList.toggle("warn", integ < 35);
      this.integrityText.textContent = `${integ}%`;
      this.surgeBanner.classList.toggle("hidden", !this.sim.surge.active);
      if (this.sim.surge.active) {
        this.surgeTimer.textContent = `${Math.max(0, this.sim.surge.timeRemaining).toFixed(1)}s`;
        this.surgeDesc.textContent = task.tab === "phase" ? "Hotspot pushed further east! Re-aim reticle & Lock Telemetry!" : "Infrared spike detected! Recalibrate the Thermal Spectrometer!";
      }
      const effWind = this.sim.getEffectiveTargetWindKmh();
      const mach = (effWind / 1235).toFixed(1);
      const effTemp = this.sim.getEffectiveTempC();
      this.planetTelemetry.textContent = `JET: ${effWind.toLocaleString()} km/h (Mach ${mach}) \xB7 ${effTemp.toLocaleString()}\xB0C`;
      this.phaseStatus.textContent = `YOUR MODEL: +${this.sim.playerLongitude}\xB0E`;
      for (const btn of this.tabBtns) {
        const tab = btn.dataset.tab;
        const unlocked = stage.unlockedTabs.includes(tab);
        btn.classList.toggle("locked", !unlocked);
        btn.classList.toggle("active", this.sim.activeTab === tab);
        btn.classList.toggle("attention", unlocked && task.tab === tab && this.sim.activeTab !== tab);
        btn.setAttribute("aria-selected", String(this.sim.activeTab === tab));
      }
      for (const key of Object.keys(this.tabPanels)) {
        this.tabPanels[key].classList.toggle("active", this.sim.activeTab === key);
      }
      this.sliderLon.value = String(this.sim.playerLongitude);
      this.valLon.textContent = `+${this.sim.playerLongitude}\xB0E`;
      this.sliderWind.value = String(this.sim.playerWindKmh);
      const plMach = (this.sim.playerWindKmh / 1235).toFixed(1);
      this.valWind.textContent = `${this.sim.playerWindKmh.toLocaleString()} km/h \xB7 Mach ${plMach}`;
      const phaseMatch = this.sim.getPhaseMatchPct();
      this.valPhaseMatch.textContent = `${phaseMatch}%`;
      this.barPhaseMatch.style.width = `${phaseMatch}%`;
      this.btnLockPhase.classList.toggle("ready", phaseMatch >= 86 && task.tab === "phase");
      this.sliderAlt.value = String(this.sim.playerAltitudeKm);
      this.valAlt.textContent = `${this.sim.playerAltitudeKm} km`;
      this.valLayerTemp.textContent = `${this.sim.getSilicateLayerTempC().toLocaleString()}\xB0C`;
      this.valScatter.textContent = `${this.sim.getCobaltScatterPct()}%`;
      const silMatch = this.sim.getSilicateMatchPct();
      this.valSilicateMatch.textContent = `${silMatch}%`;
      this.barSilicateMatch.style.width = `${silMatch}%`;
      this.btnLockSilicate.classList.toggle("ready", silMatch >= 88 && task.tab === "silicate");
      this.sliderIr1.value = String(this.sim.playerSpec[0]);
      this.sliderIr2.value = String(this.sim.playerSpec[1]);
      this.sliderIr3.value = String(this.sim.playerSpec[2]);
      this.valIr1.textContent = `${this.sim.playerSpec[0]}%`;
      this.valIr2.textContent = `${this.sim.playerSpec[1]}%`;
      this.valIr3.textContent = `${this.sim.playerSpec[2]}%`;
      this.valSpecTemp.textContent = `${effTemp.toLocaleString()}\xB0C`;
      const specMatch = this.sim.getSpectrometerMatchPct();
      this.valSpecMatch.textContent = `${specMatch}%`;
      this.barSpecMatch.style.width = `${specMatch}%`;
      this.btnLockSpec.classList.toggle("ready", specMatch >= 87 && task.tab === "spectrometer");
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
    }
    const audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: "cgt_muted",
      defaultSfxMinGapMs: 55
    });
    let audioLoaded = false;
    let audioStarted = false;
    const loadAudioPromise = audio.load({
      bgm: "assets/audio/bgm_orbital.mp3",
      click: "assets/audio/sfx_click.wav",
      scan: "assets/audio/sfx_scan.wav",
      lock: "assets/audio/sfx_lock.wav",
      surge: "assets/audio/sfx_surge.wav",
      clear: "assets/audio/sfx_clear.wav",
      error: "assets/audio/sfx_error.wav"
    }).then(() => {
      audioLoaded = true;
    }).catch(() => {
    });
    const unlockAndStartBgm = () => {
      audio.unlock();
      if (!audioStarted) {
        audioStarted = true;
        const startMusic = () => {
          if (!audio.isMuted()) {
            audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
          }
        };
        if (audioLoaded) startMusic();
        else loadAudioPromise.then(startMusic);
      }
    };
    window.addEventListener("pointerdown", unlockAndStartBgm, { once: true });
    window.addEventListener("keydown", unlockAndStartBgm, { once: true });
    const planetCanvas = document.getElementById("planet-canvas");
    const phaseCanvas = document.getElementById("phase-canvas");
    const specCanvas = document.getElementById("spec-canvas");
    const planetRenderer = new PlanetRenderer(planetCanvas);
    const phaseRenderer = new PhaseCurveRenderer(phaseCanvas);
    const specRenderer = new SpectrometerRenderer(specCanvas);
    let ui;
    const sim = new MeteorologySim({
      onStageChange: (stage) => {
        audio.playSfx("clear", { volume: 0.75 });
        ui.showLesson(stage.lesson);
        saveState("cobalt_progress", sim.buildSaveSnapshot()).catch(() => {
        });
        resizeAll();
      },
      onSurgeStart: () => {
        audio.playSfx("surge", { volume: 0.8 });
        ui.showFeedback("THERMAL SURGE! Supersonic hotspot shifted \u2014 recalibrate!", "err");
        navigator.vibrate?.(25);
      },
      onSurgeStabilized: () => {
        audio.playSfx("clear", { volume: 0.7 });
        navigator.vibrate?.(15);
      },
      onSurgeMissed: () => {
        audio.playSfx("error", { volume: 0.75 });
        ui.showFeedback("Thermal Surge hit! Sensor Integrity damaged.", "err");
      },
      onTaskLocked: () => {
        saveState("cobalt_progress", sim.buildSaveSnapshot()).catch(() => {
        });
      },
      onGameOver: (won) => {
        audio.playSfx(won ? "clear" : "error", { volume: 0.85 });
        ui.showGameOver(won);
        saveState("cobalt_progress", sim.buildSaveSnapshot()).catch(() => {
        });
      }
    });
    ui = new ConsoleUI(sim, {
      onStartClicked: () => {
        unlockAndStartBgm();
        sim.startNewExpedition(true);
        ui.openTutorial();
        ui.syncAll();
        resizeAll();
      },
      onRestartClicked: () => {
        unlockAndStartBgm();
        sim.startNewExpedition(false);
        ui.showLesson(sim.getCurrentStage().lesson);
        ui.syncAll();
        resizeAll();
      },
      onToggleMute: () => {
        unlockAndStartBgm();
        const muted = audio.toggleMute();
        if (!muted && audioLoaded) {
          audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 250 });
        }
        return muted;
      },
      onPlaySfx: (name) => {
        if (audioLoaded && !audio.isMuted()) {
          audio.playSfx(name, { volume: name === "scan" ? 0.22 : 0.6, jitter: name === "scan" ? 0.08 : 0.02 });
        }
      },
      onTabSwitched: () => {
        requestAnimationFrame(() => resizeAll());
      }
    });
    ui.setMuteIcon(audio.isMuted());
    try {
      const saved = await loadState("cobalt_progress", DEFAULT_SAVE);
      sim.hydrateSave(saved);
    } catch {
    }
    registerAutoSave(() => ({ cobalt_progress: sim.buildSaveSnapshot() }), {
      intervalMs: 12e3
    });
    let draggingPlanet = false;
    const applyPlanetAim = (clientX) => {
      if (sim.screen !== "playing" || sim.isModalBlocking()) return;
      const lon = planetRenderer.screenXToLongitude(clientX);
      if (lon !== null && lon !== sim.playerLongitude) {
        sim.playerLongitude = lon;
        if (audioLoaded && !audio.isMuted()) {
          audio.playSfx("scan", { volume: 0.18, jitter: 0.06, minGapMs: 75 });
        }
        ui.syncAll();
      }
    };
    planetCanvas.addEventListener("pointerdown", (e) => {
      unlockAndStartBgm();
      if (sim.screen !== "playing" || sim.isModalBlocking()) return;
      draggingPlanet = true;
      planetCanvas.setPointerCapture?.(e.pointerId);
      applyPlanetAim(e.clientX);
    });
    planetCanvas.addEventListener("pointermove", (e) => {
      if (!draggingPlanet) return;
      applyPlanetAim(e.clientX);
    });
    const endDrag = () => {
      draggingPlanet = false;
    };
    planetCanvas.addEventListener("pointerup", endDrag);
    planetCanvas.addEventListener("pointercancel", endDrag);
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing" || sim.isModalBlocking()) return;
      if (sim.activeTab === "phase") {
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          sim.playerLongitude = Math.min(60, sim.playerLongitude + 2);
          ui.syncAll();
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          sim.playerLongitude = Math.max(0, sim.playerLongitude - 2);
          ui.syncAll();
        } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          sim.playerWindKmh = Math.min(10500, sim.playerWindKmh + 200);
          ui.syncAll();
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          sim.playerWindKmh = Math.max(4e3, sim.playerWindKmh - 200);
          ui.syncAll();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const res = sim.attemptLock("phase");
          ui.showFeedback(res.message, res.ok ? "ok" : "err");
          if (audioLoaded && !audio.isMuted()) audio.playSfx(res.ok ? "lock" : "error");
          ui.syncAll();
        }
      }
    });
    const resizeAll = () => {
      planetRenderer.resize();
      phaseRenderer.resize();
      specRenderer.resize();
    };
    window.addEventListener("resize", resizeAll);
    resizeAll();
    ui.syncAll();
    const pollGamepad = (dt) => {
      if (sim.screen !== "playing" || sim.isModalBlocking()) return;
      const pads = navigator.getGamepads?.();
      const gp = pads?.[0];
      if (!gp) return;
      const axX = gp.axes[0] ?? 0;
      const axY = gp.axes[1] ?? 0;
      if (Math.abs(axX) > 0.25 && sim.activeTab === "phase") {
        sim.playerLongitude = Math.round(Math.max(0, Math.min(60, sim.playerLongitude + axX * 30 * dt)));
        ui.syncAll();
      }
      if (Math.abs(axY) > 0.25 && sim.activeTab === "phase") {
        sim.playerWindKmh = Math.round(Math.max(4e3, Math.min(10500, sim.playerWindKmh - axY * 2200 * dt)) / 100) * 100;
        ui.syncAll();
      }
    };
    const buildGameState = () => ({
      screen: sim.screen,
      score: sim.score,
      lives: Math.max(0, Math.ceil(sim.integrity / 34)),
      integrity: Math.round(sim.integrity),
      stage: sim.stageIndex + 1,
      taskIndex: sim.taskIndex,
      activeTab: sim.activeTab,
      surgeActive: sim.surge.active,
      surgesStabilized: sim.surgesStabilized,
      tutorialOpen: sim.tutorialOpen,
      lessonOpen: sim.lessonOpen,
      guideOpen: sim.guideOpen,
      player: {
        longitudeDeg: sim.playerLongitude,
        windKmh: sim.playerWindKmh,
        altitudeKm: sim.playerAltitudeKm,
        specBands: [...sim.playerSpec]
      }
    });
    window.game = {
      get state() {
        return buildGameState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.syncAll();
        planetRenderer.render(sim);
        if (sim.screen !== "title") {
          phaseRenderer.render(sim);
          if (sim.activeTab === "spectrometer") specRenderer.render(sim);
        }
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startExpedition(skipTutorial = false) {
        sim.startNewExpedition(!skipTutorial);
        if (!skipTutorial) ui.openTutorial();
        ui.syncAll();
        resizeAll();
      },
      triggerSurgeNow() {
        sim.triggerThermalSurge();
        ui.syncAll();
      }
    };
    let lastTime = performance.now();
    let uiSyncTimer = 0;
    const frame = (now) => {
      const dt = Math.min(0.1, (now - lastTime) / 1e3);
      lastTime = now;
      pollGamepad(dt);
      sim.step(dt);
      uiSyncTimer += dt;
      if (uiSyncTimer >= 0.1) {
        uiSyncTimer = 0;
        if (sim.screen === "playing" && sim.surge.active) {
          ui.syncAll();
        }
      }
      planetRenderer.render(sim);
      if (sim.screen !== "title") {
        phaseRenderer.render(sim);
        if (sim.activeTab === "spectrometer") {
          specRenderer.render(sim);
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IE1ldGVvcm9sb2d5U2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xufVxuXG5leHBvcnQgY2xhc3MgUGxhbmV0UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSA2NDA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNDAwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgc3RhcnM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgYTogbnVtYmVyIH0+ID0gW107XG5cbiAgLy8gQ2FjaGVkIGdlb21ldHJ5IGZvciBkaXJlY3QgcGxhbmV0IHRhcC9kcmFnIGludGVyYWN0aW9uXG4gIHB1YmxpYyBjeCA9IDMyMDtcbiAgcHVibGljIGN5ID0gMjAwO1xuICBwdWJsaWMgcmFkaXVzID0gMTQwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBwbGFuZXQtY2FudmFzJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICBsZXQgc2VlZCA9IDQyNDI7XG4gICAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgIHJldHVybiBzZWVkIC8gMHhmZmZmZmZmZjtcbiAgICB9O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODU7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogcmFuZCgpLFxuICAgICAgICB5OiByYW5kKCksXG4gICAgICAgIHI6IDAuNiArIHJhbmQoKSAqIDEuNCxcbiAgICAgICAgYTogMC4yNSArIHJhbmQoKSAqIDAuNyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgMiB8fCByZWN0LmhlaWdodCA8IDIpIHJldHVybjtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN4ID0gdGhpcy53aWR0aCAqIDAuNTI7XG4gICAgdGhpcy5jeSA9IHRoaXMuaGVpZ2h0ICogMC41MjtcbiAgICB0aGlzLnJhZGl1cyA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbih0aGlzLndpZHRoICogMC4zNCwgdGhpcy5oZWlnaHQgKiAwLjQpKTtcbiAgfVxuXG4gIHB1YmxpYyBzY3JlZW5YVG9Mb25naXR1ZGUoY2xpZW50WDogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHN1YnN0ZWxsYXJYID0gdGhpcy5jeCAtIHRoaXMucmFkaXVzICogMC4zODtcbiAgICBjb25zdCBlYXN0RWRnZVggPSB0aGlzLmN4ICsgdGhpcy5yYWRpdXMgKiAwLjgyO1xuICAgIGNvbnN0IG5vcm0gPSAoeCAtIHN1YnN0ZWxsYXJYKSAvIChlYXN0RWRnZVggLSBzdWJzdGVsbGFyWCk7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoY2xhbXAobm9ybSAqIDYwLCAwLCA2MCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb25naXR1ZGVUb1goZGVnOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHN1YnN0ZWxsYXJYID0gdGhpcy5jeCAtIHRoaXMucmFkaXVzICogMC4zODtcbiAgICBjb25zdCBlYXN0RWRnZVggPSB0aGlzLmN4ICsgdGhpcy5yYWRpdXMgKiAwLjgyO1xuICAgIHJldHVybiBzdWJzdGVsbGFyWCArIChjbGFtcChkZWcsIDAsIDYwKSAvIDYwKSAqIChlYXN0RWRnZVggLSBzdWJzdGVsbGFyWCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNpbTogTWV0ZW9yb2xvZ3lTaW0pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgY3ggPSB0aGlzLmN4O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5jeTtcbiAgICBjb25zdCByID0gdGhpcy5yYWRpdXM7XG4gICAgY29uc3QgdCA9IHNpbS5lbGFwc2VkO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIDEuIERlZXAgc3BhY2UgYmFja2Ryb3BcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwMzA4MTYnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFR3aW5rbGluZyBzdGFyc1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHcgPSAwLjcyICsgMC4yOCAqIE1hdGguc2luKHQgKiAyLjEgKyBzdC54ICogMjApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDE3NSwgMjIwLCAyNTUsICR7KHN0LmEgKiB0dykudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3QueCAqIHcsIHN0LnkgKiBoLCBzdC5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIDIuIEhvc3Qgc3RhciBIRCAxODk3MzMgQSBjb3JvbmEgZ2xvdyBvbiB0aGUgbGVmdCAoc3Vic3RlbGxhciBpbGx1bWluYXRpb24pXG4gICAgY29uc3Qgc3Rhckdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgY3ksIHIgKiAwLjEsIDAsIGN5LCBNYXRoLm1heCh3ICogMC40NSwgciAqIDIuMikpO1xuICAgIHN0YXJHbG93LmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDE5MCwgOTUsIDAuMzQpJyk7XG4gICAgc3Rhckdsb3cuYWRkQ29sb3JTdG9wKDAuMzUsICdyZ2JhKDI1NSwgMTIwLCA0MCwgMC4xMiknKTtcbiAgICBzdGFyR2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3Rhckdsb3c7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMy4gT3V0ZXIgY29iYWx0IGF0bW9zcGhlcmljIFJheWxlaWdoLXNjYXR0ZXJpbmcgaGFsb1xuICAgIGNvbnN0IHNjYXR0ZXJCb29zdCA9IHNpbS5hY3RpdmVUYWIgPT09ICdzaWxpY2F0ZScgPyBzaW0uZ2V0Q29iYWx0U2NhdHRlclBjdCgpIC8gMTAwIDogMC43MjtcbiAgICBjb25zdCBoYWxvR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHIgKiAwLjksIGN4LCBjeSwgciAqICgxLjI0ICsgc2NhdHRlckJvb3N0ICogMC4xNikpO1xuICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSg2OCwgMTc4LCAyNTUsICR7KDAuNDIgKyBzY2F0dGVyQm9vc3QgKiAwLjI1KS50b0ZpeGVkKDMpfSlgKTtcbiAgICBoYWxvR3JhZC5hZGRDb2xvclN0b3AoMC41LCBgcmdiYSgyMiwgOTUsIDIzNSwgJHsoMC4yMiArIHNjYXR0ZXJCb29zdCAqIDAuMTQpLnRvRml4ZWQoMyl9KWApO1xuICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg2LCAyMCwgNjAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG9HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAqIDEuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyA0LiBDbGlwcGVkIFBsYW5ldCBTcGhlcmVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBCYXNlIGRlZXAgY29iYWx0IHNwaGVyZSBncmFkaWVudFxuICAgIGNvbnN0IGJhc2VHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4IC0gciAqIDAuMywgY3kgLSByICogMC4yNSwgciAqIDAuMTIsIGN4LCBjeSwgciAqIDEuMTUpO1xuICAgIGJhc2VHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzJhODBmZicpO1xuICAgIGJhc2VHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAnIzEyNDZiNScpO1xuICAgIGJhc2VHcmFkLmFkZENvbG9yU3RvcCgwLjgyLCAnIzA5MjI2NicpO1xuICAgIGJhc2VHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA0MGUzMCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYXNlR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSByLCBjeSAtIHIsIHIgKiAyLCByICogMik7XG5cbiAgICAvLyBTd2lybGluZyBjb2JhbHQgc2lsaWNhdGUgY2xvdWQgYmFuZHMgKHNpbnVzb2lkYWwgdmVjdG9yIHdhdmVzKVxuICAgIGNvbnN0IGJhbmRDb3VudCA9IDk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBiYW5kQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbGF0Tm9ybSA9ICgoaSArIDAuNSkgLyBiYW5kQ291bnQpICogMiAtIDE7XG4gICAgICBjb25zdCBiYW5kWSA9IGN5ICsgbGF0Tm9ybSAqIHIgKiAwLjkyO1xuICAgICAgY29uc3QgYmFuZEggPSAociAqIDAuMjIpICogKDEgLSBNYXRoLmFicyhsYXROb3JtKSAqIDAuMzUpO1xuICAgICAgY29uc3Qgc3BlZWQgPSAoMS4xNSAtIE1hdGguYWJzKGxhdE5vcm0pICogMC41NSkgKiAoc2ltLnN1cmdlLmFjdGl2ZSA/IDEuNTUgOiAxLjApO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBweCA9IC1yIC0gODsgcHggPD0gciArIDg7IHB4ICs9IDEwKSB7XG4gICAgICAgIGNvbnN0IHdhdmUgPVxuICAgICAgICAgIE1hdGguc2luKHB4ICogMC4wMzIgLSB0ICogMi4yICogc3BlZWQgKyBpICogMS43KSAqICg0ICsgKDEgLSBNYXRoLmFicyhsYXROb3JtKSkgKiA1KSArXG4gICAgICAgICAgTWF0aC5jb3MocHggKiAwLjAxOCAtIHQgKiAxLjMgKiBzcGVlZCArIGkpICogMztcbiAgICAgICAgY29uc3QgeSA9IGJhbmRZICsgd2F2ZTtcbiAgICAgICAgaWYgKHB4ID09PSAtciAtIDgpIGN0eC5tb3ZlVG8oY3ggKyBweCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhjeCArIHB4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5saW5lV2lkdGggPSBiYW5kSDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIGkgJSAyID09PSAwXG4gICAgICAgICAgPyBgcmdiYSg3MiwgMTg0LCAyNTUsICR7KDAuMTQgKyBzY2F0dGVyQm9vc3QgKiAwLjEpLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgICA6ICdyZ2JhKDEwLCAzMiwgOTgsIDAuMzIpJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBHbG93aW5nIHNoaWZ0ZWQgaW5mcmFyZWQgdGhlcm1hbCBob3RzcG90IG92ZXJsYXlcbiAgICBjb25zdCB0YXJnZXRMb24gPSBzaW0uc2NyZWVuID09PSAncGxheWluZycgPyBzaW0uZ2V0RWZmZWN0aXZlVGFyZ2V0TG9uZ2l0dWRlKCkgOiAzNDtcbiAgICBjb25zdCBob3RzcG90WCA9IHRoaXMubG9uZ2l0dWRlVG9YKHRhcmdldExvbik7XG4gICAgY29uc3QgaG90c3BvdFIgPSByICogKHNpbS5zdXJnZS5hY3RpdmUgPyAwLjYyIDogMC40OCk7XG4gICAgY29uc3QgaGVhdEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoaG90c3BvdFgsIGN5LCBob3RzcG90UiAqIDAuMDgsIGhvdHNwb3RYLCBjeSwgaG90c3BvdFIpO1xuICAgIGhlYXRHcmFkLmFkZENvbG9yU3RvcCgwLCBzaW0uc3VyZ2UuYWN0aXZlID8gJ3JnYmEoMjU1LCAyNTAsIDIyMCwgMC45MiknIDogJ3JnYmEoMjU1LCAyMzYsIDE3NSwgMC43OCknKTtcbiAgICBoZWF0R3JhZC5hZGRDb2xvclN0b3AoMC4yOCwgJ3JnYmEoMjU1LCAxNDgsIDM2LCAwLjY0KScpO1xuICAgIGhlYXRHcmFkLmFkZENvbG9yU3RvcCgwLjYyLCAncmdiYSgyMzUsIDUyLCAyNCwgMC4zNCknKTtcbiAgICBoZWF0R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTgwLCAyMCwgMjAsIDApJyk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdzY3JlZW4nO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoZWF0R3JhZDtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSByLCBjeSAtIHIsIHIgKiAyLCByICogMik7XG5cbiAgICAvLyBTdXBlcnNvbmljIG1vbHRlbi1nbGFzcyByYWluIHN0cmVha3Mgd2hpcHBpbmcgZWFzdHdhcmRcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGZvciAoY29uc3QgcyBvZiBzaW0uc3RyZWFrcykge1xuICAgICAgY29uc3Qgc3ggPSBjeCArIHMueCAqIHI7XG4gICAgICBjb25zdCBzeSA9IGN5ICsgcy55ICogcjtcbiAgICAgIGNvbnN0IHNsZW4gPSBzLmxlbiAqIHI7XG4gICAgICBjb25zdCBuZWFySG90c3BvdCA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLmh5cG90KHN4IC0gaG90c3BvdFgsIHN5IC0gY3kpIC8gKHIgKiAwLjY1KSk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHN4LCBzeSwgc3ggKyBzbGVuLCBzeSk7XG4gICAgICBpZiAobmVhckhvdHNwb3QgPiAwLjM1IHx8IHMud2FybXRoID4gMC42NSkge1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDE1MCwgNDAsIDApJyk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAuNywgYHJnYmEoMjU1LCAxODgsIDkyLCAkeyhzLmFscGhhICogMC43NSkudG9GaXhlZCgzKX0pYCk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI1NSwgMjQ2LCAyMTUsICR7KHMuYWxwaGEgKiAwLjk1KS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDkwLCAyMDAsIDI1NSwgMCknKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMC43NSwgYHJnYmEoMTMwLCAyMjQsIDI1NSwgJHsocy5hbHBoYSAqIDAuNjUpLnRvRml4ZWQoMyl9KWApO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgyMjUsIDI0OCwgMjU1LCAkeyhzLmFscGhhICogMC45KS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGc7XG4gICAgICBjdHgubGluZVdpZHRoID0gbmVhckhvdHNwb3QgPiAwLjM1ID8gMi4xIDogMS40O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgY3R4LmxpbmVUbyhzeCArIHNsZW4sIHN5ICsgTWF0aC5zaW4odCAqIDQgKyBzLnkgKiA4KSAqIDEuMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnc291cmNlLW92ZXInO1xuXG4gICAgLy8gU3BoZXJpY2FsIGRheS1uaWdodCB0ZXJtaW5hdG9yIHNoYWRpbmcgb24gZmFyIHJpZ2h0IGxpbWJcbiAgICBjb25zdCBzaGFkZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3ggLSByICogMC4zMiwgY3ksIHIgKiAwLjQ1LCBjeCwgY3ksIHIgKiAxLjA1KTtcbiAgICBzaGFkZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgc2hhZGVHcmFkLmFkZENvbG9yU3RvcCgwLjcyLCAncmdiYSgyLCA4LCAyOCwgMC4yMiknKTtcbiAgICBzaGFkZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIsIDYsIDIwLCAwLjcyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzaGFkZUdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gciwgY3kgLSByLCByICogMiwgciAqIDIpO1xuXG4gICAgLy8gU3VidGxlIHNjaWVudGlmaWMgbGF0L2xvbiBncmF0aWN1bGVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTAsIDE5NSwgMjU1LCAwLjE2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgLy8gRXF1YXRvciBsaW5lXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggLSByLCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIHIsIGN5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gVHJvcGljc1xuICAgIGZvciAoY29uc3QgZiBvZiBbLTAuNDIsIDAuNDJdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4IC0gciwgY3kgKyByICogZik7XG4gICAgICBjdHgubGluZVRvKGN4ICsgciwgY3kgKyByICogZik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3Vic3RlbGxhciBtZXJpZGlhbiAoMFx1MDBCMCkgZGFzaGVkIGN5YW4gbGluZVxuICAgIGNvbnN0IHN1YnN0ZWxsYXJYID0gdGhpcy5sb25naXR1ZGVUb1goMCk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTUsIDIyNSwgMjU1LCAwLjY4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzdWJzdGVsbGFyWCwgY3kgLSByKTtcbiAgICBjdHgubGluZVRvKHN1YnN0ZWxsYXJYLCBjeSArIHIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRWFzdHdhcmQgamV0LXN0cmVhbSBmbG93IGNoZXZyb25zIGFsb25nIGVxdWF0b3JcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIxMCwgMTIwLCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjb25zdCBjaGV2UGhhc2UgPSAodCAqIDQ4KSAlIDI4O1xuICAgIGZvciAobGV0IHggPSBzdWJzdGVsbGFyWCArIGNoZXZQaGFzZTsgeCA8IGhvdHNwb3RYIC0gODsgeCArPSAyOCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4IC0gNSwgY3kgLSA1KTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDIsIGN5KTtcbiAgICAgIGN0eC5saW5lVG8oeCAtIDUsIGN5ICsgNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTsgLy8gRW5kIHBsYW5ldCBjbGlwXG5cbiAgICAvLyA1LiBDcmlzcCBjb2JhbHQgcmltIGhpZ2hsaWdodFxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHNpbS5zdXJnZS5hY3RpdmVcbiAgICAgID8gJ3JnYmEoMjU1LCAxMzAsIDYwLCAwLjg1KSdcbiAgICAgIDogJ3JnYmEoMTA1LCAyMDUsIDI1NSwgMC42OCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDYuIFRoZXJtYWwgU3VyZ2UgUmlwcGxlIFB1bHNlc1xuICAgIGZvciAoY29uc3QgcCBvZiBzaW0ucHVsc2VXYXZlcykge1xuICAgICAgY29uc3QgcHJvZyA9IHAuYWdlIC8gcC5tYXhBZ2U7XG4gICAgICBjb25zdCB3YXZlUiA9IHIgKiAoMC4yICsgcHJvZyAqIDEuMjUpO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHByb2cpICogMC44NTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMTEwLCA0MiwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNSAqICgxIC0gcHJvZyAqIDAuNik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGhvdHNwb3RYLCBjeSwgd2F2ZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyA3LiBHYW1lcGxheSB0ZWxlbWV0cnkgbWFya2VycyAoaGlkZGVuIG9uIHRpdGxlIHNjcmVlbiBmb3IgY2xlYW4gaGVybyBzaG90KVxuICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIC8vIFN1YnN0ZWxsYXIgbGFiZWxcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhjZTBmZic7XG4gICAgICBjdHguZmlsbFRleHQoJzBcdTAwQjAgU1VCU1RBUicsIHN1YnN0ZWxsYXJYLCBjeSAtIHIgLSA4KTtcblxuICAgICAgLy8gUGxheWVyIGFpbWluZyByZXRpY2xlXG4gICAgICBjb25zdCByZXRpY2xlWCA9IHRoaXMubG9uZ2l0dWRlVG9YKHNpbS5wbGF5ZXJMb25naXR1ZGUpO1xuICAgICAgY29uc3QgbG9ja2VkQ2xvc2UgPSBNYXRoLmFicyhzaW0ucGxheWVyTG9uZ2l0dWRlIC0gdGFyZ2V0TG9uKSA8PSA0O1xuICAgICAgY29uc3QgcmV0Q29sb3IgPSBsb2NrZWRDbG9zZSA/ICcjMzhlNTlkJyA6ICcjNThkNWZmJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHJldENvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHJldGljbGVYLCBjeSwgMTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIENyb3NzaGFpciB0aWNrc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhyZXRpY2xlWCAtIDI0LCBjeSk7XG4gICAgICBjdHgubGluZVRvKHJldGljbGVYIC0gMTEsIGN5KTtcbiAgICAgIGN0eC5tb3ZlVG8ocmV0aWNsZVggKyAxMSwgY3kpO1xuICAgICAgY3R4LmxpbmVUbyhyZXRpY2xlWCArIDI0LCBjeSk7XG4gICAgICBjdHgubW92ZVRvKHJldGljbGVYLCBjeSAtIDI0KTtcbiAgICAgIGN0eC5saW5lVG8ocmV0aWNsZVgsIGN5IC0gMTEpO1xuICAgICAgY3R4Lm1vdmVUbyhyZXRpY2xlWCwgY3kgKyAxMSk7XG4gICAgICBjdHgubGluZVRvKHJldGljbGVYLCBjeSArIDI0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZvbnQgPSAnNDAwIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHJldENvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGArJHtzaW0ucGxheWVyTG9uZ2l0dWRlfVx1MDBCMEVgLCByZXRpY2xlWCwgY3kgKyAzNik7XG5cbiAgICAgIC8vIFNpbGljYXRlIGFsdGl0dWRlIHJpbmcgaW5kaWNhdG9yIHdoZW4gb24gU2lsaWNhdGUgdGFiXG4gICAgICBpZiAoc2ltLmFjdGl2ZVRhYiA9PT0gJ3NpbGljYXRlJykge1xuICAgICAgICBjb25zdCBhbHROb3JtID0gKHNpbS5wbGF5ZXJBbHRpdHVkZUttIC0gMTUpIC8gMTAwO1xuICAgICAgICBjb25zdCByaW5nUiA9IHIgKyA2ICsgYWx0Tm9ybSAqIDIyO1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzYsIDRdKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2ZmUyZmYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgcmluZ1IsIC1NYXRoLlBJICogMC4zNSwgTWF0aC5QSSAqIDAuMzUpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGhhc2VDdXJ2ZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gNDAwO1xuICBwcml2YXRlIGhlaWdodCA9IDExMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBwaGFzZS1jYW52YXMnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgMiB8fCByZWN0LmhlaWdodCA8IDIpIHJldHVybjtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIHByaXZhdGUgcGhhc2VGbHV4KHBoYXNlOiBudW1iZXIsIHNoaWZ0RGVnOiBudW1iZXIsIGFtcDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICAvLyBFYXN0d2FyZCBob3RzcG90IHNoaWZ0IGNhdXNlcyBwZWFrIElSIGZsdXggZWFybGllciB0aGFuIG9yYml0YWwgcGhhc2UgMC41XG4gICAgY29uc3QgcGVha1BoYXNlID0gMC41IC0gc2hpZnREZWcgLyAzNjA7XG4gICAgY29uc3QgY29zVmFsID0gTWF0aC5jb3MoKHBoYXNlIC0gcGVha1BoYXNlKSAqIE1hdGguUEkgKiAyKTtcbiAgICByZXR1cm4gMC4yNCArICgwLjUgKyAwLjUgKiBjb3NWYWwpICogYW1wO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzaW06IE1ldGVvcm9sb2d5U2ltKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuICAgIGNvbnN0IHBhZEwgPSAzNDtcbiAgICBjb25zdCBwYWRSID0gMTI7XG4gICAgY29uc3QgcGFkVCA9IDEwO1xuICAgIGNvbnN0IHBhZEIgPSAyMjtcbiAgICBjb25zdCBndyA9IE1hdGgubWF4KDIwLCB3IC0gcGFkTCAtIHBhZFIpO1xuICAgIGNvbnN0IGdoID0gTWF0aC5tYXgoMjAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA1MGQyMic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5MCwgMTc1LCAyNTUsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSBwYWRMICsgKGd3ICogaSkgLyA0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCBwYWRUKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgcGFkVCArIGdoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaiA9IDA7IGogPD0gMjsgaisrKSB7XG4gICAgICBjb25zdCB5ID0gcGFkVCArIChnaCAqIGopIC8gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkTCwgeSk7XG4gICAgICBjdHgubGluZVRvKHBhZEwgKyBndywgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gMC41IFN1YnN0ZWxsYXIgcmVmZXJlbmNlIHZlcnRpY2FsIGRhc2hlZCBsaW5lXG4gICAgY29uc3QgbWlkWCA9IHBhZEwgKyBndyAqIDAuNTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0MCwgMjEwLCAyNTUsIDAuNCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG1pZFgsIHBhZFQpO1xuICAgIGN0eC5saW5lVG8obWlkWCwgcGFkVCArIGdoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGNvbnN0IGRyYXdDdXJ2ZSA9IChzaGlmdERlZzogbnVtYmVyLCBhbXA6IG51bWJlciwgY29sb3I6IHN0cmluZywgZGFzaGVkOiBib29sZWFuLCBsaW5lVzogbnVtYmVyKSA9PiB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgaWYgKGRhc2hlZCkgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBsaW5lVztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDgwOyBpKyspIHtcbiAgICAgICAgY29uc3QgcGggPSBpIC8gODA7XG4gICAgICAgIGNvbnN0IGZsdXggPSB0aGlzLnBoYXNlRmx1eChwaCwgc2hpZnREZWcsIGFtcCk7XG4gICAgICAgIGNvbnN0IHggPSBwYWRMICsgcGggKiBndztcbiAgICAgICAgY29uc3QgeSA9IHBhZFQgKyBnaCAqICgxIC0gY2xhbXAoZmx1eCwgMCwgMSkpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9O1xuXG4gICAgLy8gMS4gTm8td2luZCByZWZlcmVuY2UgY3VydmUgKGRhc2hlZCBtdXRlZCBibHVlKVxuICAgIGRyYXdDdXJ2ZSgwLCAwLjYyLCAncmdiYSgxMzAsIDE4NSwgMjM1LCAwLjQyKScsIHRydWUsIDEuMyk7XG5cbiAgICAvLyAyLiBPYnNlcnZlZCBIRCAxODk3MzNiIHNoaWZ0ZWQgY3VydmUgKGdsb3dpbmcgdGhlcm1hbCBhbWJlci1vcmFuZ2UpXG4gICAgY29uc3Qgb2JzTG9uID0gc2ltLmdldEVmZmVjdGl2ZVRhcmdldExvbmdpdHVkZSgpO1xuICAgIGNvbnN0IG9ic0FtcCA9IDAuNDIgKyAoKHNpbS5nZXRFZmZlY3RpdmVUYXJnZXRXaW5kS21oKCkgLSA0MDAwKSAvIDY1MDApICogMC4zO1xuICAgIGRyYXdDdXJ2ZShvYnNMb24sIG9ic0FtcCwgc2ltLnN1cmdlLmFjdGl2ZSA/ICcjZmY0ZjJlJyA6ICcjZmY5YzJhJywgZmFsc2UsIDIuNSk7XG5cbiAgICAvLyAzLiBQbGF5ZXIgZGVjb2RlZCBtb2RlbCBjdXJ2ZSAoYnJpZ2h0IGN5YW4pXG4gICAgY29uc3QgcGxBbXAgPSAwLjQyICsgKChzaW0ucGxheWVyV2luZEttaCAtIDQwMDApIC8gNjUwMCkgKiAwLjM7XG4gICAgZHJhd0N1cnZlKHNpbS5wbGF5ZXJMb25naXR1ZGUsIHBsQW1wLCAnIzQ5ZTBmZicsIGZhbHNlLCAyLjApO1xuXG4gICAgLy8gTGFiZWxzXG4gICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzliYzBlOCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnMC4wJywgcGFkTCwgaCAtIDYpO1xuICAgIGN0eC5maWxsVGV4dCgnMC41IChTdWJzdGFyKScsIG1pZFgsIGggLSA2KTtcbiAgICBjdHguZmlsbFRleHQoJzEuMCcsIHBhZEwgKyBndywgaCAtIDYpO1xuXG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZjljMmEnO1xuICAgIGN0eC5maWxsVGV4dCgnXHUyNUEwIE9ic2VydmVkJywgcGFkTCArIDQsIHBhZFQgKyAxMSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNDllMGZmJztcbiAgICBjdHguZmlsbFRleHQoJ1x1MjVBMCBZb3VyIE1vZGVsJywgcGFkTCArIDg0LCBwYWRUICsgMTEpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU3BlY3Ryb21ldGVyUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAzMjA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gMTE1O1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIHNwZWMtY2FudmFzJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8IDIgfHwgcmVjdC5oZWlnaHQgPCAyKSByZXR1cm47XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5yb3VuZChyZWN0LndpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgucm91bmQocmVjdC5oZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBwcml2YXRlIGV2YWxTcGVjdHJ1bSh4Tm9ybTogbnVtYmVyLCBiYW5kczogW251bWJlciwgbnVtYmVyLCBudW1iZXJdKTogbnVtYmVyIHtcbiAgICAvLyAzIEdhdXNzaWFuIHBlYWtzIGF0IG5vcm1hbGl6ZWQgcG9zaXRpb25zIDAuMjIgKDIuNHVtKSwgMC41MiAoNC41dW0pLCAwLjgyICg4LjB1bSlcbiAgICBjb25zdCBwMCA9IChiYW5kc1swXSAvIDEwMCkgKiBNYXRoLmV4cCgtTWF0aC5wb3coKHhOb3JtIC0gMC4yMikgLyAwLjEzLCAyKSk7XG4gICAgY29uc3QgcDEgPSAoYmFuZHNbMV0gLyAxMDApICogTWF0aC5leHAoLU1hdGgucG93KCh4Tm9ybSAtIDAuNTIpIC8gMC4xNCwgMikpO1xuICAgIGNvbnN0IHAyID0gKGJhbmRzWzJdIC8gMTAwKSAqIE1hdGguZXhwKC1NYXRoLnBvdygoeE5vcm0gLSAwLjgyKSAvIDAuMTUsIDIpKTtcbiAgICByZXR1cm4gY2xhbXAoMC4xMiArIChwMCArIHAxICsgcDIpICogMC44MiwgMC4wOCwgMC45OCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNpbTogTWV0ZW9yb2xvZ3lTaW0pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgcGFkTCA9IDEwO1xuICAgIGNvbnN0IHBhZFIgPSAxMDtcbiAgICBjb25zdCBwYWRUID0gMTg7XG4gICAgY29uc3QgcGFkQiA9IDE4O1xuICAgIGNvbnN0IGd3ID0gTWF0aC5tYXgoMjAsIHcgLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgZ2ggPSBNYXRoLm1heCgyMCwgaCAtIHBhZFQgLSBwYWRCKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDQwYjFkJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBXYXZlbGVuZ3RoIGJhbmQgZ3VpZGUgbWFya2Vyc1xuICAgIGNvbnN0IGNlbnRlcnMgPSBbXG4gICAgICB7IHBvczogMC4yMiwgbGFiZWw6ICcyLjRcdTAwQjVtJyB9LFxuICAgICAgeyBwb3M6IDAuNTIsIGxhYmVsOiAnNC41XHUwMEI1bScgfSxcbiAgICAgIHsgcG9zOiAwLjgyLCBsYWJlbDogJzguMFx1MDBCNW0nIH0sXG4gICAgXTtcbiAgICBjdHguZm9udCA9ICc0MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGZvciAoY29uc3QgYyBvZiBjZW50ZXJzKSB7XG4gICAgICBjb25zdCBjeCA9IHBhZEwgKyBjLnBvcyAqIGd3O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAwLCAxODUsIDI1NSwgMC4xOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBwYWRUKTtcbiAgICAgIGN0eC5saW5lVG8oY3gsIHBhZFQgKyBnaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4ZGI0ZGInO1xuICAgICAgY3R4LmZpbGxUZXh0KGMubGFiZWwsIGN4LCBoIC0gNCk7XG4gICAgfVxuXG4gICAgY29uc3QgdGFyZ2V0QmFuZHMgPSBzaW0uZ2V0RWZmZWN0aXZlVGFyZ2V0U3BlYygpO1xuXG4gICAgLy8gVGFyZ2V0IHRoZXJtYWwgaW5mcmFyZWQgc2lnbmF0dXJlIChmaWxsZWQgYW1iZXIgZ2xvdylcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCBwYWRUICsgZ2gpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDcwOyBpKyspIHtcbiAgICAgIGNvbnN0IHhuID0gaSAvIDcwO1xuICAgICAgY29uc3QgdmFsID0gdGhpcy5ldmFsU3BlY3RydW0oeG4sIHRhcmdldEJhbmRzKTtcbiAgICAgIGNvbnN0IHggPSBwYWRMICsgeG4gKiBndztcbiAgICAgIGNvbnN0IHkgPSBwYWRUICsgZ2ggKiAoMSAtIHZhbCk7XG4gICAgICBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHgubGluZVRvKHBhZEwgKyBndywgcGFkVCArIGdoKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY29uc3QgZmlsbEcgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcGFkVCwgMCwgcGFkVCArIGdoKTtcbiAgICBmaWxsRy5hZGRDb2xvclN0b3AoMCwgc2ltLnN1cmdlLmFjdGl2ZSA/ICdyZ2JhKDI1NSwgNzIsIDM2LCAwLjQ1KScgOiAncmdiYSgyNTUsIDE2MiwgNDIsIDAuMzgpJyk7XG4gICAgZmlsbEcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgOTAsIDIwLCAwLjA0KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsRztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gVGFyZ2V0IHN0cm9rZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHNpbS5zdXJnZS5hY3RpdmUgPyAnI2ZmNTczMycgOiAnI2ZmYTIzMyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNzA7IGkrKykge1xuICAgICAgY29uc3QgeG4gPSBpIC8gNzA7XG4gICAgICBjb25zdCB2YWwgPSB0aGlzLmV2YWxTcGVjdHJ1bSh4biwgdGFyZ2V0QmFuZHMpO1xuICAgICAgY29uc3QgeCA9IHBhZEwgKyB4biAqIGd3O1xuICAgICAgY29uc3QgeSA9IHBhZFQgKyBnaCAqICgxIC0gdmFsKTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBQbGF5ZXIgY2FsaWJyYXRlZCB0cmFjZSAoYnJpZ2h0IGN5YW4pXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0YmUzZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDcwOyBpKyspIHtcbiAgICAgIGNvbnN0IHhuID0gaSAvIDcwO1xuICAgICAgY29uc3QgdmFsID0gdGhpcy5ldmFsU3BlY3RydW0oeG4sIHNpbS5wbGF5ZXJTcGVjKTtcbiAgICAgIGNvbnN0IHggPSBwYWRMICsgeG4gKiBndztcbiAgICAgIGNvbnN0IHkgPSBwYWRUICsgZ2ggKiAoMSAtIHZhbCk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgR2xvc3NhcnlFbnRyeSwgU3RhZ2VDb25maWcsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIEhEIDE4OTczM2InLFxuICAgIGJvZHk6XG4gICAgICAnRnJvbSBhIGRpc3RhbmNlLCB0aGlzIGV4b3BsYW5ldCBsb29rcyBsaWtlIGEgY2FsbSwgZGVlcC1jb2JhbHQgbWFyYmxlIGxpa2UgRWFydGguIEluIHJlYWxpdHksIGl0IGlzIGEgXCJIb3QgSnVwaXRlclwiIGdhcyBnaWFudCBvcmJpdGluZyBzY29yY2hpbmdseSBjbG9zZSB0byBpdHMgc3Rhclx1MjAxNHdpdGggdGVtcGVyYXR1cmVzIG92ZXIgMSwwMDBcdTAwQjBDIGFuZCB3aW5kcyB3aGlwcGluZyBzaWRld2F5cyBhdCA4LDcwMCBrbS9oIChzZXZlbiB0aW1lcyB0aGUgc3BlZWQgb2Ygc291bmQpIScsXG4gICAgY2FsbG91dDpcbiAgICAgICdZb3VyIE1pc3Npb246IEFjdCBhcyBhbiBleG9wbGFuZXQgbWV0ZW9yb2xvZ2lzdC4gRGVjb2RlIGluZnJhcmVkIGhlYXQgbWFwcywgdHJhY2sgbW9sdGVuIHNpbGljYXRlIGdsYXNzIGNsb3VkcywgYW5kIGtlZXAgeW91ciBzZW5zb3JzIGNhbGlicmF0ZWQgZHVyaW5nIHN1ZGRlbiBUaGVybWFsIFN1cmdlcy4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdSZWFkaW5nIHRoZSBQaGFzZS1DdXJ2ZSBIZWF0IE1hcCcsXG4gICAgYm9keTpcbiAgICAgICdIRCAxODk3MzNiIGlzIHRpZGFsbHkgbG9ja2VkLCBzbyBvbmUgc2lkZSBhbHdheXMgZmFjZXMgaXRzIHN0YXIgKHRoZSAwXHUwMEIwIFN1YnN0ZWxsYXIgUG9pbnQpLiBOb3JtYWxseSwgdGhlIGhvdHRlc3Qgc3BvdCB3b3VsZCBzaXQgcmlnaHQgYXQgMFx1MDBCMC4gSW5zdGVhZCwgZmllcmNlIHN1cGVyc29uaWMgd2luZHMgYmxvdyB0aGUgaG90dGVzdCBnYXMgZWFzdHdhcmQgKCsyMFx1MDBCMCB0byArNDVcdTAwQjBFKSwgc2hpZnRpbmcgdGhlIGluZnJhcmVkIGJyaWdodG5lc3MgcGVhayBlYXJsaWVyIGluIHRoZSBQaGFzZSBDdXJ2ZSBncmFwaC4nLFxuICAgIGNhbGxvdXQ6XG4gICAgICAnVHJ5IEl0OiBEcmFnIGRpcmVjdGx5IG9uIHRoZSBnbG93aW5nIGNvYmFsdCBwbGFuZXQgKG9yIG1vdmUgdGhlIHNsaWRlcnMpIHRvIGxpbmUgdXAgeW91ciBjeWFuIHJldGljbGUgd2l0aCB0aGUgb3JhbmdlIHRoZXJtYWwgaG90c3BvdCwgdGhlbiBwcmVzcyBcIkxvY2sgSmV0IFRlbGVtZXRyeVwiLicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ0luc3RydW1lbnRzICYgVGhlcm1hbCBTdXJnZXMnLFxuICAgIGJvZHk6XG4gICAgICAnQXMgeW91ciBzaGlmdCBwcm9ncmVzc2VzLCB5b3Ugd2lsbCB1bmxvY2sgdGhlIFNpbGljYXRlIExheWVyIHNjYW5uZXIgKHRvIHNlZSB3aHkgZ2xhc3MgcmFpbiBtYWtlcyB0aGUgcGxhbmV0IGNvYmFsdCBibHVlKSBhbmQgdGhlIFRoZXJtYWwgU3BlY3Ryb21ldGVyICh0byBtZWFzdXJlIGluZnJhcmVkIGhlYXQgcGVha3MpLicsXG4gICAgY2FsbG91dDpcbiAgICAgICdXYXRjaCBPdXQ6IFN1ZGRlbiBUaGVybWFsIFN1cmdlcyBzZW5kIHJlZC1nb2xkIHNob2Nrd2F2ZXMgYWNyb3NzIHRoZSBwbGFuZXQgYW5kIHNob3ZlIHRoZSBob3RzcG90IGVhc3R3YXJkLiBSZWNhbGlicmF0ZSBxdWlja2x5IGJlZm9yZSBTZW5zb3IgSW50ZWdyaXR5IGRyb3BzIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ0Jhc2VsaW5lIFNjYW4nLFxuICAgIHVubG9ja2VkVGFiczogWydwaGFzZSddLFxuICAgIGxlc3Nvbjoge1xuICAgICAgYmFkZ2U6ICdTSElGVCAxIFx1MDBCNyBQSEFTRS1DVVJWRSBNQVBQRVInLFxuICAgICAgdGl0bGU6ICdIb3cgU3VwZXJzb25pYyBXaW5kcyBTaGlmdCBhIFBsYW5ldFx1MjAxOXMgSG90c3BvdCcsXG4gICAgICBib2R5OlxuICAgICAgICAnQSBcInBoYXNlIGN1cnZlXCIgdHJhY2tzIGhvdyBicmlnaHQgYSBwbGFuZXQgZ2xvd3MgaW4gaW5mcmFyZWQgaGVhdCBhcyBpdCBvcmJpdHMgaXRzIHN0YXIuIEJlY2F1c2UgSEQgMTg5NzMzYiBoYXMgYW4gOCw3MDAga20vaCBlcXVhdG9yaWFsIGpldCBzdHJlYW0sIHRoZSBob3R0ZXN0IGdsb3dpbmcgcGF0Y2ggaXMgcHVzaGVkIGVhc3Qgb2YgdGhlIHBvaW50IGRpcmVjdGx5IGZhY2luZyB0aGUgc3Rhci4nLFxuICAgICAgYW5hbG9neTpcbiAgICAgICAgJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogVGhpbmsgb2YgaG9sZGluZyBhIG1hcnNobWFsbG93IG5lYXIgYSBjYW1wZmlyZSB3aGlsZSBzcGlubmluZyBpdCBmYXN0XHUyMDE0dGhlIGhvdHRlc3Qgc2NvcmNoIG1hcmsgc2hpZnRzIGF3YXkgZnJvbSB0aGUgZmxhbWUgaW4gdGhlIGRpcmVjdGlvbiBvZiBtb3Rpb24uJyxcbiAgICB9LFxuICAgIHRhc2tzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczFfdDEnLFxuICAgICAgICB0YWI6ICdwaGFzZScsXG4gICAgICAgIHByb21wdDogJ0xvY2sgdGhlIGVhc3R3YXJkIEhvdHNwb3QgU2hpZnQgYW5kIHN1cGVyc29uaWMgSmV0IFNwZWVkJyxcbiAgICAgICAgdGFyZ2V0TG9uZ2l0dWRlOiAyOCxcbiAgICAgICAgdGFyZ2V0V2luZEttaDogNzgwMCxcbiAgICAgICAgdGFyZ2V0QWx0aXR1ZGVLbTogNjIsXG4gICAgICAgIHRhcmdldFNwZWM6IFs0OCwgNzYsIDYyXSxcbiAgICAgICAgYmFzZVRlbXBDOiAxMDIwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMV90MicsXG4gICAgICAgIHRhYjogJ3BoYXNlJyxcbiAgICAgICAgcHJvbXB0OiAnSmV0IHN0cmVhbSBhY2NlbGVyYXRpbmchIFRyYWNrIHRoZSBuZXcgTWFjaCA3IGhvdHNwb3Qgc2hpZnQnLFxuICAgICAgICB0YXJnZXRMb25naXR1ZGU6IDM2LFxuICAgICAgICB0YXJnZXRXaW5kS21oOiA4NzAwLFxuICAgICAgICB0YXJnZXRBbHRpdHVkZUttOiA2NCxcbiAgICAgICAgdGFyZ2V0U3BlYzogWzUyLCA4MiwgNjhdLFxuICAgICAgICBiYXNlVGVtcEM6IDEwODUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnU2lsaWNhdGUgR2xhc3MgUmFpbicsXG4gICAgdW5sb2NrZWRUYWJzOiBbJ3BoYXNlJywgJ3NpbGljYXRlJ10sXG4gICAgbGVzc29uOiB7XG4gICAgICBiYWRnZTogJ1NISUZUIDIgXHUwMEI3IFNJTElDQVRFIENPTkRFTlNBVElPTicsXG4gICAgICB0aXRsZTogJ1doeSBIRCAxODk3MzNiIExvb2tzIENvYmFsdCBCbHVlJyxcbiAgICAgIGJvZHk6XG4gICAgICAgICdFYXJ0aCBsb29rcyBibHVlIGJlY2F1c2Ugb2Ygb2NlYW5zIGFuZCBuaXRyb2dlbiBhaXIuIEhEIDE4OTczM2IgaGFzIG5vIG9jZWFuc1x1MjAxNGF0IDEsMDAwXHUwMEIwQywgdGlueSBncmFpbnMgb2Ygc2lsaWNhdGUgbWluZXJhbCAodGhlIHNhbWUgc3R1ZmYgaW4gc2FuZCBhbmQgZ2xhc3MpIHZhcG9yaXplLCByaXNlLCBhbmQgY29vbCBpbnRvIG1pY3Jvc2NvcGljIG1vbHRlbiBnbGFzcyBkcm9wbGV0cyB0aGF0IHNjYXR0ZXIgZGVlcCBjb2JhbHQtYmx1ZSBzdGFybGlnaHQuJyxcbiAgICAgIGFuYWxvZ3k6XG4gICAgICAgICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IEp1c3QgbGlrZSB3YXRlciB2YXBvciBjb25kZW5zZXMgaW50byByYWluIGNsb3VkcyBhdCBhIHNwZWNpZmljIGFsdGl0dWRlIG9uIEVhcnRoLCBzaWxpY2F0ZSByb2NrIHZhcG9yIGNvbmRlbnNlcyBpbnRvIHNpZGV3YXlzLWJsb3dpbmcgZ2xhc3MgcmFpbiBpbiBIRCAxODk3MzNiXHUyMDE5cyB1cHBlciBjbG91ZHMuJyxcbiAgICB9LFxuICAgIHRhc2tzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczJfdDEnLFxuICAgICAgICB0YWI6ICdzaWxpY2F0ZScsXG4gICAgICAgIHByb21wdDogJ01hdGNoIHRoZSBTaWxpY2F0ZSBDb25kZW5zYXRpb24gQWx0aXR1ZGUgZm9yIHBlYWsgY29iYWx0IHNjYXR0ZXJpbmcnLFxuICAgICAgICB0YXJnZXRMb25naXR1ZGU6IDM0LFxuICAgICAgICB0YXJnZXRXaW5kS21oOiA4NTAwLFxuICAgICAgICB0YXJnZXRBbHRpdHVkZUttOiA2OCxcbiAgICAgICAgdGFyZ2V0U3BlYzogWzU1LCA4MCwgNjRdLFxuICAgICAgICBiYXNlVGVtcEM6IDEwNjUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MyX3QyJyxcbiAgICAgICAgdGFiOiAnc2lsaWNhdGUnLFxuICAgICAgICBwcm9tcHQ6ICdVcHBlciBjbG91ZHMgd2FybWluZ1x1MjAxNGZpbmQgdGhlIGhpZ2hlciBzaWxpY2F0ZSBnbGFzcyBkZWNrJyxcbiAgICAgICAgdGFyZ2V0TG9uZ2l0dWRlOiAzOCxcbiAgICAgICAgdGFyZ2V0V2luZEttaDogODkwMCxcbiAgICAgICAgdGFyZ2V0QWx0aXR1ZGVLbTogODIsXG4gICAgICAgIHRhcmdldFNwZWM6IFs1OCwgODYsIDcwXSxcbiAgICAgICAgYmFzZVRlbXBDOiAxMTEwLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ1RoZXJtYWwgU3BlY3Ryb21ldGVyJyxcbiAgICB1bmxvY2tlZFRhYnM6IFsncGhhc2UnLCAnc2lsaWNhdGUnLCAnc3BlY3Ryb21ldGVyJ10sXG4gICAgbGVzc29uOiB7XG4gICAgICBiYWRnZTogJ1NISUZUIDMgXHUwMEI3IFRIRVJNQUwgU1BFQ1RST01FVEVSJyxcbiAgICAgIHRpdGxlOiAnUmVhZGluZyBJbmZyYXJlZCBGaW5nZXJwcmludHMgb2YgTW9sdGVuIEdsYXNzJyxcbiAgICAgIGJvZHk6XG4gICAgICAgICdBIFRoZXJtYWwgU3BlY3Ryb21ldGVyIHNwbGl0cyBpbnZpc2libGUgaW5mcmFyZWQgaGVhdCBsaWdodCBpbnRvIHNlcGFyYXRlIHdhdmVsZW5ndGggYmFuZHMgKG1lYXN1cmVkIGluIG1pY3JvbWV0ZXJzLCBcdTAwQjVtKS4gRWFjaCBnYXMgYW5kIGNsb3VkIGxheWVyXHUyMDE0d2F0ZXIgdmFwb3IsIHNpbGljYXRlIGdsYXNzLCBhbmQgZGVlcCB0aGVybWFsIGZyaWN0aW9uXHUyMDE0bGVhdmVzIGEgdW5pcXVlIHBlYWsgb24gdGhlIGdyYXBoLicsXG4gICAgICBhbmFsb2d5OlxuICAgICAgICAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBTcGFjZSB0ZWxlc2NvcGVzIGxpa2UgSHViYmxlLCBTcGl0emVyLCBhbmQgSldTVCB1c2Ugc3BlY3Ryb21ldGVycyB0byBmaWd1cmUgb3V0IHdoYXQgZGlzdGFudCBhbGllbiBhdG1vc3BoZXJlcyBhcmUgbWFkZSBvZiB3aXRob3V0IGV2ZXIgZmx5aW5nIHRoZXJlLicsXG4gICAgfSxcbiAgICB0YXNrczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3MzX3QxJyxcbiAgICAgICAgdGFiOiAnc3BlY3Ryb21ldGVyJyxcbiAgICAgICAgcHJvbXB0OiAnVHVuZSBhbGwgMyBpbmZyYXJlZCBiYW5kcyB0byBtYXRjaCB0aGUgMSwxNDBcdTAwQjBDIHNpbGljYXRlIHNpZ25hdHVyZScsXG4gICAgICAgIHRhcmdldExvbmdpdHVkZTogMzcsXG4gICAgICAgIHRhcmdldFdpbmRLbWg6IDg4MDAsXG4gICAgICAgIHRhcmdldEFsdGl0dWRlS206IDc0LFxuICAgICAgICB0YXJnZXRTcGVjOiBbNDIsIDg0LCA2MF0sXG4gICAgICAgIGJhc2VUZW1wQzogMTE0MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczNfdDInLFxuICAgICAgICB0YWI6ICdzcGVjdHJvbWV0ZXInLFxuICAgICAgICBwcm9tcHQ6ICdBdG1vc3BoZXJpYyBmcmljdGlvbiByaXNpbmchIENhbGlicmF0ZSB0aGUgaGlnaC1oZWF0IElSIHByb2ZpbGUnLFxuICAgICAgICB0YXJnZXRMb25naXR1ZGU6IDQxLFxuICAgICAgICB0YXJnZXRXaW5kS21oOiA5MjAwLFxuICAgICAgICB0YXJnZXRBbHRpdHVkZUttOiA3OCxcbiAgICAgICAgdGFyZ2V0U3BlYzogWzY2LCA5MCwgNzhdLFxuICAgICAgICBiYXNlVGVtcEM6IDEyMTAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBuYW1lOiAnVGhlcm1hbCBTdXJnZSBDcmlzaXMnLFxuICAgIHVubG9ja2VkVGFiczogWydwaGFzZScsICdzaWxpY2F0ZScsICdzcGVjdHJvbWV0ZXInXSxcbiAgICBsZXNzb246IHtcbiAgICAgIGJhZGdlOiAnU0hJRlQgNCBcdTAwQjcgVEhFUk1BTCBTVVJHRSBDUklTSVMnLFxuICAgICAgdGl0bGU6ICdTdXJ2aXZpbmcgU3VwZXJzb25pYyBIb3RzcG90IFNoaWZ0cycsXG4gICAgICBib2R5OlxuICAgICAgICAnU3VkZGVuIGVuZXJneSBidXJzdHMgaW4gdGhlIGVxdWF0b3JpYWwgamV0IHN0cmVhbSB0cmlnZ2VyIFRoZXJtYWwgU3VyZ2VzOiBnbG93aW5nIGhlYXQgcHVsc2VzIHJpcHBsZSBhY3Jvc3MgdGhlIHBsYW5ldCwgc2hvdmluZyB0aGUgaG90c3BvdCBmdXJ0aGVyIGVhc3QgYW5kIHNwaWtpbmcgaW5mcmFyZWQgdGVtcGVyYXR1cmVzIGFib3ZlIDEsMjUwXHUwMEIwQy4nLFxuICAgICAgYW5hbG9neTpcbiAgICAgICAgJ01pc3Npb24gQWxlcnQ6IFdoZW4gYSBUaGVybWFsIFN1cmdlIGhpdHMsIHdhdGNoIHRoZSByZWQgYWxlcnQgYmFubmVyIGFuZCByYXBpZGx5IHJlY2FsaWJyYXRlIHRoZSBhY3RpdmUgaW5zdHJ1bWVudCBiZWZvcmUgU2Vuc29yIEludGVncml0eSBkcm9wcyB0byB6ZXJvIScsXG4gICAgfSxcbiAgICB0YXNrczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3M0X3QxJyxcbiAgICAgICAgdGFiOiAncGhhc2UnLFxuICAgICAgICBwcm9tcHQ6ICdTdGFiaWxpemUgdGhlIHN1cmdpbmcgZXF1YXRvcmlhbCBqZXQgYW5kIHNoaWZ0ZWQgaG90c3BvdCEnLFxuICAgICAgICB0YXJnZXRMb25naXR1ZGU6IDQyLFxuICAgICAgICB0YXJnZXRXaW5kS21oOiA5NDAwLFxuICAgICAgICB0YXJnZXRBbHRpdHVkZUttOiA3NixcbiAgICAgICAgdGFyZ2V0U3BlYzogWzYwLCA4OCwgNzRdLFxuICAgICAgICBiYXNlVGVtcEM6IDEyNDUsXG4gICAgICAgIGFsbG93U3VyZ2U6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3M0X3QyJyxcbiAgICAgICAgdGFiOiAnc3BlY3Ryb21ldGVyJyxcbiAgICAgICAgcHJvbXB0OiAnRmluYWwgQ3Jpc2lzIFNjYW46IENhbGlicmF0ZSB0aGUgU3BlY3Ryb21ldGVyIGR1cmluZyBwZWFrIHN1cmdlIScsXG4gICAgICAgIHRhcmdldExvbmdpdHVkZTogNDYsXG4gICAgICAgIHRhcmdldFdpbmRLbWg6IDk4MDAsXG4gICAgICAgIHRhcmdldEFsdGl0dWRlS206IDg0LFxuICAgICAgICB0YXJnZXRTcGVjOiBbNzQsIDkyLCA4Ml0sXG4gICAgICAgIGJhc2VUZW1wQzogMTMxMCxcbiAgICAgICAgYWxsb3dTdXJnZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnSG90IEp1cGl0ZXInLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBnaWFudCBnYXMgcGxhbmV0IHNpbWlsYXIgaW4gc2l6ZSB0byBKdXBpdGVyIHRoYXQgb3JiaXRzIGV4dHJlbWVseSBjbG9zZSB0byBpdHMgaG9zdCBzdGFyXHUyMDE0Y29tcGxldGluZyBhbiBlbnRpcmUgeWVhciBpbiBqdXN0IGEgZmV3IEVhcnRoIGRheXMgYW5kIGhlYXRpbmcgdXAgdG8gb3ZlciAxLDAwMFx1MDBCMEMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTdWJzdGVsbGFyIFBvaW50ICgwXHUwMEIwKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgc3BvdCBvbiBhIHBsYW5ldCB3aGVyZSBpdHMgc3RhciBzaGluZXMgZGlyZWN0bHkgb3ZlcmhlYWQuIEJlY2F1c2UgSEQgMTg5NzMzYiBpcyB0aWRhbGx5IGxvY2tlZCwgdGhlIHNhbWUgc3Vic3RlbGxhciBmYWNlIGFsd2F5cyBwb2ludHMgdG93YXJkIGl0cyBzdGFyLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGhhc2UgQ3VydmUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBncmFwaCBzaG93aW5nIGhvdyBhIHBsYW5ldFx1MjAxOXMgdG90YWwgaW5mcmFyZWQgYnJpZ2h0bmVzcyByaXNlcyBhbmQgZmFsbHMgYXMgaXQgb3JiaXRzIGl0cyBzdGFyLiBBc3Ryb25vbWVycyB1c2UgcGhhc2UgY3VydmVzIHRvIG1hcCBoZWF0IGFjcm9zcyBwbGFuZXRzIHRvbyBmYXIgYXdheSB0byBwaG90b2dyYXBoIGRpcmVjdGx5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnSG90c3BvdCBTaGlmdCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIHBvd2VyZnVsIGVhc3R3YXJkIHdpbmRzIGNhcnJ5IHRoZSBob3R0ZXN0IHBhdGNoIG9mIGF0bW9zcGhlcmUgYXdheSBmcm9tIHRoZSAwXHUwMEIwIHN1YnN0ZWxsYXIgcG9pbnRcdTIwMTRjYXVzaW5nIHRoZSBpbmZyYXJlZCBwaGFzZSBjdXJ2ZSB0byBwZWFrIGVhcmxpZXIgdGhhbiBleHBlY3RlZC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1N1cGVyc29uaWMgRXF1YXRvcmlhbCBKZXQgKDgsNzAwIGttL2gpJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgcGxhbmV0LWNpcmNsaW5nIHJpdmVyIG9mIHNjb3JjaGluZyB3aW5kIGFsb25nIHRoZSBlcXVhdG9yIG1vdmluZyBhdCByb3VnaGx5IE1hY2ggNyAoc2V2ZW4gdGltZXMgdGhlIHNwZWVkIG9mIHNvdW5kIG9uIEVhcnRoKSwgZmFzdCBlbm91Z2ggdG8gY2lyY2xlIEVhcnRoIGluIHVuZGVyIDUgaG91cnMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTaWxpY2F0ZSBDb25kZW5zYXRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQXQgYXJvdW5kIDEsMDAwXHUwMEIwQywgcm9ja3kgc2lsaWNhdGUgbWluZXJhbHMgKGxpa2UgZW5zdGF0aXRlLCB0aGUgYnVpbGRpbmcgYmxvY2sgb2YgZ2xhc3MpIHR1cm4gZnJvbSBnYXMgaW50byB0aW55IGxpcXVpZC9zb2xpZCBkcm9wbGV0c1x1MjAxNGNyZWF0aW5nIHNpZGV3YXlzIG1vbHRlbi1nbGFzcyByYWluLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ29iYWx0IExpZ2h0IFNjYXR0ZXJpbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnTWljcm9zY29waWMgc2lsaWNhdGUgZ2xhc3MgcGFydGljbGVzIGluIHRoZSB1cHBlciBoYXplIHNjYXR0ZXIgc2hvcnQgYmx1ZSB3YXZlbGVuZ3RocyBvZiBzdGFybGlnaHQgKFJheWxlaWdoIHNjYXR0ZXJpbmcpLCBnaXZpbmcgSEQgMTg5NzMzYiBpdHMgaWNvbmljIGRlZXAgY29iYWx0LWJsdWUgY29sb3IuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUaGVybWFsIFNwZWN0cm9tZXRlcicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHNjaWVudGlmaWMgaW5zdHJ1bWVudCB0aGF0IG1lYXN1cmVzIGhvdyBtdWNoIGluZnJhcmVkIGhlYXQgbGlnaHQgaXMgZW1pdHRlZCBhdCBkaWZmZXJlbnQgd2F2ZWxlbmd0aHMgKGluIG1pY3JvbWV0ZXJzLCBcdTAwQjVtKSwgcmV2ZWFsaW5nIGF0bW9zcGhlcmljIHRlbXBlcmF0dXJlLCBmcmljdGlvbiwgYW5kIGNoZW1pY2FsIG1ha2V1cC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RoZXJtYWwgU3VyZ2UnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBzdWRkZW4gd2F2ZSBvZiBzdXBlcmhlYXRlZCBnYXMgcmFjaW5nIHRocm91Z2ggdGhlIGVxdWF0b3JpYWwgamV0IHN0cmVhbSwgcmFwaWRseSBzaGlmdGluZyB0aGUgaG90c3BvdCBsb25naXR1ZGUgYW5kIHNwaWtpbmcgaW5mcmFyZWQgcmFkaWF0aW9uIGFjcm9zcyB0aGUgcGxhbmV0LicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNUQUdFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEluc3RydW1lbnRUYWIsXG4gIE1pc3Npb25UYXNrLFxuICBTYXZlZFByb2dyZXNzLFxuICBTdGFnZUNvbmZpZyxcbiAgVGhlcm1hbFN1cmdlU3RhdGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdsYXNzU3RyZWFrIHtcbiAgeDogbnVtYmVyOyAvLyAtMS4uMSBub3JtYWxpemVkIGFjcm9zcyBwbGFuZXQgZGlhbWV0ZXJcbiAgeTogbnVtYmVyOyAvLyAtMC43OC4uMC43OCBsYXRpdHVkZSBiYW5kXG4gIGxlbjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICB3YXJtdGg6IG51bWJlcjsgLy8gMCA9IGNvYmFsdCBnbGFzcywgMSA9IGdsb3dpbmcgZW1iZXJcbn1cblxuZXhwb3J0IGludGVyZmFjZSBUaGVybWFsUHVsc2Uge1xuICBhZ2U6IG51bWJlcjtcbiAgbWF4QWdlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25TdGFnZUNoYW5nZT86IChzdGFnZTogU3RhZ2VDb25maWcpID0+IHZvaWQ7XG4gIG9uU3VyZ2VTdGFydD86ICgpID0+IHZvaWQ7XG4gIG9uU3VyZ2VTdGFiaWxpemVkPzogKCkgPT4gdm9pZDtcbiAgb25TdXJnZU1pc3NlZD86ICgpID0+IHZvaWQ7XG4gIG9uVGFza0xvY2tlZD86IChwb2ludHM6IG51bWJlciwgd2FzU3VyZ2U6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uR2FtZU92ZXI/OiAod29uOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlZFByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGNvbXBsZXRlZEV4cGVkaXRpb25zOiAwLFxuICBiZXN0U3VyZ2VzU3RhYmlsaXplZDogMCxcbn07XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbG86IG51bWJlciwgaGk6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChsbywgTWF0aC5taW4oaGksIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIE1ldGVvcm9sb2d5U2ltIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIHR1dG9yaWFsT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgbGVzc29uT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgZ3VpZGVPcGVuID0gZmFsc2U7XG5cbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGludGVncml0eSA9IDEwMDtcbiAgcHVibGljIHN0YWdlSW5kZXggPSAwO1xuICBwdWJsaWMgdGFza0luZGV4ID0gMDtcbiAgcHVibGljIGFjdGl2ZVRhYjogSW5zdHJ1bWVudFRhYiA9ICdwaGFzZSc7XG4gIHB1YmxpYyBzdXJnZXNTdGFiaWxpemVkID0gMDtcbiAgcHVibGljIHdvbkV4cGVkaXRpb24gPSBmYWxzZTtcblxuICBwdWJsaWMgaGlnaFNjb3JlID0gMDtcbiAgcHVibGljIGNvbXBsZXRlZEV4cGVkaXRpb25zID0gMDtcbiAgcHVibGljIGJlc3RTdXJnZXNTdGFiaWxpemVkID0gMDtcblxuICAvLyBQbGF5ZXItY29udHJvbGxlZCBpbnN0cnVtZW50IHNldHRpbmdzXG4gIHB1YmxpYyBwbGF5ZXJMb25naXR1ZGUgPSAxMjtcbiAgcHVibGljIHBsYXllcldpbmRLbWggPSA2MjAwO1xuICBwdWJsaWMgcGxheWVyQWx0aXR1ZGVLbSA9IDM2O1xuICBwdWJsaWMgcGxheWVyU3BlYzogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gWzMwLCA0NSwgMzVdO1xuXG4gIC8vIFZpc3VhbCAvIHRpbWUgc3RhdGVcbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuICBwdWJsaWMgc3RyZWFrczogR2xhc3NTdHJlYWtbXSA9IFtdO1xuICBwdWJsaWMgcHVsc2VXYXZlczogVGhlcm1hbFB1bHNlW10gPSBbXTtcbiAgcHVibGljIHN1cmdlQ29vbGRvd24gPSAzLjA7XG5cbiAgcHVibGljIHN1cmdlOiBUaGVybWFsU3VyZ2VTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIHRpbWVSZW1haW5pbmc6IDAsXG4gICAgbWF4RHVyYXRpb246IDE2LFxuICAgIHNoaWZ0RGVsdGFEZWc6IDAsXG4gICAgd2luZEJvb3N0S21oOiAwLFxuICAgIHNwZWNTaGlmdDogWzAsIDAsIDBdLFxuICAgIHB1bHNlQWdlOiAwLFxuICB9O1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MgPSB7fSkge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuaW5pdFN0cmVha3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0cmVha3MoKTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWtzID0gW107XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBzZWVkZWQgc3RyZWFrcyBmb3IgY3Jpc3AgNjBmcHMgc2lsaWNhdGUgZ2xhc3MgcmFpblxuICAgIGxldCBzZWVkID0gMTg5NzMzO1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgICByZXR1cm4gc2VlZCAvIDB4ZmZmZmZmZmY7XG4gICAgfTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY4OyBpKyspIHtcbiAgICAgIGNvbnN0IGxhdCA9IChyYW5kKCkgLSAwLjUpICogMS40ODtcbiAgICAgIGNvbnN0IGVxdWF0b3JpYWxXZWlnaHQgPSBNYXRoLm1heCgwLCAxIC0gTWF0aC5hYnMobGF0KSAqIDEuMjUpO1xuICAgICAgdGhpcy5zdHJlYWtzLnB1c2goe1xuICAgICAgICB4OiByYW5kKCkgKiAyIC0gMSxcbiAgICAgICAgeTogbGF0LFxuICAgICAgICBsZW46IDAuMDggKyByYW5kKCkgKiAwLjE2ICsgZXF1YXRvcmlhbFdlaWdodCAqIDAuMSxcbiAgICAgICAgc3BlZWQ6IDAuNTUgKyByYW5kKCkgKiAwLjY1ICsgZXF1YXRvcmlhbFdlaWdodCAqIDAuODUsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgcmFuZCgpICogMC41NSxcbiAgICAgICAgd2FybXRoOiBlcXVhdG9yaWFsV2VpZ2h0ICogcmFuZCgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGh5ZHJhdGVTYXZlKHNhdmVkOiBQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+IHwgbnVsbCB8IHVuZGVmaW5lZCk6IHZvaWQge1xuICAgIGlmICghc2F2ZWQgfHwgdHlwZW9mIHNhdmVkICE9PSAnb2JqZWN0JykgcmV0dXJuO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBzYXZlZC5oaWdoU2NvcmUhKSA6IDA7XG4gICAgdGhpcy5jb21wbGV0ZWRFeHBlZGl0aW9ucyA9IE51bWJlci5pc0Zpbml0ZShzYXZlZC5jb21wbGV0ZWRFeHBlZGl0aW9ucylcbiAgICAgID8gTWF0aC5tYXgoMCwgc2F2ZWQuY29tcGxldGVkRXhwZWRpdGlvbnMhKVxuICAgICAgOiAwO1xuICAgIHRoaXMuYmVzdFN1cmdlc1N0YWJpbGl6ZWQgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFN1cmdlc1N0YWJpbGl6ZWQpXG4gICAgICA/IE1hdGgubWF4KDAsIHNhdmVkLmJlc3RTdXJnZXNTdGFiaWxpemVkISlcbiAgICAgIDogMDtcbiAgfVxuXG4gIHB1YmxpYyBidWlsZFNhdmVTbmFwc2hvdCgpOiBTYXZlZFByb2dyZXNzIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgY29tcGxldGVkRXhwZWRpdGlvbnM6IHRoaXMuY29tcGxldGVkRXhwZWRpdGlvbnMsXG4gICAgICBiZXN0U3VyZ2VzU3RhYmlsaXplZDogTWF0aC5tYXgodGhpcy5iZXN0U3VyZ2VzU3RhYmlsaXplZCwgdGhpcy5zdXJnZXNTdGFiaWxpemVkKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRTdGFnZSgpOiBTdGFnZUNvbmZpZyB7XG4gICAgcmV0dXJuIFNUQUdFU1tjbGFtcCh0aGlzLnN0YWdlSW5kZXgsIDAsIFNUQUdFUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudFRhc2soKTogTWlzc2lvblRhc2sge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDdXJyZW50U3RhZ2UoKTtcbiAgICByZXR1cm4gc3RhZ2UudGFza3NbY2xhbXAodGhpcy50YXNrSW5kZXgsIDAsIHN0YWdlLnRhc2tzLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsQmxvY2tpbmcoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZ3VpZGVPcGVuO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3RXhwZWRpdGlvbihzaG93VHV0b3JpYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gMTAwO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IDA7XG4gICAgdGhpcy50YXNrSW5kZXggPSAwO1xuICAgIHRoaXMuc3VyZ2VzU3RhYmlsaXplZCA9IDA7XG4gICAgdGhpcy53b25FeHBlZGl0aW9uID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVUYWIgPSAncGhhc2UnO1xuICAgIHRoaXMucmVzZXRTdXJnZSgpO1xuICAgIHRoaXMucHVsc2VXYXZlcyA9IFtdO1xuICAgIHRoaXMucmVzZXRQbGF5ZXJGb3JUYXNrKHRoaXMuZ2V0Q3VycmVudFRhc2soKSk7XG5cbiAgICB0aGlzLmd1aWRlT3BlbiA9IGZhbHNlO1xuICAgIGlmIChzaG93VHV0b3JpYWwpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxPcGVuID0gdHJ1ZTtcbiAgICAgIHRoaXMubGVzc29uT3BlbiA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsT3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5sZXNzb25PcGVuID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldFBsYXllckZvclRhc2sodGFzazogTWlzc2lvblRhc2spOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVRhYiA9IHRhc2sudGFiO1xuICAgIC8vIE9mZnNldCBpbml0aWFsIHBsYXllciBkaWFscyBzbyBldmVyeSB0YXNrIHJlcXVpcmVzIHJlYWwgc2NpZW50aWZpYyB0dW5pbmdcbiAgICB0aGlzLnBsYXllckxvbmdpdHVkZSA9IGNsYW1wKHRhc2sudGFyZ2V0TG9uZ2l0dWRlIC0gMTgsIDQsIDU0KTtcbiAgICB0aGlzLnBsYXllcldpbmRLbWggPSBjbGFtcCh0YXNrLnRhcmdldFdpbmRLbWggLSAxODAwLCA0NDAwLCA5ODAwKTtcbiAgICB0aGlzLnBsYXllckFsdGl0dWRlS20gPSBjbGFtcCh0YXNrLnRhcmdldEFsdGl0dWRlS20gLSAyNiwgMjAsIDEwNSk7XG4gICAgdGhpcy5wbGF5ZXJTcGVjID0gW1xuICAgICAgY2xhbXAodGFzay50YXJnZXRTcGVjWzBdIC0gMjQsIDE1LCA4NSksXG4gICAgICBjbGFtcCh0YXNrLnRhcmdldFNwZWNbMV0gLSAzMiwgMTUsIDg1KSxcbiAgICAgIGNsYW1wKHRhc2sudGFyZ2V0U3BlY1syXSAtIDIyLCAxNSwgODUpLFxuICAgIF07XG4gICAgdGhpcy5zdXJnZUNvb2xkb3duID0gdGFzay5hbGxvd1N1cmdlID8gMi42IDogOTk5O1xuICB9XG5cbiAgcHVibGljIHJlc2V0U3VyZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdXJnZS5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN1cmdlLnRpbWVSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuc3VyZ2Uuc2hpZnREZWx0YURlZyA9IDA7XG4gICAgdGhpcy5zdXJnZS53aW5kQm9vc3RLbWggPSAwO1xuICAgIHRoaXMuc3VyZ2Uuc3BlY1NoaWZ0ID0gWzAsIDAsIDBdO1xuICAgIHRoaXMuc3VyZ2UucHVsc2VBZ2UgPSAwO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJUaGVybWFsU3VyZ2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdXJnZS5hY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnN1cmdlLmFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5zdXJnZS5tYXhEdXJhdGlvbiA9IDE2O1xuICAgIHRoaXMuc3VyZ2UudGltZVJlbWFpbmluZyA9IDE2O1xuICAgIHRoaXMuc3VyZ2Uuc2hpZnREZWx0YURlZyA9IDk7XG4gICAgdGhpcy5zdXJnZS53aW5kQm9vc3RLbWggPSA1MDA7XG4gICAgdGhpcy5zdXJnZS5zcGVjU2hpZnQgPSBbOCwgNiwgMTBdO1xuICAgIHRoaXMuc3VyZ2UucHVsc2VBZ2UgPSAwO1xuICAgIHRoaXMucHVsc2VXYXZlcy5wdXNoKHsgYWdlOiAwLCBtYXhBZ2U6IDIuMiB9KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN1cmdlU3RhcnQ/LigpO1xuICB9XG5cbiAgLy8gRWZmZWN0aXZlIHRhcmdldCB2YWx1ZXMgKGluY2x1ZGluZyBhbnkgYWN0aXZlIFRoZXJtYWwgU3VyZ2Ugc2hpZnQpXG4gIHB1YmxpYyBnZXRFZmZlY3RpdmVUYXJnZXRMb25naXR1ZGUoKTogbnVtYmVyIHtcbiAgICBjb25zdCB0ID0gdGhpcy5nZXRDdXJyZW50VGFzaygpO1xuICAgIHJldHVybiBjbGFtcCh0LnRhcmdldExvbmdpdHVkZSArICh0aGlzLnN1cmdlLmFjdGl2ZSA/IHRoaXMuc3VyZ2Uuc2hpZnREZWx0YURlZyA6IDApLCAwLCA2MCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0RWZmZWN0aXZlVGFyZ2V0V2luZEttaCgpOiBudW1iZXIge1xuICAgIGNvbnN0IHQgPSB0aGlzLmdldEN1cnJlbnRUYXNrKCk7XG4gICAgcmV0dXJuIGNsYW1wKHQudGFyZ2V0V2luZEttaCArICh0aGlzLnN1cmdlLmFjdGl2ZSA/IHRoaXMuc3VyZ2Uud2luZEJvb3N0S21oIDogMCksIDQwMDAsIDEwNTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRFZmZlY3RpdmVUYXJnZXRBbHRpdHVkZUttKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuZ2V0Q3VycmVudFRhc2soKS50YXJnZXRBbHRpdHVkZUttO1xuICB9XG5cbiAgcHVibGljIGdldEVmZmVjdGl2ZVRhcmdldFNwZWMoKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgICBjb25zdCBiYXNlID0gdGhpcy5nZXRDdXJyZW50VGFzaygpLnRhcmdldFNwZWM7XG4gICAgaWYgKCF0aGlzLnN1cmdlLmFjdGl2ZSkgcmV0dXJuIFtiYXNlWzBdLCBiYXNlWzFdLCBiYXNlWzJdXTtcbiAgICByZXR1cm4gW1xuICAgICAgY2xhbXAoYmFzZVswXSArIHRoaXMuc3VyZ2Uuc3BlY1NoaWZ0WzBdLCAxMCwgOTgpLFxuICAgICAgY2xhbXAoYmFzZVsxXSArIHRoaXMuc3VyZ2Uuc3BlY1NoaWZ0WzFdLCAxMCwgOTgpLFxuICAgICAgY2xhbXAoYmFzZVsyXSArIHRoaXMuc3VyZ2Uuc3BlY1NoaWZ0WzJdLCAxMCwgOTgpLFxuICAgIF07XG4gIH1cblxuICBwdWJsaWMgZ2V0RWZmZWN0aXZlVGVtcEMoKTogbnVtYmVyIHtcbiAgICBjb25zdCBiYXNlID0gdGhpcy5nZXRDdXJyZW50VGFzaygpLmJhc2VUZW1wQztcbiAgICByZXR1cm4gYmFzZSArICh0aGlzLnN1cmdlLmFjdGl2ZSA/IDExNSA6IDApO1xuICB9XG5cbiAgLy8gSW5zdHJ1bWVudCBNYXRjaCBDb21wdXRhdGlvbnMgKDAuLjEwMCUpXG4gIHB1YmxpYyBnZXRQaGFzZU1hdGNoUGN0KCk6IG51bWJlciB7XG4gICAgY29uc3QgbG9uRGlmZiA9IE1hdGguYWJzKHRoaXMucGxheWVyTG9uZ2l0dWRlIC0gdGhpcy5nZXRFZmZlY3RpdmVUYXJnZXRMb25naXR1ZGUoKSk7XG4gICAgY29uc3Qgd2luZERpZmYgPSBNYXRoLmFicyh0aGlzLnBsYXllcldpbmRLbWggLSB0aGlzLmdldEVmZmVjdGl2ZVRhcmdldFdpbmRLbWgoKSk7XG4gICAgY29uc3QgbG9uU2NvcmUgPSBjbGFtcCgxIC0gbG9uRGlmZiAvIDIyLCAwLCAxKTtcbiAgICBjb25zdCB3aW5kU2NvcmUgPSBjbGFtcCgxIC0gd2luZERpZmYgLyAyMjAwLCAwLCAxKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCgobG9uU2NvcmUgKiAwLjU4ICsgd2luZFNjb3JlICogMC40MikgKiAxMDApO1xuICB9XG5cbiAgcHVibGljIGdldFNpbGljYXRlTGF5ZXJUZW1wQygpOiBudW1iZXIge1xuICAgIC8vIERlZXBlciBhdG1vc3BoZXJlID0gaG90dGVyOyB1cHBlciBhdG1vc3BoZXJlID0gY29vbGVyXG4gICAgY29uc3Qgbm9ybUFsdCA9ICh0aGlzLnBsYXllckFsdGl0dWRlS20gLSAxNSkgLyAxMDA7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoMTM0MCAtIG5vcm1BbHQgKiA2MjApO1xuICB9XG5cbiAgcHVibGljIGdldENvYmFsdFNjYXR0ZXJQY3QoKTogbnVtYmVyIHtcbiAgICBjb25zdCBhbHREaWZmID0gTWF0aC5hYnModGhpcy5wbGF5ZXJBbHRpdHVkZUttIC0gdGhpcy5nZXRFZmZlY3RpdmVUYXJnZXRBbHRpdHVkZUttKCkpO1xuICAgIC8vIEdhdXNzaWFuIHBlYWsgb2YgUmF5bGVpZ2ggY29iYWx0IHNjYXR0ZXJpbmcgYXJvdW5kIGNvbmRlbnNhdGlvbiBhbHRpdHVkZVxuICAgIGNvbnN0IHNjYXR0ZXIgPSBNYXRoLmV4cCgtKGFsdERpZmYgKiBhbHREaWZmKSAvICgyICogMTYgKiAxNikpO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKGNsYW1wKHNjYXR0ZXIgKiAxMDAsIDUsIDEwMCkpO1xuICB9XG5cbiAgcHVibGljIGdldFNpbGljYXRlTWF0Y2hQY3QoKTogbnVtYmVyIHtcbiAgICBjb25zdCBhbHREaWZmID0gTWF0aC5hYnModGhpcy5wbGF5ZXJBbHRpdHVkZUttIC0gdGhpcy5nZXRFZmZlY3RpdmVUYXJnZXRBbHRpdHVkZUttKCkpO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKGNsYW1wKDEgLSBhbHREaWZmIC8gMzIsIDAsIDEpICogMTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTcGVjdHJvbWV0ZXJNYXRjaFBjdCgpOiBudW1iZXIge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0RWZmZWN0aXZlVGFyZ2V0U3BlYygpO1xuICAgIGNvbnN0IGQwID0gTWF0aC5hYnModGhpcy5wbGF5ZXJTcGVjWzBdIC0gdGFyZ2V0WzBdKTtcbiAgICBjb25zdCBkMSA9IE1hdGguYWJzKHRoaXMucGxheWVyU3BlY1sxXSAtIHRhcmdldFsxXSk7XG4gICAgY29uc3QgZDIgPSBNYXRoLmFicyh0aGlzLnBsYXllclNwZWNbMl0gLSB0YXJnZXRbMl0pO1xuICAgIGNvbnN0IGF2Z0VyciA9IChkMCArIGQxICsgZDIpIC8gMztcbiAgICByZXR1cm4gTWF0aC5yb3VuZChjbGFtcCgxIC0gYXZnRXJyIC8gMzYsIDAsIDEpICogMTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRlbXB0TG9jayh0YWI6IEluc3RydW1lbnRUYWIpOiB7IG9rOiBib29sZWFuOyBtYXRjaFBjdDogbnVtYmVyOyBtZXNzYWdlOiBzdHJpbmcgfSB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgbWF0Y2hQY3Q6IDAsIG1lc3NhZ2U6ICdTdGFydCBhbiBleHBlZGl0aW9uIGZpcnN0LicgfTtcbiAgICB9XG4gICAgY29uc3QgdGFzayA9IHRoaXMuZ2V0Q3VycmVudFRhc2soKTtcbiAgICBpZiAodGFiICE9PSB0YXNrLnRhYikge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICBtYXRjaFBjdDogMCxcbiAgICAgICAgbWVzc2FnZTogYFN3aXRjaCB0byB0aGUgJHt0YXNrLnRhYiA9PT0gJ3BoYXNlJyA/ICdKZXQgTWFwJyA6IHRhc2sudGFiID09PSAnc2lsaWNhdGUnID8gJ1NpbGljYXRlJyA6ICdTcGVjdHJvbWV0ZXInfSB0YWIgZm9yIHRoaXMgc2Nhbi5gLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBsZXQgbWF0Y2hQY3QgPSAwO1xuICAgIGxldCB0aHJlc2hvbGQgPSA4NjtcbiAgICBpZiAodGFiID09PSAncGhhc2UnKSB7XG4gICAgICBtYXRjaFBjdCA9IHRoaXMuZ2V0UGhhc2VNYXRjaFBjdCgpO1xuICAgICAgdGhyZXNob2xkID0gODY7XG4gICAgfSBlbHNlIGlmICh0YWIgPT09ICdzaWxpY2F0ZScpIHtcbiAgICAgIG1hdGNoUGN0ID0gdGhpcy5nZXRTaWxpY2F0ZU1hdGNoUGN0KCk7XG4gICAgICB0aHJlc2hvbGQgPSA4ODtcbiAgICB9IGVsc2Uge1xuICAgICAgbWF0Y2hQY3QgPSB0aGlzLmdldFNwZWN0cm9tZXRlck1hdGNoUGN0KCk7XG4gICAgICB0aHJlc2hvbGQgPSA4NztcbiAgICB9XG5cbiAgICBpZiAobWF0Y2hQY3QgPCB0aHJlc2hvbGQpIHtcbiAgICAgIHRoaXMuaW50ZWdyaXR5ID0gY2xhbXAodGhpcy5pbnRlZ3JpdHkgLSA0LCAwLCAxMDApO1xuICAgICAgaWYgKHRoaXMuaW50ZWdyaXR5IDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hFeHBlZGl0aW9uKGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgbWF0Y2hQY3QsXG4gICAgICAgIG1lc3NhZ2U6IGBBbGlnbm1lbnQgJHttYXRjaFBjdH0lIFx1MjAxNCB0dW5lIGNsb3NlciB0byAke3RocmVzaG9sZH0lKyBiZWZvcmUgbG9ja2luZyFgLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBjb25zdCB3YXNTdXJnZSA9IHRoaXMuc3VyZ2UuYWN0aXZlO1xuICAgIGNvbnN0IGJhc2VQb2ludHMgPSAyNTAgKyBNYXRoLnJvdW5kKChtYXRjaFBjdCAtIHRocmVzaG9sZCkgKiAxMik7XG4gICAgY29uc3Qgc3VyZ2VCb251cyA9IHdhc1N1cmdlID8gMzUwIDogMDtcbiAgICBjb25zdCB0b3RhbFBvaW50cyA9IGJhc2VQb2ludHMgKyBzdXJnZUJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gdG90YWxQb2ludHM7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5pbnRlZ3JpdHkgPSBjbGFtcCh0aGlzLmludGVncml0eSArICh3YXNTdXJnZSA/IDE4IDogOCksIDAsIDEwMCk7XG5cbiAgICBpZiAod2FzU3VyZ2UpIHtcbiAgICAgIHRoaXMuc3VyZ2VzU3RhYmlsaXplZCArPSAxO1xuICAgICAgdGhpcy5iZXN0U3VyZ2VzU3RhYmlsaXplZCA9IE1hdGgubWF4KHRoaXMuYmVzdFN1cmdlc1N0YWJpbGl6ZWQsIHRoaXMuc3VyZ2VzU3RhYmlsaXplZCk7XG4gICAgICB0aGlzLnJlc2V0U3VyZ2UoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3VyZ2VTdGFiaWxpemVkPy4oKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblRhc2tMb2NrZWQ/Lih0b3RhbFBvaW50cywgd2FzU3VyZ2UpO1xuICAgIHRoaXMuYWR2YW5jZVRhc2soKTtcblxuICAgIHJldHVybiB7XG4gICAgICBvazogdHJ1ZSxcbiAgICAgIG1hdGNoUGN0LFxuICAgICAgbWVzc2FnZTogd2FzU3VyZ2VcbiAgICAgICAgPyBgU3VyZ2UgU3RhYmlsaXplZCEgKyR7dG90YWxQb2ludHN9IFNjaWVuY2UgU2NvcmVgXG4gICAgICAgIDogYFRlbGVtZXRyeSBMb2NrZWQgKCR7bWF0Y2hQY3R9JSkhICske3RvdGFsUG9pbnRzfSBTY29yZWAsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRhc2soKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgIGlmICh0aGlzLnRhc2tJbmRleCArIDEgPCBzdGFnZS50YXNrcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudGFza0luZGV4ICs9IDE7XG4gICAgICB0aGlzLnJlc2V0UGxheWVyRm9yVGFzayh0aGlzLmdldEN1cnJlbnRUYXNrKCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YWdlSW5kZXggKyAxIDwgU1RBR0VTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGFnZUluZGV4ICs9IDE7XG4gICAgICB0aGlzLnRhc2tJbmRleCA9IDA7XG4gICAgICBjb25zdCBuZXh0U3RhZ2UgPSB0aGlzLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgICAgdGhpcy5yZXNldFBsYXllckZvclRhc2sodGhpcy5nZXRDdXJyZW50VGFzaygpKTtcbiAgICAgIHRoaXMubGVzc29uT3BlbiA9IHRydWU7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YWdlQ2hhbmdlPy4obmV4dFN0YWdlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmZpbmlzaEV4cGVkaXRpb24odHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaEV4cGVkaXRpb24od29uOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMud29uRXhwZWRpdGlvbiA9IHdvbjtcbiAgICB0aGlzLnJlc2V0U3VyZ2UoKTtcbiAgICBpZiAod29uKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZEV4cGVkaXRpb25zICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5pbnRlZ3JpdHkgKiA1KTtcbiAgICB9XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25HYW1lT3Zlcj8uKHdvbik7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3Qgc2FmZUR0ID0gY2xhbXAoZHQsIDAsIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IHNhZmVEdDtcblxuICAgIC8vIEFuaW1hdGUgc3VwZXJzb25pYyBzaWxpY2F0ZSBnbGFzcyByYWluIHN0cmVha3MgY29udGludW91c2x5IChpbmNsdWRpbmcgdGl0bGUgc2NyZWVuISlcbiAgICBjb25zdCB3aW5kRmFjdG9yID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAncGxheWluZydcbiAgICAgICAgPyB0aGlzLmdldEVmZmVjdGl2ZVRhcmdldFdpbmRLbWgoKSAvIDg3MDBcbiAgICAgICAgOiAxLjA7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdHJlYWtzKSB7XG4gICAgICBzLnggKz0gcy5zcGVlZCAqIHdpbmRGYWN0b3IgKiAwLjYyICogc2FmZUR0O1xuICAgICAgaWYgKHMueCA+IDEuMikge1xuICAgICAgICBzLnggPSAtMS4yIC0gcy5sZW47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSB0aGVybWFsIHNob2Nrd2F2ZSBwdWxzZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wdWxzZVdhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnB1bHNlV2F2ZXNbaV0uYWdlICs9IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLnB1bHNlV2F2ZXNbaV0uYWdlID49IHRoaXMucHVsc2VXYXZlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5wdWxzZVdhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTW9kYWxCbG9ja2luZygpKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gSGFuZGxlIGFjdGl2ZSB0aGVybWFsIHN1cmdlIGNvdW50ZG93biAmIGludGVncml0eSBwcmVzc3VyZVxuICAgIGlmICh0aGlzLnN1cmdlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5zdXJnZS50aW1lUmVtYWluaW5nIC09IHNhZmVEdDtcbiAgICAgIHRoaXMuc3VyZ2UucHVsc2VBZ2UgKz0gc2FmZUR0O1xuICAgICAgaWYgKHRoaXMuc3VyZ2UucHVsc2VBZ2UgPj0gMS4zNSkge1xuICAgICAgICB0aGlzLnN1cmdlLnB1bHNlQWdlID0gMDtcbiAgICAgICAgdGhpcy5wdWxzZVdhdmVzLnB1c2goeyBhZ2U6IDAsIG1heEFnZTogMi4wIH0pO1xuICAgICAgfVxuICAgICAgLy8gR2VudGxlIG9uZ29pbmcgaGVhdCBzdHJlc3MgZHVyaW5nIHN1cmdlXG4gICAgICB0aGlzLmludGVncml0eSA9IGNsYW1wKHRoaXMuaW50ZWdyaXR5IC0gc2FmZUR0ICogMS4xNSwgMCwgMTAwKTtcblxuICAgICAgaWYgKHRoaXMuc3VyZ2UudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuaW50ZWdyaXR5ID0gY2xhbXAodGhpcy5pbnRlZ3JpdHkgLSAyNCwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5yZXNldFN1cmdlKCk7XG4gICAgICAgIHRoaXMuc3VyZ2VDb29sZG93biA9IDQuNTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdXJnZU1pc3NlZD8uKCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmludGVncml0eSA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoRXhwZWRpdGlvbihmYWxzZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmdldEN1cnJlbnRUYXNrKCkuYWxsb3dTdXJnZSkge1xuICAgICAgdGhpcy5zdXJnZUNvb2xkb3duIC09IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLnN1cmdlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJUaGVybWFsU3VyZ2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHTE9TU0FSWV9FTlRSSUVTLCBTVEFHRVMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgTWV0ZW9yb2xvZ3lTaW0gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBJbnN0cnVtZW50VGFiLCBQb3B1cExlc3NvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydENsaWNrZWQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydENsaWNrZWQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25QbGF5U2Z4OiAobmFtZTogJ2NsaWNrJyB8ICdzY2FuJyB8ICdsb2NrJyB8ICdlcnJvcicgfCAnY2xlYXInKSA9PiB2b2lkO1xuICBvblRhYlN3aXRjaGVkOiAodGFiOiBJbnN0cnVtZW50VGFiKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ29uc29sZVVJIHtcbiAgcHJpdmF0ZSBzaW06IE1ldGVvcm9sb2d5U2ltO1xuICBwcml2YXRlIGNiOiBVSUNhbGxiYWNrcztcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBJZHggPSAwO1xuICBwcml2YXRlIGZlZWRiYWNrVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgc3RhZ2VCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhZ2UtYmFkZ2UnKSE7XG4gIHByaXZhdGUgc3RhZ2VOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFnZS1uYW1lJykhO1xuICBwcml2YXRlIHRhc2tUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10YXNrLXRleHQnKSE7XG4gIHByaXZhdGUgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaW50ZWdyaXR5RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaW50ZWdyaXR5LWZpbGwnKSE7XG4gIHByaXZhdGUgaW50ZWdyaXR5VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaW50ZWdyaXR5LXRleHQnKSE7XG4gIHByaXZhdGUgbXV0ZUljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uJykhO1xuXG4gIHByaXZhdGUgc3VyZ2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VyZ2UtYmFubmVyJykhO1xuICBwcml2YXRlIHN1cmdlVGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VyZ2UtdGltZXInKSE7XG4gIHByaXZhdGUgc3VyZ2VEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1cmdlLWRlc2MnKSE7XG5cbiAgcHJpdmF0ZSBwbGFuZXRSZWFkb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5ldC1yZWFkb3V0JykhO1xuICBwcml2YXRlIHBsYW5ldFRlbGVtZXRyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuZXQtdGVsZW1ldHJ5JykhO1xuICBwcml2YXRlIHBsYW5ldEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhbmV0LWhpbnQnKSE7XG4gIHByaXZhdGUgcGhhc2VEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLWRvY2snKSE7XG4gIHByaXZhdGUgcGhhc2VTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2Utc3RhdHVzJykhO1xuICBwcml2YXRlIGluc3RydW1lbnREb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3RydW1lbnQtZG9jaycpITtcblxuICBwcml2YXRlIHRhYkJ0bnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudGFiLWJ0bicpKTtcbiAgcHJpdmF0ZSB0YWJQYW5lbHM6IFJlY29yZDxJbnN0cnVtZW50VGFiLCBIVE1MRWxlbWVudD4gPSB7XG4gICAgcGhhc2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItcGhhc2UnKSEsXG4gICAgc2lsaWNhdGU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItc2lsaWNhdGUnKSEsXG4gICAgc3BlY3Ryb21ldGVyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLXNwZWN0cm9tZXRlcicpISxcbiAgfTtcblxuICAvLyBTbGlkZXJzICYgcmVhZG91dHNcbiAgcHJpdmF0ZSBzbGlkZXJMb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWxvbmdpdHVkZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsTG9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1sb25naXR1ZGUnKSE7XG4gIHByaXZhdGUgc2xpZGVyV2luZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItd2luZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsV2luZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd2luZCcpITtcbiAgcHJpdmF0ZSB2YWxQaGFzZU1hdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1waGFzZS1tYXRjaCcpITtcbiAgcHJpdmF0ZSBiYXJQaGFzZU1hdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1waGFzZS1tYXRjaCcpITtcbiAgcHJpdmF0ZSBidG5Mb2NrUGhhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2stcGhhc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNsaWRlckFsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYWx0aXR1ZGUnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbEFsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYWx0aXR1ZGUnKSE7XG4gIHByaXZhdGUgdmFsTGF5ZXJUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1sYXllci10ZW1wJykhO1xuICBwcml2YXRlIHZhbFNjYXR0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNjYXR0ZXInKSE7XG4gIHByaXZhdGUgdmFsU2lsaWNhdGVNYXRjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2lsaWNhdGUtbWF0Y2gnKSE7XG4gIHByaXZhdGUgYmFyU2lsaWNhdGVNYXRjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItc2lsaWNhdGUtbWF0Y2gnKSE7XG4gIHByaXZhdGUgYnRuTG9ja1NpbGljYXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb2NrLXNpbGljYXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJJcjEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWlyMScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVySXIyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1pcjInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlcklyMyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItaXIzJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxJcjEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWlyMScpITtcbiAgcHJpdmF0ZSB2YWxJcjIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWlyMicpITtcbiAgcHJpdmF0ZSB2YWxJcjMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWlyMycpITtcbiAgcHJpdmF0ZSB2YWxTcGVjVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc3BlYy10ZW1wJykhO1xuICBwcml2YXRlIHZhbFNwZWNNYXRjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc3BlYy1tYXRjaCcpITtcbiAgcHJpdmF0ZSBiYXJTcGVjTWF0Y2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXNwZWMtbWF0Y2gnKSE7XG4gIHByaXZhdGUgYnRuTG9ja1NwZWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2stc3BlYycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZmVlZGJhY2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLWZlZWRiYWNrJykhO1xuXG4gIC8vIE92ZXJsYXlzICYgTm9uLW9jY2x1ZGluZyBFZHUgRG9ja1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRpdGxlSGlnaHNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpZ2hzY29yZScpITtcblxuICBwcml2YXRlIGVkdURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LWRvY2snKSE7XG4gIHByaXZhdGUgZWR1QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LWJhZGdlJykhO1xuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGJ0bkVkdVByZXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVkdS1wcmV2JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRWR1TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWR1LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5FZHVEaXNtaXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lZHUtZGlzbWlzcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ3VpZGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ3VpZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWxpc3QnKSE7XG5cbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1iYWRnZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWJvZHknKSE7XG4gIHByaXZhdGUgc3VtbWFyeVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc2NvcmUnKSE7XG4gIHByaXZhdGUgc3VtbWFyeUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1iZXN0JykhO1xuICBwcml2YXRlIHN1bW1hcnlTdXJnZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zdXJnZXMnKSE7XG4gIHByaXZhdGUgc3VtbWFyeUZhY3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktZmFjdHMnKSE7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBNZXRlb3JvbG9neVNpbSwgY2I6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5jYiA9IGNiO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgR0xPU1NBUllfRU5UUklFUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZ3VpZGUtaXRlbSc7XG4gICAgICBjb25zdCB0ZXJtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0ZXJtLmNsYXNzTmFtZSA9ICdndWlkZS10ZXJtJztcbiAgICAgIHRlcm0udGV4dENvbnRlbnQgPSBlbnRyeS50ZXJtO1xuICAgICAgY29uc3QgZGVmID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkZWYuY2xhc3NOYW1lID0gJ2d1aWRlLWRlZic7XG4gICAgICBkZWYudGV4dENvbnRlbnQgPSBlbnRyeS5kZWZpbml0aW9uO1xuICAgICAgY2FyZC5hcHBlbmQodGVybSwgZGVmKTtcbiAgICAgIHRoaXMuZ3VpZGVMaXN0LmFwcGVuZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgJiBTdW1tYXJ5IGFjdGlvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRDbGlja2VkKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNiLm9uUmVzdGFydENsaWNrZWQoKTtcbiAgICB9KTtcblxuICAgIC8vIEd1aWRlIG9wZW4vY2xvc2VcbiAgICBjb25zdCBvcGVuR3VpZGUgPSAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmd1aWRlT3BlbiA9IHRydWU7XG4gICAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9O1xuICAgIGNvbnN0IGNsb3NlR3VpZGUgPSAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmd1aWRlT3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5ndWlkZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgb3Blbkd1aWRlKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWd1aWRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgb3Blbkd1aWRlKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktZ3VpZGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBvcGVuR3VpZGUpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZUd1aWRlKTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlSWNvbihtdXRlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBOb24tb2NjbHVkaW5nIEVkdSBEb2NrIChUdXRvcmlhbCAmIENvbmNlcHQgTGVzc29uKVxuICAgIHRoaXMuYnRuRWR1RGlzbWlzcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5oaWRlRWR1RG9jaygpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuRWR1UHJldi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5U2Z4KCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMuc2ltLnR1dG9yaWFsT3BlbiAmJiB0aGlzLnR1dG9yaWFsU3RlcElkeCA+IDApIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJZHgtLTtcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmJ0bkVkdU5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGlmICh0aGlzLnNpbS50dXRvcmlhbE9wZW4pIHtcbiAgICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwSWR4ICsgMSA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwSWR4Kys7XG4gICAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNpbS50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnNob3dMZXNzb24odGhpcy5zaW0uZ2V0Q3VycmVudFN0YWdlKCkubGVzc29uKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5oaWRlRWR1RG9jaygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSW5zdHJ1bWVudCB0YWJzXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50YWJCdG5zKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRhYiA9IGJ0bi5kYXRhc2V0LnRhYiBhcyBJbnN0cnVtZW50VGFiO1xuICAgICAgICBpZiAoIXRoaXMuc2ltLmdldEN1cnJlbnRTdGFnZSgpLnVubG9ja2VkVGFicy5pbmNsdWRlcyh0YWIpKSB7XG4gICAgICAgICAgdGhpcy5jYi5vblBsYXlTZngoJ2Vycm9yJyk7XG4gICAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ0NvbXBsZXRlIHRoZSBjdXJyZW50IHNoaWZ0IHRvIHVubG9jayB0aGlzIGluc3RydW1lbnQuJywgJ2VycicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmNiLm9uUGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zaW0uYWN0aXZlVGFiID0gdGFiO1xuICAgICAgICB0aGlzLmNiLm9uVGFiU3dpdGNoZWQodGFiKTtcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBJbnN0cnVtZW50IHNsaWRlcnNcbiAgICB0aGlzLnNsaWRlckxvbi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnBsYXllckxvbmdpdHVkZSA9IE51bWJlcih0aGlzLnNsaWRlckxvbi52YWx1ZSk7XG4gICAgICB0aGlzLmNiLm9uUGxheVNmeCgnc2NhbicpO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJXaW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0ucGxheWVyV2luZEttaCA9IE51bWJlcih0aGlzLnNsaWRlcldpbmQudmFsdWUpO1xuICAgICAgdGhpcy5jYi5vblBsYXlTZngoJ3NjYW4nKTtcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyQWx0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0ucGxheWVyQWx0aXR1ZGVLbSA9IE51bWJlcih0aGlzLnNsaWRlckFsdC52YWx1ZSk7XG4gICAgICB0aGlzLmNiLm9uUGxheVNmeCgnc2NhbicpO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBvblNwZWNJbnB1dCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnBsYXllclNwZWMgPSBbXG4gICAgICAgIE51bWJlcih0aGlzLnNsaWRlcklyMS52YWx1ZSksXG4gICAgICAgIE51bWJlcih0aGlzLnNsaWRlcklyMi52YWx1ZSksXG4gICAgICAgIE51bWJlcih0aGlzLnNsaWRlcklyMy52YWx1ZSksXG4gICAgICBdO1xuICAgICAgdGhpcy5jYi5vblBsYXlTZngoJ3NjYW4nKTtcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH07XG4gICAgdGhpcy5zbGlkZXJJcjEuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvblNwZWNJbnB1dCk7XG4gICAgdGhpcy5zbGlkZXJJcjIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvblNwZWNJbnB1dCk7XG4gICAgdGhpcy5zbGlkZXJJcjMuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvblNwZWNJbnB1dCk7XG5cbiAgICAvLyBMb2NrIC8gQ2FsaWJyYXRlIGJ1dHRvbnNcbiAgICBjb25zdCBoYW5kbGVMb2NrID0gKHRhYjogSW5zdHJ1bWVudFRhYikgPT4ge1xuICAgICAgY29uc3QgcmVzID0gdGhpcy5zaW0uYXR0ZW1wdExvY2sodGFiKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKHJlcy5tZXNzYWdlLCByZXMub2sgPyAnb2snIDogJ2VycicpO1xuICAgICAgdGhpcy5jYi5vblBsYXlTZngocmVzLm9rID8gJ2xvY2snIDogJ2Vycm9yJyk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuTG9ja1BoYXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlTG9jaygncGhhc2UnKSk7XG4gICAgdGhpcy5idG5Mb2NrU2lsaWNhdGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBoYW5kbGVMb2NrKCdzaWxpY2F0ZScpKTtcbiAgICB0aGlzLmJ0bkxvY2tTcGVjLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlTG9jaygnc3BlY3Ryb21ldGVyJykpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlSWNvbi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1MjcxNScgOiAnXHUyNjZBJztcbiAgfVxuXG4gIHB1YmxpYyBvcGVuVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJZHggPSAwO1xuICAgIHRoaXMuc2ltLnR1dG9yaWFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5zaW0ubGVzc29uT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgdGhpcy5lZHVEb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwSWR4XTtcbiAgICB0aGlzLmVkdUJhZGdlLnRleHRDb250ZW50ID0gYFRVVE9SSUFMICR7dGhpcy50dXRvcmlhbFN0ZXBJZHggKyAxfS8ke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMuZWR1VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMuZWR1Qm9keS50ZXh0Q29udGVudCA9IHN0ZXAuY2FsbG91dDtcbiAgICB0aGlzLmJ0bkVkdVByZXYuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy50dXRvcmlhbFN0ZXBJZHggPT09IDApO1xuICAgIHRoaXMuYnRuRWR1TmV4dC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcElkeCArIDEgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggPyAnTmV4dCcgOiAnR290IEl0JztcbiAgICB0aGlzLmJ0bkVkdURpc21pc3MuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0xlc3NvbihsZXNzb246IFBvcHVwTGVzc29uKTogdm9pZCB7XG4gICAgdGhpcy5zaW0udHV0b3JpYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zaW0ubGVzc29uT3BlbiA9IHRydWU7XG4gICAgdGhpcy5lZHVCYWRnZS50ZXh0Q29udGVudCA9IGxlc3Nvbi5iYWRnZTtcbiAgICB0aGlzLmVkdVRpdGxlLnRleHRDb250ZW50ID0gbGVzc29uLnRpdGxlO1xuICAgIHRoaXMuZWR1Qm9keS50ZXh0Q29udGVudCA9IGxlc3Nvbi5hbmFsb2d5O1xuICAgIHRoaXMuYnRuRWR1UHJldi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bkVkdU5leHQudGV4dENvbnRlbnQgPSAnR290IEl0JztcbiAgICB0aGlzLmJ0bkVkdURpc21pc3MuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lZHVEb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlRWR1RG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnNpbS5sZXNzb25PcGVuID0gZmFsc2U7XG4gICAgdGhpcy5lZHVEb2NrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHdpbmRvdy5kaXNwYXRjaEV2ZW50KG5ldyBFdmVudCgncmVzaXplJykpO1xuICB9XG5cbiAgcHVibGljIHNob3dHYW1lT3Zlcih3b246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN1bW1hcnlCYWRnZS50ZXh0Q29udGVudCA9IHdvbiA/ICdFWFBFRElUSU9OIENPTVBMRVRFJyA6ICdTRU5TT1JTIE9WRVJMT0FERUQnO1xuICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gd29uXG4gICAgICA/ICdIRCAxODk3MzNiIFdlYXRoZXIgUmVwb3J0IExvZ2dlZCEnXG4gICAgICA6ICdUaGVybWFsIFN1cmdlIE92ZXJ3aGVsbWVkIFNlbnNvcnMnO1xuICAgIHRoaXMuc3VtbWFyeUJvZHkudGV4dENvbnRlbnQgPSB3b25cbiAgICAgID8gJ091dHN0YW5kaW5nIG1ldGVvcm9sb2d5IHdvcmshIFlvdSBkZWNvZGVkIHRoZSBzaGlmdGVkIGluZnJhcmVkIHBoYXNlIGN1cnZlLCBwaW5wb2ludGVkIHRoZSBjb2JhbHQgc2lsaWNhdGUtZ2xhc3MgcmFpbiBkZWNrLCBhbmQgY2FsaWJyYXRlZCB0aGUgVGhlcm1hbCBTcGVjdHJvbWV0ZXIgdGhyb3VnaCBzdXBlcnNvbmljIHN1cmdlcy4nXG4gICAgICA6ICdUaGUgc2NvcmNoaW5nIDEsMjUwXHUwMEIwQyB0aGVybWFsIHN1cmdlcyBkcmFpbmVkIHlvdXIgU2Vuc29yIEludGVncml0eS4gUmV2aWV3IHRoZSBGaWVsZCBHdWlkZSBhbmQgbGF1bmNoIGEgZnJlc2ggb3JiaXRhbCBzY2FuISc7XG4gICAgdGhpcy5zdW1tYXJ5U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc2NvcmUpO1xuICAgIHRoaXMuc3VtbWFyeUJlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uaGlnaFNjb3JlKTtcbiAgICB0aGlzLnN1bW1hcnlTdXJnZXMudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc3VyZ2VzU3RhYmlsaXplZCk7XG4gICAgdGhpcy5zdW1tYXJ5RmFjdHMudGV4dENvbnRlbnQgPVxuICAgICAgJ0tleSBEaXNjb3Zlcnk6IEhEIDE4OTczM2JcdTIwMTlzIGRlZXAgY29iYWx0LWJsdWUgaHVlIGlzIHNjYXR0ZXJlZCBieSB0aW55IG1vbHRlbiBzaWxpY2F0ZSBnbGFzcyBkcm9wbGV0cyByYWNpbmcgc2lkZXdheXMgYXQgfjgsNzAwIGttL2ggKE1hY2ggNyksIHB1c2hpbmcgaXRzIGhvdHRlc3QgaW5mcmFyZWQgc3BvdCBmYXIgZWFzdCBvZiB0aGUgc3Vic3RlbGxhciBwb2ludC4nO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dGZWVkYmFjayhtc2c6IHN0cmluZywgdG9uZTogJ29rJyB8ICdlcnInIHwgJ2luZm8nID0gJ2luZm8nKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0VsLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZmVlZGJhY2tFbC5jbGFzc05hbWUgPSBgY29uc29sZS1mZWVkYmFjayAke3RvbmUgPT09ICdpbmZvJyA/ICcnIDogdG9uZX1gO1xuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5mZWVkYmFja0VsLnRleHRDb250ZW50ID0gJyc7XG4gICAgfSwgMzQwMCk7XG4gIH1cblxuICBwdWJsaWMgc3luY0FsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc1RpdGxlID0gdGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudGl0bGVIaWdoc2NvcmUudGV4dENvbnRlbnQgPSBgQmVzdCBTY29yZTogJHt0aGlzLnNpbS5oaWdoU2NvcmV9YDtcblxuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMucGxhbmV0UmVhZG91dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICB0aGlzLnBsYW5ldEhpbnQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyB8fCB0aGlzLnNpbS5hY3RpdmVUYWIgIT09ICdwaGFzZScpO1xuICAgIHRoaXMucGhhc2VEb2NrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuaW5zdHJ1bWVudERvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG5cbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBpZiAoIWlzUGxheWluZykge1xuICAgICAgdGhpcy5zdXJnZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWR1RG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuc2ltLmdldEN1cnJlbnRTdGFnZSgpO1xuICAgIGNvbnN0IHRhc2sgPSB0aGlzLnNpbS5nZXRDdXJyZW50VGFzaygpO1xuXG4gICAgLy8gVG9wIEhVRFxuICAgIHRoaXMuc3RhZ2VCYWRnZS50ZXh0Q29udGVudCA9IGBTSElGVCAke3N0YWdlLmluZGV4ICsgMX0vJHtTVEFHRVMubGVuZ3RofWA7XG4gICAgdGhpcy5zdGFnZU5hbWUudGV4dENvbnRlbnQgPSBzdGFnZS5uYW1lO1xuICAgIHRoaXMudGFza1RleHQudGV4dENvbnRlbnQgPSB0YXNrLnByb21wdDtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc2NvcmUpO1xuXG4gICAgY29uc3QgaW50ZWcgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLmludGVncml0eSk7XG4gICAgdGhpcy5pbnRlZ3JpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7aW50ZWd9JWA7XG4gICAgdGhpcy5pbnRlZ3JpdHlGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBpbnRlZyA8IDM1KTtcbiAgICB0aGlzLmludGVncml0eVRleHQudGV4dENvbnRlbnQgPSBgJHtpbnRlZ30lYDtcblxuICAgIC8vIFN1cmdlIGJhbm5lclxuICAgIHRoaXMuc3VyZ2VCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXRoaXMuc2ltLnN1cmdlLmFjdGl2ZSk7XG4gICAgaWYgKHRoaXMuc2ltLnN1cmdlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5zdXJnZVRpbWVyLnRleHRDb250ZW50ID0gYCR7TWF0aC5tYXgoMCwgdGhpcy5zaW0uc3VyZ2UudGltZVJlbWFpbmluZykudG9GaXhlZCgxKX1zYDtcbiAgICAgIHRoaXMuc3VyZ2VEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgdGFzay50YWIgPT09ICdwaGFzZSdcbiAgICAgICAgICA/ICdIb3RzcG90IHB1c2hlZCBmdXJ0aGVyIGVhc3QhIFJlLWFpbSByZXRpY2xlICYgTG9jayBUZWxlbWV0cnkhJ1xuICAgICAgICAgIDogJ0luZnJhcmVkIHNwaWtlIGRldGVjdGVkISBSZWNhbGlicmF0ZSB0aGUgVGhlcm1hbCBTcGVjdHJvbWV0ZXIhJztcbiAgICB9XG5cbiAgICAvLyBQbGFuZXQgbGl2ZSB0ZWxlbWV0cnkgY2hpcFxuICAgIGNvbnN0IGVmZldpbmQgPSB0aGlzLnNpbS5nZXRFZmZlY3RpdmVUYXJnZXRXaW5kS21oKCk7XG4gICAgY29uc3QgbWFjaCA9IChlZmZXaW5kIC8gMTIzNSkudG9GaXhlZCgxKTtcbiAgICBjb25zdCBlZmZUZW1wID0gdGhpcy5zaW0uZ2V0RWZmZWN0aXZlVGVtcEMoKTtcbiAgICB0aGlzLnBsYW5ldFRlbGVtZXRyeS50ZXh0Q29udGVudCA9IGBKRVQ6ICR7ZWZmV2luZC50b0xvY2FsZVN0cmluZygpfSBrbS9oIChNYWNoICR7bWFjaH0pIFx1MDBCNyAke2VmZlRlbXAudG9Mb2NhbGVTdHJpbmcoKX1cdTAwQjBDYDtcblxuICAgIC8vIFBoYXNlIGN1cnZlIGhlYWRlclxuICAgIHRoaXMucGhhc2VTdGF0dXMudGV4dENvbnRlbnQgPSBgWU9VUiBNT0RFTDogKyR7dGhpcy5zaW0ucGxheWVyTG9uZ2l0dWRlfVx1MDBCMEVgO1xuXG4gICAgLy8gVGFicyBzdGF0ZVxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudGFiQnRucykge1xuICAgICAgY29uc3QgdGFiID0gYnRuLmRhdGFzZXQudGFiIGFzIEluc3RydW1lbnRUYWI7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHN0YWdlLnVubG9ja2VkVGFicy5pbmNsdWRlcyh0YWIpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICF1bmxvY2tlZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uYWN0aXZlVGFiID09PSB0YWIpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2F0dGVudGlvbicsIHVubG9ja2VkICYmIHRhc2sudGFiID09PSB0YWIgJiYgdGhpcy5zaW0uYWN0aXZlVGFiICE9PSB0YWIpO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1zZWxlY3RlZCcsIFN0cmluZyh0aGlzLnNpbS5hY3RpdmVUYWIgPT09IHRhYikpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyh0aGlzLnRhYlBhbmVscykgYXMgSW5zdHJ1bWVudFRhYltdKSB7XG4gICAgICB0aGlzLnRhYlBhbmVsc1trZXldLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLmFjdGl2ZVRhYiA9PT0ga2V5KTtcbiAgICB9XG5cbiAgICAvLyBUYWIgMTogUGhhc2UgJiBKZXRcbiAgICB0aGlzLnNsaWRlckxvbi52YWx1ZSA9IFN0cmluZyh0aGlzLnNpbS5wbGF5ZXJMb25naXR1ZGUpO1xuICAgIHRoaXMudmFsTG9uLnRleHRDb250ZW50ID0gYCske3RoaXMuc2ltLnBsYXllckxvbmdpdHVkZX1cdTAwQjBFYDtcbiAgICB0aGlzLnNsaWRlcldpbmQudmFsdWUgPSBTdHJpbmcodGhpcy5zaW0ucGxheWVyV2luZEttaCk7XG4gICAgY29uc3QgcGxNYWNoID0gKHRoaXMuc2ltLnBsYXllcldpbmRLbWggLyAxMjM1KS50b0ZpeGVkKDEpO1xuICAgIHRoaXMudmFsV2luZC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnBsYXllcldpbmRLbWgudG9Mb2NhbGVTdHJpbmcoKX0ga20vaCBcdTAwQjcgTWFjaCAke3BsTWFjaH1gO1xuICAgIGNvbnN0IHBoYXNlTWF0Y2ggPSB0aGlzLnNpbS5nZXRQaGFzZU1hdGNoUGN0KCk7XG4gICAgdGhpcy52YWxQaGFzZU1hdGNoLnRleHRDb250ZW50ID0gYCR7cGhhc2VNYXRjaH0lYDtcbiAgICB0aGlzLmJhclBoYXNlTWF0Y2guc3R5bGUud2lkdGggPSBgJHtwaGFzZU1hdGNofSVgO1xuICAgIHRoaXMuYnRuTG9ja1BoYXNlLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgcGhhc2VNYXRjaCA+PSA4NiAmJiB0YXNrLnRhYiA9PT0gJ3BoYXNlJyk7XG5cbiAgICAvLyBUYWIgMjogU2lsaWNhdGVcbiAgICB0aGlzLnNsaWRlckFsdC52YWx1ZSA9IFN0cmluZyh0aGlzLnNpbS5wbGF5ZXJBbHRpdHVkZUttKTtcbiAgICB0aGlzLnZhbEFsdC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnBsYXllckFsdGl0dWRlS219IGttYDtcbiAgICB0aGlzLnZhbExheWVyVGVtcC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLmdldFNpbGljYXRlTGF5ZXJUZW1wQygpLnRvTG9jYWxlU3RyaW5nKCl9XHUwMEIwQ2A7XG4gICAgdGhpcy52YWxTY2F0dGVyLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uZ2V0Q29iYWx0U2NhdHRlclBjdCgpfSVgO1xuICAgIGNvbnN0IHNpbE1hdGNoID0gdGhpcy5zaW0uZ2V0U2lsaWNhdGVNYXRjaFBjdCgpO1xuICAgIHRoaXMudmFsU2lsaWNhdGVNYXRjaC50ZXh0Q29udGVudCA9IGAke3NpbE1hdGNofSVgO1xuICAgIHRoaXMuYmFyU2lsaWNhdGVNYXRjaC5zdHlsZS53aWR0aCA9IGAke3NpbE1hdGNofSVgO1xuICAgIHRoaXMuYnRuTG9ja1NpbGljYXRlLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5Jywgc2lsTWF0Y2ggPj0gODggJiYgdGFzay50YWIgPT09ICdzaWxpY2F0ZScpO1xuXG4gICAgLy8gVGFiIDM6IFNwZWN0cm9tZXRlclxuICAgIHRoaXMuc2xpZGVySXIxLnZhbHVlID0gU3RyaW5nKHRoaXMuc2ltLnBsYXllclNwZWNbMF0pO1xuICAgIHRoaXMuc2xpZGVySXIyLnZhbHVlID0gU3RyaW5nKHRoaXMuc2ltLnBsYXllclNwZWNbMV0pO1xuICAgIHRoaXMuc2xpZGVySXIzLnZhbHVlID0gU3RyaW5nKHRoaXMuc2ltLnBsYXllclNwZWNbMl0pO1xuICAgIHRoaXMudmFsSXIxLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ucGxheWVyU3BlY1swXX0lYDtcbiAgICB0aGlzLnZhbElyMi50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnBsYXllclNwZWNbMV19JWA7XG4gICAgdGhpcy52YWxJcjMudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5wbGF5ZXJTcGVjWzJdfSVgO1xuICAgIHRoaXMudmFsU3BlY1RlbXAudGV4dENvbnRlbnQgPSBgJHtlZmZUZW1wLnRvTG9jYWxlU3RyaW5nKCl9XHUwMEIwQ2A7XG4gICAgY29uc3Qgc3BlY01hdGNoID0gdGhpcy5zaW0uZ2V0U3BlY3Ryb21ldGVyTWF0Y2hQY3QoKTtcbiAgICB0aGlzLnZhbFNwZWNNYXRjaC50ZXh0Q29udGVudCA9IGAke3NwZWNNYXRjaH0lYDtcbiAgICB0aGlzLmJhclNwZWNNYXRjaC5zdHlsZS53aWR0aCA9IGAke3NwZWNNYXRjaH0lYDtcbiAgICB0aGlzLmJ0bkxvY2tTcGVjLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5Jywgc3BlY01hdGNoID49IDg3ICYmIHRhc2sudGFiID09PSAnc3BlY3Ryb21ldGVyJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFBoYXNlQ3VydmVSZW5kZXJlciwgUGxhbmV0UmVuZGVyZXIsIFNwZWN0cm9tZXRlclJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIE1ldGVvcm9sb2d5U2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgU2F2ZWRQcm9ncmVzcyB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ29uc29sZVVJIH0gZnJvbSAnLi91aSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBjYW52YXMgbGFiZWxzIHJlbmRlciB3aXRoIENoYWtyYVBldGNoL1NwYWNlTW9ub1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtkb2N1bWVudC5mb250cy5yZWFkeSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgNDAwKSldKTtcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdjZ3RfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gIH0pO1xuXG4gIGxldCBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuICBsZXQgYXVkaW9TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3QgbG9hZEF1ZGlvUHJvbWlzZSA9IGF1ZGlvXG4gICAgLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9vcmJpdGFsLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHNjYW46ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW4ud2F2JyxcbiAgICAgIGxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2sud2F2JyxcbiAgICAgIHN1cmdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdXJnZS53YXYnLFxuICAgICAgY2xlYXI6ICdhc3NldHMvYXVkaW8vc2Z4X2NsZWFyLndhdicsXG4gICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgICB9KVxuICAgIC50aGVuKCgpID0+IHtcbiAgICAgIGF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICB9KVxuICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBLZWVwIHJ1bm5pbmcgc2lsZW50bHkgaWYgYXVkaW8gZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRcbiAgICB9KTtcblxuICBjb25zdCB1bmxvY2tBbmRTdGFydEJnbSA9ICgpID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBpZiAoIWF1ZGlvU3RhcnRlZCkge1xuICAgICAgYXVkaW9TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHN0YXJ0TXVzaWMgPSAoKSA9PiB7XG4gICAgICAgIGlmICghYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICAgICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgaWYgKGF1ZGlvTG9hZGVkKSBzdGFydE11c2ljKCk7XG4gICAgICBlbHNlIGxvYWRBdWRpb1Byb21pc2UudGhlbihzdGFydE11c2ljKTtcbiAgICB9XG4gIH07XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrQW5kU3RhcnRCZ20sIHsgb25jZTogdHJ1ZSB9KTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tBbmRTdGFydEJnbSwgeyBvbmNlOiB0cnVlIH0pO1xuXG4gIGNvbnN0IHBsYW5ldENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuZXQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIGNvbnN0IHBoYXNlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBjb25zdCBzcGVjQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWMtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgY29uc3QgcGxhbmV0UmVuZGVyZXIgPSBuZXcgUGxhbmV0UmVuZGVyZXIocGxhbmV0Q2FudmFzKTtcbiAgY29uc3QgcGhhc2VSZW5kZXJlciA9IG5ldyBQaGFzZUN1cnZlUmVuZGVyZXIocGhhc2VDYW52YXMpO1xuICBjb25zdCBzcGVjUmVuZGVyZXIgPSBuZXcgU3BlY3Ryb21ldGVyUmVuZGVyZXIoc3BlY0NhbnZhcyk7XG5cbiAgbGV0IHVpITogQ29uc29sZVVJO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBNZXRlb3JvbG9neVNpbSh7XG4gICAgb25TdGFnZUNoYW5nZTogKHN0YWdlKSA9PiB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGVhcicsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgdWkuc2hvd0xlc3NvbihzdGFnZS5sZXNzb24pO1xuICAgICAgc2F2ZVN0YXRlKCdjb2JhbHRfcHJvZ3Jlc3MnLCBzaW0uYnVpbGRTYXZlU25hcHNob3QoKSkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgcmVzaXplQWxsKCk7XG4gICAgfSxcbiAgICBvblN1cmdlU3RhcnQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ3N1cmdlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIHVpLnNob3dGZWVkYmFjaygnVEhFUk1BTCBTVVJHRSEgU3VwZXJzb25pYyBob3RzcG90IHNoaWZ0ZWQgXHUyMDE0IHJlY2FsaWJyYXRlIScsICdlcnInKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgIH0sXG4gICAgb25TdXJnZVN0YWJpbGl6ZWQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsZWFyJywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgIH0sXG4gICAgb25TdXJnZU1pc3NlZDogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNmeCgnZXJyb3InLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgIHVpLnNob3dGZWVkYmFjaygnVGhlcm1hbCBTdXJnZSBoaXQhIFNlbnNvciBJbnRlZ3JpdHkgZGFtYWdlZC4nLCAnZXJyJyk7XG4gICAgfSxcbiAgICBvblRhc2tMb2NrZWQ6ICgpID0+IHtcbiAgICAgIHNhdmVTdGF0ZSgnY29iYWx0X3Byb2dyZXNzJywgc2ltLmJ1aWxkU2F2ZVNuYXBzaG90KCkpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICAgIG9uR2FtZU92ZXI6ICh3b24pID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngod29uID8gJ2NsZWFyJyA6ICdlcnJvcicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgdWkuc2hvd0dhbWVPdmVyKHdvbik7XG4gICAgICBzYXZlU3RhdGUoJ2NvYmFsdF9wcm9ncmVzcycsIHNpbS5idWlsZFNhdmVTbmFwc2hvdCgpKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkgPSBuZXcgQ29uc29sZVVJKHNpbSwge1xuICAgIG9uU3RhcnRDbGlja2VkOiAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLnN0YXJ0TmV3RXhwZWRpdGlvbih0cnVlKTtcbiAgICAgIHVpLm9wZW5UdXRvcmlhbCgpO1xuICAgICAgdWkuc3luY0FsbCgpO1xuICAgICAgcmVzaXplQWxsKCk7XG4gICAgfSxcbiAgICBvblJlc3RhcnRDbGlja2VkOiAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLnN0YXJ0TmV3RXhwZWRpdGlvbihmYWxzZSk7XG4gICAgICB1aS5zaG93TGVzc29uKHNpbS5nZXRDdXJyZW50U3RhZ2UoKS5sZXNzb24pO1xuICAgICAgdWkuc3luY0FsbCgpO1xuICAgICAgcmVzaXplQWxsKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGlmICghbXV0ZWQgJiYgYXVkaW9Mb2FkZWQpIHtcbiAgICAgICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogMjUwIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgb25QbGF5U2Z4OiAobmFtZSkgPT4ge1xuICAgICAgaWYgKGF1ZGlvTG9hZGVkICYmICFhdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeChuYW1lLCB7IHZvbHVtZTogbmFtZSA9PT0gJ3NjYW4nID8gMC4yMiA6IDAuNiwgaml0dGVyOiBuYW1lID09PSAnc2NhbicgPyAwLjA4IDogMC4wMiB9KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uVGFiU3dpdGNoZWQ6ICgpID0+IHtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiByZXNpemVBbGwoKSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0TXV0ZUljb24oYXVkaW8uaXNNdXRlZCgpKTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgaGlnaCBzY29yZSB2aWEgcGxhdGZvcm0gc3RvcmFnZVxuICB0cnkge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KCdjb2JhbHRfcHJvZ3Jlc3MnLCBERUZBVUxUX1NBVkUpO1xuICAgIHNpbS5oeWRyYXRlU2F2ZShzYXZlZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFVzZSBkZWZhdWx0c1xuICB9XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBjb2JhbHRfcHJvZ3Jlc3M6IHNpbS5idWlsZFNhdmVTbmFwc2hvdCgpIH0pLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gIH0pO1xuXG4gIC8vIERpcmVjdCBwb2ludGVyL3RvdWNoIGFpbWluZyBvbiB0aGUgSEQgMTg5NzMzYiBwbGFuZXQgY2FudmFzXG4gIGxldCBkcmFnZ2luZ1BsYW5ldCA9IGZhbHNlO1xuICBjb25zdCBhcHBseVBsYW5ldEFpbSA9IChjbGllbnRYOiBudW1iZXIpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS5pc01vZGFsQmxvY2tpbmcoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGxvbiA9IHBsYW5ldFJlbmRlcmVyLnNjcmVlblhUb0xvbmdpdHVkZShjbGllbnRYKTtcbiAgICBpZiAobG9uICE9PSBudWxsICYmIGxvbiAhPT0gc2ltLnBsYXllckxvbmdpdHVkZSkge1xuICAgICAgc2ltLnBsYXllckxvbmdpdHVkZSA9IGxvbjtcbiAgICAgIGlmIChhdWRpb0xvYWRlZCAmJiAhYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICAgIGF1ZGlvLnBsYXlTZngoJ3NjYW4nLCB7IHZvbHVtZTogMC4xOCwgaml0dGVyOiAwLjA2LCBtaW5HYXBNczogNzUgfSk7XG4gICAgICB9XG4gICAgICB1aS5zeW5jQWxsKCk7XG4gICAgfVxuICB9O1xuXG4gIHBsYW5ldENhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS5pc01vZGFsQmxvY2tpbmcoKSkgcmV0dXJuO1xuICAgIGRyYWdnaW5nUGxhbmV0ID0gdHJ1ZTtcbiAgICBwbGFuZXRDYW52YXMuc2V0UG9pbnRlckNhcHR1cmU/LihlLnBvaW50ZXJJZCk7XG4gICAgYXBwbHlQbGFuZXRBaW0oZS5jbGllbnRYKTtcbiAgfSk7XG5cbiAgcGxhbmV0Q2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICBpZiAoIWRyYWdnaW5nUGxhbmV0KSByZXR1cm47XG4gICAgYXBwbHlQbGFuZXRBaW0oZS5jbGllbnRYKTtcbiAgfSk7XG5cbiAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICBkcmFnZ2luZ1BsYW5ldCA9IGZhbHNlO1xuICB9O1xuICBwbGFuZXRDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gIHBsYW5ldENhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGFjY2Vzc2liaWxpdHkgKEFycm93IGtleXMgdHVuZSBsb25naXR1ZGUvd2luZCwgU3BhY2UgbG9ja3MpXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS5pc01vZGFsQmxvY2tpbmcoKSkgcmV0dXJuO1xuICAgIGlmIChzaW0uYWN0aXZlVGFiID09PSAncGhhc2UnKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgc2ltLnBsYXllckxvbmdpdHVkZSA9IE1hdGgubWluKDYwLCBzaW0ucGxheWVyTG9uZ2l0dWRlICsgMik7XG4gICAgICAgIHVpLnN5bmNBbGwoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgICBzaW0ucGxheWVyTG9uZ2l0dWRlID0gTWF0aC5tYXgoMCwgc2ltLnBsYXllckxvbmdpdHVkZSAtIDIpO1xuICAgICAgICB1aS5zeW5jQWxsKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSB7XG4gICAgICAgIHNpbS5wbGF5ZXJXaW5kS21oID0gTWF0aC5taW4oMTA1MDAsIHNpbS5wbGF5ZXJXaW5kS21oICsgMjAwKTtcbiAgICAgICAgdWkuc3luY0FsbCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB7XG4gICAgICAgIHNpbS5wbGF5ZXJXaW5kS21oID0gTWF0aC5tYXgoNDAwMCwgc2ltLnBsYXllcldpbmRLbWggLSAyMDApO1xuICAgICAgICB1aS5zeW5jQWxsKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjb25zdCByZXMgPSBzaW0uYXR0ZW1wdExvY2soJ3BoYXNlJyk7XG4gICAgICAgIHVpLnNob3dGZWVkYmFjayhyZXMubWVzc2FnZSwgcmVzLm9rID8gJ29rJyA6ICdlcnInKTtcbiAgICAgICAgaWYgKGF1ZGlvTG9hZGVkICYmICFhdWRpby5pc011dGVkKCkpIGF1ZGlvLnBsYXlTZngocmVzLm9rID8gJ2xvY2snIDogJ2Vycm9yJyk7XG4gICAgICAgIHVpLnN5bmNBbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIC8vIFJlc3BvbnNpdmUgcmVzaXppbmdcbiAgY29uc3QgcmVzaXplQWxsID0gKCkgPT4ge1xuICAgIHBsYW5ldFJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIHBoYXNlUmVuZGVyZXIucmVzaXplKCk7XG4gICAgc3BlY1JlbmRlcmVyLnJlc2l6ZSgpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgcmVzaXplQWxsKTtcbiAgcmVzaXplQWxsKCk7XG4gIHVpLnN5bmNBbGwoKTtcblxuICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmcgKG9wdGlvbmFsKVxuICBjb25zdCBwb2xsR2FtZXBhZCA9IChkdDogbnVtYmVyKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzaW0uaXNNb2RhbEJsb2NraW5nKCkpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBjb25zdCBncCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIWdwKSByZXR1cm47XG4gICAgY29uc3QgYXhYID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF4WSA9IGdwLmF4ZXNbMV0gPz8gMDtcbiAgICBpZiAoTWF0aC5hYnMoYXhYKSA+IDAuMjUgJiYgc2ltLmFjdGl2ZVRhYiA9PT0gJ3BoYXNlJykge1xuICAgICAgc2ltLnBsYXllckxvbmdpdHVkZSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oNjAsIHNpbS5wbGF5ZXJMb25naXR1ZGUgKyBheFggKiAzMCAqIGR0KSkpO1xuICAgICAgdWkuc3luY0FsbCgpO1xuICAgIH1cbiAgICBpZiAoTWF0aC5hYnMoYXhZKSA+IDAuMjUgJiYgc2ltLmFjdGl2ZVRhYiA9PT0gJ3BoYXNlJykge1xuICAgICAgc2ltLnBsYXllcldpbmRLbWggPSBNYXRoLnJvdW5kKE1hdGgubWF4KDQwMDAsIE1hdGgubWluKDEwNTAwLCBzaW0ucGxheWVyV2luZEttaCAtIGF4WSAqIDIyMDAgKiBkdCkpIC8gMTAwKSAqIDEwMDtcbiAgICAgIHVpLnN5bmNBbGwoKTtcbiAgICB9XG4gIH07XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICBjb25zdCBidWlsZEdhbWVTdGF0ZSA9ICgpID0+ICh7XG4gICAgc2NyZWVuOiBzaW0uc2NyZWVuLFxuICAgIHNjb3JlOiBzaW0uc2NvcmUsXG4gICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbChzaW0uaW50ZWdyaXR5IC8gMzQpKSxcbiAgICBpbnRlZ3JpdHk6IE1hdGgucm91bmQoc2ltLmludGVncml0eSksXG4gICAgc3RhZ2U6IHNpbS5zdGFnZUluZGV4ICsgMSxcbiAgICB0YXNrSW5kZXg6IHNpbS50YXNrSW5kZXgsXG4gICAgYWN0aXZlVGFiOiBzaW0uYWN0aXZlVGFiLFxuICAgIHN1cmdlQWN0aXZlOiBzaW0uc3VyZ2UuYWN0aXZlLFxuICAgIHN1cmdlc1N0YWJpbGl6ZWQ6IHNpbS5zdXJnZXNTdGFiaWxpemVkLFxuICAgIHR1dG9yaWFsT3Blbjogc2ltLnR1dG9yaWFsT3BlbixcbiAgICBsZXNzb25PcGVuOiBzaW0ubGVzc29uT3BlbixcbiAgICBndWlkZU9wZW46IHNpbS5ndWlkZU9wZW4sXG4gICAgcGxheWVyOiB7XG4gICAgICBsb25naXR1ZGVEZWc6IHNpbS5wbGF5ZXJMb25naXR1ZGUsXG4gICAgICB3aW5kS21oOiBzaW0ucGxheWVyV2luZEttaCxcbiAgICAgIGFsdGl0dWRlS206IHNpbS5wbGF5ZXJBbHRpdHVkZUttLFxuICAgICAgc3BlY0JhbmRzOiBbLi4uc2ltLnBsYXllclNwZWNdIGFzIFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSxcbiAgICB9LFxuICB9KTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gYnVpbGRHYW1lU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdWkuc3luY0FsbCgpO1xuICAgICAgcGxhbmV0UmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgICBwaGFzZVJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgICAgICBpZiAoc2ltLmFjdGl2ZVRhYiA9PT0gJ3NwZWN0cm9tZXRlcicpIHNwZWNSZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEV4cGVkaXRpb24oc2tpcFR1dG9yaWFsID0gZmFsc2UpIHtcbiAgICAgIHNpbS5zdGFydE5ld0V4cGVkaXRpb24oIXNraXBUdXRvcmlhbCk7XG4gICAgICBpZiAoIXNraXBUdXRvcmlhbCkgdWkub3BlblR1dG9yaWFsKCk7XG4gICAgICB1aS5zeW5jQWxsKCk7XG4gICAgICByZXNpemVBbGwoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJTdXJnZU5vdygpIHtcbiAgICAgIHNpbS50cmlnZ2VyVGhlcm1hbFN1cmdlKCk7XG4gICAgICB1aS5zeW5jQWxsKCk7XG4gICAgfSxcbiAgfTtcblxuICAvLyBNYWluIDYwZnBzIGxvb3BcbiAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGxldCB1aVN5bmNUaW1lciA9IDA7XG4gIGNvbnN0IGZyYW1lID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIChub3cgLSBsYXN0VGltZSkgLyAxMDAwKTtcbiAgICBsYXN0VGltZSA9IG5vdztcblxuICAgIHBvbGxHYW1lcGFkKGR0KTtcbiAgICBzaW0uc3RlcChkdCk7XG5cbiAgICAvLyBTeW5jIEhVRCBjb3VudGRvd25zIGF0IH4xMEh6IGR1cmluZyBhY3RpdmUgcGxheSBzbyB0aW1lcnMgc3RheSBjcmlzcFxuICAgIHVpU3luY1RpbWVyICs9IGR0O1xuICAgIGlmICh1aVN5bmNUaW1lciA+PSAwLjEpIHtcbiAgICAgIHVpU3luY1RpbWVyID0gMDtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgc2ltLnN1cmdlLmFjdGl2ZSkge1xuICAgICAgICB1aS5zeW5jQWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcGxhbmV0UmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHBoYXNlUmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgICBpZiAoc2ltLmFjdGl2ZVRhYiA9PT0gJ3NwZWN0cm9tZXRlcicpIHtcbiAgICAgICAgc3BlY1JlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbmJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFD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
