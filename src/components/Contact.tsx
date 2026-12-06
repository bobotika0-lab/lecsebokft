import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  X,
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
  const isSubmitting = submitState.status === 'submitting';
  const [highlightService, setHighlightService] = useState(false);
  const [highlightMessage, setHighlightMessage] = useState(false);
  const [showCalculatorBanner, setShowCalculatorBanner] = useState(false);
  const [serviceMenuOpen, setServiceMenuOpen] = useState(false);
  const [highlightedServiceIndex, setHighlightedServiceIndex] = useState(0);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const serviceDropdownRef = useRef<HTMLDivElement>(null);
  const serviceSelectRef = useRef<HTMLButtonElement>(null);
  const messageTextareaRef = useRef<HTMLTextAreaElement>(null);
  const privacyCheckboxRef = useRef<HTMLInputElement>(null);

  const focusFirstError = (errors: ContactFieldErrors) => {
    if (errors.name) {
      nameInputRef.current?.focus();
    } else if (errors.email) {
      emailInputRef.current?.focus();
    } else if (errors.phone) {
      phoneInputRef.current?.focus();
    } else if (errors.service) {
      serviceSelectRef.current?.focus();
    } else if (errors.message) {
      messageTextareaRef.current?.focus();
    } else if (errors.privacyAccepted) {
      privacyCheckboxRef.current?.focus();
    }
  };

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

    setShowCalculatorBanner(true);
    setHighlightMessage(true);
    const highlightTimer = window.setTimeout(
      () => setHighlightMessage(false),
      1800,
    );
    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 520);

    return () => {
      window.clearTimeout(highlightTimer);
      window.clearTimeout(focusTimer);
    };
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

  useEffect(() => {
    if (!serviceMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        serviceDropdownRef.current &&
        !serviceDropdownRef.current.contains(event.target as Node)
      ) {
        setServiceMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [serviceMenuOpen]);

  useEffect(() => {
    if (!serviceMenuOpen || highlightedServiceIndex < 0) return;
    const optionEl = document.getElementById(
      `contact-service-option-${highlightedServiceIndex}`,
    );
    optionEl?.scrollIntoView({ block: 'nearest' });
  }, [serviceMenuOpen, highlightedServiceIndex]);

  const openServiceMenu = (preferredIndex?: number) => {
    const selectedIdx = values.service
      ? SERVICE_OPTIONS.indexOf(values.service)
      : -1;
    const nextIndex =
      preferredIndex !== undefined
        ? preferredIndex
        : selectedIdx >= 0
          ? selectedIdx
          : 0;
    setHighlightedServiceIndex(nextIndex);
    setServiceMenuOpen(true);
  };

  const handleSelectServiceOption = (option: ServiceOption) => {
    setValues((prev) => ({
      ...prev,
      service: option,
    }));
    clearFieldError('service');
    setServiceMenuOpen(false);
    serviceSelectRef.current?.focus();
  };

  const handleServiceTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (isSubmitting) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!serviceMenuOpen) {
          openServiceMenu();
        } else {
          setHighlightedServiceIndex(
            (prev) => (prev + 1) % SERVICE_OPTIONS.length,
          );
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!serviceMenuOpen) {
          const selectedIdx = values.service
            ? SERVICE_OPTIONS.indexOf(values.service)
            : -1;
          openServiceMenu(
            selectedIdx >= 0 ? selectedIdx : SERVICE_OPTIONS.length - 1,
          );
        } else {
          setHighlightedServiceIndex(
            (prev) =>
              (prev - 1 + SERVICE_OPTIONS.length) % SERVICE_OPTIONS.length,
          );
        }
        break;
      }
      case 'Home': {
        if (serviceMenuOpen) {
          event.preventDefault();
          setHighlightedServiceIndex(0);
        }
        break;
      }
      case 'End': {
        if (serviceMenuOpen) {
          event.preventDefault();
          setHighlightedServiceIndex(SERVICE_OPTIONS.length - 1);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!serviceMenuOpen) {
          openServiceMenu();
        } else {
          const option = SERVICE_OPTIONS[highlightedServiceIndex];
          if (option) {
            handleSelectServiceOption(option);
          }
        }
        break;
      }
      case 'Escape': {
        if (serviceMenuOpen) {
          event.preventDefault();
          setServiceMenuOpen(false);
        }
        break;
      }
      case 'Tab': {
        if (serviceMenuOpen) {
          setServiceMenuOpen(false);
        }
        break;
      }
      default:
        break;
    }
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
      focusFirstError(validation.errors);
      return;
    }

    setFieldErrors({});
    setServiceMenuOpen(false);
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
        setShowCalculatorBanner(false);
        return;
      }

      if (data && !data.ok) {
        if (data.errors) {
          setFieldErrors(data.errors);
          focusFirstError(data.errors);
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

  const messageDescribedBy = [
    fieldErrors.message ? 'contact-message-error' : null,
    values.message.length > 0 ? 'contact-message-counter' : null,
  ]
    .filter((id): id is string => id !== null)
    .join(' ');

  return (
    <section
      id="kapcsolat"
      className="bg-dark py-20 text-white sm:py-28 lg:py-[132px]"
    >
      <div className="arch-container">
        <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-[1fr_0.92fr] md:gap-14 lg:gap-[96px]">
          <Reveal>
            <Eyebrow tone="light" className="mb-6">
              KÖVETKEZŐ LÉPÉS
            </Eyebrow>

            <h2 className="font-display text-[clamp(2.5rem,6.2vw,5rem)] font-medium leading-[1.04] tracking-[-0.045em]">
              Van egy terved?
              <br />
              <em className="editorial-em text-accent-soft">Építsük meg.</em>
            </h2>

            <p className="mt-6 mb-10 max-w-[385px] text-[14px] leading-[1.88] text-white/78 sm:mb-12">
              Írd le röviden, miben gondolkodsz. Vedd fel velünk a kapcsolatot
              az űrlapon vagy közvetlenül e-mailben, és egyeztessünk a
              részletekről.
            </p>

            <div className="grid grid-cols-1 gap-6 border-t border-white/17 pt-6 sm:grid-cols-2">
              <div>
                <span className="mb-2.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-white/68">
                  <Mail
                    className="h-3.5 w-3.5 text-accent-soft"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  E-MAIL
                </span>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="group inline-flex items-center gap-1.5 text-[13px] leading-[1.7] text-white/92 transition-colors hover:text-accent-soft"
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
                <span className="mb-2.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-white/68">
                  <MapPin
                    className="h-3.5 w-3.5 text-accent-soft"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  SZÉKHELY
                </span>
                <p className="text-[13px] leading-[1.7] text-white/90">
                  {COMPANY.address}
                </p>
              </div>

              {COMPANY.phone && (
                <div className="sm:col-span-2">
                  <span className="mb-2.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-white/68">
                    <Phone
                      className="h-3.5 w-3.5 text-accent-soft"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    TELEFON
                  </span>
                  <a
                    href={`tel:${COMPANY.phone.replace(/\s+/g, '')}`}
                    className="text-[13px] leading-[1.7] text-white/92 transition-colors hover:text-accent-soft"
                  >
                    {COMPANY.phone}
                  </a>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="bg-dark-surface p-6 sm:p-9">
              <div className="mb-7 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.16em] text-white/68">
                <span>05 — AJÁNLATKÉRÉS</span>
                <Sparkles
                  className="h-4 w-4 text-accent-soft"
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
                    <p className="mt-2.5 text-[13px] leading-[1.8] text-white/82">
                      {submitState.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitState({ status: 'idle' })}
                      className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-white/28 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:border-accent hover:bg-accent"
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
                        className="mb-1.5 block text-[11px] font-medium text-white/85"
                      >
                        Név <span className="text-accent-soft">*</span>
                      </label>
                      <input
                        ref={nameInputRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        maxLength={120}
                        placeholder="Hogy szólíthatunk?"
                        value={values.name}
                        disabled={isSubmitting}
                        aria-required="true"
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={
                          fieldErrors.name ? 'contact-name-error' : undefined
                        }
                        onChange={(e) => {
                          setValues((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }));
                          clearFieldError('name');
                        }}
                        className={`w-full border-0 border-b bg-transparent py-3 text-[13px] text-white placeholder:text-white/48 transition-colors focus:outline-none focus-visible:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-soft/50 disabled:opacity-60 ${
                          fieldErrors.name
                            ? 'border-red-400'
                            : 'border-white/24 focus:border-accent-soft'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p
                          id="contact-name-error"
                          className="mt-1.5 text-[11px] text-red-200"
                        >
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-[11px] font-medium text-white/85"
                        >
                          E-mail cím <span className="text-accent-soft">*</span>
                        </label>
                        <input
                          ref={emailInputRef}
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          maxLength={254}
                          placeholder="nev@email.hu"
                          value={values.email}
                          disabled={isSubmitting}
                          aria-required="true"
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby={
                            fieldErrors.email ? 'contact-email-error' : undefined
                          }
                          onChange={(e) => {
                            setValues((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }));
                            clearFieldError('email');
                          }}
                          className={`w-full border-0 border-b bg-transparent py-3 text-[13px] text-white placeholder:text-white/48 transition-colors focus:outline-none focus-visible:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-soft/50 disabled:opacity-60 ${
                            fieldErrors.email
                              ? 'border-red-400'
                              : 'border-white/24 focus:border-accent-soft'
                          }`}
                        />
                        {fieldErrors.email && (
                          <p
                            id="contact-email-error"
                            className="mt-1.5 text-[11px] text-red-200"
                          >
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-1.5 block text-[11px] font-medium text-white/85"
                        >
                          Telefonszám{' '}
                          <span className="text-white/62">(opcionális)</span>
                        </label>
                        <input
                          ref={phoneInputRef}
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          maxLength={32}
                          placeholder="+36 30 123 4567"
                          value={values.phone}
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={
                            fieldErrors.phone ? 'contact-phone-error' : undefined
                          }
                          onChange={(e) => {
                            setValues((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }));
                            clearFieldError('phone');
                          }}
                          className={`w-full border-0 border-b bg-transparent py-3 text-[13px] text-white placeholder:text-white/48 transition-colors focus:outline-none focus-visible:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-soft/50 disabled:opacity-60 ${
                            fieldErrors.phone
                              ? 'border-red-400'
                              : 'border-white/24 focus:border-accent-soft'
                          }`}
                        />
                        {fieldErrors.phone && (
                          <p
                            id="contact-phone-error"
                            className="mt-1.5 text-[11px] text-red-200"
                          >
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        id="contact-service-label"
                        htmlFor="contact-service"
                        className="mb-1.5 block text-[11px] font-medium text-white/85"
                      >
                        Milyen munkáról lenne szó?{' '}
                        <span className="text-accent-soft">*</span>
                      </label>
                      <div ref={serviceDropdownRef} className="relative">
                        <input
                          type="hidden"
                          name="service"
                          value={values.service}
                        />
                        <button
                          ref={serviceSelectRef}
                          id="contact-service"
                          type="button"
                          role="combobox"
                          aria-haspopup="listbox"
                          aria-expanded={serviceMenuOpen}
                          aria-controls="contact-service-listbox"
                          aria-activedescendant={
                            serviceMenuOpen && highlightedServiceIndex >= 0
                              ? `contact-service-option-${highlightedServiceIndex}`
                              : undefined
                          }
                          aria-required="true"
                          aria-invalid={Boolean(fieldErrors.service)}
                          aria-describedby={
                            fieldErrors.service
                              ? 'contact-service-error'
                              : undefined
                          }
                          disabled={isSubmitting}
                          onClick={() => {
                            if (serviceMenuOpen) {
                              setServiceMenuOpen(false);
                            } else {
                              openServiceMenu();
                            }
                          }}
                          onKeyDown={handleServiceTriggerKeyDown}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 border-0 border-b bg-transparent py-3 text-left text-[13px] transition-colors focus:outline-none focus-visible:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-soft/50 disabled:cursor-not-allowed disabled:opacity-60 ${
                            values.service ? 'text-white' : 'text-white/68'
                          } ${
                            fieldErrors.service
                              ? 'border-red-400'
                              : serviceMenuOpen
                                ? 'border-accent-soft'
                                : highlightService
                                  ? 'border-accent-soft bg-accent/12 ring-1 ring-accent-soft/40'
                                  : 'border-white/24 hover:border-white/45 focus:border-accent-soft'
                          }`}
                        >
                          <span className="truncate">
                            {values.service || 'Válassz szolgáltatást'}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                              serviceMenuOpen
                                ? 'rotate-180 text-accent-soft'
                                : 'text-white/70'
                            }`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>

                        <AnimatePresence>
                          {serviceMenuOpen && (
                            <motion.ul
                              id="contact-service-listbox"
                              role="listbox"
                              aria-labelledby="contact-service-label"
                              initial={{ opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{
                                duration: 0.16,
                                ease: ARCHITECTURAL_EASE,
                              }}
                              className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-[280px] overflow-y-auto border border-white/18 bg-dark py-1.5 shadow-2xl"
                            >
                              {SERVICE_OPTIONS.map((option, idx) => {
                                const isSelected = values.service === option;
                                const isHighlighted =
                                  highlightedServiceIndex === idx;
                                return (
                                  <li key={option} role="presentation">
                                    <button
                                      type="button"
                                      id={`contact-service-option-${idx}`}
                                      role="option"
                                      aria-selected={isSelected}
                                      tabIndex={-1}
                                      onMouseEnter={() =>
                                        setHighlightedServiceIndex(idx)
                                      }
                                      onMouseDown={(event) =>
                                        event.preventDefault()
                                      }
                                      onClick={() =>
                                        handleSelectServiceOption(option)
                                      }
                                      className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                                        isHighlighted
                                          ? 'bg-dark-hover text-white'
                                          : isSelected
                                            ? 'bg-accent/12 text-white'
                                            : 'text-white/84 hover:bg-dark-hover hover:text-white'
                                      }`}
                                    >
                                      <span
                                        className={
                                          isSelected
                                            ? 'font-medium text-white'
                                            : ''
                                        }
                                      >
                                        {option}
                                      </span>
                                      {isSelected && (
                                        <Check
                                          className="h-4 w-4 shrink-0 text-accent-soft"
                                          strokeWidth={2}
                                          aria-hidden="true"
                                        />
                                      )}
                                    </button>
                                  </li>
                                );
                              })}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </div>
                      {fieldErrors.service && (
                        <p
                          id="contact-service-error"
                          className="mt-1.5 text-[11px] text-red-200"
                        >
                          {fieldErrors.service}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-baseline justify-between gap-2">
                        <label
                          htmlFor="contact-message"
                          className="block text-[11px] font-medium text-white/85"
                        >
                          Projekt rövid leírása{' '}
                          <span className="text-accent-soft">*</span>
                        </label>
                        {values.message.length > 0 && (
                          <span
                            id="contact-message-counter"
                            className={`text-[10px] tabular-nums ${
                              values.message.length >= 2900
                                ? 'font-semibold text-red-200'
                                : values.message.length >= 2400
                                  ? 'text-accent-soft'
                                  : 'text-white/62'
                            }`}
                          >
                            {values.message.length} / 3000
                          </span>
                        )}
                      </div>

                      <AnimatePresence>
                        {showCalculatorBanner && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                            role="status"
                            className="mb-2.5 flex items-center justify-between gap-3 border border-accent-soft/35 bg-accent/14 px-3 py-2 text-[11px] text-white/92"
                          >
                            <span className="flex items-center gap-2">
                              <Calculator
                                className="h-3.5 w-3.5 shrink-0 text-accent-soft"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span>Kalkulátor adatai beillesztve az üzenetbe</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowCalculatorBanner(false)}
                              aria-label="Értesítés bezárása"
                              className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center text-white/75 transition-colors hover:text-white"
                            >
                              <X
                                className="h-3.5 w-3.5"
                                strokeWidth={1.8}
                                aria-hidden="true"
                              />
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <textarea
                        ref={messageTextareaRef}
                        id="contact-message"
                        name="message"
                        rows={7}
                        maxLength={3000}
                        placeholder="Helyszín, elképzelés, tervezett időpont…"
                        value={values.message}
                        disabled={isSubmitting}
                        aria-required="true"
                        aria-invalid={Boolean(fieldErrors.message)}
                        aria-describedby={messageDescribedBy || undefined}
                        onChange={(e) => {
                          setValues((prev) => ({
                            ...prev,
                            message: e.target.value,
                          }));
                          clearFieldError('message');
                        }}
                        className={`min-h-[180px] w-full resize-y border-0 border-b bg-transparent py-3 text-[13px] leading-[1.7] text-white placeholder:text-white/48 transition-colors focus:outline-none focus-visible:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-soft/50 disabled:opacity-60 ${
                          fieldErrors.message
                            ? 'border-red-400'
                            : highlightMessage
                              ? 'border-accent-soft bg-accent/12 ring-1 ring-accent-soft/40'
                              : 'border-white/24 focus:border-accent-soft'
                        }`}
                      />
                      {fieldErrors.message && (
                        <p
                          id="contact-message-error"
                          className="mt-1.5 text-[11px] text-red-200"
                        >
                          {fieldErrors.message}
                        </p>
                      )}
                    </div>

                    <div className="pt-1">
                      <label
                        htmlFor="contact-privacy"
                        className="flex cursor-pointer items-start gap-3 text-[11px] leading-[1.65] text-white/80"
                      >
                        <input
                          ref={privacyCheckboxRef}
                          id="contact-privacy"
                          type="checkbox"
                          checked={values.privacyAccepted}
                          disabled={isSubmitting}
                          aria-required="true"
                          aria-invalid={Boolean(fieldErrors.privacyAccepted)}
                          aria-describedby={
                            fieldErrors.privacyAccepted
                              ? 'contact-privacy-error'
                              : undefined
                          }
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
                        <p
                          id="contact-privacy-error"
                          className="mt-1.5 text-[11px] text-red-200"
                        >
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

                    <p className="text-[11px] leading-[1.6] text-white/68">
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
                            className="mt-0.5 h-4 w-4 shrink-0 text-red-200"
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
                                  aria-hidden="true"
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
