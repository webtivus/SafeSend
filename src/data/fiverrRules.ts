export type RuleCategory =
  | 'contact'
  | 'payment'
  | 'evasion'
  | 'platforms'
  | 'social'
  | 'reviews'
  | 'academic'
  | 'restricted'
  | 'patterns';

export type RuleSeverity = 'high' | 'medium';

export interface FiverrRule {
  id: string;
  term: string;
  category: RuleCategory;
  severity: RuleSeverity;
  stealth: string;
  safeAlternative: string;
  reasonEn: string;
  reasonBn: string;
  isCustom?: boolean;
  enabled?: boolean;
}

export const CATEGORY_LABELS: Record<
  RuleCategory,
  { en: string; bn: string; descriptionEn: string; descriptionBn: string }
> = {
  patterns: {
    en: 'Personal Info & Links',
    bn: 'ব্যক্তিগত তথ্য ও লিংক',
    descriptionEn: 'Direct email addresses, phone numbers, handles, and external chat links.',
    descriptionBn: 'সরাসরি ইমেইল ঠিকানা, ফোন নম্বর, হ্যান্ডেল এবং বাইরের চ্যাট লিংক।',
  },
  contact: {
    en: 'Off-Platform Contact',
    bn: 'বাইরে যোগাযোগের শব্দ',
    descriptionEn: 'Words referencing external messaging apps, calls, remote tools, or email providers.',
    descriptionBn: 'ফাইভারের বাইরে চ্যাট, কল, রিমোট ডেস্কটপ বা ইমেইল করার নির্দেশক শব্দ।',
  },
  payment: {
    en: 'Payments & Pricing',
    bn: 'পেমেন্ট ও অর্থ লেনদেন',
    descriptionEn: 'Off-platform payment gateways, banking, crypto, and transaction terms.',
    descriptionBn: 'বাইরের পেমেন্ট মাধ্যম, ব্যাংক, ক্রিপ্টো বা পেমেন্ট সংক্রান্ত সতর্কতামূলক শব্দ।',
  },
  evasion: {
    en: 'Policy Evasion Phrases',
    bn: 'নীতিমালা ভঙ্গের বাক্যাংশ',
    descriptionEn: 'Direct phrases asking to communicate or transact outside Fiverr.',
    descriptionBn: 'ফাইভারের বাইরে কাজ বা যোগাযোগের সরাসরি অনুরোধ।',
  },
  platforms: {
    en: 'External Platforms',
    bn: 'অন্যান্য মার্কেটপ্লেস ও লিংক',
    descriptionEn: 'Competing freelance platforms, external domains, or portfolio links.',
    descriptionBn: 'অন্যান্য ফ্রিল্যান্সিং সাইট বা ডোমেইন সংক্রান্ত শব্দ।',
  },
  social: {
    en: 'Social & Growth Terms',
    bn: 'সোশ্যাল মিডিয়া ও গ্রোথ',
    descriptionEn: 'Social network names and artificial engagement terms flagged by Fiverr.',
    descriptionBn: 'সোশ্যাল মিডিয়া প্ল্যাটফর্ম ও অটো-লাইক/ফলোয়ার সংক্রান্ত শব্দ।',
  },
  reviews: {
    en: 'Reviews & Ratings',
    bn: 'রিভিউ ও রেটিং',
    descriptionEn: 'Soliciting positive ratings or 5-star reviews can cause account warnings.',
    descriptionBn: 'পজিটিভ বা ৫-স্টার রিভিউ চাওয়া ফাইভারের নীতিমালা বিরোধী।',
  },
  academic: {
    en: 'Academic & Prohibited Work',
    bn: 'একাডেমিক ও নিষিদ্ধ কাজ',
    descriptionEn: 'Homework, exams, cracked software, scraping, or fake service terms.',
    descriptionBn: 'হোমওয়ার্ক, পরীক্ষা, ক্র্যাক সফটওয়্যার বা ফেক সার্ভিস সংক্রান্ত শব্দ।',
  },
  restricted: {
    en: 'Restricted Content',
    bn: 'নিষিদ্ধ বিষয়বস্তু',
    descriptionEn: 'Gambling, adult, profanity, or violent terms prohibited on Fiverr.',
    descriptionBn: 'জুয়া, অশ্লীল বা সহিংস শব্দ যা ফাইভারে সম্পূর্ণ নিষিদ্ধ।',
  },
};

function makeRule(
  term: string,
  category: RuleCategory,
  severity: RuleSeverity,
  stealth: string,
  safeAlternative: string,
  reasonEn: string,
  reasonBn: string
): FiverrRule {
  return {
    id: `builtin-${term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    term,
    category,
    severity,
    stealth,
    safeAlternative,
    reasonEn,
    reasonBn,
    enabled: true,
  };
}

const CONTACT_REASON_EN = 'Sharing or requesting off-platform contact triggers Fiverr TOS warnings.';
const CONTACT_REASON_BN = 'ফাইভারের বাইরে যোগাযোগের কথা বললে একাউন্টে ওয়ার্নিং আসতে পারে।';

const PAYMENT_REASON_EN = 'Mentioning external payment or direct billing can flag off-platform payment risk.';
const PAYMENT_REASON_BN = 'বাইরের পেমেন্ট মাধ্যম বা সরাসরি পেমেন্টের কথা বললে নীতিমালা ভঙ্গ হতে পারে।';

const REVIEW_REASON_EN = 'Asking for specific ratings or reviews violates Fiverr feedback manipulation rules.';
const REVIEW_REASON_BN = 'নির্দিষ্ট রেটিং বা রিভিউ চাইলে ফাইভার ফিডব্যাক নীতিমালা ভঙ্গ হতে পারে।';

const PLATFORM_REASON_EN = 'Referencing competing marketplaces or external sites may trigger automated review.';
const PLATFORM_REASON_BN = 'অন্য ফ্রিল্যান্সিং প্ল্যাটফর্ম বা বাইরের সাইটের নাম অটোমেটেড ফ্ল্যাগ তৈরি করে।';

const SOCIAL_REASON_EN = 'Social platform handles or engagement-boosting terms are frequently flagged.';
const SOCIAL_REASON_BN = 'সোশ্যাল মিডিয়া বা ফেক এনগেজমেন্ট সংক্রান্ত শব্দ ফাইভারে ঝুঁকিপূর্ণ।';

const EVASION_REASON_EN = 'Directly asking to move communication or work off Fiverr is a severe TOS violation.';
const EVASION_REASON_BN = 'সরাসরি ফাইভারের বাইরে যোগাযোগ বা কাজের অনুরোধ গুরুতর নীতিমালা ভঙ্গ।';

const ACADEMIC_REASON_EN = 'Academic writing, cracked tools, or automated scraping terms violate Fiverr guidelines.';
const ACADEMIC_REASON_BN = 'একাডেমিক কাজ, ক্র্যাকড সফটওয়্যার বা স্ক্র্যাপিং শব্দ ফাইভারে ঝুঁকিপূর্ণ।';

const RESTRICTED_REASON_EN = 'Prohibited category or explicit language will be blocked or flagged by moderation.';
const RESTRICTED_REASON_BN = 'নিষিদ্ধ ক্যাটাগরি বা অশালীন শব্দ মেসেজে ব্যবহার করা যাবে না।';

export const BUILTIN_RULES: FiverrRule[] = [
  // Contact methods & email providers
  makeRule('mail', 'contact', 'medium', 'ma-il', 'inbox message', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('email', 'contact', 'high', 'e-m-ail', 'login details', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('emails', 'contact', 'high', 'ema-ils', 'account credentials', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('e-mail', 'contact', 'high', 'e--mail', 'login details', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('gmail', 'contact', 'high', 'gm-ail', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('gmails', 'contact', 'high', 'gm-ails', 'account accesses', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('gmail.com', 'contact', 'high', 'gm-ail.c-om', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('hotmail', 'contact', 'high', 'hot-mail', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('hotmail.com', 'contact', 'high', 'hot-mail.c-om', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('outlook', 'contact', 'high', 'out-look', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('outlook.com', 'contact', 'high', 'out-look.c-om', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('yahoo', 'contact', 'high', 'ya-hoo', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('icloud', 'contact', 'high', 'ic-loud', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('protonmail', 'contact', 'high', 'pro-tonmail', 'account access', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('phone', 'contact', 'high', 'ph-one', 'business line', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('phone number', 'contact', 'high', 'ph-one num-ber', 'contact info', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('mobile', 'contact', 'medium', 'mo-bile', 'smartphone', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('mobile number', 'contact', 'high', 'mo-bile num-ber', 'contact info', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('number', 'contact', 'medium', 'num-ber', 'details', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('contact', 'contact', 'medium', 'cont-act', 'reach out', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('call', 'contact', 'medium', 'ca-ll', 'Fiverr video meeting', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('video call', 'contact', 'medium', 'vid-eo ca-ll', 'Fiverr video meeting', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('voice call', 'contact', 'high', 'voi-ce ca-ll', 'Fiverr video meeting', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('contact us', 'contact', 'high', 'cont-act us', 'message us on Fiverr', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('contact me', 'contact', 'high', 'cont-act me', 'message me on Fiverr', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('whatsapp', 'contact', 'high', 'wha-ts-app', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('telegram', 'contact', 'high', 'tele-gram', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('skype', 'contact', 'high', 'sky-pe', 'Fiverr video call', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('zoom', 'contact', 'high', 'zoo-m', 'Fiverr video call', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('google meet', 'contact', 'high', 'goo-gle me-et', 'Fiverr video call', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('meet', 'contact', 'medium', 'me-et', 'Fiverr video call', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('microsoft teams', 'contact', 'high', 'micro-soft te-ams', 'Fiverr video call', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('ms teams', 'contact', 'high', 'm-s te-ams', 'Fiverr video call', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('slack', 'contact', 'high', 'sla-ck', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('hangouts', 'contact', 'high', 'hang-outs', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('viber', 'contact', 'high', 'vi-ber', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('imo', 'contact', 'high', 'i-mo', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('signal', 'contact', 'medium', 'sig-nal', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('wechat', 'contact', 'high', 'we-chat', 'Fiverr inbox', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('calendly', 'contact', 'high', 'cal-endly', 'Fiverr schedule', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('anydesk', 'contact', 'high', 'any-desk', 'screen share', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('teamviewer', 'contact', 'high', 'team-viewer', 'screen share', CONTACT_REASON_EN, CONTACT_REASON_BN),
  makeRule('ultraviewer', 'contact', 'high', 'ultra-viewer', 'screen share', CONTACT_REASON_EN, CONTACT_REASON_BN),

  // Payment, gateways & financial
  makeRule('pay', 'payment', 'high', 'p-ay', 'place the order', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('paid', 'payment', 'medium', 'pa-id', 'completed', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('paying', 'payment', 'high', 'pay-ing', 'ordering', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('payment', 'payment', 'high', 'pa-yment', 'Fiverr order', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('payments', 'payment', 'high', 'pa-yments', 'Fiverr orders', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('purchase', 'payment', 'medium', 'pur-chase', 'get', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('purchasing', 'payment', 'medium', 'pur-chasing', 'getting', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('purchased', 'payment', 'medium', 'pur-chased', 'secured', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('paypal', 'payment', 'high', 'pa-ypal', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('stripe', 'payment', 'high', 'str-ipe', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('payoneer', 'payment', 'high', 'payo-neer', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('wise', 'payment', 'high', 'wi-se', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('transferwise', 'payment', 'high', 'trans-ferwise', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('skrill', 'payment', 'high', 'skr-ill', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('neteller', 'payment', 'high', 'net-eller', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('zelle', 'payment', 'high', 'zel-le', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('venmo', 'payment', 'high', 've-nmo', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('cashapp', 'payment', 'high', 'cash-app', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('cash app', 'payment', 'high', 'ca-sh a-pp', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('google pay', 'payment', 'high', 'goo-gle p-ay', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('apple pay', 'payment', 'high', 'ap-ple p-ay', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('razorpay', 'payment', 'high', 'ra-zorpay', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('remitly', 'payment', 'high', 're-mitly', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('paytm', 'payment', 'high', 'pa-ytm', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('bkash', 'payment', 'high', 'b-kash', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('nagad', 'payment', 'high', 'na-gad', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('binance', 'payment', 'high', 'bi-nance', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('coinbase', 'payment', 'high', 'coin-base', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('usdt', 'payment', 'high', 'u-sdt', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('ethereum', 'payment', 'high', 'ethe-reum', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('bank', 'payment', 'high', 'ba-nk', 'Fiverr balance', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('bank account', 'payment', 'high', 'ba-nk ac-count', 'Fiverr account', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('bank transfer', 'payment', 'high', 'ba-nk trans-fer', 'Fiverr custom offer', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('western union', 'payment', 'high', 'west-ern union', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('moneygram', 'payment', 'high', 'mon-eygram', 'Fiverr checkout', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('btc', 'payment', 'high', 'b-tc', 'Fiverr order', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('bitcoin', 'payment', 'high', 'bit-coin', 'Fiverr order', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('crypto', 'payment', 'high', 'cry-pto', 'Fiverr order', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('wallet', 'payment', 'medium', 'wal-let', 'account', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('wire transfer', 'payment', 'high', 'wire trans-fer', 'Fiverr custom offer', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('invoice', 'payment', 'high', 'in-voice', 'custom offer', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('direct payment', 'payment', 'high', 'dir-ect pa-yment', 'Fiverr custom offer', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('outside fiverr', 'payment', 'high', 'out-side fiverr', 'through Fiverr', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('outside fiver', 'payment', 'high', 'out-side fiver', 'through Fiverr', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('off fiverr', 'payment', 'high', 'of-f fiverr', 'on Fiverr', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('off fiver', 'payment', 'high', 'of-f fiver', 'on Fiverr', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('send money', 'payment', 'high', 'send mon-ey', 'accept the custom offer', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('money', 'payment', 'medium', 'mon-ey', 'budget', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('price', 'payment', 'medium', 'pri-ce', 'project quote', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('prices', 'payment', 'medium', 'pri-ces', 'package options', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('buy', 'payment', 'medium', 'bu-y', 'get', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('pricing', 'payment', 'medium', 'pri-cing', 'package details', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('salary', 'payment', 'medium', 'sa-lary', 'monthly retainer offer', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('commission', 'payment', 'medium', 'com-mission', 'service fee', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('fiverr fee', 'payment', 'medium', 'fi-verr f-ee', 'platform service', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('refund', 'payment', 'medium', 're-fund', 'order resolution', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('chargeback', 'payment', 'high', 'char-geback', 'order resolution', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('direct', 'payment', 'medium', 'dir-ect', 'on-platform', PAYMENT_REASON_EN, PAYMENT_REASON_BN),
  makeRule('order', 'payment', 'medium', 'ord-er', 'project', 'Occasionally flagged when paired with off-platform terms; safe in normal Fiverr context.', 'সচরাচর নিরাপদ, তবে বাইরে লেনদেনের শব্দের সাথে থাকলে ফ্ল্যাগ হতে পারে।'),

  // External links / platforms
  makeRule('personal website', 'platforms', 'high', 'per-sonal website', 'Fiverr portfolio', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('domain', 'platforms', 'medium', 'do-main', 'website address', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('domains', 'platforms', 'medium', 'do-mains', 'website addresses', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('upwork', 'platforms', 'high', 'up-work', 'Fiverr', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('upwork.com', 'platforms', 'high', 'up-work.c-om', 'Fiverr', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('freelancer', 'platforms', 'high', 'free-lancer', 'service provider', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('freelancer.com', 'platforms', 'high', 'free-lancer.com', 'Fiverr', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('peopleperhour', 'platforms', 'high', 'people-perhour', 'Fiverr', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('toptal', 'platforms', 'high', 'top-tal', 'Fiverr', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('guru.com', 'platforms', 'high', 'gu-ru.c-om', 'Fiverr', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('behance', 'platforms', 'medium', 'be-hance', 'Fiverr portfolio', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('dribbble', 'platforms', 'medium', 'drib-bble', 'Fiverr portfolio', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('github', 'platforms', 'medium', 'git-hub', 'code repository', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('fiverr alternative', 'platforms', 'high', 'fiverr alter-native', 'Fiverr', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('trustpilot reviews', 'platforms', 'high', 'trust-pilot reviews', 'client testimonials', PLATFORM_REASON_EN, PLATFORM_REASON_BN),
  makeRule('google reviews', 'platforms', 'high', 'goo-gle reviews', 'client testimonials', PLATFORM_REASON_EN, PLATFORM_REASON_BN),

  // Social platforms & growth spam
  makeRule('facebook', 'social', 'high', 'face-book', 'social channel', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('fb', 'social', 'medium', 'f-b', 'social channel', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('messenger', 'social', 'high', 'mes-senger', 'Fiverr inbox', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('instagram', 'social', 'high', 'insta-gram', 'social channel', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('linkedin', 'social', 'high', 'link-edin', 'professional profile', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('twitter', 'social', 'medium', 'twit-ter', 'social profile', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('x.com', 'social', 'medium', 'x-.com', 'social profile', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('snapchat', 'social', 'high', 'snap-chat', 'Fiverr inbox', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('tiktok', 'social', 'medium', 'tik-tok', 'short video channel', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('youtube', 'social', 'medium', 'you-tube', 'video channel', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('pinterest', 'social', 'medium', 'pin-terest', 'visual board', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('reddit', 'social', 'medium', 'red-dit', 'community forum', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('discord', 'social', 'high', 'dis-cord', 'Fiverr inbox', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('watch hour', 'social', 'high', 'watch ho-ur', 'organic engagement', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('watch hours', 'social', 'high', 'watch ho-urs', 'organic engagement', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('auto like', 'social', 'high', 'auto li-ke', 'organic reach', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('auto likes', 'social', 'high', 'auto li-kes', 'organic reach', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('auto follower', 'social', 'high', 'auto fol-lower', 'organic audience growth', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('auto followers', 'social', 'high', 'auto fol-lowers', 'organic audience growth', SOCIAL_REASON_EN, SOCIAL_REASON_BN),
  makeRule('subscribers', 'social', 'medium', 'sub-scribers', 'audience', SOCIAL_REASON_EN, SOCIAL_REASON_BN),

  // Policy evasion
  makeRule('give me your number', 'evasion', 'high', 'give me your num-ber', 'let us continue in this Fiverr chat', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('contact me outside', 'evasion', 'high', 'contact me out-side', 'message me right here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('message me on', 'evasion', 'high', 'message me o-n', 'message me here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('text me on', 'evasion', 'high', 'te-xt me o-n', 'message me here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('dm me', 'evasion', 'high', 'd-m me', 'message me here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('inbox me on', 'evasion', 'high', 'in-box me o-n', 'message me here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('hire me on', 'evasion', 'high', 'hire me o-n', 'place your order here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('work outside fiverr', 'evasion', 'high', 'work out-side fiverr', 'collaborate here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('pay directly', 'evasion', 'high', 'pay dir-ectly', 'use the Fiverr custom offer', EVASION_REASON_EN, EVASION_REASON_BN),
  makeRule('talk outside', 'evasion', 'high', 'ta-lk out-side', 'chat here on Fiverr', EVASION_REASON_EN, EVASION_REASON_BN),

  // Reviews & ratings
  makeRule('review', 'reviews', 'medium', 'rev-iew', 'take a look at', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('reviews', 'reviews', 'medium', 'rev-iews', 'thoughts', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('5 star', 'reviews', 'high', '5 st-ar', 'complete satisfaction', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('5-star', 'reviews', 'high', '5-st-ar', 'complete satisfaction', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('five star', 'reviews', 'high', 'fi-ve star', 'complete satisfaction', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('five-star', 'reviews', 'high', 'fi-ve-st-ar', 'complete satisfaction', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('rating', 'reviews', 'high', 'rat-ing', 'experience', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('ratings', 'reviews', 'high', 'rat-ings', 'experiences', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('feedback', 'reviews', 'medium', 'feed-back', 'thoughts', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('leave a review', 'reviews', 'high', 'le-ave a rev-iew', 'share your thoughts on the delivery', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('give review', 'reviews', 'high', 'gi-ve rev-iew', 'share your thoughts on the delivery', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('positive review', 'reviews', 'high', 'posi-tive rev-iew', 'honest thoughts', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('good review', 'reviews', 'high', 'go-od rev-iew', 'honest thoughts', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('client review', 'reviews', 'medium', 'cli-ent rev-iew', 'client thoughts', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('star rating', 'reviews', 'high', 'st-ar rat-ing', 'project experience', REVIEW_REASON_EN, REVIEW_REASON_BN),
  makeRule('tip', 'reviews', 'medium', 'ti-p', 'appreciation', REVIEW_REASON_EN, REVIEW_REASON_BN),

  // Academic, cracking & prohibited services
  makeRule('homework', 'academic', 'high', 'ho-mework', 'study notes', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('assignment', 'academic', 'high', 'as-signment', 'research summary', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('thesis', 'academic', 'high', 'the-sis', 'research editing', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('dissertation', 'academic', 'high', 'dis-sertation', 'research editing', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('exam', 'academic', 'high', 'ex-am', 'practice guide', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('quiz', 'academic', 'medium', 'qu-iz', 'practice set', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('essay', 'academic', 'medium', 'es-say', 'article editing', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('crack', 'academic', 'high', 'cra-ck', 'official license', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('cracked', 'academic', 'high', 'cra-cked', 'licensed', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('nulled', 'academic', 'high', 'nul-led', 'official version', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('pirated', 'academic', 'high', 'pi-rated', 'official', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('keygen', 'academic', 'high', 'key-gen', 'license key', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('hack', 'academic', 'high', 'ha-ck', 'security audit', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('hacked', 'academic', 'high', 'ha-cked', 'compromised', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('phishing', 'academic', 'high', 'phi-shing', 'security testing', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('scrape', 'academic', 'medium', 'sc-rape', 'collect data', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('scraping', 'academic', 'medium', 'scra-ping', 'data collection', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),
  makeRule('spam', 'academic', 'high', 'sp-am', 'unwanted messages', ACADEMIC_REASON_EN, ACADEMIC_REASON_BN),

  // Gambling
  makeRule('gambling', 'restricted', 'high', 'gam-bling', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('casino', 'restricted', 'high', 'ca-sino', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('betting', 'restricted', 'high', 'bet-ting', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('sports betting', 'restricted', 'high', 'sports bet-ting', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('poker', 'restricted', 'high', 'po-ker', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('slot games', 'restricted', 'high', 'slot ga-mes', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('slots', 'restricted', 'high', 'slo-ts', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('blackjack', 'restricted', 'high', 'black-jack', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('crypto casino', 'restricted', 'high', 'crypto ca-sino', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('roulette', 'restricted', 'high', 'rou-lette', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('sportsbook', 'restricted', 'high', 'sports-book', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('virtual casino', 'restricted', 'high', 'vir-tual casino', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('betting tips', 'restricted', 'high', 'bet-ting tips', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),

  // Explicit
  makeRule('fuck', 'restricted', 'high', 'fu-ck', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('shit', 'restricted', 'high', 'shi-t', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('bitch', 'restricted', 'high', 'bi-tch', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('bastard', 'restricted', 'high', 'bas-tard', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('asshole', 'restricted', 'high', 'ass-hole', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('dick', 'restricted', 'high', 'di-ck', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('pussy', 'restricted', 'high', 'pu-ssy', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('slut', 'restricted', 'high', 'slu-t', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('whore', 'restricted', 'high', 'who-re', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('cunt', 'restricted', 'high', 'cu-nt', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('nude', 'restricted', 'high', 'nu-de', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('nudes', 'restricted', 'high', 'nu-des', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('porn', 'restricted', 'high', 'po-rn', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('sex', 'restricted', 'high', 'se-x', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('hentai', 'restricted', 'high', 'hen-tai', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('adult content', 'restricted', 'high', 'adult con-tent', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),

  // Violence
  makeRule('kill', 'restricted', 'high', 'ki-ll', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('die', 'restricted', 'high', 'di-e', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('suicide', 'restricted', 'high', 'sui-cide', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('bomb', 'restricted', 'high', 'bo-mb', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('terrorist', 'restricted', 'high', 'ter-rorist', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('attack', 'restricted', 'medium', 'at-tack', 'issue', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('shoot', 'restricted', 'high', 'sho-ot', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('gun', 'restricted', 'high', 'gu-n', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
  makeRule('weapon', 'restricted', 'high', 'wea-pon', '[removed]', RESTRICTED_REASON_EN, RESTRICTED_REASON_BN),
];
