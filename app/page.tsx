// app/page.tsx
'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";

/**
 * Kök rota (/):
 * - Giriş yapmışsa -> /requests
 * - Değilse        -> /auth/login
 */
export default function RootRedirect() {
  const router = useRouter();

  useEffect(() => {
    const off = onAuthStateChanged(auth, (u: User | null) => {
      router.replace(u ? "/requests" : "/auth/login");
    });
    return () => off();
  }, [router]);

  return null; // sadece yönlendiriyoruz
}
