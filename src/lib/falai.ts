import { fal } from '@fal-ai/client';
import type { PlatformFormat } from '@/types';

const STORAGE_KEY = 'reklamai-fal-key';
const ENDPOINT = 'fal-ai/bria/background/replace';

export function getFalKey(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && stored.trim()) return stored.trim();
  return (import.meta.env.VITE_FAL_KEY ?? '').trim();
}

export function saveFalKey(key: string): void {
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(STORAGE_KEY, trimmed);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function hasFalKey(): boolean {
  return getFalKey().length > 0;
}

const CONCEPT_PROMPTS: Record<string, string> = {
  minimal:
    'clean minimalist studio backdrop, seamless light grey background, soft even lighting with gentle shadows, premium commercial product photography, ultra sharp focus, high resolution',
  marble:
    'luxury white marble countertop with warm natural sunlight and soft shadows, elegant premium atmosphere, subtle golden highlights, commercial product photography, ultra sharp focus, high resolution',
  wood: 'natural rustic wooden table surrounded by green plants, warm daylight, organic cozy atmosphere, commercial product photography, ultra sharp focus, high resolution',
  neon: 'modern neon-lit scene with vibrant cyan and pink neon lights, dark futuristic background, glossy reflective surface, bold energetic commercial product photography, ultra sharp focus, high resolution',
  cafe: 'cozy cafe table with warm ambient lighting, blurred coffee shop background, inviting lifestyle scene, commercial product photography, ultra sharp focus, high resolution',
};

const FORMAT_HINTS: Record<PlatformFormat, string> = {
  post: 'square 1:1 composition',
  story: 'vertical 9:16 composition',
  banner: 'wide horizontal 16:9 composition',
};

async function resolveImageUrl(imageSrc: string): Promise<string> {
  if (imageSrc.startsWith('data:')) {
    const blob = await (await fetch(imageSrc)).blob();
    return fal.storage.upload(blob);
  }
  return imageSrc;
}

export async function generateAdImageWithFal(opts: {
  apiKey: string;
  imageSrc: string;
  concept: string;
  format: PlatformFormat;
}): Promise<string> {
  fal.config({
    credentials: opts.apiKey,
    suppressLocalCredentialsWarning: true,
  });
  const imageUrl = await resolveImageUrl(opts.imageSrc);
  const scenePrompt =
    CONCEPT_PROMPTS[opts.concept] ?? CONCEPT_PROMPTS.minimal;
  const result = await fal.subscribe(ENDPOINT, {
    input: {
      image_url: imageUrl,
      prompt: `${scenePrompt}. ${FORMAT_HINTS[opts.format]}.`,
      num_images: 1,
      refine_prompt: true,
    },
  });
  const url = result.data?.images?.[0]?.url;
  if (!url) throw new Error('Fal.ai görsel döndürmedi');
  return url;
}

export async function downloadImageAsPng(url: string, filename: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('İndirme başarısız');
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}
