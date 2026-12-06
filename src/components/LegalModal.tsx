import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { COMPANY } from '../config/company';
import { ARCHITECTURAL_EASE } from './Reveal';

export type LegalDocType = 'privacy' | 'imprint';

interface LegalModalProps {
  docType: LegalDocType | null;
  onClose: () => void;
}

export function LegalModal({ docType, onClose }: LegalModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!docType) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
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
      previousFocusRef.current?.focus();
    };
  }, [docType]);

  return (
    <AnimatePresence>
      {docType && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          aria-describedby="legal-modal-content"
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark/75 p-4 backdrop-blur-xs sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85vh] w-full max-w-[640px] overflow-y-auto border border-ink/20 bg-paper p-6 text-ink shadow-2xl sm:p-9"
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink/15 pb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                  {COMPANY.brandUpper} {COMPANY.legalSuffix} · JOGI INFORMÁCIÓK
                </p>
                <h2
                  id="legal-modal-title"
                  className="mt-2 font-display text-[24px] font-semibold tracking-[-0.04em] text-ink sm:text-[28px]"
                >
                  {docType === 'privacy'
                    ? 'Adatkezelési tájékoztató'
                    : 'Impresszum'}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Ablak bezárása"
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center border border-ink/16 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {docType === 'privacy' ? (
              <div
                id="legal-modal-content"
                className="mt-6 space-y-4 text-[13px] leading-[1.8] text-ink-secondary"
              >
                <section>
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    1. Adatkezelő adatai
                  </h3>
                  <p className="mt-1">
                    Név: <strong>{COMPANY.legalName}</strong>
                    <br />
                    Székhely: {COMPANY.address}
                    <br />
                    Weboldal:{' '}
                    <a
                      href={COMPANY.siteUrl}
                      className="text-accent underline-offset-4 hover:underline"
                    >
                      {COMPANY.siteUrl}
                    </a>
                    <br />
                    E-mail:{' '}
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="text-accent underline-offset-4 hover:underline"
                    >
                      {COMPANY.email}
                    </a>
                    {COMPANY.phone && (
                      <>
                        <br />
                        Telefon: {COMPANY.phone}
                      </>
                    )}
                  </p>
                </section>

                <section>
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    2. A kezelt adatok köre és célja
                  </h3>
                  <p className="mt-1">
                    A weboldalon található ajánlatkérő űrlap beküldésekor az
                    érintett által megadott nevet, e-mail címet, opcionális
                    telefonszámot, a kiválasztott szolgáltatást és a projekt
                    leírását kizárólag a megkeresés megválaszolása, egyeztetés és
                    árajánlat készítése céljából kezeljük.
                  </p>
                </section>

                <section>
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    3. Jogalap és megőrzési idő
                  </h3>
                  <p className="mt-1">
                    Az adatkezelés jogalapja az érintett hozzájárulása (GDPR 6.
                    cikk (1) a) pont), illetve szerződéskötést megelőző lépések
                    megtétele (GDPR 6. cikk (1) b) pont). Az adatokat a
                    kapcsolatfelvétel lezárásáig, illetve legfeljebb az üzleti
                    egyeztetéshez szükséges ideig őrizzük meg.
                  </p>
                </section>

                <section>
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    4. Adatfeldolgozók
                  </h3>
                  <p className="mt-1">
                    A weboldal tárhelyszolgáltatója a {COMPANY.hostingProvider} (
                    {COMPANY.hostingAddress}). Az űrlapon beküldött üzenetek
                    e-mailes továbbítását a Resend (Plus Five Five, Inc.)
                    technikai levélküldő szolgáltatás végzi. A weboldal nem
                    használ marketing- vagy nyomkövető sütiket.
                  </p>
                </section>

                <section>
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    5. Érintetti jogok
                  </h3>
                  <p className="mt-1">
                    Ön bármikor kérheti a személyes adataihoz való hozzáférést,
                    azok helyesbítését, törlését vagy kezelésének korlátozását a{' '}
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="text-accent underline-offset-4 hover:underline"
                    >
                      {COMPANY.email}
                    </a>{' '}
                    e-mail címen. Panasz esetén a Nemzeti Adatvédelmi és
                    Információszabadság Hatósághoz (NAIH) fordulhat.
                  </p>
                </section>
              </div>
            ) : (
              <div
                id="legal-modal-content"
                className="mt-6 space-y-4 text-[13px] leading-[1.8] text-ink-secondary"
              >
                <section>
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    Szolgáltató adatai
                  </h3>
                  <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr]">
                    <dt className="font-semibold text-ink">Cégnév</dt>
                    <dd>{COMPANY.legalName}</dd>

                    <dt className="font-semibold text-ink">Székhely</dt>
                    <dd>{COMPANY.address}</dd>

                    <dt className="font-semibold text-ink">Weboldal</dt>
                    <dd>
                      <a
                        href={COMPANY.siteUrl}
                        className="break-all text-accent underline-offset-4 hover:underline"
                      >
                        {COMPANY.siteUrl}
                      </a>
                    </dd>

                    <dt className="font-semibold text-ink">Kapcsolat (e-mail)</dt>
                    <dd>
                      <a
                        href={`mailto:${COMPANY.email}`}
                        className="text-accent underline-offset-4 hover:underline"
                      >
                        {COMPANY.email}
                      </a>
                    </dd>

                    {COMPANY.phone && (
                      <>
                        <dt className="font-semibold text-ink">Telefonszám</dt>
                        <dd>{COMPANY.phone}</dd>
                      </>
                    )}

                    {COMPANY.taxNumber && (
                      <>
                        <dt className="font-semibold text-ink">Adószám</dt>
                        <dd>{COMPANY.taxNumber}</dd>
                      </>
                    )}

                    {COMPANY.registrationNumber && (
                      <>
                        <dt className="font-semibold text-ink">
                          Cégjegyzékszám
                        </dt>
                        <dd>{COMPANY.registrationNumber}</dd>
                      </>
                    )}

                    {COMPANY.registryCourt && (
                      <>
                        <dt className="font-semibold text-ink">
                          Nyilvántartó hatóság
                        </dt>
                        <dd>{COMPANY.registryCourt}</dd>
                      </>
                    )}
                  </dl>
                </section>

                <section className="border-t border-ink/12 pt-4">
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    Tárhelyszolgáltató
                  </h3>
                  <p className="mt-1">
                    {COMPANY.hostingProvider}
                    <br />
                    {COMPANY.hostingAddress}
                  </p>
                </section>
              </div>
            )}

            <div className="mt-8 flex justify-end border-t border-ink/12 pt-5">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer bg-ink px-6 py-3 text-[12px] font-bold text-white transition-colors hover:bg-accent"
              >
                Bezárás
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
