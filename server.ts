import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import requestsHandler from './api/requests.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));

  // Ensure malformed JSON / oversized bodies on /api routes return clean JSON
  app.use(
    (
      err: Error & { status?: number; type?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api/')) {
        const status = err.type === 'entity.too.large' ? 413 : err.status || 400;
        res.status(status).json({
          success: false,
          error:
            status === 413
              ? 'Request payload is too large.'
              : 'Malformed JSON body.',
        });
        return;
      }
      next(err);
    }
  );

  // Mount the exact same Vercel Serverless API route for local preview & testing
  app.all('/api/requests', (req, res) => {
    void requestsHandler(req, res);
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YouBeeForge server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
