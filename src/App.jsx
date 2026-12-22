import React, { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import {
  Activity,
  BarChart3,
  BookMarked,
  BookOpen,
  Calculator,
  Cloud,
  Crosshair,
  FileText,
  Flag,
  Moon,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
} from 'lucide-react';
import {
  INITIAL_QUESTIONS,
  NCLEX_CATEGORIES,
  loadExpandedQuestionBanks,
} from './data/nclexData';
import QuestionCard from './components/QuestionCard';
import SideCalculator from './components/SideCalculator';
import FocusView from './components/FocusView';
import SyncModal from './components/SyncModal';
import { mergeProgress, pullCloudProgress, pushCloudProgress } from './utils/syncStorage';
import { getDueReviewIds, updateReviewQueue } from './utils/spacedRepetition';

// Lazy-loaded secondary views & heavy drawers for fast mobile first-load
const ReadmeView = lazy(() => import('./components/ReadmeView'));
const CatExamView = lazy(() => import('./components/CatExamView'));
const CaseStudyView = lazy(() => import('./components/CaseStudyView'));
const AnalyticsView = lazy(() => import('./components/AnalyticsView'));
const CalculatorDrawer = lazy(() => import('./components/CalculatorDrawer'));

const STORAGE_KEYS = {
  answers: 'nclex_nexus_answers_v1',
  flags: 'nclex_nexus_flags_v1',
  custom: 'nclex_nexus_custom_v1',
  cases: 'nclex_nexus_cases_v1',
  theme: 'nclex_nexus_theme_v2',
  focus: 'nclex_nexus_focus_v1',
  review: 'nclex_nexus_review_v1',
  updatedAt: 'nclex_nexus_updated_v1',
  syncCode: 'nclex_nexus_sync_code_v1',
};

const DEFAULT_FOCUS_STATE = { seed: 202604, cursor: 0, showSavedOnly: false, filter: 'all' };

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function ViewFallback() {
  return (
    <div className="glass-panel mx-auto flex min-h-[260px] max-w-3xl items-center justify-center p-10 text-sm text-slate-300">
      <span className="inline-flex items-center gap-2">
        <Sparkles className="h-4 w-4 animate-pulse text-emerald-400" />
        Loading study workspace…
      </span>
    </div>
  );
}

export default function App() {
  const [expandedQuestions, setExpandedQuestions] = useState([]);
  const [customQuestions, setCustomQuestions] = useState(() => loadJson(STORAGE_KEYS.custom, []));
  const [answers, setAnswers] = useState(() => loadJson(STORAGE_KEYS.answers, {}));
  const [flaggedIds, setFlaggedIds] = useState(() => loadJson(STORAGE_KEYS.flags, []));
  const [caseProgress, setCaseProgress] = useState(() => loadJson(STORAGE_KEYS.cases, {}));
  const [reviewQueue, setReviewQueue] = useState(() => loadJson(STORAGE_KEYS.review, {}));
  const [focusState, setFocusState] = useState(() =>
    loadJson(STORAGE_KEYS.focus, DEFAULT_FOCUS_STATE)
  );
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) || 'light');
  const [updatedAt, setUpdatedAt] = useState(() =>
    Number(localStorage.getItem(STORAGE_KEYS.updatedAt) || 0)
  );

  // Cross-device sync state
  const [syncCode, setSyncCode] = useState(() => localStorage.getItem(STORAGE_KEYS.syncCode) || '');
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'local-preview' | 'error'
  const [syncError, setSyncError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [isSyncOpen, setIsSyncOpen] = useState(false);

  const [view, setView] = useState('focus'); // 'focus' | 'cat' | 'cases' | 'practice' | 'analytics'
  const [mode, setMode] = useState('tutor'); // 'tutor' | 'exam'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filterMode, setFilterMode] = useState('all');
  const [currentIndex, setCurrentIndex] = useState(0);

  const [isRefOpen, setIsRefOpen] = useState(false);
  const [isSideCalcOpen, setIsSideCalcOpen] = useState(false);

  const applyingRemoteRef = useRef(false);

  // Lazy-load the 2,872 expanded JSON questions right after first paint
  useEffect(() => {
    let active = true;
    loadExpandedQuestionBanks()
      .then((extra) => {
        if (active && Array.isArray(extra)) {
          setExpandedQuestions(extra);
        }
      })
      .catch(() => {
        // Fallback cleanly to INITIAL_QUESTIONS if chunk fails
      });
    return () => {
      active = false;
    };
  }, []);

  const allQuestions = useMemo(
    () => [...INITIAL_QUESTIONS, ...expandedQuestions, ...customQuestions],
    [expandedQuestions, customQuestions]
  );

  const dueReviewIds = useMemo(() => getDueReviewIds(reviewQueue), [reviewQueue]);

  // Build snapshot of all user progress
  const getSnapshot = useCallback(
    () => ({
      answers,
      flaggedIds,
      customQuestions,
      caseProgress,
      reviewQueue,
      focusState,
      theme,
      updatedAt,
    }),
    [answers, flaggedIds, customQuestions, caseProgress, reviewQueue, focusState, theme, updatedAt]
  );

  const applySnapshot = useCallback((snap) => {
    if (!snap || typeof snap !== 'object') return;
    applyingRemoteRef.current = true;
    if (snap.answers) setAnswers(snap.answers);
    if (Array.isArray(snap.flaggedIds)) setFlaggedIds(snap.flaggedIds);
    if (Array.isArray(snap.customQuestions)) setCustomQuestions(snap.customQuestions);
    if (snap.caseProgress) setCaseProgress(snap.caseProgress);
    if (snap.reviewQueue) setReviewQueue(snap.reviewQueue);
    if (snap.focusState) setFocusState({ ...DEFAULT_FOCUS_STATE, ...snap.focusState });
    if (snap.theme) setTheme(snap.theme);
    if (snap.updatedAt) setUpdatedAt(Number(snap.updatedAt));
    setTimeout(() => {
      applyingRemoteRef.current = false;
    }, 50);
  }, []);

  const markDirty = useCallback(() => {
    if (!applyingRemoteRef.current) {
      setUpdatedAt(Date.now());
    }
  }, []);

  // Persist everything locally to browser storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.answers, JSON.stringify(answers));
  }, [answers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.flags, JSON.stringify(flaggedIds));
  }, [flaggedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.custom, JSON.stringify(customQuestions));
  }, [customQuestions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cases, JSON.stringify(caseProgress));
  }, [caseProgress]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.review, JSON.stringify(reviewQueue));
  }, [reviewQueue]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.focus, JSON.stringify(focusState));
  }, [focusState]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.updatedAt, String(updatedAt));
  }, [updatedAt]);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    if (syncCode) localStorage.setItem(STORAGE_KEYS.syncCode, syncCode);
    else localStorage.removeItem(STORAGE_KEYS.syncCode);
  }, [syncCode]);

  // Two-way cloud sync (pull + merge + push)
  const runFullSync = useCallback(
    async (codeOverride) => {
      const activeCode = (codeOverride ?? syncCode).trim();
      if (!activeCode) return;
      setSyncStatus('syncing');
      setSyncError('');
      try {
        const remote = await pullCloudProgress(activeCode);
        const localSnap = getSnapshot();
        const merged = mergeProgress(localSnap, remote);
        applySnapshot(merged);
        const savedAt = await pushCloudProgress(activeCode, merged);
        setLastSyncedAt(savedAt);
        setSyncStatus('synced');
      } catch (err) {
        if (err?.message === 'LOCAL_PREVIEW') {
          setSyncStatus('local-preview');
        } else {
          setSyncStatus('error');
          setSyncError(err?.message || 'Sync failed');
        }
      }
    },
    [syncCode, getSnapshot, applySnapshot]
  );

  // Pull cloud progress on initial load & when returning to the browser tab/app
  useEffect(() => {
    if (!syncCode) return undefined;
    runFullSync(syncCode);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        runFullSync(syncCode);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncCode]);

  // Debounced auto-push whenever progress changes
  useEffect(() => {
    if (!syncCode || !updatedAt || applyingRemoteRef.current) return undefined;
    const timer = setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        const savedAt = await pushCloudProgress(syncCode, getSnapshot());
        setLastSyncedAt(savedAt);
        setSyncStatus('synced');
        setSyncError('');
      } catch (err) {
        if (err?.message === 'LOCAL_PREVIEW') {
          setSyncStatus('local-preview');
        } else {
          setSyncStatus('error');
          setSyncError(err?.message || 'Auto-sync paused');
        }
      }
    }, 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedAt, syncCode]);

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (selectedCategory !== 'all' && q.category !== selectedCategory) return false;
      if (filterMode === 'flagged' && !flaggedIds.includes(q.id)) return false;
      if (filterMode === 'missed' && (!answers[q.id] || answers[q.id].isCorrect)) return false;
      if (filterMode === 'unanswered' && answers[q.id]) return false;
      return true;
    });
  }, [allQuestions, selectedCategory, filterMode, flaggedIds, answers]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedCategory, filterMode]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const currentQuestion = filteredQuestions[safeIndex];

  const NAV_PAGE_SIZE = 40;
  const navPage = Math.floor(safeIndex / NAV_PAGE_SIZE);
  const navTotalPages = Math.max(1, Math.ceil(filteredQuestions.length / NAV_PAGE_SIZE));
  const navStart = navPage * NAV_PAGE_SIZE;
  const navSlice = filteredQuestions.slice(navStart, navStart + NAV_PAGE_SIZE);

  const totalAnswered = Object.keys(answers).length;
  const totalCorrect = Object.values(answers).filter((a) => a.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const handleToggleFlag = useCallback(
    (id) => {
      setFlaggedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
      markDirty();
    },
    [markDirty]
  );

  const handleSubmitAnswer = useCallback(
    (id, result) => {
      setAnswers((prev) => ({ ...prev, [id]: result }));
      setReviewQueue((prev) => updateReviewQueue(prev, id, Boolean(result?.isCorrect)));
      markDirty();
    },
    [markDirty]
  );

  const handleUpdateFocusState = useCallback(
    (patch) => {
      setFocusState((prev) => ({ ...prev, ...patch }));
      markDirty();
    },
    [markDirty]
  );

  const handleSaveCaseStep = (caseId, stepIdx, result) => {
    setCaseProgress((prev) => ({
      ...prev,
      [caseId]: {
        ...(prev[caseId] || {}),
        [stepIdx]: result,
      },
    }));
    markDirty();
  };

  const handleResetCase = (caseId) => {
    setCaseProgress((prev) => {
      const next = { ...prev };
      delete next[caseId];
      return next;
    });
    markDirty();
  };

  const handleResetProgress = () => {
    setAnswers({});
    setFlaggedIds([]);
    setCaseProgress({});
    setReviewQueue({});
    setFocusState(DEFAULT_FOCUS_STATE);
    setCurrentIndex(0);
    markDirty();
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(getSnapshot(), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nclex-rn-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (parsed) => {
    const merged = mergeProgress(getSnapshot(), { ...parsed, updatedAt: Date.now() });
    applySnapshot(merged);
    setUpdatedAt(Date.now());
  };

  const sectionMeta = {
    readme: null,
    focus: null,
    cat: null,
    cases: {
      eyebrow: 'Next Generation NCLEX • Clinical Judgment',
      title: 'Unfolding Case Studies',
      subtitle:
        'Work through realistic multi-step hospital charts as new vitals, labs, and provider orders unfold across all 6 NCSBN CJMM layers.',
    },
    practice: {
      eyebrow: '2026 RN Exam Blueprint • 8 Client Needs',
      title: 'Practice Question Bank',
      subtitle:
        'High-yield priority and SATA questions with clear clinical rationales, test-taking strategies, and instant option strikethrough.',
    },
    analytics: {
      eyebrow: 'Performance Telemetry',
      title: 'Readiness & Domain Analytics',
      subtitle:
        'Track accuracy across all 8 official NCLEX-RN Client Needs categories and jump straight into missed or weak areas.',
    },
  }[view];

  const navItems = [
    { id: 'focus', label: 'Focus', icon: Crosshair },
    { id: 'cat', label: 'CAT', icon: ShieldCheck },
    { id: 'cases', label: 'Cases', icon: Stethoscope },
    { id: 'practice', label: 'Bank', icon: BookOpen },
    { id: 'analytics', label: totalAnswered ? `Stats · ${accuracy}%` : 'Stats', mobileLabel: 'Stats', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen text-slate-100">
      {/* Clean, Airy Frosted-Glass Top Navbar (consistent across all tabs) */}
      <header className="glass-nav sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6">
          {/* Far-Left Standalone README + Brand Logo */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              onClick={() => setView('readme')}
              title="App Guide & Feature Overview"
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                view === 'readme'
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                  : 'border-white/[0.16] bg-white/[0.06] text-slate-100 hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200'
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>README</span>
            </button>

            <button
              onClick={() => setView('focus')}
              className="flex shrink-0 items-center gap-2 text-left transition hover:opacity-85"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
                <Activity className="h-4 w-4" />
              </div>
              <span className="hidden font-editorial text-[20px] font-semibold leading-none text-white sm:inline xl:text-[22px]">
                NCLEX-RN <span className="hidden xl:inline">Nexus</span>
              </span>
            </button>
          </div>

          {/* Streamlined Center Navigation */}
          <nav className="hidden items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.04] p-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50'
                      : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Compact Right Controls (Calculator & Reference matched to identical pill width) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setIsSideCalcOpen((o) => !o)}
              title="Open NCLEX Calculator"
              aria-label="Toggle calculator"
              className={`inline-flex h-8 w-[92px] items-center justify-center gap-1.5 rounded-full border px-2 text-[11px] font-semibold transition sm:w-[114px] sm:px-3 sm:text-xs ${
                isSideCalcOpen
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                  : 'border-white/[0.16] bg-white/[0.06] text-slate-100 hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200'
              }`}
            >
              <Calculator className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>Calculator</span>
            </button>

            <button
              onClick={() => setIsRefOpen(true)}
              title="Clinical Reference Hub (Labs, Antidotes, Vitals, ECG, OB/Peds, Formulas)"
              className="inline-flex h-8 w-[92px] items-center justify-center gap-1.5 rounded-full border border-white/[0.16] bg-white/[0.06] px-2 text-[11px] font-semibold text-slate-100 transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200 sm:w-[114px] sm:px-3 sm:text-xs"
            >
              <BookMarked className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>Reference</span>
            </button>

            <button
              onClick={() => setIsSyncOpen(true)}
              title={syncCode ? `Synced (${syncCode})` : 'Sync progress across phone & web'}
              aria-label="Sync progress across devices"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.06] text-slate-200 transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-300"
            >
              <Cloud className="h-4 w-4" />
              {syncCode && (
                <span
                  className={`absolute right-0.5 top-0.5 h-2 w-2 rounded-full ring-2 ring-white/80 dark:ring-[#1b1326] ${
                    syncStatus === 'error'
                      ? 'bg-amber-400'
                      : syncStatus === 'syncing'
                        ? 'animate-pulse bg-emerald-400'
                        : 'bg-[#10b981]'
                  }`}
                />
              )}
            </button>

            <button
              onClick={() => {
                setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
                markDirty();
              }}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.06] text-slate-200 transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-300"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content (with comfortable bottom safe-area for mobile glass dock) */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-12">
        {/* Editorial Section Header (hidden in Focus & CAT modes for zero distractions) */}
        {sectionMeta && (
          <div className="mb-8 border-b border-white/[0.12] pb-6">
            <p className="mb-1.5 text-xs font-medium tracking-wide text-emerald-400">
              {sectionMeta.eyebrow}
            </p>
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              {sectionMeta.title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              {sectionMeta.subtitle}
            </p>

            {/* Clean Horizontal Filter Bar for Practice Bank */}
            {view === 'practice' && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                {/* Category Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      selectedCategory === 'all'
                        ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                        : 'border border-white/[0.07] bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    All ({allQuestions.length})
                  </button>
                  {NCLEX_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        selectedCategory === cat.id
                          ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                          : 'border border-white/[0.07] bg-white/[0.02] text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                      }`}
                    >
                      {cat.shortLabel}
                    </button>
                  ))}
                </div>

                {/* Mode + Status Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-full border border-white/[0.08] bg-white/[0.03] p-0.5 text-xs">
                    <button
                      onClick={() => setMode('tutor')}
                      className={`rounded-full px-3 py-1 font-semibold transition ${
                        mode === 'tutor' ? 'bg-emerald-500/25 text-emerald-200' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Tutor
                    </button>
                    <button
                      onClick={() => setMode('exam')}
                      className={`rounded-full px-3 py-1 font-semibold transition ${
                        mode === 'exam' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Exam
                    </button>
                  </div>

                  <select
                    value={filterMode}
                    onChange={(e) => setFilterMode(e.target.value)}
                    className="rounded-full border border-white/[0.1] bg-[#121824] px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="all">Status: All</option>
                    <option value="unanswered">Status: Unanswered</option>
                    <option value="missed">Status: Missed</option>
                    <option value="flagged">Status: Flagged ({flaggedIds.length})</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active View */}
        {view === 'readme' ? (
          <Suspense fallback={<ViewFallback />}>
            <ReadmeView
              totalQuestions={allQuestions.length}
              onNavigate={(target) => setView(target)}
              onOpenCalc={() => setIsSideCalcOpen(true)}
              onOpenReference={() => setIsRefOpen(true)}
              onOpenSync={() => setIsSyncOpen(true)}
            />
          </Suspense>
        ) : view === 'focus' ? (
          <FocusView
            questions={allQuestions}
            answers={answers}
            flaggedIds={flaggedIds}
            dueReviewIds={dueReviewIds}
            focusState={focusState}
            onUpdateFocusState={handleUpdateFocusState}
            onToggleFlag={handleToggleFlag}
            onSubmitAnswer={handleSubmitAnswer}
          />
        ) : view === 'cat' ? (
          <Suspense fallback={<ViewFallback />}>
            <CatExamView
              questions={allQuestions}
              onRecordAnswer={handleSubmitAnswer}
            />
          </Suspense>
        ) : view === 'cases' ? (
          <Suspense fallback={<ViewFallback />}>
            <CaseStudyView
              caseProgress={caseProgress}
              onSaveStep={handleSaveCaseStep}
              onResetCase={handleResetCase}
            />
          </Suspense>
        ) : view === 'analytics' ? (
          <Suspense fallback={<ViewFallback />}>
            <AnalyticsView
              questions={allQuestions}
              answers={answers}
              onPracticeMissed={() => {
                setSelectedCategory('all');
                setFilterMode('missed');
                setView('practice');
              }}
              onPracticeCategory={(catId) => {
                setSelectedCategory(catId);
                setFilterMode('all');
                setView('practice');
              }}
              onResetProgress={handleResetProgress}
            />
          </Suspense>
        ) : filteredQuestions.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <Sparkles className="mx-auto mb-3 h-8 w-8 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">No questions match this filter</h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Clear your category or status filter to view all {allQuestions.length} NCLEX-RN questions.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setFilterMode('all');
              }}
              className="mt-5 rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Show All Questions
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <QuestionCard
                question={currentQuestion}
                index={safeIndex}
                total={filteredQuestions.length}
                savedAnswer={answers[currentQuestion.id]}
                isFlagged={flaggedIds.includes(currentQuestion.id)}
                mode={mode}
                onToggleFlag={handleToggleFlag}
                onSubmitAnswer={handleSubmitAnswer}
                onPrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))
                }
              />
            </div>

            {/* Clean Glassy Question Navigator */}
            <aside className="glass-panel h-fit p-5 lg:col-span-3">
              <div className="mb-3.5 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Navigator
                </h3>
                <span className="font-mono text-xs font-medium text-emerald-300">
                  {totalAnswered}/{allQuestions.length}
                </span>
              </div>

              <div className="mb-3 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <button
                  type="button"
                  disabled={navPage === 0}
                  onClick={() => setCurrentIndex(Math.max(0, (navPage - 1) * NAV_PAGE_SIZE))}
                  className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-2 py-1 font-semibold transition hover:border-emerald-400/40 hover:text-white disabled:opacity-35"
                >
                  Prev
                </button>
                <span className="font-mono">
                  {navStart + 1}–{Math.min(navStart + NAV_PAGE_SIZE, filteredQuestions.length)} / {filteredQuestions.length}
                </span>
                <button
                  type="button"
                  disabled={navPage >= navTotalPages - 1}
                  onClick={() =>
                    setCurrentIndex(
                      Math.min(filteredQuestions.length - 1, (navPage + 1) * NAV_PAGE_SIZE)
                    )
                  }
                  className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-2 py-1 font-semibold transition hover:border-emerald-400/40 hover:text-white disabled:opacity-35"
                >
                  Next
                </button>
              </div>

              <div className="grid max-h-[360px] grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-8 lg:grid-cols-4">
                {navSlice.map((q, offset) => {
                  const idx = navStart + offset;
                  const ans = answers[q.id];
                  const isFlag = flaggedIds.includes(q.id);
                  const isCurrent = idx === safeIndex;

                  let btnStyle =
                    'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white';
                  if (ans && mode === 'tutor') {
                    btnStyle = ans.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/15 text-rose-300';
                  } else if (ans) {
                    btnStyle = 'border-sky-500/40 bg-sky-500/15 text-sky-300';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative flex h-9 items-center justify-center rounded-xl border font-mono text-xs font-semibold transition ${btnStyle} ${
                        isCurrent ? 'ring-2 ring-emerald-400' : ''
                      }`}
                    >
                      {idx + 1}
                      {isFlag && (
                        <Flag className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Accuracy</span>
                  <span className="font-mono font-semibold text-emerald-300">{accuracy}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Flagged</span>
                  <span className="font-mono font-semibold text-amber-300">{flaggedIds.length}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Top-Toggled Floating Calculator */}
      <SideCalculator isOpen={isSideCalcOpen} onClose={() => setIsSideCalcOpen(false)} />

      {/* Mobile-First Floating Frosted Glass Bottom Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="glass-dock fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 gap-1 rounded-2xl p-1.5 md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-[11px] font-semibold transition ${
                active
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.mobileLabel || item.label}</span>
            </button>
          );
        })}
      </nav>

      <SyncModal
        isOpen={isSyncOpen}
        onClose={() => setIsSyncOpen(false)}
        syncCode={syncCode}
        syncStatus={syncStatus}
        syncError={syncError}
        lastSyncedAt={lastSyncedAt}
        stats={{
          answered: totalAnswered,
          flagged: flaggedIds.length,
          focusNum: (focusState?.cursor || 0) + 1,
        }}
        onConnectCode={(code) => {
          setSyncCode(code);
          runFullSync(code);
        }}
        onDisconnect={() => {
          setSyncCode('');
          setSyncStatus('idle');
          setSyncError('');
          setLastSyncedAt(null);
        }}
        onSyncNow={() => runFullSync()}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      {isRefOpen && (
        <Suspense fallback={null}>
          <CalculatorDrawer isOpen={isRefOpen} onClose={() => setIsRefOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
