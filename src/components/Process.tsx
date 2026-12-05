import { motion } from 'framer-motion';
import { ArrowUpRight, Plus } from 'lucide-react';
import { PROCESS_STEPS } from '../config/company';
import { ARCHITECTURAL_EASE, Eyebrow, Reveal } from './Reveal';

export function Process() {
  return (
    <section id="folyamat" className="bg-paper py-20 sm:py-28 lg:py-[132px]">
      <div className="arch-container">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[0.92fr_1.08fr] md:gap-14 lg:gap-[100px]">
          <Reveal className="md:sticky md:top-28 md:self-start">
            <Eyebrow className="mb-5">HOGYAN DOLGOZUNK</Eyebrow>
            <h2 className="font-display text-[clamp(2.4rem,4.7vw,3.9rem)] font-medium leading-[1.08] tracking-[-0.045em] text-ink">
              Átlátható út
              <br />
              <em className="editorial-em text-accent">
                az ötlettől a kész munkáig.
              </em>
            </h2>

            <p className="mt-6 mb-8 max-w-[385px] text-[14px] leading-[1.88] text-ink-secondary/90">
              A jó kezdéshez nem kell kész tervcsomag. Elég, ha elmondod, min
              szeretnél változtatni — a részleteket közösen pontosítjuk.
            </p>

            <a
              href="#kapcsolat"
              className="group inline-flex min-h-[52px] items-center justify-center gap-6 bg-ink px-6 text-[12px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent"
            >
              <span>Kapcsolatfelvétel</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </Reveal>

          <div className="border-t border-ink/16">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.article
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.06,
                  ease: ARCHITECTURAL_EASE,
                }}
                className="group grid min-h-[116px] grid-cols-[36px_1fr_20px] items-start gap-3.5 border-b border-ink/16 py-6 transition-colors duration-200 hover:bg-paper-deep/45 sm:grid-cols-[44px_1fr_22px] sm:gap-4 sm:px-2 sm:py-7"
              >
                <span className="font-display text-[13px] font-medium text-accent">
                  {step.number}
                </span>

                <div>
                  <h3 className="-mt-0.5 font-display text-[17px] font-semibold tracking-[-0.03em] text-ink sm:text-[18px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[400px] text-[13px] leading-[1.75] text-ink-secondary/85">
                    {step.description}
                  </p>
                </div>

                <span
                  className="flex justify-end text-accent transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                >
                  {step.isFinal ? (
                    <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  ) : (
                    <Plus className="h-[17px] w-[17px]" strokeWidth={1.75} />
                  )}
                </span>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
