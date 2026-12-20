import * as THREE from 'three';
import { ARENA_H, ARENA_W, PITCH_PAD } from './levels';
import {
  BallStyleProfile,
  BounceWall,
  EnvironmentConfig,
  EnvironmentId,
  StageConfig,
} from './types';

export const WORLD_SCALE = 1 / 15; // 1200x720 px -> 80x48 meters
export const BALL_R_3D = 0.52; // Realistic ~0.52m visual radius relative to 2.4m striker & 3.2m goal

export function arenaToWorldX(ax: number): number {
  return (ax - ARENA_W * 0.5) * WORLD_SCALE;
}

export function arenaToWorldZ(ay: number): number {
  return (ay - ARENA_H * 0.5) * WORLD_SCALE;
}

export interface PlayerRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  alertRing?: THREE.Mesh;
  materialsToFade: THREE.Material[];
}

export interface TargetRig {
  group: THREE.Group;
  ring: THREE.Mesh;
  crystal: THREE.Mesh;
}

export interface CoinRig {
  group: THREE.Group;
  coinMesh: THREE.Mesh;
}

export interface GoalRig {
  group: THREE.Group;
  backNetMesh: THREE.Mesh;
  backNetBasePos: Float32Array;
  goalZ3D: number;
  goalWidth3D: number;
  goalDepth3D: number;
}

export function disposeObject3D(root: THREE.Object3D): void {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints || (obj as THREE.Line).isLine) {
      const mObj = obj as THREE.Mesh;
      if (mObj.geometry) geometries.add(mObj.geometry);
      const mats = Array.isArray(mObj.material) ? mObj.material : [mObj.material];
      for (const mat of mats) {
        if (!mat) continue;
        materials.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) textures.add(std.map);
        if (std.emissiveMap) textures.add(std.emissiveMap);
        if (std.roughnessMap) textures.add(std.roughnessMap);
        if (std.normalMap) textures.add(std.normalMap);
      }
    }
    if ((obj as THREE.Sprite).isSprite) {
      const sp = obj as THREE.Sprite;
      if (sp.material.map) textures.add(sp.material.map);
      materials.add(sp.material);
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

export function getEnvironmentAtmosphere(envId: EnvironmentId): {
  skyColor: number;
  fogColor: number;
  skyZenith: string;
  skyMid: string;
  skyHorizon: string;
  sunVisible: boolean;
  sunColor: number;
  apronColor: number;
  keyColor: number;
  keyIntensity: number;
  fillColor: number;
  fillIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
} {
  switch (envId) {
    case 'rainy_storm':
      // Warm golden-amber sunset rain (never cold gray)
      return {
        skyColor: 0x4a3142,
        fogColor: 0x9b624d,
        skyZenith: '#2f243d',
        skyMid: '#6e454b',
        skyHorizon: '#e29463',
        sunVisible: false,
        sunColor: 0xfdba74,
        apronColor: 0x1a4731,
        keyColor: 0xffd28f,
        keyIntensity: 2.75,
        fillColor: 0xf59e6c,
        fillIntensity: 0.9,
        hemiSky: 0xfdba74,
        hemiGround: 0x264028,
        hemiIntensity: 1.18,
      };
    case 'ice_rink':
      // Warm crisp Alpine morning sunshine over snow
      return {
        skyColor: 0x6ec3f4,
        fogColor: 0xfbe2cc,
        skyZenith: '#42a5e8',
        skyMid: '#9fd8f5',
        skyHorizon: '#fde4cd',
        sunVisible: true,
        sunColor: 0xffe4b5,
        apronColor: 0xf6ece1,
        keyColor: 0xffe6bd,
        keyIntensity: 3.0,
        fillColor: 0xffd0a6,
        fillIntensity: 0.9,
        hemiSky: 0xfff0db,
        hemiGround: 0xb89c86,
        hemiIntensity: 1.32,
      };
    case 'country_farm':
      // Warm golden-hour countryside pasture
      return {
        skyColor: 0x48baf2,
        fogColor: 0xfde2aa,
        skyZenith: '#289ee3',
        skyMid: '#8ad8f8',
        skyHorizon: '#fde5ae',
        sunVisible: true,
        sunColor: 0xffe082,
        apronColor: 0x296b2b,
        keyColor: 0xffe196,
        keyIntensity: 3.3,
        fillColor: 0xffcf87,
        fillIntensity: 0.92,
        hemiSky: 0xfff1c1,
        hemiGround: 0x46631d,
        hemiIntensity: 1.28,
      };
    case 'beach_sand':
      // Warm sunlit tropical beach
      return {
        skyColor: 0x2cc0f5,
        fogColor: 0xfde7b2,
        skyZenith: '#1aa6e8',
        skyMid: '#7fe0fa',
        skyHorizon: '#fde9b6',
        sunVisible: true,
        sunColor: 0xffe484,
        apronColor: 0xf0c969,
        keyColor: 0xffe9ad,
        keyIntensity: 3.4,
        fillColor: 0xffd596,
        fillIntensity: 0.94,
        hemiSky: 0xfff5cf,
        hemiGround: 0xc28a38,
        hemiIntensity: 1.34,
      };
    case 'night_floodlit':
      // Warm twilight stadium under golden floodlights
      return {
        skyColor: 0x281838,
        fogColor: 0x623648,
        skyZenith: '#1d1330',
        skyMid: '#482745',
        skyHorizon: '#b96958',
        sunVisible: false,
        sunColor: 0xfbbf24,
        apronColor: 0x164228,
        keyColor: 0xffe39e,
        keyIntensity: 3.05,
        fillColor: 0xfdba74,
        fillIntensity: 0.88,
        hemiSky: 0xebb088,
        hemiGround: 0x204229,
        hemiIntensity: 1.15,
      };
    case 'futsal_court':
      // Warm amber-lit wooden indoor arena
      return {
        skyColor: 0x3b2114,
        fogColor: 0x6b3c21,
        skyZenith: '#2d180e',
        skyMid: '#562e18',
        skyHorizon: '#9c5a2d',
        sunVisible: false,
        sunColor: 0xfbbf24,
        apronColor: 0x4a2916,
        keyColor: 0xffe0ad,
        keyIntensity: 2.9,
        fillColor: 0xfbbf77,
        fillIntensity: 0.85,
        hemiSky: 0xfde2a8,
        hemiGround: 0x57311a,
        hemiIntensity: 1.2,
      };
    case 'classic_turf':
    default:
      // Warm golden summer stadium daylight
      return {
        skyColor: 0x3ab6f5,
        fogColor: 0xfce6b2,
        skyZenith: '#1e9fe6',
        skyMid: '#7bd4fa',
        skyHorizon: '#fde7b6',
        sunVisible: true,
        sunColor: 0xffe28a,
        apronColor: 0x227839,
        keyColor: 0xffe7aa,
        keyIntensity: 3.35,
        fillColor: 0xffd28e,
        fillIntensity: 0.92,
        hemiSky: 0xfff3c4,
        hemiGround: 0x3b6e24,
        hemiIntensity: 1.32,
      };
  }
}

export function createPitchTexture(
  stage: StageConfig,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1228;
  const ctx = canvas.getContext('2d')!;
  const sx = canvas.width / ARENA_W;
  const sy = canvas.height / ARENA_H;
  const env = stage.environment;

  ctx.save();
  ctx.scale(sx, sy);

  ctx.fillStyle = env.borderTurf;
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);

  const pitchW = ARENA_W - PITCH_PAD * 2;
  const pitchH = ARENA_H - PITCH_PAD * 2;
  const stripes = env.id === 'futsal_court' ? 16 : 14;
  const stripeW = pitchW / stripes;

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? env.turfA : env.turfB;
    ctx.fillRect(PITCH_PAD + i * stripeW, PITCH_PAD, stripeW + 0.5, pitchH);
  }

  // Realistic subtle surface micro-texture per environment
  if (env.id === 'futsal_court') {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.lineWidth = 1.4;
    for (let y = PITCH_PAD + 32; y < ARENA_H - PITCH_PAD; y += 32) {
      ctx.beginPath();
      ctx.moveTo(PITCH_PAD, y);
      ctx.lineTo(stage.goalX, y);
      ctx.stroke();
    }
  } else if (env.id === 'ice_rink') {
    // Winter snow & frost ice streaks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(220, PITCH_PAD);
    ctx.lineTo(390, PITCH_PAD);
    ctx.lineTo(180, ARENA_H - PITCH_PAD);
    ctx.lineTo(40, ARENA_H - PITCH_PAD);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(740, PITCH_PAD);
    ctx.lineTo(880, PITCH_PAD);
    ctx.lineTo(660, ARENA_H - PITCH_PAD);
    ctx.lineTo(540, ARENA_H - PITCH_PAD);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    for (let i = 0; i < 160; i++) {
      const px = PITCH_PAD + ((i * 193) % Math.floor(pitchW));
      const py = PITCH_PAD + ((i * 137) % Math.floor(pitchH));
      ctx.fillRect(px, py, 3, 1.5);
    }
  } else if (env.id === 'beach_sand') {
    ctx.fillStyle = 'rgba(180, 120, 40, 0.14)';
    for (let i = 0; i < 240; i++) {
      const px = PITCH_PAD + ((i * 179) % Math.floor(pitchW));
      const py = PITCH_PAD + ((i * 109) % Math.floor(pitchH));
      ctx.fillRect(px, py, 4, 2);
    }
  } else {
    // Grass blade grain & worn turf near penalty goal mouth
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    for (let i = 0; i < 320; i++) {
      const px = PITCH_PAD + ((i * 173) % Math.floor(pitchW));
      const py = PITCH_PAD + ((i * 127) % Math.floor(pitchH));
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.fillStyle =
      env.id === 'country_farm' ? 'rgba(146, 100, 45, 0.18)' : 'rgba(120, 95, 55, 0.1)';
    ctx.beginPath();
    ctx.ellipse(stage.goalX - 55, ARENA_H / 2, 68, 95, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp chalk pitch markings
  ctx.strokeStyle = env.lineColor;
  ctx.lineWidth = 3.6;
  ctx.strokeRect(PITCH_PAD, PITCH_PAD, stage.goalX - PITCH_PAD, pitchH);

  const midX = (PITCH_PAD + stage.goalX) * 0.5;
  ctx.beginPath();
  ctx.moveTo(midX, PITCH_PAD);
  ctx.lineTo(midX, ARENA_H - PITCH_PAD);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(midX, ARENA_H / 2, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = env.lineColor;
  ctx.beginPath();
  ctx.arc(midX, ARENA_H / 2, 5.5, 0, Math.PI * 2);
  ctx.fill();

  const penW = 195;
  const penH = 380;
  ctx.strokeRect(stage.goalX - penW, ARENA_H / 2 - penH / 2, penW, penH);

  const sixW = 78;
  const sixH = Math.max(stage.goalWidth + 36, 175);
  ctx.strokeRect(stage.goalX - sixW, ARENA_H / 2 - sixH / 2, sixW, sixH);

  ctx.beginPath();
  ctx.arc(stage.goalX - 138, ARENA_H / 2, 68, Math.PI * 0.66, Math.PI * 1.34);
  ctx.stroke();

  const r = 18;
  ctx.beginPath();
  ctx.arc(PITCH_PAD, PITCH_PAD, r, 0, Math.PI * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH_PAD, ARENA_H - PITCH_PAD, r, -Math.PI * 0.5, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(stage.goalX, PITCH_PAD, r, Math.PI * 0.5, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(stage.goalX, ARENA_H - PITCH_PAD, r, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createBallTexture(
  style: BallStyleProfile,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, style.baseLight);
  grad.addColorStop(0.5, style.baseLight);
  grad.addColorStop(1, style.baseDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle stitched seam lattice
  ctx.strokeStyle = style.seamColor;
  ctx.lineWidth = 5;
  const cols = 6;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + (r % 2 === 0 ? 0.25 : 0.75)) * (1024 / cols);
      const cy = (r + 0.5) * (512 / rows);
      drawPentagon(ctx, cx, cy, 44, style.panelColor, style.seamColor);
    }
  }

  // Highlight specular flecks for shiny VIP balls
  if (style.isShiny) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let i = 0; i < 28; i++) {
      const x = ((i * 137) % 960) + 32;
      const y = ((i * 89) % 440) + 36;
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function drawPentagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
  stroke: string
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner embossed highlight line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const x = cx + Math.cos(a) * (radius * 0.78);
    const y = cy + Math.sin(a) * (radius * 0.78);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
}

export function buildBallMesh(
  style: BallStyleProfile,
  maxAnisotropy: number
): THREE.Group {
  const group = new THREE.Group();
  const tex = createBallTexture(style, maxAnisotropy);
  const geo = new THREE.SphereGeometry(BALL_R_3D, 36, 26);

  const mat = style.isShiny
    ? new THREE.MeshPhysicalMaterial({
        map: tex,
        metalness: 0.72,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        emissive: new THREE.Color(style.trailColor),
        emissiveIntensity: 0.22,
      })
    : new THREE.MeshPhysicalMaterial({
        map: tex,
        metalness: 0.12,
        roughness: 0.24,
        clearcoat: 0.72,
        clearcoatRoughness: 0.14,
      });

  const sphere = new THREE.Mesh(geo, mat);
  sphere.name = 'ballSphere';
  sphere.castShadow = true;
  sphere.receiveShadow = true;
  group.add(sphere);

  if (style.isShiny) {
    const auraGeo = new THREE.TorusGeometry(BALL_R_3D * 1.28, 0.04, 8, 32);
    const auraMat = new THREE.MeshBasicMaterial({
      color: style.shineColor ?? style.trailColor,
      transparent: true,
      opacity: 0.74,
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.name = 'shinyRing';
    aura.rotation.x = Math.PI / 2;
    group.add(aura);
  }

  return group;
}

export function buildPlayerRig(opts: {
  jerseyColor: string;
  accentColor: string;
  hairColor: string;
  isKeeper?: boolean;
  hasCrown?: boolean;
  scale?: number;
  visionRadius3D?: number;
}): PlayerRig {
  const s = opts.scale ?? 1;
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const materialsToFade: THREE.Material[] = [];

  // Ground contact shadow disc
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.04 * s, 20), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  group.add(shadowDisc);

  let alertRing: THREE.Mesh | undefined;
  if (opts.visionRadius3D && opts.visionRadius3D > 0.5) {
    const ringGeo = new THREE.RingGeometry(
      opts.visionRadius3D - 0.14,
      opts.visionRadius3D,
      40
    );
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    alertRing = new THREE.Mesh(ringGeo, ringMat);
    alertRing.rotation.x = -Math.PI / 2;
    alertRing.position.y = 0.04;
    group.add(alertRing);
  }

  const jerseyMat = new THREE.MeshStandardMaterial({
    color: opts.jerseyColor,
    roughness: 0.68,
    metalness: 0.06,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor,
    roughness: 0.4,
    metalness: 0.18,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6b478,
    roughness: 0.62,
    metalness: 0.02,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.74,
    metalness: 0.04,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.28,
    metalness: 0.24,
  });
  const cleatMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.45,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairColor,
    roughness: 0.82,
    metalness: 0.02,
  });

  materialsToFade.push(
    jerseyMat,
    accentMat,
    skinMat,
    shortsMat,
    bootMat,
    cleatMat,
    hairMat
  );

  // Legs + Socks + Cleated Boots (pivoted at hip y = 0.92 * s)
  const makeLeg = (zOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(0, 0.92 * s, zOffset * s);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * s, 0.12 * s, 0.36 * s, 10),
      shortsMat
    );
    thigh.position.y = -0.17 * s;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const knee = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115 * s, 0.105 * s, 0.14 * s, 10),
      skinMat
    );
    knee.position.y = -0.39 * s;
    legPivot.add(knee);

    const sockCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115 * s, 0.112 * s, 0.08 * s, 10),
      jerseyMat
    );
    sockCuff.position.y = -0.49 * s;
    legPivot.add(sockCuff);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105 * s, 0.09 * s, 0.32 * s, 10),
      accentMat
    );
    shin.position.y = -0.66 * s;
    shin.castShadow = true;
    legPivot.add(shin);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.35 * s, 0.14 * s, 0.19 * s),
      bootMat
    );
    boot.position.set(0.08 * s, -0.85 * s, 0);
    boot.castShadow = true;
    legPivot.add(boot);

    const bootSole = new THREE.Mesh(
      new THREE.BoxGeometry(0.36 * s, 0.04 * s, 0.2 * s),
      cleatMat
    );
    bootSole.position.set(0.08 * s, -0.92 * s, 0);
    legPivot.add(bootSole);

    return legPivot;
  };

  const leftLeg = makeLeg(-0.22);
  const rightLeg = makeLeg(0.22);
  bodyGroup.add(leftLeg, rightLeg);

  // Shorts pelvis
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38 * s, 0.36 * s, 0.34 * s, 12),
    shortsMat
  );
  pelvis.scale.set(0.85, 1, 1.15);
  pelvis.position.y = 0.98 * s;
  pelvis.castShadow = true;
  bodyGroup.add(pelvis);

  // Jersey Torso + Chest Accent Band
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45 * s, 0.36 * s, 0.82 * s, 14),
    jerseyMat
  );
  torso.scale.set(0.82, 1, 1.18);
  torso.position.y = 1.48 * s;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const chestStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42 * s, 0.4 * s, 0.16 * s, 14),
    accentMat
  );
  chestStripe.scale.set(0.84, 1, 1.2);
  chestStripe.position.y = 1.56 * s;
  bodyGroup.add(chestStripe);

  // Collar + Waistband
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.24 * s, 0.055 * s, 8, 16),
    accentMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.88 * s;
  bodyGroup.add(collar);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39 * s, 0.39 * s, 0.09 * s, 14),
    accentMat
  );
  belt.scale.set(0.84, 1, 1.19);
  belt.position.y = 1.15 * s;
  bodyGroup.add(belt);

  // Arms (with optional Keeper gloves)
  const gloveMat = opts.isKeeper
    ? new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.05 })
    : skinMat;
  if (opts.isKeeper) materialsToFade.push(gloveMat);

  const makeArm = (zOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(0, 1.82 * s, zOffset * s);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115 * s, 0.1 * s, 0.32 * s, 10),
      jerseyMat
    );
    sleeve.position.y = -0.16 * s;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.092 * s, 0.078 * s, 0.34 * s, 10),
      skinMat
    );
    forearm.position.y = -0.46 * s;
    forearm.castShadow = true;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(opts.isKeeper ? 0.17 * s : 0.1 * s, 10, 8),
      gloveMat
    );
    hand.position.y = -0.66 * s;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = makeArm(-0.56);
  const rightArm = makeArm(0.56);
  bodyGroup.add(leftArm, rightArm);

  // Head + Hair Cap + Sporty Sweatband
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.33 * s, 16, 12), skinMat);
  head.position.set(0.03 * s, 2.24 * s, 0);
  head.castShadow = true;
  bodyGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.345 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hair.position.set(-0.02 * s, 2.28 * s, 0);
  hair.rotation.z = 0.28;
  bodyGroup.add(hair);

  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.32 * s, 0.032 * s, 6, 18),
    accentMat
  );
  headband.rotation.x = Math.PI / 2;
  headband.rotation.y = -0.18;
  headband.position.set(0.02 * s, 2.34 * s, 0);
  bodyGroup.add(headband);

  // VIP Golden Crown for Superpower VIP character
  if (opts.hasCrown) {
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      metalness: 0.9,
      roughness: 0.16,
      emissive: 0xca8a04,
      emissiveIntensity: 0.35,
    });
    materialsToFade.push(crownMat);
    const crownBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * s, 0.21 * s, 0.12 * s, 12),
      crownMat
    );
    crownBase.position.set(0.02 * s, 2.62 * s, 0);
    bodyGroup.add(crownBase);

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.18 * s, 6), crownMat);
      spike.position.set(
        0.02 * s + Math.cos(a) * 0.18 * s,
        2.74 * s,
        Math.sin(a) * 0.18 * s
      );
      bodyGroup.add(spike);
    }
  }

  group.add(bodyGroup);
  return { group, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, alertRing, materialsToFade };
}

export function buildConeRig(radius3D: number): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.3,
    emissive: 0x334155,
    emissiveIntensity: 0.2,
  });

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(radius3D * 1.9, 0.14, radius3D * 1.9),
    baseMat
  );
  base.position.y = 0.07;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(radius3D * 0.85, 1.35, 16), orangeMat);
  cone.position.y = 0.78;
  cone.castShadow = true;
  g.add(cone);

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(radius3D * 0.45, radius3D * 0.56, 0.28, 16),
    stripeMat
  );
  band.position.y = 0.78;
  g.add(band);

  return g;
}

export function buildGoalRig(
  goalX3D: number,
  goalZ3D: number,
  goalWidth3D: number,
  goalDepth3D: number
): GoalRig {
  const group = new THREE.Group();
  const postH = 3.2;
  const postR = 0.17;

  const postMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.65,
    roughness: 0.22,
  });
  const braceMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.7,
    roughness: 0.35,
  });
  const netMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    wireframe: true,
    transparent: true,
    opacity: 0.58,
  });

  const halfW = goalWidth3D * 0.5;
  const topZ = goalZ3D - halfW;
  const botZ = goalZ3D + halfW;

  for (const pz of [topZ, botZ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(postR, postR, postH, 14), postMat);
    post.position.set(goalX3D, postH * 0.5, pz);
    post.castShadow = true;
    group.add(post);

    const backPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, postH * 0.9, 10),
      braceMat
    );
    backPost.position.set(goalX3D + goalDepth3D, postH * 0.45, pz);
    group.add(backPost);

    const topArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, goalDepth3D, 10),
      braceMat
    );
    topArm.rotation.z = Math.PI / 2;
    topArm.position.set(goalX3D + goalDepth3D * 0.5, postH - 0.15, pz);
    group.add(topArm);

    const botArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, goalDepth3D, 10),
      braceMat
    );
    botArm.rotation.z = Math.PI / 2;
    botArm.position.set(goalX3D + goalDepth3D * 0.5, 0.1, pz);
    group.add(botArm);
  }

  const crossbar = new THREE.Mesh(
    new THREE.CylinderGeometry(postR, postR, goalWidth3D + postR * 2, 14),
    postMat
  );
  crossbar.rotation.x = Math.PI / 2;
  crossbar.position.set(goalX3D, postH, goalZ3D);
  crossbar.castShadow = true;
  group.add(crossbar);

  const backBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, goalWidth3D, 10),
    braceMat
  );
  backBar.rotation.x = Math.PI / 2;
  backBar.position.set(goalX3D + goalDepth3D, postH * 0.9, goalZ3D);
  group.add(backBar);

  const backGeo = new THREE.PlaneGeometry(goalWidth3D, postH * 0.9, 14, 6);
  backGeo.rotateY(-Math.PI / 2);
  const backNetMesh = new THREE.Mesh(backGeo, netMat);
  backNetMesh.position.set(goalX3D + goalDepth3D, postH * 0.45, goalZ3D);
  group.add(backNetMesh);

  const posAttr = backGeo.attributes.position as THREE.BufferAttribute;
  const backNetBasePos = new Float32Array(posAttr.array);

  const roofNet = new THREE.Mesh(
    new THREE.PlaneGeometry(goalDepth3D, goalWidth3D, 6, 12),
    netMat
  );
  roofNet.rotation.x = -Math.PI / 2;
  roofNet.position.set(goalX3D + goalDepth3D * 0.5, postH * 0.95, goalZ3D);
  group.add(roofNet);

  for (const sz of [topZ, botZ]) {
    const sideNet = new THREE.Mesh(
      new THREE.PlaneGeometry(goalDepth3D, postH * 0.92, 6, 5),
      netMat
    );
    sideNet.position.set(goalX3D + goalDepth3D * 0.5, postH * 0.46, sz);
    group.add(sideNet);
  }

  return {
    group,
    backNetMesh,
    backNetBasePos,
    goalZ3D,
    goalWidth3D,
    goalDepth3D,
  };
}

export function buildWallMesh(wall: BounceWall, env: EnvironmentConfig): THREE.Group {
  const g = new THREE.Group();
  const w3 = wall.w * WORLD_SCALE;
  const d3 = wall.h * WORLD_SCALE;
  const h3 = 1.15;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: env.wallFill,
    roughness: env.id === 'country_farm' ? 0.82 : 0.48,
    metalness: env.id === 'country_farm' ? 0.05 : 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: env.wallStroke,
    roughness: 0.3,
    metalness: env.id === 'country_farm' ? 0.1 : 0.55,
    emissive: new THREE.Color(env.wallStroke),
    emissiveIntensity: env.id === 'country_farm' ? 0.08 : 0.18,
  });

  const block = new THREE.Mesh(new THREE.BoxGeometry(w3, h3, d3), bodyMat);
  block.position.y = h3 * 0.5;
  block.castShadow = true;
  block.receiveShadow = true;
  g.add(block);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.14, 0.22, d3 + 0.14), trimMat);
  cap.position.y = h3 + 0.08;
  cap.castShadow = true;
  g.add(cap);

  g.position.set(arenaToWorldX(wall.x), 0, arenaToWorldZ(wall.y));
  g.rotation.y = -(wall.angle ?? 0);
  return g;
}

export function buildTargetRingRig(x: number, y: number, radiusPx: number): TargetRig {
  const group = new THREE.Group();
  const r3 = radiusPx * WORLD_SCALE;

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    metalness: 0.82,
    roughness: 0.18,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r3 * 0.85, 0.13, 12, 28), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.0;
  group.add(ring);

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    metalness: 0.35,
    roughness: 0.1,
    clearcoat: 1.0,
    emissive: 0xfacc15,
    emissiveIntensity: 0.55,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), crystalMat);
  crystal.position.y = 1.3;
  group.add(crystal);

  const groundGlow = new THREE.Mesh(
    new THREE.RingGeometry(r3 * 0.45, r3 * 0.9, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = 0.04;
  group.add(groundGlow);

  group.position.set(arenaToWorldX(x), 0, arenaToWorldZ(y));
  return { group, ring, crystal };
}

export function buildCoinRig(x: number, y: number, radiusPx: number): CoinRig {
  const group = new THREE.Group();
  const r3 = Math.max(0.55, radiusPx * WORLD_SCALE * 0.55);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.88,
    roughness: 0.16,
    emissive: 0xca8a04,
    emissiveIntensity: 0.35,
  });
  const coinMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(r3, r3, 0.18, 18),
    goldMat
  );
  coinMesh.rotation.z = Math.PI / 2;
  coinMesh.position.y = 0.85;
  coinMesh.castShadow = true;
  group.add(coinMesh);

  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(r3 * 0.65, r3 * 1.15, 20),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.04;
  group.add(glowRing);

  group.position.set(arenaToWorldX(x), 0, arenaToWorldZ(y));
  return { group, coinMesh };
}

function addCornerFlags(group: THREE.Group, goalX: number, flagColor: number) {
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const flagMat = new THREE.MeshStandardMaterial({
    color: flagColor,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const corners: [number, number][] = [
    [arenaToWorldX(PITCH_PAD), arenaToWorldZ(PITCH_PAD)],
    [arenaToWorldX(PITCH_PAD), arenaToWorldZ(ARENA_H - PITCH_PAD)],
    [arenaToWorldX(goalX), arenaToWorldZ(PITCH_PAD)],
    [arenaToWorldX(goalX), arenaToWorldZ(ARENA_H - PITCH_PAD)],
  ];
  for (const [cx, cz] of corners) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.55, 8), poleMat);
    pole.position.set(cx, 0.77, cz);
    pole.castShadow = true;
    group.add(pole);

    const pennant = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.04), flagMat);
    pennant.position.set(cx + 0.28, 1.38, cz);
    pennant.rotation.y = 0.2;
    group.add(pennant);
  }
}

function addCountryFarmScenery(group: THREE.Group) {
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a22, roughness: 0.88 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x9a6234, roughness: 0.84 });

  // Wooden post-and-rail perimeter fence (North & West)
  for (let x = -40; x <= 40; x += 5) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 0.28), woodMat);
    post.position.set(x, 0.67, -25.4);
    post.castShadow = true;
    group.add(post);
  }
  const northRailTop = new THREE.Mesh(new THREE.BoxGeometry(82, 0.16, 0.12), railMat);
  northRailTop.position.set(0, 1.12, -25.4);
  group.add(northRailTop);
  const northRailLow = new THREE.Mesh(new THREE.BoxGeometry(82, 0.16, 0.12), railMat);
  northRailLow.position.set(0, 0.62, -25.4);
  group.add(northRailLow);

  for (let z = -25; z <= 25; z += 5) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 0.28), woodMat);
    post.position.set(-41.2, 0.67, z);
    post.castShadow = true;
    group.add(post);
  }
  const westRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 51), railMat);
  westRailTop.position.set(-41.2, 1.12, 0);
  group.add(westRailTop);
  const westRailLow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 51), railMat);
  westRailLow.position.set(-41.2, 0.62, 0);
  group.add(westRailLow);

  // Classic Red Barn + Grain Silo behind the North pasture
  const barnGroup = new THREE.Group();
  const barnRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.78 });
  const trimWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const roofSlateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });

  const barnBody = new THREE.Mesh(new THREE.BoxGeometry(15, 7.5, 10), barnRedMat);
  barnBody.position.set(0, 3.75, 0);
  barnBody.castShadow = true;
  barnGroup.add(barnBody);

  const barnDoor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.8, 0.3), trimWhiteMat);
  barnDoor.position.set(0, 2.4, 5.02);
  barnGroup.add(barnDoor);

  // Pitched barn roof
  const roofMesh = new THREE.Mesh(
    new THREE.ConeGeometry(10.8, 4.8, 4),
    roofSlateMat
  );
  roofMesh.rotation.y = Math.PI / 4;
  roofMesh.scale.set(1.25, 1, 0.9);
  roofMesh.position.set(0, 9.8, 0);
  roofMesh.castShadow = true;
  barnGroup.add(roofMesh);

  // Grain Silo beside the barn
  const siloMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.65,
    roughness: 0.35,
  });
  const silo = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 12.5, 16), siloMat);
  silo.position.set(10.5, 6.25, -1);
  silo.castShadow = true;
  barnGroup.add(silo);
  const siloDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    siloMat
  );
  siloDome.position.set(10.5, 12.5, -1);
  barnGroup.add(siloDome);

  barnGroup.position.set(-14, 0, -35);
  group.add(barnGroup);

  // Golden Round Hay Bales scattered along pasture perimeter
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.95 });
  const hayPositions: [number, number, number][] = [
    [16, -30, 0.3],
    [20, -31.5, -0.5],
    [28, -29.5, 0.8],
    [-34, -30, 0.2],
    [-45.5, -12, 0.4],
    [-46, 8, -0.3],
    [35, 29, 0.5],
    [-22, 29.5, -0.4],
  ];
  for (const [hx, hz, rot] of hayPositions) {
    const bale = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.1, 14), hayMat);
    bale.rotation.z = Math.PI / 2;
    bale.rotation.y = rot;
    bale.position.set(hx, 1.4, hz);
    bale.castShadow = true;
    bale.receiveShadow = true;
    group.add(bale);
  }

  // Leafy Countryside Oak Trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  const leafLightMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });
  const treeCoords: [number, number, number][] = [
    [-38, -36, 1.15],
    [8, -34, 1.0],
    [25, -36, 1.25],
    [38, -33, 1.05],
    [-47, -22, 1.1],
    [-48, 18, 1.2],
    [45, -24, 1.0],
  ];
  for (const [tx, tz, sc] of treeCoords) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * sc, 0.62 * sc, 3.6 * sc, 8),
      trunkMat
    );
    trunk.position.y = 1.8 * sc;
    trunk.castShadow = true;
    tree.add(trunk);

    const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(2.3 * sc, 10, 8), leafMat);
    canopy1.position.set(0, 4.8 * sc, 0);
    canopy1.castShadow = true;
    tree.add(canopy1);

    const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(1.7 * sc, 10, 8), leafLightMat);
    canopy2.position.set(1.1 * sc, 4.1 * sc, 0.7 * sc);
    tree.add(canopy2);

    tree.position.set(tx, 0, tz);
    group.add(tree);
  }
}

function addWinterSnowScenery(group: THREE.Group) {
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
  const iceWallMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.25,
    metalness: 0.15,
  });

  // Snowbank Perimeter Berms
  const northBank = new THREE.Mesh(new THREE.BoxGeometry(84, 1.4, 2.2), snowMat);
  northBank.position.set(0, 0.65, -26);
  northBank.receiveShadow = true;
  group.add(northBank);

  const northRim = new THREE.Mesh(new THREE.BoxGeometry(82, 0.45, 0.5), iceWallMat);
  northRim.position.set(0, 0.85, -24.8);
  group.add(northRim);

  const westBank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 53), snowMat);
  westBank.position.set(-41.8, 0.65, 0);
  westBank.receiveShadow = true;
  group.add(westBank);

  // Snow-capped Alpine Pine Trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x0f4c3a, roughness: 0.85 });
  const pineCoords: [number, number, number][] = [
    [-38, -32, 1.2],
    [-25, -34, 1.35],
    [-10, -32, 1.05],
    [6, -35, 1.4],
    [22, -33, 1.15],
    [37, -32, 1.25],
    [-47, -18, 1.15],
    [-47, 0, 1.3],
    [-47, 18, 1.1],
    [45, -26, 1.2],
    [45, 25, 1.15],
  ];

  for (const [px, pz, sc] of pineCoords) {
    const pine = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35 * sc, 0.52 * sc, 2.2 * sc, 8),
      trunkMat
    );
    trunk.position.y = 1.1 * sc;
    pine.add(trunk);

    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(2.4 * sc, 3.2 * sc, 8), pineMat);
    tier1.position.y = 3.2 * sc;
    tier1.castShadow = true;
    pine.add(tier1);

    const snow1 = new THREE.Mesh(new THREE.ConeGeometry(1.7 * sc, 1.8 * sc, 8), snowMat);
    snow1.position.y = 4.2 * sc;
    pine.add(snow1);

    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(1.8 * sc, 2.8 * sc, 8), pineMat);
    tier2.position.y = 5.1 * sc;
    tier2.castShadow = true;
    pine.add(tier2);

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(1.15 * sc, 1.6 * sc, 8), snowMat);
    snowCap.position.y = 6.1 * sc;
    pine.add(snowCap);

    pine.position.set(px, 0, pz);
    group.add(pine);
  }
}

function addWarmSkyDome(group: THREE.Group, envId: EnvironmentId) {
  const atmo = getEnvironmentAtmosphere(envId);
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, atmo.skyZenith);
  grad.addColorStop(0.32, atmo.skyMid);
  grad.addColorStop(0.5, atmo.skyHorizon);
  grad.addColorStop(0.58, atmo.skyHorizon);
  grad.addColorStop(1.0, atmo.skyHorizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);

  const skyTex = new THREE.CanvasTexture(canvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  skyTex.needsUpdate = true;

  const skyGeo = new THREE.SphereGeometry(185, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyTex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  group.add(skyDome);

  if (atmo.sunVisible) {
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(6.5, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0xfff7d6,
        fog: false,
      })
    );
    sunCore.position.set(115, 42, -52);
    group.add(sunCore);

    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128;
    haloCanvas.height = 128;
    const hctx = haloCanvas.getContext('2d')!;
    const hgrad = hctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    hgrad.addColorStop(0, 'rgba(255, 244, 196, 0.9)');
    hgrad.addColorStop(0.35, 'rgba(253, 210, 120, 0.42)');
    hgrad.addColorStop(1, 'rgba(253, 210, 120, 0)');
    hctx.fillStyle = hgrad;
    hctx.fillRect(0, 0, 128, 128);

    const haloTex = new THREE.CanvasTexture(haloCanvas);
    haloTex.colorSpace = THREE.SRGBColorSpace;
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    halo.position.set(114, 42, -52);
    halo.scale.set(42, 42, 1);
    group.add(halo);
  }
}

function addSkyCloudsHorizon(group: THREE.Group, isDusk = false) {
  const cloudMat = new THREE.MeshBasicMaterial({
    color: isDusk ? 0xfed7aa : 0xfff9ec,
    transparent: true,
    opacity: isDusk ? 0.65 : 0.94,
    fog: false,
  });
  const warmTintMat = new THREE.MeshBasicMaterial({
    color: isDusk ? 0xfdba74 : 0xfef0d4,
    transparent: true,
    opacity: isDusk ? 0.58 : 0.9,
    fog: false,
  });
  const cloudConfigs: [number, number, number, number][] = [
    [76, 13, -36, 1.3],
    [82, 16, -14, 1.65],
    [78, 12, 10, 1.45],
    [84, 15, 34, 1.35],
    [72, 18, -56, 1.2],
    [74, 17, 56, 1.25],
    [35, 22, -62, 1.15],
    [35, 22, 62, 1.15],
  ];

  for (const [cx, cy, cz, sc] of cloudConfigs) {
    const cloud = new THREE.Group();
    const puffs: [number, number, number, number, boolean][] = [
      [0, 0, 0, 3.6, false],
      [0, 1.3, -3.2, 2.8, false],
      [0, 1.1, 3.3, 2.9, false],
      [0, -0.5, -5.8, 2.1, true],
      [0, -0.4, 5.8, 2.2, true],
    ];
    for (const [px, py, pz, r, useWarm] of puffs) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(r * sc, 12, 10),
        useWarm ? warmTintMat : cloudMat
      );
      puff.position.set(px * sc, py * sc, pz * sc);
      cloud.add(puff);
    }
    cloud.position.set(cx, cy, cz);
    group.add(cloud);
  }
}

function addSidelineMeshFences(group: THREE.Group, fenceColor: number) {
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.65,
    metalness: 0.15,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: fenceColor,
    roughness: 0.55,
  });
  const meshMat = new THREE.MeshBasicMaterial({
    color: fenceColor,
    wireframe: true,
    transparent: true,
    opacity: 0.72,
  });

  for (const zSide of [-23.4, 23.4]) {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(78, 0.14, 0.14), railMat);
    topRail.position.set(0, 1.65, zSide);
    group.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(78, 0.14, 0.14), railMat);
    botRail.position.set(0, 0.12, zSide);
    group.add(botRail);

    const netting = new THREE.Mesh(new THREE.PlaneGeometry(78, 1.5, 48, 3), meshMat);
    netting.position.set(0, 0.88, zSide);
    group.add(netting);

    for (let x = -38; x <= 38; x += 6.3) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.8, 8), postMat);
      post.position.set(x, 0.9, zSide);
      post.castShadow = true;
      group.add(post);
    }
  }
}

function addPalmTree(group: THREE.Group, x: number, z: number, scale: number, leanAngle: number) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.88 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x4d9c2a,
    roughness: 0.68,
    side: THREE.DoubleSide,
  });

  const segments = 6;
  let curY = 0;
  let curX = 0;
  for (let i = 0; i < segments; i++) {
    const segH = 1.15 * scale;
    const rBot = (0.36 - i * 0.032) * scale;
    const rTop = (0.32 - i * 0.032) * scale;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH, 8), trunkMat);
    const tilt = leanAngle * (i / segments);
    curX += Math.sin(tilt) * segH * 0.55;
    curY += Math.cos(tilt) * segH * 0.92;
    seg.position.set(curX, curY - segH * 0.45, 0);
    seg.rotation.z = -tilt;
    seg.castShadow = true;
    tree.add(seg);
  }

  // Crown of arched palm fronds
  const frondCount = 7;
  for (let f = 0; f < frondCount; f++) {
    const a = (f / frondCount) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.position.set(curX, curY, 0);
    frondPivot.rotation.y = a;

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(2.6 * scale, 0.09 * scale, 0.62 * scale),
      leafMat
    );
    blade.position.set(1.3 * scale, -0.15 * scale, 0);
    blade.rotation.z = -0.32;
    blade.castShadow = true;
    frondPivot.add(blade);
    tree.add(frondPivot);
  }

  tree.position.set(x, 0, z);
  group.add(tree);
}

function addWoodenCrate(group: THREE.Group, x: number, z: number, size: number) {
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x8c5b32, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x6b4220, roughness: 0.9 });
  const crate = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), crateMat);
  box.position.y = size * 0.5;
  box.castShadow = true;
  box.receiveShadow = true;
  crate.add(box);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(size + 0.08, size * 0.18, size + 0.08),
    trimMat
  );
  frame.position.y = size * 0.88;
  crate.add(frame);

  crate.position.set(x, 0, z);
  group.add(crate);
}

export function buildStadiumStageGroup(
  stage: StageConfig,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();
  const env = stage.environment;
  const atmo = getEnvironmentAtmosphere(env.id);

  // Warm Gradient Sky Dome + Golden Sun Glow
  addWarmSkyDome(group, env.id);

  // Extended Outer Ground Apron
  const apronMat = new THREE.MeshStandardMaterial({
    color: atmo.apronColor,
    roughness: env.id === 'ice_rink' ? 0.58 : 0.9,
    metalness: 0.02,
  });
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(280, 210), apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.04;
  apron.receiveShadow = true;
  group.add(apron);

  // Warm sunlit clouds along horizon (never dark/cold void)
  if (env.id !== 'futsal_court') {
    addSkyCloudsHorizon(
      group,
      env.id === 'rainy_storm' || env.id === 'night_floodlit'
    );
  }

  // Beach ocean horizon + green mesh fences + palm trees + crates + volleyball net
  if (env.id === 'beach_sand') {
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.14,
      metalness: 0.2,
    });
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
    });
    // Far turquoise ocean horizon straight behind the goal (+X) & flanking sides
    const farSea = new THREE.Mesh(new THREE.PlaneGeometry(80, 240), seaMat);
    farSea.rotation.x = -Math.PI / 2;
    farSea.position.set(82, -0.01, 0);
    group.add(farSea);

    const farFoam = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 240), foamMat);
    farFoam.rotation.x = -Math.PI / 2;
    farFoam.position.set(42.5, 0.01, 0);
    group.add(farFoam);

    for (const sz of [-50, 50]) {
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(250, 36), seaMat);
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, -0.02, sz);
      group.add(sea);

      const foam = new THREE.Mesh(new THREE.PlaneGeometry(250, 1.5), foamMat);
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(0, 0.0, sz > 0 ? 32.5 : -32.5);
      group.add(foam);
    }

    addSidelineMeshFences(group, 0x22c55e);

    // Curved tropical Palm Trees along both sidelines
    addPalmTree(group, 10, 27.5, 1.3, 0.25);
    addPalmTree(group, 28, 26.8, 1.45, -0.22);
    addPalmTree(group, -16, -27.5, 1.25, -0.2);
    addPalmTree(group, 22, -28.0, 1.35, 0.24);

    // Wooden Crates & Beach Loungers outside the green sideline fence
    addWoodenCrate(group, 6, 26.5, 2.2);
    addWoodenCrate(group, 9.2, 27.0, 1.6);
    addWoodenCrate(group, -8, -26.5, 2.0);

    // Side Volleyball Net on the left (-Z) beach area
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    for (const vx of [14, 24]) {
      const vPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.8, 8), postMat);
      vPost.position.set(vx, 1.9, -27);
      vPost.castShadow = true;
      group.add(vPost);
    }
    const vNet = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 1.8, 12, 3),
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.75 })
    );
    vNet.position.set(19, 2.7, -27);
    group.add(vNet);

    // Beach Umbrellas
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const umbColors = [0xef4444, 0xf59e0b, 0x0ea5e9, 0x10b981];
    [-26, -4, 16, 33].forEach((ux, idx) => {
      const side = idx % 2 === 0 ? -28.5 : 28.5;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.8, 8), poleMat);
      pole.position.set(ux, 1.9, side);
      group.add(pole);
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(2.3, 1.1, 8),
        new THREE.MeshStandardMaterial({ color: umbColors[idx % umbColors.length], roughness: 0.6 })
      );
      canopy.position.set(ux, 3.8, side);
      canopy.castShadow = true;
      group.add(canopy);
    });
  }

  // Main 3D Pitch Plane with Procedural Chalk Texture
  const pitchTex = createPitchTexture(stage, maxAnisotropy);
  const pitchMat = new THREE.MeshStandardMaterial({
    map: pitchTex,
    roughness: env.id === 'ice_rink' ? 0.2 : env.id === 'futsal_court' ? 0.4 : 0.84,
    metalness: env.id === 'ice_rink' ? 0.12 : 0.02,
  });
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA_W * WORLD_SCALE, ARENA_H * WORLD_SCALE),
    pitchMat
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0;
  pitch.receiveShadow = true;
  group.add(pitch);

  // Corner Flags
  addCornerFlags(
    group,
    stage.goalX,
    env.id === 'ice_rink' ? 0x0ea5e9 : env.id === 'country_farm' ? 0xf59e0b : 0xef4444
  );

  // Slow Zones (puddles / deep sand / muddy pasture)
  const isBeach = env.id === 'beach_sand';
  const isRain = env.id === 'rainy_storm';
  const isFarm = env.id === 'country_farm';
  for (const sz of stage.slowZones) {
    const rx3 = sz.rx * WORLD_SCALE;
    const rz3 = sz.ry * WORLD_SCALE;
    const szMesh = new THREE.Mesh(
      new THREE.CircleGeometry(1, 28),
      new THREE.MeshStandardMaterial({
        color: isRain ? 0x38bdf8 : isBeach ? 0x784a18 : isFarm ? 0x6b4423 : 0x1e293b,
        roughness: isRain ? 0.1 : 0.95,
        metalness: isRain ? 0.45 : 0.0,
        transparent: true,
        opacity: isRain ? 0.44 : 0.58,
      })
    );
    szMesh.rotation.x = -Math.PI / 2;
    szMesh.scale.set(rx3, rz3, 1);
    szMesh.position.set(arenaToWorldX(sz.x), 0.02, arenaToWorldZ(sz.y));
    group.add(szMesh);
  }

  // Boost Pads
  const padBaseMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.65,
    roughness: 0.3,
    transparent: true,
    opacity: 0.72,
  });
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xbef264 });
  for (const bp of stage.boostPads) {
    const bpGroup = new THREE.Group();
    const r3 = bp.radius * WORLD_SCALE;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r3, r3 * 1.05, 0.08, 24), padBaseMat);
    disc.position.y = 0.04;
    bpGroup.add(disc);

    const angle = Math.atan2(bp.dirY, bp.dirX);
    for (const ox of [-0.45, 0.45]) {
      const chev = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 3), arrowMat);
      chev.rotation.z = -Math.PI / 2;
      chev.scale.set(0.35, 1, 1);
      chev.position.set(ox, 0.12, 0);
      bpGroup.add(chev);
    }
    bpGroup.position.set(arenaToWorldX(bp.x), 0, arenaToWorldZ(bp.y));
    bpGroup.rotation.y = -angle;
    group.add(bpGroup);
  }

  // Environment-Specific Scenery
  if (env.id === 'country_farm') {
    addCountryFarmScenery(group);
    addSidelineMeshFences(group, 0x16a34a);
    addPalmTree(group, 22, 28, 1.2, 0.15);
    addWoodenCrate(group, 12, 26.8, 2.0);
  } else if (env.id === 'ice_rink') {
    addWinterSnowScenery(group);
  } else if (env.id !== 'beach_sand') {
    // Low sideline fence / Perimeter LED Boards on BOTH sidelines (-Z & +Z)
    if (env.id === 'classic_turf') {
      addSidelineMeshFences(group, 0x22c55e);
    }

    const boardMat = new THREE.MeshStandardMaterial({
      color: env.id === 'classic_turf' ? 0x263222 : 0x3b281c,
      roughness: 0.52,
      metalness: 0.18,
    });
    const ledMat = new THREE.MeshStandardMaterial({
      color: env.wallStroke,
      emissive: new THREE.Color(env.wallStroke),
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });

    for (const zSide of [-25.4, 25.4]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(82, 1.3, 0.6), boardMat);
      board.position.set(0, 0.65, zSide);
      group.add(board);
      const led = new THREE.Mesh(new THREE.BoxGeometry(81.6, 0.55, 0.65), ledMat);
      led.position.set(0, 0.75, zSide > 0 ? zSide - 0.02 : zSide + 0.02);
      group.add(led);
    }

    const westBoard = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.3, 50.8), boardMat);
    westBoard.position.set(-41.2, 0.65, 0);
    group.add(westBoard);

    // Warm Sunlit Stadium Grandstands (terracotta sand / warm timber stone instead of cold gray)
    const standMat = new THREE.MeshStandardMaterial({
      color: env.id === 'classic_turf' ? 0x9c7b56 : 0x5c3d28,
      roughness: 0.82,
    });
    for (const sSign of [-1, 1]) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(92, 6.5, 11), standMat);
      stand.position.set(0, 3.25, sSign * 33.5);
      group.add(stand);

      const tier2 = new THREE.Mesh(new THREE.BoxGeometry(92, 5.5, 8), standMat);
      tier2.position.set(0, 6.5, sSign * 38.5);
      group.add(tier2);
    }

    // Instanced Crowd / Seats on North & South Grandstands
    const crowdCount = isSoftwareGl ? 140 : 220;
    const seatGeo = new THREE.BoxGeometry(0.95, 1.15, 0.95);
    const seatMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.68 });
    const crowdMesh = new THREE.InstancedMesh(seatGeo, seatMat, crowdCount);
    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color(stage.chapter.jerseyPrimary),
      new THREE.Color(stage.chapter.jerseySecondary),
      new THREE.Color(0xfde047),
      new THREE.Color(0xfb923c),
      new THREE.Color(0xfffbeb),
    ];

    for (let i = 0; i < crowdCount; i++) {
      const row = i % 4;
      const col = Math.floor(i / 4);
      const colsTotal = Math.ceil(crowdCount / 4);
      const xPos = -42 + (col / Math.max(1, colsTotal - 1)) * 84;
      const yPos = 4.2 + row * 1.45;
      const sSign = i % 2 === 0 ? -1 : 1;
      const zPos = sSign * (30.2 + row * 2.4);
      const jitter = ((i * 37) % 10) * 0.025;
      dummy.position.set(xPos, yPos + jitter, zPos);
      dummy.scale.set(0.88 + (i % 3) * 0.1, 0.9 + (i % 4) * 0.08, 0.9);
      dummy.updateMatrix();
      crowdMesh.setMatrixAt(i, dummy.matrix);
      crowdMesh.setColorAt(i, palette[i % palette.length]);
    }
    crowdMesh.instanceMatrix.needsUpdate = true;
    if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
    crowdMesh.computeBoundingSphere();
    group.add(crowdMesh);

    // 4 Floodlight Towers in the Stadium Corners (warm champagne bronze)
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0xa18462,
      metalness: 0.55,
      roughness: 0.4,
    });
    const lampMat = new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
    });
    const corners: [number, number][] = [
      [-46, -32],
      [46, -32],
      [-46, 30],
      [46, 30],
    ];
    for (const [cx, cz] of corners) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 22, 10), poleMat);
      pole.position.set(cx, 11, cz);
      group.add(pole);

      const bank = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 0.9), lampMat);
      bank.position.set(cx, 21.5, cz);
      bank.lookAt(0, 0, 0);
      group.add(bank);
    }
  }

  return group;
}

export function createCalloutSprite(text: string, colorHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '900 46px "Cairo", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 11;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.95)';
  ctx.strokeText(text, 256, 64);
  ctx.fillStyle = colorHex;
  ctx.fillText(text, 256, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(9.5, 2.35, 1);
  sprite.renderOrder = 20;
  return sprite;
}
