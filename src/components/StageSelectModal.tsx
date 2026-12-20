import { CheckCircle2, Lock, Star, Unlock, X } from 'lucide-react';
import { useState } from 'react';
import { getEnvironmentForStage } from '../game/environments';
import { getStrings } from '../game/i18n';
import { CHAPTERS } from '../game/levels';
import { SaveData } from '../game/types';

interface StageSelectModalProps {
  saveData: SaveData;
  onSelectStage: (stageNumber: number) => void;
  onTogglePracticeUnlock: () => void;
  onClose: () => void;
}

export function StageSelectModal({
  saveData,
  onSelectStage,
  onTogglePracticeUnlock,
  onClose,
}: StageSelectModalProps) {
  const t = getStrings(saveData.language);
  const initialChapter = Math.min(7, Math.floor((saveData.currentStage - 1) / 25));
  const [activeChapter, setActiveChapter] = useState<number>(initialChapter);

  const startStage = activeChapter * 25 + 1;
  const endStage = startStage + 24;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.stageMapTitle}
    >
      <div className="w-full max-w-4xl max-h-[92dvh] bg-[#0b1811] border border-emerald-900/60 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-5 sm:py-4 border-b border-white/10">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg sm:text-2xl text-white truncate">
              {t.stageMapTitle}
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-400 mt-0.5 tabular-nums">
              {t.highestUnlocked(saveData.highestUnlocked)} · {t.totalScoreLabel}:{' '}
              {saveData.totalScore.toLocaleString('en-US')}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onTogglePracticeUnlock}
              className={`h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-lg text-[11px] sm:text-sm font-semibold border transition-colors duration-150 flex items-center gap-1.5 sm:gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                saveData.practiceUnlockAll
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-slate-900 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {saveData.practiceUnlockAll ? (
                <Unlock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              ) : (
                <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              )}
              <span>{saveData.practiceUnlockAll ? t.previewAllOn : t.previewAllOff}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer transition-colors duration-150 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 border-b border-white/10 overflow-x-auto touch-pan-x bg-slate-950/40 shrink-0">
          {CHAPTERS.map((ch) => {
            const isActive = ch.index === activeChapter;
            const chStart = ch.index * 25 + 1;
            const chEnd = chStart + 24;
            return (
              <button
                key={ch.index}
                type="button"
                onClick={() => setActiveChapter(ch.index)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="tabular-nums">{chStart}–{chEnd}</span> · {t.chapters[ch.index]}
              </button>
            );
          })}
        </div>

        <div className="px-4 sm:px-5 pt-3 pb-1.5 flex items-center justify-between text-xs sm:text-sm text-emerald-300/90 shrink-0">
          <span className="font-semibold truncate">{t.chapters[activeChapter]}</span>
          <span className="text-slate-400 shrink-0">{t.chapterRange(startStage, endStage)}</span>
        </div>

        <div className="p-3.5 sm:p-5 pt-2 flex-1 min-h-0 overflow-y-auto touch-pan-y grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
          {Array.from({ length: 25 }, (_, i) => {
            const num = startStage + i;
            const rec = saveData.records[num];
            const unlocked = saveData.practiceUnlockAll || num <= saveData.highestUnlocked;
            const isCurrent = num === saveData.currentStage;
            const env = getEnvironmentForStage(num);

            return (
              <button
                key={num}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectStage(num)}
                className={`min-h-[76px] rounded-lg border p-2 flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                  unlocked
                    ? isCurrent
                      ? 'bg-emerald-500/20 border-emerald-400 text-white hover:bg-emerald-500/30 cursor-pointer'
                      : rec
                      ? 'bg-slate-900/90 border-emerald-700/50 text-white hover:border-emerald-400 cursor-pointer'
                      : 'bg-slate-900/70 border-white/15 text-slate-100 hover:bg-slate-800 cursor-pointer'
                    : 'bg-slate-950/60 border-white/5 text-slate-600 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-1">
                  <span className="font-mono-num font-bold text-base leading-none">
                    {num}
                  </span>
                  {rec?.challengeDone && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </div>

                <span className="text-[10px] text-slate-400 truncate max-w-full">
                  {t.environments[env.id].name}
                </span>

                {unlocked ? (
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          rec && s <= rec.stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <Lock className="w-3 h-3 text-slate-600" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
