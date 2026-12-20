import {
  BallStyleId,
  ChallengeType,
  CharacterId,
  EnvironmentId,
  LanguageCode,
  RarityTier,
} from './types';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  shortLabel: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'ar', nativeName: 'العربية', shortLabel: 'AR' },
  { code: 'en', nativeName: 'English', shortLabel: 'EN' },
  { code: 'fr', nativeName: 'Français', shortLabel: 'FR' },
  { code: 'es', nativeName: 'Español', shortLabel: 'ES' },
  { code: 'de', nativeName: 'Deutsch', shortLabel: 'DE' },
  { code: 'tr', nativeName: 'Türkçe', shortLabel: 'TR' },
];

export interface UIStrings {
  gameTitle: string;
  titleSubtitle: string;
  titleDesc: string;
  stagesProgress: (done: number) => string;
  starsProgress: (stars: number) => string;
  totalScoreLabel: string;
  coinsLabel: string;
  coinsCount: (n: number) => string;
  startStage1: string;
  continueStage: (n: number) => string;
  playerLabel: (name: string) => string;
  stagesBtn: string;
  settingsBtn: string;
  vipBtn: string;
  vipActiveBadge: string;
  controlsHint: string;
  secUnit: string;
  ptsUnit: string;
  stageOf200: (n: number) => string;
  timeLabel: string;
  dribblesLabel: string;
  challengePrefix: string;
  dashBtn: string;
  shootBtn: string;
  restartTitle: string;
  pauseTitle: string;
  muteToggleTitle: string;
  cameraFollowLabel: string;
  cameraFullPitchLabel: string;
  pausedHeader: string;
  stageXof200: (n: number) => string;
  resumeBtn: string;
  restartStageBtn: string;
  changePlayerBtn: string;
  stageMapBtn: string;
  mainMenuBtn: string;
  tackledHeader: string;
  tackledDesc: (n: number) => string;
  tryAgainBtn: string;
  switchPlayerBtn: string;
  changeStageBtn: string;
  goalHeader: string;
  goalPointsRow: (sec: string) => string;
  dribblePointsRow: (count: number) => string;
  goldenTargetsRow: string;
  powerShotBonusRow: string;
  stageChallengeRow: (label: string) => string;
  totalStageScoreRow: string;
  matchCoinsRow: string;
  dribbleCoinsRow: (count: number) => string;
  totalCoinsEarnedRow: string;
  nextStageBtn: (n: number) => string;
  retryShortBtn: string;
  stagesShortBtn: string;
  campaignCompleteHeader: string;
  campaignCompleteDesc: string;
  campaignScoreNote: (pts: number) => string;
  browse200Btn: string;
  stageMapTitle: string;
  highestUnlocked: (n: number) => string;
  previewAllOn: string;
  previewAllOff: string;
  closeLabel: string;
  characterModalTitle: string;
  characterModalSubtitle: string;
  chooseStriker: string;
  ballStyleTitle: string;
  confirmSelection: string;
  statSpeed: string;
  statDribbling: string;
  statShooting: string;
  tiers: Record<RarityTier, string>;
  buyForCoins: (price: number) => string;
  ownedLabel: string;
  equippedLabel: string;
  notEnoughCoins: (need: number) => string;
  vipLockedLabel: string;
  vipBannerCta: string;
  // VIP Subscription Modal
  vipTitle: string;
  vipPriceLine: string;
  vipSubtitle: string;
  vipBenefitNoAds: string;
  vipBenefitPrevChars: string;
  vipBenefitVipChar: string;
  vipBenefitVipBalls: string;
  vipBenefitBonusCoins: string;
  vipSubscribeBtn: string;
  vipActiveStatus: string;
  vipCancelBtn: string;
  dailyGiftsBtn: string;
  dailyGiftReadyBadge: string;
  dailyGiftsTitle: string;
  dailyGiftsSubtitle: string;
  dailyGiftDayLabel: (day: number) => string;
  dailyGiftClaimBtn: (day: number) => string;
  dailyGiftClaimedLabel: string;
  dailyGiftNextLabel: string;
  dailyGiftLockedLabel: string;
  dailyGiftComeBackTomorrow: string;
  dailyGiftGrandLabel: string;
  dailyGiftClaimedBanner: (coins: number, bonusItem?: string) => string;
  statsTitle: string;
  statsGoalsLabel: string;
  statsDistanceLabel: string;
  statsDribbleRateLabel: string;
  metersUnit: string;
  kmUnit: string;
  bonusStageBadge: string;
  bonusStageDesc: string;
  nextBonusStageBtn: string;
  bonusCoinsRow: string;
  watchAdReviveBtn: string;
  vipFreeReviveBtn: string;
  adModalTitleRevive: string;
  adModalTitleBall: string;
  adModalWatching: (sec: number) => string;
  adModalReady: string;
  adModalClaimReviveBtn: string;
  adModalClaimBallBtn: (done: number, req: number) => string;
  adModalCancelBtn: string;
  watchAdForBallBtn: (done: number, req: number) => string;
  vipUnlockBallFreeBtn: string;
  vipNote: string;
  adBannerLabel: string;
  adBannerRemoveBtn: string;
  // Settings Modal
  settingsTitle: string;
  settingsSubtitle: string;
  languageSection: string;
  soundModeSection: string;
  soundLoudTitle: string;
  soundLoudDesc: string;
  soundVibrateTitle: string;
  soundVibrateDesc: string;
  soundMutedTitle: string;
  soundMutedDesc: string;
  vibrateUnsupportedNote: string;
  doneBtn: string;
  // Canvas Callouts
  calloutDribble: (pts: number) => string;
  calloutDashDribble: (pts: number) => string;
  calloutSuperShield: string;
  calloutTarget: string;
  calloutTackled: string;
  calloutPowerGoal: string;
  calloutGoal: string;
  calloutTimeUp: string;
  pressEShootHint: string;
  shotActiveHint: string;
  dailyChallengeTitle: string;
  dailyChallengeDoubleCoins: string;
  dailyChallengeStageTag: (n: number) => string;
  dailyChallengeCompletedLabel: string;
  dailyChallengePlayAgain: string;
  dailyChallengeStartBtn: string;
  dailyChallengeRuleNoDash: string;
  dailyChallengeRuleStrictTimer: (sec: number) => string;
  dailyChallengeRuleProDribbles: string;
  dailyChallengeBonusMultiplierRow: string;
  dailyChallengeTackledDesc: (n: number) => string;
  lockedLabel: string;
  chapters: string[];
  chapterRange: (start: number, end: number) => string;
  environments: Record<EnvironmentId, { name: string; desc: string }>;
  characters: Record<CharacterId, { name: string; nickname: string; trait: string }>;
  balls: Record<BallStyleId, string>;
}

const STRINGS: Record<LanguageCode, UIStrings> = {
  ar: {
    gameTitle: 'هدف المراوغة',
    titleSubtitle: '٢٠٠ مرحلة · ٦ بيئات · متجر وشخصيات VIP',
    titleDesc:
      'اربح 15 عملة عند كل مباراة و5 عملات عند كل مراوغة! افتح الكرات اللامعة، شخصية VIP الخارقة، وألغِ الإعلانات باشتراك VIP.',
    stagesProgress: (d) => `${d} / 200 مرحلة`,
    starsProgress: (s) => `${s} / 600 نجمة`,
    totalScoreLabel: 'النقاط',
    coinsLabel: 'العملات',
    coinsCount: (n) => `${n} عملة`,
    startStage1: 'ابدأ اللعب (المرحلة 1)',
    continueStage: (n) => `واصل المرحلة ${n}`,
    playerLabel: (name) => `المتجر واللاعب: ${name}`,
    stagesBtn: 'المراحل (200)',
    settingsBtn: 'الإعدادات',
    vipBtn: 'اشتراك VIP · $2.99',
    vipActiveBadge: 'عضوية VIP نشطة',
    controlsHint:
      'التحريك: WASD أو الأسهم أو السحب · مراوغة خاطفة: مسافة (Space) · تسديد: E · إيقاف: Esc',
    secUnit: 'ث',
    ptsUnit: 'ن',
    stageOf200: (n) => `المرحلة ${n}/200`,
    timeLabel: 'الزمن',
    dribblesLabel: 'مراوغات',
    challengePrefix: 'التحدي',
    dashBtn: 'مراوغة',
    shootBtn: 'تسديد',
    restartTitle: 'إعادة المرحلة (R)',
    pauseTitle: 'إيقاف مؤقت (Esc)',
    muteToggleTitle: 'تبديل وضع الصوت',
    cameraFollowLabel: 'تتبع اللاعب (C)',
    cameraFullPitchLabel: 'الملعب كاملاً (C)',
    pausedHeader: 'إيقاف مؤقت',
    stageXof200: (n) => `المرحلة ${n} من 200`,
    resumeBtn: 'متابعة اللعب',
    restartStageBtn: 'إعادة المرحلة',
    changePlayerBtn: 'متجر اللاعبين والكرات',
    stageMapBtn: 'خريطة المراحل',
    mainMenuBtn: 'القائمة الرئيسية',
    tackledHeader: 'تم قطع الكرة!',
    tackledDesc: (n) =>
      `اعترضك المدافع في المرحلة ${n}. جرّب المراوغة الخاطفة أو التسديد البعيد.`,
    tryAgainBtn: 'حاول مجدداً (Enter)',
    switchPlayerBtn: 'المتجر واللاعبين',
    changeStageBtn: 'تغيير المرحلة',
    goalHeader: 'هدف رائع!',
    goalPointsRow: (sec) => `نقاط الهدف (${sec} ث)`,
    dribblePointsRow: (c) => `نقاط المراوغات (${c})`,
    goldenTargetsRow: 'الأهداف الذهبية',
    powerShotBonusRow: 'مكافأة التسديدة الصاروخية',
    stageChallengeRow: (l) => `التحدي: ${l}`,
    totalStageScoreRow: 'إجمالي نقاط المرحلة',
    matchCoinsRow: 'مكافأة الفوز بالمباراة',
    dribbleCoinsRow: (c) => `عملات المراوغات (${c} × 5)`,
    totalCoinsEarnedRow: 'العملات المكتسبة',
    nextStageBtn: (n) => `المرحلة التالية (${n})`,
    retryShortBtn: 'إعادة',
    stagesShortBtn: 'المراحل',
    campaignCompleteHeader: 'بطل الـ 200 مرحلة!',
    campaignCompleteDesc: 'أتممت جميع المراحل الـ 200 وسجّلت هدف الفوز في النهائي الكبير!',
    campaignScoreNote: (p) => `حصلت في النهائي على ${p} نقطة.`,
    browse200Btn: 'استعراض المراحل الـ 200',
    stageMapTitle: 'خريطة الـ 200 مرحلة',
    highestUnlocked: (n) => `أعلى مرحلة مفتوحة: ${n} / 200`,
    previewAllOn: 'وضع المعاينة: الكل مفتوح',
    previewAllOff: 'فتح الكل للتجربة',
    closeLabel: 'إغلاق',
    characterModalTitle: 'متجر اللاعبين والكرات',
    characterModalSubtitle: 'عادي · مميز · خارق · وباقة VIP الحصرية',
    chooseStriker: 'الشخصيات (عادي 50 · مميز 80 · خارق 150 · VIP)',
    ballStyleTitle: 'الكرات (عادي 20 · مميز 40 · خارق 80 · كرات VIP اللامعة)',
    confirmSelection: 'اعتماد واللعب',
    statSpeed: 'السرعة',
    statDribbling: 'المراوغة',
    statShooting: 'التسديد',
    tiers: {
      starter: 'أساسي',
      normal: 'عادي',
      special: 'مميز',
      super: 'خارق',
      vip: 'VIP حصري',
      ad_reward: 'مكافأة إعلانات (3)',
    },
    buyForCoins: (p) => `شراء (${p} عملة)`,
    ownedLabel: 'مملوك — اضغط للاختيار',
    equippedLabel: 'مختار حالياً',
    notEnoughCoins: (need) => `ينقصك ${need} عملة`,
    vipLockedLabel: 'حصري باشتراك VIP ($2.99/شهر)',
    vipBannerCta: 'اشترك بـ $2.99/شهر',
    vipTitle: 'عضوية VIP الشهرية',
    vipPriceLine: '$2.99 / شهرياً',
    vipSubtitle: 'احصل على كل الامتيازات الحصرية وأزل الإعلانات فوراً',
    vipBenefitNoAds: 'إلغاء جميع الإعلانات بين المراحل نهائياً',
    vipBenefitPrevChars: 'فتح جميع الشخصيات السابقة فوراً (زيد، فهد، طارق، صقر، الأسطورة زين)',
    vipBenefitVipChar: 'فتح شخصية «الشخصيات VIP» الخارقة بدرع الصدمة وجذب الأهداف',
    vipBenefitVipBalls: 'فتح 3 «كرات VIP» لامعة متوهجة بتأثير ضوئي خاص',
    vipBenefitBonusCoins: '+100 عملة إضافية هدية عند التفعيل',
    vipSubscribeBtn: 'تفعيل الاشتراك الآن ($2.99 / شهر)',
    vipActiveStatus: 'اشتراك VIP نشط حالياً — جميع المزايا مفتوحة',
    vipCancelBtn: 'إلغاء الاشتراك',
    dailyGiftsBtn: 'الهدايا اليومية',
    dailyGiftReadyBadge: 'هدية اليوم',
    dailyGiftsTitle: 'الهدايا اليومية · 7 أيام',
    dailyGiftsSubtitle: 'ادخل يومياً لاستلام العملات المجانية والكرات واللاعبين طوال 7 أيام.',
    dailyGiftDayLabel: (day) => `اليوم ${day}`,
    dailyGiftClaimBtn: (day) => `استلام هدية اليوم ${day}`,
    dailyGiftClaimedLabel: 'تم الاستلام',
    dailyGiftNextLabel: 'متاحة الآن',
    dailyGiftLockedLabel: 'قريباً',
    dailyGiftComeBackTomorrow: 'تم استلام هدية اليوم! عد غداً لاستلام الهدية التالية.',
    dailyGiftGrandLabel: 'الجائزة الكبرى',
    dailyGiftClaimedBanner: (coins, item) =>
      item ? `حصلت على +${coins} عملة و${item}!` : `حصلت على +${coins} عملة!`,
    statsTitle: 'إحصائيات اللاعب',
    statsGoalsLabel: 'الأهداف',
    statsDistanceLabel: 'المسافة',
    statsDribbleRateLabel: 'نجاح المراوغة',
    metersUnit: 'م',
    kmUnit: 'كم',
    bonusStageBadge: 'مرحلة مكافأة إضافية · مليئة بالعملات',
    bonusStageDesc: 'بدون حارس أو مدافعين! اجمع العملات الذهبية في الملعب وسجل الهدف.',
    nextBonusStageBtn: 'ادخل مرحلة العملات الإضافية!',
    bonusCoinsRow: 'عملات المرحلة المجمعة',
    watchAdReviveBtn: 'شاهد إعلان وأكمل اللعب',
    vipFreeReviveBtn: 'متابعة فورية (VIP بدون إعلانات)',
    adModalTitleRevive: 'إكمال اللعب من نفس النقطة',
    adModalTitleBall: 'فتح الكرة عبر الإعلانات',
    adModalWatching: (sec) => `جارٍ عرض الإعلان... ${sec} ث`,
    adModalReady: 'انتهى الإعلان — مكافأتك جاهزة!',
    adModalClaimReviveBtn: 'إكمال المباراة الآن',
    adModalClaimBallBtn: (done, req) => `استلام التقدم (${done}/${req})`,
    adModalCancelBtn: 'إلغاء',
    watchAdForBallBtn: (done, req) => `شاهد إعلان (${done}/${req})`,
    vipUnlockBallFreeBtn: 'افتح فوراً (VIP)',
    vipNote: 'محاكاة اشتراك داخل المتصفح لحفظ حالة VIP محلياً دون أي خصم بنكي فعلي.',
    adBannerLabel: 'استراحة إعلانية · اشترك في VIP لإزالة الإعلانات وفتح كل الشخصيات',
    adBannerRemoveBtn: 'إزالة ($2.99)',
    settingsTitle: 'الإعدادات',
    settingsSubtitle: 'اختر لغة اللعبة ووضع الصوت أو الاهتزاز',
    languageSection: 'لغة اللعبة',
    soundModeSection: 'وضع الصوت',
    soundLoudTitle: 'صوت مرتفع',
    soundLoudDesc: 'تشغيل المؤثرات الصوتية الكاملة للركل والمراوغة والأهداف',
    soundVibrateTitle: 'اهتزاز فقط',
    soundVibrateDesc: 'كتم الصوت واستخدام نبضات الاهتزاز عند المراوغة والهدف',
    soundMutedTitle: 'صامت',
    soundMutedDesc: 'إيقاف كل من الصوت والاهتزاز تماماً',
    vibrateUnsupportedNote: 'ملاحظة: الاهتزاز يعمل على الهواتف والأجهزة الداعمة له.',
    doneBtn: 'حفظ وإغلاق',
    calloutDribble: (p) => `مراوغة! +${p} · +5 عملات`,
    calloutDashDribble: (p) => `مراوغة خاطفة! +${p} · +5 عملات`,
    calloutSuperShield: 'قوة VIP الخارقة! +300',
    calloutTarget: '+200 هدف ذهبي!',
    calloutTackled: 'تم قطع الكرة!',
    calloutPowerGoal: 'هدف صاروخي!',
    calloutGoal: 'هدف رائع!',
    calloutTimeUp: 'انتهى الوقت!',
    pressEShootHint: 'E للتسديد',
    shotActiveHint: 'تسديدة!',
    dailyChallengeTitle: 'تحدي اليوم',
    dailyChallengeDoubleCoins: '2× عملات',
    dailyChallengeStageTag: (n) => `مرحلة عشوائية #${n}`,
    dailyChallengeCompletedLabel: 'أُنجز اليوم',
    dailyChallengePlayAgain: 'العب مجدداً',
    dailyChallengeStartBtn: 'ابدأ التحدي',
    dailyChallengeRuleNoDash: 'شرط صعب: ممنوع المراوغة الخاطفة (Space) + دفاع سريع',
    dailyChallengeRuleStrictTimer: (sec) => `شرط صعب: سجّل خلال ${sec.toFixed(1)} ث قبل نفاد الوقت`,
    dailyChallengeRuleProDribbles: 'شرط صعب: ممنوع التسديد البعيد (E) + دفاع مشدد',
    dailyChallengeBonusMultiplierRow: 'مكافأة تحدي اليوم المضاعفة (×2)',
    dailyChallengeTackledDesc: (n) => `فشلت محاولة تحدي اليوم في المرحلة ${n}. أعد المحاولة لكسب ضعف العملات!`,
    lockedLabel: 'مقفل',
    chapters: [
      'حي البداية',
      'دوري الأكاديمية',
      'ملعب المدينة',
      'كأس التحدي',
      'دوري المحترفين',
      'الكأس القارية',
      'دوري الأبطال',
      'نهائي العالم',
    ],
    chapterRange: (s, e) => `المراحل ${s} – ${e}`,
    environments: {
      classic_turf: { name: 'صيف مشمس', desc: 'ملعب صيفي مشمس وعشب حيوي متوازن' },
      country_farm: { name: 'المزرعة', desc: 'ملعب ريفي في مزرعة خضراء مشمسة' },
      ice_rink: { name: 'الشتاء الثلجي', desc: 'شتاء مثلج وانزلاق جليدي سريع' },
      rainy_storm: { name: 'الممطر', desc: 'أرضية زلقة وانزلاق أطول للكرة' },
      beach_sand: { name: 'الشاطئ', desc: 'رمال صيفية ونسيم بحري' },
      night_floodlit: { name: 'الليلي', desc: 'عشب احترافي سريع الاستجابة' },
      futsal_court: { name: 'الفوتسال', desc: 'باركيه سريع وارتدادات حادة' },
    },
    characters: {
      kareem: {
        name: 'كريم المتوازن',
        nickname: 'أساسي',
        trait: 'أداء متوازن في كل البيئات مع مكافأة +10% للنقاط',
      },
      zaid: {
        name: 'زيد النشيط',
        nickname: 'عادي',
        trait: 'انطلاقة خفيفة وتوازن جيد في المراوغات السريعة',
      },
      fahd: {
        name: 'فهد البرق',
        nickname: 'مميز',
        trait: 'سرعة قصوى عالية وانطلاقة خاطفة لاختراق المساحات',
      },
      tariq: {
        name: 'طارق المايسترو',
        nickname: 'مميز',
        trait: 'التفاف حاد، مراوغة خاطفة أسرع، وتحكم فائق بالكرة',
      },
      saqr: {
        name: 'صقر المدفع',
        nickname: 'خارق',
        trait: 'تسديدات صاروخية خارقة وارتداد قوي مع سرعة متقدمة',
      },
      legend: {
        name: 'الأسطورة زين',
        nickname: 'خارق',
        trait: 'قدرات خارقة شاملة في السرعة والمراوغة والتسديد مع +20% نقاط',
      },
      vip_titan: {
        name: 'الشخصيات VIP',
        nickname: 'قوة خارقة',
        trait: 'قوة خارقة: درع الصدمة يبعد المدافعين عند المراوغة ويجذب الأهداف الذهبية (+25% نقاط)',
      },
    },
    balls: {
      classic: 'الكلاسيكية',
      street: 'كرة الشارع',
      turf_pro: 'كرة الملعب الأخضر',
      champions: 'النخبة الذهبية',
      ice: 'الكرة الجليدية',
      flame: 'النارية الخارقة',
      nova: 'النجم الخارق',
      vip_diamond: 'كرة VIP الماسية اللامعة',
      vip_gold: 'كرة VIP الذهبية اللامعة',
      vip_emerald: 'كرة VIP الزمردية اللامعة',
      ad_neon_pulse: 'كرة النيون الصاعق',
      ad_royal_ruby: 'كرة الياقوت الملكي',
      ad_cosmic_star: 'كرة النجم الكوني',
    },
  },

  en: {
    gameTitle: 'Goal Dribble',
    titleSubtitle: '200 Stages · 6 Arenas · VIP Pass & Shop',
    titleDesc:
      'Earn 15 coins per match and 5 per dribble! Unlock shiny VIP balls, the Superpower VIP character, and remove ads with VIP.',
    stagesProgress: (d) => `${d} / 200 Stages`,
    starsProgress: (s) => `${s} / 600 Stars`,
    totalScoreLabel: 'Score',
    coinsLabel: 'Coins',
    coinsCount: (n) => `${n} coins`,
    startStage1: 'Start Game (Stage 1)',
    continueStage: (n) => `Continue Stage ${n}`,
    playerLabel: (name) => `Shop & Player: ${name}`,
    stagesBtn: 'Stages (200)',
    settingsBtn: 'Settings',
    vipBtn: 'VIP Pass · $2.99',
    vipActiveBadge: 'VIP Active',
    controlsHint:
      'Move: WASD / Arrows / Drag · Dash: Space · Shoot: E · Pause: Esc',
    secUnit: 's',
    ptsUnit: 'pts',
    stageOf200: (n) => `Stage ${n}/200`,
    timeLabel: 'Time',
    dribblesLabel: 'Dribbles',
    challengePrefix: 'Goal',
    dashBtn: 'Dash',
    shootBtn: 'Shoot',
    restartTitle: 'Restart Stage (R)',
    pauseTitle: 'Pause (Esc)',
    muteToggleTitle: 'Toggle Sound Mode',
    cameraFollowLabel: 'Follow Player',
    cameraFullPitchLabel: 'Full Pitch',
    pausedHeader: 'Paused',
    stageXof200: (n) => `Stage ${n} of 200`,
    resumeBtn: 'Resume Play',
    restartStageBtn: 'Restart Stage',
    changePlayerBtn: 'Player & Ball Shop',
    stageMapBtn: 'Stage Map',
    mainMenuBtn: 'Main Menu',
    tackledHeader: 'Tackled!',
    tackledDesc: (n) =>
      `A defender intercepted you in Stage ${n}. Try a quick dash or a long-range power shot.`,
    tryAgainBtn: 'Try Again (Enter)',
    switchPlayerBtn: 'Shop & Players',
    changeStageBtn: 'Change Stage',
    goalHeader: 'Great Goal!',
    goalPointsRow: (sec) => `Goal Scored (${sec}s)`,
    dribblePointsRow: (c) => `Dribble Points (${c})`,
    goldenTargetsRow: 'Golden Targets',
    powerShotBonusRow: 'Power Shot Bonus',
    stageChallengeRow: (l) => `Challenge: ${l}`,
    totalStageScoreRow: 'Total Stage Score',
    matchCoinsRow: 'Match Win Reward',
    dribbleCoinsRow: (c) => `Dribble Coins (${c} × 5)`,
    totalCoinsEarnedRow: 'Coins Earned',
    nextStageBtn: (n) => `Next Stage (${n})`,
    retryShortBtn: 'Retry',
    stagesShortBtn: 'Stages',
    campaignCompleteHeader: 'Champion of 200 Stages!',
    campaignCompleteDesc:
      'You conquered all 200 stages and scored the winning goal in the Grand Final!',
    campaignScoreNote: (p) => `Final stage score: ${p} pts.`,
    browse200Btn: 'Browse 200 Stages',
    stageMapTitle: '200-Stage Map',
    highestUnlocked: (n) => `Highest Unlocked: ${n} / 200`,
    previewAllOn: 'Preview Mode: All Unlocked',
    previewAllOff: 'Unlock All to Preview',
    closeLabel: 'Close',
    characterModalTitle: 'Player & Ball Shop',
    characterModalSubtitle: 'Normal · Special · Super · Exclusive VIP',
    chooseStriker: 'Characters (Normal 50 · Special 80 · Super 150 · VIP)',
    ballStyleTitle: 'Balls (Normal 20 · Special 40 · Super 80 · Shiny VIP)',
    confirmSelection: 'Equip & Close',
    statSpeed: 'Speed',
    statDribbling: 'Dribbling',
    statShooting: 'Shot Power',
    tiers: {
      starter: 'Starter',
      normal: 'Normal',
      special: 'Special',
      super: 'Super',
      vip: 'VIP Exclusive',
      ad_reward: '3-Ad Unlock',
    },
    buyForCoins: (p) => `Buy (${p} coins)`,
    ownedLabel: 'Owned — Tap to equip',
    equippedLabel: 'Equipped',
    notEnoughCoins: (need) => `Need ${need} more coins`,
    vipLockedLabel: 'VIP Subscription ($2.99/mo)',
    vipBannerCta: 'Subscribe $2.99/mo',
    vipTitle: 'VIP Monthly Pass',
    vipPriceLine: '$2.99 / month',
    vipSubtitle: 'Remove ads and unlock all exclusive VIP & roster characters',
    vipBenefitNoAds: 'Remove all inter-stage ad banners permanently',
    vipBenefitPrevChars: 'Unlock all previously listed characters immediately (Zaid, Fahd, Tariq, Saqr, Legend)',
    vipBenefitVipChar: 'Unlock Superpower VIP Character with Shockwave Shield & target magnet',
    vipBenefitVipBalls: 'Unlock 3 Shiny Luminous VIP Balls with prismatic trails',
    vipBenefitBonusCoins: '+100 bonus coins on activation',
    vipSubscribeBtn: 'Subscribe Now ($2.99 / month)',
    vipActiveStatus: 'VIP Subscription Active — All Perks Unlocked',
    vipCancelBtn: 'Cancel Subscription',
    dailyGiftsBtn: 'Daily Gifts',
    dailyGiftReadyBadge: 'Ready',
    dailyGiftsTitle: '7-Day Daily Gifts',
    dailyGiftsSubtitle: 'Return each day for 7 days to claim bonus coins, balls, and characters.',
    dailyGiftDayLabel: (day) => `Day ${day}`,
    dailyGiftClaimBtn: (day) => `Claim Day ${day} Gift`,
    dailyGiftClaimedLabel: 'Claimed',
    dailyGiftNextLabel: 'Ready Now',
    dailyGiftLockedLabel: 'Upcoming',
    dailyGiftComeBackTomorrow: "Today's gift claimed! Come back tomorrow for the next reward.",
    dailyGiftGrandLabel: 'Grand Prize',
    dailyGiftClaimedBanner: (coins, item) =>
      item ? `Received +${coins} coins & ${item}!` : `Received +${coins} coins!`,
    statsTitle: 'Player Stats',
    statsGoalsLabel: 'Goals',
    statsDistanceLabel: 'Distance',
    statsDribbleRateLabel: 'Dribble Rate',
    metersUnit: 'm',
    kmUnit: 'km',
    bonusStageBadge: 'Bonus Coin Stage · Open Goal',
    bonusStageDesc: 'No goalkeeper, no defenders! Collect pitch coins and score freely.',
    nextBonusStageBtn: 'Enter Bonus Coin Stage!',
    bonusCoinsRow: 'Stage Coins Collected',
    watchAdReviveBtn: 'Watch Ad & Continue',
    vipFreeReviveBtn: 'Continue Instantly (VIP Ad-Free)',
    adModalTitleRevive: 'Continue Current Match',
    adModalTitleBall: 'Unlock Ball via Rewarded Ads',
    adModalWatching: (sec) => `Watching ad... ${sec}s`,
    adModalReady: 'Ad finished — Claim your reward!',
    adModalClaimReviveBtn: 'Resume Match Now',
    adModalClaimBallBtn: (done, req) => `Claim Progress (${done}/${req})`,
    adModalCancelBtn: 'Cancel',
    watchAdForBallBtn: (done, req) => `Watch Ad (${done}/${req})`,
    vipUnlockBallFreeBtn: 'Unlock Free (VIP)',
    vipNote: 'Client-side preview subscription persisted locally with no real payment charge.',
    adBannerLabel: 'Ad Break · Upgrade to VIP to remove ads and unlock all characters',
    adBannerRemoveBtn: 'Remove ($2.99)',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Choose your language and audio or vibration mode',
    languageSection: 'Language',
    soundModeSection: 'Sound Mode',
    soundLoudTitle: 'Loud Sound',
    soundLoudDesc: 'Full audio effects for kicks, dribbles, whistles, and goals',
    soundVibrateTitle: 'Vibration Only',
    soundVibrateDesc: 'Silent audio with haptic vibration pulses on key actions',
    soundMutedTitle: 'Muted',
    soundMutedDesc: 'Disable both audio effects and vibration',
    vibrateUnsupportedNote: 'Note: Vibration requires a supported mobile device.',
    doneBtn: 'Save & Close',
    calloutDribble: (p) => `Dribble! +${p} · +5🪙`,
    calloutDashDribble: (p) => `Skill Dash! +${p} · +5🪙`,
    calloutSuperShield: 'VIP Superpower! +300',
    calloutTarget: '+200 Target!',
    calloutTackled: 'Tackled!',
    calloutPowerGoal: 'Power Goal!',
    calloutGoal: 'GOAL!',
    calloutTimeUp: 'Time Up!',
    pressEShootHint: 'Press E',
    shotActiveHint: 'Shot!',
    dailyChallengeTitle: 'Daily Challenge',
    dailyChallengeDoubleCoins: '2× Coins',
    dailyChallengeStageTag: (n) => `Random Stage #${n}`,
    dailyChallengeCompletedLabel: 'Completed Today',
    dailyChallengePlayAgain: 'Play Again',
    dailyChallengeStartBtn: 'Start Challenge',
    dailyChallengeRuleNoDash: 'Hard Rule: Dash Disabled + Faster Defenders',
    dailyChallengeRuleStrictTimer: (sec) => `Hard Rule: Score within ${sec.toFixed(1)}s countdown`,
    dailyChallengeRuleProDribbles: 'Hard Rule: Shooting (E) Locked + Extra Elite Defense',
    dailyChallengeBonusMultiplierRow: 'Daily Challenge Coin Multiplier (×2)',
    dailyChallengeTackledDesc: (n) => `Daily Challenge attempt failed in Stage ${n}. Try again for 2× coins!`,
    lockedLabel: 'Locked',
    chapters: [
      'Starter Turf',
      'Academy League',
      'City Stadium',
      'Challenge Cup',
      'Pro League',
      'Continental Cup',
      'Champions Arena',
      'World Final',
    ],
    chapterRange: (s, e) => `Stages ${s} – ${e}`,
    environments: {
      classic_turf: { name: 'Sunny Summer', desc: 'Bright summer sunshine and lush grass' },
      country_farm: { name: 'Farm Pitch', desc: 'Countryside farm meadow with wooden rails' },
      ice_rink: { name: 'Winter Snow', desc: 'Snowy alpine field with fast ice glide' },
      rainy_storm: { name: 'Rainy', desc: 'Slick wet grass with longer ball glide' },
      beach_sand: { name: 'Beach', desc: 'Warm sand drag with coastal crosswind' },
      night_floodlit: { name: 'Night', desc: 'Fast responsive pro night pitch' },
      futsal_court: { name: 'Futsal', desc: 'Hardwood floor with sharp wall bounces' },
    },
    characters: {
      kareem: {
        name: 'Kareem Balanced',
        nickname: 'Starter',
        trait: 'Balanced across all surfaces with +10% score bonus',
      },
      zaid: {
        name: 'Zaid Agile',
        nickname: 'Normal',
        trait: 'Nimble acceleration and steady dribbling control',
      },
      fahd: {
        name: 'Fahd Lightning',
        nickname: 'Special',
        trait: 'Highest top speed and explosive sprint acceleration',
      },
      tariq: {
        name: 'Tariq Maestro',
        nickname: 'Special',
        trait: 'Sharpest cuts, faster dash recharge, elite ball control',
      },
      saqr: {
        name: 'Saqr Cannon',
        nickname: 'Super',
        trait: 'Massive power-shot velocity and strong board rebounds',
      },
      legend: {
        name: 'Legend Zain',
        nickname: 'Super',
        trait: 'Super all-around speed, dribbling & shot power with +20% score',
      },
      vip_titan: {
        name: 'VIP Characters',
        nickname: 'Superpower',
        trait: 'Superpower: Shockwave Shield knocks defenders back on Dash & pulls golden targets (+25% pts)',
      },
    },
    balls: {
      classic: 'Classic',
      street: 'Street Pro',
      turf_pro: 'Emerald Turf',
      champions: 'Golden Elite',
      ice: 'Glacier Ice',
      flame: 'Super Flame',
      nova: 'Super Nova',
      vip_diamond: 'Shiny VIP Diamond',
      vip_gold: 'Shiny VIP Gold',
      vip_emerald: 'Shiny VIP Emerald',
      ad_neon_pulse: 'Neon Pulse Ball',
      ad_royal_ruby: 'Royal Ruby Ball',
      ad_cosmic_star: 'Cosmic Star Ball',
    },
  },

  fr: {
    gameTitle: 'Goal Dribble',
    titleSubtitle: '200 Niveaux · 6 Terrains · Pass VIP',
    titleDesc:
      'Gagnez 15 pièces par victoire et 5 par dribble ! Débloquez les ballons VIP brillants et le personnage VIP à super-pouvoir.',
    stagesProgress: (d) => `${d} / 200 Niveaux`,
    starsProgress: (s) => `${s} / 600 Étoiles`,
    totalScoreLabel: 'Score',
    coinsLabel: 'Pièces',
    coinsCount: (n) => `${n} pièces`,
    startStage1: 'Commencer (Niveau 1)',
    continueStage: (n) => `Continuer Niveau ${n}`,
    playerLabel: (name) => `Boutique : ${name}`,
    stagesBtn: 'Niveaux (200)',
    settingsBtn: 'Paramètres',
    vipBtn: 'Pass VIP · 2,99 $',
    vipActiveBadge: 'VIP Actif',
    controlsHint:
      'Déplacer : WASD / Flèches / Glisser · Dribble : Espace · Tir : E · Pause : Échap',
    secUnit: 's',
    ptsUnit: 'pts',
    stageOf200: (n) => `Niv. ${n}/200`,
    timeLabel: 'Temps',
    dribblesLabel: 'Dribbles',
    challengePrefix: 'Défi',
    dashBtn: 'Dribble',
    shootBtn: 'Tirer',
    restartTitle: 'Recommencer (R)',
    pauseTitle: 'Pause (Échap)',
    muteToggleTitle: 'Changer le mode audio',
    cameraFollowLabel: 'Suivre le joueur',
    cameraFullPitchLabel: 'Terrain complet',
    pausedHeader: 'Pause',
    stageXof200: (n) => `Niveau ${n} sur 200`,
    resumeBtn: 'Reprendre',
    restartStageBtn: 'Recommencer',
    changePlayerBtn: 'Boutique Joueurs & Ballons',
    stageMapBtn: 'Carte des Niveaux',
    mainMenuBtn: 'Menu Principal',
    tackledHeader: 'Ballon Intercepté !',
    tackledDesc: (n) =>
      `Un défenseur vous a stoppé au niveau ${n}. Utilisez le dribble rapide ou un tir puissant.`,
    tryAgainBtn: 'Réessayer (Entrée)',
    switchPlayerBtn: 'Boutique',
    changeStageBtn: 'Changer de Niveau',
    goalHeader: 'But Magnifique !',
    goalPointsRow: (sec) => `But marqué (${sec}s)`,
    dribblePointsRow: (c) => `Points de dribble (${c})`,
    goldenTargetsRow: 'Cibles Dorées',
    powerShotBonusRow: 'Bonus Tir Puissant',
    stageChallengeRow: (l) => `Défi : ${l}`,
    totalStageScoreRow: 'Score Total du Niveau',
    matchCoinsRow: 'Récompense de Victoire',
    dribbleCoinsRow: (c) => `Pièces de dribble (${c} × 5)`,
    totalCoinsEarnedRow: 'Pièces Gagnées',
    nextStageBtn: (n) => `Niveau Suivant (${n})`,
    retryShortBtn: 'Rejouer',
    stagesShortBtn: 'Niveaux',
    campaignCompleteHeader: 'Champion des 200 Niveaux !',
    campaignCompleteDesc:
      'Vous avez remporté les 200 niveaux et marqué le but décisif en finale !',
    campaignScoreNote: (p) => `Score final : ${p} pts.`,
    browse200Btn: 'Voir les 200 Niveaux',
    stageMapTitle: 'Carte des 200 Niveaux',
    highestUnlocked: (n) => `Niveau débloqué : ${n} / 200`,
    previewAllOn: 'Mode Aperçu : Tout Débloqué',
    previewAllOff: 'Tout Débloquer (Aperçu)',
    closeLabel: 'Fermer',
    characterModalTitle: 'Boutique Joueurs & Ballons',
    characterModalSubtitle: 'Normal · Spécial · Super · Exclusivité VIP',
    chooseStriker: 'Joueurs (Normal 50 · Spécial 80 · Super 150 · VIP)',
    ballStyleTitle: 'Ballons (Normal 20 · Spécial 40 · Super 80 · VIP Brillants)',
    confirmSelection: 'Confirmer',
    statSpeed: 'Vitesse',
    statDribbling: 'Dribble',
    statShooting: 'Tir',
    tiers: {
      starter: 'Départ',
      normal: 'Normal',
      special: 'Spécial',
      super: 'Super',
      vip: 'VIP Exclusif',
      ad_reward: '3 Pubs',
    },
    buyForCoins: (p) => `Acheter (${p} pièces)`,
    ownedLabel: 'Acquis — Choisir',
    equippedLabel: 'Équipé',
    notEnoughCoins: (need) => `Manque ${need} pièces`,
    vipLockedLabel: 'Abonnement VIP (2,99 $/mois)',
    vipBannerCta: "S'abonner 2,99 $/mois",
    vipTitle: 'Abonnement VIP Mensuel',
    vipPriceLine: '2,99 $ / mois',
    vipSubtitle: 'Supprimez les publicités et débloquez les exclusivités VIP',
    vipBenefitNoAds: 'Suppression définitive de toutes les publicités',
    vipBenefitPrevChars: 'Débloque tous les personnages précédents instantanément',
    vipBenefitVipChar: 'Débloque le Personnage VIP avec Bouclier de Choc',
    vipBenefitVipBalls: 'Débloque les 3 Ballons VIP brillants lumineux',
    vipBenefitBonusCoins: '+100 pièces bonus à l’activation',
    vipSubscribeBtn: 'Activer VIP (2,99 $ / mois)',
    vipActiveStatus: 'Abonnement VIP Actif — Tout est débloqué',
    vipCancelBtn: 'Annuler l’abonnement',
    dailyGiftsBtn: 'Cadeaux 7j',
    dailyGiftReadyBadge: 'Prêt',
    dailyGiftsTitle: 'Cadeaux quotidiens · 7 jours',
    dailyGiftsSubtitle: 'Revenez chaque jour pendant 7 jours pour gagner des pièces, ballons et joueurs.',
    dailyGiftDayLabel: (day) => `Jour ${day}`,
    dailyGiftClaimBtn: (day) => `Réclamer le cadeau Jour ${day}`,
    dailyGiftClaimedLabel: 'Reçu',
    dailyGiftNextLabel: 'Disponible',
    dailyGiftLockedLabel: 'À venir',
    dailyGiftComeBackTomorrow: 'Cadeau du jour reçu ! Revenez demain pour le suivant.',
    dailyGiftGrandLabel: 'Grand Prix',
    dailyGiftClaimedBanner: (coins, item) =>
      item ? `+${coins} pièces et ${item} reçus !` : `+${coins} pièces reçues !`,
    statsTitle: 'Stats Joueur',
    statsGoalsLabel: 'Buts',
    statsDistanceLabel: 'Distance',
    statsDribbleRateLabel: 'Dribbles réussis',
    metersUnit: 'm',
    kmUnit: 'km',
    bonusStageBadge: 'Niveau Bonus · Pluie de Pièces',
    bonusStageDesc: 'Sans gardien ni défenseurs ! Ramassez les pièces et marquez.',
    nextBonusStageBtn: 'Jouer le Niveau Bonus Pièces !',
    bonusCoinsRow: 'Pièces ramassées sur le terrain',
    watchAdReviveBtn: 'Voir Pub & Continuer',
    vipFreeReviveBtn: 'Continuer sans pub (VIP)',
    adModalTitleRevive: 'Continuer la partie',
    adModalTitleBall: 'Débloquer ce ballon (3 pubs)',
    adModalWatching: (sec) => `Publicité en cours... ${sec}s`,
    adModalReady: 'Publicité terminée !',
    adModalClaimReviveBtn: 'Reprendre le match',
    adModalClaimBallBtn: (done, req) => `Valider (${done}/${req})`,
    adModalCancelBtn: 'Annuler',
    watchAdForBallBtn: (done, req) => `Voir Pub (${done}/${req})`,
    vipUnlockBallFreeBtn: 'Débloquer (VIP)',
    vipNote: 'Simulation locale sans aucun prélèvement réel.',
    adBannerLabel: 'Pause Pub · Passez VIP pour supprimer les pubs et tout débloquer',
    adBannerRemoveBtn: 'Supprimer (2,99 $)',
    settingsTitle: 'Paramètres',
    settingsSubtitle: 'Choisissez la langue du jeu et le mode audio ou vibration',
    languageSection: 'Langue',
    soundModeSection: 'Mode Audio',
    soundLoudTitle: 'Son Fort',
    soundLoudDesc: 'Effets sonores complets pour les frappes, dribbles et buts',
    soundVibrateTitle: 'Vibration Seule',
    soundVibrateDesc: 'Audio coupé avec retours haptiques lors des actions',
    soundMutedTitle: 'Muet',
    soundMutedDesc: 'Désactiver les sons et les vibrations',
    vibrateUnsupportedNote: 'Note : La vibration nécessite un appareil compatible.',
    doneBtn: 'Enregistrer et Fermer',
    calloutDribble: (p) => `Dribble ! +${p} · +5🪙`,
    calloutDashDribble: (p) => `Crochet ! +${p} · +5🪙`,
    calloutSuperShield: 'Pouvoir VIP ! +300',
    calloutTarget: '+200 Cible !',
    calloutTackled: 'Intercepté !',
    calloutPowerGoal: 'Frappe Puissante !',
    calloutGoal: 'BUT !',
    calloutTimeUp: 'Temps Écoulé !',
    pressEShootHint: 'Touche E',
    shotActiveHint: 'Tir !',
    dailyChallengeTitle: 'Défi du Jour',
    dailyChallengeDoubleCoins: '2× Pièces',
    dailyChallengeStageTag: (n) => `Niveau aléatoire #${n}`,
    dailyChallengeCompletedLabel: 'Accompli',
    dailyChallengePlayAgain: 'Rejouer',
    dailyChallengeStartBtn: 'Relever le Défi',
    dailyChallengeRuleNoDash: 'Règle dure : Dribble rapide désactivé + Défense rapide',
    dailyChallengeRuleStrictTimer: (sec) => `Règle dure : Marquez en moins de ${sec.toFixed(1)}s`,
    dailyChallengeRuleProDribbles: 'Règle dure : Tir (E) verrouillé + Défense renforcée',
    dailyChallengeBonusMultiplierRow: 'Multiplicateur Défi du Jour (×2)',
    dailyChallengeTackledDesc: (n) => `Tentative échouée au niveau ${n}. Réessayez pour gagner 2× pièces !`,
    lockedLabel: 'Verrouillé',
    chapters: [
      'Terrain du Quartier',
      'Ligue Académie',
      'Stade Municipal',
      'Coupe Challenge',
      'Ligue Pro',
      'Coupe Continentale',
      'Arène des Champions',
      'Finale Mondiale',
    ],
    chapterRange: (s, e) => `Niveaux ${s} – ${e}`,
    environments: {
      classic_turf: { name: 'Été Ensoleillé', desc: 'Pelouse estivale lumineuse et fluide' },
      country_farm: { name: 'Ferme', desc: 'Pré campagnard entouré de barrières en bois' },
      ice_rink: { name: 'Hiver Neigeux', desc: 'Neige hivernale et glisse rapide' },
      rainy_storm: { name: 'Pluie', desc: 'Herbe glissante et glisse prolongée' },
      beach_sand: { name: 'Plage', desc: 'Sable d’été et brise marine' },
      night_floodlit: { name: 'Nocturne', desc: 'Pelouse pro très réactive' },
      futsal_court: { name: 'Futsal', desc: 'Parquet rapide et murs rebondissants' },
    },
    characters: {
      kareem: { name: 'Kareem Équilibré', nickname: 'Départ', trait: 'Polyvalent partout avec bonus de +10% de points' },
      zaid: { name: 'Zaid Agile', nickname: 'Normal', trait: 'Accélération vive et dribbles fluides' },
      fahd: { name: 'Fahd Éclair', nickname: 'Spécial', trait: 'Vitesse maximale et accélération fulgurante' },
      tariq: { name: 'Tariq Maestro', nickname: 'Spécial', trait: 'Virages secs, recharge rapide et contrôle élite' },
      saqr: { name: 'Saqr Canon', nickname: 'Super', trait: 'Tirs surpuissants et rebonds dynamiques' },
      legend: { name: 'Légende Zain', nickname: 'Super', trait: 'Stats élites complètes avec +20% de score' },
      vip_titan: {
        name: 'Personnages VIP',
        nickname: 'Super-pouvoir',
        trait: 'Super-pouvoir : Bouclier repoussant les défenseurs + aimant à cibles (+25% pts)',
      },
    },
    balls: {
      classic: 'Classique',
      street: 'Rue Pro',
      turf_pro: 'Émeraude',
      champions: 'Élite Doré',
      ice: 'Glace Polaire',
      flame: 'Super Flamme',
      nova: 'Super Nova',
      vip_diamond: 'Ballon VIP Diamant Brillant',
      vip_gold: 'Ballon VIP Or Brillant',
      vip_emerald: 'Ballon VIP Émeraude Brillant',
      ad_neon_pulse: 'Ballon Néon Pulsation',
      ad_royal_ruby: 'Ballon Rubis Royal',
      ad_cosmic_star: 'Ballon Étoile Cosmique',
    },
  },

  es: {
    gameTitle: 'Gol Regate',
    titleSubtitle: '200 Niveles · 6 Estadios · Pase VIP',
    titleDesc:
      '¡Gana 15 monedas por partido y 5 por regate! Desbloquea balones VIP brillantes, el personaje VIP con superpoder y elimina anuncios.',
    stagesProgress: (d) => `${d} / 200 Niveles`,
    starsProgress: (s) => `${s} / 600 Estrellas`,
    totalScoreLabel: 'Puntos',
    coinsLabel: 'Monedas',
    coinsCount: (n) => `${n} monedas`,
    startStage1: 'Jugar (Nivel 1)',
    continueStage: (n) => `Continuar Nivel ${n}`,
    playerLabel: (name) => `Tienda: ${name}`,
    stagesBtn: 'Niveles (200)',
    settingsBtn: 'Ajustes',
    vipBtn: 'Pase VIP · $2.99',
    vipActiveBadge: 'VIP Activo',
    controlsHint:
      'Mover: WASD / Flechas / Arrastrar · Regate: Espacio · Chutar: E · Pausa: Esc',
    secUnit: 's',
    ptsUnit: 'pts',
    stageOf200: (n) => `Niv. ${n}/200`,
    timeLabel: 'Tiempo',
    dribblesLabel: 'Regates',
    challengePrefix: 'Reto',
    dashBtn: 'Regate',
    shootBtn: 'Chutar',
    restartTitle: 'Reiniciar Nivel (R)',
    pauseTitle: 'Pausa (Esc)',
    muteToggleTitle: 'Cambiar modo de sonido',
    cameraFollowLabel: 'Seguir jugador',
    cameraFullPitchLabel: 'Campo completo',
    pausedHeader: 'Pausado',
    stageXof200: (n) => `Nivel ${n} de 200`,
    resumeBtn: 'Continuar',
    restartStageBtn: 'Reiniciar Nivel',
    changePlayerBtn: 'Tienda Jugadores y Balones',
    stageMapBtn: 'Mapa de Niveles',
    mainMenuBtn: 'Menú Principal',
    tackledHeader: '¡Balón Interceptado!',
    tackledDesc: (n) =>
      `Un defensa te frenó en el nivel ${n}. Usa el regate rápido o un disparo lejano.`,
    tryAgainBtn: 'Intentar de Nuevo (Enter)',
    switchPlayerBtn: 'Tienda',
    changeStageBtn: 'Cambiar Nivel',
    goalHeader: '¡Golazo!',
    goalPointsRow: (sec) => `Gol anotado (${sec}s)`,
    dribblePointsRow: (c) => `Puntos por regate (${c})`,
    goldenTargetsRow: 'Objetivos Dorados',
    powerShotBonusRow: 'Bono Tiro Potente',
    stageChallengeRow: (l) => `Desafío: ${l}`,
    totalStageScoreRow: 'Puntuación del Nivel',
    matchCoinsRow: 'Recompensa por Victoria',
    dribbleCoinsRow: (c) => `Monedas por regate (${c} × 5)`,
    totalCoinsEarnedRow: 'Monedas Ganadas',
    nextStageBtn: (n) => `Siguiente Nivel (${n})`,
    retryShortBtn: 'Reintentar',
    stagesShortBtn: 'Niveles',
    campaignCompleteHeader: '¡Campeón de los 200 Niveles!',
    campaignCompleteDesc:
      '¡Superaste los 200 niveles y marcaste el gol definitivo en la Gran Final!',
    campaignScoreNote: (p) => `Puntuación final: ${p} pts.`,
    browse200Btn: 'Ver los 200 Niveles',
    stageMapTitle: 'Mapa de 200 Niveles',
    highestUnlocked: (n) => `Máximo desbloqueado: ${n} / 200`,
    previewAllOn: 'Modo Vista: Todo Abierto',
    previewAllOff: 'Desbloquear Todo',
    closeLabel: 'Cerrar',
    characterModalTitle: 'Tienda de Jugadores y Balones',
    characterModalSubtitle: 'Normal · Especial · Súper · Exclusivo VIP',
    chooseStriker: 'Jugadores (Normal 50 · Especial 80 · Súper 150 · VIP)',
    ballStyleTitle: 'Balones (Normal 20 · Especial 40 · Súper 80 · VIP Brillantes)',
    confirmSelection: 'Confirmar',
    statSpeed: 'Velocidad',
    statDribbling: 'Regate',
    statShooting: 'Potencia',
    tiers: {
      starter: 'Inicial',
      normal: 'Normal',
      special: 'Especial',
      super: 'Súper',
      vip: 'VIP Exclusivo',
      ad_reward: '3 Anuncios',
    },
    buyForCoins: (p) => `Comprar (${p})`,
    ownedLabel: 'Tuyo — Elegir',
    equippedLabel: 'Equipado',
    notEnoughCoins: (need) => `Faltan ${need} monedas`,
    vipLockedLabel: 'Suscripción VIP ($2.99/mes)',
    vipBannerCta: 'Suscribirse $2.99/mes',
    vipTitle: 'Suscripción Mensual VIP',
    vipPriceLine: '$2.99 / mes',
    vipSubtitle: 'Elimina anuncios y desbloquea todo el contenido VIP',
    vipBenefitNoAds: 'Sin anuncios entre niveles para siempre',
    vipBenefitPrevChars: 'Desbloquea al instante todos los personajes anteriores',
    vipBenefitVipChar: 'Desbloquea Personajes VIP con Escudo de Choque e imán',
    vipBenefitVipBalls: 'Desbloquea 3 Balones VIP brillantes con estela luminosa',
    vipBenefitBonusCoins: '+100 monedas extra al activar',
    vipSubscribeBtn: 'Activar VIP ($2.99 / mes)',
    vipActiveStatus: 'Suscripción VIP Activa — Todo desbloqueado',
    vipCancelBtn: 'Cancelar Suscripción',
    dailyGiftsBtn: 'Regalos 7d',
    dailyGiftReadyBadge: 'Listo',
    dailyGiftsTitle: 'Regalos Diarios · 7 Días',
    dailyGiftsSubtitle: 'Vuelve cada día durante 7 días para obtener monedas, balones y jugadores.',
    dailyGiftDayLabel: (day) => `Día ${day}`,
    dailyGiftClaimBtn: (day) => `Reclamar regalo Día ${day}`,
    dailyGiftClaimedLabel: 'Reclamado',
    dailyGiftNextLabel: 'Disponible',
    dailyGiftLockedLabel: 'Próximo',
    dailyGiftComeBackTomorrow: '¡Regalo de hoy reclamado! Vuelve mañana por el siguiente.',
    dailyGiftGrandLabel: 'Gran Premio',
    dailyGiftClaimedBanner: (coins, item) =>
      item ? `¡Recibiste +${coins} monedas y ${item}!` : `¡Recibiste +${coins} monedas!`,
    statsTitle: 'Estadísticas',
    statsGoalsLabel: 'Goles',
    statsDistanceLabel: 'Distancia',
    statsDribbleRateLabel: 'Éxito Regate',
    metersUnit: 'm',
    kmUnit: 'km',
    bonusStageBadge: 'Nivel Extra de Monedas · Sin Portero',
    bonusStageDesc: '¡Sin defensas ni portero! Recoge monedas y anota sin oposición.',
    nextBonusStageBtn: '¡Entrar al Nivel Extra de Monedas!',
    bonusCoinsRow: 'Monedas recogidas en el campo',
    watchAdReviveBtn: 'Ver Anuncio y Continuar',
    vipFreeReviveBtn: 'Continuar Gratis (VIP sin anuncios)',
    adModalTitleRevive: 'Continuar Partida Actual',
    adModalTitleBall: 'Desbloquear Balón con Anuncios',
    adModalWatching: (sec) => `Viendo anuncio... ${sec}s`,
    adModalReady: '¡Anuncio completado!',
    adModalClaimReviveBtn: 'Seguir Jugando',
    adModalClaimBallBtn: (done, req) => `Reclamar (${done}/${req})`,
    adModalCancelBtn: 'Cancelar',
    watchAdForBallBtn: (done, req) => `Ver Anuncio (${done}/${req})`,
    vipUnlockBallFreeBtn: 'Desbloquear (VIP)',
    vipNote: 'Vista previa local en navegador sin cobro real.',
    adBannerLabel: 'Anuncio · Hazte VIP para quitar anuncios y desbloquear personajes',
    adBannerRemoveBtn: 'Quitar ($2.99)',
    settingsTitle: 'Ajustes',
    settingsSubtitle: 'Elige el idioma del juego y el modo de sonido o vibración',
    languageSection: 'Idioma',
    soundModeSection: 'Modo de Sonido',
    soundLoudTitle: 'Sonido Alto',
    soundLoudDesc: 'Efectos de sonido completos para toques, regates y goles',
    soundVibrateTitle: 'Solo Vibración',
    soundVibrateDesc: 'Audio silenciado con pulsos de vibración en jugadas clave',
    soundMutedTitle: 'Silencio',
    soundMutedDesc: 'Desactivar tanto el sonido como la vibración',
    vibrateUnsupportedNote: 'Nota: La vibración requiere un dispositivo compatible.',
    doneBtn: 'Guardar y Cerrar',
    calloutDribble: (p) => `¡Regate! +${p} · +5🪙`,
    calloutDashDribble: (p) => `¡Caño! +${p} · +5🪙`,
    calloutSuperShield: '¡Poder VIP! +300',
    calloutTarget: '+200 ¡Diana!',
    calloutTackled: '¡Interceptado!',
    calloutPowerGoal: '¡Golazo Potente!',
    calloutGoal: '¡GOL!',
    calloutTimeUp: '¡Tiempo Agotado!',
    pressEShootHint: 'Pulsa E',
    shotActiveHint: '¡Tiro!',
    dailyChallengeTitle: 'Desafío Diario',
    dailyChallengeDoubleCoins: '2× Monedas',
    dailyChallengeStageTag: (n) => `Nivel aleatorio #${n}`,
    dailyChallengeCompletedLabel: 'Completado',
    dailyChallengePlayAgain: 'Jugar de Nuevo',
    dailyChallengeStartBtn: 'Jugar Desafío',
    dailyChallengeRuleNoDash: 'Regla difícil: Sin Regate Rápido + Defensas veloces',
    dailyChallengeRuleStrictTimer: (sec) => `Regla difícil: Anota antes de ${sec.toFixed(1)}s`,
    dailyChallengeRuleProDribbles: 'Regla difícil: Tiro (E) bloqueado + Defensa élite',
    dailyChallengeBonusMultiplierRow: 'Multiplicador Desafío Diario (×2)',
    dailyChallengeTackledDesc: (n) => `Intento fallido en el nivel ${n}. ¡Reinténtalo por el doble de monedas!`,
    lockedLabel: 'Bloqueado',
    chapters: [
      'Cancha del Barrio',
      'Liga Academia',
      'Estadio Ciudad',
      'Copa Desafío',
      'Liga Pro',
      'Copa Continental',
      'Arena Campeones',
      'Final Mundial',
    ],
    chapterRange: (s, e) => `Niveles ${s} – ${e}`,
    environments: {
      classic_turf: { name: 'Verano Soleado', desc: 'Sol de verano y césped vibrante' },
      country_farm: { name: 'Granja', desc: 'Pradera rural con vallas de madera' },
      ice_rink: { name: 'Invierno Nevado', desc: 'Nieve invernal y deslizamiento veloz' },
      rainy_storm: { name: 'Lluvia', desc: 'Césped mojado con mayor deslizamiento' },
      beach_sand: { name: 'Playa', desc: 'Arena cálida con brisa costera' },
      night_floodlit: { name: 'Noche', desc: 'Césped profesional de respuesta rápida' },
      futsal_court: { name: 'Futsal', desc: 'Parqué rápido con rebotes intensos' },
    },
    characters: {
      kareem: { name: 'Kareem Equilibrado', nickname: 'Inicial', trait: 'Rendimiento equilibrado con +10% de puntuación extra' },
      zaid: { name: 'Zaid Ágil', nickname: 'Normal', trait: 'Aceleración ágil y regate estable' },
      fahd: { name: 'Fahd Relámpago', nickname: 'Especial', trait: 'Máxima velocidad punta y aceleración explosiva' },
      tariq: { name: 'Tariq Maestro', nickname: 'Especial', trait: 'Giros cerrados, recarga rápida y control supremo' },
      saqr: { name: 'Saqr Cañón', nickname: 'Súper', trait: 'Disparos potentísimos y gran rebote en muros' },
      legend: { name: 'Leyenda Zain', nickname: 'Súper', trait: 'Estadísticas Súper totales y +20% de puntuación' },
      vip_titan: {
        name: 'Personajes VIP',
        nickname: 'Superpoder',
        trait: 'Superpoder: Escudo de choque que aparta defensas e imán de dianas (+25% pts)',
      },
    },
    balls: {
      classic: 'Clásico',
      street: 'Callejero',
      turf_pro: 'Esmeralda',
      champions: 'Élite Dorado',
      ice: 'Hielo Glacial',
      flame: 'Súper Llama',
      nova: 'Súper Nova',
      vip_diamond: 'Balón VIP Diamante Brillante',
      vip_gold: 'Balón VIP Oro Brillante',
      vip_emerald: 'Balón VIP Esmeralda Brillante',
      ad_neon_pulse: 'Balón Pulso Neón',
      ad_royal_ruby: 'Balón Rubí Real',
      ad_cosmic_star: 'Balón Estrella Cósmica',
    },
  },

  de: {
    gameTitle: 'Tor Dribbling',
    titleSubtitle: '200 Level · 6 Arenen · VIP-Pass',
    titleDesc:
      'Verdiene 15 Münzen pro Sieg und 5 pro Dribbling! Schalte glänzende VIP-Bälle, den Superkraft-VIP-Spieler und Werbefreiheit frei.',
    stagesProgress: (d) => `${d} / 200 Level`,
    starsProgress: (s) => `${s} / 600 Sterne`,
    totalScoreLabel: 'Punkte',
    coinsLabel: 'Münzen',
    coinsCount: (n) => `${n} Münzen`,
    startStage1: 'Starten (Level 1)',
    continueStage: (n) => `Weiter Level ${n}`,
    playerLabel: (name) => `Shop: ${name}`,
    stagesBtn: 'Level (200)',
    settingsBtn: 'Einstellungen',
    vipBtn: 'VIP-Pass · $2.99',
    vipActiveBadge: 'VIP Aktiv',
    controlsHint:
      'Bewegen: WASD / Pfeile / Ziehen · Dribble: Leertaste · Schuss: E · Pause: Esc',
    secUnit: 's',
    ptsUnit: 'Pkt',
    stageOf200: (n) => `Lvl ${n}/200`,
    timeLabel: 'Zeit',
    dribblesLabel: 'Dribblings',
    challengePrefix: 'Ziel',
    dashBtn: 'Tempo',
    shootBtn: 'Schuss',
    restartTitle: 'Neu starten (R)',
    pauseTitle: 'Pause (Esc)',
    muteToggleTitle: 'Tonmodus wechseln',
    cameraFollowLabel: 'Spieler folgen',
    cameraFullPitchLabel: 'Ganzes Feld',
    pausedHeader: 'Pausiert',
    stageXof200: (n) => `Level ${n} von 200`,
    resumeBtn: 'Weiterspielen',
    restartStageBtn: 'Level neu starten',
    changePlayerBtn: 'Spieler- & Ball-Shop',
    stageMapBtn: 'Level-Übersicht',
    mainMenuBtn: 'Hauptmenü',
    tackledHeader: 'Ball abgenommen!',
    tackledDesc: (n) =>
      `Ein Verteidiger hat dich in Level ${n} gestoppt. Nutze Tempo-Dribble oder Kraftschuss.`,
    tryAgainBtn: 'Nochmal (Enter)',
    switchPlayerBtn: 'Shop',
    changeStageBtn: 'Level wechseln',
    goalHeader: 'Traumtor!',
    goalPointsRow: (sec) => `Tor erzielt (${sec}s)`,
    dribblePointsRow: (c) => `Dribbling-Punkte (${c})`,
    goldenTargetsRow: 'Goldene Ziele',
    powerShotBonusRow: 'Kraftschuss-Bonus',
    stageChallengeRow: (l) => `Aufgabe: ${l}`,
    totalStageScoreRow: 'Level-Gesamtpunkte',
    matchCoinsRow: 'Match-Sieg-Belohnung',
    dribbleCoinsRow: (c) => `Dribbling-Münzen (${c} × 5)`,
    totalCoinsEarnedRow: 'Verdiente Münzen',
    nextStageBtn: (n) => `Nächstes Level (${n})`,
    retryShortBtn: 'Nochmal',
    stagesShortBtn: 'Level',
    campaignCompleteHeader: 'Champion aller 200 Level!',
    campaignCompleteDesc:
      'Du hast alle 200 Level gemeistert und im großen Finale getroffen!',
    campaignScoreNote: (p) => `Finalpunkte: ${p} Pkt.`,
    browse200Btn: 'Alle 200 Level ansehen',
    stageMapTitle: '200-Level-Karte',
    highestUnlocked: (n) => `Freigeschaltet: ${n} / 200`,
    previewAllOn: 'Vorschau: Alle offen',
    previewAllOff: 'Alle freischalten',
    closeLabel: 'Schließen',
    characterModalTitle: 'Spieler- & Ball-Shop',
    characterModalSubtitle: 'Normal · Spezial · Super · Exklusiv VIP',
    chooseStriker: 'Spieler (Normal 50 · Spezial 80 · Super 150 · VIP)',
    ballStyleTitle: 'Bälle (Normal 20 · Spezial 40 · Super 80 · Glanz-VIP)',
    confirmSelection: 'Bestätigen',
    statSpeed: 'Tempo',
    statDribbling: 'Dribbling',
    statShooting: 'Schuss',
    tiers: {
      starter: 'Start',
      normal: 'Normal',
      special: 'Spezial',
      super: 'Super',
      vip: 'VIP Exklusiv',
      ad_reward: '3x Werbung',
    },
    buyForCoins: (p) => `Kaufen (${p})`,
    ownedLabel: 'Besitz — Wählen',
    equippedLabel: 'Ausgerüstet',
    notEnoughCoins: (need) => `${need} Münzen fehlen`,
    vipLockedLabel: 'VIP-Abo ($2.99/Monat)',
    vipBannerCta: 'Abonnieren $2.99/Monat',
    vipTitle: 'Monatlicher VIP-Pass',
    vipPriceLine: '$2.99 / Monat',
    vipSubtitle: 'Werbung entfernen und alle VIP-Inhalte freischalten',
    vipBenefitNoAds: 'Keine Werbung zwischen den Leveln',
    vipBenefitPrevChars: 'Alle bisherigen Charaktere sofort freigeschaltet',
    vipBenefitVipChar: 'VIP-Charakter mit Schockwellen-Schild & Zielmagnet',
    vipBenefitVipBalls: '3 glänzende VIP-Bälle mit Lichtspur',
    vipBenefitBonusCoins: '+100 Bonus-Münzen bei Aktivierung',
    vipSubscribeBtn: 'VIP aktivieren ($2.99 / Monat)',
    vipActiveStatus: 'VIP-Abo aktiv — Alle Vorteile frei',
    vipCancelBtn: 'Abo kündigen',
    dailyGiftsBtn: '7-Tage-Geschenke',
    dailyGiftReadyBadge: 'Bereit',
    dailyGiftsTitle: 'Tägliche Geschenke · 7 Tage',
    dailyGiftsSubtitle: 'Komm 7 Tage lang täglich wieder für Münzen, Bälle und Spieler.',
    dailyGiftDayLabel: (day) => `Tag ${day}`,
    dailyGiftClaimBtn: (day) => `Tag ${day} Geschenk abholen`,
    dailyGiftClaimedLabel: 'Erhalten',
    dailyGiftNextLabel: 'Jetzt bereit',
    dailyGiftLockedLabel: 'Demnächst',
    dailyGiftComeBackTomorrow: 'Heutiges Geschenk abgeholt! Komm morgen für das nächste wieder.',
    dailyGiftGrandLabel: 'Hauptpreis',
    dailyGiftClaimedBanner: (coins, item) =>
      item ? `+${coins} Münzen & ${item} erhalten!` : `+${coins} Münzen erhalten!`,
    statsTitle: 'Spieler-Statistik',
    statsGoalsLabel: 'Tore',
    statsDistanceLabel: 'Distanz',
    statsDribbleRateLabel: 'Dribble-Quote',
    metersUnit: 'm',
    kmUnit: 'km',
    bonusStageBadge: 'Bonus-Münzen-Level · Leeres Tor',
    bonusStageDesc: 'Ohne Torwart und Verteidiger! Sammle Münzen und triff frei.',
    nextBonusStageBtn: 'Bonus-Münzen-Level starten!',
    bonusCoinsRow: 'Gesammelte Feld-Münzen',
    watchAdReviveBtn: 'Werbung ansehen & Weiterspielen',
    vipFreeReviveBtn: 'Sofort weiter (VIP Werbefrei)',
    adModalTitleRevive: 'Aktuelles Spiel fortsetzen',
    adModalTitleBall: 'Ball mit 3x Werbung freischalten',
    adModalWatching: (sec) => `Werbung läuft... ${sec}s`,
    adModalReady: 'Werbung beendet — Belohnung abholen!',
    adModalClaimReviveBtn: 'Jetzt weiterspielen',
    adModalClaimBallBtn: (done, req) => `Fortschritt sichern (${done}/${req})`,
    adModalCancelBtn: 'Abbrechen',
    watchAdForBallBtn: (done, req) => `Werbung ansehen (${done}/${req})`,
    vipUnlockBallFreeBtn: 'Freischalten (VIP)',
    vipNote: 'Lokale Vorschau ohne echte Zahlung.',
    adBannerLabel: 'Werbung · Mit VIP Werbung entfernen & alle Spieler freischalten',
    adBannerRemoveBtn: 'Entfernen ($2.99)',
    settingsTitle: 'Einstellungen',
    settingsSubtitle: 'Sprache und Ton- oder Vibrationsmodus wählen',
    languageSection: 'Sprache',
    soundModeSection: 'Tonmodus',
    soundLoudTitle: 'Lauter Ton',
    soundLoudDesc: 'Volle Soundeffekte für Ballkontakte, Pfiffe und Tore',
    soundVibrateTitle: 'Nur Vibration',
    soundVibrateDesc: 'Kein Ton, nur haptische Vibration bei Aktionen',
    soundMutedTitle: 'Stumm',
    soundMutedDesc: 'Sowohl Ton als auch Vibration deaktivieren',
    vibrateUnsupportedNote: 'Hinweis: Vibration wird auf Mobilgeräten unterstützt.',
    doneBtn: 'Speichern & Schließen',
    calloutDribble: (p) => `Dribbling! +${p} · +5🪙`,
    calloutDashDribble: (p) => `Tunnel! +${p} · +5🪙`,
    calloutSuperShield: 'VIP-Kraft! +300',
    calloutTarget: '+200 Ziel!',
    calloutTackled: 'Abgefangen!',
    calloutPowerGoal: 'Hammertor!',
    calloutGoal: 'TOR!',
    calloutTimeUp: 'Zeit Abgelaufen!',
    pressEShootHint: 'Taste E',
    shotActiveHint: 'Schuss!',
    dailyChallengeTitle: 'Tages-Challenge',
    dailyChallengeDoubleCoins: '2× Münzen',
    dailyChallengeStageTag: (n) => `Zufalls-Level #${n}`,
    dailyChallengeCompletedLabel: 'Heute erledigt',
    dailyChallengePlayAgain: 'Nochmal',
    dailyChallengeStartBtn: 'Challenge starten',
    dailyChallengeRuleNoDash: 'Harte Regel: Tempo-Dash gesperrt + Schnelle Abwehr',
    dailyChallengeRuleStrictTimer: (sec) => `Harte Regel: Tor in ${sec.toFixed(1)}s erzielen`,
    dailyChallengeRuleProDribbles: 'Harte Regel: Schuss (E) gesperrt + Elite-Abwehr',
    dailyChallengeBonusMultiplierRow: 'Tages-Challenge Bonus (×2)',
    dailyChallengeTackledDesc: (n) => `Versuch in Level ${n} gescheitert. Nochmal für doppelte Münzen!`,
    lockedLabel: 'Gesperrt',
    chapters: [
      'Bolzplatz',
      'Akademie-Liga',
      'Stadtstadion',
      'Challenge-Pokal',
      'Profi-Liga',
      'Kontinental-Pokal',
      'Champions-Arena',
      'Weltfinale',
    ],
    chapterRange: (s, e) => `Level ${s} – ${e}`,
    environments: {
      classic_turf: { name: 'Sonniger Sommer', desc: 'Warmer Sommerrasen mit bestem Grip' },
      country_farm: { name: 'Bauernhof', desc: 'Grüne Weide mit Holzzäunen und Scheune' },
      ice_rink: { name: 'Winter-Schnee', desc: 'Verschneites Eisfeld mit schnellem Gleiten' },
      rainy_storm: { name: 'Regen', desc: 'Nasser Rasen mit längerem Gleiten' },
      beach_sand: { name: 'Strand', desc: 'Sonniger Sand mit Küstenwind' },
      night_floodlit: { name: 'Nacht', desc: 'Reaktionsschneller Profi-Rasen' },
      futsal_court: { name: 'Futsal', desc: 'Schnelles Parkett mit starken Banden' },
    },
    characters: {
      kareem: { name: 'Kareem Allrounder', nickname: 'Start', trait: 'Ausgeglichen auf jedem Untergrund mit +10% Punktebonus' },
      zaid: { name: 'Zaid Flink', nickname: 'Normal', trait: 'Flotter Antritt und solide Ballführung' },
      fahd: { name: 'Fahd Blitz', nickname: 'Spezial', trait: 'Höchstes Lauftempo und explosive Antritte' },
      tariq: { name: 'Tariq Maestro', nickname: 'Spezial', trait: 'Engste Wendungen, schneller Dash-Cooldown, Top-Kontrolle' },
      saqr: { name: 'Saqr Kanone', nickname: 'Super', trait: 'Enorme Schusskraft und starke Bandenabpraller' },
      legend: { name: 'Legende Zain', nickname: 'Super', trait: 'Super-Werte in allem plus +20% Punktebonus' },
      vip_titan: {
        name: 'VIP-Charaktere',
        nickname: 'Superkraft',
        trait: 'Superkraft: Schockwellen-Schild stößt Verteidiger weg & Zielmagnet (+25% Pkt)',
      },
    },
    balls: {
      classic: 'Klassik',
      street: 'Street Pro',
      turf_pro: 'Smaragd',
      champions: 'Gold-Elite',
      ice: 'Eiskristall',
      flame: 'Super-Feuer',
      nova: 'Super-Nova',
      vip_diamond: 'Glanz VIP Diamant',
      vip_gold: 'Glanz VIP Gold',
      vip_emerald: 'Glanz VIP Smaragd',
      ad_neon_pulse: 'Neon-Puls-Ball',
      ad_royal_ruby: 'Königsrubin-Ball',
      ad_cosmic_star: 'Kosmischer Stern',
    },
  },

  tr: {
    gameTitle: 'Çalım Golü',
    titleSubtitle: '200 Seviye · 6 Saha · VIP Üyelik',
    titleDesc:
      'Her maçta 15 jeton, her çalımda 5 jeton kazan! Parlak VIP topları, Süper Güçlü VIP karakteri ve reklamsız oyunu aç.',
    stagesProgress: (d) => `${d} / 200 Seviye`,
    starsProgress: (s) => `${s} / 600 Yıldız`,
    totalScoreLabel: 'Puan',
    coinsLabel: 'Jeton',
    coinsCount: (n) => `${n} jeton`,
    startStage1: 'Oyuna Başla (Seviye 1)',
    continueStage: (n) => `Devam Et: Seviye ${n}`,
    playerLabel: (name) => `Mağaza: ${name}`,
    stagesBtn: 'Seviyeler (200)',
    settingsBtn: 'Ayarlar',
    vipBtn: 'VIP Üyelik · $2.99',
    vipActiveBadge: 'VIP Aktif',
    controlsHint:
      'Hareket: WASD / Oklar / Sürükle · Çalım: Boşluk · Şut: E · Duraklat: Esc',
    secUnit: 'sn',
    ptsUnit: 'p',
    stageOf200: (n) => `Sev. ${n}/200`,
    timeLabel: 'Süre',
    dribblesLabel: 'Çalım',
    challengePrefix: 'Görev',
    dashBtn: 'Çalım',
    shootBtn: 'Şut',
    restartTitle: 'Yeniden Başlat (R)',
    pauseTitle: 'Duraklat (Esc)',
    muteToggleTitle: 'Ses modunu değiştir',
    cameraFollowLabel: 'Oyuncuyu Takip Et',
    cameraFullPitchLabel: 'Tüm Saha',
    pausedHeader: 'Duraklatıldı',
    stageXof200: (n) => `200 üzerinden ${n}. Seviye`,
    resumeBtn: 'Devam Et',
    restartStageBtn: 'Seviyeyi Yeniden Başlat',
    changePlayerBtn: 'Oyuncu ve Top Mağazası',
    stageMapBtn: 'Seviye Haritası',
    mainMenuBtn: 'Ana Menü',
    tackledHeader: 'Top Kapıldı!',
    tackledDesc: (n) =>
      `${n}. seviyede savunma topu kesti. Hızlı çalım veya uzaktan şut dene.`,
    tryAgainBtn: 'Tekrar Dene (Enter)',
    switchPlayerBtn: 'Mağaza',
    changeStageBtn: 'Seviye Değiştir',
    goalHeader: 'Harika Gol!',
    goalPointsRow: (sec) => `Gol Puanı (${sec} sn)`,
    dribblePointsRow: (c) => `Çalım Puanı (${c})`,
    goldenTargetsRow: 'Altın Hedefler',
    powerShotBonusRow: 'Sert Şut Bonusu',
    stageChallengeRow: (l) => `Görev: ${l}`,
    totalStageScoreRow: 'Toplam Seviye Puanı',
    matchCoinsRow: 'Maç Galibiyet Ödülü',
    dribbleCoinsRow: (c) => `Çalım Jetonu (${c} × 5)`,
    totalCoinsEarnedRow: 'Kazanılan Jeton',
    nextStageBtn: (n) => `Sonraki Seviye (${n})`,
    retryShortBtn: 'Tekrar',
    stagesShortBtn: 'Seviyeler',
    campaignCompleteHeader: '200 Seviye Şampiyonu!',
    campaignCompleteDesc:
      'Tüm 200 seviyeyi tamamladın ve Büyük Finalde galibiyet golünü attın!',
    campaignScoreNote: (p) => `Final puanı: ${p} puan.`,
    browse200Btn: '200 Seviyeyi Gör',
    stageMapTitle: '200 Seviye Haritası',
    highestUnlocked: (n) => `Açık En Yüksek: ${n} / 200`,
    previewAllOn: 'Önizleme: Tümü Açık',
    previewAllOff: 'Test İçin Tümünü Aç',
    closeLabel: 'Kapat',
    characterModalTitle: 'Oyuncu ve Top Mağazası',
    characterModalSubtitle: 'Normal · Özel · Süper · VIP Özel',
    chooseStriker: 'Oyuncular (Normal 50 · Özel 80 · Süper 150 · VIP)',
    ballStyleTitle: 'Toplar (Normal 20 · Özel 40 · Süper 80 · Parlak VIP)',
    confirmSelection: 'Seçimi Onayla',
    statSpeed: 'Hız',
    statDribbling: 'Çalım',
    statShooting: 'Şut',
    tiers: {
      starter: 'Başlangıç',
      normal: 'Normal',
      special: 'Özel',
      super: 'Süper',
      vip: 'VIP Özel',
      ad_reward: '3 Reklam',
    },
    buyForCoins: (p) => `Satın Al (${p})`,
    ownedLabel: 'Sahip — Seç',
    equippedLabel: 'Seçili',
    notEnoughCoins: (need) => `${need} jeton eksik`,
    vipLockedLabel: 'VIP Abonelik ($2.99/ay)',
    vipBannerCta: 'Abone Ol $2.99/ay',
    vipTitle: 'Aylık VIP Abonelik',
    vipPriceLine: '$2.99 / ay',
    vipSubtitle: 'Reklamları kaldır ve tüm VIP ayrıcalıklarını aç',
    vipBenefitNoAds: 'Bölüm aralarındaki tüm reklamları kalıcı kaldır',
    vipBenefitPrevChars: 'Önceki tüm karakterleri anında aç',
    vipBenefitVipChar: 'Şok Kalkanlı ve hedef mıknatıslı VIP Karakteri aç',
    vipBenefitVipBalls: '3 Parlak VIP Topunu özel ışık iziyle aç',
    vipBenefitBonusCoins: 'Aktivasyonda +100 bonus jeton',
    vipSubscribeBtn: 'VIP Başlat ($2.99 / ay)',
    vipActiveStatus: 'VIP Aboneliği Aktif — Tüm Avantajlar Açık',
    vipCancelBtn: 'Aboneliği İptal Et',
    dailyGiftsBtn: '7 Günlük Hediyeler',
    dailyGiftReadyBadge: 'Hazır',
    dailyGiftsTitle: 'Günlük Hediyeler · 7 Gün',
    dailyGiftsSubtitle: '7 gün boyunca her gün giriş yapıp altın, top ve oyuncu kazanın.',
    dailyGiftDayLabel: (day) => `${day}. Gün`,
    dailyGiftClaimBtn: (day) => `${day}. Gün Hediyesini Al`,
    dailyGiftClaimedLabel: 'Alındı',
    dailyGiftNextLabel: 'Şimdi Hazır',
    dailyGiftLockedLabel: 'Yakında',
    dailyGiftComeBackTomorrow: 'Bugünün hediyesi alındı! Sonraki hediye için yarın tekrar gel.',
    dailyGiftGrandLabel: 'Büyük Ödül',
    dailyGiftClaimedBanner: (coins, item) =>
      item ? `+${coins} altın ve ${item} kazanıldı!` : `+${coins} altın kazanıldı!`,
    statsTitle: 'Oyuncu İstatistikleri',
    statsGoalsLabel: 'Gol',
    statsDistanceLabel: 'Mesafe',
    statsDribbleRateLabel: 'Çalım Oranı',
    metersUnit: 'm',
    kmUnit: 'km',
    bonusStageBadge: 'Ekstra Jeton Bölümü · Boş Kale',
    bonusStageDesc: 'Kaleci ve savunma yok! Sahadaki jetonları topla ve gol at.',
    nextBonusStageBtn: 'Ekstra Jeton Bölümüne Gir!',
    bonusCoinsRow: 'Sahadan Toplanan Jetonlar',
    watchAdReviveBtn: 'Reklam İzle ve Devam Et',
    vipFreeReviveBtn: 'Anında Devam Et (VIP Reklamsız)',
    adModalTitleRevive: 'Maça Devam Et',
    adModalTitleBall: '3 Reklamla Topu Aç',
    adModalWatching: (sec) => `Reklam izleniyor... ${sec} sn`,
    adModalReady: 'Reklam bitti — Ödülün hazır!',
    adModalClaimReviveBtn: 'Maça Dön',
    adModalClaimBallBtn: (done, req) => `İlerlemeyi Al (${done}/${req})`,
    adModalCancelBtn: 'İptal',
    watchAdForBallBtn: (done, req) => `Reklam İzle (${done}/${req})`,
    vipUnlockBallFreeBtn: 'Ücretsiz Aç (VIP)',
    vipNote: 'Gerçek ödeme olmadan tarayıcıda yerel VIP önizlemesi.',
    adBannerLabel: 'Reklam · Reklamları kaldırmak ve karakterleri açmak için VIP ol',
    adBannerRemoveBtn: 'Kaldır ($2.99)',
    settingsTitle: 'Ayarlar',
    settingsSubtitle: 'Oyun dilini ve ses veya titreşim modunu seçin',
    languageSection: 'Oyun Dili',
    soundModeSection: 'Ses Modu',
    soundLoudTitle: 'Yüksek Ses',
    soundLoudDesc: 'Şut, çalım, düdük ve goller için tam ses efektleri',
    soundVibrateTitle: 'Sadece Titreşim',
    soundVibrateDesc: 'Ses kapalı, çalım ve gollerde dokunsal titreşim aktif',
    soundMutedTitle: 'Sessiz',
    soundMutedDesc: 'Hem sesi hem titreşimi tamamen kapat',
    vibrateUnsupportedNote: 'Not: Titreşim destekleyen mobil cihazlarda çalışır.',
    doneBtn: 'Kaydet ve Kapat',
    calloutDribble: (p) => `Çalım! +${p} · +5🪙`,
    calloutDashDribble: (p) => `Bilek Çalımı! +${p} · +5🪙`,
    calloutSuperShield: 'VIP Süper Güç! +300',
    calloutTarget: '+200 Altın Hedef!',
    calloutTackled: 'Top Kapıldı!',
    calloutPowerGoal: 'Füze Gol!',
    calloutGoal: 'GOL!',
    calloutTimeUp: 'Süre Doldu!',
    pressEShootHint: 'E Tuşu',
    shotActiveHint: 'Şut!',
    dailyChallengeTitle: 'Günün Görevi',
    dailyChallengeDoubleCoins: '2× Jeton',
    dailyChallengeStageTag: (n) => `Rastgele Seviye #${n}`,
    dailyChallengeCompletedLabel: 'Bugün Tamamlandı',
    dailyChallengePlayAgain: 'Tekrar Oyna',
    dailyChallengeStartBtn: 'Görevi Başlat',
    dailyChallengeRuleNoDash: 'Zor Kural: Hızlı Çalım (Space) Kapalı + Hızlı Savunma',
    dailyChallengeRuleStrictTimer: (sec) => `Zor Kural: ${sec.toFixed(1)} sn içinde gol at`,
    dailyChallengeRuleProDribbles: 'Zor Kural: Şut (E) Kilitli + Ekstra Elit Savunma',
    dailyChallengeBonusMultiplierRow: 'Günün Görevi Çarpanı (×2)',
    dailyChallengeTackledDesc: (n) => `Günün Görevi ${n}. seviyede başarısız oldu. 2× jeton için tekrar dene!`,
    lockedLabel: 'Kilitli',
    chapters: [
      'Mahalle Sahası',
      'Akademi Ligi',
      'Şehir Stadyumu',
      'Meydan Okuma Kupası',
      'Profesyonel Lig',
      'Kıta Kupası',
      'Şampiyonlar Arenası',
      'Dünya Finali',
    ],
    chapterRange: (s, e) => `Seviye ${s} – ${e}`,
    environments: {
      classic_turf: { name: 'Güneşli Yaz', desc: 'Parlak yaz güneşi ve canlı çim saha' },
      country_farm: { name: 'Çiftlik', desc: 'Ahşap çitli güneşli köy çiftliği sahası' },
      ice_rink: { name: 'Karlı Kış', desc: 'Karlı kış sahası ve hızlı buz kayması' },
      rainy_storm: { name: 'Yağmur', desc: 'Kaygan zemin ve uzun top kayması' },
      beach_sand: { name: 'Plaj', desc: 'Sıcak kum ve hafif deniz rüzgarı' },
      night_floodlit: { name: 'Gece', desc: 'Hızlı tepki veren profesyonel çim' },
      futsal_court: { name: 'Futsal', desc: 'Hızlı parke ve güçlü duvar sekmeleri' },
    },
    characters: {
      kareem: { name: 'Dengeli Kerem', nickname: 'Başlangıç', trait: 'Her sahada dengeli oyun ve +%10 puan bonusu' },
      zaid: { name: 'Çevik Zafer', nickname: 'Normal', trait: 'Hafif ivmelenme ve dengeli çalım kontrolü' },
      fahd: { name: 'Şimşek Fırat', nickname: 'Özel', trait: 'En yüksek hız ve patlayıcı ivmelenme' },
      tariq: { name: 'Maestro Tarık', nickname: 'Özel', trait: 'Keskin dönüşler, hızlı çalım dolumu ve üstün kontrol' },
      saqr: { name: 'Bomba Serkan', nickname: 'Süper', trait: 'Çok güçlü şutlar ve sert duvar sekmeleri' },
      legend: { name: 'Efsane Zeki', nickname: 'Süper', trait: 'Tüm özelliklerde süper güç ve +%20 puan bonusu' },
      vip_titan: {
        name: 'VIP Karakterler',
        nickname: 'Süper Güç',
        trait: 'Süper Güç: Çalımda Şok Kalkanı savunmayı iter ve altın hedefleri çeker (+%25 p)',
      },
    },
    balls: {
      classic: 'Klasik',
      street: 'Sokak Topu',
      turf_pro: 'Zümrüt Çim',
      champions: 'Altın Elit',
      ice: 'Buz Kristali',
      flame: 'Süper Alev',
      nova: 'Süper Nova',
      vip_diamond: 'Parlak VIP Elmas',
      vip_gold: 'Parlak VIP Altın',
      vip_emerald: 'Parlak VIP Zümrüt',
      ad_neon_pulse: 'Neon Nabız Topu',
      ad_royal_ruby: 'Kraliyet Yakut Topu',
      ad_cosmic_star: 'Kozmik Yıldız Topu',
    },
  },
};

export function getStrings(lang: LanguageCode): UIStrings {
  return STRINGS[lang] ?? STRINGS.ar;
}

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ar';
}

export function formatChallengeLabel(
  type: ChallengeType,
  targetValue: number,
  lang: LanguageCode
): string {
  switch (lang) {
    case 'en':
      if (type === 'hit_targets') return `Hit ${targetValue} golden targets`;
      if (type === 'time_limit') return `Under ${targetValue.toFixed(1)}s`;
      if (type === 'min_dribbles') return `Dribble ${targetValue}+`;
      return 'Power Shot goal (E)';
    case 'fr':
      if (type === 'hit_targets') return `${targetValue} cibles dorées`;
      if (type === 'time_limit') return `Moins de ${targetValue.toFixed(1)}s`;
      if (type === 'min_dribbles') return `${targetValue}+ dribbles`;
      return 'But Tir Puissant (E)';
    case 'es':
      if (type === 'hit_targets') return `${targetValue} dianas doradas`;
      if (type === 'time_limit') return `En ${targetValue.toFixed(1)}s`;
      if (type === 'min_dribbles') return `${targetValue}+ regates`;
      return 'Gol Tiro Potente (E)';
    case 'de':
      if (type === 'hit_targets') return `${targetValue} goldene Ziele`;
      if (type === 'time_limit') return `Unter ${targetValue.toFixed(1)}s`;
      if (type === 'min_dribbles') return `${targetValue}+ Dribblings`;
      return 'Kraftschuss-Tor (E)';
    case 'tr':
      if (type === 'hit_targets') return `${targetValue} altın hedef`;
      if (type === 'time_limit') return `${targetValue.toFixed(1)} sn altı`;
      if (type === 'min_dribbles') return `${targetValue}+ çalım`;
      return 'Sert Şut golü (E)';
    case 'ar':
    default:
      if (type === 'hit_targets') return `${targetValue} أهداف ذهبية`;
      if (type === 'time_limit') return `أقل من ${targetValue.toFixed(1)} ث`;
      if (type === 'min_dribbles') return `مراوغة ${targetValue}+`;
      return 'هدف بتسديدة (E)';
  }
}

export function getLocalizedTip(
  stage: number,
  envId: EnvironmentId,
  lang: LanguageCode
): string | undefined {
  if (lang === 'ar') {
    if (stage === 1) return 'ملعب الصيف المشمس: حرّك الكرة نحو المرمى واضغط (E) للتسديد المباشر!';
    if (stage === 3) return 'استخدم (Space) لتنفيذ مراوغة خاطفة وتجاوز المدافعين';
    if (stage === 6 && envId === 'country_farm') return 'المزرعة الريفية: استمتع باللعب وسط الطبيعة والأشجار والنسيم اللطيف';
    if (stage === 11 && envId === 'ice_rink') return 'الشتاء الثلجي: انزلاق جليدي سريع وسط الثلوج — تحكّم بالاتجاه بدقة';
    if (stage === 16 && envId === 'rainy_storm') return 'الملعب الممطر: الكرة تنزلق لمسافة أطول — خطّط لتحركاتك مبكراً';
    if (stage === 21 && envId === 'beach_sand') return 'ملعب الشاطئ: الرمال تبطئ الكرة مع نسيم بحري جانبي';
    if (stage === 26 && envId === 'night_floodlit') return 'سهرة الأبطال: عشب سريع الاستجابة تحت أضواء الكشافات';
    if (stage === 31 && envId === 'futsal_court') return 'صالة الفوتسال: جدران عالية الارتداد مثالية للتمريرات المرتدة!';
    if (stage === 10) return 'ظهر حارس المرمى! خادعه أو سدد بالضغط على (E) في الزاوية الخالية';
    if (stage === 15) return 'المدافع ذو الحلقة الصفراء يطاردك عند الاقتراب من نطاقه';
    if (stage === 35) return 'انتبه للإنذار الأحمر! هذا المدافع ينزلق نحوك ثم يتعب لثانية';
    if (stage === 65) return 'المدافع البنفسجي يتوقع اتجاهك! غيّر مسارك فجأة لخداعه';
    if (stage === 200) return 'المرحلة الأخيرة 200: النهائي الكبير! أثبت مهاراتك العالمية';
    return undefined;
  }
  if (stage === 1) {
    return lang === 'en'
      ? 'Move the ball into the goal and dodge defenders. Press E for a Power Shot!'
      : undefined;
  }
  return undefined;
}
