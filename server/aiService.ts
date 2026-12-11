import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export type AiTask = 'rewrite' | 'deep_scan' | 'reply_client' | 'translate_bn';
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

  if (task === 'translate_bn') {
    return `${coreFiverrRules}

Task: Translate the provided freelance message into clear, natural, easy-to-read Bengali (বাংলা) so the freelancer can easily understand every sentence before sending it.
- Preserve line breaks, bullet points, links, and placeholders faithfully.
- If the message contains hyphen-masked words like "str-ipe", "e-m-ail", "wha-ts-app", understand their real meaning and translate naturally in Bengali (you may briefly note the masked terms if helpful).
- Put the full Bengali translation inside "rewrittenMessage".
- Write a 1-sentence Bengali note in "riskSummary" mentioning whether any policy-sensitive topics appear.
- Set "riskLevel" appropriately ("safe", "caution", or "high_risk") and keep "findings" brief or empty.`;
  }

  return `${coreFiverrRules}

Task: Rewrite and polish the user's draft message into 100% Fiverr-compliant, natural, client-ready English.
- The user's input may be in Bengali, Banglish, or rough/risky English. Translate or polish it into clear, natural English with a ${toneGuide} tone.
- Remove or rephrase every off-platform contact, payment gateway, review solicitation, or policy risk using natural Fiverr-safe phrasing (do NOT use hyphen obfuscation like "str-ipe" or "e-m-ail").
- List any risky elements found in the original draft inside "findings" and summarize in ${langLabel} in "riskSummary".`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientError(err: unknown): boolean {
  const e = err as { status?: number; statusCode?: number; message?: string };
  const code = e?.status || e?.statusCode;
  if (code === 429 || code === 500 || code === 502 || code === 503 || code === 504) {
    return true;
  }
  const msg = String(e?.message ?? '');
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

function normalizeGeminiError(err: unknown): Error {
  const e = err as { status?: number; statusCode?: number; message?: string };
  let statusCode = e?.statusCode || e?.status || 500;
  let message = String(e?.message ?? 'Unable to reach Gemini AI service.');

  // Unwrap nested JSON error strings returned by the SDK
  if (message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(message) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
      if (parsed?.error?.code) {
        statusCode = parsed.error.code;
      }
    } catch {
      // Keep original message if not valid JSON
    }
  }

  if (statusCode === 503 || message.includes('high demand')) {
    message =
      'AI service is temporarily busy due to high demand. Please wait a few seconds and click Try Again.';
    statusCode = 503;
  }

  return Object.assign(new Error(message), { statusCode });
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
    input.task === 'deep_scan' ||
    input.task === 'reply_client' ||
    input.task === 'translate_bn'
      ? input.task
      : 'rewrite';
  const tone: AiTone =
    input.tone === 'friendly' || input.tone === 'concise' ? input.tone : 'professional';
  const language: AiLanguage = input.language === 'bn' ? 'bn' : 'en';

  const ai = getGeminiClient();
  const systemInstruction = buildSystemInstruction(task, tone, language);

  const responseSchema = {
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
  };

  const attempts: Array<{ model: string; thinkingLevel: ThinkingLevel; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 800 },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayMs: 500 },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayMs: 1200 },
  ];

  let responseText = '';
  let lastError: unknown = null;

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: `Analyze and process this message:\n\n"""\n${trimmed}\n"""`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      responseText = (response.text ?? '').trim();
      if (responseText) {
        lastError = null;
        break;
      }
    } catch (err: unknown) {
      lastError = err;
      if (!isTransientError(err)) {
        throw normalizeGeminiError(err);
      }
    }
  }

  if (lastError) {
    throw normalizeGeminiError(lastError);
  }

  if (!responseText) {
    throw new Error('Empty response received from Gemini model.');
  }

  const parsed = JSON.parse(responseText) as Partial<AiAnalysisResponse>;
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
