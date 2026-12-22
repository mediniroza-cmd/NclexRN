import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Highlighter,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Strikethrough,
  X,
  XCircle,
} from 'lucide-react';
import { NCLEX_CATEGORIES } from '../data/nclexData';

function seededShuffle(items, seed) {
  const arr = [...items];
  let s = (Number(seed) || 2026) >>> 0;
  const nextRand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function FocusView({
  questions,
  answers = {},
  flaggedIds = [],
  dueReviewIds = [],
  focusState,
  onUpdateFocusState,
  onToggleFlag,
  onSubmitAnswer,
}) {
  const seed = focusState?.seed || 202604;
  const cursor = Number(focusState?.cursor || 0);
  const showSavedOnly = Boolean(focusState?.showSavedOnly);
  const focusFilter = focusState?.filter || (showSavedOnly ? 'saved' : 'all'); // 'all' | 'saved' | 'review' | categoryId

  const [draftSelected, setDraftSelected] = useState([]);
  const [struckOut, setStruckOut] = useState([]);
  const [highlightMode, setHighlightMode] = useState(false);
  const [highlightedWords, setHighlightedWords] = useState([]);
  const [showJumpPanel, setShowJumpPanel] = useState(false);
  const [jumpInput, setJumpInput] = useState('');
  const [reviewAttempt, setReviewAttempt] = useState(null); // fresh re-attempt result in Smart Review mode

  const shuffledDeck = useMemo(
    () => seededShuffle(questions, seed),
    [questions, seed]
  );

  const activeDeck = useMemo(() => {
    if (focusFilter === 'saved') {
      return shuffledDeck.filter((q) => flaggedIds.includes(q.id));
    }
    if (focusFilter === 'review') {
      const dueSet = new Set(dueReviewIds);
      return shuffledDeck.filter((q) => dueSet.has(q.id));
    }
    if (focusFilter && focusFilter !== 'all') {
      return shuffledDeck.filter((q) => q.category === focusFilter);
    }
    return shuffledDeck;
  }, [shuffledDeck, focusFilter, flaggedIds, dueReviewIds]);

  const safeCursor = Math.min(cursor, Math.max(0, activeDeck.length - 1));
  const currentQuestion = activeDeck[safeCursor];
  const isReviewMode = focusFilter === 'review';

  // In Smart Review mode, let the user re-answer fresh instead of locking to the old wrong answer
  const savedAnswer = isReviewMode
    ? reviewAttempt
    : currentQuestion
      ? answers[currentQuestion.id]
      : null;

  const submitted = Boolean(savedAnswer);
  const selected = savedAnswer ? savedAnswer.selected : draftSelected;
  const isSata = currentQuestion?.type === 'sata';
  const isFlagged = currentQuestion ? flaggedIds.includes(currentQuestion.id) : false;

  useEffect(() => {
    setDraftSelected([]);
    setStruckOut([]);
    setHighlightedWords([]);
    setReviewAttempt(null);
  }, [currentQuestion?.id, isReviewMode]);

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

      const payload = {
        selected: sortedChosen,
        isCorrect,
        timestamp: Date.now(),
      };
      if (isReviewMode) {
        setReviewAttempt(payload);
      }
      onSubmitAnswer(currentQuestion.id, payload);
    },
    [currentQuestion, isReviewMode, onSubmitAnswer]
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

  const toggleStrike = (e, idx) => {
    e.preventDefault();
    e.stopPropagation();
    if (submitted) return;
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

  const handlePrev = useCallback(() => {
    onUpdateFocusState({ cursor: Math.max(0, safeCursor - 1) });
  }, [onUpdateFocusState, safeCursor]);

  const handleNext = useCallback(() => {
    if (activeDeck.length === 0) return;
    onUpdateFocusState({ cursor: Math.min(activeDeck.length - 1, safeCursor + 1) });
  }, [activeDeck.length, onUpdateFocusState, safeCursor]);

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (!Number.isNaN(num) && activeDeck.length > 0) {
      const clamped = Math.max(1, Math.min(activeDeck.length, num));
      onUpdateFocusState({ cursor: clamped - 1 });
      setJumpInput('');
      setShowJumpPanel(false);
    }
  };

  const setFilter = (nextFilter) => {
    onUpdateFocusState({
      filter: nextFilter,
      showSavedOnly: nextFilter === 'saved',
      cursor: 0,
    });
    setShowJumpPanel(false);
  };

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

  if (activeDeck.length === 0) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-2xl flex-col justify-center py-6">
        <div className="focus-stage focus-animate p-8 text-center sm:p-12">
          {focusFilter === 'review' ? (
            <RotateCcw className="mx-auto mb-3 h-7 w-7 text-emerald-400" />
          ) : (
            <Bookmark className="mx-auto mb-3 h-7 w-7 text-emerald-400" />
          )}
          <h2 className="font-editorial text-2xl font-semibold text-white">
            {focusFilter === 'review'
              ? 'All caught up on Smart Review!'
              : 'No saved questions yet'}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {focusFilter === 'review'
              ? 'Any question you miss automatically appears here until you answer it correctly twice in a row.'
              : 'Tap the bookmark icon on any question to set it aside and come back to it later.'}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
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
  const correctLetters = currentQuestion.correct.map((i) => LETTERS[i]).join(', ');
  const stemWords = currentQuestion.stem.split(/(\s+)/);

  return (
    <div className="mx-auto max-w-5xl py-1 sm:py-4">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Mobile-only top result banner so you never need to scroll down on phones */}
        {submitted && (
          <div
            className={`focus-animate glass-panel p-4 lg:hidden ${
              isAnswerCorrect ? 'state-correct' : 'state-wrong'
            }`}
          >
            <div className="flex items-center gap-2">
              {isAnswerCorrect ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669] dark:text-[#34d399]" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-[#f43f5e] dark:text-[#fb7185]" />
              )}
              <span
                className={`font-editorial text-lg font-semibold italic ${
                  isAnswerCorrect
                    ? 'text-[#059669] dark:text-[#34d399]'
                    : 'text-[#f43f5e] dark:text-[#fb7185]'
                }`}
              >
                {isAnswerCorrect ? 'Beautifully done' : `Correct answer: ${correctLetters}`}
              </span>
            </div>
            <p className="mt-2 text-[14.5px] leading-relaxed text-slate-200">
              {currentQuestion.rationale}
            </p>
            {currentQuestion.strategy && (
              <p className="mt-2 text-[13.5px] leading-relaxed text-cyan-300">
                {currentQuestion.strategy}
              </p>
            )}
          </div>
        )}

        {/* LEFT COLUMN: Fixed-position Question Card */}
        <div key={currentQuestion.id} className="focus-stage focus-animate lg:col-span-7">
          <div className="h-[2.5px] w-full bg-rose-200/30 dark:bg-white/[0.06]">
            <div
              className="h-full bg-gradient-to-r from-[#ff7aa6] via-[#e14d7b] to-[#b592c7] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="p-5 sm:p-8">
            {/* Clean header row: clickable 1/3000 jump pill, category, highlighter, review & flag */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowJumpPanel((s) => !s)}
                  title="Jump to question # or pick a topic"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold tabular-nums text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  <span>
                    {safeCursor + 1}/{activeDeck.length}
                  </span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${showJumpPanel ? 'rotate-180' : ''}`}
                  />
                </button>
                <span className="font-editorial text-lg font-semibold italic text-emerald-400 sm:text-xl">
                  {categoryLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {dueReviewIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilter(focusFilter === 'review' ? 'all' : 'review')}
                    title="Spaced-repetition missed questions due for review"
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                      focusFilter === 'review'
                        ? 'border-rose-400/60 bg-rose-500/20 text-rose-300'
                        : 'border-white/30 bg-white/40 text-slate-300 hover:border-emerald-400/45 hover:text-white'
                    }`}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Review ({dueReviewIds.length})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setHighlightMode((h) => !h)}
                  title="Highlight key words in the question stem"
                  aria-label="Toggle stem highlighter"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                    highlightMode
                      ? 'border-amber-400/70 bg-amber-400/20 text-amber-300'
                      : 'border-white/30 bg-white/40 text-slate-400 hover:border-emerald-400/45 hover:text-white'
                  }`}
                >
                  <Highlighter className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFlag(currentQuestion.id)}
                  aria-label={isFlagged ? 'Remove flag for later' : 'Flag question for later'}
                  title={isFlagged ? 'Saved for later' : 'Save for later'}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    isFlagged
                      ? 'border-amber-400/60 bg-amber-400/15 text-amber-300'
                      : 'border-white/30 bg-white/40 text-slate-400 hover:border-emerald-400/40 hover:text-white'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                  <span className="hidden sm:inline">{isFlagged ? 'Saved' : 'Later'}</span>
                </button>
              </div>
            </div>

            {/* Collapsible Quick-Jump & Topic Picker Popover */}
            {showJumpPanel && (
              <div className="focus-animate mb-5 rounded-2xl border border-white/30 bg-white/55 p-3.5 dark:bg-black/25">
                <form onSubmit={handleJumpSubmit} className="mb-3 flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={activeDeck.length}
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.target.value)}
                    placeholder={`Jump to # (1–${activeDeck.length})`}
                    className="w-44 rounded-full border border-white/30 bg-white/70 px-3.5 py-1.5 font-mono text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none dark:bg-black/35"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-400"
                  >
                    Go
                  </button>
                </form>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      focusFilter === 'all'
                        ? 'bg-emerald-500 text-white'
                        : 'border border-white/25 bg-white/40 text-slate-300 hover:text-white'
                    }`}
                  >
                    All ({questions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('saved')}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      focusFilter === 'saved'
                        ? 'bg-emerald-500 text-white'
                        : 'border border-white/25 bg-white/40 text-slate-300 hover:text-white'
                    }`}
                  >
                    Saved ({flaggedIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('review')}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      focusFilter === 'review'
                        ? 'bg-emerald-500 text-white'
                        : 'border border-white/25 bg-white/40 text-slate-300 hover:text-white'
                    }`}
                  >
                    Smart Review ({dueReviewIds.length})
                  </button>
                  {NCLEX_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFilter(cat.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        focusFilter === cat.id
                          ? 'bg-emerald-500 text-white'
                          : 'border border-white/25 bg-white/40 text-slate-300 hover:text-white'
                      }`}
                    >
                      {cat.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isSata && (
              <p className="mb-2 text-xs font-medium text-slate-400">
                Select all that apply
              </p>
            )}

            {/* Highlightable Question Stem */}
            <h2
              className={`text-[17px] font-normal leading-[1.7] text-white sm:text-[18.5px] ${
                highlightMode ? 'cursor-pointer select-none' : ''
              }`}
            >
              {stemWords.map((token, idx) => {
                if (/^\s+$/.test(token)) return token;
                const isHi = highlightedWords.includes(idx);
                return (
                  <span
                    key={idx}
                    onClick={() => toggleWordHighlight(idx)}
                    className={
                      isHi
                        ? 'rounded bg-amber-300/55 px-0.5 text-slate-950 dark:bg-amber-400/40 dark:text-white'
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

            {/* Option cards with Strikethrough */}
            <div className="mt-5 space-y-2.5 sm:mt-6">
              {currentQuestion.options.map((opt, idx) => {
                const isPicked = selected.includes(idx);
                const isRight = currentQuestion.correct.includes(idx);
                const isStruck = struckOut.includes(idx);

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
                  <div
                    key={idx}
                    role="button"
                    tabIndex={submitted ? -1 : 0}
                    onClick={() => handleOptionClick(idx)}
                    onContextMenu={(e) => toggleStrike(e, idx)}
                    onKeyDown={(e) => {
                      if (!submitted && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleOptionClick(idx);
                      }
                    }}
                    className={`focus-option group flex items-start justify-between gap-3 ${
                      submitted ? 'cursor-default' : 'cursor-pointer'
                    } ${stateClasses}`}
                  >
                    <div className="flex items-start gap-3.5">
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
                      <span
                        className={`text-[15px] leading-[1.55] text-slate-100 sm:text-[15.5px] ${
                          isStruck && !submitted ? 'line-through opacity-40' : ''
                        }`}
                      >
                        {opt}
                      </span>
                    </div>

                    {!submitted && (
                      <button
                        type="button"
                        onClick={(e) => toggleStrike(e, idx)}
                        title="Cross out choice (or right-click)"
                        aria-label={`Cross out option ${LETTERS[idx]}`}
                        className={`shrink-0 rounded-lg p-1.5 transition ${
                          isStruck
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'text-slate-400 opacity-40 hover:opacity-100'
                        }`}
                      >
                        <Strikethrough className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {isSata && !submitted && draftSelected.length > 0 && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => evaluateAndSave(draftSelected)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold shadow-lg transition hover:bg-emerald-400 sm:w-auto"
                >
                  Check Answer
                </button>
              </div>
            )}

            {/* Always-fixed Previous / Next controls */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/20 pt-5">
              <button
                type="button"
                onClick={handlePrev}
                disabled={safeCursor === 0}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/30 bg-white/40 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-emerald-400/45 hover:text-white disabled:opacity-35 sm:px-5"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={safeCursor >= activeDeck.length - 1}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold shadow-md transition hover:bg-emerald-400 disabled:opacity-35 sm:px-6"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Desktop): Side Result & Clinical Rationale Panel */}
        <aside className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
          {submitted ? (
            <div
              key={`${currentQuestion.id}-res`}
              className={`focus-animate glass-panel p-6 sm:p-7 ${
                isAnswerCorrect ? 'state-correct' : 'state-wrong'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {isAnswerCorrect ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059669] dark:text-[#34d399]" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-[#f43f5e] dark:text-[#fb7185]" />
                )}
                <span
                  className={`font-editorial text-2xl font-semibold italic ${
                    isAnswerCorrect
                      ? 'text-[#059669] dark:text-[#34d399]'
                      : 'text-[#f43f5e] dark:text-[#fb7185]'
                  }`}
                >
                  {isAnswerCorrect ? 'Beautifully done' : 'Clinical note'}
                </span>
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/45 px-3 py-1 text-xs font-semibold text-slate-200 dark:bg-black/25">
                Correct Answer: {correctLetters}
              </div>

              <p className="mt-4 text-[15px] leading-[1.75] text-slate-100">
                {currentQuestion.rationale}
              </p>

              {currentQuestion.strategy && (
                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/25 bg-white/45 p-4 dark:bg-black/25">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <p className="text-[13.5px] leading-relaxed text-slate-200">
                    <span className="font-semibold text-cyan-300">Strategy: </span>
                    {currentQuestion.strategy}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-white">
                Result &amp; Rationale
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-400">
                Choose an answer on the left and your result, clinical rationale, and NCLEX strategy
                will appear right here without shifting the page.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
