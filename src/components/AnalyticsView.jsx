import React from 'react';
import { BarChart3, RotateCcw, Target, CheckCircle2, AlertTriangle, Play } from 'lucide-react';
import { NCLEX_CATEGORIES } from '../data/nclexData';

export default function AnalyticsView({
  questions,
  answers,
  onPracticeMissed,
  onPracticeCategory,
  onResetProgress,
}) {
  const answeredIds = Object.keys(answers);
  const totalAnswered = answeredIds.length;
  const totalCorrect = answeredIds.filter((id) => answers[id]?.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const missedCount = totalAnswered - totalCorrect;

  const readinessLabel =
    totalAnswered < 5
      ? 'Complete at least 5 questions for a readiness estimate'
      : accuracy >= 75
        ? 'High NCLEX-RN Pass Probability'
        : accuracy >= 60
          ? 'Borderline — Reinforce Weak Domains'
          : 'Needs Focused Remediation';

  const categoryStats = NCLEX_CATEGORIES.map((cat) => {
    const catQuestions = questions.filter((q) => q.category === cat.id);
    const catAnswered = catQuestions.filter((q) => answers[q.id]);
    const catCorrect = catAnswered.filter((q) => answers[q.id]?.isCorrect);
    const pct =
      catAnswered.length > 0 ? Math.round((catCorrect.length / catAnswered.length) * 100) : null;
    return {
      ...cat,
      total: catQuestions.length,
      answered: catAnswered.length,
      correct: catCorrect.length,
      pct,
    };
  });

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Overall Accuracy</span>
            <Target className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-cyan-300">{accuracy}%</div>
          <p className="mt-1 text-xs text-slate-400">{readinessLabel}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Bank Progress</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-slate-100">
            {totalAnswered}
            <span className="text-lg font-medium text-slate-500"> / {questions.length}</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">{totalCorrect} correct answers logged</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Missed Items</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-rose-300">{missedCount}</div>
          <div className="mt-2 flex items-center gap-2">
            {missedCount > 0 ? (
              <button
                onClick={onPracticeMissed}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-500/40 transition hover:bg-rose-500/30"
              >
                <Play className="h-3.5 w-3.5" />
                Review Missed
              </button>
            ) : (
              <span className="text-xs text-slate-400">No missed questions yet</span>
            )}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">
              NCLEX-RN Client Needs Breakdown
            </h2>
          </div>
          <button
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Progress
          </button>
        </div>

        <div className="space-y-4">
          {categoryStats.map((cat) => {
            const barColor =
              cat.pct === null
                ? 'bg-slate-700'
                : cat.pct >= 75
                  ? 'bg-emerald-400'
                  : cat.pct >= 50
                    ? 'bg-amber-400'
                    : 'bg-rose-400';

            return (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onPracticeCategory(cat.id)}
                      className="font-semibold text-slate-200 transition hover:text-cyan-300"
                    >
                      {cat.label}
                    </button>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                      Exam {cat.weight}
                    </span>
                  </div>
                  <div className="font-mono text-slate-300">
                    {cat.pct !== null ? `${cat.pct}%` : '—'}{' '}
                    <span className="text-slate-500">
                      ({cat.correct}/{cat.answered} of {cat.total})
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${cat.pct ?? 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
