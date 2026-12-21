import React, { useState } from 'react';
import { X, Search, FlaskConical, Calculator, Droplets } from 'lucide-react';
import { REFERENCE_LABS } from '../data/nclexData';

export default function CalculatorDrawer({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('labs');
  const [search, setSearch] = useState('');

  const [desiredDose, setDesiredDose] = useState('');
  const [haveDose, setHaveDose] = useState('');
  const [vehicleQty, setVehicleQty] = useState('1');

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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-md">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/[0.1] bg-[#0e1420]/90 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Clinical Reference &amp; Calc</h2>
              <p className="text-xs text-slate-400">Adult NGN Lab Ranges &amp; Dosage Math</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 border-b border-white/[0.08] p-3">
          <button
            onClick={() => setActiveTab('labs')}
            className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold transition ${
              activeTab === 'labs'
                ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Lab Values
          </button>
          <button
            onClick={() => setActiveTab('calc')}
            className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold transition ${
              activeTab === 'calc'
                ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            Dosage &amp; IV
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'labs' ? (
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Na+, INR, Troponin, Digoxin..."
                  className="w-full rounded-full border border-white/[0.1] bg-black/30 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              {filteredLabs.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No matching lab values found.</p>
              ) : (
                filteredLabs.map((group) => (
                  <div
                    key={group.panel}
                    className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]"
                  >
                    <div className="border-b border-white/[0.08] bg-white/[0.03] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      {group.panel}
                    </div>
                    <div className="divide-y divide-white/[0.06]">
                      {group.items.map((item) => (
                        <div key={item.name} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                          <span className="font-medium text-slate-200">{item.name}</span>
                          <span className="font-mono text-right text-emerald-300">{item.range}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-300">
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
                      className="w-full rounded-xl border border-white/[0.1] bg-black/30 px-2.5 py-2 font-mono text-sm text-white focus:border-emerald-400 focus:outline-none"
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
                      className="w-full rounded-xl border border-white/[0.1] bg-black/30 px-2.5 py-2 font-mono text-sm text-white focus:border-emerald-400 focus:outline-none"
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
                      className="w-full rounded-xl border border-white/[0.1] bg-black/30 px-2.5 py-2 font-mono text-sm text-white focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-3 rounded-xl bg-black/35 px-3 py-2.5 text-center">
                  <span className="text-xs text-slate-400">Administer: </span>
                  <span className="font-mono text-base font-bold text-emerald-300">
                    {dosageResult !== null ? `${dosageResult} mL / tabs` : '—'}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-sky-300">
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
                      className="w-full rounded-xl border border-white/[0.1] bg-black/30 px-2.5 py-2 font-mono text-sm text-white focus:border-sky-400 focus:outline-none"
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
                      className="w-full rounded-xl border border-white/[0.1] bg-black/30 px-2.5 py-2 font-mono text-sm text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">gtt/mL</label>
                    <select
                      value={dropFactor}
                      onChange={(e) => setDropFactor(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#121824] px-2 py-2 font-mono text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="10">10</option>
                      <option value="15">15</option>
                      <option value="20">20</option>
                      <option value="60">60 (Micro)</option>
                    </select>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-black/35 px-3 py-2 text-center">
                    <div className="text-[11px] text-slate-400">Gravity Drip</div>
                    <div className="font-mono text-sm font-bold text-emerald-300">
                      {gttPerMin !== null ? `${gttPerMin} gtt/min` : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/35 px-3 py-2 text-center">
                    <div className="text-[11px] text-slate-400">IV Pump</div>
                    <div className="font-mono text-sm font-bold text-sky-300">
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
