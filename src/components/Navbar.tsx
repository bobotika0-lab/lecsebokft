import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { COMPANY, NAV_LINKS } from '../config/company';
import { BrandMark } from './BrandMark';
import { ARCHITECTURAL_EASE } from './Reveal';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) =>
      document.getElementById(link.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0.01 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  return (
    <>
      <div className="h-8 bg-dark text-[9px] uppercase tracking-[0.12em] text-white/75 sm:h-9 sm:text-[10px]">
        <div className="arch-container flex h-full items-center gap-2 sm:gap-2.5">
          <span
            className="h-[5px] w-[5px] shrink-0 rounded-full bg-accent"
            aria-hidden="true"
          />
          <span className="truncate">
            {COMPANY.city} · {COMPANY.tagline}
          </span>
          <a
            href="#kapcsolat"
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-offwhite transition-colors duration-200 hover:text-accent-soft"
          >
            <span className="hidden xs:inline sm:inline">
              Beszéljünk a terveidről
            </span>
            <span className="sm:hidden">Ajánlatkérés</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-accent-soft"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      <header
        id="top"
        className={`sticky top-0 z-30 h-[70px] border-b transition-colors duration-300 md:h-[82px] ${
          scrolled
            ? 'border-ink/12 bg-paper/95 backdrop-blur-md'
            : 'border-ink/8 bg-paper/92 backdrop-blur-md'
        }`}
      >
        <div className="arch-container flex h-full items-center justify-between">
          <BrandMark />

          <nav
            className="hidden items-center gap-7 text-[12px] font-semibold md:flex lg:gap-[38px]"
            aria-label="Fő navigáció"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  className={`relative py-1 transition-colors duration-200 ${
                    isActive
                      ? 'text-accent'
                      : 'text-ink-secondary hover:text-accent'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
                      className="absolute inset-x-0 -bottom-1 h-[1.5px] bg-accent"
                    />
                  )}
                </a>
              );
            })}

            <a
              href="#kapcsolat"
              className="group inline-flex items-center gap-3 border border-ink px-[17px] py-[12px] text-[12px] font-semibold text-ink transition-colors duration-200 hover:bg-ink hover:text-offwhite"
            >
              <span>Ajánlatot kérek</span>
              <ArrowUpRight
                className="h-4 w-4 text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-soft"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Menü bezárása' : 'Menü megnyitása'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="grid h-[42px] w-[42px] cursor-pointer place-items-center border border-ink/16 bg-transparent text-ink transition-colors hover:border-ink md:hidden"
          >
            {menuOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.6} />
            ) : (
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.6} />
            )}
          </button>
        </div>

        <motion.div
          style={{ scaleX: smoothProgress }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-accent/85"
          aria-hidden="true"
        />

        <AnimatePresence>
          {menuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMenuOpen(false)}
                aria-hidden="true"
                className="fixed inset-x-0 top-[102px] bottom-0 z-20 bg-dark/45 backdrop-blur-[2px] md:hidden"
              />
              <motion.nav
                id="mobile-nav"
                aria-label="Mobil navigáció"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                className="absolute inset-x-0 top-[70px] z-30 border-b border-ink/16 bg-paper px-5 pt-2 pb-6 shadow-xl md:hidden"
              >
                <div className="flex flex-col">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`border-b border-ink/12 py-4 text-[14px] font-semibold transition-colors ${
                        activeSection === link.id
                          ? 'text-accent'
                          : 'text-ink-secondary hover:text-accent'
                      }`}
                    >
                      {link.label}
                    </a>
                  ))}

                  <a
                    href="#kapcsolat"
                    onClick={() => setMenuOpen(false)}
                    className="mt-4 inline-flex items-center justify-center gap-3 border border-ink bg-ink px-5 py-3.5 text-[12px] font-semibold text-offwhite transition-colors hover:border-accent hover:bg-accent"
                  >
                    <span>Ajánlatot kérek</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-accent-soft"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
