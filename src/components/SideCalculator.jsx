import React, { useState, useEffect } from 'react';
import { Calculator, ChevronRight, Delete, Droplets, Pill, X } from 'lucide-react';

function compute(a, b, op) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (Number.isNaN(x) || Number.isNaN(y)) return '0';
  let res = 0;
  if (op === '+') res = x + y;
  else if (op === '−') res = x - y;
  else if (op === '×') res = x * y;
  else if (op === '÷') res = y === 0 ? NaN : x / y;
  if (!Number.isFinite(res)) return 'Error';
  return String(parseFloat(res.toFixed(6)));
}

export default function SideCalculator() {
  const [isOpen, setIsOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : false
  );
  const [tab, setTab] = useState('basic'); // 'basic' | 'clinical'

  // Standard 4-function NCLEX calculator state
  const [display, setDisplay] = useState('0');
  const [prevVal, setPrevVal] = useState(null);
  const [operator, setOperator] = useState(null);
  const [resetNext, setResetNext] = useState(false);

  // Quick clinical math state
  const [desired, setDesired] = useState('');
  const [have, setHave] = useState('');
  const [qty, setQty] = useState('1');
  const [volMl, setVolMl] = useState('');
  const [mins, setMins] = useState('');
  const [gttFactor, setGttFactor] = useState('15');

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 768) {
        setIsOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const inputDigit = (d) => {
    if (display === 'Error' || resetNext) {
      setDisplay(d === '.' ? '0.' : d);
      setResetNext(false);
      return;
    }
    if (d === '.' && display.includes('.')) return;
    if (display === '0' && d !== '.') setDisplay(d);
    else if (display.length < 12) setDisplay(display + d);
  };

  const handleOperator = (nextOp) => {
    if (display === 'Error') return;
    if (operator && !resetNext && prevVal !== null) {
      const out = compute(prevVal, display, operator);
      setDisplay(out);
      setPrevVal(out === 'Error' ? null : out);
    } else {
      setPrevVal(display);
    }
    setOperator(nextOp);
    setResetNext(true);
  };

  const handleEquals = () => {
    if (operator && prevVal !== null) {
      const out = compute(prevVal, display, operator);
      setDisplay(out);
      setPrevVal(null);
      setOperator(null);
      setResetNext(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPrevVal(null);
    setOperator(null);
    setResetNext(false);
  };

  const handleBackspace = () => {
    if (resetNext || display === 'Error') {
      setDisplay('0');
      setResetNext(false);
      return;
    }
    setDisplay(display.length > 1 ? display.slice(0, -1) : '0');
  };

  const handlePercent = () => {
    if (display === 'Error') return;
    setDisplay(String(parseFloat((parseFloat(display) / 100).toFixed(6))));
  };

  const handleToggleSign = () => {
    if (display === '0' || display === 'Error') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : `-${display}`);
  };

  const dosageAns =
    desired && have && Number(have) > 0 && Number(qty) > 0
      ? ((Number(desired) / Number(have)) * Number(qty)).toFixed(2)
      : null;

  const mlHrAns =
    volMl && mins && Number(mins) > 0
      ? ((Number(volMl) / Number(mins)) * 60).toFixed(1)
      : null;

  const gttMinAns =
    volMl && mins && Number(mins) > 0 && Number(gttFactor) > 0
      ? Math.round((Number(volMl) * Number(gttFactor)) / Number(mins))
      : null;

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open side calculator"
        title="Open Calculator"
        className="glass-dock fixed bottom-24 right-3 z-30 flex items-center gap-2 rounded-full px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition hover:scale-105 md:bottom-auto md:right-0 md:top-1/2 md:-translate-y-1/2 md:flex-col md:rounded-l-2xl md:rounded-r-none md:border-r-0 md:px-2.5 md:py-4"
      >
        <Calculator className="h-4 w-4" />
        <span className="md:text-[11px] md:[writing-mode:vertical-rl]">Calc</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Side Calculator"
      className="glass-panel fixed bottom-24 right-3 z-30 w-[276px] overflow-hidden shadow-2xl md:bottom-auto md:right-4 md:top-24"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/25 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Calculator className="h-3.5 w-3.5" />
          </div>
          <span className="font-editorial text-base font-semibold text-white">
            Calculator
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Minimize calculator"
          title="Minimize to side"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/20 hover:text-white"
        >
          <ChevronRight className="hidden h-4 w-4 md:block" />
          <X className="h-4 w-4 md:hidden" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-white/20 p-2.5">
        <button
          type="button"
          onClick={() => setTab('basic')}
          className={`rounded-full py-1.5 text-xs font-semibold transition ${
            tab === 'basic'
              ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/45'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Standard
        </button>
        <button
          type="button"
          onClick={() => setTab('clinical')}
          className={`rounded-full py-1.5 text-xs font-semibold transition ${
            tab === 'clinical'
              ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/45'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Dosage &amp; IV
        </button>
      </div>

      {tab === 'basic' ? (
        <div className="p-3.5">
          {/* Display */}
          <div className="mb-3 rounded-2xl border border-white/30 bg-white/50 px-3.5 py-2.5 text-right dark:bg-black/25">
            <div className="min-h-[16px] font-mono text-[11px] text-slate-400">
              {prevVal !== null && operator ? `${prevVal} ${operator}` : '\u00A0'}
            </div>
            <div className="truncate font-mono text-2xl font-semibold tabular-nums text-white">
              {display}
            </div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'C', action: handleClear, cls: 'text-rose-300 font-semibold' },
              { label: '±', action: handleToggleSign, cls: 'text-slate-300' },
              { label: '%', action: handlePercent, cls: 'text-slate-300' },
              { label: '÷', action: () => handleOperator('÷'), cls: 'bg-emerald-500/15 text-emerald-300 font-semibold' },

              { label: '7', action: () => inputDigit('7') },
              { label: '8', action: () => inputDigit('8') },
              { label: '9', action: () => inputDigit('9') },
              { label: '×', action: () => handleOperator('×'), cls: 'bg-emerald-500/15 text-emerald-300 font-semibold' },

              { label: '4', action: () => inputDigit('4') },
              { label: '5', action: () => inputDigit('5') },
              { label: '6', action: () => inputDigit('6') },
              { label: '−', action: () => handleOperator('−'), cls: 'bg-emerald-500/15 text-emerald-300 font-semibold' },

              { label: '1', action: () => inputDigit('1') },
              { label: '2', action: () => inputDigit('2') },
              { label: '3', action: () => inputDigit('3') },
              { label: '+', action: () => handleOperator('+'), cls: 'bg-emerald-500/15 text-emerald-300 font-semibold' },

              { label: '0', action: () => inputDigit('0') },
              { label: '.', action: () => inputDigit('.') },
              { label: 'back', action: handleBackspace, icon: Delete },
              { label: '=', action: handleEquals, cls: 'bg-emerald-500 font-bold shadow-md hover:bg-emerald-400' },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={btn.action}
                  aria-label={btn.label === 'back' ? 'Backspace' : btn.label}
                  className={`flex h-10 items-center justify-center rounded-xl border border-white/25 bg-white/40 text-sm font-medium text-white transition hover:border-emerald-400/45 active:scale-95 ${
                    btn.cls || ''
                  }`}
                >
                  {Icon ? <Icon className="h-4 w-4" /> : btn.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3 p-3.5 text-xs">
          {/* D / H x Q */}
          <div className="rounded-2xl border border-white/25 bg-white/40 p-3 dark:bg-white/[0.04]">
            <div className="mb-2 flex items-center gap-1.5 font-semibold text-emerald-300">
              <Pill className="h-3.5 w-3.5" />
              Desired / Have × Qty
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="number"
                step="any"
                value={desired}
                onChange={(e) => setDesired(e.target.value)}
                placeholder="D"
                className="w-full rounded-lg border border-white/30 bg-white/60 px-2 py-1.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none dark:bg-black/30"
              />
              <input
                type="number"
                step="any"
                value={have}
                onChange={(e) => setHave(e.target.value)}
                placeholder="H"
                className="w-full rounded-lg border border-white/30 bg-white/60 px-2 py-1.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none dark:bg-black/30"
              />
              <input
                type="number"
                step="any"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Q"
                className="w-full rounded-lg border border-white/30 bg-white/60 px-2 py-1.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none dark:bg-black/30"
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">Dose:</span>
              <span className="font-bold text-emerald-300">
                {dosageAns !== null ? `${dosageAns} mL/tabs` : '—'}
              </span>
            </div>
          </div>

          {/* IV Drip */}
          <div className="rounded-2xl border border-white/25 bg-white/40 p-3 dark:bg-white/[0.04]">
            <div className="mb-2 flex items-center gap-1.5 font-semibold text-cyan-300">
              <Droplets className="h-3.5 w-3.5" />
              IV Rate (mL/hr &amp; gtt/min)
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="number"
                step="any"
                value={volMl}
                onChange={(e) => setVolMl(e.target.value)}
                placeholder="mL"
                className="w-full rounded-lg border border-white/30 bg-white/60 px-2 py-1.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none dark:bg-black/30"
              />
              <input
                type="number"
                step="any"
                value={mins}
                onChange={(e) => setMins(e.target.value)}
                placeholder="min"
                className="w-full rounded-lg border border-white/30 bg-white/60 px-2 py-1.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none dark:bg-black/30"
              />
              <select
                value={gttFactor}
                onChange={(e) => setGttFactor(e.target.value)}
                className="w-full rounded-lg border border-white/30 bg-white/60 px-1.5 py-1.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none dark:bg-[#1e152b]"
              >
                <option value="10">10 gtt</option>
                <option value="15">15 gtt</option>
                <option value="20">20 gtt</option>
                <option value="60">60 gtt</option>
              </select>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[11px]">
              <div className="rounded-lg bg-white/50 px-2 py-1 text-center dark:bg-black/25">
                <span className="font-bold text-emerald-300">
                  {mlHrAns !== null ? `${mlHrAns} mL/hr` : '—'}
                </span>
              </div>
              <div className="rounded-lg bg-white/50 px-2 py-1 text-center dark:bg-black/25">
                <span className="font-bold text-cyan-300">
                  {gttMinAns !== null ? `${gttMinAns} gtt/m` : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
