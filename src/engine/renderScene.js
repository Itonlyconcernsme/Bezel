import { ASPECT_RATIOS, BACKGROUNDS, DEFAULT_CONFIG, EXPORT_FORMATS } from './presets.js';

const LOGICAL_REFERENCE_SIZE = 920;
export const MAX_EXPORT_EDGE = 4096;

let cachedNoisePatternCanvas = null;

function getNoiseCanvas() {
  if (cachedNoisePatternCanvas) return cachedNoisePatternCanvas;
  const size = 256;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  const imgData = octx.createImageData(size, size);
  const data = imgData.data;

  // Deterministic procedural monochrome grain to prevent gradient banding
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = seed & 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  octx.putImageData(imgData, 0, 0);
  cachedNoisePatternCanvas = off;
  return off;
}

function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function isLightHexColor(hex) {
  if (!hex || typeof hex !== 'string') return false;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

function isLightBackdrop(config) {
  if (config.backgroundId === 'minimal-gray' || config.backgroundId === 'nordic-frost') {
    return true;
  }
  if (config.backgroundId === 'custom') {
    return isLightHexColor(config.customColor);
  }
  return false;
}

/**
 * Samples the top-left corner pixel (x: 2, y: 2) of an image via Canvas getImageData
 * to automatically fill Smart Inset with a seamless edge color.
 */
export function detectCornerColor(image, fallback = '#0d0e12') {
  if (!image) return fallback;
  try {
    const imgW = image.naturalWidth || image.width || 0;
    const imgH = image.naturalHeight || image.height || 0;
    if (imgW <= 0 || imgH <= 0) return fallback;

    const sampleX = Math.min(2, imgW - 1);
    const sampleY = Math.min(2, imgH - 1);

    const probe = document.createElement('canvas');
    probe.width = 4;
    probe.height = 4;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    if (!pctx) return fallback;

    pctx.drawImage(
      image,
      0,
      0,
      Math.min(4, imgW),
      Math.min(4, imgH),
      0,
      0,
      Math.min(4, imgW),
      Math.min(4, imgH)
    );
    const pixel = pctx.getImageData(sampleX, sampleY, 1, 1).data;
    if (pixel[3] < 12) return fallback;

    return rgbToHex(pixel[0], pixel[1], pixel[2]);
  } catch {
    return fallback;
  }
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

function getHeaderBaseHeight(frameStyle) {
  if (frameStyle === 'macos-dark' || frameStyle === 'macos-light') return 34;
  if (frameStyle === 'browser') return 42;
  return 0;
}

/**
 * Computes exact logical layout metrics for the scene without ever distorting
 * the source image's natural aspect ratio.
 */
export function computeSceneLayout(image, rawConfig = {}) {
  const config = { ...DEFAULT_CONFIG, ...rawConfig };
  const imgW = Math.max(1, image?.naturalWidth || image?.width || 1200);
  const imgH = Math.max(1, image?.naturalHeight || image?.height || 760);

  const padding = Math.max(0, Math.min(160, Number(config.padding) || 0));
  const borderRadius = Math.max(0, Math.min(32, Number(config.borderRadius) || 0));
  const shadow = Math.max(0, Math.min(100, Number(config.shadow) || 0));
  const scale = Math.max(0.5, Math.min(1.2, Number(config.scale) || 1));
  const inset = Math.max(0, Math.min(48, Number(config.inset) || 0));
  const grain = Math.max(0, Math.min(15, Number(config.grain) || 0));

  // Normalize image to a consistent logical space while keeping exact aspect ratio
  const longest = Math.max(imgW, imgH);
  const normFactor = LOGICAL_REFERENCE_SIZE / longest;
  const baseImgW = imgW * normFactor;
  const baseImgH = imgH * normFactor;

  const titleBarBaseH = getHeaderBaseHeight(config.frameStyle);
  const glassBezelBase = config.frameStyle === 'glass' ? 8 : 0;

  const baseCardW = baseImgW + inset * 2;
  const baseCardH = baseImgH + titleBarBaseH + inset * 2;

  const baseFrameW = baseCardW + glassBezelBase * 2;
  const baseFrameH = baseCardH + glassBezelBase * 2;

  const minSceneW = baseFrameW + padding * 2;
  const minSceneH = baseFrameH + padding * 2;

  let sceneW = minSceneW;
  let sceneH = minSceneH;

  const ratioPreset = ASPECT_RATIOS.find((item) => item.id === config.aspectRatio);
  if (ratioPreset && ratioPreset.ratio) {
    const target = ratioPreset.ratio;
    if (minSceneW / minSceneH < target) {
      sceneH = minSceneH;
      sceneW = minSceneH * target;
    } else {
      sceneW = minSceneW;
      sceneH = minSceneW / target;
    }
  }

  // Scaled screenshot, inset, & chrome dimensions (strictly proportional to imgW:imgH)
  const drawImgW = baseImgW * scale;
  const drawImgH = baseImgH * scale;
  const drawInset = inset * scale;
  const drawTitleBarH = titleBarBaseH * scale;
  const drawGlassBezel = glassBezelBase * scale;

  const cardW = drawImgW + drawInset * 2;
  const cardH = drawImgH + drawTitleBarH + drawInset * 2;
  const cardX = (sceneW - cardW) / 2;
  const cardY = (sceneH - cardH) / 2;

  const outerX = cardX - drawGlassBezel;
  const outerY = cardY - drawGlassBezel;
  const outerW = cardW + drawGlassBezel * 2;
  const outerH = cardH + drawGlassBezel * 2;

  const imgX = cardX + drawInset;
  const imgY = cardY + drawTitleBarH + drawInset;

  return {
    config: { ...config, padding, borderRadius, shadow, scale, inset, grain },
    imgW,
    imgH,
    normFactor,
    sceneW,
    sceneH,
    cardX,
    cardY,
    cardW,
    cardH,
    imgX,
    imgY,
    drawImgW,
    drawImgH,
    drawInset,
    drawTitleBarH,
    drawGlassBezel,
    outerX,
    outerY,
    outerW,
    outerH,
  };
}

function drawCoverImage(ctx, bgImage, targetW, targetH) {
  const bw = bgImage.naturalWidth || bgImage.width;
  const bh = bgImage.naturalHeight || bgImage.height;
  if (!bw || !bh) return;

  const scale = Math.max(targetW / bw, targetH / bh);
  const drawW = bw * scale;
  const drawH = bh * scale;
  const offsetX = (targetW - drawW) / 2;
  const offsetY = (targetH - drawH) / 2;
  ctx.drawImage(bgImage, offsetX, offsetY, drawW, drawH);
}

function drawGrainOverlay(ctx, width, height, grainPercent) {
  if (!grainPercent || grainPercent <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.min(0.24, (grainPercent / 100) * 1.45);
  ctx.globalCompositeOperation = 'overlay';
  const pattern = ctx.createPattern(getNoiseCanvas(), 'repeat');
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

function drawBackground(ctx, width, height, config, customBgImage) {
  const preset =
    BACKGROUNDS.find((bg) => bg.id === config.backgroundId) || BACKGROUNDS[0];

  if (preset.type === 'transparent') {
    return;
  }

  if (preset.type === 'image') {
    if (customBgImage) {
      drawCoverImage(ctx, customBgImage, width, height);
    } else {
      ctx.fillStyle = '#141418';
      ctx.fillRect(0, 0, width, height);
    }
    drawGrainOverlay(ctx, width, height, config.grain);
    return;
  }

  if (preset.type === 'solid') {
    ctx.fillStyle = preset.color;
    ctx.fillRect(0, 0, width, height);
    drawGrainOverlay(ctx, width, height, config.grain);
    return;
  }

  if (preset.type === 'custom') {
    ctx.fillStyle = config.customColor || '#18181b';
    ctx.fillRect(0, 0, width, height);
    drawGrainOverlay(ctx, width, height, config.grain);
    return;
  }

  // Linear or Mesh Apple / Raycast backdrop
  const rad = ((preset.angle ?? 135) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const diag = Math.hypot(width, height) / 2;
  const x0 = cx - Math.cos(rad) * diag;
  const y0 = cy - Math.sin(rad) * diag;
  const x1 = cx + Math.cos(rad) * diag;
  const y1 = cy + Math.sin(rad) * diag;

  const baseGrad = ctx.createLinearGradient(x0, y0, x1, y1);
  if (preset.stops && preset.stops.length > 0) {
    for (const stop of preset.stops) {
      baseGrad.addColorStop(stop.offset, stop.color);
    }
  } else if (preset.base) {
    baseGrad.addColorStop(0, preset.base[0]);
    baseGrad.addColorStop(1, preset.base[1]);
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  if (preset.orbs && preset.orbs.length > 0) {
    const maxDim = Math.max(width, height);
    for (const orb of preset.orbs) {
      const ox = width * orb.x;
      const oy = height * orb.y;
      const or = maxDim * orb.r;
      const rGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, or);
      rGrad.addColorStop(0, orb.color);
      rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rGrad;
      ctx.fillRect(0, 0, width, height);
    }
  }

  drawGrainOverlay(ctx, width, height, config.grain);
}

function drawMultiLayerShadow(ctx, x, y, w, h, radius, shadowStrength) {
  if (shadowStrength <= 0) return;

  const s = shadowStrength / 100;

  const layers = [
    { offsetY: 2 * s, blur: 5 * s, alpha: 0.24 * s, spread: 0 },
    { offsetY: 10 * s, blur: 20 * s, alpha: 0.22 * s, spread: -1 },
    { offsetY: 24 * s, blur: 48 * s, alpha: 0.26 * s, spread: -2 },
    { offsetY: 44 * s, blur: 84 * s, alpha: 0.34 * s, spread: -4 },
  ];

  for (const layer of layers) {
    ctx.save();
    const sx = x - layer.spread;
    const sy = y - layer.spread;
    const sw = Math.max(2, w + layer.spread * 2);
    const sh = Math.max(2, h + layer.spread * 2);
    const sr = Math.max(0, radius + layer.spread);

    ctx.shadowColor = `rgba(0, 0, 0, ${layer.alpha.toFixed(3)})`;
    ctx.shadowBlur = layer.blur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = layer.offsetY;

    traceRoundedRect(ctx, sx, sy, sw, sh, sr);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fill();
    ctx.restore();
  }
}

function drawTrafficLights(ctx, startX, centerY, dotRadius) {
  const dotGap = dotRadius * 3.15;
  const dots = [
    { fill: '#ff5f57', stroke: '#e0443e' },
    { fill: '#febc2e', stroke: '#d89e24' },
    { fill: '#28c840', stroke: '#1aab29' },
  ];

  dots.forEach((dot, idx) => {
    const cx = startX + idx * dotGap;
    ctx.beginPath();
    ctx.arc(cx, centerY, dotRadius, 0, Math.PI * 2);
    ctx.fillStyle = dot.fill;
    ctx.fill();
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = dot.stroke;
    ctx.stroke();
  });
}

function drawTruncatedCenteredText(ctx, text, centerX, centerY, maxWidth) {
  if (!text || maxWidth <= 20) return;
  let output = text.trim();
  if (!output) return;

  if (ctx.measureText(output).width > maxWidth) {
    while (output.length > 1 && ctx.measureText(`${output}…`).width > maxWidth) {
      output = output.slice(0, -1);
    }
    output = `${output}…`;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(output, centerX, centerY);
}

function drawMacOSTitleBar(ctx, x, y, w, h, variant, titleText) {
  const isLight = variant === 'macos-light';
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (isLight) {
    grad.addColorStop(0, '#f4f4f6');
    grad.addColorStop(1, '#e6e6eb');
  } else {
    grad.addColorStop(0, '#27272b');
    grad.addColorStop(1, '#1d1d21');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.07)';
  ctx.fillRect(x, y + h - 1, w, 1);

  const dotRadius = Math.max(3.5, h * 0.165);
  const startX = x + h * 0.56;
  const centerY = y + h * 0.5;
  drawTrafficLights(ctx, startX, centerY, dotRadius);

  if (titleText && titleText.trim()) {
    ctx.save();
    const fontSize = Math.max(10, Math.round(h * 0.36));
    ctx.font = `500 ${fontSize}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillStyle = isLight ? 'rgba(24, 24, 27, 0.72)' : 'rgba(228, 228, 231, 0.72)';
    const safeMaxW = Math.max(40, w - h * 4.4);
    drawTruncatedCenteredText(ctx, titleText, x + w / 2, centerY + 0.5, safeMaxW);
    ctx.restore();
  }
}

function drawBrowserBar(ctx, x, y, w, h, urlText) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#232328');
  grad.addColorStop(1, '#1a1a1e');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.fillRect(x, y + h - 1, w, 1);

  const dotRadius = Math.max(3.5, h * 0.135);
  const startX = x + h * 0.48;
  const centerY = y + h * 0.5;
  drawTrafficLights(ctx, startX, centerY, dotRadius);

  const pillH = Math.max(18, h * 0.58);
  const pillW = Math.max(120, Math.min(w * 0.48, 360));
  const pillX = x + (w - pillW) / 2;
  const pillY = y + (h - pillH) / 2;

  ctx.save();
  traceRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH * 0.35);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.065)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.stroke();

  const displayUrl = (urlText || '').trim();
  if (displayUrl) {
    const fontSize = Math.max(10, Math.round(h * 0.29));
    ctx.font = `400 ${fontSize}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillStyle = 'rgba(212, 212, 216, 0.78)';
    drawTruncatedCenteredText(ctx, displayUrl, x + w / 2, centerY + 0.5, pillW - 24);
  }
  ctx.restore();
}

/**
 * Renders normalized [0..1] redaction rectangles strictly in the screenshot's own
 * coordinate space so padding, inset, scale, or aspect ratio changes never shift them.
 */
function drawRedactions(ctx, image, imgW, imgH, imgX, imgY, drawImgW, drawImgH, redactions, draftRedaction) {
  const items = [];
  if (Array.isArray(redactions)) {
    for (const r of redactions) items.push({ ...r, isDraft: false });
  }
  if (draftRedaction && draftRedaction.w > 0.002 && draftRedaction.h > 0.002) {
    items.push({ ...draftRedaction, isDraft: true });
  }
  if (items.length === 0) return;

  for (const box of items) {
    const nx = Math.max(0, Math.min(1, box.x));
    const ny = Math.max(0, Math.min(1, box.y));
    const nw = Math.max(0, Math.min(1 - nx, box.w));
    const nh = Math.max(0, Math.min(1 - ny, box.h));
    if (nw <= 0.001 || nh <= 0.001) continue;

    const rx = imgX + nx * drawImgW;
    const ry = imgY + ny * drawImgH;
    const rw = nw * drawImgW;
    const rh = nh * drawImgH;

    const sx = nx * imgW;
    const sy = ny * imgH;
    const sw = Math.max(1, nw * imgW);
    const sh = Math.max(1, nh * imgH);

    ctx.save();
    traceRoundedRect(ctx, rx, ry, rw, rh, Math.min(4, rw * 0.15, rh * 0.15));
    ctx.clip();

    if (box.style === 'solid') {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(rx, ry, rw, rh);
    } else if (box.style === 'pixelate') {
      // Resolution-independent mosaic blocks relative to screenshot dimensions
      const blockSize = Math.max(10, Math.round(Math.min(imgW, imgH) / 68));
      const tinyW = Math.max(2, Math.round(sw / blockSize));
      const tinyH = Math.max(2, Math.round(sh / blockSize));

      const tiny = document.createElement('canvas');
      tiny.width = tinyW;
      tiny.height = tinyH;
      const tctx = tiny.getContext('2d');
      if (tctx) {
        tctx.imageSmoothingEnabled = true;
        tctx.drawImage(image, sx, sy, sw, sh, 0, 0, tinyW, tinyH);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, tinyW, tinyH, rx, ry, rw, rh);
        ctx.imageSmoothingEnabled = true;
      }
    } else {
      // Smooth Gaussian-style blur with padded sampling to prevent edge transparency halos
      const blurRadius = Math.max(8, Math.round(Math.min(imgW, imgH) / 72));
      const pad = blurRadius * 2;
      const offW = Math.min(1024, Math.max(16, Math.round(sw)));
      const offH = Math.min(1024, Math.max(16, Math.round(sh)));
      const ratioX = offW / sw;
      const ratioY = offH / sh;

      const off = document.createElement('canvas');
      off.width = offW;
      off.height = offH;
      const octx = off.getContext('2d');
      if (octx) {
        const supportsFilter = typeof octx.filter === 'string';
        if (supportsFilter) {
          const srcX = Math.max(0, sx - pad);
          const srcY = Math.max(0, sy - pad);
          const srcRight = Math.min(imgW, sx + sw + pad);
          const srcBottom = Math.min(imgH, sy + sh + pad);
          const srcW = Math.max(1, srcRight - srcX);
          const srcH = Math.max(1, srcBottom - srcY);

          // Pre-fill unblurred base so outer edges never fade to transparent
          octx.drawImage(image, sx, sy, sw, sh, 0, 0, offW, offH);
          octx.filter = `blur(${Math.max(6, Math.round(blurRadius * Math.min(ratioX, ratioY)))}px)`;
          octx.drawImage(
            image,
            srcX,
            srcY,
            srcW,
            srcH,
            (srcX - sx) * ratioX,
            (srcY - sy) * ratioY,
            srcW * ratioX,
            srcH * ratioY
          );
          octx.filter = 'none';
          ctx.drawImage(off, 0, 0, offW, offH, rx, ry, rw, rh);
        } else {
          // Cross-browser smooth downscale-upscale fallback
          const smallW = Math.max(2, Math.round(offW / 12));
          const smallH = Math.max(2, Math.round(offH / 12));
          off.width = smallW;
          off.height = smallH;
          octx.imageSmoothingEnabled = true;
          octx.drawImage(image, sx, sy, sw, sh, 0, 0, smallW, smallH);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(off, 0, 0, smallW, smallH, rx, ry, rw, rh);
        }
      }
    }

    ctx.restore();

    // Subtle crisp dashed guide ONLY while user is actively dragging a draft box
    if (box.isDraft) {
      ctx.save();
      traceRoundedRect(ctx, rx, ry, rw, rh, Math.min(4, rw * 0.15, rh * 0.15));
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * Draws the optional, user-entered creator watermark with refined low-opacity typography.
 * Strictly off by default; never adds any forced app branding.
 */
function drawCreatorWatermark(ctx, sceneW, sceneH, config) {
  if (!config.watermarkEnabled) return;
  const text = (config.watermarkText || '').trim();
  if (!text) return;

  const isLight = isLightBackdrop(config);
  const fontSize = Math.max(12, Math.min(16, Math.round(sceneW * 0.0145)));
  const marginX = Math.max(20, Math.min(36, sceneW * 0.028));
  const marginY = Math.max(16, Math.min(28, sceneH * 0.028));

  ctx.save();
  ctx.font = `500 ${fontSize}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.textBaseline = 'bottom';

  if (isLight) {
    ctx.fillStyle = 'rgba(9, 9, 11, 0.42)';
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 1;
  }

  if (config.watermarkPosition === 'bottom-center') {
    ctx.textAlign = 'center';
    ctx.fillText(text, sceneW / 2, sceneH - marginY);
  } else {
    ctx.textAlign = 'right';
    ctx.fillText(text, sceneW - marginX, sceneH - marginY);
  }

  ctx.restore();
}

/**
 * Pure HTML5 Canvas 2D rendering engine used for BOTH live preview and export.
 */
export function renderScene(canvas, image, rawConfig = {}, options = {}) {
  if (!canvas || !image) return null;

  const layout = computeSceneLayout(image, rawConfig);
  const {
    config,
    imgW,
    imgH,
    sceneW,
    sceneH,
    cardX,
    cardY,
    cardW,
    cardH,
    imgX,
    imgY,
    drawImgW,
    drawImgH,
    drawInset,
    drawTitleBarH,
    drawGlassBezel,
    outerX,
    outerY,
    outerW,
    outerH,
  } = layout;

  const mode = options.mode || 'preview';
  let pixelW;
  let pixelH;
  let cssW;
  let cssH;
  let wasClamped = false;

  if (mode === 'export') {
    const requestedScale = Math.max(1, Math.min(3, Number(options.exportScale ?? config.exportScale) || 2));
    // For Retina (2x) and Ultra (3x), preserve high-res source sharpness while honoring 1x fast mode
    const nativeScale = imgW / (drawImgW || 1);
    const targetRatio =
      requestedScale === 1
        ? 1
        : Math.max(requestedScale, Math.min(nativeScale * (requestedScale / 2), 3.5));

    pixelW = Math.round(sceneW * targetRatio);
    pixelH = Math.round(sceneH * targetRatio);

    // Safety memory guard: clamp longest edge to 4096px preserving exact aspect ratio
    const longestEdge = Math.max(pixelW, pixelH);
    if (longestEdge > MAX_EXPORT_EDGE) {
      const clamp = MAX_EXPORT_EDGE / longestEdge;
      pixelW = Math.max(1, Math.round(pixelW * clamp));
      pixelH = Math.max(1, Math.round(pixelH * clamp));
      wasClamped = true;
    }

    cssW = pixelW;
    cssH = pixelH;
  } else {
    const dpr = Math.max(
      options.dpr || (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1,
      1
    );
    const maxW = options.maxCssWidth || 960;
    const maxH = options.maxCssHeight || 640;

    const fitScale = Math.min(maxW / sceneW, maxH / sceneH, 1);
    cssW = Math.max(1, Math.round(sceneW * fitScale));
    cssH = Math.max(1, Math.round(sceneH * fitScale));

    const renderDpr = Math.max(dpr, 2);
    pixelW = Math.round(cssW * renderDpr);
    pixelH = Math.round(cssH * renderDpr);

    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  }

  if (canvas.width !== pixelW || canvas.height !== pixelH) {
    canvas.width = pixelW;
    canvas.height = pixelH;
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, pixelW, pixelH);

  // Map logical scene coordinates onto exact high-DPI backing buffer
  const scaleX = pixelW / sceneW;
  const scaleY = pixelH / sceneH;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Background (12 curated presets, custom color, custom image, or transparent + procedural grain)
  // For JPEG exports (which lack alpha), lay down a clean obsidian backdrop if background is transparent.
  if (options.opaqueFallback && config.backgroundId === 'transparent') {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, sceneW, sceneH);
  }
  drawBackground(ctx, sceneW, sceneH, config, options.customBgImage || null);

  const innerRadius = config.borderRadius;
  const outerRadius =
    config.frameStyle === 'glass'
      ? innerRadius + Math.max(4, drawGlassBezel * 0.72)
      : innerRadius;

  // 2. Multi-layered soft shadow
  drawMultiLayerShadow(ctx, outerX, outerY, outerW, outerH, outerRadius, config.shadow);

  // 3. Optional Apple-style frosted glass bezel
  if (config.frameStyle === 'glass') {
    ctx.save();
    traceRoundedRect(ctx, outerX, outerY, outerW, outerH, outerRadius);
    const glassGrad = ctx.createLinearGradient(outerX, outerY, outerX, outerY + outerH);
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
    glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0.14)');
    ctx.fillStyle = glassGrad;
    ctx.fill();

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.stroke();
    ctx.restore();
  }

  // 4. Rounded Screenshot Card + Smart Inset + Mockup Frame Header + Redactions
  ctx.save();
  traceRoundedRect(ctx, cardX, cardY, cardW, cardH, innerRadius);
  ctx.clip();

  ctx.fillStyle = drawInset > 0 ? config.insetColor || '#0d0e12' : '#0e0e11';
  ctx.fillRect(cardX, cardY, cardW, cardH);

  if (
    (config.frameStyle === 'macos-dark' || config.frameStyle === 'macos-light') &&
    drawTitleBarH > 0
  ) {
    drawMacOSTitleBar(ctx, cardX, cardY, cardW, drawTitleBarH, config.frameStyle, config.windowTitle);
  } else if (config.frameStyle === 'browser' && drawTitleBarH > 0) {
    drawBrowserBar(ctx, cardX, cardY, cardW, drawTitleBarH, config.browserUrl);
  }

  ctx.drawImage(image, imgX, imgY, drawImgW, drawImgH);

  // Normalized [0..1] redaction overlays bound to the screenshot image rect
  drawRedactions(
    ctx,
    image,
    imgW,
    imgH,
    imgX,
    imgY,
    drawImgW,
    drawImgH,
    options.redactions,
    mode === 'preview' ? options.draftRedaction : null
  );

  ctx.restore();

  // 5. Crisp 1px specular rim highlight
  ctx.save();
  traceRoundedRect(
    ctx,
    cardX + 0.5,
    cardY + 0.5,
    cardW - 1,
    cardH - 1,
    Math.max(0, innerRadius - 0.5)
  );
  const rimGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  if (config.frameStyle === 'macos-light') {
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
  } else {
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    rimGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.08)');
    rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
  }
  ctx.lineWidth = 1;
  ctx.strokeStyle = rimGrad;
  ctx.stroke();
  ctx.restore();

  // 6. Optional user-configured creator watermark (strictly off by default)
  drawCreatorWatermark(ctx, sceneW, sceneH, config);

  ctx.restore();

  return {
    sceneW: Math.round(sceneW),
    sceneH: Math.round(sceneH),
    exactSceneW: sceneW,
    exactSceneH: sceneH,
    pixelW,
    pixelH,
    cssW,
    cssH,
    wasClamped,
    imageRect: {
      x: imgX,
      y: imgY,
      w: drawImgW,
      h: drawImgH,
    },
  };
}

/**
 * Exports the current scene via the exact same pure Canvas 2D renderScene function.
 * Supports PNG (lossless), WebP, and JPEG (with configurable quality 60–100%),
 * plus automatic 4096px maximum edge safety clamping.
 */
export function exportSceneToBlob(image, config, optionsOrScale = {}) {
  return new Promise((resolve, reject) => {
    try {
      const opts =
        typeof optionsOrScale === 'number'
          ? { exportScale: optionsOrScale }
          : optionsOrScale || {};

      const formatId = opts.format || config.exportFormat || 'png';
      const formatSpec =
        EXPORT_FORMATS.find((f) => f.id === formatId) || EXPORT_FORMATS[0];

      const qualityPercent = Math.max(
        50,
        Math.min(100, Number(opts.quality ?? config.exportQuality ?? 92))
      );
      const qualityArg = formatSpec.hasQuality ? qualityPercent / 100 : undefined;

      const offscreen = document.createElement('canvas');
      const metrics = renderScene(offscreen, image, config, {
        mode: 'export',
        exportScale: opts.exportScale ?? config.exportScale ?? 2,
        customBgImage: opts.customBgImage ?? null,
        redactions: opts.redactions ?? [],
        opaqueFallback: formatSpec.id === 'jpeg',
      });

      if (!metrics) {
        reject(new Error('Could not create canvas.'));
        return;
      }

      offscreen.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Could not generate image blob.'));
            return;
          }
          resolve({ blob, metrics, format: formatSpec });
        },
        formatSpec.mime,
        qualityArg
      );
    } catch (err) {
      reject(err);
    }
  });
}
