import type { ServiceOption } from '../../shared/contact';
import type { ServiceIconId } from './company';

/**
 * PLACEHOLDER / MINTAÁR KONFIGURÁCIÓ
 * ---------------------------------------------------------------------------
 * Az alábbi négyzetméterárak és szorzók tájékoztató jellegű mintaértékek.
 * A valós piaci / céges egységárak jóváhagyása után itt egyetlen helyen
 * frissíthetők a szolgáltatásokhoz tartozó minimum/maximum Ft/m² sávok.
 */

export type FinishTierId = 'alap' | 'standard' | 'premium';
export type MaterialScopeId = 'teljes' | 'munkadij';

export interface PricingServiceItem {
  id: string;
  index: string;
  tag: string;
  shortTitle: string;
  formOption: ServiceOption;
  icon: ServiceIconId;
  unitLabel: string;
  defaultArea: number;
  minArea: number;
  maxArea: number;
  step: number;
  presets: readonly [number, number, number, number];
  /** Placeholder minimum egységár (Ft / m², Standard + Anyaggal együtt bázison) */
  minUnitPrice: number;
  /** Placeholder maximum egységár (Ft / m², Standard + Anyaggal együtt bázison) */
  maxUnitPrice: number;
}

export interface FinishTierOption {
  id: FinishTierId;
  label: string;
  note: string;
  multiplier: number;
}

export interface MaterialScopeOption {
  id: MaterialScopeId;
  label: string;
  note: string;
  multiplier: number;
}

export interface PriceEstimate {
  service: PricingServiceItem;
  area: number;
  tier: FinishTierOption;
  scope: MaterialScopeOption;
  unitMin: number;
  unitMax: number;
  totalMin: number;
  totalMax: number;
}

export const PRICING_SERVICES: readonly PricingServiceItem[] = [
  {
    id: 'hazepites',
    index: '01',
    tag: 'OTTHON',
    shortTitle: 'Házépítés és generálkivitelezés',
    formOption: 'Házépítés / generálkivitelezés',
    icon: 'home',
    unitLabel: 'm²',
    defaultArea: 120,
    minArea: 30,
    maxArea: 350,
    step: 5,
    presets: [80, 120, 160, 220],
    // Placeholder mintaár: ~520 000–680 000 Ft/m²
    minUnitPrice: 520_000,
    maxUnitPrice: 680_000,
  },
  {
    id: 'felujitas',
    index: '02',
    tag: 'MEGÚJULÁS',
    shortTitle: 'Házfelújítás és bővítés',
    formOption: 'Házfelújítás / bővítés',
    icon: 'renovation',
    unitLabel: 'm²',
    defaultArea: 80,
    minArea: 15,
    maxArea: 250,
    step: 5,
    presets: [40, 80, 120, 180],
    // Placeholder mintaár: ~180 000–260 000 Ft/m²
    minUnitPrice: 180_000,
    maxUnitPrice: 260_000,
  },
  {
    id: 'mellekepulet',
    index: '03',
    tag: 'KÜLTÉR',
    shortTitle: 'Melléképület és előtető',
    formOption: 'Melléképület / előtető',
    icon: 'outbuilding',
    unitLabel: 'm²',
    defaultArea: 25,
    minArea: 8,
    maxArea: 100,
    step: 1,
    presets: [15, 25, 40, 65],
    // Placeholder mintaár: ~140 000–210 000 Ft/m²
    minUnitPrice: 140_000,
    maxUnitPrice: 210_000,
  },
  {
    id: 'kerites',
    index: '04',
    tag: 'HATÁROK',
    shortTitle: 'Kerítésépítés',
    formOption: 'Kerítésépítés',
    icon: 'fence',
    unitLabel: 'm²',
    defaultArea: 30,
    minArea: 10,
    maxArea: 150,
    step: 5,
    presets: [20, 30, 50, 90],
    // Placeholder mintaár: ~45 000–75 000 Ft/m²
    minUnitPrice: 45_000,
    maxUnitPrice: 75_000,
  },
  {
    id: 'terkovezes',
    index: '05',
    tag: 'KÖRNYEZET',
    shortTitle: 'Térkövezés',
    formOption: 'Térkövezés',
    icon: 'paving',
    unitLabel: 'm²',
    defaultArea: 60,
    minArea: 10,
    maxArea: 300,
    step: 5,
    presets: [30, 60, 100, 160],
    // Placeholder mintaár: ~22 000–34 000 Ft/m²
    minUnitPrice: 22_000,
    maxUnitPrice: 34_000,
  },
  {
    id: 'szigeteles',
    index: '06',
    tag: 'VÉDELEM',
    shortTitle: 'Homlokzati hőszigetelés',
    formOption: 'Homlokzati hőszigetelés',
    icon: 'insulation',
    unitLabel: 'm²',
    defaultArea: 140,
    minArea: 20,
    maxArea: 400,
    step: 5,
    presets: [80, 140, 200, 280],
    // Placeholder mintaár: ~24 000–36 000 Ft/m²
    minUnitPrice: 24_000,
    maxUnitPrice: 36_000,
  },
] as const;

export const FINISH_TIERS: readonly FinishTierOption[] = [
  {
    id: 'alap',
    label: 'Alap',
    note: 'Költséghatékony műszaki tartalom',
    multiplier: 0.9,
  },
  {
    id: 'standard',
    label: 'Standard',
    note: 'Kiegyensúlyozott, korszerű kivitel',
    multiplier: 1.0,
  },
  {
    id: 'premium',
    label: 'Prémium',
    note: 'Emelt minőségű anyagok és részletek',
    multiplier: 1.2,
  },
] as const;

export const MATERIAL_SCOPES: readonly MaterialScopeOption[] = [
  {
    id: 'teljes',
    label: 'Anyaggal együtt',
    note: 'Anyagbeszerzés + teljes kivitelezés',
    multiplier: 1.0,
  },
  {
    id: 'munkadij',
    label: 'Csak munkadíj',
    note: 'Megrendelő által biztosított anyaggal',
    multiplier: 0.55,
  },
] as const;

export const DEFAULT_SERVICE_ID = PRICING_SERVICES[0].id;
export const DEFAULT_TIER_ID: FinishTierId = 'standard';
export const DEFAULT_SCOPE_ID: MaterialScopeId = 'teljes';

const huNumberFormatter = new Intl.NumberFormat('hu-HU', {
  maximumFractionDigits: 0,
});

export function formatNumberHu(value: number): string {
  return huNumberFormatter.format(Math.round(value));
}

export function formatHuf(value: number): string {
  return `${formatNumberHu(value)} Ft`;
}

export function clampArea(service: PricingServiceItem, area: number): number {
  if (!Number.isFinite(area)) return service.defaultArea;
  return Math.min(service.maxArea, Math.max(service.minArea, Math.round(area)));
}

function roundToNearest(value: number, increment: number): number {
  return Math.round(value / increment) * increment;
}

export function calculatePriceEstimate(
  service: PricingServiceItem,
  rawArea: number,
  tier: FinishTierOption,
  scope: MaterialScopeOption,
): PriceEstimate {
  const area = clampArea(service, rawArea);
  const combinedMultiplier = tier.multiplier * scope.multiplier;

  const unitMin = roundToNearest(service.minUnitPrice * combinedMultiplier, 500);
  const unitMax = roundToNearest(service.maxUnitPrice * combinedMultiplier, 500);

  const totalMin = roundToNearest(unitMin * area, 10_000);
  const totalMax = roundToNearest(unitMax * area, 10_000);

  return {
    service,
    area,
    tier,
    scope,
    unitMin,
    unitMax,
    totalMin,
    totalMax,
  };
}

export function buildEstimateMessage(estimate: PriceEstimate): string {
  return [
    'Árkalkulátor alapján érdeklődöm az alábbi paraméterekkel:',
    `• Munka típusa: ${estimate.service.formOption}`,
    `• Becsült méret: ${formatNumberHu(estimate.area)} ${estimate.service.unitLabel}`,
    `• Kivitelezési szint: ${estimate.tier.label}`,
    `• Anyagellátás: ${estimate.scope.label}`,
    `• Tájékoztató irányár: ${formatHuf(estimate.totalMin)} – ${formatHuf(estimate.totalMax)}`,
    '',
    'Helyszín és tervezett kezdés:',
  ].join('\n');
}
