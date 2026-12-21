import React, { useState, useEffect } from 'react';
import {
  FileText,
  Activity,
  FlaskConical,
  ClipboardList,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Sparkles,
  Award,
  Lightbulb,
  Stethoscope,
} from 'lucide-react';
import { UNFOLDING_CASE_STUDIES } from '../data/caseStudiesData';

function scoreStep(step, selected) {
  if (step.type === 'single') {
    const isCorrect = selected.length === 1 && selected[0] === step.correct[0];
    return { earned: isCorrect ? 1 : 0, max: 1, isFullCredit: isCorrect };
  }
  let earned = 0;
  selected.forEach((idx) => {
    if (step.correct.includes(idx)) earned += 1;
    else earned -= 1;
  });
  earned = Math.max(0, earned);
  const max = step.correct.length;
  return { earned, max, isFullCredit: earned === max && selected.length === max };
}

export default function CaseStudyView({ caseProgress, onSaveStep, onResetCase }) {
  const [selectedCaseId, setSelectedCaseId] = useState(UNFOLDING_CASE_STUDIES[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [ehrTab, setEhrTab] = useState('notes');
  const [selectedOptions, setSelectedOptions] = useState([]);

  const activeCase =
    UNFOLDING_CASE_STUDIES.find((c) => c.id === selectedCaseId) || UNFOLDING_CASE_STUDIES[0];
  const currentStep = activeCase.steps[stepIdx];
  const savedSteps = caseProgress[activeCase.id] || {};
  const savedAnswer = savedSteps[stepIdx];
  const isSubmitted = Boolean(savedAnswer);

  useEffect(() => {
    setSelectedOptions(savedAnswer?.selected || []);
  }, [selectedCaseId, stepIdx, savedAnswer]);

  useEffect(() => {
    if (stepIdx === 1) setEhrTab('labs');
    else if (stepIdx === 3) setEhrTab('orders');
    else if (stepIdx === 5) setEhrTab('notes');
  }, [stepIdx, selectedCaseId]);

  const unlockedNotes = activeCase.ehrTabs.notes.filter((n) => n.unlockStep <= stepIdx);
  const unlockedVitals = activeCase.ehrTabs.vitals.filter((v) => v.unlockStep <= stepIdx);
  const unlockedLabs = activeCase.ehrTabs.labs.filter((l) => l.unlockStep <= stepIdx);
  const unlockedOrders = activeCase.ehrTabs.orders.filter((o) => o.unlockStep <= stepIdx);

  const hasNewInTab = (items) => items.some((item) => item.unlockStep === stepIdx && stepIdx > 0);

  const toggleOption = (idx) => {
    if (isSubmitted) return;
    if (currentStep.type === 'single') {
      setSelectedOptions([idx]);
    } else {
      setSelectedOptions((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
      );
    }
  };

  const handleSubmit = () => {
    if (selectedOptions.length === 0 || isSubmitted) return;
    const result = scoreStep(currentStep, selectedOptions);
    onSaveStep(activeCase.id, stepIdx, {
      selected: [...selectedOptions].sort((a, b) => a - b),
      ...result,
    });
  };

  const completedStepCount = Object.keys(savedSteps).length;
  const totalEarned = Object.values(savedSteps).reduce((sum, s) => sum + (s.earned || 0), 0);
  const totalMax = activeCase.steps.reduce(
    (sum, st) => sum + (st.type === 'single' ? 1 : st.correct.length),
    0
  );
  const casePercent = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Node.js Blog-Style Case Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {UNFOLDING_CASE_STUDIES.map((cs) => {
          const csSaved = caseProgress[cs.id] || {};
          const csDone = Object.keys(csSaved).length;
          const isSelected = cs.id === activeCase.id;
          return (
            <button
              key={cs.id}
              onClick={() => {
                setSelectedCaseId(cs.id);
                setStepIdx(0);
                setEhrTab('notes');
              }}
              className={`glass-card flex flex-col items-start p-5 text-left ${
                isSelected
                  ? 'border-emerald-400/50 bg-emerald-500/[0.07] ring-1 ring-emerald-400/25'
                  : ''
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                  <Stethoscope className="h-3 w-3" />
                  {cs.category}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  {csDone} / 6 steps
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold tracking-tight text-white">{cs.title}</h2>
              <p className="mt-1 text-xs font-medium text-emerald-300/90">
                {cs.patient} · {cs.setting}
              </p>
              <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-400">
                {cs.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* 6-Step CJMM Progress Bar */}
      <div className="glass-panel p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-slate-400">
            Clinical Judgment Stepper
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold text-emerald-300">
              {totalEarned} / {totalMax} pts ({casePercent}%)
            </span>
            {completedStepCount > 0 && (
              <button
                onClick={() => {
                  onResetCase(activeCase.id);
                  setStepIdx(0);
                  setEhrTab('notes');
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {activeCase.steps.map((st, idx) => {
            const ans = savedSteps[idx];
            const isCurrent = idx === stepIdx;
            let pillClass =
              'border-white/[0.14] bg-white/[0.05] text-slate-300 hover:border-white/30 hover:bg-white/[0.08] hover:text-white';
            if (ans) {
              pillClass = ans.isFullCredit
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200';
            }
            return (
              <button
                key={st.cjmm}
                onClick={() => setStepIdx(idx)}
                className={`flex items-center justify-between gap-1.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${pillClass} ${
                  isCurrent ? 'ring-2 ring-emerald-400/80' : ''
                }`}
              >
                <span className="truncate">{st.cjmm}</span>
                {ans &&
                  (ans.isFullCredit ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <span className="shrink-0 font-mono text-[10px]">
                      {ans.earned}/{ans.max}
                    </span>
                  ))}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split-Screen EHR + Question Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT PANE: Unfolding EHR */}
        <section className="glass-panel flex flex-col overflow-hidden lg:col-span-5">
          <div className="border-b border-white/[0.08] bg-white/[0.02] px-5 py-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-bold text-white">{activeCase.patient}</h3>
                <p className="mt-0.5 text-xs text-slate-400">{activeCase.setting}</p>
              </div>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                LIVE EHR
              </span>
            </div>
          </div>

          {/* EHR Tabs */}
          <div className="grid grid-cols-4 border-b border-white/[0.08] bg-black/20">
            {[
              { id: 'notes', label: 'Notes', icon: FileText, count: unlockedNotes.length, isNew: hasNewInTab(unlockedNotes) },
              { id: 'vitals', label: 'Vitals', icon: Activity, count: unlockedVitals.length, isNew: hasNewInTab(unlockedVitals) },
              { id: 'labs', label: 'Labs', icon: FlaskConical, count: unlockedLabs.length, isNew: hasNewInTab(unlockedLabs) },
              { id: 'orders', label: 'Orders', icon: ClipboardList, count: unlockedOrders.length, isNew: hasNewInTab(unlockedOrders) },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setEhrTab(t.id)}
                  className={`relative flex flex-col items-center justify-center gap-1 border-b-2 px-2 py-3 text-xs font-semibold transition ${
                    ehrTab === t.id
                      ? 'border-emerald-400 bg-white/[0.04] text-emerald-300'
                      : 'border-transparent text-slate-400 hover:bg-white/[0.02] hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="text-[11px]">
                    {t.label} ({t.count})
                  </span>
                  {t.isNew && (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400 shadow shadow-emerald-400/70" />
                  )}
                </button>
              );
            })}
          </div>

          {/* EHR Body */}
          <div className="max-h-[580px] flex-1 space-y-3.5 overflow-y-auto p-5">
            {ehrTab === 'notes' &&
              unlockedNotes.map((note, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 ${
                    note.unlockStep === stepIdx && stepIdx > 0
                      ? 'border-emerald-400/40 bg-emerald-500/[0.08]'
                      : 'border-white/[0.07] bg-white/[0.02]'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-emerald-300">{note.time}</span>
                    {note.unlockStep === stepIdx && stepIdx > 0 && (
                      <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] leading-7 text-slate-200">{note.text}</p>
                </div>
              ))}

            {ehrTab === 'vitals' &&
              unlockedVitals.map((v, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 ${
                    v.unlockStep === stepIdx && stepIdx > 0
                      ? 'border-emerald-400/40 bg-emerald-500/[0.08]'
                      : 'border-white/[0.07] bg-white/[0.02]'
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-emerald-300">{v.time}</span>
                    <div className="flex flex-wrap gap-1">
                      {v.flags.map((f) => (
                        <span
                          key={f}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            f === 'Improving' || f === 'Stabilizing' || f === 'MAP ≥ 65'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                    <div className="rounded-xl border border-white/[0.06] bg-black/25 p-2.5">
                      <span className="block text-[10px] text-slate-400">BP</span>
                      <span className="font-semibold text-slate-100">{v.bp}</span>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-black/25 p-2.5">
                      <span className="block text-[10px] text-slate-400">HR</span>
                      <span className="font-semibold text-slate-100">{v.hr}</span>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-black/25 p-2.5">
                      <span className="block text-[10px] text-slate-400">RR</span>
                      <span className="font-semibold text-slate-100">{v.rr}</span>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-black/25 p-2.5">
                      <span className="block text-[10px] text-slate-400">SpO2</span>
                      <span className="font-semibold text-slate-100">{v.spo2}</span>
                    </div>
                    <div className="col-span-2 rounded-xl border border-white/[0.06] bg-black/25 p-2.5">
                      <span className="block text-[10px] text-slate-400">Temperature</span>
                      <span className="font-semibold text-slate-100">{v.temp}</span>
                    </div>
                  </div>
                </div>
              ))}

            {ehrTab === 'labs' &&
              (unlockedLabs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.12] p-8 text-center text-sm text-slate-400">
                  STAT lab results will unfold at Step 2 (Analyze Cues).
                </div>
              ) : (
                unlockedLabs.map((panel, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-xl border border-white/[0.14] bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between border-b border-white/[0.12] bg-white/[0.06] px-4 py-2.5">
                      <span className="font-mono text-xs font-semibold text-emerald-300">{panel.time}</span>
                      {panel.unlockStep === stepIdx && (
                        <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="divide-y divide-white/[0.06]">
                      {panel.values.map((lab) => (
                        <div
                          key={lab.name}
                          className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-slate-200">{lab.name}</div>
                            <div className="text-[11px] text-slate-500">Ref: {lab.normal}</div>
                          </div>
                          <span
                            className={`rounded-lg px-2.5 py-1 font-mono font-semibold ${
                              lab.status === 'high'
                                ? 'bg-rose-500/20 text-rose-300'
                                : lab.status === 'low'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {lab.value}
                            {lab.status === 'high' ? ' ↑' : lab.status === 'low' ? ' ↓' : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ))}

            {ehrTab === 'orders' &&
              (unlockedOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.12] p-8 text-center text-sm text-slate-400">
                  Provider orders will unfold at Step 4 (Generate Solutions).
                </div>
              ) : (
                unlockedOrders.map((ord, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.06] p-4"
                  >
                    <div className="mb-2.5 font-mono text-xs font-semibold text-emerald-300">
                      {ord.time}
                    </div>
                    <ul className="space-y-2 text-[14px] leading-relaxed text-slate-200">
                      {ord.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ))}
          </div>
        </section>

        {/* RIGHT PANE: Clinical Question */}
        <section className="glass-panel flex flex-col p-6 sm:p-7 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                {currentStep.cjmm}
              </span>
              <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
                {currentStep.type === 'sata' ? 'SATA · Partial Credit' : 'Single Choice'}
              </span>
            </div>
            <span className="font-mono text-xs text-slate-400">
              Step {stepIdx + 1} of {activeCase.steps.length}
            </span>
          </div>

          <h3 className="mb-6 text-base font-semibold leading-7 text-white sm:text-[18px]">
            {currentStep.stem}
          </h3>

          {/* Options */}
          <div className="space-y-3">
            {currentStep.options.map((opt, idx) => {
              const isSelected = selectedOptions.includes(idx);
              const isCorrectOpt = currentStep.correct.includes(idx);

              let optClass =
                'border-white/[0.14] bg-white/[0.055] text-slate-100 hover:border-emerald-400/40 hover:bg-white/[0.09]';
              if (isSubmitted) {
                if (isCorrectOpt && isSelected) {
                  optClass = 'border-emerald-400/60 bg-emerald-500/15 text-emerald-50';
                } else if (isCorrectOpt && !isSelected) {
                  optClass = 'border-emerald-400/45 border-dashed bg-emerald-500/10 text-emerald-100';
                } else if (!isCorrectOpt && isSelected) {
                  optClass = 'border-rose-400/60 bg-rose-500/15 text-rose-50';
                } else {
                  optClass = 'border-white/[0.05] bg-white/[0.01] text-slate-500';
                }
              } else if (isSelected) {
                optClass = 'border-emerald-400/70 bg-emerald-500/15 text-white ring-1 ring-emerald-400/30';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleOption(idx)}
                  disabled={isSubmitted}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${optClass}`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border font-mono text-xs font-bold ${
                        currentStep.type === 'sata' ? 'rounded-lg' : 'rounded-full'
                      } ${
                        isSelected
                          ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                          : 'border-slate-600 bg-black/30 text-slate-400'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-[15px] leading-relaxed">{opt}</span>
                  </div>
                  {isSubmitted && isCorrectOpt && (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  )}
                  {isSubmitted && !isCorrectOpt && isSelected && (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Rationale */}
          {isSubmitted && (
            <div
              className={`mt-6 rounded-2xl border p-5 ${
                savedAnswer.isFullCredit
                  ? 'border-emerald-400/30 bg-emerald-500/[0.08]'
                  : 'border-amber-400/30 bg-amber-500/[0.08]'
              }`}
            >
              <div className="mb-2 flex items-center gap-2">
                {savedAnswer.isFullCredit ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Sparkles className="h-4 w-4 text-amber-400" />
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Step Score: {savedAnswer.earned} / {savedAnswer.max} pts
                </span>
              </div>
              <p className="text-[14px] leading-7 text-slate-200">{currentStep.rationale}</p>
              <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-black/30 p-3.5">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="text-xs leading-6 text-slate-300">
                  <span className="font-semibold text-amber-300">Clinical Takeaway: </span>
                  {currentStep.takeaway}
                </p>
              </div>
            </div>
          )}

          {/* Completion Card */}
          {completedStepCount === activeCase.steps.length && stepIdx === activeCase.steps.length - 1 && (
            <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4">
              <Award className="h-6 w-6 shrink-0 text-emerald-300" />
              <div>
                <div className="text-sm font-bold text-white">
                  Case Study Complete — {totalEarned}/{totalMax} pts ({casePercent}%)
                </div>
                <div className="text-xs text-slate-300">
                  {casePercent >= 75
                    ? 'Strong NGN clinical judgment across all 6 CJMM steps.'
                    : 'Review the clinical rationales and retry to master every cue.'}
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
            <button
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              disabled={stepIdx === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <div className="flex items-center gap-2.5">
              {!isSubmitted && (
                <button
                  onClick={handleSubmit}
                  disabled={selectedOptions.length === 0}
                  className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Submit Step
                </button>
              )}
              <button
                onClick={() => setStepIdx((i) => Math.min(activeCase.steps.length - 1, i + 1))}
                disabled={stepIdx === activeCase.steps.length - 1}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-35"
              >
                {stepIdx === activeCase.steps.length - 1 ? 'Finished' : 'Next Step'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
