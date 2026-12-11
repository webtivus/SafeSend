export type Language = 'en' | 'bn';

export const UI_COPY: Record<
  Language,
  {
    brand: string;
    navChecker: string;
    navTemplates: string;
    navRules: string;
    navHistory: string;
    ctaCopy: string;
    ctaCopied: string;
    heroTitle: string;
    heroSubtitle: string;
    noticeLabel: string;
    noticeText: string;
    modeLabel: string;
    modeSafe: string;
    modeStealth: string;
    modeInspect: string;
    separatorLabel: string;
    loadSample: string;
    clearAll: string;
    rawPaneTitle: string;
    rawPlaceholder: string;
    outputPaneTitle: string;
    outputEmpty: string;
    charsUnit: string;
    wordsUnit: string;
    issuesUnit: string;
    statusSafe: string;
    statusCaution: string;
    statusHighRisk: string;
    statusEmpty: string;
    quickTemplatesLabel: string;
    breakdownTitle: string;
    breakdownEmptyTitle: string;
    breakdownEmptyDesc: string;
    fixAllSafe: string;
    fixAllStealth: string;
    resetOverrides: string;
    actionSafe: string;
    actionStealth: string;
    actionKeep: string;
    severityHigh: string;
    severityMedium: string;
    viewDiff: string;
    viewClean: string;
    templatesHeading: string;
    templatesSubheading: string;
    variablesTitle: string;
    varClientName: string;
    varPreviewUrl: string;
    varSupportDays: string;
    useInChecker: string;
    copyTemplate: string;
    newTemplateBtn: string;
    rulesHeading: string;
    rulesSubheading: string;
    searchRulesPlaceholder: string;
    addCustomRuleTitle: string;
    termLabel: string;
    safeAltLabel: string;
    stealthLabel: string;
    addRuleBtn: string;
    historyHeading: string;
    historySubheading: string;
    historyEmpty: string;
    clearHistoryBtn: string;
    restoreToChecker: string;
  }
> = {
  en: {
    brand: 'SafeSend',
    navChecker: 'Checker',
    navTemplates: 'Templates',
    navRules: 'Rules',
    navHistory: 'History',
    ctaCopy: 'Copy Safe Message',
    ctaCopied: 'Copied!',
    heroTitle: 'Fiverr Safe Message Checker',
    heroSubtitle:
      'Catch off-platform contact, payment triggers, and policy risks before hitting send — with natural Fiverr-compliant rewrites or classic stealth formatting.',
    noticeLabel: 'Advisory:',
    noticeText:
      'Automated scanners check context as well as keywords. Always give your final message a quick human read before sending on Fiverr.',
    modeLabel: 'Fix Mode',
    modeSafe: 'Smart Safe Rewrite',
    modeStealth: 'Stealth Masking',
    modeInspect: 'Inspect Only',
    separatorLabel: 'Mask Style',
    loadSample: 'Try Risky Sample',
    clearAll: 'Clear',
    rawPaneTitle: 'Raw Draft',
    rawPlaceholder:
      'Paste or type your Fiverr message here (e.g. "Contact me on WhatsApp or pay via PayPal")...',
    outputPaneTitle: 'Checked Output',
    outputEmpty: 'Your checked message and live risk highlights will appear here as you type.',
    charsUnit: 'chars',
    wordsUnit: 'words',
    issuesUnit: 'flagged',
    statusSafe: 'Status: Safe to Send',
    statusCaution: 'Status: Caution — Review Triggers',
    statusHighRisk: 'Status: High Risk — Policy Violations Detected',
    statusEmpty: 'Status: Ready to Scan',
    quickTemplatesLabel: 'Quick Templates:',
    breakdownTitle: 'Detected Risks & Instant Fixes',
    breakdownEmptyTitle: 'No risky terms or personal info detected',
    breakdownEmptyDesc:
      'Your draft contains no flagged keywords, email addresses, phone numbers, or external chat links.',
    fixAllSafe: 'Apply All Safe Rewrites',
    fixAllStealth: 'Mask All Terms',
    resetOverrides: 'Reset Overrides',
    actionSafe: 'Use Safe Phrase',
    actionStealth: 'Stealth Mask',
    actionKeep: 'Keep Original',
    severityHigh: 'High Risk',
    severityMedium: 'Caution',
    viewDiff: 'Show Highlights',
    viewClean: 'Clean Preview',
    templatesHeading: 'Freelancer Message Templates',
    templatesSubheading:
      'Policy-clean Fiverr templates with live placeholders for client name, preview URL, and support window.',
    variablesTitle: 'Template Variables',
    varClientName: 'Client Name',
    varPreviewUrl: 'Preview URL',
    varSupportDays: 'Support Days',
    useInChecker: 'Open in Checker',
    copyTemplate: 'Copy',
    newTemplateBtn: 'Save Custom Template',
    rulesHeading: 'Compliance Rules Dictionary',
    rulesSubheading:
      'Browse all built-in Fiverr trigger patterns and keywords, toggle rules, or add your own custom terms.',
    searchRulesPlaceholder: 'Search keywords, replacements, or categories...',
    addCustomRuleTitle: 'Add Custom Rule',
    termLabel: 'Trigger Word or Phrase',
    safeAltLabel: 'Safe Replacement',
    stealthLabel: 'Stealth Mask',
    addRuleBtn: 'Add Rule',
    historyHeading: 'Recent Checked Messages',
    historySubheading: 'Locally saved snapshots of messages you copied or tested.',
    historyEmpty: 'No saved messages yet. Copy a checked message in the Checker to save it here.',
    clearHistoryBtn: 'Clear History',
    restoreToChecker: 'Load in Checker',
  },
  bn: {
    brand: 'SafeSend',
    navChecker: 'মেসেজ চেকার',
    navTemplates: 'টেমপ্লেট',
    navRules: 'শব্দের তালিকা',
    navHistory: 'হিস্ট্রি',
    ctaCopy: 'নিরাপদ মেসেজ কপি করুন',
    ctaCopied: 'কপি হয়েছে!',
    heroTitle: 'ফাইভার নিরাপদ মেসেজ চেকার',
    heroSubtitle:
      'মেসেজ পাঠানোর আগেই ইমেইল, ফোন নম্বর, পেমেন্ট বা নীতিমালা ভঙ্গের ঝুঁকিপূর্ণ শব্দ শনাক্ত করুন এবং নিরাপদ বিকল্প বা স্টেলথ মাস্কিং ব্যবহার করুন।',
    noticeLabel: 'দ্রষ্টব্য:',
    noticeText:
      'অনাকাঙ্খিত সমস্যা এড়াতে পাঠানোর আগে চূড়ান্ত মেসেজটি নিজে একবার পড়ে নিন। এটি একটি সহায়ক টুল মাত্র।',
    modeLabel: 'মোড',
    modeSafe: 'স্মার্ট নিরাপদ বিকল্প',
    modeStealth: 'স্টেলথ মাস্ক (str-ipe)',
    modeInspect: 'শুধু হাইলাইট',
    separatorLabel: 'মাস্ক ধরন',
    loadSample: 'উদাহরণ দেখুন',
    clearAll: 'মুছুন',
    rawPaneTitle: 'মূল মেসেজ (Raw Draft)',
    rawPlaceholder:
      'আপনার মেসেজ এখানে লিখুন বা পেস্ট করুন (যেমন: Pay via Stripe, WhatsApp বা email)...',
    outputPaneTitle: 'পরীক্ষিত আউটপুট (Safe Output)',
    outputEmpty: 'আপনি মেসেজ লিখলে এখানে নিরাপদ সংস্করণ ও ঝুঁকিপূর্ণ শব্দের হাইলাইট দেখা যাবে।',
    charsUnit: 'অক্ষর',
    wordsUnit: 'শব্দ',
    issuesUnit: 'টি ঝুঁকি',
    statusSafe: 'অবস্থা: নিরাপদ (Safe to Send)',
    statusCaution: 'অবস্থা: সতর্কতা — কিছু শব্দ যাচাই করুন',
    statusHighRisk: 'অবস্থা: উচ্চ ঝুঁকি — নীতিমালা বিরোধী শব্দ পাওয়া গেছে',
    statusEmpty: 'অবস্থা: চেক করার জন্য প্রস্তুত',
    quickTemplatesLabel: 'কুইক টেমপ্লেট:',
    breakdownTitle: 'শনাক্তকৃত ঝুঁকি ও তাৎক্ষণিক সমাধান',
    breakdownEmptyTitle: 'কোনো ঝুঁকিপূর্ণ শব্দ বা ব্যক্তিগত তথ্য পাওয়া যায়নি',
    breakdownEmptyDesc:
      'আপনার মেসেজে কোনো নিষিদ্ধ শব্দ, ইমেইল, ফোন নম্বর বা বাইরের চ্যাট লিংক নেই।',
    fixAllSafe: 'সব নিরাপদ বিকল্প বসান',
    fixAllStealth: 'সব স্টেলথ মাস্ক করুন',
    resetOverrides: 'রিসেট করুন',
    actionSafe: 'নিরাপদ বিকল্প',
    actionStealth: 'মাস্ক করুন',
    actionKeep: 'মূল শব্দ রাখুন',
    severityHigh: 'উচ্চ ঝুঁকি',
    severityMedium: 'সতর্কতা',
    viewDiff: 'হাইলাইট দেখুন',
    viewClean: 'ক্লিন ভিউ',
    templatesHeading: 'ফ্রিল্যান্সার মেসেজ টেমপ্লেট',
    templatesSubheading:
      'ক্লায়েন্টের নাম, প্রিভিউ লিংক এবং সাপোর্ট দিনের ভ্যারিয়েবলসহ নীতিমালা-সম্মত টেমপ্লেট।',
    variablesTitle: 'টেমপ্লেট ভ্যারিয়েবল',
    varClientName: 'ক্লায়েন্টের নাম',
    varPreviewUrl: 'প্রিভিউ লিংক',
    varSupportDays: 'সাপোর্ট দিন',
    useInChecker: 'চেকারে খুলুন',
    copyTemplate: 'কপি',
    newTemplateBtn: 'নতুন টেমপ্লেট যোগ করুন',
    rulesHeading: 'ঝুঁকিপূর্ণ শব্দের তালিকা (Rules)',
    rulesSubheading:
      'সকল ফাইভার নীতিমালা শব্দ ও প্যাটার্ন দেখুন, চালু/বন্ধ করুন বা নিজের কাস্টম শব্দ যোগ করুন।',
    searchRulesPlaceholder: 'শব্দ, বিকল্প বা ক্যাটাগরি খুঁজুন...',
    addCustomRuleTitle: 'নতুন কাস্টম রুল যোগ করুন',
    termLabel: 'ঝুঁকিপূর্ণ শব্দ বা বাক্যাংশ',
    safeAltLabel: 'নিরাপদ বিকল্প',
    stealthLabel: 'স্টেলথ মাস্ক',
    addRuleBtn: 'রুল যোগ করুন',
    historyHeading: 'সাম্প্রতিক পরীক্ষিত মেসেজ',
    historySubheading: 'আপনার কপি বা চেক করা মেসেজগুলো এখানে ব্রাউজারে সেভ থাকে।',
    historyEmpty: 'এখনো কোনো হিস্ট্রি নেই। চেকার থেকে কোনো মেসেজ কপি করলে এখানে জমা হবে।',
    clearHistoryBtn: 'হিস্ট্রি মুছুন',
    restoreToChecker: 'চেকারে লোড করুন',
  },
};
