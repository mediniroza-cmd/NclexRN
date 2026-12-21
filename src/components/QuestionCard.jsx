import React, { useState, useEffect } from 'react';
import {
  Flag,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Lightbulb,
  Strikethrough,
} from 'lucide-react';
import { NCLEX_CATEGORIES } from '../data/nclexData';

export default function QuestionCard({
  question,
  index,
  total,
  savedAnswer,
  isFlagged,
  mode,
  onToggleFlag,
  onSubmitAnswer,
  onPrev,
  onNext,
}) {
  const [selected, setSelected] = useState(savedAnswer?.selected || []);
  const [struckOut, setStruckOut] = useState([]);

  useEffect(() => {
    setSelected(savedAnswer?.selected || []);
    setStruckOut([]);
  }, [question.id, savedAnswer]);

  const isSubmitted = Boolean(savedAnswer);
  const showFeedback = isSubmitted && mode === 'tutor';
  const categoryObj = NCLEX_CATEGORIES.find((c) => c.id === question.category);

  const toggleOption = (idx) => {
    if (isSubmitted) return;
    if (question.type === 'single') {
      setSelected([idx]);
    } else {
      setSelected((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
      );
    }
  };

  const toggleStrike = (e, idx) => {
    e.stopPropagation();
    if (isSubmitted) return;
    setStruckOut((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const handleSubmit = () => {
    if (selected.length === 0 || isSubmitted) return;
    const sortedSelected = [...selected].sort((a, b) => a - b);
    const sortedCorrect = [...question.correct].sort((a, b) => a - b);
    const isCorrect =
      sortedSelected.length === sortedCorrect.length &&
      sortedSelected.every((val, i) => val === sortedCorrect[i]);

    onSubmitAnswer(question.id, {
      selected: sortedSelected,
      isCorrect,
    });
  };

  const difficultyStyles = {
    Easy: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Hard: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 shadow-xl backdrop-blur-md sm:p-7">
      {/* Meta Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-xs font-semibold text-slate-300">
            Q{index + 1} / {total}
          </span>
          <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
            {categoryObj?.label || question.category}
          </span>
          <span
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              difficultyStyles[question.difficulty] || difficultyStyles.Medium
            }`}
          >
            {question.difficulty}
          </span>
          {question.type === 'sata' && (
            <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-300">
              SATA (NGN)
            </span>
          )}
          {question.cjmmStep && (
            <span className="hidden rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-300 sm:inline-flex">
              CJMM: {question.cjmmStep}
            </span>
          )}
        </div>

        <button
          onClick={() => onToggleFlag(question.id)}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            isFlagged
              ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
              : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          {isFlagged ? 'Flagged' : 'Flag'}
        </button>
      </div>

      {/* Stem */}
      <h2 className="mb-6 text-base font-medium leading-relaxed text-slate-100 sm:text-lg">
        {question.stem}
      </h2>

      {/* Options */}
      <div className="space-y-2.5">
        {question.options.map((opt, idx) => {
          const isSelected = selected.includes(idx);
          const isCorrectOption = question.correct.includes(idx);
          const isStruck = struckOut.includes(idx);

          let cardClass =
            'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/90 text-slate-200';

          if (showFeedback) {
            if (isCorrectOption && isSelected) {
              cardClass = 'border-emerald-500/70 bg-emerald-500/15 text-emerald-100';
            } else if (isCorrectOption && !isSelected) {
              cardClass = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200 border-dashed';
            } else if (!isCorrectOption && isSelected) {
              cardClass = 'border-rose-500/70 bg-rose-500/15 text-rose-100';
            } else {
              cardClass = 'border-slate-800/60 bg-slate-950/40 text-slate-400';
            }
          } else if (isSelected) {
            cardClass = 'border-cyan-500/80 bg-cyan-500/15 text-cyan-50 ring-1 ring-cyan-500/30';
          }

          return (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => toggleOption(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleOption(idx);
                }
              }}
              className={`group flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${cardClass} ${
                isSubmitted ? 'cursor-default' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-xs font-bold ${
                    question.type === 'sata' ? 'rounded-md' : 'rounded-full'
                  } ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                      : 'border-slate-600 bg-slate-900 text-slate-400'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </div>
                <span className={`text-sm leading-relaxed sm:text-[15px] ${isStruck ? 'line-through opacity-45' : ''}`}>
                  {opt}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {showFeedback && isCorrectOption && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                )}
                {showFeedback && !isCorrectOption && isSelected && (
                  <XCircle className="h-5 w-5 text-rose-400" />
                )}
                {!isSubmitted && (
                  <button
                    type="button"
                    onClick={(e) => toggleStrike(e, idx)}
                    title="Cross out option"
                    className={`rounded-md p-1 transition ${
                      isStruck
                        ? 'bg-slate-800 text-cyan-400'
                        : 'text-slate-600 opacity-0 hover:bg-slate-800 hover:text-slate-300 group-hover:opacity-100'
                    }`}
                  >
                    <Strikethrough className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
        <button
          onClick={onPrev}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>

        <div className="flex items-center gap-2.5">
          {!isSubmitted && (
            <button
              onClick={handleSubmit}
              disabled={selected.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {mode === 'tutor' ? 'Check Answer' : 'Lock Answer'}
            </button>
          )}
          <button
            onClick={onNext}
            disabled={index === total - 1}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Clinical Rationale (Tutor Mode) */}
      {showFeedback && (
        <div
          className={`mt-6 rounded-xl border p-4 sm:p-5 ${
            savedAnswer.isCorrect
              ? 'border-emerald-500/30 bg-emerald-500/10'
              : 'border-rose-500/30 bg-rose-500/10'
          }`}
        >
          <div className="mb-2 flex items-center gap-2">
            {savedAnswer.isCorrect ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-400" />
            )}
            <h3
              className={`text-sm font-bold ${
                savedAnswer.isCorrect ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {savedAnswer.isCorrect ? 'Correct Clinical Judgment' : 'Review Clinical Rationale'}
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-200">{question.rationale}</p>

          {question.strategy && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-amber-300">NGN Strategy: </span>
                {question.strategy}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Exam Mode Locked Notice */}
      {isSubmitted && mode === 'exam' && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-xs text-indigo-200">
          <Sparkles className="h-4 w-4 shrink-0 text-indigo-400" />
          Answer recorded in Timed Exam Mode. Switch to Tutor Mode or open Analytics to review rationales.
        </div>
      )}
    </div>
  );
}
