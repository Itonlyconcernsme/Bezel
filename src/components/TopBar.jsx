import React from 'react';
import { Check, Copy, Download, ImagePlus, Loader2 } from 'lucide-react';

export default function TopBar({
  hasImage,
  onPickFile,
  onCopy,
  onDownload,
  copyState,
  isExporting,
  lang,
  onChangeLang,
  t,
}) {
  return (
    <header className="h-14 shrink-0 border-b border-white/[0.07] bg-[#0d0d10]/90 backdrop-blur-xl px-3 sm:px-5 flex items-center justify-between gap-2 z-30 select-none">
      {/* Left: Brand Logo */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-7 h-7 rounded-[8px] bg-gradient-to-b from-white/[0.14] to-white/[0.04] border border-white/[0.12] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] shrink-0"
          aria-hidden="true"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="1.75"
              y="1.75"
              width="12.5"
              height="12.5"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.4"
              className="text-zinc-200"
            />
            <rect
              x="4.75"
              y="4.75"
              width="6.5"
              height="6.5"
              rx="1.25"
              fill="currentColor"
              className="text-white"
            />
          </svg>
        </div>
        <div className="flex items-baseline gap-2 truncate">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-zinc-100 whitespace-nowrap">
            {t.brand}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 text-xs font-medium text-zinc-400 bg-white/[0.04] border border-white/[0.07] rounded-md px-1.5 py-0.5 whitespace-nowrap">
            <span>Ctrl+V</span>
            <span className="text-zinc-500">/</span>
            <span>⌘V</span>
          </span>
        </div>
      </div>

      {/* Right: Primary Actions + EN | TR Language Switcher */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onPickFile}
          className="h-8 w-8 sm:w-auto sm:px-3 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-zinc-200 hover:text-white text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
          title={t.topBar.newImageTitle}
          aria-label={t.topBar.newImage}
        >
          <ImagePlus className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="hidden sm:inline">{t.topBar.newImage}</span>
        </button>

        <button
          type="button"
          onClick={onCopy}
          disabled={!hasImage || isExporting}
          className={`h-8 w-8 sm:w-auto sm:px-3 rounded-lg border text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            copyState === 'copied'
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
              : 'bg-white/[0.05] hover:bg-white/[0.09] border-white/[0.08] text-zinc-200 hover:text-white'
          }`}
          title={t.topBar.copyTitle}
          aria-label={copyState === 'copied' ? t.topBar.copied : t.topBar.copyFull}
        >
          {copyState === 'copying' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-300 shrink-0" />
          ) : copyState === 'copied' ? (
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          )}
          <span className="hidden sm:inline">
            {copyState === 'copied' ? t.topBar.copied : t.topBar.copyFull}
          </span>
        </button>

        <button
          type="button"
          onClick={onDownload}
          disabled={!hasImage || isExporting}
          className="h-8 px-2.5 sm:px-3.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 selection:text-zinc-950 text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.6)] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          title={t.topBar.downloadTitle}
          aria-label={t.topBar.download}
        >
          {isExporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          ) : (
            <Download className="w-3.5 h-3.5 stroke-[2.2] shrink-0" />
          )}
          <span>{t.topBar.download}</span>
        </button>

        <div className="hidden sm:block w-px h-4 bg-white/[0.09] mx-0.5" aria-hidden="true" />

        {/* Minimal EN | TR Language Switcher */}
        <div
          role="group"
          aria-label={t.topBar.langSwitchAria}
          className="h-8 px-1 rounded-lg bg-white/[0.04] border border-white/[0.08] inline-flex items-center gap-0.5 font-mono-num text-[11.5px] font-medium"
        >
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            aria-pressed={lang === 'en'}
            aria-label="English"
            className={`px-1.5 h-6 rounded-[5px] transition-colors cursor-pointer ${
              lang === 'en'
                ? 'bg-white/[0.15] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            EN
          </button>
          <span className="text-zinc-600 text-[10px]" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            onClick={() => onChangeLang('tr')}
            aria-pressed={lang === 'tr'}
            aria-label="Türkçe"
            className={`px-1.5 h-6 rounded-[5px] transition-colors cursor-pointer ${
              lang === 'tr'
                ? 'bg-white/[0.15] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            TR
          </button>
        </div>
      </div>
    </header>
  );
}
