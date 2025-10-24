// components/ui/TopNav.tsx
'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getProfile } from "@/lib/user";
import { useRouter } from "next/navigation";

export default function TopNav() {
  const router = useRouter();
  const [uid, setUid] = useState<string | null>(auth.currentUser?.uid ?? null);
  const [name, setName] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUid(u?.uid ?? null);
      if (u) {
        try {
          const p = await getProfile(u.uid);
          const fallback = u.displayName || u.email?.split("@")[0] || null;
          setName(p?.displayName || fallback);
        } catch {
          const fallback = u?.displayName || u?.email?.split("@")[0] || null;
          setName(fallback);
        }
      } else {
        setName(null);
      }
      setReady(true);
    });
    return () => unsub();
  }, []);

  const link =
    "rounded-md px-3 py-1.5 text-[15px] font-medium text-slate-200/90 hover:bg-white/10 transition";

  const logout = async () => {
    await signOut(auth);
    router.replace("/auth/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#121824] text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-3 sm:px-4">
        <nav className="flex items-center gap-1">
          <Link href="/" className="rounded-full bg:white/10 px-3 py-1 text-sm font-semibold">Ters</Link>
          <span className="ml-2 mr-3 text-lg font-semibold opacity-90">Pazar</span>
          <Link href="/requests" className={link}>İlanlar</Link>
          <Link href="/requests/new" className={link}>Yeni ilan</Link>
          <Link href="/offers" className={link}>Tekliflerim</Link>
          <Link href="/inbox" className={link}>Sohbet</Link>
          <Link href="/profile" className={link}>Profil</Link>
          {uid && <Link href="/requests/mine" className={link}>İlanlarım</Link>}
        </nav>

        <div className="flex items-center gap-2">
          {ready && uid ? (
            <span className="hidden sm:block text-slate-200/90">
              Merhaba, <span className="font-semibold">{name}</span>
            </span>
          ) : null}

          <Link
            href="/requests/new"
            className="rounded-md bg-[#4c7dff] px-3 py-1.5 text-[15px] font-semibold text-white hover:opacity-95"
          >
            Ücretsiz İlan Ver
          </Link>

          {uid ? (
            <button
              onClick={logout}
              className="rounded-md bg-white/10 px-3 py-1.5 text-[15px]"
              type="button"
            >
              Çıkış
            </button>
          ) : (
            <>
              <Link href="/auth/login" className="rounded-md px-3 py-1.5 text-[15px] hover:bg-white/10">
                Giriş
              </Link>
              <Link href="/auth/signup" className="rounded-md bg-white/10 px-3 py-1.5 text-[15px]">
                Kayıt
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
