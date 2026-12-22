import React, { useState, useRef } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  Download,
  RefreshCw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';

function generateFriendlyCode() {
  const words = ['rose', 'pearl', 'lily', 'sage', 'bloom', 'aura', 'silk', 'iris'];
  const w1 = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${w1}-rn-${num}`;
}

export default function SyncModal({
  isOpen,
  onClose,
  syncCode,
  syncStatus,
  syncError,
  lastSyncedAt,
  stats,
  onConnectCode,
  onDisconnect,
  onSyncNow,
  onExportBackup,
  onImportBackup,
}) {
  const [inputCode, setInputCode] = useState(syncCode || '');
  const [copied, setCopied] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const fileRef = useRef(null);

  if (!isOpen) return null;

  const handleConnect = (e) => {
    e.preventDefault();
    const cleaned = inputCode.trim();
    if (cleaned.length < 4) return;
    onConnectCode(cleaned);
  };

  const handleGenerate = () => {
    const code = generateFriendlyCode();
    setInputCode(code);
    onConnectCode(code);
  };

  const handleCopy = async () => {
    if (!syncCode) return;
    try {
      await navigator.clipboard.writeText(syncCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        onImportBackup(parsed);
        setImportMsg('Backup restored successfully.');
        setTimeout(() => setImportMsg(''), 3000);
      } catch {
        setImportMsg('Invalid backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formatTime = (ts) => {
    if (!ts) return 'Not synced yet';
    return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
      <div className="glass-panel w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/25 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Cloud className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-editorial text-xl font-semibold text-white">
                Phone &amp; Web Sync
              </h2>
              <p className="text-xs text-slate-400">
                Keep your progress identical across every device
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sync modal"
            className="rounded-full p-2 text-slate-400 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Current saved stats */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/25 bg-white/40 p-3 text-center dark:bg-white/[0.04]">
            <div>
              <div className="font-mono text-base font-bold text-emerald-300">
                {stats.answered}
              </div>
              <div className="text-[11px] text-slate-400">Answered</div>
            </div>
            <div>
              <div className="font-mono text-base font-bold text-amber-300">
                {stats.flagged}
              </div>
              <div className="text-[11px] text-slate-400">Saved</div>
            </div>
            <div>
              <div className="font-mono text-base font-bold text-cyan-300">
                #{stats.focusNum}
              </div>
              <div className="text-[11px] text-slate-400">Focus Pos</div>
            </div>
          </div>

          {/* Sync Code Form */}
          <form onSubmit={handleConnect} className="space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              Personal Sync Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="e.g. roza-rn-2026"
                minLength={4}
                className="flex-1 rounded-full border border-white/30 bg-white/60 px-4 py-2 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none dark:bg-black/30"
              />
              <button
                type="submit"
                disabled={inputCode.trim().length < 4 || syncStatus === 'syncing'}
                className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold shadow-md transition hover:bg-emerald-400 disabled:opacity-40"
              >
                {syncCode && syncCode === inputCode.trim() ? 'Update' : 'Connect'}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Enter the same Sync Code on your phone and computer. Your answers, saved flags,
              case studies, and exact Focus question number stay synced automatically.
            </p>
          </form>

          {/* Active Sync Status */}
          {syncCode ? (
            <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      syncStatus === 'error'
                        ? 'bg-amber-400'
                        : syncStatus === 'syncing'
                          ? 'animate-pulse bg-emerald-400'
                          : 'bg-emerald-400'
                    }`}
                  />
                  <span>Code: {syncCode}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/30 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:border-emerald-400/50"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-300">
                <span>
                  {syncStatus === 'syncing'
                    ? 'Syncing...'
                    : syncStatus === 'local-preview'
                      ? 'Saved locally (cloud sync activates on your live Netlify site)'
                      : syncError
                        ? syncError
                        : `Last synced: ${formatTime(lastSyncedAt)}`}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSyncNow}
                  disabled={syncStatus === 'syncing'}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500 py-1.5 text-xs font-semibold transition hover:bg-emerald-400 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  />
                  Sync Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDisconnect();
                    setInputCode('');
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/30 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:text-white"
                >
                  <CloudOff className="h-3.5 w-3.5" />
                  Unlink
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Generate a Sync Code for Me
            </button>
          )}

          {/* Offline Backup / Restore */}
          <div className="border-t border-white/20 pt-4">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Manual Backup File
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/40 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/45 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/40 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/45 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                Import JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {importMsg && (
              <p className="mt-2 text-center text-xs font-medium text-emerald-300">{importMsg}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
