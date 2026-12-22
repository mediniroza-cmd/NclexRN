import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, X } from 'lucide-react';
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

export default function FocusView({
  questions,
  answers = {},
  flaggedIds = [],
  onToggleFlag,
  onSubmitAnswer,
}) {
  const [shuffledDeck, setShuffledDeck] = useState(() => shuffleArray(questions));
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [draftSelected, setDraftSelected] = useState([]);

  useEffect(() => {
    if (questions.length !== shuffledDeck.length) {
      setShuffledDeck(shuffleArray(questions));
      setCursor(0);
      setDraftSelected([]);
    }
  }, [questions.length, shuffledDeck.length, questions]);

  const activeDeck = useMemo(() => {
    if (!showSavedOnly) return shuffledDeck;
    return shuffledDeck.filter((q) => flaggedIds.includes(q.id));
  }, [shuffledDeck, showSavedOnly, flaggedIds]);

  const safeCursor = Math.min(cursor, Math.max(0, activeDeck.length - 1));
  const currentQuestion = activeDeck[safeCursor];
  const savedAnswer = currentQuestion ? answers[currentQuestion.id] : null;
  const submitted = Boolean(savedAnswer);
  const selected = savedAnswer ? savedAnswer.selected : draftSelected;
  const isSata = currentQuestion?.type === 'sata';
  const isFlagged = currentQuestion ? flaggedIds.includes(currentQuestion.id) : false;

  // Reset temporary SATA draft selection when switching questions
  useEffect(() => {
    setDraftSelected([]);
  }, [currentQuestion?.id]);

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
      setDraftSelected((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
      );
    } else {
      evaluateAndSave([idx]);
    }
  };

  const handlePrev = useCallback(() => {
    setCursor((c) => Math.max(0, c - 1));
  }, []);

  const handleNext = useCallback(() => {
    if (activeDeck.length === 0) return;
    setCursor((c) => Math.min(activeDeck.length - 1, c + 1));
  }, [activeDeck.length]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (!currentQuestion) return;

      if (!submitted && e.key >= '1' && e.key <= String(currentQuestion.options.length)) {
        const idx = Number(e.key) - 1;
        if (isSata) {
          setDraftSelected((prev) =>
            prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
          );
        } else {
          evaluateAndSave([idx]);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Enter') {
        if (submitted) {
          e.preventDefault();
          handleNext();
        } else if (isSata && draftSelected.length > 0) {
          e.preventDefault();
          evaluateAndSave(draftSelected);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, submitted, isSata, draftSelected, evaluateAndSave, handleNext, handlePrev]);

  if (showSavedOnly && activeDeck.length === 0) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-2xl flex-col justify-center py-6">
        <div className="focus-stage focus-animate p-8 text-center sm:p-12">
          <Bookmark className="mx-auto mb-3 h-7 w-7 text-emerald-400" />
          <h2 className="font-editorial text-2xl font-semibold text-white">
            No saved questions yet
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Tap the bookmark icon on any question to set it aside and come back to it later.
          </p>
          <button
            type="button"
            onClick={() => {
              setShowSavedOnly(false);
              setCursor(0);
            }}
            className="mt-6 rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold shadow-lg transition hover:bg-emerald-400"
          >
            Back to All Questions
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const isAnswerCorrect = Boolean(savedAnswer?.isCorrect);
  const progressPct = Math.min(100, ((safeCursor + 1) / activeDeck.length) * 100);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-11rem)] max-w-2xl flex-col justify-center py-2 sm:py-6">
      <div key={currentQuestion.id} className="focus-stage focus-animate">
        {/* Soft silk progress hairline */}
        <div className="h-[2.5px] w-full bg-rose-200/30 dark:bg-white/[0.06]">
          <div
            className="h-full bg-gradient-to-r from-[#d48b9c] via-[#c77d96] to-[#b592c7] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-5 sm:p-10">
          {/* Clean header row: counter (1/2000), category, saved toggle & flag */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 sm:mb-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold tabular-nums text-emerald-300">
                {safeCursor + 1}/{activeDeck.length}
              </span>
              <span className="font-editorial text-lg font-semibold italic text-emerald-400 sm:text-xl">
                {categoryLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {flaggedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowSavedOnly((s) => !s);
                    setCursor(0);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    showSavedOnly
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                      : 'border-white/30 bg-white/40 text-slate-400 hover:text-white'
                  }`}
                >
                  {showSavedOnly ? 'Showing Saved' : `Saved (${flaggedIds.length})`}
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleFlag(currentQuestion.id)}
                aria-label={isFlagged ? 'Remove flag for later' : 'Flag question for later'}
                title={isFlagged ? 'Saved for later' : 'Save for later'}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  isFlagged
                    ? 'border-amber-400/60 bg-amber-400/15 text-amber-300'
                    : 'border-white/30 bg-white/40 text-slate-400 hover:border-emerald-400/40 hover:text-white'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isFlagged ? 'fill-current' : ''}`}
                />
                <span className="hidden sm:inline">{isFlagged ? 'Saved' : 'Later'}</span>
              </button>
            </div>
          </div>

          {/* Subtle item type cue for SATA */}
          {isSata && (
            <p className="mb-2.5 text-xs font-medium text-slate-400">
              Select all that apply
            </p>
          )}

          {/* Clear, gentle-on-the-eye clinical question stem */}
          <h2 className="text-[17px] font-normal leading-[1.75] text-white sm:text-[19.5px]">
            {currentQuestion.stem}
          </h2>

          {/* Comfortable, mobile-friendly frosted glass option cards */}
          <div className="mt-6 space-y-3 sm:mt-8">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = selected.includes(idx);
              const isRight = currentQuestion.correct.includes(idx);

              let stateClasses = '';
              let badgeClasses = 'border-white/30 bg-white/40 text-slate-300';

              if (!submitted && isPicked) {
                stateClasses = '!border-emerald-400/70 !bg-emerald-500/15';
                badgeClasses = 'border-emerald-400 bg-emerald-500 text-white';
              } else if (submitted) {
                if (isRight) {
                  stateClasses = 'state-correct';
                  badgeClasses = 'badge-correct';
                } else if (isPicked && !isRight) {
                  stateClasses = 'state-wrong';
                  badgeClasses = 'badge-wrong';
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
                  className={`focus-option flex items-start gap-3.5 sm:gap-4 ${stateClasses}`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition ${badgeClasses}`}
                  >
                    {submitted && isRight ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : submitted && isPicked && !isRight ? (
                      <X className="h-3.5 w-3.5" />
                    ) : (
                      LETTERS[idx]
                    )}
                  </span>
                  <span className="text-[15.5px] leading-[1.6] text-slate-100 sm:text-[16px]">
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>

          {/* SATA submit button appears only when ≥ 1 option chosen */}
          {isSata && !submitted && draftSelected.length > 0 && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => evaluateAndSave(draftSelected)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold shadow-lg transition hover:bg-emerald-400 sm:w-auto sm:py-2.5"
              >
                Check Answer
              </button>
            </div>
          )}

          {/* Warm, readable inline rationale */}
          {submitted && (
            <div className="focus-animate mt-7 border-t border-white/25 pt-6">
              <span
                className={`font-editorial text-xl font-semibold italic ${
                  isAnswerCorrect
                    ? 'text-[#2f7d5c] dark:text-[#6ecba2]'
                    : 'text-[#c24156] dark:text-[#f08b9b]'
                }`}
              >
                {isAnswerCorrect ? 'Beautifully done' : 'Clinical note'}
              </span>

              <p className="mt-2.5 text-[15.5px] leading-[1.7] text-slate-200">
                {currentQuestion.rationale}
              </p>

              {currentQuestion.strategy && (
                <p className="mt-3 text-[14.5px] leading-[1.65] text-cyan-300">
                  {currentQuestion.strategy}
                </p>
              )}
            </div>
          )}

          {/* Always-available Previous / Next controls (even without answering) */}
          <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/20 pt-5">
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeCursor === 0}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-white/40 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-emerald-400/45 hover:text-white disabled:opacity-35 sm:px-5"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={safeCursor >= activeDeck.length - 1}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold shadow-md transition hover:bg-emerald-400 disabled:opacity-35 sm:px-6"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
