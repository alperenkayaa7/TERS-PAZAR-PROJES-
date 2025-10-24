'use client';

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  collection, doc, getDoc, onSnapshot, orderBy, query, where,
  type DocumentData, Timestamp
} from "firebase/firestore";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";

type OfferStatus = "pending" | "accepted" | "rejected";
type Offer = {
  id: string;
  requestId: string;
  sellerId: string;
  price: number;
  etaDays: number;
  status: OfferStatus;
  createdAt?: Timestamp;
  sellerVerified?: boolean;
};

const fmtTRY = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

function WithdrawButton({ offerId }: { offerId: string }) {
  const { show } = useToast();
  const [loading, setLoading] = useState(false);

  const onWithdraw = async () => {
    setLoading(true);
    try {
      const { getFunctions, httpsCallable } = await import("firebase/functions");
      const { app } = await import("@/lib/firebase");
      const fn = httpsCallable<{ offerId: string }, { ok: boolean }>(getFunctions(app), "withdrawOffer");
      const res = await fn({ offerId });
      if (res?.data?.ok) {
        show("Teklif geri çekildi.");
      } else {
        show("İşlem tamamlanamadı.");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      show(msg);
    } finally {
      setLoading(false);
    }
  };

  return <Button disabled={loading} onClick={onWithdraw}>{loading ? "İşleniyor…" : "Geri Çek"}</Button>;
}

export default function MyOffersPage() {
  const [uid, setUid] = useState<string | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<OfferStatus | "all">("all");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

  const [titles, setTitles] = useState<Record<string, string>>({});

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!uid) { setOffers([]); setLoading(false); return; }
    const qy = query(
      collection(db, "offers"),
      where("sellerId", "==", uid),
      orderBy("createdAt", sortDir)
    );
    const unsub = onSnapshot(qy, (snap) => {
      const list: Offer[] = snap.docs.map(d => {
        const x = d.data() as DocumentData;
        return {
          id: d.id,
          requestId: String(x.requestId),
          sellerId: String(x.sellerId),
          price: Number(x.price),
          etaDays: Number(x.etaDays),
          status: (x.status ?? "pending") as OfferStatus,
          createdAt: x.createdAt as Timestamp | undefined,
          sellerVerified: Boolean(x.sellerVerified),
        };
      });
      setOffers(list);
      setLoading(false);
    }, (e) => { setErr(e.message || String(e)); setLoading(false); });
    return () => unsub();
  }, [uid, sortDir]);

  useEffect(() => {
    (async () => {
      const missing = Array.from(new Set(offers.map(o => o.requestId)))
        .filter(id => !titles[id]);
      if (!missing.length) return;
      const entries: [string, string][] = [];
      for (const id of missing) {
        try {
          const snap = await getDoc(doc(db, "buyerRequests", id));
          const title = (snap.data()?.title as string | undefined) ?? id;
          entries.push([id, title]);
        } catch {
          entries.push([id, id]);
        }
      }
      if (entries.length) setTitles(prev => ({ ...prev, ...Object.fromEntries(entries) }));
    })();
  }, [offers, titles]);

  const filtered = useMemo(
    () => (statusFilter === "all" ? offers : offers.filter(o => o.status === statusFilter)),
    [offers, statusFilter]
  );

  if (!uid) {
    return (
      <div className="mx-auto mt-8 max-w-3xl space-y-3 rounded border p-4">
        <div className="text-sm text-gray-500">Önce giriş yapmalısın.</div>
        <Link href="/auth/login" className="underline">Giriş</Link>
      </div>
    );
  }
  if (loading) return <div className="p-4">Yükleniyor…</div>;
  if (err) return <div className="p-4 text-red-500">Hata: {err}</div>;

  return (
    <main className="mx-auto mt-6 max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Tekliflerim</h1>
        <Link className="underline text-sm" href="/requests">İlanlara git</Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/5 bg-white p-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">Durum:</span>
          <select
            className="rounded border bg-white px-2 py-1 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OfferStatus | "all")}
          >
            <option value="all">Hepsi</option>
            <option value="pending">Beklemede</option>
            <option value="accepted">Kabul</option>
            <option value="rejected">Reddedildi</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">Sırala:</span>
          <select
            className="rounded border bg-white px-2 py-1 text-sm"
            value={sortDir}
            onChange={(e) => setSortDir(e.target.value as "asc" | "desc")}
          >
            <option value="desc">Yeni → Eski</option>
            <option value="asc">Eski → Yeni</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
        <div className="border-b p-3 font-medium">Toplam {filtered.length} teklif</div>
        <div className="divide-y">
          {filtered.map(o => <OfferRow key={o.id} offer={o} title={titles[o.requestId]} />)}
          {!filtered.length && <div className="p-4 text-gray-500">Henüz teklif yok.</div>}
        </div>
      </div>
    </main>
  );
}

function OfferRow({ offer, title }: { offer: Offer; title?: string }) {
  const created = offer.createdAt?.toDate().toLocaleString("tr-TR");
  const statusBadge =
    offer.status === "pending" ? <Badge color="yellow">Beklemede</Badge> :
    offer.status === "accepted" ? <Badge color="green">Kabul</Badge> :
    <Badge color="gray">Reddedildi</Badge>;

  return (
    <div className="flex flex-wrap items-center gap-3 p-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">{fmtTRY.format(offer.price)} • {offer.etaDays} gün</span>
          {statusBadge}
          {offer.sellerVerified && <Badge color="green">Telefonlu</Badge>}
        </div>
        <div className="mt-1 text-xs text-gray-500">
          İlan:{" "}
          <Link className="underline" href={`/requests/${offer.requestId}`}>
            {title ?? "İlan"}
          </Link>
          {created && <span> • {created}</span>}
        </div>
      </div>
      {offer.status === "pending" && <WithdrawButton offerId={offer.id} />}
    </div>
  );
}
