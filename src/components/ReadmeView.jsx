import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  BookMarked,
  BookOpen,
  Calculator,
  Cloud,
  Crosshair,
  Highlighter,
  Keyboard,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Strikethrough,
  Zap,
} from 'lucide-react';

export default function ReadmeView({
  totalQuestions,
  onNavigate,
  onOpenCalc,
  onOpenReference,
  onOpenSync,
}) {
  const modes = [
    {
      id: 'focus',
      icon: Crosshair,
      badge: 'Daily Driver',
      title: 'Focus Mode',
      desc: 'One clean question at a time with your result and clinical rationale pinned to the right (or top on mobile)—zero scrolling needed.',
      bullets: [
        'Numbered 1/3000 deck with Previous & Next navigation even without answering',
        'Tap the counter pill (e.g. 1/3000) to jump to any question # or filter by topic',
        'Bookmark questions with Later to revisit your Saved set anytime',
      ],
      cta: 'Open Focus',
    },
    {
      id: 'cat',
      icon: ShieldCheck,
      badge: 'Exam Day Sim',
      title: 'CAT Readiness Simulator',
      desc: 'Pearson VUE-style Computerized Adaptive Test that adjusts question difficulty as you answer and stops between 85 and 150 questions.',
      bullets: [
        'Official 5-hour countdown timer with hidden rationales during testing',
        'Finish & Score early after 5+ questions for a quick readiness check',
        'Generates a Pass Likelihood band, 8-domain breakdown, and missed-item review',
      ],
      cta: 'Launch CAT',
    },
    {
      id: 'cases',
      icon: Stethoscope,
      badge: 'NGN Clinical Judgment',
      title: 'Unfolding Case Studies',
      desc: 'Multi-step hospital charts that evolve with new vitals, labs, and provider orders across all 6 NCSBN Clinical Judgment steps.',
      bullets: [
        'Side-by-side patient chart (History, Vitals, Labs, Orders) + active question',
        'Step score, rationale, and clinical takeaway appear right at the top',
        'Progress saves automatically per case so you can pause and resume',
      ],
      cta: 'Open Cases',
    },
    {
      id: 'practice',
      icon: BookOpen,
      badge: `${totalQuestions.toLocaleString()} Questions`,
      title: 'Practice Question Bank',
      desc: 'Browse the full 2026 NCLEX-RN Client Needs blueprint with Tutor mode (instant feedback) or Exam mode, plus a quick-jump grid.',
      bullets: [
        'Filter by any of the 8 official NCLEX-RN Client Needs categories',
        'Narrow down to Unanswered, Missed, or Flagged questions',
        'Every question includes a clinical rationale and high-yield test strategy',
      ],
      cta: 'Open Bank',
    },
    {
      id: 'analytics',
      icon: BarChart3,
      badge: 'Progress Telemetry',
      title: 'Stats & Domain Analytics',
      desc: 'See your overall accuracy and performance across all 8 Client Needs categories weighted to the 2026 RN exam blueprint.',
      bullets: [
        'Instantly spot your strongest and weakest clinical domains',
        'One-click jump directly into Missed Questions or any specific domain',
        'Reset progress anytime for a fresh exam prep cycle',
      ],
      cta: 'View Stats',
    },
  ];

  const tools = [
    {
      icon: RotateCcw,
      title: 'Smart Review (Spaced Repetition)',
      desc: 'Every missed question in Focus, Bank, or CAT automatically enters Smart Review and stays queued until you get it right twice in a row.',
      actionLabel: 'Open Focus',
      onAction: () => onNavigate('focus'),
    },
    {
      icon: Highlighter,
      title: 'Stem Highlighter & Strikethrough',
      desc: 'Toggle the highlighter in Focus or CAT to tap key clinical cues in the stem. Tap the strikethrough icon (or right-click) to cross out ruled-out choices.',
      actionLabel: 'Try in Focus',
      onAction: () => onNavigate('focus'),
    },
    {
      icon: Calculator,
      title: 'Floating NCLEX Calculator',
      desc: 'Tap Calc in the top bar whenever you need dosage, IV drip rate, or quick math. Stays tucked away until you open it.',
      actionLabel: 'Open Calc',
      onAction: onOpenCalc,
    },
    {
      icon: BookMarked,
      title: 'Clinical Reference Hub',
      desc: 'A full 6-tab bedside cheat sheet: Lab Values, Antidotes & High-Alert Meds, Vitals/ABG/ECG, Isolation & Safety, OB/Peds/Mnemonics, and Dosage Formulas.',
      actionLabel: 'Open Reference',
      onAction: onOpenReference,
    },
    {
      icon: Cloud,
      title: 'Phone & Web Cloud Sync',
      desc: 'Create a private Sync Code once and enter it on your phone and computer so answered questions, bookmarks, Smart Review, and Focus position stay identical.',
      actionLabel: 'Set Up Sync',
      onAction: onOpenSync,
    },
    {
      icon: Zap,
      title: 'Fast Mobile Performance',
      desc: 'The first 128 questions load immediately while the remaining 2,872 questions and secondary tabs stream in seamlessly in the background.',
      actionLabel: null,
      onAction: null,
    },
  ];

  const shortcuts = [
    { keys: '1 – 6', label: 'Select answer choice A–F in Focus mode' },
    { keys: '← / →', label: 'Move to Previous or Next question' },
    { keys: 'Enter', label: 'Submit SATA answer or advance to Next' },
    { keys: 'Right-Click', label: 'Cross out (strikethrough) an answer option' },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-1 sm:space-y-8">
      {/* Hero Overview Card */}
      <section className="focus-stage focus-animate p-6 sm:p-9">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          App Guide &amp; Feature Overview
        </div>

        <h1 className="mt-4 font-editorial text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          Welcome to NCLEX-RN Nexus
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:text-base">
          Your distraction-free, {totalQuestions.toLocaleString()}-question RN exam studio built around
          the 2026 NCSBN Client Needs blueprint—designed to feel calm, clear on the eyes, and seamless
          across your phone and computer.
        </p>

        {/* Quick 3-Step Start Strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="glass-card p-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Step 1 · Study Daily
            </span>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              Use <strong className="text-white">Focus</strong> for calm, no-scroll practice and clear your{' '}
              <strong className="text-white">Smart Review</strong> queue every day.
            </p>
          </div>
          <div className="glass-card p-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Step 2 · Test Readiness
            </span>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              Run a <strong className="text-white">CAT</strong> adaptive exam or{' '}
              <strong className="text-white">Case Study</strong> to build stamina and clinical judgment.
            </p>
          </div>
          <div className="glass-card p-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Step 3 · Sync Anywhere
            </span>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              Tap the <strong className="text-white">Cloud</strong> icon in the top right to keep your
              phone and laptop progress automatically synced.
            </p>
          </div>
        </div>
      </section>

      {/* Study Modes */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Navigation Tabs
            </p>
            <h2 className="mt-0.5 font-editorial text-2xl font-semibold text-white sm:text-3xl">
              Study Modes at a Glance
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {modes.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.id}
                className="glass-panel flex flex-col justify-between p-5 sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="font-editorial text-xl font-semibold text-white">
                        {m.title}
                      </h3>
                    </div>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      {m.badge}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">{m.desc}</p>

                  <ul className="mt-3.5 space-y-1.5 text-[13px] leading-relaxed text-slate-300">
                    {m.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-3 border-t border-white/15">
                  <button
                    type="button"
                    onClick={() => onNavigate(m.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 transition hover:text-white"
                  >
                    {m.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Built-in Tools & Power Features */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Built-In Clinical Toolkit
          </p>
          <h2 className="mt-0.5 font-editorial text-2xl font-semibold text-white sm:text-3xl">
            Tools, Sync &amp; Speed
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => {
            const Icon = t.icon;
            return (
              <div key={t.title} className="glass-panel flex flex-col justify-between p-5">
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3 font-editorial text-lg font-semibold text-white">
                    {t.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-300">{t.desc}</p>
                </div>

                {t.actionLabel && t.onAction && (
                  <button
                    type="button"
                    onClick={t.onAction}
                    className="mt-4 inline-flex w-fit items-center gap-1 text-xs font-semibold text-emerald-300 transition hover:text-white"
                  >
                    {t.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Keyboard Shortcuts & Quick Tips */}
      <section className="glass-panel p-5 sm:p-7">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-400">
            <Keyboard className="h-4 w-4" />
          </div>
          <h2 className="font-editorial text-xl font-semibold text-white sm:text-2xl">
            Keyboard Shortcuts &amp; Quick Tips
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {shortcuts.map((s) => (
            <div
              key={s.keys}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/40 px-4 py-2.5 dark:bg-white/[0.04]"
            >
              <span className="text-[13px] text-slate-200">{s.label}</span>
              <kbd className="shrink-0 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/15 pt-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Bookmark className="h-3.5 w-3.5 text-amber-400" />
            Flagged items sync across Focus &amp; Bank
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Strikethrough className="h-3.5 w-3.5 text-emerald-400" />
            Use strikethrough to narrow down tough SATA options
          </span>
        </div>
      </section>
    </div>
  );
}
