import type { MouseEvent } from 'react';
import { COMPANY } from '../config/company';

export function scrollToPageTop() {
  if (window.location.hash) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
  }

  const startY =
    window.scrollY ||
    document.documentElement.scrollTop ||
    document.body.scrollTop ||
    0;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const behavior: ScrollBehavior = prefersReducedMotion ? 'instant' : 'smooth';

  const topAnchor = document.getElementById('top');
  if (topAnchor) {
    topAnchor.scrollIntoView({ behavior, block: 'start' });
  }

  window.scrollTo({ top: 0, left: 0, behavior });
  document.documentElement.scrollTo({ top: 0, left: 0, behavior });
  if (document.body.scrollTop > 0) {
    document.body.scrollTo({ top: 0, left: 0, behavior });
  }

  if (startY > 0 && behavior === 'smooth') {
    window.setTimeout(() => {
      const currentY =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      if (currentY >= startY) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        document.documentElement.scrollTo({
          top: 0,
          left: 0,
          behavior: 'instant',
        });
        document.body.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    }, 120);
  }
}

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

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (href !== '#top') return;
    event.preventDefault();
    scrollToPageTop();
  };

  return (
    <a
      href={href}
      onClick={handleClick}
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
          L
          <span className={isDarkSurface ? 'text-accent-soft' : 'text-accent'}>
            .
          </span>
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
