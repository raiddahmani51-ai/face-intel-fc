import { Check, Smartphone, Volume2, VolumeX, X } from 'lucide-react';
import { getStrings, LANGUAGES } from '../game/i18n';
import { LanguageCode, SoundMode } from '../game/types';

interface SettingsModalProps {
  language: LanguageCode;
  soundMode: SoundMode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onSelectSoundMode: (mode: SoundMode) => void;
  onClose: () => void;
}

export function SettingsModal({
  language,
  soundMode,
  onSelectLanguage,
  onSelectSoundMode,
  onClose,
}: SettingsModalProps) {
  const t = getStrings(language);
  const supportsVibrate =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  const soundOptions: {
    id: SoundMode;
    title: string;
    desc: string;
    Icon: typeof Volume2;
  }[] = [
    {
      id: 'loud',
      title: t.soundLoudTitle,
      desc: t.soundLoudDesc,
      Icon: Volume2,
    },
    {
      id: 'vibrate',
      title: t.soundVibrateTitle,
      desc: t.soundVibrateDesc,
      Icon: Smartphone,
    },
    {
      id: 'muted',
      title: t.soundMutedTitle,
      desc: t.soundMutedDesc,
      Icon: VolumeX,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsTitle}
    >
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#0b1811] border border-emerald-900/60 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg sm:text-2xl text-white">
              {t.settingsTitle}
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-400 mt-0.5">
              {t.settingsSubtitle}
            </p>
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

        <div className="p-4 sm:p-5 flex-1 min-h-0 overflow-y-auto touch-pan-y space-y-6">
          {/* 1. Language Selector (6 Languages) */}
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-3">
              {t.languageSection}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {LANGUAGES.map((opt) => {
                const isActive = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onSelectLanguage(opt.code)}
                    className={`min-h-[52px] rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/18 border-emerald-400 text-white'
                        : 'bg-slate-900/75 border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num text-xs font-bold text-emerald-400">
                        {opt.shortLabel}
                      </span>
                      <span className="text-sm font-semibold">{opt.nativeName}</span>
                    </div>
                    {isActive && (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Sound Mode Selector (Loud Sound / Vibration / Muted) */}
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-3">
              {t.soundModeSection}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {soundOptions.map(({ id, title, desc, Icon }) => {
                const isActive = soundMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectSoundMode(id)}
                    className={`rounded-xl border p-3.5 flex flex-col gap-2 text-start transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/18 border-emerald-400 text-white'
                        : 'bg-slate-900/75 border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Icon
                        className={`w-5 h-5 ${
                          isActive ? 'text-emerald-400' : 'text-slate-400'
                        }`}
                      />
                      {isActive && <Check className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <div className="font-bold text-sm">{title}</div>
                    <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                  </button>
                );
              })}
            </div>

            {soundMode === 'vibrate' && !supportsVibrate && (
              <p className="text-xs text-amber-300/90 mt-2.5">
                {t.vibrateUnsupportedNote}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 flex justify-end bg-slate-950/50">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors duration-150"
          >
            {t.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
