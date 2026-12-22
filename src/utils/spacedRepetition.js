const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Updates spaced-repetition review state for a question.
 * - Incorrect answer: puts question in Smart Review immediately (streak = 0, due now)
 * - Correct answer on a queued item:
 *     streak 0 -> 1 (due in 1 day)
 *     streak 1 -> 2 (due in 3 days)
 *     streak 2 -> graduated (removed from queue)
 */
export function updateReviewQueue(queue, questionId, isCorrect, now = Date.now()) {
  const next = { ...(queue || {}) };
  const existing = next[questionId];

  if (!isCorrect) {
    next[questionId] = {
      streak: 0,
      misses: (existing?.misses || 0) + 1,
      dueAt: now,
      updatedAt: now,
    };
    return next;
  }

  if (!existing) return next;

  const newStreak = (existing.streak || 0) + 1;
  if (newStreak >= 2) {
    // Mastered twice in a row — graduate out of the queue
    delete next[questionId];
  } else {
    const intervalDays = newStreak === 1 ? 1 : 3;
    next[questionId] = {
      ...existing,
      streak: newStreak,
      dueAt: now + intervalDays * DAY_MS,
      updatedAt: now,
    };
  }
  return next;
}

export function getDueReviewIds(queue, now = Date.now()) {
  if (!queue) return [];
  return Object.entries(queue)
    .filter(([, entry]) => Number(entry?.dueAt || 0) <= now)
    .sort((a, b) => Number(a[1]?.dueAt || 0) - Number(b[1]?.dueAt || 0))
    .map(([id]) => id);
}
