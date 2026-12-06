import { Resend } from 'resend';
import {
  isContactValidationSuccess,
  validateContactPayload,
  type ContactApiError,
  type ContactApiResponse,
  type ValidatedContactPayload,
} from './contact.js';

export interface ContactEnv {
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  SEND_AUTO_REPLY?: string;
}

export interface ContactHandlerResult {
  status: number;
  body: ContactApiResponse;
}

export interface BodyReadableRequest {
  headers: {
    get(name: string): string | null;
  };
  body: {
    getReader(): {
      read(): Promise<{ done: boolean; value?: Uint8Array }>;
      cancel(reason?: unknown): Promise<unknown>;
    };
  } | null;
  text(): Promise<string>;
}

export type ReadJsonBodyResult =
  | { status: 'ok'; data: unknown }
  | { status: 'too_large' }
  | { status: 'invalid_json' };

/** Maximum accepted JSON payload size for POST /api/contact (16 KB). */
export const MAX_CONTACT_BODY_BYTES = 16 * 1024;

export const JSON_RESPONSE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export const METHOD_NOT_ALLOWED_BODY: ContactApiError = {
  ok: false,
  code: 'BAD_REQUEST',
  message: 'Ez a végpont kizárólag POST kéréseket fogad.',
};

export const INVALID_JSON_BODY: ContactApiError = {
  ok: false,
  code: 'BAD_REQUEST',
  message: 'Hibás kérésformátum (JSON szükséges).',
};

export const PAYLOAD_TOO_LARGE_BODY: ContactApiError = {
  ok: false,
  code: 'PAYLOAD_TOO_LARGE',
  message:
    'A beküldött kérés túl nagy méretű (maximum 16 KB engedélyezett). Kérjük, rövidítsd az üzenetet.',
};

const DEFAULT_TO_EMAIL = 'lecsebokft@gmail.com';
const DEFAULT_FROM_EMAIL = 'Lecsebo Kft. Weboldal <onboarding@resend.dev>';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips CR/LF and ASCII control characters from user-supplied text before
 * placing it into email headers (e.g. Subject) to prevent header injection.
 */
export function sanitizeEmailHeaderValue(value: string): string {
  return value
    .replace(/[\r\n\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Reads and parses a JSON request body while strictly enforcing a byte limit
 * both via `Content-Length` pre-check and streaming byte count so oversized
 * payloads cannot exhaust memory in Vercel Functions or Cloudflare Workers.
 */
export async function readJsonBodyWithLimit(
  request: BodyReadableRequest,
  maxBytes: number = MAX_CONTACT_BODY_BYTES,
): Promise<ReadJsonBodyResult> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return { status: 'too_large' };
    }
  }

  let rawText: string;

  if (request.body) {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const chunkResult = await reader.read();
        if (chunkResult.done) {
          break;
        }
        const value = chunkResult.value;
        if (!value || value.byteLength === 0) {
          continue;
        }

        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return { status: 'too_large' };
        }

        chunks.push(value);
      }
    } catch {
      return { status: 'invalid_json' };
    }

    if (totalBytes === 0) {
      return { status: 'invalid_json' };
    }

    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }

    rawText = new TextDecoder('utf-8').decode(merged);
  } else {
    try {
      rawText = await request.text();
    } catch {
      return { status: 'invalid_json' };
    }

    if (!rawText) {
      return { status: 'invalid_json' };
    }

    const encodedLength = new TextEncoder().encode(rawText).byteLength;
    if (encodedLength > maxBytes) {
      return { status: 'too_large' };
    }
  }

  try {
    const data: unknown = JSON.parse(rawText);
    return { status: 'ok', data };
  } catch {
    return { status: 'invalid_json' };
  }
}

function formatBudapestTimestamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat('hu-HU', {
      dateStyle: 'long',
      timeStyle: 'short',
      timeZone: 'Europe/Budapest',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

/**
 * Formats multi-line messages and bulleted price-calculator summaries into
 * clean, email-client-safe HTML paragraphs and structured summary rows.
 */
function formatMessageHtml(rawMessage: string): string {
  const lines = rawMessage.replace(/\r\n?/g, '\n').split('\n');
  const blocks: string[] = [];
  let paragraphLines: string[] = [];
  let bulletLines: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    const html = paragraphLines.map((line) => escapeHtml(line)).join('<br />');
    blocks.push(
      `<p style="margin:0 0 12px;font-size:15px;line-height:1.7;color:#20231f;">${html}</p>`,
    );
    paragraphLines = [];
  };

  const flushBullets = () => {
    if (bulletLines.length === 0) return;
    const rows = bulletLines
      .map((item, idx) => {
        const borderStyle =
          idx < bulletLines.length - 1
            ? 'border-bottom:1px solid #e4e1d7;'
            : '';
        const colonIdx = item.indexOf(':');
        if (colonIdx > 0 && colonIdx < 48) {
          const label = escapeHtml(item.slice(0, colonIdx).trim());
          const val = escapeHtml(item.slice(colonIdx + 1).trim());
          return `<tr>
              <td style="padding:7px 10px 7px 0;${borderStyle}vertical-align:top;width:14px;color:#bd6848;font-weight:700;font-size:14px;line-height:1.5;">&bull;</td>
              <td style="padding:7px 0;${borderStyle}vertical-align:top;font-size:14px;line-height:1.55;color:#20231f;">
                <strong style="color:#4f524b;font-weight:600;">${label}:</strong> ${val}
              </td>
            </tr>`;
        }
        return `<tr>
            <td style="padding:7px 10px 7px 0;${borderStyle}vertical-align:top;width:14px;color:#bd6848;font-weight:700;font-size:14px;line-height:1.5;">&bull;</td>
            <td style="padding:7px 0;${borderStyle}vertical-align:top;font-size:14px;line-height:1.55;color:#20231f;">${escapeHtml(item)}</td>
          </tr>`;
      })
      .join('');

    blocks.push(
      `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:6px 0 14px;border-collapse:collapse;background-color:#ffffff;border:1px solid #e4e1d7;">
        <tr>
          <td style="padding:8px 14px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
              ${rows}
            </table>
          </td>
        </tr>
      </table>`,
    );
    bulletLines = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) {
      flushParagraph();
      flushBullets();
      continue;
    }

    const bulletMatch = trimmed.match(/^(?:•|-|\*)\s+(.+)$/);
    if (bulletMatch && bulletMatch[1]) {
      flushParagraph();
      bulletLines.push(bulletMatch[1].trim());
    } else {
      flushBullets();
      paragraphLines.push(rawLine.trimEnd());
    }
  }

  flushParagraph();
  flushBullets();

  if (blocks.length === 0) {
    return '';
  }

  const lastIndex = blocks.length - 1;
  blocks[lastIndex] = blocks[lastIndex]
    .replace('margin:0 0 12px;', 'margin:0;')
    .replace('margin:6px 0 14px;', 'margin:6px 0 0;');

  return blocks.join('\n');
}

function buildAdminEmailHtml(
  data: ValidatedContactPayload,
  submittedAt: string,
): string {
  const safeName = escapeHtml(sanitizeEmailHeaderValue(data.name));
  const safeEmail = escapeHtml(data.email);
  const safeService = escapeHtml(sanitizeEmailHeaderValue(data.service));
  const phoneDial = data.phone.replace(/[^\d+]/g, '');
  const safePhoneCell = data.phone
    ? phoneDial.length >= 6
      ? `<a href="tel:${escapeHtml(phoneDial)}" style="color:#20231f;text-decoration:none;font-weight:600;">${escapeHtml(data.phone)}</a>`
      : escapeHtml(data.phone)
    : '<span style="color:#73756d;">Nem adott meg</span>';
  const formattedMessage = formatMessageHtml(data.message);
  const preheader = escapeHtml(
    `${sanitizeEmailHeaderValue(data.service)} — ${sanitizeEmailHeaderValue(data.name)} (${data.email})`,
  );

  return `<!doctype html>
<html lang="hu">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Új ajánlatkérés — Lecsebo Kft.</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#f2f0e9;font-family:'DM Sans',Arial,Helvetica,sans-serif;color:#20231f;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
      ${preheader}
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;margin:0 auto;background-color:#ffffff;border:1px solid #d9d6cc;border-collapse:collapse;">
      <tr>
        <td style="padding:28px 32px;background-color:#20231f;color:#f8f7f2;">
          <div style="font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#e2a486;font-weight:700;margin-bottom:10px;">
            LECSEBO KFT. · WEBOLDAL AJÁNLATKÉRÉS
          </div>
          <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:600;color:#ffffff;">
            Új megkeresés érkezett
          </h1>
          <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.74);">
            ${escapeHtml(submittedAt)}
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
            <tr>
              <td style="padding:12px 12px 12px 0;border-bottom:1px solid #e8e5dc;width:144px;vertical-align:top;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                Név
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;vertical-align:top;font-size:15px;color:#20231f;font-weight:600;word-break:break-word;">
                ${safeName}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 12px 12px 0;border-bottom:1px solid #e8e5dc;vertical-align:top;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                E-mail cím
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;vertical-align:top;font-size:15px;color:#20231f;word-break:break-word;">
                <a href="mailto:${safeEmail}" style="color:#bd6848;text-decoration:none;font-weight:600;">${safeEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 12px 12px 0;border-bottom:1px solid #e8e5dc;vertical-align:top;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                Telefonszám
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;vertical-align:top;font-size:15px;color:#20231f;">
                ${safePhoneCell}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 12px 12px 0;border-bottom:1px solid #e8e5dc;vertical-align:top;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                Szolgáltatás
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;vertical-align:top;font-size:15px;color:#20231f;font-weight:600;">
                ${safeService}
              </td>
            </tr>
          </table>

          <div style="margin-top:24px;padding:20px 22px;background-color:#f2f0e9;border-left:3px solid #bd6848;word-break:break-word;">
            <div style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#73756d;font-weight:700;margin-bottom:12px;">
              Projekt rövid leírása
            </div>
            ${formattedMessage}
          </div>

          <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#73756d;">
            A válasz gombra kattintva közvetlenül <strong>${safeName}</strong> (${safeEmail}) címére tudsz válaszolni.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px;background-color:#e8e5dc;font-size:11px;color:#5f625a;">
          Lecsebo Kft. · 2870 Kisbér, Deák Ferenc utca 40. · Automatikus értesítés a weboldalról
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildAdminEmailText(
  data: ValidatedContactPayload,
  submittedAt: string,
): string {
  const normalizedMessage = data.message.replace(/\r\n?/g, '\n').trim();
  const cleanName = sanitizeEmailHeaderValue(data.name);
  const cleanService = sanitizeEmailHeaderValue(data.service);

  return [
    'ÚJ AJÁNLATKÉRÉS — LECSEBO KFT.',
    '========================================',
    `Időpont:      ${submittedAt}`,
    `Név:          ${cleanName}`,
    `E-mail:       ${data.email}`,
    `Telefonszám:  ${data.phone || 'Nem adott meg'}`,
    `Szolgáltatás: ${cleanService}`,
    '',
    'PROJEKT RÖVID LEÍRÁSA:',
    '----------------------------------------',
    normalizedMessage,
    '----------------------------------------',
    'Lecsebo Kft. · 2870 Kisbér, Deák Ferenc utca 40.',
  ].join('\n');
}

function buildAutoReplyHtml(data: ValidatedContactPayload): string {
  const safeName = escapeHtml(sanitizeEmailHeaderValue(data.name));
  const safeService = escapeHtml(sanitizeEmailHeaderValue(data.service));
  const preheader = escapeHtml(
    `Köszönjük megkeresését (${sanitizeEmailHeaderValue(data.service)}) — hamarosan visszajelzünk.`,
  );

  return `<!doctype html>
<html lang="hu">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Köszönjük megkeresését — Lecsebo Kft.</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#f2f0e9;font-family:'DM Sans',Arial,Helvetica,sans-serif;color:#20231f;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
      ${preheader}
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #d9d6cc;border-collapse:collapse;">
      <tr>
        <td style="padding:28px 32px;background-color:#20231f;color:#f8f7f2;">
          <div style="font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#e2a486;font-weight:700;margin-bottom:8px;">
            LECSEBO KFT. · KISBÉR
          </div>
          <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:600;color:#ffffff;">
            Megkaptuk az ajánlatkérését
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;font-size:15px;line-height:1.75;color:#20231f;">
          <p style="margin:0 0 16px;">Kedves ${safeName}!</p>
          <p style="margin:0 0 16px;">
            Köszönjük, hogy felvette velünk a kapcsolatot a(z) <strong>${safeService}</strong> témakörben. Üzenetét rögzítettük, és hamarosan visszajelzünk a megadott elérhetőségeken.
          </p>
          <p style="margin:0;">
            Üdvözlettel,<br />
            <strong>Lecsebo Kft.</strong><br />
            <span style="font-size:13px;color:#73756d;">2870 Kisbér, Deák Ferenc utca 40. · lecsebokft@gmail.com</span>
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 32px;background-color:#e8e5dc;font-size:11px;color:#5f625a;">
          Lecsebo Kft. · Építőipari kivitelezés Kisbéren és környékén
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildAutoReplyText(data: ValidatedContactPayload): string {
  const cleanName = sanitizeEmailHeaderValue(data.name);
  const cleanService = sanitizeEmailHeaderValue(data.service);

  return [
    `Kedves ${cleanName}!`,
    '',
    `Köszönjük, hogy felvette velünk a kapcsolatot a(z) ${cleanService} témakörben. Üzenetét rögzítettük, és hamarosan visszajelzünk a megadott elérhetőségeken.`,
    '',
    'Üdvözlettel,',
    'Lecsebo Kft.',
    '2870 Kisbér, Deák Ferenc utca 40.',
    'lecsebokft@gmail.com',
  ].join('\n');
}

export async function handleContactSubmission(
  rawPayload: unknown,
  env: ContactEnv,
): Promise<ContactHandlerResult> {
  const validation = validateContactPayload(rawPayload);

  if (!isContactValidationSuccess(validation)) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: validation.message,
        errors: validation.errors,
      },
    };
  }

  const data = validation.data;

  // Silently acknowledge honeypot submissions without sending email
  if (data.isSpam) {
    return {
      status: 200,
      body: {
        ok: true,
        message:
          'Köszönjük a megkeresést! Hamarosan felvesszük veled a kapcsolatot.',
      },
    };
  }

  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey || apiKey.startsWith('re_xxxx')) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'MISSING_API_KEY',
        message:
          'Az online üzenetküldés még aktiválás alatt áll. Kérjük, írj közvetlenül a lecsebokft@gmail.com címre.',
      },
    };
  }

  const toEmail = (env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL)
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  const fromEmail = env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const sendAutoReply = env.SEND_AUTO_REPLY?.trim().toLowerCase() === 'true';

  const submittedAt = formatBudapestTimestamp(new Date());
  const safeSubjectService = sanitizeEmailHeaderValue(data.service);
  const safeSubjectName = sanitizeEmailHeaderValue(data.name);

  try {
    const resend = new Resend(apiKey);

    const { data: emailResult, error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: data.email,
      subject: `Új ajánlatkérés – ${safeSubjectService} (${safeSubjectName})`,
      html: buildAdminEmailHtml(data, submittedAt),
      text: buildAdminEmailText(data, submittedAt),
    });

    if (error) {
      console.error('[Resend error]', error);
      return {
        status: 502,
        body: {
          ok: false,
          code: 'EMAIL_FAILED',
          message:
            'Az üzenet kézbesítése jelenleg nem sikerült. Kérjük, próbáld meg újra, vagy írj közvetlenül a lecsebokft@gmail.com címre.',
        },
      };
    }

    if (sendAutoReply) {
      await resend.emails
        .send({
          from: fromEmail,
          to: [data.email],
          replyTo: toEmail[0] ?? DEFAULT_TO_EMAIL,
          subject: 'Köszönjük megkeresését — Lecsebo Kft.',
          html: buildAutoReplyHtml(data),
          text: buildAutoReplyText(data),
        })
        .catch((autoReplyErr: unknown) => {
          console.warn('[Resend auto-reply warning]', autoReplyErr);
        });
    }

    return {
      status: 200,
      body: {
        ok: true,
        id: emailResult?.id,
        message:
          'Köszönjük a megkeresést! Üzeneted sikeresen megérkezett, hamarosan jelentkezünk.',
      },
    };
  } catch (err: unknown) {
    console.error('[Contact handler exception]', err);
    return {
      status: 500,
      body: {
        ok: false,
        code: 'EMAIL_FAILED',
        message:
          'Váratlan hiba történt a küldés során. Kérjük, próbáld meg újra később, vagy írj a lecsebokft@gmail.com címre.',
      },
    };
  }
}
