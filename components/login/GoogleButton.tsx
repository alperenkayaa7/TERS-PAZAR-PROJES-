// components/login/GoogleButton.tsx
"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";

type Props = {
  onSuccess?: () => void;
  className?: string;
};

export default function GoogleButton({ onSuccess, className }: Props) {
  const { show } = useToast();
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onSuccess?.();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      show(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={signIn}
      disabled={loading}
      className={`flex w-full items-center justify-center gap-2 rounded-md border border-black/10 bg-white px-3 py-2.5 text-[15px] font-medium text-slate-800 shadow-sm transition hover:bg-white/90 active:translate-y-[1px] ${className ?? ""}`}
      aria-label="Google ile giriş yap"
    >
      <GoogleMark />
      {loading ? "Bağlanılıyor…" : "Google ile giriş yap"}
    </button>
  );
}

function GoogleMark() {
  // Orijinal Google “G” renkleri
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.72 1.22 9.22 3.61l6.9-6.9C36.87 2.27 30.86 0 24 0 14.62 0 6.52 5.38 2.56 13.22l8.55 6.64C13 14.53 18.04 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24c0-1.57-.14-3.08-.4-4.54H24v9.1h12.7c-.55 2.96-2.2 5.46-4.7 7.15l7.2 5.6C43.9 37.2 46.5 31.1 46.5 24z"
      />
      <path
        fill="#FBBC05"
        d="M11.1 26.86A14.47 14.47 0 0 1 10.5 24c0-.99.09-1.95.26-2.86l-8.2-6.7A24 24 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l8.54-6.64z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.92-2.14 15.9-5.83l-7.2-5.6c-2 1.35-4.6 2.18-8.7 2.18-5.96 0-11-5.03-12.89-11.36l-8.55 6.64C6.52 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
