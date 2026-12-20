import { getEnvironmentForStage } from './environments';
import {
  BoostPad,
  BounceWall,
  ChallengeType,
  ChapterTheme,
  CoinPickup,
  DailyChallengeModifier,
  DefenderBlueprint,
  DefenderKind,
  SlowZone,
  StageChallenge,
  StageConfig,
  TargetMarker,
  Vec2,
} from './types';

export const ARENA_W = 1200;
export const ARENA_H = 720;
export const PITCH_PAD = 46;
export const BALL_RADIUS = 14;

export const CHAPTERS: ChapterTheme[] = [
  {
    index: 0,
    nameAr: 'حي البداية',
    subtitleAr: 'المراحل ١ – ٢٥ · أساسيات المراوغة',
    jerseyPrimary: '#dc2626',
    jerseySecondary: '#fef2f2',
  },
  {
    index: 1,
    nameAr: 'دوري الأكاديمية',
    subtitleAr: 'المراحل ٢٦ – ٥٠ · المطاردة والانزلاق',
    jerseyPrimary: '#ea580c',
    jerseySecondary: '#fff7ed',
  },
  {
    index: 2,
    nameAr: 'ملعب المدينة',
    subtitleAr: 'المراحل ٥١ – ٧٥ · دفاع الضغط المتوسط',
    jerseyPrimary: '#2563eb',
    jerseySecondary: '#eff6ff',
  },
  {
    index: 3,
    nameAr: 'كأس التحدي',
    subtitleAr: 'المراحل ٧٦ – ١٠٠ · خطوط دفاع متماسكة',
    jerseyPrimary: '#be123c',
    jerseySecondary: '#fff1f2',
  },
  {
    index: 4,
    nameAr: 'دوري المحترفين',
    subtitleAr: 'المراحل ١٠١ – ١٢٥ · قراءة التمريرات والمسارات',
    jerseyPrimary: '#7c3aed',
    jerseySecondary: '#f5f3ff',
  },
  {
    index: 5,
    nameAr: 'الكأس القارية',
    subtitleAr: 'المراحل ١٢٦ – ١٥٠ · الضغط العالي السريع',
    jerseyPrimary: '#b91c1c',
    jerseySecondary: '#fef2f2',
  },
  {
    index: 6,
    nameAr: 'دوري الأبطال',
    subtitleAr: 'المراحل ١٥١ – ١٧٥ · أضواء السهرة الحاسمة',
    jerseyPrimary: '#0f172a',
    jerseySecondary: '#38bdf8',
  },
  {
    index: 7,
    nameAr: 'نهائي العالم',
    subtitleAr: 'المراحل ١٧٦ – ٢٠٠ · قمة المهارة العالمية',
    jerseyPrimary: '#18181b',
    jerseySecondary: '#facc15',
  },
];

function createRng(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

export function getChapterForStage(stageNumber: number): ChapterTheme {
  const idx = clamp(Math.floor((stageNumber - 1) / 25), 0, CHAPTERS.length - 1);
  return CHAPTERS[idx];
}

function getStageTip(stage: number, envId: string): string | undefined {
  if (stage === 1) return 'حرّك الكرة نحو المرمى وراوغ المدافعين. اضغط (E) للتسديد المباشر!';
  if (stage === 3) return 'استخدم (Space) لتنفيذ مراوغة خاطفة وتجاوز المدافعين';
  if (stage === 6 && envId === 'rainy_storm') return 'الملعب الممطر: الكرة تنزلق لمسافة أطول — خطّط لتحركاتك مبكراً';
  if (stage === 11 && envId === 'beach_sand') return 'ملعب الشاطئ: الرمال تبطئ الكرة مع نسيم بحري جانبي';
  if (stage === 16 && envId === 'futsal_court') return 'صالة الفوتسال: جدران عالية الارتداد مثالية للتمريرات المرتدة!';
  if (stage === 21 && envId === 'ice_rink') return 'ساحة الجليد: انزلاق جليدي سريع — استخدم المراوغة الخاطفة لتغيير الاتجاه';
  if (stage === 26 && envId === 'night_floodlit') return 'سهرة الأبطال: عشب سريع الاستجابة تحت أضواء الكشافات';
  if (stage === 10) return 'ظهر حارس المرمى! خادعه أو سدد بالضغط على (E) في الزاوية الخالية';
  if (stage === 15) return 'المدافع ذو الحلقة الصفراء يطاردك عند الاقتراب من نطاقه';
  if (stage === 35) return 'انتبه للإنذار الأحمر! هذا المدافع ينزلق نحوك ثم يتعب لثانية';
  if (stage === 65) return 'المدافع البنفسجي يتوقع اتجاهك! غيّر مسارك فجأة لخداعه';
  if (stage === 200) return 'المرحلة الأخيرة 200: النهائي الكبير! أثبت مهاراتك العالمية';
  return undefined;
}

export function generateStageConfig(rawStage: number): StageConfig {
  const stage = clamp(Math.floor(rawStage), 1, 200);
  const rng = createRng(stage * 97 + 1337);
  const chapter = getChapterForStage(stage);
  const environment = getEnvironmentForStage(stage);
  const t = (stage - 1) / 199;

  const isMilestone =
    stage % 25 === 0 || stage === 10 || stage === 50 || stage === 100 || stage === 200;

  const goalWidth = Math.round(220 - t * 94 - (isMilestone ? 6 : 0));
  const goalX = ARENA_W - PITCH_PAD - 18;
  const goalY = ARENA_H / 2;
  const goalDepth = 44;

  const spawnY =
    stage <= 6
      ? ARENA_H / 2
      : Math.round(ARENA_H / 2 + (rng() - 0.5) * (120 + t * 180));
  const spawn: Vec2 = { x: PITCH_PAD + 64, y: clamp(spawnY, 130, ARENA_H - 130) };

  const defenders: DefenderBlueprint[] = [];
  const walls: BounceWall[] = [];
  const boostPads: BoostPad[] = [];
  const slowZones: SlowZone[] = [];
  const targets: TargetMarker[] = [];

  const placedPoints: Vec2[] = [];
  const isTooClose = (x: number, y: number, minGap: number) => {
    if (dist(x, y, spawn.x, spawn.y) < 165) return true;
    if (x > goalX - 110 && Math.abs(y - goalY) < goalWidth * 0.65) return true;
    return placedPoints.some((p) => dist(p.x, p.y, x, y) < minGap);
  };

  if (stage === 1) {
    defenders.push(
      {
        id: 'd-1',
        kind: 'cone',
        x: 420,
        y: 280,
        radius: 17,
        speed: 0,
        jerseyColor: '#f59e0b',
        accentColor: '#fef3c7',
      },
      {
        id: 'd-2',
        kind: 'cone',
        x: 420,
        y: 440,
        radius: 17,
        speed: 0,
        jerseyColor: '#f59e0b',
        accentColor: '#fef3c7',
      },
      {
        id: 'd-3',
        kind: 'patrol',
        x: 740,
        y: 360,
        radius: 19,
        speed: 92,
        waypoints: [
          { x: 740, y: 200 },
          { x: 740, y: 520 },
        ],
        phaseOffset: 0,
        jerseyColor: chapter.jerseyPrimary,
        accentColor: chapter.jerseySecondary,
      }
    );
  } else if (stage === 2) {
    defenders.push(
      {
        id: 'd-1',
        kind: 'patrol',
        x: 460,
        y: 260,
        radius: 19,
        speed: 102,
        waypoints: [
          { x: 460, y: 150 },
          { x: 460, y: 390 },
        ],
        phaseOffset: 0,
        jerseyColor: chapter.jerseyPrimary,
        accentColor: chapter.jerseySecondary,
      },
      {
        id: 'd-2',
        kind: 'patrol',
        x: 760,
        y: 460,
        radius: 19,
        speed: 110,
        waypoints: [
          { x: 760, y: 570 },
          { x: 760, y: 310 },
        ],
        phaseOffset: 0.4,
        jerseyColor: chapter.jerseyPrimary,
        accentColor: chapter.jerseySecondary,
      },
      {
        id: 'd-3',
        kind: 'cone',
        x: 610,
        y: 360,
        radius: 17,
        speed: 0,
        jerseyColor: '#f59e0b',
        accentColor: '#fef3c7',
      }
    );
  } else if (stage === 3) {
    defenders.push(
      {
        id: 'd-1',
        kind: 'blocker',
        x: 430,
        y: 360,
        radius: 20,
        speed: 0,
        jerseyColor: chapter.jerseyPrimary,
        accentColor: chapter.jerseySecondary,
      },
      {
        id: 'd-2',
        kind: 'patrol',
        x: 650,
        y: 240,
        radius: 19,
        speed: 116,
        waypoints: [
          { x: 650, y: 150 },
          { x: 650, y: 570 },
        ],
        phaseOffset: 0,
        jerseyColor: chapter.jerseyPrimary,
        accentColor: chapter.jerseySecondary,
      },
      {
        id: 'd-3',
        kind: 'patrol',
        x: 870,
        y: 480,
        radius: 19,
        speed: 116,
        waypoints: [
          { x: 870, y: 570 },
          { x: 870, y: 180 },
        ],
        phaseOffset: 0.5,
        jerseyColor: chapter.jerseyPrimary,
        accentColor: chapter.jerseySecondary,
      }
    );
  } else {
    // Goalkeeper(s) from Stage 10+
    if (stage >= 10) {
      const keeperSpeed = 95 + t * 170 + (isMilestone ? 16 : 0);
      const halfGuard = Math.max(goalWidth * 0.44, 48);
      defenders.push({
        id: 'gk-main',
        kind: 'keeper',
        x: goalX - 42,
        y: goalY,
        radius: 20,
        speed: keeperSpeed,
        guardMinY: goalY - halfGuard,
        guardMaxY: goalY + halfGuard,
        jerseyColor: '#eab308',
        accentColor: '#1e293b',
      });

      if (stage >= 135 && (stage % 15 === 0 || stage === 190 || stage === 200)) {
        defenders.push({
          id: 'gk-sweeper',
          kind: 'keeper',
          x: goalX - 105,
          y: goalY,
          radius: 19,
          speed: keeperSpeed * 0.82,
          guardMinY: goalY - goalWidth * 0.72,
          guardMaxY: goalY + goalWidth * 0.72,
          jerseyColor: '#f97316',
          accentColor: '#fff7ed',
        });
      }
    }

    // Environment-influenced Bounce Walls (futsal & ice spawn extra crisp rebound boards!)
    const envWallBonus =
      environment.id === 'futsal_court' || environment.id === 'ice_rink' ? 2 : 0;
    const baseWalls =
      stage < 8
        ? 0
        : stage < 40
        ? stage % 2 === 0
          ? 2
          : 1
        : clamp(Math.floor(2 + t * 3.5), 2, 5);
    const wallCount = clamp(baseWalls + (stage >= 8 ? envWallBonus : 0), 0, 7);

    for (let w = 0; w < wallCount; w++) {
      const xBand = 285 + ((w + 0.5) / wallCount) * 630 + (rng() - 0.5) * 60;
      const yPos = 130 + rng() * (ARENA_H - 260);
      if (isTooClose(xBand, yPos, 105)) continue;
      const isHorizontal = rng() < 0.35;
      walls.push({
        x: Math.round(xBand),
        y: Math.round(yPos),
        w: isHorizontal ? Math.round(90 + rng() * 50) : 18,
        h: isHorizontal ? 18 : Math.round(85 + rng() * 65),
        angle: rng() < 0.4 ? (rng() - 0.5) * 0.6 : 0,
      });
      placedPoints.push({ x: xBand, y: yPos });
    }

    // Boost Pads
    if (stage >= 16) {
      const boostCount = stage < 70 ? 1 : stage < 140 ? 2 : 3;
      for (let b = 0; b < boostCount; b++) {
        const bx = 260 + rng() * 660;
        const by = 110 + rng() * (ARENA_H - 220);
        if (isTooClose(bx, by, 95)) continue;
        boostPads.push({
          x: Math.round(bx),
          y: Math.round(by),
          radius: 26,
          dirX: 1,
          dirY: (rng() - 0.5) * 0.4,
        });
        placedPoints.push({ x: bx, y: by });
      }
    }

    // Slow Puddles / Sand Traps (more frequent in Rainy & Beach environments)
    const envSlowBonus =
      environment.id === 'rainy_storm' || environment.id === 'beach_sand' ? 2 : 0;
    const baseSlow =
      stage >= 45 ? (stage < 100 ? 1 : stage < 160 ? 2 : 3) : 0;
    const slowCount = stage >= 6 ? clamp(baseSlow + envSlowBonus, 0, 4) : 0;

    for (let s = 0; s < slowCount; s++) {
      const sx = 315 + rng() * 595;
      const sy = 125 + rng() * (ARENA_H - 250);
      if (isTooClose(sx, sy, 115)) continue;
      slowZones.push({
        x: Math.round(sx),
        y: Math.round(sy),
        rx: Math.round(56 + rng() * 26),
        ry: Math.round(40 + rng() * 24),
      });
      placedPoints.push({ x: sx, y: sy });
    }

    const fieldCount = clamp(
      Math.round(2.6 + Math.pow(t, 0.85) * 12.5 + (isMilestone ? 1 : 0)),
      3,
      16
    );

    const basePatrolSpeed = 100 + t * 140;
    const baseChaserSpeed = 108 + t * 125;
    const baseSliderSpeed = 260 + t * 165;
    const baseInterceptorSpeed = 115 + t * 125;

    for (let i = 0; i < fieldCount; i++) {
      const colRatio = (i + 0.35 + rng() * 0.45) / fieldCount;
      const x = clamp(245 + colRatio * (goalX - 165 - 245), 245, goalX - 155);
      const y = clamp(100 + rng() * (ARENA_H - 200), 95, ARENA_H - 95);

      if (isTooClose(x, y, 76)) continue;
      placedPoints.push({ x, y });

      const roll = rng();
      let kind: DefenderKind = 'patrol';
      if (stage >= 65 && roll < 0.22) {
        kind = 'interceptor';
      } else if (stage >= 35 && roll < 0.44) {
        kind = 'slider';
      } else if (stage >= 15 && roll < 0.68) {
        kind = 'chaser';
      } else if (stage < 30 && roll > 0.84) {
        kind = 'cone';
      } else if (roll > 0.88) {
        kind = 'blocker';
      } else {
        kind = 'patrol';
      }

      if (kind === 'cone') {
        defenders.push({
          id: `d-${i}`,
          kind: 'cone',
          x: Math.round(x),
          y: Math.round(y),
          radius: 17,
          speed: 0,
          jerseyColor: '#f59e0b',
          accentColor: '#fef3c7',
        });
      } else if (kind === 'blocker') {
        defenders.push({
          id: `d-${i}`,
          kind: 'blocker',
          x: Math.round(x),
          y: Math.round(y),
          radius: 20,
          speed: 0,
          jerseyColor: chapter.jerseyPrimary,
          accentColor: chapter.jerseySecondary,
        });
      } else if (kind === 'patrol') {
        const spanY = 110 + rng() * (170 + t * 90);
        const diagonalOffset = rng() < 0.35 ? (rng() - 0.5) * 120 : 0;
        const y1 = clamp(y - spanY * 0.5, 85, ARENA_H - 85);
        const y2 = clamp(y + spanY * 0.5, 85, ARENA_H - 85);
        const x1 = clamp(x - diagonalOffset * 0.5, 230, goalX - 140);
        const x2 = clamp(x + diagonalOffset * 0.5, 230, goalX - 140);
        defenders.push({
          id: `d-${i}`,
          kind: 'patrol',
          x: Math.round(x),
          y: Math.round(y),
          radius: 19,
          speed: basePatrolSpeed * (0.85 + rng() * 0.3),
          waypoints: [
            { x: Math.round(x1), y: Math.round(y1) },
            { x: Math.round(x2), y: Math.round(y2) },
          ],
          phaseOffset: rng(),
          jerseyColor: chapter.jerseyPrimary,
          accentColor: chapter.jerseySecondary,
        });
      } else if (kind === 'chaser') {
        defenders.push({
          id: `d-${i}`,
          kind: 'chaser',
          x: Math.round(x),
          y: Math.round(y),
          radius: 20,
          speed: baseChaserSpeed * (0.9 + rng() * 0.2),
          visionRadius: Math.round(175 + t * 95),
          leashRadius: Math.round(270 + t * 110),
          jerseyColor: '#d97706',
          accentColor: '#fef3c7',
        });
      } else if (kind === 'slider') {
        defenders.push({
          id: `d-${i}`,
          kind: 'slider',
          x: Math.round(x),
          y: Math.round(y),
          radius: 20,
          speed: baseSliderSpeed * (0.9 + rng() * 0.2),
          visionRadius: Math.round(185 + t * 75),
          jerseyColor: '#e11d48',
          accentColor: '#ffe4e6',
        });
      } else if (kind === 'interceptor') {
        defenders.push({
          id: `d-${i}`,
          kind: 'interceptor',
          x: Math.round(x),
          y: Math.round(y),
          radius: 20,
          speed: baseInterceptorSpeed * (0.9 + rng() * 0.2),
          visionRadius: Math.round(220 + t * 90),
          leashRadius: Math.round(310 + t * 90),
          jerseyColor: '#7c3aed',
          accentColor: '#ede9fe',
        });
      }
    }
  }

  const parTimeSec = Number((11.5 + t * 12 + (stage <= 5 ? 2 : 0)).toFixed(1));

  // --- Per-Stage Challenge & Optional Golden Targets ---
  const challengeCycle: ChallengeType[] = [
    'hit_targets',
    'time_limit',
    'min_dribbles',
    'power_shot',
  ];
  // Early stages introduce targets at stage 2, power shot at stage 4, etc.
  const challengeType: ChallengeType =
    stage === 1
      ? 'time_limit'
      : stage === 2
      ? 'hit_targets'
      : stage === 3
      ? 'min_dribbles'
      : challengeCycle[(stage - 1) % challengeCycle.length];

  let challenge: StageChallenge;

  if (challengeType === 'hit_targets') {
    const targetCount = stage < 30 ? 2 : stage < 120 ? 3 : 4;
    for (let k = 0; k < targetCount; k++) {
      const tx = Math.round(300 + ((k + 0.5) / targetCount) * 620 + (rng() - 0.5) * 70);
      const ty = Math.round(125 + rng() * (ARENA_H - 250));
      targets.push({
        id: `t-${k}`,
        x: clamp(tx, 250, goalX - 125),
        y: clamp(ty, 105, ARENA_H - 105),
        radius: 23,
        hit: false,
      });
    }
    challenge = {
      type: 'hit_targets',
      labelAr: `أصِب ${targets.length} أهداف ذهبية قبل التسجيل`,
      targetValue: targets.length,
      bonusPoints: 450 + Math.round(t * 300),
    };
  } else if (challengeType === 'time_limit') {
    const limit = Number(Math.max(4.8, parTimeSec * 0.8).toFixed(1));
    challenge = {
      type: 'time_limit',
      labelAr: `سجّل الهدف خلال ${limit.toFixed(1)} ثانية`,
      targetValue: limit,
      bonusPoints: 400 + Math.round(t * 300),
    };
  } else if (challengeType === 'min_dribbles') {
    const fieldDefCount = defenders.filter((d) => d.kind !== 'cone').length;
    const reqDribbles = clamp(Math.min(fieldDefCount, 2 + Math.floor(t * 3)), 1, 5);
    challenge = {
      type: 'min_dribbles',
      labelAr: `راوغ ${reqDribbles} مدافعين على الأقل`,
      targetValue: reqDribbles,
      bonusPoints: 450 + Math.round(t * 300),
    };
  } else {
    challenge = {
      type: 'power_shot',
      labelAr: `سجّل الهدف بتسديدة صاروخية (E)`,
      targetValue: 1,
      bonusPoints: 500 + Math.round(t * 300),
    };
  }

  return {
    stageNumber: stage,
    chapter,
    environment,
    difficultyRatio: t,
    parTimeSec,
    spawn,
    goalX,
    goalY,
    goalWidth,
    goalDepth,
    defenders,
    walls,
    boostPads,
    slowZones,
    targets,
    coins: [],
    challenge,
    tipAr: getStageTip(stage, environment.id),
  };
}

export function generateBonusCoinStageConfig(forStage: number): StageConfig {
  const stage = clamp(Math.floor(forStage), 10, 200);
  const chapter = getChapterForStage(stage);
  const environment = getEnvironmentForStage(stage);

  const goalX = ARENA_W - PITCH_PAD - 18;
  const goalY = ARENA_H / 2;
  const goalWidth = 240;
  const goalDepth = 44;
  const spawn: Vec2 = { x: PITCH_PAD + 64, y: ARENA_H / 2 };

  const boostPads: BoostPad[] = [
    { x: 340, y: ARENA_H / 2, radius: 26, dirX: 1, dirY: 0 },
    { x: 760, y: ARENA_H / 2, radius: 26, dirX: 1, dirY: 0 },
  ];

  const coins: CoinPickup[] = [];
  let idx = 0;

  // Sweeping S-curve ribbon + twin wing coin arcs (zero defenders, zero keeper!)
  const cols = 7;
  for (let c = 0; c < cols; c++) {
    const x = 225 + c * 122;
    const waveY = ARENA_H / 2 + Math.sin(c * 0.95) * 165;
    coins.push({
      id: `bc-${idx++}`,
      x: Math.round(x),
      y: Math.round(waveY),
      radius: 20,
      value: 5,
      collected: false,
    });
    // Mirror ribbon lane
    const mirrorY = ARENA_H / 2 - Math.sin(c * 0.95) * 165;
    if (Math.abs(mirrorY - waveY) > 45) {
      coins.push({
        id: `bc-${idx++}`,
        x: Math.round(x),
        y: Math.round(mirrorY),
        radius: 20,
        value: 5,
        collected: false,
      });
    }
    // Center bonus sprint line
    coins.push({
      id: `bc-${idx++}`,
      x: Math.round(x + 56),
      y: Math.round(ARENA_H / 2 + (c % 2 === 0 ? -48 : 48)),
      radius: 20,
      value: 5,
      collected: false,
    });
  }

  // Final penalty-box diamond of coins right before the open empty goal
  const boxCoords: [number, number][] = [
    [goalX - 145, goalY - 95],
    [goalX - 145, goalY],
    [goalX - 145, goalY + 95],
    [goalX - 90, goalY - 52],
    [goalX - 90, goalY + 52],
    [goalX - 42, goalY],
  ];
  for (const [cx, cy] of boxCoords) {
    coins.push({
      id: `bc-${idx++}`,
      x: Math.round(cx),
      y: Math.round(cy),
      radius: 20,
      value: 5,
      collected: false,
    });
  }

  return {
    stageNumber: stage,
    isBonusCoinStage: true,
    chapter,
    environment,
    difficultyRatio: 0,
    parTimeSec: 12.0,
    spawn,
    goalX,
    goalY,
    goalWidth,
    goalDepth,
    defenders: [],
    walls: [],
    boostPads,
    slowZones: [],
    targets: [],
    coins,
    challenge: {
      type: 'time_limit',
      labelAr: `مرحلة المكافأة: اجمع العملات وسجّل في المرمى الخالي`,
      targetValue: 14.0,
      bonusPoints: 600,
    },
    tipAr: 'مرحلة مكافأة خاصة بدون حارس أو مدافعين! اجمع أكبر عدد من العملات ثم سجّل الهدف.',
  };
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyChallengeStageNumber(dateKey: string): number {
  const rng = createRng(hashDateKey(dateKey) + 4242);
  return clamp(Math.floor(rng() * 200) + 1, 1, 200);
}

export function getDailyChallengeModifier(dateKey: string): DailyChallengeModifier {
  const rng = createRng(hashDateKey(dateKey) + 9191);
  const modifiers: DailyChallengeModifier[] = ['no_dash', 'strict_timer', 'pro_dribbles'];
  return modifiers[Math.floor(rng() * modifiers.length) % modifiers.length];
}

export function generateDailyChallengeStageConfig(dateKey: string): StageConfig {
  const stageNumber = getDailyChallengeStageNumber(dateKey);
  const modifier = getDailyChallengeModifier(dateKey);
  const base = generateStageConfig(stageNumber);
  const rng = createRng(hashDateKey(dateKey) + stageNumber * 31);

  const speedBoost =
    modifier === 'pro_dribbles' ? 1.26 : modifier === 'no_dash' ? 1.22 : 1.2;

  const defenders: DefenderBlueprint[] = base.defenders.map((d) => {
    if (d.kind === 'cone') return { ...d };
    if (d.kind === 'keeper') {
      return {
        ...d,
        speed: Math.round(d.speed * 1.18),
      };
    }
    return {
      ...d,
      speed: Math.round(d.speed * speedBoost),
      visionRadius: d.visionRadius ? Math.round(d.visionRadius * 1.18) : d.visionRadius,
      leashRadius: d.leashRadius ? Math.round(d.leashRadius * 1.18) : d.leashRadius,
    };
  });

  // Guarantee a sharp goalkeeper in Daily Challenge even if an early stage (1-9) was rolled
  if (!defenders.some((d) => d.kind === 'keeper')) {
    const halfGuard = Math.max(base.goalWidth * 0.44, 48);
    defenders.push({
      id: 'dc-gk',
      kind: 'keeper',
      x: base.goalX - 42,
      y: base.goalY,
      radius: 20,
      speed: 145,
      guardMinY: base.goalY - halfGuard,
      guardMaxY: base.goalY + halfGuard,
      jerseyColor: '#eab308',
      accentColor: '#1e293b',
    });
  }

  // Add 1-2 extra elite defenders for the Daily Challenge
  const extraCount = modifier === 'pro_dribbles' ? 2 : 1;
  for (let e = 0; e < extraCount; e++) {
    const ex = clamp(420 + rng() * (base.goalX - 180 - 420), 340, base.goalX - 150);
    const ey = clamp(120 + rng() * (ARENA_H - 240), 100, ARENA_H - 100);
    const tooClose =
      dist(ex, ey, base.spawn.x, base.spawn.y) < 175 ||
      defenders.some((d) => dist(d.x, d.y, ex, ey) < 75);
    if (!tooClose) {
      const useSlider = e === 0 && rng() < 0.45;
      if (useSlider) {
        defenders.push({
          id: `dc-extra-${e}`,
          kind: 'slider',
          x: Math.round(ex),
          y: Math.round(ey),
          radius: 20,
          speed: Math.round((310 + base.difficultyRatio * 145) * 1.12),
          visionRadius: 235,
          jerseyColor: '#e11d48',
          accentColor: '#ffe4e6',
        });
      } else {
        defenders.push({
          id: `dc-extra-${e}`,
          kind: 'interceptor',
          x: Math.round(ex),
          y: Math.round(ey),
          radius: 20,
          speed: Math.round((145 + base.difficultyRatio * 120) * 1.15),
          visionRadius: 265,
          leashRadius: 340,
          jerseyColor: '#7c3aed',
          accentColor: '#ede9fe',
        });
      }
    }
  }

  const parTimeSec = Number(Math.max(7.2, base.parTimeSec * 0.82).toFixed(1));
  const strictTimeLimitSec =
    modifier === 'strict_timer'
      ? Number(Math.max(7.5, parTimeSec * 0.96).toFixed(1))
      : undefined;

  let challenge: StageChallenge = base.challenge;
  if (modifier === 'strict_timer' && strictTimeLimitSec !== undefined) {
    challenge = {
      type: 'time_limit',
      labelAr: `سجّل الهدف خلال ${strictTimeLimitSec.toFixed(1)} ثانية`,
      targetValue: strictTimeLimitSec,
      bonusPoints: 900,
    };
  } else {
    const fieldDefCount = defenders.filter((d) => d.kind !== 'cone').length;
    const reqDribbles = clamp(Math.min(fieldDefCount, modifier === 'pro_dribbles' ? 3 : 2), 2, 5);
    challenge = {
      type: 'min_dribbles',
      labelAr: `راوغ ${reqDribbles} مدافعين على الأقل`,
      targetValue: reqDribbles,
      bonusPoints: 900,
    };
  }

  return {
    ...base,
    isDailyChallenge: true,
    dailyDateKey: dateKey,
    dailyModifier: modifier,
    strictTimeLimitSec,
    parTimeSec,
    defenders,
    challenge,
  };
}
