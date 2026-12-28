<img width="1915" height="937" alt="{0DEC829D-DA00-4CD6-B8B4-FC8B51FDC957}" src="https://github.com/user-attachments/assets/767815a4-a990-4557-ab11-2fa80fe2c610" />
<div align="center">

# Bezel

**A fast, minimalist, 100% client-side screenshot presentation studio.**  
Turn raw screenshots into polished visuals in seconds — zero uploads, zero watermarks, works offline.

[**Live Demo**](https://CANLI_LINK.vercel.app) · [**Report Bug**](https://github.com/KULLANICI_ADIN/bezel/issues) · [**Request Feature**](https://github.com/KULLANICI_ADIN/bezel/issues)

![Bezel Studio Preview](<img width="2096" height="1460" alt="image" src="https://github.com/user-attachments/assets/7adb0d5c-8c1e-4e14-b488-155b7fddb594" />
)

</div>

---

## Why Bezel?

Most browser-based mockup tools rely on DOM-to-image libraries (`html2canvas`) that suffer from Safari bugs, clipped shadows, blurry text, or paywalls. **Bezel** renders both the live preview and high-DPI exports (`1x / 2x / 3x`) through a single **Pure HTML5 Canvas 2D engine** — what you see on screen is pixel-identical to what you export.

## Key Features

- **Zero-Friction Input:** Paste directly from clipboard (`Ctrl/Cmd + V`), drag & drop, or load built-in samples instantly.
- **Pure Canvas 2D Engine:** Crisp `devicePixelRatio` rendering with multi-layered soft shadows and zero server overhead.
- **Curated Backdrops & Grain:** Apple/Raycast-inspired mesh gradients, AMOLED black, custom colors/images, and procedural noise to prevent social media color banding.
- **Smart Inset:** Automatically samples corner colors (`getImageData`) to give tight screenshots clean breathing room.
- **Mockup Frames & Aspect Ratios:** Glass bezel, macOS dark/light windows, minimalist browser bar, plus presets for X (`16:9`), LinkedIn/IG (`4:5`), Square (`1:1`), Dribbble (`4:3`), and Stories (`9:16`).
- **On-Canvas Redact / Blur Tool:** Hide sensitive API keys, emails, or usernames directly on the canvas (Blur, Pixelate, Solid Bar) using normalized coordinates that stay locked even if you resize or change ratios.
- **High-DPI Export & Presets:** Export as PNG, WebP, or JPEG (`1x–3x` with safe `4096px` memory clamping), copy straight to clipboard, and save favorite styles locally.
- **Bilingual & Offline-First (PWA):** Automatic `EN / TR` language detection and full offline support.

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl / Cmd + V` | Paste image from clipboard |
| `Ctrl / Cmd + C` | Copy rendered PNG to clipboard |
| `Ctrl / Cmd + S` | Download image |
| `Ctrl / Cmd + Z` | Undo last redaction box |

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Rendering:** Pure HTML5 Canvas 2D API
- **Storage & Offline:** `localStorage`, PWA (Service Worker + Manifest)
- **Hosting:** Vercel

## Run Locally

```bash
git clone [https://github.com/KULLANICI_ADIN/bezel.git](https://github.com/KULLANICI_ADIN/bezel.git)
cd bezel
npm install
npm run dev
