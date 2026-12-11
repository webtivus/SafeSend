import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import {
  CATEGORY_LABELS,
  FiverrRule,
  RuleCategory,
  RuleSeverity,
} from '../data/fiverrRules';
import { Language, UI_COPY } from '../data/i18n';

interface RulesViewProps {
  language: Language;
  rules: FiverrRule[];
  onToggleRule: (ruleId: string) => void;
  onAddCustomRule: (rule: {
    term: string;
    safeAlternative: string;
    stealth: string;
    severity: RuleSeverity;
    category: RuleCategory;
  }) => void;
  onDeleteCustomRule: (ruleId: string) => void;
}

export function RulesView({
  language,
  rules,
  onToggleRule,
  onAddCustomRule,
  onDeleteCustomRule,
}: RulesViewProps) {
  const t = UI_COPY[language];
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | RuleCategory>('all');

  const [newTerm, setNewTerm] = useState('');
  const [newSafeAlt, setNewSafeAlt] = useState('');
  const [newStealth, setNewStealth] = useState('');
  const [newSeverity, setNewSeverity] = useState<RuleSeverity>('high');

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rules.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        r.term.toLowerCase().includes(q) ||
        r.safeAlternative.toLowerCase().includes(q) ||
        r.stealth.toLowerCase().includes(q) ||
        CATEGORY_LABELS[r.category].en.toLowerCase().includes(q)
      );
    });
  }, [rules, search, categoryFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTerm.trim();
    if (!cleaned) return;
    const defaultStealth =
      cleaned.length > 3
        ? `${cleaned.slice(0, Math.ceil(cleaned.length / 2))}-${cleaned.slice(
            Math.ceil(cleaned.length / 2)
          )}`
        : cleaned;
    onAddCustomRule({
      term: cleaned,
      safeAlternative: newSafeAlt.trim() || 'Fiverr chat',
      stealth: newStealth.trim() || defaultStealth,
      severity: newSeverity,
      category: 'contact',
    });
    setNewTerm('');
    setNewSafeAlt('');
    setNewStealth('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.rulesHeading}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t.rulesSubheading}</p>
      </div>

      {/* Add Custom Rule */}
      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-slate-900">{t.addCustomRuleTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs text-slate-600 mb-1">{t.termLabel}</label>
            <input
              type="text"
              required
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
              placeholder="e.g. calendly"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">{t.safeAltLabel}</label>
            <input
              type="text"
              value={newSafeAlt}
              onChange={(e) => setNewSafeAlt(e.target.value)}
              placeholder="e.g. Fiverr schedule"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">{t.stealthLabel}</label>
            <input
              type="text"
              value={newStealth}
              onChange={(e) => setNewStealth(e.target.value)}
              placeholder="e.g. cal-endly"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">
              {language === 'bn' ? 'ঝুঁকির মাত্রা' : 'Severity'}
            </label>
            <select
              value={newSeverity}
              onChange={(e) => setNewSeverity(e.target.value as RuleSeverity)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
            >
              <option value="high">{t.severityHigh}</option>
              <option value="medium">{t.severityMedium}</option>
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addRuleBtn}</span>
          </button>
        </div>
      </form>

      {/* Search & Category Filter */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchRulesPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | RuleCategory)}
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-emerald-700"
            >
              <option value="all">
                {language === 'bn' ? 'সব ক্যাটাগরি' : 'All Categories'} ({rules.length})
              </option>
              {(Object.keys(CATEGORY_LABELS) as RuleCategory[])
                .filter((c) => c !== 'patterns')
                .map((cat) => (
                  <option key={cat} value={cat}>
                    {language === 'bn' ? CATEGORY_LABELS[cat].bn : CATEGORY_LABELS[cat].en}
                  </option>
                ))}
            </select>
            <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
              {filteredRules.length} {language === 'bn' ? 'টি রুল' : 'rules'}
            </span>
          </div>
        </div>

        {/* High-Density Rules Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">{language === 'bn' ? 'শব্দ' : 'Trigger Term'}</th>
                <th className="py-2.5 px-4">{language === 'bn' ? 'ক্যাটাগরি' : 'Category'}</th>
                <th className="py-2.5 px-4">{language === 'bn' ? 'নিরাপদ বিকল্প' : 'Safe Rewrite'}</th>
                <th className="py-2.5 px-4">{language === 'bn' ? 'স্টেলথ মাস্ক' : 'Stealth Mask'}</th>
                <th className="py-2.5 px-4 text-right">{language === 'bn' ? 'সক্রিয়' : 'Active'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredRules.map((rule) => {
                const enabled = rule.enabled !== false;
                return (
                  <tr key={rule.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 font-mono font-medium text-slate-900">
                      <span className={!enabled ? 'line-through text-slate-400' : ''}>
                        {rule.term}
                      </span>
                      {rule.isCustom && (
                        <span className="ml-2 text-[11px] font-sans font-medium text-emerald-700">
                          Custom
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      <span>
                        {language === 'bn'
                          ? CATEGORY_LABELS[rule.category].bn
                          : CATEGORY_LABELS[rule.category].en}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">
                        ·
                      </span>
                      <span
                        className={
                          rule.severity === 'high' ? 'text-red-700 font-medium' : 'text-amber-700'
                        }
                      >
                        {rule.severity === 'high' ? t.severityHigh : t.severityMedium}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-emerald-800">
                      {rule.safeAlternative}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-600">{rule.stealth}</td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {rule.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomRule(rule.id)}
                            aria-label={`Remove ${rule.term}`}
                            className="p-1 text-slate-400 hover:text-red-700 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          onClick={() => onToggleRule(rule.id)}
                          className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
                            enabled ? 'bg-emerald-700' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                              enabled ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
