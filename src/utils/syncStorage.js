export const SYNC_ENDPOINT = '/api/sync';

export function mergeProgress(local, remote) {
  if (!remote || typeof remote !== 'object') return local;
  if (!local || typeof local !== 'object') return remote;

  const localTs = Number(local.updatedAt || 0);
  const remoteTs = Number(remote.updatedAt || 0);
  const remoteIsNewer = remoteTs > localTs;

  // Merge answers by question id, keeping the most recent timestamp per question
  const mergedAnswers = { ...(local.answers || {}) };
  for (const [qid, rAns] of Object.entries(remote.answers || {})) {
    const lAns = mergedAnswers[qid];
    if (!lAns || Number(rAns?.timestamp || 0) >= Number(lAns?.timestamp || 0)) {
      mergedAnswers[qid] = rAns;
    }
  }

  // Merge case study progress by caseId + stepIdx
  const mergedCases = { ...(local.caseProgress || {}) };
  for (const [caseId, steps] of Object.entries(remote.caseProgress || {})) {
    mergedCases[caseId] = { ...(mergedCases[caseId] || {}), ...(steps || {}) };
  }

  // Merge custom questions uniquely by id
  const customMap = new Map();
  for (const q of local.customQuestions || []) {
    if (q?.id) customMap.set(q.id, q);
  }
  for (const q of remote.customQuestions || []) {
    if (q?.id && !customMap.has(q.id)) customMap.set(q.id, q);
  }

  // For flags, focus position, and theme, prefer the most recently updated device
  const mergedFlags = remoteIsNewer
    ? Array.isArray(remote.flaggedIds)
      ? remote.flaggedIds
      : local.flaggedIds || []
    : Array.isArray(local.flaggedIds)
      ? local.flaggedIds
      : remote.flaggedIds || [];

  const mergedFocus = remoteIsNewer
    ? remote.focusState || local.focusState
    : local.focusState || remote.focusState;

  const mergedTheme = remoteIsNewer
    ? remote.theme || local.theme
    : local.theme || remote.theme;

  // Merge spaced-repetition review queue by newest updatedAt per question
  const mergedReview = { ...(local.reviewQueue || {}) };
  for (const [qid, rEntry] of Object.entries(remote.reviewQueue || {})) {
    const lEntry = mergedReview[qid];
    if (!lEntry || Number(rEntry?.updatedAt || 0) >= Number(lEntry?.updatedAt || 0)) {
      mergedReview[qid] = rEntry;
    }
  }

  return {
    answers: mergedAnswers,
    flaggedIds: mergedFlags,
    customQuestions: Array.from(customMap.values()),
    caseProgress: mergedCases,
    focusState: mergedFocus,
    reviewQueue: mergedReview,
    theme: mergedTheme || 'light',
    updatedAt: Math.max(localTs, remoteTs),
  };
}

export async function pullCloudProgress(code) {
  const res = await fetch(`${SYNC_ENDPOINT}?code=${encodeURIComponent(code)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('LOCAL_PREVIEW');
  }
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Could not load cloud progress.');
  }
  return json.data || null;
}

export async function pushCloudProgress(code, data) {
  const res = await fetch(SYNC_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ code, data }),
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('LOCAL_PREVIEW');
  }
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Could not save cloud progress.');
  }
  return json.savedAt || Date.now();
}
