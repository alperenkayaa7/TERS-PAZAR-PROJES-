// app/navbar-auth.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export function AuthBar() {
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null));
    return () => unsub();
  }, []);

  // Sağ taraftaki bağlantılar
  if (!uid) {
    return (
      <nav className="flex items-center gap-5">
        <Link href="/auth/login" className="hover:underline">
          Giriş
        </Link>
        <Link href="/auth/signup" className="hover:underline">
          Kayıt
        </Link>
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-5">
      <Link href="/requests/mine" className="hover:underline">
        İlanlarım
      </Link>
      <Link href="/offers" className="hover:underline">
        Tekliflerim
      </Link>
      <Link href="/inbox" className="hover:underline">
        Sohbet
      </Link>
      <Link href="/profile" className="hover:underline">
        Profil
      </Link>
      <button
        className="text-rose-300 hover:underline"
        onClick={async () => {
          await signOut(auth);
        }}
        type="button"
      >
        Çıkış
      </button>
    </nav>
  );
}
