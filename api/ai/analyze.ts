import type { IncomingMessage, ServerResponse } from 'http';
import { runAiAnalysis } from '../../server/aiService.ts';
import type { AiAnalysisRequest } from '../../server/aiService.ts';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

async function readJsonBody(req: VercelRequest): Promise<AiAnalysisRequest> {
  if (req.body && typeof req.body === 'object') {
    return req.body as AiAnalysisRequest;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as AiAnalysisRequest;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as AiAnalysisRequest) : ({} as AiAnalysisRequest);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await runAiAnalysis(body);
    res.status(200).json(result);
  } catch (err: unknown) {
    const errorObj = err as { statusCode?: number; status?: number; message?: string };
    const status = errorObj?.statusCode || errorObj?.status || 500;
    const message =
      errorObj?.message || 'Unable to process AI analysis right now. Please try again.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
}
