import {
  getBallStyleById,
  getCharacterById,
  PREVIOUS_CHARACTER_IDS,
  VIP_BALL_IDS,
} from './characters';
import { DAILY_GIFT_SCHEDULE, getDailyGiftStatus, getLocalDateKey } from './dailyGifts';
import {
  BallStyleId,
  CharacterId,
  LanguageCode,
  SaveData,
  SoundMode,
  StageClearSummary,
} from './types';

const STORAGE_KEY = 'hadaf_al_murawagha_200_v4';

const DEFAULT_SAVE: SaveData = {
  highestUnlocked: 1,
  currentStage: 1,
  records: {},
  totalGoals: 0,
  totalDribbles: 0,
  totalTackles: 0,
  totalDistanceMeters: 0,
  totalScore: 0,
  coins: 0,
  vipSubscribed: false,
  unlockedCharacters: ['kareem'],
  unlockedBalls: ['classic'],
  soundMode: 'loud',
  language: 'ar',
  practiceUnlockAll: false,
  selectedCharacter: 'kareem',
  selectedBallStyle: 'classic',
  ballAdProgress: {},
  dailyGifts: {
    claimedDays: 0,
    lastClaimDate: null,
  },
  dailyChallengeCompletedDate: null,
};

export function loadSaveData(): SaveData {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem('hadaf_al_murawagha_200_v3') ??
      localStorage.getItem('hadaf_al_murawagha_200_v2') ??
      localStorage.getItem('hadaf_al_murawagha_200_v1');
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData> & { muted?: boolean };
    const soundMode: SoundMode =
      parsed.soundMode ?? (parsed.muted ? 'muted' : 'loud');
    const language: LanguageCode = parsed.language ?? 'ar';
    const vipSubscribed = Boolean(parsed.vipSubscribed);

    const unlockedChars = Array.from(
      new Set<CharacterId>([
        'kareem',
        ...(parsed.unlockedCharacters ?? []),
        ...(vipSubscribed ? [...PREVIOUS_CHARACTER_IDS, 'vip_titan' as CharacterId] : []),
      ])
    );
    const unlockedBalls = Array.from(
      new Set<BallStyleId>([
        'classic',
        ...(parsed.unlockedBalls ?? []),
        ...(vipSubscribed ? VIP_BALL_IDS : []),
      ])
    );

    const selectedChar: CharacterId =
      parsed.selectedCharacter && unlockedChars.includes(parsed.selectedCharacter)
        ? parsed.selectedCharacter
        : 'kareem';
    const selectedBall: BallStyleId =
      parsed.selectedBallStyle && unlockedBalls.includes(parsed.selectedBallStyle)
        ? parsed.selectedBallStyle
        : 'classic';

    return {
      highestUnlocked: clampStage(parsed.highestUnlocked ?? 1),
      currentStage: clampStage(parsed.currentStage ?? 1),
      records: parsed.records ?? {},
      totalGoals: parsed.totalGoals ?? 0,
      totalDribbles: parsed.totalDribbles ?? 0,
      totalTackles: parsed.totalTackles ?? 0,
      totalDistanceMeters: parsed.totalDistanceMeters ?? 0,
      totalScore: parsed.totalScore ?? 0,
      coins: parsed.coins ?? 0,
      vipSubscribed,
      unlockedCharacters: unlockedChars,
      unlockedBalls: unlockedBalls,
      soundMode,
      language,
      practiceUnlockAll: Boolean(parsed.practiceUnlockAll),
      selectedCharacter: selectedChar,
      selectedBallStyle: selectedBall,
      ballAdProgress: parsed.ballAdProgress ?? {},
      dailyGifts: {
        claimedDays: Math.max(
          0,
          Math.min(7, Math.floor(parsed.dailyGifts?.claimedDays ?? 0))
        ),
        lastClaimDate:
          typeof parsed.dailyGifts?.lastClaimDate === 'string'
            ? parsed.dailyGifts.lastClaimDate
            : null,
      },
      dailyChallengeCompletedDate:
        typeof parsed.dailyChallengeCompletedDate === 'string'
          ? parsed.dailyChallengeCompletedDate
          : null,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clampStage(n: number): number {
  return Math.max(1, Math.min(200, Math.floor(n)));
}

export function recordStageCompletion(
  prev: SaveData,
  summary: StageClearSummary
): SaveData {
  if (summary.isDailyChallenge) {
    const next: SaveData = {
      ...prev,
      totalGoals: prev.totalGoals + 1,
      totalDribbles: prev.totalDribbles + summary.dribbles,
      totalDistanceMeters: prev.totalDistanceMeters + Math.round(summary.distanceMeters),
      totalScore: prev.totalScore + summary.totalStageScore,
      coins: prev.coins + summary.coinsEarned,
      dailyChallengeCompletedDate: getLocalDateKey(),
    };
    saveSaveData(next);
    return next;
  }

  if (summary.isBonusCoinStage) {
    const next: SaveData = {
      ...prev,
      totalGoals: prev.totalGoals + 1,
      totalDistanceMeters: prev.totalDistanceMeters + Math.round(summary.distanceMeters),
      totalScore: prev.totalScore + summary.totalStageScore,
      coins: prev.coins + summary.coinsEarned,
    };
    saveSaveData(next);
    return next;
  }

  const existing = prev.records[summary.stageNumber];
  const bestStars = existing
    ? (Math.max(existing.stars, summary.stars) as 1 | 2 | 3)
    : summary.stars;
  const bestTime = existing
    ? Math.min(existing.bestTimeSec, summary.elapsedSec)
    : summary.elapsedSec;
  const bestScore = existing
    ? Math.max(existing.bestScore ?? 0, summary.totalStageScore)
    : summary.totalStageScore;
  const challengeDone = Boolean(existing?.challengeDone || summary.challengeCompleted);

  const nextUnlocked = Math.min(
    200,
    Math.max(prev.highestUnlocked, summary.stageNumber + 1)
  );

  const next: SaveData = {
    ...prev,
    highestUnlocked: nextUnlocked,
    currentStage: Math.min(200, summary.stageNumber + 1),
    totalGoals: prev.totalGoals + 1,
    totalDribbles: prev.totalDribbles + summary.dribbles,
    totalDistanceMeters: prev.totalDistanceMeters + Math.round(summary.distanceMeters),
    totalScore: prev.totalScore + summary.totalStageScore,
    coins: prev.coins + summary.coinsEarned,
    records: {
      ...prev.records,
      [summary.stageNumber]: {
        stars: bestStars,
        bestTimeSec: Number(bestTime.toFixed(2)),
        bestScore,
        challengeDone,
      },
    },
  };
  saveSaveData(next);
  return next;
}

export function recordTackleAttempt(
  prev: SaveData,
  distanceMeters: number,
  dribbles: number
): SaveData {
  const next: SaveData = {
    ...prev,
    totalDribbles: prev.totalDribbles + dribbles,
    totalTackles: prev.totalTackles + 1,
    totalDistanceMeters: prev.totalDistanceMeters + Math.round(distanceMeters),
  };
  saveSaveData(next);
  return next;
}

export function purchaseCharacter(
  prev: SaveData,
  id: CharacterId,
  priceCoins: number,
  vipOnly?: boolean
): SaveData | null {
  if (vipOnly && !prev.vipSubscribed) return null;
  if (prev.unlockedCharacters.includes(id)) {
    const next = { ...prev, selectedCharacter: id };
    saveSaveData(next);
    return next;
  }
  if (prev.coins < priceCoins) return null;
  const next: SaveData = {
    ...prev,
    coins: prev.coins - priceCoins,
    unlockedCharacters: [...prev.unlockedCharacters, id],
    selectedCharacter: id,
  };
  saveSaveData(next);
  return next;
}

export function purchaseBall(
  prev: SaveData,
  id: BallStyleId,
  priceCoins: number,
  vipOnly?: boolean
): SaveData | null {
  if (vipOnly && !prev.vipSubscribed) return null;
  if (prev.unlockedBalls.includes(id)) {
    const next = { ...prev, selectedBallStyle: id };
    saveSaveData(next);
    return next;
  }
  if (prev.coins < priceCoins) return null;
  const next: SaveData = {
    ...prev,
    coins: prev.coins - priceCoins,
    unlockedBalls: [...prev.unlockedBalls, id],
    selectedBallStyle: id,
  };
  saveSaveData(next);
  return next;
}

export function recordBallAdWatch(prev: SaveData, id: BallStyleId): SaveData {
  const style = getBallStyleById(id);
  const req = style.adRequired ?? 3;
  if (prev.unlockedBalls.includes(id)) {
    const next = { ...prev, selectedBallStyle: id };
    saveSaveData(next);
    return next;
  }

  const nextCount = prev.vipSubscribed
    ? req
    : Math.min(req, (prev.ballAdProgress?.[id] ?? 0) + 1);
  const unlocked = nextCount >= req;

  const next: SaveData = {
    ...prev,
    ballAdProgress: {
      ...(prev.ballAdProgress ?? {}),
      [id]: nextCount,
    },
    unlockedBalls: unlocked ? [...prev.unlockedBalls, id] : prev.unlockedBalls,
    selectedBallStyle: unlocked ? id : prev.selectedBallStyle,
  };
  saveSaveData(next);
  return next;
}

export function activateVipSubscription(prev: SaveData): SaveData {
  const unlockedCharacters = Array.from(
    new Set<CharacterId>([
      ...prev.unlockedCharacters,
      ...PREVIOUS_CHARACTER_IDS,
      'vip_titan',
    ])
  );
  const unlockedBalls = Array.from(
    new Set<BallStyleId>([...prev.unlockedBalls, ...VIP_BALL_IDS])
  );

  const next: SaveData = {
    ...prev,
    vipSubscribed: true,
    unlockedCharacters,
    unlockedBalls,
    selectedCharacter: 'vip_titan',
    selectedBallStyle: 'vip_diamond',
    coins: prev.coins + (prev.vipSubscribed ? 0 : 100),
  };
  saveSaveData(next);
  return next;
}

export function cancelVipSubscription(prev: SaveData): SaveData {
  const next: SaveData = {
    ...prev,
    vipSubscribed: false,
    selectedCharacter:
      prev.selectedCharacter === 'vip_titan' ? 'kareem' : prev.selectedCharacter,
    selectedBallStyle: VIP_BALL_IDS.includes(prev.selectedBallStyle)
      ? 'classic'
      : prev.selectedBallStyle,
  };
  saveSaveData(next);
  return next;
}

export function getTotalStars(data: SaveData): number {
  return Object.values(data.records).reduce((sum, rec) => sum + rec.stars, 0);
}

export interface DailyGiftClaimResult {
  saveData: SaveData;
  day: number;
  coinsAwarded: number;
  unlockedBall?: BallStyleId;
  unlockedCharacter?: CharacterId;
}

export function claimDailyGift(
  prev: SaveData,
  now: Date = new Date()
): DailyGiftClaimResult | null {
  const status = getDailyGiftStatus(prev.dailyGifts, now);
  if (!status.canClaim) return null;

  const reward = DAILY_GIFT_SCHEDULE[status.effectiveClaimedDays];
  if (!reward) return null;

  let coinsAwarded = reward.coins;
  let unlockedBall: BallStyleId | undefined;
  let unlockedCharacter: CharacterId | undefined;
  const nextUnlockedBalls = [...prev.unlockedBalls];
  const nextUnlockedCharacters = [...prev.unlockedCharacters];

  if (reward.ballId) {
    if (!nextUnlockedBalls.includes(reward.ballId)) {
      nextUnlockedBalls.push(reward.ballId);
      unlockedBall = reward.ballId;
    } else {
      coinsAwarded += getBallStyleById(reward.ballId).priceCoins;
    }
  }

  if (reward.characterId) {
    if (!nextUnlockedCharacters.includes(reward.characterId)) {
      nextUnlockedCharacters.push(reward.characterId);
      unlockedCharacter = reward.characterId;
    } else {
      coinsAwarded += getCharacterById(reward.characterId).priceCoins;
    }
  }

  const next: SaveData = {
    ...prev,
    coins: prev.coins + coinsAwarded,
    unlockedBalls: nextUnlockedBalls,
    unlockedCharacters: nextUnlockedCharacters,
    dailyGifts: {
      claimedDays: status.effectiveClaimedDays + 1,
      lastClaimDate: status.todayKey,
    },
  };
  saveSaveData(next);

  return {
    saveData: next,
    day: reward.day,
    coinsAwarded,
    unlockedBall,
    unlockedCharacter,
  };
}
