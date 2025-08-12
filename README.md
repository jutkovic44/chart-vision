# Chart Vision Zero

Zero‑cost, zero‑setup, **100% client‑side** web app that analyzes uploaded stock chart images for classic patterns. **Educational only—NOT financial advice.**

- No servers. No DB. No auth. All processing happens in your browser.
- **OpenCV.js (WASM)** + **Tesseract.js (WASM)** run inside **Web Workers**.
- Static export suitable for **Vercel (Free)** and **GitHub Pages**.
- Initial JS kept small; heavy libraries are lazy‑loaded in workers.

![samples](./public/samples/sample_trend_up.png)

## Features
- Upload 1..10 images (PNG/JPG/WebP) or paste from clipboard.
- Preprocess: deskew (basic), denoise, edge enhance (Canny).
- Heuristics detect: support/resistance, channels, triangles, (very rough) head & shoulders.
- Overlays drawn on top of your image; confidence score (0–1).
- OCR (best‑effort) via Tesseract worker to detect symbol/timeframe (optional).
- Export **CSV** and **PDF** (client‑side only).
- Strict disclaimer shown in UI.
- Optional **Vision Assistant** (off by default): paste your own API key to validate detections—**not implemented by default** but the hook is present.

> ⚠️ Accuracy depends heavily on screenshot clarity. Blurry or annotated charts reduce confidence.

## Tech Stack
- Next.js 14 (App Router) + TypeScript + Tailwind
- Workers: `public/workers/analysis.worker.js`, `public/workers/ocr.worker.js`
- UI components are minimal and local (shadcn‑like patterns) to keep bundle small
- Lucide icons
- `@react-pdf/renderer` for PDF

## Run Locally
```bash
# Node 18+ recommended
npm i
npm run dev
# Build static output
npm run build  # outputs to ./out
```

## Deploy (No Terminal)
### 1‑Click **Vercel** (Static Export)
1. Import this repo into GitHub.
2. On Vercel, **New Project** → select the repo.
3. Build command: `next build && next export`
4. Output dir: `out`
5. Disable serverless functions (static only). Deploy.

### **GitHub Pages** (Static Export)
1. In repo Settings → Pages.
2. Source = **GitHub Actions** (or classic). If classic, set branch to `main` and folder to `/out` after you commit build output.
3. Locally or via CI, run `npm run build`. Commit/push the `/out` directory to a `gh-pages` branch (or serve from `/docs`).

> Tip: Add a GitHub Action to build on push and publish `/out` to Pages.

## Performance Notes
- OpenCV & Tesseract load **inside workers** from CDN; main thread stays responsive.
- On first run, WASM fetch can take a few seconds. Subsequent loads are cached.
- For Lighthouse, open **/results** with a processed sample and test—aims for 90+ P/A.

## Known Limitations
- Heuristics are intentionally conservative; results may be empty rather than over‑claiming.
- Price levels are reported in pixel space (no market data). Never fabricated prices.
- OCR is best‑effort and may be noisy on small font charts.

## Tuning
- Pattern thresholds live in `public/workers/analysis.worker.js` in `simpleDetectors`.
- Increase/decrease Hough thresholds to adjust sensitivity.
- Add your own detectors and push overlays and confidence values.

## License
MIT © 2025