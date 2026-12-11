import { useState } from 'react';
import { ArrowUpRight, Check, Copy, History, Trash2 } from 'lucide-react';
import { Language, UI_COPY } from '../data/i18n';
import { FixMode } from '../utils/analyzer';

export interface HistoryEntry {
  id: string;
  createdAt: string;
  rawText: string;
  outputText: string;
  issueCount: number;
  mode: FixMode;
}

interface HistoryViewProps {
  language: Language;
  entries: HistoryEntry[];
  onLoadEntry: (entry: HistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
}

export function HistoryView({
  language,
  entries,
  onLoadEntry,
  onDeleteEntry,
  onClearHistory,
}: HistoryViewProps) {
  const t = UI_COPY[language];
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (entry: HistoryEntry) => {
    navigator.clipboard.writeText(entry.outputText).then(() => {
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.historyHeading}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.historySubheading}</p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.clearHistoryBtn}</span>
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <History className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-600 max-w-md mx-auto">{t.historyEmpty}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => {
            const formattedDate = new Date(entry.createdAt).toLocaleString(
              language === 'bn' ? 'bn-BD' : 'en-US',
              {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }
            );
            const isCopied = copiedId === entry.id;

            return (
              <article
                key={entry.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">{formattedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {entry.issueCount} {t.issuesUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {entry.mode === 'safe'
                        ? t.modeSafe
                        : entry.mode === 'stealth'
                        ? t.modeStealth
                        : t.modeInspect}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(entry)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{isCopied ? t.ctaCopied : t.copyTemplate}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onLoadEntry(entry)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap"
                    >
                      <span>{t.restoreToChecker}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label="Delete history item"
                      className="p-1.5 text-slate-400 hover:text-red-700 rounded-md hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-lg">
                    <div className="font-semibold text-slate-500 mb-1">
                      {t.rawPaneTitle}
                    </div>
                    <p className="text-slate-700 whitespace-pre-wrap line-clamp-4">
                      {entry.rawText}
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-50/40 border border-emerald-200/70 rounded-lg">
                    <div className="font-semibold text-emerald-800 mb-1">
                      {t.outputPaneTitle}
                    </div>
                    <p className="text-slate-900 whitespace-pre-wrap line-clamp-4">
                      {entry.outputText}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
