import React, { useState, useMemo } from 'react';
import { BookMarked, Search, X } from 'lucide-react';
import {
  CLINICAL_REFERENCE_SECTIONS,
  CLINICAL_REFERENCE_TABS,
} from '../data/clinicalReferenceData';

export default function CalculatorDrawer({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('labs');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  const visibleSections = useMemo(() => {
    const sourceList = query
      ? Object.entries(CLINICAL_REFERENCE_SECTIONS).flatMap(([tabId, sections]) =>
          sections.map((sec) => ({
            ...sec,
            tabLabel: CLINICAL_REFERENCE_TABS.find((t) => t.id === tabId)?.label,
          }))
        )
      : CLINICAL_REFERENCE_SECTIONS[activeTab] || [];

    if (!query) return sourceList;

    return sourceList
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            item.value.toLowerCase().includes(query) ||
            section.title.toLowerCase().includes(query)
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, [activeTab, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="glass-panel flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Spacious Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/25 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold leading-tight text-white">
                Clinical Reference Hub
              </h2>
              <p className="text-xs text-slate-400">
                Labs · Antidotes · Vitals, ABG &amp; ECG · Isolation · OB/Peds · Formulas
              </p>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2.5 sm:max-w-sm">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search K+, antidote, VEAL CHOP, Parkland..."
                className="w-full rounded-full border border-white/30 bg-white/60 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none dark:bg-black/30"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close clinical reference"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/40 text-slate-300 transition hover:border-emerald-400/50 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/20 px-5 py-3 sm:px-7">
          {CLINICAL_REFERENCE_TABS.map((tab) => {
            const active = !query && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveTab(tab.id);
                }}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'border border-white/25 bg-white/40 text-slate-300 hover:border-emerald-400/45 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Full-Space Multi-Column Reference Grid */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {visibleSections.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="font-editorial text-xl font-semibold text-white">
                No matching reference items
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Try searching for a lab name, medication, antidote, ECG rhythm, or formula.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {visibleSections.map((section) => (
                <div
                  key={`${section.tabLabel || activeTab}-${section.title}`}
                  className="glass-card flex flex-col overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/25 bg-emerald-500/10 px-4 py-3">
                    <h3 className="font-editorial text-base font-semibold text-emerald-300">
                      {section.title}
                    </h3>
                    {section.tabLabel && (
                      <span className="rounded-full border border-white/25 bg-white/40 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                        {section.tabLabel}
                      </span>
                    )}
                  </div>
                  <div className="divide-y divide-white/15">
                    {section.items.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs leading-relaxed"
                      >
                        <span className="font-semibold text-slate-100">{item.name}</span>
                        <span className="max-w-[58%] text-right font-mono text-[11.5px] font-medium text-emerald-300">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
