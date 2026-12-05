import { ArrowUp } from 'lucide-react';
import { COMPANY } from '../config/company';
import { BrandMark } from './BrandMark';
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

          <p className="ml-auto text-right text-[11px] leading-[1.7] text-white/45 sm:ml-0 sm:text-left">
            {COMPANY.tagline}
            <br />
            {COMPANY.city} · {COMPANY.country}
          </p>

          <a
            href="#top"
            className="group inline-flex w-full items-center justify-between gap-2 border-t border-white/12 pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-white/68 transition-colors hover:text-accent-soft sm:w-auto sm:justify-start sm:border-t-0 sm:pt-0"
          >
            <span>VISSZA A TETEJÉRE</span>
            <ArrowUp
              className="h-3.5 w-3.5 text-accent-soft transition-transform duration-200 group-hover:-translate-y-0.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/12 pt-5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/38 md:flex-row md:items-center md:justify-between">
          <span>
            © {year} {COMPANY.brandUpper} {COMPANY.legalSuffix} MINDEN JOG
            FENNTARTVA.
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => onOpenLegal('imprint')}
              className="cursor-pointer uppercase tracking-[0.14em] text-white/55 transition-colors hover:text-accent-soft"
            >
              Impresszum
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="cursor-pointer uppercase tracking-[0.14em] text-white/55 transition-colors hover:text-accent-soft"
            >
              Adatkezelés
            </button>
            <span className="hidden text-white/30 lg:inline">
              GONDOSAN MEGTERVEZVE. PONTOSAN KIVITELEZVE.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
