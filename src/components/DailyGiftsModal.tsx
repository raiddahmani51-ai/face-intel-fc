import { Check, Coins, Gift, Lock, Trophy, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DAILY_GIFT_SCHEDULE, getDailyGiftStatus } from '../game/dailyGifts';
import { getStrings } from '../game/i18n';
import { DailyGiftClaimResult } from '../game/storage';
import { DailyGiftState, LanguageCode } from '../game/types';

interface DailyGiftsModalProps {
  language: LanguageCode;
  dailyGifts: DailyGiftState;
  coins: number;
  onClaimGift: () => DailyGiftClaimResult | null;
  onClose: () => void;
}

export function DailyGiftsModal({
  language,
  dailyGifts,
  coins,
  onClaimGift,
  onClose,
}: DailyGiftsModalProps) {
  const t = getStrings(language);
  const [claimBanner, setClaimBanner] = useState<string | null>(null);
  const status = getDailyGiftStatus(dailyGifts);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleClaim = () => {
    const result = onClaimGift();
    if (!result) return;

    let bonusItem: string | undefined;
    if (result.unlockedBall) {
      bonusItem = t.balls[result.unlockedBall];
    } else if (result.unlockedCharacter) {
      bonusItem = t.characters[result.unlockedCharacter].name;
    }
    setClaimBanner(t.dailyGiftClaimedBanner(result.coinsAwarded, bonusItem));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.dailyGiftsTitle}
    >
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#0d1612] border border-emerald-500/35 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">
                {t.dailyGiftsTitle}
              </h2>
              <p className="text-[11px] sm:text-sm text-slate-300 mt-0.5">
                {t.dailyGiftsSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-1 text-xs sm:text-sm font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
              <span>{t.coinsCount(coins)}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer transition-colors duration-150 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 7-Day Schedule Grid */}
        <div className="p-4 sm:p-5 space-y-4 flex-1 min-h-0 overflow-y-auto touch-pan-y">
          {claimBanner && (
            <div className="rounded-lg bg-emerald-500/15 border border-emerald-400/50 px-4 py-3 text-sm font-bold text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-300 shrink-0 stroke-[3]" />
              <span>{claimBanner}</span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DAILY_GIFT_SCHEDULE.map((reward) => {
              const isClaimed = reward.day <= status.effectiveClaimedDays;
              const isReadyToday = status.canClaim && reward.day === status.nextDay;
              const isGrand = Boolean(reward.isGrandPrize);

              const itemLabel = reward.ballId
                ? t.balls[reward.ballId]
                : reward.characterId
                ? t.characters[reward.characterId].name
                : null;

              const StateIcon = isClaimed ? Check : isReadyToday ? Gift : Lock;
              const stateText = isClaimed
                ? t.dailyGiftClaimedLabel
                : isReadyToday
                ? t.dailyGiftNextLabel
                : t.dailyGiftLockedLabel;

              return (
                <div
                  key={reward.day}
                  className={`rounded-lg border p-3.5 flex flex-col justify-between gap-2.5 transition-colors duration-150 ${
                    isGrand ? 'col-span-2 sm:col-span-3' : ''
                  } ${
                    isClaimed
                      ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-100'
                      : isReadyToday
                      ? 'bg-amber-400/12 border-amber-400 text-white'
                      : 'bg-slate-950/60 border-white/10 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold tabular-nums">
                      <span>{t.dailyGiftDayLabel(reward.day)}</span>
                      {isGrand && (
                        <>
                          <span aria-hidden="true" className="text-amber-400/60">·</span>
                          <span className="text-amber-300 flex items-center gap-1">
                            <Trophy className="w-3.5 h-3.5" />
                            <span>{t.dailyGiftGrandLabel}</span>
                          </span>
                        </>
                      )}
                    </div>

                    <div
                      className={`flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                        isClaimed
                          ? 'text-emerald-300'
                          : isReadyToday
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }`}
                    >
                      <StateIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{stateText}</span>
                    </div>
                  </div>

                  <div
                    className={`flex ${
                      isGrand ? 'flex-wrap flex-row items-center justify-between gap-2 sm:gap-4' : 'flex-col gap-1'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-base sm:text-lg text-amber-300 tabular-nums">
                      <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>+{t.coinsCount(reward.coins)}</span>
                    </div>

                    {itemLabel && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-200">
                        {reward.characterId ? (
                          <User className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        ) : (
                          <Gift className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        )}
                        <span className="truncate">{itemLabel}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 border-t border-white/10 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          {status.canClaim ? (
            <>
              <p className="text-xs sm:text-sm text-slate-300 tabular-nums">
                {t.dailyGiftDayLabel(status.nextDay)} · {status.effectiveClaimedDays} / 7
              </p>
              <button
                type="button"
                onClick={handleClaim}
                className="h-12 w-full sm:w-auto px-6 rounded-lg bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(251,191,36,0.28)] cursor-pointer transition-all duration-150 whitespace-nowrap shrink-0"
              >
                <Gift className="w-5 h-5" />
                <span className="tabular-nums">{t.dailyGiftClaimBtn(status.nextDay)}</span>
              </button>
            </>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-emerald-200 font-medium">
                {t.dailyGiftComeBackTomorrow}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="h-11 w-full sm:w-auto px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {t.doneBtn}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
