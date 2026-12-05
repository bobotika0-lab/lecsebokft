import { useMemo, useState, type ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Calculator,
  Fence,
  Hammer,
  Home,
  Info,
  LayoutGrid,
  RotateCcw,
  ShieldCheck,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';
import type { ServiceOption } from '../../shared/contact';
import type { ServiceIconId } from '../config/company';
import {
  buildEstimateMessage,
  calculatePriceEstimate,
  clampArea,
  DEFAULT_SCOPE_ID,
  DEFAULT_SERVICE_ID,
  DEFAULT_TIER_ID,
  FINISH_TIERS,
  formatHuf,
  formatNumberHu,
  MATERIAL_SCOPES,
  PRICING_SERVICES,
  type FinishTierId,
  type MaterialScopeId,
  type PricingServiceItem,
} from '../config/pricing';
import { ARCHITECTURAL_EASE, Eyebrow, Reveal } from './Reveal';

const SERVICE_ICONS: Record<ServiceIconId, LucideIcon> = {
  home: Home,
  renovation: Hammer,
  outbuilding: Warehouse,
  fence: Fence,
  paving: LayoutGrid,
  insulation: ShieldCheck,
};

interface PriceCalculatorProps {
  onApplyEstimate: (service: ServiceOption, message: string) => void;
}

export function PriceCalculator({ onApplyEstimate }: PriceCalculatorProps) {
  const [selectedServiceId, setSelectedServiceId] =
    useState<string>(DEFAULT_SERVICE_ID);
  const [area, setArea] = useState<number>(PRICING_SERVICES[0].defaultArea);
  const [areaInput, setAreaInput] = useState<string>(
    String(PRICING_SERVICES[0].defaultArea),
  );
  const [tierId, setTierId] = useState<FinishTierId>(DEFAULT_TIER_ID);
  const [scopeId, setScopeId] = useState<MaterialScopeId>(DEFAULT_SCOPE_ID);

  const selectedService = useMemo(
    () =>
      PRICING_SERVICES.find((item) => item.id === selectedServiceId) ??
      PRICING_SERVICES[0],
    [selectedServiceId],
  );

  const selectedTier = useMemo(
    () => FINISH_TIERS.find((item) => item.id === tierId) ?? FINISH_TIERS[1],
    [tierId],
  );

  const selectedScope = useMemo(
    () =>
      MATERIAL_SCOPES.find((item) => item.id === scopeId) ?? MATERIAL_SCOPES[0],
    [scopeId],
  );

  const estimate = useMemo(
    () =>
      calculatePriceEstimate(
        selectedService,
        area,
        selectedTier,
        selectedScope,
      ),
    [selectedService, area, selectedTier, selectedScope],
  );

  const sliderPercentage = useMemo(() => {
    const span = selectedService.maxArea - selectedService.minArea;
    if (span <= 0) return 0;
    return ((estimate.area - selectedService.minArea) / span) * 100;
  }, [estimate.area, selectedService.maxArea, selectedService.minArea]);

  const handleSelectService = (service: PricingServiceItem) => {
    setSelectedServiceId(service.id);
    setArea(service.defaultArea);
    setAreaInput(String(service.defaultArea));
  };

  const handleAreaInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setAreaInput(raw);

    if (raw.trim() === '') return;

    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      setArea(clampArea(selectedService, parsed));
    }
  };

  const handleAreaInputBlur = () => {
    const parsed = Number(areaInput);
    const nextArea =
      areaInput.trim() === '' || !Number.isFinite(parsed)
        ? selectedService.defaultArea
        : clampArea(selectedService, parsed);
    setArea(nextArea);
    setAreaInput(String(nextArea));
  };

  const handleSliderChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextArea = clampArea(selectedService, Number(event.target.value));
    setArea(nextArea);
    setAreaInput(String(nextArea));
  };

  const handlePresetClick = (preset: number) => {
    const nextArea = clampArea(selectedService, preset);
    setArea(nextArea);
    setAreaInput(String(nextArea));
  };

  const handleReset = () => {
    const defaultService = PRICING_SERVICES[0];
    setSelectedServiceId(defaultService.id);
    setArea(defaultService.defaultArea);
    setAreaInput(String(defaultService.defaultArea));
    setTierId(DEFAULT_TIER_ID);
    setScopeId(DEFAULT_SCOPE_ID);
  };

  const handleApply = () => {
    const summaryMessage = buildEstimateMessage(estimate);
    onApplyEstimate(selectedService.formOption, summaryMessage);
  };

  const isDefaultState =
    selectedServiceId === DEFAULT_SERVICE_ID &&
    estimate.area === PRICING_SERVICES[0].defaultArea &&
    tierId === DEFAULT_TIER_ID &&
    scopeId === DEFAULT_SCOPE_ID;

  return (
    <section
      id="kalkulator"
      className="bg-paper py-20 sm:py-28 lg:py-[132px]"
      aria-labelledby="kalkulator-heading"
    >
      <div className="arch-container">
        <Reveal className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end md:gap-12">
          <div>
            <Eyebrow className="mb-5">IRÁNYÁR KALKULÁTOR</Eyebrow>
            <h2
              id="kalkulator-heading"
              className="font-display text-[clamp(2.45rem,5vw,4.25rem)] font-medium leading-[1.08] tracking-[-0.045em] text-ink"
            >
              Tervezz előre
              <br />
              <em className="editorial-em text-accent">négyzetméter alapon.</em>
            </h2>
          </div>

          <p className="max-w-[345px] text-[13px] leading-[1.82] text-muted md:mb-2">
            Állítsd be a munka típusát, a becsült felületet és a kivitelezési
            szintet egy gyors, tájékoztató nagyságrendi kalkulációhoz.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          {/* Left column: interactive controls */}
          <Reveal className="min-w-0 space-y-8 sm:space-y-9">
            {/* 01 — Service selection */}
            <div>
              <div className="mb-3.5 flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-muted">
                  01 / Munka típusa
                </p>
                <span className="text-[11px] font-medium text-ink-secondary">
                  {selectedService.index} — {selectedService.tag}
                </span>
              </div>

              <div
                className="grid grid-cols-1 border-t border-l border-ink/20 sm:grid-cols-2 md:grid-cols-3"
                role="group"
                aria-label="Szolgáltatás kiválasztása"
              >
                {PRICING_SERVICES.map((service) => {
                  const Icon = SERVICE_ICONS[service.icon];
                  const isSelected = service.id === selectedService.id;

                  return (
                    <button
                      key={service.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectService(service)}
                      className={`group flex min-w-0 cursor-pointer flex-col border-r border-b border-ink/20 p-4 text-left transition-colors duration-200 sm:p-5 ${
                        isSelected
                          ? 'bg-dark text-white'
                          : 'bg-transparent text-ink hover:bg-white/55'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className={`text-[9px] font-bold uppercase tracking-[0.15em] ${
                            isSelected ? 'text-white/55' : 'text-muted'
                          }`}
                        >
                          {service.index} / {service.tag}
                        </span>
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                            isSelected ? 'text-accent-soft' : 'text-accent'
                          }`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </div>

                      <span className="mt-3.5 font-display text-[15px] font-semibold leading-[1.28] tracking-[-0.03em]">
                        {service.shortTitle}
                      </span>

                      <span
                        className={`mt-2 text-[11px] tabular-nums ${
                          isSelected ? 'text-white/60' : 'text-muted'
                        }`}
                      >
                        {formatNumberHu(service.minUnitPrice)}–
                        {formatNumberHu(service.maxUnitPrice)} Ft/
                        {service.unitLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02 — Area input + slider + presets */}
            <div className="border border-ink/20 bg-offwhite/65 p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <label
                    htmlFor="calculator-area-input"
                    className="block text-[10px] font-bold uppercase tracking-[0.17em] text-muted"
                  >
                    02 / Becsült alapterület vagy felület
                  </label>
                  <p className="mt-1.5 text-[12px] text-ink-secondary">
                    Tartomány: {formatNumberHu(selectedService.minArea)}–
                    {formatNumberHu(selectedService.maxArea)}{' '}
                    {selectedService.unitLabel}
                  </p>
                </div>

                <div className="flex items-baseline gap-2 border-b border-ink/30 pb-1.5 focus-within:border-accent">
                  <input
                    id="calculator-area-input"
                    type="number"
                    inputMode="numeric"
                    min={selectedService.minArea}
                    max={selectedService.maxArea}
                    step={selectedService.step}
                    value={areaInput}
                    onChange={handleAreaInputChange}
                    onBlur={handleAreaInputBlur}
                    aria-label="Terület négyzetméterben"
                    className="w-[104px] bg-transparent font-display text-[28px] font-semibold leading-none tracking-[-0.04em] text-ink tabular-nums focus:outline-none sm:text-right sm:text-[32px]"
                  />
                  <span className="text-[13px] font-semibold text-muted">
                    {selectedService.unitLabel}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <input
                  id="calculator-area-slider"
                  type="range"
                  min={selectedService.minArea}
                  max={selectedService.maxArea}
                  step={selectedService.step}
                  value={estimate.area}
                  onChange={handleSliderChange}
                  aria-label="Terület csúszka négyzetméterben"
                  style={{
                    background: `linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${sliderPercentage}%, rgba(32, 35, 31, 0.16) ${sliderPercentage}%, rgba(32, 35, 31, 0.16) 100%)`,
                  }}
                  className="arch-range h-[3px] w-full cursor-pointer appearance-none bg-ink/15"
                />
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted tabular-nums">
                  <span>
                    {formatNumberHu(selectedService.minArea)}{' '}
                    {selectedService.unitLabel}
                  </span>
                  <span>
                    {formatNumberHu(selectedService.maxArea)}{' '}
                    {selectedService.unitLabel}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {selectedService.presets.map((preset) => {
                  const isActivePreset = estimate.area === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      aria-pressed={isActivePreset}
                      onClick={() => handlePresetClick(preset)}
                      className={`cursor-pointer border px-3 py-2.5 text-[12px] font-semibold tabular-nums transition-colors duration-200 ${
                        isActivePreset
                          ? 'border-ink bg-ink text-white'
                          : 'border-ink/20 bg-transparent text-ink hover:border-ink hover:bg-white/70'
                      }`}
                    >
                      {formatNumberHu(preset)} {selectedService.unitLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 03 — Finish tier & 04 — Material scope */}
            <div className="grid grid-cols-1 gap-6 sm:gap-7">
              <div>
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.17em] text-muted">
                  03 / Kivitelezési szint
                </p>
                <div
                  className="grid grid-cols-1 border-t border-l border-ink/20 sm:grid-cols-3"
                  role="group"
                  aria-label="Kivitelezési szint"
                >
                  {FINISH_TIERS.map((tier) => {
                    const isSelected = tier.id === selectedTier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setTierId(tier.id)}
                        className={`flex cursor-pointer flex-col border-r border-b border-ink/20 p-4 text-left transition-colors duration-200 ${
                          isSelected
                            ? 'bg-dark text-white'
                            : 'bg-transparent text-ink hover:bg-white/55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">
                            {tier.label}
                          </span>
                          <span
                            className={`text-[10px] font-bold tracking-[0.12em] tabular-nums ${
                              isSelected ? 'text-accent-soft' : 'text-accent'
                            }`}
                          >
                            ×{tier.multiplier.toFixed(1).replace('.', ',')}
                          </span>
                        </div>
                        <span
                          className={`mt-1.5 text-[11px] leading-[1.55] ${
                            isSelected ? 'text-white/62' : 'text-muted'
                          }`}
                        >
                          {tier.note}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.17em] text-muted">
                  04 / Anyagellátás
                </p>
                <div
                  className="grid grid-cols-1 border-t border-l border-ink/20 sm:grid-cols-2"
                  role="group"
                  aria-label="Anyagellátás módja"
                >
                  {MATERIAL_SCOPES.map((scope) => {
                    const isSelected = scope.id === selectedScope.id;
                    return (
                      <button
                        key={scope.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setScopeId(scope.id)}
                        className={`flex cursor-pointer flex-col border-r border-b border-ink/20 p-4 text-left transition-colors duration-200 ${
                          isSelected
                            ? 'bg-dark text-white'
                            : 'bg-transparent text-ink hover:bg-white/55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">
                            {scope.label}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-[0.12em] ${
                              isSelected ? 'text-accent-soft' : 'text-muted'
                            }`}
                          >
                            {scope.id === 'teljes' ? 'Komplett' : 'Munkadíj'}
                          </span>
                        </div>
                        <span
                          className={`mt-1.5 text-[11px] leading-[1.55] ${
                            isSelected ? 'text-white/62' : 'text-muted'
                          }`}
                        >
                          {scope.note}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right column: deep charcoal architectural estimate card */}
          <Reveal delay={0.08} className="min-w-0 lg:sticky lg:top-[106px]">
            <div className="border border-ink/20 bg-dark p-6 text-white sm:p-8">
              <div className="flex items-center justify-between border-b border-white/14 pb-5 text-[9px] font-bold uppercase tracking-[0.17em] text-white/52">
                <span>TÁJÉKOZTATÓ IRÁNYÁR</span>
                <Calculator
                  className="h-4 w-4 text-accent-soft"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-6" aria-live="polite" aria-atomic="true">
                <p className="text-[11px] font-medium text-white/58">
                  Becsült költségsáv
                </p>

                <motion.p
                  key={`${estimate.totalMin}-${estimate.totalMax}`}
                  initial={{ opacity: 0.65, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                  className="mt-2 font-display text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.04em] text-white tabular-nums"
                >
                  {formatNumberHu(estimate.totalMin)} –{' '}
                  <span className="text-accent-soft">
                    {formatHuf(estimate.totalMax)}
                  </span>
                </motion.p>

                <p className="mt-2.5 text-[12px] text-white/65 tabular-nums">
                  Egységár:{' '}
                  <span className="font-semibold text-white/90">
                    {formatNumberHu(estimate.unitMin)} –{' '}
                    {formatNumberHu(estimate.unitMax)} Ft /{' '}
                    {selectedService.unitLabel}
                  </span>
                </p>
              </div>

              <dl className="mt-7 divide-y divide-white/12 border-y border-white/14 text-[12px]">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-white/52">Munka típusa</dt>
                  <dd className="text-right font-medium text-white/92">
                    {selectedService.formOption}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-white/52">Felület</dt>
                  <dd className="text-right font-medium text-white/92 tabular-nums">
                    {formatNumberHu(estimate.area)} {selectedService.unitLabel}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-white/52">Kivitelezési szint</dt>
                  <dd className="text-right font-medium text-white/92">
                    {selectedTier.label}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-white/52">Anyagellátás</dt>
                  <dd className="text-right font-medium text-white/92">
                    {selectedScope.label}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex items-start gap-2.5 border border-white/12 bg-dark-surface/85 p-3.5 text-[11px] leading-[1.68] text-white/64">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-soft"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p>
                  A feltüntetett összegek tájékoztató jellegű mintaárak, nem
                  minősülnek hivatalos árajánlatnak. A pontos költségvetést
                  minden esetben helyszíni felmérés és műszaki egyeztetés
                  alapján adjuk meg.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleApply}
                  className="group flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-3 bg-accent px-5 text-[12px] font-bold tracking-[0.02em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
                >
                  <span>Pontos ajánlatot kérek erre</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isDefaultState}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border border-white/18 px-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75 transition-colors hover:border-white/45 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Visszaállítás alaphelyzetbe</span>
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
