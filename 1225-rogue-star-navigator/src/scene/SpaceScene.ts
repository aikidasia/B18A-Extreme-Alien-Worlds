import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  AU_PER_WORLD_UNIT,
  INNER_OORT_AU,
  MAX_EPOCH_MYR,
  MIN_EPOCH_MYR,
  OUTER_OORT_AU,
  computeStarWorldPosition,
} from '../data/stars';
import type { RogueStarRuntime, Vec3 } from '../types';
import { warmupShaders } from '../shaderWarmup';

interface StarVisual {
  id: string;
  root: THREE.Group;
  coreMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  companionMesh?: THREE.Mesh;
  hitMesh: THREE.Mesh;
  trackLine: THREE.Line;
  trackMat: THREE.LineBasicMaterial;
  velocityArrow: THREE.Group;
  perihelionNode: THREE.Mesh;
  perihelionLine: THREE.Line;
  perihelionLineMat: THREE.LineBasicMaterial;
  rippleRing: THREE.Mesh;
  rippleMat: THREE.MeshBasicMaterial;
  selectionRing: THREE.Mesh;
}

interface CometSeed {
  baseRadius: number;
  theta: number;
  phi: number;
  speed: number;
  phase: number;
  size: number;
}

export class SpaceScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly composer: EffectComposer;
  public readonly controls: OrbitControls;

  private readonly canvas: HTMLCanvasElement;
  private readonly starVisuals = new Map<string, StarVisual>();
  private readonly hitMeshes: THREE.Mesh[] = [];
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNDC = new THREE.Vector2();

  private sunCoronaMat!: THREE.ShaderMaterial;
  private oortComets!: THREE.InstancedMesh;
  private cometSeeds: CometSeed[] = [];
  private readonly cometCount = 1400;
  private readonly dummy = new THREE.Object3D();
  private readonly tmpColor = new THREE.Color();
  private readonly baseCometColor = new THREE.Color('#78c8ff');
  private readonly perturbedCometColor = new THREE.Color('#ffaa44');
  private readonly dampenedCometColor = new THREE.Color('#5ef2d6');

  private gaiaGroup: THREE.Group;
  private gaiaBeamLine!: THREE.Line;
  private gaiaBeamMat!: THREE.LineBasicMaterial;
  private dampenerSphere!: THREE.Mesh;
  private dampenerMat!: THREE.MeshBasicMaterial;
  private dampenerPulseTime = -1;

  private cameraLerpTarget: THREE.Vector3 | null = null;
  private cameraLerpPos: THREE.Vector3 | null = null;
  private cameraLerpAlpha = 0;

  private pointerDownPos = { x: 0, y: 0 };
  private onStarClicked: (starId: string) => void;
  private elapsedVisualTime = 0;
  private contextLost = false;

  constructor(canvas: HTMLCanvasElement, onStarClicked: (starId: string) => void) {
    this.canvas = canvas;
    this.onStarClicked = onStarClicked;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#040816', 0.0022);

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.5, 650);
    this.camera.position.set(34, 30, 56);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 135;
    this.controls.maxPolarAngle = Math.PI * 0.94;
    this.controls.minPolarAngle = Math.PI * 0.06;
    this.controls.target.set(0, 0, 0);

    // Post-processing with disciplined selective bloom
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.floor(w / 2), Math.floor(h / 2)),
      0.42, // strength
      0.45, // radius
      0.85  // high threshold for selective glow
    );
    const outputPass = new OutputPass();
    this.composer.addPass(renderPass);
    this.composer.addPass(bloomPass);
    this.composer.addPass(outputPass);

    this.gaiaGroup = new THREE.Group();
    this.scene.add(this.gaiaGroup);

    this.setupLights();
    this.buildSpaceDome();
    this.buildBackgroundStarfield();
    this.buildSunAndSolarSystem();
    this.buildOortCloudRingsAndComets();
    this.buildGaiaBeamAndDampener();
    this.loadGaiaProbeModel();
    this.bindInputEvents();

    this.resize(w, h);
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight('#9ec5ff', '#182442', 1.4);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff2d6', 2.2);
    key.position.set(22, 35, 20);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#4cc9f0', 0.9);
    rim.position.set(-28, -14, -22);
    this.scene.add(rim);
  }

  private buildSpaceDome(): void {
    const geo = new THREE.SphereGeometry(320, 32, 20);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color('#040818') },
        uBand: { value: new THREE.Color('#0d1b3d') },
        uNadir: { value: new THREE.Color('#03050e') },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uBand;
        uniform vec3 uNadir;
        varying vec3 vDir;
        void main() {
          float y = vDir.y;
          float galacticBand = exp(-abs(y * 3.8 + sin(vDir.x * 3.0) * 0.35));
          vec3 base = y >= 0.0
            ? mix(uBand, uZenith, pow(clamp(y, 0.0, 1.0), 0.65))
            : mix(uBand, uNadir, pow(clamp(-y, 0.0, 1.0), 0.55));
          vec3 col = base + vec3(0.05, 0.09, 0.19) * galacticBand * 0.55;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const dome = new THREE.Mesh(geo, mat);
    dome.renderOrder = -10;
    this.scene.add(dome);
  }

  private buildBackgroundStarfield(): void {
    const count = 1200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#b8d4ff'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffe4b5'),
      new THREE.Color('#9be7ff'),
    ];
    for (let i = 0; i < count; i++) {
      const r = 155 + Math.random() * 145;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      const bright = 0.45 + Math.random() * 0.55;
      colors[i * 3] = c.r * bright;
      colors[i * 3 + 1] = c.g * bright;
      colors[i * 3 + 2] = c.b * bright;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
  }

  private buildSunAndSolarSystem(): void {
    // Glowing Sun core
    const sunGeo = new THREE.SphereGeometry(1.45, 28, 20);
    const sunMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffdf7a').multiplyScalar(1.9),
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.scene.add(sunMesh);

    // Sun Fresnel corona shell
    const coronaGeo = new THREE.SphereGeometry(2.35, 28, 20);
    this.sunCoronaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#ffae33') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(max(0.0, 1.0 - abs(dot(vNormal, vViewDir))), 2.2);
          float pulse = 0.88 + 0.12 * sin(uTime * 2.4);
          gl_FragColor = vec4(uColor * 1.45 * pulse, fresnel * 0.75);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(coronaGeo, this.sunCoronaMat));

    // Subtle Solar System ecliptic reference ring (Neptune/Kuiper stylized marker)
    const innerRing = this.createCircleLine(3.2, '#ffd166', 0.48);
    this.scene.add(innerRing);
  }

  private createCircleLine(radius: number, colorHex: string, opacity: number, segments = 128): THREE.LineLoop {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity,
      depthWrite: false,
    });
    return new THREE.LineLoop(geo, mat);
  }

  private buildOortCloudRingsAndComets(): void {
    const innerR = INNER_OORT_AU / AU_PER_WORLD_UNIT; // 8 units (20,000 AU)
    const outerR = OUTER_OORT_AU / AU_PER_WORLD_UNIT; // 40 units (100,000 AU)

    // Concentric galactic-plane rings at 10k, 20k (Inner Oort), 50k, 100k (Outer Oort) AU
    this.scene.add(this.createCircleLine(10000 / AU_PER_WORLD_UNIT, '#ffaa44', 0.32));
    this.scene.add(this.createCircleLine(innerR, '#38e8ff', 0.65));
    this.scene.add(this.createCircleLine(50000 / AU_PER_WORLD_UNIT, '#3a86ff', 0.25));
    this.scene.add(this.createCircleLine(outerR, '#4d7cff', 0.52));

    // Orthogonal vertical meridian rings so the Oort Cloud reads immediately as a 3D sphere
    const innerVert = this.createCircleLine(innerR, '#38e8ff', 0.22);
    innerVert.rotation.x = Math.PI / 2;
    this.scene.add(innerVert);

    const outerVertA = this.createCircleLine(outerR, '#4d7cff', 0.16);
    outerVertA.rotation.x = Math.PI / 2;
    this.scene.add(outerVertA);

    const outerVertB = this.createCircleLine(outerR, '#4d7cff', 0.16);
    outerVertB.rotation.z = Math.PI / 2;
    this.scene.add(outerVertB);

    // Subtle radial coordinate spokes in the XZ plane
    const spokePositions: number[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      spokePositions.push(Math.cos(a) * innerR, 0, Math.sin(a) * innerR);
      spokePositions.push(Math.cos(a) * outerR, 0, Math.sin(a) * outerR);
    }
    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokePositions, 3));
    const spokeMat = new THREE.LineBasicMaterial({
      color: '#25427a',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this.scene.add(new THREE.LineSegments(spokeGeo, spokeMat));

    // Instanced icy Oort Cloud comets
    const cometGeo = new THREE.OctahedronGeometry(0.18, 0);
    const cometMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.85,
    });
    this.oortComets = new THREE.InstancedMesh(cometGeo, cometMat, this.cometCount);
    this.oortComets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < this.cometCount; i++) {
      // 35% in Inner Hills Cloud (8..18), 65% in Outer Oort Cloud (18..41)
      const isInner = i < this.cometCount * 0.35;
      const baseRadius = isInner
        ? innerR * 0.85 + Math.random() * 11
        : 18 + Math.random() * (outerR - 17);
      const theta = Math.random() * Math.PI * 2;
      // Slightly concentrated near ecliptic for Inner Hills, spherical for Outer Oort
      const u = isInner ? (Math.random() - 0.5) * 0.85 : Math.random() * 2 - 1;
      const phi = Math.acos(Math.max(-1, Math.min(1, u)));

      this.cometSeeds.push({
        baseRadius,
        theta,
        phi,
        speed: (0.04 + Math.random() * 0.08) * (Math.random() < 0.5 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        size: 0.55 + Math.random() * 0.95,
      });

      this.oortComets.setColorAt(i, this.baseCometColor);
    }
    if (this.oortComets.instanceColor) {
      this.oortComets.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.oortComets);
  }

  private buildGaiaBeamAndDampener(): void {
    // Astrometry scanning beam from Gaia probe to selected star
    const beamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 10),
    ]);
    this.gaiaBeamMat = new THREE.LineBasicMaterial({
      color: '#5ef2d6',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.gaiaBeamLine = new THREE.Line(beamGeo, this.gaiaBeamMat);
    this.scene.add(this.gaiaBeamLine);

    // Harmonic Perturbation Dampener wave sphere
    const dampGeo = new THREE.SphereGeometry(1, 32, 20);
    this.dampenerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#4cf5d8').multiplyScalar(1.35),
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.dampenerSphere = new THREE.Mesh(dampGeo, this.dampenerMat);
    this.dampenerSphere.visible = false;
    this.scene.add(this.dampenerSphere);
  }

  private loadGaiaProbeModel(): void {
    const loader = new GLTFLoader();
    loader.load(
      'assets/models/gaia_probe.glb',
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.65 / maxDim;
        model.scale.setScalar(scale);
        this.gaiaGroup.add(model);
      },
      undefined,
      () => {
        // Silent fallback if GLB fails in an isolated test
        const fallback = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 1.1, 8),
          new THREE.MeshStandardMaterial({ color: '#5ef2d6', metalness: 0.6, roughness: 0.3 })
        );
        this.gaiaGroup.add(fallback);
      }
    );
  }

  public initRogueStars(stars: RogueStarRuntime[]): void {
    for (const star of stars) {
      const cfg = star.config;
      const color = new THREE.Color(cfg.colorHex);
      const root = new THREE.Group();

      // Star glowing core
      const coreGeo = new THREE.SphereGeometry(cfg.visualRadius * 0.68, 20, 16);
      const coreMat = new THREE.MeshBasicMaterial({
        color: color.clone().multiplyScalar(1.65),
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      root.add(coreMesh);

      // Soft outer halo
      const haloGeo = new THREE.SphereGeometry(cfg.visualRadius * 1.25, 20, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      root.add(haloMesh);

      // Binary companion (e.g., Scholz's Star brown dwarf companion!)
      let companionMesh: THREE.Mesh | undefined;
      if (cfg.isBinary) {
        const compGeo = new THREE.SphereGeometry(cfg.visualRadius * 0.38, 14, 12);
        const compMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(cfg.secondaryColorHex || '#c85a32').multiplyScalar(1.4),
        });
        companionMesh = new THREE.Mesh(compGeo, compMat);
        companionMesh.position.set(cfg.visualRadius * 1.4, 0, 0);
        root.add(companionMesh);
      }

      // Generous invisible raycast hit sphere for easy clicking/tapping
      const hitGeo = new THREE.SphereGeometry(3.2, 10, 8);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.starId = cfg.id;
      root.add(hitMesh);
      this.hitMeshes.push(hitMesh);

      // Selection reticle ring
      const selGeo = new THREE.RingGeometry(cfg.visualRadius * 1.55, cfg.visualRadius * 1.85, 32);
      const selMat = new THREE.MeshBasicMaterial({
        color: '#5ef2d6',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const selectionRing = new THREE.Mesh(selGeo, selMat);
      selectionRing.visible = false;
      root.add(selectionRing);

      // 3D Velocity Vector Arrow
      const velocityArrow = new THREE.Group();
      const shaftGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8);
      shaftGeo.translate(0, 1.8, 0);
      const coneGeo = new THREE.ConeGeometry(0.28, 0.9, 10);
      coneGeo.translate(0, 3.9, 0);
      const arrowMat = new THREE.MeshBasicMaterial({
        color: color.clone().lerp(new THREE.Color('#ffffff'), 0.35),
        transparent: true,
        opacity: 0.9,
      });
      velocityArrow.add(new THREE.Mesh(shaftGeo, arrowMat));
      velocityArrow.add(new THREE.Mesh(coneGeo, arrowMat));
      const vDir = new THREE.Vector3(cfg.velocityDir.x, cfg.velocityDir.y, cfg.velocityDir.z).normalize();
      velocityArrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vDir);
      root.add(velocityArrow);

      // Gravitational perturbation ripple ring around star
      const rippleGeo = new THREE.RingGeometry(1.4, 1.85, 48);
      const rippleMat = new THREE.MeshBasicMaterial({
        color: '#ff9a3c',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const rippleRing = new THREE.Mesh(rippleGeo, rippleMat);
      rippleRing.visible = false;
      root.add(rippleRing);

      this.scene.add(root);

      // Full 3D luminous vector trajectory track across [-5, +5] Myr
      const trackPts: THREE.Vector3[] = [];
      const steps = 40;
      for (let s = 0; s <= steps; s++) {
        const t = MIN_EPOCH_MYR + (s / steps) * (MAX_EPOCH_MYR - MIN_EPOCH_MYR);
        const p = computeStarWorldPosition(cfg, t);
        // Clamp visual track endpoints inside radius 110 so lines stay tidy in the observatory volume
        const v = new THREE.Vector3(p.x, p.y, p.z);
        if (v.length() <= 115) {
          trackPts.push(v);
        }
      }
      if (trackPts.length < 2) {
        const pA = computeStarWorldPosition(cfg, cfg.closestEpochMyr - 0.8);
        const pB = computeStarWorldPosition(cfg, cfg.closestEpochMyr + 0.8);
        trackPts.push(new THREE.Vector3(pA.x, pA.y, pA.z), new THREE.Vector3(pB.x, pB.y, pB.z));
      }
      const trackGeo = new THREE.BufferGeometry().setFromPoints(trackPts);
      const trackMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      });
      const trackLine = new THREE.Line(trackGeo, trackMat);
      this.scene.add(trackLine);

      // Closest Approach (Perihelion) diamond node + drop-line to Sun
      const pPos = computeStarWorldPosition(cfg, cfg.closestEpochMyr);
      const perihelionVec = new THREE.Vector3(pPos.x, pPos.y, pPos.z);
      const periGeo = new THREE.OctahedronGeometry(0.62, 0);
      const periMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#5ef2d6').multiplyScalar(1.4),
        transparent: true,
        opacity: 0.9,
      });
      const perihelionNode = new THREE.Mesh(periGeo, periMat);
      perihelionNode.position.copy(perihelionVec);
      perihelionNode.visible = false;
      this.scene.add(perihelionNode);

      const pLineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        perihelionVec,
      ]);
      const perihelionLineMat = new THREE.LineBasicMaterial({
        color: '#5ef2d6',
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const perihelionLine = new THREE.Line(pLineGeo, perihelionLineMat);
      perihelionLine.visible = false;
      this.scene.add(perihelionLine);

      this.starVisuals.set(cfg.id, {
        id: cfg.id,
        root,
        coreMesh,
        haloMesh,
        companionMesh,
        hitMesh,
        trackLine,
        trackMat,
        velocityArrow,
        perihelionNode,
        perihelionLine,
        perihelionLineMat,
        rippleRing,
        rippleMat,
        selectionRing,
      });
    }
  }

  public async warmup(): Promise<void> {
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
    });
  }

  public triggerDampenerPulse(): void {
    this.dampenerPulseTime = 0;
    this.dampenerSphere.visible = true;
    this.dampenerSphere.scale.setScalar(1);
    this.dampenerMat.opacity = 0.65;
  }

  public focusPosition(pos: Vec3, distance = 28): void {
    const target = new THREE.Vector3(pos.x, pos.y, pos.z);
    // Keep target clamped comfortably near the Oort Cloud volume
    if (target.length() > 55) {
      target.setLength(55);
    }
    const dir = this.camera.position.clone().sub(this.controls.target);
    if (dir.lengthSq() < 1) dir.set(1, 0.7, 1);
    dir.normalize().multiplyScalar(distance);

    this.cameraLerpTarget = target;
    this.cameraLerpPos = target.clone().add(dir);
    this.cameraLerpAlpha = 0.001;
  }

  public resetOverviewCamera(): void {
    this.cameraLerpTarget = new THREE.Vector3(0, 0, 0);
    this.cameraLerpPos = new THREE.Vector3(34, 30, 56);
    this.cameraLerpAlpha = 0.001;
  }

  public setTopDownCamera(): void {
    this.cameraLerpTarget = new THREE.Vector3(0, 0, 0);
    this.cameraLerpPos = new THREE.Vector3(0, 86, 8);
    this.cameraLerpAlpha = 0.001;
  }

  public update(
    dt: number,
    stars: RogueStarRuntime[],
    selectedStarId: string,
    parallaxLevel: number,
    isTitleScreen: boolean
  ): void {
    if (this.contextLost) return;
    this.elapsedVisualTime += dt;

    // Title screen slow cinematic orbit
    if (isTitleScreen) {
      const a = this.elapsedVisualTime * 0.12;
      this.camera.position.set(Math.cos(a) * 62, 26 + Math.sin(a * 0.7) * 6, Math.sin(a) * 62);
      this.controls.target.set(0, 0, 0);
    } else if (this.cameraLerpTarget && this.cameraLerpPos) {
      this.cameraLerpAlpha = Math.min(1, this.cameraLerpAlpha + dt * 2.8);
      const ease = 1 - Math.pow(1 - this.cameraLerpAlpha, 3);
      this.controls.target.lerp(this.cameraLerpTarget, ease * 0.25 + 0.08);
      this.camera.position.lerp(this.cameraLerpPos, ease * 0.25 + 0.08);
      if (this.cameraLerpAlpha >= 0.99) {
        this.cameraLerpTarget = null;
        this.cameraLerpPos = null;
      }
    }

    this.controls.update();

    // Update Sun corona shader
    this.sunCoronaMat.uniforms.uTime.value = this.elapsedVisualTime;

    // Orbit Gaia Observatory smoothly around the inner Solar System ring
    const gaiaAngle = this.elapsedVisualTime * 0.35;
    this.gaiaGroup.position.set(Math.cos(gaiaAngle) * 3.2, 0.45, Math.sin(gaiaAngle) * 3.2);
    this.gaiaGroup.rotation.y = -gaiaAngle + Math.PI / 2;

    // Track strongest active perturber for comet deflection visual
    let perturberPos: THREE.Vector3 | null = null;
    let perturberStrength = 0;

    let selectedPos = new THREE.Vector3(0, 0, 0);

    for (const st of stars) {
      const vis = this.starVisuals.get(st.config.id);
      if (!vis) continue;

      const p = st.currentPosWorld;
      vis.root.position.set(p.x, p.y, p.z);

      // Binary orbit animation (Scholz's Star!)
      if (vis.companionMesh) {
        const ba = this.elapsedVisualTime * 3.2;
        const r = st.config.visualRadius * 1.45;
        vis.companionMesh.position.set(Math.cos(ba) * r, Math.sin(ba * 0.7) * 0.25, Math.sin(ba) * r);
      }

      const isSelected = st.config.id === selectedStarId;
      if (isSelected) {
        selectedPos.set(p.x, p.y, p.z);
      }

      // Selection ring billboards toward camera
      vis.selectionRing.visible = isSelected;
      if (isSelected) {
        vis.selectionRing.quaternion.copy(this.camera.quaternion);
        const pulse = 1 + 0.1 * Math.sin(this.elapsedVisualTime * 5.0);
        vis.selectionRing.scale.setScalar(pulse);
      }

      // Track line luminance based on traced / selected status
      vis.trackMat.opacity = st.traced ? (isSelected ? 0.92 : 0.62) : isSelected ? 0.48 : 0.16;

      // Closest-approach node visible if traced or Parallax Sensor Lv >= 2
      const showPerihelion = st.traced || parallaxLevel >= 2;
      vis.perihelionNode.visible = showPerihelion;
      vis.perihelionLine.visible = showPerihelion && (isSelected || st.forecasted);
      if (showPerihelion) {
        vis.perihelionNode.rotation.y = this.elapsedVisualTime * 1.6;
        vis.perihelionLineMat.opacity = isSelected ? 0.65 : 0.28;
      }

      // Gravitational perturbation ripple ring
      if (st.perturbationActive && !st.dampened) {
        vis.rippleRing.visible = true;
        vis.rippleRing.quaternion.copy(this.camera.quaternion);
        const wave = (this.elapsedVisualTime * 1.4) % 1;
        const scale = 1.2 + wave * 11.5 * st.config.perturbationStrength;
        vis.rippleRing.scale.setScalar(scale);
        vis.rippleMat.opacity = (1 - wave) * 0.72;

        if (st.config.perturbationStrength > perturberStrength) {
          perturberStrength = st.config.perturbationStrength;
          perturberPos = vis.root.position;
        }
      } else {
        vis.rippleRing.visible = false;
      }
    }

    // Update Gaia astrometry scanning beam toward selected star
    if (!isTitleScreen && selectedPos.lengthSq() > 0.1) {
      this.gaiaBeamLine.visible = true;
      const posAttr = this.gaiaBeamLine.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(0, this.gaiaGroup.position.x, this.gaiaGroup.position.y, this.gaiaGroup.position.z);
      posAttr.setXYZ(1, selectedPos.x, selectedPos.y, selectedPos.z);
      posAttr.needsUpdate = true;
      this.gaiaBeamMat.opacity = 0.28 + 0.16 * Math.sin(this.elapsedVisualTime * 4.5);
    } else {
      this.gaiaBeamLine.visible = false;
    }

    // Update Perturbation Dampener wave sphere
    if (this.dampenerPulseTime >= 0) {
      this.dampenerPulseTime += dt;
      const duration = 1.45;
      const progress = this.dampenerPulseTime / duration;
      if (progress >= 1) {
        this.dampenerPulseTime = -1;
        this.dampenerSphere.visible = false;
      } else {
        const radius = 2 + progress * 44;
        this.dampenerSphere.scale.setScalar(radius);
        this.dampenerSphere.rotation.y += dt * 0.9;
        this.dampenerMat.opacity = (1 - progress) * 0.55;
      }
    }

    // Update instanced Oort Cloud comets (swirl + perturbation inward dive!)
    this.updateOortComets(perturberPos, perturberStrength);

    this.composer.render();
  }

  private updateOortComets(perturberPos: THREE.Vector3 | null, perturberStrength: number): void {
    const t = this.elapsedVisualTime;
    const dampActive = this.dampenerPulseTime >= 0;

    for (let i = 0; i < this.cometCount; i++) {
      const c = this.cometSeeds[i];
      const theta = c.theta + t * c.speed;
      const sinPhi = Math.sin(c.phi);
      let r = c.baseRadius;
      let cx = r * sinPhi * Math.cos(theta);
      let cy = r * Math.cos(c.phi);
      let cz = r * sinPhi * Math.sin(theta);

      let perturbFactor = 0;
      if (perturberPos) {
        const dx = cx - perturberPos.x;
        const dy = cy - perturberPos.y;
        const dz = cz - perturberPos.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < 625) {
          // Comets within 25 world units of the passing star get stirred inward!
          perturbFactor = (1 - Math.sqrt(distSq) / 25) * perturberStrength;
          const dive = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + c.phase));
          const inwardScale = 1 - perturbFactor * 0.68 * dive;
          cx *= inwardScale;
          cy *= inwardScale;
          cz *= inwardScale;
        }
      }

      this.dummy.position.set(cx, cy, cz);
      const scale = c.size * (1 + perturbFactor * 1.45);
      this.dummy.scale.setScalar(scale);
      this.dummy.updateMatrix();
      this.oortComets.setMatrixAt(i, this.dummy.matrix);

      if (dampActive) {
        this.tmpColor.copy(this.baseCometColor).lerp(this.dampenedCometColor, 0.72);
      } else if (perturbFactor > 0.08) {
        this.tmpColor.copy(this.baseCometColor).lerp(this.perturbedCometColor, Math.min(1, perturbFactor * 1.3));
      } else {
        this.tmpColor.copy(this.baseCometColor);
      }
      this.oortComets.setColorAt(i, this.tmpColor);
    }

    this.oortComets.instanceMatrix.needsUpdate = true;
    if (this.oortComets.instanceColor) {
      this.oortComets.instanceColor.needsUpdate = true;
    }
  }

  private bindInputEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
      // Cancel auto-camera lerp if user manually drags
      this.cameraLerpTarget = null;
      this.cameraLerpPos = null;
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moved > 8) return; // Was an orbit drag, not a tap/click

      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
      if (hits.length > 0) {
        const starId = hits[0].object.userData.starId as string | undefined;
        if (starId) {
          this.onStarClicked(starId);
        }
      }
    });

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
    });
  }

  public resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
  }
}
