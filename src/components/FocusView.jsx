import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { NCLEX_CATEGORIES } from '../data/nclexData';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function FocusView({ questions, onSubmitAnswer }) {
  const [deck, setDeck] = useState(() => shuffleArray(questions));
  const [cursor, setCursor] = useState(0);
  const [selected, setSelected] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  // Sync if custom questions are added while keeping current flow stable
  useEffect(() => {
    if (questions.length !== deck.length) {
      setDeck(shuffleArray(questions));
      setCursor(0);
      setSelected([]);
      setSubmitted(false);
    }
  }, [questions.length, deck.length, questions]);

  const currentQuestion = deck[cursor];
  const isSata = currentQuestion?.type === 'sata';

  const categoryLabel = useMemo(() => {
    if (!currentQuestion) return '';
    return (
      NCLEX_CATEGORIES.find((c) => c.id === currentQuestion.category)?.label ||
      currentQuestion.category
    );
  }, [currentQuestion]);

  const evaluateAndSave = useCallback(
    (chosen) => {
      if (!currentQuestion) return;
      const sortedChosen = [...chosen].sort((a, b) => a - b);
      const sortedCorrect = [...currentQuestion.correct].sort((a, b) => a - b);
      const isCorrect =
        sortedChosen.length === sortedCorrect.length &&
        sortedChosen.every((val, i) => val === sortedCorrect[i]);

      setSelected(sortedChosen);
      setSubmitted(true);
      onSubmitAnswer(currentQuestion.id, {
        selected: sortedChosen,
        isCorrect,
        timestamp: Date.now(),
      });
    },
    [currentQuestion, onSubmitAnswer]
  );

  const handleOptionClick = (idx) => {
    if (submitted || !currentQuestion) return;
    if (isSata) {
      setSelected((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
      );
    } else {
      evaluateAndSave([idx]);
    }
  };

  const handleNext = useCallback(() => {
    if (cursor + 1 >= deck.length) {
      setDeck(shuffleArray(questions));
      setCursor(0);
    } else {
      setCursor((c) => c + 1);
    }
    setSelected([]);
    setSubmitted(false);
  }, [cursor, deck.length, questions]);

  // Subtle keyboard flow: 1-5 select, Enter/Right Arrow advances
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (!currentQuestion) return;

      if (!submitted && e.key >= '1' && e.key <= String(currentQuestion.options.length)) {
        const idx = Number(e.key) - 1;
        if (isSata) {
          setSelected((prev) =>
            prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
          );
        } else {
          evaluateAndSave([idx]);
        }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        if (submitted) {
          e.preventDefault();
          handleNext();
        } else if (isSata && selected.length > 0 && e.key === 'Enter') {
          e.preventDefault();
          evaluateAndSave(selected);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, submitted, isSata, selected, evaluateAndSave, handleNext]);

  if (!currentQuestion) return null;

  const isAnswerCorrect =
    submitted &&
    selected.length === currentQuestion.correct.length &&
    selected.every((v, i) => v === [...currentQuestion.correct].sort((a, b) => a - b)[i]);

  const progressPct = Math.min(100, ((cursor + 1) / deck.length) * 100);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10.5rem)] max-w-3xl flex-col justify-center py-4 sm:py-8">
      <div key={currentQuestion.id} className="focus-stage focus-animate">
        {/* Ultra-thin luminous top hairline progress */}
        <div className="h-[2px] w-full bg-white/[0.06]">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-7 sm:p-11">
          {/* Minimalist ambient metadata line */}
          <div className="mb-7 flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-300/90">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
              {categoryLabel}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-slate-400">
              {isSata ? 'Select All That Apply' : 'Single Choice'}
            </span>
          </div>

          {/* Centered high-elegance clinical stem */}
          <h2 className="text-lg font-medium leading-[1.68] tracking-[-0.01em] text-white sm:text-[21px]">
            {currentQuestion.stem}
          </h2>

          {/* Clean, distraction-free option stack */}
          <div className="mt-8 space-y-3">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = selected.includes(idx);
              const isRight = currentQuestion.correct.includes(idx);

              let stateClasses = '';
              let badgeClasses =
                'border-white/[0.14] bg-white/[0.04] text-slate-300';

              if (!submitted && isPicked) {
                stateClasses =
                  '!border-emerald-400/70 !bg-emerald-500/15 shadow-[0_0_24px_-12px_rgba(16,185,129,0.5)]';
                badgeClasses = 'border-emerald-400 bg-emerald-500 text-slate-950';
              } else if (submitted) {
                if (isRight) {
                  stateClasses = '!border-emerald-400/70 !bg-emerald-500/15';
                  badgeClasses = 'border-emerald-400 bg-emerald-500 text-slate-950';
                } else if (isPicked && !isRight) {
                  stateClasses = '!border-rose-400/70 !bg-rose-500/15';
                  badgeClasses = 'border-rose-400 bg-rose-500 text-white';
                } else {
                  stateClasses = 'opacity-45';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleOptionClick(idx)}
                  className={`focus-option flex items-start gap-4 ${stateClasses}`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold transition ${badgeClasses}`}
                  >
                    {submitted && isRight ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : submitted && isPicked && !isRight ? (
                      <X className="h-3.5 w-3.5" />
                    ) : (
                      LETTERS[idx]
                    )}
                  </span>
                  <span className="text-[15px] leading-relaxed text-slate-100 sm:text-base">
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>

          {/* SATA submit button appears only when needed */}
          {isSata && !submitted && selected.length > 0 && (
            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={() => evaluateAndSave(selected)}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_10px_28px_-10px_rgba(16,185,129,0.65)] transition hover:bg-emerald-400"
              >
                Check Answer
              </button>
            </div>
          )}

          {/* Clean inline rationale & single Next transition after answering */}
          {submitted && (
            <div className="focus-animate mt-8 border-t border-white/[0.1] pt-6">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    isAnswerCorrect
                      ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                      : 'bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.9)]'
                  }`}
                />
                <span
                  className={`font-mono text-xs font-semibold uppercase tracking-[0.14em] ${
                    isAnswerCorrect ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {isAnswerCorrect ? 'Correct' : 'Review Rationale'}
                </span>
              </div>

              <p className="mt-3 text-[15px] leading-relaxed text-slate-200">
                {currentQuestion.rationale}
              </p>

              {currentQuestion.strategy && (
                <p className="mt-3 text-sm leading-relaxed text-cyan-200/90">
                  {currentQuestion.strategy}
                </p>
              )}

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_-10px_rgba(16,185,129,0.65)] transition hover:bg-emerald-400"
                >
                  Next Question
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
