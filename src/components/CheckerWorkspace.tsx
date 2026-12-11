import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Languages,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wand2,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../data/fiverrRules';
import { Language, UI_COPY } from '../data/i18n';
import { MessageTemplate } from '../data/templates';
import {
  AnalysisResult,
  DetectedMatch,
  FixMode,
  MaskSeparator,
  MatchAction,
} from '../utils/analyzer';
import { AiAssistantBar } from './AiAssistantBar';
import { BanglaTranslationModal } from './BanglaTranslationModal';

interface CheckerWorkspaceProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  rawText: string;
  onRawTextChange: (value: string) => void;
  mode: FixMode;
  onModeChange: (mode: FixMode) => void;
  separator: MaskSeparator;
  onSeparatorChange: (sep: MaskSeparator) => void;
  overrides: Record<string, MatchAction>;
  onOverrideChange: (matchId: string, action: MatchAction) => void;
  onApplyAllAction: (action: MatchAction) => void;
  onResetOverrides: () => void;
  analysis: AnalysisResult;
  templates: MessageTemplate[];
  activeTemplateId: string | null;
  onSelectTemplate: (template: MessageTemplate) => void;
  onLoadSample: () => void;
  onClear: () => void;
  onCopyOutput: () => void;
  copied: boolean;
}

export function CheckerWorkspace({
  language,
  onLanguageChange,
  rawText,
  onRawTextChange,
  mode,
  onModeChange,
  separator,
  onSeparatorChange,
  overrides,
  onOverrideChange,
  onApplyAllAction,
  onResetOverrides,
  analysis,
  templates,
  activeTemplateId,
  onSelectTemplate,
  onLoadSample,
  onClear,
  onCopyOutput,
  copied,
}: CheckerWorkspaceProps) {
  const t = UI_COPY[language];
  const [showHighlights, setShowHighlights] = useState(true);
  const [focusedMatchId, setFocusedMatchId] = useState<string | null>(null);
  const [banglaModalOpen, setBanglaModalOpen] = useState(false);

  const wordCount = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;
  const outputWordCount = analysis.plainOutput.trim()
    ? analysis.plainOutput.trim().split(/\s+/).length
    : 0;

  const hasOverrides = Object.keys(overrides).length > 0;

  const statusMeta = (() => {
    switch (analysis.overallStatus) {
      case 'high_risk':
        return {
          label: t.statusHighRisk,
          className: 'bg-red-50 text-red-900 border-red-200',
          icon: <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />,
        };
      case 'caution':
        return {
          label: t.statusCaution,
          className: 'bg-amber-50 text-amber-900 border-amber-200',
          icon: <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />,
        };
      case 'safe':
        return {
          label: t.statusSafe,
          className: 'bg-emerald-50 text-emerald-900 border-emerald-200',
          icon: <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />,
        };
      default:
        return {
          label: t.statusEmpty,
          className: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: <CheckCircle2 className="w-4 h-4 text-slate-500 shrink-0" />,
        };
    }
  })();

  const handleSegmentClick = (match: DetectedMatch) => {
    setFocusedMatchId(match.id);
    const el = document.getElementById(`issue-row-${match.id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro & Advisory */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            {t.heroTitle}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {t.heroSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Interface Language"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('bn')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                language === 'bn'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </section>

      {/* Main Checker Card */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Workspace Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-500">{t.modeLabel}</span>
            <div
              role="group"
              aria-label={t.modeLabel}
              className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
            >
              <button
                type="button"
                onClick={() => onModeChange('stealth')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  mode === 'stealth'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.modeStealth}
              </button>
              <button
                type="button"
                onClick={() => onModeChange('safe')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  mode === 'safe'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.modeSafe}
              </button>
              <button
                type="button"
                onClick={() => onModeChange('inspect')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  mode === 'inspect'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.modeInspect}
              </button>
            </div>

            {mode === 'stealth' && (
              <div className="flex items-center gap-2 pl-1">
                <span className="text-xs text-slate-500">{t.separatorLabel}</span>
                <div className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-md">
                  {(
                    [
                      { sep: '-', label: 'e-m-ail' },
                      { sep: '.', label: 'e.m.ail' },
                      { sep: ' ', label: 'e m ail' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.sep}
                      type="button"
                      onClick={() => onSeparatorChange(item.sep)}
                      className={`px-2 py-1 text-xs font-mono rounded whitespace-nowrap shrink-0 transition-colors ${
                        separator === item.sep
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t.loadSample}</span>
            </button>
            <button
              type="button"
              onClick={onClear}
              disabled={!rawText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.clearAll}</span>
            </button>
          </div>
        </div>

        {/* Quick Template Strip */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            {t.quickTemplatesLabel}
          </span>
          <div className="flex items-center gap-1.5">
            {templates.slice(0, 6).map((tpl) => {
              const isSelected = activeTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  {language === 'bn' ? tpl.titleBn : tpl.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Split Editor Panes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 items-stretch">
          {/* Left Pane: Raw Draft */}
          <div className="flex flex-col min-h-[340px]">
            <div className="px-4 sm:px-6 py-3 border-b border-slate-100 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-slate-700 tracking-tight">
                {t.rawPaneTitle}
              </span>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {rawText.length} {t.charsUnit} · {wordCount} {t.wordsUnit}
              </span>
            </div>

            <textarea
              value={rawText}
              onChange={(e) => onRawTextChange(e.target.value)}
              placeholder={t.rawPlaceholder}
              aria-label={t.rawPaneTitle}
              className="flex-1 w-full min-h-[290px] p-4 sm:p-6 text-sm sm:text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 bg-white resize-y focus:outline-none"
            />
          </div>

          {/* Right Pane: Checked Output */}
          <div className="flex flex-col min-h-[340px] bg-slate-50/40">
            <div className="px-4 sm:px-6 py-3 border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-700 tracking-tight">
                  {t.outputPaneTitle}
                </span>
                {analysis.matches.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowHighlights((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showHighlights ? t.viewClean : t.viewDiff}</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="hidden sm:inline text-xs font-mono text-slate-500 tabular-nums">
                  {analysis.plainOutput.length} {t.charsUnit} · {outputWordCount} {t.wordsUnit}
                </span>
                <button
                  type="button"
                  onClick={() => setBanglaModalOpen(true)}
                  disabled={!rawText.trim()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
                >
                  <Languages className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{language === 'bn' ? 'বাংলা অনুবাদ' : 'Bangla View'}</span>
                </button>
                <button
                  type="button"
                  onClick={onCopyOutput}
                  disabled={!analysis.plainOutput}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? t.ctaCopied : t.copyTemplate}</span>
                </button>
              </div>
            </div>

            <div className="flex-1 p-4 sm:p-6 text-sm sm:text-[15px] leading-relaxed text-slate-900 whitespace-pre-wrap break-words">
              {!rawText ? (
                <p className="text-slate-400">{t.outputEmpty}</p>
              ) : !showHighlights ? (
                <span>{analysis.plainOutput}</span>
              ) : (
                analysis.segments.map((seg, idx) => {
                  if (!seg.match) {
                    return <span key={idx}>{seg.text}</span>;
                  }
                  const m = seg.match;
                  const isKept = m.activeAction === 'keep';
                  const isHigh = m.severity === 'high';
                  const isFocused = focusedMatchId === m.id;

                  let spanClasses =
                    'inline rounded px-1.5 py-0.5 font-medium transition-colors cursor-pointer ';
                  if (isKept) {
                    spanClasses += isHigh
                      ? 'bg-red-100 text-red-900 border border-red-300 underline decoration-red-500 decoration-wavy underline-offset-2'
                      : 'bg-red-50 text-red-800 border border-red-200 underline decoration-red-400 underline-offset-2';
                  } else if (m.activeAction === 'stealth') {
                    spanClasses += isHigh
                      ? 'bg-red-100 text-red-900 border border-red-300 font-mono text-[13px]'
                      : 'bg-red-50 text-red-800 border border-red-200 font-mono text-[13px]';
                  } else {
                    spanClasses += 'bg-emerald-100 text-emerald-900 border border-emerald-200';
                  }

                  if (isFocused) {
                    spanClasses += ' ring-2 ring-slate-900 ring-offset-1';
                  }

                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSegmentClick(m)}
                      title={`${m.original} → ${m.replacement}`}
                      className={spanClasses}
                    >
                      {seg.text}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Red Danger Alert Strip when risky terms are detected */}
        {analysis.matches.length > 0 && (
          <div className="px-4 sm:px-6 py-2.5 bg-red-50/90 border-t border-red-200 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-red-900">
            <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />
            <span className="font-semibold text-red-800">
              {language === 'bn'
                ? 'বিপজ্জনক (Risky) শব্দ পাওয়া গেছে:'
                : 'Danger — Risky Words Detected:'}
            </span>
            <span className="font-mono text-red-800">
              {[...new Set(analysis.matches.map((m) => m.original))].join(', ')}
            </span>
          </div>
        )}

        {/* Status Bar */}
        <div
          className={`px-4 sm:px-6 py-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs font-medium ${statusMeta.className}`}
        >
          <div className="flex items-center gap-2">
            {statusMeta.icon}
            <span>{statusMeta.label}</span>
            {analysis.matches.length > 0 && (
              <span className="font-mono tabular-nums opacity-80">
                · {analysis.matches.length} {t.issuesUnit}
              </span>
            )}
          </div>
          <p className="text-xs font-normal opacity-90">
            <strong className="font-semibold">{t.noticeLabel}</strong> {t.noticeText}
          </p>
        </div>
      </section>

      {/* AI Safe Rewrite & Deep Policy Audit */}
      <AiAssistantBar
        language={language}
        rawText={rawText}
        onApplyToDraft={onRawTextChange}
      />

      {/* Compliance Breakdown & Instant Fix Panel */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{t.breakdownTitle}</h2>
          </div>

          {analysis.matches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onApplyAllAction('safe')}
                className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 whitespace-nowrap shrink-0 transition-colors"
              >
                {t.fixAllSafe}
              </button>
              <button
                type="button"
                onClick={() => onApplyAllAction('stealth')}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 transition-colors"
              >
                {t.fixAllStealth}
              </button>
              {hasOverrides && (
                <button
                  type="button"
                  onClick={onResetOverrides}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.resetOverrides}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {analysis.matches.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <ShieldCheck className="w-8 h-8 text-emerald-700 mx-auto mb-2.5" />
            <p className="text-sm font-semibold text-slate-900">{t.breakdownEmptyTitle}</p>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              {t.breakdownEmptyDesc}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {analysis.matches.map((match) => {
              const catInfo = CATEGORY_LABELS[match.category];
              const isFocused = focusedMatchId === match.id;
              return (
                <div
                  key={match.id}
                  id={`issue-row-${match.id}`}
                  className={`px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                    isFocused ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          match.severity === 'high' ? 'text-red-700' : 'text-amber-700'
                        }`}
                      >
                        {match.severity === 'high' ? t.severityHigh : t.severityMedium}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-600">
                        {language === 'bn' ? catInfo.bn : catInfo.en}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <code className="font-mono text-red-900 bg-red-100 border border-red-200 px-1.5 py-0.5 rounded">
                        {match.original}
                      </code>
                      <span aria-hidden="true" className="text-slate-400">
                        →
                      </span>
                      <code
                        className={`font-mono px-1.5 py-0.5 rounded border ${
                          match.activeAction === 'safe'
                            ? 'text-emerald-900 bg-emerald-50 border-emerald-200'
                            : 'text-red-900 bg-red-50 border-red-200'
                        }`}
                      >
                        {match.replacement}
                      </code>
                    </div>
                    <p className="text-xs text-slate-600">
                      {language === 'bn' ? match.reasonBn : match.reasonEn}
                    </p>
                  </div>

                  <div
                    role="group"
                    aria-label={`Fix options for ${match.original}`}
                    className="inline-flex items-center p-1 bg-slate-100 rounded-lg shrink-0 self-start md:self-center"
                  >
                    <button
                      type="button"
                      onClick={() => onOverrideChange(match.id, 'safe')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                        match.activeAction === 'safe'
                          ? 'bg-white text-emerald-800 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.actionSafe}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOverrideChange(match.id, 'stealth')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                        match.activeAction === 'stealth'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.actionStealth}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOverrideChange(match.id, 'keep')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                        match.activeAction === 'keep'
                          ? 'bg-white text-red-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.actionKeep}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <BanglaTranslationModal
        open={banglaModalOpen}
        onClose={() => setBanglaModalOpen(false)}
        language={language}
        rawText={rawText}
        checkedText={analysis.plainOutput}
      />
    </div>
  );
}
