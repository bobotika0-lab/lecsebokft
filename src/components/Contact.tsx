import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react';
import {
  SERVICE_OPTIONS,
  validateContactPayload,
  type ContactApiResponse,
  type ContactFieldErrors,
  type ContactFieldKey,
  type ContactFormValues,
  type ServiceOption,
} from '../../shared/contact';
import { COMPANY } from '../config/company';
import type { LegalDocType } from './LegalModal';
import { ARCHITECTURAL_EASE, Eyebrow, Reveal } from './Reveal';

interface ContactProps {
  preselectedService: ServiceOption | '';
  serviceSelectionTick: number;
  prefilledMessage?: string;
  prefilledMessageTick?: number;
  onOpenLegal: (docType: LegalDocType) => void;
}

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string; showMailtoFallback: boolean };

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  phone: '',
  service: '',
  message: '',
  privacyAccepted: false,
  website: '',
};

export function Contact({
  preselectedService,
  serviceSelectionTick,
  prefilledMessage = '',
  prefilledMessageTick = 0,
  onOpenLegal,
}: ContactProps) {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: 'idle',
  });
  const [highlightService, setHighlightService] = useState(false);
  const [highlightMessage, setHighlightMessage] = useState(false);

  useEffect(() => {
    if (!preselectedService || serviceSelectionTick === 0) return;

    setValues((prev) => ({ ...prev, service: preselectedService }));
    setFieldErrors((prev) => {
      if (!prev.service) return prev;
      const next = { ...prev };
      delete next.service;
      return next;
    });

    if (submitState.status === 'success') {
      setSubmitState({ status: 'idle' });
    }

    setHighlightService(true);
    const timer = window.setTimeout(() => setHighlightService(false), 1800);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedService, serviceSelectionTick]);

  useEffect(() => {
    if (!prefilledMessage || prefilledMessageTick === 0) return;

    setValues((prev) => ({ ...prev, message: prefilledMessage }));
    setFieldErrors((prev) => {
      if (!prev.message) return prev;
      const next = { ...prev };
      delete next.message;
      return next;
    });

    if (submitState.status === 'success') {
      setSubmitState({ status: 'idle' });
    }

    setHighlightMessage(true);
    const timer = window.setTimeout(() => setHighlightMessage(false), 1800);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefilledMessage, prefilledMessageTick]);

  const clearFieldError = (field: ContactFieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const buildMailtoHref = (): string => {
    const subject = encodeURIComponent(
      `Ajánlatkérés – ${values.service || 'Építőipari munka'}`,
    );
    const body = encodeURIComponent(
      [
        `Név: ${values.name}`,
        `E-mail: ${values.email}`,
        values.phone ? `Telefon: ${values.phone}` : null,
        `Munka típusa: ${values.service || 'Nincs megadva'}`,
        '',
        'Projekt rövid leírása:',
        values.message,
      ]
        .filter((line): line is string => line !== null)
        .join('\n'),
    );
    return `mailto:${COMPANY.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateContactPayload(values);
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setSubmitState({
        status: 'error',
        message: validation.message,
        showMailtoFallback: false,
      });
      return;
    }

    setFieldErrors({});
    setSubmitState({ status: 'submitting' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as
        | ContactApiResponse
        | null;

      if (response.ok && data?.ok) {
        setSubmitState({
          status: 'success',
          message: data.message,
        });
        setValues(INITIAL_VALUES);
        return;
      }

      if (data && !data.ok) {
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        setSubmitState({
          status: 'error',
          message: data.message,
          showMailtoFallback:
            data.code === 'MISSING_API_KEY' || data.code === 'EMAIL_FAILED',
        });
        return;
      }

      setSubmitState({
        status: 'error',
        message:
          'Az üzenet elküldése jelenleg nem sikerült. Kérjük, próbáld újra, vagy írj közvetlenül e-mailben.',
        showMailtoFallback: true,
      });
    } catch {
      setSubmitState({
        status: 'error',
        message:
          'Hálózati hiba történt a küldés közben. Ellenőrizd a kapcsolatot, vagy írj közvetlenül e-mailben.',
        showMailtoFallback: true,
      });
    }
  };

  const isSubmitting = submitState.status === 'submitting';

  return (
    <section
      id="kapcsolat"
      className="bg-dark py-20 text-white sm:py-28 lg:py-[132px]"
    >
      <div className="arch-container">
        <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-[1fr_0.92fr] md:gap-14 lg:gap-[96px]">
          <Reveal>
            <Eyebrow tone="light" className="mb-6 text-white/58">
              KÖVETKEZŐ LÉPÉS
            </Eyebrow>

            <h2 className="font-display text-[clamp(3rem,6.2vw,5rem)] font-medium leading-[1.04] tracking-[-0.045em]">
              Van egy terved?
              <br />
              <em className="editorial-em text-accent-soft">Építsük meg.</em>
            </h2>

            <p className="mt-6 mb-10 max-w-[385px] text-[14px] leading-[1.88] text-white/62 sm:mb-12">
              Írd le röviden, miben gondolkodsz. Vedd fel velünk a kapcsolatot
              az űrlapon vagy közvetlenül e-mailben, és egyeztessünk a
              részletekről.
            </p>

            <div className="grid grid-cols-1 gap-6 border-t border-white/17 pt-6 sm:grid-cols-2">
              <div>
                <span className="mb-2.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-white/42">
                  <Mail
                    className="h-3.5 w-3.5 text-accent-soft"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  EMAIL
                </span>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="group inline-flex items-center gap-1.5 text-[13px] leading-[1.7] text-white/90 transition-colors hover:text-accent-soft"
                >
                  <span>{COMPANY.email}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-accent-soft transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div>
                <span className="mb-2.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-white/42">
                  <MapPin
                    className="h-3.5 w-3.5 text-accent-soft"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  SZÉKHELY
                </span>
                <p className="text-[13px] leading-[1.7] text-white/88">
                  {COMPANY.address}
                </p>
              </div>

              {COMPANY.phone && (
                <div className="sm:col-span-2">
                  <span className="mb-2.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-white/42">
                    <Phone
                      className="h-3.5 w-3.5 text-accent-soft"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    TELEFON
                  </span>
                  <a
                    href={`tel:${COMPANY.phone.replace(/\s+/g, '')}`}
                    className="text-[13px] leading-[1.7] text-white/90 transition-colors hover:text-accent-soft"
                  >
                    {COMPANY.phone}
                  </a>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="bg-dark-surface p-6 sm:p-9">
              <div className="mb-7 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.16em] text-[#9c9f95]">
                <span>01 — AJÁNLATKÉRÉS</span>
                <Sparkles
                  className="h-4 w-4 text-accent"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>

              <AnimatePresence mode="wait">
                {submitState.status === 'success' ? (
                  <motion.div
                    key="form-success"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
                    role="status"
                    aria-live="polite"
                    className="border border-accent/35 bg-dark/50 p-6 sm:p-7"
                  >
                    <CheckCircle2
                      className="h-9 w-9 text-accent-soft"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 font-display text-[22px] font-semibold tracking-[-0.03em] text-white">
                      Köszönjük a megkeresést!
                    </h3>
                    <p className="mt-2.5 text-[13px] leading-[1.8] text-white/72">
                      {submitState.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitState({ status: 'idle' })}
                      className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-white/25 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:border-accent hover:bg-accent"
                    >
                      Új üzenet küldése
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form-fields"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    {/* Hidden honeypot for bot protection */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="website">Weboldal</label>
                      <input
                        id="website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={values.website}
                        onChange={(e) =>
                          setValues((prev) => ({
                            ...prev,
                            website: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-[11px] font-medium text-white/78"
                      >
                        Név <span className="text-accent-soft">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Hogy szólíthatunk?"
                        value={values.name}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.name)}
                        onChange={(e) => {
                          setValues((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }));
                          clearFieldError('name');
                        }}
                        className={`w-full border-0 border-b bg-transparent py-3 text-[13px] text-white placeholder:text-white/32 focus:outline-none disabled:opacity-60 ${
                          fieldErrors.name
                            ? 'border-red-400'
                            : 'border-white/20 focus:border-accent-soft'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1.5 text-[11px] text-red-300">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-[11px] font-medium text-white/78"
                        >
                          E-mail cím <span className="text-accent-soft">*</span>
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="nev@email.hu"
                          value={values.email}
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.email)}
                          onChange={(e) => {
                            setValues((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }));
                            clearFieldError('email');
                          }}
                          className={`w-full border-0 border-b bg-transparent py-3 text-[13px] text-white placeholder:text-white/32 focus:outline-none disabled:opacity-60 ${
                            fieldErrors.email
                              ? 'border-red-400'
                              : 'border-white/20 focus:border-accent-soft'
                          }`}
                        />
                        {fieldErrors.email && (
                          <p className="mt-1.5 text-[11px] text-red-300">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-1.5 block text-[11px] font-medium text-white/78"
                        >
                          Telefonszám{' '}
                          <span className="text-white/40">(opcionális)</span>
                        </label>
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="+36 30 123 4567"
                          value={values.phone}
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          onChange={(e) => {
                            setValues((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }));
                            clearFieldError('phone');
                          }}
                          className={`w-full border-0 border-b bg-transparent py-3 text-[13px] text-white placeholder:text-white/32 focus:outline-none disabled:opacity-60 ${
                            fieldErrors.phone
                              ? 'border-red-400'
                              : 'border-white/20 focus:border-accent-soft'
                          }`}
                        />
                        {fieldErrors.phone && (
                          <p className="mt-1.5 text-[11px] text-red-300">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-service"
                        className="mb-1.5 block text-[11px] font-medium text-white/78"
                      >
                        Milyen munkáról lenne szó?{' '}
                        <span className="text-accent-soft">*</span>
                      </label>
                      <select
                        id="contact-service"
                        name="service"
                        value={values.service}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.service)}
                        onChange={(e) => {
                          setValues((prev) => ({
                            ...prev,
                            service: e.target.value as ServiceOption | '',
                          }));
                          clearFieldError('service');
                        }}
                        className={`w-full cursor-pointer border-0 border-b bg-transparent py-3 text-[13px] transition-colors focus:outline-none disabled:opacity-60 ${
                          values.service ? 'text-white' : 'text-white/55'
                        } ${
                          fieldErrors.service
                            ? 'border-red-400'
                            : highlightService
                              ? 'border-accent-soft bg-accent/10 px-2'
                              : 'border-white/20 focus:border-accent-soft'
                        }`}
                      >
                        <option value="" disabled className="bg-paper text-ink">
                          Válassz szolgáltatást
                        </option>
                        {SERVICE_OPTIONS.map((option) => (
                          <option
                            key={option}
                            value={option}
                            className="bg-paper text-ink"
                          >
                            {option}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.service && (
                        <p className="mt-1.5 text-[11px] text-red-300">
                          {fieldErrors.service}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-[11px] font-medium text-white/78"
                      >
                        Projekt rövid leírása{' '}
                        <span className="text-accent-soft">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        placeholder="Helyszín, elképzelés, tervezett időpont…"
                        value={values.message}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.message)}
                        onChange={(e) => {
                          setValues((prev) => ({
                            ...prev,
                            message: e.target.value,
                          }));
                          clearFieldError('message');
                        }}
                        className={`min-h-[96px] w-full resize-y border-0 border-b bg-transparent py-3 text-[13px] leading-[1.7] text-white placeholder:text-white/32 transition-colors focus:outline-none disabled:opacity-60 ${
                          fieldErrors.message
                            ? 'border-red-400'
                            : highlightMessage
                              ? 'border-accent-soft bg-accent/10 px-2'
                              : 'border-white/20 focus:border-accent-soft'
                        }`}
                      />
                      {fieldErrors.message && (
                        <p className="mt-1.5 text-[11px] text-red-300">
                          {fieldErrors.message}
                        </p>
                      )}
                    </div>

                    <div className="pt-1">
                      <label className="flex cursor-pointer items-start gap-3 text-[11px] leading-[1.65] text-white/68">
                        <input
                          type="checkbox"
                          checked={values.privacyAccepted}
                          disabled={isSubmitting}
                          onChange={(e) => {
                            setValues((prev) => ({
                              ...prev,
                              privacyAccepted: e.target.checked,
                            }));
                            clearFieldError('privacyAccepted');
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-accent"
                        />
                        <span>
                          Elfogadom az{' '}
                          <button
                            type="button"
                            onClick={() => onOpenLegal('privacy')}
                            className="cursor-pointer font-semibold text-accent-soft underline underline-offset-4 transition-colors hover:text-white"
                          >
                            adatkezelési tájékoztatót
                          </button>{' '}
                          és hozzájárulok, hogy a {COMPANY.legalName} a
                          megkeresésem kapcsán felvegye velem a kapcsolatot.
                        </span>
                      </label>
                      {fieldErrors.privacyAccepted && (
                        <p className="mt-1.5 text-[11px] text-red-300">
                          {fieldErrors.privacyAccepted}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group mt-2 flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-4 bg-accent px-6 text-[12px] font-bold tracking-[0.02em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Üzenet küldése folyamatban…</span>
                        </>
                      ) : (
                        <>
                          <span>Ajánlatkérés elküldése</span>
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>

                    <p className="text-[11px] leading-[1.6] text-white/42">
                      Üzeneted közvetlenül a {COMPANY.legalName} hivatalos
                      e-mail-fiókjába érkezik.
                    </p>

                    {submitState.status === 'error' && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        role="alert"
                        className="border border-red-400/35 bg-red-950/35 p-4 text-[12px] leading-[1.65] text-red-200"
                      >
                        <div className="flex items-start gap-2.5">
                          <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                          <div>
                            <p>{submitState.message}</p>
                            {submitState.showMailtoFallback && (
                              <a
                                href={buildMailtoHref()}
                                className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-accent-soft underline underline-offset-4 hover:text-white"
                              >
                                <span>
                                  Megnyitás levelezőprogramban ({COMPANY.email})
                                </span>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5"
                                  strokeWidth={1.8}
                                />
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
