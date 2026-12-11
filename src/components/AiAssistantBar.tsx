import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Check,
  Copy,
  FileCheck2,
  Loader2,
  Reply,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Language } from '../data/i18n';

type AiTask = 'rewrite' | 'deep_scan' | 'reply_client';
type AiTone = 'professional' | 'friendly' | 'concise';

interface AiFinding {
  phrase: string;
  severity: 'high' | 'medium';
  reason: string;
  suggestion: string;
}

interface AiResult {
  rewrittenMessage: string;
  riskSummary: string;
  riskLevel: 'safe' | 'caution' | 'high_risk';
  findings: AiFinding[];
}

interface AiAssistantBarProps {
  language: Language;
  rawText: string;
  onApplyToDraft: (text: string) => void;
}

export function AiAssistantBar({
  language,
  rawText,
  onApplyToDraft,
}: AiAssistantBarProps) {
  const [tone, setTone] = useState<AiTone>('professional');
  const [activeTask, setActiveTask] = useState<AiTask | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiResult | null>(null);
  const [copiedAi, setCopiedAi] = useState(false);

  const runTask = async (task: AiTask) => {
    if (!rawText.trim() || loading) return;
    setActiveTask(task);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: rawText,
          task,
          tone,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`);
      }

      setResult(data as AiResult);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI service.';
      setError(msg);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAi = () => {
    if (!result?.rewrittenMessage) return;
    navigator.clipboard.writeText(result.rewrittenMessage).then(() => {
      setCopiedAi(true);
      setTimeout(() => setCopiedAi(false), 1500);
    });
  };

  const isBn = language === 'bn';

  const toneOptions: Array<{ id: AiTone; en: string; bn: string }> = [
    { id: 'professional', en: 'Professional', bn: 'প্রফেশনাল' },
    { id: 'friendly', en: 'Friendly', bn: 'বন্ধুত্বপূর্ণ' },
    { id: 'concise', en: 'Concise', bn: 'সংক্ষিপ্ত' },
  ];

  const riskBadge = (() => {
    if (!result) return null;
    if (result.riskLevel === 'high_risk') {
      return {
        label: isBn ? 'উচ্চ ঝুঁকি শনাক্ত হয়েছে' : 'High Policy Risk Found',
        classes: 'bg-red-50 text-red-900 border-red-200',
        icon: <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />,
      };
    }
    if (result.riskLevel === 'caution') {
      return {
        label: isBn ? 'সতর্কতা প্রয়োজন' : 'Caution Recommended',
        classes: 'bg-amber-50 text-amber-900 border-amber-200',
        icon: <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />,
      };
    }
    return {
      label: isBn ? 'নীতিমালা সম্মত' : 'Policy Compliant',
      classes: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />,
    };
  })();

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header & Controls */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/50">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {isBn
              ? 'AI নিরাপদ রিরাইট ও ডিপ স্ক্যান'
              : 'AI Safe Rewrite & Deep Policy Audit'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            {isBn
              ? 'বাংলা বা ঝুঁকিপূর্ণ ড্রাফটকে প্রফেশনাল ইংরেজিতে রূপান্তর করুন, লুকানো ঝুঁকি খুঁজুন অথবা ক্লায়েন্টের মেসেজের নিরাপদ উত্তর তৈরি করুন।'
              : 'Translate Bangla or rough drafts into compliant English, catch disguised policy risks, or draft safe replies to buyers.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label={isBn ? 'ভাষার ধরন' : 'Tone'}
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
          >
            {toneOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTone(item.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  tone === item.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isBn ? item.bn : item.en}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!rawText.trim() || loading}
              onClick={() => runTask('rewrite')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
            >
              {loading && activeTask === 'rewrite' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileCheck2 className="w-3.5 h-3.5" />
              )}
              <span>{isBn ? 'নিরাপদ ইংরেজি রিরাইট' : 'Safe Rewrite'}</span>
            </button>

            <button
              type="button"
              disabled={!rawText.trim() || loading}
              onClick={() => runTask('deep_scan')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
            >
              {loading && activeTask === 'deep_scan' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ScanSearch className="w-3.5 h-3.5 text-red-700" />
              )}
              <span>{isBn ? 'ডিপ রিস্ক স্ক্যান' : 'Deep Risk Scan'}</span>
            </button>

            <button
              type="button"
              disabled={!rawText.trim() || loading}
              onClick={() => runTask('reply_client')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
            >
              {loading && activeTask === 'reply_client' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Reply className="w-3.5 h-3.5 text-emerald-700" />
              )}
              <span>{isBn ? 'ক্লায়েন্টের উত্তর তৈরি' : 'Reply to Client'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-5 space-y-3">
          <div className="h-4 w-48 bg-slate-200 rounded animate-pulse" />
          <div className="h-16 w-full bg-slate-100 rounded-lg animate-pulse" />
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="px-4 sm:px-6 py-4 bg-red-50 text-red-900 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                {isBn ? 'AI বিশ্লেষণ ব্যর্থ হয়েছে' : 'AI Analysis Failed'}
              </p>
              <p className="mt-0.5 text-red-800">{error}</p>
            </div>
          </div>
          {activeTask && (
            <button
              type="button"
              onClick={() => runTask(activeTask)}
              className="px-3 py-1.5 text-xs font-medium text-red-900 bg-white border border-red-200 rounded-lg hover:bg-red-100 whitespace-nowrap shrink-0 transition-colors"
            >
              {isBn ? 'আবার চেষ্টা করুন' : 'Try Again'}
            </button>
          )}
        </div>
      )}

      {/* Result State */}
      {!loading && !error && result && (
        <div className="divide-y divide-slate-200">
          {/* Summary Bar */}
          {riskBadge && (
            <div
              className={`px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 text-xs ${riskBadge.classes}`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {riskBadge.icon}
                <span>{riskBadge.label}</span>
              </div>
              <p className="text-xs opacity-95">{result.riskSummary}</p>
            </div>
          )}

          {/* Rewritten Output */}
          <div className="p-4 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-700">
                {activeTask === 'reply_client'
                  ? isBn
                    ? 'প্রস্তাবিত নিরাপদ ক্লায়েন্ট রিপ্লাই'
                    : 'Suggested Safe Client Reply'
                  : isBn
                  ? 'AI দ্বারা নিরাপদকৃত মেসেজ'
                  : 'AI Compliant Message'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApplyToDraft(result.rewrittenMessage)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 transition-colors"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ড্রাফটে বসান' : 'Use in Raw Draft'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyAi}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap shrink-0 transition-colors"
                >
                  {copiedAi ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedAi
                      ? isBn
                        ? 'কপি হয়েছে!'
                        : 'Copied!'
                      : isBn
                      ? 'কপি করুন'
                      : 'Copy AI Result'}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-4 bg-emerald-50/40 border border-emerald-200/80 rounded-lg text-sm leading-relaxed text-slate-900 whitespace-pre-wrap">
              {result.rewrittenMessage}
            </div>
          </div>

          {/* Contextual Hidden Findings */}
          {result.findings.length > 0 && (
            <div className="divide-y divide-slate-200">
              <div className="px-4 sm:px-6 py-2.5 bg-slate-50 text-xs font-semibold text-slate-700">
                {isBn
                  ? `AI দ্বারা শনাক্তকৃত ঝুঁকি (${result.findings.length})`
                  : `AI Contextual Findings (${result.findings.length})`}
              </div>
              {result.findings.map((finding, idx) => (
                <div
                  key={`${finding.phrase}-${idx}`}
                  className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-semibold ${
                          finding.severity === 'high' ? 'text-red-700' : 'text-amber-700'
                        }`}
                      >
                        {finding.severity === 'high'
                          ? isBn
                            ? 'উচ্চ ঝুঁকি'
                            : 'High Risk'
                          : isBn
                          ? 'সতর্কতা'
                          : 'Caution'}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <code className="font-mono text-red-900 bg-red-100 border border-red-200 px-1.5 py-0.5 rounded">
                        {finding.phrase}
                      </code>
                      <span aria-hidden="true" className="text-slate-400">
                        →
                      </span>
                      <code className="font-mono text-emerald-900 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        {finding.suggestion}
                      </code>
                    </div>
                    <p className="text-slate-600">{finding.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
