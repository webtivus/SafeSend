import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckerWorkspace } from './components/CheckerWorkspace';
import { ActiveTab, Header } from './components/Header';
import { HistoryEntry, HistoryView } from './components/HistoryView';
import { RulesView } from './components/RulesView';
import { TemplatesView, TemplateVariables } from './components/TemplatesView';
import {
  BUILTIN_RULES,
  FiverrRule,
  RuleCategory,
  RuleSeverity,
} from './data/fiverrRules';
import { Language } from './data/i18n';
import {
  BUILTIN_TEMPLATES,
  MessageTemplate,
  SAMPLE_RISKY_DRAFT,
} from './data/templates';
import {
  analyzeMessage,
  FixMode,
  MaskSeparator,
  MatchAction,
} from './utils/analyzer';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('checker');
  const [language, setLanguage] = useState<Language>(() =>
    loadStorage<Language>('safesend_lang', 'en')
  );
  const [mode, setMode] = useState<FixMode>(() =>
    loadStorage<FixMode>('safesend_mode_v2', 'stealth')
  );
  const [separator, setSeparator] = useState<MaskSeparator>(() =>
    loadStorage<MaskSeparator>('safesend_sep', '-')
  );

  const [rawText, setRawText] = useState<string>(SAMPLE_RISKY_DRAFT);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Record<string, MatchAction>>({});
  const [copied, setCopied] = useState(false);

  const [disabledRuleIds, setDisabledRuleIds] = useState<string[]>(() =>
    loadStorage<string[]>('safesend_disabled_rules', [])
  );
  const [customRules, setCustomRules] = useState<FiverrRule[]>(() =>
    loadStorage<FiverrRule[]>('safesend_custom_rules', [])
  );
  const [customTemplates, setCustomTemplates] = useState<MessageTemplate[]>(() =>
    loadStorage<MessageTemplate[]>('safesend_custom_templates', [])
  );
  const [variables, setVariables] = useState<TemplateVariables>(() =>
    loadStorage<TemplateVariables>('safesend_template_vars', {
      clientName: 'there',
      previewUrl: 'https://example.com/',
      supportDays: '30',
    })
  );
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    loadStorage<HistoryEntry[]>('safesend_history', [])
  );

  useEffect(() => {
    localStorage.setItem('safesend_lang', JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    localStorage.setItem('safesend_mode_v2', JSON.stringify(mode));
  }, [mode]);

  useEffect(() => {
    localStorage.setItem('safesend_sep', JSON.stringify(separator));
  }, [separator]);

  useEffect(() => {
    localStorage.setItem('safesend_disabled_rules', JSON.stringify(disabledRuleIds));
  }, [disabledRuleIds]);

  useEffect(() => {
    localStorage.setItem('safesend_custom_rules', JSON.stringify(customRules));
  }, [customRules]);

  useEffect(() => {
    localStorage.setItem('safesend_custom_templates', JSON.stringify(customTemplates));
  }, [customTemplates]);

  useEffect(() => {
    localStorage.setItem('safesend_template_vars', JSON.stringify(variables));
  }, [variables]);

  useEffect(() => {
    localStorage.setItem('safesend_history', JSON.stringify(history));
  }, [history]);

  const allRules = useMemo<FiverrRule[]>(() => {
    const merged = [...customRules, ...BUILTIN_RULES];
    return merged.map((r) => ({
      ...r,
      enabled: !disabledRuleIds.includes(r.id),
    }));
  }, [customRules, disabledRuleIds]);

  const allTemplates = useMemo<MessageTemplate[]>(() => {
    return [...customTemplates, ...BUILTIN_TEMPLATES];
  }, [customTemplates]);

  const interpolateTemplate = useCallback(
    (body: string) => {
      return body
        .replace(/\{\{clientName\}\}/g, variables.clientName.trim() || 'there')
        .replace(/\{\{previewUrl\}\}/g, variables.previewUrl.trim() || 'https://example.com/')
        .replace(/\{\{supportDays\}\}/g, variables.supportDays.trim() || '30');
    },
    [variables]
  );

  const analysis = useMemo(
    () => analyzeMessage(rawText, allRules, mode, separator, overrides),
    [rawText, allRules, mode, separator, overrides]
  );

  const handleRawTextChange = (next: string) => {
    setRawText(next);
    setActiveTemplateId(null);
    setOverrides({});
  };

  const handleSelectTemplate = (tpl: MessageTemplate) => {
    setRawText(interpolateTemplate(tpl.body));
    setActiveTemplateId(tpl.id);
    setOverrides({});
    setActiveTab('checker');
  };

  const handleCopyOutput = () => {
    if (!analysis.plainOutput) return;
    navigator.clipboard.writeText(analysis.plainOutput).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);

      setHistory((prev) => {
        const last = prev[0];
        if (last && last.outputText === analysis.plainOutput) return prev;
        const entry: HistoryEntry = {
          id: `${Date.now()}`,
          createdAt: new Date().toISOString(),
          rawText,
          outputText: analysis.plainOutput,
          issueCount: analysis.matches.length,
          mode,
        };
        return [entry, ...prev].slice(0, 25);
      });
    });
  };

  const handleOverrideChange = (matchId: string, action: MatchAction) => {
    setOverrides((prev) => ({ ...prev, [matchId]: action }));
  };

  const handleApplyAllAction = (action: MatchAction) => {
    const next: Record<string, MatchAction> = {};
    for (const m of analysis.matches) {
      next[m.id] = action;
    }
    setOverrides(next);
  };

  const handleToggleRule = (ruleId: string) => {
    setDisabledRuleIds((prev) =>
      prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId]
    );
  };

  const handleAddCustomRule = (input: {
    term: string;
    safeAlternative: string;
    stealth: string;
    severity: RuleSeverity;
    category: RuleCategory;
  }) => {
    const newRule: FiverrRule = {
      id: `custom-${Date.now()}`,
      term: input.term,
      category: input.category,
      severity: input.severity,
      stealth: input.stealth,
      safeAlternative: input.safeAlternative,
      reasonEn: 'Custom rule added by you for Fiverr message screening.',
      reasonBn: 'আপনার নিজস্ব যোগ করা কাস্টম সতর্কতা রুল।',
      isCustom: true,
      enabled: true,
    };
    setCustomRules((prev) => [newRule, ...prev]);
  };

  const handleDeleteCustomRule = (ruleId: string) => {
    setCustomRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  const handleAddCustomTemplate = (tpl: Omit<MessageTemplate, 'id' | 'isCustom'>) => {
    const item: MessageTemplate = {
      ...tpl,
      id: `custom-tpl-${Date.now()}`,
      isCustom: true,
    };
    setCustomTemplates((prev) => [item, ...prev]);
  };

  const handleDeleteCustomTemplate = (id: string) => {
    setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleLoadHistoryEntry = (entry: HistoryEntry) => {
    setRawText(entry.rawText);
    setMode(entry.mode);
    setOverrides({});
    setActiveTemplateId(null);
    setActiveTab('checker');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        onCopyOutput={handleCopyOutput}
        copied={copied}
        canCopy={Boolean(analysis.plainOutput)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'checker' && (
          <CheckerWorkspace
            language={language}
            onLanguageChange={setLanguage}
            rawText={rawText}
            onRawTextChange={handleRawTextChange}
            mode={mode}
            onModeChange={(nextMode) => {
              setMode(nextMode);
              setOverrides({});
            }}
            separator={separator}
            onSeparatorChange={setSeparator}
            overrides={overrides}
            onOverrideChange={handleOverrideChange}
            onApplyAllAction={handleApplyAllAction}
            onResetOverrides={() => setOverrides({})}
            analysis={analysis}
            templates={allTemplates}
            activeTemplateId={activeTemplateId}
            onSelectTemplate={handleSelectTemplate}
            onLoadSample={() => {
              setRawText(SAMPLE_RISKY_DRAFT);
              setActiveTemplateId(null);
              setOverrides({});
            }}
            onClear={() => {
              setRawText('');
              setActiveTemplateId(null);
              setOverrides({});
            }}
            onCopyOutput={handleCopyOutput}
            copied={copied}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesView
            language={language}
            templates={allTemplates}
            variables={variables}
            onVariablesChange={setVariables}
            onUseTemplate={handleSelectTemplate}
            onAddCustomTemplate={handleAddCustomTemplate}
            onDeleteCustomTemplate={handleDeleteCustomTemplate}
            interpolateTemplate={interpolateTemplate}
          />
        )}

        {activeTab === 'rules' && (
          <RulesView
            language={language}
            rules={allRules}
            onToggleRule={handleToggleRule}
            onAddCustomRule={handleAddCustomRule}
            onDeleteCustomRule={handleDeleteCustomRule}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            language={language}
            entries={history}
            onLoadEntry={handleLoadHistoryEntry}
            onDeleteEntry={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearHistory={() => setHistory([])}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            SafeSend ·{' '}
            {language === 'bn'
              ? 'ফ্রিল্যান্সারদের নিরাপদ যোগাযোগের সহায়ক টুল'
              : 'Local-first Fiverr compliance & message checker'}
          </span>
          <span>
            {language === 'bn'
              ? 'সব টেক্সট আপনার ব্রাউজারেই প্রসেস হয়'
              : 'All checks run locally in your browser'}
          </span>
        </div>
      </footer>
    </div>
  );
}
