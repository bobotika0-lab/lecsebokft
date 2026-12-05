import {
  handleContactSubmission,
  type ContactEnv,
} from '../shared/contact-handler.js';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
      return new Response(
        JSON.stringify({
          ok: false,
          code: 'BAD_REQUEST',
          message: 'Ez a végpont kizárólag POST kéréseket fogad.',
        }),
        { status: 405, headers: { ...JSON_HEADERS, Allow: 'POST' } },
      );
    }

    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      return new Response(
        JSON.stringify({
          ok: false,
          code: 'BAD_REQUEST',
          message: 'Hibás kérésformátum (JSON szükséges).',
        }),
        { status: 400, headers: JSON_HEADERS },
      );
    }

    const env: ContactEnv = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
      CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
      SEND_AUTO_REPLY: process.env.SEND_AUTO_REPLY,
    };

    const result = await handleContactSubmission(payload, env);

    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: JSON_HEADERS,
    });
  },
};
