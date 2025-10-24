// app/requests/mine/page.tsx
'use client';

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  type DocumentData,
  Timestamp,
} from "firebase/firestore";
import Badge from "@/components/ui/Badge";

type BuyerRequest = {
  id: string;
  title: string;
  description?: string;
  budget?: number | null;
  city?: string | null;
  status: "open" | "closed";
  createdAt?: Timestamp;
  ownerId: string;
  images?: string[];
  offersCount?: number;
};

export default function MyRequestsPage() {
  const router = useRouter();
  const [uid, setUid] = useState<string | null>(null);
  const [items, setItems] = useState<BuyerRequest[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) {
        setUid(null);
        setItems([]);
        setLoading(false);
        router.replace("/auth/login");
        router.refresh();
        return;
      }
      setUid(u.uid);
    });
    return () => unsub();
  }, [router]);

  // query (uid gelince başlat)
  const q = useMemo(() => {
    if (!uid) return null;
    return query(
      collection(db, "buyerRequests"),
      where("ownerId", "==", uid),
      orderBy("createdAt", "desc")
    );
  }, [uid]);

  useEffect(() => {
    if (!q) return;
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: BuyerRequest[] = snap.docs.map((d) => {
          const data = d.data() as DocumentData;
          return {
            id: d.id,
            title: String(data.title ?? ""),
            description: typeof data.description === "string" ? data.description : undefined,
            budget: typeof data.budget === "number" ? data.budget : null,
            city: typeof data.city === "string" ? data.city : null,
            status: (data.status ?? "open") as "open" | "closed",
            createdAt: data.createdAt as Timestamp | undefined,
            ownerId: String(data.ownerId),
            images: Array.isArray(data.images) ? (data.images as string[]) : [],
            offersCount: typeof data.offersCount === "number" ? data.offersCount : 0,
          };
        });
        setItems(list);
        setLoading(false);
      },
      (e) => {
        setErr(e.message || String(e));
        setLoading(false);
      }
    );
    return () => unsub();
  }, [q]);

  if (loading) return <div className="p-4">Yükleniyor…</div>;
  if (err) return <div className="p-4 text-red-400">Hata: {err}</div>;
  if (!uid) return null; // login'e yönlendirildi

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">İlanlarım</h1>
        <Link className="border px-3 py-2 rounded" href="/requests/new">
          Yeni İlan
        </Link>
      </div>

      {!items.length && (
        <div className="text-gray-400">
          Henüz ilan yok.{" "}
          <Link className="underline" href="/requests/new">
            İlk ilanı oluştur
          </Link>
          .
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => {
          const cover = r.images?.[0] ?? null;
          return (
            <Link
              key={r.id}
              href={`/requests/${r.id}`}
              className="block rounded border hover:bg-white/5 hover:scale-[1.01] transition overflow-hidden"
            >
              {/* Kapak */}
              <div className="relative h-40 w-full border-b grid place-items-center bg-black/10">
                {cover ? (
                  <Image
                    src={cover}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 100vw, 33vw"
                    priority={false}
                  />
                ) : (
                  <span className="text-xs text-gray-500">Görsel yok</span>
                )}
              </div>

              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium line-clamp-1">{r.title}</div>
                  <Badge color={r.status === "open" ? "green" : "yellow"}>
                    {r.status === "open" ? "Açık" : "Kapalı"}
                  </Badge>
                </div>

                {r.city && <div className="text-sm text-gray-400">{r.city}</div>}

                <div className="flex gap-4 text-xs text-gray-400">
                  {typeof r.budget === "number" && (
                    <span>Bütçe: ₺{r.budget.toLocaleString("tr-TR")}</span>
                  )}
                  <span>Teklif: {r.offersCount ?? 0}</span>
                  {r.createdAt && (
                    <span>{r.createdAt.toDate().toLocaleDateString("tr-TR")}</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
