import { COMPANY } from '../config/company';

interface BrandMarkProps {
  href?: string;
  variant?: 'light' | 'dark';
  ariaLabel?: string;
}

export function BrandMark({
  href = '#top',
  variant = 'light',
  ariaLabel = `${COMPANY.legalName} – főoldal`,
}: BrandMarkProps) {
  const isDarkSurface = variant === 'dark';

  return (
    <a
      href={href}
      aria-label={ariaLabel}
      className="group inline-flex items-center gap-[11px] focus-visible:outline-accent"
    >
      <span
        className={`grid h-[34px] w-[34px] place-items-center border font-display text-[18px] font-extrabold tracking-[-0.08em] transition-colors duration-200 sm:h-[35px] sm:w-[35px] ${
          isDarkSurface
            ? 'border-white/75 text-white group-hover:border-accent-soft'
            : 'border-ink text-ink group-hover:border-accent'
        }`}
      >
        <span>
          L<span className="text-accent">.</span>
        </span>
      </span>
      <span
        className={`font-display text-[12px] font-extrabold leading-none tracking-[0.17em] ${
          isDarkSurface ? 'text-white' : 'text-ink'
        }`}
      >
        {COMPANY.brandUpper}
        <small className="mt-[3px] block text-[8px] font-semibold tracking-[0.3em] opacity-90">
          {COMPANY.legalSuffix}
        </small>
      </span>
    </a>
  );
}
