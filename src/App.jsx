import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import TopBar from './components/TopBar.jsx';
import CanvasStage from './components/CanvasStage.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import { DEFAULT_CONFIG } from './engine/presets.js';
import { detectCornerColor, exportSceneToBlob } from './engine/renderScene.js';
import { createDemoImage } from './engine/demoImage.js';
import { useLanguage } from './i18n/useLanguage.js';
import {
  extractStyleSnapshot,
  loadSavedConfig,
  loadUserPresets,
  saveConfig,
  saveUserPresets,
} from './storage/studioStorage.js';

const ACCEPTED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function isSupportedImageFile(file) {
  if (!file) return false;
  if (ACCEPTED_MIME_TYPES.has(file.type)) return true;
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp)$/i.test(file.name || '');
}

function isEditableTarget(target) {
  const el = target instanceof Element ? target : document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  return Boolean(el.closest('input, textarea, select, [contenteditable="true"]'));
}

export default function App() {
  const { lang, setLang, t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;

  // Auto-restore last studio style from localStorage
  const [config, setConfig] = useState(loadSavedConfig);
  const [userPresets, setUserPresets] = useState(loadUserPresets);

  const [image, setImage] = useState(null);
  const [imageMeta, setImageMeta] = useState({ type: 'demo-code', name: '' });
  const imageMetaRef = useRef(imageMeta);
  imageMetaRef.current = imageMeta;
  const demoVariantRef = useRef('code');
  const [autoInsetColor, setAutoInsetColor] = useState(DEFAULT_CONFIG.insetColor);
  const [customBgImage, setCustomBgImage] = useState(null);
  const [demoVariant, setDemoVariant] = useState('code');
  demoVariantRef.current = demoVariant;

  // Redact / Blur state (coordinates normalized 0..1 relative to screenshot)
  const [redactions, setRedactions] = useState([]);
  const [isRedactMode, setIsRedactMode] = useState(false);
  const [redactStyle, setRedactStyle] = useState('pixelate');

  const [isDragging, setIsDragging] = useState(false);
  const [copyState, setCopyState] = useState('idle'); // 'idle' | 'copying' | 'copied'
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const bgFileInputRef = useRef(null);
  const activeObjectUrlRef = useRef(null);
  const activeBgUrlRef = useRef(null);
  const dragDepthRef = useRef(0);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  // Auto-persist style settings whenever config changes
  useEffect(() => {
    saveConfig(config);
  }, [config]);

  const imageLabel = useMemo(() => {
    if (!imageMeta) return '';
    if (imageMeta.name) return imageMeta.name;
    if (imageMeta.type === 'demo-code') return t.imageLabels.demoCode;
    if (imageMeta.type === 'demo-dashboard') return t.imageLabels.demoDashboard;
    if (imageMeta.type === 'paste') return t.imageLabels.pasted;
    if (imageMeta.type === 'file') return t.imageLabels.uploaded;
    return '';
  }, [imageMeta, t]);

  const showToast = useCallback((message, tone = 'default') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  const revokePreviousUrl = useCallback(() => {
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
  }, []);

  const revokePreviousBgUrl = useCallback(() => {
    if (activeBgUrlRef.current) {
      URL.revokeObjectURL(activeBgUrlRef.current);
      activeBgUrlRef.current = null;
    }
  }, []);

  const applyDetectedInsetColor = useCallback((loadedImg) => {
    const cornerHex = detectCornerColor(loadedImg, DEFAULT_CONFIG.insetColor);
    setAutoInsetColor(cornerHex);
    setConfig((prev) => ({ ...prev, insetColor: cornerHex }));
  }, []);

  const loadImageFile = useCallback(
    (file, source = 'file') => {
      if (!isSupportedImageFile(file)) {
        showToast(tRef.current.toasts.unsupportedFile, 'error');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const nextImg = new Image();

      nextImg.onload = () => {
        revokePreviousUrl();
        activeObjectUrlRef.current = objectUrl;
        setImage(nextImg);
        setRedactions([]);
        applyDetectedInsetColor(nextImg);
        setImageMeta({
          type: source === 'paste' ? 'paste' : 'file',
          name: file.name || '',
        });
        if (source === 'paste') {
          showToast(tRef.current.toasts.pasted);
        } else if (source === 'drop') {
          showToast(tRef.current.toasts.dropped);
        }
      };

      nextImg.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        showToast(tRef.current.toasts.readError, 'error');
      };

      nextImg.src = objectUrl;
    },
    [applyDetectedInsetColor, revokePreviousUrl, showToast]
  );

  const loadCustomBgFile = useCallback(
    (file) => {
      if (!isSupportedImageFile(file)) {
        showToast(tRef.current.toasts.unsupportedFile, 'error');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const nextBg = new Image();

      nextBg.onload = () => {
        revokePreviousBgUrl();
        activeBgUrlRef.current = objectUrl;
        setCustomBgImage(nextBg);
        setConfig((prev) => ({ ...prev, backgroundId: 'custom-image' }));
        showToast(tRef.current.toasts.bgLoaded);
      };

      nextBg.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        showToast(tRef.current.toasts.readError, 'error');
      };

      nextBg.src = objectUrl;
    },
    [revokePreviousBgUrl, showToast]
  );

  const loadDemo = useCallback(
    async (requestedVariant) => {
      const targetVariant =
        requestedVariant || (image ? (demoVariant === 'code' ? 'dashboard' : 'code') : 'code');
      try {
        const demoImg = await createDemoImage(targetVariant, lang);
        revokePreviousUrl();
        setImage(demoImg);
        setRedactions([]);
        applyDetectedInsetColor(demoImg);
        setDemoVariant(targetVariant);
        setImageMeta({
          type: targetVariant === 'code' ? 'demo-code' : 'demo-dashboard',
          name: '',
        });
      } catch {
        showToast(tRef.current.toasts.demoError, 'error');
      }
    },
    [applyDetectedInsetColor, demoVariant, image, lang, revokePreviousUrl, showToast]
  );

  // Immediately populate initial studio with crisp minimalist demo visual in the active language
  useEffect(() => {
    let active = true;
    createDemoImage('code', lang)
      .then((demoImg) => {
        if (!active) return;
        setImage(demoImg);
        applyDetectedInsetColor(demoImg);
        setDemoVariant('code');
        setImageMeta({ type: 'demo-code', name: '' });
      })
      .catch(() => {});

    return () => {
      active = false;
      revokePreviousUrl();
      revokePreviousBgUrl();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
    // Run only on initial mount; language switches are synced below without resetting user uploads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render the built-in demo image when switching EN | TR, ONLY if a demo image is currently displayed.
  // Never touches or overwrites a user-uploaded or pasted screenshot.
  const prevLangRef = useRef(lang);
  useEffect(() => {
    if (prevLangRef.current === lang) return;
    prevLangRef.current = lang;

    const currentType = imageMetaRef.current?.type;
    if (currentType !== 'demo-code' && currentType !== 'demo-dashboard') {
      return;
    }

    let active = true;
    const variant = currentType === 'demo-dashboard' ? 'dashboard' : demoVariantRef.current;
    createDemoImage(variant, lang)
      .then((demoImg) => {
        if (!active) return;
        // Re-check right before committing in case user pasted/uploaded while generating
        const latestType = imageMetaRef.current?.type;
        if (latestType !== 'demo-code' && latestType !== 'demo-dashboard') return;
        setImage(demoImg);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [lang]);

  // Global Ctrl+V / Cmd+V clipboard paste listener anywhere on the page
  useEffect(() => {
    const handlePaste = (event) => {
      const clipboardData = event.clipboardData || window.clipboardData;
      if (!clipboardData) return;

      const items = clipboardData.items ? Array.from(clipboardData.items) : [];
      for (const item of items) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            loadImageFile(file, 'paste');
            return;
          }
        }
      }

      const files = clipboardData.files ? Array.from(clipboardData.files) : [];
      const imgFile = files.find(isSupportedImageFile);
      if (imgFile) {
        event.preventDefault();
        loadImageFile(imgFile, 'paste');
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [loadImageFile]);

  // Global window Drag & Drop handlers
  useEffect(() => {
    const hasFiles = (e) =>
      e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');

    const handleDragEnter = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      setIsDragging(true);
    };

    const handleDragOver = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDragLeave = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setIsDragging(false);
      }
    };

    const handleDrop = (e) => {
      e.preventDefault();
      dragDepthRef.current = 0;
      setIsDragging(false);

      const files = e.dataTransfer?.files ? Array.from(e.dataTransfer.files) : [];
      const imgFile = files.find(isSupportedImageFile) || files[0];
      if (imgFile) {
        loadImageFile(imgFile, 'drop');
      }
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, [loadImageFile]);

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handlePickBgImage = () => {
    bgFileInputRef.current?.click();
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      loadImageFile(file, 'file');
    }
    e.target.value = '';
  };

  const handleBgFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      loadCustomBgFile(file);
    }
    e.target.value = '';
  };

  /**
   * Safari-compatible Clipboard Copy:
   * Passes a Promise<Blob> directly to ClipboardItem synchronously within the user gesture
   * so WebKit / Safari preserves transient user activation.
   */
  const handleCopyToClipboard = useCallback(async () => {
    if (!image || copyState === 'copying') return;

    if (
      !navigator.clipboard ||
      typeof navigator.clipboard.write !== 'function' ||
      typeof window.ClipboardItem === 'undefined'
    ) {
      showToast(tRef.current.toasts.clipboardUnsupported, 'error');
      return;
    }

    setCopyState('copying');
    try {
      const pngBlobPromise = exportSceneToBlob(image, config, {
        format: 'png',
        exportScale: config.exportScale,
        customBgImage,
        redactions,
      }).then(({ blob }) => blob);

      await navigator.clipboard.write([
        new window.ClipboardItem({ 'image/png': pngBlobPromise }),
      ]);

      setCopyState('copied');
      showToast(tRef.current.toasts.copied);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('idle');
      showToast(tRef.current.toasts.clipboardDenied, 'error');
    }
  }, [config, copyState, customBgImage, image, redactions, showToast]);

  const handleDownload = useCallback(async () => {
    if (!image || isExporting) return;

    setIsExporting(true);
    try {
      const { blob, metrics, format } = await exportSceneToBlob(image, config, {
        format: config.exportFormat,
        quality: config.exportQuality,
        exportScale: config.exportScale,
        customBgImage,
        redactions,
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      link.href = url;
      link.download = `bezel-${stamp}.${format.ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      showToast(
        tRef.current.toasts.downloaded(
          format.label,
          metrics.pixelW,
          metrics.pixelH,
          metrics.wasClamped
        )
      );
    } catch {
      showToast(tRef.current.toasts.exportError, 'error');
    } finally {
      setIsExporting(false);
    }
  }, [config, customBgImage, image, isExporting, redactions, showToast]);

  const handleAddRedaction = useCallback((box) => {
    setRedactions((prev) => [...prev, box]);
  }, []);

  const handleUndoRedaction = useCallback(() => {
    setRedactions((prev) => {
      if (prev.length === 0) return prev;
      showToast(tRef.current.toasts.redactUndone);
      return prev.slice(0, -1);
    });
  }, [showToast]);

  const handleClearRedactions = useCallback(() => {
    setRedactions((prev) => {
      if (prev.length === 0) return prev;
      showToast(tRef.current.toasts.redactCleared);
      return [];
    });
  }, [showToast]);

  // Personal Presets handlers (localStorage)
  const handleSavePreset = useCallback(
    (name) => {
      const nextPreset = {
        id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        style: extractStyleSnapshot(config),
      };
      setUserPresets((prev) => {
        const updated = [nextPreset, ...prev].slice(0, 20);
        saveUserPresets(updated);
        return updated;
      });
      showToast(tRef.current.toasts.presetSaved(name));
    },
    [config, showToast]
  );

  const handleApplyPreset = useCallback(
    (preset) => {
      if (!preset?.style) return;
      setConfig((prev) => ({
        ...DEFAULT_CONFIG,
        ...preset.style,
        insetColor: prev.insetColor || autoInsetColor || DEFAULT_CONFIG.insetColor,
      }));
      showToast(tRef.current.toasts.presetApplied(preset.name));
    },
    [autoInsetColor, showToast]
  );

  const handleDeletePreset = useCallback(
    (presetId) => {
      setUserPresets((prev) => {
        const updated = prev.filter((item) => item.id !== presetId);
        saveUserPresets(updated);
        return updated;
      });
      showToast(tRef.current.toasts.presetDeleted);
    },
    [showToast]
  );

  // Global keyboard shortcuts (Ctrl/Cmd+C, Ctrl/Cmd+S, Ctrl/Cmd+Z, Escape)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isEditableTarget(event.target)) return;

      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;

      if (key === 'escape' && isRedactMode) {
        event.preventDefault();
        setIsRedactMode(false);
        return;
      }

      if (!mod || event.altKey) return;

      if (key === 's') {
        event.preventDefault();
        if (image) {
          handleDownload();
        }
        return;
      }

      if (key === 'c' && !event.shiftKey) {
        const selectedText = window.getSelection?.()?.toString().trim();
        if (selectedText) return;
        if (image) {
          event.preventDefault();
          handleCopyToClipboard();
        }
        return;
      }

      if (key === 'z' && !event.shiftKey) {
        if (redactions.length > 0) {
          event.preventDefault();
          handleUndoRedaction();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleCopyToClipboard,
    handleDownload,
    handleUndoRedaction,
    image,
    isRedactMode,
    redactions.length,
  ]);

  const handleReset = () => {
    setConfig({
      ...DEFAULT_CONFIG,
      insetColor: autoInsetColor || DEFAULT_CONFIG.insetColor,
    });
    setRedactions([]);
    setIsRedactMode(false);
    showToast(tRef.current.toasts.resetDone);
  };

  const handleClearImage = () => {
    revokePreviousUrl();
    setImage(null);
    setImageMeta(null);
    setRedactions([]);
    setIsRedactMode(false);
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#09090b] text-zinc-100 overflow-hidden relative">
      {/* Hidden Screenshot File Picker (PNG, JPG, WebP) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Hidden Custom Background Image Picker */}
      <input
        ref={bgFileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleBgFileInputChange}
        className="hidden"
      />

      {/* Minimal Top Bar */}
      <TopBar
        hasImage={Boolean(image)}
        onPickFile={handlePickFile}
        onCopy={handleCopyToClipboard}
        onDownload={handleDownload}
        copyState={copyState}
        isExporting={isExporting}
        lang={lang}
        onChangeLang={setLang}
        t={t}
      />

      {/* Main Studio Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        <CanvasStage
          image={image}
          imageLabel={imageLabel}
          customBgImage={customBgImage}
          config={config}
          redactions={redactions}
          isRedactMode={isRedactMode}
          redactStyle={redactStyle}
          onAddRedaction={handleAddRedaction}
          onExitRedactMode={() => setIsRedactMode(false)}
          onPickFile={handlePickFile}
          onLoadDemo={() => loadDemo()}
          onClearImage={handleClearImage}
          demoVariant={demoVariant}
          t={t}
        />

        <ControlPanel
          config={config}
          onChange={setConfig}
          onReset={handleReset}
          onLoadDemo={() => loadDemo()}
          onPickBgImage={handlePickBgImage}
          hasCustomBgImage={Boolean(customBgImage)}
          autoInsetColor={autoInsetColor}
          isRedactMode={isRedactMode}
          onToggleRedactMode={() => setIsRedactMode((prev) => !prev)}
          redactStyle={redactStyle}
          onChangeRedactStyle={setRedactStyle}
          redactionCount={redactions.length}
          onUndoRedaction={handleUndoRedaction}
          onClearRedactions={handleClearRedactions}
          userPresets={userPresets}
          onSavePreset={handleSavePreset}
          onApplyPreset={handleApplyPreset}
          onDeletePreset={handleDeletePreset}
          lang={lang}
          t={t}
        />
      </div>

      {/* Fullscreen Drag & Drop Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-[#09090b]/80 backdrop-blur-md flex items-center justify-center p-6 pointer-events-none">
          <div className="w-full max-w-md rounded-3xl border-2 border-dashed border-white/35 bg-[#121216]/95 p-10 text-center shadow-[0_32px_90px_rgba(0,0,0,0.75)] flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.08] border border-white/[0.15] flex items-center justify-center text-white">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-[17px] font-semibold tracking-[-0.015em] text-white">
              {t.stage.dropTitle}
            </p>
            <p className="text-[13px] text-zinc-400">{t.stage.dropSubtitle}</p>
          </div>
        </div>
      )}

      {/* Calm Bottom-Right Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 px-3.5 py-2 rounded-xl text-[12px] font-medium backdrop-blur-xl border shadow-[0_12px_36px_rgba(0,0,0,0.65)] pointer-events-none inline-flex items-center gap-2 transition-all ${
            toast.tone === 'error'
              ? 'bg-red-950/92 border-red-500/35 text-red-200'
              : 'bg-[#16161b]/95 border-white/[0.11] text-zinc-100'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              toast.tone === 'error' ? 'bg-red-400' : 'bg-emerald-400'
            }`}
            aria-hidden="true"
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
