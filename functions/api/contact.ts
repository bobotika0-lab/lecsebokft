import type { PagesFunction } from '@cloudflare/workers-types';
import {
  handleContactSubmission,
  INVALID_JSON_BODY,
  JSON_RESPONSE_HEADERS,
  MAX_CONTACT_BODY_BYTES,
  METHOD_NOT_ALLOWED_BODY,
  PAYLOAD_TOO_LARGE_BODY,
  readJsonBodyWithLimit,
  type ContactEnv,
} from '../../shared/contact-handler';

export const onRequestPost: PagesFunction<ContactEnv> = async (context) => {
  const parsed = await readJsonBodyWithLimit(
    context.request,
    MAX_CONTACT_BODY_BYTES,
  );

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

  const result = await handleContactSubmission(parsed.data, context.env);

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: JSON_RESPONSE_HEADERS,
  });
};

export const onRequest: PagesFunction<ContactEnv> = async () => {
  return new Response(JSON.stringify(METHOD_NOT_ALLOWED_BODY), {
    status: 405,
    headers: { ...JSON_RESPONSE_HEADERS, Allow: 'POST' },
  });
};
