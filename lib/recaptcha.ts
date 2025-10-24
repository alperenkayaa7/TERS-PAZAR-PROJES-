'use client';
import { RecaptchaVerifier, type Auth } from 'firebase/auth';

let _verifier: RecaptchaVerifier | null = null;
let _rendered = false;

export function getOrCreateRecaptchaVerifier(auth: Auth) {
  if (typeof window === 'undefined') return null; // SSR guard
  if (_verifier) return _verifier;

  _verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
    size: 'invisible',
  });

  return _verifier;
}

export async function ensureRecaptchaRendered(auth: Auth) {
  const v = getOrCreateRecaptchaVerifier(auth);
  if (!v) throw new Error('Recaptcha not available on server');
  if (!_rendered) {
    await v.render();
    _rendered = true;
  }
  return v;
}

// Strict Mode’da temizlik genelde sorun çıkarıyor; sadece ihtiyaç olursa kullan
export function clearRecaptcha() {
  try {
    _verifier?.clear();
  } catch { /* no-op */ }
  _verifier = null;
  _rendered = false;
}
