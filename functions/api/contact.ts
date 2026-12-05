import type { PagesFunction } from '@cloudflare/workers-types';
import {
  handleContactSubmission,
  type ContactEnv,
} from '../../shared/contact-handler';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

export const onRequestPost: PagesFunction<ContactEnv> = async (context) => {
  let payload: unknown;

  try {
    payload = await context.request.json();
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

  const result = await handleContactSubmission(payload, context.env);

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: JSON_HEADERS,
  });
};

export const onRequestGet: PagesFunction<ContactEnv> = async () => {
  return new Response(
    JSON.stringify({
      ok: false,
      code: 'BAD_REQUEST',
      message: 'Ez a végpont kizárólag POST kéréseket fogad.',
    }),
    { status: 405, headers: { ...JSON_HEADERS, Allow: 'POST' } },
  );
};
