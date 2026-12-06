import type { ServiceOption } from '../../shared/contact';

export type ServiceIconId =
  | 'home'
  | 'renovation'
  | 'outbuilding'
  | 'fence'
  | 'paving'
  | 'insulation';

export interface ServiceItem {
  id: string;
  index: string;
  tag: string;
  titleLines: [string] | [string, string];
  fullTitle: string;
  formOption: ServiceOption;
  summary: string;
  details: string;
  highlights: readonly string[];
  icon: ServiceIconId;
  featured?: boolean;
}

export interface ProcessStepItem {
  number: string;
  title: string;
  description: string;
  isFinal?: boolean;
}

export interface FactItem {
  id: string;
  number?: string;
  isLocation?: boolean;
  lines: [string, string];
}

export interface CompanyConfig {
  brandUpper: string;
  legalSuffix: string;
  legalName: string;
  tagline: string;
  city: string;
  country: string;
  address: string;
  email: string;
  siteUrl: string;
  /**
   * Optional verified phone number — leave empty until confirmed.
   * When populated (e.g. '+36 30 123 4567'), it appears automatically in the contact section & legal modal.
   */
  phone: string;
  /**
   * Optional official company registry metadata for Impresszum (leave empty until verified).
   */
  taxNumber: string;
  registrationNumber: string;
  registryCourt: string;
  hostingProvider: string;
  hostingAddress: string;
  /**
   * Replace with Lecsebo Kft.'s own approved project photography placed in `/public/images/...`.
   */
  media: {
    heroImage: string;
    heroAlt: string;
    statementImage: string;
    statementAlt: string;
  };
}

export const COMPANY: CompanyConfig = {
  brandUpper: 'LECSEBO',
  legalSuffix: 'KFT.',
  legalName: 'Lecsebo Kft.',
  tagline: 'Építőipari kivitelezés',
  city: 'Kisbér',
  country: 'Magyarország',
  address: '2870 Kisbér, Deák Ferenc utca 40.',
  email: 'lecsebokft@gmail.com',
  siteUrl: 'https://lecsebo-kft.vercel.app',
  phone: '',
  taxNumber: '',
  registrationNumber: '',
  registryCourt: '',
  hostingProvider: 'Vercel Inc.',
  hostingAddress: '440 N Barranca Ave #4133, Covina, CA 91723, USA',
  media: {
    heroImage:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=88',
    heroAlt: 'Modern családi ház letisztult építészeti részletekkel',
    statementImage:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=85',
    statementAlt: 'Építészeti részlet természetes fényben',
  },
};

export const NAV_LINKS = [
  { href: '#rolunk', id: 'rolunk', label: 'Rólunk' },
  { href: '#szolgaltatasok', id: 'szolgaltatasok', label: 'Szolgáltatások' },
  { href: '#kalkulator', id: 'kalkulator', label: 'Árkalkulátor' },
  { href: '#folyamat', id: 'folyamat', label: 'Hogyan dolgozunk' },
] as const;

export const INTRO_FACTS: readonly FactItem[] = [
  {
    id: 'custom',
    number: '01',
    lines: ['Személyre szabott', 'megoldások'],
  },
  {
    id: 'process',
    number: '02',
    lines: ['Egyeztetés és', 'tervezhető folyamat'],
  },
  {
    id: 'scope',
    number: '03',
    lines: ['Többféle építőipari', 'munkaterület'],
  },
  {
    id: 'location',
    isLocation: true,
    lines: [COMPANY.city, COMPANY.country],
  },
];

export const SERVICES: readonly ServiceItem[] = [
  {
    id: 'hazepites',
    index: '01',
    tag: 'OTTHON',
    titleLines: ['Házépítés és', 'generálkivitelezés'],
    fullTitle: 'Házépítés és generálkivitelezés',
    formOption: 'Házépítés / generálkivitelezés',
    summary:
      'Új otthonok és összetettebb építési munkák koordinált megvalósítása.',
    details:
      'Az alapozástól a szerkezetépítésen át a befejező munkafázisokig átláthatóan összehangoljuk az építkezés lépéseit, hogy a teljes folyamat egy kézben maradjon.',
    highlights: [
      'Teljes körű munkafázis-koordináció és ütemezés',
      'Korszerű szerkezetépítési és kőműves megoldások',
      'Folyamatos helyszíni egyeztetés a megrendelővel',
    ],
    icon: 'home',
    featured: true,
  },
  {
    id: 'felujitas',
    index: '02',
    tag: 'MEGÚJULÁS',
    titleLines: ['Házfelújítás', 'és bővítés'],
    fullTitle: 'Házfelújítás és bővítés',
    formOption: 'Házfelújítás / bővítés',
    summary:
      'Meglévő terek korszerűsítése, átalakítása és új funkciókkal bővítése.',
    details:
      'Régi családi házak átgondolt felújítása, belső terek átszervezése, hozzáépítés és szerkezeti korszerűsítés a meglévő adottságok tiszteletben tartásával.',
    highlights: [
      'Teljes és részleges lakóépület-korszerűsítés',
      'Válaszfalak, nyílászárók és belső terek átalakítása',
      'Családi házak bővítése, új helyiségek kialakítása',
    ],
    icon: 'renovation',
  },
  {
    id: 'mellekepulet',
    index: '03',
    tag: 'KÜLTÉR',
    titleLines: ['Melléképületek', 'és előtetők'],
    fullTitle: 'Melléképületek és előtetők',
    formOption: 'Melléképület / előtető',
    summary:
      'Hasznos kültéri terek, melléképületek és előtetők kivitelezése.',
    details:
      'Az otthon stílusához illeszkedő garázsok, kerti tárolók, teraszfedések és előtetők tartós, időjárásálló kivitelezése.',
    highlights: [
      'Garázsok, tárolók és kerti melléképületek',
      'Teraszfedések és bejárati előtetők készítése',
      'Az ingatlan meglévő arculatához illő kialakítás',
    ],
    icon: 'outbuilding',
  },
  {
    id: 'kerites',
    index: '04',
    tag: 'HATÁROK',
    titleLines: ['Kerítésépítés'],
    fullTitle: 'Kerítésépítés',
    formOption: 'Kerítésépítés',
    summary:
      'Az ingatlan karakteréhez illő, funkcionális kerítések és határolók.',
    details:
      'Stabil alapozással és pontos kivitelezéssel készülő utcafronti és telekhatároló kerítések, lábazatok és pillérek kialakítása.',
    highlights: [
      'Kerítésalapok, lábazatok és pillérek építése',
      'Modern és klasszikus kerítésrendszerek megvalósítása',
      'Kapubeállók előkészítése és környezetrendezés',
    ],
    icon: 'fence',
  },
  {
    id: 'terkovezes',
    index: '05',
    tag: 'KÖRNYEZET',
    titleLines: ['Térkövezés'],
    fullTitle: 'Térkövezés',
    formOption: 'Térkövezés',
    summary:
      'Rendezett járdák, kocsibeállók és praktikus kültéri burkolatok.',
    details:
      'Megfelelő rétegrenddel, gondos vízelvezetéssel és precíz szegélyezéssel készülő térkő burkolatok udvarokra, járdákra és gépkocsibeállókra.',
    highlights: [
      'Teherbíró alépítmény és vízelvezetés kialakítása',
      'Kocsibeállók, kerti utak, teraszok és járdák burkolása',
      'Szegélykő-lerakás és pontos szintezés',
    ],
    icon: 'paving',
  },
  {
    id: 'szigeteles',
    index: '06',
    tag: 'VÉDELEM',
    titleLines: ['Homlokzati', 'hőszigetelés'],
    fullTitle: 'Homlokzati hőszigetelés',
    formOption: 'Homlokzati hőszigetelés',
    summary:
      'Homlokzati hőszigetelés és kapcsolódó épületbefejező munkálatok.',
    details:
      'Energiatakarékos homlokzati hőszigetelő rendszerek szakszerű kivitelezése, hálózása, nemesvakolása és esztétikus külső megújítása.',
    highlights: [
      'Komplett homlokzati hőszigetelő rendszerek kivitelezése',
      'Lábazati szigetelés és élvédőzés pontos kidolgozása',
      'Esztétikus nemesvakolás és befejező munkák',
    ],
    icon: 'insulation',
  },
];

export const PROCESS_STEPS: readonly ProcessStepItem[] = [
  {
    number: '01',
    title: 'Meghallgatjuk az elképzelést',
    description:
      'Megismerjük a projekt célját, helyszínét és a legfontosabb igényeket.',
  },
  {
    number: '02',
    title: 'Pontosítjuk a feladatot',
    description:
      'Egyeztetjük a szükséges munkafázisokat, a műszaki tartalmat és a következő lépéseket.',
  },
  {
    number: '03',
    title: 'Előkészítjük a kivitelezést',
    description:
      'A megbeszélt részletek alapján összeállítjuk az árajánlatot és egyeztetjük az ütemezést.',
  },
  {
    number: '04',
    title: 'Megvalósítjuk a munkát',
    description:
      'A jóváhagyott tervek és ütemezés szerint elvégezzük a kivitelezést, majd egyeztetve átadjuk a kész munkát.',
    isFinal: true,
  },
];
