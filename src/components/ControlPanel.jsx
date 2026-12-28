import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  EyeOff,
  Frame,
  Image as ImageIcon,
  Layers,
  Palette,
  Pipette,
  Plus,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  ASPECT_RATIOS,
  BACKGROUNDS,
  CURATED_BACKGROUNDS,
  DEFAULT_CONFIG,
  EXPORT_FORMATS,
} from '../engine/presets.js';

const MOBILE_TAB_ITEMS = [
  { id: 'geometry', icon: Sliders },
  { id: 'background', icon: Palette },
  { id: 'frame', icon: Frame },
  { id: 'redact', icon: EyeOff },
  { id: 'export', icon: Layers },
];

const FRAME_ROW_TOP = ['none', 'glass', 'browser'];
const FRAME_ROW_BOTTOM = ['macos-dark', 'macos-light'];
const REDACT_STYLES = ['pixelate', 'blur', 'solid'];

function getPresetSwatchCss(style) {
  if (!style) return '#18181b';
  if (style.backgroundId === 'custom') return style.customColor || '#18181b';
  const match = BACKGROUNDS.find((bg) => bg.id === style.backgroundId);
  return match ? match.previewCss : '#18181b';
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  defaultValue,
  resetHint,
  onChange,
}) {
  const progress = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label className="text-zinc-200 font-medium select-none truncate">
          {label}
        </label>
        <button
          type="button"
          onClick={() => onChange(defaultValue)}
          className="font-mono-num text-xs text-zinc-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] rounded-md px-1.5 py-0.5 transition-colors cursor-pointer shrink-0"
          title={resetHint}
          aria-label={`${label}: ${displayValue}`}
        >
          {displayValue}
        </button>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--slider-progress': `${progress}%` }}
        className="kadro-slider"
        aria-label={label}
      />
    </div>
  );
}

function SectionHeading({ title, extra }) {
  return (
    <div className="flex items-center justify-between mb-2.5">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        {title}
      </h3>
      {extra}
    </div>
  );
}

export default function ControlPanel({
  config,
  onChange,
  onReset,
  onLoadDemo,
  onPickBgImage,
  hasCustomBgImage,
  autoInsetColor,
  isRedactMode,
  onToggleRedactMode,
  redactStyle,
  onChangeRedactStyle,
  redactionCount,
  onUndoRedaction,
  onClearRedactions,
  userPresets,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  lang,
  t,
}) {
  const [activeTab, setActiveTab] = useState('geometry');
  const [isNamingPreset, setIsNamingPreset] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState('');

  const updateField = (key, value) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  const handleConfirmSavePreset = (e) => {
    e?.preventDefault?.();
    const trimmed = presetNameInput.trim();
    if (!trimmed) return;
    onSavePreset(trimmed);
    setPresetNameInput('');
    setIsNamingPreset(false);
  };

  const shadowDisplay = lang === 'tr' ? `%${config.shadow}` : `${config.shadow}%`;
  const grainDisplay = lang === 'tr' ? `%${config.grain}` : `${config.grain}%`;
  const qualityDisplay =
    lang === 'tr' ? `%${config.exportQuality}` : `${config.exportQuality}%`;
  const isInsetCustom =
    autoInsetColor &&
    config.insetColor.toLowerCase() !== autoInsetColor.toLowerCase();
  const activeFormatSpec =
    EXPORT_FORMATS.find((f) => f.id === config.exportFormat) || EXPORT_FORMATS[0];

  const presetsControls = (
    <div className="space-y-2">
      {isNamingPreset ? (
        <form onSubmit={handleConfirmSavePreset} className="flex items-center gap-1.5">
          <input
            type="text"
            value={presetNameInput}
            onChange={(e) => setPresetNameInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsNamingPreset(false);
                setPresetNameInput('');
              }
            }}
            placeholder={t.panel.presetPlaceholder}
            aria-label={t.panel.saveStyle}
            autoFocus
            maxLength={32}
            className="flex-1 min-w-0 h-8 px-2.5 rounded-lg bg-white/[0.05] border border-white/[0.15] focus:border-white/35 focus:outline-none text-xs text-zinc-100 placeholder:text-zinc-400/80 select-text"
          />
          <button
            type="submit"
            disabled={!presetNameInput.trim()}
            aria-label={t.panel.presetSaveAria}
            className="h-8 w-8 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsNamingPreset(false);
              setPresetNameInput('');
            }}
            aria-label={t.panel.presetCancelAria}
            className="h-8 w-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-400 hover:text-zinc-100 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setIsNamingPreset(true)}
          aria-label={t.panel.saveStyle}
          className="w-full h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-zinc-200 hover:text-white text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="truncate">{t.panel.saveStyle}</span>
        </button>
      )}

      {userPresets.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {userPresets.map((preset) => (
            <div
              key={preset.id}
              className="group inline-flex items-center max-w-full rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onApplyPreset(preset)}
                className="h-7 pl-2 pr-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-200 hover:text-white truncate max-w-[220px] cursor-pointer"
                title={preset.name}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full ring-1 ring-white/25 shrink-0"
                  style={{ background: getPresetSwatchCss(preset.style) }}
                />
                <span className="truncate">{preset.name}</span>
              </button>
              <button
                type="button"
                onClick={() => onDeletePreset(preset.id)}
                aria-label={`${t.panel.presetDeleteAria}: ${preset.name}`}
                title={t.panel.presetDeleteAria}
                className="h-7 w-6 inline-flex items-center justify-center text-zinc-400 hover:text-red-300 hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-zinc-400 leading-relaxed px-0.5">
          {t.panel.presetEmptyHint}
        </p>
      )}
    </div>
  );

  const geometryControls = (
    <div className="space-y-3">
      <SliderRow
        label={t.panel.sliders.padding}
        value={config.padding}
        min={0}
        max={160}
        step={2}
        displayValue={`${config.padding} px`}
        defaultValue={DEFAULT_CONFIG.padding}
        resetHint={t.panel.sliders.resetHint}
        onChange={(v) => updateField('padding', v)}
      />

      {/* Smart Inset Slider + Auto-detected Edge Color */}
      <div className="space-y-2">
        <SliderRow
          label={t.panel.sliders.inset}
          value={config.inset}
          min={0}
          max={48}
          step={1}
          displayValue={`${config.inset} px`}
          defaultValue={DEFAULT_CONFIG.inset}
          resetHint={t.panel.sliders.resetHint}
          onChange={(v) => updateField('inset', v)}
        />

        {config.inset > 0 && (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.07]">
            <span className="text-xs text-zinc-300 truncate">
              {t.panel.insetColorLabel}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {isInsetCustom && (
                <button
                  type="button"
                  onClick={() => updateField('insetColor', autoInsetColor)}
                  className="h-5 px-1.5 rounded bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-medium text-zinc-200 transition-colors cursor-pointer"
                  title={t.panel.insetAutoTitle}
                  aria-label={t.panel.insetAutoTitle}
                >
                  {t.panel.insetAuto}
                </button>
              )}
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <span className="font-mono-num text-xs text-zinc-300 uppercase">
                  {config.insetColor}
                </span>
                <input
                  type="color"
                  value={config.insetColor}
                  onChange={(e) => updateField('insetColor', e.target.value)}
                  className="w-5 h-5 rounded border border-white/20 bg-transparent cursor-pointer"
                  aria-label={t.panel.insetColorLabel}
                />
              </label>
            </div>
          </div>
        )}
      </div>

      <SliderRow
        label={t.panel.sliders.borderRadius}
        value={config.borderRadius}
        min={0}
        max={32}
        step={1}
        displayValue={`${config.borderRadius} px`}
        defaultValue={DEFAULT_CONFIG.borderRadius}
        resetHint={t.panel.sliders.resetHint}
        onChange={(v) => updateField('borderRadius', v)}
      />
      <SliderRow
        label={t.panel.sliders.shadow}
        value={config.shadow}
        min={0}
        max={100}
        step={1}
        displayValue={shadowDisplay}
        defaultValue={DEFAULT_CONFIG.shadow}
        resetHint={t.panel.sliders.resetHint}
        onChange={(v) => updateField('shadow', v)}
      />
      <SliderRow
        label={t.panel.sliders.scale}
        value={config.scale}
        min={0.5}
        max={1.2}
        step={0.01}
        displayValue={`${config.scale.toFixed(2)}×`}
        defaultValue={DEFAULT_CONFIG.scale}
        resetHint={t.panel.sliders.resetHint}
        onChange={(v) => updateField('scale', v)}
      />
    </div>
  );

  const backgroundControls = (
    <div className="space-y-3">
      {/* 12 Curated Backgrounds (6×2 grid) */}
      <div className="grid grid-cols-6 gap-1.5">
        {CURATED_BACKGROUNDS.map((bg) => {
          const isSelected = config.backgroundId === bg.id;
          const bgName = t.backgrounds[bg.id] || bg.name;
          return (
            <button
              key={bg.id}
              type="button"
              onClick={() => updateField('backgroundId', bg.id)}
              className={`relative aspect-square rounded-[9px] transition-all cursor-pointer overflow-hidden ${
                isSelected
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-[#101013] scale-[1.04]'
                  : 'ring-1 ring-white/[0.12] hover:ring-white/35 hover:scale-[1.04]'
              }`}
              style={{ background: bg.previewCss }}
              title={bgName}
              aria-label={`${t.panel.backgroundAria}: ${bgName}`}
              aria-pressed={isSelected}
            />
          );
        })}
      </div>

      {/* Custom Color / Custom Image / Transparent Mode Pills */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
        <button
          type="button"
          onClick={() => updateField('backgroundId', 'custom')}
          aria-label={t.backgrounds.custom}
          className={`h-7 rounded-lg text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            config.backgroundId === 'custom'
              ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          title={t.backgrounds.custom}
        >
          <Pipette className="w-3 h-3 shrink-0" />
          <span className="truncate">{t.panel.customColor}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (hasCustomBgImage) {
              updateField('backgroundId', 'custom-image');
            } else {
              onPickBgImage();
            }
          }}
          aria-label={t.backgrounds['custom-image']}
          className={`h-7 rounded-lg text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            config.backgroundId === 'custom-image'
              ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          title={t.backgrounds['custom-image']}
        >
          <ImageIcon className="w-3 h-3 shrink-0" />
          <span className="truncate">{t.panel.customImage}</span>
        </button>

        <button
          type="button"
          onClick={() => updateField('backgroundId', 'transparent')}
          aria-label={t.backgrounds.transparent}
          className={`h-7 rounded-lg text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            config.backgroundId === 'transparent'
              ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          title={t.backgrounds.transparent}
        >
          <span
            className="w-2.5 h-2.5 rounded-[3px] border border-white/25 shrink-0"
            style={{
              background:
                'repeating-conic-gradient(#52525b 0% 25%, #18181b 0% 50%) 50% / 6px 6px',
            }}
          />
          <span className="truncate">{t.panel.transparent}</span>
        </button>
      </div>

      {/* Custom Solid Color Picker */}
      {config.backgroundId === 'custom' && (
        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.07]">
          <span className="text-[12px] text-zinc-300 truncate">
            {t.panel.customColorFull}
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
            <span className="font-mono-num text-[11.5px] text-zinc-400 uppercase">
              {config.customColor}
            </span>
            <input
              type="color"
              value={config.customColor}
              onChange={(e) => updateField('customColor', e.target.value)}
              className="w-6 h-6 rounded-md border border-white/20 bg-transparent cursor-pointer"
              aria-label={t.panel.customColorFull}
            />
          </label>
        </div>
      )}

      {/* Custom Background Image Upload / Replace Bar */}
      {config.backgroundId === 'custom-image' && (
        <button
          type="button"
          onClick={onPickBgImage}
          aria-label={hasCustomBgImage ? t.panel.changeBgImage : t.panel.uploadBgImage}
          className="w-full h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-zinc-200 text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
          <span>
            {hasCustomBgImage ? t.panel.changeBgImage : t.panel.uploadBgImage}
          </span>
        </button>
      )}

      {/* Procedural Anti-Banding Grain Slider (0% - 15%) */}
      {config.backgroundId !== 'transparent' && (
        <div className="pt-0.5">
          <SliderRow
            label={t.panel.sliders.grain}
            value={config.grain}
            min={0}
            max={15}
            step={1}
            displayValue={grainDisplay}
            defaultValue={DEFAULT_CONFIG.grain}
            resetHint={t.panel.sliders.resetHint}
            onChange={(v) => updateField('grain', v)}
          />
        </div>
      )}
    </div>
  );

  const frameControls = (
    <div className="space-y-3">
      <div>
        <div className="text-[12px] text-zinc-400 mb-2">{t.panel.frameStyle}</div>
        <div className="space-y-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <div className="grid grid-cols-3 gap-1">
            {FRAME_ROW_TOP.map((id) => {
              const active = config.frameStyle === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateField('frameStyle', id)}
                  className={`h-7 rounded-lg text-[11.5px] font-medium transition-all cursor-pointer truncate px-1.5 ${
                    active
                      ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {t.frames[id]}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-1">
            {FRAME_ROW_BOTTOM.map((id) => {
              const active = config.frameStyle === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateField('frameStyle', id)}
                  className={`h-7 rounded-lg text-[11.5px] font-medium transition-all cursor-pointer truncate px-1.5 ${
                    active
                      ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {t.frames[id]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Window Title (macOS Dark / Light) */}
        {(config.frameStyle === 'macos-dark' || config.frameStyle === 'macos-light') && (
          <div className="mt-2">
            <input
              type="text"
              value={config.windowTitle}
              onChange={(e) => updateField('windowTitle', e.target.value)}
              placeholder={t.panel.windowTitlePlaceholder}
              aria-label={t.panel.windowTitleLabel}
              className="w-full h-8 px-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] focus:border-white/25 focus:outline-none text-xs text-zinc-100 placeholder:text-zinc-400/80 select-text transition-colors"
            />
          </div>
        )}

        {/* Optional URL Text (Minimalist Browser Bar) */}
        {config.frameStyle === 'browser' && (
          <div className="mt-2">
            <input
              type="text"
              value={config.browserUrl}
              onChange={(e) => updateField('browserUrl', e.target.value)}
              placeholder={t.panel.browserUrlPlaceholder}
              aria-label={t.panel.browserUrlLabel}
              className="w-full h-8 px-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] focus:border-white/25 focus:outline-none text-xs text-zinc-100 placeholder:text-zinc-400/80 select-text transition-colors"
            />
          </div>
        )}
      </div>

      {/* 6 Curated Aspect Ratios (3×2 grid with platform hints) */}
      <div>
        <div className="text-xs text-zinc-300 mb-2">{t.panel.aspectRatio}</div>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          {ASPECT_RATIOS.map((ar) => {
            const active = config.aspectRatio === ar.id;
            const info = t.ratios[ar.id] || { label: ar.label, sub: '', title: ar.label };
            return (
              <button
                key={ar.id}
                type="button"
                onClick={() => updateField('aspectRatio', ar.id)}
                title={info.title}
                aria-label={info.title}
                className={`py-1.5 px-1 rounded-lg flex flex-col items-center justify-center leading-tight transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <span className="text-xs font-semibold font-mono-num whitespace-nowrap">
                  {info.label}
                </span>
                <span
                  className={`text-[11px] mt-0.5 truncate max-w-full ${
                    active ? 'text-zinc-200' : 'text-zinc-400'
                  }`}
                >
                  {info.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const redactControls = (
    <div className="space-y-2.5">
      {/* Primary Redact Mode Toggle */}
      <button
        type="button"
        onClick={onToggleRedactMode}
        aria-pressed={isRedactMode}
        aria-label={isRedactMode ? t.panel.redactModeActive : t.panel.redactModeEnable}
        className={`w-full h-8 px-3 rounded-xl border text-[12px] font-medium inline-flex items-center justify-between transition-all cursor-pointer ${
          isRedactMode
            ? 'bg-amber-400/15 border-amber-400/40 text-amber-200'
            : 'bg-white/[0.05] hover:bg-white/[0.09] border-white/[0.08] text-zinc-200'
        }`}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <EyeOff
            className={`w-3.5 h-3.5 shrink-0 ${
              isRedactMode ? 'text-amber-300' : 'text-zinc-400'
            }`}
          />
          <span className="truncate">
            {isRedactMode ? t.panel.redactModeActive : t.panel.redactModeEnable}
          </span>
        </span>
        {redactionCount > 0 && (
          <span className="font-mono-num text-[10.5px] px-1.5 py-0.5 rounded-md bg-white/[0.1] text-zinc-100 shrink-0">
            {redactionCount}
          </span>
        )}
      </button>

      {/* Redact Style Segmented Picker: Pixelate / Blur / Black Bar */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
        {REDACT_STYLES.map((styleId) => {
          const active = redactStyle === styleId;
          return (
            <button
              key={styleId}
              type="button"
              onClick={() => onChangeRedactStyle(styleId)}
              className={`h-7 rounded-lg text-[11px] font-medium transition-all cursor-pointer truncate px-1 ${
                active
                  ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.panel.redactStyles[styleId]}
            </button>
          );
        })}
      </div>

      {/* Undo Last (Ctrl+Z) & Clear All */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onUndoRedaction}
          disabled={redactionCount === 0}
          title={t.panel.redactUndoTitle}
          aria-label={t.panel.redactUndoTitle}
          className="h-7 px-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-zinc-300 hover:text-white text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <Undo2 className="w-3 h-3 shrink-0" />
          <span className="truncate">{t.panel.redactUndo}</span>
        </button>

        <button
          type="button"
          onClick={onClearRedactions}
          disabled={redactionCount === 0}
          aria-label={t.panel.redactClear}
          className="h-7 px-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-zinc-300 hover:text-white text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-3 h-3 shrink-0" />
          <span className="truncate">{t.panel.redactClear}</span>
        </button>
      </div>
    </div>
  );

  const exportControls = (
    <div className="space-y-3.5">
      {/* Optional Creator Watermark (strictly OFF by default) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-zinc-300 font-medium">
            {t.panel.watermarkLabel}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={config.watermarkEnabled}
            aria-label={t.panel.watermarkLabel}
            onClick={() => updateField('watermarkEnabled', !config.watermarkEnabled)}
            className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
              config.watermarkEnabled ? 'bg-zinc-100' : 'bg-white/[0.12]'
            }`}
          >
            <span
              className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                config.watermarkEnabled
                  ? 'translate-x-[19px] bg-zinc-950'
                  : 'translate-x-[3px] bg-zinc-300'
              }`}
            />
          </button>
        </div>

        {config.watermarkEnabled && (
          <div className="space-y-2 pt-0.5">
            <input
              type="text"
              value={config.watermarkText}
              onChange={(e) => updateField('watermarkText', e.target.value)}
              placeholder={t.panel.watermarkPlaceholder}
              aria-label={t.panel.watermarkLabel}
              className="w-full h-8 px-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] focus:border-white/25 focus:outline-none text-xs text-zinc-100 placeholder:text-zinc-400/80 select-text transition-colors"
            />
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
              {['bottom-right', 'bottom-center'].map((pos) => {
                const active = config.watermarkPosition === pos;
                return (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => updateField('watermarkPosition', pos)}
                    className={`h-7 rounded-lg text-xs font-medium transition-colors cursor-pointer truncate px-1.5 whitespace-nowrap ${
                      active
                        ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {t.panel.watermarkPositions[pos]}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Export Format: PNG (Lossless) / WebP / JPEG */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-300">{t.panel.exportFormat}</span>
          <span className="font-mono-num text-xs text-zinc-400">
            {activeFormatSpec.hasQuality
              ? `${activeFormatSpec.label} • ${qualityDisplay}`
              : `${activeFormatSpec.label} • ${t.panel.exportFormatLossless}`}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          {EXPORT_FORMATS.map((fmt) => {
            const active = config.exportFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => updateField('exportFormat', fmt.id)}
                className={`h-7 rounded-lg font-mono-num text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {fmt.label}
              </button>
            );
          })}
        </div>

        {/* Quality Slider for WebP & JPEG */}
        {activeFormatSpec.hasQuality && (
          <div className="pt-1">
            <SliderRow
              label={t.panel.sliders.quality}
              value={config.exportQuality}
              min={60}
              max={100}
              step={1}
              displayValue={qualityDisplay}
              defaultValue={DEFAULT_CONFIG.exportQuality}
              resetHint={t.panel.sliders.resetHint}
              onChange={(v) => updateField('exportQuality', v)}
            />
          </div>
        )}
      </div>

      {/* Export Resolution Multiplier: 1x Fast / 2x Retina / 3x Ultra */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-zinc-300">{t.panel.exportScale}</span>
          <span className="font-mono-num text-xs text-zinc-400">
            {t.panel.exportMaxEdge}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          {[1, 2, 3].map((mult) => {
            const active = config.exportScale === mult;
            return (
              <button
                key={mult}
                type="button"
                onClick={() => updateField('exportScale', mult)}
                className={`py-1.5 px-1 rounded-lg flex flex-col items-center justify-center leading-tight transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/[0.14] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <span className="font-mono-num text-xs font-semibold">
                  {mult}x
                </span>
                <span
                  className={`text-[11px] mt-0.5 whitespace-nowrap ${
                    active ? 'text-zinc-200' : 'text-zinc-400'
                  }`}
                >
                  {t.panel.exportScaleLabels[mult]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2 pt-0.5">
        <button
          type="button"
          onClick={onLoadDemo}
          aria-label={t.panel.loadSample}
          className="h-8 px-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] text-zinc-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="truncate">{t.panel.loadSample}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label={t.panel.reset}
          className="h-8 px-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] text-zinc-200 hover:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="truncate">{t.panel.reset}</span>
        </button>
      </div>

      {/* Quiet Shortcut Hint Footer */}
      <div className="hidden lg:flex items-center justify-center gap-2 pt-0.5 text-xs font-mono-num text-zinc-400">
        <span>Ctrl+C</span>
        <span className="text-zinc-600">•</span>
        <span>Ctrl+S</span>
        <span className="text-zinc-600">•</span>
        <span>Ctrl+Z</span>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP: Fixed 320px Right Control Panel */}
      <aside className="hidden lg:flex w-[320px] shrink-0 flex-col bg-[#101013] border-l border-white/[0.07] min-h-0 select-none">
        <div className="flex-1 overflow-y-auto kadro-scroll p-4 space-y-4">
          <section>
            <SectionHeading
              title={t.panel.sections.presets}
              extra={
                userPresets.length > 0 ? (
                  <span className="font-mono-num text-xs text-zinc-400">
                    {userPresets.length}
                  </span>
                ) : (
                  <Bookmark className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
                )
              }
            />
            {presetsControls}
          </section>

          <div className="h-px bg-white/[0.06]" />

          <section>
            <SectionHeading title={t.panel.sections.background} />
            {backgroundControls}
          </section>

          <div className="h-px bg-white/[0.06]" />

          <section>
            <SectionHeading title={t.panel.sections.geometry} />
            {geometryControls}
          </section>

          <div className="h-px bg-white/[0.06]" />

          <section>
            <SectionHeading title={t.panel.sections.frame} />
            {frameControls}
          </section>

          <div className="h-px bg-white/[0.06]" />

          <section>
            <SectionHeading title={t.panel.sections.redact} />
            {redactControls}
          </section>

          <div className="h-px bg-white/[0.06]" />

          <section>
            <SectionHeading title={t.panel.sections.export} />
            {exportControls}
          </section>
        </div>
      </aside>

      {/* MOBILE / TABLET: Bottom Tabbed Control Sheet with Horizontal Scrollable Tabs */}
      <section className="lg:hidden shrink-0 bg-[#101013] border-t border-white/[0.08] flex flex-col max-h-[46vh] select-none">
        {/* Horizontally Scrollable Tab Bar */}
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/[0.06] overflow-x-auto no-scrollbar shrink-0">
          {MOBILE_TAB_ITEMS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-label={t.panel.tabs[tab.id]}
                className={`h-8 px-3 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-white/[0.13] text-white border border-white/[0.12]'
                    : 'bg-white/[0.03] text-zinc-400 border border-transparent hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.panel.tabs[tab.id]}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        <div className="p-4 overflow-y-auto kadro-scroll">
          {activeTab === 'geometry' && geometryControls}
          {activeTab === 'background' && backgroundControls}
          {activeTab === 'frame' && frameControls}
          {activeTab === 'redact' && redactControls}
          {activeTab === 'export' && (
            <div className="space-y-4">
              {presetsControls}
              <div className="h-px bg-white/[0.06]" />
              {exportControls}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
