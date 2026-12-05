import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  handleContactSubmission,
  type ContactEnv,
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

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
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
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Allow', 'POST');
          res.end(
            JSON.stringify({
              ok: false,
              code: 'BAD_REQUEST',
              message: 'Ez a végpont kizárólag POST kéréseket fogad.',
            }),
          );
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

        try {
          const payload = await readJsonBody(req);
          const result = await handleContactSubmission(payload, env);
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(result.body));
        } catch {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              ok: false,
              code: 'BAD_REQUEST',
              message: 'Hibás kérésformátum (JSON szükséges).',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localContactApiPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
