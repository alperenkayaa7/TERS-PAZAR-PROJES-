// components/ui/Toast.tsx
'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

/** Public types (dışa açık) */
export type ToastVariant = 'default' | 'success' | 'error' | 'warning';
export type ToastOptions = { variant?: ToastVariant; duration?: number };
export type UseToastReturn = { show: (message: string, opts?: ToastOptions) => void };

/** Internal */
type ToastItem = { id: string; message: string; variant: ToastVariant; duration: number };

const ToastContext = createContext<UseToastReturn | null>(null);

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback<UseToastReturn['show']>((message, opts) => {
    const t: ToastItem = {
      id: uid(),
      message,
      variant: opts?.variant ?? 'default',
      duration: opts?.duration ?? 3500,
    };
    setToasts((p) => [...p, t]);
    window.setTimeout(() => {
      setToasts((p) => p.filter((x) => x.id !== t.id));
    }, t.duration);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <ToastViewport
        toasts={toasts}
        onClose={(id: string) => setToasts((p) => p.filter((x) => x.id !== id))}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('ToastProvider missing');
  return ctx;
}

/** Viewport (EKLENDİ) */
export function ToastViewport({
  toasts,
  onClose,
}: {
  toasts: ToastItem[];
  onClose: (id: string) => void;
}) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.35)]"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3 p-3">
            <span
              className={`mt-1 inline-block h-2 w-2 rounded-full ${
                t.variant === 'success'
                  ? 'bg-emerald-600'
                  : t.variant === 'error'
                  ? 'bg-rose-600'
                  : t.variant === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-slate-900'
              }`}
            />
            <div className="flex-1 text-sm text-slate-800">{t.message}</div>
            <button
              type="button"
              onClick={() => onClose(t.id)}
              aria-label="Kapat"
              className="rounded p-1.5 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
