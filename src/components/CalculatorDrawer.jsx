import React, { useState } from 'react';
import { X, Search, FlaskConical, Calculator, Droplets } from 'lucide-react';
import { REFERENCE_LABS } from '../data/nclexData';

export default function CalculatorDrawer({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('labs');
  const [search, setSearch] = useState('');

  // Dosage Calculator State
  const [desiredDose, setDesiredDose] = useState('');
  const [haveDose, setHaveDose] = useState('');
  const [vehicleQty, setVehicleQty] = useState('1');

  // IV Drip Rate Calculator State
  const [volumeMl, setVolumeMl] = useState('');
  const [timeMinutes, setTimeMinutes] = useState('');
  const [dropFactor, setDropFactor] = useState('15');

  if (!isOpen) return null;

  const filteredLabs = REFERENCE_LABS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.range.toLowerCase().includes(search.toLowerCase()) ||
        group.panel.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((group) => group.items.length > 0);

  const dosageResult =
    desiredDose && haveDose && Number(haveDose) > 0 && Number(vehicleQty) > 0
      ? ((Number(desiredDose) / Number(haveDose)) * Number(vehicleQty)).toFixed(2)
      : null;

  const gttPerMin =
    volumeMl && timeMinutes && Number(timeMinutes) > 0 && Number(dropFactor) > 0
      ? Math.round((Number(volumeMl) * Number(dropFactor)) / Number(timeMinutes))
      : null;

  const mlPerHr =
    volumeMl && timeMinutes && Number(timeMinutes) > 0
      ? ((Number(volumeMl) / Number(timeMinutes)) * 60).toFixed(1)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Clinical Reference & Calc</h2>
              <p className="text-xs text-slate-400">Adult NGN Lab Ranges &amp; Dosage Math</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 border-b border-slate-800 p-3">
          <button
            onClick={() => setActiveTab('labs')}
            className={`flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition ${
              activeTab === 'labs'
                ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            Lab Values
          </button>
          <button
            onClick={() => setActiveTab('calc')}
            className={`flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition ${
              activeTab === 'calc'
                ? 'bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/40'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Calculator className="h-4 w-4" />
            Dosage &amp; IV
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'labs' ? (
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Na+, INR, Troponin, Digoxin..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              {filteredLabs.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No matching lab values found.</p>
              ) : (
                filteredLabs.map((group) => (
                  <div
                    key={group.panel}
                    className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60"
                  >
                    <div className="border-b border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
                      {group.panel}
                    </div>
                    <div className="divide-y divide-slate-800/60">
                      {group.items.map((item) => (
                        <div key={item.name} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                          <span className="font-medium text-slate-200">{item.name}</span>
                          <span className="font-mono text-right text-cyan-300">{item.range}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Desired over Have */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-indigo-300">
                  <Calculator className="h-4 w-4" />
                  Desired / Have × Quantity
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">Desired (D)</label>
                    <input
                      type="number"
                      step="any"
                      value={desiredDose}
                      onChange={(e) => setDesiredDose(e.target.value)}
                      placeholder="500"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 font-mono text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">Have (H)</label>
                    <input
                      type="number"
                      step="any"
                      value={haveDose}
                      onChange={(e) => setHaveDose(e.target.value)}
                      placeholder="250"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 font-mono text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">Qty (mL/tab)</label>
                    <input
                      type="number"
                      step="any"
                      value={vehicleQty}
                      onChange={(e) => setVehicleQty(e.target.value)}
                      placeholder="1"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 font-mono text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-3 rounded-lg bg-slate-900 px-3 py-2.5 text-center">
                  <span className="text-xs text-slate-400">Administer: </span>
                  <span className="font-mono text-base font-bold text-cyan-300">
                    {dosageResult !== null ? `${dosageResult} mL / tabs` : '—'}
                  </span>
                </div>
              </div>

              {/* IV Drip Rate */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-cyan-300">
                  <Droplets className="h-4 w-4" />
                  IV Drip &amp; Pump Rate
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">Volume (mL)</label>
                    <input
                      type="number"
                      step="any"
                      value={volumeMl}
                      onChange={(e) => setVolumeMl(e.target.value)}
                      placeholder="1000"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 font-mono text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">Time (min)</label>
                    <input
                      type="number"
                      step="any"
                      value={timeMinutes}
                      onChange={(e) => setTimeMinutes(e.target.value)}
                      placeholder="480"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 font-mono text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">gtt/mL</label>
                    <select
                      value={dropFactor}
                      onChange={(e) => setDropFactor(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-2 font-mono text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                    >
                      <option value="10">10</option>
                      <option value="15">15</option>
                      <option value="20">20</option>
                      <option value="60">60 (Micro)</option>
                    </select>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-slate-900 px-3 py-2 text-center">
                    <div className="text-[11px] text-slate-400">Gravity Drip</div>
                    <div className="font-mono text-sm font-bold text-cyan-300">
                      {gttPerMin !== null ? `${gttPerMin} gtt/min` : '—'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900 px-3 py-2 text-center">
                    <div className="text-[11px] text-slate-400">IV Pump</div>
                    <div className="font-mono text-sm font-bold text-indigo-300">
                      {mlPerHr !== null ? `${mlPerHr} mL/hr` : '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
