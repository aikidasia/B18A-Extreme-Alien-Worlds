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

  // src/data/concepts.ts
  var CONCEPTS = {
    g_star: {
      id: "g_star",
      title: "G-Type Star (Solar Twin)",
      badge: "STAR CLASSIFICATION",
      summary: "A G-type star is a warm, steady yellow-white star just like our own Sun. Because G-stars shine steadily for billions of years without violent flares, they are top priority targets when hunting for Earth 2.0.",
      realWorld: "Astronomers use spectral letters (O, B, A, F, G, K, M) from hottest to coolest. Our Sun is a G2V star, while slightly cooler K-type orange dwarfs are also promising hosts for temperate worlds."
    },
    coronagraph: {
      id: "coronagraph",
      title: "Internal Coronagraph Mask",
      badge: "OPTICAL INSTRUMENT",
      summary: "A coronagraph is a precision mask placed inside the telescope that blocks out a star\u2019s blinding central glare \u2014 just like holding up your thumb to block the Sun so you can spot a distant airplane.",
      realWorld: "The planned 6-meter Habitable Worlds Observatory will use deformable mirrors controlled to picometer precision (smaller than a single atom!) to cancel stray starlight."
    },
    contrast: {
      id: "contrast",
      title: "10-Billion-to-1 Contrast",
      badge: "DEEP-SPACE CHALLENGE",
      summary: "An Earth-like planet is 10 billion times dimmer than its Sun-like host star! Seeing it from light-years away is like trying to spot a tiny firefly hovering right next to a giant stadium searchlight thousands of miles away.",
      realWorld: "Without blocking 99.99999999% of the star\u2019s light, an orbiting Earth twin is completely drowned out in the telescope\u2019s camera."
    },
    habitable_zone: {
      id: "habitable_zone",
      title: "The Habitable Zone",
      badge: "ORBITAL SCIENCE",
      summary: 'Shown as the soft green ring around the star, the Habitable Zone (or "Goldilocks Zone") is the orbital region where a rocky planet gets just enough starlight for liquid water to exist on its surface \u2014 not too hot, not too cold.',
      realWorld: "Being inside the Habitable Zone does not automatically mean a planet has life! Venus and Mars sit near our Sun\u2019s edges, so we must check each planet\u2019s atmosphere with spectroscopy."
    },
    snr: {
      id: "snr",
      title: "Signal-to-Noise Ratio (SNR)",
      badge: "EXPOSURE PLANNING",
      summary: 'Faint planets send only a trickle of photons to our 6-meter mirror. Holding the camera shutter open longer (Deep Exposure) collects more planet light ("signal") so it stands out cleanly above random background "noise".',
      realWorld: "Telescope time is precious! Mission architects balance quick Short Scans for bright nearby stars against Deep Exposures for fainter or dustier star systems."
    },
    spectra: {
      id: "spectra",
      title: "Biosignature Spectra",
      badge: "ATMOSPHERIC ANALYSIS",
      summary: "When starlight reflects off a planet\u2019s atmosphere, different gases absorb specific wavelengths of light, leaving dark dips in the spectrum. Finding Oxygen (O\u2082), Water vapor (H\u2082O), and Methane (CH\u2084) together is a strong clue for a living, temperate Earth 2.0!",
      realWorld: "Oxygen and methane normally destroy each other over time, so seeing both in an exoplanet\u2019s spectrum suggests active biological or geological processes constantly replenishing them."
    },
    slew_time: {
      id: "slew_time",
      title: "Telescope Slew Time",
      badge: "MISSION OPERATIONS",
      summary: "A 6-meter space telescope cannot snap instantly across the sky. Turning its giant sunshield and stabilizing its mirrors to point at a new star sector uses mission days \u2014 so grouping nearby sky sectors in your queue saves valuable time!",
      realWorld: "Real space observatories at the Sun-Earth L2 point must always keep their sunshield facing the Sun while planning efficient multi-year observing schedules."
    },
    dust: {
      id: "dust",
      title: "Exozodiacal Dust",
      badge: "OBSERVING CONSTRAINT",
      summary: "Many star systems have faint belts of asteroid and comet dust orbiting in their Habitable Zone. This warm dust glows in starlight and adds noise to our images, requiring a Deep or Ultra-Deep Exposure to clearly measure planet spectra.",
      realWorld: "Measuring exozodiacal dust around nearby Sun-like stars is one of the biggest factors determining how long the Habitable Worlds Observatory must stare at each target."
    }
  };
  var CONCEPT_ORDER = [
    "g_star",
    "coronagraph",
    "contrast",
    "habitable_zone",
    "snr",
    "spectra",
    "slew_time",
    "dust"
  ];

  // src/render/coronagraphView.ts
  var STAR_COLORS = {
    G: { core: "#fffbeb", glow: "rgba(251, 191, 36, 0.85)", hex: "#fbbf24" },
    K: { core: "#fff7ed", glow: "rgba(251, 146, 60, 0.85)", hex: "#fb923c" },
    M: { core: "#fef2f2", glow: "rgba(248, 113, 113, 0.85)", hex: "#f87171" }
  };
  function loadObservatoryAssets() {
    const loadImg = (src) => {
      const img = new Image();
      img.src = src;
      return img;
    };
    return {
      backdrop: loadImg("assets/backgrounds/deep_space_blueprint.png"),
      telescope: loadImg("assets/sprites/hwo_telescope.png"),
      planets: {
        earth2: loadImg("assets/sprites/planet_earth2.png"),
        barren: loadImg("assets/sprites/planet_barren.png"),
        greenhouse: loadImg("assets/sprites/planet_greenhouse.png"),
        gas_giant: loadImg("assets/sprites/planet_gasgiant.png")
      }
    };
  }
  function renderCoronagraphView(canvas, assets2, input) {
    const hitTargets = [];
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return hitTargets;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return hitTargets;
    ctx.save();
    ctx.scale(dpr, dpr);
    const cw = rect.width;
    const ch = rect.height;
    const cx = cw / 2;
    const cy = ch / 2;
    const maxR = Math.min(cw, ch) * 0.44;
    ctx.fillStyle = "#060d1a";
    ctx.fillRect(0, 0, cw, ch);
    if (assets2.backdrop.complete && assets2.backdrop.naturalWidth > 0) {
      const imgRatio = assets2.backdrop.naturalWidth / assets2.backdrop.naturalHeight;
      const viewRatio = cw / ch;
      let drawW = cw;
      let drawH = ch;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        drawH = cw / imgRatio;
        dy = (ch - drawH) / 2;
      } else {
        drawW = ch * imgRatio;
        dx = (cw - drawW) / 2;
      }
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.drawImage(assets2.backdrop, dx, dy, drawW, drawH);
      ctx.restore();
    }
    const vig = ctx.createRadialGradient(cx, cy, maxR * 0.2, cx, cy, Math.max(cw, ch) * 0.72);
    vig.addColorStop(0, "rgba(6, 13, 26, 0.08)");
    vig.addColorStop(1, "rgba(3, 8, 18, 0.72)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
    ctx.lineWidth = 1;
    const ringFractions = [0.28, 0.52, 0.76, 1];
    for (const frac of ringFractions) {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * frac, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - maxR - 14, cy);
    ctx.lineTo(cx - 26, cy);
    ctx.moveTo(cx + 26, cy);
    ctx.lineTo(cx + maxR + 14, cy);
    ctx.moveTo(cx, cy - maxR - 14);
    ctx.lineTo(cx, cy - 26);
    ctx.moveTo(cx, cy + 26);
    ctx.lineTo(cx, cy + maxR + 14);
    ctx.stroke();
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = deg * Math.PI / 180;
      const len = deg % 45 === 0 ? 9 : 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * (maxR + 2), cy + Math.sin(rad) * (maxR + 2));
      ctx.lineTo(
        cx + Math.cos(rad) * (maxR + 2 + len),
        cy + Math.sin(rad) * (maxR + 2 + len)
      );
      ctx.stroke();
    }
    ctx.restore();
    const {
      star,
      selectedPlanetId,
      time,
      isSlewing,
      slewProgress,
      coronagraphAnim,
      isExposing,
      exposureProgress,
      titleMode
    } = input;
    if (titleMode || !star) {
      drawTelescopeBlueprint(ctx, assets2, cx, cy, maxR, time, 0.25);
      ctx.restore();
      return hitTargets;
    }
    if (isSlewing) {
      drawSlewingSequence(ctx, assets2, cx, cy, maxR, star, slewProgress, time);
      ctx.restore();
      return hitTargets;
    }
    const hzAlpha = 0.08 + coronagraphAnim * 0.22;
    const hzInnerPx = maxR * star.hzInnerNorm;
    const hzOuterPx = maxR * star.hzOuterNorm;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, hzOuterPx, 0, Math.PI * 2);
    ctx.arc(cx, cy, hzInnerPx, 0, Math.PI * 2, true);
    ctx.fillStyle = `rgba(52, 211, 153, ${hzAlpha.toFixed(3)})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(52, 211, 153, ${(0.22 + coronagraphAnim * 0.35).toFixed(3)})`;
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, hzInnerPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, hzOuterPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (coronagraphAnim > 0.3) {
      ctx.fillStyle = `rgba(110, 231, 183, ${(coronagraphAnim * 0.9).toFixed(2)})`;
      ctx.font = 'bold 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("HABITABLE ZONE", cx, cy - (hzInnerPx + hzOuterPx) / 2 + 3);
    }
    ctx.restore();
    if (star.dustLevel > 0.18 && coronagraphAnim > 0.35) {
      ctx.save();
      const dustCount = Math.round(star.dustLevel * 75);
      const dustAlpha = Math.min(0.42, star.dustLevel * 0.45) * coronagraphAnim * (1 - star.exposureSnr * 4e-3);
      ctx.fillStyle = `rgba(251, 191, 36, ${Math.max(0.06, dustAlpha).toFixed(3)})`;
      for (let i = 0; i < dustCount; i++) {
        const a = (i * 2.39996 + time * 0.06 * (i % 2 === 0 ? 1 : -1)) % (Math.PI * 2);
        const rNorm = 0.25 + i * 0.61803 % 0.56;
        const px = cx + Math.cos(a) * maxR * rNorm;
        const py = cy + Math.sin(a) * maxR * rNorm;
        const sz = 1.2 + i % 3 * 0.7;
        ctx.beginPath();
        ctx.arc(px, py, sz, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (coronagraphAnim > 0.45) {
      for (const planet of star.planets) {
        const orbitPx = maxR * planet.orbitRadiusNorm;
        const angle = planet.orbitAngle + time * planet.orbitSpeed;
        const px = cx + Math.cos(angle) * orbitPx;
        const py = cy + Math.sin(angle) * orbitPx;
        if (planet.discovered) {
          ctx.save();
          ctx.strokeStyle = planet.id === selectedPlanetId ? "rgba(125, 211, 252, 0.55)" : "rgba(148, 163, 184, 0.22)";
          ctx.lineWidth = planet.id === selectedPlanetId ? 1.5 : 1;
          ctx.beginPath();
          ctx.arc(cx, cy, orbitPx, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          drawPlanetNode(
            ctx,
            assets2,
            planet,
            px,
            py,
            planet.id === selectedPlanetId,
            time
          );
          hitTargets.push({
            planetId: planet.id,
            x: px,
            y: py,
            radius: 28
          });
        } else if (star.exposureSnr > 0) {
          const hintAlpha = Math.max(
            0,
            Math.min(0.45, star.exposureSnr / planet.minSnrToReveal * 0.35)
          );
          if (hintAlpha > 0.08) {
            ctx.save();
            ctx.fillStyle = `rgba(186, 230, 253, ${hintAlpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(px, py, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
    }
    const starPalette = STAR_COLORS[star.type];
    const glareStrength = 1 - coronagraphAnim * 0.92;
    ctx.save();
    const glareRadius = maxR * (0.28 + glareStrength * 0.85);
    const glareGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glareRadius);
    glareGrad.addColorStop(0, starPalette.core);
    glareGrad.addColorStop(0.18, starPalette.glow);
    glareGrad.addColorStop(
      0.52,
      `rgba(251, 191, 36, ${(0.34 * glareStrength).toFixed(3)})`
    );
    glareGrad.addColorStop(1, "rgba(6, 13, 26, 0)");
    ctx.fillStyle = glareGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, glareRadius, 0, Math.PI * 2);
    ctx.fill();
    if (glareStrength > 0.14) {
      ctx.strokeStyle = `rgba(255, 251, 235, ${(0.68 * glareStrength).toFixed(3)})`;
      ctx.lineWidth = 2.2 * glareStrength + 0.6;
      const spikeLen = maxR * (0.45 + glareStrength * 0.65);
      for (let i = 0; i < 6; i++) {
        const ang = i * Math.PI / 3 + Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang) * spikeLen, cy - Math.sin(ang) * spikeLen);
        ctx.lineTo(cx + Math.cos(ang) * spikeLen, cy + Math.sin(ang) * spikeLen);
        ctx.stroke();
      }
    }
    ctx.fillStyle = starPalette.core;
    ctx.beginPath();
    ctx.arc(cx, cy, 13 + glareStrength * 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (coronagraphAnim > 0.01) {
      const maskR = 22 * coronagraphAnim;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((1 - coronagraphAnim) * 0.8);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.85 * coronagraphAnim).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const vx = Math.cos(a) * (maskR + 5);
        const vy = Math.sin(a) * (maskR + 5);
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "#071224";
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const vx = Math.cos(a) * maskR;
        const vy = Math.sin(a) * maskR;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(125, 211, 252, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = starPalette.hex;
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (isExposing) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.92)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        maxR + 10,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * exposureProgress
      );
      ctx.stroke();
      const sweepAngle = -Math.PI / 2 + Math.PI * 2 * exposureProgress;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAngle) * maxR, cy + Math.sin(sweepAngle) * maxR);
      ctx.stroke();
      ctx.restore();
    }
    if (assets2.telescope.complete && assets2.telescope.naturalWidth > 0 && cw > 260) {
      const badgeSize = Math.min(68, cw * 0.13);
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.drawImage(assets2.telescope, 12, ch - badgeSize - 52, badgeSize, badgeSize);
      ctx.restore();
    }
    ctx.restore();
    return hitTargets;
  }
  function drawPlanetNode(ctx, assets2, planet, x, y, isSelected, time) {
    ctx.save();
    const isRevealedArt = planet.classifiedAs !== null;
    const visualRadius = isRevealedArt ? planet.trueClass === "gas_giant" ? 19 : 14 : planet.isRocky ? 9 : 13;
    if (isSelected) {
      const pulse = 1 + Math.sin(time * 5) * 0.12;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, (visualRadius + 9) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      const b = visualRadius + 13;
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 1.5;
      const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ];
      for (const [sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(x + sx * b, y + sy * (b - 6));
        ctx.lineTo(x + sx * b, y + sy * b);
        ctx.lineTo(x + sx * (b - 6), y + sy * b);
        ctx.stroke();
      }
    } else if (planet.classifiedAs === "earth2") {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, visualRadius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    const sprite = assets2.planets[planet.trueClass];
    if (isRevealedArt && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(
        sprite,
        x - visualRadius,
        y - visualRadius,
        visualRadius * 2,
        visualRadius * 2
      );
    } else {
      const pGrad = ctx.createRadialGradient(x, y, 1, x, y, visualRadius + 6);
      pGrad.addColorStop(0, "#ffffff");
      pGrad.addColorStop(0.45, planet.inHabitableZone ? "#7dd3fc" : "#fde68a");
      pGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(x, y, visualRadius + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(x, y, visualRadius * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = 'bold 11px "Chakra Petch", sans-serif';
    ctx.textAlign = "center";
    const label = planet.classifiedAs === "earth2" ? `${planet.name.split(" ").pop()} \u2605 EARTH 2.0` : planet.name.split(" ").slice(-1)[0].toUpperCase();
    const textW = ctx.measureText(label).width;
    ctx.fillStyle = "rgba(6, 13, 26, 0.82)";
    ctx.fillRect(x - textW / 2 - 5, y + visualRadius + 6, textW + 10, 16);
    ctx.fillStyle = planet.classifiedAs === "earth2" ? "#34d399" : isSelected ? "#7dd3fc" : "#e2e8f0";
    ctx.fillText(label, x, y + visualRadius + 18);
    ctx.restore();
  }
  function drawSlewingSequence(ctx, assets2, cx, cy, maxR, star, slewProgress, time) {
    ctx.save();
    const targetRad = star.sectorAngle * Math.PI / 180;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      maxR * 0.72,
      targetRad - (1 - slewProgress) * 1.8,
      targetRad
    );
    ctx.stroke();
    if (assets2.telescope.complete && assets2.telescope.naturalWidth > 0) {
      const size = Math.min(180, maxR * 1.15);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(time * 2.5) * 0.08 + (1 - slewProgress) * 0.35);
      ctx.drawImage(assets2.telescope, -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    ctx.fillStyle = "#7dd3fc";
    ctx.font = 'bold 14px "Chakra Petch", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(
      `SLEWING 6M MIRROR TO ${star.name.toUpperCase()}...`,
      cx,
      cy + maxR * 0.66
    );
    ctx.fillStyle = "#94a3b8";
    ctx.font = '12px "Space Mono", monospace';
    ctx.fillText(
      `SECTOR ${star.sectorAngle}\xB0 \xB7 ${Math.round(slewProgress * 100)}%`,
      cx,
      cy + maxR * 0.66 + 20
    );
    ctx.restore();
  }
  function drawTelescopeBlueprint(ctx, assets2, cx, cy, maxR, time, orbitSpeed) {
    ctx.save();
    ctx.strokeStyle = "rgba(52, 211, 153, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (assets2.telescope.complete && assets2.telescope.naturalWidth > 0) {
      const size = Math.min(220, maxR * 1.25);
      const bob = Math.sin(time * 1.4) * 6;
      ctx.drawImage(assets2.telescope, cx - size / 2, cy - size / 2 + bob, size, size);
    }
    if (assets2.planets.earth2.complete && assets2.planets.earth2.naturalWidth > 0) {
      const a = time * orbitSpeed;
      const px = cx + Math.cos(a) * maxR * 0.64;
      const py = cy + Math.sin(a) * maxR * 0.64;
      ctx.drawImage(assets2.planets.earth2, px - 18, py - 18, 36, 36);
    }
    ctx.restore();
  }

  // src/render/spectrumChart.ts
  var GAS_BANDS = [
    { label: "O\u2082", wavelength: 0.76, width: 0.045, color: "#38bdf8", depthKey: "o2Depth" },
    { label: "H\u2082O", wavelength: 0.94, width: 0.055, color: "#34d399", depthKey: "h2oDepth" },
    { label: "H\u2082O", wavelength: 1.38, width: 0.06, color: "#34d399", depthKey: "h2oDepth" },
    { label: "CO\u2082", wavelength: 1.56, width: 0.05, color: "#fb923c", depthKey: "co2Depth" },
    { label: "CH\u2084", wavelength: 1.76, width: 0.058, color: "#c084fc", depthKey: "ch4Depth" }
  ];
  function renderSpectrumChart(canvas, state) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    const cw = rect.width;
    const ch = rect.height;
    ctx.fillStyle = "#071122";
    ctx.fillRect(0, 0, cw, ch);
    const padL = 32;
    const padR = 12;
    const padT = 22;
    const padB = 24;
    const plotW = Math.max(40, cw - padL - padR);
    const plotH = Math.max(40, ch - padT - padB);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.13)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + plotH * i / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 6; i++) {
      const x = padL + plotW * i / 6;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
    ctx.font = '10px "Space Mono", monospace';
    ctx.textAlign = "center";
    const ticks = [0.5, 0.8, 1.1, 1.4, 1.7, 2];
    for (const wl of ticks) {
      const x = padL + (wl - 0.5) / 1.5 * plotW;
      ctx.fillText(`${wl.toFixed(1)}\u03BCm`, x, ch - 7);
    }
    ctx.save();
    ctx.translate(11, padT + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillText("FLUX", 0, 0);
    ctx.restore();
    const { planet, scanProgress, isScanning, time } = state;
    for (const band of GAS_BANDS) {
      const xCenter = padL + (band.wavelength - 0.5) / 1.5 * plotW;
      const bw = band.width / 1.5 * plotW;
      ctx.fillStyle = `${band.color}18`;
      ctx.fillRect(xCenter - bw, padT, bw * 2, plotH);
      ctx.fillStyle = band.color;
      ctx.font = 'bold 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(band.label, xCenter, padT - 6);
    }
    if (!planet || !planet.spectraScanned && !isScanning) {
      ctx.fillStyle = "rgba(125, 211, 252, 0.72)";
      ctx.font = plotW < 190 ? '11px "Chakra Petch", sans-serif' : '12px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      const msg = planet ? plotW < 190 ? "Run Spectral Scan" : "Run Spectral Scan for O\u2082, H\u2082O & CH\u2084" : plotW < 190 ? "Select a planet to scan" : "Select a revealed planet to inspect spectra";
      ctx.fillText(msg, padL + plotW / 2, padT + plotH / 2 + 4);
      ctx.restore();
      return;
    }
    const samples = 96;
    const revealLimit = isScanning ? scanProgress : 1;
    const snrFactor = Math.max(0.25, Math.min(1, planet.spectraSnr / 85));
    const noiseAmp = (1 - snrFactor) * 0.22 + 0.018;
    const getFlux = (wl, idx) => {
      let flux = 0.86 - 0.05 * Math.sin((wl - 0.5) * 2.1);
      for (const band of GAS_BANDS) {
        const dist = (wl - band.wavelength) / (band.width * 0.72);
        const dip = planet[band.depthKey] * Math.exp(-dist * dist * 1.4);
        flux -= dip * 0.68;
      }
      const seedNoise = Math.sin(idx * 17.3 + planet.tempK * 0.31) * 0.6 + Math.cos(idx * 31.7 + time * (isScanning ? 8 : 1.2)) * 0.4;
      flux += seedNoise * noiseAmp;
      return Math.max(0.06, Math.min(0.96, flux));
    };
    ctx.beginPath();
    const maxSample = Math.max(2, Math.floor(samples * revealLimit));
    for (let i = 0; i <= maxSample; i++) {
      const t = i / samples;
      const wl = 0.5 + t * 1.5;
      const x = padL + t * plotW;
      const y = padT + (1 - Math.min(0.98, getFlux(wl, i) + noiseAmp * 0.9)) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = maxSample; i >= 0; i--) {
      const t = i / samples;
      const wl = 0.5 + t * 1.5;
      const x = padL + t * plotW;
      const y = padT + (1 - Math.max(0.03, getFlux(wl, i) - noiseAmp * 0.9)) * plotH;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= maxSample; i++) {
      const t = i / samples;
      const wl = 0.5 + t * 1.5;
      const x = padL + t * plotW;
      const y = padT + (1 - getFlux(wl, i)) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (!isScanning) {
      for (const band of GAS_BANDS) {
        const depth = planet[band.depthKey];
        if (depth >= 0.35) {
          const t = (band.wavelength - 0.5) / 1.5;
          const x = padL + t * plotW;
          const y = padT + (1 - Math.max(0.08, 0.85 - depth * 0.68)) * plotH;
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = band.color;
          ctx.fill();
          ctx.strokeStyle = "#071122";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    } else {
      const scanX = padL + revealLimit * plotW;
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(scanX, padT);
      ctx.lineTo(scanX, padT + plotH);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);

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

  // src/data/stars.ts
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function makePlanet(starId, starName, letter, trueClass, orbitRadiusNorm, hzInner, hzOuter, dustLevel, rng) {
    const inHabitableZone = orbitRadiusNorm >= hzInner - 0.03 && orbitRadiusNorm <= hzOuter + 0.03;
    let radiusEarth = 1;
    let tempK = 288;
    let isRocky = true;
    let o2Depth = 0.05;
    let h2oDepth = 0.05;
    let ch4Depth = 0.04;
    let co2Depth = 0.08;
    let hintText = "";
    if (trueClass === "earth2") {
      radiusEarth = +(0.86 + rng() * 0.48).toFixed(2);
      tempK = Math.round(268 + rng() * 40);
      isRocky = true;
      o2Depth = +(0.58 + rng() * 0.34).toFixed(2);
      h2oDepth = +(0.62 + rng() * 0.32).toFixed(2);
      ch4Depth = +(0.42 + rng() * 0.36).toFixed(2);
      co2Depth = +(0.18 + rng() * 0.16).toFixed(2);
      hintText = "Rocky size, temperate water-friendly temperature, and strong O\u2082 + H\u2082O + CH\u2084 biosignature dips!";
    } else if (trueClass === "barren") {
      radiusEarth = +(0.52 + rng() * 0.85).toFixed(2);
      tempK = inHabitableZone ? Math.round(205 + rng() * 35) : orbitRadiusNorm < hzInner ? Math.round(415 + rng() * 95) : Math.round(115 + rng() * 85);
      isRocky = true;
      o2Depth = +(0.02 + rng() * 0.06).toFixed(2);
      h2oDepth = +(0.02 + rng() * 0.08).toFixed(2);
      ch4Depth = +(0.01 + rng() * 0.05).toFixed(2);
      co2Depth = +(0.04 + rng() * 0.1).toFixed(2);
      hintText = "Rocky world, but the spectrum is nearly flat \u2014 almost no Oxygen, Water, or Methane atmosphere.";
    } else if (trueClass === "greenhouse") {
      radiusEarth = +(0.88 + rng() * 0.56).toFixed(2);
      tempK = Math.round(625 + rng() * 155);
      isRocky = true;
      o2Depth = +(0.03 + rng() * 0.07).toFixed(2);
      h2oDepth = +(0.06 + rng() * 0.12).toFixed(2);
      ch4Depth = +(0.04 + rng() * 0.08).toFixed(2);
      co2Depth = +(0.72 + rng() * 0.24).toFixed(2);
      hintText = "Rocky planet trapped in scorching heat (600+ K) under thick CO\u2082 clouds, with no O\u2082 biosignature.";
    } else {
      radiusEarth = +(4.8 + rng() * 6.8).toFixed(1);
      tempK = Math.round(130 + rng() * 210);
      isRocky = false;
      o2Depth = +(0.02 + rng() * 0.05).toFixed(2);
      h2oDepth = +(0.18 + rng() * 0.22).toFixed(2);
      ch4Depth = +(0.55 + rng() * 0.35).toFixed(2);
      co2Depth = +(0.1 + rng() * 0.12).toFixed(2);
      hintText = "Huge non-rocky radius (4+ Earth radii) with a thick methane-rich gas envelope \u2014 a Gas Giant.";
    }
    const orbitAU = +(0.25 + orbitRadiusNorm * orbitRadiusNorm * 2.4).toFixed(2);
    const minSnrToReveal = Math.round(
      (trueClass === "gas_giant" ? 18 : 28) + dustLevel * 24 + rng() * 10
    );
    return {
      id: `${starId}_${letter}`,
      name: `${starName} ${letter}`,
      trueClass,
      classifiedAs: null,
      classificationCorrect: null,
      orbitAU,
      orbitRadiusNorm,
      orbitAngle: rng() * Math.PI * 2,
      orbitSpeed: (0.14 + (1 - orbitRadiusNorm) * 0.22) * (rng() > 0.5 ? 1 : -1),
      inHabitableZone,
      radiusEarth,
      tempK,
      isRocky,
      o2Depth,
      h2oDepth,
      ch4Depth,
      co2Depth,
      discovered: false,
      spectraScanned: false,
      spectraSnr: 0,
      minSnrToReveal,
      hintText
    };
  }
  var FEATURED_STARS = [
    {
      name: "Tau Ceti",
      catalogId: "HD 10700",
      type: "G",
      distanceLy: 11.9,
      sectorAngle: 24,
      luminosity: 0.52,
      dustLevel: 0,
      planetClasses: ["earth2", "barren"]
    },
    {
      name: "Eta Cassiopeiae A",
      catalogId: "HD 4614",
      type: "G",
      distanceLy: 19.3,
      sectorAngle: 38,
      luminosity: 1.23,
      dustLevel: 0,
      planetClasses: ["greenhouse", "gas_giant"]
    },
    {
      name: "Delta Pavonis",
      catalogId: "HD 190248",
      type: "G",
      distanceLy: 19.9,
      sectorAngle: 52,
      luminosity: 1.22,
      dustLevel: 0.1,
      planetClasses: ["earth2"]
    },
    {
      name: "82 Eridani",
      catalogId: "HD 20794",
      type: "G",
      distanceLy: 19.7,
      sectorAngle: 64,
      luminosity: 0.66,
      dustLevel: 0.12,
      planetClasses: ["earth2", "barren"]
    },
    {
      name: "Epsilon Eridani",
      catalogId: "HD 22049",
      type: "K",
      distanceLy: 10.5,
      sectorAngle: 78,
      luminosity: 0.34,
      dustLevel: 0.28,
      planetClasses: ["barren", "gas_giant"]
    },
    {
      name: "Beta Hydri",
      catalogId: "HD 2151",
      type: "G",
      distanceLy: 24.3,
      sectorAngle: 102,
      luminosity: 3.49,
      dustLevel: 0.32,
      planetClasses: ["earth2", "greenhouse"]
    },
    {
      name: "Sigma Draconis",
      catalogId: "HD 185144",
      type: "K",
      distanceLy: 18.8,
      sectorAngle: 126,
      luminosity: 0.41,
      dustLevel: 0.42,
      planetClasses: ["earth2"]
    },
    {
      name: "Zeta Tucanae",
      catalogId: "HD 1581",
      type: "G",
      distanceLy: 28,
      sectorAngle: 145,
      luminosity: 1.26,
      dustLevel: 0.55,
      planetClasses: ["earth2", "gas_giant"]
    },
    {
      name: "61 Virginis",
      catalogId: "HD 115617",
      type: "G",
      distanceLy: 27.9,
      sectorAngle: 162,
      luminosity: 0.83,
      dustLevel: 0.48,
      planetClasses: ["greenhouse", "earth2"]
    },
    {
      name: "Alpha Centauri A",
      catalogId: "HD 128620",
      type: "G",
      distanceLy: 4.37,
      sectorAngle: 178,
      luminosity: 1.52,
      dustLevel: 0.22,
      planetClasses: ["earth2"]
    },
    {
      name: "Proxima Centauri",
      catalogId: "GJ 551",
      type: "M",
      distanceLy: 4.24,
      sectorAngle: 181,
      luminosity: 2e-3,
      dustLevel: 0.18,
      planetClasses: ["barren"]
    },
    {
      name: "Beta Comae Berenices",
      catalogId: "HD 114710",
      type: "G",
      distanceLy: 29.8,
      sectorAngle: 205,
      luminosity: 1.36,
      dustLevel: 0.62,
      planetClasses: ["earth2", "barren"]
    }
  ];
  var CONSTELLATIONS = [
    "Lyrae",
    "Cygni",
    "Aquilae",
    "Ceti",
    "Draconis",
    "Eridani",
    "Tucanae",
    "Pavonis",
    "Hydri",
    "Virginis",
    "Bootis",
    "Persei",
    "Aurigae",
    "Orionis",
    "Cassiop.",
    "Carinae",
    "Velae",
    "Crucis"
  ];
  var GREEK = [
    "Alpha",
    "Beta",
    "Gamma",
    "Delta",
    "Epsilon",
    "Zeta",
    "Eta",
    "Theta",
    "Iota",
    "Kappa",
    "Lambda",
    "Nu",
    "Xi",
    "Omicron",
    "Pi",
    "Rho",
    "Sigma",
    "Upsilon"
  ];
  function generateStarCatalog() {
    const rng = mulberry32(204206);
    const stars = [];
    const createSystem = (index, name, catalogId, type, distanceLy, sectorAngle, luminosity, dustLevel, planetClasses) => {
      const id = `star_${index + 1}`;
      const hzInnerNorm = type === "G" ? 0.44 : type === "K" ? 0.36 : 0.28;
      const hzOuterNorm = type === "G" ? 0.66 : type === "K" ? 0.54 : 0.42;
      const letters = ["b", "c", "d"];
      const planets = planetClasses.map((pClass, pIdx) => {
        let orbitNorm;
        if (pClass === "earth2") {
          orbitNorm = hzInnerNorm + 0.04 + rng() * (hzOuterNorm - hzInnerNorm - 0.08);
        } else if (pClass === "greenhouse") {
          orbitNorm = Math.max(0.24, hzInnerNorm - 0.08 + rng() * 0.12);
        } else if (pClass === "gas_giant") {
          orbitNorm = Math.min(0.84, hzOuterNorm + 0.08 + rng() * 0.14);
        } else {
          orbitNorm = pIdx === 0 ? Math.max(0.24, hzInnerNorm - 0.06 + rng() * 0.18) : Math.min(0.82, hzOuterNorm + 0.04 + rng() * 0.16);
        }
        return makePlanet(
          id,
          name,
          letters[pIdx],
          pClass,
          +orbitNorm.toFixed(3),
          hzInnerNorm,
          hzOuterNorm,
          dustLevel,
          rng
        );
      });
      return {
        id,
        name,
        catalogId,
        type,
        distanceLy: +distanceLy.toFixed(1),
        sectorAngle: Math.round(sectorAngle) % 360,
        luminosity: +luminosity.toFixed(2),
        dustLevel: +dustLevel.toFixed(2),
        hzInnerNorm,
        hzOuterNorm,
        status: "unscanned",
        coronagraphDeployed: false,
        exposureSnr: 0,
        planets
      };
    };
    FEATURED_STARS.forEach((seed, idx) => {
      stars.push(
        createSystem(
          idx,
          seed.name,
          seed.catalogId,
          seed.type,
          seed.distanceLy,
          seed.sectorAngle,
          seed.luminosity,
          seed.dustLevel,
          seed.planetClasses
        )
      );
    });
    let earth2Count = stars.reduce(
      (acc, s) => acc + s.planets.filter((p) => p.trueClass === "earth2").length,
      0
    );
    for (let i = FEATURED_STARS.length; i < 100; i++) {
      const roll = rng();
      const type = roll < 0.56 ? "G" : roll < 0.84 ? "K" : "M";
      const distanceLy = 12 + i / 100 * 48 + rng() * 14;
      const sectorAngle = (i * 37.5 + rng() * 25) % 360;
      const luminosity = type === "G" ? 0.65 + rng() * 0.95 : type === "K" ? 0.18 + rng() * 0.35 : 0.01 + rng() * 0.07;
      const dustLevel = Math.min(0.85, 0.12 + rng() * 0.68);
      const numPlanets = rng() < 0.58 ? 1 : 2;
      const planetClasses = [];
      const earthChance = type === "G" ? 0.44 : type === "K" ? 0.28 : 0.08;
      const wantsEarth2 = earth2Count < 38 && rng() < earthChance;
      if (wantsEarth2) {
        planetClasses.push("earth2");
        earth2Count++;
      }
      const others = ["barren", "greenhouse", "gas_giant"];
      while (planetClasses.length < numPlanets) {
        const pick = others[Math.floor(rng() * others.length)];
        if (!planetClasses.includes(pick)) {
          planetClasses.push(pick);
        } else {
          planetClasses.push("barren");
        }
      }
      const greek = GREEK[i % GREEK.length];
      const constellation = CONSTELLATIONS[(i * 3 + Math.floor(i / 18)) % CONSTELLATIONS.length];
      const suffix = i >= 36 ? ` ${Math.floor(i / 18)}` : "";
      const name = `${greek} ${constellation}${suffix}`;
      const catalogId = `HWO-${String(1e3 + i * 17).slice(0, 4)}`;
      stars.push(
        createSystem(
          i,
          name,
          catalogId,
          type,
          distanceLy,
          sectorAngle,
          luminosity,
          dustLevel,
          planetClasses
        )
      );
    }
    return stars;
  }

  // src/systems/mission.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestEarth2Count: 0,
    bestScore: 0,
    missionsCompleted: 0,
    unlockedConcepts: []
  };
  var EARTH2_GOAL = 25;
  var MISSION_DAYS_BUDGET = 1825;
  var MissionController = class extends import_index.default {
    screen = "title";
    stars = [];
    queueIds = [];
    selectedStarId = null;
    selectedPlanetId = null;
    currentSectorAngle = 24;
    score = 0;
    earth2Found = 0;
    planetsCharacterized = 0;
    missionDaysElapsed = 0;
    missionPhase = 1;
    victory = false;
    // Real-time / simulated animations
    time = 0;
    paused = false;
    isSlewing = false;
    slewProgress = 0;
    slewDuration = 1;
    coronagraphAnim = 0;
    // 0..1 visual blend
    isExposing = false;
    exposureProgress = 0;
    exposureDuration = 1.4;
    pendingExposureMode = "short";
    isScanning = false;
    scanProgress = 0;
    scanDuration = 1.25;
    // Educational & UI state
    tutorialStep = 1;
    // 1..5 active, 0 = completed/skipped
    activeConcept = null;
    conceptQueue = [];
    seenConcepts = /* @__PURE__ */ new Set();
    autoPopupsEnabled = true;
    filter = "all";
    sortBy = "recommended";
    toast = null;
    feedbackNote = null;
    saveData = structuredClone(DEFAULT_SAVE);
    audio;
    unsubscribeAutoSave = null;
    constructor(audio2) {
      super();
      this.audio = audio2;
      this.stars = generateStarCatalog();
    }
    async initStorage() {
      try {
        const raw = await loadState("solar_twin_save_v1", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            schemaVersion: 1,
            bestEarth2Count: Number.isFinite(raw.bestEarth2Count) ? Number(raw.bestEarth2Count) : 0,
            bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
            missionsCompleted: Number.isFinite(raw.missionsCompleted) ? Number(raw.missionsCompleted) : 0,
            unlockedConcepts: Array.isArray(raw.unlockedConcepts) ? raw.unlockedConcepts : []
          };
          for (const c of this.saveData.unlockedConcepts) {
            this.seenConcepts.add(c);
          }
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ solar_twin_save_v1: this.buildSaveData() }),
        { intervalMs: 12e3 }
      );
      this.emit("change");
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        bestEarth2Count: Math.max(this.saveData.bestEarth2Count, this.earth2Found),
        bestScore: Math.max(this.saveData.bestScore, this.score),
        missionsCompleted: this.saveData.missionsCompleted,
        unlockedConcepts: Array.from(this.seenConcepts)
      };
    }
    persistSave() {
      this.saveData = this.buildSaveData();
      void saveState("solar_twin_save_v1", this.saveData);
    }
    startNewMission(skipTut = false) {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("confirm", 0.7);
      this.stars = generateStarCatalog();
      this.queueIds = [];
      this.selectedStarId = null;
      this.selectedPlanetId = null;
      this.currentSectorAngle = 24;
      this.score = 0;
      this.earth2Found = 0;
      this.planetsCharacterized = 0;
      this.missionDaysElapsed = 0;
      this.missionPhase = 1;
      this.victory = false;
      this.isSlewing = false;
      this.slewProgress = 0;
      this.coronagraphAnim = 0;
      this.isExposing = false;
      this.exposureProgress = 0;
      this.isScanning = false;
      this.scanProgress = 0;
      this.tutorialStep = skipTut ? 0 : 1;
      this.activeConcept = null;
      this.conceptQueue = [];
      this.feedbackNote = null;
      this.filter = "all";
      this.sortBy = "recommended";
      this.screen = "playing";
      this.showToast(
        skipTut ? "Habitable Worlds Observatory online! Select a nearby star to begin." : "Welcome, Mission Architect! Follow Step 1 in the Target Queue on the left.",
        "info"
      );
      this.emit("change");
    }
    getSelectedStar() {
      if (!this.selectedStarId) return null;
      return this.stars.find((s) => s.id === this.selectedStarId) ?? null;
    }
    getSelectedPlanet() {
      const star = this.getSelectedStar();
      if (!star || !this.selectedPlanetId) return null;
      return star.planets.find((p) => p.id === this.selectedPlanetId) ?? null;
    }
    getStarsSurveyedCount() {
      return this.stars.filter(
        (s) => s.status === "imaged" || s.status === "characterized" || s.status === "earth2_found"
      ).length;
    }
    computeSlewDays(targetStar) {
      if (this.missionPhase === 1) return 1;
      const diff = Math.abs(targetStar.sectorAngle - this.currentSectorAngle);
      const arc = Math.min(diff, 360 - diff);
      return Math.max(1, Math.round(1 + arc / 180 * 9));
    }
    toggleQueueStar(starId) {
      const star = this.stars.find((s) => s.id === starId);
      if (!star) return;
      const idx = this.queueIds.indexOf(starId);
      if (idx >= 0) {
        this.queueIds.splice(idx, 1);
        if (star.status === "queued") star.status = "unscanned";
        this.audio.playSfx("select", 0.5);
      } else {
        if (this.queueIds.length >= 5) {
          this.showToast("Target queue holds up to 5 priority stars at once.", "warning");
          return;
        }
        this.queueIds.push(starId);
        if (star.status === "unscanned") star.status = "queued";
        this.audio.playSfx("select", 0.65);
      }
      this.emit("change");
    }
    selectStar(starId) {
      if (this.screen !== "playing") return;
      if (this.isExposing || this.isScanning) {
        this.showToast("Wait for the current observation to finish before slewing.", "warning");
        return;
      }
      const star = this.stars.find((s) => s.id === starId);
      if (!star) return;
      this.audio.unlockAndStartBgm();
      const qIdx = this.queueIds.indexOf(starId);
      if (qIdx >= 0) this.queueIds.splice(qIdx, 1);
      const alreadySelected = this.selectedStarId === starId;
      this.selectedStarId = starId;
      this.selectedPlanetId = star.planets.find((p) => p.discovered && p.classifiedAs === null)?.id ?? star.planets.find((p) => p.discovered)?.id ?? null;
      this.feedbackNote = null;
      if (!alreadySelected) {
        const slewDays = this.computeSlewDays(star);
        this.advanceMissionDays(slewDays);
        this.currentSectorAngle = star.sectorAngle;
        this.isSlewing = true;
        this.slewProgress = 0;
        this.slewDuration = this.missionPhase === 1 ? 0.65 : Math.min(1.3, 0.55 + slewDays * 0.07);
        this.coronagraphAnim = star.coronagraphDeployed ? 1 : 0;
        this.audio.playSfx("slew", 0.65);
      } else {
        this.audio.playSfx("select", 0.6);
      }
      if (star.type === "G") {
        this.triggerConcept("g_star");
      }
      if (this.missionPhase >= 3 && star.dustLevel >= 0.35) {
        this.triggerConcept("dust");
      }
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.emit("change");
    }
    selectNextQueuedStar() {
      if (this.queueIds.length > 0) {
        this.selectStar(this.queueIds[0]);
        return;
      }
      const next = this.stars.find((s) => s.status === "unscanned" && s.type !== "M") ?? this.stars.find((s) => s.status === "unscanned");
      if (next) {
        this.selectStar(next.id);
      }
    }
    deployCoronagraph() {
      const star = this.getSelectedStar();
      if (!star || this.isSlewing) return;
      if (star.coronagraphDeployed) return;
      this.audio.unlockAndStartBgm();
      star.coronagraphDeployed = true;
      this.audio.playSfx("coronagraph", 0.75);
      this.triggerConcept("coronagraph");
      this.triggerConcept("contrast");
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      this.showToast(
        `Coronagraph engaged on ${star.name}! 10-billion-to-1 starlight glare suppressed.`,
        "info"
      );
      this.emit("change");
    }
    startExposure(mode) {
      const star = this.getSelectedStar();
      if (!star || this.isSlewing || this.isExposing || this.isScanning) return;
      if (!star.coronagraphDeployed) {
        this.showToast("Deploy the Coronagraph Mask first to block blinding starlight!", "warning");
        this.audio.playSfx("error", 0.6);
        return;
      }
      this.audio.unlockAndStartBgm();
      this.pendingExposureMode = mode;
      this.isExposing = true;
      this.exposureProgress = 0;
      this.exposureDuration = mode === "short" ? 0.95 : mode === "deep" ? 1.45 : 1.9;
      this.audio.playSfx("select", 0.7);
      this.triggerConcept("snr");
      this.emit("change");
    }
    finishExposure() {
      const star = this.getSelectedStar();
      this.isExposing = false;
      this.exposureProgress = 0;
      if (!star) return;
      const daysCost = this.pendingExposureMode === "short" ? 10 : this.pendingExposureMode === "deep" ? 24 : 40;
      this.advanceMissionDays(daysCost);
      const baseGain = this.pendingExposureMode === "short" ? 38 : this.pendingExposureMode === "deep" ? 72 : 98;
      const dustPenalty = this.missionPhase >= 3 ? star.dustLevel * 0.42 : star.dustLevel * 0.15;
      const distPenalty = Math.max(0, (star.distanceLy - 20) * 4e-3);
      const effectiveGain = Math.round(baseGain * Math.max(0.45, 1 - dustPenalty - distPenalty));
      star.exposureSnr = Math.min(100, star.exposureSnr + effectiveGain);
      let newlyRevealed = 0;
      let hzFound = false;
      for (const p of star.planets) {
        if (!p.discovered && star.exposureSnr >= p.minSnrToReveal) {
          p.discovered = true;
          newlyRevealed++;
          if (p.inHabitableZone) hzFound = true;
        }
        if (p.spectraScanned) {
          p.spectraSnr = Math.max(p.spectraSnr, star.exposureSnr);
        }
      }
      if (star.status === "unscanned" || star.status === "queued") {
        star.status = "imaged";
      }
      if (!this.selectedPlanetId) {
        const firstDiscovered = star.planets.find((p) => p.discovered && !p.classifiedAs) ?? star.planets.find((p) => p.discovered);
        if (firstDiscovered) {
          this.selectedPlanetId = firstDiscovered.id;
        }
      }
      this.audio.playSfx("exposure_done", 0.75);
      if (newlyRevealed > 0) {
        this.showToast(
          `Exposure complete (SNR ${star.exposureSnr})! Revealed ${newlyRevealed} orbiting exoplanet${newlyRevealed > 1 ? "s" : ""}.`,
          "success"
        );
        if (hzFound) {
          this.triggerConcept("habitable_zone");
        }
        if (this.tutorialStep === 3) {
          this.tutorialStep = 4;
        }
      } else if (star.planets.some((p) => !p.discovered)) {
        this.showToast(
          `SNR reached ${star.exposureSnr}. Faint signal detected \u2014 run a Deep Exposure to resolve hidden planets!`,
          "info"
        );
      } else {
        this.showToast(
          `Exposure boosted SNR to ${star.exposureSnr} for clearer spectral readings!`,
          "info"
        );
        if (this.tutorialStep === 3 && star.planets.some((p) => p.discovered)) {
          this.tutorialStep = 4;
        }
      }
      this.emit("change");
    }
    selectPlanet(planetId) {
      const star = this.getSelectedStar();
      if (!star) return;
      const planet = star.planets.find((p) => p.id === planetId && p.discovered);
      if (!planet) return;
      this.selectedPlanetId = planet.id;
      this.feedbackNote = null;
      this.audio.playSfx("select", 0.65);
      this.emit("change");
    }
    runSpectralScan() {
      const star = this.getSelectedStar();
      const planet = this.getSelectedPlanet();
      if (!star || !planet || !planet.discovered || this.isScanning || this.isExposing) return;
      this.audio.unlockAndStartBgm();
      this.isScanning = true;
      this.scanProgress = 0;
      this.scanDuration = 1.05;
      this.feedbackNote = null;
      this.audio.playSfx("scan", 0.72);
      this.triggerConcept("spectra");
      this.emit("change");
    }
    finishSpectralScan() {
      const star = this.getSelectedStar();
      const planet = this.getSelectedPlanet();
      this.isScanning = false;
      this.scanProgress = 1;
      if (!star || !planet) return;
      this.advanceMissionDays(6);
      planet.spectraScanned = true;
      planet.spectraSnr = Math.max(planet.spectraSnr, star.exposureSnr);
      this.audio.playSfx("exposure_done", 0.6);
      if (this.tutorialStep === 4) {
        this.tutorialStep = 5;
      }
      this.showToast(
        `Spectrum captured for ${planet.name}! Review O\u2082, H\u2082O & CH\u2084 dips and classify this world.`,
        "info"
      );
      this.emit("change");
    }
    classifyPlanet(choice) {
      const star = this.getSelectedStar();
      const planet = this.getSelectedPlanet();
      if (!star || !planet || !planet.spectraScanned) {
        this.showToast("Run a Spectral Scan first to inspect the atmosphere!", "warning");
        return;
      }
      if (planet.classifiedAs !== null) return;
      if (choice === planet.trueClass) {
        planet.classifiedAs = choice;
        planet.classificationCorrect = true;
        this.planetsCharacterized++;
        if (choice === "earth2") {
          this.earth2Found++;
          this.score += 300;
          star.status = "earth2_found";
          this.audio.playSfx("discovery", 0.85);
          this.feedbackNote = {
            text: `EARTH 2.0 CANDIDATE CONFIRMED! ${planet.hintText}`,
            tone: "success"
          };
          this.showToast(
            `EARTH 2.0 DISCOVERED: ${planet.name}! (${this.earth2Found}/${EARTH2_GOAL} Goal)`,
            "discovery"
          );
        } else {
          this.score += 120;
          this.audio.playSfx("confirm", 0.75);
          this.feedbackNote = {
            text: `Accurate classification! ${planet.hintText}`,
            tone: "success"
          };
          this.showToast(`Cataloged ${planet.name} cleanly (+120 pts).`, "success");
        }
        if (star.status !== "earth2_found" && star.planets.every((p) => p.classifiedAs !== null)) {
          star.status = "characterized";
        }
        if (this.tutorialStep === 5) {
          this.tutorialStep = 0;
          this.showToast(
            "Tutorial complete! You are ready to lead the 25-World Flagship Survey!",
            "discovery"
          );
        }
        if (this.missionPhase === 1 && this.planetsCharacterized >= 2) {
          this.missionPhase = 2;
          this.triggerConcept("slew_time");
          this.showToast(
            "Phase 2 Unlocked: Telescope Slew Time now active \u2014 group nearby star sectors!",
            "info"
          );
        } else if (this.missionPhase === 2 && this.planetsCharacterized >= 5) {
          this.missionPhase = 3;
          this.triggerConcept("dust");
          this.showToast(
            "Phase 3 Unlocked: Exozodiacal Dust active \u2014 use Deep Exposures on dusty targets!",
            "info"
          );
        }
        this.persistSave();
        if (this.earth2Found >= EARTH2_GOAL) {
          this.victory = true;
          this.saveData.missionsCompleted++;
          this.persistSave();
          this.screen = "gameover";
        }
      } else {
        this.score = Math.max(0, this.score - 15);
        this.audio.playSfx("error", 0.7);
        this.feedbackNote = {
          text: `Not quite! Look closely: ${planet.isRocky ? "Rocky" : "Huge Gas"} (${planet.radiusEarth} R\u2295), ${planet.tempK} K, and check the O\u2082 / H\u2082O / CH\u2084 dips.`,
          tone: "warning"
        };
      }
      this.emit("change");
    }
    advanceMissionDays(days) {
      this.missionDaysElapsed += days;
      if (this.missionDaysElapsed >= MISSION_DAYS_BUDGET && this.screen === "playing") {
        this.missionDaysElapsed = MISSION_DAYS_BUDGET;
        this.victory = this.earth2Found >= EARTH2_GOAL;
        this.persistSave();
        this.screen = "gameover";
      }
    }
    triggerConcept(id, force = false) {
      if (!force && (this.seenConcepts.has(id) || !this.autoPopupsEnabled)) return;
      this.seenConcepts.add(id);
      if (this.activeConcept === null) {
        this.activeConcept = id;
        this.audio.playSfx("popup", 0.55);
      } else if (this.activeConcept !== id && !this.conceptQueue.includes(id)) {
        this.conceptQueue.push(id);
      }
      this.persistSave();
      this.emit("change");
    }
    dismissConcept() {
      if (this.conceptQueue.length > 0) {
        this.activeConcept = this.conceptQueue.shift() ?? null;
        this.audio.playSfx("select", 0.5);
      } else {
        this.activeConcept = null;
        this.audio.playSfx("select", 0.5);
      }
      this.emit("change");
    }
    skipTutorial() {
      this.tutorialStep = 0;
      this.audio.playSfx("select", 0.5);
      this.emit("change");
    }
    showToast(text, tone) {
      this.toast = {
        text,
        tone,
        expiresAt: this.time + 5
      };
    }
    getFilteredStars() {
      let list = this.stars.slice();
      if (this.filter === "G" || this.filter === "K" || this.filter === "M") {
        list = list.filter((s) => s.type === this.filter);
      } else if (this.filter === "queued") {
        list = list.filter((s) => this.queueIds.includes(s.id));
      } else if (this.filter === "earth2") {
        list = list.filter((s) => s.status === "earth2_found");
      }
      if (this.sortBy === "distance") {
        list.sort((a, b) => a.distanceLy - b.distanceLy);
      } else if (this.sortBy === "sector") {
        const arcDist = (ang) => {
          const d = Math.abs(ang - this.currentSectorAngle);
          return Math.min(d, 360 - d);
        };
        list.sort((a, b) => arcDist(a.sectorAngle) - arcDist(b.sectorAngle));
      } else {
        list.sort((a, b) => {
          const aDone = a.status === "characterized" || a.status === "earth2_found" ? 1 : 0;
          const bDone = b.status === "characterized" || b.status === "earth2_found" ? 1 : 0;
          if (aDone !== bDone) return aDone - bDone;
          const aIdx = Number(a.id.split("_")[1]);
          const bIdx = Number(b.id.split("_")[1]);
          return aIdx - bIdx;
        });
      }
      return list;
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.time += clampedDt;
      if (this.toast && this.time >= this.toast.expiresAt) {
        this.toast = null;
        this.emit("toastChange");
      }
      const star = this.getSelectedStar();
      const targetMask = star?.coronagraphDeployed ? 1 : 0;
      if (Math.abs(this.coronagraphAnim - targetMask) > 5e-3) {
        const rate = 2.6;
        if (this.coronagraphAnim < targetMask) {
          this.coronagraphAnim = Math.min(targetMask, this.coronagraphAnim + clampedDt * rate);
        } else {
          this.coronagraphAnim = Math.max(targetMask, this.coronagraphAnim - clampedDt * rate);
        }
      }
      if (this.isSlewing) {
        this.slewProgress += clampedDt / this.slewDuration;
        if (this.slewProgress >= 1) {
          this.isSlewing = false;
          this.slewProgress = 1;
          this.emit("change");
        }
      }
      if (this.isExposing) {
        this.exposureProgress += clampedDt / this.exposureDuration;
        if (this.exposureProgress >= 1) {
          this.finishExposure();
        }
      }
      if (this.isScanning) {
        this.scanProgress += clampedDt / this.scanDuration;
        if (this.scanProgress >= 1) {
          this.finishSpectralScan();
        }
      }
    }
    getSnapshot() {
      const star = this.getSelectedStar();
      return {
        screen: this.screen,
        score: this.score,
        earth2Found: this.earth2Found,
        earth2Goal: EARTH2_GOAL,
        starsSurveyed: this.getStarsSurveyedCount(),
        totalStars: this.stars.length,
        planetsCharacterized: this.planetsCharacterized,
        missionDaysElapsed: this.missionDaysElapsed,
        missionDaysBudget: MISSION_DAYS_BUDGET,
        missionPhase: this.missionPhase,
        selectedStarId: this.selectedStarId,
        selectedPlanetId: this.selectedPlanetId,
        tutorialStep: this.tutorialStep,
        isSlewing: this.isSlewing,
        isExposing: this.isExposing,
        isScanning: this.isScanning,
        coronagraphDeployed: Boolean(star?.coronagraphDeployed),
        activeConcept: this.activeConcept,
        victory: this.victory
      };
    }
    dispose() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
  };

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

  // src/systems/sound.ts
  var ObservatoryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "solar_twin_surveyor_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_observatory.mp3",
        select: "assets/audio/sfx_select.wav",
        slew: "assets/audio/sfx_slew.wav",
        coronagraph: "assets/audio/sfx_coronagraph.wav",
        exposure_done: "assets/audio/sfx_exposure_done.wav",
        scan: "assets/audio/sfx_scan.wav",
        discovery: "assets/audio/sfx_discovery.wav",
        confirm: "assets/audio/sfx_confirm.wav",
        error: "assets/audio/sfx_error.wav",
        popup: "assets/audio/sfx_popup.wav"
      });
    }
    unlockAndStartBgm() {
      void this.audio.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 900 });
        }
      });
    }
    playSfx(key, volume = 0.7) {
      this.audio.playSfx(key, { volume, jitter: 0.025 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/main.ts
  var audio = new ObservatoryAudio();
  var mission = new MissionController(audio);
  var assets = loadObservatoryAssets();
  var $ = (id) => document.getElementById(id);
  var coronagraphCanvas = $("coronagraph-canvas");
  var spectrumCanvas = $("spectrum-canvas");
  var hudEarth2 = $("hud-earth2");
  var hudStars = $("hud-stars");
  var hudClock = $("hud-clock");
  var hudScore = $("hud-score");
  var tutorialBar = $("tutorial-bar");
  var tutorialText = $("tutorial-text");
  var starListEl = $("star-list");
  var starCountLabel = $("star-count-label");
  var phaseChip = $("phase-chip");
  var targetReadout = $("target-readout");
  var opticsReadout = $("optics-readout");
  var toastBanner = $("toast-banner");
  var snrVal = $("snr-val");
  var snrBarFill = $("snr-bar-fill");
  var dustVal = $("dust-val");
  var btnCoronagraph = $("btn-coronagraph");
  var btnExpShort = $("btn-exp-short");
  var btnExpDeep = $("btn-exp-deep");
  var btnExpUltra = $("btn-exp-ultra");
  var btnScanSpectra = $("btn-scan-spectra");
  var btnMute = $("btn-mute");
  var planetHzChip = $("planet-hz-chip");
  var planetPills = $("planet-pills");
  var teleRadius = $("tele-radius");
  var teleTemp = $("tele-temp");
  var teleOrbit = $("tele-orbit");
  var teleRocky = $("tele-rocky");
  var gasO2 = $("gas-o2");
  var gasH2O = $("gas-h2o");
  var gasCH4 = $("gas-ch4");
  var classifyGrid = $("classify-grid");
  var feedbackBox = $("feedback-box");
  var titleModal = $("title-modal");
  var bestRecordNote = $("best-record-note");
  var conceptModal = $("concept-modal");
  var conceptBadge = $("concept-badge");
  var conceptTitle = $("concept-title");
  var conceptSummary = $("concept-summary");
  var conceptRealworld = $("concept-realworld");
  var glossaryModal = $("glossary-modal");
  var glossaryList = $("glossary-list");
  var gameoverModal = $("gameover-modal");
  var latestHitTargets = [];
  var activeMobilePanel = "center";
  function setMobilePanel(panel) {
    activeMobilePanel = panel;
    const panels = [
      ["left", "panel-left"],
      ["center", "panel-center"],
      ["right", "panel-right"]
    ];
    for (const [key, id] of panels) {
      $(id).classList.toggle("mobile-active", key === panel);
    }
    document.querySelectorAll(".mobile-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.panel === panel);
    });
  }
  function formatStatus(status) {
    switch (status) {
      case "unscanned":
        return "Unscanned";
      case "queued":
        return "Queued";
      case "imaged":
        return "Imaged";
      case "characterized":
        return "Cataloged";
      case "earth2_found":
        return "Earth 2.0";
      default:
        return status;
    }
  }
  function formatGasStrength(val, scanned) {
    if (!scanned) return "\u2014";
    if (val >= 0.55) return "STRONG";
    if (val >= 0.3) return "MODERATE";
    if (val >= 0.14) return "TRACE";
    return "NONE";
  }
  function renderGlossary() {
    glossaryList.innerHTML = "";
    for (const id of CONCEPT_ORDER) {
      const entry = CONCEPTS[id];
      const unlocked = mission.seenConcepts.has(id);
      const div = document.createElement("div");
      div.className = "glossary-item";
      div.innerHTML = `
      <h4>${entry.title} <span style="font-size:10px;color:${unlocked ? "#34d399" : "#94a3b8"};margin-left:6px;">${unlocked ? "\u25CF ENCOUNTERED" : "\u25CB FIELD REF"}</span></h4>
      <p>${entry.summary}</p>
      <p style="margin-top:4px;color:#93c5fd;"><strong>Real World:</strong> ${entry.realWorld}</p>
    `;
      glossaryList.appendChild(div);
    }
  }
  function renderStarList() {
    const stars = mission.getFilteredStars();
    starCountLabel.textContent = `${stars.length} Star${stars.length === 1 ? "" : "s"} Shown`;
    starListEl.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const star of stars) {
      const card = document.createElement("div");
      const isSelected = star.id === mission.selectedStarId;
      const isQueued = mission.queueIds.includes(star.id);
      const isTutTarget = mission.tutorialStep === 1 && star.id === "star_1";
      card.className = `star-card${isSelected ? " selected" : ""}${star.status === "earth2_found" ? " earth2" : ""}${isTutTarget ? " tutorial-pulse" : ""}`;
      card.dataset.starId = star.id;
      const slewDays = mission.computeSlewDays(star);
      const dustTag = mission.missionPhase >= 3 ? ` \xB7 Dust ${Math.round(star.dustLevel * 100)}%` : mission.missionPhase === 2 ? ` \xB7 Slew ${slewDays}d` : "";
      card.innerHTML = `
      <div class="star-card-top">
        <div class="star-name-wrap">
          <span class="star-badge ${star.type}">${star.type}</span>
          <span class="star-name">${star.name}</span>
        </div>
        <span class="star-status-tag status-${star.status}">${formatStatus(star.status)}</span>
      </div>
      <div class="star-meta">
        <span>${star.distanceLy} ly \xB7 Sec ${star.sectorAngle}\xB0${dustTag}</span>
        <button class="queue-mini-btn${isQueued ? " queued" : ""}" data-queue-id="${star.id}" type="button">
          ${isQueued ? "Queued \u2713" : "+ Queue"}
        </button>
      </div>
    `;
      frag.appendChild(card);
    }
    starListEl.appendChild(frag);
  }
  function updateUI() {
    const snap = mission.getSnapshot();
    const star = mission.getSelectedStar();
    const planet = mission.getSelectedPlanet();
    hudEarth2.textContent = `${snap.earth2Found} / ${snap.earth2Goal}`;
    hudStars.textContent = `${snap.starsSurveyed} / ${snap.totalStars}`;
    const yr = Math.floor(snap.missionDaysElapsed / 365) + 1;
    const day = snap.missionDaysElapsed % 365;
    hudClock.textContent = `Yr ${yr} \xB7 Day ${day}`;
    hudScore.textContent = String(snap.score);
    btnMute.textContent = audio.isMuted() ? "Sound: Off" : "Sound: On";
    const phaseNames = {
      1: "PHASE 1 \xB7 COMMISSIONING",
      2: "PHASE 2 \xB7 SLEW PLANNING",
      3: "PHASE 3 \xB7 DUSTY DEEP SURVEY"
    };
    phaseChip.textContent = phaseNames[snap.missionPhase] ?? "PHASE 1";
    if (snap.screen === "playing" && snap.tutorialStep > 0) {
      tutorialBar.classList.remove("hidden");
      const stepPrompts = {
        1: '<span class="tutorial-step-badge">STEP 1/5</span> Click <strong>Tau Ceti</strong> (a nearby Sun-like G-type star) in the Star Target Queue to point the telescope.',
        2: '<span class="tutorial-step-badge">STEP 2/5</span> Starlight is 10 billion times brighter than an Earth twin! Click <strong>Coronagraph</strong> below to block the glare.',
        3: '<span class="tutorial-step-badge">STEP 3/5</span> Now schedule a <strong>Deep Exp.</strong> (or Short Scan) to collect photons and reveal faint planets in the green Habitable Zone.',
        4: '<span class="tutorial-step-badge">STEP 4/5</span> Tap a revealed planet and click <strong>Run Spectral Scan</strong> on the right to search for Oxygen (O\u2082), Water (H\u2082O), and Methane (CH\u2084).',
        5: '<span class="tutorial-step-badge">STEP 5/5</span> Review the planet\u2019s size, temperature, and spectral dips, then click <strong>Earth 2.0 Candidate</strong> (or the matching class) to catalog it!'
      };
      tutorialText.innerHTML = stepPrompts[snap.tutorialStep] ?? "";
    } else {
      tutorialBar.classList.add("hidden");
    }
    if (star) {
      targetReadout.innerHTML = `<strong>${star.name}</strong> (${star.type}-Star \xB7 ${star.distanceLy} ly \xB7 ${star.catalogId})`;
      opticsReadout.innerHTML = star.coronagraphDeployed ? `<strong>CORONAGRAPH:</strong> <span style="color:#34d399;">ACTIVE (10\u207B\xB9\u2070)</span>` : `<strong>GLARE:</strong> <span style="color:#fbbf24;">UNMASKED</span>`;
      snrVal.textContent = `${star.exposureSnr} / 100`;
      snrBarFill.style.width = `${star.exposureSnr}%`;
      const dustPct = Math.round(star.dustLevel * 100);
      dustVal.textContent = dustPct < 20 ? "Dust: Clear" : dustPct < 48 ? `Dust: Mod (${dustPct}%)` : `Dust: Heavy (${dustPct}%)`;
    } else {
      targetReadout.innerHTML = "<strong>TARGET:</strong> Select a star from the Target Queue";
      opticsReadout.innerHTML = "<strong>CONTRAST:</strong> 10\u207B\xB9\u2070 Standby";
      snrVal.textContent = "0 / 100";
      snrBarFill.style.width = "0%";
      dustVal.textContent = "Dust: \u2014";
    }
    const canOperate = Boolean(star) && !snap.isSlewing && !snap.isExposing && !snap.isScanning;
    btnCoronagraph.disabled = !canOperate || Boolean(star?.coronagraphDeployed);
    btnCoronagraph.classList.toggle("active-state", Boolean(star?.coronagraphDeployed));
    btnCoronagraph.classList.toggle("tutorial-pulse", snap.tutorialStep === 2);
    const canExpose = canOperate && Boolean(star?.coronagraphDeployed);
    btnExpShort.disabled = !canExpose;
    btnExpDeep.disabled = !canExpose;
    btnExpUltra.disabled = !canExpose;
    btnExpDeep.classList.toggle("tutorial-pulse", snap.tutorialStep === 3);
    if (star && star.planets.some((p) => p.discovered)) {
      planetPills.innerHTML = "";
      for (const p of star.planets) {
        if (!p.discovered) continue;
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `planet-pill${p.id === snap.selectedPlanetId ? " selected" : ""}${p.classifiedAs === "earth2" ? " earth2" : ""}`;
        pill.dataset.planetId = p.id;
        const suffix = p.classifiedAs === "earth2" ? " \u2605" : p.classifiedAs ? " \u2713" : "";
        pill.textContent = `${p.name}${suffix}`;
        planetPills.appendChild(pill);
      }
    } else {
      planetPills.innerHTML = '<span style="font-size:12px;color:var(--text-muted);">Deploy coronagraph &amp; run an exposure to reveal planets.</span>';
    }
    if (planet) {
      planetHzChip.textContent = planet.inHabitableZone ? "IN HABITABLE ZONE" : "OUTSIDE HZ";
      planetHzChip.style.color = planet.inHabitableZone ? "#6ee7b7" : "#cbd5e1";
      btnScanSpectra.disabled = snap.isScanning || snap.isExposing || snap.isSlewing;
      btnScanSpectra.classList.toggle(
        "tutorial-pulse",
        snap.tutorialStep === 4 && !planet.spectraScanned
      );
      if (planet.spectraScanned) {
        teleRadius.textContent = `${planet.radiusEarth} R\u2295`;
        teleTemp.textContent = `${planet.tempK} K (${planet.tempK - 273}\xB0C)`;
        teleOrbit.textContent = `${planet.orbitAU} AU`;
        teleRocky.textContent = planet.isRocky ? "Rocky Surface" : "Gas Envelope";
        gasO2.textContent = formatGasStrength(planet.o2Depth, true);
        gasH2O.textContent = formatGasStrength(planet.h2oDepth, true);
        gasCH4.textContent = formatGasStrength(planet.ch4Depth, true);
      } else {
        teleRadius.textContent = planet.isRocky ? "~1 R\u2295 (Scan)" : ">4 R\u2295 (Scan)";
        teleTemp.textContent = "Scan Needed";
        teleOrbit.textContent = `${planet.orbitAU} AU`;
        teleRocky.textContent = "Pending Scan";
        gasO2.textContent = "\u2014";
        gasH2O.textContent = "\u2014";
        gasCH4.textContent = "\u2014";
      }
      const canClassify = planet.spectraScanned && planet.classifiedAs === null && !snap.isScanning;
      classifyGrid.querySelectorAll(".classify-btn").forEach((btn) => {
        btn.disabled = !canClassify;
        const isTutEarth = snap.tutorialStep === 5 && btn.dataset.class === planet.trueClass;
        btn.classList.toggle("tutorial-pulse", isTutEarth);
      });
    } else {
      planetHzChip.textContent = "NO PLANET";
      planetHzChip.style.color = "#94a3b8";
      btnScanSpectra.disabled = true;
      btnScanSpectra.classList.remove("tutorial-pulse");
      teleRadius.textContent = "\u2014";
      teleTemp.textContent = "\u2014";
      teleOrbit.textContent = "\u2014";
      teleRocky.textContent = "\u2014";
      gasO2.textContent = "\u2014";
      gasH2O.textContent = "\u2014";
      gasCH4.textContent = "\u2014";
      classifyGrid.querySelectorAll(".classify-btn").forEach((btn) => {
        btn.disabled = true;
        btn.classList.remove("tutorial-pulse");
      });
    }
    if (mission.feedbackNote) {
      feedbackBox.style.display = "block";
      feedbackBox.className = `feedback-box ${mission.feedbackNote.tone}`;
      feedbackBox.textContent = mission.feedbackNote.text;
    } else {
      feedbackBox.style.display = "none";
    }
    if (mission.toast) {
      toastBanner.textContent = mission.toast.text;
      toastBanner.className = `toast-banner ${mission.toast.tone}`;
    } else {
      toastBanner.className = "toast-banner hidden";
    }
    $("app").classList.toggle("title-active", snap.screen === "title");
    titleModal.classList.toggle("hidden", snap.screen !== "title");
    if (snap.screen === "title") {
      bestRecordNote.textContent = mission.saveData.bestEarth2Count > 0 ? `Personal Record: ${mission.saveData.bestEarth2Count} Earth 2.0 Candidates \xB7 Best Score ${mission.saveData.bestScore}` : "Flagship Mission Budget: 5 Years (1,825 Days) \xB7 100 Nearby Star Targets";
    }
    if (snap.activeConcept && snap.screen === "playing") {
      const c = CONCEPTS[snap.activeConcept];
      conceptBadge.textContent = c.badge;
      conceptTitle.textContent = c.title;
      conceptSummary.textContent = c.summary;
      conceptRealworld.textContent = c.realWorld;
      conceptModal.classList.remove("hidden");
    } else {
      conceptModal.classList.add("hidden");
    }
    gameoverModal.classList.toggle("hidden", snap.screen !== "gameover");
    if (snap.screen === "gameover") {
      $("gameover-kicker").textContent = snap.victory ? "FLAGSHIP GOAL ACHIEVED" : "5-YEAR MISSION BUDGET COMPLETE";
      $("gameover-title").textContent = snap.victory ? "25 Earth 2.0 Candidates Found!" : "Observatory Survey Complete";
      $("gameover-summary").textContent = snap.victory ? `Extraordinary work, Mission Architect! You led the 6-meter Habitable Worlds Observatory to discover all 25 temperate rocky worlds in ${snap.missionDaysElapsed} mission days.` : `Your 5-year flagship survey cataloged ${snap.planetsCharacterized} worlds and discovered ${snap.earth2Found} Earth 2.0 candidates across ${snap.starsSurveyed} nearby stars!`;
      $("end-earth2").textContent = `${snap.earth2Found} / ${snap.earth2Goal}`;
      $("end-stars").textContent = `${snap.starsSurveyed} / ${snap.totalStars}`;
      $("end-time").textContent = `${snap.missionDaysElapsed} Days`;
      $("end-score").textContent = String(snap.score);
    }
    renderStarList();
  }
  $("btn-start-guided").addEventListener("click", () => {
    mission.startNewMission(false);
    if (window.innerWidth <= 720) setMobilePanel("left");
  });
  $("btn-start-free").addEventListener("click", () => {
    mission.startNewMission(true);
  });
  $("btn-restart").addEventListener("click", () => {
    mission.startNewMission(true);
  });
  $("btn-skip-tutorial").addEventListener("click", () => {
    mission.skipTutorial();
  });
  $("btn-concept-ok").addEventListener("click", () => {
    mission.dismissConcept();
  });
  $("btn-glossary").addEventListener("click", () => {
    renderGlossary();
    glossaryModal.classList.remove("hidden");
    audio.playSfx("select", 0.55);
  });
  $("btn-glossary-close").addEventListener("click", () => {
    glossaryModal.classList.add("hidden");
    audio.playSfx("select", 0.5);
  });
  btnMute.addEventListener("click", () => {
    audio.toggleMute();
    updateUI();
  });
  $("btn-next-queue").addEventListener("click", () => {
    mission.selectNextQueuedStar();
    if (window.innerWidth <= 720) setMobilePanel("center");
  });
  $("filter-row").addEventListener("click", (e) => {
    const btn = e.target.closest(".chip-btn");
    if (!btn || !btn.dataset.filter) return;
    mission.filter = btn.dataset.filter;
    $("filter-row").querySelectorAll(".chip-btn").forEach((b) => b.classList.toggle("active", b === btn));
    audio.playSfx("select", 0.45);
    renderStarList();
  });
  $("sort-select").addEventListener("change", (e) => {
    mission.sortBy = e.target.value;
    audio.playSfx("select", 0.45);
    renderStarList();
  });
  starListEl.addEventListener("click", (e) => {
    const target = e.target;
    const queueBtn = target.closest("[data-queue-id]");
    if (queueBtn && queueBtn.dataset.queueId) {
      e.stopPropagation();
      mission.toggleQueueStar(queueBtn.dataset.queueId);
      return;
    }
    const card = target.closest("[data-star-id]");
    if (card && card.dataset.starId) {
      mission.selectStar(card.dataset.starId);
      if (window.innerWidth <= 720) setMobilePanel("center");
    }
  });
  btnCoronagraph.addEventListener("click", () => mission.deployCoronagraph());
  btnExpShort.addEventListener("click", () => mission.startExposure("short"));
  btnExpDeep.addEventListener("click", () => mission.startExposure("deep"));
  btnExpUltra.addEventListener("click", () => mission.startExposure("ultradeep"));
  btnScanSpectra.addEventListener("click", () => mission.runSpectralScan());
  planetPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-planet-id]");
    if (btn && btn.dataset.planetId) {
      mission.selectPlanet(btn.dataset.planetId);
    }
  });
  classifyGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-class]");
    if (btn && btn.dataset.class && !btn.disabled) {
      mission.classifyPlanet(btn.dataset.class);
    }
  });
  document.querySelectorAll(".mobile-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.panel;
      if (p) setMobilePanel(p);
    });
  });
  coronagraphCanvas.addEventListener("pointerdown", (e) => {
    audio.unlockAndStartBgm();
    const rect = coronagraphCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    for (const hit of latestHitTargets) {
      const dx = x - hit.x;
      const dy = y - hit.y;
      if (dx * dx + dy * dy <= hit.radius * hit.radius) {
        mission.selectPlanet(hit.planetId);
        if (window.innerWidth <= 720) setMobilePanel("right");
        break;
      }
    }
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!glossaryModal.classList.contains("hidden")) {
        glossaryModal.classList.add("hidden");
      } else if (!conceptModal.classList.contains("hidden")) {
        mission.dismissConcept();
      }
    }
  });
  mission.on("change", updateUI);
  mission.on("toastChange", () => {
    if (!mission.toast) {
      toastBanner.className = "toast-banner hidden";
    }
  });
  var lastFrameTime = performance.now();
  function renderFrame() {
    const snap = mission.getSnapshot();
    latestHitTargets = renderCoronagraphView(coronagraphCanvas, assets, {
      star: mission.getSelectedStar(),
      selectedPlanetId: snap.selectedPlanetId,
      time: mission.time,
      isSlewing: snap.isSlewing,
      slewProgress: mission.slewProgress,
      coronagraphAnim: mission.coronagraphAnim,
      isExposing: snap.isExposing,
      exposureProgress: mission.exposureProgress,
      missionPhase: snap.missionPhase,
      titleMode: snap.screen === "title"
    });
    renderSpectrumChart(spectrumCanvas, {
      planet: mission.getSelectedPlanet(),
      scanProgress: mission.scanProgress,
      isScanning: snap.isScanning,
      time: mission.time
    });
  }
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1e3));
    lastFrameTime = now;
    mission.step(dt);
    renderFrame();
    requestAnimationFrame(tick);
  }
  window.game = {
    get state() {
      return mission.getSnapshot();
    },
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / 0.016));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        mission.step(dt);
      }
      updateUI();
      renderFrame();
    },
    pause() {
      mission.paused = true;
    },
    resume() {
      mission.paused = false;
    },
    startMission() {
      mission.startNewMission(false);
    },
    selectStar(starId) {
      mission.selectStar(starId);
    },
    deployCoronagraph() {
      mission.deployCoronagraph();
    },
    startExposure(mode) {
      mission.startExposure(mode);
    },
    selectPlanet(planetId) {
      mission.selectPlanet(planetId);
    },
    runSpectralScan() {
      mission.runSpectralScan();
    },
    classifyPlanet(choice) {
      mission.classifyPlanet(choice);
    },
    dismissConcept() {
      mission.dismissConcept();
    },
    skipTutorial() {
      mission.skipTutorial();
    }
  };
  async function boot() {
    await Promise.allSettled([
      document.fonts?.ready ?? Promise.resolve(),
      audio.preload(),
      mission.initStorage()
    ]);
    updateUI();
    renderFrame();
    lastFrameTime = performance.now();
    requestAnimationFrame(tick);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uL3NyYy9kYXRhL2NvbmNlcHRzLnRzIiwgIi4uL3NyYy9yZW5kZXIvY29yb25hZ3JhcGhWaWV3LnRzIiwgIi4uL3NyYy9yZW5kZXIvc3BlY3RydW1DaGFydC50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2RhdGEvc3RhcnMudHMiLCAiLi4vc3JjL3N5c3RlbXMvbWlzc2lvbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3NvdW5kLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdEVudHJ5LCBDb25jZXB0SWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdEVudHJ5PiA9IHtcbiAgZ19zdGFyOiB7XG4gICAgaWQ6ICdnX3N0YXInLFxuICAgIHRpdGxlOiAnRy1UeXBlIFN0YXIgKFNvbGFyIFR3aW4pJyxcbiAgICBiYWRnZTogJ1NUQVIgQ0xBU1NJRklDQVRJT04nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBHLXR5cGUgc3RhciBpcyBhIHdhcm0sIHN0ZWFkeSB5ZWxsb3ctd2hpdGUgc3RhciBqdXN0IGxpa2Ugb3VyIG93biBTdW4uIEJlY2F1c2UgRy1zdGFycyBzaGluZSBzdGVhZGlseSBmb3IgYmlsbGlvbnMgb2YgeWVhcnMgd2l0aG91dCB2aW9sZW50IGZsYXJlcywgdGhleSBhcmUgdG9wIHByaW9yaXR5IHRhcmdldHMgd2hlbiBodW50aW5nIGZvciBFYXJ0aCAyLjAuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQXN0cm9ub21lcnMgdXNlIHNwZWN0cmFsIGxldHRlcnMgKE8sIEIsIEEsIEYsIEcsIEssIE0pIGZyb20gaG90dGVzdCB0byBjb29sZXN0LiBPdXIgU3VuIGlzIGEgRzJWIHN0YXIsIHdoaWxlIHNsaWdodGx5IGNvb2xlciBLLXR5cGUgb3JhbmdlIGR3YXJmcyBhcmUgYWxzbyBwcm9taXNpbmcgaG9zdHMgZm9yIHRlbXBlcmF0ZSB3b3JsZHMuJyxcbiAgfSxcbiAgY29yb25hZ3JhcGg6IHtcbiAgICBpZDogJ2Nvcm9uYWdyYXBoJyxcbiAgICB0aXRsZTogJ0ludGVybmFsIENvcm9uYWdyYXBoIE1hc2snLFxuICAgIGJhZGdlOiAnT1BUSUNBTCBJTlNUUlVNRU5UJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgY29yb25hZ3JhcGggaXMgYSBwcmVjaXNpb24gbWFzayBwbGFjZWQgaW5zaWRlIHRoZSB0ZWxlc2NvcGUgdGhhdCBibG9ja3Mgb3V0IGEgc3Rhclx1MjAxOXMgYmxpbmRpbmcgY2VudHJhbCBnbGFyZSBcdTIwMTQganVzdCBsaWtlIGhvbGRpbmcgdXAgeW91ciB0aHVtYiB0byBibG9jayB0aGUgU3VuIHNvIHlvdSBjYW4gc3BvdCBhIGRpc3RhbnQgYWlycGxhbmUuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnVGhlIHBsYW5uZWQgNi1tZXRlciBIYWJpdGFibGUgV29ybGRzIE9ic2VydmF0b3J5IHdpbGwgdXNlIGRlZm9ybWFibGUgbWlycm9ycyBjb250cm9sbGVkIHRvIHBpY29tZXRlciBwcmVjaXNpb24gKHNtYWxsZXIgdGhhbiBhIHNpbmdsZSBhdG9tISkgdG8gY2FuY2VsIHN0cmF5IHN0YXJsaWdodC4nLFxuICB9LFxuICBjb250cmFzdDoge1xuICAgIGlkOiAnY29udHJhc3QnLFxuICAgIHRpdGxlOiAnMTAtQmlsbGlvbi10by0xIENvbnRyYXN0JyxcbiAgICBiYWRnZTogJ0RFRVAtU1BBQ0UgQ0hBTExFTkdFJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0FuIEVhcnRoLWxpa2UgcGxhbmV0IGlzIDEwIGJpbGxpb24gdGltZXMgZGltbWVyIHRoYW4gaXRzIFN1bi1saWtlIGhvc3Qgc3RhciEgU2VlaW5nIGl0IGZyb20gbGlnaHQteWVhcnMgYXdheSBpcyBsaWtlIHRyeWluZyB0byBzcG90IGEgdGlueSBmaXJlZmx5IGhvdmVyaW5nIHJpZ2h0IG5leHQgdG8gYSBnaWFudCBzdGFkaXVtIHNlYXJjaGxpZ2h0IHRob3VzYW5kcyBvZiBtaWxlcyBhd2F5LicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1dpdGhvdXQgYmxvY2tpbmcgOTkuOTk5OTk5OTklIG9mIHRoZSBzdGFyXHUyMDE5cyBsaWdodCwgYW4gb3JiaXRpbmcgRWFydGggdHdpbiBpcyBjb21wbGV0ZWx5IGRyb3duZWQgb3V0IGluIHRoZSB0ZWxlc2NvcGVcdTIwMTlzIGNhbWVyYS4nLFxuICB9LFxuICBoYWJpdGFibGVfem9uZToge1xuICAgIGlkOiAnaGFiaXRhYmxlX3pvbmUnLFxuICAgIHRpdGxlOiAnVGhlIEhhYml0YWJsZSBab25lJyxcbiAgICBiYWRnZTogJ09SQklUQUwgU0NJRU5DRScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdTaG93biBhcyB0aGUgc29mdCBncmVlbiByaW5nIGFyb3VuZCB0aGUgc3RhciwgdGhlIEhhYml0YWJsZSBab25lIChvciBcIkdvbGRpbG9ja3MgWm9uZVwiKSBpcyB0aGUgb3JiaXRhbCByZWdpb24gd2hlcmUgYSByb2NreSBwbGFuZXQgZ2V0cyBqdXN0IGVub3VnaCBzdGFybGlnaHQgZm9yIGxpcXVpZCB3YXRlciB0byBleGlzdCBvbiBpdHMgc3VyZmFjZSBcdTIwMTQgbm90IHRvbyBob3QsIG5vdCB0b28gY29sZC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdCZWluZyBpbnNpZGUgdGhlIEhhYml0YWJsZSBab25lIGRvZXMgbm90IGF1dG9tYXRpY2FsbHkgbWVhbiBhIHBsYW5ldCBoYXMgbGlmZSEgVmVudXMgYW5kIE1hcnMgc2l0IG5lYXIgb3VyIFN1blx1MjAxOXMgZWRnZXMsIHNvIHdlIG11c3QgY2hlY2sgZWFjaCBwbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUgd2l0aCBzcGVjdHJvc2NvcHkuJyxcbiAgfSxcbiAgc25yOiB7XG4gICAgaWQ6ICdzbnInLFxuICAgIHRpdGxlOiAnU2lnbmFsLXRvLU5vaXNlIFJhdGlvIChTTlIpJyxcbiAgICBiYWRnZTogJ0VYUE9TVVJFIFBMQU5OSU5HJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0ZhaW50IHBsYW5ldHMgc2VuZCBvbmx5IGEgdHJpY2tsZSBvZiBwaG90b25zIHRvIG91ciA2LW1ldGVyIG1pcnJvci4gSG9sZGluZyB0aGUgY2FtZXJhIHNodXR0ZXIgb3BlbiBsb25nZXIgKERlZXAgRXhwb3N1cmUpIGNvbGxlY3RzIG1vcmUgcGxhbmV0IGxpZ2h0IChcInNpZ25hbFwiKSBzbyBpdCBzdGFuZHMgb3V0IGNsZWFubHkgYWJvdmUgcmFuZG9tIGJhY2tncm91bmQgXCJub2lzZVwiLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1RlbGVzY29wZSB0aW1lIGlzIHByZWNpb3VzISBNaXNzaW9uIGFyY2hpdGVjdHMgYmFsYW5jZSBxdWljayBTaG9ydCBTY2FucyBmb3IgYnJpZ2h0IG5lYXJieSBzdGFycyBhZ2FpbnN0IERlZXAgRXhwb3N1cmVzIGZvciBmYWludGVyIG9yIGR1c3RpZXIgc3RhciBzeXN0ZW1zLicsXG4gIH0sXG4gIHNwZWN0cmE6IHtcbiAgICBpZDogJ3NwZWN0cmEnLFxuICAgIHRpdGxlOiAnQmlvc2lnbmF0dXJlIFNwZWN0cmEnLFxuICAgIGJhZGdlOiAnQVRNT1NQSEVSSUMgQU5BTFlTSVMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2hlbiBzdGFybGlnaHQgcmVmbGVjdHMgb2ZmIGEgcGxhbmV0XHUyMDE5cyBhdG1vc3BoZXJlLCBkaWZmZXJlbnQgZ2FzZXMgYWJzb3JiIHNwZWNpZmljIHdhdmVsZW5ndGhzIG9mIGxpZ2h0LCBsZWF2aW5nIGRhcmsgZGlwcyBpbiB0aGUgc3BlY3RydW0uIEZpbmRpbmcgT3h5Z2VuIChPXHUyMDgyKSwgV2F0ZXIgdmFwb3IgKEhcdTIwODJPKSwgYW5kIE1ldGhhbmUgKENIXHUyMDg0KSB0b2dldGhlciBpcyBhIHN0cm9uZyBjbHVlIGZvciBhIGxpdmluZywgdGVtcGVyYXRlIEVhcnRoIDIuMCEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdPeHlnZW4gYW5kIG1ldGhhbmUgbm9ybWFsbHkgZGVzdHJveSBlYWNoIG90aGVyIG92ZXIgdGltZSwgc28gc2VlaW5nIGJvdGggaW4gYW4gZXhvcGxhbmV0XHUyMDE5cyBzcGVjdHJ1bSBzdWdnZXN0cyBhY3RpdmUgYmlvbG9naWNhbCBvciBnZW9sb2dpY2FsIHByb2Nlc3NlcyBjb25zdGFudGx5IHJlcGxlbmlzaGluZyB0aGVtLicsXG4gIH0sXG4gIHNsZXdfdGltZToge1xuICAgIGlkOiAnc2xld190aW1lJyxcbiAgICB0aXRsZTogJ1RlbGVzY29wZSBTbGV3IFRpbWUnLFxuICAgIGJhZGdlOiAnTUlTU0lPTiBPUEVSQVRJT05TJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgNi1tZXRlciBzcGFjZSB0ZWxlc2NvcGUgY2Fubm90IHNuYXAgaW5zdGFudGx5IGFjcm9zcyB0aGUgc2t5LiBUdXJuaW5nIGl0cyBnaWFudCBzdW5zaGllbGQgYW5kIHN0YWJpbGl6aW5nIGl0cyBtaXJyb3JzIHRvIHBvaW50IGF0IGEgbmV3IHN0YXIgc2VjdG9yIHVzZXMgbWlzc2lvbiBkYXlzIFx1MjAxNCBzbyBncm91cGluZyBuZWFyYnkgc2t5IHNlY3RvcnMgaW4geW91ciBxdWV1ZSBzYXZlcyB2YWx1YWJsZSB0aW1lIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1JlYWwgc3BhY2Ugb2JzZXJ2YXRvcmllcyBhdCB0aGUgU3VuLUVhcnRoIEwyIHBvaW50IG11c3QgYWx3YXlzIGtlZXAgdGhlaXIgc3Vuc2hpZWxkIGZhY2luZyB0aGUgU3VuIHdoaWxlIHBsYW5uaW5nIGVmZmljaWVudCBtdWx0aS15ZWFyIG9ic2VydmluZyBzY2hlZHVsZXMuJyxcbiAgfSxcbiAgZHVzdDoge1xuICAgIGlkOiAnZHVzdCcsXG4gICAgdGl0bGU6ICdFeG96b2RpYWNhbCBEdXN0JyxcbiAgICBiYWRnZTogJ09CU0VSVklORyBDT05TVFJBSU5UJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ01hbnkgc3RhciBzeXN0ZW1zIGhhdmUgZmFpbnQgYmVsdHMgb2YgYXN0ZXJvaWQgYW5kIGNvbWV0IGR1c3Qgb3JiaXRpbmcgaW4gdGhlaXIgSGFiaXRhYmxlIFpvbmUuIFRoaXMgd2FybSBkdXN0IGdsb3dzIGluIHN0YXJsaWdodCBhbmQgYWRkcyBub2lzZSB0byBvdXIgaW1hZ2VzLCByZXF1aXJpbmcgYSBEZWVwIG9yIFVsdHJhLURlZXAgRXhwb3N1cmUgdG8gY2xlYXJseSBtZWFzdXJlIHBsYW5ldCBzcGVjdHJhLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ01lYXN1cmluZyBleG96b2RpYWNhbCBkdXN0IGFyb3VuZCBuZWFyYnkgU3VuLWxpa2Ugc3RhcnMgaXMgb25lIG9mIHRoZSBiaWdnZXN0IGZhY3RvcnMgZGV0ZXJtaW5pbmcgaG93IGxvbmcgdGhlIEhhYml0YWJsZSBXb3JsZHMgT2JzZXJ2YXRvcnkgbXVzdCBzdGFyZSBhdCBlYWNoIHRhcmdldC4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfT1JERVI6IENvbmNlcHRJZFtdID0gW1xuICAnZ19zdGFyJyxcbiAgJ2Nvcm9uYWdyYXBoJyxcbiAgJ2NvbnRyYXN0JyxcbiAgJ2hhYml0YWJsZV96b25lJyxcbiAgJ3NucicsXG4gICdzcGVjdHJhJyxcbiAgJ3NsZXdfdGltZScsXG4gICdkdXN0Jyxcbl07XG4iLCAiaW1wb3J0IHsgUGxhbmV0Q2xhc3MsIFBsYW5ldERhdGEsIFN0YXJTeXN0ZW0sIFN0YXJUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE9ic2VydmF0b3J5QXNzZXRzIHtcbiAgYmFja2Ryb3A6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHRlbGVzY29wZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcGxhbmV0czogUmVjb3JkPFBsYW5ldENsYXNzLCBIVE1MSW1hZ2VFbGVtZW50Pjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb3JvbmFncmFwaFJlbmRlcklucHV0IHtcbiAgc3RhcjogU3RhclN5c3RlbSB8IG51bGw7XG4gIHNlbGVjdGVkUGxhbmV0SWQ6IHN0cmluZyB8IG51bGw7XG4gIHRpbWU6IG51bWJlcjtcbiAgaXNTbGV3aW5nOiBib29sZWFuO1xuICBzbGV3UHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMVxuICBjb3JvbmFncmFwaEFuaW06IG51bWJlcjsgLy8gMCAob3BlbikgLi4gMSAoZGVwbG95ZWQpXG4gIGlzRXhwb3Npbmc6IGJvb2xlYW47XG4gIGV4cG9zdXJlUHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMVxuICBtaXNzaW9uUGhhc2U6IG51bWJlcjtcbiAgdGl0bGVNb2RlOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFBsYW5ldEhpdFRhcmdldCB7XG4gIHBsYW5ldElkOiBzdHJpbmc7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuY29uc3QgU1RBUl9DT0xPUlM6IFJlY29yZDxTdGFyVHlwZSwgeyBjb3JlOiBzdHJpbmc7IGdsb3c6IHN0cmluZzsgaGV4OiBzdHJpbmcgfT4gPSB7XG4gIEc6IHsgY29yZTogJyNmZmZiZWInLCBnbG93OiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuODUpJywgaGV4OiAnI2ZiYmYyNCcgfSxcbiAgSzogeyBjb3JlOiAnI2ZmZjdlZCcsIGdsb3c6ICdyZ2JhKDI1MSwgMTQ2LCA2MCwgMC44NSknLCBoZXg6ICcjZmI5MjNjJyB9LFxuICBNOiB7IGNvcmU6ICcjZmVmMmYyJywgZ2xvdzogJ3JnYmEoMjQ4LCAxMTMsIDExMywgMC44NSknLCBoZXg6ICcjZjg3MTcxJyB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGxvYWRPYnNlcnZhdG9yeUFzc2V0cygpOiBPYnNlcnZhdG9yeUFzc2V0cyB7XG4gIGNvbnN0IGxvYWRJbWcgPSAoc3JjOiBzdHJpbmcpOiBIVE1MSW1hZ2VFbGVtZW50ID0+IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICAgIHJldHVybiBpbWc7XG4gIH07XG4gIHJldHVybiB7XG4gICAgYmFja2Ryb3A6IGxvYWRJbWcoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZWVwX3NwYWNlX2JsdWVwcmludC5wbmcnKSxcbiAgICB0ZWxlc2NvcGU6IGxvYWRJbWcoJ2Fzc2V0cy9zcHJpdGVzL2h3b190ZWxlc2NvcGUucG5nJyksXG4gICAgcGxhbmV0czoge1xuICAgICAgZWFydGgyOiBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9wbGFuZXRfZWFydGgyLnBuZycpLFxuICAgICAgYmFycmVuOiBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9wbGFuZXRfYmFycmVuLnBuZycpLFxuICAgICAgZ3JlZW5ob3VzZTogbG9hZEltZygnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X2dyZWVuaG91c2UucG5nJyksXG4gICAgICBnYXNfZ2lhbnQ6IGxvYWRJbWcoJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9nYXNnaWFudC5wbmcnKSxcbiAgICB9LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyQ29yb25hZ3JhcGhWaWV3KFxuICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICBhc3NldHM6IE9ic2VydmF0b3J5QXNzZXRzLFxuICBpbnB1dDogQ29yb25hZ3JhcGhSZW5kZXJJbnB1dFxuKTogUGxhbmV0SGl0VGFyZ2V0W10ge1xuICBjb25zdCBoaXRUYXJnZXRzOiBQbGFuZXRIaXRUYXJnZXRbXSA9IFtdO1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBpZiAocmVjdC53aWR0aCA8IDEwIHx8IHJlY3QuaGVpZ2h0IDwgMTApIHJldHVybiBoaXRUYXJnZXRzO1xuXG4gIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICBjb25zdCB3ID0gTWF0aC5yb3VuZChyZWN0LndpZHRoICogZHByKTtcbiAgY29uc3QgaCA9IE1hdGgucm91bmQocmVjdC5oZWlnaHQgKiBkcHIpO1xuICBpZiAoY2FudmFzLndpZHRoICE9PSB3IHx8IGNhbnZhcy5oZWlnaHQgIT09IGgpIHtcbiAgICBjYW52YXMud2lkdGggPSB3O1xuICAgIGNhbnZhcy5oZWlnaHQgPSBoO1xuICB9XG5cbiAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gIGlmICghY3R4KSByZXR1cm4gaGl0VGFyZ2V0cztcblxuICBjdHguc2F2ZSgpO1xuICBjdHguc2NhbGUoZHByLCBkcHIpO1xuXG4gIGNvbnN0IGN3ID0gcmVjdC53aWR0aDtcbiAgY29uc3QgY2ggPSByZWN0LmhlaWdodDtcbiAgY29uc3QgY3ggPSBjdyAvIDI7XG4gIGNvbnN0IGN5ID0gY2ggLyAyO1xuICBjb25zdCBtYXhSID0gTWF0aC5taW4oY3csIGNoKSAqIDAuNDQ7XG5cbiAgLy8gMS4gRGVlcC1zcGFjZSBibHVlcHJpbnQgYmFja2dyb3VuZCAoY292ZXIgZml0KVxuICBjdHguZmlsbFN0eWxlID0gJyMwNjBkMWEnO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgY3csIGNoKTtcblxuICBpZiAoYXNzZXRzLmJhY2tkcm9wLmNvbXBsZXRlICYmIGFzc2V0cy5iYWNrZHJvcC5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgY29uc3QgaW1nUmF0aW8gPSBhc3NldHMuYmFja2Ryb3AubmF0dXJhbFdpZHRoIC8gYXNzZXRzLmJhY2tkcm9wLm5hdHVyYWxIZWlnaHQ7XG4gICAgY29uc3Qgdmlld1JhdGlvID0gY3cgLyBjaDtcbiAgICBsZXQgZHJhd1cgPSBjdztcbiAgICBsZXQgZHJhd0ggPSBjaDtcbiAgICBsZXQgZHggPSAwO1xuICAgIGxldCBkeSA9IDA7XG4gICAgaWYgKHZpZXdSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICBkcmF3SCA9IGN3IC8gaW1nUmF0aW87XG4gICAgICBkeSA9IChjaCAtIGRyYXdIKSAvIDI7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRyYXdXID0gY2ggKiBpbWdSYXRpbztcbiAgICAgIGR4ID0gKGN3IC0gZHJhd1cpIC8gMjtcbiAgICB9XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjYyO1xuICAgIGN0eC5kcmF3SW1hZ2UoYXNzZXRzLmJhY2tkcm9wLCBkeCwgZHksIGRyYXdXLCBkcmF3SCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIFN1YnRsZSB2aWduZXR0ZSBzbyBjZW50ZXIgdmlld3BvcnQgcG9wc1xuICBjb25zdCB2aWcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBtYXhSICogMC4yLCBjeCwgY3ksIE1hdGgubWF4KGN3LCBjaCkgKiAwLjcyKTtcbiAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSg2LCAxMywgMjYsIDAuMDgpJyk7XG4gIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMywgOCwgMTgsIDAuNzIpJyk7XG4gIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gIC8vIDIuIEJsdWVwcmludCByZXRpY2xlICYgY29uY2VudHJpYyBtZWFzdXJlbWVudCByaW5nc1xuICBjdHguc2F2ZSgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTgpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGNvbnN0IHJpbmdGcmFjdGlvbnMgPSBbMC4yOCwgMC41MiwgMC43NiwgMS4wXTtcbiAgZm9yIChjb25zdCBmcmFjIG9mIHJpbmdGcmFjdGlvbnMpIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG1heFIgKiBmcmFjLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gQ3Jvc3NoYWlyIHRpY2tzXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeCAtIG1heFIgLSAxNCwgY3kpO1xuICBjdHgubGluZVRvKGN4IC0gMjYsIGN5KTtcbiAgY3R4Lm1vdmVUbyhjeCArIDI2LCBjeSk7XG4gIGN0eC5saW5lVG8oY3ggKyBtYXhSICsgMTQsIGN5KTtcbiAgY3R4Lm1vdmVUbyhjeCwgY3kgLSBtYXhSIC0gMTQpO1xuICBjdHgubGluZVRvKGN4LCBjeSAtIDI2KTtcbiAgY3R4Lm1vdmVUbyhjeCwgY3kgKyAyNik7XG4gIGN0eC5saW5lVG8oY3gsIGN5ICsgbWF4UiArIDE0KTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIE91dGVyIGRlZ3JlZSB0aWNrc1xuICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAxNSkge1xuICAgIGNvbnN0IHJhZCA9IChkZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBsZW4gPSBkZWcgJSA0NSA9PT0gMCA/IDkgOiA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4ICsgTWF0aC5jb3MocmFkKSAqIChtYXhSICsgMiksIGN5ICsgTWF0aC5zaW4ocmFkKSAqIChtYXhSICsgMikpO1xuICAgIGN0eC5saW5lVG8oXG4gICAgICBjeCArIE1hdGguY29zKHJhZCkgKiAobWF4UiArIDIgKyBsZW4pLFxuICAgICAgY3kgKyBNYXRoLnNpbihyYWQpICogKG1heFIgKyAyICsgbGVuKVxuICAgICk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgY29uc3Qge1xuICAgIHN0YXIsXG4gICAgc2VsZWN0ZWRQbGFuZXRJZCxcbiAgICB0aW1lLFxuICAgIGlzU2xld2luZyxcbiAgICBzbGV3UHJvZ3Jlc3MsXG4gICAgY29yb25hZ3JhcGhBbmltLFxuICAgIGlzRXhwb3NpbmcsXG4gICAgZXhwb3N1cmVQcm9ncmVzcyxcbiAgICB0aXRsZU1vZGUsXG4gIH0gPSBpbnB1dDtcblxuICAvLyBUaXRsZSBiYWNrZ3JvdW5kIHNob3djYXNlIG1vZGU6IGdlbnRsZSBvcmJpdGluZyB0ZWxlc2NvcGUgJiBzdGFybGlnaHQgcHJldmlld1xuICBpZiAodGl0bGVNb2RlIHx8ICFzdGFyKSB7XG4gICAgZHJhd1RlbGVzY29wZUJsdWVwcmludChjdHgsIGFzc2V0cywgY3gsIGN5LCBtYXhSLCB0aW1lLCAwLjI1KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICAgIHJldHVybiBoaXRUYXJnZXRzO1xuICB9XG5cbiAgLy8gU2xld2luZyBtb2RlOiBzaG93IDZtIEhXTyB0ZWxlc2NvcGUgc21vb3RobHkgc2xld2luZyB0byB0YXJnZXQgc2VjdG9yXG4gIGlmIChpc1NsZXdpbmcpIHtcbiAgICBkcmF3U2xld2luZ1NlcXVlbmNlKGN0eCwgYXNzZXRzLCBjeCwgY3ksIG1heFIsIHN0YXIsIHNsZXdQcm9ncmVzcywgdGltZSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgICByZXR1cm4gaGl0VGFyZ2V0cztcbiAgfVxuXG4gIC8vIDMuIEhhYml0YWJsZSBab25lIHJpbmcgKGdyZWVuIGJhbmQpIFx1MjAxNCBmYWRlcyBpbiBjbGVhbmx5IG9uY2UgY29yb25hZ3JhcGggZGVwbG95c1xuICBjb25zdCBoekFscGhhID0gMC4wOCArIGNvcm9uYWdyYXBoQW5pbSAqIDAuMjI7XG4gIGNvbnN0IGh6SW5uZXJQeCA9IG1heFIgKiBzdGFyLmh6SW5uZXJOb3JtO1xuICBjb25zdCBoek91dGVyUHggPSBtYXhSICogc3Rhci5oek91dGVyTm9ybTtcblxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCBoek91dGVyUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmFyYyhjeCwgY3ksIGh6SW5uZXJQeCwgMCwgTWF0aC5QSSAqIDIsIHRydWUpO1xuICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNTIsIDIxMSwgMTUzLCAke2h6QWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgY3R4LmZpbGwoKTtcblxuICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg1MiwgMjExLCAxNTMsICR7KDAuMjIgKyBjb3JvbmFncmFwaEFuaW0gKiAwLjM1KS50b0ZpeGVkKDMpfSlgO1xuICBjdHguc2V0TGluZURhc2goWzUsIDVdKTtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgaHpJbm5lclB4LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgaHpPdXRlclB4LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAvLyBIYWJpdGFibGUgWm9uZSBsYWJlbFxuICBpZiAoY29yb25hZ3JhcGhBbmltID4gMC4zKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDExMCwgMjMxLCAxODMsICR7KGNvcm9uYWdyYXBoQW5pbSAqIDAuOSkudG9GaXhlZCgyKX0pYDtcbiAgICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnSEFCSVRBQkxFIFpPTkUnLCBjeCwgY3kgLSAoaHpJbm5lclB4ICsgaHpPdXRlclB4KSAvIDIgKyAzKTtcbiAgfVxuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIDQuIEV4b3pvZGlhY2FsIGR1c3QgY2xvdWQgc3BlY2tsZXMgKHZpc2libGUgd2hlbiBzdGFyIGhhcyBkdXN0TGV2ZWwgPiAwLjIpXG4gIGlmIChzdGFyLmR1c3RMZXZlbCA+IDAuMTggJiYgY29yb25hZ3JhcGhBbmltID4gMC4zNSkge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgZHVzdENvdW50ID0gTWF0aC5yb3VuZChzdGFyLmR1c3RMZXZlbCAqIDc1KTtcbiAgICBjb25zdCBkdXN0QWxwaGEgPSBNYXRoLm1pbigwLjQyLCBzdGFyLmR1c3RMZXZlbCAqIDAuNDUpICogY29yb25hZ3JhcGhBbmltICogKDEgLSBzdGFyLmV4cG9zdXJlU25yICogMC4wMDQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTEsIDE5MSwgMzYsICR7TWF0aC5tYXgoMC4wNiwgZHVzdEFscGhhKS50b0ZpeGVkKDMpfSlgO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZHVzdENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIDIuMzk5OTYgKyB0aW1lICogMC4wNiAqIChpICUgMiA9PT0gMCA/IDEgOiAtMSkpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIGNvbnN0IHJOb3JtID0gMC4yNSArICgoaSAqIDAuNjE4MDMpICUgMC41Nik7XG4gICAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3MoYSkgKiBtYXhSICogck5vcm07XG4gICAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYSkgKiBtYXhSICogck5vcm07XG4gICAgICBjb25zdCBzeiA9IDEuMiArIChpICUgMykgKiAwLjc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgc3osIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvLyA1LiBPcmJpdCBwYXRocyBhbmQgRXhvcGxhbmV0cyAocmV2ZWFsZWQgYXMgQ29yb25hZ3JhcGggKyBTTlIgY2xpbWIhKVxuICBpZiAoY29yb25hZ3JhcGhBbmltID4gMC40NSkge1xuICAgIGZvciAoY29uc3QgcGxhbmV0IG9mIHN0YXIucGxhbmV0cykge1xuICAgICAgY29uc3Qgb3JiaXRQeCA9IG1heFIgKiBwbGFuZXQub3JiaXRSYWRpdXNOb3JtO1xuICAgICAgY29uc3QgYW5nbGUgPSBwbGFuZXQub3JiaXRBbmdsZSArIHRpbWUgKiBwbGFuZXQub3JiaXRTcGVlZDtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiBvcmJpdFB4O1xuICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKGFuZ2xlKSAqIG9yYml0UHg7XG5cbiAgICAgIC8vIFN1YnRsZSBvcmJpdGFsIHRyYWNrIHdoZW4gZGlzY292ZXJlZFxuICAgICAgaWYgKHBsYW5ldC5kaXNjb3ZlcmVkKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgICAgcGxhbmV0LmlkID09PSBzZWxlY3RlZFBsYW5ldElkXG4gICAgICAgICAgICA/ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNTUpJ1xuICAgICAgICAgICAgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjIyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBwbGFuZXQuaWQgPT09IHNlbGVjdGVkUGxhbmV0SWQgPyAxLjUgOiAxO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoY3gsIGN5LCBvcmJpdFB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgICBkcmF3UGxhbmV0Tm9kZShcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgYXNzZXRzLFxuICAgICAgICAgIHBsYW5ldCxcbiAgICAgICAgICBweCxcbiAgICAgICAgICBweSxcbiAgICAgICAgICBwbGFuZXQuaWQgPT09IHNlbGVjdGVkUGxhbmV0SWQsXG4gICAgICAgICAgdGltZVxuICAgICAgICApO1xuXG4gICAgICAgIGhpdFRhcmdldHMucHVzaCh7XG4gICAgICAgICAgcGxhbmV0SWQ6IHBsYW5ldC5pZCxcbiAgICAgICAgICB4OiBweCxcbiAgICAgICAgICB5OiBweSxcbiAgICAgICAgICByYWRpdXM6IDI4LFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAoc3Rhci5leHBvc3VyZVNuciA+IDApIHtcbiAgICAgICAgLy8gRmFpbnQgZW1lcmdpbmcgc3BlY2tsZSBoaW50IGJlZm9yZSBmdWxsIFNOUiB0aHJlc2hvbGRcbiAgICAgICAgY29uc3QgaGludEFscGhhID0gTWF0aC5tYXgoXG4gICAgICAgICAgMCxcbiAgICAgICAgICBNYXRoLm1pbigwLjQ1LCAoc3Rhci5leHBvc3VyZVNuciAvIHBsYW5ldC5taW5TbnJUb1JldmVhbCkgKiAwLjM1KVxuICAgICAgICApO1xuICAgICAgICBpZiAoaGludEFscGhhID4gMC4wOCkge1xuICAgICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDE4NiwgMjMwLCAyNTMsICR7aGludEFscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMocHgsIHB5LCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA2LiBDZW50cmFsIFN0YXIgJiBCbGluZGluZyAxMC1CaWxsaW9uLXRvLTEgR2xhcmUgKHN1cHByZXNzZWQgYnkgY29yb25hZ3JhcGghKVxuICBjb25zdCBzdGFyUGFsZXR0ZSA9IFNUQVJfQ09MT1JTW3N0YXIudHlwZV07XG4gIGNvbnN0IGdsYXJlU3RyZW5ndGggPSAxIC0gY29yb25hZ3JhcGhBbmltICogMC45MjtcblxuICBjdHguc2F2ZSgpO1xuICAvLyBNYXNzaXZlIGJsaW5kaW5nIHJhZGlhbCBnbGFyZSB3aGVuIGNvcm9uYWdyYXBoIGlzIE9GRlxuICBjb25zdCBnbGFyZVJhZGl1cyA9IG1heFIgKiAoMC4yOCArIGdsYXJlU3RyZW5ndGggKiAwLjg1KTtcbiAgY29uc3QgZ2xhcmVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgNCwgY3gsIGN5LCBnbGFyZVJhZGl1cyk7XG4gIGdsYXJlR3JhZC5hZGRDb2xvclN0b3AoMCwgc3RhclBhbGV0dGUuY29yZSk7XG4gIGdsYXJlR3JhZC5hZGRDb2xvclN0b3AoMC4xOCwgc3RhclBhbGV0dGUuZ2xvdyk7XG4gIGdsYXJlR3JhZC5hZGRDb2xvclN0b3AoXG4gICAgMC41MixcbiAgICBgcmdiYSgyNTEsIDE5MSwgMzYsICR7KDAuMzQgKiBnbGFyZVN0cmVuZ3RoKS50b0ZpeGVkKDMpfSlgXG4gICk7XG4gIGdsYXJlR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNiwgMTMsIDI2LCAwKScpO1xuICBjdHguZmlsbFN0eWxlID0gZ2xhcmVHcmFkO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCBnbGFyZVJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIDYtcG9pbnQgaGV4YWdvbmFsLW1pcnJvciBkaWZmcmFjdGlvbiBzcGlrZXMgd2hlbiB1bm1hc2tlZFxuICBpZiAoZ2xhcmVTdHJlbmd0aCA+IDAuMTQpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDI1MSwgMjM1LCAkeygwLjY4ICogZ2xhcmVTdHJlbmd0aCkudG9GaXhlZCgzKX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMi4yICogZ2xhcmVTdHJlbmd0aCArIDAuNjtcbiAgICBjb25zdCBzcGlrZUxlbiA9IG1heFIgKiAoMC40NSArIGdsYXJlU3RyZW5ndGggKiAwLjY1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKGkgKiBNYXRoLlBJKSAvIDMgKyBNYXRoLlBJIC8gNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSBNYXRoLmNvcyhhbmcpICogc3Bpa2VMZW4sIGN5IC0gTWF0aC5zaW4oYW5nKSAqIHNwaWtlTGVuKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhhbmcpICogc3Bpa2VMZW4sIGN5ICsgTWF0aC5zaW4oYW5nKSAqIHNwaWtlTGVuKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH1cblxuICAvLyBTdGFyIGNvcmUgZGlzY1xuICBjdHguZmlsbFN0eWxlID0gc3RhclBhbGV0dGUuY29yZTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgMTMgKyBnbGFyZVN0cmVuZ3RoICogOCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIDcuIEFuaW1hdGVkIEhleGFnb25hbCBDb3JvbmFncmFwaCBPY2N1bHRlciBNYXNrXG4gIGlmIChjb3JvbmFncmFwaEFuaW0gPiAwLjAxKSB7XG4gICAgY29uc3QgbWFza1IgPSAyMiAqIGNvcm9uYWdyYXBoQW5pbTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKCgxIC0gY29yb25hZ3JhcGhBbmltKSAqIDAuOCk7XG5cbiAgICAvLyBPdXRlciBjeWFuIG9wdGljYWwgc3VwcHJlc3Npb24gcmluZ1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDU2LCAxODksIDI0OCwgJHsoMC44NSAqIGNvcm9uYWdyYXBoQW5pbSkudG9GaXhlZCgyKX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gMztcbiAgICAgIGNvbnN0IHZ4ID0gTWF0aC5jb3MoYSkgKiAobWFza1IgKyA1KTtcbiAgICAgIGNvbnN0IHZ5ID0gTWF0aC5zaW4oYSkgKiAobWFza1IgKyA1KTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHZ4LCB2eSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8odngsIHZ5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIERhcmsgY2VudHJhbCBvY2N1bHRlciBoZXhcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzEyMjQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyAzO1xuICAgICAgY29uc3QgdnggPSBNYXRoLmNvcyhhKSAqIG1hc2tSO1xuICAgICAgY29uc3QgdnkgPSBNYXRoLnNpbihhKSAqIG1hc2tSO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8odngsIHZ5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh2eCwgdnkpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjkpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIGNyb3NzLWRvdFxuICAgIGN0eC5maWxsU3R5bGUgPSBzdGFyUGFsZXR0ZS5oZXg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgMi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gOC4gQWN0aXZlIEV4cG9zdXJlIEludGVncmF0aW9uIFN3ZWVwIFJpbmdcbiAgaWYgKGlzRXhwb3NpbmcpIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC45MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKFxuICAgICAgY3gsXG4gICAgICBjeSxcbiAgICAgIG1heFIgKyAxMCxcbiAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogZXhwb3N1cmVQcm9ncmVzc1xuICAgICk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIHJhZGFyIGludGVncmF0aW9uIHN3ZWVwIHdlZGdlXG4gICAgY29uc3Qgc3dlZXBBbmdsZSA9IC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogZXhwb3N1cmVQcm9ncmVzcztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3Moc3dlZXBBbmdsZSkgKiBtYXhSLCBjeSArIE1hdGguc2luKHN3ZWVwQW5nbGUpICogbWF4Uik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvLyA5LiBTbWFsbCA2bSBIV08gVGVsZXNjb3BlIGJsdWVwcmludCBiYWRnZSBpbiBib3R0b20tbGVmdCBhYm92ZSB0b2FzdCBzYWZlIHpvbmVcbiAgaWYgKGFzc2V0cy50ZWxlc2NvcGUuY29tcGxldGUgJiYgYXNzZXRzLnRlbGVzY29wZS5uYXR1cmFsV2lkdGggPiAwICYmIGN3ID4gMjYwKSB7XG4gICAgY29uc3QgYmFkZ2VTaXplID0gTWF0aC5taW4oNjgsIGN3ICogMC4xMyk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg1O1xuICAgIGN0eC5kcmF3SW1hZ2UoYXNzZXRzLnRlbGVzY29wZSwgMTIsIGNoIC0gYmFkZ2VTaXplIC0gNTIsIGJhZGdlU2l6ZSwgYmFkZ2VTaXplKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbiAgcmV0dXJuIGhpdFRhcmdldHM7XG59XG5cbmZ1bmN0aW9uIGRyYXdQbGFuZXROb2RlKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgYXNzZXRzOiBPYnNlcnZhdG9yeUFzc2V0cyxcbiAgcGxhbmV0OiBQbGFuZXREYXRhLFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgaXNTZWxlY3RlZDogYm9vbGVhbixcbiAgdGltZTogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcblxuICBjb25zdCBpc1JldmVhbGVkQXJ0ID0gcGxhbmV0LmNsYXNzaWZpZWRBcyAhPT0gbnVsbDtcbiAgY29uc3QgdmlzdWFsUmFkaXVzID0gaXNSZXZlYWxlZEFydFxuICAgID8gcGxhbmV0LnRydWVDbGFzcyA9PT0gJ2dhc19naWFudCdcbiAgICAgID8gMTlcbiAgICAgIDogMTRcbiAgICA6IHBsYW5ldC5pc1JvY2t5XG4gICAgPyA5XG4gICAgOiAxMztcblxuICAvLyBTZWxlY3Rpb24gb3IgZGlzY292ZXJ5IHB1bHNlIHJpbmdcbiAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aW1lICogNSkgKiAwLjEyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCAodmlzdWFsUmFkaXVzICsgOSkgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEJsdWVwcmludCBjb3JuZXIgYnJhY2tldHNcbiAgICBjb25zdCBiID0gdmlzdWFsUmFkaXVzICsgMTM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3ZGQzZmMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY29uc3QgY29ybmVycyA9IFtcbiAgICAgIFstMSwgLTFdLFxuICAgICAgWzEsIC0xXSxcbiAgICAgIFsxLCAxXSxcbiAgICAgIFstMSwgMV0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtzeCwgc3ldIG9mIGNvcm5lcnMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIHN4ICogYiwgeSArIHN5ICogKGIgLSA2KSk7XG4gICAgICBjdHgubGluZVRvKHggKyBzeCAqIGIsIHkgKyBzeSAqIGIpO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgc3ggKiAoYiAtIDYpLCB5ICsgc3kgKiBiKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH0gZWxzZSBpZiAocGxhbmV0LmNsYXNzaWZpZWRBcyA9PT0gJ2VhcnRoMicpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjExLCAxNTMsIDAuODUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCB2aXN1YWxSYWRpdXMgKyA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gUGxhbmV0IGltYWdlIChhZnRlciBjbGFzc2lmaWNhdGlvbikgT1IgYXV0aGVudGljIG9wdGljYWwgcG9pbnQtc291cmNlIGdsb3cgKGJlZm9yZSBjbGFzc2lmaWNhdGlvbilcbiAgY29uc3Qgc3ByaXRlID0gYXNzZXRzLnBsYW5ldHNbcGxhbmV0LnRydWVDbGFzc107XG4gIGlmIChpc1JldmVhbGVkQXJ0ICYmIHNwcml0ZS5jb21wbGV0ZSAmJiBzcHJpdGUubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICBzcHJpdGUsXG4gICAgICB4IC0gdmlzdWFsUmFkaXVzLFxuICAgICAgeSAtIHZpc3VhbFJhZGl1cyxcbiAgICAgIHZpc3VhbFJhZGl1cyAqIDIsXG4gICAgICB2aXN1YWxSYWRpdXMgKiAyXG4gICAgKTtcbiAgfSBlbHNlIHtcbiAgICAvLyBQYWxlLWJsdWUvd2hpdGUgZXhvcGxhbmV0IG9wdGljYWwgcG9pbnQtc291cmNlIGJlZm9yZSBjaGFyYWN0ZXJpemF0aW9uXG4gICAgY29uc3QgcEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoeCwgeSwgMSwgeCwgeSwgdmlzdWFsUmFkaXVzICsgNik7XG4gICAgcEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZmZmJyk7XG4gICAgcEdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsIHBsYW5ldC5pbkhhYml0YWJsZVpvbmUgPyAnIzdkZDNmYycgOiAnI2ZkZTY4YScpO1xuICAgIHBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHBHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIHZpc3VhbFJhZGl1cyArIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTBmMmZlJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCB2aXN1YWxSYWRpdXMgKiAwLjU1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIC8vIFBsYW5ldCBsYWJlbFxuICBjdHguZm9udCA9ICdib2xkIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY29uc3QgbGFiZWwgPVxuICAgIHBsYW5ldC5jbGFzc2lmaWVkQXMgPT09ICdlYXJ0aDInXG4gICAgICA/IGAke3BsYW5ldC5uYW1lLnNwbGl0KCcgJykucG9wKCl9IFx1MjYwNSBFQVJUSCAyLjBgXG4gICAgICA6IHBsYW5ldC5uYW1lLnNwbGl0KCcgJykuc2xpY2UoLTEpWzBdLnRvVXBwZXJDYXNlKCk7XG4gIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aDtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDEzLCAyNiwgMC44MiknO1xuICBjdHguZmlsbFJlY3QoeCAtIHRleHRXIC8gMiAtIDUsIHkgKyB2aXN1YWxSYWRpdXMgKyA2LCB0ZXh0VyArIDEwLCAxNik7XG4gIGN0eC5maWxsU3R5bGUgPVxuICAgIHBsYW5ldC5jbGFzc2lmaWVkQXMgPT09ICdlYXJ0aDInXG4gICAgICA/ICcjMzRkMzk5J1xuICAgICAgOiBpc1NlbGVjdGVkXG4gICAgICA/ICcjN2RkM2ZjJ1xuICAgICAgOiAnI2UyZThmMCc7XG4gIGN0eC5maWxsVGV4dChsYWJlbCwgeCwgeSArIHZpc3VhbFJhZGl1cyArIDE4KTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3U2xld2luZ1NlcXVlbmNlKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgYXNzZXRzOiBPYnNlcnZhdG9yeUFzc2V0cyxcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgbWF4UjogbnVtYmVyLFxuICBzdGFyOiBTdGFyU3lzdGVtLFxuICBzbGV3UHJvZ3Jlc3M6IG51bWJlcixcbiAgdGltZTogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgLy8gQW5pbWF0ZWQgc2VjdG9yIGFyY1xuICBjb25zdCB0YXJnZXRSYWQgPSAoc3Rhci5zZWN0b3JBbmdsZSAqIE1hdGguUEkpIC8gMTgwO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNzUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKFxuICAgIGN4LFxuICAgIGN5LFxuICAgIG1heFIgKiAwLjcyLFxuICAgIHRhcmdldFJhZCAtICgxIC0gc2xld1Byb2dyZXNzKSAqIDEuOCxcbiAgICB0YXJnZXRSYWRcbiAgKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFRlbGVzY29wZSBzcHJpdGUgY2VudGVyZWQgYW5kIGdlbnRseSByb3RhdGluZyBpbnRvIGFsaWdubWVudFxuICBpZiAoYXNzZXRzLnRlbGVzY29wZS5jb21wbGV0ZSAmJiBhc3NldHMudGVsZXNjb3BlLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICBjb25zdCBzaXplID0gTWF0aC5taW4oMTgwLCBtYXhSICogMS4xNSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZShNYXRoLnNpbih0aW1lICogMi41KSAqIDAuMDggKyAoMSAtIHNsZXdQcm9ncmVzcykgKiAwLjM1KTtcbiAgICBjdHguZHJhd0ltYWdlKGFzc2V0cy50ZWxlc2NvcGUsIC1zaXplIC8gMiwgLXNpemUgLyAyLCBzaXplLCBzaXplKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgY3R4LmZpbGxTdHlsZSA9ICcjN2RkM2ZjJztcbiAgY3R4LmZvbnQgPSAnYm9sZCAxNHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC5maWxsVGV4dChcbiAgICBgU0xFV0lORyA2TSBNSVJST1IgVE8gJHtzdGFyLm5hbWUudG9VcHBlckNhc2UoKX0uLi5gLFxuICAgIGN4LFxuICAgIGN5ICsgbWF4UiAqIDAuNjZcbiAgKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgY3R4LmZvbnQgPSAnMTJweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgY3R4LmZpbGxUZXh0KFxuICAgIGBTRUNUT1IgJHtzdGFyLnNlY3RvckFuZ2xlfVx1MDBCMCBcdTAwQjcgJHtNYXRoLnJvdW5kKHNsZXdQcm9ncmVzcyAqIDEwMCl9JWAsXG4gICAgY3gsXG4gICAgY3kgKyBtYXhSICogMC42NiArIDIwXG4gICk7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdUZWxlc2NvcGVCbHVlcHJpbnQoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBhc3NldHM6IE9ic2VydmF0b3J5QXNzZXRzLFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICBtYXhSOiBudW1iZXIsXG4gIHRpbWU6IG51bWJlcixcbiAgb3JiaXRTcGVlZDogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgLy8gU29mdCBlbWVyYWxkIEhaIHNob3djYXNlIHJpbmdcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjM1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCBtYXhSICogMC42NCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgLy8gR2VudGx5IGhvdmVyaW5nIDZtIEhXTyB0ZWxlc2NvcGUgc3ByaXRlXG4gIGlmIChhc3NldHMudGVsZXNjb3BlLmNvbXBsZXRlICYmIGFzc2V0cy50ZWxlc2NvcGUubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIGNvbnN0IHNpemUgPSBNYXRoLm1pbigyMjAsIG1heFIgKiAxLjI1KTtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aW1lICogMS40KSAqIDY7XG4gICAgY3R4LmRyYXdJbWFnZShhc3NldHMudGVsZXNjb3BlLCBjeCAtIHNpemUgLyAyLCBjeSAtIHNpemUgLyAyICsgYm9iLCBzaXplLCBzaXplKTtcbiAgfVxuXG4gIC8vIFNob3djYXNlIEVhcnRoIDIuMCBvcmJpdGluZyBnZW50bHkgb24gdGhlIG91dGVyIHJpbmdcbiAgaWYgKGFzc2V0cy5wbGFuZXRzLmVhcnRoMi5jb21wbGV0ZSAmJiBhc3NldHMucGxhbmV0cy5lYXJ0aDIubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIGNvbnN0IGEgPSB0aW1lICogb3JiaXRTcGVlZDtcbiAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3MoYSkgKiBtYXhSICogMC42NDtcbiAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYSkgKiBtYXhSICogMC42NDtcbiAgICBjdHguZHJhd0ltYWdlKGFzc2V0cy5wbGFuZXRzLmVhcnRoMiwgcHggLSAxOCwgcHkgLSAxOCwgMzYsIDM2KTtcbiAgfVxuICBjdHgucmVzdG9yZSgpO1xufVxuIiwgImltcG9ydCB7IFBsYW5ldERhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3BlY3RydW1SZW5kZXJTdGF0ZSB7XG4gIHBsYW5ldDogUGxhbmV0RGF0YSB8IG51bGw7XG4gIHNjYW5Qcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xIGR1cmluZyBhY3RpdmUgc2NhbiwgMSB3aGVuIHNjYW5uZWRcbiAgaXNTY2FubmluZzogYm9vbGVhbjtcbiAgdGltZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR2FzQmFuZCB7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHdhdmVsZW5ndGg6IG51bWJlcjsgLy8gbWljcm9tZXRlcnMgKDAuNSB0byAyLjApXG4gIHdpZHRoOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGRlcHRoS2V5OiAnbzJEZXB0aCcgfCAnaDJvRGVwdGgnIHwgJ2NoNERlcHRoJyB8ICdjbzJEZXB0aCc7XG59XG5cbmNvbnN0IEdBU19CQU5EUzogR2FzQmFuZFtdID0gW1xuICB7IGxhYmVsOiAnT1x1MjA4MicsIHdhdmVsZW5ndGg6IDAuNzYsIHdpZHRoOiAwLjA0NSwgY29sb3I6ICcjMzhiZGY4JywgZGVwdGhLZXk6ICdvMkRlcHRoJyB9LFxuICB7IGxhYmVsOiAnSFx1MjA4Mk8nLCB3YXZlbGVuZ3RoOiAwLjk0LCB3aWR0aDogMC4wNTUsIGNvbG9yOiAnIzM0ZDM5OScsIGRlcHRoS2V5OiAnaDJvRGVwdGgnIH0sXG4gIHsgbGFiZWw6ICdIXHUyMDgyTycsIHdhdmVsZW5ndGg6IDEuMzgsIHdpZHRoOiAwLjA2LCBjb2xvcjogJyMzNGQzOTknLCBkZXB0aEtleTogJ2gyb0RlcHRoJyB9LFxuICB7IGxhYmVsOiAnQ09cdTIwODInLCB3YXZlbGVuZ3RoOiAxLjU2LCB3aWR0aDogMC4wNSwgY29sb3I6ICcjZmI5MjNjJywgZGVwdGhLZXk6ICdjbzJEZXB0aCcgfSxcbiAgeyBsYWJlbDogJ0NIXHUyMDg0Jywgd2F2ZWxlbmd0aDogMS43Niwgd2lkdGg6IDAuMDU4LCBjb2xvcjogJyNjMDg0ZmMnLCBkZXB0aEtleTogJ2NoNERlcHRoJyB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlclNwZWN0cnVtQ2hhcnQoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIHN0YXRlOiBTcGVjdHJ1bVJlbmRlclN0YXRlXG4pOiB2b2lkIHtcbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG5cbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IHcgPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGggKiBkcHIpO1xuICBjb25zdCBoID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCAqIGRwcik7XG4gIGlmIChjYW52YXMud2lkdGggIT09IHcgfHwgY2FudmFzLmhlaWdodCAhPT0gaCkge1xuICAgIGNhbnZhcy53aWR0aCA9IHc7XG4gICAgY2FudmFzLmhlaWdodCA9IGg7XG4gIH1cblxuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcblxuICBjdHguc2F2ZSgpO1xuICBjdHguc2NhbGUoZHByLCBkcHIpO1xuXG4gIGNvbnN0IGN3ID0gcmVjdC53aWR0aDtcbiAgY29uc3QgY2ggPSByZWN0LmhlaWdodDtcblxuICAvLyBCYWNrZ3JvdW5kIHBsYXRlXG4gIGN0eC5maWxsU3R5bGUgPSAnIzA3MTEyMic7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gIGNvbnN0IHBhZEwgPSAzMjtcbiAgY29uc3QgcGFkUiA9IDEyO1xuICBjb25zdCBwYWRUID0gMjI7XG4gIGNvbnN0IHBhZEIgPSAyNDtcbiAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCg0MCwgY3cgLSBwYWRMIC0gcGFkUik7XG4gIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoNDAsIGNoIC0gcGFkVCAtIHBhZEIpO1xuXG4gIC8vIFN1YnRsZSBibHVlcHJpbnQgZ3JpZFxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTMpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IDQ7IGkrKykge1xuICAgIGNvbnN0IHkgPSBwYWRUICsgKHBsb3RIICogaSkgLyA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCB5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNjsgaSsrKSB7XG4gICAgY29uc3QgeCA9IHBhZEwgKyAocGxvdFcgKiBpKSAvIDY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyh4LCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEF4aXMgbGFiZWxzXG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjg1KSc7XG4gIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY29uc3QgdGlja3MgPSBbMC41LCAwLjgsIDEuMSwgMS40LCAxLjcsIDIuMF07XG4gIGZvciAoY29uc3Qgd2wgb2YgdGlja3MpIHtcbiAgICBjb25zdCB4ID0gcGFkTCArICgod2wgLSAwLjUpIC8gMS41KSAqIHBsb3RXO1xuICAgIGN0eC5maWxsVGV4dChgJHt3bC50b0ZpeGVkKDEpfVx1MDNCQ21gLCB4LCBjaCAtIDcpO1xuICB9XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZSgxMSwgcGFkVCArIHBsb3RIIC8gMik7XG4gIGN0eC5yb3RhdGUoLU1hdGguUEkgLyAyKTtcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjdHguZmlsbFRleHQoJ0ZMVVgnLCAwLCAwKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICBjb25zdCB7IHBsYW5ldCwgc2NhblByb2dyZXNzLCBpc1NjYW5uaW5nLCB0aW1lIH0gPSBzdGF0ZTtcblxuICAvLyBWZXJ0aWNhbCByZWZlcmVuY2UgZ2FzIGJhbmRzXG4gIGZvciAoY29uc3QgYmFuZCBvZiBHQVNfQkFORFMpIHtcbiAgICBjb25zdCB4Q2VudGVyID0gcGFkTCArICgoYmFuZC53YXZlbGVuZ3RoIC0gMC41KSAvIDEuNSkgKiBwbG90VztcbiAgICBjb25zdCBidyA9IChiYW5kLndpZHRoIC8gMS41KSAqIHBsb3RXO1xuICAgIGN0eC5maWxsU3R5bGUgPSBgJHtiYW5kLmNvbG9yfTE4YDtcbiAgICBjdHguZmlsbFJlY3QoeENlbnRlciAtIGJ3LCBwYWRULCBidyAqIDIsIHBsb3RIKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBiYW5kLmNvbG9yO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGJhbmQubGFiZWwsIHhDZW50ZXIsIHBhZFQgLSA2KTtcbiAgfVxuXG4gIGlmICghcGxhbmV0IHx8ICghcGxhbmV0LnNwZWN0cmFTY2FubmVkICYmICFpc1NjYW5uaW5nKSkge1xuICAgIC8vIFN0YW5kYnkgbWVzc2FnZVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjcyKSc7XG4gICAgY3R4LmZvbnQgPSBwbG90VyA8IDE5MCA/ICcxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnIDogJzEycHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGNvbnN0IG1zZyA9IHBsYW5ldFxuICAgICAgPyBwbG90VyA8IDE5MFxuICAgICAgICA/ICdSdW4gU3BlY3RyYWwgU2NhbidcbiAgICAgICAgOiAnUnVuIFNwZWN0cmFsIFNjYW4gZm9yIE9cdTIwODIsIEhcdTIwODJPICYgQ0hcdTIwODQnXG4gICAgICA6IHBsb3RXIDwgMTkwXG4gICAgICA/ICdTZWxlY3QgYSBwbGFuZXQgdG8gc2NhbidcbiAgICAgIDogJ1NlbGVjdCBhIHJldmVhbGVkIHBsYW5ldCB0byBpbnNwZWN0IHNwZWN0cmEnO1xuICAgIGN0eC5maWxsVGV4dChtc2csIHBhZEwgKyBwbG90VyAvIDIsIHBhZFQgKyBwbG90SCAvIDIgKyA0KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIENvbXB1dGUgc3BlY3RydW0gY3VydmVcbiAgY29uc3Qgc2FtcGxlcyA9IDk2O1xuICBjb25zdCByZXZlYWxMaW1pdCA9IGlzU2Nhbm5pbmcgPyBzY2FuUHJvZ3Jlc3MgOiAxO1xuICBjb25zdCBzbnJGYWN0b3IgPSBNYXRoLm1heCgwLjI1LCBNYXRoLm1pbigxLCBwbGFuZXQuc3BlY3RyYVNuciAvIDg1KSk7XG4gIGNvbnN0IG5vaXNlQW1wID0gKDEgLSBzbnJGYWN0b3IpICogMC4yMiArIDAuMDE4O1xuXG4gIGNvbnN0IGdldEZsdXggPSAod2w6IG51bWJlciwgaWR4OiBudW1iZXIpOiBudW1iZXIgPT4ge1xuICAgIGxldCBmbHV4ID0gMC44NiAtIDAuMDUgKiBNYXRoLnNpbigod2wgLSAwLjUpICogMi4xKTtcbiAgICBmb3IgKGNvbnN0IGJhbmQgb2YgR0FTX0JBTkRTKSB7XG4gICAgICBjb25zdCBkaXN0ID0gKHdsIC0gYmFuZC53YXZlbGVuZ3RoKSAvIChiYW5kLndpZHRoICogMC43Mik7XG4gICAgICBjb25zdCBkaXAgPSBwbGFuZXRbYmFuZC5kZXB0aEtleV0gKiBNYXRoLmV4cCgtZGlzdCAqIGRpc3QgKiAxLjQpO1xuICAgICAgZmx1eCAtPSBkaXAgKiAwLjY4O1xuICAgIH1cbiAgICAvLyBEZXRlcm1pbmlzdGljIHN1YnRsZSBwaG90b24gbm9pc2VcbiAgICBjb25zdCBzZWVkTm9pc2UgPVxuICAgICAgTWF0aC5zaW4oaWR4ICogMTcuMyArIHBsYW5ldC50ZW1wSyAqIDAuMzEpICogMC42ICtcbiAgICAgIE1hdGguY29zKGlkeCAqIDMxLjcgKyB0aW1lICogKGlzU2Nhbm5pbmcgPyA4IDogMS4yKSkgKiAwLjQ7XG4gICAgZmx1eCArPSBzZWVkTm9pc2UgKiBub2lzZUFtcDtcbiAgICByZXR1cm4gTWF0aC5tYXgoMC4wNiwgTWF0aC5taW4oMC45NiwgZmx1eCkpO1xuICB9O1xuXG4gIC8vIERyYXcgdW5jZXJ0YWludHkgcmliYm9uIChTTlIgYmFuZClcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjb25zdCBtYXhTYW1wbGUgPSBNYXRoLm1heCgyLCBNYXRoLmZsb29yKHNhbXBsZXMgKiByZXZlYWxMaW1pdCkpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSBtYXhTYW1wbGU7IGkrKykge1xuICAgIGNvbnN0IHQgPSBpIC8gc2FtcGxlcztcbiAgICBjb25zdCB3bCA9IDAuNSArIHQgKiAxLjU7XG4gICAgY29uc3QgeCA9IHBhZEwgKyB0ICogcGxvdFc7XG4gICAgY29uc3QgeSA9IHBhZFQgKyAoMSAtIE1hdGgubWluKDAuOTgsIGdldEZsdXgod2wsIGkpICsgbm9pc2VBbXAgKiAwLjkpKSAqIHBsb3RIO1xuICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBmb3IgKGxldCBpID0gbWF4U2FtcGxlOyBpID49IDA7IGktLSkge1xuICAgIGNvbnN0IHQgPSBpIC8gc2FtcGxlcztcbiAgICBjb25zdCB3bCA9IDAuNSArIHQgKiAxLjU7XG4gICAgY29uc3QgeCA9IHBhZEwgKyB0ICogcGxvdFc7XG4gICAgY29uc3QgeSA9IHBhZFQgKyAoMSAtIE1hdGgubWF4KDAuMDMsIGdldEZsdXgod2wsIGkpIC0gbm9pc2VBbXAgKiAwLjkpKSAqIHBsb3RIO1xuICAgIGN0eC5saW5lVG8oeCwgeSk7XG4gIH1cbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE2KSc7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gRHJhdyBtYWluIHNwZWN0cnVtIGxpbmVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSBtYXhTYW1wbGU7IGkrKykge1xuICAgIGNvbnN0IHQgPSBpIC8gc2FtcGxlcztcbiAgICBjb25zdCB3bCA9IDAuNSArIHQgKiAxLjU7XG4gICAgY29uc3QgeCA9IHBhZEwgKyB0ICogcGxvdFc7XG4gICAgY29uc3QgeSA9IHBhZFQgKyAoMSAtIGdldEZsdXgod2wsIGkpKSAqIHBsb3RIO1xuICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzdkZDNmYyc7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gSGlnaGxpZ2h0IHN0cm9uZyBhYnNvcnB0aW9uIGRpcHMgd2l0aCBnbG93aW5nIG1hcmtlcnNcbiAgaWYgKCFpc1NjYW5uaW5nKSB7XG4gICAgZm9yIChjb25zdCBiYW5kIG9mIEdBU19CQU5EUykge1xuICAgICAgY29uc3QgZGVwdGggPSBwbGFuZXRbYmFuZC5kZXB0aEtleV07XG4gICAgICBpZiAoZGVwdGggPj0gMC4zNSkge1xuICAgICAgICBjb25zdCB0ID0gKGJhbmQud2F2ZWxlbmd0aCAtIDAuNSkgLyAxLjU7XG4gICAgICAgIGNvbnN0IHggPSBwYWRMICsgdCAqIHBsb3RXO1xuICAgICAgICBjb25zdCB5ID0gcGFkVCArICgxIC0gTWF0aC5tYXgoMC4wOCwgMC44NSAtIGRlcHRoICogMC42OCkpICogcGxvdEg7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh4LCB5LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGJhbmQuY29sb3I7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMDcxMTIyJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBBY3RpdmUgc2NhbiB2ZXJ0aWNhbCBsYXNlciBiZWFtXG4gICAgY29uc3Qgc2NhblggPSBwYWRMICsgcmV2ZWFsTGltaXQgKiBwbG90VztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc2NhblgsIHBhZFQpO1xuICAgIGN0eC5saW5lVG8oc2NhblgsIHBhZFQgKyBwbG90SCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBQbGFuZXRDbGFzcywgUGxhbmV0RGF0YSwgU3RhclN5c3RlbSwgU3RhclR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmZ1bmN0aW9uIG11bGJlcnJ5MzIoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IGEgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIGEgfD0gMDtcbiAgICBhID0gKGEgKyAweDZkMmI3OWY1KSB8IDA7XG4gICAgbGV0IHQgPSBNYXRoLmltdWwoYSBeIChhID4+PiAxNSksIDEgfCBhKTtcbiAgICB0ID0gKHQgKyBNYXRoLmltdWwodCBeICh0ID4+PiA3KSwgNjEgfCB0KSkgXiB0O1xuICAgIHJldHVybiAoKHQgXiAodCA+Pj4gMTQpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9O1xufVxuXG5mdW5jdGlvbiBtYWtlUGxhbmV0KFxuICBzdGFySWQ6IHN0cmluZyxcbiAgc3Rhck5hbWU6IHN0cmluZyxcbiAgbGV0dGVyOiBzdHJpbmcsXG4gIHRydWVDbGFzczogUGxhbmV0Q2xhc3MsXG4gIG9yYml0UmFkaXVzTm9ybTogbnVtYmVyLFxuICBoeklubmVyOiBudW1iZXIsXG4gIGh6T3V0ZXI6IG51bWJlcixcbiAgZHVzdExldmVsOiBudW1iZXIsXG4gIHJuZzogKCkgPT4gbnVtYmVyXG4pOiBQbGFuZXREYXRhIHtcbiAgY29uc3QgaW5IYWJpdGFibGVab25lID1cbiAgICBvcmJpdFJhZGl1c05vcm0gPj0gaHpJbm5lciAtIDAuMDMgJiYgb3JiaXRSYWRpdXNOb3JtIDw9IGh6T3V0ZXIgKyAwLjAzO1xuXG4gIGxldCByYWRpdXNFYXJ0aCA9IDEuMDtcbiAgbGV0IHRlbXBLID0gMjg4O1xuICBsZXQgaXNSb2NreSA9IHRydWU7XG4gIGxldCBvMkRlcHRoID0gMC4wNTtcbiAgbGV0IGgyb0RlcHRoID0gMC4wNTtcbiAgbGV0IGNoNERlcHRoID0gMC4wNDtcbiAgbGV0IGNvMkRlcHRoID0gMC4wODtcbiAgbGV0IGhpbnRUZXh0ID0gJyc7XG5cbiAgaWYgKHRydWVDbGFzcyA9PT0gJ2VhcnRoMicpIHtcbiAgICByYWRpdXNFYXJ0aCA9ICsoMC44NiArIHJuZygpICogMC40OCkudG9GaXhlZCgyKTtcbiAgICB0ZW1wSyA9IE1hdGgucm91bmQoMjY4ICsgcm5nKCkgKiA0MCk7XG4gICAgaXNSb2NreSA9IHRydWU7XG4gICAgbzJEZXB0aCA9ICsoMC41OCArIHJuZygpICogMC4zNCkudG9GaXhlZCgyKTtcbiAgICBoMm9EZXB0aCA9ICsoMC42MiArIHJuZygpICogMC4zMikudG9GaXhlZCgyKTtcbiAgICBjaDREZXB0aCA9ICsoMC40MiArIHJuZygpICogMC4zNikudG9GaXhlZCgyKTtcbiAgICBjbzJEZXB0aCA9ICsoMC4xOCArIHJuZygpICogMC4xNikudG9GaXhlZCgyKTtcbiAgICBoaW50VGV4dCA9XG4gICAgICAnUm9ja3kgc2l6ZSwgdGVtcGVyYXRlIHdhdGVyLWZyaWVuZGx5IHRlbXBlcmF0dXJlLCBhbmQgc3Ryb25nIE9cdTIwODIgKyBIXHUyMDgyTyArIENIXHUyMDg0IGJpb3NpZ25hdHVyZSBkaXBzISc7XG4gIH0gZWxzZSBpZiAodHJ1ZUNsYXNzID09PSAnYmFycmVuJykge1xuICAgIHJhZGl1c0VhcnRoID0gKygwLjUyICsgcm5nKCkgKiAwLjg1KS50b0ZpeGVkKDIpO1xuICAgIHRlbXBLID0gaW5IYWJpdGFibGVab25lXG4gICAgICA/IE1hdGgucm91bmQoMjA1ICsgcm5nKCkgKiAzNSlcbiAgICAgIDogb3JiaXRSYWRpdXNOb3JtIDwgaHpJbm5lclxuICAgICAgPyBNYXRoLnJvdW5kKDQxNSArIHJuZygpICogOTUpXG4gICAgICA6IE1hdGgucm91bmQoMTE1ICsgcm5nKCkgKiA4NSk7XG4gICAgaXNSb2NreSA9IHRydWU7XG4gICAgbzJEZXB0aCA9ICsoMC4wMiArIHJuZygpICogMC4wNikudG9GaXhlZCgyKTtcbiAgICBoMm9EZXB0aCA9ICsoMC4wMiArIHJuZygpICogMC4wOCkudG9GaXhlZCgyKTtcbiAgICBjaDREZXB0aCA9ICsoMC4wMSArIHJuZygpICogMC4wNSkudG9GaXhlZCgyKTtcbiAgICBjbzJEZXB0aCA9ICsoMC4wNCArIHJuZygpICogMC4xMCkudG9GaXhlZCgyKTtcbiAgICBoaW50VGV4dCA9XG4gICAgICAnUm9ja3kgd29ybGQsIGJ1dCB0aGUgc3BlY3RydW0gaXMgbmVhcmx5IGZsYXQgXHUyMDE0IGFsbW9zdCBubyBPeHlnZW4sIFdhdGVyLCBvciBNZXRoYW5lIGF0bW9zcGhlcmUuJztcbiAgfSBlbHNlIGlmICh0cnVlQ2xhc3MgPT09ICdncmVlbmhvdXNlJykge1xuICAgIHJhZGl1c0VhcnRoID0gKygwLjg4ICsgcm5nKCkgKiAwLjU2KS50b0ZpeGVkKDIpO1xuICAgIHRlbXBLID0gTWF0aC5yb3VuZCg2MjUgKyBybmcoKSAqIDE1NSk7XG4gICAgaXNSb2NreSA9IHRydWU7XG4gICAgbzJEZXB0aCA9ICsoMC4wMyArIHJuZygpICogMC4wNykudG9GaXhlZCgyKTtcbiAgICBoMm9EZXB0aCA9ICsoMC4wNiArIHJuZygpICogMC4xMikudG9GaXhlZCgyKTtcbiAgICBjaDREZXB0aCA9ICsoMC4wNCArIHJuZygpICogMC4wOCkudG9GaXhlZCgyKTtcbiAgICBjbzJEZXB0aCA9ICsoMC43MiArIHJuZygpICogMC4yNCkudG9GaXhlZCgyKTtcbiAgICBoaW50VGV4dCA9XG4gICAgICAnUm9ja3kgcGxhbmV0IHRyYXBwZWQgaW4gc2NvcmNoaW5nIGhlYXQgKDYwMCsgSykgdW5kZXIgdGhpY2sgQ09cdTIwODIgY2xvdWRzLCB3aXRoIG5vIE9cdTIwODIgYmlvc2lnbmF0dXJlLic7XG4gIH0gZWxzZSB7XG4gICAgcmFkaXVzRWFydGggPSArKDQuOCArIHJuZygpICogNi44KS50b0ZpeGVkKDEpO1xuICAgIHRlbXBLID0gTWF0aC5yb3VuZCgxMzAgKyBybmcoKSAqIDIxMCk7XG4gICAgaXNSb2NreSA9IGZhbHNlO1xuICAgIG8yRGVwdGggPSArKDAuMDIgKyBybmcoKSAqIDAuMDUpLnRvRml4ZWQoMik7XG4gICAgaDJvRGVwdGggPSArKDAuMTggKyBybmcoKSAqIDAuMjIpLnRvRml4ZWQoMik7XG4gICAgY2g0RGVwdGggPSArKDAuNTUgKyBybmcoKSAqIDAuMzUpLnRvRml4ZWQoMik7XG4gICAgY28yRGVwdGggPSArKDAuMTAgKyBybmcoKSAqIDAuMTIpLnRvRml4ZWQoMik7XG4gICAgaGludFRleHQgPVxuICAgICAgJ0h1Z2Ugbm9uLXJvY2t5IHJhZGl1cyAoNCsgRWFydGggcmFkaWkpIHdpdGggYSB0aGljayBtZXRoYW5lLXJpY2ggZ2FzIGVudmVsb3BlIFx1MjAxNCBhIEdhcyBHaWFudC4nO1xuICB9XG5cbiAgY29uc3Qgb3JiaXRBVSA9ICsoXG4gICAgMC4yNSArXG4gICAgb3JiaXRSYWRpdXNOb3JtICogb3JiaXRSYWRpdXNOb3JtICogMi40XG4gICkudG9GaXhlZCgyKTtcblxuICBjb25zdCBtaW5TbnJUb1JldmVhbCA9IE1hdGgucm91bmQoXG4gICAgKHRydWVDbGFzcyA9PT0gJ2dhc19naWFudCcgPyAxOCA6IDI4KSArIGR1c3RMZXZlbCAqIDI0ICsgcm5nKCkgKiAxMFxuICApO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IGAke3N0YXJJZH1fJHtsZXR0ZXJ9YCxcbiAgICBuYW1lOiBgJHtzdGFyTmFtZX0gJHtsZXR0ZXJ9YCxcbiAgICB0cnVlQ2xhc3MsXG4gICAgY2xhc3NpZmllZEFzOiBudWxsLFxuICAgIGNsYXNzaWZpY2F0aW9uQ29ycmVjdDogbnVsbCxcbiAgICBvcmJpdEFVLFxuICAgIG9yYml0UmFkaXVzTm9ybSxcbiAgICBvcmJpdEFuZ2xlOiBybmcoKSAqIE1hdGguUEkgKiAyLFxuICAgIG9yYml0U3BlZWQ6ICgwLjE0ICsgKDEgLSBvcmJpdFJhZGl1c05vcm0pICogMC4yMikgKiAocm5nKCkgPiAwLjUgPyAxIDogLTEpLFxuICAgIGluSGFiaXRhYmxlWm9uZSxcbiAgICByYWRpdXNFYXJ0aCxcbiAgICB0ZW1wSyxcbiAgICBpc1JvY2t5LFxuICAgIG8yRGVwdGgsXG4gICAgaDJvRGVwdGgsXG4gICAgY2g0RGVwdGgsXG4gICAgY28yRGVwdGgsXG4gICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgc3BlY3RyYVNjYW5uZWQ6IGZhbHNlLFxuICAgIHNwZWN0cmFTbnI6IDAsXG4gICAgbWluU25yVG9SZXZlYWwsXG4gICAgaGludFRleHQsXG4gIH07XG59XG5cbmludGVyZmFjZSBGZWF0dXJlZFN0YXJTZWVkIHtcbiAgbmFtZTogc3RyaW5nO1xuICBjYXRhbG9nSWQ6IHN0cmluZztcbiAgdHlwZTogU3RhclR5cGU7XG4gIGRpc3RhbmNlTHk6IG51bWJlcjtcbiAgc2VjdG9yQW5nbGU6IG51bWJlcjtcbiAgbHVtaW5vc2l0eTogbnVtYmVyO1xuICBkdXN0TGV2ZWw6IG51bWJlcjtcbiAgcGxhbmV0Q2xhc3NlczogUGxhbmV0Q2xhc3NbXTtcbn1cblxuY29uc3QgRkVBVFVSRURfU1RBUlM6IEZlYXR1cmVkU3RhclNlZWRbXSA9IFtcbiAge1xuICAgIG5hbWU6ICdUYXUgQ2V0aScsXG4gICAgY2F0YWxvZ0lkOiAnSEQgMTA3MDAnLFxuICAgIHR5cGU6ICdHJyxcbiAgICBkaXN0YW5jZUx5OiAxMS45LFxuICAgIHNlY3RvckFuZ2xlOiAyNCxcbiAgICBsdW1pbm9zaXR5OiAwLjUyLFxuICAgIGR1c3RMZXZlbDogMC4wLFxuICAgIHBsYW5ldENsYXNzZXM6IFsnZWFydGgyJywgJ2JhcnJlbiddLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0V0YSBDYXNzaW9wZWlhZSBBJyxcbiAgICBjYXRhbG9nSWQ6ICdIRCA0NjE0JyxcbiAgICB0eXBlOiAnRycsXG4gICAgZGlzdGFuY2VMeTogMTkuMyxcbiAgICBzZWN0b3JBbmdsZTogMzgsXG4gICAgbHVtaW5vc2l0eTogMS4yMyxcbiAgICBkdXN0TGV2ZWw6IDAuMCxcbiAgICBwbGFuZXRDbGFzc2VzOiBbJ2dyZWVuaG91c2UnLCAnZ2FzX2dpYW50J10sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnRGVsdGEgUGF2b25pcycsXG4gICAgY2F0YWxvZ0lkOiAnSEQgMTkwMjQ4JyxcbiAgICB0eXBlOiAnRycsXG4gICAgZGlzdGFuY2VMeTogMTkuOSxcbiAgICBzZWN0b3JBbmdsZTogNTIsXG4gICAgbHVtaW5vc2l0eTogMS4yMixcbiAgICBkdXN0TGV2ZWw6IDAuMSxcbiAgICBwbGFuZXRDbGFzc2VzOiBbJ2VhcnRoMiddLFxuICB9LFxuICB7XG4gICAgbmFtZTogJzgyIEVyaWRhbmknLFxuICAgIGNhdGFsb2dJZDogJ0hEIDIwNzk0JyxcbiAgICB0eXBlOiAnRycsXG4gICAgZGlzdGFuY2VMeTogMTkuNyxcbiAgICBzZWN0b3JBbmdsZTogNjQsXG4gICAgbHVtaW5vc2l0eTogMC42NixcbiAgICBkdXN0TGV2ZWw6IDAuMTIsXG4gICAgcGxhbmV0Q2xhc3NlczogWydlYXJ0aDInLCAnYmFycmVuJ10sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnRXBzaWxvbiBFcmlkYW5pJyxcbiAgICBjYXRhbG9nSWQ6ICdIRCAyMjA0OScsXG4gICAgdHlwZTogJ0snLFxuICAgIGRpc3RhbmNlTHk6IDEwLjUsXG4gICAgc2VjdG9yQW5nbGU6IDc4LFxuICAgIGx1bWlub3NpdHk6IDAuMzQsXG4gICAgZHVzdExldmVsOiAwLjI4LFxuICAgIHBsYW5ldENsYXNzZXM6IFsnYmFycmVuJywgJ2dhc19naWFudCddLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0JldGEgSHlkcmknLFxuICAgIGNhdGFsb2dJZDogJ0hEIDIxNTEnLFxuICAgIHR5cGU6ICdHJyxcbiAgICBkaXN0YW5jZUx5OiAyNC4zLFxuICAgIHNlY3RvckFuZ2xlOiAxMDIsXG4gICAgbHVtaW5vc2l0eTogMy40OSxcbiAgICBkdXN0TGV2ZWw6IDAuMzIsXG4gICAgcGxhbmV0Q2xhc3NlczogWydlYXJ0aDInLCAnZ3JlZW5ob3VzZSddLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ1NpZ21hIERyYWNvbmlzJyxcbiAgICBjYXRhbG9nSWQ6ICdIRCAxODUxNDQnLFxuICAgIHR5cGU6ICdLJyxcbiAgICBkaXN0YW5jZUx5OiAxOC44LFxuICAgIHNlY3RvckFuZ2xlOiAxMjYsXG4gICAgbHVtaW5vc2l0eTogMC40MSxcbiAgICBkdXN0TGV2ZWw6IDAuNDIsXG4gICAgcGxhbmV0Q2xhc3NlczogWydlYXJ0aDInXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdaZXRhIFR1Y2FuYWUnLFxuICAgIGNhdGFsb2dJZDogJ0hEIDE1ODEnLFxuICAgIHR5cGU6ICdHJyxcbiAgICBkaXN0YW5jZUx5OiAyOC4wLFxuICAgIHNlY3RvckFuZ2xlOiAxNDUsXG4gICAgbHVtaW5vc2l0eTogMS4yNixcbiAgICBkdXN0TGV2ZWw6IDAuNTUsXG4gICAgcGxhbmV0Q2xhc3NlczogWydlYXJ0aDInLCAnZ2FzX2dpYW50J10sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnNjEgVmlyZ2luaXMnLFxuICAgIGNhdGFsb2dJZDogJ0hEIDExNTYxNycsXG4gICAgdHlwZTogJ0cnLFxuICAgIGRpc3RhbmNlTHk6IDI3LjksXG4gICAgc2VjdG9yQW5nbGU6IDE2MixcbiAgICBsdW1pbm9zaXR5OiAwLjgzLFxuICAgIGR1c3RMZXZlbDogMC40OCxcbiAgICBwbGFuZXRDbGFzc2VzOiBbJ2dyZWVuaG91c2UnLCAnZWFydGgyJ10sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnQWxwaGEgQ2VudGF1cmkgQScsXG4gICAgY2F0YWxvZ0lkOiAnSEQgMTI4NjIwJyxcbiAgICB0eXBlOiAnRycsXG4gICAgZGlzdGFuY2VMeTogNC4zNyxcbiAgICBzZWN0b3JBbmdsZTogMTc4LFxuICAgIGx1bWlub3NpdHk6IDEuNTIsXG4gICAgZHVzdExldmVsOiAwLjIyLFxuICAgIHBsYW5ldENsYXNzZXM6IFsnZWFydGgyJ10sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnUHJveGltYSBDZW50YXVyaScsXG4gICAgY2F0YWxvZ0lkOiAnR0ogNTUxJyxcbiAgICB0eXBlOiAnTScsXG4gICAgZGlzdGFuY2VMeTogNC4yNCxcbiAgICBzZWN0b3JBbmdsZTogMTgxLFxuICAgIGx1bWlub3NpdHk6IDAuMDAyLFxuICAgIGR1c3RMZXZlbDogMC4xOCxcbiAgICBwbGFuZXRDbGFzc2VzOiBbJ2JhcnJlbiddLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0JldGEgQ29tYWUgQmVyZW5pY2VzJyxcbiAgICBjYXRhbG9nSWQ6ICdIRCAxMTQ3MTAnLFxuICAgIHR5cGU6ICdHJyxcbiAgICBkaXN0YW5jZUx5OiAyOS44LFxuICAgIHNlY3RvckFuZ2xlOiAyMDUsXG4gICAgbHVtaW5vc2l0eTogMS4zNixcbiAgICBkdXN0TGV2ZWw6IDAuNjIsXG4gICAgcGxhbmV0Q2xhc3NlczogWydlYXJ0aDInLCAnYmFycmVuJ10sXG4gIH0sXG5dO1xuXG5jb25zdCBDT05TVEVMTEFUSU9OUyA9IFtcbiAgJ0x5cmFlJyxcbiAgJ0N5Z25pJyxcbiAgJ0FxdWlsYWUnLFxuICAnQ2V0aScsXG4gICdEcmFjb25pcycsXG4gICdFcmlkYW5pJyxcbiAgJ1R1Y2FuYWUnLFxuICAnUGF2b25pcycsXG4gICdIeWRyaScsXG4gICdWaXJnaW5pcycsXG4gICdCb290aXMnLFxuICAnUGVyc2VpJyxcbiAgJ0F1cmlnYWUnLFxuICAnT3Jpb25pcycsXG4gICdDYXNzaW9wLicsXG4gICdDYXJpbmFlJyxcbiAgJ1ZlbGFlJyxcbiAgJ0NydWNpcycsXG5dO1xuXG5jb25zdCBHUkVFSyA9IFtcbiAgJ0FscGhhJyxcbiAgJ0JldGEnLFxuICAnR2FtbWEnLFxuICAnRGVsdGEnLFxuICAnRXBzaWxvbicsXG4gICdaZXRhJyxcbiAgJ0V0YScsXG4gICdUaGV0YScsXG4gICdJb3RhJyxcbiAgJ0thcHBhJyxcbiAgJ0xhbWJkYScsXG4gICdOdScsXG4gICdYaScsXG4gICdPbWljcm9uJyxcbiAgJ1BpJyxcbiAgJ1JobycsXG4gICdTaWdtYScsXG4gICdVcHNpbG9uJyxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVN0YXJDYXRhbG9nKCk6IFN0YXJTeXN0ZW1bXSB7XG4gIGNvbnN0IHJuZyA9IG11bGJlcnJ5MzIoMjA0MjA2KTtcbiAgY29uc3Qgc3RhcnM6IFN0YXJTeXN0ZW1bXSA9IFtdO1xuXG4gIGNvbnN0IGNyZWF0ZVN5c3RlbSA9IChcbiAgICBpbmRleDogbnVtYmVyLFxuICAgIG5hbWU6IHN0cmluZyxcbiAgICBjYXRhbG9nSWQ6IHN0cmluZyxcbiAgICB0eXBlOiBTdGFyVHlwZSxcbiAgICBkaXN0YW5jZUx5OiBudW1iZXIsXG4gICAgc2VjdG9yQW5nbGU6IG51bWJlcixcbiAgICBsdW1pbm9zaXR5OiBudW1iZXIsXG4gICAgZHVzdExldmVsOiBudW1iZXIsXG4gICAgcGxhbmV0Q2xhc3NlczogUGxhbmV0Q2xhc3NbXVxuICApOiBTdGFyU3lzdGVtID0+IHtcbiAgICBjb25zdCBpZCA9IGBzdGFyXyR7aW5kZXggKyAxfWA7XG4gICAgY29uc3QgaHpJbm5lck5vcm0gPSB0eXBlID09PSAnRycgPyAwLjQ0IDogdHlwZSA9PT0gJ0snID8gMC4zNiA6IDAuMjg7XG4gICAgY29uc3QgaHpPdXRlck5vcm0gPSB0eXBlID09PSAnRycgPyAwLjY2IDogdHlwZSA9PT0gJ0snID8gMC41NCA6IDAuNDI7XG4gICAgY29uc3QgbGV0dGVycyA9IFsnYicsICdjJywgJ2QnXTtcblxuICAgIGNvbnN0IHBsYW5ldHMgPSBwbGFuZXRDbGFzc2VzLm1hcCgocENsYXNzLCBwSWR4KSA9PiB7XG4gICAgICBsZXQgb3JiaXROb3JtOiBudW1iZXI7XG4gICAgICBpZiAocENsYXNzID09PSAnZWFydGgyJykge1xuICAgICAgICBvcmJpdE5vcm0gPSBoeklubmVyTm9ybSArIDAuMDQgKyBybmcoKSAqIChoek91dGVyTm9ybSAtIGh6SW5uZXJOb3JtIC0gMC4wOCk7XG4gICAgICB9IGVsc2UgaWYgKHBDbGFzcyA9PT0gJ2dyZWVuaG91c2UnKSB7XG4gICAgICAgIG9yYml0Tm9ybSA9IE1hdGgubWF4KDAuMjQsIGh6SW5uZXJOb3JtIC0gMC4wOCArIHJuZygpICogMC4xMik7XG4gICAgICB9IGVsc2UgaWYgKHBDbGFzcyA9PT0gJ2dhc19naWFudCcpIHtcbiAgICAgICAgb3JiaXROb3JtID0gTWF0aC5taW4oMC44NCwgaHpPdXRlck5vcm0gKyAwLjA4ICsgcm5nKCkgKiAwLjE0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG9yYml0Tm9ybSA9XG4gICAgICAgICAgcElkeCA9PT0gMFxuICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI0LCBoeklubmVyTm9ybSAtIDAuMDYgKyBybmcoKSAqIDAuMTgpXG4gICAgICAgICAgICA6IE1hdGgubWluKDAuODIsIGh6T3V0ZXJOb3JtICsgMC4wNCArIHJuZygpICogMC4xNik7XG4gICAgICB9XG4gICAgICByZXR1cm4gbWFrZVBsYW5ldChcbiAgICAgICAgaWQsXG4gICAgICAgIG5hbWUsXG4gICAgICAgIGxldHRlcnNbcElkeF0sXG4gICAgICAgIHBDbGFzcyxcbiAgICAgICAgK29yYml0Tm9ybS50b0ZpeGVkKDMpLFxuICAgICAgICBoeklubmVyTm9ybSxcbiAgICAgICAgaHpPdXRlck5vcm0sXG4gICAgICAgIGR1c3RMZXZlbCxcbiAgICAgICAgcm5nXG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAgbmFtZSxcbiAgICAgIGNhdGFsb2dJZCxcbiAgICAgIHR5cGUsXG4gICAgICBkaXN0YW5jZUx5OiArZGlzdGFuY2VMeS50b0ZpeGVkKDEpLFxuICAgICAgc2VjdG9yQW5nbGU6IE1hdGgucm91bmQoc2VjdG9yQW5nbGUpICUgMzYwLFxuICAgICAgbHVtaW5vc2l0eTogK2x1bWlub3NpdHkudG9GaXhlZCgyKSxcbiAgICAgIGR1c3RMZXZlbDogK2R1c3RMZXZlbC50b0ZpeGVkKDIpLFxuICAgICAgaHpJbm5lck5vcm0sXG4gICAgICBoek91dGVyTm9ybSxcbiAgICAgIHN0YXR1czogJ3Vuc2Nhbm5lZCcsXG4gICAgICBjb3JvbmFncmFwaERlcGxveWVkOiBmYWxzZSxcbiAgICAgIGV4cG9zdXJlU25yOiAwLFxuICAgICAgcGxhbmV0cyxcbiAgICB9O1xuICB9O1xuXG4gIEZFQVRVUkVEX1NUQVJTLmZvckVhY2goKHNlZWQsIGlkeCkgPT4ge1xuICAgIHN0YXJzLnB1c2goXG4gICAgICBjcmVhdGVTeXN0ZW0oXG4gICAgICAgIGlkeCxcbiAgICAgICAgc2VlZC5uYW1lLFxuICAgICAgICBzZWVkLmNhdGFsb2dJZCxcbiAgICAgICAgc2VlZC50eXBlLFxuICAgICAgICBzZWVkLmRpc3RhbmNlTHksXG4gICAgICAgIHNlZWQuc2VjdG9yQW5nbGUsXG4gICAgICAgIHNlZWQubHVtaW5vc2l0eSxcbiAgICAgICAgc2VlZC5kdXN0TGV2ZWwsXG4gICAgICAgIHNlZWQucGxhbmV0Q2xhc3Nlc1xuICAgICAgKVxuICAgICk7XG4gIH0pO1xuXG4gIC8vIEdlbmVyYXRlIHJlbWFpbmluZyA4OCBzdGFycyB0byByZWFjaCAxMDAgbmVhcmJ5IHRhcmdldHNcbiAgbGV0IGVhcnRoMkNvdW50ID0gc3RhcnMucmVkdWNlKFxuICAgIChhY2MsIHMpID0+IGFjYyArIHMucGxhbmV0cy5maWx0ZXIoKHApID0+IHAudHJ1ZUNsYXNzID09PSAnZWFydGgyJykubGVuZ3RoLFxuICAgIDBcbiAgKTtcblxuICBmb3IgKGxldCBpID0gRkVBVFVSRURfU1RBUlMubGVuZ3RoOyBpIDwgMTAwOyBpKyspIHtcbiAgICBjb25zdCByb2xsID0gcm5nKCk7XG4gICAgY29uc3QgdHlwZTogU3RhclR5cGUgPSByb2xsIDwgMC41NiA/ICdHJyA6IHJvbGwgPCAwLjg0ID8gJ0snIDogJ00nO1xuICAgIGNvbnN0IGRpc3RhbmNlTHkgPSAxMiArIChpIC8gMTAwKSAqIDQ4ICsgcm5nKCkgKiAxNDtcbiAgICBjb25zdCBzZWN0b3JBbmdsZSA9IChpICogMzcuNSArIHJuZygpICogMjUpICUgMzYwO1xuICAgIGNvbnN0IGx1bWlub3NpdHkgPVxuICAgICAgdHlwZSA9PT0gJ0cnXG4gICAgICAgID8gMC42NSArIHJuZygpICogMC45NVxuICAgICAgICA6IHR5cGUgPT09ICdLJ1xuICAgICAgICA/IDAuMTggKyBybmcoKSAqIDAuMzVcbiAgICAgICAgOiAwLjAxICsgcm5nKCkgKiAwLjA3O1xuICAgIGNvbnN0IGR1c3RMZXZlbCA9IE1hdGgubWluKDAuODUsIDAuMTIgKyBybmcoKSAqIDAuNjgpO1xuXG4gICAgY29uc3QgbnVtUGxhbmV0cyA9IHJuZygpIDwgMC41OCA/IDEgOiAyO1xuICAgIGNvbnN0IHBsYW5ldENsYXNzZXM6IFBsYW5ldENsYXNzW10gPSBbXTtcblxuICAgIC8vIEVuc3VyZSByb3VnaGx5IDM0LTM4IEVhcnRoIDIuMCBjYW5kaWRhdGVzIGFjcm9zcyB0aGUgMTAwLXN0YXIgY2F0YWxvZywgbW9zdGx5IGFyb3VuZCBHIGFuZCBLIHN0YXJzXG4gICAgY29uc3QgZWFydGhDaGFuY2UgPSB0eXBlID09PSAnRycgPyAwLjQ0IDogdHlwZSA9PT0gJ0snID8gMC4yOCA6IDAuMDg7XG4gICAgY29uc3Qgd2FudHNFYXJ0aDIgPSBlYXJ0aDJDb3VudCA8IDM4ICYmIHJuZygpIDwgZWFydGhDaGFuY2U7XG5cbiAgICBpZiAod2FudHNFYXJ0aDIpIHtcbiAgICAgIHBsYW5ldENsYXNzZXMucHVzaCgnZWFydGgyJyk7XG4gICAgICBlYXJ0aDJDb3VudCsrO1xuICAgIH1cblxuICAgIGNvbnN0IG90aGVyczogUGxhbmV0Q2xhc3NbXSA9IFsnYmFycmVuJywgJ2dyZWVuaG91c2UnLCAnZ2FzX2dpYW50J107XG4gICAgd2hpbGUgKHBsYW5ldENsYXNzZXMubGVuZ3RoIDwgbnVtUGxhbmV0cykge1xuICAgICAgY29uc3QgcGljayA9IG90aGVyc1tNYXRoLmZsb29yKHJuZygpICogb3RoZXJzLmxlbmd0aCldO1xuICAgICAgaWYgKCFwbGFuZXRDbGFzc2VzLmluY2x1ZGVzKHBpY2spKSB7XG4gICAgICAgIHBsYW5ldENsYXNzZXMucHVzaChwaWNrKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHBsYW5ldENsYXNzZXMucHVzaCgnYmFycmVuJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZ3JlZWsgPSBHUkVFS1tpICUgR1JFRUsubGVuZ3RoXTtcbiAgICBjb25zdCBjb25zdGVsbGF0aW9uID0gQ09OU1RFTExBVElPTlNbKGkgKiAzICsgTWF0aC5mbG9vcihpIC8gMTgpKSAlIENPTlNURUxMQVRJT05TLmxlbmd0aF07XG4gICAgY29uc3Qgc3VmZml4ID0gaSA+PSAzNiA/IGAgJHtNYXRoLmZsb29yKGkgLyAxOCl9YCA6ICcnO1xuICAgIGNvbnN0IG5hbWUgPSBgJHtncmVla30gJHtjb25zdGVsbGF0aW9ufSR7c3VmZml4fWA7XG4gICAgY29uc3QgY2F0YWxvZ0lkID0gYEhXTy0ke1N0cmluZygxMDAwICsgaSAqIDE3KS5zbGljZSgwLCA0KX1gO1xuXG4gICAgc3RhcnMucHVzaChcbiAgICAgIGNyZWF0ZVN5c3RlbShcbiAgICAgICAgaSxcbiAgICAgICAgbmFtZSxcbiAgICAgICAgY2F0YWxvZ0lkLFxuICAgICAgICB0eXBlLFxuICAgICAgICBkaXN0YW5jZUx5LFxuICAgICAgICBzZWN0b3JBbmdsZSxcbiAgICAgICAgbHVtaW5vc2l0eSxcbiAgICAgICAgZHVzdExldmVsLFxuICAgICAgICBwbGFuZXRDbGFzc2VzXG4gICAgICApXG4gICAgKTtcbiAgfVxuXG4gIHJldHVybiBzdGFycztcbn1cbiIsICJpbXBvcnQgeyBFdmVudEVtaXR0ZXIgfSBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBnZW5lcmF0ZVN0YXJDYXRhbG9nIH0gZnJvbSAnLi4vZGF0YS9zdGFycyc7XG5pbXBvcnQge1xuICBDb25jZXB0SWQsXG4gIEV4cG9zdXJlTW9kZSxcbiAgTWlzc2lvblBoYXNlLFxuICBNaXNzaW9uU25hcHNob3QsXG4gIFBsYW5ldENsYXNzLFxuICBQbGFuZXREYXRhLFxuICBTYXZlRGF0YSxcbiAgU3RhclN5c3RlbSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgT2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4vc291bmQnO1xuXG5leHBvcnQgdHlwZSBTdGFyRmlsdGVyID0gJ2FsbCcgfCAnRycgfCAnSycgfCAnTScgfCAncXVldWVkJyB8ICdlYXJ0aDInO1xuZXhwb3J0IHR5cGUgU3RhclNvcnQgPSAncmVjb21tZW5kZWQnIHwgJ2Rpc3RhbmNlJyB8ICdzZWN0b3InO1xuXG5leHBvcnQgaW50ZXJmYWNlIFRvYXN0TWVzc2FnZSB7XG4gIHRleHQ6IHN0cmluZztcbiAgdG9uZTogJ2luZm8nIHwgJ3N1Y2Nlc3MnIHwgJ3dhcm5pbmcnIHwgJ2Rpc2NvdmVyeSc7XG4gIGV4cGlyZXNBdDogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0RWFydGgyQ291bnQ6IDAsXG4gIGJlc3RTY29yZTogMCxcbiAgbWlzc2lvbnNDb21wbGV0ZWQ6IDAsXG4gIHVubG9ja2VkQ29uY2VwdHM6IFtdLFxufTtcblxuY29uc3QgRUFSVEgyX0dPQUwgPSAyNTtcbmNvbnN0IE1JU1NJT05fREFZU19CVURHRVQgPSAxODI1OyAvLyA1LXllYXIgZmxhZ3NoaXAgbWlzc2lvblxuXG5leHBvcnQgY2xhc3MgTWlzc2lvbkNvbnRyb2xsZXIgZXh0ZW5kcyBFdmVudEVtaXR0ZXIge1xuICBwdWJsaWMgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzdGFyczogU3RhclN5c3RlbVtdID0gW107XG4gIHB1YmxpYyBxdWV1ZUlkczogc3RyaW5nW10gPSBbXTtcbiAgcHVibGljIHNlbGVjdGVkU3RhcklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHNlbGVjdGVkUGxhbmV0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgY3VycmVudFNlY3RvckFuZ2xlID0gMjQ7XG5cbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGVhcnRoMkZvdW5kID0gMDtcbiAgcHVibGljIHBsYW5ldHNDaGFyYWN0ZXJpemVkID0gMDtcbiAgcHVibGljIG1pc3Npb25EYXlzRWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBtaXNzaW9uUGhhc2U6IE1pc3Npb25QaGFzZSA9IDE7XG4gIHB1YmxpYyB2aWN0b3J5ID0gZmFsc2U7XG5cbiAgLy8gUmVhbC10aW1lIC8gc2ltdWxhdGVkIGFuaW1hdGlvbnNcbiAgcHVibGljIHRpbWUgPSAwO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBpc1NsZXdpbmcgPSBmYWxzZTtcbiAgcHVibGljIHNsZXdQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgc2xld0R1cmF0aW9uID0gMS4wO1xuXG4gIHB1YmxpYyBjb3JvbmFncmFwaEFuaW0gPSAwOyAvLyAwLi4xIHZpc3VhbCBibGVuZFxuICBwdWJsaWMgaXNFeHBvc2luZyA9IGZhbHNlO1xuICBwdWJsaWMgZXhwb3N1cmVQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgZXhwb3N1cmVEdXJhdGlvbiA9IDEuNDtcbiAgcHJpdmF0ZSBwZW5kaW5nRXhwb3N1cmVNb2RlOiBFeHBvc3VyZU1vZGUgPSAnc2hvcnQnO1xuXG4gIHB1YmxpYyBpc1NjYW5uaW5nID0gZmFsc2U7XG4gIHB1YmxpYyBzY2FuUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHNjYW5EdXJhdGlvbiA9IDEuMjU7XG5cbiAgLy8gRWR1Y2F0aW9uYWwgJiBVSSBzdGF0ZVxuICBwdWJsaWMgdHV0b3JpYWxTdGVwID0gMTsgLy8gMS4uNSBhY3RpdmUsIDAgPSBjb21wbGV0ZWQvc2tpcHBlZFxuICBwdWJsaWMgYWN0aXZlQ29uY2VwdDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBjb25jZXB0UXVldWU6IENvbmNlcHRJZFtdID0gW107XG4gIHB1YmxpYyBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgcHVibGljIGF1dG9Qb3B1cHNFbmFibGVkID0gdHJ1ZTtcblxuICBwdWJsaWMgZmlsdGVyOiBTdGFyRmlsdGVyID0gJ2FsbCc7XG4gIHB1YmxpYyBzb3J0Qnk6IFN0YXJTb3J0ID0gJ3JlY29tbWVuZGVkJztcbiAgcHVibGljIHRvYXN0OiBUb2FzdE1lc3NhZ2UgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGZlZWRiYWNrTm90ZTogeyB0ZXh0OiBzdHJpbmc7IHRvbmU6ICdzdWNjZXNzJyB8ICd3YXJuaW5nJyB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGF1ZGlvOiBPYnNlcnZhdG9yeUF1ZGlvO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGF1ZGlvOiBPYnNlcnZhdG9yeUF1ZGlvKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5zdGFycyA9IGdlbmVyYXRlU3RhckNhdGFsb2coKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0U3RvcmFnZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+Pignc29sYXJfdHdpbl9zYXZlX3YxJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIGJlc3RFYXJ0aDJDb3VudDogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0RWFydGgyQ291bnQpXG4gICAgICAgICAgICA/IE51bWJlcihyYXcuYmVzdEVhcnRoMkNvdW50KVxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gTnVtYmVyKHJhdy5iZXN0U2NvcmUpIDogMCxcbiAgICAgICAgICBtaXNzaW9uc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5taXNzaW9uc0NvbXBsZXRlZClcbiAgICAgICAgICAgID8gTnVtYmVyKHJhdy5taXNzaW9uc0NvbXBsZXRlZClcbiAgICAgICAgICAgIDogMCxcbiAgICAgICAgICB1bmxvY2tlZENvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZENvbmNlcHRzKVxuICAgICAgICAgICAgPyAocmF3LnVubG9ja2VkQ29uY2VwdHMgYXMgQ29uY2VwdElkW10pXG4gICAgICAgICAgICA6IFtdLFxuICAgICAgICB9O1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zYXZlRGF0YS51bmxvY2tlZENvbmNlcHRzKSB7XG4gICAgICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGMpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IHNvbGFyX3R3aW5fc2F2ZV92MTogdGhpcy5idWlsZFNhdmVEYXRhKCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZURhdGEoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgYmVzdEVhcnRoMkNvdW50OiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RFYXJ0aDJDb3VudCwgdGhpcy5lYXJ0aDJGb3VuZCksXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIG1pc3Npb25zQ29tcGxldGVkOiB0aGlzLnNhdmVEYXRhLm1pc3Npb25zQ29tcGxldGVkLFxuICAgICAgdW5sb2NrZWRDb25jZXB0czogQXJyYXkuZnJvbSh0aGlzLnNlZW5Db25jZXB0cyksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHRoaXMuYnVpbGRTYXZlRGF0YSgpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdzb2xhcl90d2luX3NhdmVfdjEnLCB0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld01pc3Npb24oc2tpcFR1dCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29uZmlybScsIDAuNyk7XG5cbiAgICB0aGlzLnN0YXJzID0gZ2VuZXJhdGVTdGFyQ2F0YWxvZygpO1xuICAgIHRoaXMucXVldWVJZHMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkU3RhcklkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmV0SWQgPSBudWxsO1xuICAgIHRoaXMuY3VycmVudFNlY3RvckFuZ2xlID0gMjQ7XG5cbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmVhcnRoMkZvdW5kID0gMDtcbiAgICB0aGlzLnBsYW5ldHNDaGFyYWN0ZXJpemVkID0gMDtcbiAgICB0aGlzLm1pc3Npb25EYXlzRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5taXNzaW9uUGhhc2UgPSAxO1xuICAgIHRoaXMudmljdG9yeSA9IGZhbHNlO1xuXG4gICAgdGhpcy5pc1NsZXdpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNsZXdQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5jb3JvbmFncmFwaEFuaW0gPSAwO1xuICAgIHRoaXMuaXNFeHBvc2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZXhwb3N1cmVQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5pc1NjYW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy5zY2FuUHJvZ3Jlc3MgPSAwO1xuXG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBza2lwVHV0ID8gMCA6IDE7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuZmVlZGJhY2tOb3RlID0gbnVsbDtcbiAgICB0aGlzLmZpbHRlciA9ICdhbGwnO1xuICAgIHRoaXMuc29ydEJ5ID0gJ3JlY29tbWVuZGVkJztcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgc2tpcFR1dFxuICAgICAgICA/ICdIYWJpdGFibGUgV29ybGRzIE9ic2VydmF0b3J5IG9ubGluZSEgU2VsZWN0IGEgbmVhcmJ5IHN0YXIgdG8gYmVnaW4uJ1xuICAgICAgICA6ICdXZWxjb21lLCBNaXNzaW9uIEFyY2hpdGVjdCEgRm9sbG93IFN0ZXAgMSBpbiB0aGUgVGFyZ2V0IFF1ZXVlIG9uIHRoZSBsZWZ0LicsXG4gICAgICAnaW5mbydcbiAgICApO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VsZWN0ZWRTdGFyKCk6IFN0YXJTeXN0ZW0gfCBudWxsIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRTdGFySWQpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLnN0YXJzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuc2VsZWN0ZWRTdGFySWQpID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VsZWN0ZWRQbGFuZXQoKTogUGxhbmV0RGF0YSB8IG51bGwge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldFNlbGVjdGVkU3RhcigpO1xuICAgIGlmICghc3RhciB8fCAhdGhpcy5zZWxlY3RlZFBsYW5ldElkKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gc3Rhci5wbGFuZXRzLmZpbmQoKHApID0+IHAuaWQgPT09IHRoaXMuc2VsZWN0ZWRQbGFuZXRJZCkgPz8gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGFyc1N1cnZleWVkQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zdGFycy5maWx0ZXIoXG4gICAgICAocykgPT5cbiAgICAgICAgcy5zdGF0dXMgPT09ICdpbWFnZWQnIHx8XG4gICAgICAgIHMuc3RhdHVzID09PSAnY2hhcmFjdGVyaXplZCcgfHxcbiAgICAgICAgcy5zdGF0dXMgPT09ICdlYXJ0aDJfZm91bmQnXG4gICAgKS5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZVNsZXdEYXlzKHRhcmdldFN0YXI6IFN0YXJTeXN0ZW0pOiBudW1iZXIge1xuICAgIGlmICh0aGlzLm1pc3Npb25QaGFzZSA9PT0gMSkgcmV0dXJuIDE7XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHRhcmdldFN0YXIuc2VjdG9yQW5nbGUgLSB0aGlzLmN1cnJlbnRTZWN0b3JBbmdsZSk7XG4gICAgY29uc3QgYXJjID0gTWF0aC5taW4oZGlmZiwgMzYwIC0gZGlmZik7XG4gICAgcmV0dXJuIE1hdGgubWF4KDEsIE1hdGgucm91bmQoMSArIChhcmMgLyAxODApICogOSkpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVF1ZXVlU3RhcihzdGFySWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLnN0YXJzLmZpbmQoKHMpID0+IHMuaWQgPT09IHN0YXJJZCk7XG4gICAgaWYgKCFzdGFyKSByZXR1cm47XG4gICAgY29uc3QgaWR4ID0gdGhpcy5xdWV1ZUlkcy5pbmRleE9mKHN0YXJJZCk7XG4gICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICB0aGlzLnF1ZXVlSWRzLnNwbGljZShpZHgsIDEpO1xuICAgICAgaWYgKHN0YXIuc3RhdHVzID09PSAncXVldWVkJykgc3Rhci5zdGF0dXMgPSAndW5zY2FubmVkJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2VsZWN0JywgMC41KTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMucXVldWVJZHMubGVuZ3RoID49IDUpIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1RhcmdldCBxdWV1ZSBob2xkcyB1cCB0byA1IHByaW9yaXR5IHN0YXJzIGF0IG9uY2UuJywgJ3dhcm5pbmcnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5xdWV1ZUlkcy5wdXNoKHN0YXJJZCk7XG4gICAgICBpZiAoc3Rhci5zdGF0dXMgPT09ICd1bnNjYW5uZWQnKSBzdGFyLnN0YXR1cyA9ICdxdWV1ZWQnO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWxlY3QnLCAwLjY1KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RTdGFyKHN0YXJJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5pc0V4cG9zaW5nIHx8IHRoaXMuaXNTY2FubmluZykge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1dhaXQgZm9yIHRoZSBjdXJyZW50IG9ic2VydmF0aW9uIHRvIGZpbmlzaCBiZWZvcmUgc2xld2luZy4nLCAnd2FybmluZycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXIgPSB0aGlzLnN0YXJzLmZpbmQoKHMpID0+IHMuaWQgPT09IHN0YXJJZCk7XG4gICAgaWYgKCFzdGFyKSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAvLyBSZW1vdmUgZnJvbSBxdWV1ZSBpZiBxdWV1ZWRcbiAgICBjb25zdCBxSWR4ID0gdGhpcy5xdWV1ZUlkcy5pbmRleE9mKHN0YXJJZCk7XG4gICAgaWYgKHFJZHggPj0gMCkgdGhpcy5xdWV1ZUlkcy5zcGxpY2UocUlkeCwgMSk7XG5cbiAgICBjb25zdCBhbHJlYWR5U2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkU3RhcklkID09PSBzdGFySWQ7XG4gICAgdGhpcy5zZWxlY3RlZFN0YXJJZCA9IHN0YXJJZDtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmV0SWQgPVxuICAgICAgc3Rhci5wbGFuZXRzLmZpbmQoKHApID0+IHAuZGlzY292ZXJlZCAmJiBwLmNsYXNzaWZpZWRBcyA9PT0gbnVsbCk/LmlkID8/XG4gICAgICBzdGFyLnBsYW5ldHMuZmluZCgocCkgPT4gcC5kaXNjb3ZlcmVkKT8uaWQgPz9cbiAgICAgIG51bGw7XG4gICAgdGhpcy5mZWVkYmFja05vdGUgPSBudWxsO1xuXG4gICAgaWYgKCFhbHJlYWR5U2VsZWN0ZWQpIHtcbiAgICAgIGNvbnN0IHNsZXdEYXlzID0gdGhpcy5jb21wdXRlU2xld0RheXMoc3Rhcik7XG4gICAgICB0aGlzLmFkdmFuY2VNaXNzaW9uRGF5cyhzbGV3RGF5cyk7XG4gICAgICB0aGlzLmN1cnJlbnRTZWN0b3JBbmdsZSA9IHN0YXIuc2VjdG9yQW5nbGU7XG5cbiAgICAgIHRoaXMuaXNTbGV3aW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2xld1Byb2dyZXNzID0gMDtcbiAgICAgIHRoaXMuc2xld0R1cmF0aW9uID0gdGhpcy5taXNzaW9uUGhhc2UgPT09IDEgPyAwLjY1IDogTWF0aC5taW4oMS4zLCAwLjU1ICsgc2xld0RheXMgKiAwLjA3KTtcbiAgICAgIHRoaXMuY29yb25hZ3JhcGhBbmltID0gc3Rhci5jb3JvbmFncmFwaERlcGxveWVkID8gMSA6IDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NsZXcnLCAwLjY1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWxlY3QnLCAwLjYpO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgRy1zdGFyIGNvbmNlcHQgb24gZmlyc3QgRy1zdGFyIHNlbGVjdGlvblxuICAgIGlmIChzdGFyLnR5cGUgPT09ICdHJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnZ19zdGFyJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1pc3Npb25QaGFzZSA+PSAzICYmIHN0YXIuZHVzdExldmVsID49IDAuMzUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2R1c3QnKTtcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIFR1dG9yaWFsIFN0ZXAgMSAtPiAyXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3ROZXh0UXVldWVkU3RhcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5xdWV1ZUlkcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNlbGVjdFN0YXIodGhpcy5xdWV1ZUlkc1swXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIE90aGVyd2lzZSBwaWNrIG5lYXJlc3QgdW5zY2FubmVkIEcgb3IgSyBzdGFyXG4gICAgY29uc3QgbmV4dCA9IHRoaXMuc3RhcnMuZmluZCgocykgPT4gcy5zdGF0dXMgPT09ICd1bnNjYW5uZWQnICYmIHMudHlwZSAhPT0gJ00nKVxuICAgICAgPz8gdGhpcy5zdGFycy5maW5kKChzKSA9PiBzLnN0YXR1cyA9PT0gJ3Vuc2Nhbm5lZCcpO1xuICAgIGlmIChuZXh0KSB7XG4gICAgICB0aGlzLnNlbGVjdFN0YXIobmV4dC5pZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRlcGxveUNvcm9uYWdyYXBoKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldFNlbGVjdGVkU3RhcigpO1xuICAgIGlmICghc3RhciB8fCB0aGlzLmlzU2xld2luZykgcmV0dXJuO1xuICAgIGlmIChzdGFyLmNvcm9uYWdyYXBoRGVwbG95ZWQpIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzdGFyLmNvcm9uYWdyYXBoRGVwbG95ZWQgPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29yb25hZ3JhcGgnLCAwLjc1KTtcblxuICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2Nvcm9uYWdyYXBoJyk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnY29udHJhc3QnKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgYENvcm9uYWdyYXBoIGVuZ2FnZWQgb24gJHtzdGFyLm5hbWV9ISAxMC1iaWxsaW9uLXRvLTEgc3RhcmxpZ2h0IGdsYXJlIHN1cHByZXNzZWQuYCxcbiAgICAgICdpbmZvJ1xuICAgICk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEV4cG9zdXJlKG1vZGU6IEV4cG9zdXJlTW9kZSk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldFNlbGVjdGVkU3RhcigpO1xuICAgIGlmICghc3RhciB8fCB0aGlzLmlzU2xld2luZyB8fCB0aGlzLmlzRXhwb3NpbmcgfHwgdGhpcy5pc1NjYW5uaW5nKSByZXR1cm47XG4gICAgaWYgKCFzdGFyLmNvcm9uYWdyYXBoRGVwbG95ZWQpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdEZXBsb3kgdGhlIENvcm9uYWdyYXBoIE1hc2sgZmlyc3QgdG8gYmxvY2sgYmxpbmRpbmcgc3RhcmxpZ2h0IScsICd3YXJuaW5nJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJywgMC42KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5wZW5kaW5nRXhwb3N1cmVNb2RlID0gbW9kZTtcbiAgICB0aGlzLmlzRXhwb3NpbmcgPSB0cnVlO1xuICAgIHRoaXMuZXhwb3N1cmVQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5leHBvc3VyZUR1cmF0aW9uID0gbW9kZSA9PT0gJ3Nob3J0JyA/IDAuOTUgOiBtb2RlID09PSAnZGVlcCcgPyAxLjQ1IDogMS45O1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2VsZWN0JywgMC43KTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdzbnInKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hFeHBvc3VyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5nZXRTZWxlY3RlZFN0YXIoKTtcbiAgICB0aGlzLmlzRXhwb3NpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmV4cG9zdXJlUHJvZ3Jlc3MgPSAwO1xuICAgIGlmICghc3RhcikgcmV0dXJuO1xuXG4gICAgY29uc3QgZGF5c0Nvc3QgPVxuICAgICAgdGhpcy5wZW5kaW5nRXhwb3N1cmVNb2RlID09PSAnc2hvcnQnXG4gICAgICAgID8gMTBcbiAgICAgICAgOiB0aGlzLnBlbmRpbmdFeHBvc3VyZU1vZGUgPT09ICdkZWVwJ1xuICAgICAgICA/IDI0XG4gICAgICAgIDogNDA7XG4gICAgdGhpcy5hZHZhbmNlTWlzc2lvbkRheXMoZGF5c0Nvc3QpO1xuXG4gICAgY29uc3QgYmFzZUdhaW4gPVxuICAgICAgdGhpcy5wZW5kaW5nRXhwb3N1cmVNb2RlID09PSAnc2hvcnQnXG4gICAgICAgID8gMzhcbiAgICAgICAgOiB0aGlzLnBlbmRpbmdFeHBvc3VyZU1vZGUgPT09ICdkZWVwJ1xuICAgICAgICA/IDcyXG4gICAgICAgIDogOTg7XG4gICAgY29uc3QgZHVzdFBlbmFsdHkgPSB0aGlzLm1pc3Npb25QaGFzZSA+PSAzID8gc3Rhci5kdXN0TGV2ZWwgKiAwLjQyIDogc3Rhci5kdXN0TGV2ZWwgKiAwLjE1O1xuICAgIGNvbnN0IGRpc3RQZW5hbHR5ID0gTWF0aC5tYXgoMCwgKHN0YXIuZGlzdGFuY2VMeSAtIDIwKSAqIDAuMDA0KTtcbiAgICBjb25zdCBlZmZlY3RpdmVHYWluID0gTWF0aC5yb3VuZChiYXNlR2FpbiAqIE1hdGgubWF4KDAuNDUsIDEgLSBkdXN0UGVuYWx0eSAtIGRpc3RQZW5hbHR5KSk7XG5cbiAgICBzdGFyLmV4cG9zdXJlU25yID0gTWF0aC5taW4oMTAwLCBzdGFyLmV4cG9zdXJlU25yICsgZWZmZWN0aXZlR2Fpbik7XG5cbiAgICBsZXQgbmV3bHlSZXZlYWxlZCA9IDA7XG4gICAgbGV0IGh6Rm91bmQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc3Rhci5wbGFuZXRzKSB7XG4gICAgICBpZiAoIXAuZGlzY292ZXJlZCAmJiBzdGFyLmV4cG9zdXJlU25yID49IHAubWluU25yVG9SZXZlYWwpIHtcbiAgICAgICAgcC5kaXNjb3ZlcmVkID0gdHJ1ZTtcbiAgICAgICAgbmV3bHlSZXZlYWxlZCsrO1xuICAgICAgICBpZiAocC5pbkhhYml0YWJsZVpvbmUpIGh6Rm91bmQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHAuc3BlY3RyYVNjYW5uZWQpIHtcbiAgICAgICAgcC5zcGVjdHJhU25yID0gTWF0aC5tYXgocC5zcGVjdHJhU25yLCBzdGFyLmV4cG9zdXJlU25yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc3Rhci5zdGF0dXMgPT09ICd1bnNjYW5uZWQnIHx8IHN0YXIuc3RhdHVzID09PSAncXVldWVkJykge1xuICAgICAgc3Rhci5zdGF0dXMgPSAnaW1hZ2VkJztcbiAgICB9XG5cbiAgICAvLyBBdXRvLXNlbGVjdCBmaXJzdCBkaXNjb3ZlcmVkIHVuY2xhc3NpZmllZCBwbGFuZXQgZm9yIGNvbnZlbmllbmNlXG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkUGxhbmV0SWQpIHtcbiAgICAgIGNvbnN0IGZpcnN0RGlzY292ZXJlZCA9XG4gICAgICAgIHN0YXIucGxhbmV0cy5maW5kKChwKSA9PiBwLmRpc2NvdmVyZWQgJiYgIXAuY2xhc3NpZmllZEFzKSA/P1xuICAgICAgICBzdGFyLnBsYW5ldHMuZmluZCgocCkgPT4gcC5kaXNjb3ZlcmVkKTtcbiAgICAgIGlmIChmaXJzdERpc2NvdmVyZWQpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBsYW5ldElkID0gZmlyc3REaXNjb3ZlcmVkLmlkO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZXhwb3N1cmVfZG9uZScsIDAuNzUpO1xuXG4gICAgaWYgKG5ld2x5UmV2ZWFsZWQgPiAwKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgYEV4cG9zdXJlIGNvbXBsZXRlIChTTlIgJHtzdGFyLmV4cG9zdXJlU25yfSkhIFJldmVhbGVkICR7bmV3bHlSZXZlYWxlZH0gb3JiaXRpbmcgZXhvcGxhbmV0JHtuZXdseVJldmVhbGVkID4gMSA/ICdzJyA6ICcnfS5gLFxuICAgICAgICAnc3VjY2VzcydcbiAgICAgICk7XG4gICAgICBpZiAoaHpGb3VuZCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdoYWJpdGFibGVfem9uZScpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHN0YXIucGxhbmV0cy5zb21lKChwKSA9PiAhcC5kaXNjb3ZlcmVkKSkge1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIGBTTlIgcmVhY2hlZCAke3N0YXIuZXhwb3N1cmVTbnJ9LiBGYWludCBzaWduYWwgZGV0ZWN0ZWQgXHUyMDE0IHJ1biBhIERlZXAgRXhwb3N1cmUgdG8gcmVzb2x2ZSBoaWRkZW4gcGxhbmV0cyFgLFxuICAgICAgICAnaW5mbydcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgRXhwb3N1cmUgYm9vc3RlZCBTTlIgdG8gJHtzdGFyLmV4cG9zdXJlU25yfSBmb3IgY2xlYXJlciBzcGVjdHJhbCByZWFkaW5ncyFgLFxuICAgICAgICAnaW5mbydcbiAgICAgICk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMgJiYgc3Rhci5wbGFuZXRzLnNvbWUoKHApID0+IHAuZGlzY292ZXJlZCkpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0UGxhbmV0KHBsYW5ldElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5nZXRTZWxlY3RlZFN0YXIoKTtcbiAgICBpZiAoIXN0YXIpIHJldHVybjtcbiAgICBjb25zdCBwbGFuZXQgPSBzdGFyLnBsYW5ldHMuZmluZCgocCkgPT4gcC5pZCA9PT0gcGxhbmV0SWQgJiYgcC5kaXNjb3ZlcmVkKTtcbiAgICBpZiAoIXBsYW5ldCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zZWxlY3RlZFBsYW5ldElkID0gcGxhbmV0LmlkO1xuICAgIHRoaXMuZmVlZGJhY2tOb3RlID0gbnVsbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NlbGVjdCcsIDAuNjUpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgcnVuU3BlY3RyYWxTY2FuKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldFNlbGVjdGVkU3RhcigpO1xuICAgIGNvbnN0IHBsYW5ldCA9IHRoaXMuZ2V0U2VsZWN0ZWRQbGFuZXQoKTtcbiAgICBpZiAoIXN0YXIgfHwgIXBsYW5ldCB8fCAhcGxhbmV0LmRpc2NvdmVyZWQgfHwgdGhpcy5pc1NjYW5uaW5nIHx8IHRoaXMuaXNFeHBvc2luZykgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuaXNTY2FubmluZyA9IHRydWU7XG4gICAgdGhpcy5zY2FuUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc2NhbkR1cmF0aW9uID0gMS4wNTtcbiAgICB0aGlzLmZlZWRiYWNrTm90ZSA9IG51bGw7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzY2FuJywgMC43Mik7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnc3BlY3RyYScpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNwZWN0cmFsU2NhbigpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5nZXRTZWxlY3RlZFN0YXIoKTtcbiAgICBjb25zdCBwbGFuZXQgPSB0aGlzLmdldFNlbGVjdGVkUGxhbmV0KCk7XG4gICAgdGhpcy5pc1NjYW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy5zY2FuUHJvZ3Jlc3MgPSAxO1xuICAgIGlmICghc3RhciB8fCAhcGxhbmV0KSByZXR1cm47XG5cbiAgICB0aGlzLmFkdmFuY2VNaXNzaW9uRGF5cyg2KTtcbiAgICBwbGFuZXQuc3BlY3RyYVNjYW5uZWQgPSB0cnVlO1xuICAgIHBsYW5ldC5zcGVjdHJhU25yID0gTWF0aC5tYXgocGxhbmV0LnNwZWN0cmFTbnIsIHN0YXIuZXhwb3N1cmVTbnIpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZXhwb3N1cmVfZG9uZScsIDAuNik7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNTtcbiAgICB9XG5cbiAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgIGBTcGVjdHJ1bSBjYXB0dXJlZCBmb3IgJHtwbGFuZXQubmFtZX0hIFJldmlldyBPXHUyMDgyLCBIXHUyMDgyTyAmIENIXHUyMDg0IGRpcHMgYW5kIGNsYXNzaWZ5IHRoaXMgd29ybGQuYCxcbiAgICAgICdpbmZvJ1xuICAgICk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGFzc2lmeVBsYW5ldChjaG9pY2U6IFBsYW5ldENsYXNzKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuZ2V0U2VsZWN0ZWRTdGFyKCk7XG4gICAgY29uc3QgcGxhbmV0ID0gdGhpcy5nZXRTZWxlY3RlZFBsYW5ldCgpO1xuICAgIGlmICghc3RhciB8fCAhcGxhbmV0IHx8ICFwbGFuZXQuc3BlY3RyYVNjYW5uZWQpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdSdW4gYSBTcGVjdHJhbCBTY2FuIGZpcnN0IHRvIGluc3BlY3QgdGhlIGF0bW9zcGhlcmUhJywgJ3dhcm5pbmcnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHBsYW5ldC5jbGFzc2lmaWVkQXMgIT09IG51bGwpIHJldHVybjtcblxuICAgIGlmIChjaG9pY2UgPT09IHBsYW5ldC50cnVlQ2xhc3MpIHtcbiAgICAgIHBsYW5ldC5jbGFzc2lmaWVkQXMgPSBjaG9pY2U7XG4gICAgICBwbGFuZXQuY2xhc3NpZmljYXRpb25Db3JyZWN0ID0gdHJ1ZTtcbiAgICAgIHRoaXMucGxhbmV0c0NoYXJhY3Rlcml6ZWQrKztcblxuICAgICAgaWYgKGNob2ljZSA9PT0gJ2VhcnRoMicpIHtcbiAgICAgICAgdGhpcy5lYXJ0aDJGb3VuZCsrO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICAgICAgc3Rhci5zdGF0dXMgPSAnZWFydGgyX2ZvdW5kJztcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkaXNjb3ZlcnknLCAwLjg1KTtcbiAgICAgICAgdGhpcy5mZWVkYmFja05vdGUgPSB7XG4gICAgICAgICAgdGV4dDogYEVBUlRIIDIuMCBDQU5ESURBVEUgQ09ORklSTUVEISAke3BsYW5ldC5oaW50VGV4dH1gLFxuICAgICAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgICAgYEVBUlRIIDIuMCBESVNDT1ZFUkVEOiAke3BsYW5ldC5uYW1lfSEgKCR7dGhpcy5lYXJ0aDJGb3VuZH0vJHtFQVJUSDJfR09BTH0gR29hbClgLFxuICAgICAgICAgICdkaXNjb3ZlcnknXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEyMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjb25maXJtJywgMC43NSk7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tOb3RlID0ge1xuICAgICAgICAgIHRleHQ6IGBBY2N1cmF0ZSBjbGFzc2lmaWNhdGlvbiEgJHtwbGFuZXQuaGludFRleHR9YCxcbiAgICAgICAgICB0b25lOiAnc3VjY2VzcycsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KGBDYXRhbG9nZWQgJHtwbGFuZXQubmFtZX0gY2xlYW5seSAoKzEyMCBwdHMpLmAsICdzdWNjZXNzJyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSBzdGFyIHN0YXR1cyBpZiBhbGwgcGxhbmV0cyBjaGFyYWN0ZXJpemVkXG4gICAgICBpZiAoXG4gICAgICAgIHN0YXIuc3RhdHVzICE9PSAnZWFydGgyX2ZvdW5kJyAmJlxuICAgICAgICBzdGFyLnBsYW5ldHMuZXZlcnkoKHApID0+IHAuY2xhc3NpZmllZEFzICE9PSBudWxsKVxuICAgICAgKSB7XG4gICAgICAgIHN0YXIuc3RhdHVzID0gJ2NoYXJhY3Rlcml6ZWQnO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSB0dXRvcmlhbCBpZiBvbiBzdGVwIDVcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gNSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICAgICdUdXRvcmlhbCBjb21wbGV0ZSEgWW91IGFyZSByZWFkeSB0byBsZWFkIHRoZSAyNS1Xb3JsZCBGbGFnc2hpcCBTdXJ2ZXkhJyxcbiAgICAgICAgICAnZGlzY292ZXJ5J1xuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBNaXNzaW9uIFBoYXNlIHByb2dyZXNzaW9uXG4gICAgICBpZiAodGhpcy5taXNzaW9uUGhhc2UgPT09IDEgJiYgdGhpcy5wbGFuZXRzQ2hhcmFjdGVyaXplZCA+PSAyKSB7XG4gICAgICAgIHRoaXMubWlzc2lvblBoYXNlID0gMjtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnc2xld190aW1lJyk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICAgICdQaGFzZSAyIFVubG9ja2VkOiBUZWxlc2NvcGUgU2xldyBUaW1lIG5vdyBhY3RpdmUgXHUyMDE0IGdyb3VwIG5lYXJieSBzdGFyIHNlY3RvcnMhJyxcbiAgICAgICAgICAnaW5mbydcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5taXNzaW9uUGhhc2UgPT09IDIgJiYgdGhpcy5wbGFuZXRzQ2hhcmFjdGVyaXplZCA+PSA1KSB7XG4gICAgICAgIHRoaXMubWlzc2lvblBoYXNlID0gMztcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnZHVzdCcpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgICAnUGhhc2UgMyBVbmxvY2tlZDogRXhvem9kaWFjYWwgRHVzdCBhY3RpdmUgXHUyMDE0IHVzZSBEZWVwIEV4cG9zdXJlcyBvbiBkdXN0eSB0YXJnZXRzIScsXG4gICAgICAgICAgJ2luZm8nXG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcblxuICAgICAgLy8gQ2hlY2sgVmljdG9yeSAoMjUgRWFydGggMi4wIGNhbmRpZGF0ZXMhKVxuICAgICAgaWYgKHRoaXMuZWFydGgyRm91bmQgPj0gRUFSVEgyX0dPQUwpIHtcbiAgICAgICAgdGhpcy52aWN0b3J5ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5taXNzaW9uc0NvbXBsZXRlZCsrO1xuICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAxNSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJywgMC43KTtcbiAgICAgIHRoaXMuZmVlZGJhY2tOb3RlID0ge1xuICAgICAgICB0ZXh0OiBgTm90IHF1aXRlISBMb29rIGNsb3NlbHk6ICR7cGxhbmV0LmlzUm9ja3kgPyAnUm9ja3knIDogJ0h1Z2UgR2FzJ30gKCR7cGxhbmV0LnJhZGl1c0VhcnRofSBSXHUyMjk1KSwgJHtwbGFuZXQudGVtcEt9IEssIGFuZCBjaGVjayB0aGUgT1x1MjA4MiAvIEhcdTIwODJPIC8gQ0hcdTIwODQgZGlwcy5gLFxuICAgICAgICB0b25lOiAnd2FybmluZycsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VNaXNzaW9uRGF5cyhkYXlzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25EYXlzRWxhcHNlZCArPSBkYXlzO1xuICAgIGlmICh0aGlzLm1pc3Npb25EYXlzRWxhcHNlZCA+PSBNSVNTSU9OX0RBWVNfQlVER0VUICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMubWlzc2lvbkRheXNFbGFwc2VkID0gTUlTU0lPTl9EQVlTX0JVREdFVDtcbiAgICAgIHRoaXMudmljdG9yeSA9IHRoaXMuZWFydGgyRm91bmQgPj0gRUFSVEgyX0dPQUw7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDb25jZXB0KGlkOiBDb25jZXB0SWQsIGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIWZvcmNlICYmICh0aGlzLnNlZW5Db25jZXB0cy5oYXMoaWQpIHx8ICF0aGlzLmF1dG9Qb3B1cHNFbmFibGVkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdCA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gaWQ7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BvcHVwJywgMC41NSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgIT09IGlkICYmICF0aGlzLmNvbmNlcHRRdWV1ZS5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goaWQpO1xuICAgIH1cbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKSA/PyBudWxsO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWxlY3QnLCAwLjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWxlY3QnLCAwLjUpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWxlY3QnLCAwLjUpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICB0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnd2FybmluZycgfCAnZGlzY292ZXJ5J1xuICApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0ID0ge1xuICAgICAgdGV4dCxcbiAgICAgIHRvbmUsXG4gICAgICBleHBpcmVzQXQ6IHRoaXMudGltZSArIDUuMCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldEZpbHRlcmVkU3RhcnMoKTogU3RhclN5c3RlbVtdIHtcbiAgICBsZXQgbGlzdCA9IHRoaXMuc3RhcnMuc2xpY2UoKTtcbiAgICBpZiAodGhpcy5maWx0ZXIgPT09ICdHJyB8fCB0aGlzLmZpbHRlciA9PT0gJ0snIHx8IHRoaXMuZmlsdGVyID09PSAnTScpIHtcbiAgICAgIGxpc3QgPSBsaXN0LmZpbHRlcigocykgPT4gcy50eXBlID09PSB0aGlzLmZpbHRlcik7XG4gICAgfSBlbHNlIGlmICh0aGlzLmZpbHRlciA9PT0gJ3F1ZXVlZCcpIHtcbiAgICAgIGxpc3QgPSBsaXN0LmZpbHRlcigocykgPT4gdGhpcy5xdWV1ZUlkcy5pbmNsdWRlcyhzLmlkKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmZpbHRlciA9PT0gJ2VhcnRoMicpIHtcbiAgICAgIGxpc3QgPSBsaXN0LmZpbHRlcigocykgPT4gcy5zdGF0dXMgPT09ICdlYXJ0aDJfZm91bmQnKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zb3J0QnkgPT09ICdkaXN0YW5jZScpIHtcbiAgICAgIGxpc3Quc29ydCgoYSwgYikgPT4gYS5kaXN0YW5jZUx5IC0gYi5kaXN0YW5jZUx5KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc29ydEJ5ID09PSAnc2VjdG9yJykge1xuICAgICAgY29uc3QgYXJjRGlzdCA9IChhbmc6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmFicyhhbmcgLSB0aGlzLmN1cnJlbnRTZWN0b3JBbmdsZSk7XG4gICAgICAgIHJldHVybiBNYXRoLm1pbihkLCAzNjAgLSBkKTtcbiAgICAgIH07XG4gICAgICBsaXN0LnNvcnQoKGEsIGIpID0+IGFyY0Rpc3QoYS5zZWN0b3JBbmdsZSkgLSBhcmNEaXN0KGIuc2VjdG9yQW5nbGUpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVjb21tZW5kZWQ6IGtlZXAgZmVhdHVyZWQgc3RhcnRlciBvcmRlciBmaXJzdCwgcHJpb3JpdGl6ZSB1bnNjYW5uZWQgRy9LIG5lYXJieSBzdGFyc1xuICAgICAgbGlzdC5zb3J0KChhLCBiKSA9PiB7XG4gICAgICAgIGNvbnN0IGFEb25lID0gYS5zdGF0dXMgPT09ICdjaGFyYWN0ZXJpemVkJyB8fCBhLnN0YXR1cyA9PT0gJ2VhcnRoMl9mb3VuZCcgPyAxIDogMDtcbiAgICAgICAgY29uc3QgYkRvbmUgPSBiLnN0YXR1cyA9PT0gJ2NoYXJhY3Rlcml6ZWQnIHx8IGIuc3RhdHVzID09PSAnZWFydGgyX2ZvdW5kJyA/IDEgOiAwO1xuICAgICAgICBpZiAoYURvbmUgIT09IGJEb25lKSByZXR1cm4gYURvbmUgLSBiRG9uZTtcbiAgICAgICAgY29uc3QgYUlkeCA9IE51bWJlcihhLmlkLnNwbGl0KCdfJylbMV0pO1xuICAgICAgICBjb25zdCBiSWR4ID0gTnVtYmVyKGIuaWQuc3BsaXQoJ18nKVsxXSk7XG4gICAgICAgIHJldHVybiBhSWR4IC0gYklkeDtcbiAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbGlzdDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIGlmICh0aGlzLnRvYXN0ICYmIHRoaXMudGltZSA+PSB0aGlzLnRvYXN0LmV4cGlyZXNBdCkge1xuICAgICAgdGhpcy50b2FzdCA9IG51bGw7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0Q2hhbmdlJyk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RhciA9IHRoaXMuZ2V0U2VsZWN0ZWRTdGFyKCk7XG5cbiAgICAvLyBTbW9vdGggY29yb25hZ3JhcGggYW5pbWF0aW9uXG4gICAgY29uc3QgdGFyZ2V0TWFzayA9IHN0YXI/LmNvcm9uYWdyYXBoRGVwbG95ZWQgPyAxIDogMDtcbiAgICBpZiAoTWF0aC5hYnModGhpcy5jb3JvbmFncmFwaEFuaW0gLSB0YXJnZXRNYXNrKSA+IDAuMDA1KSB7XG4gICAgICBjb25zdCByYXRlID0gMi42O1xuICAgICAgaWYgKHRoaXMuY29yb25hZ3JhcGhBbmltIDwgdGFyZ2V0TWFzaykge1xuICAgICAgICB0aGlzLmNvcm9uYWdyYXBoQW5pbSA9IE1hdGgubWluKHRhcmdldE1hc2ssIHRoaXMuY29yb25hZ3JhcGhBbmltICsgY2xhbXBlZER0ICogcmF0ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNvcm9uYWdyYXBoQW5pbSA9IE1hdGgubWF4KHRhcmdldE1hc2ssIHRoaXMuY29yb25hZ3JhcGhBbmltIC0gY2xhbXBlZER0ICogcmF0ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaXNTbGV3aW5nKSB7XG4gICAgICB0aGlzLnNsZXdQcm9ncmVzcyArPSBjbGFtcGVkRHQgLyB0aGlzLnNsZXdEdXJhdGlvbjtcbiAgICAgIGlmICh0aGlzLnNsZXdQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuaXNTbGV3aW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2xld1Byb2dyZXNzID0gMTtcbiAgICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc0V4cG9zaW5nKSB7XG4gICAgICB0aGlzLmV4cG9zdXJlUHJvZ3Jlc3MgKz0gY2xhbXBlZER0IC8gdGhpcy5leHBvc3VyZUR1cmF0aW9uO1xuICAgICAgaWYgKHRoaXMuZXhwb3N1cmVQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuZmluaXNoRXhwb3N1cmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc1NjYW5uaW5nKSB7XG4gICAgICB0aGlzLnNjYW5Qcm9ncmVzcyArPSBjbGFtcGVkRHQgLyB0aGlzLnNjYW5EdXJhdGlvbjtcbiAgICAgIGlmICh0aGlzLnNjYW5Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuZmluaXNoU3BlY3RyYWxTY2FuKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IE1pc3Npb25TbmFwc2hvdCB7XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuZ2V0U2VsZWN0ZWRTdGFyKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGVhcnRoMkZvdW5kOiB0aGlzLmVhcnRoMkZvdW5kLFxuICAgICAgZWFydGgyR29hbDogRUFSVEgyX0dPQUwsXG4gICAgICBzdGFyc1N1cnZleWVkOiB0aGlzLmdldFN0YXJzU3VydmV5ZWRDb3VudCgpLFxuICAgICAgdG90YWxTdGFyczogdGhpcy5zdGFycy5sZW5ndGgsXG4gICAgICBwbGFuZXRzQ2hhcmFjdGVyaXplZDogdGhpcy5wbGFuZXRzQ2hhcmFjdGVyaXplZCxcbiAgICAgIG1pc3Npb25EYXlzRWxhcHNlZDogdGhpcy5taXNzaW9uRGF5c0VsYXBzZWQsXG4gICAgICBtaXNzaW9uRGF5c0J1ZGdldDogTUlTU0lPTl9EQVlTX0JVREdFVCxcbiAgICAgIG1pc3Npb25QaGFzZTogdGhpcy5taXNzaW9uUGhhc2UsXG4gICAgICBzZWxlY3RlZFN0YXJJZDogdGhpcy5zZWxlY3RlZFN0YXJJZCxcbiAgICAgIHNlbGVjdGVkUGxhbmV0SWQ6IHRoaXMuc2VsZWN0ZWRQbGFuZXRJZCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBpc1NsZXdpbmc6IHRoaXMuaXNTbGV3aW5nLFxuICAgICAgaXNFeHBvc2luZzogdGhpcy5pc0V4cG9zaW5nLFxuICAgICAgaXNTY2FubmluZzogdGhpcy5pc1NjYW5uaW5nLFxuICAgICAgY29yb25hZ3JhcGhEZXBsb3llZDogQm9vbGVhbihzdGFyPy5jb3JvbmFncmFwaERlcGxveWVkKSxcbiAgICAgIGFjdGl2ZUNvbmNlcHQ6IHRoaXMuYWN0aXZlQ29uY2VwdCxcbiAgICAgIHZpY3Rvcnk6IHRoaXMudmljdG9yeSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NlbGVjdCdcbiAgfCAnc2xldydcbiAgfCAnY29yb25hZ3JhcGgnXG4gIHwgJ2V4cG9zdXJlX2RvbmUnXG4gIHwgJ3NjYW4nXG4gIHwgJ2Rpc2NvdmVyeSdcbiAgfCAnY29uZmlybSdcbiAgfCAnZXJyb3InXG4gIHwgJ3BvcHVwJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5QXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NvbGFyX3R3aW5fc3VydmV5b3JfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9vYnNlcnZhdG9yeS5tcDMnLFxuICAgICAgc2VsZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zZWxlY3Qud2F2JyxcbiAgICAgIHNsZXc6ICdhc3NldHMvYXVkaW8vc2Z4X3NsZXcud2F2JyxcbiAgICAgIGNvcm9uYWdyYXBoOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JvbmFncmFwaC53YXYnLFxuICAgICAgZXhwb3N1cmVfZG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfZXhwb3N1cmVfZG9uZS53YXYnLFxuICAgICAgc2NhbjogJ2Fzc2V0cy9hdWRpby9zZnhfc2Nhbi53YXYnLFxuICAgICAgZGlzY292ZXJ5OiAnYXNzZXRzL2F1ZGlvL3NmeF9kaXNjb3Zlcnkud2F2JyxcbiAgICAgIGNvbmZpcm06ICdhc3NldHMvYXVkaW8vc2Z4X2NvbmZpcm0ud2F2JyxcbiAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9jaygpLnRoZW4oKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC43KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlcjogMC4wMjUgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENPTkNFUFRfT1JERVIsIENPTkNFUFRTIH0gZnJvbSAnLi9kYXRhL2NvbmNlcHRzJztcbmltcG9ydCB7XG4gIGxvYWRPYnNlcnZhdG9yeUFzc2V0cyxcbiAgUGxhbmV0SGl0VGFyZ2V0LFxuICByZW5kZXJDb3JvbmFncmFwaFZpZXcsXG59IGZyb20gJy4vcmVuZGVyL2Nvcm9uYWdyYXBoVmlldyc7XG5pbXBvcnQgeyByZW5kZXJTcGVjdHJ1bUNoYXJ0IH0gZnJvbSAnLi9yZW5kZXIvc3BlY3RydW1DaGFydCc7XG5pbXBvcnQgeyBNaXNzaW9uQ29udHJvbGxlciwgU3RhckZpbHRlciwgU3RhclNvcnQgfSBmcm9tICcuL3N5c3RlbXMvbWlzc2lvbic7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUF1ZGlvIH0gZnJvbSAnLi9zeXN0ZW1zL3NvdW5kJztcbmltcG9ydCB7IEV4cG9zdXJlTW9kZSwgUGxhbmV0Q2xhc3MgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuY29uc3QgbWlzc2lvbiA9IG5ldyBNaXNzaW9uQ29udHJvbGxlcihhdWRpbyk7XG5jb25zdCBhc3NldHMgPSBsb2FkT2JzZXJ2YXRvcnlBc3NldHMoKTtcblxuY29uc3QgJCA9IDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUID0+XG4gIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBUO1xuXG5jb25zdCBjb3JvbmFncmFwaENhbnZhcyA9ICQ8SFRNTENhbnZhc0VsZW1lbnQ+KCdjb3JvbmFncmFwaC1jYW52YXMnKTtcbmNvbnN0IHNwZWN0cnVtQ2FudmFzID0gJDxIVE1MQ2FudmFzRWxlbWVudD4oJ3NwZWN0cnVtLWNhbnZhcycpO1xuXG5jb25zdCBodWRFYXJ0aDIgPSAkKCdodWQtZWFydGgyJyk7XG5jb25zdCBodWRTdGFycyA9ICQoJ2h1ZC1zdGFycycpO1xuY29uc3QgaHVkQ2xvY2sgPSAkKCdodWQtY2xvY2snKTtcbmNvbnN0IGh1ZFNjb3JlID0gJCgnaHVkLXNjb3JlJyk7XG5cbmNvbnN0IHR1dG9yaWFsQmFyID0gJCgndHV0b3JpYWwtYmFyJyk7XG5jb25zdCB0dXRvcmlhbFRleHQgPSAkKCd0dXRvcmlhbC10ZXh0Jyk7XG5jb25zdCBzdGFyTGlzdEVsID0gJCgnc3Rhci1saXN0Jyk7XG5jb25zdCBzdGFyQ291bnRMYWJlbCA9ICQoJ3N0YXItY291bnQtbGFiZWwnKTtcbmNvbnN0IHBoYXNlQ2hpcCA9ICQoJ3BoYXNlLWNoaXAnKTtcbmNvbnN0IHRhcmdldFJlYWRvdXQgPSAkKCd0YXJnZXQtcmVhZG91dCcpO1xuY29uc3Qgb3B0aWNzUmVhZG91dCA9ICQoJ29wdGljcy1yZWFkb3V0Jyk7XG5jb25zdCB0b2FzdEJhbm5lciA9ICQoJ3RvYXN0LWJhbm5lcicpO1xuXG5jb25zdCBzbnJWYWwgPSAkKCdzbnItdmFsJyk7XG5jb25zdCBzbnJCYXJGaWxsID0gJCgnc25yLWJhci1maWxsJyk7XG5jb25zdCBkdXN0VmFsID0gJCgnZHVzdC12YWwnKTtcblxuY29uc3QgYnRuQ29yb25hZ3JhcGggPSAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNvcm9uYWdyYXBoJyk7XG5jb25zdCBidG5FeHBTaG9ydCA9ICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZXhwLXNob3J0Jyk7XG5jb25zdCBidG5FeHBEZWVwID0gJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1leHAtZGVlcCcpO1xuY29uc3QgYnRuRXhwVWx0cmEgPSAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWV4cC11bHRyYScpO1xuY29uc3QgYnRuU2NhblNwZWN0cmEgPSAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNjYW4tc3BlY3RyYScpO1xuY29uc3QgYnRuTXV0ZSA9ICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuXG5jb25zdCBwbGFuZXRIekNoaXAgPSAkKCdwbGFuZXQtaHotY2hpcCcpO1xuY29uc3QgcGxhbmV0UGlsbHMgPSAkKCdwbGFuZXQtcGlsbHMnKTtcbmNvbnN0IHRlbGVSYWRpdXMgPSAkKCd0ZWxlLXJhZGl1cycpO1xuY29uc3QgdGVsZVRlbXAgPSAkKCd0ZWxlLXRlbXAnKTtcbmNvbnN0IHRlbGVPcmJpdCA9ICQoJ3RlbGUtb3JiaXQnKTtcbmNvbnN0IHRlbGVSb2NreSA9ICQoJ3RlbGUtcm9ja3knKTtcbmNvbnN0IGdhc08yID0gJCgnZ2FzLW8yJyk7XG5jb25zdCBnYXNIMk8gPSAkKCdnYXMtaDJvJyk7XG5jb25zdCBnYXNDSDQgPSAkKCdnYXMtY2g0Jyk7XG5jb25zdCBjbGFzc2lmeUdyaWQgPSAkKCdjbGFzc2lmeS1ncmlkJyk7XG5jb25zdCBmZWVkYmFja0JveCA9ICQoJ2ZlZWRiYWNrLWJveCcpO1xuXG5jb25zdCB0aXRsZU1vZGFsID0gJCgndGl0bGUtbW9kYWwnKTtcbmNvbnN0IGJlc3RSZWNvcmROb3RlID0gJCgnYmVzdC1yZWNvcmQtbm90ZScpO1xuY29uc3QgY29uY2VwdE1vZGFsID0gJCgnY29uY2VwdC1tb2RhbCcpO1xuY29uc3QgY29uY2VwdEJhZGdlID0gJCgnY29uY2VwdC1iYWRnZScpO1xuY29uc3QgY29uY2VwdFRpdGxlID0gJCgnY29uY2VwdC10aXRsZScpO1xuY29uc3QgY29uY2VwdFN1bW1hcnkgPSAkKCdjb25jZXB0LXN1bW1hcnknKTtcbmNvbnN0IGNvbmNlcHRSZWFsd29ybGQgPSAkKCdjb25jZXB0LXJlYWx3b3JsZCcpO1xuY29uc3QgZ2xvc3NhcnlNb2RhbCA9ICQoJ2dsb3NzYXJ5LW1vZGFsJyk7XG5jb25zdCBnbG9zc2FyeUxpc3QgPSAkKCdnbG9zc2FyeS1saXN0Jyk7XG5jb25zdCBnYW1lb3Zlck1vZGFsID0gJCgnZ2FtZW92ZXItbW9kYWwnKTtcblxubGV0IGxhdGVzdEhpdFRhcmdldHM6IFBsYW5ldEhpdFRhcmdldFtdID0gW107XG5sZXQgYWN0aXZlTW9iaWxlUGFuZWw6ICdsZWZ0JyB8ICdjZW50ZXInIHwgJ3JpZ2h0JyA9ICdjZW50ZXInO1xuXG5mdW5jdGlvbiBzZXRNb2JpbGVQYW5lbChwYW5lbDogJ2xlZnQnIHwgJ2NlbnRlcicgfCAncmlnaHQnKTogdm9pZCB7XG4gIGFjdGl2ZU1vYmlsZVBhbmVsID0gcGFuZWw7XG4gIGNvbnN0IHBhbmVsczogQXJyYXk8WydsZWZ0JyB8ICdjZW50ZXInIHwgJ3JpZ2h0Jywgc3RyaW5nXT4gPSBbXG4gICAgWydsZWZ0JywgJ3BhbmVsLWxlZnQnXSxcbiAgICBbJ2NlbnRlcicsICdwYW5lbC1jZW50ZXInXSxcbiAgICBbJ3JpZ2h0JywgJ3BhbmVsLXJpZ2h0J10sXG4gIF07XG4gIGZvciAoY29uc3QgW2tleSwgaWRdIG9mIHBhbmVscykge1xuICAgICQoaWQpLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1hY3RpdmUnLCBrZXkgPT09IHBhbmVsKTtcbiAgfVxuICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1vYmlsZS10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQucGFuZWwgPT09IHBhbmVsKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGZvcm1hdFN0YXR1cyhzdGF0dXM6IHN0cmluZyk6IHN0cmluZyB7XG4gIHN3aXRjaCAoc3RhdHVzKSB7XG4gICAgY2FzZSAndW5zY2FubmVkJzpcbiAgICAgIHJldHVybiAnVW5zY2FubmVkJztcbiAgICBjYXNlICdxdWV1ZWQnOlxuICAgICAgcmV0dXJuICdRdWV1ZWQnO1xuICAgIGNhc2UgJ2ltYWdlZCc6XG4gICAgICByZXR1cm4gJ0ltYWdlZCc7XG4gICAgY2FzZSAnY2hhcmFjdGVyaXplZCc6XG4gICAgICByZXR1cm4gJ0NhdGFsb2dlZCc7XG4gICAgY2FzZSAnZWFydGgyX2ZvdW5kJzpcbiAgICAgIHJldHVybiAnRWFydGggMi4wJztcbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuIHN0YXR1cztcbiAgfVxufVxuXG5mdW5jdGlvbiBmb3JtYXRHYXNTdHJlbmd0aCh2YWw6IG51bWJlciwgc2Nhbm5lZDogYm9vbGVhbik6IHN0cmluZyB7XG4gIGlmICghc2Nhbm5lZCkgcmV0dXJuICdcdTIwMTQnO1xuICBpZiAodmFsID49IDAuNTUpIHJldHVybiAnU1RST05HJztcbiAgaWYgKHZhbCA+PSAwLjMwKSByZXR1cm4gJ01PREVSQVRFJztcbiAgaWYgKHZhbCA+PSAwLjE0KSByZXR1cm4gJ1RSQUNFJztcbiAgcmV0dXJuICdOT05FJztcbn1cblxuZnVuY3Rpb24gcmVuZGVyR2xvc3NhcnkoKTogdm9pZCB7XG4gIGdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChjb25zdCBpZCBvZiBDT05DRVBUX09SREVSKSB7XG4gICAgY29uc3QgZW50cnkgPSBDT05DRVBUU1tpZF07XG4gICAgY29uc3QgdW5sb2NrZWQgPSBtaXNzaW9uLnNlZW5Db25jZXB0cy5oYXMoaWQpO1xuICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGRpdi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgIDxoND4ke2VudHJ5LnRpdGxlfSA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMHB4O2NvbG9yOiR7dW5sb2NrZWQgPyAnIzM0ZDM5OScgOiAnIzk0YTNiOCd9O21hcmdpbi1sZWZ0OjZweDtcIj4ke3VubG9ja2VkID8gJ1x1MjVDRiBFTkNPVU5URVJFRCcgOiAnXHUyNUNCIEZJRUxEIFJFRid9PC9zcGFuPjwvaDQ+XG4gICAgICA8cD4ke2VudHJ5LnN1bW1hcnl9PC9wPlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDtjb2xvcjojOTNjNWZkO1wiPjxzdHJvbmc+UmVhbCBXb3JsZDo8L3N0cm9uZz4gJHtlbnRyeS5yZWFsV29ybGR9PC9wPlxuICAgIGA7XG4gICAgZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gIH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyU3Rhckxpc3QoKTogdm9pZCB7XG4gIGNvbnN0IHN0YXJzID0gbWlzc2lvbi5nZXRGaWx0ZXJlZFN0YXJzKCk7XG4gIHN0YXJDb3VudExhYmVsLnRleHRDb250ZW50ID0gYCR7c3RhcnMubGVuZ3RofSBTdGFyJHtzdGFycy5sZW5ndGggPT09IDEgPyAnJyA6ICdzJ30gU2hvd25gO1xuICBzdGFyTGlzdEVsLmlubmVySFRNTCA9ICcnO1xuXG4gIGNvbnN0IGZyYWcgPSBkb2N1bWVudC5jcmVhdGVEb2N1bWVudEZyYWdtZW50KCk7XG4gIGZvciAoY29uc3Qgc3RhciBvZiBzdGFycykge1xuICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBjb25zdCBpc1NlbGVjdGVkID0gc3Rhci5pZCA9PT0gbWlzc2lvbi5zZWxlY3RlZFN0YXJJZDtcbiAgICBjb25zdCBpc1F1ZXVlZCA9IG1pc3Npb24ucXVldWVJZHMuaW5jbHVkZXMoc3Rhci5pZCk7XG4gICAgY29uc3QgaXNUdXRUYXJnZXQgPSBtaXNzaW9uLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiBzdGFyLmlkID09PSAnc3Rhcl8xJztcblxuICAgIGNhcmQuY2xhc3NOYW1lID0gYHN0YXItY2FyZCR7aXNTZWxlY3RlZCA/ICcgc2VsZWN0ZWQnIDogJyd9JHtcbiAgICAgIHN0YXIuc3RhdHVzID09PSAnZWFydGgyX2ZvdW5kJyA/ICcgZWFydGgyJyA6ICcnXG4gICAgfSR7aXNUdXRUYXJnZXQgPyAnIHR1dG9yaWFsLXB1bHNlJyA6ICcnfWA7XG4gICAgY2FyZC5kYXRhc2V0LnN0YXJJZCA9IHN0YXIuaWQ7XG5cbiAgICBjb25zdCBzbGV3RGF5cyA9IG1pc3Npb24uY29tcHV0ZVNsZXdEYXlzKHN0YXIpO1xuICAgIGNvbnN0IGR1c3RUYWcgPVxuICAgICAgbWlzc2lvbi5taXNzaW9uUGhhc2UgPj0gM1xuICAgICAgICA/IGAgXHUwMEI3IER1c3QgJHtNYXRoLnJvdW5kKHN0YXIuZHVzdExldmVsICogMTAwKX0lYFxuICAgICAgICA6IG1pc3Npb24ubWlzc2lvblBoYXNlID09PSAyXG4gICAgICAgID8gYCBcdTAwQjcgU2xldyAke3NsZXdEYXlzfWRgXG4gICAgICAgIDogJyc7XG5cbiAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGFyLWNhcmQtdG9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGFyLW5hbWUtd3JhcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3Rhci1iYWRnZSAke3N0YXIudHlwZX1cIj4ke3N0YXIudHlwZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGFyLW5hbWVcIj4ke3N0YXIubmFtZX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXItc3RhdHVzLXRhZyBzdGF0dXMtJHtzdGFyLnN0YXR1c31cIj4ke2Zvcm1hdFN0YXR1cyhzdGFyLnN0YXR1cyl9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3Rhci1tZXRhXCI+XG4gICAgICAgIDxzcGFuPiR7c3Rhci5kaXN0YW5jZUx5fSBseSBcdTAwQjcgU2VjICR7c3Rhci5zZWN0b3JBbmdsZX1cdTAwQjAke2R1c3RUYWd9PC9zcGFuPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicXVldWUtbWluaS1idG4ke2lzUXVldWVkID8gJyBxdWV1ZWQnIDogJyd9XCIgZGF0YS1xdWV1ZS1pZD1cIiR7c3Rhci5pZH1cIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgJHtpc1F1ZXVlZCA/ICdRdWV1ZWQgXHUyNzEzJyA6ICcrIFF1ZXVlJ31cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIGZyYWcuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gIH1cbiAgc3Rhckxpc3RFbC5hcHBlbmRDaGlsZChmcmFnKTtcbn1cblxuZnVuY3Rpb24gdXBkYXRlVUkoKTogdm9pZCB7XG4gIGNvbnN0IHNuYXAgPSBtaXNzaW9uLmdldFNuYXBzaG90KCk7XG4gIGNvbnN0IHN0YXIgPSBtaXNzaW9uLmdldFNlbGVjdGVkU3RhcigpO1xuICBjb25zdCBwbGFuZXQgPSBtaXNzaW9uLmdldFNlbGVjdGVkUGxhbmV0KCk7XG5cbiAgLy8gVG9wIG1ldHJpY3NcbiAgaHVkRWFydGgyLnRleHRDb250ZW50ID0gYCR7c25hcC5lYXJ0aDJGb3VuZH0gLyAke3NuYXAuZWFydGgyR29hbH1gO1xuICBodWRTdGFycy50ZXh0Q29udGVudCA9IGAke3NuYXAuc3RhcnNTdXJ2ZXllZH0gLyAke3NuYXAudG90YWxTdGFyc31gO1xuICBjb25zdCB5ciA9IE1hdGguZmxvb3Ioc25hcC5taXNzaW9uRGF5c0VsYXBzZWQgLyAzNjUpICsgMTtcbiAgY29uc3QgZGF5ID0gc25hcC5taXNzaW9uRGF5c0VsYXBzZWQgJSAzNjU7XG4gIGh1ZENsb2NrLnRleHRDb250ZW50ID0gYFlyICR7eXJ9IFx1MDBCNyBEYXkgJHtkYXl9YDtcbiAgaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG5cbiAgYnRuTXV0ZS50ZXh0Q29udGVudCA9IGF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuXG4gIC8vIFBoYXNlIGJhZGdlXG4gIGNvbnN0IHBoYXNlTmFtZXM6IFJlY29yZDxudW1iZXIsIHN0cmluZz4gPSB7XG4gICAgMTogJ1BIQVNFIDEgXHUwMEI3IENPTU1JU1NJT05JTkcnLFxuICAgIDI6ICdQSEFTRSAyIFx1MDBCNyBTTEVXIFBMQU5OSU5HJyxcbiAgICAzOiAnUEhBU0UgMyBcdTAwQjcgRFVTVFkgREVFUCBTVVJWRVknLFxuICB9O1xuICBwaGFzZUNoaXAudGV4dENvbnRlbnQgPSBwaGFzZU5hbWVzW3NuYXAubWlzc2lvblBoYXNlXSA/PyAnUEhBU0UgMSc7XG5cbiAgLy8gVHV0b3JpYWwgYmFubmVyXG4gIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHNuYXAudHV0b3JpYWxTdGVwID4gMCkge1xuICAgIHR1dG9yaWFsQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGNvbnN0IHN0ZXBQcm9tcHRzOiBSZWNvcmQ8bnVtYmVyLCBzdHJpbmc+ID0ge1xuICAgICAgMTogJzxzcGFuIGNsYXNzPVwidHV0b3JpYWwtc3RlcC1iYWRnZVwiPlNURVAgMS81PC9zcGFuPiBDbGljayA8c3Ryb25nPlRhdSBDZXRpPC9zdHJvbmc+IChhIG5lYXJieSBTdW4tbGlrZSBHLXR5cGUgc3RhcikgaW4gdGhlIFN0YXIgVGFyZ2V0IFF1ZXVlIHRvIHBvaW50IHRoZSB0ZWxlc2NvcGUuJyxcbiAgICAgIDI6ICc8c3BhbiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtYmFkZ2VcIj5TVEVQIDIvNTwvc3Bhbj4gU3RhcmxpZ2h0IGlzIDEwIGJpbGxpb24gdGltZXMgYnJpZ2h0ZXIgdGhhbiBhbiBFYXJ0aCB0d2luISBDbGljayA8c3Ryb25nPkNvcm9uYWdyYXBoPC9zdHJvbmc+IGJlbG93IHRvIGJsb2NrIHRoZSBnbGFyZS4nLFxuICAgICAgMzogJzxzcGFuIGNsYXNzPVwidHV0b3JpYWwtc3RlcC1iYWRnZVwiPlNURVAgMy81PC9zcGFuPiBOb3cgc2NoZWR1bGUgYSA8c3Ryb25nPkRlZXAgRXhwLjwvc3Ryb25nPiAob3IgU2hvcnQgU2NhbikgdG8gY29sbGVjdCBwaG90b25zIGFuZCByZXZlYWwgZmFpbnQgcGxhbmV0cyBpbiB0aGUgZ3JlZW4gSGFiaXRhYmxlIFpvbmUuJyxcbiAgICAgIDQ6ICc8c3BhbiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtYmFkZ2VcIj5TVEVQIDQvNTwvc3Bhbj4gVGFwIGEgcmV2ZWFsZWQgcGxhbmV0IGFuZCBjbGljayA8c3Ryb25nPlJ1biBTcGVjdHJhbCBTY2FuPC9zdHJvbmc+IG9uIHRoZSByaWdodCB0byBzZWFyY2ggZm9yIE94eWdlbiAoT1x1MjA4MiksIFdhdGVyIChIXHUyMDgyTyksIGFuZCBNZXRoYW5lIChDSFx1MjA4NCkuJyxcbiAgICAgIDU6ICc8c3BhbiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtYmFkZ2VcIj5TVEVQIDUvNTwvc3Bhbj4gUmV2aWV3IHRoZSBwbGFuZXRcdTIwMTlzIHNpemUsIHRlbXBlcmF0dXJlLCBhbmQgc3BlY3RyYWwgZGlwcywgdGhlbiBjbGljayA8c3Ryb25nPkVhcnRoIDIuMCBDYW5kaWRhdGU8L3N0cm9uZz4gKG9yIHRoZSBtYXRjaGluZyBjbGFzcykgdG8gY2F0YWxvZyBpdCEnLFxuICAgIH07XG4gICAgdHV0b3JpYWxUZXh0LmlubmVySFRNTCA9IHN0ZXBQcm9tcHRzW3NuYXAudHV0b3JpYWxTdGVwXSA/PyAnJztcbiAgfSBlbHNlIHtcbiAgICB0dXRvcmlhbEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIC8vIENlbnRlciB2aWV3cG9ydCBIVURcbiAgaWYgKHN0YXIpIHtcbiAgICB0YXJnZXRSZWFkb3V0LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7c3Rhci5uYW1lfTwvc3Ryb25nPiAoJHtzdGFyLnR5cGV9LVN0YXIgXHUwMEI3ICR7c3Rhci5kaXN0YW5jZUx5fSBseSBcdTAwQjcgJHtzdGFyLmNhdGFsb2dJZH0pYDtcbiAgICBvcHRpY3NSZWFkb3V0LmlubmVySFRNTCA9IHN0YXIuY29yb25hZ3JhcGhEZXBsb3llZFxuICAgICAgPyBgPHN0cm9uZz5DT1JPTkFHUkFQSDo8L3N0cm9uZz4gPHNwYW4gc3R5bGU9XCJjb2xvcjojMzRkMzk5O1wiPkFDVElWRSAoMTBcdTIwN0JcdTAwQjlcdTIwNzApPC9zcGFuPmBcbiAgICAgIDogYDxzdHJvbmc+R0xBUkU6PC9zdHJvbmc+IDxzcGFuIHN0eWxlPVwiY29sb3I6I2ZiYmYyNDtcIj5VTk1BU0tFRDwvc3Bhbj5gO1xuICAgIHNuclZhbC50ZXh0Q29udGVudCA9IGAke3N0YXIuZXhwb3N1cmVTbnJ9IC8gMTAwYDtcbiAgICBzbnJCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7c3Rhci5leHBvc3VyZVNucn0lYDtcbiAgICBjb25zdCBkdXN0UGN0ID0gTWF0aC5yb3VuZChzdGFyLmR1c3RMZXZlbCAqIDEwMCk7XG4gICAgZHVzdFZhbC50ZXh0Q29udGVudCA9XG4gICAgICBkdXN0UGN0IDwgMjAgPyAnRHVzdDogQ2xlYXInIDogZHVzdFBjdCA8IDQ4ID8gYER1c3Q6IE1vZCAoJHtkdXN0UGN0fSUpYCA6IGBEdXN0OiBIZWF2eSAoJHtkdXN0UGN0fSUpYDtcbiAgfSBlbHNlIHtcbiAgICB0YXJnZXRSZWFkb3V0LmlubmVySFRNTCA9ICc8c3Ryb25nPlRBUkdFVDo8L3N0cm9uZz4gU2VsZWN0IGEgc3RhciBmcm9tIHRoZSBUYXJnZXQgUXVldWUnO1xuICAgIG9wdGljc1JlYWRvdXQuaW5uZXJIVE1MID0gJzxzdHJvbmc+Q09OVFJBU1Q6PC9zdHJvbmc+IDEwXHUyMDdCXHUwMEI5XHUyMDcwIFN0YW5kYnknO1xuICAgIHNuclZhbC50ZXh0Q29udGVudCA9ICcwIC8gMTAwJztcbiAgICBzbnJCYXJGaWxsLnN0eWxlLndpZHRoID0gJzAlJztcbiAgICBkdXN0VmFsLnRleHRDb250ZW50ID0gJ0R1c3Q6IFx1MjAxNCc7XG4gIH1cblxuICAvLyBPYnNlcnZhdG9yeSBjb250cm9sIGJ1dHRvbnNcbiAgY29uc3QgY2FuT3BlcmF0ZSA9IEJvb2xlYW4oc3RhcikgJiYgIXNuYXAuaXNTbGV3aW5nICYmICFzbmFwLmlzRXhwb3NpbmcgJiYgIXNuYXAuaXNTY2FubmluZztcbiAgYnRuQ29yb25hZ3JhcGguZGlzYWJsZWQgPSAhY2FuT3BlcmF0ZSB8fCBCb29sZWFuKHN0YXI/LmNvcm9uYWdyYXBoRGVwbG95ZWQpO1xuICBidG5Db3JvbmFncmFwaC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtc3RhdGUnLCBCb29sZWFuKHN0YXI/LmNvcm9uYWdyYXBoRGVwbG95ZWQpKTtcbiAgYnRuQ29yb25hZ3JhcGguY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtcHVsc2UnLCBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gMik7XG5cbiAgY29uc3QgY2FuRXhwb3NlID0gY2FuT3BlcmF0ZSAmJiBCb29sZWFuKHN0YXI/LmNvcm9uYWdyYXBoRGVwbG95ZWQpO1xuICBidG5FeHBTaG9ydC5kaXNhYmxlZCA9ICFjYW5FeHBvc2U7XG4gIGJ0bkV4cERlZXAuZGlzYWJsZWQgPSAhY2FuRXhwb3NlO1xuICBidG5FeHBVbHRyYS5kaXNhYmxlZCA9ICFjYW5FeHBvc2U7XG4gIGJ0bkV4cERlZXAuY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtcHVsc2UnLCBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gMyk7XG5cbiAgLy8gUmlnaHQgcGFuZWw6IFBsYW5ldCBzZWxlY3RvciBwaWxsc1xuICBpZiAoc3RhciAmJiBzdGFyLnBsYW5ldHMuc29tZSgocCkgPT4gcC5kaXNjb3ZlcmVkKSkge1xuICAgIHBsYW5ldFBpbGxzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcCBvZiBzdGFyLnBsYW5ldHMpIHtcbiAgICAgIGlmICghcC5kaXNjb3ZlcmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBpbGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHBpbGwudHlwZSA9ICdidXR0b24nO1xuICAgICAgcGlsbC5jbGFzc05hbWUgPSBgcGxhbmV0LXBpbGwke3AuaWQgPT09IHNuYXAuc2VsZWN0ZWRQbGFuZXRJZCA/ICcgc2VsZWN0ZWQnIDogJyd9JHtcbiAgICAgICAgcC5jbGFzc2lmaWVkQXMgPT09ICdlYXJ0aDInID8gJyBlYXJ0aDInIDogJydcbiAgICAgIH1gO1xuICAgICAgcGlsbC5kYXRhc2V0LnBsYW5ldElkID0gcC5pZDtcbiAgICAgIGNvbnN0IHN1ZmZpeCA9IHAuY2xhc3NpZmllZEFzID09PSAnZWFydGgyJyA/ICcgXHUyNjA1JyA6IHAuY2xhc3NpZmllZEFzID8gJyBcdTI3MTMnIDogJyc7XG4gICAgICBwaWxsLnRleHRDb250ZW50ID0gYCR7cC5uYW1lfSR7c3VmZml4fWA7XG4gICAgICBwbGFuZXRQaWxscy5hcHBlbmRDaGlsZChwaWxsKTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgcGxhbmV0UGlsbHMuaW5uZXJIVE1MID1cbiAgICAgICc8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOnZhcigtLXRleHQtbXV0ZWQpO1wiPkRlcGxveSBjb3JvbmFncmFwaCAmYW1wOyBydW4gYW4gZXhwb3N1cmUgdG8gcmV2ZWFsIHBsYW5ldHMuPC9zcGFuPic7XG4gIH1cblxuICAvLyBSaWdodCBwYW5lbDogVGVsZW1ldHJ5ICYgQ2xhc3NpZmljYXRpb25cbiAgaWYgKHBsYW5ldCkge1xuICAgIHBsYW5ldEh6Q2hpcC50ZXh0Q29udGVudCA9IHBsYW5ldC5pbkhhYml0YWJsZVpvbmUgPyAnSU4gSEFCSVRBQkxFIFpPTkUnIDogJ09VVFNJREUgSFonO1xuICAgIHBsYW5ldEh6Q2hpcC5zdHlsZS5jb2xvciA9IHBsYW5ldC5pbkhhYml0YWJsZVpvbmUgPyAnIzZlZTdiNycgOiAnI2NiZDVlMSc7XG5cbiAgICBidG5TY2FuU3BlY3RyYS5kaXNhYmxlZCA9IHNuYXAuaXNTY2FubmluZyB8fCBzbmFwLmlzRXhwb3NpbmcgfHwgc25hcC5pc1NsZXdpbmc7XG4gICAgYnRuU2NhblNwZWN0cmEuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICd0dXRvcmlhbC1wdWxzZScsXG4gICAgICBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gNCAmJiAhcGxhbmV0LnNwZWN0cmFTY2FubmVkXG4gICAgKTtcblxuICAgIGlmIChwbGFuZXQuc3BlY3RyYVNjYW5uZWQpIHtcbiAgICAgIHRlbGVSYWRpdXMudGV4dENvbnRlbnQgPSBgJHtwbGFuZXQucmFkaXVzRWFydGh9IFJcdTIyOTVgO1xuICAgICAgdGVsZVRlbXAudGV4dENvbnRlbnQgPSBgJHtwbGFuZXQudGVtcEt9IEsgKCR7cGxhbmV0LnRlbXBLIC0gMjczfVx1MDBCMEMpYDtcbiAgICAgIHRlbGVPcmJpdC50ZXh0Q29udGVudCA9IGAke3BsYW5ldC5vcmJpdEFVfSBBVWA7XG4gICAgICB0ZWxlUm9ja3kudGV4dENvbnRlbnQgPSBwbGFuZXQuaXNSb2NreSA/ICdSb2NreSBTdXJmYWNlJyA6ICdHYXMgRW52ZWxvcGUnO1xuXG4gICAgICBnYXNPMi50ZXh0Q29udGVudCA9IGZvcm1hdEdhc1N0cmVuZ3RoKHBsYW5ldC5vMkRlcHRoLCB0cnVlKTtcbiAgICAgIGdhc0gyTy50ZXh0Q29udGVudCA9IGZvcm1hdEdhc1N0cmVuZ3RoKHBsYW5ldC5oMm9EZXB0aCwgdHJ1ZSk7XG4gICAgICBnYXNDSDQudGV4dENvbnRlbnQgPSBmb3JtYXRHYXNTdHJlbmd0aChwbGFuZXQuY2g0RGVwdGgsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0ZWxlUmFkaXVzLnRleHRDb250ZW50ID0gcGxhbmV0LmlzUm9ja3kgPyAnfjEgUlx1MjI5NSAoU2NhbiknIDogJz40IFJcdTIyOTUgKFNjYW4pJztcbiAgICAgIHRlbGVUZW1wLnRleHRDb250ZW50ID0gJ1NjYW4gTmVlZGVkJztcbiAgICAgIHRlbGVPcmJpdC50ZXh0Q29udGVudCA9IGAke3BsYW5ldC5vcmJpdEFVfSBBVWA7XG4gICAgICB0ZWxlUm9ja3kudGV4dENvbnRlbnQgPSAnUGVuZGluZyBTY2FuJztcbiAgICAgIGdhc08yLnRleHRDb250ZW50ID0gJ1x1MjAxNCc7XG4gICAgICBnYXNIMk8udGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICAgIGdhc0NINC50ZXh0Q29udGVudCA9ICdcdTIwMTQnO1xuICAgIH1cblxuICAgIGNvbnN0IGNhbkNsYXNzaWZ5ID1cbiAgICAgIHBsYW5ldC5zcGVjdHJhU2Nhbm5lZCAmJiBwbGFuZXQuY2xhc3NpZmllZEFzID09PSBudWxsICYmICFzbmFwLmlzU2Nhbm5pbmc7XG4gICAgY2xhc3NpZnlHcmlkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2xhc3NpZnktYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQ2xhc3NpZnk7XG4gICAgICBjb25zdCBpc1R1dEVhcnRoID1cbiAgICAgICAgc25hcC50dXRvcmlhbFN0ZXAgPT09IDUgJiYgYnRuLmRhdGFzZXQuY2xhc3MgPT09IHBsYW5ldC50cnVlQ2xhc3M7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtcHVsc2UnLCBpc1R1dEVhcnRoKTtcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICBwbGFuZXRIekNoaXAudGV4dENvbnRlbnQgPSAnTk8gUExBTkVUJztcbiAgICBwbGFuZXRIekNoaXAuc3R5bGUuY29sb3IgPSAnIzk0YTNiOCc7XG4gICAgYnRuU2NhblNwZWN0cmEuZGlzYWJsZWQgPSB0cnVlO1xuICAgIGJ0blNjYW5TcGVjdHJhLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLXB1bHNlJyk7XG4gICAgdGVsZVJhZGl1cy50ZXh0Q29udGVudCA9ICdcdTIwMTQnO1xuICAgIHRlbGVUZW1wLnRleHRDb250ZW50ID0gJ1x1MjAxNCc7XG4gICAgdGVsZU9yYml0LnRleHRDb250ZW50ID0gJ1x1MjAxNCc7XG4gICAgdGVsZVJvY2t5LnRleHRDb250ZW50ID0gJ1x1MjAxNCc7XG4gICAgZ2FzTzIudGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICBnYXNIMk8udGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICBnYXNDSDQudGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICBjbGFzc2lmeUdyaWQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jbGFzc2lmeS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtcHVsc2UnKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEZlZWRiYWNrIGJveFxuICBpZiAobWlzc2lvbi5mZWVkYmFja05vdGUpIHtcbiAgICBmZWVkYmFja0JveC5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICBmZWVkYmFja0JveC5jbGFzc05hbWUgPSBgZmVlZGJhY2stYm94ICR7bWlzc2lvbi5mZWVkYmFja05vdGUudG9uZX1gO1xuICAgIGZlZWRiYWNrQm94LnRleHRDb250ZW50ID0gbWlzc2lvbi5mZWVkYmFja05vdGUudGV4dDtcbiAgfSBlbHNlIHtcbiAgICBmZWVkYmFja0JveC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICB9XG5cbiAgLy8gVG9hc3QgYmFubmVyXG4gIGlmIChtaXNzaW9uLnRvYXN0KSB7XG4gICAgdG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtaXNzaW9uLnRvYXN0LnRleHQ7XG4gICAgdG9hc3RCYW5uZXIuY2xhc3NOYW1lID0gYHRvYXN0LWJhbm5lciAke21pc3Npb24udG9hc3QudG9uZX1gO1xuICB9IGVsc2Uge1xuICAgIHRvYXN0QmFubmVyLmNsYXNzTmFtZSA9ICd0b2FzdC1iYW5uZXIgaGlkZGVuJztcbiAgfVxuXG4gIC8vIE1vZGFsc1xuICAkKCdhcHAnKS5jbGFzc0xpc3QudG9nZ2xlKCd0aXRsZS1hY3RpdmUnLCBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gIHRpdGxlTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICBiZXN0UmVjb3JkTm90ZS50ZXh0Q29udGVudCA9XG4gICAgICBtaXNzaW9uLnNhdmVEYXRhLmJlc3RFYXJ0aDJDb3VudCA+IDBcbiAgICAgICAgPyBgUGVyc29uYWwgUmVjb3JkOiAke21pc3Npb24uc2F2ZURhdGEuYmVzdEVhcnRoMkNvdW50fSBFYXJ0aCAyLjAgQ2FuZGlkYXRlcyBcdTAwQjcgQmVzdCBTY29yZSAke21pc3Npb24uc2F2ZURhdGEuYmVzdFNjb3JlfWBcbiAgICAgICAgOiAnRmxhZ3NoaXAgTWlzc2lvbiBCdWRnZXQ6IDUgWWVhcnMgKDEsODI1IERheXMpIFx1MDBCNyAxMDAgTmVhcmJ5IFN0YXIgVGFyZ2V0cyc7XG4gIH1cblxuICBpZiAoc25hcC5hY3RpdmVDb25jZXB0ICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICBjb25zdCBjID0gQ09OQ0VQVFNbc25hcC5hY3RpdmVDb25jZXB0XTtcbiAgICBjb25jZXB0QmFkZ2UudGV4dENvbnRlbnQgPSBjLmJhZGdlO1xuICAgIGNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGMudGl0bGU7XG4gICAgY29uY2VwdFN1bW1hcnkudGV4dENvbnRlbnQgPSBjLnN1bW1hcnk7XG4gICAgY29uY2VwdFJlYWx3b3JsZC50ZXh0Q29udGVudCA9IGMucmVhbFdvcmxkO1xuICAgIGNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfSBlbHNlIHtcbiAgICBjb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBnYW1lb3Zlck1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcbiAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgJCgnZ2FtZW92ZXIta2lja2VyJykudGV4dENvbnRlbnQgPSBzbmFwLnZpY3RvcnlcbiAgICAgID8gJ0ZMQUdTSElQIEdPQUwgQUNISUVWRUQnXG4gICAgICA6ICc1LVlFQVIgTUlTU0lPTiBCVURHRVQgQ09NUExFVEUnO1xuICAgICQoJ2dhbWVvdmVyLXRpdGxlJykudGV4dENvbnRlbnQgPSBzbmFwLnZpY3RvcnlcbiAgICAgID8gJzI1IEVhcnRoIDIuMCBDYW5kaWRhdGVzIEZvdW5kISdcbiAgICAgIDogJ09ic2VydmF0b3J5IFN1cnZleSBDb21wbGV0ZSc7XG4gICAgJCgnZ2FtZW92ZXItc3VtbWFyeScpLnRleHRDb250ZW50ID0gc25hcC52aWN0b3J5XG4gICAgICA/IGBFeHRyYW9yZGluYXJ5IHdvcmssIE1pc3Npb24gQXJjaGl0ZWN0ISBZb3UgbGVkIHRoZSA2LW1ldGVyIEhhYml0YWJsZSBXb3JsZHMgT2JzZXJ2YXRvcnkgdG8gZGlzY292ZXIgYWxsIDI1IHRlbXBlcmF0ZSByb2NreSB3b3JsZHMgaW4gJHtzbmFwLm1pc3Npb25EYXlzRWxhcHNlZH0gbWlzc2lvbiBkYXlzLmBcbiAgICAgIDogYFlvdXIgNS15ZWFyIGZsYWdzaGlwIHN1cnZleSBjYXRhbG9nZWQgJHtzbmFwLnBsYW5ldHNDaGFyYWN0ZXJpemVkfSB3b3JsZHMgYW5kIGRpc2NvdmVyZWQgJHtzbmFwLmVhcnRoMkZvdW5kfSBFYXJ0aCAyLjAgY2FuZGlkYXRlcyBhY3Jvc3MgJHtzbmFwLnN0YXJzU3VydmV5ZWR9IG5lYXJieSBzdGFycyFgO1xuICAgICQoJ2VuZC1lYXJ0aDInKS50ZXh0Q29udGVudCA9IGAke3NuYXAuZWFydGgyRm91bmR9IC8gJHtzbmFwLmVhcnRoMkdvYWx9YDtcbiAgICAkKCdlbmQtc3RhcnMnKS50ZXh0Q29udGVudCA9IGAke3NuYXAuc3RhcnNTdXJ2ZXllZH0gLyAke3NuYXAudG90YWxTdGFyc31gO1xuICAgICQoJ2VuZC10aW1lJykudGV4dENvbnRlbnQgPSBgJHtzbmFwLm1pc3Npb25EYXlzRWxhcHNlZH0gRGF5c2A7XG4gICAgJCgnZW5kLXNjb3JlJykudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gIH1cblxuICByZW5kZXJTdGFyTGlzdCgpO1xufVxuXG4vLyBFdmVudCBMaXN0ZW5lcnNcbiQoJ2J0bi1zdGFydC1ndWlkZWQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgbWlzc2lvbi5zdGFydE5ld01pc3Npb24oZmFsc2UpO1xuICBpZiAod2luZG93LmlubmVyV2lkdGggPD0gNzIwKSBzZXRNb2JpbGVQYW5lbCgnbGVmdCcpO1xufSk7XG5cbiQoJ2J0bi1zdGFydC1mcmVlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIG1pc3Npb24uc3RhcnROZXdNaXNzaW9uKHRydWUpO1xufSk7XG5cbiQoJ2J0bi1yZXN0YXJ0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIG1pc3Npb24uc3RhcnROZXdNaXNzaW9uKHRydWUpO1xufSk7XG5cbiQoJ2J0bi1za2lwLXR1dG9yaWFsJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIG1pc3Npb24uc2tpcFR1dG9yaWFsKCk7XG59KTtcblxuJCgnYnRuLWNvbmNlcHQtb2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgbWlzc2lvbi5kaXNtaXNzQ29uY2VwdCgpO1xufSk7XG5cbiQoJ2J0bi1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICByZW5kZXJHbG9zc2FyeSgpO1xuICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICBhdWRpby5wbGF5U2Z4KCdzZWxlY3QnLCAwLjU1KTtcbn0pO1xuXG4kKCdidG4tZ2xvc3NhcnktY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgYXVkaW8ucGxheVNmeCgnc2VsZWN0JywgMC41KTtcbn0pO1xuXG5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby50b2dnbGVNdXRlKCk7XG4gIHVwZGF0ZVVJKCk7XG59KTtcblxuJCgnYnRuLW5leHQtcXVldWUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgbWlzc2lvbi5zZWxlY3ROZXh0UXVldWVkU3RhcigpO1xuICBpZiAod2luZG93LmlubmVyV2lkdGggPD0gNzIwKSBzZXRNb2JpbGVQYW5lbCgnY2VudGVyJyk7XG59KTtcblxuLy8gRmlsdGVyIGNoaXBzXG4kKCdmaWx0ZXItcm93JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICBjb25zdCBidG4gPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpLmNsb3Nlc3Q8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2hpcC1idG4nKTtcbiAgaWYgKCFidG4gfHwgIWJ0bi5kYXRhc2V0LmZpbHRlcikgcmV0dXJuO1xuICBtaXNzaW9uLmZpbHRlciA9IGJ0bi5kYXRhc2V0LmZpbHRlciBhcyBTdGFyRmlsdGVyO1xuICAkKCdmaWx0ZXItcm93JylcbiAgICAucXVlcnlTZWxlY3RvckFsbCgnLmNoaXAtYnRuJylcbiAgICAuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiID09PSBidG4pKTtcbiAgYXVkaW8ucGxheVNmeCgnc2VsZWN0JywgMC40NSk7XG4gIHJlbmRlclN0YXJMaXN0KCk7XG59KTtcblxuJDxIVE1MU2VsZWN0RWxlbWVudD4oJ3NvcnQtc2VsZWN0JykuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgKGUpID0+IHtcbiAgbWlzc2lvbi5zb3J0QnkgPSAoZS50YXJnZXQgYXMgSFRNTFNlbGVjdEVsZW1lbnQpLnZhbHVlIGFzIFN0YXJTb3J0O1xuICBhdWRpby5wbGF5U2Z4KCdzZWxlY3QnLCAwLjQ1KTtcbiAgcmVuZGVyU3Rhckxpc3QoKTtcbn0pO1xuXG4vLyBTdGFyIHRhcmdldCBsaXN0IGNsaWNrIGRlbGVnYXRpb25cbnN0YXJMaXN0RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudDtcbiAgY29uc3QgcXVldWVCdG4gPSB0YXJnZXQuY2xvc2VzdDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXF1ZXVlLWlkXScpO1xuICBpZiAocXVldWVCdG4gJiYgcXVldWVCdG4uZGF0YXNldC5xdWV1ZUlkKSB7XG4gICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICBtaXNzaW9uLnRvZ2dsZVF1ZXVlU3RhcihxdWV1ZUJ0bi5kYXRhc2V0LnF1ZXVlSWQpO1xuICAgIHJldHVybjtcbiAgfVxuICBjb25zdCBjYXJkID0gdGFyZ2V0LmNsb3Nlc3Q8SFRNTEVsZW1lbnQ+KCdbZGF0YS1zdGFyLWlkXScpO1xuICBpZiAoY2FyZCAmJiBjYXJkLmRhdGFzZXQuc3RhcklkKSB7XG4gICAgbWlzc2lvbi5zZWxlY3RTdGFyKGNhcmQuZGF0YXNldC5zdGFySWQpO1xuICAgIGlmICh3aW5kb3cuaW5uZXJXaWR0aCA8PSA3MjApIHNldE1vYmlsZVBhbmVsKCdjZW50ZXInKTtcbiAgfVxufSk7XG5cbi8vIE9ic2VydmF0b3J5IGNvbnRyb2wgZGVja1xuYnRuQ29yb25hZ3JhcGguYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBtaXNzaW9uLmRlcGxveUNvcm9uYWdyYXBoKCkpO1xuYnRuRXhwU2hvcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBtaXNzaW9uLnN0YXJ0RXhwb3N1cmUoJ3Nob3J0JykpO1xuYnRuRXhwRGVlcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IG1pc3Npb24uc3RhcnRFeHBvc3VyZSgnZGVlcCcpKTtcbmJ0bkV4cFVsdHJhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gbWlzc2lvbi5zdGFydEV4cG9zdXJlKCd1bHRyYWRlZXAnKSk7XG5idG5TY2FuU3BlY3RyYS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IG1pc3Npb24ucnVuU3BlY3RyYWxTY2FuKCkpO1xuXG4vLyBQbGFuZXQgcGlsbHMgZGVsZWdhdGlvblxucGxhbmV0UGlsbHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICBjb25zdCBidG4gPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpLmNsb3Nlc3Q8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1wbGFuZXQtaWRdJyk7XG4gIGlmIChidG4gJiYgYnRuLmRhdGFzZXQucGxhbmV0SWQpIHtcbiAgICBtaXNzaW9uLnNlbGVjdFBsYW5ldChidG4uZGF0YXNldC5wbGFuZXRJZCk7XG4gIH1cbn0pO1xuXG4vLyBDbGFzc2lmaWNhdGlvbiBidXR0b25zXG5jbGFzc2lmeUdyaWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICBjb25zdCBidG4gPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpLmNsb3Nlc3Q8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jbGFzc10nKTtcbiAgaWYgKGJ0biAmJiBidG4uZGF0YXNldC5jbGFzcyAmJiAhYnRuLmRpc2FibGVkKSB7XG4gICAgbWlzc2lvbi5jbGFzc2lmeVBsYW5ldChidG4uZGF0YXNldC5jbGFzcyBhcyBQbGFuZXRDbGFzcyk7XG4gIH1cbn0pO1xuXG4vLyBNb2JpbGUgdGFic1xuZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2JpbGUtdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBjb25zdCBwID0gYnRuLmRhdGFzZXQucGFuZWwgYXMgJ2xlZnQnIHwgJ2NlbnRlcicgfCAncmlnaHQnIHwgdW5kZWZpbmVkO1xuICAgIGlmIChwKSBzZXRNb2JpbGVQYW5lbChwKTtcbiAgfSk7XG59KTtcblxuLy8gQ2FudmFzIHBsYW5ldCBoaXQtdGVzdGluZyAocG9pbnRlcmRvd24gc3VwcG9ydHMgbW91c2UgKyB0b3VjaCEpXG5jb3JvbmFncmFwaENhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIGNvbnN0IHJlY3QgPSBjb3JvbmFncmFwaENhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgY29uc3QgeCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgY29uc3QgeSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICBmb3IgKGNvbnN0IGhpdCBvZiBsYXRlc3RIaXRUYXJnZXRzKSB7XG4gICAgY29uc3QgZHggPSB4IC0gaGl0Lng7XG4gICAgY29uc3QgZHkgPSB5IC0gaGl0Lnk7XG4gICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IGhpdC5yYWRpdXMgKiBoaXQucmFkaXVzKSB7XG4gICAgICBtaXNzaW9uLnNlbGVjdFBsYW5ldChoaXQucGxhbmV0SWQpO1xuICAgICAgaWYgKHdpbmRvdy5pbm5lcldpZHRoIDw9IDcyMCkgc2V0TW9iaWxlUGFuZWwoJ3JpZ2h0Jyk7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn0pO1xuXG4vLyBLZXlib2FyZCBhY2Nlc3NpYmlsaXR5XG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICBpZiAoIWdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKCFjb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgbWlzc2lvbi5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH1cbiAgfVxufSk7XG5cbm1pc3Npb24ub24oJ2NoYW5nZScsIHVwZGF0ZVVJKTtcbm1pc3Npb24ub24oJ3RvYXN0Q2hhbmdlJywgKCkgPT4ge1xuICBpZiAoIW1pc3Npb24udG9hc3QpIHtcbiAgICB0b2FzdEJhbm5lci5jbGFzc05hbWUgPSAndG9hc3QtYmFubmVyIGhpZGRlbic7XG4gIH1cbn0pO1xuXG4vLyBNYWluIDYwSHogcmVuZGVyICYgc2ltdWxhdGlvbiBsb29wXG5sZXQgbGFzdEZyYW1lVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuXG5mdW5jdGlvbiByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgY29uc3Qgc25hcCA9IG1pc3Npb24uZ2V0U25hcHNob3QoKTtcbiAgbGF0ZXN0SGl0VGFyZ2V0cyA9IHJlbmRlckNvcm9uYWdyYXBoVmlldyhjb3JvbmFncmFwaENhbnZhcywgYXNzZXRzLCB7XG4gICAgc3RhcjogbWlzc2lvbi5nZXRTZWxlY3RlZFN0YXIoKSxcbiAgICBzZWxlY3RlZFBsYW5ldElkOiBzbmFwLnNlbGVjdGVkUGxhbmV0SWQsXG4gICAgdGltZTogbWlzc2lvbi50aW1lLFxuICAgIGlzU2xld2luZzogc25hcC5pc1NsZXdpbmcsXG4gICAgc2xld1Byb2dyZXNzOiBtaXNzaW9uLnNsZXdQcm9ncmVzcyxcbiAgICBjb3JvbmFncmFwaEFuaW06IG1pc3Npb24uY29yb25hZ3JhcGhBbmltLFxuICAgIGlzRXhwb3Npbmc6IHNuYXAuaXNFeHBvc2luZyxcbiAgICBleHBvc3VyZVByb2dyZXNzOiBtaXNzaW9uLmV4cG9zdXJlUHJvZ3Jlc3MsXG4gICAgbWlzc2lvblBoYXNlOiBzbmFwLm1pc3Npb25QaGFzZSxcbiAgICB0aXRsZU1vZGU6IHNuYXAuc2NyZWVuID09PSAndGl0bGUnLFxuICB9KTtcblxuICByZW5kZXJTcGVjdHJ1bUNoYXJ0KHNwZWN0cnVtQ2FudmFzLCB7XG4gICAgcGxhbmV0OiBtaXNzaW9uLmdldFNlbGVjdGVkUGxhbmV0KCksXG4gICAgc2NhblByb2dyZXNzOiBtaXNzaW9uLnNjYW5Qcm9ncmVzcyxcbiAgICBpc1NjYW5uaW5nOiBzbmFwLmlzU2Nhbm5pbmcsXG4gICAgdGltZTogbWlzc2lvbi50aW1lLFxuICB9KTtcbn1cblxuZnVuY3Rpb24gdGljayhub3c6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIChub3cgLSBsYXN0RnJhbWVUaW1lKSAvIDEwMDApKTtcbiAgbGFzdEZyYW1lVGltZSA9IG5vdztcbiAgbWlzc2lvbi5zdGVwKGR0KTtcbiAgcmVuZGVyRnJhbWUoKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xufVxuXG4vLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgYXV0b21hdGlvblxud2luZG93LmdhbWUgPSB7XG4gIGdldCBzdGF0ZSgpIHtcbiAgICByZXR1cm4gbWlzc2lvbi5nZXRTbmFwc2hvdCgpO1xuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDE2KSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBtaXNzaW9uLnN0ZXAoZHQpO1xuICAgIH1cbiAgICB1cGRhdGVVSSgpO1xuICAgIHJlbmRlckZyYW1lKCk7XG4gIH0sXG4gIHBhdXNlKCkge1xuICAgIG1pc3Npb24ucGF1c2VkID0gdHJ1ZTtcbiAgfSxcbiAgcmVzdW1lKCkge1xuICAgIG1pc3Npb24ucGF1c2VkID0gZmFsc2U7XG4gIH0sXG4gIHN0YXJ0TWlzc2lvbigpIHtcbiAgICBtaXNzaW9uLnN0YXJ0TmV3TWlzc2lvbihmYWxzZSk7XG4gIH0sXG4gIHNlbGVjdFN0YXIoc3RhcklkOiBzdHJpbmcpIHtcbiAgICBtaXNzaW9uLnNlbGVjdFN0YXIoc3RhcklkKTtcbiAgfSxcbiAgZGVwbG95Q29yb25hZ3JhcGgoKSB7XG4gICAgbWlzc2lvbi5kZXBsb3lDb3JvbmFncmFwaCgpO1xuICB9LFxuICBzdGFydEV4cG9zdXJlKG1vZGU6IEV4cG9zdXJlTW9kZSkge1xuICAgIG1pc3Npb24uc3RhcnRFeHBvc3VyZShtb2RlKTtcbiAgfSxcbiAgc2VsZWN0UGxhbmV0KHBsYW5ldElkOiBzdHJpbmcpIHtcbiAgICBtaXNzaW9uLnNlbGVjdFBsYW5ldChwbGFuZXRJZCk7XG4gIH0sXG4gIHJ1blNwZWN0cmFsU2NhbigpIHtcbiAgICBtaXNzaW9uLnJ1blNwZWN0cmFsU2NhbigpO1xuICB9LFxuICBjbGFzc2lmeVBsYW5ldChjaG9pY2U6IFBsYW5ldENsYXNzKSB7XG4gICAgbWlzc2lvbi5jbGFzc2lmeVBsYW5ldChjaG9pY2UpO1xuICB9LFxuICBkaXNtaXNzQ29uY2VwdCgpIHtcbiAgICBtaXNzaW9uLmRpc21pc3NDb25jZXB0KCk7XG4gIH0sXG4gIHNraXBUdXRvcmlhbCgpIHtcbiAgICBtaXNzaW9uLnNraXBUdXRvcmlhbCgpO1xuICB9LFxufTtcblxuLy8gQm9vdCBzZXF1ZW5jZVxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgUHJvbWlzZS5hbGxTZXR0bGVkKFtcbiAgICBkb2N1bWVudC5mb250cz8ucmVhZHkgPz8gUHJvbWlzZS5yZXNvbHZlKCksXG4gICAgYXVkaW8ucHJlbG9hZCgpLFxuICAgIG1pc3Npb24uaW5pdFN0b3JhZ2UoKSxcbiAgXSk7XG4gIHVwZGF0ZVVJKCk7XG4gIHJlbmRlckZyYW1lKCk7XG4gIGxhc3RGcmFtZVRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xufVxuXG52b2lkIGJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FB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QkFBa0I7QUFBQSxNQUNsQyxjQUFjLFFBQVE7QUFBQSxNQUN0QixZQUFZLEtBQUs7QUFBQSxNQUNqQixNQUFNLFFBQVE7QUFBQSxJQUNoQixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsS0FBSyxLQUFtQjtBQUMvQixVQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLElBQUksTUFBTSxpQkFBaUIsR0FBSSxDQUFDO0FBQ25FLG9CQUFnQjtBQUNoQixZQUFRLEtBQUssRUFBRTtBQUNmLGdCQUFZO0FBQ1osMEJBQXNCLElBQUk7QUFBQSxFQUM1QjtBQUdBLFNBQU8sT0FBTztBQUFBLElBQ1osSUFBSSxRQUFRO0FBQ1YsYUFBTyxRQUFRLFlBQVk7QUFBQSxJQUM3QjtBQUFBLElBQ0EsSUFBSSxTQUFpQjtBQUNuQixZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsS0FBSyxDQUFDO0FBQ3BELFlBQU0sS0FBSyxVQUFVO0FBQ3JCLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFRLEtBQUssRUFBRTtBQUFBLE1BQ2pCO0FBQ0EsZUFBUztBQUNULGtCQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0EsUUFBUTtBQUNOLGNBQVEsU0FBUztBQUFBLElBQ25CO0FBQUEsSUFDQSxTQUFTO0FBQ1AsY0FBUSxTQUFTO0FBQUEsSUFDbkI7QUFBQSxJQUNBLGVBQWU7QUFDYixjQUFRLGdCQUFnQixLQUFLO0FBQUEsSUFDL0I7QUFBQSxJQUNBLFdBQVcsUUFBZ0I7QUFDekIsY0FBUSxXQUFXLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0Esb0JBQW9CO0FBQ2xCLGNBQVEsa0JBQWtCO0FBQUEsSUFDNUI7QUFBQSxJQUNBLGNBQWMsTUFBb0I7QUFDaEMsY0FBUSxjQUFjLElBQUk7QUFBQSxJQUM1QjtBQUFBLElBQ0EsYUFBYSxVQUFrQjtBQUM3QixjQUFRLGFBQWEsUUFBUTtBQUFBLElBQy9CO0FBQUEsSUFDQSxrQkFBa0I7QUFDaEIsY0FBUSxnQkFBZ0I7QUFBQSxJQUMxQjtBQUFBLElBQ0EsZUFBZSxRQUFxQjtBQUNsQyxjQUFRLGVBQWUsTUFBTTtBQUFBLElBQy9CO0FBQUEsSUFDQSxpQkFBaUI7QUFDZixjQUFRLGVBQWU7QUFBQSxJQUN6QjtBQUFBLElBQ0EsZUFBZTtBQUNiLGNBQVEsYUFBYTtBQUFBLElBQ3ZCO0FBQUEsRUFDRjtBQUdBLGlCQUFlLE9BQXNCO0FBQ25DLFVBQU0sUUFBUSxXQUFXO0FBQUEsTUFDdkIsU0FBUyxPQUFPLFNBQVMsUUFBUSxRQUFRO0FBQUEsTUFDekMsTUFBTSxRQUFRO0FBQUEsTUFDZCxRQUFRLFlBQVk7QUFBQSxJQUN0QixDQUFDO0FBQ0QsYUFBUztBQUNULGdCQUFZO0FBQ1osb0JBQWdCLFlBQVksSUFBSTtBQUNoQywwQkFBc0IsSUFBSTtBQUFBLEVBQzVCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiYXNzZXRzIiwgIkV2ZW50RW1pdHRlciIsICJhdWRpbyJdCn0K
