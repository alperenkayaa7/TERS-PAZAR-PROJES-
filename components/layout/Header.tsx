'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

type LinkItem = { href: string; label: string };

const leftLinks: LinkItem[] = [
  { href: '/requests', label: 'İlanlar' },
  { href: '/requests/new', label: 'Yeni İlan' },
];

const rightLinksAuthed: LinkItem[] = [
  { href: '/requests/mine', label: 'İlanlarım' },
  { href: '/offers', label: 'Tekliflerim' },
  { href: '/inbox', label: 'Sohbet' },
  { href: '/profile', label: 'Profil' },
];

const rightLinksGuest: LinkItem[] = [
  { href: '/auth/login', label: 'Giriş' },
  { href: '/auth/signup', label: 'Kayıt' },
];

function NavLink({ href, label }: LinkItem) {
  const pathname = usePathname();
  const active =
    pathname === href ||
    (href !== '/' && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={[
        'px-2 py-1 text-sm transition',
        active ? 'text-white' : 'text-white/80 hover:text-white',
      ].join(' ')}
    >
      {label}
    </Link>
  );
}

export default function Header() {
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null));
    return () => unsub();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/80 backdrop-blur">
      <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between px-3">
        {/* Sol: Logo + ana linkler */}
        <div className="flex items-center gap-4">
          <Link href="/" className="font-bold tracking-wide">
            <span className="rounded bg-white px-1.5 py-0.5 text-black">Ters</span>
            <span className="ml-1">Pazar</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-1">
            {leftLinks.map((l) => (
              <NavLink key={l.href} {...l} />
            ))}
          </nav>
        </div>

        {/* Sağ: hesap/işlem linkleri */}
        <nav className="flex items-center gap-1">
          {(uid ? rightLinksAuthed : rightLinksGuest).map((l) => (
            <NavLink key={l.href} {...l} />
          ))}
          {uid && (
            <button
              onClick={() => signOut(auth)}
              className="ml-1 rounded border border-white/20 px-2 py-1 text-sm text-white/80 hover:bg-white/5"
            >
              Çıkış
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
