import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Spinner } from '@/components/ui';

const STEPS = [
  'Ürün arka plandan ayrıştırılıyor...',
  'Işık ve gölgeler ayarlanıyor...',
  'Satış odaklı reklam metni yazılıyor...',
  'Son rötuşlar yapılıyor...',
];

export function Generating({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const total = 3200;
    const tick = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / total) * 100);
      setProgress(pct);
      setStepIdx(Math.min(STEPS.length - 1, Math.floor((pct / 100) * STEPS.length)));
      if (pct >= 100) {
        window.clearInterval(tick);
        window.setTimeout(onDone, 250);
      }
    }, 40);
    return () => window.clearInterval(tick);
  }, [onDone]);

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-indigo-400/30" />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 shadow-2xl shadow-indigo-600/40">
          <Spinner className="h-9 w-9 text-white" />
        </span>
      </div>
      <h3 className="mt-8 text-xl font-bold text-slate-900">Reklamınız üretiliyor...</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        Yapay zeka ürününüz için en uygun sahneyi hazırlıyor. Bu işlem birkaç saniye sürer.
      </p>

      <div className="mt-8 w-full max-w-md">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-[width] duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-5 space-y-2.5 text-left">
          {STEPS.map((s, i) => {
            const done = i < stepIdx;
            const active = i === stepIdx;
            return (
              <div
                key={s}
                className={`flex items-center gap-3 text-sm transition-all duration-300 ${
                  done ? 'text-emerald-600' : active ? 'text-indigo-700' : 'text-slate-400'
                }`}
              >
                {done ? (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100">
                    <Check className="h-3 w-3" />
                  </span>
                ) : active ? (
                  <Spinner className="h-5 w-5 text-indigo-500" />
                ) : (
                  <span className="h-5 w-5 rounded-full border-2 border-slate-200" />
                )}
                <span className={active ? 'font-semibold' : 'font-medium'}>{s}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
