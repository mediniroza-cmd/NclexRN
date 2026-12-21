import React, { useState } from 'react';
import { X, PlusCircle, Check } from 'lucide-react';
import { NCLEX_CATEGORIES } from '../data/nclexData';

export default function CustomQuestionModal({ isOpen, onClose, onAddQuestion }) {
  const [category, setCategory] = useState(NCLEX_CATEGORIES[0].id);
  const [type, setType] = useState('single');
  const [difficulty, setDifficulty] = useState('Medium');
  const [stem, setStem] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correct, setCorrect] = useState([0]);
  const [rationale, setRationale] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleOptionChange = (idx, value) => {
    const next = [...options];
    next[idx] = value;
    setOptions(next);
  };

  const toggleCorrect = (idx) => {
    if (type === 'single') {
      setCorrect([idx]);
    } else {
      setCorrect((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedOptions = options.map((o) => o.trim()).filter(Boolean);
    if (!stem.trim()) {
      setError('Please enter a clinical question stem.');
      return;
    }
    if (trimmedOptions.length < 2) {
      setError('Please provide at least two answer options.');
      return;
    }
    const validCorrect = correct.filter((idx) => options[idx]?.trim());
    if (validCorrect.length === 0) {
      setError('Select at least one correct answer.');
      return;
    }

    onAddQuestion({
      id: `custom-${Date.now()}`,
      category,
      type,
      difficulty,
      cjmmStep: 'Custom Item',
      stem: stem.trim(),
      options: options.map((o) => o.trim()).filter(Boolean),
      correct: validCorrect,
      rationale: rationale.trim() || 'Custom question added to your personal NCLEX-RN bank.',
      strategy: 'Review key clinical cues and apply ABCs / Maslow prioritization.',
    });

    setStem('');
    setOptions(['', '', '', '']);
    setCorrect([0]);
    setRationale('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-slate-100">Add Custom NCLEX Question</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {NCLEX_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Question Type</label>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setCorrect([0]);
                }}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                <option value="single">Single Choice</option>
                <option value="sata">Select All That Apply (SATA)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Question Stem</label>
            <textarea
              rows={3}
              value={stem}
              onChange={(e) => setStem(e.target.value)}
              placeholder="A nurse is caring for a client admitted with..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400">
              Answer Choices (click letter badge to mark correct)
            </label>
            {options.map((opt, idx) => {
              const isMarked = correct.includes(idx);
              return (
                <div key={idx} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCorrect(idx)}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold transition ${
                      isMarked
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {isMarked ? <Check className="h-4 w-4" /> : String.fromCharCode(65 + idx)}
                  </button>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Clinical Rationale</label>
            <textarea
              rows={2}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Explain why the correct answer is priority..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              Save Question
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
