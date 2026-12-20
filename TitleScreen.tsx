import { CheckCircle2, Coins, Crown, Flame, Gift, Map, Play, Settings, Smartphone, User, Volume2, VolumeX, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getDailyGiftStatus, getLocalDateKey } from '../game/dailyGifts';
import { getStrings } from '../game/i18n';
import { generateDailyChallengeStageConfig } from '../game/levels';
import { getTotalStars } from '../game/storage';
import { SaveData } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  saveData: SaveData;
  onStartPlay: (stageNumber: number) => void;
  onStartDailyChallenge: () => void;
  onOpenStages: () => void;
  onOpenCareer: () => void;
  onOpenCharacter: () => void;
  onOpenDailyGifts: () => void;
  onOpenSettings: () => void;
  onOpenVip: () => void;
  onCycleSoundMode: () => void;
}

export function TitleScreen({
  saveData,
  onStartPlay,
  onStartDailyChallenge,
  onOpenStages,
  onOpenCareer,
  onOpenCharacter,
  onOpenDailyGifts,
  onOpenSettings,
  onOpenVip,
  onCycleSoundMode,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const t = getStrings(saveData.language);
  const targetStage = saveData.currentStage;
  const completedCount = Object.keys(saveData.records).length;
  const totalStars = getTotalStars(saveData);
  const activeCharName = t.characters[saveData.selectedCharacter].name;
  const giftStatus = getDailyGiftStatus(saveData.dailyGifts);
  const todayKey = getLocalDateKey();
  const dailyConfig = useMemo(() => generateDailyChallengeStageConfig(todayKey), [todayKey]);
  const dailyCompletedToday = saveData.dailyChallengeCompletedDate === todayKey;
  const dailyRuleText =
    dailyConfig.dailyModifier === 'no_dash'
      ? t.dailyChallengeRuleNoDash
      : dailyConfig.dailyModifier === 'strict_timer' && dailyConfig.strictTimeLimitSec !== undefined
      ? t.dailyChallengeRuleStrictTimer(dailyConfig.strictTimeLimitSec)
      : t.dailyChallengeRuleProDribbles;
  const dribbleAttempts = saveData.totalDribbles + saveData.totalTackles;
  const dribbleSuccessPct =
    dribbleAttempts > 0 ? Math.round((saveData.totalDribbles / dribbleAttempts) * 100) : 0;
  const formattedDistance =
    saveData.totalDistanceMeters >= 1000
      ? `${(saveData.totalDistanceMeters / 1000).toFixed(2)} ${t.kmUnit}`
      : `${saveData.totalDistanceMeters} ${t.metersUnit}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onOpenCareer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpenCareer]);

  const soundLabel =
    saveData.soundMode === 'loud'
      ? t.soundLoudTitle
      : saveData.soundMode === 'vibrate'
      ? t.soundVibrateTitle
      : t.soundMutedTitle;

  const SoundIcon =
    saveData.soundMode === 'loud'
      ? Volume2
      : saveData.soundMode === 'vibrate'
      ? Smartphone
      : VolumeX;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#141008]">
      {/* Fixed Backdrop Layer */}
      <div className="pointer-events-none absolute inset-0">
        {!imgFailed ? (
          <img
            src="/src/assets/images/stadium_title_backdrop_1795376246134.jpg"
            alt={t.gameTitle}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center opacity-80"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, #49306f 0%, #211633 48%, #090611 100%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#161008]/95 via-[#18160c]/50 to-[#291b0c]/45" />
      </div>

      {/* Scrollable Foreground Shell */}
      <div className="relative z-10 w-full h-full overflow-y-auto overflow-x-hidden touch-pan-y">
        <div className="min-h-full w-full flex flex-col justify-between">
          {/* Top perimeter utility bar */}
          <header className="w-full flex flex-wrap items-center justify-between gap-2.5 px-4 pt-3 pb-2 sm:px-8 sm:py-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-sm text-slate-200 tabular-nums min-w-0">
              <span className="font-display font-black tracking-[.2em] text-violet-300">FACE INTEL FC</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-200">THE NEXT GENERATION OF FOOTBALL</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <PWAInstallButton language={saveData.language} />

              <button
                type="button"
                onClick={onCycleSoundMode}
                title={t.muteToggleTitle}
                aria-label={soundLabel}
                className="h-10 sm:h-11 min-w-[40px] sm:min-w-[44px] px-2.5 sm:px-3.5 rounded-lg bg-slate-950/75 border border-white/15 text-slate-100 hover:bg-slate-900 transition-colors duration-150 flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <SoundIcon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{soundLabel}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                aria-label={t.settingsBtn}
                className="h-10 sm:h-11 min-w-[40px] sm:min-w-[44px] px-2.5 sm:px-3.5 rounded-lg bg-slate-950/75 border border-white/15 text-slate-100 hover:bg-slate-900 transition-colors duration-150 flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <Settings className="w-4 h-4 text-violet-400 shrink-0" />
                <span className="hidden sm:inline">{t.settingsBtn}</span>
              </button>
            </div>
          </header>

          {/* Centerpiece Lockup & Primary Actions */}
          <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-2 flex-1 flex flex-col items-center justify-center text-center min-w-0">
            <div className="mb-3 sm:mb-4 flex flex-col items-center w-full min-w-0">
              <svg
                viewBox="0 0 120 120"
                className="w-12 h-12 sm:w-20 sm:h-20 mb-2 sm:mb-3 drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)] shrink-0"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="crestGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#065f46" />
                  </linearGradient>
                </defs>
                <path
                  d="M60 8 L104 24 V60 C104 86 84 104 60 113 C36 104 16 86 16 60 V24 Z"
                  fill="#071a11"
                  stroke="url(#crestGrad)"
                  strokeWidth="4"
                />
                <circle cx="60" cy="57" r="24" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" />
                <polygon points="60,44 71,52 67,65 53,65 49,52" fill="#0f172a" />
                <path
                  d="M60 44 V33 M71 52 L82 47 M67 65 L75 76 M53 65 L45 76 M49 52 L38 47"
                  stroke="#334155"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path d="M34 90 H86" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
              </svg>

              <h1
                className="font-display font-extrabold text-2xl sm:text-5xl tracking-tight text-white leading-tight max-w-full break-words"
                style={{ textWrap: 'balance' }}
              >
                {t.gameTitle}
              </h1>
              <p className="mt-1 text-xs sm:text-base text-violet-200/90 font-semibold tabular-nums max-w-full">
                {t.titleSubtitle}
              </p>
            </div>

            <p className="text-slate-200/85 text-xs sm:text-sm max-w-lg leading-relaxed mb-4 sm:mb-5">
              {t.titleDesc}
            </p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-2 sm:gap-2.5 w-full max-w-xl">
              <button
                type="button"
                onClick={onOpenCareer}
                className="col-span-2 sm:w-auto h-12 px-5 sm:px-7 rounded-lg bg-violet-500 hover:bg-violet-400 active:scale-[0.98] text-slate-950 font-bold text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(139,92,246,0.35)] cursor-pointer focus-visible:outline-2 focus-visible:outline-white min-w-0"
              >
                <Play className="w-5 h-5 fill-slate-950 shrink-0" />
                <span className="tabular-nums truncate">
                  ابدأ مسيرتك الكروية
                </span>
              </button>







              <button
                type="button"
                onClick={onOpenDailyGifts}
                className={`h-11 sm:h-12 px-3 sm:px-5 rounded-lg border font-semibold text-xs sm:text-base transition-colors duration-150 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 min-w-0 ${
                  giftStatus.canClaim
                    ? 'bg-violet-500/20 hover:bg-violet-500/30 border-violet-400 text-violet-100'
                    : 'bg-slate-900/90 hover:bg-slate-800 border-white/15 text-slate-100'
                }`}
              >
                <Gift className={`w-4 h-4 shrink-0 ${giftStatus.canClaim ? 'text-amber-300' : 'text-violet-400'}`} />
                <span className="truncate">{t.dailyGiftsBtn}</span>
                <span className="text-[11px] sm:text-xs font-bold tabular-nums text-amber-300 shrink-0">
                  {giftStatus.effectiveClaimedDays}/7
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenVip}
                className={`h-11 sm:h-12 px-3 sm:px-5 rounded-lg font-bold text-xs sm:text-base transition-colors duration-150 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 min-w-0 ${
                  saveData.vipSubscribed
                    ? 'bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/60 text-amber-200'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_6px_18px_rgba(251,191,36,0.28)]'
                }`}
              >
                <Crown className="w-4 h-4 shrink-0" />
                <span className="tabular-nums truncate">
                  {saveData.vipSubscribed ? t.vipActiveBadge : t.vipBtn}
                </span>
              </button>
            </div>

          </main>

          <footer className="relative z-10 w-full px-4 py-3 text-center">
            <p className="text-[11px] sm:text-sm text-slate-300/80 leading-relaxed max-w-xl mx-auto">
              {t.controlsHint}
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
