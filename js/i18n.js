// ---- Simple bilingual (English / Arabic) text layer ----
const I18N = {
  en: {
    creditsPresents: "A FAN-MADE GAME",
    creditsMadeBy: "Created by",
    creditsSkip: "tap / click / press any key to continue",
    gameTitle: "SPACE WAVE DASH",
    gameSubtitle: "a fan-made Geometry Dash wave experience",
    playBtn: "PLAY",
    hintStart: "Hold (tap / click / space) to fly up. Release to dive down.",
    selectLevel: "SELECT LEVEL",
    back: "◀ Back",
    paused: "PAUSED",
    resume: "RESUME",
    restart: "↻ Restart",
    quit: "Quit to Menu",
    crashed: "CRASHED!",
    retry: "RETRY",
    pressAnyKey: "Press any key to continue",
    levelComplete: "LEVEL COMPLETE!",
    nextLevel: "NEXT LEVEL ▶",
    attemptLabel: "Attempt",
    progressLabel: "Progress",
    locked: "Locked",
    levelWord: "Level",
    levelNames: [
      "Liftoff", "Ion Drift", "Photon Field", "Nova Rush", "Quantum Fold",
      "Event Horizon", "Singularity", "Pulsar Storm", "Nebula's Edge", "Voidwalker"
    ],
    myLevels: "🛠 My Levels",
    myLevelsTitle: "MY LEVELS",
    createNew: "+ CREATE NEW",
    myLevelsEmpty: "No custom levels yet — create one!",
    playWord: "Play",
    editWord: "Edit",
    deleteWord: "Delete",
    testPlay: "▶ Test Play",
    save: "💾 Save",
    saved: "Saved!",
    editorHint: "Click to place · drag to pan · pick eraser to remove",
    defaultLevelName: "My Level",
    toolEraser: "Eraser",
    toolSpikeFloor: "Floor Spike",
    toolSpikeCeil: "Ceiling Spike",
    toolBlockFloor: "Floor Block",
    toolBlockCeil: "Ceiling Block",
    toolSaw: "Saw",
    toolMovingSpike: "Moving Spike",
    toolCoin: "Coin",
    toolBoost: "Boost Pad",
    toolSlow: "Slow Pad",
    toolCheckpoint: "Checkpoint",
    settingsHeading: "LEVEL SETTINGS",
    settingName: "Name",
    settingWidth: "Track Width",
    settingSpeed: "Scroll Speed",
    settingWaveSpeed: "Fly Speed",
    settingLength: "Track Length",
    settingHue: "Track Color",
    settingBgShift: "Background Shift",
    settingStars: "Star Density",
    settingPinch: "Narrow Points",
    settingAmplitude: "Wave Wiggle",
    settingBpm: "Music Tempo",
    settingScale: "Music Mood",
    settingMusicOn: "Music",
    settingShuffle: "🔀 Shuffle Track",
    scaleBright: "Bright",
    scaleMoody: "Moody",
    scaleDark: "Dark"
  },
  ar: {
    creditsPresents: "لعبة من صنع المعجبين",
    creditsMadeBy: "إخراج",
    creditsSkip: "اضغط أو المس أو اضغط أي مفتاح للمتابعة",
    gameTitle: "سبيس ويف داش",
    gameSubtitle: "لعبة جيوميتري داش من صنع المعجبين بأسلوب الموجة",
    playBtn: "ابدأ اللعب",
    hintStart: "اضغط مطولاً (لمس / نقر / مسافة) للطيران للأعلى. حرره للغوص للأسفل.",
    selectLevel: "اختر المستوى",
    back: "◀ رجوع",
    paused: "إيقاف مؤقت",
    resume: "متابعة",
    restart: "↻ إعادة",
    quit: "الخروج للقائمة",
    crashed: "لقد تحطمت!",
    retry: "إعادة المحاولة",
    pressAnyKey: "اضغط أي مفتاح للمتابعة",
    levelComplete: "!اكتمل المستوى",
    nextLevel: "المستوى التالي ◀",
    attemptLabel: "المحاولة",
    progressLabel: "التقدم",
    locked: "مغلق",
    levelWord: "المستوى",
    levelNames: [
      "الانطلاق", "تيار أيوني", "حقل الفوتون", "اندفاع النوفا", "الطية الكمّية",
      "أفق الحدث", "التفرد", "عاصفة النابض", "حافة السديم", "عابر الفراغ"
    ],
    myLevels: "🛠 مستوياتي",
    myLevelsTitle: "مستوياتي",
    createNew: "+ إنشاء جديد",
    myLevelsEmpty: "لا توجد مستويات مخصصة بعد — أنشئ واحدًا!",
    playWord: "تشغيل",
    editWord: "تعديل",
    deleteWord: "حذف",
    testPlay: "▶ تجربة اللعب",
    save: "💾 حفظ",
    saved: "!تم الحفظ",
    editorHint: "انقر للوضع · اسحب للتنقل · اختر الممحاة للحذف",
    defaultLevelName: "مستواي",
    toolEraser: "ممحاة",
    toolSpikeFloor: "شوكة أرضية",
    toolSpikeCeil: "شوكة سقفية",
    toolBlockFloor: "كتلة أرضية",
    toolBlockCeil: "كتلة سقفية",
    toolSaw: "منشار",
    toolMovingSpike: "شوكة متحركة",
    toolCoin: "عملة",
    toolBoost: "بوابة تسريع",
    toolSlow: "بوابة إبطاء",
    toolCheckpoint: "نقطة تفتيش",
    settingsHeading: "إعدادات المستوى",
    settingName: "الاسم",
    settingWidth: "عرض المسار",
    settingSpeed: "سرعة التمرير",
    settingWaveSpeed: "سرعة الطيران",
    settingLength: "طول المسار",
    settingHue: "لون المسار",
    settingBgShift: "إزاحة الخلفية",
    settingStars: "كثافة النجوم",
    settingPinch: "نقاط التضييق",
    settingAmplitude: "تعرج الموجة",
    settingBpm: "إيقاع الموسيقى",
    settingScale: "مزاج الموسيقى",
    settingMusicOn: "الموسيقى",
    settingShuffle: "🔀 إعادة توليد المسار",
    scaleBright: "مشرق",
    scaleMoody: "حالم",
    scaleDark: "مظلم"
  }
};

let currentLang = localStorage.getItem('fandash_lang') || 'en';

function t(key) {
  return I18N[currentLang][key] ?? I18N.en[key];
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  if (typeof onLanguageChanged === 'function') onLanguageChanged();
}

function toggleLanguage() {
  currentLang = currentLang === 'en' ? 'ar' : 'en';
  localStorage.setItem('fandash_lang', currentLang);
  applyLanguage();
}
