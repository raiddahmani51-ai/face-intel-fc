import { Check, Coins, Crown, ShieldOff, Sparkles, UserCheck, X, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { getStrings } from '../game/i18n';
import { LanguageCode } from '../game/types';

interface VipModalProps {
  language: LanguageCode;
  vipSubscribed: boolean;
  onSubscribe: () => void;
  onCancel: () => void;
  onClose: () => void;
}

export function VipModal({
  language,
  vipSubscribed,
  onSubscribe,
  onCancel,
  onClose,
}: VipModalProps) {
  const t = getStrings(language);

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

  const benefits = [
    { icon: ShieldOff, text: t.vipBenefitNoAds, color: 'text-emerald-300' },
    { icon: UserCheck, text: t.vipBenefitPrevChars, color: 'text-sky-300' },
    { icon: Zap, text: t.vipBenefitVipChar, color: 'text-amber-300' },
    { icon: Sparkles, text: t.vipBenefitVipBalls, color: 'text-cyan-300' },
    { icon: Coins, text: t.vipBenefitBonusCoins, color: 'text-amber-200' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.vipTitle}
    >
      <div className="w-full max-w-lg max-h-[92dvh] bg-[#0d1612] border border-amber-400/50 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 border-b border-white/10 bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-transparent shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-amber-400/20 border border-amber-400/50 text-amber-300 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">
                {t.vipTitle}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-amber-300 tabular-nums mt-0.5">
                {t.vipPriceLine}
              </p>
            </div>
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

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 flex-1 min-h-0 overflow-y-auto touch-pan-y">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t.vipSubtitle}
          </p>

          <ul className="space-y-2.5 bg-slate-950/65 border border-white/10 rounded-lg p-3.5">
            {benefits.map((b, idx) => {
              const Icon = b.icon;
              return (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-100">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${b.color}`} />
                  <span>{b.text}</span>
                </li>
              );
            })}
          </ul>

          <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed border-t border-white/10 pt-3">
            {t.vipNote}
          </p>
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 border-t border-white/10 bg-slate-950/60 flex flex-col gap-2">
          {vipSubscribed ? (
            <>
              <div className="h-11 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-bold text-sm flex items-center justify-center gap-2">
                <Check className="w-4 h-4 stroke-[3]" />
                <span>{t.vipActiveStatus}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onCancel}
                  className="h-11 px-4 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-white/10 hover:border-rose-400/40 text-slate-300 hover:text-rose-200 font-semibold text-xs sm:text-sm cursor-pointer transition-colors duration-150"
                >
                  {t.vipCancelBtn}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors duration-150"
                >
                  {t.doneBtn}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onSubscribe}
              className="h-12 w-full rounded-lg bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(251,191,36,0.3)] cursor-pointer transition-all duration-150 tabular-nums"
            >
              <Crown className="w-5 h-5" />
              <span>{t.vipSubscribeBtn}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
