import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Highlighter,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Strikethrough,
  XCircle,
} from 'lucide-react';
import { NCLEX_CATEGORIES } from '../data/nclexData';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const DIFF_SCORE = { Easy: -0.75, Medium: 0.0, Hard: 0.85 };
const MAX_QUESTIONS = 150;
const MIN_QUESTIONS = 85;
const EXAM_SECONDS = 5 * 60 * 60; // 5 hours official NCLEX-RN limit

function pickNextAdaptiveQuestion(questions, usedIds, theta) {
  const pool = questions.filter((q) => !usedIds.has(q.id));
  if (pool.length === 0) return null;

  let targetDiff = 'Medium';
  if (theta >= 0.35) targetDiff = 'Hard';
  else if (theta <= -0.35) targetDiff = 'Easy';

  const exact = pool.filter((q) => (q.difficulty || 'Medium') === targetDiff);
  const candidates = exact.length > 0 ? exact : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function formatHMS(sec) {
  const h = Math.floor(sec / 3600);
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function CatExamView({ questions, onRecordAnswer }) {
  const [phase, setPhase] = useState('intro'); // 'intro' | 'active' | 'report'
  const [theta, setTheta] = useState(0);
  const [history, setHistory] = useState([]); // [{ question, selected, isCorrect, thetaAfter }]
  const [currentQ, setCurrentQ] = useState(null);
  const [selected, setSelected] = useState([]);
  const [struckOut, setStruckOut] = useState([]);
  const [highlightMode, setHighlightMode] = useState(false);
  const [highlightedWords, setHighlightedWords] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS);
  const [stopReason, setStopReason] = useState('');

  // Countdown timer during active exam
  useEffect(() => {
    if (phase !== 'active') return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setStopReason('5-hour exam timer reached.');
          setPhase('report');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const startExam = () => {
    const used = new Set();
    const first = pickNextAdaptiveQuestion(questions, used, 0);
    setTheta(0);
    setHistory([]);
    setCurrentQ(first);
    setSelected([]);
    setStruckOut([]);
    setHighlightedWords([]);
    setSecondsLeft(EXAM_SECONDS);
    setStopReason('');
    setPhase('active');
  };

  const toggleOption = (idx) => {
    if (!currentQ) return;
    if (currentQ.type === 'sata') {
      setSelected((prev) =>
        prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
      );
    } else {
      setSelected([idx]);
    }
  };

  const toggleStrike = (e, idx) => {
    e.preventDefault();
    e.stopPropagation();
    setStruckOut((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const toggleWordHighlight = (idx) => {
    if (!highlightMode) return;
    setHighlightedWords((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const handleSubmitAndNext = () => {
    if (!currentQ || selected.length === 0) return;

    const sortedSel = [...selected].sort((a, b) => a - b);
    const sortedCorr = [...currentQ.correct].sort((a, b) => a - b);
    const isCorrect =
      sortedSel.length === sortedCorr.length &&
      sortedSel.every((v, i) => v === sortedCorr[i]);

    // Simplified IRT-inspired ability update
    const itemDiff = DIFF_SCORE[currentQ.difficulty] ?? 0;
    const stepSize = Math.max(0.08, 0.32 / Math.sqrt(history.length + 1));
    const expected = 1 / (1 + Math.exp(-(theta - itemDiff)));
    const nextTheta = Math.max(-2.5, Math.min(2.5, theta + stepSize * ((isCorrect ? 1 : 0) - expected)));

    const entry = {
      question: currentQ,
      selected: sortedSel,
      isCorrect,
      thetaAfter: nextTheta,
    };
    const nextHistory = [...history, entry];

    // Also record into main progress + spaced repetition queue
    if (onRecordAnswer) {
      onRecordAnswer(currentQ.id, {
        selected: sortedSel,
        isCorrect,
        timestamp: Date.now(),
      });
    }

    setHistory(nextHistory);
    setTheta(nextTheta);

    // Check Pearson VUE-style stopping rules (85–150 questions)
    const count = nextHistory.length;
    const se = 1.15 / Math.sqrt(count);
    const confidentPass = count >= MIN_QUESTIONS && nextTheta - 1.65 * se > 0.05;
    const confidentFail = count >= MIN_QUESTIONS && nextTheta + 1.65 * se < -0.15;

    if (confidentPass) {
      setStopReason(`Adaptive confidence reached at Question ${count} (above passing standard).`);
      setPhase('report');
      return;
    }
    if (confidentFail) {
      setStopReason(`Adaptive confidence reached at Question ${count} (below passing standard).`);
      setPhase('report');
      return;
    }
    if (count >= MAX_QUESTIONS) {
      setStopReason(`Maximum ${MAX_QUESTIONS} questions completed.`);
      setPhase('report');
      return;
    }

    const used = new Set(nextHistory.map((h) => h.question.id));
    const nextQ = pickNextAdaptiveQuestion(questions, used, nextTheta);
    if (!nextQ) {
      setStopReason('All available questions completed.');
      setPhase('report');
      return;
    }

    setCurrentQ(nextQ);
    setSelected([]);
    setStruckOut([]);
    setHighlightedWords([]);
  };

  const report = useMemo(() => {
    const total = history.length;
    const correct = history.filter((h) => h.isCorrect).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const hardTotal = history.filter((h) => h.question.difficulty === 'Hard').length;
    const hardCorrect = history.filter(
      (h) => h.question.difficulty === 'Hard' && h.isCorrect
    ).length;

    let band = 'Borderline';
    let bandColor = 'text-amber-300';
    let summary = 'You are right near the passing standard. Focus on the weaker domains below.';
    if (theta >= 0.28 || (pct >= 68 && hardTotal >= 5)) {
      band = 'High Pass Likelihood';
      bandColor = 'text-[#059669] dark:text-[#34d399]';
      summary = 'Strong clinical judgment on medium-to-hard RN items—above the 2026 passing standard.';
    } else if (theta <= -0.25 || pct < 52) {
      band = 'Low Pass Likelihood';
      bandColor = 'text-[#f43f5e] dark:text-[#fb7185]';
      summary = 'Spend extra time reviewing missed rationales and Smart Review drills before test day.';
    }

    const byCategory = NCLEX_CATEGORIES.map((cat) => {
      const items = history.filter((h) => h.question.category === cat.id);
      const right = items.filter((h) => h.isCorrect).length;
      return {
        ...cat,
        total: items.length,
        correct: right,
        pct: items.length > 0 ? Math.round((right / items.length) * 100) : null,
      };
    }).filter((c) => c.total > 0);

    const missed = history.filter((h) => !h.isCorrect);

    return { total, correct, pct, hardTotal, hardCorrect, band, bandColor, summary, byCategory, missed };
  }, [history, theta]);

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-3xl py-4">
        <div className="focus-stage focus-animate p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Pearson VUE-Style Computerized Adaptive Test
          </div>

          <h2 className="mt-4 font-editorial text-3xl font-semibold text-white sm:text-4xl">
            NCLEX-RN CAT Readiness Simulator
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
            Simulates the real adaptive RN exam experience from your {questions.length.toLocaleString()}-question bank.
            Questions dynamically adapt in difficulty as you answer, rationales stay hidden until the end,
            and the exam automatically stops between 85 and 150 questions once passing confidence is reached.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="glass-card p-4">
              <div className="text-xs font-semibold text-emerald-300">Adaptive Length</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">85 – 150 Qs</div>
              <p className="mt-1 text-xs text-slate-400">Or score early anytime for a quick check</p>
            </div>
            <div className="glass-card p-4">
              <div className="text-xs font-semibold text-emerald-300">Official Time Limit</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">5 Hours</div>
              <p className="mt-1 text-xs text-slate-400">Live countdown + highlighter &amp; strikethrough</p>
            </div>
            <div className="glass-card p-4">
              <div className="text-xs font-semibold text-emerald-300">Smart Integration</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">Auto-Queued</div>
              <p className="mt-1 text-xs text-slate-400">Missed CAT items go straight to Smart Review</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startExam}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3 text-sm font-semibold shadow-lg transition hover:bg-emerald-400"
            >
              <Play className="h-4 w-4 fill-current" />
              Start CAT Readiness Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'report') {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-2">
        <div className="focus-stage focus-animate p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Award className="h-3.5 w-3.5" />
                CAT Readiness Report
              </div>
              <h2 className={`mt-3 font-editorial text-3xl font-semibold ${report.bandColor}`}>
                {report.band}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">
                {report.summary}
              </p>
              {stopReason && (
                <p className="mt-2 text-xs text-slate-400">{stopReason}</p>
              )}
            </div>

            <button
              type="button"
              onClick={startExam}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-semibold shadow-md transition hover:bg-emerald-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New CAT Exam
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-card p-3.5 text-center">
              <div className="font-mono text-xl font-bold text-white">{report.total}</div>
              <div className="text-[11px] text-slate-400">Questions</div>
            </div>
            <div className="glass-card p-3.5 text-center">
              <div className="font-mono text-xl font-bold text-emerald-300">{report.pct}%</div>
              <div className="text-[11px] text-slate-400">Accuracy ({report.correct}/{report.total})</div>
            </div>
            <div className="glass-card p-3.5 text-center">
              <div className="font-mono text-xl font-bold text-cyan-300">
                {report.hardCorrect}/{report.hardTotal}
              </div>
              <div className="text-[11px] text-slate-400">Hard Items Right</div>
            </div>
            <div className="glass-card p-3.5 text-center">
              <div className="font-mono text-xl font-bold text-amber-300">{report.missed.length}</div>
              <div className="text-[11px] text-slate-400">Added to Smart Review</div>
            </div>
          </div>

          {/* 8 Client Needs Domain Breakdown */}
          {report.byCategory.length > 0 && (
            <div className="mt-6 border-t border-white/20 pt-5">
              <h3 className="mb-3 font-editorial text-lg font-semibold text-white">
                Client Needs Performance
              </h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {report.byCategory.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-white/20 bg-white/40 p-3 dark:bg-white/[0.04]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-100">{cat.label}</span>
                      <span className="font-mono font-semibold text-emerald-300">
                        {cat.pct}% ({cat.correct}/{cat.total})
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/30 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${cat.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Missed Questions Review */}
        {report.missed.length > 0 && (
          <div className="glass-panel p-6 sm:p-7">
            <h3 className="mb-4 font-editorial text-xl font-semibold text-white">
              Missed Questions Review ({report.missed.length})
            </h3>
            <div className="space-y-4">
              {report.missed.map((item, i) => {
                const correctLetters = item.question.correct.map((c) => LETTERS[c]).join(', ');
                return (
                  <div
                    key={`${item.question.id}-${i}`}
                    className="rounded-2xl border border-white/25 bg-white/45 p-4 dark:bg-white/[0.04]"
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-rose-300">
                        Correct Answer: {correctLetters}
                      </span>
                      <span className="font-mono text-slate-400">{item.question.difficulty}</span>
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-white">
                      {item.question.stem}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                      {item.question.rationale}
                    </p>
                    {item.question.strategy && (
                      <div className="mt-2 flex items-start gap-1.5 text-xs text-cyan-300">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{item.question.strategy}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!currentQ) return null;

  const qNum = history.length + 1;
  const words = currentQ.stem.split(/(\s+)/);

  return (
    <div className="mx-auto max-w-3xl py-2">
      <div className="focus-stage focus-animate p-5 sm:p-8">
        {/* Exam Top Status Strip */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 border-b border-white/20 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
              Question {qNum} / {MIN_QUESTIONS}–{MAX_QUESTIONS}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/40 px-3 py-1 font-mono text-xs text-slate-200 dark:bg-black/25">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              {formatHMS(secondsLeft)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHighlightMode((h) => !h)}
              title="Click words in the question to highlight key cues"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                highlightMode
                  ? 'border-amber-400/60 bg-amber-400/20 text-amber-300'
                  : 'border-white/25 bg-white/40 text-slate-300 hover:text-white'
              }`}
            >
              <Highlighter className="h-3.5 w-3.5" />
              Highlight
            </button>

            {history.length >= 5 && (
              <button
                type="button"
                onClick={() => {
                  setStopReason(`Ended early at Question ${history.length} for readiness check.`);
                  setPhase('report');
                }}
                className="rounded-full border border-white/25 bg-white/40 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-white"
              >
                Finish &amp; Score
              </button>
            )}
          </div>
        </div>

        {currentQ.type === 'sata' && (
          <p className="mb-2 text-xs font-semibold text-emerald-300">
            Select all that apply
          </p>
        )}

        {/* Highlightable Stem */}
        <h2
          className={`text-[17px] font-normal leading-[1.75] text-white sm:text-[18.5px] ${
            highlightMode ? 'cursor-pointer select-none' : ''
          }`}
        >
          {words.map((token, idx) => {
            if (/^\s+$/.test(token)) return token;
            const isHi = highlightedWords.includes(idx);
            return (
              <span
                key={idx}
                onClick={() => toggleWordHighlight(idx)}
                className={
                  isHi
                    ? 'rounded bg-amber-300/50 px-0.5 text-slate-950 dark:bg-amber-400/40 dark:text-white'
                    : highlightMode
                      ? 'rounded transition hover:bg-amber-300/25'
                      : ''
                }
              >
                {token}
              </span>
            );
          })}
        </h2>

        {/* Options with Strikethrough */}
        <div className="mt-6 space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const isPicked = selected.includes(idx);
            const isStruck = struckOut.includes(idx);
            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                onClick={() => toggleOption(idx)}
                onContextMenu={(e) => toggleStrike(e, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleOption(idx);
                  }
                }}
                className={`focus-option group flex cursor-pointer items-start justify-between gap-3 ${
                  isPicked ? '!border-emerald-400/75 !bg-emerald-500/15' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border text-xs font-semibold transition ${
                      currentQ.type === 'sata' ? 'rounded-lg' : 'rounded-full'
                    } ${
                      isPicked
                        ? 'border-emerald-400 bg-emerald-500 text-white'
                        : 'border-white/30 bg-white/40 text-slate-300'
                    }`}
                  >
                    {LETTERS[idx]}
                  </span>
                  <span
                    className={`text-[15px] leading-[1.55] text-slate-100 ${
                      isStruck ? 'line-through opacity-40' : ''
                    }`}
                  >
                    {opt}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => toggleStrike(e, idx)}
                  title="Cross out choice (or right-click)"
                  className={`shrink-0 rounded-lg p-1.5 transition ${
                    isStruck
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'text-slate-400 opacity-50 hover:opacity-100'
                  }`}
                >
                  <Strikethrough className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Submit / Next */}
        <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/20 pt-5">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            No going back in CAT mode — just like exam day
          </span>

          <button
            type="button"
            disabled={selected.length === 0}
            onClick={handleSubmitAndNext}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold shadow-md transition hover:bg-emerald-400 disabled:opacity-40"
          >
            Next Question
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
