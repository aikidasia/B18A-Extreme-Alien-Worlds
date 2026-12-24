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

  // ../tmp/pf-build-phaser-shim-utwgUk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-utwgUk/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var OrbitalScene = class extends import_phaser.default.Scene {
    sim;
    bg;
    star;
    planet;
    probe;
    fxGfx;
    waveGfx;
    starGlowGfx;
    starPos = new import_phaser.default.Math.Vector2(240, 360);
    planetPos = new import_phaser.default.Math.Vector2(920, 360);
    starRadius = 110;
    planetRadius = 92;
    orbitAngle = 0.6;
    pingRadius = 0;
    pingAlpha = 0;
    shieldFlash = 0;
    hitFlash = 0;
    elapsed = 0;
    activeWaves = [];
    floraParticles = [];
    resizeHandler;
    onFlareWarningBound;
    onFlareLaunchBound;
    onFlareOutcomeBound;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    setSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("deep_space", "assets/backgrounds/deep_space.png");
      this.load.image("proxima_star", "assets/sprites/proxima_star.png");
      this.load.image("proxima_b", "assets/sprites/proxima_b.png");
      this.load.image("spectrometer_probe", "assets/sprites/spectrometer_probe.png");
    }
    create() {
      this.activeWaves = [];
      this.shieldFlash = 0;
      this.hitFlash = 0;
      this.pingAlpha = 0;
      this.bg = this.add.image(0, 0, "deep_space").setOrigin(0.5);
      this.starGlowGfx = this.add.graphics();
      this.star = this.add.image(0, 0, "proxima_star").setOrigin(0.5);
      this.planet = this.add.image(0, 0, "proxima_b").setOrigin(0.5);
      this.fxGfx = this.add.graphics();
      this.waveGfx = this.add.graphics();
      this.probe = this.add.image(0, 0, "spectrometer_probe").setOrigin(0.5);
      this.floraParticles = Array.from({ length: 22 }, (_, i) => ({
        t: -0.82 + i / 21 * 1.64,
        phase: i * 0.77,
        size: 2 + i % 3
      }));
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      if (this.sim) {
        this.onFlareWarningBound = () => {
          this.pingRadius = 12;
          this.pingAlpha = 1;
        };
        this.onFlareLaunchBound = (flare) => {
          const particles = Array.from({ length: 18 }, (_, i) => ({
            offsetAngle: -0.34 + i / 17 * 0.68,
            speedMult: 0.9 + i % 4 * 0.06,
            size: 3 + i % 4 * 1.4
          }));
          this.activeWaves.push({
            progress: 0,
            type: flare.type,
            deflected: false,
            alpha: 1,
            particles
          });
        };
        this.onFlareOutcomeBound = ({ deflected }) => {
          if (deflected) {
            this.shieldFlash = 1;
          } else {
            this.hitFlash = 1;
            this.cameras.main.shake(220, 4e-3);
          }
        };
        this.sim.on("flareWarning", this.onFlareWarningBound);
        this.sim.on("flareLaunch", this.onFlareLaunchBound);
        this.sim.on("flareOutcome", this.onFlareOutcomeBound);
      }
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.sim) {
          if (this.onFlareWarningBound) this.sim.off("flareWarning", this.onFlareWarningBound);
          if (this.onFlareLaunchBound) this.sim.off("flareLaunch", this.onFlareLaunchBound);
          if (this.onFlareOutcomeBound) this.sim.off("flareOutcome", this.onFlareOutcomeBound);
        }
      });
    }
    layoutScene(width, height) {
      const w = Math.max(320, width);
      const h = Math.max(320, height);
      const isPortrait = h > w * 1.05;
      const bgScale = Math.max(w / 2048, h / 1024) * 1.04;
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      if (isPortrait) {
        const arenaTop = h * 0.23;
        const arenaBottom = h * 0.55;
        const midY = (arenaTop + arenaBottom) * 0.5;
        this.starPos.set(w * 0.22, midY - 12);
        this.planetPos.set(w * 0.72, midY + 14);
        const unit = Math.min(w, h) * 0.24;
        this.starRadius = Math.max(48, unit * 0.96);
        this.planetRadius = Math.max(42, unit * 0.8);
      } else {
        const midY = h * 0.48;
        this.starPos.set(w * 0.2, midY);
        this.planetPos.set(w * 0.74, midY);
        const unit = Math.min(w * 0.145, h * 0.23);
        this.starRadius = Math.max(54, unit * 1.15);
        this.planetRadius = Math.max(46, unit * 0.92);
      }
      this.star.setPosition(this.starPos.x, this.starPos.y);
      this.star.setScale(this.starRadius * 2 / 435);
      this.planet.setPosition(this.planetPos.x, this.planetPos.y);
      this.planet.setScale(this.planetRadius * 2 / 479);
      const probeScale = Math.max(0.16, this.planetRadius * 0.42 / 256);
      this.probe.setScale(probeScale);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.elapsed += dt;
      if (this.sim) {
        this.sim.step(dt);
      }
      const snap = this.sim ? this.sim.getSnapshot() : null;
      const isPlaying = snap?.screen === "playing" && !snap.paused;
      this.star.rotation += dt * 0.045;
      const pulse = 1 + Math.sin(this.elapsed * 2.4) * 0.025 + (snap?.activeFlare ? 0.05 : 0);
      this.star.setScale(this.starRadius * 2 / 435 * pulse);
      this.orbitAngle += dt * (isPlaying ? 0.72 : 0.32);
      const orbitRx = this.planetRadius * 1.48;
      const orbitRy = this.planetRadius * 1.16;
      const px = this.planetPos.x + Math.cos(this.orbitAngle) * orbitRx;
      const py = this.planetPos.y + Math.sin(this.orbitAngle) * orbitRy;
      this.probe.setPosition(px, py);
      const angleToStar = import_phaser.default.Math.Angle.Between(px, py, this.starPos.x, this.starPos.y);
      this.probe.setRotation(angleToStar + Math.PI / 2);
      this.shieldFlash = Math.max(0, this.shieldFlash - dt * 1.9);
      this.hitFlash = Math.max(0, this.hitFlash - dt * 2.2);
      if (this.pingAlpha > 0) {
        this.pingRadius += dt * 190;
        this.pingAlpha = Math.max(0, this.pingAlpha - dt * 0.9);
      }
      if (snap && snap.oceanRetention < 45) {
        const t = import_phaser.default.Math.Clamp((45 - snap.oceanRetention) / 25, 0, 1);
        const r = 255;
        const g = Math.round(255 - t * 65);
        const b = Math.round(255 - t * 105);
        this.planet.setTint(import_phaser.default.Display.Color.GetColor(r, g, b));
      } else {
        this.planet.clearTint();
      }
      this.renderStarGlow(snap);
      this.renderPlanetaryDefenses(snap);
      this.updateAndRenderFlares(dt, snap);
    }
    renderStarGlow(snap) {
      const g = this.starGlowGfx;
      g.clear();
      const flareBoost = snap?.activeFlare ? 0.16 : 0;
      const breath = 0.04 * Math.sin(this.elapsed * 3.1);
      g.fillStyle(16722492, 0.14 + flareBoost + breath);
      g.fillCircle(this.starPos.x, this.starPos.y, this.starRadius * 1.55);
      g.fillStyle(16739125, 0.18 + flareBoost * 0.8);
      g.fillCircle(this.starPos.x, this.starPos.y, this.starRadius * 1.25);
    }
    renderPlanetaryDefenses(snap) {
      const g = this.fxGfx;
      g.clear();
      const mag = snap ? snap.allocation.mag : 34;
      const ozone = snap ? snap.allocation.ozone : 33;
      const flora = snap ? snap.allocation.flora : 33;
      const ocean = snap ? snap.oceanRetention : 85;
      const dirToStar = import_phaser.default.Math.Angle.Between(
        this.planetPos.x,
        this.planetPos.y,
        this.starPos.x,
        this.starPos.y
      );
      const ozoneAlpha = 0.1 + ozone / 100 * 0.45;
      const ozoneThickness = 3 + ozone / 100 * 10;
      g.lineStyle(ozoneThickness, 11961087, ozoneAlpha);
      g.strokeCircle(this.planetPos.x, this.planetPos.y, this.planetRadius * 1.07);
      g.lineStyle(2, 6809849, ozoneAlpha * 0.7);
      g.strokeCircle(this.planetPos.x, this.planetPos.y, this.planetRadius * 1.12);
      const magNorm = mag / 100;
      const arcCount = 3;
      for (let i = 0; i < arcCount; i++) {
        const r = this.planetRadius * (1.26 + i * 0.16 + magNorm * 0.15);
        const alpha = Math.min(
          0.95,
          (0.16 + magNorm * 0.52 + this.shieldFlash * 0.45) * (1 - i * 0.22)
        );
        const width = 2 + magNorm * 3.5 + this.shieldFlash * 2.5;
        const span = 0.95 + magNorm * 0.48;
        g.lineStyle(width, this.shieldFlash > 0.1 ? 8388576 : 3729663, alpha);
        g.beginPath();
        g.arc(
          this.planetPos.x,
          this.planetPos.y,
          r,
          dirToStar - span,
          dirToStar + span,
          false
        );
        g.strokePath();
      }
      const floraAlpha = Math.min(0.95, flora / 100 * (ocean / 100) * 1.15);
      if (floraAlpha > 0.08) {
        const perpAngle = dirToStar + Math.PI / 2;
        for (const fp of this.floraParticles) {
          const dist = fp.t * this.planetRadius * 0.86;
          const wobble = Math.sin(this.elapsed * 2.5 + fp.phase) * 4;
          const fx = this.planetPos.x + Math.cos(perpAngle) * dist + Math.cos(dirToStar) * wobble;
          const fy = this.planetPos.y + Math.sin(perpAngle) * dist + Math.sin(dirToStar) * wobble;
          const pulseA = floraAlpha * (0.55 + 0.45 * Math.sin(this.elapsed * 3.2 + fp.phase));
          g.fillStyle(3467422, pulseA);
          g.fillCircle(fx, fy, fp.size);
        }
      }
      if (this.pingAlpha > 0.02) {
        g.lineStyle(2.5, 3729663, this.pingAlpha * 0.75);
        g.strokeCircle(this.probe.x, this.probe.y, this.pingRadius);
      }
      if (this.hitFlash > 0.02) {
        g.fillStyle(16726866, this.hitFlash * 0.28);
        g.fillCircle(this.planetPos.x, this.planetPos.y, this.planetRadius * 1.18);
      }
    }
    updateAndRenderFlares(dt, snap) {
      const g = this.waveGfx;
      g.clear();
      const angle = import_phaser.default.Math.Angle.Between(
        this.starPos.x,
        this.starPos.y,
        this.planetPos.x,
        this.planetPos.y
      );
      const totalDist = import_phaser.default.Math.Distance.Between(
        this.starPos.x,
        this.starPos.y,
        this.planetPos.x,
        this.planetPos.y
      );
      const travelDist = Math.max(80, totalDist - this.starRadius * 0.7 - this.planetRadius * 1.1);
      const windColor = snap?.activeFlare ? 16734815 : 16743252;
      for (let i = 0; i < 8; i++) {
        const p = (this.elapsed * 0.35 + i * 0.125) % 1;
        const spread = (i - 3.5) * 0.09;
        const d = this.starRadius * 0.9 + p * travelDist;
        const sx = this.starPos.x + Math.cos(angle + spread) * d;
        const sy = this.starPos.y + Math.sin(angle + spread) * d;
        const ex = sx + Math.cos(angle + spread) * 18;
        const ey = sy + Math.sin(angle + spread) * 18;
        g.lineStyle(1.4, windColor, (1 - p) * 0.24);
        g.lineBetween(sx, sy, ex, ey);
      }
      for (let i = this.activeWaves.length - 1; i >= 0; i--) {
        const wave = this.activeWaves[i];
        const speed = wave.type === "xray" ? 0.56 : 0.36;
        wave.progress += dt * speed;
        if (wave.progress >= 1.15) {
          wave.alpha -= dt * 2.2;
        }
        if (wave.alpha <= 0) {
          this.activeWaves.splice(i, 1);
          continue;
        }
        const clampedP = Math.min(1.08, wave.progress);
        const dist = this.starRadius * 0.8 + clampedP * travelDist;
        const color = wave.type === "cme" ? 16733491 : wave.type === "xray" ? 15235577 : 16758861;
        g.lineStyle(wave.type === "dual" ? 6 : 4, color, wave.alpha * 0.88);
        g.beginPath();
        g.arc(
          this.starPos.x,
          this.starPos.y,
          dist,
          angle - 0.36,
          angle + 0.36,
          false
        );
        g.strokePath();
        g.lineStyle(2, 16777215, wave.alpha * 0.5);
        g.beginPath();
        g.arc(
          this.starPos.x,
          this.starPos.y,
          Math.max(20, dist - 10),
          angle - 0.28,
          angle + 0.28,
          false
        );
        g.strokePath();
        for (const pt of wave.particles) {
          const pd = this.starRadius * 0.8 + Math.min(1.12, wave.progress * pt.speedMult) * travelDist;
          const px = this.starPos.x + Math.cos(angle + pt.offsetAngle) * pd;
          const py = this.starPos.y + Math.sin(angle + pt.offsetAngle) * pd;
          g.fillStyle(color, wave.alpha * 0.85);
          g.fillCircle(px, py, pt.size);
        }
      }
    }
  };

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

  // src/systems/audio.ts
  var TRACKS = {
    bgm: "assets/audio/ambient_space.mp3",
    click: "assets/audio/sfx_click.wav",
    ping: "assets/audio/sfx_ping.wav",
    warning: "assets/audio/sfx_warning.wav",
    deflect: "assets/audio/sfx_deflect.wav",
    impact: "assets/audio/sfx_impact.wav",
    milestone: "assets/audio/sfx_milestone.wav",
    victory: "assets/audio/sfx_victory.wav",
    gameover: "assets/audio/sfx_gameover.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "proxima_flare_balance_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 700 });
      }
    }
    play(key, volume = 0.65) {
      this.audio.playSfx(key, { volume, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/education.ts
  var ERAS = [
    {
      index: 0,
      name: "ERA 1: VIOLENT YOUTH",
      startGyr: 0,
      endGyr: 1,
      summary: "Young Proxima Centauri unleashes frequent magnetic plasma storms."
    },
    {
      index: 1,
      name: "ERA 2: X-RAY SURGES",
      startGyr: 1,
      endGyr: 2.2,
      summary: "Intense X-ray superflares test your ozone and CO2 atmospheric shield."
    },
    {
      index: 2,
      name: "ERA 3: TWILIGHT BLOOM",
      startGyr: 2.2,
      endGyr: 3.5,
      summary: "Hardy dark-emerald flora colonize the permanent sunset ring, stabilizing oceans."
    },
    {
      index: 3,
      name: "ERA 4: ANCIENT EQUILIBRIUM",
      startGyr: 3.5,
      endGyr: 4.5,
      summary: "Rare Dual Mega-Flares strike\u2014hold your oceans above 25% to reach 4.5 Gyr!"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to Proxima Centauri b!",
      body: "You are an astrobiology physicist modeling our closest exoplanet\u2014only 4.24 light-years from Earth! Proxima b orbits in the temperate zone of a Red Dwarf star, where liquid oceans can exist, but superflares threaten to strip away its atmosphere.",
      tip: "Goal: Survive 4.5 Billion Years (Gyr) while keeping Ocean Retention above the 25% critical line."
    },
    {
      title: "Watch the Balance Scale Fulcrum",
      body: "At the top center, the Balance Scale compares Incoming Flare Force (crimson left pan) against your Planetary Defense (emerald right pan). When Defense outweighs Flare Force, Proxima b deflects radiation and protects its sky.",
      tip: "If the beam tips crimson toward FLARE, atmospheric gases escape into space and Ocean Retention drops!"
    },
    {
      title: "Read the Magnetic Spectrometer",
      body: "Your orbiting probe scans Proxima Centauri\u2019s magnetic waves to warn you before each superflare hits. CME Plasma Waves require strong Magnetic Fields; X-Ray Superflares require thick Ozone & CO2 shielding.",
      tip: "Watch the spectrometer countdown badge so you can shift power BEFORE the flare arrives!"
    },
    {
      title: "Balance Your 100% Planetary Budget",
      body: "Use the three sliders or Quick Preset buttons (Balanced, Max Magnet, Max Ozone, Max Flora) to shift energy across defenses. Between flares, boosting Twilight Flora helps lock and gently restore liquid ocean reserves.",
      tip: "Keyboard shortcuts: Press 1\u20134 for quick presets, Space to Pause, and G for the Science Glossary."
    }
  ];
  var CONCEPT_POPUPS = {
    cme_flare: {
      id: "cme_flare",
      tag: "NEW PHENOMENON \u2022 CME",
      title: "Coronal Mass Ejection (CME) Detected!",
      body: "Proxima Centauri just hurled a huge wave of electrically charged plasma toward Proxima b. Without a strong magnetic field, this stellar wind slams straight into the upper atmosphere and blows air molecules into space.",
      tip: 'Counter-strategy: Slide Magnetic Field up (or tap "Max Magnet") so Proxima b\u2019s cyan magnetosphere bends the charged particles harmlessly around the planet!'
    },
    xray_flare: {
      id: "xray_flare",
      tag: "NEW PHENOMENON \u2022 X-RAY BURST",
      title: "X-Ray Superflare Approaching!",
      body: "Unlike charged plasma, X-rays and Extreme Ultraviolet (EUV) light travel at the speed of light and pass right through magnetic fields! They heat the upper sky and break apart water molecules.",
      tip: 'Counter-strategy: Boost Ozone & CO2 Shielding (or tap "Max Ozone") to absorb high-energy X-rays before they reach the surface oceans.'
    },
    twilight_bloom: {
      id: "twilight_bloom",
      tag: "ERA 3 MILESTONE \u2022 ASTROBIOLOGY",
      title: "Twilight-Ring Flora Bloom!",
      body: "Because Proxima b is tidally locked, one side always faces the star and the other is frozen night. Along the permanent sunset ring (the terminator), hardy photosynthetic flora now thrive in mild temperatures!",
      tip: "Bonus unlocked: Allocating power to Twilight Flora now restores Ocean Retention faster during calm intervals between flares!"
    },
    dual_megaflare: {
      id: "dual_megaflare",
      tag: "ERA 4 CHALLENGE \u2022 SUPERFLARE",
      title: "Dual Mega-Flare Warning!",
      body: "A giant starspot eruption is combining BOTH a high-energy X-Ray flash and a massive CME plasma wave at the same time. No single shield can block both alone!",
      tip: "Counter-strategy: Use a strong Balanced mix of Magnetic Field + Ozone & CO2 to hold the Balance Scale steady through the storm."
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "Red Dwarf (M-Dwarf Star)",
      definition: "A small, cool, reddish star much dimmer than our Sun. Red dwarfs live for trillions of years, but they are very active and shoot out frequent superflares."
    },
    {
      term: "X-Ray Superflare",
      definition: "A sudden, massive explosion of high-energy X-ray and ultraviolet light from a star\u2014hundreds to thousands of times stronger than typical flares from our Sun."
    },
    {
      term: "Coronal Mass Ejection (CME)",
      definition: "A giant cloud of hot, electrically charged gas (plasma) blasted into space by a star\u2019s tangled magnetic fields."
    },
    {
      term: "Magnetosphere (Magnetic Field)",
      definition: "An invisible magnetic bubble generated by a planet\u2019s spinning molten core. It acts like a shield that deflects charged stellar wind away from the atmosphere."
    },
    {
      term: "Ozone & CO2 Shield",
      definition: "Protective atmospheric gases. Ozone absorbs harmful UV and X-ray radiation, while CO2 traps gentle warmth so oceans stay liquid instead of freezing."
    },
    {
      term: "Terminator (Twilight Ring)",
      definition: "The permanent sunset border between the blazing sunlit dayside and icy dark nightside on a tidally locked planet\u2014often the most comfortable zone for life!"
    },
    {
      term: "Tidally Locked",
      definition: "When a planet orbits so close to its star that gravity locks one side to always face the star, just like Earth\u2019s Moon always shows us the same face."
    },
    {
      term: "Magnetic Spectrometer",
      definition: "A real scientific instrument carried on space probes that measures magnetic field waves and charged particles to forecast incoming space weather."
    }
  ];

  // src/systems/simulation.ts
  var MAX_GYR = 4.5;
  var CRITICAL_OCEAN = 25;
  var BASE_GYR_PER_SEC = 0.044;
  var RECORD_KEY = "proxima_flare_balance_record_v1";
  var DEFAULT_RECORD = {
    bestScore: 0,
    bestGyr: 0,
    tutorialCompleted: false
  };
  var ProximaSimulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    speedMultiplier = 1;
    billionYears = 0;
    eraIndex = 0;
    oceanRetention = 85;
    score = 0;
    flaresDeflected = 0;
    flaresTotal = 0;
    flareCounter = 0;
    allocation = { mag: 34, ozone: 33, flora: 33 };
    forecast;
    activeFlare = null;
    activeFlareDamaged = false;
    warningEmittedForId = -1;
    seenConcepts = /* @__PURE__ */ new Set();
    waveformPhase = 0;
    magneticTension = 0.15;
    record = { ...DEFAULT_RECORD };
    telemetry;
    constructor() {
      super();
      this.forecast = this.createNextFlare(0, 7.5);
      this.telemetry = this.computeTelemetry();
      void this.hydrateRecord();
    }
    async hydrateRecord() {
      try {
        const saved = await loadState(RECORD_KEY, DEFAULT_RECORD);
        this.record = {
          bestScore: Number.isFinite(saved?.bestScore) ? saved.bestScore : 0,
          bestGyr: Number.isFinite(saved?.bestGyr) ? saved.bestGyr : 0,
          tutorialCompleted: Boolean(saved?.tutorialCompleted)
        };
        this.emit("recordLoaded", { ...this.record });
      } catch {
        this.emit("recordLoaded", { ...this.record });
      }
    }
    getRecord() {
      return { ...this.record };
    }
    markTutorialCompleted() {
      if (!this.record.tutorialCompleted) {
        this.record.tutorialCompleted = true;
        void saveState(RECORD_KEY, this.record);
      }
    }
    startNewRun(startPaused = false) {
      this.screen = "playing";
      this.paused = startPaused;
      this.speedMultiplier = 1;
      this.billionYears = 0;
      this.eraIndex = 0;
      this.oceanRetention = 85;
      this.score = 0;
      this.flaresDeflected = 0;
      this.flaresTotal = 0;
      this.flareCounter = 0;
      this.allocation = { mag: 34, ozone: 33, flora: 33 };
      this.activeFlare = null;
      this.activeFlareDamaged = false;
      this.warningEmittedForId = -1;
      this.seenConcepts.clear();
      this.waveformPhase = 0;
      this.magneticTension = 0.2;
      this.forecast = this.createNextFlare(0, 6.5);
      this.telemetry = this.computeTelemetry();
      this.emit("state", this.getSnapshot());
    }
    setPaused(value) {
      if (this.screen !== "playing") return;
      this.paused = value;
      this.emit("state", this.getSnapshot());
    }
    togglePause() {
      if (this.screen !== "playing") return this.paused;
      this.paused = !this.paused;
      this.emit("state", this.getSnapshot());
      return this.paused;
    }
    toggleSpeed() {
      this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
      this.emit("state", this.getSnapshot());
      return this.speedMultiplier;
    }
    setPreset(preset) {
      if (preset === "balanced") {
        this.allocation = { mag: 34, ozone: 33, flora: 33 };
      } else if (preset === "magnet") {
        this.allocation = { mag: 68, ozone: 18, flora: 14 };
      } else if (preset === "ozone") {
        this.allocation = { mag: 18, ozone: 68, flora: 14 };
      } else if (preset === "flora") {
        this.allocation = { mag: 20, ozone: 20, flora: 60 };
      }
      this.telemetry = this.computeTelemetry();
      this.emit("state", this.getSnapshot());
    }
    setDefenseValue(key, rawValue) {
      const target = Math.max(0, Math.min(100, Math.round(rawValue)));
      const remaining = 100 - target;
      const otherKeys = ["mag", "ozone", "flora"].filter((k) => k !== key);
      const k1 = otherKeys[0];
      const k2 = otherKeys[1];
      const prevSum = this.allocation[k1] + this.allocation[k2];
      let v1;
      let v2;
      if (prevSum <= 0) {
        v1 = Math.floor(remaining / 2);
        v2 = remaining - v1;
      } else {
        v1 = Math.round(this.allocation[k1] / prevSum * remaining);
        v2 = remaining - v1;
      }
      this.allocation = {
        ...this.allocation,
        [key]: target,
        [k1]: Math.max(0, v1),
        [k2]: Math.max(0, v2)
      };
      this.telemetry = this.computeTelemetry();
      this.emit("state", this.getSnapshot());
    }
    step(dtSeconds, suppressPopups = false) {
      const dt = Math.max(0, Math.min(dtSeconds, 0.25));
      this.waveformPhase += dt * (this.activeFlare ? 7.5 : 2.6);
      if (this.screen !== "playing" || this.paused) {
        return;
      }
      const simDt = dt * this.speedMultiplier;
      this.billionYears = Math.min(MAX_GYR, this.billionYears + simDt * BASE_GYR_PER_SEC);
      const nextEraIdx = this.computeEraIndex(this.billionYears);
      if (nextEraIdx !== this.eraIndex) {
        this.eraIndex = nextEraIdx;
        const era = ERAS[this.eraIndex];
        this.score += 250;
        this.emit("eraChange", era);
        if (!suppressPopups && this.eraIndex === 2) {
          this.triggerConceptOnce("twilight_bloom");
        }
      }
      if (this.activeFlare) {
        this.activeFlare.activeTime -= simDt;
        this.magneticTension = 0.92;
        this.telemetry = this.computeTelemetry();
        const deficit = this.telemetry.incomingFlux - this.telemetry.effectiveDefense;
        if (deficit > 0) {
          this.activeFlareDamaged = true;
          const drainRate = 0.28 + deficit * 0.145;
          this.oceanRetention = Math.max(0, this.oceanRetention - drainRate * simDt);
        } else {
          this.score += (42 + Math.abs(deficit) * 1.4) * simDt;
        }
        if (this.activeFlare.activeTime <= 0) {
          const finished = this.activeFlare;
          const deflected = !this.activeFlareDamaged;
          if (deflected) {
            this.flaresDeflected += 1;
            this.score += 180 + Math.round(finished.power * 2);
          }
          this.emit("flareOutcome", {
            flare: finished,
            deflected,
            margin: this.telemetry.effectiveDefense - this.telemetry.incomingFlux
          });
          this.activeFlare = null;
          this.activeFlareDamaged = false;
          const cooldown = Math.max(5.8, 9.2 - this.eraIndex * 0.8);
          this.forecast = this.createNextFlare(this.eraIndex, cooldown);
        }
      } else {
        this.forecast.timeUntilHit -= simDt;
        const proximity = 1 - Math.max(0, Math.min(1, this.forecast.timeUntilHit / 8));
        this.magneticTension = 0.18 + proximity * 0.62;
        if (this.forecast.timeUntilHit <= 4.2 && this.warningEmittedForId !== this.forecast.id) {
          this.warningEmittedForId = this.forecast.id;
          this.emit("flareWarning", { ...this.forecast });
          if (!suppressPopups) {
            if (this.forecast.type === "cme") this.triggerConceptOnce("cme_flare");
            else if (this.forecast.type === "xray") this.triggerConceptOnce("xray_flare");
            else if (this.forecast.type === "dual") this.triggerConceptOnce("dual_megaflare");
          }
        }
        this.telemetry = this.computeTelemetry();
        const floraBonus = this.eraIndex >= 2 ? 1.45 : 1;
        const recovery = (this.allocation.flora - 22) * 0.042 * floraBonus;
        const windLeak = Math.max(0, (18 - this.allocation.mag) * 0.035);
        const ozoneThermalPenalty = Math.max(0, (14 - this.allocation.ozone) * 0.03);
        const netOceanDelta = recovery - windLeak - ozoneThermalPenalty;
        this.oceanRetention = Math.max(0, Math.min(100, this.oceanRetention + netOceanDelta * simDt));
        this.score += (10 + this.oceanRetention / 100 * 14) * simDt;
        if (this.forecast.timeUntilHit <= 0) {
          this.activeFlare = { ...this.forecast, activeTime: this.forecast.duration };
          this.activeFlareDamaged = false;
          this.flaresTotal += 1;
          this.emit("flareLaunch", { ...this.activeFlare });
        }
      }
      this.telemetry = this.computeTelemetry();
      if (this.oceanRetention < CRITICAL_OCEAN) {
        this.finishRun(false);
        return;
      }
      if (this.billionYears >= MAX_GYR) {
        this.score += Math.round(this.oceanRetention * 15);
        this.finishRun(true);
        return;
      }
      this.emit("state", this.getSnapshot());
    }
    triggerConceptOnce(id) {
      if (this.seenConcepts.has(id)) return;
      const popup = CONCEPT_POPUPS[id];
      if (!popup) return;
      this.seenConcepts.add(id);
      this.paused = true;
      this.emit("conceptPopup", popup);
    }
    finishRun(victory) {
      this.screen = victory ? "victory" : "gameover";
      this.paused = true;
      const roundedScore = Math.round(this.score);
      const roundedGyr = Number(this.billionYears.toFixed(2));
      if (roundedScore > this.record.bestScore || roundedGyr > this.record.bestGyr) {
        this.record = {
          ...this.record,
          bestScore: Math.max(this.record.bestScore, roundedScore),
          bestGyr: Math.max(this.record.bestGyr, roundedGyr)
        };
        void saveState(RECORD_KEY, this.record);
        this.emit("recordLoaded", { ...this.record });
      }
      const snap = this.getSnapshot();
      this.emit("state", snap);
      this.emit("endRun", { victory, snapshot: snap });
    }
    computeEraIndex(gyr) {
      for (let i = ERAS.length - 1; i >= 0; i--) {
        if (gyr >= ERAS[i].startGyr) return i;
      }
      return 0;
    }
    createNextFlare(eraIdx, delaySec) {
      this.flareCounter += 1;
      let type = "cme";
      if (this.flareCounter === 1) {
        type = "cme";
      } else if (this.flareCounter === 2) {
        type = "xray";
      } else if (eraIdx >= 3 && this.flareCounter % 2 === 1) {
        type = "dual";
      } else if (eraIdx === 2 && this.flareCounter % 3 === 0) {
        type = "dual";
      } else {
        type = this.flareCounter % 2 === 0 ? "xray" : "cme";
      }
      const basePower = 44 + eraIdx * 8 + this.flareCounter % 3 * 4;
      const power = Math.min(82, type === "dual" ? basePower + 4 : basePower);
      const label = type === "cme" ? "CME PLASMA WAVE" : type === "xray" ? "X-RAY SUPERFLARE" : "DUAL MEGA-FLARE";
      const intensityClass = power >= 74 ? "CLASS X25" : power >= 62 ? "CLASS X12" : power >= 52 ? "CLASS X5" : "CLASS M8";
      const recommended = type === "cme" ? "mag" : type === "xray" ? "ozone" : "mag";
      return {
        id: this.flareCounter,
        type,
        label,
        intensityClass,
        power,
        timeUntilHit: delaySec,
        duration: type === "dual" ? 4.2 : 3.5,
        activeTime: 0,
        recommended
      };
    }
    computeTelemetry() {
      const { mag, ozone, flora } = this.allocation;
      const refFlare = this.activeFlare ?? this.forecast;
      let effectiveDefense;
      if (refFlare.type === "cme") {
        effectiveDefense = mag * 1.12 + ozone * 0.25 + flora * 0.22;
      } else if (refFlare.type === "xray") {
        effectiveDefense = ozone * 1.12 + mag * 0.24 + flora * 0.24;
      } else {
        const balancedPair = Math.min(mag, ozone) * 0.55;
        effectiveDefense = mag * 0.68 + ozone * 0.68 + flora * 0.28 + balancedPair;
      }
      if (this.eraIndex >= 2 && flora >= 20) {
        effectiveDefense += 5;
      }
      effectiveDefense = Math.max(0, Math.min(100, effectiveDefense));
      const incomingFlux = this.activeFlare ? this.activeFlare.power : Math.max(14, 18 + this.eraIndex * 3 + (this.forecast.timeUntilHit < 4 ? 10 : 0));
      const diff = effectiveDefense - incomingFlux;
      const balanceTilt = Math.max(-1, Math.min(1, diff / 32));
      const status = diff < -2 ? "danger" : diff > 10 ? "shielded" : "balanced";
      const atmLossKgPerSec = Math.max(
        1,
        Math.round(diff < 0 ? 45 + Math.abs(diff) * 14 : Math.max(2, 18 - mag * 0.22))
      );
      const xrayFluxWm2 = Number(
        (this.activeFlare ? this.activeFlare.power / 10 * (this.activeFlare.type === "cme" ? 0.9 : 1.7) : 1.4 + this.eraIndex * 0.35).toFixed(1)
      );
      const twilightTempC = Math.round(6 + ozone * 0.22 + (this.activeFlare ? 7 : 0) - Math.max(0, 20 - ozone) * 0.4);
      return {
        atmLossKgPerSec,
        xrayFluxWm2,
        twilightTempC,
        incomingFlux: Math.round(incomingFlux),
        effectiveDefense: Math.round(effectiveDefense),
        balanceTilt,
        status
      };
    }
    getSnapshot() {
      return {
        screen: this.screen,
        paused: this.paused,
        speedMultiplier: this.speedMultiplier,
        billionYears: this.billionYears,
        maxBillionYears: MAX_GYR,
        era: ERAS[this.eraIndex],
        oceanRetention: this.oceanRetention,
        criticalOcean: CRITICAL_OCEAN,
        score: Math.round(this.score),
        flaresDeflected: this.flaresDeflected,
        flaresTotal: this.flaresTotal,
        allocation: { ...this.allocation },
        forecast: { ...this.forecast },
        activeFlare: this.activeFlare ? { ...this.activeFlare } : null,
        telemetry: { ...this.telemetry },
        waveformPhase: this.waveformPhase,
        magneticTension: this.magneticTension
      };
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    sound;
    topBar;
    bottomDock;
    titleOverlay;
    titleBestRecord;
    tutorialOverlay;
    conceptOverlay;
    glossaryOverlay;
    summaryOverlay;
    eraLabel;
    gyrVal;
    timelineBar;
    balanceStatus;
    balanceBeamGroup;
    oceanVal;
    oceanBar;
    scoreVal;
    flareBanner;
    nextFlareBadge;
    teleLoss;
    teleFlux;
    teleTemp;
    sliderMag;
    sliderOzone;
    sliderFlora;
    valMag;
    valOzone;
    valFlora;
    btnSpeed;
    btnPause;
    btnMute;
    spectroCanvas;
    spectroCtx;
    tutorialIndex = 0;
    tutorialWasRunning = false;
    glossaryReturnToPaused = false;
    bannerTimeout = 0;
    rafId = 0;
    lastSnap;
    constructor(sim, sound) {
      this.sim = sim;
      this.sound = sound;
      this.lastSnap = sim.getSnapshot();
      this.topBar = this.el("top-bar");
      this.bottomDock = this.el("bottom-dock");
      this.titleOverlay = this.el("title-overlay");
      this.titleBestRecord = this.el("title-best-record");
      this.tutorialOverlay = this.el("tutorial-overlay");
      this.conceptOverlay = this.el("concept-overlay");
      this.glossaryOverlay = this.el("glossary-overlay");
      this.summaryOverlay = this.el("summary-overlay");
      this.eraLabel = this.el("era-label");
      this.gyrVal = this.el("gyr-val");
      this.timelineBar = this.el("timeline-bar");
      this.balanceStatus = this.el("balance-status");
      this.balanceBeamGroup = document.getElementById("balance-beam-group");
      this.oceanVal = this.el("ocean-val");
      this.oceanBar = this.el("ocean-bar");
      this.scoreVal = this.el("score-val");
      this.flareBanner = this.el("flare-banner");
      this.nextFlareBadge = this.el("next-flare-badge");
      this.teleLoss = this.el("tele-loss");
      this.teleFlux = this.el("tele-flux");
      this.teleTemp = this.el("tele-temp");
      this.sliderMag = this.el("slider-mag");
      this.sliderOzone = this.el("slider-ozone");
      this.sliderFlora = this.el("slider-flora");
      this.valMag = this.el("val-mag");
      this.valOzone = this.el("val-ozone");
      this.valFlora = this.el("val-flora");
      this.btnSpeed = this.el("btn-speed");
      this.btnPause = this.el("btn-pause");
      this.btnMute = this.el("btn-mute");
      this.spectroCanvas = this.el("spectro-canvas");
      this.spectroCtx = this.spectroCanvas.getContext("2d");
      this.populateGlossary();
      this.bindEvents();
      this.bindSimEvents();
      this.updateRecordBanner(this.sim.getRecord());
      this.startWaveformLoop();
    }
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing HUD element #${id}`);
      return node;
    }
    populateGlossary() {
      const list = this.el("glossary-list");
      list.innerHTML = GLOSSARY_TERMS.map(
        (item) => `
      <div class="glossary-item">
        <div class="glossary-term">${item.term}</div>
        <p class="glossary-def">${item.definition}</p>
      </div>`
      ).join("");
    }
    bindEvents() {
      this.el("btn-start").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("click");
        this.beginFromTitle(false);
      });
      this.el("btn-title-glossary").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("click");
        this.openGlossary();
      });
      this.btnSpeed.addEventListener("click", () => {
        this.sound.play("click");
        this.sim.toggleSpeed();
      });
      this.btnPause.addEventListener("click", () => {
        this.sound.play("click");
        this.sim.togglePause();
      });
      this.el("btn-glossary").addEventListener("click", () => {
        this.sound.play("click");
        this.openGlossary();
      });
      this.el("btn-tutorial").addEventListener("click", () => {
        this.sound.play("click");
        this.openTutorial(true);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "SFX";
        this.btnMute.classList.toggle("btn-active", !muted);
      });
      this.sliderMag.addEventListener("input", () => {
        this.sim.setDefenseValue("mag", Number(this.sliderMag.value));
      });
      this.sliderOzone.addEventListener("input", () => {
        this.sim.setDefenseValue("ozone", Number(this.sliderOzone.value));
      });
      this.sliderFlora.addEventListener("input", () => {
        this.sim.setDefenseValue("flora", Number(this.sliderFlora.value));
      });
      document.querySelectorAll(".preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const preset = btn.dataset.preset;
          if (!preset) return;
          this.sound.play("click", 0.45);
          this.sim.setPreset(preset);
        });
      });
      this.el("tut-skip").addEventListener("click", () => {
        this.sound.play("click");
        this.closeTutorial();
      });
      this.el("tut-prev").addEventListener("click", () => {
        this.sound.play("click");
        if (this.tutorialIndex > 0) {
          this.tutorialIndex -= 1;
          this.renderTutorialStep();
        }
      });
      this.el("tut-next").addEventListener("click", () => {
        this.sound.play("click");
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.tutorialIndex += 1;
          this.renderTutorialStep();
        } else {
          this.closeTutorial();
        }
      });
      this.el("concept-close").addEventListener("click", () => {
        this.sound.play("click");
        this.conceptOverlay.classList.add("hidden");
        this.sim.setPaused(false);
      });
      this.el("glossary-close").addEventListener("click", () => {
        this.sound.play("click");
        this.glossaryOverlay.classList.add("hidden");
        if (this.lastSnap.screen === "playing" && !this.glossaryReturnToPaused) {
          this.sim.setPaused(false);
        }
      });
      this.el("summary-glossary").addEventListener("click", () => {
        this.sound.play("click");
        this.openGlossary();
      });
      this.el("summary-retry").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("click");
        this.summaryOverlay.classList.add("hidden");
        this.sim.startNewRun(false);
      });
    }
    bindSimEvents() {
      this.sim.on("state", (snap) => {
        this.lastSnap = snap;
        this.renderHud(snap);
      });
      this.sim.on("recordLoaded", (record) => {
        this.updateRecordBanner(record);
      });
      this.sim.on("flareWarning", (forecast) => {
        this.sound.play("ping", 0.55);
        this.showBanner(`SPECTROMETER ALERT: ${forecast.label} (${forecast.intensityClass})`, false, 3400);
      });
      this.sim.on("flareLaunch", (flare) => {
        this.sound.play("warning", 0.55);
        this.showBanner(`${flare.label} STRIKING PROXIMA b!`, false, 3200);
      });
      this.sim.on("flareOutcome", ({ flare, deflected }) => {
        if (deflected) {
          this.sound.play("deflect", 0.65);
          this.showBanner(`${flare.label} DEFLECTED! +BONUS`, true, 2600);
        } else {
          this.sound.play("impact", 0.65);
          this.showBanner(`ATMOSPHERIC STRIPPING \u2014 REBALANCE SHIELDS!`, false, 2600);
        }
      });
      this.sim.on("eraChange", (era) => {
        this.sound.play("milestone", 0.65);
        this.showBanner(`${era.name} REACHED!`, true, 3e3);
      });
      this.sim.on("conceptPopup", (popup) => {
        this.sound.play("ping", 0.5);
        this.el("concept-tag").textContent = popup.tag;
        this.el("concept-title").textContent = popup.title;
        this.el("concept-body").textContent = popup.body;
        this.el("concept-tip").textContent = popup.tip;
        this.conceptOverlay.classList.remove("hidden");
        this.syncHudVisibility();
      });
      this.sim.on("endRun", ({ victory, snapshot }) => {
        this.sound.play(victory ? "victory" : "gameover", 0.7);
        this.renderSummary(victory, snapshot);
      });
    }
    beginFromTitle(skipTutorial = false) {
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      const shouldShowTutorial = !skipTutorial && !this.sim.getRecord().tutorialCompleted;
      this.sim.startNewRun(shouldShowTutorial);
      if (shouldShowTutorial) {
        this.openTutorial(false);
      } else {
        this.syncHudVisibility();
      }
    }
    isAnyModalOpen() {
      return !this.titleOverlay.classList.contains("hidden") || !this.tutorialOverlay.classList.contains("hidden") || !this.conceptOverlay.classList.contains("hidden") || !this.glossaryOverlay.classList.contains("hidden") || !this.summaryOverlay.classList.contains("hidden");
    }
    syncHudVisibility() {
      const showHud = this.lastSnap.screen === "playing" && !this.isAnyModalOpen();
      this.topBar.classList.toggle("hidden", !showHud);
      this.bottomDock.classList.toggle("hidden", !showHud);
    }
    openTutorial(fromRunningGame) {
      this.tutorialWasRunning = fromRunningGame;
      this.tutorialIndex = 0;
      if (this.lastSnap.screen === "playing") {
        this.sim.setPaused(true);
      }
      this.renderTutorialStep();
      this.tutorialOverlay.classList.remove("hidden");
      this.syncHudVisibility();
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      this.el("tut-step-tag").textContent = `TUTORIAL ${this.tutorialIndex + 1} OF ${TUTORIAL_STEPS.length}`;
      this.el("tut-title").textContent = step.title;
      this.el("tut-body").textContent = step.body;
      this.el("tut-tip").textContent = step.tip;
      const prevBtn = this.el("tut-prev");
      const nextBtn = this.el("tut-next");
      prevBtn.style.visibility = this.tutorialIndex === 0 ? "hidden" : "visible";
      nextBtn.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? this.tutorialWasRunning ? "Resume" : "Begin Simulation" : "Next";
    }
    closeTutorial() {
      this.tutorialOverlay.classList.add("hidden");
      this.sim.markTutorialCompleted();
      if (this.lastSnap.screen === "playing") {
        this.sim.setPaused(false);
      }
      this.syncHudVisibility();
    }
    openGlossary() {
      this.glossaryReturnToPaused = this.lastSnap.paused;
      if (this.lastSnap.screen === "playing") {
        this.sim.setPaused(true);
      }
      this.glossaryOverlay.classList.remove("hidden");
      this.syncHudVisibility();
    }
    updateRecordBanner(record) {
      if (record.bestScore > 0) {
        this.titleBestRecord.textContent = `Best Model: ${record.bestGyr.toFixed(2)} Gyr \u2022 Score ${record.bestScore.toLocaleString()}`;
      } else {
        this.titleBestRecord.textContent = "Target: Survive 4.50 Billion Years with \u2265 25% Ocean Retention";
      }
    }
    showBanner(text, positive, durationMs) {
      this.flareBanner.textContent = text;
      this.flareBanner.classList.toggle("deflected", positive);
      this.flareBanner.classList.add("visible");
      window.clearTimeout(this.bannerTimeout);
      this.bannerTimeout = window.setTimeout(() => {
        this.flareBanner.classList.remove("visible");
      }, durationMs);
    }
    renderHud(snap) {
      this.syncHudVisibility();
      this.eraLabel.textContent = snap.era.name;
      this.gyrVal.textContent = `${snap.billionYears.toFixed(2)} / ${snap.maxBillionYears.toFixed(2)} Gyr`;
      const pctTime = Math.min(100, snap.billionYears / snap.maxBillionYears * 100);
      this.timelineBar.style.width = `${pctTime.toFixed(1)}%`;
      const angleDeg = snap.telemetry.balanceTilt * 10;
      this.balanceBeamGroup.setAttribute("transform", `rotate(${angleDeg.toFixed(1)} 110 18)`);
      this.balanceStatus.classList.remove("shielded", "balanced", "danger");
      this.balanceStatus.classList.add(snap.telemetry.status);
      this.balanceStatus.textContent = snap.telemetry.status === "danger" ? "STRIPPING!" : snap.telemetry.status === "shielded" ? "SHIELDED" : "EQUILIBRIUM";
      const oceanPct = Math.round(snap.oceanRetention);
      this.oceanVal.textContent = `${oceanPct}%`;
      this.oceanBar.style.width = `${Math.max(0, Math.min(100, snap.oceanRetention)).toFixed(1)}%`;
      this.oceanBar.classList.toggle("danger", snap.oceanRetention < 38);
      this.scoreVal.textContent = `SCORE: ${snap.score.toLocaleString()}`;
      this.btnSpeed.textContent = `${snap.speedMultiplier}x`;
      this.btnSpeed.classList.toggle("btn-active", snap.speedMultiplier === 2);
      this.btnPause.textContent = snap.paused ? "Resume" : "Pause";
      this.btnPause.classList.toggle("btn-active", snap.paused);
      const refFlare = snap.activeFlare ?? snap.forecast;
      this.nextFlareBadge.classList.remove("xray", "dual");
      if (refFlare.type === "xray") this.nextFlareBadge.classList.add("xray");
      else if (refFlare.type === "dual") this.nextFlareBadge.classList.add("dual");
      if (snap.activeFlare) {
        this.nextFlareBadge.textContent = `ACTIVE: ${snap.activeFlare.label}`;
      } else {
        const secs = Math.max(0, Math.ceil(snap.forecast.timeUntilHit));
        const hint = snap.forecast.type === "cme" ? "Need Magnet" : snap.forecast.type === "xray" ? "Need Ozone" : "Balanced";
        this.nextFlareBadge.textContent = `${snap.forecast.label} \u2022 ${secs}s (${hint})`;
      }
      this.teleLoss.textContent = `${snap.telemetry.atmLossKgPerSec} kg/s`;
      this.teleFlux.textContent = `${snap.telemetry.xrayFluxWm2} W/m\xB2`;
      this.teleTemp.textContent = `${snap.telemetry.twilightTempC} \xB0C`;
      this.sliderMag.value = String(snap.allocation.mag);
      this.sliderOzone.value = String(snap.allocation.ozone);
      this.sliderFlora.value = String(snap.allocation.flora);
      this.valMag.textContent = `${snap.allocation.mag}%`;
      this.valOzone.textContent = `${snap.allocation.ozone}%`;
      this.valFlora.textContent = `${snap.allocation.flora}%`;
    }
    renderSummary(victory, snap) {
      this.conceptOverlay.classList.add("hidden");
      this.tutorialOverlay.classList.add("hidden");
      this.el("summary-tag").textContent = victory ? "HABITABLE EXOPLANET ACHIEVED!" : "ATMOSPHERIC DESICCATION";
      this.el("summary-title").textContent = victory ? "Proxima b Preserved Its Oceans!" : "Proxima b Lost Its Liquid Oceans";
      this.el("summary-body").textContent = victory ? "Incredible planetary modeling! By balancing magnetic fields, ozone/CO2 shielding, and twilight-ring flora against billions of years of Red Dwarf superflares, Proxima Centauri b remained a living ocean world." : "Intense Red Dwarf superflares stripped Proxima b\u2019s oceans below the 25% critical threshold. Watch the Magnetic Spectrometer closely and shift power toward Magnet (for CME) or Ozone (for X-Rays) before each wave strikes!";
      this.el("sum-gyr").textContent = `${snap.billionYears.toFixed(2)} Gyr`;
      this.el("sum-ocean").textContent = `${Math.round(snap.oceanRetention)}%`;
      this.el("sum-deflected").textContent = `${snap.flaresDeflected} / ${snap.flaresTotal}`;
      this.el("sum-score").textContent = snap.score.toLocaleString();
      const rating = !victory ? "Astrobiology Note: Even real exoplanet scientists debate whether Proxima b kept its sky\u2014strong early magnetic fields and thick CO2/ozone layers are key!" : snap.oceanRetention >= 70 ? "Rating: S-Tier Ocean Sanctuary! Lush twilight ecosystems thrive across the permanent sunset ring." : "Rating: A-Tier Habitable World! Resilient oceans and subsurface aquifers survived 4.5 billion years.";
      this.el("summary-takeaway").textContent = rating;
      this.summaryOverlay.classList.remove("hidden");
    }
    startWaveformLoop() {
      const draw = () => {
        this.drawSpectrometerWaveform();
        this.rafId = window.requestAnimationFrame(draw);
      };
      this.rafId = window.requestAnimationFrame(draw);
    }
    drawSpectrometerWaveform() {
      const ctx = this.spectroCtx;
      if (!ctx) return;
      const w = this.spectroCanvas.width;
      const h = this.spectroCanvas.height;
      const snap = this.lastSnap;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 232, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      const refFlare = snap.activeFlare ?? snap.forecast;
      const strokeColor = snap.activeFlare ? "#ff4d5a" : refFlare.type === "xray" ? "#c084fc" : refFlare.type === "dual" ? "#ffb84d" : "#38e8ff";
      const amp = 4 + snap.magneticTension * (h * 0.36);
      const freq = snap.activeFlare ? 0.085 : 0.045;
      const phase = snap.waveformPhase * 2.1;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const env = Math.sin(x / w * Math.PI);
        const y = h / 2 + Math.sin(x * freq + phase) * amp * env + Math.sin(x * freq * 2.7 - phase * 1.4) * (amp * 0.35) * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    dispose() {
      window.cancelAnimationFrame(this.rafId);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new ProximaSimulation();
    const sound = new SoundController();
    void sound.preload();
    const hud = new HudController(sim, sound);
    const orbitalScene = new OrbitalScene();
    orbitalScene.setSimulation(sim);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060914",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [orbitalScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      sim.setPaused(true);
    });
    window.addEventListener("keydown", (ev) => {
      const snap = sim.getSnapshot();
      if (ev.code === "Space") {
        if (snap.screen === "title") {
          ev.preventDefault();
          sound.unlockAndStartBgm();
          hud.beginFromTitle(false);
        } else if (snap.screen === "playing") {
          ev.preventDefault();
          sim.togglePause();
        }
      } else if (ev.key === "1") {
        sim.setPreset("balanced");
      } else if (ev.key === "2") {
        sim.setPreset("magnet");
      } else if (ev.key === "3") {
        sim.setPreset("ozone");
      } else if (ev.key === "4") {
        sim.setPreset("flora");
      } else if (ev.key.toLowerCase() === "m") {
        sound.toggleMute();
      } else if (ev.key.toLowerCase() === "g") {
        hud.openGlossary();
      }
    });
    const buildState = () => {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: snap.oceanRetention >= snap.criticalOcean ? 1 : 0,
        oceanRetention: Number(snap.oceanRetention.toFixed(1)),
        billionYears: Number(snap.billionYears.toFixed(2)),
        eraIndex: snap.era.index,
        flaresDeflected: snap.flaresDeflected,
        paused: snap.paused,
        player: {
          mag: snap.allocation.mag,
          ozone: snap.allocation.ozone,
          flora: snap.allocation.flora
        }
      };
    };
    window.game = {
      get state() {
        return buildState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt, true);
        }
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      start(skipTutorial = true) {
        sound.unlockAndStartBgm();
        hud.beginFromTitle(skipTutorial);
      },
      setPreset(preset) {
        sim.setPreset(preset);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXV0d2dVay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL09yYml0YWxTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3N5c3RlbXMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgT3JiaXRhbFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3JiaXRhbFNjZW5lJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBQcm94aW1hU2ltdWxhdGlvbiB9IGZyb20gJy4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB7IFByZXNldE5hbWUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgc3lzdGVtIGZvbnQgaWYgZm9udCBsb2FkaW5nIGZhaWxzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IFByb3hpbWFTaW11bGF0aW9uKCk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICB2b2lkIHNvdW5kLnByZWxvYWQoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIHNvdW5kKTtcblxuICBjb25zdCBvcmJpdGFsU2NlbmUgPSBuZXcgT3JiaXRhbFNjZW5lKCk7XG4gIG9yYml0YWxTY2VuZS5zZXRTaW11bGF0aW9uKHNpbSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MDkxNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbb3JiaXRhbFNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICBzaW0uc2V0UGF1c2VkKHRydWUpO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGh1ZC5iZWdpbkZyb21UaXRsZShmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICcxJykge1xuICAgICAgc2ltLnNldFByZXNldCgnYmFsYW5jZWQnKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzInKSB7XG4gICAgICBzaW0uc2V0UHJlc2V0KCdtYWduZXQnKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzMnKSB7XG4gICAgICBzaW0uc2V0UHJlc2V0KCdvem9uZScpO1xuICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnNCcpIHtcbiAgICAgIHNpbS5zZXRQcmVzZXQoJ2Zsb3JhJyk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2cnKSB7XG4gICAgICBodWQub3Blbkdsb3NzYXJ5KCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgZGVidWdnaW5nXG4gIGNvbnN0IGJ1aWxkU3RhdGUgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICBsaXZlczogc25hcC5vY2VhblJldGVudGlvbiA+PSBzbmFwLmNyaXRpY2FsT2NlYW4gPyAxIDogMCxcbiAgICAgIG9jZWFuUmV0ZW50aW9uOiBOdW1iZXIoc25hcC5vY2VhblJldGVudGlvbi50b0ZpeGVkKDEpKSxcbiAgICAgIGJpbGxpb25ZZWFyczogTnVtYmVyKHNuYXAuYmlsbGlvblllYXJzLnRvRml4ZWQoMikpLFxuICAgICAgZXJhSW5kZXg6IHNuYXAuZXJhLmluZGV4LFxuICAgICAgZmxhcmVzRGVmbGVjdGVkOiBzbmFwLmZsYXJlc0RlZmxlY3RlZCxcbiAgICAgIHBhdXNlZDogc25hcC5wYXVzZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbWFnOiBzbmFwLmFsbG9jYXRpb24ubWFnLFxuICAgICAgICBvem9uZTogc25hcC5hbGxvY2F0aW9uLm96b25lLFxuICAgICAgICBmbG9yYTogc25hcC5hbGxvY2F0aW9uLmZsb3JhLFxuICAgICAgfSxcbiAgICB9O1xuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBidWlsZFN0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4xKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0KHNraXBUdXRvcmlhbCA9IHRydWUpIHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBodWQuYmVnaW5Gcm9tVGl0bGUoc2tpcFR1dG9yaWFsKTtcbiAgICB9LFxuICAgIHNldFByZXNldChwcmVzZXQ6IFByZXNldE5hbWUpIHtcbiAgICAgIHNpbS5zZXRQcmVzZXQocHJlc2V0KTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFByb3hpbWFTaW11bGF0aW9uIH0gZnJvbSAnLi4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB7IEZsYXJlRm9yZWNhc3QsIFNpbVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRmxhcmVXYXZlVmlzdWFsIHtcbiAgcHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMSBmcm9tIHN0YXIgdG8gcGxhbmV0XG4gIHR5cGU6IEZsYXJlRm9yZWNhc3RbJ3R5cGUnXTtcbiAgZGVmbGVjdGVkOiBib29sZWFuO1xuICBhbHBoYTogbnVtYmVyO1xuICBwYXJ0aWNsZXM6IEFycmF5PHsgb2Zmc2V0QW5nbGU6IG51bWJlcjsgc3BlZWRNdWx0OiBudW1iZXI7IHNpemU6IG51bWJlciB9Pjtcbn1cblxuaW50ZXJmYWNlIEZsb3JhUGFydGljbGUge1xuICB0OiBudW1iZXI7IC8vIC0xLi4xIGFsb25nIHRlcm1pbmF0b3JcbiAgcGhhc2U6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgT3JiaXRhbFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBQcm94aW1hU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYW5ldCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcm9iZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJHbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc3RhclBvcyA9IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDI0MCwgMzYwKTtcbiAgcHJpdmF0ZSBwbGFuZXRQb3MgPSBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMig5MjAsIDM2MCk7XG4gIHByaXZhdGUgc3RhclJhZGl1cyA9IDExMDtcbiAgcHJpdmF0ZSBwbGFuZXRSYWRpdXMgPSA5MjtcbiAgcHJpdmF0ZSBvcmJpdEFuZ2xlID0gMC42O1xuICBwcml2YXRlIHBpbmdSYWRpdXMgPSAwO1xuICBwcml2YXRlIHBpbmdBbHBoYSA9IDA7XG4gIHByaXZhdGUgc2hpZWxkRmxhc2ggPSAwO1xuICBwcml2YXRlIGhpdEZsYXNoID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVXYXZlczogRmxhcmVXYXZlVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9yYVBhcnRpY2xlczogRmxvcmFQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkZsYXJlV2FybmluZ0JvdW5kPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkZsYXJlTGF1bmNoQm91bmQ/OiAoZmxhcmU6IEZsYXJlRm9yZWNhc3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25GbGFyZU91dGNvbWVCb3VuZD86IChpbmZvOiB7IGZsYXJlOiBGbGFyZUZvcmVjYXN0OyBkZWZsZWN0ZWQ6IGJvb2xlYW4gfSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09yYml0YWxTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2ltdWxhdGlvbihzaW06IFByb3hpbWFTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlZXBfc3BhY2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2RlZXBfc3BhY2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm94aW1hX3N0YXInLCAnYXNzZXRzL3Nwcml0ZXMvcHJveGltYV9zdGFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJveGltYV9iJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3hpbWFfYi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwZWN0cm9tZXRlcl9wcm9iZScsICdhc3NldHMvc3ByaXRlcy9zcGVjdHJvbWV0ZXJfcHJvYmUucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlV2F2ZXMgPSBbXTtcbiAgICB0aGlzLnNoaWVsZEZsYXNoID0gMDtcbiAgICB0aGlzLmhpdEZsYXNoID0gMDtcbiAgICB0aGlzLnBpbmdBbHBoYSA9IDA7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RlZXBfc3BhY2UnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YXJHbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJveGltYV9zdGFyJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wbGFuZXQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJveGltYV9iJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53YXZlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnByb2JlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwZWN0cm9tZXRlcl9wcm9iZScpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5mbG9yYVBhcnRpY2xlcyA9IEFycmF5LmZyb20oeyBsZW5ndGg6IDIyIH0sIChfLCBpKSA9PiAoe1xuICAgICAgdDogLTAuODIgKyAoaSAvIDIxKSAqIDEuNjQsXG4gICAgICBwaGFzZTogaSAqIDAuNzcsXG4gICAgICBzaXplOiAyICsgKGkgJSAzKSxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMub25GbGFyZVdhcm5pbmdCb3VuZCA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5waW5nUmFkaXVzID0gMTI7XG4gICAgICAgIHRoaXMucGluZ0FscGhhID0gMTtcbiAgICAgIH07XG4gICAgICB0aGlzLm9uRmxhcmVMYXVuY2hCb3VuZCA9IChmbGFyZTogRmxhcmVGb3JlY2FzdCkgPT4ge1xuICAgICAgICBjb25zdCBwYXJ0aWNsZXMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAxOCB9LCAoXywgaSkgPT4gKHtcbiAgICAgICAgICBvZmZzZXRBbmdsZTogLTAuMzQgKyAoaSAvIDE3KSAqIDAuNjgsXG4gICAgICAgICAgc3BlZWRNdWx0OiAwLjkgKyAoaSAlIDQpICogMC4wNixcbiAgICAgICAgICBzaXplOiAzICsgKGkgJSA0KSAqIDEuNCxcbiAgICAgICAgfSkpO1xuICAgICAgICB0aGlzLmFjdGl2ZVdhdmVzLnB1c2goe1xuICAgICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICAgIHR5cGU6IGZsYXJlLnR5cGUsXG4gICAgICAgICAgZGVmbGVjdGVkOiBmYWxzZSxcbiAgICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgICBwYXJ0aWNsZXMsXG4gICAgICAgIH0pO1xuICAgICAgfTtcbiAgICAgIHRoaXMub25GbGFyZU91dGNvbWVCb3VuZCA9ICh7IGRlZmxlY3RlZCB9KSA9PiB7XG4gICAgICAgIGlmIChkZWZsZWN0ZWQpIHtcbiAgICAgICAgICB0aGlzLnNoaWVsZEZsYXNoID0gMTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmhpdEZsYXNoID0gMTtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA0KTtcbiAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgdGhpcy5zaW0ub24oJ2ZsYXJlV2FybmluZycsIHRoaXMub25GbGFyZVdhcm5pbmdCb3VuZCk7XG4gICAgICB0aGlzLnNpbS5vbignZmxhcmVMYXVuY2gnLCB0aGlzLm9uRmxhcmVMYXVuY2hCb3VuZCk7XG4gICAgICB0aGlzLnNpbS5vbignZmxhcmVPdXRjb21lJywgdGhpcy5vbkZsYXJlT3V0Y29tZUJvdW5kKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgICAgaWYgKHRoaXMub25GbGFyZVdhcm5pbmdCb3VuZCkgdGhpcy5zaW0ub2ZmKCdmbGFyZVdhcm5pbmcnLCB0aGlzLm9uRmxhcmVXYXJuaW5nQm91bmQpO1xuICAgICAgICBpZiAodGhpcy5vbkZsYXJlTGF1bmNoQm91bmQpIHRoaXMuc2ltLm9mZignZmxhcmVMYXVuY2gnLCB0aGlzLm9uRmxhcmVMYXVuY2hCb3VuZCk7XG4gICAgICAgIGlmICh0aGlzLm9uRmxhcmVPdXRjb21lQm91bmQpIHRoaXMuc2ltLm9mZignZmxhcmVPdXRjb21lJywgdGhpcy5vbkZsYXJlT3V0Y29tZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDMyMCwgaGVpZ2h0KTtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuXG4gICAgLy8gQ292ZXItc2NhbGUgZGVlcCBzcGFjZSBiYWNrZHJvcFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpICogMS4wNDtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFBvcnRyYWl0IHBob25lOiBTdGFyIG9uIHVwcGVyLWxlZnQsIFByb3hpbWEgYiBsb3dlci1jZW50ZXIgYmV0d2VlbiB0b3AgSFVEIGFuZCBib3R0b20gZG9ja1xuICAgICAgY29uc3QgYXJlbmFUb3AgPSBoICogMC4yMztcbiAgICAgIGNvbnN0IGFyZW5hQm90dG9tID0gaCAqIDAuNTU7XG4gICAgICBjb25zdCBtaWRZID0gKGFyZW5hVG9wICsgYXJlbmFCb3R0b20pICogMC41O1xuICAgICAgdGhpcy5zdGFyUG9zLnNldCh3ICogMC4yMiwgbWlkWSAtIDEyKTtcbiAgICAgIHRoaXMucGxhbmV0UG9zLnNldCh3ICogMC43MiwgbWlkWSArIDE0KTtcbiAgICAgIGNvbnN0IHVuaXQgPSBNYXRoLm1pbih3LCBoKSAqIDAuMjQ7XG4gICAgICB0aGlzLnN0YXJSYWRpdXMgPSBNYXRoLm1heCg0OCwgdW5pdCAqIDAuOTYpO1xuICAgICAgdGhpcy5wbGFuZXRSYWRpdXMgPSBNYXRoLm1heCg0MiwgdW5pdCAqIDAuOCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExhbmRzY2FwZSBkZXNrdG9wIC8gcGhvbmU6IFN0YXIgb24gbGVmdCwgUHJveGltYSBiIG9uIHJpZ2h0IGluIGNsZWFyIG1pZGRsZSBiYW5kXG4gICAgICBjb25zdCBtaWRZID0gaCAqIDAuNDg7XG4gICAgICB0aGlzLnN0YXJQb3Muc2V0KHcgKiAwLjIsIG1pZFkpO1xuICAgICAgdGhpcy5wbGFuZXRQb3Muc2V0KHcgKiAwLjc0LCBtaWRZKTtcbiAgICAgIGNvbnN0IHVuaXQgPSBNYXRoLm1pbih3ICogMC4xNDUsIGggKiAwLjIzKTtcbiAgICAgIHRoaXMuc3RhclJhZGl1cyA9IE1hdGgubWF4KDU0LCB1bml0ICogMS4xNSk7XG4gICAgICB0aGlzLnBsYW5ldFJhZGl1cyA9IE1hdGgubWF4KDQ2LCB1bml0ICogMC45Mik7XG4gICAgfVxuXG4gICAgdGhpcy5zdGFyLnNldFBvc2l0aW9uKHRoaXMuc3RhclBvcy54LCB0aGlzLnN0YXJQb3MueSk7XG4gICAgdGhpcy5zdGFyLnNldFNjYWxlKCh0aGlzLnN0YXJSYWRpdXMgKiAyKSAvIDQzNSk7XG5cbiAgICB0aGlzLnBsYW5ldC5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldFBvcy54LCB0aGlzLnBsYW5ldFBvcy55KTtcbiAgICB0aGlzLnBsYW5ldC5zZXRTY2FsZSgodGhpcy5wbGFuZXRSYWRpdXMgKiAyKSAvIDQ3OSk7XG5cbiAgICBjb25zdCBwcm9iZVNjYWxlID0gTWF0aC5tYXgoMC4xNiwgKHRoaXMucGxhbmV0UmFkaXVzICogMC40MikgLyAyNTYpO1xuICAgIHRoaXMucHJvYmUuc2V0U2NhbGUocHJvYmVTY2FsZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgIH1cblxuICAgIGNvbnN0IHNuYXA6IFNpbVNuYXBzaG90IHwgbnVsbCA9IHRoaXMuc2ltID8gdGhpcy5zaW0uZ2V0U25hcHNob3QoKSA6IG51bGw7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc25hcD8uc2NyZWVuID09PSAncGxheWluZycgJiYgIXNuYXAucGF1c2VkO1xuXG4gICAgLy8gR2VudGxlIHN0YXIgcm90YXRpb24gJiBwdWxzaW5nIGdsb3dcbiAgICB0aGlzLnN0YXIucm90YXRpb24gKz0gZHQgKiAwLjA0NTtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQpICogMC4wMjUgKyAoc25hcD8uYWN0aXZlRmxhcmUgPyAwLjA1IDogMCk7XG4gICAgdGhpcy5zdGFyLnNldFNjYWxlKCgodGhpcy5zdGFyUmFkaXVzICogMikgLyA0MzUpICogcHVsc2UpO1xuXG4gICAgLy8gU3BlY3Ryb21ldGVyIHByb2JlIG9yYml0cyBQcm94aW1hIGJcbiAgICB0aGlzLm9yYml0QW5nbGUgKz0gZHQgKiAoaXNQbGF5aW5nID8gMC43MiA6IDAuMzIpO1xuICAgIGNvbnN0IG9yYml0UnggPSB0aGlzLnBsYW5ldFJhZGl1cyAqIDEuNDg7XG4gICAgY29uc3Qgb3JiaXRSeSA9IHRoaXMucGxhbmV0UmFkaXVzICogMS4xNjtcbiAgICBjb25zdCBweCA9IHRoaXMucGxhbmV0UG9zLnggKyBNYXRoLmNvcyh0aGlzLm9yYml0QW5nbGUpICogb3JiaXRSeDtcbiAgICBjb25zdCBweSA9IHRoaXMucGxhbmV0UG9zLnkgKyBNYXRoLnNpbih0aGlzLm9yYml0QW5nbGUpICogb3JiaXRSeTtcbiAgICB0aGlzLnByb2JlLnNldFBvc2l0aW9uKHB4LCBweSk7XG4gICAgLy8gUG9pbnQgbWFnbmV0b21ldGVyIGJvb20gdG93YXJkIFJlZCBEd2FyZiBzdGFyXG4gICAgY29uc3QgYW5nbGVUb1N0YXIgPSBQaGFzZXIuTWF0aC5BbmdsZS5CZXR3ZWVuKHB4LCBweSwgdGhpcy5zdGFyUG9zLngsIHRoaXMuc3RhclBvcy55KTtcbiAgICB0aGlzLnByb2JlLnNldFJvdGF0aW9uKGFuZ2xlVG9TdGFyICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgLy8gRGVjYXkgZmxhc2hlcyAmIHNwZWN0cm9tZXRlciBwaW5nXG4gICAgdGhpcy5zaGllbGRGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkRmxhc2ggLSBkdCAqIDEuOSk7XG4gICAgdGhpcy5oaXRGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuaGl0Rmxhc2ggLSBkdCAqIDIuMik7XG4gICAgaWYgKHRoaXMucGluZ0FscGhhID4gMCkge1xuICAgICAgdGhpcy5waW5nUmFkaXVzICs9IGR0ICogMTkwO1xuICAgICAgdGhpcy5waW5nQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLnBpbmdBbHBoYSAtIGR0ICogMC45KTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcGxhbmV0IGRlc2ljY2F0aW9uIHRpbnQgd2hlbiBvY2VhbnMgcnVuIGxvd1xuICAgIGlmIChzbmFwICYmIHNuYXAub2NlYW5SZXRlbnRpb24gPCA0NSkge1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKCg0NSAtIHNuYXAub2NlYW5SZXRlbnRpb24pIC8gMjUsIDAsIDEpO1xuICAgICAgY29uc3QgciA9IDI1NTtcbiAgICAgIGNvbnN0IGcgPSBNYXRoLnJvdW5kKDI1NSAtIHQgKiA2NSk7XG4gICAgICBjb25zdCBiID0gTWF0aC5yb3VuZCgyNTUgLSB0ICogMTA1KTtcbiAgICAgIHRoaXMucGxhbmV0LnNldFRpbnQoUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IociwgZywgYikpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYW5ldC5jbGVhclRpbnQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclN0YXJHbG93KHNuYXApO1xuICAgIHRoaXMucmVuZGVyUGxhbmV0YXJ5RGVmZW5zZXMoc25hcCk7XG4gICAgdGhpcy51cGRhdGVBbmRSZW5kZXJGbGFyZXMoZHQsIHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGFyR2xvdyhzbmFwOiBTaW1TbmFwc2hvdCB8IG51bGwpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zdGFyR2xvd0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgZmxhcmVCb29zdCA9IHNuYXA/LmFjdGl2ZUZsYXJlID8gMC4xNiA6IDA7XG4gICAgY29uc3QgYnJlYXRoID0gMC4wNCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMSk7XG5cbiAgICBnLmZpbGxTdHlsZSgweGZmMmEzYywgMC4xNCArIGZsYXJlQm9vc3QgKyBicmVhdGgpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLnN0YXJQb3MueCwgdGhpcy5zdGFyUG9zLnksIHRoaXMuc3RhclJhZGl1cyAqIDEuNTUpO1xuXG4gICAgZy5maWxsU3R5bGUoMHhmZjZiMzUsIDAuMTggKyBmbGFyZUJvb3N0ICogMC44KTtcbiAgICBnLmZpbGxDaXJjbGUodGhpcy5zdGFyUG9zLngsIHRoaXMuc3RhclBvcy55LCB0aGlzLnN0YXJSYWRpdXMgKiAxLjI1KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGxhbmV0YXJ5RGVmZW5zZXMoc25hcDogU2ltU25hcHNob3QgfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgbWFnID0gc25hcCA/IHNuYXAuYWxsb2NhdGlvbi5tYWcgOiAzNDtcbiAgICBjb25zdCBvem9uZSA9IHNuYXAgPyBzbmFwLmFsbG9jYXRpb24ub3pvbmUgOiAzMztcbiAgICBjb25zdCBmbG9yYSA9IHNuYXAgPyBzbmFwLmFsbG9jYXRpb24uZmxvcmEgOiAzMztcbiAgICBjb25zdCBvY2VhbiA9IHNuYXAgPyBzbmFwLm9jZWFuUmV0ZW50aW9uIDogODU7XG4gICAgY29uc3QgZGlyVG9TdGFyID0gUGhhc2VyLk1hdGguQW5nbGUuQmV0d2VlbihcbiAgICAgIHRoaXMucGxhbmV0UG9zLngsXG4gICAgICB0aGlzLnBsYW5ldFBvcy55LFxuICAgICAgdGhpcy5zdGFyUG9zLngsXG4gICAgICB0aGlzLnN0YXJQb3MueSxcbiAgICApO1xuXG4gICAgLy8gMS4gT3pvbmUgJiBDTzIgQXRtb3NwaGVyaWMgSGFsb1xuICAgIGNvbnN0IG96b25lQWxwaGEgPSAwLjEgKyAob3pvbmUgLyAxMDApICogMC40NTtcbiAgICBjb25zdCBvem9uZVRoaWNrbmVzcyA9IDMgKyAob3pvbmUgLyAxMDApICogMTA7XG4gICAgZy5saW5lU3R5bGUob3pvbmVUaGlja25lc3MsIDB4YjY4MmZmLCBvem9uZUFscGhhKTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnBsYW5ldFBvcy54LCB0aGlzLnBsYW5ldFBvcy55LCB0aGlzLnBsYW5ldFJhZGl1cyAqIDEuMDcpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NjdlOGY5LCBvem9uZUFscGhhICogMC43KTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnBsYW5ldFBvcy54LCB0aGlzLnBsYW5ldFBvcy55LCB0aGlzLnBsYW5ldFJhZGl1cyAqIDEuMTIpO1xuXG4gICAgLy8gMi4gU2hpbW1lcmluZyBDeWFuIE1hZ25ldG9zcGhlcmUgQm93LVNob2NrIEFyY3MgZmFjaW5nIHRoZSBSZWQgRHdhcmZcbiAgICBjb25zdCBtYWdOb3JtID0gbWFnIC8gMTAwO1xuICAgIGNvbnN0IGFyY0NvdW50ID0gMztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFyY0NvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnBsYW5ldFJhZGl1cyAqICgxLjI2ICsgaSAqIDAuMTYgKyBtYWdOb3JtICogMC4xNSk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKFxuICAgICAgICAwLjk1LFxuICAgICAgICAoMC4xNiArIG1hZ05vcm0gKiAwLjUyICsgdGhpcy5zaGllbGRGbGFzaCAqIDAuNDUpICogKDEgLSBpICogMC4yMiksXG4gICAgICApO1xuICAgICAgY29uc3Qgd2lkdGggPSAyICsgbWFnTm9ybSAqIDMuNSArIHRoaXMuc2hpZWxkRmxhc2ggKiAyLjU7XG4gICAgICBjb25zdCBzcGFuID0gMC45NSArIG1hZ05vcm0gKiAwLjQ4O1xuICAgICAgZy5saW5lU3R5bGUod2lkdGgsIHRoaXMuc2hpZWxkRmxhc2ggPiAwLjEgPyAweDdmZmZlMCA6IDB4MzhlOGZmLCBhbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoXG4gICAgICAgIHRoaXMucGxhbmV0UG9zLngsXG4gICAgICAgIHRoaXMucGxhbmV0UG9zLnksXG4gICAgICAgIHIsXG4gICAgICAgIGRpclRvU3RhciAtIHNwYW4sXG4gICAgICAgIGRpclRvU3RhciArIHNwYW4sXG4gICAgICAgIGZhbHNlLFxuICAgICAgKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDMuIFR3aWxpZ2h0LVJpbmcgRmxvcmEgU2hpbW1lciBhbG9uZyB0aGUgdmVydGljYWwgdGVybWluYXRvciBtZXJpZGlhblxuICAgIGNvbnN0IGZsb3JhQWxwaGEgPSBNYXRoLm1pbigwLjk1LCAoZmxvcmEgLyAxMDApICogKG9jZWFuIC8gMTAwKSAqIDEuMTUpO1xuICAgIGlmIChmbG9yYUFscGhhID4gMC4wOCkge1xuICAgICAgY29uc3QgcGVycEFuZ2xlID0gZGlyVG9TdGFyICsgTWF0aC5QSSAvIDI7XG4gICAgICBmb3IgKGNvbnN0IGZwIG9mIHRoaXMuZmxvcmFQYXJ0aWNsZXMpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IGZwLnQgKiB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuODY7XG4gICAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNSArIGZwLnBoYXNlKSAqIDQ7XG4gICAgICAgIGNvbnN0IGZ4ID0gdGhpcy5wbGFuZXRQb3MueCArIE1hdGguY29zKHBlcnBBbmdsZSkgKiBkaXN0ICsgTWF0aC5jb3MoZGlyVG9TdGFyKSAqIHdvYmJsZTtcbiAgICAgICAgY29uc3QgZnkgPSB0aGlzLnBsYW5ldFBvcy55ICsgTWF0aC5zaW4ocGVycEFuZ2xlKSAqIGRpc3QgKyBNYXRoLnNpbihkaXJUb1N0YXIpICogd29iYmxlO1xuICAgICAgICBjb25zdCBwdWxzZUEgPSBmbG9yYUFscGhhICogKDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4yICsgZnAucGhhc2UpKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgzNGU4OWUsIHB1bHNlQSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShmeCwgZnksIGZwLnNpemUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFNwZWN0cm9tZXRlciBQaW5nIFJpbmcgcmFkaWF0aW5nIGZyb20gdGhlIFByb2JlXG4gICAgaWYgKHRoaXMucGluZ0FscGhhID4gMC4wMikge1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweDM4ZThmZiwgdGhpcy5waW5nQWxwaGEgKiAwLjc1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMucHJvYmUueCwgdGhpcy5wcm9iZS55LCB0aGlzLnBpbmdSYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIDUuIFJhZGlhdGlvbiBJbXBhY3QgUmVkIEZsYXNoIE92ZXJsYXlcbiAgICBpZiAodGhpcy5oaXRGbGFzaCA+IDAuMDIpIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmYzYjUyLCB0aGlzLmhpdEZsYXNoICogMC4yOCk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy5wbGFuZXRQb3MueCwgdGhpcy5wbGFuZXRQb3MueSwgdGhpcy5wbGFuZXRSYWRpdXMgKiAxLjE4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZFJlbmRlckZsYXJlcyhkdDogbnVtYmVyLCBzbmFwOiBTaW1TbmFwc2hvdCB8IG51bGwpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53YXZlR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuQmV0d2VlbihcbiAgICAgIHRoaXMuc3RhclBvcy54LFxuICAgICAgdGhpcy5zdGFyUG9zLnksXG4gICAgICB0aGlzLnBsYW5ldFBvcy54LFxuICAgICAgdGhpcy5wbGFuZXRQb3MueSxcbiAgICApO1xuICAgIGNvbnN0IHRvdGFsRGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICB0aGlzLnN0YXJQb3MueCxcbiAgICAgIHRoaXMuc3RhclBvcy55LFxuICAgICAgdGhpcy5wbGFuZXRQb3MueCxcbiAgICAgIHRoaXMucGxhbmV0UG9zLnksXG4gICAgKTtcbiAgICBjb25zdCB0cmF2ZWxEaXN0ID0gTWF0aC5tYXgoODAsIHRvdGFsRGlzdCAtIHRoaXMuc3RhclJhZGl1cyAqIDAuNyAtIHRoaXMucGxhbmV0UmFkaXVzICogMS4xKTtcblxuICAgIC8vIFN1YnRsZSBjb250aW51b3VzIFJlZCBEd2FyZiBzdGVsbGFyIHdpbmQgc3RyZWFrc1xuICAgIGNvbnN0IHdpbmRDb2xvciA9IHNuYXA/LmFjdGl2ZUZsYXJlID8gMHhmZjVhNWYgOiAweGZmN2I1NDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgcCA9ICgodGhpcy5lbGFwc2VkICogMC4zNSArIGkgKiAwLjEyNSkgJSAxKTtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IChpIC0gMy41KSAqIDAuMDk7XG4gICAgICBjb25zdCBkID0gdGhpcy5zdGFyUmFkaXVzICogMC45ICsgcCAqIHRyYXZlbERpc3Q7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuc3RhclBvcy54ICsgTWF0aC5jb3MoYW5nbGUgKyBzcHJlYWQpICogZDtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5zdGFyUG9zLnkgKyBNYXRoLnNpbihhbmdsZSArIHNwcmVhZCkgKiBkO1xuICAgICAgY29uc3QgZXggPSBzeCArIE1hdGguY29zKGFuZ2xlICsgc3ByZWFkKSAqIDE4O1xuICAgICAgY29uc3QgZXkgPSBzeSArIE1hdGguc2luKGFuZ2xlICsgc3ByZWFkKSAqIDE4O1xuICAgICAgZy5saW5lU3R5bGUoMS40LCB3aW5kQ29sb3IsICgxIC0gcCkgKiAwLjI0KTtcbiAgICAgIGcubGluZUJldHdlZW4oc3gsIHN5LCBleCwgZXkpO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBTdXBlcmZsYXJlIFNob2Nrd2F2ZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5hY3RpdmVXYXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgd2F2ZSA9IHRoaXMuYWN0aXZlV2F2ZXNbaV07XG4gICAgICBjb25zdCBzcGVlZCA9IHdhdmUudHlwZSA9PT0gJ3hyYXknID8gMC41NiA6IDAuMzY7XG4gICAgICB3YXZlLnByb2dyZXNzICs9IGR0ICogc3BlZWQ7XG5cbiAgICAgIGlmICh3YXZlLnByb2dyZXNzID49IDEuMTUpIHtcbiAgICAgICAgd2F2ZS5hbHBoYSAtPSBkdCAqIDIuMjtcbiAgICAgIH1cbiAgICAgIGlmICh3YXZlLmFscGhhIDw9IDApIHtcbiAgICAgICAgdGhpcy5hY3RpdmVXYXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBjbGFtcGVkUCA9IE1hdGgubWluKDEuMDgsIHdhdmUucHJvZ3Jlc3MpO1xuICAgICAgY29uc3QgZGlzdCA9IHRoaXMuc3RhclJhZGl1cyAqIDAuOCArIGNsYW1wZWRQICogdHJhdmVsRGlzdDtcbiAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgd2F2ZS50eXBlID09PSAnY21lJyA/IDB4ZmY1NTMzIDogd2F2ZS50eXBlID09PSAneHJheScgPyAweGU4NzlmOSA6IDB4ZmZiODRkO1xuXG4gICAgICAvLyBMZWFkaW5nIGN1cnZlZCBzaG9ja3dhdmUgYXJjXG4gICAgICBnLmxpbmVTdHlsZSh3YXZlLnR5cGUgPT09ICdkdWFsJyA/IDYgOiA0LCBjb2xvciwgd2F2ZS5hbHBoYSAqIDAuODgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKFxuICAgICAgICB0aGlzLnN0YXJQb3MueCxcbiAgICAgICAgdGhpcy5zdGFyUG9zLnksXG4gICAgICAgIGRpc3QsXG4gICAgICAgIGFuZ2xlIC0gMC4zNixcbiAgICAgICAgYW5nbGUgKyAwLjM2LFxuICAgICAgICBmYWxzZSxcbiAgICAgICk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gU2Vjb25kYXJ5IGx1bWlub3VzIHRyYWlsIGFyY1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIHdhdmUuYWxwaGEgKiAwLjUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKFxuICAgICAgICB0aGlzLnN0YXJQb3MueCxcbiAgICAgICAgdGhpcy5zdGFyUG9zLnksXG4gICAgICAgIE1hdGgubWF4KDIwLCBkaXN0IC0gMTApLFxuICAgICAgICBhbmdsZSAtIDAuMjgsXG4gICAgICAgIGFuZ2xlICsgMC4yOCxcbiAgICAgICAgZmFsc2UsXG4gICAgICApO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEhpZ2gtZW5lcmd5IGZsYXJlIHBhcnRpY2xlc1xuICAgICAgZm9yIChjb25zdCBwdCBvZiB3YXZlLnBhcnRpY2xlcykge1xuICAgICAgICBjb25zdCBwZCA9IHRoaXMuc3RhclJhZGl1cyAqIDAuOCArIE1hdGgubWluKDEuMTIsIHdhdmUucHJvZ3Jlc3MgKiBwdC5zcGVlZE11bHQpICogdHJhdmVsRGlzdDtcbiAgICAgICAgY29uc3QgcHggPSB0aGlzLnN0YXJQb3MueCArIE1hdGguY29zKGFuZ2xlICsgcHQub2Zmc2V0QW5nbGUpICogcGQ7XG4gICAgICAgIGNvbnN0IHB5ID0gdGhpcy5zdGFyUG9zLnkgKyBNYXRoLnNpbihhbmdsZSArIHB0Lm9mZnNldEFuZ2xlKSAqIHBkO1xuICAgICAgICBnLmZpbGxTdHlsZShjb2xvciwgd2F2ZS5hbHBoYSAqIDAuODUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBwdC5zaXplKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUyA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfc3BhY2UubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHBpbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3Bpbmcud2F2JyxcbiAgd2FybmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnLFxuICBkZWZsZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9kZWZsZWN0LndhdicsXG4gIGltcGFjdDogJ2Fzc2V0cy9hdWRpby9zZnhfaW1wYWN0LndhdicsXG4gIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWlsZXN0b25lLndhdicsXG4gIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgZ2FtZW92ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2dhbWVvdmVyLndhdicsXG59O1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPSBFeGNsdWRlPGtleW9mIHR5cGVvZiBUUkFDS1MsICdiZ20nPjtcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncHJveGltYV9mbGFyZV9iYWxhbmNlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBDb25jZXB0UG9wdXAsIEVyYUluZm8sIEdsb3NzYXJ5VGVybSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRVJBUzogRXJhSW5mb1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ0VSQSAxOiBWSU9MRU5UIFlPVVRIJyxcbiAgICBzdGFydEd5cjogMC4wLFxuICAgIGVuZEd5cjogMS4wLFxuICAgIHN1bW1hcnk6ICdZb3VuZyBQcm94aW1hIENlbnRhdXJpIHVubGVhc2hlcyBmcmVxdWVudCBtYWduZXRpYyBwbGFzbWEgc3Rvcm1zLicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnRVJBIDI6IFgtUkFZIFNVUkdFUycsXG4gICAgc3RhcnRHeXI6IDEuMCxcbiAgICBlbmRHeXI6IDIuMixcbiAgICBzdW1tYXJ5OiAnSW50ZW5zZSBYLXJheSBzdXBlcmZsYXJlcyB0ZXN0IHlvdXIgb3pvbmUgYW5kIENPMiBhdG1vc3BoZXJpYyBzaGllbGQuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdFUkEgMzogVFdJTElHSFQgQkxPT00nLFxuICAgIHN0YXJ0R3lyOiAyLjIsXG4gICAgZW5kR3lyOiAzLjUsXG4gICAgc3VtbWFyeTogJ0hhcmR5IGRhcmstZW1lcmFsZCBmbG9yYSBjb2xvbml6ZSB0aGUgcGVybWFuZW50IHN1bnNldCByaW5nLCBzdGFiaWxpemluZyBvY2VhbnMuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdFUkEgNDogQU5DSUVOVCBFUVVJTElCUklVTScsXG4gICAgc3RhcnRHeXI6IDMuNSxcbiAgICBlbmRHeXI6IDQuNSxcbiAgICBzdW1tYXJ5OiAnUmFyZSBEdWFsIE1lZ2EtRmxhcmVzIHN0cmlrZVx1MjAxNGhvbGQgeW91ciBvY2VhbnMgYWJvdmUgMjUlIHRvIHJlYWNoIDQuNSBHeXIhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJ1dlbGNvbWUgdG8gUHJveGltYSBDZW50YXVyaSBiIScsXG4gICAgYm9keTogJ1lvdSBhcmUgYW4gYXN0cm9iaW9sb2d5IHBoeXNpY2lzdCBtb2RlbGluZyBvdXIgY2xvc2VzdCBleG9wbGFuZXRcdTIwMTRvbmx5IDQuMjQgbGlnaHQteWVhcnMgZnJvbSBFYXJ0aCEgUHJveGltYSBiIG9yYml0cyBpbiB0aGUgdGVtcGVyYXRlIHpvbmUgb2YgYSBSZWQgRHdhcmYgc3Rhciwgd2hlcmUgbGlxdWlkIG9jZWFucyBjYW4gZXhpc3QsIGJ1dCBzdXBlcmZsYXJlcyB0aHJlYXRlbiB0byBzdHJpcCBhd2F5IGl0cyBhdG1vc3BoZXJlLicsXG4gICAgdGlwOiAnR29hbDogU3Vydml2ZSA0LjUgQmlsbGlvbiBZZWFycyAoR3lyKSB3aGlsZSBrZWVwaW5nIE9jZWFuIFJldGVudGlvbiBhYm92ZSB0aGUgMjUlIGNyaXRpY2FsIGxpbmUuJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnV2F0Y2ggdGhlIEJhbGFuY2UgU2NhbGUgRnVsY3J1bScsXG4gICAgYm9keTogJ0F0IHRoZSB0b3AgY2VudGVyLCB0aGUgQmFsYW5jZSBTY2FsZSBjb21wYXJlcyBJbmNvbWluZyBGbGFyZSBGb3JjZSAoY3JpbXNvbiBsZWZ0IHBhbikgYWdhaW5zdCB5b3VyIFBsYW5ldGFyeSBEZWZlbnNlIChlbWVyYWxkIHJpZ2h0IHBhbikuIFdoZW4gRGVmZW5zZSBvdXR3ZWlnaHMgRmxhcmUgRm9yY2UsIFByb3hpbWEgYiBkZWZsZWN0cyByYWRpYXRpb24gYW5kIHByb3RlY3RzIGl0cyBza3kuJyxcbiAgICB0aXA6ICdJZiB0aGUgYmVhbSB0aXBzIGNyaW1zb24gdG93YXJkIEZMQVJFLCBhdG1vc3BoZXJpYyBnYXNlcyBlc2NhcGUgaW50byBzcGFjZSBhbmQgT2NlYW4gUmV0ZW50aW9uIGRyb3BzIScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1JlYWQgdGhlIE1hZ25ldGljIFNwZWN0cm9tZXRlcicsXG4gICAgYm9keTogJ1lvdXIgb3JiaXRpbmcgcHJvYmUgc2NhbnMgUHJveGltYSBDZW50YXVyaVx1MjAxOXMgbWFnbmV0aWMgd2F2ZXMgdG8gd2FybiB5b3UgYmVmb3JlIGVhY2ggc3VwZXJmbGFyZSBoaXRzLiBDTUUgUGxhc21hIFdhdmVzIHJlcXVpcmUgc3Ryb25nIE1hZ25ldGljIEZpZWxkczsgWC1SYXkgU3VwZXJmbGFyZXMgcmVxdWlyZSB0aGljayBPem9uZSAmIENPMiBzaGllbGRpbmcuJyxcbiAgICB0aXA6ICdXYXRjaCB0aGUgc3BlY3Ryb21ldGVyIGNvdW50ZG93biBiYWRnZSBzbyB5b3UgY2FuIHNoaWZ0IHBvd2VyIEJFRk9SRSB0aGUgZmxhcmUgYXJyaXZlcyEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdCYWxhbmNlIFlvdXIgMTAwJSBQbGFuZXRhcnkgQnVkZ2V0JyxcbiAgICBib2R5OiAnVXNlIHRoZSB0aHJlZSBzbGlkZXJzIG9yIFF1aWNrIFByZXNldCBidXR0b25zIChCYWxhbmNlZCwgTWF4IE1hZ25ldCwgTWF4IE96b25lLCBNYXggRmxvcmEpIHRvIHNoaWZ0IGVuZXJneSBhY3Jvc3MgZGVmZW5zZXMuIEJldHdlZW4gZmxhcmVzLCBib29zdGluZyBUd2lsaWdodCBGbG9yYSBoZWxwcyBsb2NrIGFuZCBnZW50bHkgcmVzdG9yZSBsaXF1aWQgb2NlYW4gcmVzZXJ2ZXMuJyxcbiAgICB0aXA6ICdLZXlib2FyZCBzaG9ydGN1dHM6IFByZXNzIDFcdTIwMTM0IGZvciBxdWljayBwcmVzZXRzLCBTcGFjZSB0byBQYXVzZSwgYW5kIEcgZm9yIHRoZSBTY2llbmNlIEdsb3NzYXJ5LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRQb3B1cD4gPSB7XG4gIGNtZV9mbGFyZToge1xuICAgIGlkOiAnY21lX2ZsYXJlJyxcbiAgICB0YWc6ICdORVcgUEhFTk9NRU5PTiBcdTIwMjIgQ01FJyxcbiAgICB0aXRsZTogJ0Nvcm9uYWwgTWFzcyBFamVjdGlvbiAoQ01FKSBEZXRlY3RlZCEnLFxuICAgIGJvZHk6ICdQcm94aW1hIENlbnRhdXJpIGp1c3QgaHVybGVkIGEgaHVnZSB3YXZlIG9mIGVsZWN0cmljYWxseSBjaGFyZ2VkIHBsYXNtYSB0b3dhcmQgUHJveGltYSBiLiBXaXRob3V0IGEgc3Ryb25nIG1hZ25ldGljIGZpZWxkLCB0aGlzIHN0ZWxsYXIgd2luZCBzbGFtcyBzdHJhaWdodCBpbnRvIHRoZSB1cHBlciBhdG1vc3BoZXJlIGFuZCBibG93cyBhaXIgbW9sZWN1bGVzIGludG8gc3BhY2UuJyxcbiAgICB0aXA6ICdDb3VudGVyLXN0cmF0ZWd5OiBTbGlkZSBNYWduZXRpYyBGaWVsZCB1cCAob3IgdGFwIFwiTWF4IE1hZ25ldFwiKSBzbyBQcm94aW1hIGJcdTIwMTlzIGN5YW4gbWFnbmV0b3NwaGVyZSBiZW5kcyB0aGUgY2hhcmdlZCBwYXJ0aWNsZXMgaGFybWxlc3NseSBhcm91bmQgdGhlIHBsYW5ldCEnLFxuICB9LFxuICB4cmF5X2ZsYXJlOiB7XG4gICAgaWQ6ICd4cmF5X2ZsYXJlJyxcbiAgICB0YWc6ICdORVcgUEhFTk9NRU5PTiBcdTIwMjIgWC1SQVkgQlVSU1QnLFxuICAgIHRpdGxlOiAnWC1SYXkgU3VwZXJmbGFyZSBBcHByb2FjaGluZyEnLFxuICAgIGJvZHk6ICdVbmxpa2UgY2hhcmdlZCBwbGFzbWEsIFgtcmF5cyBhbmQgRXh0cmVtZSBVbHRyYXZpb2xldCAoRVVWKSBsaWdodCB0cmF2ZWwgYXQgdGhlIHNwZWVkIG9mIGxpZ2h0IGFuZCBwYXNzIHJpZ2h0IHRocm91Z2ggbWFnbmV0aWMgZmllbGRzISBUaGV5IGhlYXQgdGhlIHVwcGVyIHNreSBhbmQgYnJlYWsgYXBhcnQgd2F0ZXIgbW9sZWN1bGVzLicsXG4gICAgdGlwOiAnQ291bnRlci1zdHJhdGVneTogQm9vc3QgT3pvbmUgJiBDTzIgU2hpZWxkaW5nIChvciB0YXAgXCJNYXggT3pvbmVcIikgdG8gYWJzb3JiIGhpZ2gtZW5lcmd5IFgtcmF5cyBiZWZvcmUgdGhleSByZWFjaCB0aGUgc3VyZmFjZSBvY2VhbnMuJyxcbiAgfSxcbiAgdHdpbGlnaHRfYmxvb206IHtcbiAgICBpZDogJ3R3aWxpZ2h0X2Jsb29tJyxcbiAgICB0YWc6ICdFUkEgMyBNSUxFU1RPTkUgXHUyMDIyIEFTVFJPQklPTE9HWScsXG4gICAgdGl0bGU6ICdUd2lsaWdodC1SaW5nIEZsb3JhIEJsb29tIScsXG4gICAgYm9keTogJ0JlY2F1c2UgUHJveGltYSBiIGlzIHRpZGFsbHkgbG9ja2VkLCBvbmUgc2lkZSBhbHdheXMgZmFjZXMgdGhlIHN0YXIgYW5kIHRoZSBvdGhlciBpcyBmcm96ZW4gbmlnaHQuIEFsb25nIHRoZSBwZXJtYW5lbnQgc3Vuc2V0IHJpbmcgKHRoZSB0ZXJtaW5hdG9yKSwgaGFyZHkgcGhvdG9zeW50aGV0aWMgZmxvcmEgbm93IHRocml2ZSBpbiBtaWxkIHRlbXBlcmF0dXJlcyEnLFxuICAgIHRpcDogJ0JvbnVzIHVubG9ja2VkOiBBbGxvY2F0aW5nIHBvd2VyIHRvIFR3aWxpZ2h0IEZsb3JhIG5vdyByZXN0b3JlcyBPY2VhbiBSZXRlbnRpb24gZmFzdGVyIGR1cmluZyBjYWxtIGludGVydmFscyBiZXR3ZWVuIGZsYXJlcyEnLFxuICB9LFxuICBkdWFsX21lZ2FmbGFyZToge1xuICAgIGlkOiAnZHVhbF9tZWdhZmxhcmUnLFxuICAgIHRhZzogJ0VSQSA0IENIQUxMRU5HRSBcdTIwMjIgU1VQRVJGTEFSRScsXG4gICAgdGl0bGU6ICdEdWFsIE1lZ2EtRmxhcmUgV2FybmluZyEnLFxuICAgIGJvZHk6ICdBIGdpYW50IHN0YXJzcG90IGVydXB0aW9uIGlzIGNvbWJpbmluZyBCT1RIIGEgaGlnaC1lbmVyZ3kgWC1SYXkgZmxhc2ggYW5kIGEgbWFzc2l2ZSBDTUUgcGxhc21hIHdhdmUgYXQgdGhlIHNhbWUgdGltZS4gTm8gc2luZ2xlIHNoaWVsZCBjYW4gYmxvY2sgYm90aCBhbG9uZSEnLFxuICAgIHRpcDogJ0NvdW50ZXItc3RyYXRlZ3k6IFVzZSBhIHN0cm9uZyBCYWxhbmNlZCBtaXggb2YgTWFnbmV0aWMgRmllbGQgKyBPem9uZSAmIENPMiB0byBob2xkIHRoZSBCYWxhbmNlIFNjYWxlIHN0ZWFkeSB0aHJvdWdoIHRoZSBzdG9ybS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX1RFUk1TOiBHbG9zc2FyeVRlcm1bXSA9IFtcbiAge1xuICAgIHRlcm06ICdSZWQgRHdhcmYgKE0tRHdhcmYgU3RhciknLFxuICAgIGRlZmluaXRpb246ICdBIHNtYWxsLCBjb29sLCByZWRkaXNoIHN0YXIgbXVjaCBkaW1tZXIgdGhhbiBvdXIgU3VuLiBSZWQgZHdhcmZzIGxpdmUgZm9yIHRyaWxsaW9ucyBvZiB5ZWFycywgYnV0IHRoZXkgYXJlIHZlcnkgYWN0aXZlIGFuZCBzaG9vdCBvdXQgZnJlcXVlbnQgc3VwZXJmbGFyZXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdYLVJheSBTdXBlcmZsYXJlJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzdWRkZW4sIG1hc3NpdmUgZXhwbG9zaW9uIG9mIGhpZ2gtZW5lcmd5IFgtcmF5IGFuZCB1bHRyYXZpb2xldCBsaWdodCBmcm9tIGEgc3Rhclx1MjAxNGh1bmRyZWRzIHRvIHRob3VzYW5kcyBvZiB0aW1lcyBzdHJvbmdlciB0aGFuIHR5cGljYWwgZmxhcmVzIGZyb20gb3VyIFN1bi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Nvcm9uYWwgTWFzcyBFamVjdGlvbiAoQ01FKScsXG4gICAgZGVmaW5pdGlvbjogJ0EgZ2lhbnQgY2xvdWQgb2YgaG90LCBlbGVjdHJpY2FsbHkgY2hhcmdlZCBnYXMgKHBsYXNtYSkgYmxhc3RlZCBpbnRvIHNwYWNlIGJ5IGEgc3Rhclx1MjAxOXMgdGFuZ2xlZCBtYWduZXRpYyBmaWVsZHMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdNYWduZXRvc3BoZXJlIChNYWduZXRpYyBGaWVsZCknLFxuICAgIGRlZmluaXRpb246ICdBbiBpbnZpc2libGUgbWFnbmV0aWMgYnViYmxlIGdlbmVyYXRlZCBieSBhIHBsYW5ldFx1MjAxOXMgc3Bpbm5pbmcgbW9sdGVuIGNvcmUuIEl0IGFjdHMgbGlrZSBhIHNoaWVsZCB0aGF0IGRlZmxlY3RzIGNoYXJnZWQgc3RlbGxhciB3aW5kIGF3YXkgZnJvbSB0aGUgYXRtb3NwaGVyZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ096b25lICYgQ08yIFNoaWVsZCcsXG4gICAgZGVmaW5pdGlvbjogJ1Byb3RlY3RpdmUgYXRtb3NwaGVyaWMgZ2FzZXMuIE96b25lIGFic29yYnMgaGFybWZ1bCBVViBhbmQgWC1yYXkgcmFkaWF0aW9uLCB3aGlsZSBDTzIgdHJhcHMgZ2VudGxlIHdhcm10aCBzbyBvY2VhbnMgc3RheSBsaXF1aWQgaW5zdGVhZCBvZiBmcmVlemluZy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1Rlcm1pbmF0b3IgKFR3aWxpZ2h0IFJpbmcpJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIHBlcm1hbmVudCBzdW5zZXQgYm9yZGVyIGJldHdlZW4gdGhlIGJsYXppbmcgc3VubGl0IGRheXNpZGUgYW5kIGljeSBkYXJrIG5pZ2h0c2lkZSBvbiBhIHRpZGFsbHkgbG9ja2VkIHBsYW5ldFx1MjAxNG9mdGVuIHRoZSBtb3N0IGNvbWZvcnRhYmxlIHpvbmUgZm9yIGxpZmUhJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUaWRhbGx5IExvY2tlZCcsXG4gICAgZGVmaW5pdGlvbjogJ1doZW4gYSBwbGFuZXQgb3JiaXRzIHNvIGNsb3NlIHRvIGl0cyBzdGFyIHRoYXQgZ3Jhdml0eSBsb2NrcyBvbmUgc2lkZSB0byBhbHdheXMgZmFjZSB0aGUgc3RhciwganVzdCBsaWtlIEVhcnRoXHUyMDE5cyBNb29uIGFsd2F5cyBzaG93cyB1cyB0aGUgc2FtZSBmYWNlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTWFnbmV0aWMgU3BlY3Ryb21ldGVyJyxcbiAgICBkZWZpbml0aW9uOiAnQSByZWFsIHNjaWVudGlmaWMgaW5zdHJ1bWVudCBjYXJyaWVkIG9uIHNwYWNlIHByb2JlcyB0aGF0IG1lYXN1cmVzIG1hZ25ldGljIGZpZWxkIHdhdmVzIGFuZCBjaGFyZ2VkIHBhcnRpY2xlcyB0byBmb3JlY2FzdCBpbmNvbWluZyBzcGFjZSB3ZWF0aGVyLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ09OQ0VQVF9QT1BVUFMsIEVSQVMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQge1xuICBDb25jZXB0UG9wdXAsXG4gIERlZmVuc2VBbGxvY2F0aW9uLFxuICBEZWZlbnNlS2V5LFxuICBFcmFJbmZvLFxuICBGbGFyZUZvcmVjYXN0LFxuICBGbGFyZVR5cGUsXG4gIEdhbWVTY3JlZW4sXG4gIFBlcnNpc3RlZFJlY29yZCxcbiAgUHJlc2V0TmFtZSxcbiAgU2ltU25hcHNob3QsXG4gIFNpbVRlbGVtZXRyeSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBNQVhfR1lSID0gNC41O1xuY29uc3QgQ1JJVElDQUxfT0NFQU4gPSAyNTtcbmNvbnN0IEJBU0VfR1lSX1BFUl9TRUMgPSAwLjA0NDsgLy8gfjEwMnMgZm9yIGZ1bGwgNC41IEd5ciBhdCAxeCBzcGVlZFxuY29uc3QgUkVDT1JEX0tFWSA9ICdwcm94aW1hX2ZsYXJlX2JhbGFuY2VfcmVjb3JkX3YxJztcblxuY29uc3QgREVGQVVMVF9SRUNPUkQ6IFBlcnNpc3RlZFJlY29yZCA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0R3lyOiAwLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHN0YXRlOiAoc25hcHNob3Q6IFNpbVNuYXBzaG90KSA9PiB2b2lkO1xuICBmbGFyZVdhcm5pbmc6IChmb3JlY2FzdDogRmxhcmVGb3JlY2FzdCkgPT4gdm9pZDtcbiAgZmxhcmVMYXVuY2g6IChmbGFyZTogRmxhcmVGb3JlY2FzdCkgPT4gdm9pZDtcbiAgZmxhcmVPdXRjb21lOiAoaW5mbzogeyBmbGFyZTogRmxhcmVGb3JlY2FzdDsgZGVmbGVjdGVkOiBib29sZWFuOyBtYXJnaW46IG51bWJlciB9KSA9PiB2b2lkO1xuICBlcmFDaGFuZ2U6IChlcmE6IEVyYUluZm8pID0+IHZvaWQ7XG4gIGNvbmNlcHRQb3B1cDogKHBvcHVwOiBDb25jZXB0UG9wdXApID0+IHZvaWQ7XG4gIGVuZFJ1bjogKGluZm86IHsgdmljdG9yeTogYm9vbGVhbjsgc25hcHNob3Q6IFNpbVNuYXBzaG90IH0pID0+IHZvaWQ7XG4gIHJlY29yZExvYWRlZDogKHJlY29yZDogUGVyc2lzdGVkUmVjb3JkKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgUHJveGltYVNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzcGVlZE11bHRpcGxpZXI6IDEgfCAyID0gMTtcbiAgcHJpdmF0ZSBiaWxsaW9uWWVhcnMgPSAwO1xuICBwcml2YXRlIGVyYUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBvY2VhblJldGVudGlvbiA9IDg1O1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBmbGFyZXNEZWZsZWN0ZWQgPSAwO1xuICBwcml2YXRlIGZsYXJlc1RvdGFsID0gMDtcbiAgcHJpdmF0ZSBmbGFyZUNvdW50ZXIgPSAwO1xuICBwcml2YXRlIGFsbG9jYXRpb246IERlZmVuc2VBbGxvY2F0aW9uID0geyBtYWc6IDM0LCBvem9uZTogMzMsIGZsb3JhOiAzMyB9O1xuICBwcml2YXRlIGZvcmVjYXN0OiBGbGFyZUZvcmVjYXN0O1xuICBwcml2YXRlIGFjdGl2ZUZsYXJlOiBGbGFyZUZvcmVjYXN0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlRmxhcmVEYW1hZ2VkID0gZmFsc2U7XG4gIHByaXZhdGUgd2FybmluZ0VtaXR0ZWRGb3JJZCA9IC0xO1xuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHdhdmVmb3JtUGhhc2UgPSAwO1xuICBwcml2YXRlIG1hZ25ldGljVGVuc2lvbiA9IDAuMTU7XG4gIHByaXZhdGUgcmVjb3JkOiBQZXJzaXN0ZWRSZWNvcmQgPSB7IC4uLkRFRkFVTFRfUkVDT1JEIH07XG4gIHByaXZhdGUgdGVsZW1ldHJ5OiBTaW1UZWxlbWV0cnk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmZvcmVjYXN0ID0gdGhpcy5jcmVhdGVOZXh0RmxhcmUoMCwgNy41KTtcbiAgICB0aGlzLnRlbGVtZXRyeSA9IHRoaXMuY29tcHV0ZVRlbGVtZXRyeSgpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlUmVjb3JkKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVSZWNvcmQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZFJlY29yZD4oUkVDT1JEX0tFWSwgREVGQVVMVF9SRUNPUkQpO1xuICAgICAgdGhpcy5yZWNvcmQgPSB7XG4gICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkPy5iZXN0U2NvcmUpID8gc2F2ZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgICAgYmVzdEd5cjogTnVtYmVyLmlzRmluaXRlKHNhdmVkPy5iZXN0R3lyKSA/IHNhdmVkLmJlc3RHeXIgOiAwLFxuICAgICAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihzYXZlZD8udHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZW1pdCgncmVjb3JkTG9hZGVkJywgeyAuLi50aGlzLnJlY29yZCB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuZW1pdCgncmVjb3JkTG9hZGVkJywgeyAuLi50aGlzLnJlY29yZCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0UmVjb3JkKCk6IFBlcnNpc3RlZFJlY29yZCB7XG4gICAgcmV0dXJuIHsgLi4udGhpcy5yZWNvcmQgfTtcbiAgfVxuXG4gIHB1YmxpYyBtYXJrVHV0b3JpYWxDb21wbGV0ZWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnJlY29yZC50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgdGhpcy5yZWNvcmQudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoUkVDT1JEX0tFWSwgdGhpcy5yZWNvcmQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bihzdGFydFBhdXNlZCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBzdGFydFBhdXNlZDtcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IDE7XG4gICAgdGhpcy5iaWxsaW9uWWVhcnMgPSAwO1xuICAgIHRoaXMuZXJhSW5kZXggPSAwO1xuICAgIHRoaXMub2NlYW5SZXRlbnRpb24gPSA4NTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmZsYXJlc0RlZmxlY3RlZCA9IDA7XG4gICAgdGhpcy5mbGFyZXNUb3RhbCA9IDA7XG4gICAgdGhpcy5mbGFyZUNvdW50ZXIgPSAwO1xuICAgIHRoaXMuYWxsb2NhdGlvbiA9IHsgbWFnOiAzNCwgb3pvbmU6IDMzLCBmbG9yYTogMzMgfTtcbiAgICB0aGlzLmFjdGl2ZUZsYXJlID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZUZsYXJlRGFtYWdlZCA9IGZhbHNlO1xuICAgIHRoaXMud2FybmluZ0VtaXR0ZWRGb3JJZCA9IC0xO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy53YXZlZm9ybVBoYXNlID0gMDtcbiAgICB0aGlzLm1hZ25ldGljVGVuc2lvbiA9IDAuMjtcbiAgICB0aGlzLmZvcmVjYXN0ID0gdGhpcy5jcmVhdGVOZXh0RmxhcmUoMCwgNi41KTtcbiAgICB0aGlzLnRlbGVtZXRyeSA9IHRoaXMuY29tcHV0ZVRlbGVtZXRyeSgpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZCh2YWx1ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5wYXVzZWQgPSB2YWx1ZTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVQYXVzZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIHRoaXMucGF1c2VkO1xuICAgIHRoaXMucGF1c2VkID0gIXRoaXMucGF1c2VkO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0aGlzLnBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTcGVlZCgpOiAxIHwgMiB7XG4gICAgdGhpcy5zcGVlZE11bHRpcGxpZXIgPSB0aGlzLnNwZWVkTXVsdGlwbGllciA9PT0gMSA/IDIgOiAxO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0aGlzLnNwZWVkTXVsdGlwbGllcjtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQcmVzZXQocHJlc2V0OiBQcmVzZXROYW1lKTogdm9pZCB7XG4gICAgaWYgKHByZXNldCA9PT0gJ2JhbGFuY2VkJykge1xuICAgICAgdGhpcy5hbGxvY2F0aW9uID0geyBtYWc6IDM0LCBvem9uZTogMzMsIGZsb3JhOiAzMyB9O1xuICAgIH0gZWxzZSBpZiAocHJlc2V0ID09PSAnbWFnbmV0Jykge1xuICAgICAgdGhpcy5hbGxvY2F0aW9uID0geyBtYWc6IDY4LCBvem9uZTogMTgsIGZsb3JhOiAxNCB9O1xuICAgIH0gZWxzZSBpZiAocHJlc2V0ID09PSAnb3pvbmUnKSB7XG4gICAgICB0aGlzLmFsbG9jYXRpb24gPSB7IG1hZzogMTgsIG96b25lOiA2OCwgZmxvcmE6IDE0IH07XG4gICAgfSBlbHNlIGlmIChwcmVzZXQgPT09ICdmbG9yYScpIHtcbiAgICAgIHRoaXMuYWxsb2NhdGlvbiA9IHsgbWFnOiAyMCwgb3pvbmU6IDIwLCBmbG9yYTogNjAgfTtcbiAgICB9XG4gICAgdGhpcy50ZWxlbWV0cnkgPSB0aGlzLmNvbXB1dGVUZWxlbWV0cnkoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXREZWZlbnNlVmFsdWUoa2V5OiBEZWZlbnNlS2V5LCByYXdWYWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHJhd1ZhbHVlKSkpO1xuICAgIGNvbnN0IHJlbWFpbmluZyA9IDEwMCAtIHRhcmdldDtcbiAgICBjb25zdCBvdGhlcktleXM6IERlZmVuc2VLZXlbXSA9IChbJ21hZycsICdvem9uZScsICdmbG9yYSddIGFzIERlZmVuc2VLZXlbXSkuZmlsdGVyKChrKSA9PiBrICE9PSBrZXkpO1xuICAgIGNvbnN0IGsxID0gb3RoZXJLZXlzWzBdO1xuICAgIGNvbnN0IGsyID0gb3RoZXJLZXlzWzFdO1xuICAgIGNvbnN0IHByZXZTdW0gPSB0aGlzLmFsbG9jYXRpb25bazFdICsgdGhpcy5hbGxvY2F0aW9uW2syXTtcblxuICAgIGxldCB2MTogbnVtYmVyO1xuICAgIGxldCB2MjogbnVtYmVyO1xuICAgIGlmIChwcmV2U3VtIDw9IDApIHtcbiAgICAgIHYxID0gTWF0aC5mbG9vcihyZW1haW5pbmcgLyAyKTtcbiAgICAgIHYyID0gcmVtYWluaW5nIC0gdjE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHYxID0gTWF0aC5yb3VuZCgodGhpcy5hbGxvY2F0aW9uW2sxXSAvIHByZXZTdW0pICogcmVtYWluaW5nKTtcbiAgICAgIHYyID0gcmVtYWluaW5nIC0gdjE7XG4gICAgfVxuXG4gICAgdGhpcy5hbGxvY2F0aW9uID0ge1xuICAgICAgLi4udGhpcy5hbGxvY2F0aW9uLFxuICAgICAgW2tleV06IHRhcmdldCxcbiAgICAgIFtrMV06IE1hdGgubWF4KDAsIHYxKSxcbiAgICAgIFtrMl06IE1hdGgubWF4KDAsIHYyKSxcbiAgICB9O1xuICAgIHRoaXMudGVsZW1ldHJ5ID0gdGhpcy5jb21wdXRlVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlciwgc3VwcHJlc3NQb3B1cHMgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oZHRTZWNvbmRzLCAwLjI1KSk7XG4gICAgdGhpcy53YXZlZm9ybVBoYXNlICs9IGR0ICogKHRoaXMuYWN0aXZlRmxhcmUgPyA3LjUgOiAyLjYpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzaW1EdCA9IGR0ICogdGhpcy5zcGVlZE11bHRpcGxpZXI7XG4gICAgdGhpcy5iaWxsaW9uWWVhcnMgPSBNYXRoLm1pbihNQVhfR1lSLCB0aGlzLmJpbGxpb25ZZWFycyArIHNpbUR0ICogQkFTRV9HWVJfUEVSX1NFQyk7XG5cbiAgICAvLyBDaGVjayBlcmEgcHJvZ3Jlc3Npb25cbiAgICBjb25zdCBuZXh0RXJhSWR4ID0gdGhpcy5jb21wdXRlRXJhSW5kZXgodGhpcy5iaWxsaW9uWWVhcnMpO1xuICAgIGlmIChuZXh0RXJhSWR4ICE9PSB0aGlzLmVyYUluZGV4KSB7XG4gICAgICB0aGlzLmVyYUluZGV4ID0gbmV4dEVyYUlkeDtcbiAgICAgIGNvbnN0IGVyYSA9IEVSQVNbdGhpcy5lcmFJbmRleF07XG4gICAgICB0aGlzLnNjb3JlICs9IDI1MDtcbiAgICAgIHRoaXMuZW1pdCgnZXJhQ2hhbmdlJywgZXJhKTtcbiAgICAgIGlmICghc3VwcHJlc3NQb3B1cHMgJiYgdGhpcy5lcmFJbmRleCA9PT0gMikge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgndHdpbGlnaHRfYmxvb20nKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNYW5hZ2UgYWN0aXZlIGZsYXJlIHZzLiB1cGNvbWluZyBmb3JlY2FzdCBjb3VudGRvd25cbiAgICBpZiAodGhpcy5hY3RpdmVGbGFyZSkge1xuICAgICAgdGhpcy5hY3RpdmVGbGFyZS5hY3RpdmVUaW1lIC09IHNpbUR0O1xuICAgICAgdGhpcy5tYWduZXRpY1RlbnNpb24gPSAwLjkyO1xuXG4gICAgICB0aGlzLnRlbGVtZXRyeSA9IHRoaXMuY29tcHV0ZVRlbGVtZXRyeSgpO1xuICAgICAgY29uc3QgZGVmaWNpdCA9IHRoaXMudGVsZW1ldHJ5LmluY29taW5nRmx1eCAtIHRoaXMudGVsZW1ldHJ5LmVmZmVjdGl2ZURlZmVuc2U7XG4gICAgICBpZiAoZGVmaWNpdCA+IDApIHtcbiAgICAgICAgLy8gQXRtb3NwaGVyaWMgc3RyaXBwaW5nIGR1cmluZyBpbnN1ZmZpY2llbnRseSBzaGllbGRlZCBmbGFyZVxuICAgICAgICB0aGlzLmFjdGl2ZUZsYXJlRGFtYWdlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IGRyYWluUmF0ZSA9IDAuMjggKyBkZWZpY2l0ICogMC4xNDU7IC8vICUgcGVyIHNlY29uZFxuICAgICAgICB0aGlzLm9jZWFuUmV0ZW50aW9uID0gTWF0aC5tYXgoMCwgdGhpcy5vY2VhblJldGVudGlvbiAtIGRyYWluUmF0ZSAqIHNpbUR0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEhvbGRpbmcgc3Ryb25nIGFnYWluc3QgdGhlIGZsYXJlIGVhcm5zIHN0ZWFkeSBzY29yZVxuICAgICAgICB0aGlzLnNjb3JlICs9ICg0MiArIE1hdGguYWJzKGRlZmljaXQpICogMS40KSAqIHNpbUR0O1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5hY3RpdmVGbGFyZS5hY3RpdmVUaW1lIDw9IDApIHtcbiAgICAgICAgY29uc3QgZmluaXNoZWQgPSB0aGlzLmFjdGl2ZUZsYXJlO1xuICAgICAgICBjb25zdCBkZWZsZWN0ZWQgPSAhdGhpcy5hY3RpdmVGbGFyZURhbWFnZWQ7XG4gICAgICAgIGlmIChkZWZsZWN0ZWQpIHtcbiAgICAgICAgICB0aGlzLmZsYXJlc0RlZmxlY3RlZCArPSAxO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTgwICsgTWF0aC5yb3VuZChmaW5pc2hlZC5wb3dlciAqIDIpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW1pdCgnZmxhcmVPdXRjb21lJywge1xuICAgICAgICAgIGZsYXJlOiBmaW5pc2hlZCxcbiAgICAgICAgICBkZWZsZWN0ZWQsXG4gICAgICAgICAgbWFyZ2luOiB0aGlzLnRlbGVtZXRyeS5lZmZlY3RpdmVEZWZlbnNlIC0gdGhpcy50ZWxlbWV0cnkuaW5jb21pbmdGbHV4LFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5hY3RpdmVGbGFyZSA9IG51bGw7XG4gICAgICAgIHRoaXMuYWN0aXZlRmxhcmVEYW1hZ2VkID0gZmFsc2U7XG4gICAgICAgIGNvbnN0IGNvb2xkb3duID0gTWF0aC5tYXgoNS44LCA5LjIgLSB0aGlzLmVyYUluZGV4ICogMC44KTtcbiAgICAgICAgdGhpcy5mb3JlY2FzdCA9IHRoaXMuY3JlYXRlTmV4dEZsYXJlKHRoaXMuZXJhSW5kZXgsIGNvb2xkb3duKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb3JlY2FzdC50aW1lVW50aWxIaXQgLT0gc2ltRHQ7XG4gICAgICBjb25zdCBwcm94aW1pdHkgPSAxIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy5mb3JlY2FzdC50aW1lVW50aWxIaXQgLyA4KSk7XG4gICAgICB0aGlzLm1hZ25ldGljVGVuc2lvbiA9IDAuMTggKyBwcm94aW1pdHkgKiAwLjYyO1xuXG4gICAgICAvLyBUcmlnZ2VyIHNwZWN0cm9tZXRlciB3YXJuaW5nIGF0IDQuMnMgYmVmb3JlIGltcGFjdFxuICAgICAgaWYgKHRoaXMuZm9yZWNhc3QudGltZVVudGlsSGl0IDw9IDQuMiAmJiB0aGlzLndhcm5pbmdFbWl0dGVkRm9ySWQgIT09IHRoaXMuZm9yZWNhc3QuaWQpIHtcbiAgICAgICAgdGhpcy53YXJuaW5nRW1pdHRlZEZvcklkID0gdGhpcy5mb3JlY2FzdC5pZDtcbiAgICAgICAgdGhpcy5lbWl0KCdmbGFyZVdhcm5pbmcnLCB7IC4uLnRoaXMuZm9yZWNhc3QgfSk7XG4gICAgICAgIGlmICghc3VwcHJlc3NQb3B1cHMpIHtcbiAgICAgICAgICBpZiAodGhpcy5mb3JlY2FzdC50eXBlID09PSAnY21lJykgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2NtZV9mbGFyZScpO1xuICAgICAgICAgIGVsc2UgaWYgKHRoaXMuZm9yZWNhc3QudHlwZSA9PT0gJ3hyYXknKSB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgneHJheV9mbGFyZScpO1xuICAgICAgICAgIGVsc2UgaWYgKHRoaXMuZm9yZWNhc3QudHlwZSA9PT0gJ2R1YWwnKSB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnZHVhbF9tZWdhZmxhcmUnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDYWxtLWludGVydmFsIHBoeXNpY3M6IHNsaWdodCBzb2xhciB3aW5kIGJhc2VsaW5lICsgdHdpbGlnaHQgZmxvcmEgb2NlYW4gcmVjb3ZlcnlcbiAgICAgIHRoaXMudGVsZW1ldHJ5ID0gdGhpcy5jb21wdXRlVGVsZW1ldHJ5KCk7XG4gICAgICBjb25zdCBmbG9yYUJvbnVzID0gdGhpcy5lcmFJbmRleCA+PSAyID8gMS40NSA6IDEuMDtcbiAgICAgIGNvbnN0IHJlY292ZXJ5ID0gKCh0aGlzLmFsbG9jYXRpb24uZmxvcmEgLSAyMikgKiAwLjA0MikgKiBmbG9yYUJvbnVzO1xuICAgICAgY29uc3Qgd2luZExlYWsgPSBNYXRoLm1heCgwLCAoMTggLSB0aGlzLmFsbG9jYXRpb24ubWFnKSAqIDAuMDM1KTtcbiAgICAgIGNvbnN0IG96b25lVGhlcm1hbFBlbmFsdHkgPSBNYXRoLm1heCgwLCAoMTQgLSB0aGlzLmFsbG9jYXRpb24ub3pvbmUpICogMC4wMyk7XG4gICAgICBjb25zdCBuZXRPY2VhbkRlbHRhID0gcmVjb3ZlcnkgLSB3aW5kTGVhayAtIG96b25lVGhlcm1hbFBlbmFsdHk7XG5cbiAgICAgIHRoaXMub2NlYW5SZXRlbnRpb24gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMub2NlYW5SZXRlbnRpb24gKyBuZXRPY2VhbkRlbHRhICogc2ltRHQpKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gKDEwICsgKHRoaXMub2NlYW5SZXRlbnRpb24gLyAxMDApICogMTQpICogc2ltRHQ7XG5cbiAgICAgIC8vIExhdW5jaCBmbGFyZSB3aGVuIGNvdW50ZG93biBoaXRzIDBcbiAgICAgIGlmICh0aGlzLmZvcmVjYXN0LnRpbWVVbnRpbEhpdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlRmxhcmUgPSB7IC4uLnRoaXMuZm9yZWNhc3QsIGFjdGl2ZVRpbWU6IHRoaXMuZm9yZWNhc3QuZHVyYXRpb24gfTtcbiAgICAgICAgdGhpcy5hY3RpdmVGbGFyZURhbWFnZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5mbGFyZXNUb3RhbCArPSAxO1xuICAgICAgICB0aGlzLmVtaXQoJ2ZsYXJlTGF1bmNoJywgeyAuLi50aGlzLmFjdGl2ZUZsYXJlIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudGVsZW1ldHJ5ID0gdGhpcy5jb21wdXRlVGVsZW1ldHJ5KCk7XG5cbiAgICAvLyBDaGVjayBmYWlsdXJlIChPY2VhbiBSZXRlbnRpb24gPCAyNSUpXG4gICAgaWYgKHRoaXMub2NlYW5SZXRlbnRpb24gPCBDUklUSUNBTF9PQ0VBTikge1xuICAgICAgdGhpcy5maW5pc2hSdW4oZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHZpY3RvcnkgKDQuNSBCaWxsaW9uIFllYXJzIHN1cnZpdmVkKVxuICAgIGlmICh0aGlzLmJpbGxpb25ZZWFycyA+PSBNQVhfR1lSKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5vY2VhblJldGVudGlvbiAqIDE1KTtcbiAgICAgIHRoaXMuZmluaXNoUnVuKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdE9uY2UoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Db25jZXB0cy5oYXMoaWQpKSByZXR1cm47XG4gICAgY29uc3QgcG9wdXAgPSBDT05DRVBUX1BPUFVQU1tpZF07XG4gICAgaWYgKCFwb3B1cCkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuZW1pdCgnY29uY2VwdFBvcHVwJywgcG9wdXApO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hSdW4odmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdmljdG9yeSA/ICd2aWN0b3J5JyA6ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIGNvbnN0IHJvdW5kZWRTY29yZSA9IE1hdGgucm91bmQodGhpcy5zY29yZSk7XG4gICAgY29uc3Qgcm91bmRlZEd5ciA9IE51bWJlcih0aGlzLmJpbGxpb25ZZWFycy50b0ZpeGVkKDIpKTtcbiAgICBpZiAocm91bmRlZFNjb3JlID4gdGhpcy5yZWNvcmQuYmVzdFNjb3JlIHx8IHJvdW5kZWRHeXIgPiB0aGlzLnJlY29yZC5iZXN0R3lyKSB7XG4gICAgICB0aGlzLnJlY29yZCA9IHtcbiAgICAgICAgLi4udGhpcy5yZWNvcmQsXG4gICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5yZWNvcmQuYmVzdFNjb3JlLCByb3VuZGVkU2NvcmUpLFxuICAgICAgICBiZXN0R3lyOiBNYXRoLm1heCh0aGlzLnJlY29yZC5iZXN0R3lyLCByb3VuZGVkR3lyKSxcbiAgICAgIH07XG4gICAgICB2b2lkIHNhdmVTdGF0ZShSRUNPUkRfS0VZLCB0aGlzLnJlY29yZCk7XG4gICAgICB0aGlzLmVtaXQoJ3JlY29yZExvYWRlZCcsIHsgLi4udGhpcy5yZWNvcmQgfSk7XG4gICAgfVxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHNuYXApO1xuICAgIHRoaXMuZW1pdCgnZW5kUnVuJywgeyB2aWN0b3J5LCBzbmFwc2hvdDogc25hcCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUVyYUluZGV4KGd5cjogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBmb3IgKGxldCBpID0gRVJBUy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgaWYgKGd5ciA+PSBFUkFTW2ldLnN0YXJ0R3lyKSByZXR1cm4gaTtcbiAgICB9XG4gICAgcmV0dXJuIDA7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU5leHRGbGFyZShlcmFJZHg6IG51bWJlciwgZGVsYXlTZWM6IG51bWJlcik6IEZsYXJlRm9yZWNhc3Qge1xuICAgIHRoaXMuZmxhcmVDb3VudGVyICs9IDE7XG4gICAgbGV0IHR5cGU6IEZsYXJlVHlwZSA9ICdjbWUnO1xuICAgIGlmICh0aGlzLmZsYXJlQ291bnRlciA9PT0gMSkge1xuICAgICAgdHlwZSA9ICdjbWUnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5mbGFyZUNvdW50ZXIgPT09IDIpIHtcbiAgICAgIHR5cGUgPSAneHJheSc7XG4gICAgfSBlbHNlIGlmIChlcmFJZHggPj0gMyAmJiB0aGlzLmZsYXJlQ291bnRlciAlIDIgPT09IDEpIHtcbiAgICAgIHR5cGUgPSAnZHVhbCc7XG4gICAgfSBlbHNlIGlmIChlcmFJZHggPT09IDIgJiYgdGhpcy5mbGFyZUNvdW50ZXIgJSAzID09PSAwKSB7XG4gICAgICB0eXBlID0gJ2R1YWwnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0eXBlID0gdGhpcy5mbGFyZUNvdW50ZXIgJSAyID09PSAwID8gJ3hyYXknIDogJ2NtZSc7XG4gICAgfVxuXG4gICAgY29uc3QgYmFzZVBvd2VyID0gNDQgKyBlcmFJZHggKiA4ICsgKHRoaXMuZmxhcmVDb3VudGVyICUgMykgKiA0O1xuICAgIGNvbnN0IHBvd2VyID0gTWF0aC5taW4oODIsIHR5cGUgPT09ICdkdWFsJyA/IGJhc2VQb3dlciArIDQgOiBiYXNlUG93ZXIpO1xuICAgIGNvbnN0IGxhYmVsID1cbiAgICAgIHR5cGUgPT09ICdjbWUnXG4gICAgICAgID8gJ0NNRSBQTEFTTUEgV0FWRSdcbiAgICAgICAgOiB0eXBlID09PSAneHJheSdcbiAgICAgICAgICA/ICdYLVJBWSBTVVBFUkZMQVJFJ1xuICAgICAgICAgIDogJ0RVQUwgTUVHQS1GTEFSRSc7XG4gICAgY29uc3QgaW50ZW5zaXR5Q2xhc3MgPVxuICAgICAgcG93ZXIgPj0gNzQgPyAnQ0xBU1MgWDI1JyA6IHBvd2VyID49IDYyID8gJ0NMQVNTIFgxMicgOiBwb3dlciA+PSA1MiA/ICdDTEFTUyBYNScgOiAnQ0xBU1MgTTgnO1xuICAgIGNvbnN0IHJlY29tbWVuZGVkOiBEZWZlbnNlS2V5ID0gdHlwZSA9PT0gJ2NtZScgPyAnbWFnJyA6IHR5cGUgPT09ICd4cmF5JyA/ICdvem9uZScgOiAnbWFnJztcblxuICAgIHJldHVybiB7XG4gICAgICBpZDogdGhpcy5mbGFyZUNvdW50ZXIsXG4gICAgICB0eXBlLFxuICAgICAgbGFiZWwsXG4gICAgICBpbnRlbnNpdHlDbGFzcyxcbiAgICAgIHBvd2VyLFxuICAgICAgdGltZVVudGlsSGl0OiBkZWxheVNlYyxcbiAgICAgIGR1cmF0aW9uOiB0eXBlID09PSAnZHVhbCcgPyA0LjIgOiAzLjUsXG4gICAgICBhY3RpdmVUaW1lOiAwLFxuICAgICAgcmVjb21tZW5kZWQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVRlbGVtZXRyeSgpOiBTaW1UZWxlbWV0cnkge1xuICAgIGNvbnN0IHsgbWFnLCBvem9uZSwgZmxvcmEgfSA9IHRoaXMuYWxsb2NhdGlvbjtcbiAgICBjb25zdCByZWZGbGFyZSA9IHRoaXMuYWN0aXZlRmxhcmUgPz8gdGhpcy5mb3JlY2FzdDtcblxuICAgIC8vIEVmZmVjdGl2ZSBwbGFuZXRhcnkgZGVmZW5zZSBhZ2FpbnN0IHRoZSBjdXJyZW50IG9yIHVwY29taW5nIGZsYXJlIHR5cGVcbiAgICBsZXQgZWZmZWN0aXZlRGVmZW5zZTogbnVtYmVyO1xuICAgIGlmIChyZWZGbGFyZS50eXBlID09PSAnY21lJykge1xuICAgICAgZWZmZWN0aXZlRGVmZW5zZSA9IG1hZyAqIDEuMTIgKyBvem9uZSAqIDAuMjUgKyBmbG9yYSAqIDAuMjI7XG4gICAgfSBlbHNlIGlmIChyZWZGbGFyZS50eXBlID09PSAneHJheScpIHtcbiAgICAgIGVmZmVjdGl2ZURlZmVuc2UgPSBvem9uZSAqIDEuMTIgKyBtYWcgKiAwLjI0ICsgZmxvcmEgKiAwLjI0O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBEdWFsIG1lZ2EtZmxhcmUgcmVxdWlyZXMgYm90aCBtYWduZXRpYyArIG96b25lIHN5bmVyZ3lcbiAgICAgIGNvbnN0IGJhbGFuY2VkUGFpciA9IE1hdGgubWluKG1hZywgb3pvbmUpICogMC41NTtcbiAgICAgIGVmZmVjdGl2ZURlZmVuc2UgPSBtYWcgKiAwLjY4ICsgb3pvbmUgKiAwLjY4ICsgZmxvcmEgKiAwLjI4ICsgYmFsYW5jZWRQYWlyO1xuICAgIH1cblxuICAgIC8vIFNtYWxsIHR3aWxpZ2h0IGJpb3NwaGVyZSBzdGFiaWxpdHkgYm9udXNcbiAgICBpZiAodGhpcy5lcmFJbmRleCA+PSAyICYmIGZsb3JhID49IDIwKSB7XG4gICAgICBlZmZlY3RpdmVEZWZlbnNlICs9IDU7XG4gICAgfVxuICAgIGVmZmVjdGl2ZURlZmVuc2UgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIGVmZmVjdGl2ZURlZmVuc2UpKTtcblxuICAgIGNvbnN0IGluY29taW5nRmx1eCA9IHRoaXMuYWN0aXZlRmxhcmVcbiAgICAgID8gdGhpcy5hY3RpdmVGbGFyZS5wb3dlclxuICAgICAgOiBNYXRoLm1heCgxNCwgMTggKyB0aGlzLmVyYUluZGV4ICogMyArICh0aGlzLmZvcmVjYXN0LnRpbWVVbnRpbEhpdCA8IDQgPyAxMCA6IDApKTtcblxuICAgIGNvbnN0IGRpZmYgPSBlZmZlY3RpdmVEZWZlbnNlIC0gaW5jb21pbmdGbHV4O1xuICAgIGNvbnN0IGJhbGFuY2VUaWx0ID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIGRpZmYgLyAzMikpO1xuICAgIGNvbnN0IHN0YXR1czogU2ltVGVsZW1ldHJ5WydzdGF0dXMnXSA9XG4gICAgICBkaWZmIDwgLTIgPyAnZGFuZ2VyJyA6IGRpZmYgPiAxMCA/ICdzaGllbGRlZCcgOiAnYmFsYW5jZWQnO1xuXG4gICAgY29uc3QgYXRtTG9zc0tnUGVyU2VjID0gTWF0aC5tYXgoXG4gICAgICAxLFxuICAgICAgTWF0aC5yb3VuZChkaWZmIDwgMCA/IDQ1ICsgTWF0aC5hYnMoZGlmZikgKiAxNCA6IE1hdGgubWF4KDIsIDE4IC0gbWFnICogMC4yMikpLFxuICAgICk7XG4gICAgY29uc3QgeHJheUZsdXhXbTIgPSBOdW1iZXIoXG4gICAgICAodGhpcy5hY3RpdmVGbGFyZSA/ICh0aGlzLmFjdGl2ZUZsYXJlLnBvd2VyIC8gMTApICogKHRoaXMuYWN0aXZlRmxhcmUudHlwZSA9PT0gJ2NtZScgPyAwLjkgOiAxLjcpIDogMS40ICsgdGhpcy5lcmFJbmRleCAqIDAuMzUpLnRvRml4ZWQoMSksXG4gICAgKTtcbiAgICBjb25zdCB0d2lsaWdodFRlbXBDID0gTWF0aC5yb3VuZCg2ICsgb3pvbmUgKiAwLjIyICsgKHRoaXMuYWN0aXZlRmxhcmUgPyA3IDogMCkgLSBNYXRoLm1heCgwLCAyMCAtIG96b25lKSAqIDAuNCk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgYXRtTG9zc0tnUGVyU2VjLFxuICAgICAgeHJheUZsdXhXbTIsXG4gICAgICB0d2lsaWdodFRlbXBDLFxuICAgICAgaW5jb21pbmdGbHV4OiBNYXRoLnJvdW5kKGluY29taW5nRmx1eCksXG4gICAgICBlZmZlY3RpdmVEZWZlbnNlOiBNYXRoLnJvdW5kKGVmZmVjdGl2ZURlZmVuc2UpLFxuICAgICAgYmFsYW5jZVRpbHQsXG4gICAgICBzdGF0dXMsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgc3BlZWRNdWx0aXBsaWVyOiB0aGlzLnNwZWVkTXVsdGlwbGllcixcbiAgICAgIGJpbGxpb25ZZWFyczogdGhpcy5iaWxsaW9uWWVhcnMsXG4gICAgICBtYXhCaWxsaW9uWWVhcnM6IE1BWF9HWVIsXG4gICAgICBlcmE6IEVSQVNbdGhpcy5lcmFJbmRleF0sXG4gICAgICBvY2VhblJldGVudGlvbjogdGhpcy5vY2VhblJldGVudGlvbixcbiAgICAgIGNyaXRpY2FsT2NlYW46IENSSVRJQ0FMX09DRUFOLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBmbGFyZXNEZWZsZWN0ZWQ6IHRoaXMuZmxhcmVzRGVmbGVjdGVkLFxuICAgICAgZmxhcmVzVG90YWw6IHRoaXMuZmxhcmVzVG90YWwsXG4gICAgICBhbGxvY2F0aW9uOiB7IC4uLnRoaXMuYWxsb2NhdGlvbiB9LFxuICAgICAgZm9yZWNhc3Q6IHsgLi4udGhpcy5mb3JlY2FzdCB9LFxuICAgICAgYWN0aXZlRmxhcmU6IHRoaXMuYWN0aXZlRmxhcmUgPyB7IC4uLnRoaXMuYWN0aXZlRmxhcmUgfSA6IG51bGwsXG4gICAgICB0ZWxlbWV0cnk6IHsgLi4udGhpcy50ZWxlbWV0cnkgfSxcbiAgICAgIHdhdmVmb3JtUGhhc2U6IHRoaXMud2F2ZWZvcm1QaGFzZSxcbiAgICAgIG1hZ25ldGljVGVuc2lvbjogdGhpcy5tYWduZXRpY1RlbnNpb24sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdMT1NTQVJZX1RFUk1TLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgUHJveGltYVNpbXVsYXRpb24gfSBmcm9tICcuLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHtcbiAgQ29uY2VwdFBvcHVwLFxuICBGbGFyZUZvcmVjYXN0LFxuICBQZXJzaXN0ZWRSZWNvcmQsXG4gIFByZXNldE5hbWUsXG4gIFNpbVNuYXBzaG90LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IFByb3hpbWFTaW11bGF0aW9uO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZENvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSB0b3BCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJvdHRvbURvY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0UmVjb3JkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVyYUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBneXJWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbWVsaW5lQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWxhbmNlU3RhdHVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWxhbmNlQmVhbUdyb3VwOiBTVkdHRWxlbWVudDtcbiAgcHJpdmF0ZSBvY2VhblZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb2NlYW5CYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmbGFyZUJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbmV4dEZsYXJlQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbGVMb3NzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlRmx1eDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsZVRlbXA6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc2xpZGVyTWFnOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlck96b25lOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckZsb3JhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbE1hZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsT3pvbmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEZsb3JhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blNwZWVkOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QYXVzZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzcGVjdHJvQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjdHJvQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgdHV0b3JpYWxXYXNSdW5uaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZ2xvc3NhcnlSZXR1cm5Ub1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJhbm5lclRpbWVvdXQgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0U25hcDogU2ltU25hcHNob3Q7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBQcm94aW1hU2ltdWxhdGlvbiwgc291bmQ6IFNvdW5kQ29udHJvbGxlcikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmxhc3RTbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG5cbiAgICB0aGlzLnRvcEJhciA9IHRoaXMuZWwoJ3RvcC1iYXInKTtcbiAgICB0aGlzLmJvdHRvbURvY2sgPSB0aGlzLmVsKCdib3R0b20tZG9jaycpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5lbCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMudGl0bGVCZXN0UmVjb3JkID0gdGhpcy5lbCgndGl0bGUtYmVzdC1yZWNvcmQnKTtcbiAgICB0aGlzLnR1dG9yaWFsT3ZlcmxheSA9IHRoaXMuZWwoJ3R1dG9yaWFsLW92ZXJsYXknKTtcbiAgICB0aGlzLmNvbmNlcHRPdmVybGF5ID0gdGhpcy5lbCgnY29uY2VwdC1vdmVybGF5Jyk7XG4gICAgdGhpcy5nbG9zc2FyeU92ZXJsYXkgPSB0aGlzLmVsKCdnbG9zc2FyeS1vdmVybGF5Jyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheSA9IHRoaXMuZWwoJ3N1bW1hcnktb3ZlcmxheScpO1xuXG4gICAgdGhpcy5lcmFMYWJlbCA9IHRoaXMuZWwoJ2VyYS1sYWJlbCcpO1xuICAgIHRoaXMuZ3lyVmFsID0gdGhpcy5lbCgnZ3lyLXZhbCcpO1xuICAgIHRoaXMudGltZWxpbmVCYXIgPSB0aGlzLmVsKCd0aW1lbGluZS1iYXInKTtcbiAgICB0aGlzLmJhbGFuY2VTdGF0dXMgPSB0aGlzLmVsKCdiYWxhbmNlLXN0YXR1cycpO1xuICAgIHRoaXMuYmFsYW5jZUJlYW1Hcm91cCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWxhbmNlLWJlYW0tZ3JvdXAnKSBhcyB1bmtub3duIGFzIFNWR0dFbGVtZW50O1xuICAgIHRoaXMub2NlYW5WYWwgPSB0aGlzLmVsKCdvY2Vhbi12YWwnKTtcbiAgICB0aGlzLm9jZWFuQmFyID0gdGhpcy5lbCgnb2NlYW4tYmFyJyk7XG4gICAgdGhpcy5zY29yZVZhbCA9IHRoaXMuZWwoJ3Njb3JlLXZhbCcpO1xuICAgIHRoaXMuZmxhcmVCYW5uZXIgPSB0aGlzLmVsKCdmbGFyZS1iYW5uZXInKTtcbiAgICB0aGlzLm5leHRGbGFyZUJhZGdlID0gdGhpcy5lbCgnbmV4dC1mbGFyZS1iYWRnZScpO1xuICAgIHRoaXMudGVsZUxvc3MgPSB0aGlzLmVsKCd0ZWxlLWxvc3MnKTtcbiAgICB0aGlzLnRlbGVGbHV4ID0gdGhpcy5lbCgndGVsZS1mbHV4Jyk7XG4gICAgdGhpcy50ZWxlVGVtcCA9IHRoaXMuZWwoJ3RlbGUtdGVtcCcpO1xuXG4gICAgdGhpcy5zbGlkZXJNYWcgPSB0aGlzLmVsKCdzbGlkZXItbWFnJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnNsaWRlck96b25lID0gdGhpcy5lbCgnc2xpZGVyLW96b25lJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnNsaWRlckZsb3JhID0gdGhpcy5lbCgnc2xpZGVyLWZsb3JhJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnZhbE1hZyA9IHRoaXMuZWwoJ3ZhbC1tYWcnKTtcbiAgICB0aGlzLnZhbE96b25lID0gdGhpcy5lbCgndmFsLW96b25lJyk7XG4gICAgdGhpcy52YWxGbG9yYSA9IHRoaXMuZWwoJ3ZhbC1mbG9yYScpO1xuXG4gICAgdGhpcy5idG5TcGVlZCA9IHRoaXMuZWwoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUGF1c2UgPSB0aGlzLmVsKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSB0aGlzLmVsKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5zcGVjdHJvQ2FudmFzID0gdGhpcy5lbCgnc3BlY3Ryby1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnNwZWN0cm9DdHggPSB0aGlzLnNwZWN0cm9DYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcblxuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlUmVjb3JkQmFubmVyKHRoaXMuc2ltLmdldFJlY29yZCgpKTtcbiAgICB0aGlzLnN0YXJ0V2F2ZWZvcm1Mb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGVsKGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIW5vZGUpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBIVUQgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gbm9kZTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gdGhpcy5lbCgnZ2xvc3NhcnktbGlzdCcpO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gR0xPU1NBUllfVEVSTVMubWFwKFxuICAgICAgKGl0ZW0pID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtpdGVtLnRlcm19PC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtpdGVtLmRlZmluaXRpb259PC9wPlxuICAgICAgPC9kaXY+YCxcbiAgICApLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFRpdGxlIHNjcmVlbiBidXR0b25zXG4gICAgdGhpcy5lbCgnYnRuLXN0YXJ0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmJlZ2luRnJvbVRpdGxlKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi10aXRsZS1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIC8vIFRvcCBiYXIgdXRpbGl0eSBidXR0b25zXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZVNwZWVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0udG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi10dXRvcmlhbCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWwodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCc7XG4gICAgICB0aGlzLmJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLWFjdGl2ZScsICFtdXRlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBEZWZlbnNlIFNsaWRlcnNcbiAgICB0aGlzLnNsaWRlck1hZy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldERlZmVuc2VWYWx1ZSgnbWFnJywgTnVtYmVyKHRoaXMuc2xpZGVyTWFnLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJPem9uZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldERlZmVuc2VWYWx1ZSgnb3pvbmUnLCBOdW1iZXIodGhpcy5zbGlkZXJPem9uZS52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyRmxvcmEuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5zZXREZWZlbnNlVmFsdWUoJ2Zsb3JhJywgTnVtYmVyKHRoaXMuc2xpZGVyRmxvcmEudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIC8vIFF1aWNrIFByZXNldHNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnByZXNldC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgcHJlc2V0ID0gYnRuLmRhdGFzZXQucHJlc2V0IGFzIFByZXNldE5hbWUgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmICghcHJlc2V0KSByZXR1cm47XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snLCAwLjQ1KTtcbiAgICAgICAgdGhpcy5zaW0uc2V0UHJlc2V0KHByZXNldCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFR1dG9yaWFsIFdpemFyZCBidXR0b25zXG4gICAgdGhpcy5lbCgndHV0LXNraXAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuZWwoJ3R1dC1wcmV2JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4ID4gMCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsSW5kZXggLT0gMTtcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmVsKCd0dXQtbmV4dCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNsb3NlVHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIENvbmNlcHQgcG9wdXAgY2xvc2VcbiAgICB0aGlzLmVsKCdjb25jZXB0LWNsb3NlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb3NzYXJ5IGNsb3NlXG4gICAgdGhpcy5lbCgnZ2xvc3NhcnktY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKHRoaXMubGFzdFNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuZ2xvc3NhcnlSZXR1cm5Ub1BhdXNlZCkge1xuICAgICAgICB0aGlzLnNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU3VtbWFyeSBzY3JlZW4gYWN0aW9uc1xuICAgIHRoaXMuZWwoJ3N1bW1hcnktZ2xvc3NhcnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5lbCgnc3VtbWFyeS1yZXRyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3UnVuKGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbignc3RhdGUnLCAoc25hcCkgPT4ge1xuICAgICAgdGhpcy5sYXN0U25hcCA9IHNuYXA7XG4gICAgICB0aGlzLnJlbmRlckh1ZChzbmFwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdyZWNvcmRMb2FkZWQnLCAocmVjb3JkKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZVJlY29yZEJhbm5lcihyZWNvcmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2ZsYXJlV2FybmluZycsIChmb3JlY2FzdDogRmxhcmVGb3JlY2FzdCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdwaW5nJywgMC41NSk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoYFNQRUNUUk9NRVRFUiBBTEVSVDogJHtmb3JlY2FzdC5sYWJlbH0gKCR7Zm9yZWNhc3QuaW50ZW5zaXR5Q2xhc3N9KWAsIGZhbHNlLCAzNDAwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdmbGFyZUxhdW5jaCcsIChmbGFyZTogRmxhcmVGb3JlY2FzdCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd3YXJuaW5nJywgMC41NSk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoYCR7ZmxhcmUubGFiZWx9IFNUUklLSU5HIFBST1hJTUEgYiFgLCBmYWxzZSwgMzIwMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignZmxhcmVPdXRjb21lJywgKHsgZmxhcmUsIGRlZmxlY3RlZCB9KSA9PiB7XG4gICAgICBpZiAoZGVmbGVjdGVkKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnZGVmbGVjdCcsIDAuNjUpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoYCR7ZmxhcmUubGFiZWx9IERFRkxFQ1RFRCEgK0JPTlVTYCwgdHJ1ZSwgMjYwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2ltcGFjdCcsIDAuNjUpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoYEFUTU9TUEhFUklDIFNUUklQUElORyBcdTIwMTQgUkVCQUxBTkNFIFNISUVMRFMhYCwgZmFsc2UsIDI2MDApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2VyYUNoYW5nZScsIChlcmEpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnbWlsZXN0b25lJywgMC42NSk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoYCR7ZXJhLm5hbWV9IFJFQUNIRUQhYCwgdHJ1ZSwgMzAwMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignY29uY2VwdFBvcHVwJywgKHBvcHVwOiBDb25jZXB0UG9wdXApID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgncGluZycsIDAuNSk7XG4gICAgICB0aGlzLmVsKCdjb25jZXB0LXRhZycpLnRleHRDb250ZW50ID0gcG9wdXAudGFnO1xuICAgICAgdGhpcy5lbCgnY29uY2VwdC10aXRsZScpLnRleHRDb250ZW50ID0gcG9wdXAudGl0bGU7XG4gICAgICB0aGlzLmVsKCdjb25jZXB0LWJvZHknKS50ZXh0Q29udGVudCA9IHBvcHVwLmJvZHk7XG4gICAgICB0aGlzLmVsKCdjb25jZXB0LXRpcCcpLnRleHRDb250ZW50ID0gcG9wdXAudGlwO1xuICAgICAgdGhpcy5jb25jZXB0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY0h1ZFZpc2liaWxpdHkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdlbmRSdW4nLCAoeyB2aWN0b3J5LCBzbmFwc2hvdCB9KSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkodmljdG9yeSA/ICd2aWN0b3J5JyA6ICdnYW1lb3ZlcicsIDAuNyk7XG4gICAgICB0aGlzLnJlbmRlclN1bW1hcnkodmljdG9yeSwgc25hcHNob3QpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGJlZ2luRnJvbVRpdGxlKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHNob3VsZFNob3dUdXRvcmlhbCA9ICFza2lwVHV0b3JpYWwgJiYgIXRoaXMuc2ltLmdldFJlY29yZCgpLnR1dG9yaWFsQ29tcGxldGVkO1xuICAgIHRoaXMuc2ltLnN0YXJ0TmV3UnVuKHNob3VsZFNob3dUdXRvcmlhbCk7XG4gICAgaWYgKHNob3VsZFNob3dUdXRvcmlhbCkge1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWwoZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN5bmNIdWRWaXNpYmlsaXR5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc0FueU1vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLnR1dG9yaWFsT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5jb25jZXB0T3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5nbG9zc2FyeU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWRWaXNpYmlsaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IHNob3dIdWQgPSB0aGlzLmxhc3RTbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzQW55TW9kYWxPcGVuKCk7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dIdWQpO1xuICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5UdXRvcmlhbChmcm9tUnVubmluZ0dhbWU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsV2FzUnVubmluZyA9IGZyb21SdW5uaW5nR2FtZTtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAwO1xuICAgIGlmICh0aGlzLmxhc3RTbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgdGhpcy50dXRvcmlhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jSHVkVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxJbmRleF07XG4gICAgdGhpcy5lbCgndHV0LXN0ZXAtdGFnJykudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHt0aGlzLnR1dG9yaWFsSW5kZXggKyAxfSBPRiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMuZWwoJ3R1dC10aXRsZScpLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLmVsKCd0dXQtYm9keScpLnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMuZWwoJ3R1dC10aXAnKS50ZXh0Q29udGVudCA9IHN0ZXAudGlwO1xuXG4gICAgY29uc3QgcHJldkJ0biA9IHRoaXMuZWwoJ3R1dC1wcmV2JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMuZWwoJ3R1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgcHJldkJ0bi5zdHlsZS52aXNpYmlsaXR5ID0gdGhpcy50dXRvcmlhbEluZGV4ID09PSAwID8gJ2hpZGRlbicgOiAndmlzaWJsZSc7XG4gICAgbmV4dEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXggPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDFcbiAgICAgICAgPyB0aGlzLnR1dG9yaWFsV2FzUnVubmluZ1xuICAgICAgICAgID8gJ1Jlc3VtZSdcbiAgICAgICAgICA6ICdCZWdpbiBTaW11bGF0aW9uJ1xuICAgICAgICA6ICdOZXh0JztcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5tYXJrVHV0b3JpYWxDb21wbGV0ZWQoKTtcbiAgICBpZiAodGhpcy5sYXN0U25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5UmV0dXJuVG9QYXVzZWQgPSB0aGlzLmxhc3RTbmFwLnBhdXNlZDtcbiAgICBpZiAodGhpcy5sYXN0U25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKHRydWUpO1xuICAgIH1cbiAgICB0aGlzLmdsb3NzYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNIdWRWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJlY29yZEJhbm5lcihyZWNvcmQ6IFBlcnNpc3RlZFJlY29yZCk6IHZvaWQge1xuICAgIGlmIChyZWNvcmQuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RSZWNvcmQudGV4dENvbnRlbnQgPSBgQmVzdCBNb2RlbDogJHtyZWNvcmQuYmVzdEd5ci50b0ZpeGVkKDIpfSBHeXIgXHUyMDIyIFNjb3JlICR7cmVjb3JkLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0UmVjb3JkLnRleHRDb250ZW50ID0gJ1RhcmdldDogU3Vydml2ZSA0LjUwIEJpbGxpb24gWWVhcnMgd2l0aCBcdTIyNjUgMjUlIE9jZWFuIFJldGVudGlvbic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKHRleHQ6IHN0cmluZywgcG9zaXRpdmU6IGJvb2xlYW4sIGR1cmF0aW9uTXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZmxhcmVCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZmxhcmVCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnZGVmbGVjdGVkJywgcG9zaXRpdmUpO1xuICAgIHRoaXMuZmxhcmVCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lb3V0KTtcbiAgICB0aGlzLmJhbm5lclRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmZsYXJlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5zeW5jSHVkVmlzaWJpbGl0eSgpO1xuXG4gICAgLy8gVGltZWxpbmUgJiBFcmFcbiAgICB0aGlzLmVyYUxhYmVsLnRleHRDb250ZW50ID0gc25hcC5lcmEubmFtZTtcbiAgICB0aGlzLmd5clZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAuYmlsbGlvblllYXJzLnRvRml4ZWQoMil9IC8gJHtzbmFwLm1heEJpbGxpb25ZZWFycy50b0ZpeGVkKDIpfSBHeXJgO1xuICAgIGNvbnN0IHBjdFRpbWUgPSBNYXRoLm1pbigxMDAsIChzbmFwLmJpbGxpb25ZZWFycyAvIHNuYXAubWF4QmlsbGlvblllYXJzKSAqIDEwMCk7XG4gICAgdGhpcy50aW1lbGluZUJhci5zdHlsZS53aWR0aCA9IGAke3BjdFRpbWUudG9GaXhlZCgxKX0lYDtcblxuICAgIC8vIEJhbGFuY2UgU2NhbGUgRnVsY3J1bSByb3RhdGlvbiAoLTEwZGVnID0gY3JpbXNvbiBmbGFyZSBoZWF2aWVyOyArMTBkZWcgPSBlbWVyYWxkIGRlZmVuc2UgaGVhdmllcilcbiAgICBjb25zdCBhbmdsZURlZyA9IHNuYXAudGVsZW1ldHJ5LmJhbGFuY2VUaWx0ICogMTA7XG4gICAgdGhpcy5iYWxhbmNlQmVhbUdyb3VwLnNldEF0dHJpYnV0ZSgndHJhbnNmb3JtJywgYHJvdGF0ZSgke2FuZ2xlRGVnLnRvRml4ZWQoMSl9IDExMCAxOClgKTtcblxuICAgIHRoaXMuYmFsYW5jZVN0YXR1cy5jbGFzc0xpc3QucmVtb3ZlKCdzaGllbGRlZCcsICdiYWxhbmNlZCcsICdkYW5nZXInKTtcbiAgICB0aGlzLmJhbGFuY2VTdGF0dXMuY2xhc3NMaXN0LmFkZChzbmFwLnRlbGVtZXRyeS5zdGF0dXMpO1xuICAgIHRoaXMuYmFsYW5jZVN0YXR1cy50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLnRlbGVtZXRyeS5zdGF0dXMgPT09ICdkYW5nZXInXG4gICAgICAgID8gJ1NUUklQUElORyEnXG4gICAgICAgIDogc25hcC50ZWxlbWV0cnkuc3RhdHVzID09PSAnc2hpZWxkZWQnXG4gICAgICAgICAgPyAnU0hJRUxERUQnXG4gICAgICAgICAgOiAnRVFVSUxJQlJJVU0nO1xuXG4gICAgLy8gT2NlYW4gUmV0ZW50aW9uICYgU2NvcmVcbiAgICBjb25zdCBvY2VhblBjdCA9IE1hdGgucm91bmQoc25hcC5vY2VhblJldGVudGlvbik7XG4gICAgdGhpcy5vY2VhblZhbC50ZXh0Q29udGVudCA9IGAke29jZWFuUGN0fSVgO1xuICAgIHRoaXMub2NlYW5CYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHNuYXAub2NlYW5SZXRlbnRpb24pKS50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMub2NlYW5CYXIuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgc25hcC5vY2VhblJldGVudGlvbiA8IDM4KTtcbiAgICB0aGlzLnNjb3JlVmFsLnRleHRDb250ZW50ID0gYFNDT1JFOiAke3NuYXAuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gO1xuXG4gICAgLy8gQ29udHJvbHMgc3RhdGVcbiAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7c25hcC5zcGVlZE11bHRpcGxpZXJ9eGA7XG4gICAgdGhpcy5idG5TcGVlZC5jbGFzc0xpc3QudG9nZ2xlKCdidG4tYWN0aXZlJywgc25hcC5zcGVlZE11bHRpcGxpZXIgPT09IDIpO1xuICAgIHRoaXMuYnRuUGF1c2UudGV4dENvbnRlbnQgPSBzbmFwLnBhdXNlZCA/ICdSZXN1bWUnIDogJ1BhdXNlJztcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBzbmFwLnBhdXNlZCk7XG5cbiAgICAvLyBTcGVjdHJvbWV0ZXIgYmFkZ2UgJiB0ZWxlbWV0cnlcbiAgICBjb25zdCByZWZGbGFyZSA9IHNuYXAuYWN0aXZlRmxhcmUgPz8gc25hcC5mb3JlY2FzdDtcbiAgICB0aGlzLm5leHRGbGFyZUJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ3hyYXknLCAnZHVhbCcpO1xuICAgIGlmIChyZWZGbGFyZS50eXBlID09PSAneHJheScpIHRoaXMubmV4dEZsYXJlQmFkZ2UuY2xhc3NMaXN0LmFkZCgneHJheScpO1xuICAgIGVsc2UgaWYgKHJlZkZsYXJlLnR5cGUgPT09ICdkdWFsJykgdGhpcy5uZXh0RmxhcmVCYWRnZS5jbGFzc0xpc3QuYWRkKCdkdWFsJyk7XG5cbiAgICBpZiAoc25hcC5hY3RpdmVGbGFyZSkge1xuICAgICAgdGhpcy5uZXh0RmxhcmVCYWRnZS50ZXh0Q29udGVudCA9IGBBQ1RJVkU6ICR7c25hcC5hY3RpdmVGbGFyZS5sYWJlbH1gO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzZWNzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHNuYXAuZm9yZWNhc3QudGltZVVudGlsSGl0KSk7XG4gICAgICBjb25zdCBoaW50ID1cbiAgICAgICAgc25hcC5mb3JlY2FzdC50eXBlID09PSAnY21lJ1xuICAgICAgICAgID8gJ05lZWQgTWFnbmV0J1xuICAgICAgICAgIDogc25hcC5mb3JlY2FzdC50eXBlID09PSAneHJheSdcbiAgICAgICAgICAgID8gJ05lZWQgT3pvbmUnXG4gICAgICAgICAgICA6ICdCYWxhbmNlZCc7XG4gICAgICB0aGlzLm5leHRGbGFyZUJhZGdlLnRleHRDb250ZW50ID0gYCR7c25hcC5mb3JlY2FzdC5sYWJlbH0gXHUyMDIyICR7c2Vjc31zICgke2hpbnR9KWA7XG4gICAgfVxuXG4gICAgdGhpcy50ZWxlTG9zcy50ZXh0Q29udGVudCA9IGAke3NuYXAudGVsZW1ldHJ5LmF0bUxvc3NLZ1BlclNlY30ga2cvc2A7XG4gICAgdGhpcy50ZWxlRmx1eC50ZXh0Q29udGVudCA9IGAke3NuYXAudGVsZW1ldHJ5LnhyYXlGbHV4V20yfSBXL21cdTAwQjJgO1xuICAgIHRoaXMudGVsZVRlbXAudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRlbGVtZXRyeS50d2lsaWdodFRlbXBDfSBcdTAwQjBDYDtcblxuICAgIC8vIFNsaWRlcnNcbiAgICB0aGlzLnNsaWRlck1hZy52YWx1ZSA9IFN0cmluZyhzbmFwLmFsbG9jYXRpb24ubWFnKTtcbiAgICB0aGlzLnNsaWRlck96b25lLnZhbHVlID0gU3RyaW5nKHNuYXAuYWxsb2NhdGlvbi5vem9uZSk7XG4gICAgdGhpcy5zbGlkZXJGbG9yYS52YWx1ZSA9IFN0cmluZyhzbmFwLmFsbG9jYXRpb24uZmxvcmEpO1xuICAgIHRoaXMudmFsTWFnLnRleHRDb250ZW50ID0gYCR7c25hcC5hbGxvY2F0aW9uLm1hZ30lYDtcbiAgICB0aGlzLnZhbE96b25lLnRleHRDb250ZW50ID0gYCR7c25hcC5hbGxvY2F0aW9uLm96b25lfSVgO1xuICAgIHRoaXMudmFsRmxvcmEudGV4dENvbnRlbnQgPSBgJHtzbmFwLmFsbG9jYXRpb24uZmxvcmF9JWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1bW1hcnkodmljdG9yeTogYm9vbGVhbiwgc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5lbCgnc3VtbWFyeS10YWcnKS50ZXh0Q29udGVudCA9IHZpY3RvcnlcbiAgICAgID8gJ0hBQklUQUJMRSBFWE9QTEFORVQgQUNISUVWRUQhJ1xuICAgICAgOiAnQVRNT1NQSEVSSUMgREVTSUNDQVRJT04nO1xuICAgIHRoaXMuZWwoJ3N1bW1hcnktdGl0bGUnKS50ZXh0Q29udGVudCA9IHZpY3RvcnlcbiAgICAgID8gJ1Byb3hpbWEgYiBQcmVzZXJ2ZWQgSXRzIE9jZWFucyEnXG4gICAgICA6ICdQcm94aW1hIGIgTG9zdCBJdHMgTGlxdWlkIE9jZWFucyc7XG4gICAgdGhpcy5lbCgnc3VtbWFyeS1ib2R5JykudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/ICdJbmNyZWRpYmxlIHBsYW5ldGFyeSBtb2RlbGluZyEgQnkgYmFsYW5jaW5nIG1hZ25ldGljIGZpZWxkcywgb3pvbmUvQ08yIHNoaWVsZGluZywgYW5kIHR3aWxpZ2h0LXJpbmcgZmxvcmEgYWdhaW5zdCBiaWxsaW9ucyBvZiB5ZWFycyBvZiBSZWQgRHdhcmYgc3VwZXJmbGFyZXMsIFByb3hpbWEgQ2VudGF1cmkgYiByZW1haW5lZCBhIGxpdmluZyBvY2VhbiB3b3JsZC4nXG4gICAgICA6ICdJbnRlbnNlIFJlZCBEd2FyZiBzdXBlcmZsYXJlcyBzdHJpcHBlZCBQcm94aW1hIGJcdTIwMTlzIG9jZWFucyBiZWxvdyB0aGUgMjUlIGNyaXRpY2FsIHRocmVzaG9sZC4gV2F0Y2ggdGhlIE1hZ25ldGljIFNwZWN0cm9tZXRlciBjbG9zZWx5IGFuZCBzaGlmdCBwb3dlciB0b3dhcmQgTWFnbmV0IChmb3IgQ01FKSBvciBPem9uZSAoZm9yIFgtUmF5cykgYmVmb3JlIGVhY2ggd2F2ZSBzdHJpa2VzISc7XG5cbiAgICB0aGlzLmVsKCdzdW0tZ3lyJykudGV4dENvbnRlbnQgPSBgJHtzbmFwLmJpbGxpb25ZZWFycy50b0ZpeGVkKDIpfSBHeXJgO1xuICAgIHRoaXMuZWwoJ3N1bS1vY2VhbicpLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLm9jZWFuUmV0ZW50aW9uKX0lYDtcbiAgICB0aGlzLmVsKCdzdW0tZGVmbGVjdGVkJykudGV4dENvbnRlbnQgPSBgJHtzbmFwLmZsYXJlc0RlZmxlY3RlZH0gLyAke3NuYXAuZmxhcmVzVG90YWx9YDtcbiAgICB0aGlzLmVsKCdzdW0tc2NvcmUnKS50ZXh0Q29udGVudCA9IHNuYXAuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcblxuICAgIGNvbnN0IHJhdGluZyA9XG4gICAgICAhdmljdG9yeVxuICAgICAgICA/ICdBc3Ryb2Jpb2xvZ3kgTm90ZTogRXZlbiByZWFsIGV4b3BsYW5ldCBzY2llbnRpc3RzIGRlYmF0ZSB3aGV0aGVyIFByb3hpbWEgYiBrZXB0IGl0cyBza3lcdTIwMTRzdHJvbmcgZWFybHkgbWFnbmV0aWMgZmllbGRzIGFuZCB0aGljayBDTzIvb3pvbmUgbGF5ZXJzIGFyZSBrZXkhJ1xuICAgICAgICA6IHNuYXAub2NlYW5SZXRlbnRpb24gPj0gNzBcbiAgICAgICAgICA/ICdSYXRpbmc6IFMtVGllciBPY2VhbiBTYW5jdHVhcnkhIEx1c2ggdHdpbGlnaHQgZWNvc3lzdGVtcyB0aHJpdmUgYWNyb3NzIHRoZSBwZXJtYW5lbnQgc3Vuc2V0IHJpbmcuJ1xuICAgICAgICAgIDogJ1JhdGluZzogQS1UaWVyIEhhYml0YWJsZSBXb3JsZCEgUmVzaWxpZW50IG9jZWFucyBhbmQgc3Vic3VyZmFjZSBhcXVpZmVycyBzdXJ2aXZlZCA0LjUgYmlsbGlvbiB5ZWFycy4nO1xuICAgIHRoaXMuZWwoJ3N1bW1hcnktdGFrZWF3YXknKS50ZXh0Q29udGVudCA9IHJhdGluZztcblxuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0V2F2ZWZvcm1Mb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IGRyYXcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdTcGVjdHJvbWV0ZXJXYXZlZm9ybSgpO1xuICAgICAgdGhpcy5yYWZJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZHJhdyk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gd2luZG93LnJlcXVlc3RBbmltYXRpb25GcmFtZShkcmF3KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwZWN0cm9tZXRlcldhdmVmb3JtKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuc3BlY3Ryb0N0eDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNwZWN0cm9DYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc3BlY3Ryb0NhbnZhcy5oZWlnaHQ7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMubGFzdFNuYXA7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGdyaWQgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjMyLCAyNTUsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBoIC8gMik7XG4gICAgY3R4LmxpbmVUbyh3LCBoIC8gMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3QgcmVmRmxhcmUgPSBzbmFwLmFjdGl2ZUZsYXJlID8/IHNuYXAuZm9yZWNhc3Q7XG4gICAgY29uc3Qgc3Ryb2tlQ29sb3IgPVxuICAgICAgc25hcC5hY3RpdmVGbGFyZVxuICAgICAgICA/ICcjZmY0ZDVhJ1xuICAgICAgICA6IHJlZkZsYXJlLnR5cGUgPT09ICd4cmF5J1xuICAgICAgICAgID8gJyNjMDg0ZmMnXG4gICAgICAgICAgOiByZWZGbGFyZS50eXBlID09PSAnZHVhbCdcbiAgICAgICAgICAgID8gJyNmZmI4NGQnXG4gICAgICAgICAgICA6ICcjMzhlOGZmJztcblxuICAgIGNvbnN0IGFtcCA9IDQgKyBzbmFwLm1hZ25ldGljVGVuc2lvbiAqIChoICogMC4zNik7XG4gICAgY29uc3QgZnJlcSA9IHNuYXAuYWN0aXZlRmxhcmUgPyAwLjA4NSA6IDAuMDQ1O1xuICAgIGNvbnN0IHBoYXNlID0gc25hcC53YXZlZm9ybVBoYXNlICogMi4xO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gMykge1xuICAgICAgY29uc3QgZW52ID0gTWF0aC5zaW4oKHggLyB3KSAqIE1hdGguUEkpO1xuICAgICAgY29uc3QgeSA9XG4gICAgICAgIGggLyAyICtcbiAgICAgICAgTWF0aC5zaW4oeCAqIGZyZXEgKyBwaGFzZSkgKiBhbXAgKiBlbnYgK1xuICAgICAgICBNYXRoLnNpbih4ICogZnJlcSAqIDIuNyAtIHBoYXNlICogMS40KSAqIChhbXAgKiAwLjM1KSAqIGVudjtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNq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LFlBQUksVUFBVSxPQUFPO0FBQUEsTUFDdkIsV0FBVyxHQUFHLElBQUksWUFBWSxNQUFNLEtBQUs7QUFDdkMsY0FBTSxXQUFXO0FBQUEsTUFDbkIsV0FBVyxHQUFHLElBQUksWUFBWSxNQUFNLEtBQUs7QUFDdkMsWUFBSSxhQUFhO0FBQUEsTUFDbkI7QUFBQSxJQUNGLENBQUM7QUFHRCxVQUFNLGFBQWEsTUFBTTtBQUN2QixZQUFNLE9BQU8sSUFBSSxZQUFZO0FBQzdCLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUssa0JBQWtCLEtBQUssZ0JBQWdCLElBQUk7QUFBQSxRQUN2RCxnQkFBZ0IsT0FBTyxLQUFLLGVBQWUsUUFBUSxDQUFDLENBQUM7QUFBQSxRQUNyRCxjQUFjLE9BQU8sS0FBSyxhQUFhLFFBQVEsQ0FBQyxDQUFDO0FBQUEsUUFDakQsVUFBVSxLQUFLLElBQUk7QUFBQSxRQUNuQixpQkFBaUIsS0FBSztBQUFBLFFBQ3RCLFFBQVEsS0FBSztBQUFBLFFBQ2IsUUFBUTtBQUFBLFVBQ04sS0FBSyxLQUFLLFdBQVc7QUFBQSxVQUNyQixPQUFPLEtBQUssV0FBVztBQUFBLFVBQ3ZCLE9BQU8sS0FBSyxXQUFXO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXO0FBQUEsTUFDcEI7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLEdBQUcsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLElBQUksSUFBSTtBQUFBLFFBQ25CO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksVUFBVSxJQUFJO0FBQUEsTUFDcEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFVBQVUsS0FBSztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxNQUFNLGVBQWUsTUFBTTtBQUN6QixjQUFNLGtCQUFrQjtBQUN4QixZQUFJLGVBQWUsWUFBWTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxVQUFVLFFBQW9CO0FBQzVCLFlBQUksVUFBVSxNQUFNO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
