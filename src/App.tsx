import { useCallback, useEffect, useRef, useState } from 'react';
import { AdRewardModal } from './components/AdRewardModal';
import { CharacterModal } from './components/CharacterModal';
import { DailyGiftsModal } from './components/DailyGiftsModal';
import { GameHud } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';
import { StageSelectModal } from './components/StageSelectModal';
import { TitleScreen } from './components/TitleScreen';
import { VipModal } from './components/VipModal';
import { CareerHub } from './components/CareerHub';
import { FootballMatchPrototype } from './components/FootballMatchPrototype';
import { soundEngine } from './game/audio';
import { getBallStyleById, getCharacterById } from './game/characters';
import { getLocalDateKey } from './game/dailyGifts';
import { DribbleGameEngine } from './game/engine';
import {
  formatChallengeLabel,
  getLocalizedTip,
  getStrings,
  isRtlLanguage,
} from './game/i18n';
import {
  generateBonusCoinStageConfig,
  generateDailyChallengeStageConfig,
  generateStageConfig,
} from './game/levels';
import {
  activateVipSubscription,
  cancelVipSubscription,
  claimDailyGift,
  clampStage,
  DailyGiftClaimResult,
  loadSaveData,
  purchaseBall,
  purchaseCharacter,
  recordBallAdWatch,
  recordStageCompletion,
  recordTackleAttempt,
  saveSaveData,
} from './game/storage';
import {
  BallStyleId,
  CameraMode,
  CharacterId,
  GameScreen,
  HudSnapshot,
  LanguageCode,
  SaveData,
  SoundMode,
  StageClearSummary,
  StageConfig,
} from './game/types';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [stageSelectOpen, setStageSelectOpen] = useState(false);
  const [careerOpen, setCareerOpen] = useState(false);
  const [footballMatchOpen, setFootballMatchOpen] = useState(false);
  const [characterModalOpen, setCharacterModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [dailyGiftsModalOpen, setDailyGiftsModalOpen] = useState(false);
  const [pendingAdAction, setPendingAdAction] = useState<
    { type: 'revive' } | { type: 'ball'; ballId: BallStyleId } | null
  >(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [activeStageConfig, setActiveStageConfig] = useState<StageConfig>(() =>
    generateStageConfig(loadSaveData().currentStage)
  );
  const [clearSummary, setClearSummary] = useState<StageClearSummary | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => {
    const saved = loadSaveData();
    const initial = generateStageConfig(saved.currentStage);
    const t = getStrings(saved.language);
    return {
      stageNumber: initial.stageNumber,
      chapterName: t.chapters[initial.chapter.index] ?? initial.chapter.nameAr,
      environmentId: initial.environment.id,
      environmentName: t.environments[initial.environment.id].name,
      elapsedSec: 0,
      parTimeSec: initial.parTimeSec,
      dribbles: 0,
      dribbleCoins: 0,
      score: 0,
      combo: 1.0,
      dashReadyRatio: 1,
      shotReadyRatio: 1,
      defenderCount: initial.defenders.filter((d) => d.kind !== 'cone').length,
      challengeType: initial.challenge.type,
      challengeTargetValue: initial.challenge.targetValue,
      challengeLabel: formatChallengeLabel(
        initial.challenge.type,
        initial.challenge.targetValue,
        saved.language
      ),
      challengeProgress: '',
      challengeCompleted: false,
    };
  });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<DribbleGameEngine | null>(null);
  const rtl = isRtlLanguage(saveData.language);

  useEffect(() => {
    const t = getStrings(saveData.language);
    document.documentElement.lang = saveData.language;
    document.documentElement.dir = isRtlLanguage(saveData.language) ? 'rtl' : 'ltr';
    document.title = t.gameTitle;
  }, [saveData.language]);

  useEffect(() => {
    soundEngine.setSoundMode(saveData.soundMode);
  }, [saveData.soundMode]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setLoadout(
        getCharacterById(saveData.selectedCharacter),
        getBallStyleById(saveData.selectedBallStyle)
      );
    }
  }, [saveData.selectedCharacter, saveData.selectedBallStyle]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setLanguage(saveData.language);
    }
  }, [saveData.language]);

  useEffect(() => {
    if (screen === 'TITLE_MENU') {
      engineRef.current?.destroy();
      engineRef.current = null;
      return;
    }

    const mountEl = mountRef.current;
    if (!mountEl) return;

    const engine = new DribbleGameEngine(mountEl, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onStageClear: (summary) => {
        setClearSummary(summary);
        setSaveData((prev) => recordStageCompletion(prev, summary));
        if (summary.stageNumber >= 200 && !summary.isDailyChallenge && !summary.isBonusCoinStage) {
          setScreen('CAMPAIGN_COMPLETE');
        } else {
          setScreen('STAGE_CLEARED');
        }
      },
      onTackled: (distanceMeters, dribbles) => {
        setSaveData((prev) => recordTackleAttempt(prev, distanceMeters, dribbles));
        setScreen('TACKLED');
      },
      onPauseRequest: () => {
        setScreen((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev));
      },
    });

    engine.setLoadout(
      getCharacterById(saveData.selectedCharacter),
      getBallStyleById(saveData.selectedBallStyle)
    );
    engine.setLanguage(saveData.language);
    if (engine.getCameraMode() !== cameraMode) {
      engine.toggleCameraMode();
    }
    engineRef.current = engine;
    engine.loadStage(activeStageConfig);
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen === 'TITLE_MENU']);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setPaused(
      screen !== 'PLAYING' ||
        stageSelectOpen ||
        characterModalOpen ||
        settingsModalOpen ||
        vipModalOpen ||
        dailyGiftsModalOpen ||
        pendingAdAction !== null
    );
  }, [
    screen,
    stageSelectOpen,
    characterModalOpen,
    settingsModalOpen,
    vipModalOpen,
    dailyGiftsModalOpen,
    pendingAdAction,
  ]);

  const startStage = useCallback((stageNumber: number) => {
    soundEngine.playClick();
    const clamped = clampStage(stageNumber);
    const cfg = generateStageConfig(clamped);
    setActiveStageConfig(cfg);
    setClearSummary(null);
    setStageSelectOpen(false);
    setCharacterModalOpen(false);
    setSettingsModalOpen(false);
    setVipModalOpen(false);
    setSaveData((prev) => {
      const next = { ...prev, currentStage: clamped };
      saveSaveData(next);
      return next;
    });
    setScreen('PLAYING');
    if (engineRef.current) {
      engineRef.current.loadStage(cfg);
      engineRef.current.setPaused(false);
    }
  }, []);

  const handleStartDailyChallenge = useCallback(() => {
    soundEngine.playTargetHit();
    const todayKey = getLocalDateKey();
    const cfg = generateDailyChallengeStageConfig(todayKey);
    setActiveStageConfig(cfg);
    setClearSummary(null);
    setStageSelectOpen(false);
    setCharacterModalOpen(false);
    setSettingsModalOpen(false);
    setVipModalOpen(false);
    setScreen('PLAYING');
    if (engineRef.current) {
      engineRef.current.loadStage(cfg);
      engineRef.current.setPaused(false);
    }
  }, []);

  const handleRestartStage = useCallback(() => {
    soundEngine.playClick();
    const cfg = activeStageConfig.isDailyChallenge
      ? generateDailyChallengeStageConfig(activeStageConfig.dailyDateKey ?? getLocalDateKey())
      : activeStageConfig.isBonusCoinStage
      ? generateBonusCoinStageConfig(activeStageConfig.stageNumber)
      : generateStageConfig(activeStageConfig.stageNumber);
    setActiveStageConfig(cfg);
    setClearSummary(null);
    setScreen('PLAYING');
    if (engineRef.current) {
      engineRef.current.loadStage(cfg);
      engineRef.current.setPaused(false);
    }
  }, [
    activeStageConfig.dailyDateKey,
    activeStageConfig.isBonusCoinStage,
    activeStageConfig.isDailyChallenge,
    activeStageConfig.stageNumber,
  ]);

  const handleEnterBonusCoinStage = useCallback(() => {
    soundEngine.playTargetHit();
    const cfg = generateBonusCoinStageConfig(activeStageConfig.stageNumber);
    setActiveStageConfig(cfg);
    setClearSummary(null);
    setScreen('PLAYING');
    if (engineRef.current) {
      engineRef.current.loadStage(cfg);
      engineRef.current.setPaused(false);
    }
  }, [activeStageConfig.stageNumber]);

  const handleNextStage = useCallback(() => {
    const nextNum = Math.min(200, activeStageConfig.stageNumber + 1);
    startStage(nextNum);
  }, [activeStageConfig.stageNumber, startStage]);

  const handleSelectSoundMode = useCallback((mode: SoundMode) => {
    soundEngine.playModePreview(mode);
    setSaveData((prev) => {
      const next = { ...prev, soundMode: mode };
      saveSaveData(next);
      return next;
    });
  }, []);

  const handleCycleSoundMode = useCallback(() => {
    setSaveData((prev) => {
      const order: SoundMode[] = ['loud', 'vibrate', 'muted'];
      const nextMode = order[(order.indexOf(prev.soundMode) + 1) % order.length];
      soundEngine.playModePreview(nextMode);
      const next = { ...prev, soundMode: nextMode };
      saveSaveData(next);
      return next;
    });
  }, []);

  const handleSelectLanguage = useCallback((lang: LanguageCode) => {
    soundEngine.playClick();
    setSaveData((prev) => {
      const next = { ...prev, language: lang };
      saveSaveData(next);
      return next;
    });
  }, []);

  const handleTogglePracticeUnlock = useCallback(() => {
    soundEngine.playClick();
    setSaveData((prev) => {
      const next = { ...prev, practiceUnlockAll: !prev.practiceUnlockAll };
      saveSaveData(next);
      return next;
    });
  }, []);

  const handleBuyOrSelectCharacter = useCallback(
    (id: CharacterId, priceCoins: number, vipOnly?: boolean) => {
      setSaveData((prev) => {
        const wasUnlocked = prev.unlockedCharacters.includes(id);
        const updated = purchaseCharacter(prev, id, priceCoins, vipOnly);
        if (!updated) return prev;
        if (wasUnlocked) soundEngine.playClick();
        else soundEngine.playTargetHit();
        return updated;
      });
    },
    []
  );

  const handleBuyOrSelectBall = useCallback(
    (id: BallStyleId, priceCoins: number, vipOnly?: boolean) => {
      setSaveData((prev) => {
        const wasUnlocked = prev.unlockedBalls.includes(id);
        const updated = purchaseBall(prev, id, priceCoins, vipOnly);
        if (!updated) return prev;
        if (wasUnlocked) soundEngine.playClick();
        else soundEngine.playTargetHit();
        return updated;
      });
    },
    []
  );

  const handleSubscribeVip = useCallback(() => {
    soundEngine.playGoalCelebration(false);
    setSaveData((prev) => activateVipSubscription(prev));
  }, []);

  const handleCancelVip = useCallback(() => {
    soundEngine.playClick();
    setSaveData((prev) => cancelVipSubscription(prev));
  }, []);

  const handleWatchAdRevive = useCallback(() => {
    soundEngine.playClick();
    if (saveData.vipSubscribed) {
      setScreen('PLAYING');
      engineRef.current?.reviveAfterTackle();
    } else {
      setPendingAdAction({ type: 'revive' });
    }
  }, [saveData.vipSubscribed]);

  const handleWatchAdForBall = useCallback(
    (ballId: BallStyleId) => {
      soundEngine.playClick();
      if (saveData.vipSubscribed) {
        soundEngine.playTargetHit();
        setSaveData((prev) => recordBallAdWatch(prev, ballId));
      } else {
        setPendingAdAction({ type: 'ball', ballId });
      }
    },
    [saveData.vipSubscribed]
  );

  const handleCompletePendingAd = useCallback(() => {
    if (!pendingAdAction) return;
    if (pendingAdAction.type === 'revive') {
      setPendingAdAction(null);
      setScreen('PLAYING');
      engineRef.current?.reviveAfterTackle();
    } else {
      const targetBall = pendingAdAction.ballId;
      soundEngine.playTargetHit();
      setSaveData((prev) => recordBallAdWatch(prev, targetBall));
      setPendingAdAction(null);
    }
  }, [pendingAdAction]);

  const handleClaimDailyGift = useCallback((): DailyGiftClaimResult | null => {
    const res = claimDailyGift(saveData);
    if (!res) return null;
    soundEngine.playGoalCelebration(false);
    setSaveData(res.saveData);
    return res;
  }, [saveData]);

  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      stageSelectOpen ||
      characterModalOpen ||
      settingsModalOpen ||
      vipModalOpen ||
      dailyGiftsModalOpen ||
      pendingAdAction !== null
    ) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyR' && !e.repeat) {
        e.preventDefault();
        handleRestartStage();
      } else if (e.code === 'KeyC' && !e.repeat) {
        e.preventDefault();
        if (engineRef.current) {
          soundEngine.playClick();
          setCameraMode(engineRef.current.toggleCameraMode());
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    screen,
    stageSelectOpen,
    characterModalOpen,
    settingsModalOpen,
    vipModalOpen,
    dailyGiftsModalOpen,
    pendingAdAction,
    handleRestartStage,
  ]);

  const strings = getStrings(saveData.language);
  const localizedTip = activeStageConfig.isDailyChallenge
    ? activeStageConfig.dailyModifier === 'no_dash'
      ? strings.dailyChallengeRuleNoDash
      : activeStageConfig.dailyModifier === 'strict_timer' &&
        activeStageConfig.strictTimeLimitSec !== undefined
      ? strings.dailyChallengeRuleStrictTimer(activeStageConfig.strictTimeLimitSec)
      : strings.dailyChallengeRuleProDribbles
    : activeStageConfig.isBonusCoinStage
    ? strings.bonusStageDesc
    : getLocalizedTip(
        activeStageConfig.stageNumber,
        activeStageConfig.environment.id,
        saveData.language
      );

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden bg-[#090611]"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      {screen === 'TITLE_MENU' ? (
        <TitleScreen
          saveData={saveData}
          onStartPlay={startStage}
          onStartDailyChallenge={handleStartDailyChallenge}
          onOpenStages={() => {
            soundEngine.playClick();
            setStageSelectOpen(true);
          }}
          onOpenCareer={() => {
            soundEngine.playClick();
            setCareerOpen(true);
          }}
          onOpenCharacter={() => {
            soundEngine.playClick();
            setCharacterModalOpen(true);
          }}
          onOpenDailyGifts={() => {
            soundEngine.playClick();
            setDailyGiftsModalOpen(true);
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setSettingsModalOpen(true);
          }}
          onOpenVip={() => {
            soundEngine.playClick();
            setVipModalOpen(true);
          }}
          onCycleSoundMode={handleCycleSoundMode}
        />
      ) : (
        <div className="relative w-full h-full">
          <div
            ref={mountRef}
            onContextMenu={(e) => e.preventDefault()}
            className="w-full h-full touch-none"
          />

          <GameHud
            hud={hud}
            totalCoins={saveData.coins}
            language={saveData.language}
            tip={localizedTip}
            soundMode={saveData.soundMode}
            cameraMode={cameraMode}
            onRestart={handleRestartStage}
            onPause={() => {
              soundEngine.playClick();
              setScreen('PAUSED');
            }}
            onOpenStages={() => {
              soundEngine.playClick();
              setStageSelectOpen(true);
            }}
            onOpenSettings={() => {
              soundEngine.playClick();
              setSettingsModalOpen(true);
            }}
            onCycleSoundMode={handleCycleSoundMode}
            onToggleCamera={() => {
              soundEngine.playClick();
              if (engineRef.current) {
                setCameraMode(engineRef.current.toggleCameraMode());
              }
            }}
            onDashClick={() => engineRef.current?.triggerDash()}
            onShotClick={() => engineRef.current?.triggerPowerShot()}
          />

          <GameModals
            screen={screen}
            language={saveData.language}
            stageNumber={activeStageConfig.stageNumber}
            isDailyChallenge={activeStageConfig.isDailyChallenge}
            vipSubscribed={saveData.vipSubscribed}
            clearSummary={clearSummary}
            onResume={() => {
              soundEngine.playClick();
              setScreen('PLAYING');
            }}
            onRetry={handleRestartStage}
            onWatchAdRevive={handleWatchAdRevive}
            onEnterBonusCoinStage={handleEnterBonusCoinStage}
            onNextStage={handleNextStage}
            onOpenStages={() => {
              soundEngine.playClick();
              setStageSelectOpen(true);
            }}
            onOpenCharacter={() => {
              soundEngine.playClick();
              setCharacterModalOpen(true);
            }}
            onOpenSettings={() => {
              soundEngine.playClick();
              setSettingsModalOpen(true);
            }}
            onOpenVip={() => {
              soundEngine.playClick();
              setVipModalOpen(true);
            }}
            onBackToTitle={() => {
              soundEngine.playClick();
              setScreen('TITLE_MENU');
            }}
          />
        </div>
      )}

      {careerOpen && <CareerHub onClose={() => setCareerOpen(false)} onPlayMatch={() => setFootballMatchOpen(true)} />}
      {footballMatchOpen && <FootballMatchPrototype onClose={() => setFootballMatchOpen(false)} />}

      {stageSelectOpen && (
        <StageSelectModal
          saveData={saveData}
          onSelectStage={startStage}
          onTogglePracticeUnlock={handleTogglePracticeUnlock}
          onClose={() => {
            soundEngine.playClick();
            setStageSelectOpen(false);
          }}
        />
      )}

      {characterModalOpen && (
        <CharacterModal
          language={saveData.language}
          coins={saveData.coins}
          vipSubscribed={saveData.vipSubscribed}
          selectedCharacter={saveData.selectedCharacter}
          selectedBallStyle={saveData.selectedBallStyle}
          unlockedCharacters={saveData.unlockedCharacters}
          unlockedBalls={saveData.unlockedBalls}
          ballAdProgress={saveData.ballAdProgress}
          onBuyOrSelectCharacter={handleBuyOrSelectCharacter}
          onBuyOrSelectBall={handleBuyOrSelectBall}
          onWatchAdForBall={handleWatchAdForBall}
          onOpenVip={() => {
            soundEngine.playClick();
            setVipModalOpen(true);
          }}
          onClose={() => {
            soundEngine.playClick();
            setCharacterModalOpen(false);
          }}
        />
      )}

      {settingsModalOpen && (
        <SettingsModal
          language={saveData.language}
          soundMode={saveData.soundMode}
          onSelectLanguage={handleSelectLanguage}
          onSelectSoundMode={handleSelectSoundMode}
          onClose={() => {
            soundEngine.playClick();
            setSettingsModalOpen(false);
          }}
        />
      )}

      {vipModalOpen && (
        <VipModal
          language={saveData.language}
          vipSubscribed={saveData.vipSubscribed}
          onSubscribe={handleSubscribeVip}
          onCancel={handleCancelVip}
          onClose={() => {
            soundEngine.playClick();
            setVipModalOpen(false);
          }}
        />
      )}

      {dailyGiftsModalOpen && (
        <DailyGiftsModal
          language={saveData.language}
          dailyGifts={saveData.dailyGifts}
          coins={saveData.coins}
          onClaimGift={handleClaimDailyGift}
          onClose={() => {
            soundEngine.playClick();
            setDailyGiftsModalOpen(false);
          }}
        />
      )}

      {pendingAdAction && (
        <AdRewardModal
          language={saveData.language}
          mode={pendingAdAction.type}
          ballName={
            pendingAdAction.type === 'ball'
              ? getStrings(saveData.language).balls[pendingAdAction.ballId]
              : undefined
          }
          nextProgress={
            pendingAdAction.type === 'ball'
              ? {
                  done: Math.min(
                    getBallStyleById(pendingAdAction.ballId).adRequired ?? 3,
                    (saveData.ballAdProgress?.[pendingAdAction.ballId] ?? 0) + 1
                  ),
                  req: getBallStyleById(pendingAdAction.ballId).adRequired ?? 3,
                }
              : undefined
          }
          onComplete={handleCompletePendingAd}
          onCancel={() => {
            soundEngine.playClick();
            setPendingAdAction(null);
          }}
        />
      )}

      <OfflineIndicator language={saveData.language} />
    </div>
  );
}
