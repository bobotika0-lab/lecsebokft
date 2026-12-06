import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  handleContactSubmission,
  INVALID_JSON_BODY,
  JSON_RESPONSE_HEADERS,
  MAX_CONTACT_BODY_BYTES,
  METHOD_NOT_ALLOWED_BODY,
  PAYLOAD_TOO_LARGE_BODY,
  type ContactEnv,
  type ReadJsonBodyResult,
} from './shared/contact-handler';

function parseDevVars(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf-8');
  const vars: Record<string, string> = {};

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    vars[key] = value;
  }

  return vars;
}

function sendJsonResponse(
  res: ServerResponse,
  statusCode: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
): void {
  res.statusCode = statusCode;
  for (const [key, value] of Object.entries(JSON_RESPONSE_HEADERS)) {
    res.setHeader(key, value);
  }
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      res.setHeader(key, value);
    }
  }
  res.end(JSON.stringify(body));
}

function readNodeJsonBodyWithLimit(
  req: IncomingMessage,
  maxBytes: number = MAX_CONTACT_BODY_BYTES,
): Promise<ReadJsonBodyResult> {
  return new Promise((resolve) => {
    const contentLengthHeader = req.headers['content-length'];
    if (typeof contentLengthHeader === 'string') {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
        req.resume();
        resolve({ status: 'too_large' });
        return;
      }
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let tooLarge = false;
    let settled = false;

    const finish = (result: ReadJsonBodyResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on('data', (chunk: Buffer | string) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf-8') : chunk;
      totalBytes += buf.byteLength;

      if (totalBytes > maxBytes) {
        tooLarge = true;
        chunks.length = 0;
        if (totalBytes > maxBytes * 4) {
          req.pause();
          finish({ status: 'too_large' });
        }
        return;
      }

      if (!tooLarge) {
        chunks.push(buf);
      }
    });

    req.on('end', () => {
      if (tooLarge) {
        finish({ status: 'too_large' });
        return;
      }
      if (totalBytes === 0) {
        finish({ status: 'invalid_json' });
        return;
      }
      try {
        const raw = Buffer.concat(chunks, totalBytes).toString('utf-8');
        const data: unknown = JSON.parse(raw);
        finish({ status: 'ok', data });
      } catch {
        finish({ status: 'invalid_json' });
      }
    });

    req.on('error', () => {
      finish({ status: 'invalid_json' });
    });
  });
}

/**
 * Mirrors the serverless `/api/contact` endpoint (`api/contact.ts` on Vercel,
 * `functions/api/contact.ts` on Cloudflare Pages) during `npm run dev`
 * so the contact form works identically in local Vite development.
 */
function localContactApiPlugin(): Plugin {
  return {
    name: 'lecsebo-local-contact-api',
    configureServer(server) {
      server.middlewares.use('/api/contact', async (req, res, next) => {
        if (!req.method) {
          next();
          return;
        }

        if (req.method !== 'POST') {
          sendJsonResponse(res, 405, METHOD_NOT_ALLOWED_BODY, {
            Allow: 'POST',
          });
          return;
        }

        const parsed = await readNodeJsonBodyWithLimit(
          req,
          MAX_CONTACT_BODY_BYTES,
        );

        if (parsed.status === 'too_large') {
          sendJsonResponse(res, 413, PAYLOAD_TOO_LARGE_BODY, {
            Connection: 'close',
          });
          return;
        }

        if (parsed.status !== 'ok') {
          sendJsonResponse(res, 400, INVALID_JSON_BODY);
          return;
        }

        const localEnv = {
          ...parseDevVars(path.resolve(process.cwd(), '.env.local')),
          ...parseDevVars(path.resolve(process.cwd(), '.dev.vars')),
        };
        const env: ContactEnv = {
          RESEND_API_KEY: localEnv.RESEND_API_KEY ?? process.env.RESEND_API_KEY,
          CONTACT_TO_EMAIL:
            localEnv.CONTACT_TO_EMAIL ?? process.env.CONTACT_TO_EMAIL,
          CONTACT_FROM_EMAIL:
            localEnv.CONTACT_FROM_EMAIL ?? process.env.CONTACT_FROM_EMAIL,
          SEND_AUTO_REPLY:
            localEnv.SEND_AUTO_REPLY ?? process.env.SEND_AUTO_REPLY,
        };

        const result = await handleContactSubmission(parsed.data, env);
        sendJsonResponse(res, result.status, result.body);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localContactApiPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, '/');
          if (!normalizedId.includes('/node_modules/')) {
            return undefined;
          }
          if (
            normalizedId.includes('/node_modules/react/') ||
            normalizedId.includes('/node_modules/react-dom/') ||
            normalizedId.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (
            normalizedId.includes('/node_modules/framer-motion/') ||
            normalizedId.includes('/node_modules/motion-dom/') ||
            normalizedId.includes('/node_modules/motion-utils/')
          ) {
            return 'vendor-motion';
          }
          if (normalizedId.includes('/node_modules/lucide-react/')) {
            return 'vendor-icons';
          }
          return undefined;
        },
      },
    },
  },
});
