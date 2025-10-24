'use client';

import { useState } from 'react';
import Link from 'next/link';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function ResetPasswordPage() {
  const { show } = useToast();
  const [email, setEmail] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);

  const onSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) {
      show('E-posta girin.');
      return;
    }
    setSending(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      show('Sıfırlama bağlantısı e-postanıza gönderildi.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      show(msg);
    } finally {
      setSending(false);
    }
  };

  const input =
    'w-full rounded border border-white/20 bg-transparent p-2 placeholder:text-gray-500';

  return (
    <div className="mx-auto mt-10 max-w-sm space-y-4 rounded border p-4">
      <h1 className="text-lg font-semibold">Şifre Sıfırlama</h1>
      <form onSubmit={onSend} className="space-y-3">
        <input
          className={input}
          type="email"
          autoComplete="email"
          placeholder="E-posta"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button disabled={sending} type="submit" variant="primary">
          {sending ? 'Gönderiliyor…' : 'Bağlantı gönder'}
        </Button>
      </form>
      <Link href="/auth/login" className="text-sm underline underline-offset-4">
        Girişe dön
      </Link>
    </div>
  );
}
