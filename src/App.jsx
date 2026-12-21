import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Clock,
  Filter,
  Flag,
  FlaskConical,
  Plus,
  Sparkles,
} from 'lucide-react';
import { INITIAL_QUESTIONS, NCLEX_CATEGORIES } from './data/nclexData';
import QuestionCard from './components/QuestionCard';
import AnalyticsView from './components/AnalyticsView';
import CalculatorDrawer from './components/CalculatorDrawer';
import CustomQuestionModal from './components/CustomQuestionModal';

const STORAGE_KEYS = {
  answers: 'nclex_nexus_answers_v1',
  flags: 'nclex_nexus_flags_v1',
  custom: 'nclex_nexus_custom_v1',
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [customQuestions, setCustomQuestions] = useState(() => loadJson(STORAGE_KEYS.custom, []));
  const [answers, setAnswers] = useState(() => loadJson(STORAGE_KEYS.answers, {}));
  const [flaggedIds, setFlaggedIds] = useState(() => loadJson(STORAGE_KEYS.flags, []));

  const [view, setView] = useState('practice'); // 'practice' | 'analytics'
  const [mode, setMode] = useState('tutor'); // 'tutor' | 'exam'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'flagged' | 'missed' | 'unanswered'
  const [currentIndex, setCurrentIndex] = useState(0);

  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const allQuestions = useMemo(
    () => [...INITIAL_QUESTIONS, ...customQuestions],
    [customQuestions]
  );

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
    if (view !== 'practice') return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [view]);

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

  const totalAnswered = Object.keys(answers).length;
  const totalCorrect = Object.values(answers).filter((a) => a.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleToggleFlag = (id) => {
    setFlaggedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitAnswer = (id, result) => {
    setAnswers((prev) => ({ ...prev, [id]: result }));
  };

  const handleAddQuestion = (newQ) => {
    setCustomQuestions((prev) => [...prev, newQ]);
    setSelectedCategory('all');
    setFilterMode('all');
    setView('practice');
  };

  const handleResetProgress = () => {
    setAnswers({});
    setFlaggedIds([]);
    setElapsedSeconds(0);
    setCurrentIndex(0);
  };

  return (
    <div className="min-h-screen text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                  NCLEX-RN NEXUS
                </h1>
                <span className="hidden rounded-md border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300 sm:inline">
                  2026 NGN
                </span>
              </div>
              <p className="hidden text-xs text-slate-400 sm:block">
                Next Generation Clinical Judgment Practice Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-xs text-slate-300 md:flex">
              <Clock className="h-3.5 w-3.5 text-cyan-400" />
              {formatTimer(elapsedSeconds)}
            </div>

            <button
              onClick={() => setIsCalcOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <FlaskConical className="h-4 w-4 text-cyan-400" />
              <span>Labs &amp; Calc</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4 text-indigo-400" />
              <span className="hidden sm:inline">Add Q</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Control Strip */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-3 backdrop-blur-md">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setView('practice')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                view === 'practice'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Practice Bank
            </button>
            <button
              onClick={() => setView('analytics')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                view === 'analytics'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Analytics ({accuracy}%)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tutor vs Exam Mode */}
            <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-0.5 text-xs">
              <button
                onClick={() => setMode('tutor')}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  mode === 'tutor' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tutor
              </button>
              <button
                onClick={() => setMode('exam')}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  mode === 'exam' ? 'bg-slate-800 text-indigo-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Exam
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setView('practice');
                }}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none"
              >
                <option value="all" className="bg-slate-900">
                  All 8 Categories ({allQuestions.length})
                </option>
                {NCLEX_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-slate-900">
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'unanswered', label: 'New' },
                { id: 'missed', label: 'Missed' },
                { id: 'flagged', label: `Flagged (${flaggedIds.length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setFilterMode(f.id);
                    setView('practice');
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    filterMode === f.id
                      ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main View */}
        {view === 'analytics' ? (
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
        ) : filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center">
            <Sparkles className="mx-auto mb-3 h-8 w-8 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">No questions match this filter</h2>
            <p className="mt-1 text-sm text-slate-400">
              Try switching back to All Categories or clearing the status filter.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setFilterMode('all');
              }}
              className="mt-4 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110"
            >
              Show All Questions
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
            <div className="lg:col-span-3">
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

            {/* Question Navigator Sidebar */}
            <aside className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Question Grid
                </h3>
                <span className="font-mono text-xs text-cyan-300">
                  {totalAnswered}/{allQuestions.length}
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-4">
                {filteredQuestions.map((q, idx) => {
                  const ans = answers[q.id];
                  const isFlag = flaggedIds.includes(q.id);
                  const isCurrent = idx === safeIndex;

                  let btnStyle = 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-600';
                  if (ans && mode === 'tutor') {
                    btnStyle = ans.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/15 text-rose-300';
                  } else if (ans) {
                    btnStyle = 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-bold transition ${btnStyle} ${
                        isCurrent ? 'ring-2 ring-cyan-400' : ''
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

              <div className="mt-4 space-y-1.5 border-t border-slate-800 pt-3 text-[11px] text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Accuracy</span>
                  <span className="font-mono font-semibold text-cyan-300">{accuracy}%</span>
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

      <CalculatorDrawer isOpen={isCalcOpen} onClose={() => setIsCalcOpen(false)} />
      <CustomQuestionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddQuestion={handleAddQuestion}
      />
    </div>
  );
}
