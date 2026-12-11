import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { runAiAnalysis } from './server/aiService.ts';
import type { AiAnalysisRequest } from './server/aiService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai/analyze', async (req, res) => {
    try {
      const body = (req.body ?? {}) as AiAnalysisRequest;
      const result = await runAiAnalysis(body);
      res.status(200).json(result);
    } catch (err: unknown) {
      const errorObj = err as { statusCode?: number; status?: number; message?: string };
      const status = errorObj?.statusCode || errorObj?.status || 500;
      const message =
        errorObj?.message || 'Unable to process AI analysis right now. Please try again.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer();
