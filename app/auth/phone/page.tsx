'use client';

import { useEffect,  useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import {
  linkWithPhoneNumber,
  type ConfirmationResult,
  onAuthStateChanged,
} from 'firebase/auth';
import { useToast } from '@/components/ui/Toast';
import { getProfile, saveProfile } from '@/lib/user';
import { ensureRecaptchaRendered } from '@/lib/recaptcha'; // 👈 EKLE

export default function PhoneVerifyPage() {
  const { show } = useToast();

  const [uid, setUid] = useState<string | null>(null);
  const [phone, setPhone] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [step, setStep] = useState<'enter' | 'code' | 'done'>('enter');
  const [sending, setSending] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmationResult | null>(null);

  // SİL: captchaMode, recaptcha ref ve mountRecaptcha effect'i
  // const [captchaMode, setCaptchaMode] = useState<'invisible' | 'visible' | 'none'>('none');
  // const recaptcha = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUid(u?.uid ?? null);
      if (u) {
        const p = await getProfile(u.uid);
        if (p?.phoneVerified) setStep('done');
        else if (p?.phoneNumber) setPhone(p.phoneNumber);
      }
    });
    return () => unsub();
  }, []);

  // ✅ reCAPTCHA’yı güvenli şekilde bir kez render et
  useEffect(() => {
    ensureRecaptchaRendered(auth).catch((e) => {
      console.error('[recaptcha] render error', e);
      show('Güvenlik doğrulaması başlatılamadı. Reklam engelleyiciyi kapatıp deneyin.');
    });
    // DİKKAT: cleanup yok! Strict Mode’da temizlersek yeniden null’a düşüyor
  }, [show]);

  const requestCode = async () => {
    if (!auth.currentUser) return show('Önce giriş yap.');
    if (!phone.trim()) return show('Telefon numarası gir (+90… formatında).');

    try {
      setSending(true);
      // ✅ Garanti: butona basılınca da hazırla
      const verifier = await ensureRecaptchaRendered(auth);
      const confirmation = await linkWithPhoneNumber(auth.currentUser, phone, verifier);
      setConfirm(confirmation);
      setStep('code');
      show('SMS kodu gönderildi.');
    } catch (e) {
      show(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };

  const verifyCode = async () => {
    if (!confirm) return;
    if (!code.trim()) return show('Kod gir.');
    try {
      setSending(true);
      await confirm.confirm(code);
      if (uid) {
        await saveProfile(uid, { phoneNumber: phone, phoneVerified: true });
      }
      setStep('done');
      setCode('');
      show('Telefon doğrulandı.');
    } catch (e) {
      show(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };

  if (!uid) {
    return (
      <div className="mx-auto mt-10 max-w-md space-y-3 rounded border p-4">
        <div className="text-sm text-gray-400">Önce giriş yap.</div>
        <Link className="underline" href="/auth/login">Giriş</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-10 max-w-md space-y-4 rounded border p-4">
      <h1 className="text-lg font-semibold">Telefon Doğrulama</h1>

      {step === 'enter' && (
        <div className="space-y-3">
          <label className="block text-sm">Telefon (Örn: +90XXXXXXXXXX)</label>
          <input
            className="w-full rounded border border-white/20 bg-transparent p-2"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+90..."
            inputMode="tel"
          />
          <button className="rounded border px-3 py-2" onClick={requestCode} disabled={sending}>
            {sending ? 'Gönderiliyor…' : 'Kod Gönder'}
          </button>
        </div>
      )}

      {step === 'code' && (
        <div className="space-y-3">
          <div className="text-sm text-gray-400">SMS ile gelen 6 haneli kod</div>
          <input
            className="w-full rounded border border-white/20 bg-transparent p-2"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={6}
            inputMode="numeric"
          />
          <div className="flex gap-2">
            <button className="rounded border px-3 py-2" onClick={verifyCode} disabled={sending}>
              {sending ? 'Doğrulanıyor…' : 'Doğrula'}
            </button>
            <button className="rounded border px-3 py-2" onClick={() => setStep('enter')}>
              Geri
            </button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="space-y-2">
          <div className="rounded border border-emerald-600/50 bg-emerald-600/10 p-3 text-emerald-300">
            Telefonunuz doğrulandı.
          </div>
          <Link href="/profile" className="underline">Profili aç</Link>
        </div>
      )}

      {/* reCAPTCHA burada ve sayfada yalnıZCA 1 adet olmalı */}
      <div id="recaptcha-container" />
    </div>
  );
}
