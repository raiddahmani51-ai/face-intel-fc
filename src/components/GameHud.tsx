import {
  CheckCircle2,
  Coins,
  Crosshair,
  Flame,
  Lock,
  Map,
  Pause,
  RotateCcw,
  Settings,
  Smartphone,
  Video,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getStrings } from '../game/i18n';
import { CameraMode, HudSnapshot, LanguageCode, SoundMode } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  totalCoins: number;
  language: LanguageCode;
  tip?: string;
  soundMode: SoundMode;
  cameraMode: CameraMode;
  onRestart: () => void;
  onPause: () => void;
  onOpenStages: () => void;
  onOpenSettings: () => void;
  onCycleSoundMode: () => void;
  onToggleCamera: () => void;
  onDashClick: () => void;
  onShotClick: () => void;
}

export function GameHud({
  hud,
  totalCoins,
  language,
  tip,
  soundMode,
  cameraMode,
  onRestart,
  onPause,
  onOpenStages,
  onOpenSettings,
  onCycleSoundMode,
  onToggleCamera,
  onDashClick,
  onShotClick,
}: GameHudProps) {
  const t = getStrings(language);
  const dashLocked = hud.dailyModifier === 'no_dash';
  const shotLocked = hud.dailyModifier === 'pro_dribbles';
  const dashReady = !dashLocked && hud.dashReadyRatio >= 0.99;
  const shotReady = !shotLocked && hud.shotReadyRatio >= 0.99;
  const strictRemaining =
    hud.isDailyChallenge &&
    hud.dailyModifier === 'strict_timer' &&
    hud.strictTimeLimitSec !== undefined
      ? Math.max(0, hud.strictTimeLimitSec - hud.elapsedSec)
      : null;

  const SoundIcon =
    soundMode === 'loud'
      ? Volume2
      : soundMode === 'vibrate'
      ? Smartphone
      : VolumeX;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2 sm:p-3">
      {/* Compact Slim Top HUD */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-2 w-full min-w-0">
        <div
          className={`bg-[#1c1510]/85 border rounded-md px-2.5 py-1 text-amber-50 text-[11px] sm:text-xs leading-snug min-w-0 max-w-full sm:max-w-[60%] ${
            hud.isDailyChallenge ? 'border-amber-400/50' : 'border-amber-200/15'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
            {hud.isDailyChallenge && (
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{t.dailyChallengeTitle}</span>
                <span className="px-1 rounded bg-amber-400 text-slate-950 text-[10px]">2×</span>
              </span>
            )}
            <span
              className={`font-bold ${
                hud.isBonusCoinStage || hud.isDailyChallenge ? 'text-amber-300' : 'text-emerald-400'
              }`}
            >
              {hud.isBonusCoinStage
                ? t.bonusStageBadge
                : t.stageOf200(hud.stageNumber)}
            </span>
            <span aria-hidden="true" className="text-amber-200/35">·</span>
            <span className="text-amber-100">{hud.environmentName}</span>
            <span aria-hidden="true" className="text-amber-200/35">·</span>
            <span className="font-mono-num text-amber-300 font-semibold">
              {hud.score} {t.ptsUnit}
            </span>
            <span aria-hidden="true" className="text-amber-200/35">·</span>
            <span className="font-mono-num text-amber-200 flex items-center gap-1">
              <Coins className="w-3 h-3 text-amber-400 shrink-0" />
              <span>{totalCoins + hud.dribbleCoins * (hud.isDailyChallenge ? 2 : 1)}</span>
            </span>
            <span aria-hidden="true" className="text-amber-200/35">·</span>
            {strictRemaining !== null ? (
              <span
                className={`font-mono-num font-bold ${
                  strictRemaining <= 3 ? 'text-rose-400' : 'text-amber-300'
                }`}
              >
                {strictRemaining.toFixed(1)}{t.secUnit}
              </span>
            ) : (
              <span className="font-mono-num text-amber-100/90">
                {hud.elapsedSec.toFixed(1)}{t.secUnit}
              </span>
            )}
            {!hud.isBonusCoinStage && (
              <>
                <span aria-hidden="true" className="text-amber-200/35">·</span>
                <span
                  className={`flex items-center gap-1 ${
                    hud.challengeCompleted ? 'text-emerald-300 font-semibold' : 'text-amber-100/90'
                  }`}
                >
                  {hud.challengeCompleted && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                  <span>{hud.challengeLabel}</span>
                  <span className="text-amber-200/70">({hud.challengeProgress})</span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Compact Action Buttons */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={onRestart}
            title={t.restartTitle}
            aria-label={t.restartTitle}
            className="h-9 w-9 rounded-md bg-[#1c1510]/85 hover:bg-[#2a2018] border border-amber-200/20 text-amber-50 flex items-center justify-center cursor-pointer transition-colors duration-150"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenStages}
            title={t.stageMapBtn}
            aria-label={t.stageMapBtn}
            className="h-9 px-2.5 rounded-md bg-[#1c1510]/85 hover:bg-[#2a2018] border border-amber-200/20 text-amber-50 flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors duration-150"
          >
            <Map className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">{t.stagesShortBtn}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCamera}
            title={`${cameraMode === 'follow' ? t.cameraFollowLabel : t.cameraFullPitchLabel} (C)`}
            aria-label={cameraMode === 'follow' ? t.cameraFollowLabel : t.cameraFullPitchLabel}
            className={`h-9 px-2 sm:px-2.5 rounded-md border flex items-center gap-1.5 text-[11px] font-bold cursor-pointer transition-colors duration-150 whitespace-nowrap ${
              cameraMode === 'full_pitch'
                ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                : 'bg-amber-500/25 border-amber-400/55 text-amber-100 hover:bg-amber-500/35'
            }`}
          >
            <Video className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="hidden xs:inline sm:inline">
              {cameraMode === 'follow' ? t.cameraFollowLabel : t.cameraFullPitchLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={onCycleSoundMode}
            title={t.muteToggleTitle}
            aria-label={t.muteToggleTitle}
            className="h-9 w-9 rounded-md bg-[#1c1510]/85 hover:bg-[#2a2018] border border-amber-200/20 text-amber-50 flex items-center justify-center cursor-pointer transition-colors duration-150"
          >
            <SoundIcon className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title={t.settingsBtn}
            aria-label={t.settingsBtn}
            className="h-9 w-9 rounded-md bg-[#1c1510]/85 hover:bg-[#2a2018] border border-amber-200/20 text-amber-50 flex items-center justify-center cursor-pointer transition-colors duration-150"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onPause}
            title={t.pauseTitle}
            aria-label={t.pauseTitle}
            className="h-9 w-9 rounded-md bg-[#1c1510]/85 hover:bg-[#2a2018] border border-amber-200/20 text-amber-50 flex items-center justify-center cursor-pointer transition-colors duration-150"
          >
            <Pause className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Perimeter */}
      <div className="flex items-end justify-between gap-2 w-full min-w-0">
        {tip ? (
          <div className="bg-[#1c1510]/80 border border-amber-400/30 rounded-md px-2.5 py-1.5 text-[11px] sm:text-xs text-amber-100 max-w-sm min-w-0 leading-snug line-clamp-2">
            {tip}
          </div>
        ) : (
          <div />
        )}

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onShotClick}
            disabled={!shotReady}
            className={`h-11 px-3 sm:px-3.5 rounded-md border font-bold text-xs flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap shrink-0 ${
              shotLocked
                ? 'bg-rose-950/80 border-rose-500/40 text-rose-300 cursor-not-allowed'
                : shotReady
                ? 'bg-amber-400 hover:bg-amber-300 border-amber-200 text-slate-950 shadow-lg active:scale-95 cursor-pointer'
                : 'bg-slate-950/80 border-white/10 text-slate-400 cursor-default'
            }`}
          >
            {shotLocked ? <Lock className="w-3.5 h-3.5" /> : <Crosshair className="w-3.5 h-3.5" />}
            <span>{shotLocked ? t.lockedLabel : t.shootBtn}</span>
            {!shotLocked && <span className="hidden sm:inline text-[10px] opacity-75">(E)</span>}
          </button>

          <button
            type="button"
            onClick={onDashClick}
            disabled={!dashReady}
            className={`h-11 px-3 sm:px-3.5 rounded-md border font-bold text-xs flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap shrink-0 ${
              dashLocked
                ? 'bg-rose-950/80 border-rose-500/40 text-rose-300 cursor-not-allowed'
                : dashReady
                ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-300 text-slate-950 shadow-lg active:scale-95 cursor-pointer'
                : 'bg-slate-950/80 border-white/10 text-slate-400 cursor-default'
            }`}
          >
            {dashLocked ? (
              <Lock className="w-3.5 h-3.5" />
            ) : (
              <Zap className={`w-3.5 h-3.5 ${dashReady ? 'fill-slate-950' : ''}`} />
            )}
            <span>{dashLocked ? t.lockedLabel : t.dashBtn}</span>
            {!dashLocked && (
              <span className="hidden sm:inline text-[10px] opacity-75">(Space)</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
