import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY } from '../config/company';
import { Eyebrow, Reveal } from './Reveal';

export function Statement() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[540px] items-center overflow-hidden bg-[#414841] py-24 text-white sm:min-h-[600px] sm:py-32"
    >
      <motion.div
        style={{ y: imageY }}
        className="pointer-events-none absolute -inset-y-12 inset-x-0 will-change-transform"
      >
        <img
          src={COMPANY.media.statementImage}
          alt={COMPANY.media.statementAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-[58%_54%] saturate-[0.72] md:object-[center_54%]"
        />
      </motion.div>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(24,29,25,0.9) 0%, rgba(24,29,25,0.64) 56%, rgba(24,29,25,0.2) 100%), linear-gradient(0deg, rgba(20,24,21,0.5) 0%, transparent 45%)',
        }}
        aria-hidden="true"
      />

      <div className="arch-container relative z-10">
        <Reveal amount={0.05} duration={0.45} y={14}>
          <Eyebrow tone="light" className="mb-6">
            A JÓ MUNKA ALAPJA
          </Eyebrow>

          <h2 className="font-display text-[clamp(2.2rem,6vw,4.85rem)] font-medium leading-[1.05] tracking-[-0.045em]">
            Rend a folyamatban.
            <br />
            <em className="editorial-em text-accent-soft">
              Figyelem a részletekben.
            </em>
          </h2>

          <p className="mt-6 mb-7 max-w-[420px] text-[14px] leading-[1.85] text-white/84 sm:text-[15px]">
            Minden projekt más. A közös pont az, hogy először megértjük a
            feladatot, aztán a megfelelő megoldást keressük hozzá.
          </p>

          <a
            href="#folyamat"
            className="group inline-flex items-center gap-3 text-[12px] font-semibold text-white/92 transition-colors hover:text-white"
          >
            <span>Ismerd meg a folyamatot</span>
            <ArrowUpRight
              className="h-4 w-4 text-accent-soft transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-5 bottom-6 z-10 text-[9px] font-bold uppercase tracking-[0.18em] text-white/70 sm:right-8 sm:bottom-7"
      >
        {COMPANY.brandUpper} {COMPANY.legalSuffix} · {COMPANY.city.toUpperCase()}
      </span>
    </section>
  );
}
