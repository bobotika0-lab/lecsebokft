import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { COMPANY } from '../config/company';
import { ARCHITECTURAL_EASE, Eyebrow } from './Reveal';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[600px] sm:min-h-[min(760px,calc(100svh-102px))] md:min-h-[min(760px,calc(100svh-118px))] flex-col justify-between overflow-hidden bg-[#555b53] text-white"
    >
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <motion.img
          src={COMPANY.media.heroImage}
          alt={COMPANY.media.heroAlt}
          initial={{ opacity: 0.82 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.15, ease: ARCHITECTURAL_EASE }}
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-[58%_54%] md:object-[center_54%]"
        />
      </motion.div>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(20,25,22,0.86) 0%, rgba(20,25,22,0.68) 50%, rgba(20,25,22,0.24) 100%), linear-gradient(0deg, rgba(15,18,16,0.58), transparent 48%)',
        }}
        aria-hidden="true"
      />

      <div className="arch-container relative z-10 pt-[clamp(76px,12vh,152px)] pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: ARCHITECTURAL_EASE }}
        >
          <Eyebrow tone="light" className="mb-6 sm:mb-7">
            {COMPANY.brandUpper} {COMPANY.legalSuffix} · ÉPÍTŐIPARI KIVITELEZÉS
          </Eyebrow>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.18, ease: ARCHITECTURAL_EASE }}
          className="max-w-[780px] font-display text-[clamp(2.65rem,8.4vw,7.25rem)] font-medium leading-[0.98] tracking-[-0.045em]"
        >
          Építünk arra,
          <br />
          <em className="editorial-em text-accent-soft">ami fontos.</em>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28, ease: ARCHITECTURAL_EASE }}
          className="mt-6 max-w-[470px] text-[14px] leading-[1.82] text-white/84 sm:mt-7 sm:text-[15px]"
        >
          Otthonok, terek és részletek, amelyek hosszú távra készülnek.
          Generálkivitelezés és építőipari munkák átgondoltan, egy kézben.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.38, ease: ARCHITECTURAL_EASE }}
          className="mt-8 flex flex-col items-start gap-5 sm:mt-9 sm:flex-row sm:items-center sm:gap-7"
        >
          <a
            href="#kapcsolat"
            className="group inline-flex min-h-[52px] items-center justify-center gap-6 bg-accent px-5 text-[12px] font-bold tracking-[0.02em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover sm:min-h-[54px] sm:gap-7 sm:px-6"
          >
            <span>Indítsunk egy projektet</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>

          <a
            href="#szolgaltatasok"
            className="group inline-flex items-center gap-3 text-[12px] font-semibold text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)] transition-colors hover:text-white"
          >
            <span>Fedezd fel, miben segítünk</span>
            <ArrowDown
              className="h-4 w-4 text-accent-soft transition-transform duration-200 group-hover:translate-y-1"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.52 }}
        className="arch-container relative z-10 flex items-center justify-between gap-4 pb-6 text-[9px] font-bold uppercase tracking-[0.18em] text-white/72 sm:pb-7"
      >
        <span>TERVEZÉSTŐL A MEGVALÓSÍTÁSIG</span>

        <div className="flex shrink-0 items-center gap-8">
          <a
            href="#rolunk"
            className="group inline-flex items-center gap-2.5 transition-colors hover:text-white"
          >
            <span>GÖRGESS LE</span>
            <ArrowDown
              className="h-3.5 w-3.5 text-accent-soft transition-transform duration-200 group-hover:translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
          <span
            aria-hidden="true"
            className="hidden font-display text-[11px] font-medium tracking-[0.1em] text-white md:inline"
          >
            01 <span className="px-1.5 text-accent-soft">/</span> 05
          </span>
        </div>
      </motion.div>
    </section>
  );
}
