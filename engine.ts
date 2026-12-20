import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from './audio';
import { getBallStyleById, getCharacterById } from './characters';
import { formatChallengeLabel, getStrings } from './i18n';
import { ARENA_H, ARENA_W, BALL_RADIUS, PITCH_PAD } from './levels';
import {
  arenaToWorldX,
  arenaToWorldZ,
  BALL_R_3D,
  buildBallMesh,
  buildCoinRig,
  buildConeRig,
  buildGoalRig,
  buildPlayerRig,
  buildStadiumStageGroup,
  buildTargetRingRig,
  buildWallMesh,
  CoinRig,
  createCalloutSprite,
  disposeObject3D,
  getEnvironmentAtmosphere,
  GoalRig,
  PlayerRig,
  TargetRig,
  WORLD_SCALE,
} from './threeModels';
import {
  BallStyleProfile,
  BounceWall,
  CameraMode,
  CharacterProfile,
  CoinPickup,
  DefenderBlueprint,
  HudSnapshot,
  LanguageCode,
  StageClearSummary,
  StageConfig,
  TargetMarker,
  Vec2,
} from './types';

interface RuntimeDefender extends DefenderBlueprint {
  vx: number;
  vy: number;
  originX: number;
  originY: number;
  facing: number;
  smoothFacing: number;
  stridePhase: number;
  patrolT: number;
  patrolDir: 1 | -1;
  alerted: boolean;
  slidePhase: 'idle' | 'windup' | 'lunge' | 'recover';
  slideTimer: number;
  slideDirX: number;
  slideDirY: number;
  wasNearBall: boolean;
  dribbleCooldown: number;
  shockwaveCooldown: number;
  tackleAttemptBlend: number;
  evadeTimer: number;
  evadeSpinDir: 1 | -1;
  keeperAnticipationOffset: number;
  keeperStancePhase: number;
  animBodyY: number;
  animLeanZ: number;
  animTiltX: number;
  animTwistY: number;
  animLeftLegZ: number;
  animRightLegZ: number;
  animLeftArmZ: number;
  animRightArmZ: number;
  animArmSpreadX: number;
  animOpacity: number;
  rig?: PlayerRig;
  coneGroup?: THREE.Group;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  spin: number;
  spinSpeed: number;
  color: THREE.Color;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxRadius: number;
}

interface FloatingCallout {
  sprite: THREE.Sprite;
  life: number;
  maxLife: number;
}

interface NetNode {
  x: number;
  y: number;
  baseX: number;
  vx: number;
}

interface WeatherDrop {
  x: number;
  y: number;
  z: number;
  speed: number;
  phase: number;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onStageClear: (summary: StageClearSummary) => void;
  onTackled: (distanceMeters: number, dribbles: number) => void;
  onPauseRequest: () => void;
}

const DASH_DURATION = 0.21;
const BASE_DASH_COOLDOWN = 1.35;
const DASH_SPEED_MULT = 1.76;
const SHOT_COOLDOWN = 1.5;
const BASE_ACCEL = 1520;
const MAX_DRIBBLE_SPEED = 248;
const MAX_PARTICLES = 180;
const MAX_TRAIL = 28;
const WEATHER_COUNT = 120;
const SHOCKWAVE_POOL = 8;

// Module-level preallocated math helpers (Zero-GC render loop)
const _axisVec = new THREE.Vector3();
const _rollQuat = new THREE.Quaternion();
const _camDesired = new THREE.Vector3();
const _lookDesired = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class DribbleGameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;

  private stageRoot = new THREE.Group();
  private entitiesRoot = new THREE.Group();
  private fxRoot = new THREE.Group();

  private strikerRig: PlayerRig | null = null;
  private ballGroup: THREE.Group | null = null;
  private ballShadowMesh: THREE.Mesh;
  private dashRingMesh: THREE.Mesh;
  private shieldGroup: THREE.Group;
  private goalRig: GoalRig | null = null;
  private targetRigs: TargetRig[] = [];
  private coinRigs: CoinRig[] = [];

  private particleInstanced: THREE.InstancedMesh;
  private trailInstanced: THREE.InstancedMesh;
  private weatherInstanced: THREE.InstancedMesh;
  private shockwavePool: ShockwaveRing[] = [];
  private weatherDrops: WeatherDrop[] = [];

  private stage: StageConfig | null = null;
  private character: CharacterProfile = getCharacterById('kareem');
  private ballStyle: BallStyleProfile = getBallStyleById('classic');
  private language: LanguageCode = 'ar';
  private cameraMode: CameraMode = 'follow';

  private frameId: number | null = null;
  private isTimerFrame = false;
  private lastTimestamp = 0;
  private running = false;
  private paused = false;
  private destroyed = false;
  private outcome: 'active' | 'scored' | 'tackled' = 'active';
  private outcomeDelayTimer = 0;
  private hitstopTimer = 0;

  // Ball & Striker state (2D arena physics coordinates)
  private ballX = 110;
  private ballY = 360;
  private ballVx = 0;
  private ballVy = 0;
  private ballLiftY = 0;
  private ballLiftVy = 0;
  private squashX = 1;
  private squashY = 1;
  private aimAngle = 0;
  private strikerStride = 0;
  private strikerSmoothFacing = 0;
  private strikerAnimBodyY = 0;
  private strikerAnimLeanZ = 0;
  private strikerAnimLeftLegZ = 0;
  private strikerAnimRightLegZ = 0;
  private strikerAnimLeftArmZ = 0;
  private strikerAnimRightArmZ = 0;
  private strikerAnimArmSpreadX = 0.08;

  private dashTimer = 0;
  private dashCooldownTimer = 0;
  private shotCooldownTimer = 0;
  private shotActiveTimer = 0;
  private boostTimer = 0;
  private superShieldTimer = 0;
  private spawnGraceTimer = 0.55;
  private trailPoints: { x: number; y: number; lift: number; alpha: number; isShot: boolean }[] = [];

  // Stage metrics & scoring
  private elapsedSec = 0;
  private distanceMeters = 0;
  private dribbles = 0;
  private dribblePoints = 0;
  private targetPoints = 0;
  private bonusCoinsCollected = 0;
  private combo = 1.0;
  private comboDecayTimer = 0;
  private hudSyncAccum = 0;
  private tapAudioCooldown = 0;

  // Camera shake
  private shakeIntensity = 0;

  // Entities & FX
  private defenders: RuntimeDefender[] = [];
  private targets: TargetMarker[] = [];
  private coins: CoinPickup[] = [];
  private particles: Particle[] = [];
  private callouts: FloatingCallout[] = [];
  private netNodes: NetNode[] = [];

  // Input state
  private heldKeys = new Set<string>();
  private dashQueued = false;
  private shotQueued = false;
  private pointerActive = false;
  private pointerId: number | null = null;
  private pointerStartX = 0;
  private pointerStartY = 0;
  private pointerCurrX = 0;
  private pointerCurrY = 0;

  private resizeObserver: ResizeObserver | null = null;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x3ab6f5);
    this.scene.fog = new THREE.Fog(0xfce6b2, 105, 250);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmrem.dispose();

    const w = Math.max(280, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.5, 420);
    this.camera.position.set(-22, 6.2, 1.55);
    this.camera.lookAt(10, 1.35, 0);

    // 3-Point Warm Sunlit Stadium Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xfff3c4, 0x3b6e24, 1.32);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffe7aa, 3.35);
    this.keyLight.position.set(-18, 44, 24);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 6;
    this.keyLight.shadow.camera.far = 110;
    this.keyLight.shadow.camera.left = -45;
    this.keyLight.shadow.camera.right = 45;
    this.keyLight.shadow.camera.top = 30;
    this.keyLight.shadow.camera.bottom = -30;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xffd28e, 0.92);
    this.fillLight.position.set(28, 22, -26);
    this.scene.add(this.fillLight);

    this.scene.add(this.stageRoot, this.entitiesRoot, this.fxRoot);

    // Ball soft ground contact shadow disc
    this.ballShadowMesh = new THREE.Mesh(
      new THREE.CircleGeometry(BALL_R_3D * 1.15, 20),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    );
    this.ballShadowMesh.rotation.x = -Math.PI / 2;
    this.ballShadowMesh.position.y = 0.03;
    this.fxRoot.add(this.ballShadowMesh);

    // Dash Readiness Ground Ring under ball
    this.dashRingMesh = new THREE.Mesh(
      new THREE.RingGeometry(BALL_R_3D * 1.35, BALL_R_3D * 1.68, 32),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.58,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.dashRingMesh.rotation.x = -Math.PI / 2;
    this.dashRingMesh.position.y = 0.04;
    this.fxRoot.add(this.dashRingMesh);

    // VIP Superpower Shockwave Shield Dome
    this.shieldGroup = new THREE.Group();
    const domeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(BALL_R_3D * 2.25, 20, 14),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        wireframe: true,
        transparent: true,
        opacity: 0.68,
      })
    );
    const shieldOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(BALL_R_3D * 2.45, 0.08, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    shieldOrbit.rotation.x = Math.PI / 2;
    this.shieldGroup.add(domeMesh, shieldOrbit);
    this.shieldGroup.visible = false;
    this.fxRoot.add(this.shieldGroup);

    // Pooled InstancedMeshes for Particles, Trail, Shockwaves & Weather (Zero-GC)
    const pGeo = new THREE.OctahedronGeometry(0.16, 0);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleInstanced = new THREE.InstancedMesh(pGeo, pMat, MAX_PARTICLES);
    this.particleInstanced.frustumCulled = false;
    this.particleInstanced.count = 0;
    this.fxRoot.add(this.particleInstanced);

    const tGeo = new THREE.SphereGeometry(BALL_R_3D * 0.52, 10, 8);
    const tMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.trailInstanced = new THREE.InstancedMesh(tGeo, tMat, MAX_TRAIL);
    this.trailInstanced.frustumCulled = false;
    this.trailInstanced.count = 0;
    this.fxRoot.add(this.trailInstanced);

    const ringGeo = new THREE.RingGeometry(0.7, 1.0, 32);
    for (let i = 0; i < SHOCKWAVE_POOL; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(ringGeo, rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.y = 0.05;
      rMesh.visible = false;
      this.fxRoot.add(rMesh);
      this.shockwavePool.push({ mesh: rMesh, life: 0, maxLife: 0.4, maxRadius: 2.5 });
    }

    const wGeo = new THREE.BoxGeometry(0.08, 0.75, 0.08);
    const wMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.weatherInstanced = new THREE.InstancedMesh(wGeo, wMat, WEATHER_COUNT);
    this.weatherInstanced.frustumCulled = false;
    this.weatherInstanced.count = 0;
    this.fxRoot.add(this.weatherInstanced);

    for (let i = 0; i < WEATHER_COUNT; i++) {
      this.weatherDrops.push({
        x: (Math.random() - 0.5) * 90,
        y: Math.random() * 24 + 1,
        z: (Math.random() - 0.5) * 56,
        speed: 0.7 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.rebuildLoadoutMeshes();
    this.bindEvents();
    this.handleResize();
  }

  private computeFullPitchView(desiredCam: THREE.Vector3, desiredLook: THREE.Vector3): number {
    const aspect = Math.max(0.35, this.camera.aspect || 1);
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const tanHalfV = Math.tan(vFovRad * 0.5);
    const tanHalfH = tanHalfV * aspect;

    // Frame full pitch + goal depth + perimeter ad boards (86m x 53m centered at origin)
    const halfW = 43.2;
    const halfD = 26.8;
    const pitchDeg = aspect < 1 ? 68 : 56;
    const pitchRad = THREE.MathUtils.degToRad(pitchDeg);
    const sinP = Math.sin(pitchRad);
    const cosP = Math.cos(pitchRad);

    const dHoriz = halfW / tanHalfH + halfD * cosP;
    const dVert = halfD * (sinP / tanHalfV + cosP);
    const dist = Math.max(dHoriz, dVert) * 1.06;

    desiredLook.set(0, 0, -0.5);
    desiredCam.set(0, dist * sinP, dist * cosP - 0.5);
    return dist;
  }

  private updateFogRange() {
    if (!(this.scene.fog instanceof THREE.Fog)) return;
    if (this.cameraMode === 'full_pitch') {
      const dist = this.computeFullPitchView(_camDesired, _lookDesired);
      this.scene.fog.near = Math.max(170, dist + 60);
      this.scene.fog.far = Math.max(340, dist + 220);
    } else {
      this.scene.fog.near = 105;
      this.scene.fog.far = 250;
    }
  }

  public toggleCameraMode(): CameraMode {
    this.cameraMode = this.cameraMode === 'follow' ? 'full_pitch' : 'follow';
    this.updateFogRange();
    return this.cameraMode;
  }

  public getCameraMode(): CameraMode {
    return this.cameraMode;
  }

  public setLoadout(character: CharacterProfile, ballStyle: BallStyleProfile) {
    const changed =
      this.character.id !== character.id || this.ballStyle.id !== ballStyle.id;
    this.character = character;
    this.ballStyle = ballStyle;
    if (changed) {
      this.rebuildLoadoutMeshes();
    }
  }

  private rebuildLoadoutMeshes() {
    if (this.strikerRig) {
      this.entitiesRoot.remove(this.strikerRig.group);
      disposeObject3D(this.strikerRig.group);
    }
    if (this.ballGroup) {
      this.entitiesRoot.remove(this.ballGroup);
      disposeObject3D(this.ballGroup);
    }

    this.strikerRig = buildPlayerRig({
      jerseyColor: this.character.jerseyPrimary,
      accentColor: this.character.jerseySecondary,
      hairColor: this.character.hairColor,
      hasCrown: Boolean(this.character.hasSuperpower),
      scale: 0.96,
    });
    this.entitiesRoot.add(this.strikerRig.group);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.ballGroup = buildBallMesh(this.ballStyle, maxAniso);
    this.entitiesRoot.add(this.ballGroup);

    (this.dashRingMesh.material as THREE.MeshBasicMaterial).color.set(
      this.character.trailColor
    );
  }

  public setLanguage(lang: LanguageCode) {
    this.language = lang;
    this.pushHudSnapshot();
  }

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  public destroy() {
    this.destroyed = true;
    this.stop();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);

    this.resizeObserver?.disconnect();

    this.clearCallouts();
    disposeObject3D(this.scene);
    this.envRenderTarget.dispose();
    this.renderer.dispose();
  }

  private handleResize() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width || window.innerWidth));
    const h = Math.max(240, Math.floor(rect.height || window.innerHeight));
    const aspect = w / h;
    const portraitBoost = aspect < 1 ? Math.min(20, (1 - aspect) * 32) : 0;
    this.camera.fov = 48 + portraitBoost;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.updateFogRange();
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
  }

  private onWindowBlur = () => {
    this.heldKeys.clear();
    this.pointerActive = false;
    this.pointerId = null;
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.heldKeys.clear();
      this.pointerActive = false;
      this.pointerId = null;
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      if (this.running) {
        e.preventDefault();
      }
    }

    if (code === 'Escape' && this.running && this.outcome === 'active') {
      this.callbacks.onPauseRequest();
      return;
    }

    if (
      (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') &&
      !e.repeat &&
      this.running &&
      !this.paused &&
      this.outcome === 'active' &&
      this.stage?.dailyModifier !== 'no_dash'
    ) {
      this.dashQueued = true;
    }

    if (
      (code === 'KeyE' || code === 'KeyF') &&
      !e.repeat &&
      this.running &&
      !this.paused &&
      this.outcome === 'active' &&
      this.stage?.dailyModifier !== 'pro_dribbles'
    ) {
      this.shotQueued = true;
    }

    this.heldKeys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent) => {
    if (!this.running || this.paused || this.outcome !== 'active') return;
    if (e.button === 2) {
      if (this.stage?.dailyModifier !== 'pro_dribbles') {
        this.shotQueued = true;
      }
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.pointerActive = true;
    this.pointerId = e.pointerId;
    this.pointerStartX = e.clientX;
    this.pointerStartY = e.clientY;
    this.pointerCurrX = e.clientX;
    this.pointerCurrY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.pointerActive || e.pointerId !== this.pointerId) return;
    this.pointerCurrX = e.clientX;
    this.pointerCurrY = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerId === this.pointerId) {
      this.pointerActive = false;
      this.pointerId = null;
    }
  };

  public triggerDash() {
    if (
      this.running &&
      !this.paused &&
      this.outcome === 'active' &&
      this.stage?.dailyModifier !== 'no_dash'
    ) {
      this.dashQueued = true;
    }
  }

  public triggerPowerShot() {
    if (
      this.running &&
      !this.paused &&
      this.outcome === 'active' &&
      this.stage?.dailyModifier !== 'pro_dribbles'
    ) {
      this.shotQueued = true;
    }
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      this.heldKeys.clear();
      this.pointerActive = false;
    } else {
      this.lastTimestamp = performance.now();
    }
  }

  public reviveAfterTackle() {
    if (!this.stage) return;
    this.outcome = 'active';
    this.outcomeDelayTimer = 0;
    this.hitstopTimer = 0;
    this.paused = false;
    this.spawnGraceTimer = 2.4;
    this.superShieldTimer = 1.8;
    this.dashCooldownTimer = 0;
    this.shotCooldownTimer = 0;
    this.ballVx = 0;
    this.ballVy = 0;
    if (
      this.stage.dailyModifier === 'strict_timer' &&
      this.stage.strictTimeLimitSec !== undefined &&
      this.elapsedSec >= this.stage.strictTimeLimitSec - 2.5
    ) {
      this.elapsedSec = Math.max(0, this.stage.strictTimeLimitSec - 3.5);
    }

    // Nudge defenders slightly away from ball so player has clean breathing room
    for (const def of this.defenders) {
      const dx = def.x - this.ballX;
      const dy = def.y - this.ballY;
      const d = Math.hypot(dx, dy);
      if (d < 85 && def.kind !== 'keeper' && def.kind !== 'cone') {
        const nx = d > 1 ? dx / d : 1;
        const ny = d > 1 ? dy / d : 0;
        def.x = Math.max(PITCH_PAD + 35, Math.min(this.stage.goalX - 50, def.x + nx * 70));
        def.y = Math.max(PITCH_PAD + 35, Math.min(ARENA_H - PITCH_PAD - 35, def.y + ny * 70));
      }
    }

    soundEngine.playBoostPad();
    this.spawnBurst(this.ballX, this.ballY, 24, ['#34d399', '#fde047', '#ffffff'], 230);
    this.spawnShockwave(this.ballX, this.ballY, 0x34d399, 3.6, 0.52);
    this.lastTimestamp = performance.now();
    this.pushHudSnapshot();
  }

  private clearCallouts() {
    for (const c of this.callouts) {
      this.fxRoot.remove(c.sprite);
      if (c.sprite.material.map) c.sprite.material.map.dispose();
      c.sprite.material.dispose();
    }
    this.callouts = [];
  }

  public loadStage(stage: StageConfig) {
    this.stage = stage;
    this.outcome = 'active';
    this.outcomeDelayTimer = 0;
    this.hitstopTimer = 0;
    this.paused = false;

    this.ballX = stage.spawn.x;
    this.ballY = stage.spawn.y;
    this.ballVx = 0;
    this.ballVy = 0;
    this.ballLiftY = 0;
    this.ballLiftVy = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.aimAngle = 0;
    this.strikerStride = 0;
    this.strikerSmoothFacing = 0;
    this.strikerAnimBodyY = 0;
    this.strikerAnimLeanZ = 0;
    this.strikerAnimLeftLegZ = 0;
    this.strikerAnimRightLegZ = 0;
    this.strikerAnimLeftArmZ = 0;
    this.strikerAnimRightArmZ = 0;
    this.strikerAnimArmSpreadX = 0.08;

    this.dashTimer = 0;
    this.dashCooldownTimer = 0;
    this.shotCooldownTimer = 0;
    this.shotActiveTimer = 0;
    this.boostTimer = 0;
    this.superShieldTimer = 0;
    this.spawnGraceTimer = 0.55;
    this.trailPoints = [];

    this.elapsedSec = 0;
    this.distanceMeters = 0;
    this.dribbles = 0;
    this.dribblePoints = 0;
    this.targetPoints = 0;
    this.bonusCoinsCollected = 0;
    this.combo = 1.0;
    this.comboDecayTimer = 0;
    this.hudSyncAccum = 0;
    this.shakeIntensity = 0;
    this.particles = [];
    for (const sw of this.shockwavePool) {
      sw.life = 0;
      sw.mesh.visible = false;
    }
    this.clearCallouts();
    this.dashQueued = false;
    this.shotQueued = false;

    // Clear previous stage 3D groups & dispose cleanly
    while (this.stageRoot.children.length > 0) {
      const child = this.stageRoot.children[0];
      this.stageRoot.remove(child);
      disposeObject3D(child);
    }
    for (const d of this.defenders) {
      if (d.rig) {
        this.entitiesRoot.remove(d.rig.group);
        disposeObject3D(d.rig.group);
      }
      if (d.coneGroup) {
        this.entitiesRoot.remove(d.coneGroup);
        disposeObject3D(d.coneGroup);
      }
    }
    for (const tr of this.targetRigs) {
      this.entitiesRoot.remove(tr.group);
      disposeObject3D(tr.group);
    }
    this.targetRigs = [];
    for (const cr of this.coinRigs) {
      this.entitiesRoot.remove(cr.group);
      disposeObject3D(cr.group);
    }
    this.coinRigs = [];

    // Update sky, fog & warm lighting per environment
    const atmo = getEnvironmentAtmosphere(stage.environment.id);
    (this.scene.background as THREE.Color).setHex(atmo.skyColor);
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.setHex(atmo.fogColor);
    }
    this.keyLight.color.setHex(atmo.keyColor);
    this.keyLight.intensity = atmo.keyIntensity;
    this.fillLight.color.setHex(atmo.fillColor);
    this.fillLight.intensity = atmo.fillIntensity;
    this.hemiLight.color.setHex(atmo.hemiSky);
    this.hemiLight.groundColor.setHex(atmo.hemiGround);
    this.hemiLight.intensity = atmo.hemiIntensity;

    // Build 3D Stadium & Pitch
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const stadium = buildStadiumStageGroup(stage, maxAniso, this.isSoftwareGl);
    this.stageRoot.add(stadium);

    // Build Bounce Walls
    for (const wall of stage.walls) {
      this.stageRoot.add(buildWallMesh(wall, stage.environment));
    }

    // Build 3D Goal & Animated Net
    this.goalRig = buildGoalRig(
      arenaToWorldX(stage.goalX),
      arenaToWorldZ(stage.goalY),
      stage.goalWidth * WORLD_SCALE,
      stage.goalDepth * WORLD_SCALE
    );
    this.stageRoot.add(this.goalRig.group);

    // Build 3D Golden Targets
    this.targets = stage.targets.map((t) => ({ ...t, hit: false }));
    for (const tgt of this.targets) {
      const trig = buildTargetRingRig(tgt.x, tgt.y, tgt.radius);
      this.targetRigs.push(trig);
      this.entitiesRoot.add(trig.group);
    }

    // Build 3D Collectible Coins (for Bonus Coin Stages)
    this.coins = (stage.coins ?? []).map((c) => ({ ...c, collected: false }));
    for (const c of this.coins) {
      const crig = buildCoinRig(c.x, c.y, c.radius);
      this.coinRigs.push(crig);
      this.entitiesRoot.add(crig.group);
    }

    // Build 3D Defenders & Cones
    this.defenders = stage.defenders.map((d) => {
      let startX = d.x;
      let startY = d.y;
      if (d.kind === 'patrol' && d.waypoints && d.waypoints.length >= 2) {
        const p = d.phaseOffset ?? 0;
        startX = d.waypoints[0].x + (d.waypoints[1].x - d.waypoints[0].x) * p;
        startY = d.waypoints[0].y + (d.waypoints[1].y - d.waypoints[0].y) * p;
      }

      const rt: RuntimeDefender = {
        ...d,
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        originX: d.x,
        originY: d.y,
        facing: Math.PI,
        smoothFacing: Math.PI,
        stridePhase: (d.phaseOffset ?? 0) * Math.PI * 2,
        patrolT: d.phaseOffset ?? 0,
        patrolDir: 1,
        alerted: false,
        slidePhase: 'idle',
        slideTimer: 0,
        slideDirX: -1,
        slideDirY: 0,
        wasNearBall: false,
        dribbleCooldown: 0,
        shockwaveCooldown: 0,
        tackleAttemptBlend: 0,
        evadeTimer: 0,
        evadeSpinDir: 1,
        keeperAnticipationOffset: 0,
        keeperStancePhase: (d.phaseOffset ?? 0) * Math.PI * 2,
        animBodyY: 0,
        animLeanZ: 0,
        animTiltX: 0,
        animTwistY: 0,
        animLeftLegZ: 0,
        animRightLegZ: 0,
        animLeftArmZ: 0,
        animRightArmZ: 0,
        animArmSpreadX: 0.08,
        animOpacity: 1,
      };

      if (d.kind === 'cone') {
        const cone = buildConeRig(d.radius * WORLD_SCALE);
        cone.position.set(arenaToWorldX(startX), 0, arenaToWorldZ(startY));
        this.entitiesRoot.add(cone);
        rt.coneGroup = cone;
      } else {
        const rig = buildPlayerRig({
          jerseyColor: d.jerseyColor,
          accentColor: d.accentColor,
          hairColor: d.kind === 'keeper' ? '#0f172a' : '#1e293b',
          isKeeper: d.kind === 'keeper',
          scale: d.kind === 'keeper' ? 1.08 : 1.0,
          visionRadius3D:
            (d.kind === 'chaser' || d.kind === 'interceptor') && d.visionRadius
              ? d.visionRadius * WORLD_SCALE
              : undefined,
        });
        rig.group.position.set(arenaToWorldX(startX), 0, arenaToWorldZ(startY));
        this.entitiesRoot.add(rig.group);
        rt.rig = rig;
      }
      return rt;
    });

    const nodeCount = 9;
    this.netNodes = [];
    for (let i = 0; i < nodeCount; i++) {
      const ratio = i / (nodeCount - 1);
      const ny = stage.goalY - stage.goalWidth / 2 + ratio * stage.goalWidth;
      const backX = stage.goalX + stage.goalDepth;
      this.netNodes.push({
        x: backX,
        y: ny,
        baseX: backX,
        vx: 0,
      });
    }

    // Snap camera immediately near spawn on stage load
    const wx = arenaToWorldX(this.ballX);
    const wz = arenaToWorldZ(this.ballY);
    if (this.cameraMode === 'full_pitch') {
      this.computeFullPitchView(this.camera.position, _camCurrentLook);
    } else {
      this.camera.position.set(wx - 11.2, 6.2, wz * 0.82 + 1.55);
      _camCurrentLook.set(wx + 16.5, 1.35, wz * 0.88);
    }
    this.updateFogRange();
    this.camera.lookAt(_camCurrentLook);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.syncVisualMeshes(0);
    this.pushHudSnapshot();
  }

  private scheduleNextTick(tickFn: (now: number) => void) {
    if (!this.running || this.destroyed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!this.running || this.destroyed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          this.isTimerFrame = true;
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.isTimerFrame = true;
          this.frameId = window.setTimeout(() => tickFn(performance.now()), 80);
        }
      };
      this.isTimerFrame = true;
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.isTimerFrame = false;
      this.frameId = requestAnimationFrame(tickFn);
    }
  }

  public start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      if (!this.running || this.destroyed) return;
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      if (!this.paused && this.stage) {
        this.update(dt);
        this.syncVisualMeshes(dt);
        this.renderer.render(this.scene, this.camera);
      } else if (this.stage) {
        this.renderer.render(this.scene, this.camera);
      }

      this.scheduleNextTick(tick);
    };

    if (this.isSoftwareGl) {
      this.isTimerFrame = true;
      this.frameId = window.setTimeout(() => tick(performance.now()), 16);
    } else {
      this.isTimerFrame = false;
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public stop() {
    this.running = false;
    if (this.frameId !== null) {
      if (this.isTimerFrame) {
        clearTimeout(this.frameId);
      } else {
        cancelAnimationFrame(this.frameId);
      }
      this.frameId = null;
    }
  }

  private getDashCooldownDuration(): number {
    return BASE_DASH_COOLDOWN * this.character.dashCooldownMult;
  }

  private isChallengeSatisfiedOnScore(): boolean {
    if (!this.stage) return false;
    const ch = this.stage.challenge;
    if (ch.type === 'time_limit') return this.elapsedSec <= ch.targetValue;
    if (ch.type === 'min_dribbles') return this.dribbles >= ch.targetValue;
    if (ch.type === 'hit_targets') return this.targets.every((t) => t.hit);
    if (ch.type === 'power_shot') return this.shotActiveTimer > 0;
    return false;
  }

  private getChallengeHudState(): { progress: string; completed: boolean } {
    if (!this.stage) return { progress: '', completed: false };
    const ch = this.stage.challenge;
    const t = getStrings(this.language);
    if (ch.type === 'time_limit') {
      const ok = this.elapsedSec <= ch.targetValue;
      return {
        progress: `${this.elapsedSec.toFixed(1)} / ${ch.targetValue.toFixed(1)} ${t.secUnit}`,
        completed: ok,
      };
    }
    if (ch.type === 'min_dribbles') {
      const ok = this.dribbles >= ch.targetValue;
      return {
        progress: `${this.dribbles} / ${ch.targetValue}`,
        completed: ok,
      };
    }
    if (ch.type === 'hit_targets') {
      const hitCount = this.targets.filter((tg) => tg.hit).length;
      const ok = hitCount >= ch.targetValue;
      return {
        progress: `${hitCount} / ${ch.targetValue}`,
        completed: ok,
      };
    }
    return {
      progress: this.shotActiveTimer > 0 ? t.shotActiveHint : t.pressEShootHint,
      completed: this.shotActiveTimer > 0,
    };
  }

  private pushHudSnapshot() {
    if (!this.stage) return;
    const t = getStrings(this.language);
    const dashMax = this.getDashCooldownDuration();
    const dashLocked = this.stage.dailyModifier === 'no_dash';
    const shotLocked = this.stage.dailyModifier === 'pro_dribbles';
    const dashReadyRatio = dashLocked
      ? 0
      : this.dashCooldownTimer <= 0
      ? 1
      : Math.max(0, 1 - this.dashCooldownTimer / dashMax);
    const shotReadyRatio = shotLocked
      ? 0
      : this.shotCooldownTimer <= 0
      ? 1
      : Math.max(0, 1 - this.shotCooldownTimer / SHOT_COOLDOWN);

    const chState = this.getChallengeHudState();
    const liveScore = Math.round((this.dribblePoints + this.targetPoints) * this.character.scoreMult);

    this.callbacks.onHudUpdate({
      stageNumber: this.stage.stageNumber,
      isBonusCoinStage: this.stage.isBonusCoinStage,
      isDailyChallenge: this.stage.isDailyChallenge,
      dailyModifier: this.stage.dailyModifier,
      strictTimeLimitSec: this.stage.strictTimeLimitSec,
      bonusCoinsCount: this.bonusCoinsCollected,
      chapterName: t.chapters[this.stage.chapter.index] ?? this.stage.chapter.nameAr,
      environmentId: this.stage.environment.id,
      environmentName: t.environments[this.stage.environment.id].name,
      elapsedSec: this.elapsedSec,
      parTimeSec: this.stage.parTimeSec,
      dribbles: this.dribbles,
      dribbleCoins: this.dribbles * 5 + this.bonusCoinsCollected,
      score: liveScore,
      combo: this.combo,
      dashReadyRatio,
      shotReadyRatio,
      defenderCount: this.stage.defenders.filter((d) => d.kind !== 'cone').length,
      challengeType: this.stage.challenge.type,
      challengeTargetValue: this.stage.challenge.targetValue,
      challengeLabel: this.stage.isBonusCoinStage
        ? t.bonusStageBadge
        : formatChallengeLabel(
            this.stage.challenge.type,
            this.stage.challenge.targetValue,
            this.language
          ),
      challengeProgress: chState.progress,
      challengeCompleted: chState.completed,
    });
  }

  private getInputVector(): Vec2 {
    let sx = 0;
    let sy = 0;

    if (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight')) sx += 1;
    if (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft')) sx -= 1;
    if (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) sy += 1;
    if (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp')) sy -= 1;

    if (sx === 0 && sy === 0 && this.pointerActive) {
      const dx = this.pointerCurrX - this.pointerStartX;
      const dy = this.pointerCurrY - this.pointerStartY;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const strength = Math.min(1, dist / 65);
        sx = (dx / dist) * strength;
        sy = (dy / dist) * strength;
      }
    }

    const len = Math.hypot(sx, sy);
    if (len > 1) {
      sx /= len;
      sy /= len;
    }

    // In behind-the-ball chase view ('follow'), screen UP (-sy) advances toward +X goal,
    // and screen RIGHT (+sx) steers across the pitch toward +Z (+Y arena).
    if (this.cameraMode === 'follow') {
      return { x: -sy, y: sx };
    }
    return { x: sx, y: sy };
  }

  private spawnBurst(x: number, y: number, count: number, colors: string[], speedMax = 210) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) {
        this.particles.shift();
      }
      const a = Math.random() * Math.PI * 2;
      const sp = 45 + Math.random() * speedMax;
      const maxLife = 0.35 + Math.random() * 0.5;
      this.particles.push({
        x,
        y,
        z: 0.45 + Math.random() * 0.65,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vz: 3.2 + Math.random() * 6.4,
        life: maxLife,
        maxLife,
        size: 0.7 + Math.random() * 1.15,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 14,
        color: new THREE.Color(colors[i % colors.length]),
      });
    }
  }

  private spawnShockwave(x: number, y: number, colorHex: number, maxRadius = 2.6, maxLife = 0.42) {
    for (const sw of this.shockwavePool) {
      if (sw.life <= 0) {
        sw.life = maxLife;
        sw.maxLife = maxLife;
        sw.maxRadius = maxRadius;
        sw.mesh.position.set(arenaToWorldX(x), 0.05, arenaToWorldZ(y));
        sw.mesh.scale.setScalar(0.35);
        sw.mesh.visible = true;
        const mat = sw.mesh.material as THREE.MeshBasicMaterial;
        mat.color.setHex(colorHex);
        mat.opacity = 0.85;
        return;
      }
    }
  }

  private addCallout(x: number, y: number, text: string, color: string) {
    const sprite = createCalloutSprite(text, color);
    sprite.position.set(arenaToWorldX(x), 3.6, arenaToWorldZ(y));
    this.fxRoot.add(sprite);
    this.callouts.push({
      sprite,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  private update(dt: number) {
    if (!this.stage) return;

    this.updateWeather(dt);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 28);
      this.updateParticlesAndNet(dt * 0.35);
      return;
    }

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 36);
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    // Ball vertical bounce physics
    if (this.ballLiftY > 0 || this.ballLiftVy !== 0) {
      this.ballLiftVy -= 24 * dt;
      this.ballLiftY += this.ballLiftVy * dt;
      if (this.ballLiftY <= 0) {
        this.ballLiftY = 0;
        if (Math.abs(this.ballLiftVy) > 2.2) {
          this.ballLiftVy = -this.ballLiftVy * 0.42;
        } else {
          this.ballLiftVy = 0;
        }
      }
    }

    if (this.outcome !== 'active') {
      this.outcomeDelayTimer -= dt;
      if (this.outcome === 'scored') {
        this.ballX += this.ballVx * dt;
        this.ballY += this.ballVy * dt;
        this.ballVx *= Math.pow(0.08, dt);
        this.ballVy *= Math.pow(0.08, dt);
        this.ballX = Math.min(this.ballX, this.stage.goalX + this.stage.goalDepth - BALL_RADIUS);
        const topPost = this.stage.goalY - this.stage.goalWidth / 2 + BALL_RADIUS;
        const botPost = this.stage.goalY + this.stage.goalWidth / 2 - BALL_RADIUS;
        this.ballY = Math.max(topPost, Math.min(botPost, this.ballY));
      }
      this.updateParticlesAndNet(dt);
      if (this.outcomeDelayTimer <= 0) {
        if (this.outcome === 'scored') {
          this.callbacks.onStageClear(this.buildClearSummary());
        } else {
          this.callbacks.onTackled(Math.round(this.distanceMeters), this.dribbles);
        }
        this.outcomeDelayTimer = 9999;
      }
      return;
    }

    this.elapsedSec += dt;
    if (
      this.stage.isDailyChallenge &&
      this.stage.dailyModifier === 'strict_timer' &&
      this.stage.strictTimeLimitSec !== undefined &&
      this.elapsedSec >= this.stage.strictTimeLimitSec
    ) {
      this.triggerTimeUp();
      return;
    }
    if (this.spawnGraceTimer > 0) this.spawnGraceTimer -= dt;
    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.dashCooldownTimer > 0) this.dashCooldownTimer -= dt;
    if (this.shotCooldownTimer > 0) this.shotCooldownTimer -= dt;
    if (this.shotActiveTimer > 0) this.shotActiveTimer -= dt;
    if (this.boostTimer > 0) this.boostTimer -= dt;
    if (this.superShieldTimer > 0) this.superShieldTimer -= dt;
    if (this.tapAudioCooldown > 0) this.tapAudioCooldown -= dt;

    if (this.comboDecayTimer > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) {
        this.combo = 1.0;
      }
    }

    const env = this.stage.environment;
    const input = this.getInputVector();
    const inputMag = Math.hypot(input.x, input.y);

    if (inputMag > 0.12) {
      this.aimAngle = Math.atan2(input.y, input.x);
    } else if (Math.hypot(this.ballVx, this.ballVy) > 30) {
      this.aimAngle = Math.atan2(this.ballVy, this.ballVx);
    }

    // Skill Dash
    if (this.dashQueued) {
      this.dashQueued = false;
      if (this.dashCooldownTimer <= 0) {
        this.dashTimer = DASH_DURATION;
        this.dashCooldownTimer = this.getDashCooldownDuration();
        let dirX = input.x;
        let dirY = input.y;
        if (inputMag < 0.15) {
          dirX = Math.cos(this.aimAngle);
          dirY = Math.sin(this.aimAngle);
        } else {
          dirX /= inputMag;
          dirY /= inputMag;
        }
        const dashSpeed =
          MAX_DRIBBLE_SPEED *
          this.character.speedMult *
          env.maxSpeedMult *
          DASH_SPEED_MULT;
        this.ballVx = dirX * dashSpeed;
        this.ballVy = dirY * dashSpeed;
        this.ballLiftVy = Math.max(this.ballLiftVy, 3.8);
        this.squashX = 1.28;
        this.squashY = 0.78;
        this.shakeIntensity = Math.max(this.shakeIntensity, 3.5);
        if (this.character.hasSuperpower) {
          this.superShieldTimer = 0.72;
          this.spawnBurst(this.ballX, this.ballY, 20, ['#fde047', '#34d399', '#ffffff'], 250);
          this.spawnShockwave(this.ballX, this.ballY, 0xfde047, 3.2, 0.48);
        } else {
          this.spawnBurst(
            this.ballX,
            this.ballY,
            14,
            [this.character.trailColor, '#fde047', '#ffffff'],
            185
          );
          this.spawnShockwave(this.ballX, this.ballY, 0x34d399, 2.3, 0.36);
        }
        soundEngine.playDash();
      }
    }

    // Power Shot!
    if (this.shotQueued) {
      this.shotQueued = false;
      if (this.shotCooldownTimer <= 0) {
        this.shotCooldownTimer = SHOT_COOLDOWN;
        this.shotActiveTimer = 0.9;
        let dirX = input.x;
        let dirY = input.y;
        if (inputMag < 0.15) {
          const gx = this.stage.goalX - this.ballX;
          const gy = this.stage.goalY - this.ballY;
          const gd = Math.max(1, Math.hypot(gx, gy));
          dirX = gx / gd;
          dirY = gy / gd;
        } else {
          dirX /= inputMag;
          dirY /= inputMag;
        }
        const shotSpeed = 475 * this.character.shotPowerMult;
        this.ballVx = dirX * shotSpeed;
        this.ballVy = dirY * shotSpeed;
        this.ballLiftVy = 6.2;
        this.aimAngle = Math.atan2(dirY, dirX);
        this.squashX = 1.38;
        this.squashY = 0.72;
        this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
        soundEngine.playPowerShot();
        this.spawnBurst(this.ballX, this.ballY, 24, ['#fb923c', '#fde047', '#f97316', '#ffffff'], 260);
        this.spawnShockwave(this.ballX, this.ballY, 0xfb923c, 3.1, 0.44);
      }
    }

    // Slow zones
    let onSlowZone = false;
    for (const sz of this.stage.slowZones) {
      const nx = (this.ballX - sz.x) / sz.rx;
      const ny = (this.ballY - sz.y) / sz.ry;
      if (nx * nx + ny * ny <= 1) {
        onSlowZone = true;
        break;
      }
    }

    // Boost pads
    for (const bp of this.stage.boostPads) {
      const d = Math.hypot(this.ballX - bp.x, this.ballY - bp.y);
      if (d < bp.radius + BALL_RADIUS * 0.7 && this.boostTimer < 0.25) {
        this.boostTimer = 0.6;
        this.ballVx += bp.dirX * 260;
        this.ballVy += bp.dirY * 140;
        this.squashX = 1.2;
        this.squashY = 0.84;
        soundEngine.playBoostPad();
        this.spawnBurst(bp.x, bp.y, 8, ['#4ade80', '#bef264'], 140);
      }
    }

    // Golden Target Rings (with VIP Superpower magnet pull)
    for (let i = 0; i < this.targets.length; i++) {
      const tgt = this.targets[i];
      if (tgt.hit) continue;
      const dx = this.ballX - tgt.x;
      const dy = this.ballY - tgt.y;
      const d = Math.hypot(dx, dy);
      if (this.character.hasSuperpower && d > 1 && d < 120) {
        const pull = 150 * dt;
        tgt.x += (dx / d) * pull;
        tgt.y += (dy / d) * pull;
      }
      if (d < tgt.radius + BALL_RADIUS) {
        tgt.hit = true;
        if (this.targetRigs[i]) {
          this.targetRigs[i].group.visible = false;
        }
        this.targetPoints += 200;
        soundEngine.playTargetHit();
        this.spawnBurst(tgt.x, tgt.y, 16, ['#fde047', '#fbbf24', '#ffffff'], 200);
        this.addCallout(tgt.x, tgt.y - 20, getStrings(this.language).calloutTarget, '#fde047');
        this.pushHudSnapshot();
      }
    }

    // Collectible Pitch Coins (Bonus Coin Stage)
    for (let i = 0; i < this.coins.length; i++) {
      const c = this.coins[i];
      if (c.collected) continue;
      const dx = this.ballX - c.x;
      const dy = this.ballY - c.y;
      const d = Math.hypot(dx, dy);
      if (d < c.radius + BALL_RADIUS + 4) {
        c.collected = true;
        if (this.coinRigs[i]) {
          this.coinRigs[i].group.visible = false;
        }
        this.bonusCoinsCollected += c.value;
        this.targetPoints += 40;
        soundEngine.playTargetHit();
        this.spawnBurst(c.x, c.y, 10, ['#fde047', '#facc15', '#ffffff'], 160);
        this.addCallout(c.x, c.y - 16, `+${c.value}`, '#fde047');
        this.pushHudSnapshot();
      }
    }

    // Environment + Character Dribbling Physics
    const speedCap =
      MAX_DRIBBLE_SPEED *
      this.character.speedMult *
      env.maxSpeedMult *
      (this.shotActiveTimer > 0
        ? 1.75 * this.character.shotPowerMult
        : this.dashTimer > 0
        ? DASH_SPEED_MULT
        : this.boostTimer > 0
        ? 1.52
        : 1) *
      (onSlowZone && this.dashTimer <= 0 && this.shotActiveTimer <= 0 ? 0.64 : 1);

    if (env.windX !== 0 || env.windY !== 0) {
      this.ballVx += env.windX * dt;
      this.ballVy += env.windY * dt;
    }

    if (inputMag > 0.05 && this.shotActiveTimer <= 0.55) {
      const dot = this.ballVx * input.x + this.ballVy * input.y;
      const turnBonus =
        dot < 0 ? 1.7 * env.turnGripMult * this.character.turnGripMult : 1;
      const accel = BASE_ACCEL * env.accelMult * this.character.accelMult;
      this.ballVx += input.x * accel * turnBonus * dt;
      this.ballVy += input.y * accel * turnBonus * dt;

      if (this.tapAudioCooldown <= 0 && Math.hypot(this.ballVx, this.ballVy) > 120) {
        soundEngine.playDribbleTap(Math.min(1, inputMag));
        this.tapAudioCooldown = 0.24;
        const splashColor =
          env.id === 'ice_rink'
            ? '#e0f2fe'
            : env.id === 'beach_sand'
            ? '#fde68a'
            : onSlowZone
            ? '#475569'
            : '#86efac';
        this.spawnBurst(this.ballX - input.x * 10, this.ballY - input.y * 10, 2, [splashColor], 65);
      }
    } else if (this.shotActiveTimer <= 0) {
      const friction = Math.pow(onSlowZone ? 0.004 : env.frictionPow, dt);
      this.ballVx *= friction;
      this.ballVy *= friction;
    }

    const speed = Math.hypot(this.ballVx, this.ballVy);
    if (speed > speedCap) {
      const damped = speedCap + (speed - speedCap) * Math.pow(0.05, dt);
      this.ballVx = (this.ballVx / speed) * damped;
      this.ballVy = (this.ballVy / speed) * damped;
    }

    const dxBall = this.ballVx * dt;
    const dyBall = this.ballVy * dt;
    this.ballX += dxBall;
    this.ballY += dyBall;
    this.distanceMeters += Math.hypot(dxBall, dyBall) * WORLD_SCALE;
    if (speed > 18) {
      this.strikerStride += speed * dt * 0.048;
    }

    if (
      this.dashTimer > 0 ||
      this.boostTimer > 0 ||
      this.shotActiveTimer > 0 ||
      this.superShieldTimer > 0 ||
      (this.ballStyle.isShiny && speed > 75)
    ) {
      if (this.trailPoints.length >= MAX_TRAIL) {
        this.trailPoints.shift();
      }
      this.trailPoints.push({
        x: this.ballX,
        y: this.ballY,
        lift: this.ballLiftY,
        alpha: 0.72,
        isShot: this.shotActiveTimer > 0,
      });

      // Power-shot comet sparks & shiny ball glitter
      if (this.shotActiveTimer > 0) {
        this.spawnBurst(this.ballX, this.ballY, 3, ['#fb923c', '#fde047', '#ffffff'], 150);
      } else if (this.ballStyle.isShiny && Math.random() < 0.45) {
        this.spawnBurst(this.ballX, this.ballY, 1, [this.ballStyle.shineColor ?? '#fde047', '#ffffff'], 70);
      }
    }
    for (let i = this.trailPoints.length - 1; i >= 0; i--) {
      this.trailPoints[i].alpha -= dt * 3.4;
      if (this.trailPoints[i].alpha <= 0) {
        this.trailPoints.splice(i, 1);
      }
    }

    this.resolvePitchBounds();

    for (const wall of this.stage.walls) {
      this.resolveWallCollision(wall, env.wallRestitution);
    }

    const topPost = this.stage.goalY - this.stage.goalWidth / 2;
    const botPost = this.stage.goalY + this.stage.goalWidth / 2;
    if (
      this.ballX - BALL_RADIUS * 0.35 >= this.stage.goalX &&
      this.ballY > topPost + BALL_RADIUS * 0.4 &&
      this.ballY < botPost - BALL_RADIUS * 0.4
    ) {
      this.triggerGoalScored();
      return;
    }

    this.updateDefenders(dt);
    this.updateParticlesAndNet(dt);

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.08) {
      this.hudSyncAccum = 0;
      this.pushHudSnapshot();
    }
  }

  private updateWeather(dt: number) {
    if (!this.stage) return;
    const envId = this.stage.environment.id;
    if (
      envId !== 'rainy_storm' &&
      envId !== 'ice_rink' &&
      envId !== 'beach_sand' &&
      envId !== 'country_farm'
    ) {
      this.weatherInstanced.count = 0;
      return;
    }

    const mat = this.weatherInstanced.material as THREE.MeshBasicMaterial;
    if (envId === 'rainy_storm') {
      mat.color.setHex(0xbae6fd);
      mat.opacity = 0.42;
      for (let i = 0; i < WEATHER_COUNT; i++) {
        const w = this.weatherDrops[i];
        w.x -= 9 * w.speed * dt;
        w.y -= 34 * w.speed * dt;
        if (w.y < 0) {
          w.y = 22 + Math.random() * 6;
          w.x = (Math.random() - 0.5) * 95;
          w.z = (Math.random() - 0.5) * 58;
        }
        _dummy.position.set(w.x, w.y, w.z);
        _dummy.rotation.set(0, 0, -0.22);
        _dummy.scale.set(0.8, 1.4, 0.8);
        _dummy.updateMatrix();
        this.weatherInstanced.setMatrixAt(i, _dummy.matrix);
      }
    } else if (envId === 'ice_rink') {
      mat.color.setHex(0xffffff);
      mat.opacity = 0.78;
      for (let i = 0; i < WEATHER_COUNT; i++) {
        const w = this.weatherDrops[i];
        w.phase += dt * 2.2;
        w.x += Math.sin(w.phase) * 2.1 * dt;
        w.y -= 4.2 * w.speed * dt;
        if (w.y < 0) {
          w.y = 20 + Math.random() * 6;
          w.x = (Math.random() - 0.5) * 92;
          w.z = (Math.random() - 0.5) * 58;
        }
        _dummy.position.set(w.x, w.y, w.z);
        _dummy.rotation.set(w.phase, w.phase, 0);
        _dummy.scale.set(2.4, 0.28, 2.4);
        _dummy.updateMatrix();
        this.weatherInstanced.setMatrixAt(i, _dummy.matrix);
      }
    } else if (envId === 'country_farm') {
      // Gentle golden hay/pollen motes drifting in sunny pasture air
      mat.color.setHex(0xfef08a);
      mat.opacity = 0.42;
      for (let i = 0; i < WEATHER_COUNT; i++) {
        const w = this.weatherDrops[i];
        w.phase += dt * 1.4;
        w.x += 2.2 * w.speed * dt;
        w.y += Math.sin(w.phase) * 0.65 * dt;
        if (w.x > 48) {
          w.x = -48;
          w.y = 1.5 + Math.random() * 10;
          w.z = (Math.random() - 0.5) * 56;
        }
        _dummy.position.set(w.x, Math.max(0.4, w.y), w.z);
        _dummy.rotation.set(0, w.phase, 0);
        _dummy.scale.set(1.4, 0.18, 1.4);
        _dummy.updateMatrix();
        this.weatherInstanced.setMatrixAt(i, _dummy.matrix);
      }
    } else {
      mat.color.setHex(0xfef3c7);
      mat.opacity = 0.36;
      for (let i = 0; i < WEATHER_COUNT; i++) {
        const w = this.weatherDrops[i];
        w.x -= 6.5 * w.speed * dt;
        w.y -= 1.8 * w.speed * dt;
        if (w.x < -48 || w.y < 0) {
          w.x = 42 + Math.random() * 14;
          w.y = 2 + Math.random() * 12;
          w.z = (Math.random() - 0.5) * 56;
        }
        _dummy.position.set(w.x, w.y, w.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1.6, 0.22, 1.6);
        _dummy.updateMatrix();
        this.weatherInstanced.setMatrixAt(i, _dummy.matrix);
      }
    }

    this.weatherInstanced.count = WEATHER_COUNT;
    this.weatherInstanced.instanceMatrix.needsUpdate = true;
  }

  private resolvePitchBounds() {
    if (!this.stage) return;
    const bounceRest = 0.65 * this.stage.environment.wallRestitution;
    const minX = PITCH_PAD + BALL_RADIUS;
    const maxX = this.stage.goalX - BALL_RADIUS;
    const minY = PITCH_PAD + BALL_RADIUS;
    const maxY = ARENA_H - PITCH_PAD - BALL_RADIUS;

    if (this.ballX < minX) {
      this.ballX = minX;
      this.ballVx = Math.abs(this.ballVx) * bounceRest;
    }
    if (this.ballY < minY) {
      this.ballY = minY;
      this.ballVy = Math.abs(this.ballVy) * bounceRest;
    }
    if (this.ballY > maxY) {
      this.ballY = maxY;
      this.ballVy = -Math.abs(this.ballVy) * bounceRest;
    }

    const topPost = this.stage.goalY - this.stage.goalWidth / 2;
    const botPost = this.stage.goalY + this.stage.goalWidth / 2;

    for (const postY of [topPost, botPost]) {
      const dx = this.ballX - this.stage.goalX;
      const dy = this.ballY - postY;
      const d = Math.hypot(dx, dy);
      const minD = BALL_RADIUS + 7;
      if (d < minD && d > 0.001) {
        const nx = dx / d;
        const ny = dy / d;
        this.ballX = this.stage.goalX + nx * minD;
        this.ballY = postY + ny * minD;
        const dot = this.ballVx * nx + this.ballVy * ny;
        if (dot < 0) {
          this.ballVx -= 1.75 * dot * nx;
          this.ballVy -= 1.75 * dot * ny;
          this.shakeIntensity = Math.max(this.shakeIntensity, 4);
          soundEngine.playBounce();
        }
      }
    }

    if (
      this.ballX > maxX &&
      (this.ballY <= topPost + BALL_RADIUS * 0.4 || this.ballY >= botPost - BALL_RADIUS * 0.4)
    ) {
      this.ballX = maxX;
      this.ballVx = -Math.abs(this.ballVx) * bounceRest;
    }
  }

  private resolveWallCollision(wall: BounceWall, wallRestitution: number) {
    const angle = wall.angle ?? 0;
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);

    const dx = this.ballX - wall.x;
    const dy = this.ballY - wall.y;
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;

    const hw = wall.w * 0.5;
    const hh = wall.h * 0.5;
    const cx = Math.max(-hw, Math.min(hw, lx));
    const cy = Math.max(-hh, Math.min(hh, ly));

    const distX = lx - cx;
    const distY = ly - cy;
    const d = Math.hypot(distX, distY);

    if (d < BALL_RADIUS && d > 0.0001) {
      const lnx = distX / d;
      const lny = distY / d;
      const push = BALL_RADIUS - d;

      const wCos = Math.cos(angle);
      const wSin = Math.sin(angle);
      const nx = lnx * wCos - lny * wSin;
      const ny = lnx * wSin + lny * wCos;

      this.ballX += nx * push;
      this.ballY += ny * push;

      const dot = this.ballVx * nx + this.ballVy * ny;
      if (dot < 0) {
        const factor = 1 + 0.85 * wallRestitution;
        this.ballVx -= factor * dot * nx;
        this.ballVy -= factor * dot * ny;
        this.squashX = 0.82;
        this.squashY = 1.22;
        soundEngine.playBounce();
        this.spawnBurst(
          this.ballX - nx * BALL_RADIUS,
          this.ballY - ny * BALL_RADIUS,
          5,
          ['#e2e8f0', '#38bdf8'],
          110
        );
      }
    }
  }

  private updateDefenders(dt: number) {
    if (!this.stage) return;

    for (const def of this.defenders) {
      if (def.dribbleCooldown > 0) def.dribbleCooldown -= dt;
      if (def.shockwaveCooldown > 0) def.shockwaveCooldown -= dt;
      if (def.evadeTimer > 0) def.evadeTimer = Math.max(0, def.evadeTimer - dt);

      const jukeSlowMult = def.evadeTimer > 0.42 ? 0.68 : 1;
      const prevX = def.x;
      const prevY = def.y;

      if (def.kind === 'patrol' && def.waypoints && def.waypoints.length >= 2) {
        const p0 = def.waypoints[0];
        const p1 = def.waypoints[1];
        const segLen = Math.max(1, Math.hypot(p1.x - p0.x, p1.y - p0.y));
        const step = (def.speed * jukeSlowMult * dt) / segLen;
        def.patrolT += step * def.patrolDir;
        if (def.patrolT >= 1) {
          def.patrolT = 1;
          def.patrolDir = -1;
        } else if (def.patrolT <= 0) {
          def.patrolT = 0;
          def.patrolDir = 1;
        }
        def.x = p0.x + (p1.x - p0.x) * def.patrolT;
        def.y = p0.y + (p1.y - p0.y) * def.patrolT;
      } else if (def.kind === 'chaser') {
        const dToBall = Math.hypot(this.ballX - def.x, this.ballY - def.y);
        const dFromOrigin = Math.hypot(def.x - def.originX, def.y - def.originY);
        const vision = def.visionRadius ?? 200;
        const leash = def.leashRadius ?? 300;

        if (!def.alerted && dToBall < vision && this.spawnGraceTimer <= 0) {
          def.alerted = true;
        } else if (def.alerted && (dFromOrigin > leash || dToBall > leash * 1.15)) {
          def.alerted = false;
        }

        const targetX = def.alerted ? this.ballX : def.originX;
        const targetY = def.alerted ? this.ballY : def.originY;
        const dx = targetX - def.x;
        const dy = targetY - def.y;
        const distT = Math.hypot(dx, dy);
        if (distT > 2) {
          const sp = (def.alerted ? def.speed : def.speed * 0.55) * jukeSlowMult;
          def.x += (dx / distT) * sp * dt;
          def.y += (dy / distT) * sp * dt;
        }
      } else if (def.kind === 'interceptor') {
        const dToBall = Math.hypot(this.ballX - def.x, this.ballY - def.y);
        const dFromOrigin = Math.hypot(def.x - def.originX, def.y - def.originY);
        const vision = def.visionRadius ?? 240;
        const leash = def.leashRadius ?? 330;

        if (!def.alerted && dToBall < vision && this.spawnGraceTimer <= 0) {
          def.alerted = true;
        } else if (def.alerted && dFromOrigin > leash) {
          def.alerted = false;
        }

        if (def.alerted) {
          const leadTime = Math.min(0.45, dToBall / Math.max(150, def.speed * 1.8));
          const predX = Math.max(
            PITCH_PAD + 40,
            Math.min(this.stage.goalX - 60, this.ballX + this.ballVx * leadTime)
          );
          const predY = Math.max(
            PITCH_PAD + 40,
            Math.min(ARENA_H - PITCH_PAD - 40, this.ballY + this.ballVy * leadTime)
          );
          const dx = predX - def.x;
          const dy = predY - def.y;
          const distT = Math.hypot(dx, dy);
          if (distT > 2) {
            def.x += (dx / distT) * def.speed * jukeSlowMult * dt;
            def.y += (dy / distT) * def.speed * jukeSlowMult * dt;
          }
        } else {
          const dx = def.originX - def.x;
          const dy = def.originY - def.y;
          const distT = Math.hypot(dx, dy);
          if (distT > 2) {
            def.x += (dx / distT) * def.speed * 0.5 * dt;
            def.y += (dy / distT) * def.speed * 0.5 * dt;
          }
        }
      } else if (def.kind === 'slider') {
        const dToBall = Math.hypot(this.ballX - def.x, this.ballY - def.y);
        const triggerR = def.visionRadius ?? 200;

        if (def.slidePhase === 'idle') {
          if (dToBall < triggerR && this.spawnGraceTimer <= 0) {
            def.slidePhase = 'windup';
            def.slideTimer = 0.52;
            const d = Math.max(1, dToBall);
            def.slideDirX = (this.ballX - def.x) / d;
            def.slideDirY = (this.ballY - def.y) / d;
            def.facing = Math.atan2(def.slideDirY, def.slideDirX);
            soundEngine.playTelegraphAlert();
          } else {
            const dx = def.originX - def.x;
            const dy = def.originY - def.y;
            const distHome = Math.hypot(dx, dy);
            if (distHome > 4) {
              def.x += (dx / distHome) * 95 * dt;
              def.y += (dy / distHome) * 95 * dt;
            }
          }
        } else if (def.slidePhase === 'windup') {
          def.slideTimer -= dt;
          if (def.slideTimer > 0.22 && dToBall > 1) {
            def.slideDirX = (this.ballX - def.x) / dToBall;
            def.slideDirY = (this.ballY - def.y) / dToBall;
            def.facing = Math.atan2(def.slideDirY, def.slideDirX);
          }
          if (def.slideTimer <= 0) {
            def.slidePhase = 'lunge';
            def.slideTimer = 0.36;
            this.spawnBurst(def.x, def.y, 7, ['#fde68a', '#fef3c7', '#a7f3d0'], 115);
          }
        } else if (def.slidePhase === 'lunge') {
          def.slideTimer -= dt;
          def.x += def.slideDirX * def.speed * dt;
          def.y += def.slideDirY * def.speed * dt;
          def.x = Math.max(PITCH_PAD + 30, Math.min(this.stage.goalX - 50, def.x));
          def.y = Math.max(PITCH_PAD + 30, Math.min(ARENA_H - PITCH_PAD - 30, def.y));
          if (Math.random() < 0.38) {
            const turfDust =
              this.stage.environment.id === 'beach_sand'
                ? '#fde68a'
                : this.stage.environment.id === 'ice_rink'
                ? '#fff7ed'
                : '#bbf7d0';
            this.spawnBurst(def.x, def.y, 1, [turfDust], 65);
          }
          if (def.slideTimer <= 0) {
            def.slidePhase = 'recover';
            def.slideTimer = 0.95;
          }
        } else if (def.slidePhase === 'recover') {
          def.slideTimer -= dt;
          if (def.slideTimer <= 0) {
            def.slidePhase = 'idle';
          }
        }
      } else if (def.kind === 'keeper') {
        const minY = def.guardMinY ?? this.stage.goalY - 80;
        const maxY = def.guardMaxY ?? this.stage.goalY + 80;
        const distX = Math.max(0, def.x - this.ballX);
        const proximity = THREE.MathUtils.clamp(1 - distX / 540, 0, 1);
        def.keeperStancePhase += dt * (4.6 + proximity * 2.8);

        let desiredY: number;
        let desiredX = def.originX;
        let stepMult = 1.0;

        if (this.shotActiveTimer > 0 && this.ballVx > 30) {
          // Active incoming shot: track projected crossing point along the goal line
          const timeToKeeper = THREE.MathUtils.clamp(
            (def.x - this.ballX) / Math.max(80, this.ballVx),
            0,
            0.85
          );
          const predictedY = this.ballY + this.ballVy * timeToKeeper;
          desiredY = Math.max(minY, Math.min(maxY, predictedY));
          stepMult = 1.18;
        } else {
          // Pre-shot anticipation: cut the shooting angle + read ball velocity & striker aim
          const angleFactor = 0.44 + 0.44 * proximity;
          const baseAngleY = this.stage.goalY + (this.ballY - this.stage.goalY) * angleFactor;

          const lookAhead = 0.14 + 0.16 * proximity;
          const velLead = THREE.MathUtils.clamp(this.ballVy * lookAhead, -46, 46);
          const facingTowardGoal = Math.cos(this.aimAngle) > -0.25;
          const aimLead = facingTowardGoal
            ? Math.sin(this.aimAngle) * (16 + 28 * proximity)
            : 0;
          const targetAntic = velLead * 0.65 + aimLead * 0.55;

          const anticLerp = 1 - Math.exp(-7.5 * dt);
          def.keeperAnticipationOffset +=
            (targetAntic - def.keeperAnticipationOffset) * anticLerp;

          const readySway =
            Math.hypot(this.ballVx, this.ballVy) < 35
              ? Math.sin(def.keeperStancePhase) * (4.5 + proximity * 3.5)
              : 0;

          desiredY = Math.max(
            minY,
            Math.min(maxY, baseAngleY + def.keeperAnticipationOffset + readySway)
          );
          desiredX = def.originX - proximity * 10;
        }

        const dxStep = desiredX - def.x;
        const maxStepX = def.speed * 0.45 * dt;
        if (Math.abs(dxStep) <= maxStepX) {
          def.x = desiredX;
        } else {
          def.x += Math.sign(dxStep) * maxStepX;
        }

        const dy = desiredY - def.y;
        const maxStep = def.speed * stepMult * dt;
        if (Math.abs(dy) <= maxStep) {
          def.y = desiredY;
        } else {
          def.y += Math.sign(dy) * maxStep;
        }
        def.facing = Math.atan2(this.ballY - def.y, this.ballX - def.x);
      }

      const mvx = (def.x - prevX) / Math.max(0.0001, dt);
      const mvy = (def.y - prevY) / Math.max(0.0001, dt);
      def.vx = mvx;
      def.vy = mvy;
      const moveSp = Math.hypot(mvx, mvy);
      if (moveSp > 8 && def.slidePhase !== 'windup') {
        if (def.kind !== 'keeper') {
          def.facing = Math.atan2(mvy, mvx);
        }
        def.stridePhase += moveSp * dt * (def.kind === 'keeper' ? 0.075 : 0.058);
      } else if (def.kind === 'blocker') {
        def.facing = Math.atan2(this.ballY - def.y, this.ballX - def.x);
      }

      const distBall = Math.hypot(this.ballX - def.x, this.ballY - def.y);
      const hitRadius = def.radius + BALL_RADIUS - 3;
      const nearRadius = def.radius + BALL_RADIUS + 36;

      if (def.kind === 'cone') {
        const coneHit = def.radius + BALL_RADIUS;
        if (distBall < coneHit && distBall > 0.001) {
          const nx = (this.ballX - def.x) / distBall;
          const ny = (this.ballY - def.y) / distBall;
          this.ballX = def.x + nx * coneHit;
          this.ballY = def.y + ny * coneHit;
          const dot = this.ballVx * nx + this.ballVy * ny;
          if (dot < 0) {
            this.ballVx -= 1.8 * dot * nx;
            this.ballVy -= 1.8 * dot * ny;
            soundEngine.playBounce();
            this.spawnBurst(
              def.x + nx * def.radius,
              def.y + ny * def.radius,
              5,
              ['#fbbf24', '#fef3c7'],
              100
            );
          }
        }
        continue;
      }

      // Close-call Dribble Points, Evade Reaction & Combo Multiplier
      if (distBall < nearRadius && distBall >= hitRadius) {
        def.wasNearBall = true;
      } else if (def.wasNearBall && distBall >= nearRadius + 8 && def.dribbleCooldown <= 0) {
        def.wasNearBall = false;
        def.dribbleCooldown = 1.4;
        def.evadeTimer = 0.88;
        const cross =
          Math.cos(def.facing) * (this.ballY - def.y) -
          Math.sin(def.facing) * (this.ballX - def.x);
        def.evadeSpinDir = cross >= 0 ? 1 : -1;
        this.spawnBurst(def.x, def.y, 4, ['#fef3c7', '#bbf7d0'], 90);

        this.dribbles += 1;

        const basePts = this.dashTimer > 0 ? 220 : 150;
        const pts = Math.round(basePts * this.combo);
        this.dribblePoints += pts;
        this.combo = Math.min(3.0, Number((this.combo + 0.5).toFixed(1)));
        this.comboDecayTimer = 3.8;

        soundEngine.playNutmeg();
        const t = getStrings(this.language);
        const label =
          this.dashTimer > 0 ? t.calloutDashDribble(pts) : t.calloutDribble(pts);
        this.addCallout(
          this.ballX,
          this.ballY - 24,
          label,
          this.dashTimer > 0 ? '#fde047' : '#6ee7b7'
        );
        this.spawnBurst(
          this.ballX,
          this.ballY,
          14,
          this.dashTimer > 0
            ? ['#fde047', '#34d399', '#ffffff']
            : ['#34d399', '#6ee7b7', '#fde047'],
          165
        );
        this.spawnShockwave(
          this.ballX,
          this.ballY,
          this.dashTimer > 0 ? 0xfde047 : 0x34d399,
          2.2,
          0.36
        );
        this.pushHudSnapshot();
      }

      const evadeMargin =
        this.dashTimer > 0
          ? this.character.turnGripMult > 1.15
            ? 0.72
            : 0.78
          : 1.0;

      const effectiveHit =
        def.slidePhase === 'recover' ? hitRadius * 0.72 : hitRadius * evadeMargin;

      if (distBall < effectiveHit && this.spawnGraceTimer <= 0) {
        if (this.superShieldTimer > 0) {
          if (def.shockwaveCooldown <= 0) {
            def.shockwaveCooldown = 0.55;
            def.evadeTimer = 0.88;
            const dSafe = Math.max(1, distBall);
            const nx = (def.x - this.ballX) / dSafe;
            const ny = (def.y - this.ballY) / dSafe;
            const cross = Math.cos(def.facing) * -ny - Math.sin(def.facing) * -nx;
            def.evadeSpinDir = cross >= 0 ? 1 : -1;
            if (def.kind === 'keeper') {
              const minY = def.guardMinY ?? this.stage.goalY - 80;
              const maxY = def.guardMaxY ?? this.stage.goalY + 80;
              def.y = Math.max(minY, Math.min(maxY, def.y + (ny >= 0 ? 48 : -48)));
              this.spawnGraceTimer = Math.max(this.spawnGraceTimer, 0.25);
            } else {
              def.x = Math.max(
                PITCH_PAD + 30,
                Math.min(this.stage.goalX - 45, def.x + nx * 64)
              );
              def.y = Math.max(
                PITCH_PAD + 30,
                Math.min(ARENA_H - PITCH_PAD - 30, def.y + ny * 64)
              );
              def.dribbleCooldown = 0.9;
              if (def.kind === 'slider') {
                def.slidePhase = 'recover';
                def.slideTimer = 0.9;
              }
            }
            this.dribbles += 1;
            this.dribblePoints += 300;
            this.combo = Math.min(3.0, Number((this.combo + 0.5).toFixed(1)));
            this.comboDecayTimer = 3.8;
            this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
            soundEngine.playTargetHit();
            this.spawnBurst(def.x, def.y, 14, ['#fde047', '#34d399', '#ffffff'], 240);
            this.addCallout(
              def.x,
              def.y - 24,
              getStrings(this.language).calloutSuperShield,
              '#fde047'
            );
            this.pushHudSnapshot();
          }
          continue;
        }
        this.triggerTackled(def);
        return;
      }
    }
  }

  private triggerTackled(def: RuntimeDefender) {
    this.outcome = 'tackled';
    this.outcomeDelayTimer = 0.42;
    this.hitstopTimer = 0.055;
    this.shakeIntensity = 12;
    soundEngine.playTackleWhistle();
    this.spawnBurst(
      (this.ballX + def.x) * 0.5,
      (this.ballY + def.y) * 0.5,
      18,
      ['#f87171', '#fca5a5', '#ffffff', '#e2e8f0'],
      260
    );
    this.addCallout(this.ballX, this.ballY - 26, getStrings(this.language).calloutTackled, '#fca5a5');
    this.pushHudSnapshot();
  }

  private triggerTimeUp() {
    this.outcome = 'tackled';
    this.outcomeDelayTimer = 0.42;
    this.hitstopTimer = 0.05;
    this.shakeIntensity = 9;
    soundEngine.playTackleWhistle();
    this.spawnBurst(this.ballX, this.ballY, 16, ['#fb923c', '#f87171', '#ffffff'], 220);
    this.addCallout(this.ballX, this.ballY - 26, getStrings(this.language).calloutTimeUp, '#fbbf24');
    this.pushHudSnapshot();
  }

  private triggerGoalScored() {
    if (!this.stage) return;
    this.outcome = 'scored';
    this.outcomeDelayTimer = 0.78;
    this.hitstopTimer = 0.045;
    this.shakeIntensity = 9;
    this.ballLiftVy = 7.5;
    soundEngine.playGoalCelebration(true);

    for (const node of this.netNodes) {
      const dy = Math.abs(node.y - this.ballY);
      const influence = Math.max(0, 1 - dy / (this.stage.goalWidth * 0.55));
      node.vx += influence * 280;
    }

    this.spawnBurst(
      this.stage.goalX + 12,
      this.ballY,
      55,
      ['#34d399', '#fde047', '#ffffff', '#38bdf8', '#fbbf24', '#fb7185'],
      360
    );
    this.spawnShockwave(this.stage.goalX + 8, this.ballY, 0xfde047, 4.6, 0.65);
    this.spawnShockwave(this.stage.goalX + 8, this.ballY, 0x34d399, 3.2, 0.48);
    const t = getStrings(this.language);
    this.addCallout(
      this.stage.goalX - 65,
      this.ballY - 34,
      this.shotActiveTimer > 0 ? t.calloutPowerGoal : t.calloutGoal,
      '#fde047'
    );
    this.pushHudSnapshot();
  }

  private computeStars(challengeCompleted: boolean): 1 | 2 | 3 {
    if (!this.stage) return 1;
    if (this.elapsedSec <= this.stage.parTimeSec && (this.dribbles >= 1 || challengeCompleted)) {
      return 3;
    }
    if (this.elapsedSec <= this.stage.parTimeSec * 1.45 || challengeCompleted) {
      return 2;
    }
    return 1;
  }

  private buildClearSummary(): StageClearSummary {
    const stage = this.stage!;
    const challengeCompleted = this.isChallengeSatisfiedOnScore();
    const stars = this.computeStars(challengeCompleted);

    const speedRatio = Math.max(0, 1 - this.elapsedSec / (stage.parTimeSec * 1.6));
    const baseGoalPoints = Math.round((500 + speedRatio * 250) * this.character.scoreMult);
    const dribblePts = Math.round(this.dribblePoints * this.character.scoreMult);
    const targetPts = Math.round(this.targetPoints * this.character.scoreMult);
    const shotBonusPoints =
      this.shotActiveTimer > 0 ? Math.round(200 * this.character.scoreMult) : 0;
    const challengeBonusPoints = challengeCompleted
      ? Math.round(stage.challenge.bonusPoints * this.character.scoreMult)
      : 0;

    const totalStageScore =
      baseGoalPoints + dribblePts + targetPts + shotBonusPoints + challengeBonusPoints;
    const matchCoins = stage.isBonusCoinStage ? 20 : 15;
    const dribbleCoins = this.dribbles * 5;
    const collectedStageCoins = this.bonusCoinsCollected;
    const coinMultiplier = stage.isDailyChallenge ? 2 : 1;
    const coinsEarned = (matchCoins + dribbleCoins + collectedStageCoins) * coinMultiplier;

    return {
      stageNumber: stage.stageNumber,
      isBonusCoinStage: stage.isBonusCoinStage,
      isDailyChallenge: stage.isDailyChallenge,
      dailyModifier: stage.dailyModifier,
      coinMultiplier,
      elapsedSec: Number(this.elapsedSec.toFixed(2)),
      parTimeSec: stage.parTimeSec,
      dribbles: this.dribbles,
      stars,
      baseGoalPoints,
      dribblePoints: dribblePts,
      targetPoints: targetPts,
      shotBonusPoints,
      challengeBonusPoints,
      totalStageScore,
      matchCoins,
      dribbleCoins,
      collectedStageCoins,
      coinsEarned,
      challengeType: stage.challenge.type,
      challengeTargetValue: stage.challenge.targetValue,
      challengeLabel: stage.isBonusCoinStage
        ? getStrings(this.language).bonusStageBadge
        : formatChallengeLabel(
            stage.challenge.type,
            stage.challenge.targetValue,
            this.language
          ),
      challengeCompleted,
      distanceMeters: Math.round(this.distanceMeters),
      isNewBest: true,
    };
  }

  private updateParticlesAndNet(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vz -= 16 * dt;
      p.z += p.vz * dt;
      if (p.z <= 0.08) {
        p.z = 0.08;
        if (p.vz < -1.2) {
          p.vz = -p.vz * 0.42;
        } else {
          p.vz = 0;
        }
      }
      p.spin += p.spinSpeed * dt;
      p.vx *= Math.pow(0.18, dt);
      p.vy *= Math.pow(0.18, dt);
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (const sw of this.shockwavePool) {
      if (sw.life > 0) {
        sw.life -= dt;
        if (sw.life <= 0) {
          sw.life = 0;
          sw.mesh.visible = false;
        } else {
          const progress = 1 - sw.life / sw.maxLife;
          sw.mesh.scale.setScalar(0.35 + progress * sw.maxRadius);
          (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - progress) * 0.82;
        }
      }
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.sprite.position.y += 2.6 * dt;
      c.life -= dt;
      c.sprite.material.opacity = Math.min(1, (c.life / c.maxLife) * 1.4);
      if (c.life <= 0) {
        this.fxRoot.remove(c.sprite);
        if (c.sprite.material.map) c.sprite.material.map.dispose();
        c.sprite.material.dispose();
        this.callouts.splice(i, 1);
      }
    }

    for (const node of this.netNodes) {
      const force = (node.baseX - node.x) * 48;
      node.vx += force * dt;
      node.vx *= Math.pow(0.06, dt);
      node.x += node.vx * dt;
    }
  }

  private syncVisualMeshes(dt: number) {
    if (!this.stage) return;
    const wx = arenaToWorldX(this.ballX);
    const wz = arenaToWorldZ(this.ballY);

    // 1. Update 3D Ball position, bounce lift, squash, and realistic roll quaternion
    if (this.ballGroup) {
      this.ballGroup.position.set(wx, BALL_R_3D + this.ballLiftY, wz);
      this.ballGroup.scale.set(this.squashX, 1, this.squashY);

      const sphere = this.ballGroup.getObjectByName('ballSphere') as THREE.Mesh | undefined;
      if (sphere) {
        const vx3 = this.ballVx * WORLD_SCALE;
        const vz3 = this.ballVy * WORLD_SCALE;
        const speed3 = Math.hypot(vx3, vz3);
        if (speed3 > 0.05 && dt > 0) {
          _axisVec.set(vz3, 0, -vx3).normalize();
          const rollAngle = (speed3 * dt) / BALL_R_3D;
          _rollQuat.setFromAxisAngle(_axisVec, rollAngle);
          sphere.quaternion.premultiply(_rollQuat);
        }
      }

      const shinyRing = this.ballGroup.getObjectByName('shinyRing');
      if (shinyRing) {
        shinyRing.rotation.z = this.elapsedSec * 3.5;
        shinyRing.rotation.y = this.elapsedSec * 2.1;
      }
    }

    // 2. Ball Contact Shadow, Dash Ring & VIP Superpower Shield
    const liftRatio = THREE.MathUtils.clamp(this.ballLiftY / 2.2, 0, 1);
    this.ballShadowMesh.position.set(wx, 0.03, wz);
    this.ballShadowMesh.scale.setScalar(1 - liftRatio * 0.45);
    (this.ballShadowMesh.material as THREE.MeshBasicMaterial).opacity = 0.36 * (1 - liftRatio * 0.65);

    this.dashRingMesh.position.set(wx, 0.04, wz);
    const dashReady = this.dashCooldownTimer <= 0;
    const dashMat = this.dashRingMesh.material as THREE.MeshBasicMaterial;
    dashMat.opacity = dashReady ? 0.62 : 0.16;

    this.shieldGroup.visible = this.superShieldTimer > 0;
    if (this.superShieldTimer > 0) {
      const pulse = 1 + Math.sin(this.elapsedSec * 24) * 0.08;
      this.shieldGroup.position.set(wx, BALL_R_3D + this.ballLiftY, wz);
      this.shieldGroup.scale.setScalar(pulse);
      this.shieldGroup.rotation.y = this.elapsedSec * 6;
    }

    const safeDt = dt > 0 ? dt : 0.016;
    const poseLambda = dt > 0 ? 15 : 120;
    const turnLambda = dt > 0 ? 12 : 120;

    // 3. Striker 3D Character Rig (Smooth Damped Running & Shooting Follow-Through)
    if (this.strikerRig) {
      const showStriker = this.shotActiveTimer <= 0.15;
      this.strikerRig.group.visible = showStriker;
      if (showStriker) {
        let sDiff = this.aimAngle - this.strikerSmoothFacing;
        while (sDiff > Math.PI) sDiff -= Math.PI * 2;
        while (sDiff < -Math.PI) sDiff += Math.PI * 2;
        this.strikerSmoothFacing += sDiff * (1 - Math.exp(-turnLambda * safeDt));

        const sx = wx - Math.cos(this.strikerSmoothFacing) * 1.12;
        const sz = wz - Math.sin(this.strikerSmoothFacing) * 1.12;
        this.strikerRig.group.position.set(sx, 0, sz);
        this.strikerRig.group.rotation.y = -this.strikerSmoothFacing;

        const speed = Math.hypot(this.ballVx, this.ballVy);
        const runWeight = THREE.MathUtils.clamp((speed - 14) / 140, 0, 1);
        const swing = runWeight > 0.02 ? Math.sin(this.strikerStride) * 0.72 * runWeight : 0;
        const targetBodyY = runWeight * Math.abs(Math.sin(this.strikerStride)) * 0.06;
        const targetLeanZ = -0.04 - 0.12 * runWeight - (this.dashTimer > 0 ? 0.12 : 0);

        this.strikerAnimBodyY = THREE.MathUtils.damp(this.strikerAnimBodyY, targetBodyY, poseLambda, safeDt);
        this.strikerAnimLeanZ = THREE.MathUtils.damp(this.strikerAnimLeanZ, targetLeanZ, poseLambda, safeDt);
        this.strikerAnimLeftLegZ = THREE.MathUtils.damp(this.strikerAnimLeftLegZ, swing, poseLambda, safeDt);
        this.strikerAnimRightLegZ = THREE.MathUtils.damp(this.strikerAnimRightLegZ, -swing, poseLambda, safeDt);
        this.strikerAnimLeftArmZ = THREE.MathUtils.damp(this.strikerAnimLeftArmZ, -swing * 0.72, poseLambda, safeDt);
        this.strikerAnimRightArmZ = THREE.MathUtils.damp(this.strikerAnimRightArmZ, swing * 0.72, poseLambda, safeDt);
        this.strikerAnimArmSpreadX = THREE.MathUtils.damp(this.strikerAnimArmSpreadX, 0.08 + runWeight * 0.1, poseLambda, safeDt);

        this.strikerRig.bodyGroup.position.y = this.strikerAnimBodyY;
        this.strikerRig.bodyGroup.rotation.z = this.strikerAnimLeanZ;
        this.strikerRig.leftLeg.rotation.z = this.strikerAnimLeftLegZ;
        this.strikerRig.rightLeg.rotation.z = this.strikerAnimRightLegZ;
        this.strikerRig.leftArm.rotation.z = this.strikerAnimLeftArmZ;
        this.strikerRig.rightArm.rotation.z = this.strikerAnimRightArmZ;
        this.strikerRig.leftArm.rotation.x = this.strikerAnimArmSpreadX;
        this.strikerRig.rightArm.rotation.x = -this.strikerAnimArmSpreadX;
      }
    }

    // 4. Defenders & Cones (Smooth Tackle/Intercept Attempts & Evade Stumble Reactions)
    for (const def of this.defenders) {
      const dx = arenaToWorldX(def.x);
      const dz = arenaToWorldZ(def.y);

      if (def.coneGroup) {
        def.coneGroup.position.set(dx, 0, dz);
        continue;
      }

      if (def.rig) {
        def.rig.group.position.set(dx, 0, dz);

        let fDiff = def.facing - def.smoothFacing;
        while (fDiff > Math.PI) fDiff -= Math.PI * 2;
        while (fDiff < -Math.PI) fDiff += Math.PI * 2;
        const defTurnLambda =
          dt <= 0 ? 120 : def.kind === 'keeper' ? 14 : def.slidePhase === 'lunge' ? 18 : 11;
        def.smoothFacing += fDiff * (1 - Math.exp(-defTurnLambda * safeDt));
        def.rig.group.rotation.y = -def.smoothFacing;

        const distBall = Math.hypot(this.ballX - def.x, this.ballY - def.y);
        const hitR = def.radius + BALL_RADIUS - 3;

        // Determine Tackle / Intercept Attempt Strength (0..1)
        let tackleTarget = 0;
        if (def.kind === 'slider') {
          if (def.slidePhase === 'windup') tackleTarget = 0.6;
          else if (def.slidePhase === 'lunge') tackleTarget = 1.0;
        } else if (def.kind === 'keeper') {
          const shotThreat = this.shotActiveTimer > 0 && this.ballX > this.stage.goalX - 300;
          if (distBall < hitR + 100 || shotThreat) {
            tackleTarget = shotThreat
              ? 0.95
              : THREE.MathUtils.clamp(1 - (distBall - hitR) / 100, 0.35, 1.0);
          }
        } else if (def.evadeTimer <= 0.14) {
          const attemptRange = hitR + 54;
          if (distBall < attemptRange) {
            tackleTarget = THREE.MathUtils.clamp(1 - (distBall - hitR) / 54, 0.2, 1.0);
          }
        }

        const attemptLambda =
          dt <= 0 ? 120 : tackleTarget > def.tackleAttemptBlend ? 13 : 8;
        def.tackleAttemptBlend = THREE.MathUtils.damp(
          def.tackleAttemptBlend,
          tackleTarget,
          attemptLambda,
          safeDt
        );

        const moveSp = Math.hypot(def.vx, def.vy);
        const runWeight = THREE.MathUtils.clamp((moveSp - 8) / 110, 0, 1);
        const runSwing = runWeight > 0.02 ? Math.sin(def.stridePhase) * 0.72 * runWeight : 0;

        // Base Run / Idle Posture
        let targetBodyY = runWeight * Math.abs(Math.sin(def.stridePhase)) * 0.065;
        let targetLeanZ = -0.11 * runWeight;
        let targetTiltX = 0;
        let targetTwistY = 0;
        let targetLeftLegZ = runSwing;
        let targetRightLegZ = -runSwing;
        let targetLeftArmZ = -runSwing * 0.7;
        let targetRightArmZ = runSwing * 0.7;
        let targetArmSpreadX = 0.08 + runWeight * 0.08;
        let targetOpacity = 1.0;

        const a = def.tackleAttemptBlend;

        if (def.kind === 'slider' && def.slidePhase !== 'idle') {
          if (def.slidePhase === 'windup') {
            targetBodyY = -0.24;
            targetLeanZ = 0.28;
            targetLeftLegZ = 0.42;
            targetRightLegZ = -0.48;
            targetLeftArmZ = -0.35;
            targetRightArmZ = -0.35;
            targetArmSpreadX = 0.48;
          } else if (def.slidePhase === 'lunge') {
            targetBodyY = -0.6;
            targetLeanZ = -0.82;
            targetLeftLegZ = 1.08;
            targetRightLegZ = -0.35;
            targetLeftArmZ = -0.52;
            targetRightArmZ = -0.52;
            targetArmSpreadX = 0.76;
          } else if (def.slidePhase === 'recover') {
            targetBodyY = -0.18;
            targetLeanZ = -0.1;
            targetArmSpreadX = 0.28;
            targetOpacity = 0.62;
          }
        } else if (def.kind === 'keeper') {
          const anticipationTilt = THREE.MathUtils.clamp(
            (def.vy + def.keeperAnticipationOffset * 2.4) / 145,
            -1,
            1
          );
          const readyBounce = Math.abs(Math.sin(def.keeperStancePhase)) * 0.04;
          const shuffleSwing = runWeight > 0.05 ? Math.sin(def.stridePhase) * 0.42 * runWeight : 0;
          targetBodyY = -0.14 - 0.14 * a + readyBounce * (1 - a);
          targetLeanZ = -0.13 - 0.14 * a;
          targetTiltX = anticipationTilt * (0.22 + 0.28 * a);
          targetTwistY = anticipationTilt * 0.16;
          targetArmSpreadX = 0.42 + 0.74 * a;
          targetLeftArmZ = 0.24 + 0.28 * a - anticipationTilt * 0.14;
          targetRightArmZ = 0.24 + 0.28 * a + anticipationTilt * 0.14;
          targetLeftLegZ = Math.max(-0.42, Math.min(0.42, -anticipationTilt * 0.24 + shuffleSwing));
          targetRightLegZ = Math.max(-0.42, Math.min(0.42, anticipationTilt * 0.24 - shuffleSwing));
        } else if (a > 0.03) {
          // Smooth Poke-Tackle / Intercept Reach Lunge for active defenders
          targetBodyY = THREE.MathUtils.lerp(targetBodyY, -0.2, a);
          targetLeanZ = THREE.MathUtils.lerp(targetLeanZ, -0.42, a);
          targetTwistY = THREE.MathUtils.lerp(targetTwistY, -0.24, a);
          targetRightLegZ = THREE.MathUtils.lerp(targetRightLegZ, 0.88, a);
          targetLeftLegZ = THREE.MathUtils.lerp(targetLeftLegZ, -0.58, a);
          targetLeftArmZ = THREE.MathUtils.lerp(targetLeftArmZ, -0.36, a);
          targetRightArmZ = THREE.MathUtils.lerp(targetRightArmZ, 0.36, a);
          targetArmSpreadX = THREE.MathUtils.lerp(targetArmSpreadX, 0.56, a);
        }

        // Smooth Off-Balance Juke / Evaded Stumble Overlay when player dribbles past
        if (def.evadeTimer > 0) {
          const p = def.evadeTimer / 0.88;
          const stagger = Math.sin(p * Math.PI);
          const wobble = Math.sin(def.evadeTimer * 18) * stagger;
          targetBodyY -= 0.22 * stagger;
          targetLeanZ += 0.38 * stagger;
          targetTiltX += def.evadeSpinDir * 0.46 * stagger + wobble * 0.15;
          targetTwistY += def.evadeSpinDir * 0.56 * stagger;
          targetArmSpreadX = Math.max(targetArmSpreadX, 0.9 * stagger);
          targetLeftArmZ += wobble * 0.52;
          targetRightArmZ -= wobble * 0.52;
          targetLeftLegZ += 0.44 * stagger;
          targetRightLegZ -= 0.48 * stagger;
        }

        const defPoseLambda = dt <= 0 ? 120 : def.slidePhase === 'lunge' ? 18 : 14;
        def.animBodyY = THREE.MathUtils.damp(def.animBodyY, targetBodyY, defPoseLambda, safeDt);
        def.animLeanZ = THREE.MathUtils.damp(def.animLeanZ, targetLeanZ, defPoseLambda, safeDt);
        def.animTiltX = THREE.MathUtils.damp(def.animTiltX, targetTiltX, defPoseLambda, safeDt);
        def.animTwistY = THREE.MathUtils.damp(def.animTwistY, targetTwistY, defPoseLambda, safeDt);
        def.animLeftLegZ = THREE.MathUtils.damp(def.animLeftLegZ, targetLeftLegZ, defPoseLambda, safeDt);
        def.animRightLegZ = THREE.MathUtils.damp(def.animRightLegZ, targetRightLegZ, defPoseLambda, safeDt);
        def.animLeftArmZ = THREE.MathUtils.damp(def.animLeftArmZ, targetLeftArmZ, defPoseLambda, safeDt);
        def.animRightArmZ = THREE.MathUtils.damp(def.animRightArmZ, targetRightArmZ, defPoseLambda, safeDt);
        def.animArmSpreadX = THREE.MathUtils.damp(def.animArmSpreadX, targetArmSpreadX, defPoseLambda, safeDt);
        def.animOpacity = THREE.MathUtils.damp(def.animOpacity, targetOpacity, 10, safeDt);

        def.rig.bodyGroup.position.y = def.animBodyY;
        def.rig.bodyGroup.rotation.set(def.animTiltX, def.animTwistY, def.animLeanZ);
        def.rig.leftLeg.rotation.z = def.animLeftLegZ;
        def.rig.rightLeg.rotation.z = def.animRightLegZ;
        def.rig.leftArm.rotation.z = def.animLeftArmZ;
        def.rig.rightArm.rotation.z = def.animRightArmZ;
        def.rig.leftArm.rotation.x = def.animArmSpreadX;
        def.rig.rightArm.rotation.x = -def.animArmSpreadX;

        const isFading = def.animOpacity < 0.99;
        for (const mat of def.rig.materialsToFade) {
          mat.transparent = isFading;
          mat.opacity = def.animOpacity;
        }

        if (def.rig.alertRing) {
          const rMat = def.rig.alertRing.material as THREE.MeshBasicMaterial;
          if (def.alerted) {
            rMat.color.setHex(def.kind === 'interceptor' ? 0xa78bfa : 0xfbbf24);
            rMat.opacity = 0.36;
          } else {
            rMat.color.setHex(0xfffbeb);
            rMat.opacity = 0.12;
          }
        }
      }
    }

    // 5. Golden Target Rings
    for (let i = 0; i < this.targets.length; i++) {
      const tgt = this.targets[i];
      const trig = this.targetRigs[i];
      if (!trig || tgt.hit) continue;
      trig.group.position.set(arenaToWorldX(tgt.x), 0, arenaToWorldZ(tgt.y));
      trig.ring.rotation.z = this.elapsedSec * 2.2;
      trig.crystal.rotation.y = this.elapsedSec * 3.0;
      trig.crystal.position.y = 1.4 + Math.sin(this.elapsedSec * 4.5 + i) * 0.22;
    }

    // 5b. Spinning Collectible Coins (Bonus Coin Stage)
    for (let i = 0; i < this.coins.length; i++) {
      const c = this.coins[i];
      const crig = this.coinRigs[i];
      if (!crig || c.collected) continue;
      crig.coinMesh.rotation.x = this.elapsedSec * 3.2 + i * 0.4;
      crig.coinMesh.position.y = 0.88 + Math.sin(this.elapsedSec * 4.0 + i * 0.6) * 0.18;
    }

    // 6. Dynamic Goal Net Ripple
    if (this.goalRig) {
      const posAttr = this.goalRig.backNetMesh.geometry.attributes
        .position as THREE.BufferAttribute;
      const base = this.goalRig.backNetBasePos;
      let maxDisplacement = 0;
      for (const n of this.netNodes) {
        maxDisplacement = Math.max(maxDisplacement, Math.abs(n.x - n.baseX));
      }
      if (maxDisplacement > 0.01 || this.outcome === 'scored') {
        const backWorldX = arenaToWorldX(this.stage.goalX + this.stage.goalDepth);
        for (let i = 0; i < posAttr.count; i++) {
          const bx = base[i * 3];
          const by = base[i * 3 + 1];
          const bz = base[i * 3 + 2];
          // Map local vertex z to netNodes
          const ratio = THREE.MathUtils.clamp(
            (bz + this.goalRig.goalWidth3D * 0.5) / Math.max(0.1, this.goalRig.goalWidth3D),
            0,
            1
          );
          const idx = Math.min(
            this.netNodes.length - 1,
            Math.floor(ratio * (this.netNodes.length - 1))
          );
          const disp = (this.netNodes[idx].x - this.netNodes[idx].baseX) * WORLD_SCALE;
          const heightFactor = 1 - Math.abs(by) / 1.6;
          posAttr.setXYZ(
            i,
            bx + Math.max(0, disp) * Math.max(0.2, heightFactor),
            by,
            bz
          );
          void backWorldX;
        }
        posAttr.needsUpdate = true;
      }
    }

    // 7. Instanced Faceted Spinning Particles
    const pCount = Math.min(MAX_PARTICLES, this.particles.length);
    for (let i = 0; i < pCount; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0.08, p.life / p.maxLife);
      _dummy.position.set(arenaToWorldX(p.x), p.z, arenaToWorldZ(p.y));
      _dummy.rotation.set(p.spin, p.spin * 0.7, 0);
      _dummy.scale.setScalar(p.size * alpha);
      _dummy.updateMatrix();
      this.particleInstanced.setMatrixAt(i, _dummy.matrix);
      this.particleInstanced.setColorAt(i, p.color);
    }
    this.particleInstanced.count = pCount;
    this.particleInstanced.instanceMatrix.needsUpdate = true;
    if (this.particleInstanced.instanceColor) {
      this.particleInstanced.instanceColor.needsUpdate = true;
    }

    // 8. Instanced Ball Trail
    const tCount = Math.min(MAX_TRAIL, this.trailPoints.length);
    for (let i = 0; i < tCount; i++) {
      const pt = this.trailPoints[i];
      _dummy.position.set(
        arenaToWorldX(pt.x),
        BALL_R_3D * 0.8 + pt.lift,
        arenaToWorldZ(pt.y)
      );
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(0.35 + pt.alpha * 0.6);
      _dummy.updateMatrix();
      this.trailInstanced.setMatrixAt(i, _dummy.matrix);
      _tmpColor.set(
        pt.isShot
          ? '#fb923c'
          : this.dashTimer > 0
          ? '#fde047'
          : this.ballStyle.trailColor
      );
      this.trailInstanced.setColorAt(i, _tmpColor);
    }
    this.trailInstanced.count = tCount;
    this.trailInstanced.instanceMatrix.needsUpdate = true;
    if (this.trailInstanced.instanceColor) {
      this.trailInstanced.instanceColor.needsUpdate = true;
    }

    // 9. Smooth Damped 3D Camera Follow vs Full Pitch Overview + Shake
    const shakeX = (Math.random() - 0.5) * 0.16 * this.shakeIntensity;
    const shakeY = (Math.random() - 0.5) * 0.12 * this.shakeIntensity;

    if (this.cameraMode === 'full_pitch') {
      this.computeFullPitchView(_camDesired, _lookDesired);
    } else {
      _camDesired.set(wx - 11.2, 6.2, wz * 0.82 + 1.55);
      _lookDesired.set(wx + 16.5, 1.35, wz * 0.88);
    }

    const dampFactor = dt > 0 ? 6.5 : 60;
    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      _camDesired.x,
      dampFactor,
      Math.max(0.016, dt)
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      _camDesired.y,
      dampFactor,
      Math.max(0.016, dt)
    );
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      _camDesired.z,
      dampFactor,
      Math.max(0.016, dt)
    );

    _camCurrentLook.x = THREE.MathUtils.damp(
      _camCurrentLook.x,
      _lookDesired.x,
      dampFactor + 2,
      Math.max(0.016, dt)
    );
    _camCurrentLook.y = THREE.MathUtils.damp(
      _camCurrentLook.y,
      _lookDesired.y,
      dampFactor + 2,
      Math.max(0.016, dt)
    );
    _camCurrentLook.z = THREE.MathUtils.damp(
      _camCurrentLook.z,
      _lookDesired.z,
      dampFactor + 2,
      Math.max(0.016, dt)
    );

    this.camera.position.x += shakeX;
    this.camera.position.y += shakeY;
    this.camera.lookAt(_camCurrentLook);
  }
}
