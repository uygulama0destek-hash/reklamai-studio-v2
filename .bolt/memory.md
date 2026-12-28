# Project memory

## Product intent & audience

- **ReklamAI Studio** — AI-powered ad generator SaaS; turns product photos into studio-quality ad visuals + Turkish marketing copy.
- Target: businesses without agency budgets; UI, labels, and content are Turkish-only.
- Single-page flow: Hero + before/after showcase → "Nasıl Çalışır" → 3-step ad studio wizard → result view → pricing (₺) → footer.
- Credits model: navbar "Kredi: 3 Hak" badge; each generation costs 1 credit; plus button grants free credits.

## Brand personality & voice

- Modern, sleek, high-converting SaaS tone; persuasive but friendly Turkish copy.
- Emphasizes speed ("saniyeler içinde") and agency-quality results without an agency.

## Visual design & UX direction

- Clean SaaS aesthetic: white/soft slate background, vibrant indigo/violet accents, crisp shadows, rounded-2xl cards.
- Interactive before/after drag slider in hero (touch + mouse).
- Wizard: step indicator, quick-fill "Örnek Ürün Yükle" demo path, audience suggestion chips, selectable concept cards (5), 3 aspect ratios (1:1, 9:16, 16:9).
- Generation UX: loading state with Turkish progress steps; result view side-by-side (visual preview + copyable text cards with "Kopyala / Kopyalandı!" feedback).
- Fully responsive; navbar solidifies on scroll; mobile hamburger; settings accessible via text button (desktop) / gear icon (mobile); status dot (green/amber) indicates API key presence.
- lucide-react icons (per `.bolt/prompt`); no extra UI packages.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind; `@/` alias to `src/` (per `.bolt/prompt`).
- **Gemini integration (live):** `@google/generative-ai` SDK; `gemini-2.5-flash` generates Turkish headline, Instagram/Facebook body, and 5-8 hashtags, prompted with product name, audience, goal, concept, and format; response parsed as JSON into the three copy cards.
- API key auth: user-pasted key stored in `localStorage` via an "API Ayarları" navbar modal (key never hardcoded in source); `VITE_GEMINI_API_KEY` from `.env` as fallback. Never store or echo actual key values in code/memory.
- No key (or Gemini failure) → graceful fallback to existing mock data with Turkish demo notice: "Demo modunda çalışıyor. Gerçek yapay zeka metinleri için sağ üstten Gemini API anahtarınızı girin." On API error, brief error notification then demo mode; credit still deducted.
- Loading state persists until Gemini responds.
- Credit logic, styles, and components unchanged; zero TS errors; build passes.
- Image "Görseli İndir (PNG)" opens image in new tab; real PNG export deferred.
- Modular structure: shared UI, hero, wizard steps, results, pricing, footer, plus gemini service and API settings modal.

## Open questions & assumptions

- AI image generation still mocked (sample images from Pexels); which image API to adopt is TBD.
- Real PNG export approach (e.g., canvas composition) TBD.
- Credit purchasing flow beyond free top-up not yet defined.
- Pricing tiers (₺299 KOBİ / ₺899 Kurumsal) are placeholders.
- Behavior on Gemini quota/rate-limit errors beyond simple fallback could be refined.