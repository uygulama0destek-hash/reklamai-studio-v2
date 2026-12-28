import { useEffect, useState } from 'react';
import { KeyRound, X, Check, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { getStoredApiKey, saveApiKey } from '@/lib/gemini';

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function ApiSettingsModal({ open, onClose, onSaved }: ApiSettingsModalProps) {
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setKey(getStoredApiKey());
      setSaved(false);
      setShow(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    saveApiKey(key);
    setSaved(true);
    onSaved();
    window.setTimeout(onClose, 700);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="API Ayarları"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-600/25">
              <KeyRound className="h-5 w-5 text-white" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">API Ayarları</h3>
              <p className="text-xs text-slate-500">Gemini API anahtarınızı bağlayın</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6">
          <label
            htmlFor="gemini-key"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Gemini API Anahtarı
          </label>
          <div className="relative">
            <input
              id="gemini-key"
              type={show ? 'text' : 'password'}
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
                setSaved(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
              placeholder="AIza..."
              autoComplete="off"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
              aria-label={show ? 'Anahtarı gizle' : 'Anahtarı göster'}
            >
              {show ? <EyeOff className="h-4.5 w-4.5 h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-500 ring-1 ring-slate-100">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            Anahtarınız yalnızca bu tarayıcıda saklanır, hiçbir sunucuya gönderilmez. Anahtarı
            Google AI Studio üzerinden ücretsiz alabilirsiniz.
          </p>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={handleSave}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all ${
              saved
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/30'
            }`}
          >
            {saved ? (
              <>
                <Check className="h-4 w-4" /> Kaydedildi!
              </>
            ) : (
              'Kaydet'
            )}
          </button>
          {getStoredApiKey() && (
            <button
              onClick={() => {
                saveApiKey('');
                setKey('');
                onSaved();
              }}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              Kaldır
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
