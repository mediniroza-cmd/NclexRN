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
  const correctLetters = question.correct.map((i) => String.fromCharCode(65 + i)).join(', ');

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
      timestamp: Date.now(),
    });
  };

  const difficultyStyles = {
    Easy: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    Medium: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
    Hard: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
  };

  return (
    <div className="glass-panel p-6 sm:p-8">
      {/* Meta Row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 font-mono text-xs font-semibold text-slate-200">
            Q{index + 1} / {total}
          </span>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            {categoryObj?.label || question.category}
          </span>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              difficultyStyles[question.difficulty] || difficultyStyles.Medium
            }`}
          >
            {question.difficulty}
          </span>
          {question.type === 'sata' && (
            <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
              SATA (NGN)
            </span>
          )}
        </div>

        <button
          onClick={() => onToggleFlag(question.id)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            isFlagged
              ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
              : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200'
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          {isFlagged ? 'Flagged' : 'Flag'}
        </button>
      </div>

      {/* Top-Anchored Result & Clinical Rationale (visible immediately with zero scrolling down) */}
      {showFeedback && (
        <div
          className={`focus-animate mb-6 rounded-2xl border p-4 sm:p-5 ${
            savedAnswer.isCorrect ? 'state-correct' : 'state-wrong'
          }`}
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {savedAnswer.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 text-[#059669] dark:text-[#34d399]" />
              ) : (
                <XCircle className="h-5 w-5 text-[#f43f5e] dark:text-[#fb7185]" />
              )}
              <h3
                className={`font-editorial text-lg font-semibold italic ${
                  savedAnswer.isCorrect
                    ? 'text-[#059669] dark:text-[#34d399]'
                    : 'text-[#f43f5e] dark:text-[#fb7185]'
                }`}
              >
                {savedAnswer.isCorrect ? 'Correct Clinical Judgment' : 'Review Clinical Rationale'}
              </h3>
            </div>
            <span className="rounded-full border border-white/30 bg-white/50 px-2.5 py-0.5 text-xs font-semibold text-slate-200 dark:bg-black/25">
              Answer: {correctLetters}
            </span>
          </div>
          <p className="text-[14px] leading-relaxed text-slate-200">{question.rationale}</p>

          {question.strategy && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-white/20 bg-white/45 p-3 dark:bg-black/25">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <p className="text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-cyan-300">NGN Strategy: </span>
                {question.strategy}
              </p>
            </div>
          )}
        </div>
      )}

      {isSubmitted && mode === 'exam' && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
          <Sparkles className="h-4 w-4 shrink-0 text-sky-400" />
          Answer saved in Exam Mode. Switch to Tutor Mode or open Stats to review rationales.
        </div>
      )}

      {/* Stem */}
      <h2 className="mb-6 text-base font-semibold leading-8 text-white sm:text-[19px]">
        {question.stem}
      </h2>

      {/* Options */}
      <div className="space-y-3">
        {question.options.map((opt, idx) => {
          const isSelected = selected.includes(idx);
          const isCorrectOption = question.correct.includes(idx);
          const isStruck = struckOut.includes(idx);

          let cardClass =
            'border-white/[0.14] bg-white/[0.055] text-slate-100 hover:border-emerald-400/40 hover:bg-white/[0.09]';

          if (showFeedback) {
            if (isCorrectOption && isSelected) {
              cardClass = 'state-correct text-slate-100';
            } else if (isCorrectOption && !isSelected) {
              cardClass = 'state-correct border-dashed text-slate-100';
            } else if (!isCorrectOption && isSelected) {
              cardClass = 'state-wrong text-slate-100';
            } else {
              cardClass = 'border-white/[0.05] bg-white/[0.01] text-slate-500 opacity-50';
            }
          } else if (isSelected) {
            cardClass = 'border-emerald-400/75 bg-emerald-500/15 text-white ring-1 ring-emerald-400/30';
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
              className={`group flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${cardClass} ${
                isSubmitted ? 'cursor-default' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border font-mono text-xs font-bold ${
                    question.type === 'sata' ? 'rounded-lg' : 'rounded-full'
                  } ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                      : 'border-slate-600 bg-black/30 text-slate-400'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </div>
                <span className={`text-[15px] leading-relaxed ${isStruck ? 'line-through opacity-40' : ''}`}>
                  {opt}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {showFeedback && isCorrectOption && (
                  <CheckCircle2 className="h-5 w-5 text-[#059669] dark:text-[#34d399]" />
                )}
                {showFeedback && !isCorrectOption && isSelected && (
                  <XCircle className="h-5 w-5 text-[#f43f5e] dark:text-[#fb7185]" />
                )}
                {!isSubmitted && (
                  <button
                    type="button"
                    onClick={(e) => toggleStrike(e, idx)}
                    title="Cross out option"
                    className={`rounded-lg p-1.5 transition ${
                      isStruck
                        ? 'bg-white/10 text-emerald-300'
                        : 'text-slate-500 opacity-0 hover:bg-white/10 hover:text-slate-200 group-hover:opacity-100'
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
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
        <button
          onClick={onPrev}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>

        <div className="flex items-center gap-2.5">
          {!isSubmitted && (
            <button
              onClick={handleSubmit}
              disabled={selected.length === 0}
              className="rounded-full bg-emerald-500 px-6 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {mode === 'tutor' ? 'Check Answer' : 'Lock Answer'}
            </button>
          )}
          <button
            onClick={onNext}
            disabled={index === total - 1}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-35"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
