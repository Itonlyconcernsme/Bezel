import { translations } from '../i18n/translations.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

function drawCodeDemo(ctx, W, H, copy) {
  // Deep Raycast / Apple dark editor background
  ctx.fillStyle = '#0d0e12';
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient top glow
  const glow = ctx.createRadialGradient(W * 0.5, 0, 20, W * 0.5, 0, W * 0.65);
  glow.addColorStop(0, 'rgba(255, 99, 99, 0.08)');
  glow.addColorStop(1, 'rgba(13, 14, 18, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Top tab bar
  ctx.fillStyle = '#13141a';
  ctx.fillRect(0, 0, W, 68);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fillRect(0, 67, W, 1);

  // Active file pill
  roundRect(ctx, 28, 16, 236, 36, 10);
  ctx.fillStyle = '#1d1f29';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Small accent dot
  ctx.beginPath();
  ctx.arc(50, 34, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#fb7185';
  ctx.fill();

  ctx.font = '500 18px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#f4f4f5';
  ctx.fillText('renderScene.js', 66, 40);

  // Inactive tab
  ctx.fillStyle = '#a1a1aa';
  ctx.fillText('presets.js', 292, 40);

  // Right status badge
  roundRect(ctx, W - 216, 18, 186, 32, 8);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
  ctx.fill();
  ctx.font = '500 15px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#34d399';
  ctx.fillText(copy.badge, W - 200, 39);

  // Code lines
  const codeLines = [
    [
      { text: 'export ', color: '#f472b6' },
      { text: 'function ', color: '#c084fc' },
      { text: 'renderScene', color: '#60a5fa' },
      { text: '(canvas, image, config) {', color: '#e4e4e7' },
    ],
    [
      { text: '  const ', color: '#c084fc' },
      { text: 'ctx ', color: '#e4e4e7' },
      { text: '= ', color: '#f472b6' },
      { text: 'canvas.', color: '#e4e4e7' },
      { text: 'getContext', color: '#60a5fa' },
      { text: '(', color: '#e4e4e7' },
      { text: "'2d'", color: '#34d399' },
      { text: ');', color: '#e4e4e7' },
    ],
    [
      { text: '  const ', color: '#c084fc' },
      { text: 'dpr ', color: '#e4e4e7' },
      { text: '= ', color: '#f472b6' },
      { text: 'Math.', color: '#e4e4e7' },
      { text: 'max', color: '#60a5fa' },
      { text: '(window.devicePixelRatio, ', color: '#e4e4e7' },
      { text: '2', color: '#fbbf24' },
      { text: ');', color: '#e4e4e7' },
    ],
    [],
    [{ text: copy.shadowComment, color: '#71717a' }],
    [
      { text: '  drawMeshBackdrop', color: '#60a5fa' },
      { text: '(ctx, sceneW, sceneH, config.bg);', color: '#e4e4e7' },
    ],
    [
      { text: '  drawSoftShadows', color: '#60a5fa' },
      { text: '(ctx, card, config.shadow);', color: '#e4e4e7' },
    ],
    [],
    [
      { text: '  ctx.', color: '#e4e4e7' },
      { text: 'roundRect', color: '#60a5fa' },
      { text: '(card.x, card.y, card.w, card.h, config.radius);', color: '#e4e4e7' },
    ],
    [
      { text: '  ctx.', color: '#e4e4e7' },
      { text: 'clip', color: '#60a5fa' },
      { text: '();', color: '#e4e4e7' },
    ],
    [
      { text: '  ctx.', color: '#e4e4e7' },
      { text: 'drawImage', color: '#60a5fa' },
      { text: '(image, card.x, card.y, card.w, card.h);', color: '#e4e4e7' },
    ],
    [
      { text: '  return ', color: '#f472b6' },
      { text: '{ ', color: '#e4e4e7' },
      { text: 'crisp', color: '#fbbf24' },
      { text: ': ', color: '#e4e4e7' },
      { text: 'true', color: '#34d399' },
      { text: ', dpr };', color: '#e4e4e7' },
    ],
    [{ text: '}', color: '#e4e4e7' }],
  ];

  const startY = 128;
  const lineH = 44;

  // Highlight active line
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.fillRect(0, startY + 6 * lineH - 29, W, lineH);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(0, startY + 6 * lineH - 29, 4, lineH);

  ctx.font = '400 22px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

  codeLines.forEach((tokens, idx) => {
    const y = startY + idx * lineH;
    // Line number
    ctx.fillStyle = idx === 6 ? '#a1a1aa' : '#52525b';
    const numStr = String(idx + 1).padStart(2, ' ');
    ctx.fillText(numStr, 36, y);

    // Code tokens
    let x = 96;
    for (const token of tokens) {
      ctx.fillStyle = token.color;
      ctx.fillText(token.text, x, y);
      x += ctx.measureText(token.text).width;
    }
  });

  // Footer status bar
  ctx.fillStyle = '#13141a';
  ctx.fillRect(0, H - 52, W, 52);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fillRect(0, H - 52, W, 1);

  ctx.font = '500 16px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#a1a1aa';
  ctx.textAlign = 'left';
  ctx.fillText(copy.footerLeft, 36, H - 20);

  ctx.fillStyle = '#d4d4d8';
  ctx.textAlign = 'right';
  ctx.fillText(copy.footerRight, W - 36, H - 20);
  ctx.textAlign = 'left';
}

function drawDashboardDemo(ctx, W, H, copy) {
  ctx.fillStyle = '#0c0c0f';
  ctx.fillRect(0, 0, W, H);

  // Subtle mesh accent
  const glow = ctx.createRadialGradient(W * 0.82, H * 0.14, 10, W * 0.82, H * 0.14, W * 0.6);
  glow.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
  glow.addColorStop(1, 'rgba(12, 12, 15, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Header
  ctx.font = '600 32px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#fafafa';
  ctx.fillText(copy.title, 56, 84);

  ctx.font = '400 18px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#a1a1aa';
  ctx.fillText(copy.subtitle, 56, 118);

  // Live pill
  ctx.font = '500 16px "Inter", system-ui, sans-serif';
  const badgeTextW = ctx.measureText(copy.liveBadge).width;
  const badgeW = Math.max(138, Math.ceil(badgeTextW + 36));
  const badgeX = W - 56 - badgeW;
  roundRect(ctx, badgeX, 54, badgeW, 38, 19);
  ctx.fillStyle = 'rgba(52, 211, 153, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#34d399';
  ctx.textAlign = 'center';
  ctx.fillText(copy.liveBadge, badgeX + badgeW / 2, 79);
  ctx.textAlign = 'left';

  // Metric cards
  const cardW = (W - 112 - 40) / 3;
  copy.metrics.forEach((m, idx) => {
    const x = 56 + idx * (cardW + 20);
    const y = 160;
    roundRect(ctx, x, y, cardW, 152, 18);
    ctx.fillStyle = '#141419';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '500 17px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#a1a1aa';
    ctx.fillText(m.label, x + 26, y + 44);

    ctx.font = '600 40px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#fafafa';
    ctx.fillText(m.value, x + 26, y + 100);

    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillStyle = m.accent;
    ctx.fillText(m.delta, x + 26, y + 132);
  });

  // Chart container
  const chartX = 56;
  const chartY = 342;
  const chartW = W - 112;
  const chartH = H - 398;
  roundRect(ctx, chartX, chartY, chartW, chartH, 20);
  ctx.fillStyle = '#141419';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '600 20px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#e4e4e7';
  ctx.fillText(copy.chartTitle, chartX + 28, chartY + 46);

  // Subtle horizontal grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const gy = chartY + 88 + i * ((chartH - 128) / 3);
    ctx.beginPath();
    ctx.moveTo(chartX + 28, gy);
    ctx.lineTo(chartX + chartW - 28, gy);
    ctx.stroke();
  }

  // Smooth curve
  const points = [0.68, 0.54, 0.62, 0.42, 0.48, 0.3, 0.34, 0.22, 0.27, 0.16, 0.19, 0.12];
  const plotX = chartX + 28;
  const plotW = chartW - 56;
  const plotTop = chartY + 84;
  const plotBottom = chartY + chartH - 36;
  const plotH = plotBottom - plotTop;

  const coords = points.map((p, i) => ({
    x: plotX + (i / (points.length - 1)) * plotW,
    y: plotTop + p * plotH,
  }));

  // Gradient fill under curve
  ctx.beginPath();
  ctx.moveTo(coords[0].x, plotBottom);
  ctx.lineTo(coords[0].x, coords[0].y);
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const mx = (prev.x + curr.x) / 2;
    ctx.bezierCurveTo(mx, prev.y, mx, curr.y, curr.x, curr.y);
  }
  ctx.lineTo(coords[coords.length - 1].x, plotBottom);
  ctx.closePath();

  const areaGrad = ctx.createLinearGradient(0, plotTop, 0, plotBottom);
  areaGrad.addColorStop(0, 'rgba(99, 102, 241, 0.38)');
  areaGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = areaGrad;
  ctx.fill();

  // Curve stroke
  ctx.beginPath();
  ctx.moveTo(coords[0].x, coords[0].y);
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const mx = (prev.x + curr.x) / 2;
    ctx.bezierCurveTo(mx, prev.y, mx, curr.y, curr.x, curr.y);
  }
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Highlight last dot
  const last = coords[coords.length - 1];
  ctx.beginPath();
  ctx.arc(last.x, last.y, 12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(129, 140, 248, 0.25)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(last.x, last.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#eef2ff';
  ctx.fill();
}

export function createDemoImage(variant = 'code', lang = 'en') {
  return new Promise((resolve, reject) => {
    const locale = lang === 'tr' ? translations.tr : translations.en;
    const W = 1360;
    const H = 840;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    if (variant === 'dashboard') {
      drawDashboardDemo(ctx, W, H, locale.demoCanvas.dashboard);
    } else {
      drawCodeDemo(ctx, W, H, locale.demoCanvas.code);
    }

    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = canvas.toDataURL('image/png');
  });
}
