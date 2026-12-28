import { useCallback, useEffect, useState } from 'react';
import { Sparkles, Info, X } from 'lucide-react';
import { StepIndicator } from '@/components/StepIndicator';
import { Step1Product, type ProductDetails } from '@/components/Step1Product';
import { Step2Concept, type Step2Selection } from '@/components/Step2Concept';
import { Generating } from '@/components/Generating';
import { Step3Result } from '@/components/Step3Result';
import { SectionHeading } from '@/components/ui';
import { generateCopy, conceptLabel, formatLabelOf } from '@/lib/copyGenerator';
import { generateAdCopyWithGemini, getStoredApiKey } from '@/lib/gemini';
import { generateAdImageWithFal, getFalKey } from '@/lib/falai';
import type { AdResult } from '@/types';


interface StudioProps {
  credits: number;
  onCredits: (v: number) => void;
  apiKeyVersion: number;
}

type Phase = 'form' | 'generating' | 'result';

export function Studio({ credits, onCredits, apiKeyVersion }: StudioProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phase, setPhase] = useState<Phase>('form');
  const [image, setImage] = useState<string | null>(null);
  const [details, setDetails] = useState<ProductDetails>({ name: '', audience: '', goal: 'satis' });
  const [selection, setSelection] = useState<Step2Selection>({ concept: 'minimal', format: 'post' });
  const [result, setResult] = useState<AdResult | null>(null);
  const [creditHint, setCreditHint] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    setDemoNotice(getStoredApiKey().length === 0);
  }, [apiKeyVersion]);

  const dismissNotice = () => setDemoNotice(false);

  const startGenerating = useCallback(() => {
    if (credits < 1) {
      setCreditHint('Krediniz bitti. Sağ üstteki “+” ile ücretsiz kredi ekleyebilirsiniz.');
      window.setTimeout(() => setCreditHint(null), 4000);
      return;
    }
    setGenError(null);
    setPhase('generating');
    setStep(3);
  }, [credits]);

  const finishGenerating = useCallback(async () => {
    if (!image) return;
    onCredits(credits - 1);

    const geminiKey = getStoredApiKey();
    const falKey = getFalKey();
    const usesFal = falKey.length > 0 && image.startsWith('data:');

    type CopyOutcome =
      | { source: 'gemini'; headline: string; description: string; hashtags: string[] }
      | { source: 'mock' };
    type ImageOutcome = { source: 'fal'; url: string } | { source: 'demo' };

    const [copyOutcome, imageOutcome] = await Promise.all([
      (async (): Promise<CopyOutcome> => {
        if (geminiKey) {
          try {
            const copy = await generateAdCopyWithGemini({
              apiKey: geminiKey,
              productName: details.name,
              audience: details.audience,
              goal: details.goal,
              format: selection.format,
              concept: selection.concept,
            });
            return { source: 'gemini', ...copy };
          } catch {
            return { source: 'mock' };
          }
        }
        return { source: 'mock' };
      })(),
      (async (): Promise<ImageOutcome> => {
        if (usesFal) {
          try {
            const url = await generateAdImageWithFal({
              apiKey: falKey,
              imageSrc: image,
              concept: selection.concept,
              format: selection.format,
            });
            return { source: 'fal', url };
          } catch {
            return { source: 'demo' };
          }
        }
        return { source: 'demo' };
      })(),
    ]);

    const warnings: string[] = [];
    if (geminiKey && copyOutcome.source === 'mock') {
      warnings.push('Gemini bağlantısı başarısız oldu, demo metin kullanılıyor.');
    }
    if (usesFal && imageOutcome.source === 'demo') {
      warnings.push('Fal.ai görsel üretimi başarısız oldu, demo görsel kullanılıyor.');
    }
    if (warnings.length > 0) {
      setGenError(warnings.join(' '));
      window.setTimeout(() => setGenError(null), 6000);
    }

    const copy =
      copyOutcome.source === 'gemini'
        ? {
            headline: copyOutcome.headline,
            description: copyOutcome.description,
            hashtags: copyOutcome.hashtags,
          }
        : generateCopy(details.name, details.audience, details.goal, selection.format, selection.concept);
    const imageUrl =
      imageOutcome.source === 'fal' ? imageOutcome.url : image;

    setResult({
      ...copy,
      imageUrl,
      productName: details.name.trim() || 'Ürününüz',
      goal: details.goal,
      conceptLabel: conceptLabel(selection.concept),
      formatLabel: formatLabelOf(selection.format),
    });
    setPhase('result');
  }, [credits, details, image, onCredits, selection]);

  const resetAll = () => {
    setImage(null);
    setDetails({ name: '', audience: '', goal: 'satis' });
    setSelection({ concept: 'minimal', format: 'post' });
    setResult(null);
    setStep(1);
    setPhase('form');
  };

  return (
    <section id="studio" className="bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="AI Reklam Stüdyosu"
          title="Reklamınızı 3 Adımda Oluşturun"
          subtitle="Ürün fotoğrafını yükleyin, konsepti seçin — gerisini yapay zeka halleder."
        />

        {demoNotice && phase === 'form' && (
          <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 animate-fade-in">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <p className="flex-1">
              Demo modunda çalışıyor. Gerçek yapay zeka metinleri ve görselleri için sağ
              üstten Gemini ve Fal.ai API anahtarlarınızı girin.
            </p>
            <button
              onClick={dismissNotice}
              className="shrink-0 rounded-md p-0.5 text-amber-500 transition-colors hover:bg-amber-100 hover:text-amber-700"
              aria-label="Bildirimi kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {genError && (
          <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-fade-in">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <p className="flex-1">{genError}</p>
          </div>
        )}

        <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_60px_-24px_rgb(15_23_42/0.18)] sm:p-10">
          {phase === 'form' && (
            <>
              <StepIndicator current={step} />
              <div className="mt-10">
                {step === 1 && (
                  <Step1Product
                    image={image}
                    onImage={setImage}
                    details={details}
                    onDetails={setDetails}
                    onNext={() => setStep(2)}
                  />
                )}
                {step === 2 && (
                  <Step2Concept
                    selection={selection}
                    onSelect={setSelection}
                    onBack={() => setStep(1)}
                    onGenerate={startGenerating}
                    canGenerate={image !== null}
                    hint={creditHint ?? undefined}
                  />
                )}
              </div>
            </>
          )}

          {phase === 'generating' && <Generating onDone={finishGenerating} />}

          {phase === 'result' && result && (
            <>
              <StepIndicator current={3} />
              <div className="mt-10">
                <Step3Result
                  result={result}
                  onRegenerate={startGenerating}
                  onNewAd={resetAll}
                />
              </div>
            </>
          )}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          Her reklam üretimi 1 kredi kullanır. Kalan krediniz: {credits}
        </p>
      </div>
    </section>
  );
}
