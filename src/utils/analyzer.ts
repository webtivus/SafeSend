import { FiverrRule, RuleCategory, RuleSeverity } from '../data/fiverrRules';

export type FixMode = 'safe' | 'stealth' | 'inspect';
export type MaskSeparator = '-' | '.' | ' ';
export type MatchAction = 'safe' | 'stealth' | 'keep';

export interface DetectedMatch {
  id: string;
  ruleId: string;
  start: number;
  end: number;
  original: string;
  replacement: string;
  safeAlternative: string;
  stealthMasked: string;
  category: RuleCategory;
  severity: RuleSeverity;
  reasonEn: string;
  reasonBn: string;
  activeAction: MatchAction;
}

export interface OutputSegment {
  text: string;
  match?: DetectedMatch;
}

export interface AnalysisResult {
  matches: DetectedMatch[];
  segments: OutputSegment[];
  plainOutput: string;
  highRiskCount: number;
  mediumRiskCount: number;
  activeIssueCount: number;
  overallStatus: 'empty' | 'safe' | 'caution' | 'high_risk';
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function applyMaskSeparator(stealthValue: string, separator: MaskSeparator): string {
  if (separator === '-') return stealthValue;
  return stealthValue.replace(/-/g, separator);
}

function preserveCase(source: string, target: string): string {
  if (!source || !target) return target;
  if (target.startsWith('[')) return target;
  const first = source[0];
  const rest = source.slice(1);
  if (source === source.toUpperCase() && source.length > 1 && /[A-Z]/.test(source)) {
    return target.toUpperCase();
  }
  if (first === first.toUpperCase() && first !== first.toLowerCase() && rest === rest.toLowerCase()) {
    return target[0].toUpperCase() + target.slice(1);
  }
  return target;
}

interface RawCandidate {
  ruleId: string;
  start: number;
  end: number;
  original: string;
  safeAlternative: string;
  stealthMasked: string;
  category: RuleCategory;
  severity: RuleSeverity;
  reasonEn: string;
  reasonBn: string;
}

const PATTERN_RULES: Array<{
  id: string;
  regex: RegExp;
  severity: RuleSeverity;
  safeAlternative: (matched: string) => string;
  stealthMasked: (matched: string, sep: MaskSeparator) => string;
  reasonEn: string;
  reasonBn: string;
  validate?: (matched: string) => boolean;
}> = [
  {
    id: 'pattern-email',
    regex: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,
    severity: 'high',
    safeAlternative: () => '[Fiverr inbox details]',
    stealthMasked: (m, sep) => {
      const [local, domain] = m.split('@');
      const maskedDomain = domain
        .split('.')
        .map((part) => (part.length > 3 ? `${part.slice(0, 2)}${sep}${part.slice(2)}` : part))
        .join(` [dot] `);
      return `${local} [at] ${maskedDomain}`;
    },
    reasonEn: 'Full email addresses are strictly blocked by Fiverr moderation.',
    reasonBn: 'সরাসরি ইমেইল ঠিকানা দিলে ফাইভার মেসেজ ব্লক বা একাউন্টে ওয়ার্নিং দেয়।',
  },
  {
    id: 'pattern-chat-url',
    regex:
      /(?:https?:\/\/)?(?:www\.)?(?:wa\.me|t\.me|chat\.whatsapp\.com|zoom\.us|meet\.google\.com|discord\.gg|calendly\.com|t\.co)\/[^\s<>"']+/gi,
    severity: 'high',
    safeAlternative: () => '[Fiverr chat / video call]',
    stealthMasked: (m, sep) =>
      m
        .replace(/https?:\/\//i, '')
        .replace(/\./g, ` [dot] `)
        .replace(/whatsapp/gi, `wha${sep}tsapp`)
        .replace(/zoom/gi, `zoo${sep}m`)
        .replace(/discord/gi, `dis${sep}cord`),
    reasonEn: 'External meeting or messaging URLs lead buyers off-platform.',
    reasonBn: 'বাইরের চ্যাট বা মিটিং লিংক শেয়ার করা ফাইভার নীতিমালার পরিপন্থী।',
  },
  {
    id: 'pattern-phone',
    regex: /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,5}/g,
    severity: 'high',
    safeAlternative: () => '[shared inside Fiverr chat]',
    stealthMasked: (m, sep) => m.replace(/\d(?=\d)/g, (d) => `${d}${sep}`),
    reasonEn: 'Phone numbers trigger automatic off-platform contact flags.',
    reasonBn: 'ফোন নম্বর শেয়ার করলে স্বয়ংক্রিয়ভাবে নীতিমালা ভঙ্গের সতর্কতা আসে।',
    validate: (matched) => {
      const digits = matched.replace(/\D/g, '');
      // Avoid flagging short dates/years or 4-digit numbers
      return digits.length >= 8 && digits.length <= 15 && /[\s().+-]/.test(matched) || digits.length >= 10;
    },
  },
  {
    id: 'pattern-handle',
    regex: /(?:^|\s)(@[a-zA-Z0-9_.-]{2,32}|@)/g,
    severity: 'high',
    safeAlternative: (m) => (m.startsWith(' ') ? ' [at]' : '[at]'),
    stealthMasked: (m) => (m.startsWith(' ') ? ' (at)' : '(at)') + m.trim().slice(1),
    reasonEn: 'The @ symbol or social handle often signals an email or external username.',
    reasonBn: '@ চিহ্ন বা ইউজারনেম ইমেইল বা সোশ্যাল মিডিয়া আইডি হিসেবে ফ্ল্যাগ হতে পারে।',
  },
];

export function analyzeMessage(
  input: string,
  rules: FiverrRule[],
  mode: FixMode,
  separator: MaskSeparator,
  overrides: Record<string, MatchAction>
): AnalysisResult {
  if (!input) {
    return {
      matches: [],
      segments: [],
      plainOutput: '',
      highRiskCount: 0,
      mediumRiskCount: 0,
      activeIssueCount: 0,
      overallStatus: 'empty',
    };
  }

  const candidates: RawCandidate[] = [];

  // 1. Run structural pattern detectors first (email addresses, external chat URLs, phone numbers, @handles)
  for (const pat of PATTERN_RULES) {
    const rx = new RegExp(pat.regex.source, pat.regex.flags);
    let m: RegExpExecArray | null;
    while ((m = rx.exec(input)) !== null) {
      let matchedText = m[0];
      let start = m.index;
      // Trim leading whitespace for @handle regex
      if (pat.id === 'pattern-handle' && /^\s/.test(matchedText)) {
        start += 1;
        matchedText = matchedText.slice(1);
      }
      if (pat.validate && !pat.validate(matchedText)) continue;
      const end = start + matchedText.length;
      candidates.push({
        ruleId: pat.id,
        start,
        end,
        original: matchedText,
        safeAlternative: pat.safeAlternative(matchedText).trim(),
        stealthMasked: pat.stealthMasked(matchedText, separator).trim(),
        category: 'patterns',
        severity: pat.severity,
        reasonEn: pat.reasonEn,
        reasonBn: pat.reasonBn,
      });
    }
  }

  // 2. Run keyword/phrase rules sorted longest-first
  const activeRules = rules
    .filter((r) => r.enabled !== false && r.term.trim().length > 0)
    .sort((a, b) => b.term.length - a.term.length);

  for (const rule of activeRules) {
    const escaped = escapeRegExp(rule.term.trim());
    // Use word boundaries only when the term starts/ends with alphanumeric characters
    const prefix = /^[a-zA-Z0-9]/.test(rule.term) ? '\\b' : '';
    const suffix = /[a-zA-Z0-9]$/.test(rule.term) ? '\\b' : '';
    const rx = new RegExp(`${prefix}${escaped}${suffix}`, 'gi');
    let m: RegExpExecArray | null;
    while ((m = rx.exec(input)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      candidates.push({
        ruleId: rule.id,
        start,
        end,
        original: m[0],
        safeAlternative: preserveCase(m[0], rule.safeAlternative),
        stealthMasked: preserveCase(m[0], applyMaskSeparator(rule.stealth, separator)),
        category: rule.category,
        severity: rule.severity,
        reasonEn: rule.reasonEn,
        reasonBn: rule.reasonBn,
      });
    }
  }

  // 3. Resolve overlapping matches: prefer patterns first, then longer spans, then earlier position
  candidates.sort((a, b) => {
    const aIsPattern = a.category === 'patterns' ? 1 : 0;
    const bIsPattern = b.category === 'patterns' ? 1 : 0;
    if (aIsPattern !== bIsPattern) return bIsPattern - aIsPattern;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const accepted: RawCandidate[] = [];
  for (const cand of candidates) {
    const overlaps = accepted.some((acc) => cand.start < acc.end && cand.end > acc.start);
    if (!overlaps) {
      accepted.push(cand);
    }
  }

  // Sort accepted matches in document order
  accepted.sort((a, b) => a.start - b.start);

  // Build final DetectedMatch items and output segments
  const defaultAction: MatchAction =
    mode === 'safe' ? 'safe' : mode === 'stealth' ? 'stealth' : 'keep';

  const matches: DetectedMatch[] = accepted.map((c, idx) => {
    const matchKey = `${c.ruleId}::${c.start}`;
    const activeAction: MatchAction = overrides[matchKey] ?? overrides[c.ruleId] ?? defaultAction;
    const replacement =
      activeAction === 'safe'
        ? c.safeAlternative
        : activeAction === 'stealth'
        ? c.stealthMasked
        : c.original;

    return {
      id: matchKey,
      ruleId: c.ruleId,
      start: c.start,
      end: c.end,
      original: c.original,
      replacement,
      safeAlternative: c.safeAlternative,
      stealthMasked: c.stealthMasked,
      category: c.category,
      severity: c.severity,
      reasonEn: c.reasonEn,
      reasonBn: c.reasonBn,
      activeAction,
    };
  });

  const segments: OutputSegment[] = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.start > cursor) {
      segments.push({ text: input.slice(cursor, match.start) });
    }
    segments.push({ text: match.replacement, match });
    cursor = match.end;
  }
  if (cursor < input.length) {
    segments.push({ text: input.slice(cursor) });
  }

  const plainOutput = segments.map((s) => s.text).join('');

  // Count risky issues (unmasked 'keep' or stealth-masked 'stealth' terms still carry policy sensitivity)
  const riskyMatches = matches.filter((m) => m.activeAction !== 'safe');
  const highRiskCount = matches.filter((m) => m.severity === 'high').length;
  const mediumRiskCount = matches.filter((m) => m.severity === 'medium').length;
  const activeIssueCount = riskyMatches.length;

  let overallStatus: AnalysisResult['overallStatus'] = 'safe';
  const riskyHigh = riskyMatches.filter((m) => m.severity === 'high').length;
  const riskyMed = riskyMatches.filter((m) => m.severity === 'medium').length;
  if (riskyHigh > 0) overallStatus = 'high_risk';
  else if (riskyMed > 0) overallStatus = 'caution';
  else overallStatus = 'safe';

  return {
    matches,
    segments,
    plainOutput,
    highRiskCount,
    mediumRiskCount,
    activeIssueCount,
    overallStatus,
  };
}
