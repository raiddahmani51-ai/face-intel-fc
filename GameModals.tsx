import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Home,
  Map,
  Play,
  RotateCcw,
  Settings,
  Star,
  Trophy,
  Tv,
  User,
} from 'lucide-react';
import { useEffect } from 'react';
import { formatChallengeLabel, getStrings, isRtlLanguage } from '../game/i18n';
import { GameScreen, LanguageCode, StageClearSummary } from '../game/types';

interface GameModalsProps {
  screen: GameScreen;
  language: LanguageCode;
  stageNumber: number;
  isDailyChallenge?: boolean;
  vipSubscribed: boolean;
  clearSummary: StageClearSummary | null;
  onResume: () => void;
  onRetry: () => void;
  onWatchAdRevive: () => void;
  onEnterBonusCoinStage: () => void;
  onNextStage: () => void;
  onOpenStages: () => void;
  onOpenCharacter: () => void;
  onOpenSettings: () => void;
  onOpenVip: () => void;
  onBackToTitle: () => void;
}

export function GameModals({
  screen,
  language,
  stageNumber,
  isDailyChallenge,
  vipSubscribed,
  clearSummary,
  onResume,
  onRetry,
  onWatchAdRevive,
  onEnterBonusCoinStage,
  onNextStage,
  onOpenStages,
  onOpenCharacter,
  onOpenSettings,
  onOpenVip,
  onBackToTitle,
}: GameModalsProps) {
  const t = getStrings(language);
  const rtl = isRtlLanguage(language);
  const NextArrow = rtl ? ArrowLeft : ArrowRight;
  const isDailyClear = Boolean(clearSummary?.isDailyChallenge);
  const shouldOfferBonusStage = Boolean(
    clearSummary &&
      !clearSummary.isDailyChallenge &&
      !clearSummary.isBonusCoinStage &&
      clearSummary.stageNumber % 10 === 0 &&
      clearSummary.stageNumber < 200
  );

  useEffect(() => {
    if (screen !== 'STAGE_CLEARED' && screen !== 'TACKLED' && screen !== 'PAUSED') {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (screen === 'STAGE_CLEARED') {
          if (isDailyClear) {
            onBackToTitle();
          } else if (shouldOfferBonusStage) {
            onEnterBonusCoinStage();
          } else {
            onNextStage();
          }
        } else if (screen === 'TACKLED') {
          onRetry();
        } else if (screen === 'PAUSED') {
          onResume();
        }
      } else if (e.code === 'Escape' && screen === 'PAUSED') {
        e.preventDefault();
        onResume();
      } else if (e.code === 'KeyR' && (screen === 'PAUSED' || screen === 'TACKLED')) {
        e.preventDefault();
        onRetry();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    screen,
    isDailyClear,
    shouldOfferBonusStage,
    onBackToTitle,
    onEnterBonusCoinStage,
    onNextStage,
    onRetry,
    onResume,
  ]);

  if (screen === 'PLAYING' || screen === 'TITLE_MENU') {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-950/75 overflow-y-auto touch-pan-y flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      {screen === 'PAUSED' && (
        <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto touch-pan-y bg-[#0b1811] border border-emerald-800/50 rounded-xl p-5 sm:p-6 text-center shadow-2xl">
          <h2 className="font-display font-bold text-2xl text-white">
            {t.pausedHeader}
          </h2>
          <p className="text-sm text-slate-300 mt-1 tabular-nums">
            {isDailyChallenge
              ? `${t.dailyChallengeTitle} · ${t.stageXof200(stageNumber)}`
              : t.stageXof200(stageNumber)}
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="h-11 w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>{t.resumeBtn}</span>
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="h-11 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.restartStageBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCharacter}
              className="h-11 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <User className="w-4 h-4 text-sky-400" />
              <span>{t.changePlayerBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenStages}
              className="h-11 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Map className="w-4 h-4 text-emerald-400" />
              <span>{t.stageMapBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="h-11 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              <span>{t.settingsBtn}</span>
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="h-11 w-full rounded-lg bg-transparent hover:bg-slate-900 text-slate-400 hover:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Home className="w-4 h-4" />
              <span>{t.mainMenuBtn}</span>
            </button>
          </div>
        </div>
      )}

      {screen === 'TACKLED' && (
        <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto touch-pan-y bg-[#160b0d] border border-rose-500/40 rounded-xl p-5 sm:p-6 text-center shadow-2xl">
          {isDailyChallenge && (
            <p className="text-xs font-bold text-amber-300 mb-1 flex items-center justify-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              <span>{t.dailyChallengeTitle}</span>
            </p>
          )}
          <h2 className="font-display font-bold text-2xl text-rose-300">
            {t.tackledHeader}
          </h2>
          <p className="text-sm text-slate-300 mt-1.5 tabular-nums">
            {isDailyChallenge ? t.dailyChallengeTackledDesc(stageNumber) : t.tackledDesc(stageNumber)}
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onWatchAdRevive}
              className="h-12 w-full rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150 shadow-lg"
            >
              {vipSubscribed ? (
                <Crown className="w-4 h-4" />
              ) : (
                <Tv className="w-4 h-4" />
              )}
              <span>
                {vipSubscribed ? t.vipFreeReviveBtn : t.watchAdReviveBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="h-11 w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.tryAgainBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCharacter}
              className="h-11 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <User className="w-4 h-4 text-sky-400" />
              <span>{t.switchPlayerBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenStages}
              className="h-11 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Map className="w-4 h-4 text-emerald-400" />
              <span>{t.changeStageBtn}</span>
            </button>

            {isDailyChallenge && (
              <button
                type="button"
                onClick={onBackToTitle}
                className="h-11 w-full rounded-lg bg-transparent hover:bg-slate-900 text-slate-400 hover:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
              >
                <Home className="w-4 h-4" />
                <span>{t.mainMenuBtn}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {screen === 'STAGE_CLEARED' && clearSummary && (
        <div
          className={`w-full max-w-md max-h-[92dvh] overflow-y-auto touch-pan-y bg-[#0b1811] border rounded-xl p-4 sm:p-6 text-center shadow-2xl ${
            clearSummary.isDailyChallenge ? 'border-amber-400/60' : 'border-emerald-500/45'
          }`}
        >
          <p
            className={`text-xs font-semibold tabular-nums flex items-center justify-center gap-1.5 ${
              clearSummary.isBonusCoinStage || clearSummary.isDailyChallenge
                ? 'text-amber-300'
                : 'text-emerald-400'
            }`}
          >
            {clearSummary.isDailyChallenge && <Flame className="w-3.5 h-3.5 text-amber-400" />}
            <span>
              {clearSummary.isDailyChallenge
                ? `${t.dailyChallengeTitle} · ${t.stageOf200(clearSummary.stageNumber)}`
                : clearSummary.isBonusCoinStage
                ? t.bonusStageBadge
                : t.stageOf200(clearSummary.stageNumber)}
            </span>
          </p>
          <h2 className="font-display font-extrabold text-3xl text-white mt-1">
            {t.goalHeader}
          </h2>

          <div className="flex items-center justify-center gap-2 my-3">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-8 h-8 ${
                  s <= clearSummary.stars
                    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]'
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="bg-slate-950/65 border border-white/10 rounded-lg p-3.5 text-xs sm:text-sm space-y-1.5 tabular-nums text-start">
            <div className="flex justify-between text-slate-300">
              <span>{t.goalPointsRow(clearSummary.elapsedSec.toFixed(1))}</span>
              <span className="font-mono-num text-white">+{clearSummary.baseGoalPoints}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>{t.dribblePointsRow(clearSummary.dribbles)}</span>
              <span className="font-mono-num text-emerald-400">+{clearSummary.dribblePoints}</span>
            </div>
            {clearSummary.targetPoints > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>{t.goldenTargetsRow}</span>
                <span className="font-mono-num text-amber-300">+{clearSummary.targetPoints}</span>
              </div>
            )}
            {clearSummary.shotBonusPoints > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>{t.powerShotBonusRow}</span>
                <span className="font-mono-num text-orange-300">+{clearSummary.shotBonusPoints}</span>
              </div>
            )}
            <div
              className={`flex justify-between gap-2 pt-1.5 border-t border-white/10 ${
                clearSummary.challengeCompleted ? 'text-emerald-300 font-semibold' : 'text-slate-500'
              }`}
            >
              <span className="flex items-center gap-1.5 min-w-0">
                {clearSummary.challengeCompleted && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span className="break-words">
                  {t.stageChallengeRow(
                    formatChallengeLabel(
                      clearSummary.challengeType,
                      clearSummary.challengeTargetValue,
                      language
                    )
                  )}
                </span>
              </span>
              <span className="font-mono-num shrink-0">
                {clearSummary.challengeCompleted ? `+${clearSummary.challengeBonusPoints}` : '0'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/15 text-sm font-bold text-emerald-300">
              <span>{t.totalStageScoreRow}</span>
              <span className="font-mono-num">{clearSummary.totalStageScore}</span>
            </div>

            {/* Coins Earned Breakdown */}
            <div className="pt-2 border-t border-white/10 space-y-1">
              <div className="flex justify-between text-slate-300 text-xs">
                <span>{t.matchCoinsRow}</span>
                <span className="font-mono-num text-amber-200">+{clearSummary.matchCoins}</span>
              </div>
              <div className="flex justify-between text-slate-300 text-xs">
                <span>{t.dribbleCoinsRow(clearSummary.dribbles)}</span>
                <span className="font-mono-num text-amber-200">+{clearSummary.dribbleCoins}</span>
              </div>
              {(clearSummary.collectedStageCoins ?? 0) > 0 && (
                <div className="flex justify-between text-amber-200 text-xs font-semibold">
                  <span>{t.bonusCoinsRow}</span>
                  <span className="font-mono-num">+{clearSummary.collectedStageCoins}</span>
                </div>
              )}
              {clearSummary.coinMultiplier && clearSummary.coinMultiplier > 1 && (
                <div className="flex justify-between text-amber-300 text-xs font-bold">
                  <span>{t.dailyChallengeBonusMultiplierRow}</span>
                  <span className="font-mono-num">×{clearSummary.coinMultiplier}</span>
                </div>
              )}
              <div className="flex justify-between text-amber-300 font-bold text-sm">
                <span className="flex items-center gap-1.5">
                  <Coins className="w-4 h-4" />
                  <span>{t.totalCoinsEarnedRow}</span>
                </span>
                <span className="font-mono-num">+{clearSummary.coinsEarned}</span>
              </div>
            </div>
          </div>

          {!vipSubscribed && clearSummary.stageNumber % 3 === 0 && (
            <div className="mt-3 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-start">
              <span className="text-[11px] text-slate-300 leading-snug">
                {t.adBannerLabel}
              </span>
              <button
                type="button"
                onClick={onOpenVip}
                className="h-8 px-2.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 flex items-center gap-1 tabular-nums"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>{t.adBannerRemoveBtn}</span>
              </button>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2.5">
            {clearSummary.isDailyChallenge ? (
              <button
                type="button"
                onClick={onBackToTitle}
                className="h-12 w-full rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150 shadow-lg"
              >
                <Home className="w-4 h-4" />
                <span>{t.mainMenuBtn}</span>
              </button>
            ) : shouldOfferBonusStage ? (
              <button
                type="button"
                onClick={onEnterBonusCoinStage}
                className="h-12 w-full rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150 shadow-lg"
              >
                <Coins className="w-4 h-4" />
                <span>{t.nextBonusStageBtn}</span>
                <NextArrow className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onNextStage}
                className="h-12 w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
              >
                <span>{t.nextStageBtn(clearSummary.stageNumber + 1)}</span>
                <NextArrow className="w-4 h-4" />
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRetry}
                className="h-11 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-150"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.retryShortBtn}</span>
              </button>
              <button
                type="button"
                onClick={onOpenCharacter}
                className="h-11 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-amber-300 font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-150"
              >
                <User className="w-4 h-4" />
                <span>{t.switchPlayerBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'CAMPAIGN_COMPLETE' && (
        <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto touch-pan-y bg-[#0b1811] border border-amber-400/50 rounded-xl p-5 sm:p-7 text-center shadow-2xl">
          <Trophy className="w-14 h-14 text-amber-400 mx-auto mb-3" />
          <h2 className="font-display font-extrabold text-3xl text-white">
            {t.campaignCompleteHeader}
          </h2>
          <p className="text-sm text-slate-200 mt-2 leading-relaxed">
            {t.campaignCompleteDesc}
            {clearSummary ? ` ${t.campaignScoreNote(clearSummary.totalStageScore)}` : ''}
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onEnterBonusCoinStage}
              className="h-12 w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Coins className="w-4 h-4" />
              <span>{t.nextBonusStageBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenStages}
              className="h-12 w-full rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Map className="w-4 h-4" />
              <span>{t.browse200Btn}</span>
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="h-11 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150"
            >
              <Home className="w-4 h-4" />
              <span>{t.mainMenuBtn}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
