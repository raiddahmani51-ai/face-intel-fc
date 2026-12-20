import { BallStyleId, CharacterId, DailyGiftState } from './types';

export interface DailyGiftReward {
  day: number;
  coins: number;
  ballId?: BallStyleId;
  characterId?: CharacterId;
  isGrandPrize?: boolean;
}

export const DAILY_GIFT_SCHEDULE: DailyGiftReward[] = [
  { day: 1, coins: 25 },
  { day: 2, coins: 40 },
  { day: 3, coins: 25, ballId: 'champions' },
  { day: 4, coins: 60 },
  { day: 5, coins: 30, characterId: 'zaid' },
  { day: 6, coins: 100 },
  { day: 7, coins: 150, ballId: 'flame', isGrandPrize: true },
];

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface DailyGiftStatus {
  todayKey: string;
  claimedToday: boolean;
  effectiveClaimedDays: number;
  canClaim: boolean;
  nextDay: number;
}

export function getDailyGiftStatus(
  dailyGifts: DailyGiftState,
  now: Date = new Date()
): DailyGiftStatus {
  const todayKey = getLocalDateKey(now);
  const claimedToday = dailyGifts.lastClaimDate === todayKey;
  const rawClaimed = Math.max(0, Math.min(7, Math.floor(dailyGifts.claimedDays || 0)));
  const effectiveClaimedDays = !claimedToday && rawClaimed >= 7 ? 0 : rawClaimed;
  const canClaim = !claimedToday && effectiveClaimedDays < 7;
  const nextDay = canClaim ? effectiveClaimedDays + 1 : Math.min(7, effectiveClaimedDays);

  return {
    todayKey,
    claimedToday,
    effectiveClaimedDays,
    canClaim,
    nextDay,
  };
}
