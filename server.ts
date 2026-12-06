import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import requestsHandler from './api/requests.ts';
import settingsHandler from './api/settings.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseCliFlag(flagName: string): string | undefined {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === flagName && args[i + 1]) return args[i + 1];
    if (arg.startsWith(`${flagName}=`)) return arg.slice(flagName.length + 1);
  }
  return undefined;
}

const PORT = Number(parseCliFlag('--port') || process.env.PORT) || 3000;
const HOST = parseCliFlag('--host') || '0.0.0.0';
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));

  // Ensure malformed JSON / oversized bodies on /api routes return clean JSON
  app.use(
    (
      err: Error & { status?: number; type?: string },
      req: Request,
      res: Response,
      next: NextFunction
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

  // Instant health check endpoint
  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  // Mount the exact same Vercel Serverless API routes for local preview & testing
  app.all('/api/requests', (req, res) => {
    void requestsHandler(req, res);
  });

  app.all('/api/settings', (req, res) => {
    void settingsHandler(req, res);
  });

  let closeVite: (() => Promise<void>) | null = null;

  if (!isProduction) {
    // Initialize Vite concurrently while Express binds port 3000 immediately so
    // cold-start health checks never time out waiting for Vite startup.
    const vitePromise = (async () => {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          allowedHosts: true,
          hmr: process.env.DISABLE_HMR !== 'true',
          watch: process.env.DISABLE_HMR === 'true' ? null : {},
        },
        appType: 'spa',
      });
      closeVite = () => vite.close();
      return vite;
    })();

    // Prevent unhandled rejection crashes during background Vite boot
    vitePromise.catch((err) => {
      console.error('Vite middleware initialization failed:', err);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`YouBeeForge server running on http://${HOST}:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      if (closeVite) {
        void closeVite().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

void startServer();
