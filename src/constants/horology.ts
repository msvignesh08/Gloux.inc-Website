export interface MovementAnnotation {
  id: string;
  title: string;
  code: string;
  description: string;
  side: 'left' | 'right';
  topPct: number;
}

export interface SceneChapter {
  id: number;
  label: string;
  progress: number;
}

export const DEVELOPER_ATTRIBUTION = {
  handle: 'Phantomstrange',
  realName: 'M S Vignesh',
  demoLabel: 'DEMO WEBSITE',
  creditLine: 'Demo website crafted by developer Phantomstrange (M S Vignesh).',
  portfolioUrl: 'https://msvigneshportfolio.vercel.app/',
} as const;

export const MOVEMENT_ANNOTATIONS: MovementAnnotation[] = [
  {
    id: 'mainspringBarrel',
    title: 'MAINSPRING BARREL',
    code: '01',
    description: 'Stores manual winding energy.',
    side: 'left',
    topPct: 16,
  },
  {
    id: 'centerWheel',
    title: 'CENTER WHEEL',
    code: '02',
    description: 'Transfers primary gear drive.',
    side: 'right',
    topPct: 24,
  },
  {
    id: 'thirdWheel',
    title: 'THIRD WHEEL',
    code: '03',
    description: 'Bridges intermediate torque.',
    side: 'left',
    topPct: 37,
  },
  {
    id: 'fourthWheel',
    title: 'FOURTH WHEEL',
    code: '04',
    description: 'Drives 1/5s timing axis.',
    side: 'right',
    topPct: 45,
  },
  {
    id: 'escapeWheel',
    title: 'ESCAPE WHEEL',
    code: '05',
    description: 'Regulates escapement release.',
    side: 'left',
    topPct: 58,
  },
  {
    id: 'palletFork',
    title: 'PALLET FORK',
    code: '06',
    description: 'Synthetic ruby impulse lever.',
    side: 'right',
    topPct: 65,
  },
  {
    id: 'balanceWheel',
    title: 'BALANCE WHEEL',
    code: '07',
    description: '18,000 A/h oscillating regulator.',
    side: 'left',
    topPct: 78,
  },
  {
    id: 'hairspring',
    title: 'HAIRSPRING',
    code: '08',
    description: 'Isochronous restoring coil.',
    side: 'right',
    topPct: 84,
  },
];

export const SCENE_CHAPTERS: SceneChapter[] = [
  { id: 1, label: '01 · BLUEPRINT', progress: 0.04 },
  { id: 2, label: '02 · APPROACH', progress: 0.19 },
  { id: 3, label: '03 · GENESIS', progress: 0.33 },
  { id: 4, label: '04 · ELEVATION', progress: 0.46 },
  { id: 5, label: '05 · CALIBRE', progress: 0.60 },
  { id: 6, label: '06 · ANATOMY', progress: 0.73 },
  { id: 7, label: '07 · ASSEMBLY', progress: 0.85 },
  { id: 8, label: '08 · PRESENTATION', progress: 0.96 },
];
