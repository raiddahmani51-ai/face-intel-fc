import { Check, Coins, Crown, Lock, Sparkles, Tv, X } from 'lucide-react';
import { BALL_STYLES, CHARACTERS } from '../game/characters';
import { getStrings } from '../game/i18n';
import { BallStyleId, CharacterId, LanguageCode } from '../game/types';

interface CharacterModalProps {
  language: LanguageCode;
  coins: number;
  vipSubscribed: boolean;
  selectedCharacter: CharacterId;
  selectedBallStyle: BallStyleId;
  unlockedCharacters: CharacterId[];
  unlockedBalls: BallStyleId[];
  ballAdProgress: Partial<Record<BallStyleId, number>>;
  onBuyOrSelectCharacter: (id: CharacterId, priceCoins: number, vipOnly?: boolean) => void;
  onBuyOrSelectBall: (id: BallStyleId, priceCoins: number, vipOnly?: boolean) => void;
  onWatchAdForBall: (id: BallStyleId) => void;
  onOpenVip: () => void;
  onClose: () => void;
}

export function CharacterModal({
  language,
  coins,
  vipSubscribed,
  selectedCharacter,
  selectedBallStyle,
  unlockedCharacters,
  unlockedBalls,
  ballAdProgress,
  onBuyOrSelectCharacter,
  onBuyOrSelectBall,
  onWatchAdForBall,
  onOpenVip,
  onClose,
}: CharacterModalProps) {
  const t = getStrings(language);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.characterModalTitle}
    >
      <div className="w-full max-w-4xl max-h-[92dvh] bg-[#0b1811] border border-emerald-900/60 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header with Coin Balance */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-5 sm:py-4 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg sm:text-2xl text-white">
              {t.characterModalTitle}
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-400 mt-0.5">
              {t.characterModalSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-4 h-4 shrink-0" />
              <span>{t.coinsCount(coins)}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer transition-colors duration-150"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex-1 min-h-0 overflow-y-auto touch-pan-y space-y-6">
          {/* VIP Promotion Banner if not subscribed */}
          {!vipSubscribed && (
            <div className="rounded-xl border border-amber-400/45 bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-slate-900/90 p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Crown className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-amber-100 font-semibold leading-relaxed">
                  {t.vipBannerCta}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenVip}
                className="h-10 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 flex items-center gap-1.5"
              >
                <Crown className="w-4 h-4" />
                <span>{t.vipBtn}</span>
              </button>
            </div>
          )}

          {/* Characters Section */}
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-3">
              {t.chooseStriker}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CHARACTERS.map((char) => {
                const isVipLocked = Boolean(char.vipOnly && !vipSubscribed);
                const isOwned = !isVipLocked && unlockedCharacters.includes(char.id);
                const isSelected = char.id === selectedCharacter && isOwned;
                const canAfford = coins >= char.priceCoins;
                const copy = t.characters[char.id];

                const tierColor =
                  char.tier === 'vip'
                    ? 'text-amber-300'
                    : char.tier === 'super'
                    ? 'text-amber-300'
                    : char.tier === 'special'
                    ? 'text-sky-300'
                    : 'text-slate-400';

                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      if (isVipLocked) {
                        onOpenVip();
                      } else {
                        onBuyOrSelectCharacter(char.id, char.priceCoins, char.vipOnly);
                      }
                    }}
                    disabled={!isVipLocked && !isOwned && !canAfford}
                    className={`text-start rounded-xl border p-3.5 transition-colors duration-150 flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-400 cursor-pointer'
                        : isVipLocked
                        ? 'bg-amber-950/25 border-amber-400/45 hover:border-amber-300 hover:bg-amber-950/35 cursor-pointer'
                        : isOwned
                        ? 'bg-slate-900/75 border-white/15 hover:border-white/35 hover:bg-slate-900 cursor-pointer'
                        : canAfford
                        ? 'bg-slate-900/60 border-amber-400/35 hover:border-amber-300 hover:bg-slate-900 cursor-pointer'
                        : 'bg-slate-950/70 border-white/5 opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
                            <circle
                              cx="24"
                              cy="24"
                              r="22"
                              fill="#0f172a"
                              stroke={char.jerseySecondary}
                              strokeWidth={char.hasSuperpower ? '2.2' : '1.5'}
                            />
                            <path
                              d="M14 19 L19 14 H29 L34 19 L31 24 L29 22 V36 H19 V22 L17 24 Z"
                              fill={char.jerseyPrimary}
                              stroke={char.jerseySecondary}
                              strokeWidth="1.5"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <div>
                            <div className="font-bold text-sm text-white flex items-center gap-1.5">
                              <span>{copy.name}</span>
                              {char.hasSuperpower && <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                            </div>
                            <div className={`text-xs font-semibold ${tierColor}`}>
                              {t.tiers[char.tier]}
                            </div>
                          </div>
                        </div>

                        {isSelected ? (
                          <span className="w-6 h-6 rounded-md bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </span>
                        ) : isVipLocked ? (
                          <Crown className="w-4 h-4 text-amber-300 shrink-0" />
                        ) : !isOwned ? (
                          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                        ) : null}
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {copy.trait}
                      </p>

                      <div className="space-y-1 pt-1 border-t border-white/10">
                        <StatBar label={t.statSpeed} value={char.stats.speed} color="#38bdf8" />
                        <StatBar label={t.statDribbling} value={char.stats.dribbling} color="#34d399" />
                        <StatBar label={t.statShooting} value={char.stats.shooting} color="#fb7185" />
                      </div>
                    </div>

                    {/* Footer status / price */}
                    <div
                      className={`pt-2 border-t border-white/10 text-xs font-bold flex items-center justify-between tabular-nums ${
                        isSelected
                          ? 'text-emerald-400'
                          : isVipLocked
                          ? 'text-amber-300'
                          : isOwned
                          ? 'text-slate-300'
                          : canAfford
                          ? 'text-amber-300'
                          : 'text-rose-300/80'
                      }`}
                    >
                      {isSelected ? (
                        <span>{t.equippedLabel}</span>
                      ) : isVipLocked ? (
                        <span className="flex items-center gap-1.5">
                          <Crown className="w-3.5 h-3.5" />
                          <span>{t.vipLockedLabel}</span>
                        </span>
                      ) : isOwned ? (
                        <span>{t.ownedLabel}</span>
                      ) : canAfford ? (
                        <span className="flex items-center gap-1.5">
                          <Coins className="w-3.5 h-3.5" />
                          <span>{t.buyForCoins(char.priceCoins)}</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          <Coins className="w-3.5 h-3.5" />
                          <span>
                            {char.priceCoins} ({t.notEnoughCoins(char.priceCoins - coins)})
                          </span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Balls Section */}
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-3">
              {t.ballStyleTitle}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {BALL_STYLES.map((ball) => {
                const isVipLocked = Boolean(ball.vipOnly && !vipSubscribed);
                const isAdBall = Boolean(ball.adRequired && ball.adRequired > 0);
                const adsReq = ball.adRequired ?? 3;
                const adsDone = ballAdProgress?.[ball.id] ?? 0;
                const isOwned = !isVipLocked && unlockedBalls.includes(ball.id);
                const isSelected = ball.id === selectedBallStyle && isOwned;
                const canAfford = coins >= ball.priceCoins;
                const tierColor =
                  ball.tier === 'vip'
                    ? 'text-cyan-300'
                    : ball.tier === 'ad_reward'
                    ? 'text-fuchsia-300'
                    : ball.tier === 'super'
                    ? 'text-amber-300'
                    : ball.tier === 'special'
                    ? 'text-sky-300'
                    : 'text-slate-400';

                return (
                  <button
                    key={ball.id}
                    type="button"
                    onClick={() => {
                      if (isVipLocked) {
                        onOpenVip();
                      } else if (!isOwned && isAdBall) {
                        onWatchAdForBall(ball.id);
                      } else {
                        onBuyOrSelectBall(ball.id, ball.priceCoins, ball.vipOnly);
                      }
                    }}
                    disabled={!isVipLocked && !isOwned && !isAdBall && !canAfford}
                    className={`min-h-[84px] rounded-xl border p-3 flex flex-col justify-between gap-2 transition-colors duration-150 text-start ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-400 text-white cursor-pointer'
                        : isVipLocked
                        ? 'bg-amber-950/20 border-amber-400/40 text-amber-100 hover:border-amber-300 cursor-pointer'
                        : isOwned
                        ? 'bg-slate-900/75 border-white/15 text-slate-200 hover:border-white/35 cursor-pointer'
                        : isAdBall
                        ? 'bg-fuchsia-950/25 border-fuchsia-400/40 text-fuchsia-100 hover:border-fuchsia-300 cursor-pointer'
                        : canAfford
                        ? 'bg-slate-900/60 border-amber-400/35 text-slate-200 hover:border-amber-300 cursor-pointer'
                        : 'bg-slate-950/70 border-white/5 text-slate-500 opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 w-full min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="relative w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center">
                          {ball.isShiny && (
                            <span
                              className="absolute inset-0 rounded-full opacity-50 blur-[4px]"
                              style={{ backgroundColor: ball.trailColor }}
                              aria-hidden="true"
                            />
                          )}
                          <svg viewBox="0 0 36 36" className="relative w-8 h-8" aria-hidden="true">
                            <circle
                              cx="18"
                              cy="18"
                              r="15"
                              fill={ball.baseLight}
                              stroke={ball.isShiny ? ball.shineColor ?? '#ffffff' : ball.baseDark}
                              strokeWidth="2"
                            />
                            <polygon
                              points="18,11 24,15.5 22,22.5 14,22.5 12,15.5"
                              fill={ball.panelColor}
                            />
                            {ball.isShiny && (
                              <>
                                <path
                                  d="M10 11 A10 10 0 0 1 20 7"
                                  stroke="#ffffff"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  fill="none"
                                />
                                <polygon
                                  points="27,5 28.2,8 31,9 28.2,10 27,13 25.8,10 23,9 25.8,8"
                                  fill="#ffffff"
                                />
                              </>
                            )}
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-snug flex items-center gap-1 min-w-0">
                            <span className="truncate">{t.balls[ball.id]}</span>
                            {ball.isShiny && <Sparkles className="w-3 h-3 text-cyan-300 shrink-0" />}
                          </div>
                          <div className={`text-[11px] truncate ${tierColor}`}>
                            {t.tiers[ball.tier]}
                          </div>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {isVipLocked && <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                      {!isVipLocked && !isOwned && isAdBall && (
                        <Tv className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                      )}
                      {!isVipLocked && !isOwned && !isAdBall && (
                        <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                    </div>

                    {!isOwned && isAdBall && (
                      <div className="w-full flex items-center gap-1" aria-hidden="true">
                        {Array.from({ length: adsReq }).map((_, idx) => (
                          <span
                            key={idx}
                            className={`h-1 flex-1 rounded-full ${
                              idx < adsDone ? 'bg-fuchsia-400' : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    <div
                      className={`text-[11px] font-bold tabular-nums ${
                        isSelected
                          ? 'text-emerald-400'
                          : isVipLocked
                          ? 'text-amber-300'
                          : isOwned
                          ? 'text-slate-400'
                          : isAdBall
                          ? 'text-fuchsia-300'
                          : canAfford
                          ? 'text-amber-300'
                          : 'text-rose-300/80'
                      }`}
                    >
                      {isSelected
                        ? t.equippedLabel
                        : isVipLocked
                        ? t.vipLockedLabel
                        : isOwned
                        ? t.ownedLabel
                        : isAdBall
                        ? vipSubscribed
                          ? t.vipUnlockBallFreeBtn
                          : t.watchAdForBallBtn(adsDone, adsReq)
                        : t.buyForCoins(ball.priceCoins)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 flex justify-end bg-slate-950/50">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors duration-150"
          >
            {t.confirmSelection}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="w-16 text-slate-400 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-slate-800 rounded-sm overflow-hidden">
        <div
          className="h-full rounded-sm transition-all duration-200"
          style={{ width: `${value * 10}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-7 text-end font-mono-num text-slate-200">{value}/10</span>
    </div>
  );
}
