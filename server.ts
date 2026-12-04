import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_COLAB_ID = '1AoOCKLKGSgQpVHHsrXfm5XkAhipo7RjY';
const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{10,120}$/;

function extractColabId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (DRIVE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const allowedHosts = ['colab.research.google.com', 'drive.google.com'];
    if (!allowedHosts.includes(parsed.hostname)) {
      return null;
    }
    const driveMatch = parsed.pathname.match(/\/(?:drive|file\/d)\/([a-zA-Z0-9_-]{10,120})/);
    if (driveMatch?.[1]) {
      return driveMatch[1];
    }
    const idParam = parsed.searchParams.get('id');
    if (idParam && DRIVE_ID_REGEX.test(idParam)) {
      return idParam;
    }
  } catch {
    return null;
  }
  return null;
}

interface StoredResultsPayload {
  uploadedAt: string;
  source: string;
  rows: Record<string, unknown>[];
  metadata?: Record<string, unknown>;
}

let latestColabResults: StoredResultsPayload | null = null;

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/colab/fetch', async (req, res) => {
    const rawTarget = typeof req.query.url === 'string' && req.query.url.trim()
      ? req.query.url
      : DEFAULT_COLAB_ID;

    const driveId = extractColabId(rawTarget);
    if (!driveId) {
      res.status(400).json({
        ok: false,
        error: 'Enlace o ID de Google Colab inválido. Verifica que pertenezca a colab.research.google.com o drive.google.com.',
      });
      return;
    }

    const downloadUrl = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}`;

    try {
      const response = await fetch(downloadUrl, {
        headers: {
          'User-Agent': 'Saber11-Medellin-Portal/1.0',
          Accept: 'application/json, text/plain, */*',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(12000),
      });

      const contentType = response.headers.get('content-type') || '';
      const bodyText = await response.text();

      if (!response.ok || contentType.includes('text/html') || bodyText.trimStart().startsWith('<!DOCTYPE') || bodyText.trimStart().startsWith('<html')) {
        const localFallbackPath = path.resolve(__dirname, 'src/data/Proyecto_IA.ipynb');
        if (driveId === DEFAULT_COLAB_ID && fs.existsSync(localFallbackPath)) {
          const localNotebook = JSON.parse(fs.readFileSync(localFallbackPath, 'utf8'));
          res.json({
            ok: true,
            driveId,
            colabUrl: `https://colab.research.google.com/drive/${driveId}`,
            fetchedAt: new Date().toISOString(),
            notebook: localNotebook,
          });
          return;
        }
        res.status(200).json({
          ok: false,
          requiresAuth: true,
          driveId,
          message: 'El cuaderno está protegido o requiere inicio de sesión en Google. En Colab usa Archivo → Descargar → Descargar .ipynb y cárgalo directamente aquí.',
        });
        return;
      }

      const parsed = JSON.parse(bodyText);
      if (!parsed || !Array.isArray(parsed.cells)) {
        res.status(422).json({
          ok: false,
          driveId,
          error: 'El archivo descargado no tiene estructura válida de cuaderno Jupyter (.ipynb).',
        });
        return;
      }

      res.json({
        ok: true,
        driveId,
        colabUrl: `https://colab.research.google.com/drive/${driveId}`,
        fetchedAt: new Date().toISOString(),
        notebook: parsed,
      });
    } catch (err) {
      const localFallbackPath = path.resolve(__dirname, 'src/data/Proyecto_IA.ipynb');
      if (driveId === DEFAULT_COLAB_ID && fs.existsSync(localFallbackPath)) {
        const localNotebook = JSON.parse(fs.readFileSync(localFallbackPath, 'utf8'));
        res.json({
          ok: true,
          driveId,
          colabUrl: `https://colab.research.google.com/drive/${driveId}`,
          fetchedAt: new Date().toISOString(),
          notebook: localNotebook,
        });
        return;
      }
      const message = err instanceof Error ? err.message : 'Error de red al consultar Colab';
      res.status(502).json({
        ok: false,
        requiresAuth: true,
        driveId,
        error: `No fue posible descargar automáticamente el cuaderno (${message}). Puedes descargarlo desde Colab (Archivo → Descargar → .ipynb) y cargarlo manualmente.`,
      });
    }
  });

  app.get('/api/colab/results', (_req, res) => {
    res.json({
      ok: true,
      data: latestColabResults,
    });
  });

  app.post('/api/colab/results', (req, res) => {
    const body = req.body;
    if (!body || !Array.isArray(body.rows)) {
      res.status(400).json({
        ok: false,
        error: 'Se esperaba un objeto JSON con el arreglo "rows".',
      });
      return;
    }

    latestColabResults = {
      uploadedAt: new Date().toISOString(),
      source: typeof body.source === 'string' ? body.source : 'Google Colab',
      rows: body.rows.slice(0, 500),
      metadata: typeof body.metadata === 'object' && body.metadata !== null ? body.metadata : undefined,
    };

    res.json({
      ok: true,
      count: latestColabResults.rows.length,
      uploadedAt: latestColabResults.uploadedAt,
    });
  });

  app.delete('/api/colab/results', (_req, res) => {
    latestColabResults = null;
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
