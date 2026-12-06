import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { COMPANY, NAV_LINKS } from '../config/company';
import { BrandMark } from './BrandMark';
import { ARCHITECTURAL_EASE } from './Reveal';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    let rafId = 0;

    const updateNavState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 24);

      if (scrollY < 240) {
        setActiveSection('');
        return;
      }

      const triggerY = Math.min(window.innerHeight * 0.36, 300);
      const contactEl = document.getElementById('kapcsolat');
      const reachedBottom =
        window.innerHeight + scrollY >=
        document.documentElement.scrollHeight - 48;

      if (
        reachedBottom ||
        (contactEl && contactEl.getBoundingClientRect().top <= triggerY)
      ) {
        setActiveSection('');
        return;
      }

      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          current = link.id;
        }
      }
      setActiveSection(current);
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateNavState);
    };

    updateNavState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  return (
    <>
      <div className="h-8 bg-dark text-[9px] uppercase tracking-[0.12em] text-white/80 sm:h-9 sm:text-[10px]">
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
            <span className="hidden sm:inline">Beszéljünk a terveidről</span>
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
                  aria-current={isActive ? 'location' : undefined}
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
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Menü bezárása' : 'Menü megnyitása'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="grid h-[42px] w-[42px] cursor-pointer place-items-center border border-ink/16 bg-transparent text-ink transition-colors hover:border-ink md:hidden"
          >
            {menuOpen ? (
              <X
                className="h-[18px] w-[18px]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            ) : (
              <Menu
                className="h-[18px] w-[18px]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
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
                className="absolute inset-x-0 top-full z-20 h-[100dvh] bg-dark/45 backdrop-blur-[2px] md:hidden"
              />
              <motion.nav
                id="mobile-nav"
                aria-label="Mobil navigáció"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                className="absolute inset-x-0 top-full z-30 border-b border-ink/16 bg-paper px-5 pt-2 pb-6 shadow-xl md:hidden"
              >
                <div className="flex flex-col">
                  {NAV_LINKS.map((link) => {
                    const isActive = activeSection === link.id;
                    return (
                      <a
                        key={link.id}
                        href={link.href}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={() => setMenuOpen(false)}
                        className={`border-b border-ink/12 py-4 text-[14px] font-semibold transition-colors ${
                          isActive
                            ? 'text-accent'
                            : 'text-ink-secondary hover:text-accent'
                        }`}
                      >
                        {link.label}
                      </a>
                    );
                  })}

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
