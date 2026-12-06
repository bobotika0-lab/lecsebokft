import {
  handleContactSubmission,
  INVALID_JSON_BODY,
  JSON_RESPONSE_HEADERS,
  MAX_CONTACT_BODY_BYTES,
  METHOD_NOT_ALLOWED_BODY,
  PAYLOAD_TOO_LARGE_BODY,
  readJsonBodyWithLimit,
  type ContactEnv,
} from '../shared/contact-handler.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify(METHOD_NOT_ALLOWED_BODY), {
        status: 405,
        headers: { ...JSON_RESPONSE_HEADERS, Allow: 'POST' },
      });
    }

    const parsed = await readJsonBodyWithLimit(request, MAX_CONTACT_BODY_BYTES);

    if (parsed.status === 'too_large') {
      return new Response(JSON.stringify(PAYLOAD_TOO_LARGE_BODY), {
        status: 413,
        headers: JSON_RESPONSE_HEADERS,
      });
    }

    if (parsed.status !== 'ok') {
      return new Response(JSON.stringify(INVALID_JSON_BODY), {
        status: 400,
        headers: JSON_RESPONSE_HEADERS,
      });
    }

    const env: ContactEnv = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
      CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
      SEND_AUTO_REPLY: process.env.SEND_AUTO_REPLY,
    };

    const result = await handleContactSubmission(parsed.data, env);

    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: JSON_RESPONSE_HEADERS,
    });
  },
};
