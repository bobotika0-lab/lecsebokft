import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Fence,
  Hammer,
  Home,
  LayoutGrid,
  ShieldCheck,
  Warehouse,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  SERVICES,
  type ServiceIconId,
  type ServiceItem,
} from '../config/company';
import type { ServiceOption } from '../../shared/contact';
import { ARCHITECTURAL_EASE, Eyebrow, Reveal } from './Reveal';

const SERVICE_ICONS: Record<ServiceIconId, LucideIcon> = {
  home: Home,
  renovation: Hammer,
  outbuilding: Warehouse,
  fence: Fence,
  paving: LayoutGrid,
  insulation: ShieldCheck,
};

interface ServicesProps {
  onSelectServiceForQuote: (service: ServiceOption) => void;
}

export function Services({ onSelectServiceForQuote }: ServicesProps) {
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (!activeService) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    skipRestoreFocusRef.current = false;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveService(null);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (!skipRestoreFocusRef.current) {
        previousFocusRef.current?.focus();
      }
    };
  }, [activeService]);

  const handleRequestQuote = (service: ServiceItem) => {
    skipRestoreFocusRef.current = true;
    setActiveService(null);
    onSelectServiceForQuote(service.formOption);
  };

  return (
    <section
      id="szolgaltatasok"
      className="bg-paper-deep py-20 sm:py-28 lg:py-[132px]"
    >
      <div className="arch-container">
        <Reveal className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end md:gap-12">
          <div>
            <Eyebrow className="mb-5">AMIBEN SZÁMÍTHATSZ RÁNK</Eyebrow>
            <h2 className="font-display text-[clamp(2.15rem,5vw,4.25rem)] font-medium leading-[1.08] tracking-[-0.045em] text-ink">
              Megoldások az
              <br />
              <em className="editorial-em text-accent">alaptól a részletekig.</em>
            </h2>
          </div>

          <p className="max-w-[330px] text-[13px] leading-[1.82] text-ink-secondary md:mb-2">
            A feladat méretétől függően teljes kivitelezésben vagy egy-egy jól
            körülhatárolt munkában is gondolkodunk.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 border-t border-l border-ink/20 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.icon];
            const isFeatured = Boolean(service.featured);

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.65,
                  delay: (idx % 3) * 0.06,
                  ease: ARCHITECTURAL_EASE,
                }}
                className={`group flex min-h-[300px] min-w-0 flex-col border-r border-b border-ink/20 p-6 transition-colors duration-250 sm:min-h-[322px] sm:p-7 ${
                  isFeatured
                    ? 'bg-dark text-white hover:bg-dark-hover'
                    : 'bg-transparent text-ink hover:bg-white/45'
                }`}
              >
                <div
                  className={`flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.15em] ${
                    isFeatured ? 'text-white/68' : 'text-ink-secondary'
                  }`}
                >
                  <span>
                    {service.index} / {service.tag}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-7 text-accent">
                  <Icon
                    className="h-10 w-10 transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-11 sm:w-11"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-5 break-words font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.04em] xl:text-[22px]">
                  {service.titleLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h3>

                <p
                  className={`mt-2.5 max-w-[290px] text-[13px] leading-[1.78] ${
                    isFeatured ? 'text-white/80' : 'text-ink-secondary'
                  }`}
                >
                  {service.summary}
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <button
                    type="button"
                    onClick={() => setActiveService(service)}
                    className="group/btn inline-flex cursor-pointer items-center gap-2.5 text-[11px] font-bold tracking-[0.04em] transition-colors"
                  >
                    <span>Részletek</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRequestQuote(service)}
                    className={`cursor-pointer text-[10px] font-semibold uppercase tracking-[0.12em] underline-offset-4 transition-colors hover:underline ${
                      isFeatured
                        ? 'text-accent-soft hover:text-white'
                        : 'text-ink-secondary hover:text-accent'
                    }`}
                  >
                    Ajánlatkérés
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <p className="mt-5 text-[12px] leading-[1.7] text-ink-secondary">
            Más jellegű építőipari feladatod van?{' '}
            <a
              href="#kapcsolat"
              onClick={(event) => {
                event.preventDefault();
                onSelectServiceForQuote('Egyéb építőipari munka');
              }}
              className="font-semibold text-ink underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent"
            >
              Írd meg, és egyeztessünk a lehetőségekről.
            </a>
          </p>
        </Reveal>
      </div>

      <AnimatePresence>
        {activeService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-dark/70 p-4 backdrop-blur-xs sm:p-6"
            onClick={() => setActiveService(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            aria-describedby="service-modal-description"
          >
            <motion.div
              ref={dialogRef}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-[560px] overflow-y-auto border border-ink/20 bg-paper p-6 text-ink shadow-2xl sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 border-b border-ink/15 pb-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                    {activeService.index} / {activeService.tag}
                  </p>
                  <h3
                    id="service-modal-title"
                    className="mt-2 break-words font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.04em] text-ink sm:text-[30px]"
                  >
                    {activeService.fullTitle}
                  </h3>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setActiveService(null)}
                  aria-label="Ablak bezárása"
                  className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center border border-ink/16 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              <p
                id="service-modal-description"
                className="mt-5 text-[14px] leading-[1.82] text-ink-secondary"
              >
                {activeService.details}
              </p>

              <div className="mt-6 border-t border-ink/12 pt-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-secondary">
                  Jellemző munkafolyamatok
                </p>
                <ul className="mt-3.5 space-y-2.5">
                  {activeService.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[13px] leading-[1.6] text-ink"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => handleRequestQuote(activeService)}
                  className="group inline-flex min-h-[50px] flex-1 cursor-pointer items-center justify-center gap-4 bg-accent px-5 text-[12px] font-bold text-white transition-colors hover:bg-accent-hover"
                >
                  <span>Ajánlatot kérek erre</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveService(null)}
                  className="inline-flex min-h-[50px] cursor-pointer items-center justify-center border border-ink/20 px-5 text-[12px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                >
                  Bezárás
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
