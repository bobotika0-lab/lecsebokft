export const SERVICE_OPTIONS = [
  'Házépítés / generálkivitelezés',
  'Házfelújítás / bővítés',
  'Melléképület / előtető',
  'Kerítésépítés',
  'Térkövezés',
  'Homlokzati hőszigetelés',
  'Egyéb építőipari munka',
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export interface ContactFormValues {
  name: string;
  email: string;
  phone: string;
  service: ServiceOption | '';
  message: string;
  privacyAccepted: boolean;
  /** Hidden honeypot field — must stay empty */
  website: string;
}

export interface ValidatedContactPayload {
  name: string;
  email: string;
  phone: string;
  service: ServiceOption;
  message: string;
  privacyAccepted: true;
  isSpam: boolean;
}

export type ContactFieldKey =
  | 'name'
  | 'email'
  | 'phone'
  | 'service'
  | 'message'
  | 'privacyAccepted';

export type ContactFieldErrors = Partial<Record<ContactFieldKey, string>>;

export interface ContactApiSuccess {
  ok: true;
  message: string;
  id?: string;
}

export interface ContactApiError {
  ok: false;
  message: string;
  code?:
    | 'VALIDATION_ERROR'
    | 'MISSING_API_KEY'
    | 'EMAIL_FAILED'
    | 'BAD_REQUEST'
    | 'PAYLOAD_TOO_LARGE';
  errors?: ContactFieldErrors;
}

export type ContactApiResponse = ContactApiSuccess | ContactApiError;

export interface ContactValidationSuccess {
  ok: true;
  data: ValidatedContactPayload;
}

export interface ContactValidationFailure {
  ok: false;
  message: string;
  errors: ContactFieldErrors;
}

export type ContactValidationResult =
  | ContactValidationSuccess
  | ContactValidationFailure;

export function isContactValidationSuccess(
  result: ContactValidationResult,
): result is ContactValidationSuccess {
  return result.ok === true;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[0-9+\-\s()./]{6,32}$/;

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidServiceOption(value: string): value is ServiceOption {
  return (SERVICE_OPTIONS as readonly string[]).includes(value);
}

export function validateContactPayload(raw: unknown): ContactValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ok: false,
      message: 'Érvénytelen kérésformátum. Kérjük, próbáld újra.',
      errors: {},
    };
  }

  const record = raw as Record<string, unknown>;
  const name = asTrimmedString(record.name);
  const email = asTrimmedString(record.email).toLowerCase();
  const phone = asTrimmedString(record.phone);
  const service = asTrimmedString(record.service);
  const message = asTrimmedString(record.message);
  const website = asTrimmedString(record.website);
  const privacyAccepted = record.privacyAccepted === true;

  // Honeypot triggered: silently classify as spam so bots do not retry
  if (website.length > 0) {
    return {
      ok: true,
      data: {
        name: name || 'Ismeretlen',
        email: email || 'noreply@invalid.local',
        phone: '',
        service: isValidServiceOption(service) ? service : SERVICE_OPTIONS[0],
        message: message || 'Honeypot',
        privacyAccepted: true,
        isSpam: true,
      },
    };
  }

  const errors: ContactFieldErrors = {};

  if (name.length < 2) {
    errors.name = 'Kérjük, add meg a nevedet (legalább 2 karakter).';
  } else if (name.length > 120) {
    errors.name = 'A név legfeljebb 120 karakter lehet.';
  }

  if (!email) {
    errors.email = 'Kérjük, add meg az e-mail címedet.';
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Kérjük, érvényes e-mail címet adj meg.';
  }

  if (phone.length > 0 && !PHONE_PATTERN.test(phone)) {
    errors.phone = 'Kérjük, érvényes telefonszámot adj meg (pl. +36 30 123 4567).';
  }

  if (!service || !isValidServiceOption(service)) {
    errors.service = 'Kérjük, válassz egy szolgáltatást a listából.';
  }

  if (message.length < 10) {
    errors.message =
      'Kérjük, írj pár sort a projektről (legalább 10 karakter).';
  } else if (message.length > 3000) {
    errors.message = 'Az üzenet legfeljebb 3000 karakter lehet.';
  }

  if (!privacyAccepted) {
    errors.privacyAccepted =
      'Az üzenet elküldéséhez el kell fogadnod az adatkezelési tájékoztatót.';
  }

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      message: 'Kérjük, ellenőrizd a megjelölt mezőket.',
      errors,
    };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      phone,
      service: service as ServiceOption,
      message,
      privacyAccepted: true,
      isSpam: false,
    },
  };
}
