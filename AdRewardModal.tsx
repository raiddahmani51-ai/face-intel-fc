import { CheckCircle2, Sparkles, Tv, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getStrings } from '../game/i18n';
import { LanguageCode } from '../game/types';

interface AdRewardModalProps {
  language: LanguageCode;
  mode: 'revive' | 'ball';
  ballName?: string;
  nextProgress?: { done: number; req: number };
  onComplete: () => void;
  onCancel: () => void;
}

const AD_DURATION_SEC = 5;

export function AdRewardModal({
  language,
  mode,
  ballName,
  nextProgress,
  onComplete,
  onCancel,
}: AdRewardModalProps) {
  const t = getStrings(language);
  const [secondsLeft, setSecondsLeft] = useState(AD_DURATION_SEC);

  useEffect(() => {
    setSecondsLeft(AD_DURATION_SEC);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, ballName]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const ready = secondsLeft <= 0;
  const pct = Math.round(((AD_DURATION_SEC - secondsLeft) / AD_DURATION_SEC) * 100);

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/90 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'revive' ? t.adModalTitleRevive : t.adModalTitleBall}
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto touch-pan-y bg-[#0b1811] border border-amber-400/50 rounded-xl p-5 sm:p-6 text-center shadow-2xl">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
            <Tv className="w-4 h-4 shrink-0" />
            <span>
              {mode === 'revive' ? t.adModalTitleRevive : t.adModalTitleBall}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.adModalCancelBtn}
            className="h-9 w-9 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 flex items-center justify-center cursor-pointer transition-colors duration-150"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Simulated Rewarded Video Frame */}
        <div className="rounded-lg bg-gradient-to-br from-slate-900 via-[#0e2618] to-slate-950 border border-emerald-500/30 p-5 mb-4">
          <div className="w-12 h-12 rounded-full mx-auto mb-3 bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
            {ready ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            ) : (
              <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
            )}
          </div>

          {ballName && (
            <p className="text-sm font-bold text-white mb-1">{ballName}</p>
          )}

          <p className="text-xs sm:text-sm font-semibold text-slate-200 tabular-nums">
            {ready ? t.adModalReady : t.adModalWatching(secondsLeft)}
          </p>

          <div className="mt-4 h-2 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!ready}
            onClick={onComplete}
            className={`h-11 w-full rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors duration-150 ${
              ready
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                : 'bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {mode === 'revive'
                ? t.adModalClaimReviveBtn
                : t.adModalClaimBallBtn(
                    nextProgress?.done ?? 1,
                    nextProgress?.req ?? 3
                  )}
            </span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="h-10 w-full rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 font-semibold text-xs cursor-pointer transition-colors duration-150"
          >
            {t.adModalCancelBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
