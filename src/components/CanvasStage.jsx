import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clipboard, EyeOff, ImagePlus, Sparkles, Upload, X } from 'lucide-react';
import { MAX_EXPORT_EDGE, renderScene } from '../engine/renderScene.js';

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

export default function CanvasStage({
  image,
  imageLabel,
  customBgImage,
  config,
  redactions,
  isRedactMode,
  redactStyle,
  onAddRedaction,
  onExitRedactMode,
  onPickFile,
  onLoadDemo,
  onClearImage,
  demoVariant,
  t,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const metricsRef = useRef(null);
  const dragOriginRef = useRef(null);

  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [metrics, setMetrics] = useState(null);
  const [draftRedaction, setDraftRedaction] = useState(null);

  // Track preview container dimensions smoothly across desktop & mobile
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({
        width: Math.max(0, Math.floor(rect.width)),
        height: Math.max(0, Math.floor(rect.height)),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // Re-render pure Canvas 2D scene whenever image, redactions, draft box, config, or size updates
  useEffect(() => {
    if (!image || !canvasRef.current || stageSize.width <= 0 || stageSize.height <= 0) {
      return;
    }

    const insetX = stageSize.width < 640 ? 24 : 56;
    const insetY = stageSize.width < 640 ? 24 : 104;
    const maxCssWidth = Math.max(180, stageSize.width - insetX);
    const maxCssHeight = Math.max(140, stageSize.height - insetY);

    const frameId = requestAnimationFrame(() => {
      if (!canvasRef.current) return;
      const result = renderScene(canvasRef.current, image, config, {
        mode: 'preview',
        maxCssWidth,
        maxCssHeight,
        dpr: window.devicePixelRatio || 1,
        customBgImage,
        redactions,
        draftRedaction,
      });
      if (result) {
        metricsRef.current = result;
        setMetrics(result);
      }
    });

    return () => cancelAnimationFrame(frameId);
  }, [
    image,
    customBgImage,
    config,
    redactions,
    draftRedaction,
    stageSize.width,
    stageSize.height,
  ]);

  // Clear draft box if user exits redact mode mid-drag
  useEffect(() => {
    if (!isRedactMode) {
      dragOriginRef.current = null;
      setDraftRedaction(null);
    }
  }, [isRedactMode]);

  // Map a pointer event on the canvas to normalized [0..1] screenshot image coordinates
  const getNormalizedImagePoint = useCallback((event) => {
    const canvas = canvasRef.current;
    const m = metricsRef.current;
    if (!canvas || !m || !m.imageRect) return null;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const sceneX = ((event.clientX - rect.left) / rect.width) * m.exactSceneW;
    const sceneY = ((event.clientY - rect.top) / rect.height) * m.exactSceneH;

    const { x, y, w, h } = m.imageRect;
    if (w <= 0 || h <= 0) return null;

    const inside = sceneX >= x && sceneX <= x + w && sceneY >= y && sceneY <= y + h;
    return {
      nx: clamp01((sceneX - x) / w),
      ny: clamp01((sceneY - y) / h),
      inside,
    };
  }, []);

  const handlePointerDown = (event) => {
    if (!isRedactMode || !image) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const pt = getNormalizedImagePoint(event);
    if (!pt || !pt.inside) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragOriginRef.current = { nx: pt.nx, ny: pt.ny };
    setDraftRedaction({
      x: pt.nx,
      y: pt.ny,
      w: 0,
      h: 0,
      style: redactStyle,
    });
  };

  const handlePointerMove = (event) => {
    if (!isRedactMode || !dragOriginRef.current) return;
    const pt = getNormalizedImagePoint(event);
    if (!pt) return;

    const origin = dragOriginRef.current;
    const x = Math.min(origin.nx, pt.nx);
    const y = Math.min(origin.ny, pt.ny);
    const w = Math.abs(pt.nx - origin.nx);
    const h = Math.abs(pt.ny - origin.ny);

    setDraftRedaction({ x, y, w, h, style: redactStyle });
  };

  const finishDraftRedaction = (event) => {
    if (!dragOriginRef.current) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);

    const pt = getNormalizedImagePoint(event);
    const origin = dragOriginRef.current;
    dragOriginRef.current = null;

    if (pt) {
      const x = Math.min(origin.nx, pt.nx);
      const y = Math.min(origin.ny, pt.ny);
      const w = Math.abs(pt.nx - origin.nx);
      const h = Math.abs(pt.ny - origin.ny);
      if (w >= 0.008 && h >= 0.008) {
        onAddRedaction({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          x,
          y,
          w,
          h,
          style: redactStyle,
        });
      }
    }
    setDraftRedaction(null);
  };

  const isTransparent = config.backgroundId === 'transparent';
  const nextDemoLabel =
    demoVariant === 'code' ? t.stage.demoDashboard : t.stage.demoCode;

  let displayOutW = 0;
  let displayOutH = 0;
  if (metrics) {
    const mult = config.exportScale || 2;
    let ow = Math.round(metrics.sceneW * mult);
    let oh = Math.round(metrics.sceneH * mult);
    const maxDim = Math.max(ow, oh);
    if (maxDim > MAX_EXPORT_EDGE) {
      const clamp = MAX_EXPORT_EDGE / maxDim;
      ow = Math.round(ow * clamp);
      oh = Math.round(oh * clamp);
    }
    displayOutW = ow;
    displayOutH = oh;
  }

  return (
    <main
      ref={containerRef}
      className="relative flex-1 min-h-0 min-w-0 studio-grid flex flex-col items-center justify-center overflow-hidden select-none"
    >
      {/* Subtle radial vignette over the dot grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 40%, rgba(9, 9, 11, 0.72) 100%)',
        }}
      />

      {image ? (
        <>
          {/* Subtle Floating Redact Mode Indicator */}
          {isRedactMode && (
            <div className="z-20 absolute top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#151519]/95 border border-amber-400/35 shadow-[0_8px_28px_rgba(0,0,0,0.55)] text-xs text-zinc-100 whitespace-nowrap">
              <EyeOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{t.stage.redactHint}</span>
              <button
                type="button"
                onClick={onExitRedactMode}
                className="ml-1 px-2 py-0.5 rounded-full bg-white/[0.1] hover:bg-white/[0.18] text-xs font-medium text-white transition-colors cursor-pointer"
              >
                {t.stage.redactExit}
              </button>
            </div>
          )}

          {/* Live HTML5 Canvas Preview */}
          <div className="relative z-10 flex items-center justify-center sm:pb-8">
            <div
              className={`relative rounded-[10px] overflow-hidden ring-1 shadow-[0_24px_80px_rgba(0,0,0,0.65)] transition-shadow ${
                isRedactMode
                  ? 'ring-amber-400/50'
                  : 'ring-white/[0.09]'
              } ${isTransparent ? 'alpha-checker' : ''}`}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDraftRedaction}
                onPointerCancel={finishDraftRedaction}
                className={`block ${isRedactMode ? 'cursor-crosshair touch-none' : ''}`}
                aria-label={t.stage.canvasAria}
              />
            </div>
          </div>

          {/* Minimal Floating Studio HUD (Desktop & Tablet) */}
          <div className="hidden sm:flex items-center gap-1.5 z-20 absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-[#131317]/95 border border-white/[0.09] shadow-[0_8px_30px_rgba(0,0,0,0.5)] text-xs text-zinc-400 whitespace-nowrap">
            <span className="px-1.5 text-zinc-200 font-medium truncate max-w-[180px]">
              {imageLabel}
            </span>
            {metrics && (
              <>
                <span className="text-zinc-600">•</span>
                <span className="font-mono-num text-zinc-400 px-1">
                  {displayOutW} × {displayOutH} px
                </span>
              </>
            )}
            <span className="text-zinc-600">•</span>
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.07] hover:bg-white/[0.13] text-zinc-100 transition-colors cursor-pointer"
              title={t.stage.demoSwitchTitle}
              aria-label={`${t.stage.demoPrefix}: ${nextDemoLabel}`}
            >
              <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
              <span>
                {t.stage.demoPrefix}: {nextDemoLabel}
              </span>
            </button>
            <button
              type="button"
              onClick={onClearImage}
              className="p-1 rounded-full hover:bg-white/[0.1] text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
              title={t.stage.clearTitle}
              aria-label={t.stage.clearAria}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      ) : (
        /* Clean Zero-Friction Empty State */
        <div className="relative z-10 w-full max-w-md mx-4 p-6 sm:p-8 rounded-2xl bg-[#111114]/90 backdrop-blur-xl border border-dashed border-white/[0.14] shadow-[0_24px_80px_rgba(0,0,0,0.6)] text-center flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/[0.09] flex items-center justify-center text-zinc-200">
            <Upload className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-zinc-100">
              {t.stage.emptyTitle}
            </h2>
            <p className="text-[13px] text-zinc-400 leading-relaxed">
              {t.stage.emptyHintBefore}{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-white/[0.07] border border-white/[0.09] text-zinc-200 font-mono-num text-[11px]">
                Ctrl+V
              </kbd>{' '}
              {t.stage.emptyHintOr}{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-white/[0.07] border border-white/[0.09] text-zinc-200 font-mono-num text-[11px]">
                ⌘V
              </kbd>{' '}
              {t.stage.emptyHintAfter}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={onPickFile}
              className="h-9 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-[13px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{t.stage.chooseFile}</span>
            </button>
            <button
              type="button"
              onClick={onLoadDemo}
              className="h-9 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.09] text-zinc-100 text-[13px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{t.stage.loadSample}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-zinc-400 leading-relaxed pt-1">
            <Clipboard className="w-3.5 h-3.5 shrink-0" />
            <span>{t.stage.privacyNote}</span>
          </div>
        </div>
      )}
    </main>
  );
}
