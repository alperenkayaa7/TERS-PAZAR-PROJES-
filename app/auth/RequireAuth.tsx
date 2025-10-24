'use client';
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    const off = onAuthStateChanged(auth, (u) => {
      if (u) setOk(true);
      else { setOk(false); router.replace("/auth/login"); }
    });
    return () => off();
}, [router]); // ⬅️ router eklendi

  if (ok === null) return <div className="p-8 text-sm text-slate-500">Yükleniyor…</div>;
  if (!ok) return null;
  return <>{children}</>;
}
