import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Plus, Trash2, X } from 'lucide-react';
import { Language, UI_COPY } from '../data/i18n';
import { MessageTemplate, TemplateCategory } from '../data/templates';

export interface TemplateVariables {
  clientName: string;
  previewUrl: string;
  supportDays: string;
}

interface TemplatesViewProps {
  language: Language;
  templates: MessageTemplate[];
  variables: TemplateVariables;
  onVariablesChange: (next: TemplateVariables) => void;
  onUseTemplate: (template: MessageTemplate) => void;
  onAddCustomTemplate: (template: Omit<MessageTemplate, 'id' | 'isCustom'>) => void;
  onDeleteCustomTemplate: (id: string) => void;
  interpolateTemplate: (body: string) => string;
}

export function TemplatesView({
  language,
  templates,
  variables,
  onVariablesChange,
  onUseTemplate,
  onAddCustomTemplate,
  onDeleteCustomTemplate,
  interpolateTemplate,
}: TemplatesViewProps) {
  const t = UI_COPY[language];
  const [filter, setFilter] = useState<'all' | TemplateCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TemplateCategory>('onboarding');
  const [newSummary, setNewSummary] = useState('');
  const [newBody, setNewBody] = useState('');

  const filtered =
    filter === 'all' ? templates : templates.filter((item) => item.category === filter);

  const handleCopy = (tpl: MessageTemplate) => {
    const resolved = interpolateTemplate(tpl.body);
    navigator.clipboard.writeText(resolved).then(() => {
      setCopiedId(tpl.id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    onAddCustomTemplate({
      title: newTitle.trim(),
      titleBn: newTitle.trim(),
      category: newCategory,
      summaryEn: newSummary.trim() || 'Custom saved freelancer message template.',
      summaryBn: newSummary.trim() || 'আপনার নিজস্ব সংরক্ষিত মেসেজ টেমপ্লেট।',
      body: newBody.trim(),
    });
    setNewTitle('');
    setNewSummary('');
    setNewBody('');
    setShowCreateForm(false);
  };

  const categoryLabels: Record<'all' | TemplateCategory, { en: string; bn: string }> = {
    all: { en: 'All', bn: 'সবগুলো' },
    onboarding: { en: 'Onboarding', bn: 'কাজ শুরু' },
    updates: { en: 'Updates', bn: 'আপডেট' },
    delivery: { en: 'Delivery', bn: 'ডেলিভারি' },
    compliance: { en: 'Safe Replies', bn: 'নিরাপদ উত্তর' },
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.templatesHeading}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.templatesSubheading}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap shrink-0 transition-colors self-start sm:self-auto"
        >
          {showCreateForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showCreateForm ? (language === 'bn' ? 'বন্ধ করুন' : 'Close') : t.newTemplateBtn}</span>
        </button>
      </div>

      {/* Create Custom Template Drawer */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {language === 'bn' ? 'টেমপ্লেটের নাম' : 'Template Title'}
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Quick Discovery Reply"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as TemplateCategory)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
              >
                <option value="onboarding">Onboarding</option>
                <option value="updates">Updates</option>
                <option value="delivery">Delivery</option>
                <option value="compliance">Safe Replies</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {language === 'bn' ? 'সংক্ষিপ্ত বিবরণ' : 'Short Summary'}
            </label>
            <input
              type="text"
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="When to use this reply..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {language === 'bn'
                ? 'মেসেজের মূল অংশ (ভ্যারিয়েবল হিসেবে {{clientName}}, {{previewUrl}} ব্যবহার করতে পারেন)'
                : 'Message Body (supports {{clientName}}, {{previewUrl}}, {{supportDays}})'}
            </label>
            <textarea
              required
              rows={5}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Hello {{clientName}}, ..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap"
            >
              {language === 'bn' ? 'টেমপ্লেট সেভ করুন' : 'Save Template'}
            </button>
          </div>
        </form>
      )}

      {/* Live Variables Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="text-xs font-semibold text-slate-700 mb-3">{t.variablesTitle}</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.varClientName}</label>
            <input
              type="text"
              value={variables.clientName}
              onChange={(e) =>
                onVariablesChange({ ...variables, clientName: e.target.value })
              }
              placeholder="there"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.varPreviewUrl}</label>
            <input
              type="text"
              value={variables.previewUrl}
              onChange={(e) =>
                onVariablesChange({ ...variables, previewUrl: e.target.value })
              }
              placeholder="https://example.com/"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.varSupportDays}</label>
            <input
              type="text"
              value={variables.supportDays}
              onChange={(e) =>
                onVariablesChange({ ...variables, supportDays: e.target.value })
              }
              placeholder="30"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
            />
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit overflow-x-auto max-w-full">
        {(['all', 'onboarding', 'updates', 'delivery', 'compliance'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              filter === cat
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'bn' ? categoryLabels[cat].bn : categoryLabels[cat].en}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((tpl) => {
          const previewText = interpolateTemplate(tpl.body);
          const isCopied = copiedId === tpl.id;
          return (
            <article
              key={tpl.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      {language === 'bn' ? tpl.titleBn : tpl.title}
                    </h2>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      <span>
                        {language === 'bn'
                          ? categoryLabels[tpl.category].bn
                          : categoryLabels[tpl.category].en}
                      </span>
                      {tpl.isCustom && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">
                            {language === 'bn' ? 'কাস্টম' : 'Custom'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  {tpl.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomTemplate(tpl.id)}
                      aria-label={`Delete ${tpl.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-700 rounded-md hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600">
                  {language === 'bn' ? tpl.summaryBn : tpl.summaryEn}
                </p>

                <pre className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg text-xs leading-relaxed text-slate-700 font-sans whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {previewText}
                </pre>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleCopy(tpl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 transition-colors"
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
                  onClick={() => onUseTemplate(tpl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{t.useInChecker}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
