import { Resend } from 'resend';
import {
  validateContactPayload,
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

function buildAdminEmailHtml(
  data: ValidatedContactPayload,
  submittedAt: string,
): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = data.phone ? escapeHtml(data.phone) : 'Nem adott meg';
  const safeService = escapeHtml(data.service);
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, '<br />');

  return `<!doctype html>
<html lang="hu">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Új ajánlatkérés — Lecsebo Kft.</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#f2f0e9;font-family:'DM Sans',Arial,Helvetica,sans-serif;color:#20231f;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;margin:0 auto;background-color:#ffffff;border:1px solid #d9d6cc;">
      <tr>
        <td style="padding:28px 32px;background-color:#20231f;color:#f8f7f2;">
          <div style="font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#e2a486;font-weight:700;margin-bottom:10px;">
            LECSEBO KFT. · WEBOLDAL AJÁNLATKÉRÉS
          </div>
          <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:600;color:#ffffff;">
            Új megkeresés érkezett
          </h1>
          <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.72);">
            ${escapeHtml(submittedAt)}
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
            <tr>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;width:150px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                Név
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;font-size:15px;color:#20231f;font-weight:600;">
                ${safeName}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                E-mail cím
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;font-size:15px;color:#20231f;">
                <a href="mailto:${safeEmail}" style="color:#bd6848;text-decoration:none;font-weight:600;">${safeEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                Telefonszám
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;font-size:15px;color:#20231f;">
                ${safePhone}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#73756d;font-weight:700;">
                Szolgáltatás
              </td>
              <td style="padding:12px 0;border-bottom:1px solid #e8e5dc;font-size:15px;color:#20231f;font-weight:600;">
                ${safeService}
              </td>
            </tr>
          </table>

          <div style="margin-top:24px;padding:20px 22px;background-color:#f2f0e9;border-left:3px solid #bd6848;">
            <div style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#73756d;font-weight:700;margin-bottom:10px;">
              Projekt rövid leírása
            </div>
            <div style="font-size:15px;line-height:1.7;color:#20231f;">
              ${safeMessage}
            </div>
          </div>

          <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#73756d;">
            A válasz gombra kattintva közvetlenül <strong>${safeName}</strong> (${safeEmail}) címére tudsz válaszolni.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px;background-color:#e8e5dc;font-size:11px;color:#73756d;">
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
  return [
    'ÚJ AJÁNLATKÉRÉS — LECSEBO KFT.',
    `Időpont: ${submittedAt}`,
    '',
    `Név: ${data.name}`,
    `E-mail: ${data.email}`,
    `Telefonszám: ${data.phone || 'Nem adott meg'}`,
    `Szolgáltatás: ${data.service}`,
    '',
    'Projekt rövid leírása:',
    data.message,
  ].join('\n');
}

function buildAutoReplyHtml(data: ValidatedContactPayload): string {
  const safeName = escapeHtml(data.name);
  const safeService = escapeHtml(data.service);

  return `<!doctype html>
<html lang="hu">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Köszönjük megkeresését — Lecsebo Kft.</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#f2f0e9;font-family:'DM Sans',Arial,Helvetica,sans-serif;color:#20231f;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #d9d6cc;">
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
    </table>
  </body>
</html>`;
}

export async function handleContactSubmission(
  rawPayload: unknown,
  env: ContactEnv,
): Promise<ContactHandlerResult> {
  const validation = validateContactPayload(rawPayload);

  if (!validation.ok) {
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
        message: 'Köszönjük a megkeresést! Hamarosan felvesszük veled a kapcsolatot.',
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

  try {
    const resend = new Resend(apiKey);

    const { data: emailResult, error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: data.email,
      subject: `Új ajánlatkérés – ${data.service} (${data.name})`,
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
          text: `Kedves ${data.name}!\n\nKöszönjük, hogy felvette velünk a kapcsolatot (${data.service}). Hamarosan jelentkezünk.\n\nÜdvözlettel,\nLecsebo Kft.`,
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
