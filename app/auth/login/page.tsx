// app/auth/login/page.tsx
'use client';

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { ensureUserDoc } from "@/lib/user";

export default function LoginPage() {
  const r = useRouter();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onLoginEmail() {
    setMsg(null);
    if (!email || !pass) return setMsg("E-posta ve şifre gir.");
    try {
      setBusy(true);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      await ensureUserDoc(
        cred.user.uid,
        cred.user.email,
        cred.user.displayName ?? null,
        cred.user.photoURL ?? null
      );
      r.replace("/requests");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onLoginGoogle() {
    setMsg(null);
    try {
      setBusy(true);
      const prov = new GoogleAuthProvider();
      prov.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, prov);
      await ensureUserDoc(
        cred.user.uid,
        cred.user.email,
        cred.user.displayName ?? null,
        cred.user.photoURL ?? null
      );
      r.replace("/requests");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onReset() {
    setMsg(null);
    if (!email.trim()) return setMsg("Şifre sıfırlamak için e-posta yaz.");
    try {
      setBusy(true);
      await sendPasswordResetEmail(auth, email.trim());
      setMsg("Sıfırlama bağlantısı gönderildi. Gelen kutunu kontrol et.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Sol bilgi kutusu */}
        <section className="rounded-2xl border border-black/10 bg-white p-6">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700">
            ⚡ Tek seferde onlarca teklif — Ücretsiz
          </div>
          <h1 className="text-2xl font-semibold leading-snug text-slate-900">
            İhtiyacını yaz, <span className="text-emerald-600">doğrulanmış satıcılardan</span> hızlı teklif topla
          </h1>
          <ul className="mt-4 space-y-1 text-sm text-slate-700">
            <li>• Telefon doğrulamalı satıcı rozeti</li>
            <li>• Fiyata ve teslim süresine göre sıralama</li>
            <li>• Güvenli profil kartları ve mesajlaşma</li>
            <li>• Ücretsiz ilan — ilk görsel kapak olur</li>
          </ul>
          <div className="pt-4">
            <Link
              href="/requests/new"
              className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Ücretsiz başla
            </Link>
          </div>
        </section>

        {/* Sağ giriş kutusu */}
        <section className="rounded-2xl border border-black/10 bg-white p-6">
          <h2 className="mb-4 text-lg font-medium text-slate-900">Giriş yap</h2>

          <div className="space-y-3">
            <input
              className="w-full rounded-lg border border-black/10 bg-white p-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-slate-300"
              placeholder="E-posta"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="email"
            />
            <input
              className="w-full rounded-lg border border-black/10 bg-white p-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-slate-300"
              placeholder="Şifre"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              type="password"
              autoComplete="current-password"
            />

            <div className="flex items-center justify-between">
              <button onClick={onReset} className="text-xs text-emerald-700 hover:underline">
                Şifremi unuttum
              </button>
              <button
                onClick={onLoginEmail}
                disabled={busy}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {busy ? "İşleniyor…" : "Giriş yap"}
              </button>
            </div>

            <div className="relative my-3 h-px w-full bg-slate-200">
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-slate-500">
                veya
              </span>
            </div>

            <button
              onClick={onLoginGoogle}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
            >
              <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden>
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.6 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 3l5.7-5.7C34.6 6.5 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c10 0 18.4-7.3 19.8-16.8.2-1.1.3-2.3.3-3.7 0-1.2-.1-2.4-.3-3.5z"/>
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16.2 18.9 14 24 14c3 0 5.7 1.1 7.8 3l5.7-5.7C34.6 6.5 29.6 4 24 4 16.2 4 9.5 8.5 6.3 14.7z"/>
                <path fill="#4CAF50" d="M24 44c5.1 0 9.7-1.9 13.2-5.1l-6.1-5.1C29.2 36 26.8 37 24 37c-5.2 0-9.6-3.4-11.3-8l-6.5 5C9.5 39.5 16.2 44 24 44z"/>
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3C34.8 32.6 30.8 36 24 36c-5.1 0-9.4-3.1-11.1-7.5l-6.5 5C9.5 39.5 16.2 44 24 44c10 0 18.4-7.3 19.8-16.8.2-1.1.3-2.3.3-3.7 0-1.2-.1-2.4-.3-3.5z"/>
              </svg>
              Google ile giriş yap
            </button>

            <div className="text-xs text-slate-600">
              Hesabın yok mu?{" "}
              <Link href="/auth/signup" className="text-emerald-700 underline underline-offset-4">
                Kayıt ol
              </Link>
            </div>

            {msg && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-xs text-amber-700">
                {msg}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
