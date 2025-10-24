'use client';

import Link from 'next/link';
import { useState } from 'react';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { ensureUserDoc } from '@/lib/user';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Divider from '@/components/ui/Divider';
import { useToast } from '@/components/ui/Toast';

export default function SignupPage() {
  const { show } = useToast();
  const [email, setEmail] = useState<string>('');
  const [pass, setPass] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const onSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !pass || !name.trim()) {
      show('Ad, e-posta ve şifre gerekli.');
      return;
    }
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      await updateProfile(cred.user, { displayName: name.trim() });
      await ensureUserDoc(cred.user.uid, cred.user.email, name.trim(), cred.user.photoURL);
      show('Kayıt başarılı.');
    } catch (err) {
      show(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
      <div className="hidden rounded border p-6 md:block">
        <h2 className="text-xl font-semibold">Hemen katıl</h2>
        <p className="mt-2 text-sm text-gray-400">
          Talebini paylaş, satıcılardan teklif al. İlk görselin kapak olarak listelerde görünür.
        </p>
      </div>

      <div className="rounded border p-6">
        <h1 className="text-lg font-semibold">Kayıt ol</h1>
        <form onSubmit={onSignup} className="mt-4 space-y-3">
          <Input placeholder="Ad Soyad" value={name} onChange={(e) => setName(e.target.value)} />
          <Input type="email" placeholder="E-posta" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input type="password" placeholder="Şifre" value={pass} onChange={(e) => setPass(e.target.value)} />
          <Button disabled={loading} type="submit" variant="primary">
            {loading ? 'Kaydediliyor…' : 'Kayıt ol'}
          </Button>
        </form>

        <Divider />

        <div className="text-sm text-gray-400">
          Zaten hesabın var mı?{' '}
          <Link href="/auth/login" className="underline underline-offset-4">
            Giriş yap
          </Link>
        </div>
      </div>
    </div>
  );
}
