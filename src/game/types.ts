export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'STAGE_CLEARED'
  | 'TACKLED'
  | 'CAMPAIGN_COMPLETE';

export type LanguageCode = 'ar' | 'en' | 'fr' | 'es' | 'de' | 'tr';
export type SoundMode = 'loud' | 'vibrate' | 'muted';
export type CameraMode = 'follow' | 'full_pitch';
export type RarityTier = 'starter' | 'normal' | 'special' | 'super' | 'vip' | 'ad_reward';

export type DefenderKind =
  | 'cone'
  | 'blocker'
  | 'patrol'
  | 'chaser'
  | 'slider'
  | 'interceptor'
  | 'keeper';

export type EnvironmentId =
  | 'classic_turf'
  | 'country_farm'
  | 'ice_rink'
  | 'rainy_storm'
  | 'beach_sand'
  | 'night_floodlit'
  | 'futsal_court';

export interface EnvironmentConfig {
  id: EnvironmentId;
  nameAr: string;
  effectDescAr: string;
  turfA: string;
  turfB: string;
  borderTurf: string;
  lineColor: string;
  ambientGlow: string;
  wallStroke: string;
  wallFill: string;
  accelMult: number;
  maxSpeedMult: number;
  frictionPow: number;
  turnGripMult: number;
  wallRestitution: number;
  windX: number;
  windY: number;
}

export type CharacterId =
  | 'kareem'
  | 'zaid'
  | 'fahd'
  | 'tariq'
  | 'saqr'
  | 'legend'
  | 'vip_titan';

export type BallStyleId =
  | 'classic'
  | 'street'
  | 'turf_pro'
  | 'champions'
  | 'ice'
  | 'flame'
  | 'nova'
  | 'vip_diamond'
  | 'vip_gold'
  | 'vip_emerald'
  | 'ad_neon_pulse'
  | 'ad_royal_ruby'
  | 'ad_cosmic_star';

export interface CharacterProfile {
  id: CharacterId;
  tier: RarityTier;
  priceCoins: number;
  vipOnly?: boolean;
  hasSuperpower?: boolean;
  nameAr: string;
  nicknameAr: string;
  traitAr: string;
  jerseyPrimary: string;
  jerseySecondary: string;
  hairColor: string;
  trailColor: string;
  stats: {
    speed: number;
    dribbling: number;
    shooting: number;
  };
  speedMult: number;
  accelMult: number;
  turnGripMult: number;
  dashCooldownMult: number;
  shotPowerMult: number;
  scoreMult: number;
}

export interface BallStyleProfile {
  id: BallStyleId;
  tier: RarityTier;
  priceCoins: number;
  vipOnly?: boolean;
  adRequired?: number;
  isShiny?: boolean;
  shineColor?: string;
  nameAr: string;
  baseLight: string;
  baseDark: string;
  panelColor: string;
  seamColor: string;
  trailColor: string;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface DefenderBlueprint {
  id: string;
  kind: DefenderKind;
  x: number;
  y: number;
  radius: number;
  speed: number;
  waypoints?: Vec2[];
  visionRadius?: number;
  leashRadius?: number;
  guardMinY?: number;
  guardMaxY?: number;
  phaseOffset?: number;
  jerseyColor: string;
  accentColor: string;
}

export interface BounceWall {
  x: number;
  y: number;
  w: number;
  h: number;
  angle?: number;
}

export interface BoostPad {
  x: number;
  y: number;
  radius: number;
  dirX: number;
  dirY: number;
}

export interface SlowZone {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface TargetMarker {
  id: string;
  x: number;
  y: number;
  radius: number;
  hit: boolean;
}

export interface CoinPickup {
  id: string;
  x: number;
  y: number;
  radius: number;
  value: number;
  collected: boolean;
}

export type ChallengeType =
  | 'time_limit'
  | 'min_dribbles'
  | 'hit_targets'
  | 'power_shot';

export type DailyChallengeModifier =
  | 'no_dash'
  | 'strict_timer'
  | 'pro_dribbles';

export interface StageChallenge {
  type: ChallengeType;
  labelAr: string;
  targetValue: number;
  bonusPoints: number;
}

export interface ChapterTheme {
  index: number;
  nameAr: string;
  subtitleAr: string;
  jerseyPrimary: string;
  jerseySecondary: string;
}

export interface StageConfig {
  stageNumber: number;
  isBonusCoinStage?: boolean;
  isDailyChallenge?: boolean;
  dailyDateKey?: string;
  dailyModifier?: DailyChallengeModifier;
  strictTimeLimitSec?: number;
  chapter: ChapterTheme;
  environment: EnvironmentConfig;
  difficultyRatio: number;
  parTimeSec: number;
  spawn: Vec2;
  goalX: number;
  goalY: number;
  goalWidth: number;
  goalDepth: number;
  defenders: DefenderBlueprint[];
  walls: BounceWall[];
  boostPads: BoostPad[];
  slowZones: SlowZone[];
  targets: TargetMarker[];
  coins: CoinPickup[];
  challenge: StageChallenge;
  tipAr?: string;
}

export interface HudSnapshot {
  stageNumber: number;
  isBonusCoinStage?: boolean;
  isDailyChallenge?: boolean;
  dailyModifier?: DailyChallengeModifier;
  strictTimeLimitSec?: number;
  bonusCoinsCount?: number;
  chapterName: string;
  environmentId: EnvironmentId;
  environmentName: string;
  elapsedSec: number;
  parTimeSec: number;
  dribbles: number;
  dribbleCoins: number;
  score: number;
  combo: number;
  dashReadyRatio: number;
  shotReadyRatio: number;
  defenderCount: number;
  challengeType: ChallengeType;
  challengeTargetValue: number;
  challengeLabel: string;
  challengeProgress: string;
  challengeCompleted: boolean;
}

export interface StageClearSummary {
  stageNumber: number;
  isBonusCoinStage?: boolean;
  isDailyChallenge?: boolean;
  dailyModifier?: DailyChallengeModifier;
  coinMultiplier?: number;
  elapsedSec: number;
  parTimeSec: number;
  dribbles: number;
  stars: 1 | 2 | 3;
  baseGoalPoints: number;
  dribblePoints: number;
  targetPoints: number;
  shotBonusPoints: number;
  challengeBonusPoints: number;
  totalStageScore: number;
  matchCoins: number;
  dribbleCoins: number;
  collectedStageCoins?: number;
  coinsEarned: number;
  challengeType: ChallengeType;
  challengeTargetValue: number;
  challengeLabel: string;
  challengeCompleted: boolean;
  distanceMeters: number;
  isNewBest: boolean;
}

export interface StageRecord {
  stars: 1 | 2 | 3;
  bestTimeSec: number;
  bestScore: number;
  challengeDone: boolean;
}

export interface DailyGiftState {
  claimedDays: number;
  lastClaimDate: string | null;
}

export interface SaveData {
  highestUnlocked: number;
  currentStage: number;
  records: Record<number, StageRecord>;
  totalGoals: number;
  totalDribbles: number;
  totalTackles: number;
  totalDistanceMeters: number;
  totalScore: number;
  coins: number;
  vipSubscribed: boolean;
  unlockedCharacters: CharacterId[];
  unlockedBalls: BallStyleId[];
  soundMode: SoundMode;
  language: LanguageCode;
  practiceUnlockAll: boolean;
  selectedCharacter: CharacterId;
  selectedBallStyle: BallStyleId;
  ballAdProgress: Partial<Record<BallStyleId, number>>;
  dailyGifts: DailyGiftState;
  dailyChallengeCompletedDate?: string | null;
}
