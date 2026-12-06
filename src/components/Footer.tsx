import { ArrowUp } from 'lucide-react';
import { COMPANY } from '../config/company';
import { BrandMark, scrollToPageTop } from './BrandMark';
import type { LegalDocType } from './LegalModal';

interface FooterProps {
  onOpenLegal: (docType: LegalDocType) => void;
}

export function Footer({ onOpenLegal }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-footer pt-10 pb-6 text-white">
      <div className="arch-container">
        <div className="flex flex-wrap items-center justify-between gap-6 pb-8">
          <BrandMark variant="dark" ariaLabel="Vissza a tetejére" />

          <p className="ml-auto text-right text-[11px] leading-[1.7] text-white/70 sm:ml-0 sm:text-left">
            {COMPANY.tagline}
            <br />
            {COMPANY.city} · {COMPANY.country}
          </p>

          <button
            type="button"
            onClick={scrollToPageTop}
            className="group inline-flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-2 border-t border-white/14 pt-4 pb-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white/80 transition-colors hover:text-accent-soft sm:w-auto sm:justify-start sm:border-t-0 sm:py-2"
          >
            <span>VISSZA A TETEJÉRE</span>
            <ArrowUp
              className="h-3.5 w-3.5 text-accent-soft transition-transform duration-200 group-hover:-translate-y-0.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/14 pt-5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/65 md:flex-row md:items-center md:justify-between">
          <span>
            © {year} {COMPANY.brandUpper} {COMPANY.legalSuffix} MINDEN JOG
            FENNTARTVA.
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => onOpenLegal('imprint')}
              className="cursor-pointer py-1 uppercase tracking-[0.14em] text-white/75 transition-colors hover:text-accent-soft"
            >
              Impresszum
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="cursor-pointer py-1 uppercase tracking-[0.14em] text-white/75 transition-colors hover:text-accent-soft"
            >
              Adatkezelés
            </button>
            <span className="hidden text-white/60 lg:inline">
              GONDOSAN MEGTERVEZVE. PONTOSAN KIVITELEZVE.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
