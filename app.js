(() => {
  'use strict';

  const STORAGE_KEY = 'deutschmemo_state_v1';
  const KNOWN_PREPS = ['auf', 'über', 'für', 'um', 'an', 'gegen', 'in', 'mit', 'von', 'zu', 'vor', 'nach', 'bei', 'aus'];

  const DEFAULT_SETTINGS = {
    direction: 'de-ar',
    dailyGoal: 20,
    autoplay: true,
    slowSpeech: false,
    theme: 'dark'
  };

  // Helpers
  const $ = (id) => document.getElementById(id);
  const todayStr = () => new Date().toISOString().slice(0, 10);

  let state = loadState();
  let activeTab = 'home';
  let studyMode = 'learn';
  let studyScope = 'due'; // 'due' | 'batch2' | 'weak' | 'all'
  let sessionQueue = [];
  let sessionIndex = 0;
  let sessionReviewed = 0;
  let cardFlipped = false;
  let currentCardDirection = 'de-ar';

  // Guided Learn -> Memorize -> Quiz state
  let learnSet = [];
  let learnStage = 'memo'; // 'memo' | 'prep' | 'quiz' | 'done'
  let learnIdx = 0;
  let learnSubQueue = [];
  let learnAnswered = false;
  let learnCustomList = null; // used when launching a specific Brain Family
  let memoArabicHidden = false;

  // Hands-Free Audio Loop state
  let audioLoopActive = false;
  let audioLoopQueue = [];
  let audioLoopIdx = 0;
  let audioLoopRepeatTwice = false;
  let audioLoopTimer = null;

  // Prep drill state
  let prepStreak = 0;
  let prepAnswered = false;

  // Quiz state
  let quizScore = 0;
  let quizCombo = 0;
  let quizDir = 'de-ar';
  let quizAnswered = false;

  // Match Blitz state
  let matchWords = [];
  let matchSelectedDe = null;
  let matchSelectedAr = null;
  let matchMatchedIds = new Set();
  let matchStartTime = 0;
  let matchTimerHandle = null;

  // Word bank filters
  let filterPrep = 'all';
  let filterStatus = 'all';
  let filterSearch = '';
  let activeDetailWordId = null;

  // ÖSD B2 Exam Simulator state
  let osdSelectedTask = 'a3';      // 'a3' | 'a4'
  let osdStyle = 'exam';           // 'exam' | 'practice'
  let osdActiveTest = null;        // current test object
  let osdActiveKind = 'a3';        // 'a3' | 'a4'
  let osdTimerHandle = null;
  let osdSecondsLeft = 900;
  let osdStartTimestamp = 0;
  let osdSubmitted = false;
  let lastFocusedOsdInput = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
          progress: parsed.progress || {},
          stats: {
            streak: parsed.stats?.streak || 0,
            lastStudyDate: parsed.stats?.lastStudyDate || null,
            todayDate: parsed.stats?.todayDate || todayStr(),
            todayReviews: parsed.stats?.todayDate === todayStr() ? (parsed.stats?.todayReviews || 0) : 0,
            bestMatchSec: parsed.stats?.bestMatchSec || null,
            osdBest: parsed.stats?.osdBest || {}
          },
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) }
        };
      }
    } catch (e) {
      console.warn('Could not load saved state:', e);
    }
    return {
      customWords: [],
      progress: {},
      stats: {
        streak: 0,
        lastStudyDate: null,
        todayDate: todayStr(),
        todayReviews: 0,
        bestMatchSec: null,
        osdBest: {}
      },
      settings: { ...DEFAULT_SETTINGS }
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save state:', e);
    }
  }

  function getAllWords() {
    return [...DEFAULT_WORDS, ...state.customWords];
  }

  function getProgress(wordId) {
    return state.progress[wordId] || {
      reps: 0,
      intervalDays: 0,
      ease: 2.5,
      due: 0,
      lapses: 0,
      correct: 0,
      wrong: 0
    };
  }

  function getWordStatus(wordId) {
    const p = state.progress[wordId];
    if (!p || (p.reps === 0 && p.correct === 0 && p.wrong === 0)) return 'new';
    if (p.reps >= 3 && p.intervalDays >= 4) return 'mastered';
    return 'learning';
  }

  function isWeakWord(wordId) {
    const p = state.progress[wordId];
    if (!p) return false;
    return p.lapses > 0 || (p.wrong > 0 && p.wrong >= p.correct);
  }

  function isDue(wordId) {
    const p = state.progress[wordId];
    if (!p) return true;
    return p.due <= Date.now();
  }

  function recordDailyActivity() {
    const today = todayStr();
    if (state.stats.todayDate !== today) {
      state.stats.todayDate = today;
      state.stats.todayReviews = 0;
    }
    state.stats.todayReviews += 1;

    if (state.stats.lastStudyDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (state.stats.lastStudyDate === yesterday) {
        state.stats.streak += 1;
      } else {
        state.stats.streak = 1;
      }
      state.stats.lastStudyDate = today;
    }
    saveState();
  }

  // SM-2 style interval calculation
  function previewRating(wordId, quality) {
    // quality: 1=Again, 2=Hard, 3=Good, 4=Easy
    const p = { ...getProgress(wordId) };
    let nextMs = 60 * 1000;
    let label = '1m';

    if (quality === 1) {
      p.reps = 0;
      p.intervalDays = 0;
      p.ease = Math.max(1.3, p.ease - 0.2);
      p.lapses += 1;
      p.wrong += 1;
      nextMs = 60 * 1000;
      label = '1m';
    } else if (quality === 2) {
      p.reps = Math.max(1, p.reps);
      p.ease = Math.max(1.3, p.ease - 0.12);
      p.correct += 1;
      if (p.intervalDays < 1) {
        nextMs = 10 * 60 * 1000;
        p.intervalDays = 0.01;
        label = '10m';
      } else {
        p.intervalDays = Math.max(1, Math.round(p.intervalDays * 1.2));
        nextMs = p.intervalDays * 86400000;
        label = `${p.intervalDays}d`;
      }
    } else if (quality === 3) {
      p.reps += 1;
      p.correct += 1;
      if (p.reps === 1) p.intervalDays = 1;
      else if (p.reps === 2) p.intervalDays = 3;
      else p.intervalDays = Math.round(Math.max(1, p.intervalDays) * p.ease);
      nextMs = p.intervalDays * 86400000;
      label = `${p.intervalDays}d`;
    } else {
      p.reps += 1;
      p.correct += 1;
      p.ease = Math.min(3.0, p.ease + 0.15);
      if (p.reps === 1) p.intervalDays = 4;
      else if (p.reps === 2) p.intervalDays = 7;
      else p.intervalDays = Math.round(Math.max(2, p.intervalDays) * p.ease * 1.3);
      nextMs = p.intervalDays * 86400000;
      label = `${p.intervalDays}d`;
    }

    p.due = Date.now() + nextMs;
    return { nextState: p, label };
  }

  function applyQuickResult(wordId, wasCorrect) {
    const p = { ...getProgress(wordId) };
    if (wasCorrect) {
      p.correct += 1;
      if (p.reps === 0) {
        p.reps = 1;
        p.intervalDays = 1;
        p.due = Date.now() + 86400000;
      }
    } else {
      p.wrong += 1;
      p.lapses += 1;
      p.due = Date.now();
    }
    state.progress[wordId] = p;
    recordDailyActivity();
  }

  // German Text-to-Speech (iOS Safari friendly)
  let germanVoice = null;
  function pickGermanVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const deVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
    if (!deVoices.length) return null;
    return (
      deVoices.find((v) => /anna|markus|petra|siri|google deutsch/i.test(v.name)) ||
      deVoices.find((v) => v.lang.toLowerCase() === 'de-de') ||
      deVoices[0]
    );
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      germanVoice = pickGermanVoice();
    };
    germanVoice = pickGermanVoice();
  }

  function speakGerman(text, forceSlow = false) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'de-DE';
      if (!germanVoice) germanVoice = pickGermanVoice();
      if (germanVoice) utter.voice = germanVoice;
      utter.rate = (forceSlow || state.settings.slowSpeech) ? 0.72 : 0.94;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn('Speech error:', e);
    }
  }

  // Preposition styling helper
  function getPrepMeta(prep) {
    return PREPOSITION_META[prep] || PREPOSITION_META.other;
  }

  function formatGermanHTML(word) {
    const meta = getPrepMeta(word.prep);
    if (word.prep && word.verb) {
      return `${escapeHtml(word.verb)} <span class="prep-hl" style="color:${meta.color};background:${meta.bg}">${escapeHtml(word.prep)}</span>`;
    }
    return escapeHtml(word.german);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2300);
  }

  // Theme & standalone check
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.settings.theme === 'dark' ? '#0B1120' : '#F3F6FB');
    }
  }

  function checkStandaloneMode() {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) {
      $('home-install-card')?.classList.add('hidden');
      $('install-btn')?.classList.add('hidden');
    }
  }

  // Navigation
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.querySelectorAll('.tab-item').forEach((b) => b.classList.remove('active'));
    $(`view-${tabName}`)?.classList.add('active');
    document.querySelector(`.tab-item[data-tab="${tabName}"]`)?.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (tabName !== 'boost') stopAudioLoop();
    if (tabName !== 'osd') stopOsdTimer();
    if (tabName === 'home') renderHome();
    if (tabName === 'boost') renderBoostView();
    if (tabName === 'osd') renderOsdLobby();
    if (tabName === 'words') renderWordBank();
    if (tabName === 'settings') renderSettings();
    if (tabName === 'study') {
      if (!sessionQueue.length) startStudySession(studyMode, studyScope);
    } else {
      stopMatchTimer();
    }
  }

  // HOME RENDER
  function renderHome() {
    const words = getAllWords();
    const total = words.length;
    $('header-subtitle').textContent = `${total} Verben mit Präpositionen`;
    $('streak-count').textContent = state.stats.streak;

    let mastered = 0, learning = 0, fresh = 0, dueCount = 0, weakCount = 0;
    words.forEach((w) => {
      const st = getWordStatus(w.id);
      if (st === 'mastered') mastered++;
      else if (st === 'learning') learning++;
      else fresh++;
      if (isDue(w.id)) dueCount++;
      if (isWeakWord(w.id)) weakCount++;
    });

    // Daily ring
    const goal = Number(state.settings.dailyGoal) || 20;
    const done = state.stats.todayDate === todayStr() ? state.stats.todayReviews : 0;
    const pct = Math.min(1, done / goal);
    const circumference = 251.3;
    $('daily-ring').style.strokeDashoffset = (circumference * (1 - pct)).toFixed(1);
    $('today-done').textContent = done;
    $('today-goal-label').textContent = `/ ${goal}`;

    if (done >= goal) {
      $('hero-headline').textContent = 'Daily goal crushed! 🎉';
      $('hero-sub').textContent = `${dueCount} due • Keep your momentum`;
    } else if (dueCount > 0) {
      $('hero-headline').textContent = done === 0 ? 'Ready to memorize!' : 'Keep going!';
      $('hero-sub').textContent = `${dueCount} words ready for smart review`;
    } else {
      $('hero-headline').textContent = 'All caught up!';
      $('hero-sub').textContent = 'Try Preposition Drill or Match Blitz';
    }

    // Tab due badge
    const badge = $('due-tab-badge');
    if (dueCount > 0) {
      badge.textContent = dueCount > 99 ? '99+' : dueCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    // Mastery bar
    const mPct = total ? Math.round((mastered / total) * 100) : 0;
    $('mastery-pct').textContent = `${mPct}% mastered`;
    $('bar-mastered').style.width = `${total ? (mastered / total) * 100 : 0}%`;
    $('bar-learning').style.width = `${total ? (learning / total) * 100 : 0}%`;
    $('bar-new').style.width = `${total ? (fresh / total) * 100 : 0}%`;
    $('count-mastered').textContent = mastered;
    $('count-learning').textContent = learning;
    $('count-new').textContent = fresh;

    // Hero CTA adapts: Guided Learn when new words exist
    const ctaLabel = $('hero-cta-label');
    if (ctaLabel) {
      ctaLabel.textContent = fresh > 0 ? 'Memorize & Quiz (5 Words)' : 'Start Smart Review';
    }

    // New Batch 2 banner status
    const batch2Words = words.filter((w) => w.batch === 2);
    const batch2Learned = batch2Words.filter((w) => getWordStatus(w.id) !== 'new').length;
    const batchSub = $('new-batch-sub');
    if (batchSub) {
      batchSub.textContent = batch2Learned === 0
        ? 'Memorize your 6 new verbs first → then instant quiz'
        : `${batch2Learned} / ${batch2Words.length} memorized • Tap to learn & quiz`;
    }

    // Weak banner
    const weakBtn = $('weak-words-btn');
    if (weakCount > 0) {
      weakBtn.classList.remove('hidden');
      $('weak-words-sub').textContent = `${weakCount} ${weakCount === 1 ? 'word needs' : 'words need'} extra practice`;
    } else {
      weakBtn.classList.add('hidden');
    }

    // Preposition group chips
    const prepCounts = {};
    words.forEach((w) => {
      const k = w.prep || 'other';
      prepCounts[k] = (prepCounts[k] || 0) + 1;
    });
    const sortedPreps = Object.entries(prepCounts).sort((a, b) => b[1] - a[1]);
    $('home-prep-chips').innerHTML = sortedPreps.map(([prep, count]) => {
      const meta = getPrepMeta(prep);
      return `<button class="prep-group-chip" data-jump-prep="${escapeHtml(prep)}" type="button">
        <span class="chip-dot" style="background:${meta.color}"></span>
        <span>${escapeHtml(prep)}</span>
        <span class="chip-count">${count}</span>
      </button>`;
    }).join('');
  }

  // STUDY SESSION BUILDER
  function buildQueue(scope, forcedWordId = null) {
    const words = getAllWords();
    if (forcedWordId) {
      const target = words.find((w) => w.id === forcedWordId);
      const rest = shuffle(words.filter((w) => w.id !== forcedWordId)).slice(0, 9);
      return target ? [target, ...rest] : shuffle(words).slice(0, 10);
    }

    if (scope === 'batch2') {
      const b2 = words.filter((w) => w.batch === 2);
      if (b2.length) return b2;
    }

    if (scope === 'weak') {
      const weak = words.filter((w) => isWeakWord(w.id));
      if (weak.length) return shuffle(weak);
      showToast('No weak words yet — studying all words!');
      return shuffle(words).slice(0, 12);
    }

    if (scope === 'due') {
      const fresh = words.filter((w) => getWordStatus(w.id) === 'new');
      const dueLearning = words.filter((w) => getWordStatus(w.id) !== 'new' && isDue(w.id));
      if (studyMode === 'learn') {
        // In Guided Learn, prioritize unlearned words (newest batch or sequentially) in bite-sized 5-word sets
        if (fresh.length) return fresh.slice(0, 5);
        if (dueLearning.length) return shuffle(dueLearning).slice(0, 5);
        return shuffle(words).slice(0, 5);
      }
      const queue = [...shuffle(dueLearning), ...fresh.slice(0, 10)];
      if (queue.length) return queue.slice(0, 15);
      return shuffle(words).slice(0, 12);
    }

    return shuffle(words);
  }

  function startStudySession(mode = studyMode, scope = studyScope, forcedWordId = null, customWordList = null) {
    studyMode = mode;
    studyScope = scope;
    learnCustomList = Array.isArray(customWordList) && customWordList.length ? customWordList : null;
    sessionQueue = learnCustomList ? [...learnCustomList] : buildQueue(scope, forcedWordId);
    sessionIndex = 0;
    sessionReviewed = 0;
    prepStreak = 0;
    quizScore = 0;
    quizCombo = 0;

    // Update UI tabs & pills
    document.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === mode));
    document.querySelectorAll('.scope-pill').forEach((p) => p.classList.toggle('active', !learnCustomList && p.dataset.scope === scope));
    document.querySelectorAll('.study-pane').forEach((pane) => pane.classList.remove('active'));
    $('session-done-card').classList.add('hidden');
    $(`pane-${mode}`).classList.add('active');

    stopMatchTimer();

    if (mode === 'learn') startLearnSession();
    else if (mode === 'flashcards') renderFlashcard();
    else if (mode === 'prep') renderPrepQuestion();
    else if (mode === 'quiz') renderQuizQuestion();
    else if (mode === 'match') startMatchRound();
  }

  // MODE 0: GUIDED LEARN -> MEMORIZE -> PREP CHECK -> QUIZ
  function startLearnSession() {
    const cap = learnCustomList ? learnCustomList.length : (studyScope === 'batch2' ? 6 : 5);
    learnSet = sessionQueue.slice(0, cap);
    if (!learnSet.length) learnSet = shuffle(getAllWords()).slice(0, 5);
    learnStage = 'memo';
    learnIdx = 0;
    learnSubQueue = [...learnSet];
    learnAnswered = false;
    renderLearnStage();
  }

  function updateLearnStepper(stepNum) {
    [1, 2, 3].forEach((n) => {
      const el = $(`lstep-${n}`);
      if (!el) return;
      el.classList.remove('active', 'done');
      if (n < stepNum) el.classList.add('done');
      else if (n === stepNum) el.classList.add('active');
    });
  }

  function renderLearnStage() {
    ['memo', 'prep', 'quiz', 'done'].forEach((st) => {
      $(`learn-stage-${st}`)?.classList.toggle('hidden', st !== learnStage);
    });

    if (learnStage === 'memo') {
      updateLearnStepper(1);
      renderLearnMemoCard();
    } else if (learnStage === 'prep') {
      updateLearnStepper(2);
      renderLearnPrepQuestion();
    } else if (learnStage === 'quiz') {
      updateLearnStepper(3);
      renderLearnQuizQuestion();
    } else {
      updateLearnStepper(4);
      renderLearnDone();
    }
  }

  function renderLearnMemoCard() {
    const w = learnSet[learnIdx];
    if (!w) return;
    const meta = getPrepMeta(w.prep);

    $('study-counter').textContent = `Step 1 • ${learnIdx + 1} / ${learnSet.length}`;
    $('lm-eyebrow').textContent = `WORD ${learnIdx + 1} OF ${learnSet.length} • MEMORIZE & LISTEN`;

    const pill = $('lm-prep-pill');
    pill.textContent = `${w.prep || 'Verb'} + ${(w.gramCase || 'Akk').slice(0, 3)}`;
    pill.style.color = meta.color;
    pill.style.background = meta.bg;

    $('lm-german').innerHTML = formatGermanHTML(w);
    $('lm-arabic').textContent = w.arabic;
    memoArabicHidden = false;
    $('lm-arabic').classList.remove('blurred');
    $('lm-peek-btn').textContent = '👁️ Hide Arabic to test';

    const rootHook = (typeof WORD_ROOTS !== 'undefined' && WORD_ROOTS[w.id]) || '';
    if (rootHook) {
      $('lm-root-box').classList.remove('hidden');
      $('lm-root-text').textContent = rootHook;
    } else {
      $('lm-root-box').classList.add('hidden');
    }

    $('lm-ex-de').textContent = w.exampleDe || w.german;
    $('lm-ex-ar').textContent = w.exampleAr || '';

    if (w.tip) {
      $('lm-tip-box').classList.remove('hidden');
      $('lm-tip-text').textContent = w.tip;
    } else {
      $('lm-tip-box').classList.add('hidden');
    }

    $('lm-prev-btn').disabled = learnIdx === 0;
    $('lm-prev-btn').style.opacity = learnIdx === 0 ? '0.4' : '1';
    $('lm-next-btn').textContent = learnIdx === learnSet.length - 1
      ? 'Start Preposition Check →'
      : 'Got it! Next →';

    if (state.settings.autoplay) {
      setTimeout(() => speakGerman(w.german), 180);
    }
  }

  function renderLearnPrepQuestion() {
    if (learnIdx >= learnSubQueue.length) {
      learnStage = 'quiz';
      learnIdx = 0;
      learnSubQueue = shuffle(learnSet);
      renderLearnStage();
      return;
    }
    const w = learnSubQueue[learnIdx];
    learnAnswered = false;
    $('study-counter').textContent = `Step 2 • ${learnIdx + 1} / ${learnSubQueue.length}`;
    $('lp-progress').textContent = `${learnIdx + 1} / ${learnSubQueue.length}`;
    $('lp-arabic').textContent = w.arabic;
    $('lp-verb-stem').textContent = w.verb || w.german.replace(/\s+\S+$/, '');

    const blank = $('lp-blank');
    blank.textContent = '___';
    blank.className = 'blank-slot';
    $('lp-feedback').classList.add('hidden');
    $('lp-next-btn').classList.add('hidden');

    const allPreps = Array.from(new Set(getAllWords().map((x) => x.prep).filter(Boolean)));
    const distractors = shuffle(allPreps.filter((p) => p !== w.prep)).slice(0, 3);
    const options = shuffle([w.prep || 'auf', ...distractors]);

    $('lp-options').innerHTML = options.map((opt) =>
      `<button class="prep-opt-btn" data-lp-choice="${escapeHtml(opt)}" type="button">${escapeHtml(opt)}</button>`
    ).join('');
  }

  function handleLearnPrepAnswer(choice, btnEl) {
    if (learnAnswered) return;
    learnAnswered = true;
    const w = learnSubQueue[learnIdx];
    const isRight = choice === w.prep;

    const blank = $('lp-blank');
    blank.textContent = w.prep;
    blank.classList.add(isRight ? 'filled-ok' : 'filled-bad');

    $('lp-options').querySelectorAll('.prep-opt-btn').forEach((b) => {
      b.disabled = true;
      if (b.dataset.lpChoice === w.prep) b.classList.add('opt-correct');
      else if (b === btnEl && !isRight) b.classList.add('opt-wrong');
    });

    if (!isRight) {
      // Loop missed word back so you lock it in before advancing!
      learnSubQueue.push(w);
      showToast('No worries — we will retry this one!');
    }
    applyQuickResult(w.id, isRight);

    $('lp-ex-de').textContent = w.exampleDe || w.german;
    $('lp-ex-ar').textContent = w.exampleAr || '';
    $('lp-tip').textContent = w.tip ? `💡 ${w.tip}` : '';
    $('lp-feedback').classList.remove('hidden');
    $('lp-next-btn').textContent = learnIdx === learnSubQueue.length - 1
      ? 'Start Final Quiz →'
      : 'Next →';
    $('lp-next-btn').classList.remove('hidden');

    if (state.settings.autoplay) speakGerman(w.german);
  }

  function renderLearnQuizQuestion() {
    if (learnIdx >= learnSubQueue.length) {
      learnStage = 'done';
      renderLearnStage();
      return;
    }
    const w = learnSubQueue[learnIdx];
    learnAnswered = false;
    $('study-counter').textContent = `Step 3 • ${learnIdx + 1} / ${learnSubQueue.length}`;
    $('lq-q-text').innerHTML = formatGermanHTML(w);
    $('lq-q-sub').textContent = `Choose the Arabic meaning (+ ${w.gramCase || 'Akkusativ'})`;
    $('lq-feedback').classList.add('hidden');
    $('lq-next-btn').classList.add('hidden');

    if (state.settings.autoplay) speakGerman(w.german);

    const others = shuffle(getAllWords().filter((x) => x.id !== w.id)).slice(0, 3);
    const options = shuffle([w, ...others]);

    $('lq-options').innerHTML = options.map((opt) =>
      `<button class="quiz-opt-btn rtl" data-lq-id="${escapeHtml(opt.id)}" type="button">${escapeHtml(opt.arabic)}</button>`
    ).join('');
  }

  function handleLearnQuizAnswer(chosenId, btnEl) {
    if (learnAnswered) return;
    learnAnswered = true;
    const w = learnSubQueue[learnIdx];
    const isRight = chosenId === w.id;

    $('lq-options').querySelectorAll('.quiz-opt-btn').forEach((b) => {
      b.disabled = true;
      if (b.dataset.lqId === w.id) b.classList.add('opt-correct');
      else if (b === btnEl && !isRight) b.classList.add('opt-wrong');
    });

    if (!isRight) {
      learnSubQueue.push(w);
      showToast('Retry queued so you lock it in!');
    }
    applyQuickResult(w.id, isRight);

    $('lq-fb-de').textContent = w.exampleDe || w.german;
    $('lq-fb-ar').textContent = w.exampleAr || '';
    $('lq-feedback').classList.remove('hidden');
    $('lq-next-btn').textContent = learnIdx === learnSubQueue.length - 1
      ? 'Finish Lesson 🎉'
      : 'Next →';
    $('lq-next-btn').classList.remove('hidden');
  }

  function renderLearnDone() {
    $('study-counter').textContent = 'Completed!';
    $('ld-summary').textContent = `Awesome! You memorized and passed both checks on ${learnSet.length} German verbs.`;
    $('ld-checklist').innerHTML = learnSet.map((w) => `
      <div class="learned-check-row">
        <span class="learned-check-de">✅ ${formatGermanHTML(w)}</span>
        <span class="learned-check-ar rtl">${escapeHtml(w.arabic)}</span>
      </div>
    `).join('');
    renderHome();
  }

  function showSessionComplete() {
    document.querySelectorAll('.study-pane').forEach((pane) => pane.classList.remove('active'));
    $('session-done-card').classList.remove('hidden');
    $('session-done-summary').textContent = `Awesome work! You practiced ${sessionReviewed} words in this session.`;
    renderHome();
  }

  // MODE 1: FLASHCARDS
  function renderFlashcard() {
    if (sessionIndex >= sessionQueue.length) {
      showSessionComplete();
      return;
    }
    const word = sessionQueue[sessionIndex];
    const status = getWordStatus(word.id);
    const meta = getPrepMeta(word.prep);

    cardFlipped = false;
    $('flashcard').classList.remove('flipped');
    $('fc-reveal-wrap').classList.remove('hidden');
    $('fc-srs-wrap').classList.add('hidden');
    $('study-counter').textContent = `${sessionIndex + 1} / ${sessionQueue.length}`;

    // Direction
    if (state.settings.direction === 'mixed') {
      currentCardDirection = Math.random() < 0.5 ? 'de-ar' : 'ar-de';
    } else {
      currentCardDirection = state.settings.direction;
    }

    const badge = $('fc-status-badge');
    badge.textContent = status === 'new' ? 'New' : status === 'mastered' ? 'Mastered' : 'Learning';
    badge.className = `case-badge st-${status}`;

    const frontWordEl = $('fc-front-word');
    if (currentCardDirection === 'de-ar') {
      $('fc-front-label').textContent = 'GERMAN VERB';
      frontWordEl.className = 'fc-main-word';
      frontWordEl.innerHTML = formatGermanHTML(word);
      $('fc-front-hint').textContent = `+ ${word.gramCase || 'Akkusativ'}`;
      $('fc-speak-btn').classList.remove('hidden');
      $('fc-speak-slow-btn').classList.remove('hidden');
      if (state.settings.autoplay) {
        setTimeout(() => speakGerman(word.german), 180);
      }
    } else {
      $('fc-front-label').textContent = 'ARABIC MEANING — RECALL GERMAN';
      frontWordEl.className = 'fc-main-word rtl';
      frontWordEl.textContent = word.arabic;
      $('fc-front-hint').textContent = `Preposition + ${word.gramCase || 'Akkusativ'}`;
      $('fc-speak-btn').classList.add('hidden');
      $('fc-speak-slow-btn').classList.add('hidden');
    }

    // Back face
    const prepPill = $('fc-prep-pill');
    prepPill.textContent = `${word.prep || 'Verb'} + ${(word.gramCase || 'Akk').slice(0, 3)}`;
    prepPill.style.color = meta.color;
    prepPill.style.background = meta.bg;

    $('fc-back-german').innerHTML = formatGermanHTML(word);
    $('fc-back-arabic').textContent = word.arabic;
    $('fc-ex-de').textContent = word.exampleDe || word.german;
    $('fc-ex-ar').textContent = word.exampleAr || '';

    const tipBox = $('fc-tip-box');
    if (word.tip) {
      tipBox.classList.remove('hidden');
      $('fc-tip-text').textContent = word.tip;
    } else {
      tipBox.classList.add('hidden');
    }

    // Interval previews
    [1, 2, 3, 4].forEach((q) => {
      const { label } = previewRating(word.id, q);
      $(`int-${q}`).textContent = label;
    });
  }

  function flipFlashcard() {
    if (cardFlipped) return;
    cardFlipped = true;
    $('flashcard').classList.add('flipped');
    $('fc-reveal-wrap').classList.add('hidden');
    $('fc-srs-wrap').classList.remove('hidden');
    const word = sessionQueue[sessionIndex];
    if (word && currentCardDirection === 'ar-de' && state.settings.autoplay) {
      speakGerman(word.german);
    }
  }

  function rateFlashcard(quality) {
    const word = sessionQueue[sessionIndex];
    if (!word) return;
    const { nextState } = previewRating(word.id, quality);
    state.progress[word.id] = nextState;
    recordDailyActivity();
    sessionReviewed += 1;

    // If "Again", re-insert 3 cards later so user locks it in during same session!
    if (quality === 1) {
      const insertAt = Math.min(sessionQueue.length, sessionIndex + 3);
      sessionQueue.splice(insertAt, 0, word);
    }

    sessionIndex += 1;
    renderFlashcard();
  }

  // MODE 2: PREPOSITION DRILL
  function renderPrepQuestion() {
    if (sessionIndex >= sessionQueue.length) {
      showSessionComplete();
      return;
    }
    const word = sessionQueue[sessionIndex];
    prepAnswered = false;
    $('study-counter').textContent = `${sessionIndex + 1} / ${sessionQueue.length}`;
    $('prep-streak').textContent = `Streak: ${prepStreak}`;
    $('prep-arabic').textContent = word.arabic;
    $('prep-verb-stem').textContent = word.verb || word.german.replace(/\s+\S+$/, '');

    const blank = $('prep-blank');
    blank.textContent = '___';
    blank.className = 'blank-slot';
    $('prep-feedback-box').classList.add('hidden');
    $('prep-next-btn').classList.add('hidden');

    // Build 4 preposition choices
    const allPreps = Array.from(new Set(getAllWords().map((w) => w.prep).filter(Boolean)));
    const distractors = shuffle(allPreps.filter((p) => p !== word.prep)).slice(0, 3);
    const options = shuffle([word.prep || 'auf', ...distractors]);

    const grid = $('prep-options');
    grid.innerHTML = options.map((opt) =>
      `<button class="prep-opt-btn" data-prep-choice="${escapeHtml(opt)}" type="button">${escapeHtml(opt)}</button>`
    ).join('');
  }

  function handlePrepAnswer(choice, btnEl) {
    if (prepAnswered) return;
    prepAnswered = true;
    const word = sessionQueue[sessionIndex];
    const isRight = choice === word.prep;

    const blank = $('prep-blank');
    blank.textContent = word.prep;
    blank.classList.add(isRight ? 'filled-ok' : 'filled-bad');

    document.querySelectorAll('.prep-opt-btn').forEach((b) => {
      b.disabled = true;
      if (b.dataset.prepChoice === word.prep) b.classList.add('opt-correct');
      else if (b === btnEl && !isRight) b.classList.add('opt-wrong');
    });

    if (isRight) {
      prepStreak += 1;
    } else {
      prepStreak = 0;
      const insertAt = Math.min(sessionQueue.length, sessionIndex + 3);
      sessionQueue.splice(insertAt, 0, word);
    }

    applyQuickResult(word.id, isRight);
    sessionReviewed += 1;
    $('prep-streak').textContent = `Streak: ${prepStreak}`;

    $('prep-ex-de').textContent = word.exampleDe || word.german;
    $('prep-ex-ar').textContent = word.exampleAr || '';
    $('prep-tip').textContent = word.tip ? `💡 ${word.tip}` : '';
    $('prep-feedback-box').classList.remove('hidden');
    $('prep-next-btn').classList.remove('hidden');

    if (state.settings.autoplay) speakGerman(word.german);
  }

  // MODE 3: SPEED QUIZ
  function renderQuizQuestion() {
    if (sessionIndex >= sessionQueue.length) {
      showSessionComplete();
      return;
    }
    const word = sessionQueue[sessionIndex];
    quizAnswered = false;
    $('study-counter').textContent = `${sessionIndex + 1} / ${sessionQueue.length}`;
    $('quiz-score-pill').textContent = `Score: ${quizScore}`;
    $('quiz-combo-pill').textContent = `🔥 ${quizCombo}`;
    $('quiz-dir-btn').textContent = quizDir === 'de-ar' ? 'DE → AR' : 'AR → DE';
    $('quiz-feedback').classList.add('hidden');
    $('quiz-next-btn').classList.add('hidden');

    const qText = $('quiz-q-text');
    if (quizDir === 'de-ar') {
      $('quiz-q-label').textContent = 'WHAT DOES THIS VERB MEAN?';
      qText.className = 'quiz-q-text';
      qText.innerHTML = formatGermanHTML(word);
      $('quiz-q-sub').textContent = `+ ${word.gramCase || 'Akkusativ'}`;
      $('quiz-speak-btn').classList.remove('hidden');
      if (state.settings.autoplay) speakGerman(word.german);
    } else {
      $('quiz-q-label').textContent = 'CHOOSE THE GERMAN VERB';
      qText.className = 'quiz-q-text rtl';
      qText.textContent = word.arabic;
      $('quiz-q-sub').textContent = 'Pick the exact verb + preposition';
      $('quiz-speak-btn').classList.add('hidden');
    }

    const others = shuffle(getAllWords().filter((w) => w.id !== word.id)).slice(0, 3);
    const options = shuffle([word, ...others]);

    $('quiz-options').innerHTML = options.map((opt) => {
      const label = quizDir === 'de-ar' ? escapeHtml(opt.arabic) : escapeHtml(opt.german);
      const cls = quizDir === 'de-ar' ? 'quiz-opt-btn rtl' : 'quiz-opt-btn';
      return `<button class="${cls}" data-quiz-id="${escapeHtml(opt.id)}" type="button">${label}</button>`;
    }).join('');
  }

  function handleQuizAnswer(chosenId, btnEl) {
    if (quizAnswered) return;
    quizAnswered = true;
    const word = sessionQueue[sessionIndex];
    const isRight = chosenId === word.id;

    document.querySelectorAll('.quiz-opt-btn').forEach((b) => {
      b.disabled = true;
      if (b.dataset.quizId === word.id) b.classList.add('opt-correct');
      else if (b === btnEl && !isRight) b.classList.add('opt-wrong');
    });

    if (isRight) {
      quizScore += 10 + quizCombo * 2;
      quizCombo += 1;
    } else {
      quizCombo = 0;
    }

    applyQuickResult(word.id, isRight);
    sessionReviewed += 1;
    $('quiz-score-pill').textContent = `Score: ${quizScore}`;
    $('quiz-combo-pill').textContent = `🔥 ${quizCombo}`;

    $('quiz-fb-de').textContent = word.exampleDe || word.german;
    $('quiz-fb-ar').textContent = word.exampleAr || word.arabic;
    $('quiz-feedback').classList.remove('hidden');
    $('quiz-next-btn').classList.remove('hidden');

    if (quizDir === 'ar-de' && state.settings.autoplay) speakGerman(word.german);
  }

  // MODE 4: MATCH BLITZ
  function stopMatchTimer() {
    if (matchTimerHandle) {
      clearInterval(matchTimerHandle);
      matchTimerHandle = null;
    }
  }

  function startMatchRound() {
    stopMatchTimer();
    const pool = sessionQueue.length >= 5 ? sessionQueue : getAllWords();
    matchWords = shuffle(pool).slice(0, 5);
    matchSelectedDe = null;
    matchSelectedAr = null;
    matchMatchedIds = new Set();
    matchStartTime = 0;

    $('study-counter').textContent = `0 / ${matchWords.length} pairs`;
    $('match-timer').textContent = '0.0s';
    $('match-best').textContent = state.stats.bestMatchSec ? `${state.stats.bestMatchSec.toFixed(1)}s` : '--';
    $('match-win-card').classList.add('hidden');

    const deList = shuffle(matchWords);
    const arList = shuffle(matchWords);

    $('match-col-de').innerHTML = deList.map((w) =>
      `<button class="match-tile" data-match-side="de" data-match-id="${w.id}" type="button">${formatGermanHTML(w)}</button>`
    ).join('');

    $('match-col-ar').innerHTML = arList.map((w) =>
      `<button class="match-tile rtl" data-match-side="ar" data-match-id="${w.id}" type="button">${escapeHtml(w.arabic)}</button>`
    ).join('');
  }

  function ensureMatchTimerRunning() {
    if (matchStartTime) return;
    matchStartTime = performance.now();
    matchTimerHandle = setInterval(() => {
      const elapsed = (performance.now() - matchStartTime) / 1000;
      $('match-timer').textContent = `${elapsed.toFixed(1)}s`;
    }, 100);
  }

  function handleMatchTap(tile) {
    const side = tile.dataset.matchSide;
    const id = tile.dataset.matchId;
    if (matchMatchedIds.has(id)) return;

    ensureMatchTimerRunning();

    if (side === 'de') {
      document.querySelectorAll('[data-match-side="de"].selected').forEach((el) => el.classList.remove('selected'));
      tile.classList.add('selected');
      matchSelectedDe = tile;
    } else {
      document.querySelectorAll('[data-match-side="ar"].selected').forEach((el) => el.classList.remove('selected'));
      tile.classList.add('selected');
      matchSelectedAr = tile;
    }

    if (matchSelectedDe && matchSelectedAr) {
      const deEl = matchSelectedDe;
      const arEl = matchSelectedAr;
      matchSelectedDe = null;
      matchSelectedAr = null;

      if (deEl.dataset.matchId === arEl.dataset.matchId) {
        const matchedId = deEl.dataset.matchId;
        matchMatchedIds.add(matchedId);
        deEl.classList.remove('selected');
        arEl.classList.remove('selected');
        deEl.classList.add('matched');
        arEl.classList.add('matched');

        const w = matchWords.find((x) => x.id === matchedId);
        if (w) {
          applyQuickResult(w.id, true);
          if (state.settings.autoplay) speakGerman(w.german);
        }

        $('study-counter').textContent = `${matchMatchedIds.size} / ${matchWords.length} pairs`;

        if (matchMatchedIds.size === matchWords.length) {
          stopMatchTimer();
          const sec = (performance.now() - matchStartTime) / 1000;
          $('match-timer').textContent = `${sec.toFixed(1)}s`;
          let bestNote = `Finished in ${sec.toFixed(1)}s!`;
          if (!state.stats.bestMatchSec || sec < state.stats.bestMatchSec) {
            state.stats.bestMatchSec = sec;
            saveState();
            $('match-best').textContent = `${sec.toFixed(1)}s`;
            bestNote = `New Personal Best: ${sec.toFixed(1)}s! 🏆`;
          }
          $('match-win-text').textContent = bestNote;
          $('match-win-card').classList.remove('hidden');
        }
      } else {
        deEl.classList.add('shake');
        arEl.classList.add('shake');
        applyQuickResult(deEl.dataset.matchId, false);
        setTimeout(() => {
          deEl.classList.remove('selected', 'shake');
          arEl.classList.remove('selected', 'shake');
        }, 350);
      }
    }
  }

  // WORD BANK
  function renderWordBank() {
    const words = getAllWords();
    const prepCounts = {};
    words.forEach((w) => {
      const p = w.prep || 'other';
      prepCounts[p] = (prepCounts[p] || 0) + 1;
    });

    const preps = ['all', ...Object.keys(prepCounts).sort((a, b) => prepCounts[b] - prepCounts[a])];
    $('prep-filter-bar').innerHTML = preps.map((p) => {
      const label = p === 'all' ? `All (${words.length})` : `${p} (${prepCounts[p]})`;
      return `<button class="filter-chip ${filterPrep === p ? 'active' : ''}" data-prep-filter="${escapeHtml(p)}" type="button">${escapeHtml(label)}</button>`;
    }).join('');

    const q = filterSearch.trim().toLowerCase();
    const filtered = words.filter((w) => {
      if (filterPrep !== 'all' && (w.prep || 'other') !== filterPrep) return false;
      if (filterStatus !== 'all' && getWordStatus(w.id) !== filterStatus) return false;
      if (q) {
        const hay = `${w.german} ${w.arabic} ${w.prep} ${w.exampleDe || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $('words-filtered-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'word' : 'words'}`;

    if (!filtered.length) {
      $('word-list').innerHTML = `<div class="card" style="text-align:center;color:var(--text-muted)">No matching words found.</div>`;
      return;
    }

    $('word-list').innerHTML = filtered.map((w) => {
      const st = getWordStatus(w.id);
      const stLabel = st === 'new' ? 'New' : st === 'mastered' ? 'Mastered' : 'Learning';
      return `<div class="word-row" data-word-id="${escapeHtml(w.id)}">
        <button class="mini-audio-btn" data-speak-word="${escapeHtml(w.german)}" type="button" aria-label="Listen">🔊</button>
        <div class="word-row-main">
          <div class="word-row-de">${formatGermanHTML(w)}</div>
          <div class="word-row-ar rtl">${escapeHtml(w.arabic)}</div>
          <div class="word-row-meta">
            <span class="status-pill st-${st}">${stLabel}</span>
            <span class="muted-text" style="font-size:11px">+ ${escapeHtml(w.gramCase || 'Akkusativ')}</span>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  function openWordDetail(wordId) {
    const word = getAllWords().find((w) => w.id === wordId);
    if (!word) return;
    activeDetailWordId = wordId;
    const meta = getPrepMeta(word.prep);
    const p = getProgress(word.id);
    const st = getWordStatus(word.id);

    const pill = $('detail-prep-pill');
    pill.textContent = `${word.prep || 'Verb'} + ${word.gramCase || 'Akkusativ'}`;
    pill.style.color = meta.color;
    pill.style.background = meta.bg;

    $('detail-german').innerHTML = formatGermanHTML(word);
    $('detail-arabic').textContent = word.arabic;
    $('detail-ex-de').textContent = word.exampleDe || word.german;
    $('detail-ex-ar').textContent = word.exampleAr || '—';

    if (word.tip) {
      $('detail-tip-wrap').classList.remove('hidden');
      $('detail-tip').textContent = word.tip;
    } else {
      $('detail-tip-wrap').classList.add('hidden');
    }

    const totalAttempts = p.correct + p.wrong;
    const acc = totalAttempts ? `${Math.round((p.correct / totalAttempts) * 100)}%` : '—';
    $('detail-stats').innerHTML = `
      <div class="stat-box"><strong>${st[0].toUpperCase() + st.slice(1)}</strong><span>Status</span></div>
      <div class="stat-box"><strong>${acc}</strong><span>Accuracy</span></div>
      <div class="stat-box"><strong>${p.intervalDays >= 1 ? p.intervalDays + 'd' : 'Today'}</strong><span>Interval</span></div>
    `;

    const isCustom = state.customWords.some((c) => c.id === wordId);
    $('detail-delete-btn').classList.toggle('hidden', !isCustom);
    openModal('modal-detail');
  }

  // ADD / BULK IMPORT WORDS
  function parseVerbAndPrep(germanStr, manualPrep = '') {
    const cleaned = germanStr.trim().replace(/\s+/g, ' ');
    if (manualPrep && manualPrep.trim()) {
      const p = manualPrep.trim().toLowerCase();
      const verb = cleaned.toLowerCase().endsWith(' ' + p)
        ? cleaned.slice(0, -(p.length + 1)).trim()
        : cleaned;
      return { verb, prep: p, german: cleaned };
    }
    const parts = cleaned.split(' ');
    const last = parts[parts.length - 1]?.toLowerCase();
    if (parts.length > 1 && KNOWN_PREPS.includes(last)) {
      return { verb: parts.slice(0, -1).join(' '), prep: last, german: cleaned };
    }
    return { verb: cleaned, prep: '', german: cleaned };
  }

  function handleAddSingle(e) {
    e.preventDefault();
    const gRaw = $('in-german').value.trim();
    const aRaw = $('in-arabic').value.trim();
    if (!gRaw || !aRaw) return;

    const { verb, prep, german } = parseVerbAndPrep(gRaw, $('in-prep').value);
    const newWord = {
      id: 'c_' + Date.now(),
      verb,
      prep,
      german,
      arabic: aRaw,
      gramCase: $('in-case').value || 'Akkusativ',
      exampleDe: $('in-ex-de').value.trim(),
      exampleAr: $('in-ex-ar').value.trim(),
      tip: $('in-tip').value.trim()
    };

    state.customWords.push(newWord);
    saveState();
    e.target.reset();
    closeModal('modal-add');
    renderWordBank();
    renderHome();
    showToast(`Added "${newWord.german}"!`);
  }

  function handleAddBulk(e) {
    e.preventDefault();
    const raw = $('in-bulk').value.trim();
    if (!raw) return;

    const existingSet = new Set(getAllWords().map((w) => w.german.toLowerCase()));
    const lines = raw.split(/\r?\n/);
    let added = 0;

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let parts = trimmed.split('\t').map((s) => s.trim()).filter(Boolean);
      if (parts.length < 2) {
        parts = trimmed.split(/\s+-\s+|\s+—\s+/).map((s) => s.trim()).filter(Boolean);
      }
      if (parts.length >= 3 && /^\d+$/.test(parts[0])) {
        parts = parts.slice(1);
      }
      if (parts.length < 2) return;
      const germanRaw = parts[0];
      const arabicRaw = parts.slice(1).join(' ');
      if (/^german$/i.test(germanRaw) || existingSet.has(germanRaw.toLowerCase())) return;

      const { verb, prep, german } = parseVerbAndPrep(germanRaw);
      state.customWords.push({
        id: `cb_${Date.now()}_${idx}`,
        verb,
        prep,
        german,
        arabic: arabicRaw,
        gramCase: 'Akkusativ',
        exampleDe: '',
        exampleAr: '',
        tip: ''
      });
      existingSet.add(german.toLowerCase());
      added++;
    });

    saveState();
    $('in-bulk').value = '';
    closeModal('modal-add');
    renderWordBank();
    renderHome();
    showToast(added > 0 ? `Imported ${added} new words!` : 'No new unique words found.');
  }

  // SETTINGS
  function renderSettings() {
    $('setting-direction').value = state.settings.direction;
    $('setting-goal').value = String(state.settings.dailyGoal);
    $('setting-autoplay').checked = !!state.settings.autoplay;
    $('setting-slow').checked = !!state.settings.slowSpeech;
    $('setting-theme').value = state.settings.theme;
  }

  // MODALS
  function openModal(id) {
    $(id)?.classList.remove('hidden');
  }

  function closeModal(id) {
    $(id)?.classList.add('hidden');
  }

  // TOUCH SWIPE ON FLASHCARD
  function initCardGestures() {
    const card = $('flashcard');
    let startX = 0, startY = 0;

    card.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    card.addEventListener('touchend', (e) => {
      if (!cardFlipped) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx > 0) rateFlashcard(3); // Swipe right = Good
        else rateFlashcard(1);        // Swipe left = Again
      }
    }, { passive: true });
  }

  // FAST MEMORY BOOST VIEW (Brain Families + Confusing Twins + Hands-Free Audio Loop)
  function renderBoostView() {
    const words = getAllWords();
    const byId = Object.fromEntries(words.map((w) => [w.id, w]));

    // 1. Render 7 Brain Families
    if (typeof MEMORY_FAMILIES !== 'undefined') {
      $('families-list').innerHTML = MEMORY_FAMILIES.map((fam) => {
        const famWords = fam.wordIds.map((id) => byId[id]).filter(Boolean);
        const learnedCount = famWords.filter((w) => getWordStatus(w.id) !== 'new').length;
        const meta = getPrepMeta(fam.prep);
        return `
          <div class="family-card">
            <div class="family-top">
              <div class="family-title-wrap">
                <div class="family-emoji">${fam.emoji}</div>
                <div>
                  <h4>${escapeHtml(fam.title)}</h4>
                  <div class="family-hook">${escapeHtml(fam.hook)}</div>
                </div>
              </div>
              <span class="prep-pill" style="color:${meta.color};background:${meta.bg}">${learnedCount}/${famWords.length}</span>
            </div>
            <div class="family-rule-ar rtl">${escapeHtml(fam.ruleAr)}</div>
            <div class="family-words-pills">
              ${famWords.map((w) => {
                const isLearned = getWordStatus(w.id) !== 'new';
                return `<button class="family-word-pill ${isLearned ? 'learned-pill' : ''}" data-speak-word="${escapeHtml(w.german)}" type="button">🔊 ${escapeHtml(w.german)}</button>`;
              }).join('')}
            </div>
            <button class="primary-btn full-w" data-learn-family="${escapeHtml(fam.id)}" type="button">
              Memorize &amp; Quiz This Family (${famWords.length}) →
            </button>
          </div>
        `;
      }).join('');
    }

    // 2. Render Confusing Twins
    if (typeof CONFUSING_TWINS !== 'undefined') {
      $('twins-list').innerHTML = CONFUSING_TWINS.map((tw) => {
        const left = byId[tw.leftId];
        const right = byId[tw.rightId];
        if (!left || !right) return '';
        return `
          <div class="twin-card">
            <div class="twin-title">${escapeHtml(tw.title)}</div>
            <div class="twin-grid">
              <div class="twin-side" data-speak-word="${escapeHtml(left.german)}">
                <span class="twin-tag rtl">${escapeHtml(tw.leftTag)}</span>
                <div class="twin-de">${formatGermanHTML(left)}</div>
                <div class="twin-ar rtl">${escapeHtml(left.arabic)}</div>
              </div>
              <div class="twin-side" data-speak-word="${escapeHtml(right.german)}">
                <span class="twin-tag rtl">${escapeHtml(tw.rightTag)}</span>
                <div class="twin-de">${formatGermanHTML(right)}</div>
                <div class="twin-ar rtl">${escapeHtml(right.arabic)}</div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Hands-Free Audio Recall Loop
  function getAudioLoopWords() {
    const words = getAllWords();
    const scope = $('audio-loop-scope')?.value || 'batch2';
    if (scope === 'batch2') return words.filter((w) => w.batch === 2);
    if (scope === 'new') {
      const fresh = words.filter((w) => getWordStatus(w.id) === 'new');
      return fresh.length ? fresh : words;
    }
    if (scope === 'weak') {
      const weak = words.filter((w) => isWeakWord(w.id));
      return weak.length ? weak : words;
    }
    return words;
  }

  function speakGermanAsync(text) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window) || !text) {
        setTimeout(resolve, 700);
        return;
      }
      let settled = false;
      const done = () => {
        if (!settled) {
          settled = true;
          clearTimeout(fallback);
          resolve();
        }
      };
      const fallback = setTimeout(done, Math.max(2200, text.length * 110));
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'de-DE';
        if (!germanVoice) germanVoice = pickGermanVoice();
        if (germanVoice) utter.voice = germanVoice;
        utter.rate = state.settings.slowSpeech ? 0.72 : 0.92;
        utter.onend = done;
        utter.onerror = done;
        window.speechSynthesis.speak(utter);
      } catch {
        done();
      }
    });
  }

  function waitAudio(ms) {
    return new Promise((resolve) => {
      audioLoopTimer = setTimeout(resolve, ms);
    });
  }

  function stopAudioLoop() {
    audioLoopActive = false;
    clearTimeout(audioLoopTimer);
    audioLoopTimer = null;
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    const playBtn = $('audio-play-btn');
    if (playBtn) playBtn.textContent = '▶ Play Loop';
    const st = $('audio-stage-status');
    if (st && st.textContent.startsWith('Playing')) st.textContent = 'Paused';
  }

  async function runAudioLoop() {
    while (audioLoopActive && audioLoopQueue.length) {
      const w = audioLoopQueue[audioLoopIdx % audioLoopQueue.length];
      $('audio-stage-status').textContent = `Playing ${(audioLoopIdx % audioLoopQueue.length) + 1} / ${audioLoopQueue.length} • Recall the Arabic!`;
      $('audio-stage-de').innerHTML = formatGermanHTML(w);
      $('audio-stage-ar').textContent = '• • •';
      $('audio-stage-ex').textContent = '';

      await speakGermanAsync(w.german);
      if (!audioLoopActive) return;

      if (audioLoopRepeatTwice) {
        await waitAudio(500);
        if (!audioLoopActive) return;
        await speakGermanAsync(w.german);
        if (!audioLoopActive) return;
      }

      // Pause 1.8s so brain actively recalls Arabic meaning before reveal
      await waitAudio(1800);
      if (!audioLoopActive) return;

      $('audio-stage-status').textContent = `Playing ${(audioLoopIdx % audioLoopQueue.length) + 1} / ${audioLoopQueue.length} • Answer & Example`;
      $('audio-stage-ar').textContent = w.arabic;
      $('audio-stage-ex').textContent = w.exampleDe || '';

      if (w.exampleDe) {
        await speakGermanAsync(w.exampleDe);
        if (!audioLoopActive) return;
      }

      await waitAudio(1600);
      if (!audioLoopActive) return;

      audioLoopIdx = (audioLoopIdx + 1) % audioLoopQueue.length;
    }
  }

  function startAudioLoop() {
    audioLoopQueue = getAudioLoopWords();
    if (!audioLoopQueue.length) {
      showToast('No words in this selection.');
      return;
    }
    audioLoopIdx = 0;
    audioLoopActive = true;
    $('audio-play-btn').textContent = '⏸ Pause Loop';
    runAudioLoop();
  }

  // ÖSD ZERTIFIKAT B2 — LESEN (AUFGABE 3 & AUFGABE 4) SIMULATOR
  function getOsdBestScores() {
    if (!state.stats.osdBest || typeof state.stats.osdBest !== 'object') {
      state.stats.osdBest = {};
    }
    return state.stats.osdBest;
  }

  function stopOsdTimer() {
    if (osdTimerHandle) {
      clearInterval(osdTimerHandle);
      osdTimerHandle = null;
    }
  }

  function formatMmSs(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${m}:${sec}`;
  }

  function renderOsdLobby() {
    stopOsdTimer();
    $('osd-lobby')?.classList.remove('hidden');
    $('osd-runner')?.classList.add('hidden');

    document.querySelectorAll('[data-osd-task]').forEach((b) => {
      b.classList.toggle('active', b.dataset.osdTask === osdSelectedTask);
    });
    document.querySelectorAll('[data-osd-style]').forEach((b) => {
      b.classList.toggle('active', b.dataset.osdStyle === osdStyle);
    });

    const list = osdSelectedTask === 'a3'
      ? (typeof OSD_AUFGABE_3 !== 'undefined' ? OSD_AUFGABE_3 : [])
      : (typeof OSD_AUFGABE_4 !== 'undefined' ? OSD_AUFGABE_4 : []);

    const bestMap = getOsdBestScores();
    $('osd-tests-list').innerHTML = list.map((t) => {
      const best = bestMap[t.id];
      const hasBest = typeof best === 'number';
      const passed = hasBest && best >= 2.5;
      const badgeText = hasBest ? `Best: ${best.toFixed(1)} / 5 Pkt` : 'Not attempted';
      return `
        <div class="osd-test-card">
          <div class="osd-test-top">
            <div>
              <h4>${escapeHtml(t.title)}</h4>
              <div class="muted-text">${escapeHtml(t.subtitle)}</div>
              <div class="osd-test-ar rtl" style="margin-top:4px">${escapeHtml(t.topicAr)}</div>
            </div>
            <span class="osd-best-badge ${passed ? 'passed' : ''}">${badgeText}</span>
          </div>
          <button class="primary-btn full-w" data-start-osd="${escapeHtml(t.id)}" data-osd-kind="${osdSelectedTask}" type="button">
            ${osdStyle === 'exam' ? '⏱️ Start Real Exam (15 min)' : '💡 Start Practice Mode'} →
          </button>
        </div>
      `;
    }).join('');
  }

  function startOsdTest(kind, testId) {
    const list = kind === 'a3' ? OSD_AUFGABE_3 : OSD_AUFGABE_4;
    const test = list.find((t) => t.id === testId);
    if (!test) return;

    osdActiveKind = kind;
    osdActiveTest = test;
    osdSubmitted = false;
    lastFocusedOsdInput = null;
    osdStartTimestamp = Date.now();
    osdSecondsLeft = (test.timeMin || 15) * 60;

    $('osd-lobby').classList.add('hidden');
    $('osd-runner').classList.remove('hidden');
    $('osd-submit-wrap').classList.remove('hidden');
    $('osd-result-panel').classList.add('hidden');
    $('osd-hint-banner').classList.add('hidden');
    $('osd-active-title').textContent = `${kind === 'a3' ? 'Aufgabe 3' : 'Aufgabe 4'} — ${test.title}`;
    $('osd-active-instruction').textContent = test.instruction;

    const a3El = $('osd-a3-paper');
    const a4El = $('osd-a4-paper');

    if (kind === 'a3') {
      a4El.innerHTML = '';
      a3El.classList.remove('hidden');
      a4El.classList.add('hidden');
      renderAufgabe3Paper(test);
    } else {
      a3El.innerHTML = '';
      a4El.classList.remove('hidden');
      a3El.classList.add('hidden');
      renderAufgabe4Paper(test);
    }

    updateOsdFilledCount();

    // Timer
    stopOsdTimer();
    const timerPill = $('osd-timer-pill');
    timerPill.classList.remove('urgent');
    if (osdStyle === 'exam') {
      timerPill.textContent = `⏱️ ${formatMmSs(osdSecondsLeft)}`;
      osdTimerHandle = setInterval(() => {
        osdSecondsLeft -= 1;
        timerPill.textContent = `⏱️ ${formatMmSs(osdSecondsLeft)}`;
        if (osdSecondsLeft <= 120) timerPill.classList.add('urgent');
        if (osdSecondsLeft <= 0) {
          stopOsdTimer();
          showToast('Zeit abgelaufen! Auto-grading...');
          gradeOsdTest();
        }
      }, 1000);
    } else {
      timerPill.textContent = '💡 Practice Mode';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAufgabe3Paper(test) {
    const showHints = osdStyle === 'practice';
    const rowsHtml = test.lines.map((line) => {
      if (line.type === 'example') {
        return `
          <div class="a3-row">
            <div class="a3-text-col">${escapeHtml(line.stem)}</div>
            <div class="a3-margin-col">
              <span class="a3-num ex-num">${escapeHtml(line.label)}</span>
              <span class="a3-example-ans">${escapeHtml(line.answer)}</span>
            </div>
          </div>
          ${line.nextStart ? `<div class="a3-row"><div class="a3-text-col" style="color:var(--text-muted);font-size:13px">${escapeHtml(line.nextStart)}</div><div class="a3-margin-col"><span class="muted-text" style="font-size:11px">Beispiel</span></div></div>` : ''}
        `;
      }
      if (line.type === 'tail') {
        return `<div class="a3-tail">${escapeHtml(line.text)}</div>`;
      }
      return `
        <div class="a3-row">
          <div class="a3-text-col">${escapeHtml(line.stem)}</div>
          <div class="a3-margin-col">
            <span class="a3-num">${line.num}</span>
            <input
              type="text"
              class="a3-input osd-gap-input"
              data-gap-num="${line.num}"
              maxlength="3"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              placeholder="..."
              aria-label="Lücke ${line.num}"
            />
            ${showHints ? `<button class="osd-hint-icon" data-osd-hint="${line.num}" type="button" title="Hint">💡</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    $('osd-a3-paper').innerHTML = `
      <h3 class="osd-paper-headline">${escapeHtml(test.headline)}</h3>
      ${rowsHtml}
    `;
  }

  function renderAufgabe4Paper(test) {
    const showHints = osdStyle === 'practice';
    const bodyHtml = test.segments.map((seg) => {
      if (seg.type === 'example') {
        return `<span class="a4-gap-wrap"><span class="a4-gap-num">${escapeHtml(seg.label)}</span><span class="a4-example-pill">${escapeHtml(seg.answer)}</span></span>`;
      }
      if (seg.type === 'gap') {
        return `<span class="a4-gap-wrap"><span class="a4-gap-num">${seg.num}</span><input type="text" class="a4-input osd-gap-input" data-gap-num="${seg.num}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="1 Wort" aria-label="Lücke ${seg.num}" /></span>`;
      }
      return escapeHtml(seg.text);
    }).join('');

    const hintButtons = showHints
      ? `<div class="a4-hints-bar"><span class="muted-text" style="font-size:12px">💡 Arabic Hints:</span>${
          test.segments.filter((s) => s.type === 'gap').map((s) =>
            `<button class="osd-hint-icon" data-osd-hint="${s.num}" type="button">${s.num}</button>`
          ).join('')
        }</div>`
      : '';

    $('osd-a4-paper').innerHTML = `
      <div class="a4-letter-head">
        <div><strong>Von:</strong> ${escapeHtml(test.header.from)}</div>
        <div><strong>Betreff:</strong> ${escapeHtml(test.header.subject)}</div>
      </div>
      <div class="a4-body">${bodyHtml}</div>
      ${hintButtons}
    `;
  }

  function updateOsdFilledCount() {
    const inputs = document.querySelectorAll('#osd-runner .osd-gap-input');
    let filled = 0;
    inputs.forEach((inp) => {
      if (inp.value.trim().length > 0) filled++;
    });
    $('osd-filled-pill').textContent = `${filled} / ${inputs.length}`;
  }

  function showOsdHint(num) {
    if (!osdActiveTest) return;
    let item = null;
    if (osdActiveKind === 'a3') {
      item = osdActiveTest.lines.find((l) => l.type === 'item' && l.num === num);
    } else {
      item = osdActiveTest.segments.find((s) => s.type === 'gap' && s.num === num);
    }
    if (!item) return;
    const banner = $('osd-hint-banner');
    banner.innerHTML = `<strong>💡 تلميح للفراغ (${num}):</strong> ${escapeHtml(item.hintAr)}`;
    banner.classList.remove('hidden');
  }

  function gradeOsdTest() {
    if (!osdActiveTest || osdSubmitted) return;
    osdSubmitted = true;
    stopOsdTimer();

    const items = osdActiveKind === 'a3'
      ? osdActiveTest.lines.filter((l) => l.type === 'item')
      : osdActiveTest.segments.filter((s) => s.type === 'gap');

    let correctCount = 0;
    const reviewHtml = items.map((item) => {
      const inp = document.querySelector(`#osd-runner .osd-gap-input[data-gap-num="${item.num}"]`);
      const userVal = (inp?.value || '').trim();
      const normUser = userVal.toLowerCase();
      const accepted = item.accept.map((a) => a.toLowerCase());
      const isRight = accepted.includes(normUser);

      if (isRight) correctCount++;
      if (inp) {
        inp.disabled = true;
        inp.classList.add(isRight ? 'input-correct' : 'input-wrong');
      }

      const expectedDisplay = item.accept.join(' / ');
      const wordExtra = item.fullWord ? ` (${item.fullWord})` : '';
      return `
        <div class="osd-review-item ${isRight ? 'rev-ok' : 'rev-bad'}">
          <div class="osd-rev-head">
            <span>${isRight ? '✅' : '❌'} Lücke ${item.num}</span>
            <span class="osd-rev-ans">
              ${isRight
                ? `<strong style="color:var(--success)">${escapeHtml(userVal)}${escapeHtml(wordExtra)}</strong>`
                : `<span style="color:var(--danger);text-decoration:line-through;margin-right:6px">${escapeHtml(userVal || '—')}</span><strong style="color:var(--success)">${escapeHtml(expectedDisplay)}${escapeHtml(wordExtra)}</strong>`
              }
            </span>
          </div>
          <div class="osd-rev-explain rtl">${escapeHtml(item.explainAr)}</div>
        </div>
      `;
    }).join('');

    const points = correctCount * 0.5;
    const elapsedSec = Math.max(1, Math.round((Date.now() - osdStartTimestamp) / 1000));
    const passed = points >= 2.5;

    // Save best score & record activity
    const bestMap = getOsdBestScores();
    if (typeof bestMap[osdActiveTest.id] !== 'number' || points > bestMap[osdActiveTest.id]) {
      bestMap[osdActiveTest.id] = points;
    }
    recordDailyActivity();

    $('osd-submit-wrap').classList.add('hidden');
    $('osd-hint-banner').classList.add('hidden');
    $('osd-result-panel').classList.remove('hidden');
    $('osd-res-points').textContent = `${points.toFixed(1)} / 5.0 Punkte`;
    $('osd-res-meta').textContent = `${correctCount} / ${items.length} richtig • Zeit: ${formatMmSs(elapsedSec)}`;
    const stamp = $('osd-pass-stamp');
    stamp.textContent = passed ? 'BESTANDEN' : 'WEITER ÜBEN';
    stamp.classList.toggle('fail', !passed);
    $('osd-review-list').innerHTML = reviewHtml;

    $('osd-result-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // EVENT WIRING
  function bindEvents() {
    // Bottom tabs & Header Settings gear
    document.querySelectorAll('.tab-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    $('open-settings-btn')?.addEventListener('click', () => switchTab('settings'));

    // Fast Hack (Boost view) controls
    $('audio-play-btn')?.addEventListener('click', () => {
      if (audioLoopActive) stopAudioLoop();
      else startAudioLoop();
    });
    $('audio-skip-btn')?.addEventListener('click', () => {
      if (!audioLoopQueue.length) audioLoopQueue = getAudioLoopWords();
      audioLoopIdx = (audioLoopIdx + 1) % Math.max(1, audioLoopQueue.length);
      if (audioLoopActive) {
        stopAudioLoop();
        audioLoopActive = true;
        $('audio-play-btn').textContent = '⏸ Pause Loop';
        runAudioLoop();
      } else {
        const w = audioLoopQueue[audioLoopIdx];
        if (w) {
          $('audio-stage-de').innerHTML = formatGermanHTML(w);
          $('audio-stage-ar').textContent = w.arabic;
          $('audio-stage-ex').textContent = w.exampleDe || '';
          speakGerman(w.german);
        }
      }
    });
    $('audio-repeat-btn')?.addEventListener('click', () => {
      audioLoopRepeatTwice = !audioLoopRepeatTwice;
      $('audio-repeat-btn').textContent = audioLoopRepeatTwice ? '2×' : '1×';
      showToast(audioLoopRepeatTwice ? 'Will say each German verb twice' : 'Normal 1× repeat');
    });
    $('audio-loop-scope')?.addEventListener('change', () => {
      if (audioLoopActive) {
        stopAudioLoop();
        startAudioLoop();
      }
    });

    $('families-list')?.addEventListener('click', (e) => {
      const speakBtn = e.target.closest('[data-speak-word]');
      if (speakBtn) {
        speakGerman(speakBtn.dataset.speakWord);
        return;
      }
      const famBtn = e.target.closest('[data-learn-family]');
      if (famBtn && typeof MEMORY_FAMILIES !== 'undefined') {
        const fam = MEMORY_FAMILIES.find((f) => f.id === famBtn.dataset.learnFamily);
        if (!fam) return;
        const byId = Object.fromEntries(getAllWords().map((w) => [w.id, w]));
        const famWords = fam.wordIds.map((id) => byId[id]).filter(Boolean);
        switchTab('study');
        startStudySession('learn', 'all', null, famWords);
        showToast(`${fam.emoji} ${fam.title} — Memorize then Quiz!`);
      }
    });

    $('twins-list')?.addEventListener('click', (e) => {
      const side = e.target.closest('[data-speak-word]');
      if (side) speakGerman(side.dataset.speakWord);
    });

    // Peek hide/show Arabic on Step 1 Memorize card
    $('lm-peek-btn')?.addEventListener('click', () => {
      memoArabicHidden = !memoArabicHidden;
      $('lm-arabic').classList.toggle('blurred', memoArabicHidden);
      $('lm-peek-btn').textContent = memoArabicHidden ? '👁️ Show Arabic' : '👁️ Hide Arabic to test';
    });

    // Home actions
    $('start-smart-review').addEventListener('click', () => {
      const hasNew = getAllWords().some((w) => getWordStatus(w.id) === 'new');
      switchTab('study');
      startStudySession(hasNew ? 'learn' : 'flashcards', 'due');
    });

    $('learn-new-batch-btn')?.addEventListener('click', () => {
      switchTab('study');
      startStudySession('learn', 'batch2');
    });

    $('home-osd-btn')?.addEventListener('click', () => {
      switchTab('osd');
    });

    // ÖSD B2 Exam Controls
    document.querySelectorAll('[data-osd-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        osdSelectedTask = btn.dataset.osdTask;
        renderOsdLobby();
      });
    });
    document.querySelectorAll('[data-osd-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        osdStyle = btn.dataset.osdStyle;
        renderOsdLobby();
      });
    });
    $('osd-tests-list')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-start-osd]');
      if (btn) startOsdTest(btn.dataset.osdKind, btn.dataset.startOsd);
    });
    $('osd-back-btn')?.addEventListener('click', () => renderOsdLobby());
    $('osd-submit-btn')?.addEventListener('click', gradeOsdTest);
    $('osd-retry-btn')?.addEventListener('click', () => {
      if (osdActiveTest) startOsdTest(osdActiveKind, osdActiveTest.id);
    });
    $('osd-next-test-btn')?.addEventListener('click', () => {
      const list = osdActiveKind === 'a3' ? OSD_AUFGABE_3 : OSD_AUFGABE_4;
      const idx = list.findIndex((t) => t.id === osdActiveTest?.id);
      const next = list[(idx + 1) % list.length];
      if (next) startOsdTest(osdActiveKind, next.id);
    });

    // Track focused input, live counter, Enter-to-next-gap, and hint clicks
    $('osd-runner')?.addEventListener('focusin', (e) => {
      if (e.target.classList.contains('osd-gap-input')) {
        lastFocusedOsdInput = e.target;
      }
    });
    $('osd-runner')?.addEventListener('input', (e) => {
      if (e.target.classList.contains('osd-gap-input')) {
        updateOsdFilledCount();
      }
    });
    $('osd-runner')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.classList.contains('osd-gap-input')) {
        e.preventDefault();
        const inputs = Array.from(document.querySelectorAll('#osd-runner .osd-gap-input'));
        const nextIdx = inputs.indexOf(e.target) + 1;
        if (nextIdx < inputs.length) inputs[nextIdx].focus();
      }
    });
    $('osd-runner')?.addEventListener('click', (e) => {
      const hintBtn = e.target.closest('[data-osd-hint]');
      if (hintBtn) showOsdHint(Number(hintBtn.dataset.osdHint));
    });

    // German special characters (ä ö ü ß) keypad insertion without losing focus
    $('umlaut-bar')?.addEventListener('mousedown', (e) => {
      if (e.target.closest('.umlaut-key')) e.preventDefault();
    });
    $('umlaut-bar')?.addEventListener('click', (e) => {
      const key = e.target.closest('.umlaut-key');
      if (!key) return;
      const target = lastFocusedOsdInput || document.querySelector('#osd-runner .osd-gap-input:not(:disabled)');
      if (!target || target.disabled) return;
      const ch = key.dataset.char;
      const maxLen = target.maxLength > 0 ? target.maxLength : 30;
      const start = target.selectionStart ?? target.value.length;
      const end = target.selectionEnd ?? target.value.length;
      const nextVal = target.value.slice(0, start) + ch + target.value.slice(end);
      if (nextVal.length <= maxLen) {
        target.value = nextVal;
        target.focus();
        target.setSelectionRange(start + ch.length, start + ch.length);
        updateOsdFilledCount();
      }
    });

    $('weak-words-btn').addEventListener('click', () => {
      switchTab('study');
      startStudySession('learn', 'weak');
    });

    // Guided Learn mode controls
    $('lm-speak-btn').addEventListener('click', () => {
      const w = learnSet[learnIdx];
      if (w) speakGerman(w.german, false);
    });
    $('lm-slow-btn').addEventListener('click', () => {
      const w = learnSet[learnIdx];
      if (w) speakGerman(w.german, true);
    });
    $('lm-ex-speak-btn').addEventListener('click', () => {
      const w = learnSet[learnIdx];
      if (w) speakGerman(w.exampleDe || w.german, false);
    });
    $('lm-prev-btn').addEventListener('click', () => {
      if (learnIdx > 0) {
        learnIdx -= 1;
        renderLearnMemoCard();
      }
    });
    $('lm-next-btn').addEventListener('click', () => {
      if (learnIdx < learnSet.length - 1) {
        learnIdx += 1;
        renderLearnMemoCard();
      } else {
        learnStage = 'prep';
        learnIdx = 0;
        learnSubQueue = shuffle(learnSet);
        renderLearnStage();
      }
    });

    $('lp-options').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lp-choice]');
      if (btn) handleLearnPrepAnswer(btn.dataset.lpChoice, btn);
    });
    $('lp-speak-btn').addEventListener('click', () => {
      const w = learnSubQueue[learnIdx];
      if (w) speakGerman(w.exampleDe || w.german);
    });
    $('lp-next-btn').addEventListener('click', () => {
      learnIdx += 1;
      renderLearnPrepQuestion();
    });

    $('lq-options').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lq-id]');
      if (btn) handleLearnQuizAnswer(btn.dataset.lqId, btn);
    });
    $('lq-speak-btn').addEventListener('click', () => {
      const w = learnSubQueue[learnIdx];
      if (w) speakGerman(w.german);
    });
    $('lq-next-btn').addEventListener('click', () => {
      learnIdx += 1;
      renderLearnQuizQuestion();
    });

    $('ld-next-set-btn').addEventListener('click', () => {
      startStudySession('learn', 'due');
    });
    $('ld-big-quiz-btn').addEventListener('click', () => {
      startStudySession('quiz', 'all');
    });

    document.querySelectorAll('[data-launch-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab('study');
        startStudySession(btn.dataset.launchMode, 'due');
      });
    });

    $('home-prep-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-jump-prep]');
      if (!chip) return;
      filterPrep = chip.dataset.jumpPrep;
      filterStatus = 'all';
      switchTab('words');
    });

    // Install modal triggers
    $('install-btn').addEventListener('click', () => openModal('modal-install'));
    $('home-install-guide-btn').addEventListener('click', () => openModal('modal-install'));
    $('settings-install-btn').addEventListener('click', () => openModal('modal-install'));

    // Study mode switcher & scope pills
    document.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => startStudySession(tab.dataset.mode, studyScope));
    });
    document.querySelectorAll('.scope-pill').forEach((pill) => {
      pill.addEventListener('click', () => startStudySession(studyMode, pill.dataset.scope));
    });

    // Flashcard controls
    $('flashcard').addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (!cardFlipped) flipFlashcard();
    });
    $('fc-reveal-btn').addEventListener('click', flipFlashcard);
    $('fc-speak-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const w = sessionQueue[sessionIndex];
      if (w) speakGerman(w.german, false);
    });
    $('fc-speak-slow-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const w = sessionQueue[sessionIndex];
      if (w) speakGerman(w.german, true);
    });
    $('fc-speak-ex-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const w = sessionQueue[sessionIndex];
      if (w) speakGerman(w.exampleDe || w.german, false);
    });
    document.querySelectorAll('.srs-btn').forEach((btn) => {
      btn.addEventListener('click', () => rateFlashcard(Number(btn.dataset.rate)));
    });

    // Prep drill controls
    $('prep-options').addEventListener('click', (e) => {
      const btn = e.target.closest('.prep-opt-btn');
      if (btn) handlePrepAnswer(btn.dataset.prepChoice, btn);
    });
    $('prep-speak-btn').addEventListener('click', () => {
      const w = sessionQueue[sessionIndex];
      if (w) speakGerman(w.exampleDe || w.german);
    });
    $('prep-next-btn').addEventListener('click', () => {
      sessionIndex += 1;
      renderPrepQuestion();
    });

    // Quiz controls
    $('quiz-options').addEventListener('click', (e) => {
      const btn = e.target.closest('.quiz-opt-btn');
      if (btn) handleQuizAnswer(btn.dataset.quizId, btn);
    });
    $('quiz-speak-btn').addEventListener('click', () => {
      const w = sessionQueue[sessionIndex];
      if (w) speakGerman(w.german);
    });
    $('quiz-dir-btn').addEventListener('click', () => {
      quizDir = quizDir === 'de-ar' ? 'ar-de' : 'de-ar';
      renderQuizQuestion();
    });
    $('quiz-next-btn').addEventListener('click', () => {
      sessionIndex += 1;
      renderQuizQuestion();
    });

    // Match controls
    $('match-col-de').addEventListener('click', (e) => {
      const tile = e.target.closest('.match-tile');
      if (tile) handleMatchTap(tile);
    });
    $('match-col-ar').addEventListener('click', (e) => {
      const tile = e.target.closest('.match-tile');
      if (tile) handleMatchTap(tile);
    });
    $('match-restart-btn').addEventListener('click', startMatchRound);
    $('match-again-btn').addEventListener('click', startMatchRound);

    // Session done buttons
    $('session-more-btn').addEventListener('click', () => startStudySession(studyMode, 'all'));
    $('session-prep-btn').addEventListener('click', () => startStudySession('prep', 'all'));

    // Word bank controls
    $('word-search').addEventListener('input', (e) => {
      filterSearch = e.target.value;
      renderWordBank();
    });
    $('prep-filter-bar').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-prep-filter]');
      if (!chip) return;
      filterPrep = chip.dataset.prepFilter;
      renderWordBank();
    });
    document.querySelectorAll('.status-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.status-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        filterStatus = chip.dataset.status;
        renderWordBank();
      });
    });
    $('word-list').addEventListener('click', (e) => {
      const speakBtn = e.target.closest('[data-speak-word]');
      if (speakBtn) {
        e.stopPropagation();
        speakGerman(speakBtn.dataset.speakWord);
        return;
      }
      const row = e.target.closest('[data-word-id]');
      if (row) openWordDetail(row.dataset.wordId);
    });

    // Detail modal
    $('detail-speak-btn').addEventListener('click', () => {
      const w = getAllWords().find((x) => x.id === activeDetailWordId);
      if (w) speakGerman(w.german);
    });
    $('detail-speak-ex-btn').addEventListener('click', () => {
      const w = getAllWords().find((x) => x.id === activeDetailWordId);
      if (w) speakGerman(w.exampleDe || w.german);
    });
    $('detail-practice-btn').addEventListener('click', () => {
      const id = activeDetailWordId;
      closeModal('modal-detail');
      switchTab('study');
      startStudySession('flashcards', 'all', id);
    });
    $('detail-delete-btn').addEventListener('click', () => {
      state.customWords = state.customWords.filter((w) => w.id !== activeDetailWordId);
      delete state.progress[activeDetailWordId];
      saveState();
      closeModal('modal-detail');
      renderWordBank();
      renderHome();
      showToast('Word deleted.');
    });

    // Add word modal
    $('open-add-word-btn').addEventListener('click', () => openModal('modal-add'));
    document.querySelectorAll('[data-add-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-add-tab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const isSingle = tab.dataset.addTab === 'single';
        $('form-add-single').classList.toggle('hidden', !isSingle);
        $('form-add-bulk').classList.toggle('hidden', isSingle);
      });
    });
    $('form-add-single').addEventListener('submit', handleAddSingle);
    $('form-add-bulk').addEventListener('submit', handleAddBulk);

    // Settings
    $('setting-direction').addEventListener('change', (e) => {
      state.settings.direction = e.target.value;
      saveState();
    });
    $('setting-goal').addEventListener('change', (e) => {
      state.settings.dailyGoal = Number(e.target.value);
      saveState();
      renderHome();
    });
    $('setting-autoplay').addEventListener('change', (e) => {
      state.settings.autoplay = e.target.checked;
      saveState();
    });
    $('setting-slow').addEventListener('change', (e) => {
      state.settings.slowSpeech = e.target.checked;
      saveState();
    });
    $('setting-theme').addEventListener('change', (e) => {
      state.settings.theme = e.target.value;
      saveState();
      applyTheme();
    });

    $('export-backup-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deutschmemo-backup-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported!');
    });

    $('import-backup-btn').addEventListener('click', () => $('import-backup-file').click());
    $('import-backup-file').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (imported && typeof imported === 'object') {
            state = {
              customWords: Array.isArray(imported.customWords) ? imported.customWords : [],
              progress: imported.progress || {},
              stats: { ...state.stats, ...(imported.stats || {}) },
              settings: { ...DEFAULT_SETTINGS, ...(imported.settings || {}) }
            };
            saveState();
            applyTheme();
            renderHome();
            renderSettings();
            showToast('Backup restored!');
          }
        } catch {
          showToast('Invalid backup file.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('reset-progress-btn').addEventListener('click', () => {
      if (!confirm('Reset all study progress and streak? Custom words will be kept.')) return;
      state.progress = {};
      state.stats = { streak: 0, lastStudyDate: null, todayDate: todayStr(), todayReviews: 0, bestMatchSec: null };
      saveState();
      renderHome();
      showToast('Progress reset.');
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    initCardGestures();
  }

  // Register Service Worker for offline iPhone PWA
  function registerSW() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('SW registration skipped:', err);
      });
    }
  }

  // Init
  applyTheme();
  checkStandaloneMode();
  bindEvents();
  renderHome();
  registerSW();
})();
