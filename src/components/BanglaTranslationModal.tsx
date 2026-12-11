import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Languages, Loader2, ShieldAlert, X } from 'lucide-react';
import { Language } from '../data/i18n';

interface BanglaTranslationModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  rawText: string;
  checkedText: string;
}

type SourceTab = 'checked' | 'raw';

export function BanglaTranslationModal({
  open,
  onClose,
  language,
  rawText,
  checkedText,
}: BanglaTranslationModalProps) {
  const [sourceTab, setSourceTab] = useState<SourceTab>('checked');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [translatedText, setTranslatedText] = useState('');
  const [summaryNote, setSummaryNote] = useState('');
  const [copied, setCopied] = useState(false);
  const cacheRef = useRef<Record<string, { text: string; note: string }>>({});

  const activeSourceText = sourceTab === 'checked' ? checkedText : rawText;
  const isBn = language === 'bn';

  const fetchTranslation = useCallback(async (textToTranslate: string) => {
    const trimmed = textToTranslate.trim();
    if (!trimmed) {
      setTranslatedText('');
      setSummaryNote('');
      setError(null);
      return;
    }

    const cached = cacheRef.current[trimmed];
    if (cached) {
      setTranslatedText(cached.text);
      setSummaryNote(cached.note);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          task: 'translate_bn',
          language: 'bn',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Translation failed (${response.status})`);
      }

      const nextText = String(data?.rewrittenMessage ?? '').trim();
      const nextNote = String(data?.riskSummary ?? '').trim();
      cacheRef.current[trimmed] = { text: nextText, note: nextNote };
      setTranslatedText(nextText);
      setSummaryNote(nextNote);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to translate message.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    fetchTranslation(activeSourceText);
  }, [open, activeSourceText, fetchTranslation]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bangla-modal-title"
    >
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <Languages className="w-4 h-4 text-emerald-700 shrink-0" />
            <h2
              id="bangla-modal-title"
              className="text-base font-semibold text-slate-900 truncate"
            >
              {isBn ? 'মেসেজের বাংলা অনুবাদ' : 'Bangla Version of Message'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Source Switcher */}
        <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Message source"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setSourceTab('checked')}
              className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                sourceTab === 'checked'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'পরীক্ষিত আউটপুট' : 'Checked Output'}
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('raw')}
              className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                sourceTab === 'raw'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'মূল ড্রাফট' : 'Raw Draft'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!translatedText || loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>
              {copied
                ? isBn
                  ? 'কপি হয়েছে!'
                  : 'Copied!'
                : isBn
                ? 'বাংলা কপি করুন'
                : 'Copy Bangla'}
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-4">
          {!activeSourceText.trim() ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              {isBn
                ? 'অনুবাদ দেখার জন্য আগে মেসেজ লিখুন।'
                : 'Enter a message first to view its Bangla version.'}
            </p>
          ) : loading ? (
            <div className="space-y-3 py-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />
                <span>{isBn ? 'বাংলায় অনুবাদ করা হচ্ছে...' : 'Translating to Bangla...'}</span>
              </div>
              <div className="h-4 w-3/4 bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-5/6 bg-slate-100 rounded animate-pulse" />
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => fetchTranslation(activeSourceText)}
                className="px-3 py-1.5 font-medium bg-white border border-red-200 rounded-md hover:bg-red-100 whitespace-nowrap"
              >
                {isBn ? 'আবার চেষ্টা করুন' : 'Try Again'}
              </button>
            </div>
          ) : (
            <>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm leading-relaxed text-slate-900 whitespace-pre-wrap">
                {translatedText}
              </div>
              {summaryNote && (
                <p className="text-xs text-slate-600">{summaryNote}</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
