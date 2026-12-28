export const DEFAULT_CONFIG = {
  padding: 64,
  borderRadius: 16,
  shadow: 58,
  scale: 1.0,
  inset: 0,
  insetColor: '#0d0e12',
  backgroundId: 'raycast-ember',
  customColor: '#18181b',
  grain: 4,
  aspectRatio: 'auto',
  frameStyle: 'glass',
  windowTitle: '',
  browserUrl: 'bezel.studio',
  watermarkEnabled: false,
  watermarkText: '',
  watermarkPosition: 'bottom-right',
  exportFormat: 'png',
  exportQuality: 92,
  exportScale: 2,
};

// 12 Curated Apple / Raycast Backgrounds
export const CURATED_BACKGROUNDS = [
  {
    id: 'raycast-ember',
    name: 'Raycast',
    type: 'mesh',
    base: ['#0e0812', '#1c0d1f'],
    angle: 135,
    orbs: [
      { x: 0.18, y: 0.16, r: 0.72, color: 'rgba(255, 86, 72, 0.74)' },
      { x: 0.85, y: 0.24, r: 0.65, color: 'rgba(147, 51, 234, 0.54)' },
      { x: 0.56, y: 0.92, r: 0.78, color: 'rgba(190, 24, 93, 0.56)' },
    ],
    previewCss:
      'radial-gradient(circle at 18% 18%, rgba(255,86,72,0.85), transparent 60%), radial-gradient(circle at 85% 25%, rgba(147,51,234,0.65), transparent 60%), radial-gradient(circle at 55% 95%, rgba(190,24,93,0.65), transparent 60%), linear-gradient(135deg, #0e0812, #1c0d1f)',
  },
  {
    id: 'apple-midnight',
    name: 'Midnight',
    type: 'mesh',
    base: ['#060b19', '#0f172a'],
    angle: 145,
    orbs: [
      { x: 0.2, y: 0.2, r: 0.75, color: 'rgba(56, 189, 248, 0.54)' },
      { x: 0.82, y: 0.3, r: 0.72, color: 'rgba(99, 102, 241, 0.64)' },
      { x: 0.48, y: 0.88, r: 0.7, color: 'rgba(30, 64, 175, 0.72)' },
    ],
    previewCss:
      'radial-gradient(circle at 20% 20%, rgba(56,189,248,0.65), transparent 58%), radial-gradient(circle at 82% 30%, rgba(99,102,241,0.72), transparent 60%), linear-gradient(145deg, #060b19, #0f172a)',
  },
  {
    id: 'aurora-emerald',
    name: 'Aurora',
    type: 'mesh',
    base: ['#041210', '#091d1c'],
    angle: 135,
    orbs: [
      { x: 0.16, y: 0.28, r: 0.72, color: 'rgba(16, 185, 129, 0.58)' },
      { x: 0.84, y: 0.22, r: 0.66, color: 'rgba(6, 182, 212, 0.52)' },
      { x: 0.5, y: 0.9, r: 0.72, color: 'rgba(13, 148, 136, 0.46)' },
    ],
    previewCss:
      'radial-gradient(circle at 18% 28%, rgba(16,185,129,0.65), transparent 58%), radial-gradient(circle at 84% 22%, rgba(6,182,212,0.58), transparent 58%), linear-gradient(135deg, #041210, #091d1c)',
  },
  {
    id: 'solar-amber',
    name: 'Sunset',
    type: 'mesh',
    base: ['#160c10', '#21101d'],
    angle: 130,
    orbs: [
      { x: 0.22, y: 0.18, r: 0.72, color: 'rgba(249, 115, 22, 0.74)' },
      { x: 0.82, y: 0.26, r: 0.7, color: 'rgba(225, 29, 72, 0.62)' },
      { x: 0.55, y: 0.92, r: 0.7, color: 'rgba(124, 58, 237, 0.54)' },
    ],
    previewCss:
      'radial-gradient(circle at 22% 18%, rgba(249,115,22,0.8), transparent 58%), radial-gradient(circle at 82% 26%, rgba(225,29,72,0.68), transparent 58%), radial-gradient(circle at 55% 92%, rgba(124,58,237,0.6), transparent 60%), linear-gradient(130deg, #160c10, #21101d)',
  },
  {
    id: 'iris-bloom',
    name: 'Iris',
    type: 'mesh',
    base: ['#0d091d', '#16102e'],
    angle: 135,
    orbs: [
      { x: 0.22, y: 0.25, r: 0.75, color: 'rgba(139, 92, 246, 0.7)' },
      { x: 0.82, y: 0.76, r: 0.72, color: 'rgba(236, 72, 153, 0.56)' },
      { x: 0.76, y: 0.14, r: 0.6, color: 'rgba(59, 130, 246, 0.48)' },
    ],
    previewCss:
      'radial-gradient(circle at 22% 25%, rgba(139,92,246,0.75), transparent 60%), radial-gradient(circle at 82% 76%, rgba(236,72,153,0.62), transparent 60%), linear-gradient(135deg, #0d091d, #16102e)',
  },
  {
    id: 'monterey-dusk',
    name: 'Monterey',
    type: 'mesh',
    base: ['#170b2b', '#2b0f3f'],
    angle: 125,
    orbs: [
      { x: 0.14, y: 0.82, r: 0.78, color: 'rgba(217, 70, 239, 0.62)' },
      { x: 0.84, y: 0.16, r: 0.72, color: 'rgba(79, 70, 229, 0.66)' },
      { x: 0.5, y: 0.45, r: 0.6, color: 'rgba(244, 63, 94, 0.36)' },
    ],
    previewCss:
      'radial-gradient(circle at 14% 82%, rgba(217,70,239,0.72), transparent 60%), radial-gradient(circle at 84% 16%, rgba(79,70,229,0.72), transparent 60%), linear-gradient(125deg, #170b2b, #2b0f3f)',
  },
  {
    id: 'oceanic-slate',
    name: 'Oceanic',
    type: 'linear',
    angle: 135,
    stops: [
      { offset: 0, color: '#0c192c' },
      { offset: 0.52, color: '#143154' },
      { offset: 1, color: '#0b2239' },
    ],
    orbs: [
      { x: 0.78, y: 0.2, r: 0.65, color: 'rgba(14, 165, 233, 0.35)' },
    ],
    previewCss:
      'radial-gradient(circle at 78% 20%, rgba(14,165,233,0.45), transparent 60%), linear-gradient(135deg, #0c192c 0%, #143154 52%, #0b2239 100%)',
  },
  {
    id: 'rose-quartz',
    name: 'Rose',
    type: 'mesh',
    base: ['#1c1018', '#291722'],
    angle: 135,
    orbs: [
      { x: 0.22, y: 0.22, r: 0.74, color: 'rgba(251, 113, 133, 0.56)' },
      { x: 0.8, y: 0.78, r: 0.72, color: 'rgba(244, 180, 150, 0.4)' },
    ],
    previewCss:
      'radial-gradient(circle at 22% 22%, rgba(251,113,133,0.68), transparent 60%), radial-gradient(circle at 80% 78%, rgba(244,180,150,0.48), transparent 60%), linear-gradient(135deg, #1c1018, #291722)',
  },
  {
    id: 'nordic-frost',
    name: 'Frost',
    type: 'linear',
    angle: 135,
    stops: [
      { offset: 0, color: '#cbd5e1' },
      { offset: 0.5, color: '#e2e8f0' },
      { offset: 1, color: '#bfdbfe' },
    ],
    previewCss: 'linear-gradient(135deg, #cbd5e1 0%, #e2e8f0 50%, #bfdbfe 100%)',
  },
  {
    id: 'amoled-black',
    name: 'AMOLED',
    type: 'solid',
    color: '#000000',
    previewCss: '#000000',
  },
  {
    id: 'dark-carbon',
    name: 'Carbon',
    type: 'linear',
    angle: 145,
    stops: [
      { offset: 0, color: '#111114' },
      { offset: 0.5, color: '#1b1b20' },
      { offset: 1, color: '#0d0d10' },
    ],
    orbs: [
      { x: 0.28, y: 0.16, r: 0.72, color: 'rgba(255, 255, 255, 0.08)' },
    ],
    previewCss:
      'radial-gradient(circle at 28% 16%, rgba(255,255,255,0.12), transparent 58%), linear-gradient(145deg, #111114 0%, #1d1d23 50%, #0d0d10 100%)',
  },
  {
    id: 'minimal-gray',
    name: 'Light Gray',
    type: 'linear',
    angle: 135,
    stops: [
      { offset: 0, color: '#f4f4f5' },
      { offset: 1, color: '#dcdfe4' },
    ],
    previewCss: 'linear-gradient(135deg, #f4f4f5 0%, #dcdfe4 100%)',
  },
];

export const SPECIAL_BACKGROUNDS = [
  {
    id: 'custom',
    name: 'Custom Color',
    type: 'custom',
    previewCss:
      'conic-gradient(from 90deg, #ff5f6d, #ffc371, #38ef7d, #3b82f6, #a855f7, #ff5f6d)',
  },
  {
    id: 'custom-image',
    name: 'Custom Image',
    type: 'image',
    previewCss: 'linear-gradient(135deg, #1f1f26, #2c2c36)',
  },
  {
    id: 'transparent',
    name: 'Transparent',
    type: 'transparent',
    previewCss:
      'repeating-conic-gradient(#27272a 0% 25%, #18181b 0% 50%) 50% / 10px 10px',
  },
];

export const BACKGROUNDS = [...CURATED_BACKGROUNDS, ...SPECIAL_BACKGROUNDS];

export const ASPECT_RATIOS = [
  { id: 'auto', label: 'Auto', ratio: null },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
];

export const FRAME_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'glass', label: 'Glass' },
  { id: 'macos-dark', label: 'macOS Dark' },
  { id: 'macos-light', label: 'macOS Light' },
  { id: 'browser', label: 'Browser' },
];

export const EXPORT_FORMATS = [
  { id: 'png', mime: 'image/png', ext: 'png', label: 'PNG', hasQuality: false },
  { id: 'webp', mime: 'image/webp', ext: 'webp', label: 'WebP', hasQuality: true },
  { id: 'jpeg', mime: 'image/jpeg', ext: 'jpg', label: 'JPEG', hasQuality: true },
];
