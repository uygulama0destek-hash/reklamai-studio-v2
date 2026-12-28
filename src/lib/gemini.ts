import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AdGoal, PlatformFormat } from '@/types';

const STORAGE_KEY = 'reklamai-gemini-key';
const MODEL_NAME = 'gemini-2.5-flash';

export function getStoredApiKey(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && stored.trim()) return stored.trim();
  return (import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();
}

export function saveApiKey(key: string): void {
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(STORAGE_KEY, trimmed);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function hasApiKey(): boolean {
  return getStoredApiKey().length > 0;
}

export interface GeminiCopy {
  headline: string;
  description: string;
  hashtags: string[];
}

const GOAL_TEXT: Record<AdGoal, string> = {
  satis: 'Satış Odaklı (ürünü satmaya yönelik, aciliyet hissi veren)',
  bilinirlik: 'Marka Bilinirliği (markayı tanıtan, merak uyandıran)',
  indirim: 'İndirim Duyurusu (kampanya ve indirim vurgusu yapan)',
};

const CONCEPT_TEXT: Record<string, string> = {
  minimal: 'Minimalist Stüdyo',
  marble: 'Lüks Mermer & Gün Işığı',
  wood: 'Doğal Ahşap & Bitkiler',
  neon: 'Neon & Modern',
  cafe: 'Cafe / Yaşam Alanı',
};

const FORMAT_TEXT: Record<PlatformFormat, string> = {
  post: 'Instagram Post (kare)',
  story: 'Instagram Story / Reels (dikey)',
  banner: 'Web Banner (yatay)',
};

function buildPrompt(opts: {
  productName: string;
  audience: string;
  goal: AdGoal;
  format: PlatformFormat;
  concept: string;
}): string {
  const audience = opts.audience.trim() || 'genel tüketici';
  return `Sen Türkiye'nin en iyi reklam metni yazarısın. Aşağıdaki ürün için Türkçe sosyal medya reklam metni üret.

Ürün / Marka: ${opts.productName}
Hedef Kitle: ${audience}
Reklam Amacı: ${GOAL_TEXT[opts.goal]}
Görsel Konsepti: ${CONCEPT_TEXT[opts.concept] ?? opts.concept}
Platform Formatı: ${FORMAT_TEXT[opts.format]}

Kurallar:
- Başlık en fazla 60 karakter, dikkat çekici ve akılda kalıcı olsun.
- Açıklama 2-4 cümle arası, ikna edici, samimi ve doğal Türkçe olsun. Aşırı büyük harf kullanma.
- Tam 5-8 adet Türkçe hashtag üret. Hashtagler ilgili ve etkileşim odaklı olsun, "#" ile başlasın ve boşluk içermesin.
- Sadece geçerli JSON döndür, başka hiçbir metin ekleme.

Yanıt formatı:
{"headline": "...", "description": "...", "hashtags": ["#...", "#..."]}`;
}

function extractJson(raw: string): GeminiCopy {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('invalid-shape');
  }
  const parsed: unknown = JSON.parse(cleaned.slice(start, end + 1));
  if (typeof parsed !== 'object' || parsed === null) throw new Error('invalid-shape');
  const obj = parsed as Record<string, unknown>;
  const headline = typeof obj.headline === 'string' ? obj.headline.trim() : '';
  const description = typeof obj.description === 'string' ? obj.description.trim() : '';
  const hashtags = Array.isArray(obj.hashtags)
    ? obj.hashtags
        .filter((h): h is string => typeof h === 'string')
        .map((h) => h.trim())
        .filter(Boolean)
        .map((h) => (h.startsWith('#') ? h : `#${h}`))
    : [];
  if (!headline || !description || hashtags.length === 0) {
    throw new Error('invalid-fields');
  }
  return { headline, description, hashtags: hashtags.slice(0, 8) };
}

export async function generateAdCopyWithGemini(opts: {
  apiKey: string;
  productName: string;
  audience: string;
  goal: AdGoal;
  format: PlatformFormat;
  concept: string;
}): Promise<GeminiCopy> {
  const genAI = new GoogleGenerativeAI(opts.apiKey);
  const model = genAI.getGenerativeModel({
    model: MODEL_NAME,
    generationConfig: {
      temperature: 0.9,
      responseMimeType: 'application/json',
      maxOutputTokens: 512,
    },
  });
  const result = await model.generateContent(buildPrompt(opts));
  const text = result.response.text();
  return extractJson(text);
}
