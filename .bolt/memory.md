# Project memory

## Product intent & audience

- **ReklamAI Studio** — AI-powered ad generator SaaS; turns product photos into studio-quality ad visuals + Turkish marketing copy.
- Target audience: small and large businesses without agency budgets; all UI, labels, and content are Turkish-only.
- Single-page app flow: Hero + before/after showcase → "Nasıl Çalışır" → interactive 3-step ad studio wizard → result view → pricing (₺) → footer.
- Credits model: navbar "Kredi: 3 Hak" badge; each generation costs 1 credit; plus button grants free credits.

## Brand personality & voice

- Modern, sleek, high-converting SaaS tone; persuasive but friendly Turkish copy.
- Marketing voice emphasizes speed ("saniyeler içinde") and agency-quality results without an agency.

## Visual design & UX direction

- Clean SaaS aesthetic: white / soft slate background, vibrant indigo/violet primary accents, crisp shadows, rounded-2xl cards.
- Interactive before/after drag slider in hero (touch + mouse).
- Wizard pattern: step indicator, quick-fill "Örnek Ürün Yükle" demo path, audience suggestion chips, selectable visual cards for 5 concepts, 3 aspect-ratio formats (1:1, 9:16, 16:9).
- Generation UX: ~3s simulated loading with Turkish progress steps; result view is side-by-side (visual preview in selected ratio + copyable text cards with "Kopyala / Kopyalandı!" feedback).
- Fully responsive; navbar solidifies on scroll; mobile hamburger menu.
- Uses lucide-react icons for logos/icons (per `.bolt/prompt`); no extra UI packages installed.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind; `@/` path alias to `src/` (per `.bolt/prompt`).
- No external API dependencies yet — all data (concepts, generated copy, sample images from Pexels) is realistic mock data with simulated states.
- Image "Görseli İndir (PNG)" currently opens the image in a new tab (browser security); real PNG export deferred until a real AI image service is wired in.
- Credit exhaustion shows a warning instead of generating.
- Modular component structure: shared UI, hero, wizard steps, results, pricing, footer; build and typecheck pass cleanly.

## Open questions & assumptions

- Which AI image/copy API will replace the mock generation layer?
- Real PNG export approach (e.g., canvas composition) TBD.
- Credit purchasing flow beyond free top-up not yet defined.
- Assumed pricing tiers (₺299 KOBİ / ₺899 Kurumsal) are placeholder figures.