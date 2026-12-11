import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export type AiTask = 'rewrite' | 'deep_scan' | 'reply_client';
export type AiTone = 'professional' | 'friendly' | 'concise';
export type AiLanguage = 'en' | 'bn';

export interface AiAnalysisRequest {
  text: string;
  task: AiTask;
  tone?: AiTone;
  language?: AiLanguage;
}

export interface AiFinding {
  phrase: string;
  severity: 'high' | 'medium';
  reason: string;
  suggestion: string;
}

export interface AiAnalysisResponse {
  rewrittenMessage: string;
  riskSummary: string;
  riskLevel: 'safe' | 'caution' | 'high_risk';
  findings: AiFinding[];
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured in environment secrets.'),
      { statusCode: 500 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(task: AiTask, tone: AiTone, language: AiLanguage): string {
  const langLabel = language === 'bn' ? 'Bengali (বাংলা)' : 'English';
  const toneGuide =
    tone === 'friendly'
      ? 'warm, helpful, conversational yet polite'
      : tone === 'concise'
      ? 'short, direct, crisp, and clear'
      : 'polite, clear, and client-ready professional';

  const coreFiverrRules = `
You are an expert Fiverr Terms of Service (TOS) compliance specialist and freelance communication coach.
Fiverr strictly prohibits:
1. Off-platform contact (email, Gmail, phone numbers, WhatsApp, Telegram, Skype, Zoom links, Discord, social handles, calendly, or spaced/leetspeak variants like "w h a t s a p p", "p4ypal", "gm@il").
2. Off-platform payments (PayPal, Stripe, Payoneer, Wise, bank transfers, crypto, direct invoices, "pay outside Fiverr", "work outside Fiverr").
3. Review/rating manipulation ("give 5 star", "positive review", "leave a good rating", disguised hints like "please click the 5th star").
4. Competing platforms (Upwork, Freelancer, Toptal) or academic cheating/cracked/prohibited services.
`.trim();

  if (task === 'deep_scan') {
    return `${coreFiverrRules}

Task: Perform a deep contextual policy audit of the freelancer's draft message.
- Detect BOTH obvious and disguised/indirect risks (spaced words, leetspeak, subtle review hints, implied off-platform contact, or risky context).
- Write "riskSummary" and each finding's "reason" in ${langLabel}.
- Also provide a clean, natural, 100% Fiverr-compliant "rewrittenMessage" in natural English with a ${toneGuide} tone (do NOT use hyphen hacks like "e-m-ail" or "str-ipe" in the rewrite; use genuinely compliant wording like "Fiverr inbox", "Fiverr custom offer", "Fiverr video call", or "your honest thoughts").`;
  }

  if (task === 'reply_client') {
    return `${coreFiverrRules}

Task: The user pasted a message received FROM A CLIENT (buyer).
- First, identify any TOS traps, scam signals, or off-platform requests inside the client's message ("findings" and "riskSummary" written in ${langLabel}).
- Then write "rewrittenMessage": a polite, reassuring, client-ready reply in English (${toneGuide} tone) that keeps all communication, files, video calls, and payments safely inside Fiverr without sounding rude or robotic.`;
  }

  return `${coreFiverrRules}

Task: Rewrite and polish the user's draft message into 100% Fiverr-compliant, natural, client-ready English.
- The user's input may be in Bengali, Banglish, or rough/risky English. Translate or polish it into clear, natural English with a ${toneGuide} tone.
- Remove or rephrase every off-platform contact, payment gateway, review solicitation, or policy risk using natural Fiverr-safe phrasing (do NOT use hyphen obfuscation like "str-ipe" or "e-m-ail").
- List any risky elements found in the original draft inside "findings" and summarize in ${langLabel} in "riskSummary".`;
}

export async function runAiAnalysis(input: AiAnalysisRequest): Promise<AiAnalysisResponse> {
  const trimmed = (input.text ?? '').trim();
  if (!trimmed) {
    throw Object.assign(new Error('Message text is required.'), { statusCode: 400 });
  }
  if (trimmed.length > 6000) {
    throw Object.assign(new Error('Message text exceeds 6000 characters.'), { statusCode: 400 });
  }

  const task: AiTask =
    input.task === 'deep_scan' || input.task === 'reply_client' ? input.task : 'rewrite';
  const tone: AiTone =
    input.tone === 'friendly' || input.tone === 'concise' ? input.tone : 'professional';
  const language: AiLanguage = input.language === 'bn' ? 'bn' : 'en';

  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Analyze and process this message:\n\n"""\n${trimmed}\n"""`,
    config: {
      systemInstruction: buildSystemInstruction(task, tone, language),
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rewrittenMessage: {
            type: Type.STRING,
            description: 'The Fiverr-compliant rewritten message or client reply in natural English.',
          },
          riskSummary: {
            type: Type.STRING,
            description: 'Concise 1-2 sentence summary of detected risks or compliance status.',
          },
          riskLevel: {
            type: Type.STRING,
            description: 'Overall risk level: safe, caution, or high_risk.',
          },
          findings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phrase: { type: Type.STRING, description: 'Exact risky or disguised phrase from input.' },
                severity: { type: Type.STRING, description: 'high or medium' },
                reason: { type: Type.STRING, description: 'Why Fiverr flags this phrase.' },
                suggestion: { type: Type.STRING, description: 'Safe compliant replacement.' },
              },
              required: ['phrase', 'severity', 'reason', 'suggestion'],
            },
          },
        },
        required: ['rewrittenMessage', 'riskSummary', 'riskLevel', 'findings'],
      },
    },
  });

  const rawJson = (response.text ?? '').trim();
  if (!rawJson) {
    throw new Error('Empty response received from Gemini model.');
  }

  const parsed = JSON.parse(rawJson) as Partial<AiAnalysisResponse>;
  const normalizedLevel =
    parsed.riskLevel === 'high_risk' || parsed.riskLevel === 'caution'
      ? parsed.riskLevel
      : 'safe';

  return {
    rewrittenMessage: parsed.rewrittenMessage ?? '',
    riskSummary: parsed.riskSummary ?? '',
    riskLevel: normalizedLevel,
    findings: Array.isArray(parsed.findings)
      ? parsed.findings.map((f) => ({
          phrase: String(f.phrase ?? ''),
          severity: f.severity === 'medium' ? 'medium' : 'high',
          reason: String(f.reason ?? ''),
          suggestion: String(f.suggestion ?? ''),
        }))
      : [],
  };
}
