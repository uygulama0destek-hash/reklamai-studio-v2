import { useCallback, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { StepIndicator } from '@/components/StepIndicator';
import { Step1Product, type ProductDetails } from '@/components/Step1Product';
import { Step2Concept, type Step2Selection } from '@/components/Step2Concept';
import { Generating } from '@/components/Generating';
import { Step3Result } from '@/components/Step3Result';
import { SectionHeading } from '@/components/ui';
import { generateCopy } from '@/lib/copyGenerator';
import type { AdResult } from '@/types';

interface StudioProps {
  credits: number;
  onCredits: (v: number) => void;
}

type Phase = 'form' | 'generating' | 'result';

export function Studio({ credits, onCredits }: StudioProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phase, setPhase] = useState<Phase>('form');
  const [image, setImage] = useState<string | null>(null);
  const [details, setDetails] = useState<ProductDetails>({ name: '', audience: '', goal: 'satis' });
  const [selection, setSelection] = useState<Step2Selection>({ concept: 'minimal', format: 'post' });
  const [result, setResult] = useState<AdResult | null>(null);
  const [creditHint, setCreditHint] = useState<string | null>(null);

  const startGenerating = useCallback(() => {
    if (credits < 1) {
      setCreditHint('Krediniz bitti. Sağ üstteki “+” ile ücretsiz kredi ekleyebilirsiniz.');
      window.setTimeout(() => setCreditHint(null), 4000);
      return;
    }
    setPhase('generating');
    setStep(3);
  }, [credits]);

  const finishGenerating = useCallback(() => {
    if (!image) return;
    onCredits(credits - 1);
    const copy = generateCopy(details.name, details.audience, details.goal, selection.format, selection.concept);
    setResult({ ...copy, imageUrl: image });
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

        <div className="mt-12 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_60px_-24px_rgb(15_23_42/0.18)] sm:p-10">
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
