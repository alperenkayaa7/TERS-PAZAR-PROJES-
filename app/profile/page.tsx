'use client';

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getProfile, saveProfile, type UserProfile, type UserRole } from "@/lib/user";
import UploadImages from "@/components/UploadImages";
import CityDistrictSelect from "@/components/geo/CityDistrictSelect";
import { useToast } from "@/components/ui/Toast";

function Pill({ color, children }: { color: "green" | "yellow"; children: React.ReactNode }) {
  const styles =
    color === "green"
      ? "border-emerald-600/60 bg-emerald-600/10 text-emerald-700"
      : "border-yellow-600/60 bg-yellow-600/10 text-yellow-700";
  return <span className={`text-xs rounded border px-2 py-0.5 ${styles}`}>{children}</span>;
}

export default function ProfilePage() {
  const router = useRouter();
  const { show } = useToast();

  const [uid, setUid] = useState<string | null>(auth.currentUser?.uid ?? null);
  const [authReady, setAuthReady] = useState<boolean>(!!auth.currentUser); // 🔐 kritik
  const [loading, setLoading] = useState(true);
  const [p, setP] = useState<UserProfile | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [city, setCity] = useState<string | undefined>(undefined);
  const [role, setRole] = useState<UserRole>("buyer");
  const [photoURL, setPhotoURL] = useState<string | null>(null);

  // Auth’u bekle
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUid(u?.uid ?? null);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Sadece auth kesinleştiyse yönlendir
  useEffect(() => {
    if (authReady && !uid) {
      router.replace("/auth/login");
    }
  }, [authReady, uid, router]);

  // Profil yükle
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!uid) {
        setP(null);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const prof = await getProfile(uid);
        if (!alive) return;
        setP(prof);
        setDisplayName(prof?.displayName ?? "");
        setCity(prof?.city ?? undefined);
        setRole((prof?.role ?? "buyer") as UserRole);
        setPhotoURL(prof?.photoURL ?? null);
      } catch (e) {
        show(e instanceof Error ? e.message : String(e), { variant: "error" });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [uid, show]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!uid) return;
    try {
      await saveProfile(uid, {
        displayName: displayName.trim() || null,
        city: city ?? null,
        role,
        photoURL: photoURL ?? null,
      });
      show("Profil güncellendi.", { variant: "success" });
    } catch (e) {
      show(e instanceof Error ? e.message : String(e), { variant: "error" });
    }
  }

  const input =
    "w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300";

  if (!authReady) return <div className="p-4">Yükleniyor…</div>;
  if (!uid) return null;

  const phoneLabel = p?.phoneNumber ?? "-";
  const phoneVerified = Boolean(p?.phoneVerified);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Profil</h1>
        <button
          className="rounded-md border border-black/10 px-3 py-2 text-sm hover:bg-black/5"
          onClick={async () => {
            await signOut(auth);
            router.replace("/auth/login");
            router.refresh();
          }}
        >
          Çıkış
        </button>
      </div>

      {/* Telefon */}
      <section className="mb-4 rounded-2xl border border-black/5 bg-white p-4">
        <div className="mb-2 text-sm text-slate-500">Telefon</div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-medium">{phoneLabel}</span>
            {phoneVerified ? <Pill color="green">Doğrulandı</Pill> : <Pill color="yellow">Doğrulanmamış</Pill>}
          </div>
          {!phoneVerified && (
            <Link href="/auth/phone" className="rounded-md border border-black/10 px-3 py-2 text-sm hover:bg-black/5">
              Telefonu doğrula
            </Link>
          )}
        </div>
      </section>

      {/* Avatar */}
      <section className="mb-4 rounded-2xl border border-black/5 bg-white p-4">
        <div className="mb-2 text-sm text-slate-500">Profil fotoğrafı</div>

        <div className="flex flex-col items-stretch gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-black/10">
              {photoURL ? (
                <Image src={photoURL} alt="avatar" fill className="object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-sm text-slate-400">—</div>
              )}
            </div>
            <div className="text-xs text-slate-500">Kartlarda avatar olarak görünür.</div>
          </div>

          <div className="grow">
            <UploadImages
              ownerUid={uid}
              max={1}
              defaultValue={photoURL ? [photoURL] : []}
              onChange={(urls) => setPhotoURL(urls[0] ?? null)}
            />
            <p className="mt-2 text-xs text-slate-500">
              Profil fotoğrafınızı seçin ve yükleyin. Yalnızca <b>1</b> görsel yüklenebilir.
            </p>
          </div>
        </div>
      </section>

      {/* Form */}
      <form onSubmit={onSave} className="space-y-4 rounded-2xl border border-black/5 bg-white p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">Ad / Görünen ad</label>
            <input
              className={input}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
              placeholder="Adınız"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">Şehir</label>
            <CityDistrictSelect
              city={city}
              district={null}
              onChange={(v) => setCity(v.city)}
              requiredCity={false}
              requiredDistrict={false}
              compact
            />
          </div>
        </div>

        <div className="max-w-sm">
          <label className="mb-1 block text-sm font-medium text-slate-600">Rol</label>
          <select className={input} value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
            <option value="buyer">Alıcı</option>
            <option value="seller">Satıcı</option>
            <option value="both">Her ikisi</option>
          </select>
        </div>

        <div>
          <button className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            Kaydet
          </button>
        </div>
      </form>
    </main>
  );
}
