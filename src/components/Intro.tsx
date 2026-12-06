import { ArrowUpRight, Crosshair } from 'lucide-react';
import { INTRO_FACTS } from '../config/company';
import { Eyebrow, Reveal } from './Reveal';

export function Intro() {
  return (
    <section
      id="rolunk"
      className="bg-paper pt-20 pb-16 sm:pt-28 sm:pb-24 lg:pt-[132px] lg:pb-[104px]"
    >
      <div className="arch-container">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[0.72fr_2.28fr] lg:grid-cols-[1fr_2.45fr]">
          <Reveal className="flex flex-col items-start justify-between">
            <Eyebrow className="md:mt-3">RÓLUNK</Eyebrow>
            <span
              aria-hidden="true"
              className="hidden text-[10px] font-medium tracking-[0.14em] text-ink-secondary/75 md:inline-block"
            >
              01 — 05
            </span>
          </Reveal>

          <Reveal delay={0.08}>
            <h2 className="font-display text-[clamp(2.15rem,5vw,4.25rem)] font-medium leading-[1.08] tracking-[-0.045em] text-ink">
              Az építkezés több,
              <br />
              mint <em className="editorial-em text-accent">anyag és munka.</em>
            </h2>

            <div className="mt-7 flex items-end justify-between gap-6 sm:mt-9 sm:gap-10">
              <p className="max-w-[520px] text-[14px] leading-[1.88] text-ink-secondary sm:text-[15px]">
                Egy jó kivitelezés az odafigyeléssel kezdődik. A Lecsebo Kft. új
                otthonok, felújítások és kültéri munkák megvalósításában kínál
                segítséget — a kisebb részletektől az összetettebb feladatokig.
              </p>

              <a
                href="#kapcsolat"
                aria-label="Kapcsolatfelvétel"
                className="group grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/20 text-ink transition-all duration-300 hover:rotate-45 hover:border-ink hover:bg-ink hover:text-white sm:h-[52px] sm:w-[52px]"
              >
                <ArrowUpRight
                  className="h-5 w-5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal
          delay={0.14}
          className="mt-14 grid grid-cols-2 gap-y-6 border-t border-ink/16 pt-6 sm:mt-20 md:mt-24 md:grid-cols-4 md:gap-y-0"
        >
          {INTRO_FACTS.map((fact, idx) => (
            <div
              key={fact.id}
              className={`flex min-h-[56px] min-w-0 items-start gap-3 sm:gap-4 ${
                idx % 2 === 0
                  ? 'border-r border-ink/16 pr-3 md:pr-5'
                  : 'pl-3.5 sm:pl-4 md:pl-5'
              } ${
                idx === 0
                  ? 'md:pl-0'
                  : idx === INTRO_FACTS.length - 1
                    ? 'md:border-r-0 md:pr-0'
                    : 'md:border-r md:border-ink/16 md:px-5'
              }`}
            >
              {fact.isLocation ? (
                <Crosshair
                  className="mt-0.5 h-[19px] w-[19px] shrink-0 text-accent"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              ) : (
                <span className="shrink-0 font-display text-[13px] font-medium text-accent">
                  {fact.number}
                </span>
              )}
              <span className="min-w-0 break-words text-[12px] leading-[1.6] text-ink-secondary">
                {fact.lines[0]}
                <br />
                {fact.lines[1]}
              </span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
