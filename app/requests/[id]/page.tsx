'use client';

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  where,
  type DocumentData,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import UploadImages from "@/components/UploadImages";

/* ---------- Utils ---------- */
const fmtCurrency = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});
const statusTextMap = {
  pending: "Beklemede",
  accepted: "Kabul edildi",
  rejected: "Reddedildi",
  withdrawn: "Geri çekildi",
  edited: "Düzenlendi",
} as const;

/* ---------- Types ---------- */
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

type Offer = {
  id: string;
  requestId: string;
  sellerId: string;
  price: number;
  etaDays: number;
  status: "pending" | "accepted" | "rejected" | "withdrawn" | "edited";
  createdAt?: Timestamp;
  sellerVerified?: boolean;
  sellerDisplayName?: string | null;
};

/* ---------- Action Buttons ---------- */
function AcceptButton({
  offerId,
  onAccepted,
}: {
  offerId: string;
  onAccepted?: () => void;
}) {
  const { show } = useToast();
  const [loading, setLoading] = useState(false);

  const onAccept = async () => {
    setLoading(true);
    try {
      const { getFunctions, httpsCallable } = await import("firebase/functions");
      const { app } = await import("@/lib/firebase");
      const fn = httpsCallable<{ offerId: string }, { ok: boolean }>(
        getFunctions(app),
        "acceptOffer"
      );
      const res = await fn({ offerId });
      if (res?.data?.ok) {
        show("Teklif kabul edildi. Sohbete gidiliyor…");
        onAccepted?.();
      } else {
        show("İşlem tamamlanamadı.");
      }
    } catch (e) {
      show(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button disabled={loading} onClick={onAccept} variant="primary">
      {loading ? "İşleniyor…" : "Kabul Et"}
    </Button>
  );
}

function RejectButton({ offerId }: { offerId: string }) {
  const { show } = useToast();
  const [loading, setLoading] = useState(false);

  const onReject = async () => {
    setLoading(true);
    try {
      const { getFunctions, httpsCallable } = await import("firebase/functions");
      const { app } = await import("@/lib/firebase");
      const fn = httpsCallable<{ offerId: string }, { ok: boolean }>(
        getFunctions(app),
        "rejectOffer"
      );
      const res = await fn({ offerId });
      if (res?.data?.ok) show("Teklif reddedildi.");
      else show("İşlem tamamlanamadı.");
    } catch (e) {
      show(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button disabled={loading} onClick={onReject} variant="danger">
      {loading ? "İşleniyor…" : "Reddet"}
    </Button>
  );
}

function WithdrawButton({ offerId }: { offerId: string }) {
  const { show } = useToast();
  const [loading, setLoading] = useState(false);

  const onWithdraw = async () => {
    setLoading(true);
    try {
      const { getFunctions, httpsCallable } = await import("firebase/functions");
      const { app } = await import("@/lib/firebase");
      const fn = httpsCallable<{ offerId: string }, { ok: boolean }>(
        getFunctions(app),
        "withdrawOffer"
      );
      const res = await fn({ offerId });
      if (res?.data?.ok) show("Teklif geri çekildi.");
      else show("İşlem tamamlanamadı.");
    } catch (e) {
      show(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return <Button disabled={loading} onClick={onWithdraw}> {loading ? "İşleniyor…" : "Geri Çek"} </Button>;
}

/* ---------- Page ---------- */
export default function RequestDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { show } = useToast();

  const [uid, setUid] = useState<string | null>(null);
  const [req, setReq] = useState<BuyerRequest | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Teklif formu
  const [price, setPrice] = useState("");
  const [eta, setEta] = useState("");
  const [sending, setSending] = useState(false);

  // Filtre
  const [onlyVerified, setOnlyVerified] = useState(false);

  // Düzenleme paneli
  const [editOpen, setEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [fTitle, setFTitle] = useState("");
  const [fDesc, setFDesc] = useState("");
  const [fCity, setFCity] = useState("");
  const [fBudget, setFBudget] = useState("");
  const [fImages, setFImages] = useState<string[]>([]);

  /* Auth */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null));
    return () => unsub();
  }, []);

  /* İlan verisi */
  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(doc(db, "buyerRequests", id));
        if (!snap.exists()) {
          setReq(null);
          setLoading(false);
          return;
        }
        const d = snap.data() as DocumentData;
        const value: BuyerRequest = {
          id: snap.id,
          title: String(d.title ?? ""),
          description: typeof d.description === "string" ? d.description : undefined,
          budget: typeof d.budget === "number" ? d.budget : null,
          city: typeof d.city === "string" ? d.city : null,
          status: (d.status ?? "open") as "open" | "closed",
          createdAt: d.createdAt as Timestamp | undefined,
          ownerId: String(d.ownerId),
          images: Array.isArray(d.images) ? (d.images as string[]) : [],
          offersCount: typeof d.offersCount === "number" ? d.offersCount : 0,
        };
        setReq(value);

        // düzenleme formunu doldur
        setFTitle(value.title);
        setFDesc(value.description ?? "");
        setFCity(value.city ?? "");
        setFBudget(typeof value.budget === "number" ? String(value.budget) : "");
        setFImages(value.images ?? []);

        setLoading(false);
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
        setLoading(false);
      }
    })();
  }, [id]);

  /* Teklifler (en ucuz → pahalı) */
  useEffect(() => {
    const qy = query(
      collection(db, "offers"),
      where("requestId", "==", id),
      orderBy("price", "asc")
    );
    const unsub = onSnapshot(
      qy,
      (snap) => {
        const list: Offer[] = snap.docs.map((d) => {
          const data = d.data() as DocumentData;
          return {
            id: d.id,
            requestId: String(data.requestId),
            sellerId: String(data.sellerId),
            price: Number(data.price),
            etaDays: Number(data.etaDays),
            status: (data.status ?? "pending") as Offer["status"],
            createdAt: data.createdAt as Timestamp | undefined,
            sellerVerified: Boolean(data.sellerVerified),
            sellerDisplayName:
              typeof data.sellerDisplayName === "string" ? data.sellerDisplayName : null,
          };
        });
        setOffers(list);
      },
      (e) => setErr(e.message || String(e))
    );
    return () => unsub();
  }, [id]);

  const isOwner = useMemo(() => !!uid && req?.ownerId === uid, [uid, req?.ownerId]);
  const filteredOffers = useMemo(
    () => (onlyVerified ? offers.filter((o) => o.sellerVerified) : offers),
    [offers, onlyVerified]
  );

  /* Teklif ver (upsert) */
  const submitOffer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!uid) return show("Önce giriş yap.");
    if (isOwner) return show("Kendi ilanına teklif veremezsin.");
    if (req?.status !== "open") return show("Bu ilan kapalı.");
    if (!price.trim() || !eta.trim()) return show("Fiyat ve teslim gününü gir.");

    try {
      setSending(true);
      const { getFunctions, httpsCallable } = await import("firebase/functions");
      const { app } = await import("@/lib/firebase");
      const fn = httpsCallable<
        { requestId: string; price: number; etaDays: number },
        { ok: true; offerId: string }
      >(getFunctions(app), "createOffer");
      const res = await fn({ requestId: id, price: Number(price), etaDays: Number(eta) });
      if (res?.data?.ok) {
        setPrice("");
        setEta("");
        show("Teklif gönderildi.");
      } else {
        show("İşlem tamamlanamadı.");
      }
    } catch (e) {
      show(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };

  /* İlanı aç/kapat */
  const toggleStatus = async () => {
    if (!req || !isOwner) return;
    const newStatus: "open" | "closed" = req.status === "open" ? "closed" : "open";
    await updateDoc(doc(db, "buyerRequests", req.id), { status: newStatus });
    setReq({ ...req, status: newStatus });
  };

  /* Düzenlemeyi kaydet */
  const saveEdits = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!req || !isOwner) return;
    if (fTitle.trim().length < 3) {
      show("Başlık en az 3 karakter olmalı.");
      return;
    }
    setSavingEdit(true);
    try {
      const budgetNumber = fBudget.trim() === "" ? null : Math.max(0, Number(fBudget));
      await updateDoc(doc(db, "buyerRequests", req.id), {
        title: fTitle.trim(),
        description: fDesc.trim() || null,
        city: fCity.trim() || null,
        budget: budgetNumber,
        images: fImages.slice(0, 8),
      });

      setReq({
        ...req,
        title: fTitle.trim(),
        description: fDesc.trim() || undefined,
        city: fCity.trim() || null,
        budget: budgetNumber,
        images: fImages.slice(0, 8),
      });

      show("İlan güncellendi.");
      setEditOpen(false);
    } catch (e) {
      show(e instanceof Error ? e.message : String(e));
    } finally {
      setSavingEdit(false);
    }
  };

  /* Formu sıfırla */
  const resetEdits = () => {
    if (!req) return;
    setFTitle(req.title);
    setFDesc(req.description ?? "");
    setFCity(req.city ?? "");
    setFBudget(typeof req.budget === "number" ? String(req.budget) : "");
    setFImages(req.images ?? []);
  };

  /* ---------- Render ---------- */
  if (loading) return <div className="p-4">Yükleniyor…</div>;
  if (err) return <div className="p-4 text-red-400">Hata: {err}</div>;
  if (!req) return <div className="p-4">İlan bulunamadı.</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/requests" className="text-sm underline underline-offset-4">
          ← İlanlara dön
        </Link>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Button onClick={() => setEditOpen((v) => !v)}>
              {editOpen ? "Düzenlemeyi Gizle" : "İlanı Düzenle"}
            </Button>
            <Button onClick={toggleStatus}>{req.status === "open" ? "Kapat" : "Aç"}</Button>
          </div>
        )}
      </div>

      {/* Üst başlık */}
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-semibold">{req.title}</h1>
        <Badge color={req.status === "open" ? "green" : "yellow"}>
          {req.status === "open" ? "Açık" : "Kapalı"}
        </Badge>
      </div>

      {/* 2 Kolon yerleşim */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Sol: açıklama & teklif formu & teklifler */}
        <div className="md:col-span-2 space-y-4">
          {/* Açıklama ve görseller */}
          <div className="rounded border p-4">
            {req.description ? (
              <p className="text-sm leading-6 text-gray-200">{req.description}</p>
            ) : (
              <p className="text-sm text-gray-500">Açıklama eklenmemiş.</p>
            )}

            {isOwner && editOpen && (
              <div className="mt-4 rounded border p-4">
                <div className="mb-2 font-medium">İlanı Düzenle</div>
                <form onSubmit={saveEdits} className="space-y-3">
                  <div>
                    <label className="mb-1 block text-sm">Başlık *</label>
                    <input
                      className="w-full rounded border border-white/20 bg-transparent p-2 placeholder:text-gray-500"
                      value={fTitle}
                      onChange={(e) => setFTitle(e.target.value)}
                      required
                      minLength={3}
                      maxLength={120}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm">Açıklama</label>
                    <textarea
                      className="w-full rounded border border-white/20 bg-transparent p-2 placeholder:text-gray-500 min-h-28"
                      value={fDesc}
                      onChange={(e) => setFDesc(e.target.value)}
                      maxLength={2000}
                    />
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm">Şehir</label>
                      <input
                        className="w-full rounded border border-white/20 bg-transparent p-2 placeholder:text-gray-500"
                        value={fCity}
                        onChange={(e) => setFCity(e.target.value)}
                        maxLength={120}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm">Bütçe (₺)</label>
                      <input
                        className="w-full rounded border border-white/20 bg-transparent p-2 placeholder:text-gray-500"
                        type="number"
                        min={0}
                        inputMode="numeric"
                        value={fBudget}
                        onChange={(e) => setFBudget(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm">Görseller</label>
                    <UploadImages ownerUid={uid!} max={8} defaultValue={fImages} onChange={setFImages} />
                  </div>

                  <div className="flex gap-2">
                    <Button disabled={savingEdit} type="submit" variant="primary">
                      {savingEdit ? "Kaydediliyor…" : "Kaydet"}
                    </Button>
                    <Button type="button" onClick={resetEdits}>
                      Sıfırla
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Teklif formu */}
          {!isOwner && req.status === "open" && (
            <form
              onSubmit={submitOffer}
              className="flex flex-wrap items-end gap-3 rounded border p-3"
            >
              <div>
                <label className="mb-1 block text-sm">Fiyat (₺)</label>
                <input
                  className="w-40 rounded border p-2"
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm">Teslim (gün)</label>
                <input
                  className="w-40 rounded border p-2"
                  type="number"
                  min={1}
                  value={eta}
                  onChange={(e) => setEta(e.target.value)}
                  required
                />
              </div>
              <Button disabled={sending} variant="primary" type="submit">
                {sending ? "Gönderiliyor…" : "Teklif Ver"}
              </Button>
            </form>
          )}

          {/* Filtre */}
          <div className="flex items-center gap-2 rounded border p-3">
            <input
              id="onlyV"
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
            />
            <label htmlFor="onlyV" className="text-sm">
              Sadece <b>Telefonu Doğrulanmış</b> satıcılar
            </label>
          </div>

          {/* Teklif listesi */}
          <div className="overflow-hidden rounded border">
            <div className="border-b p-3 font-medium">Teklifler</div>
            <div className="divide-y">
              {filteredOffers.map((offer) => {
                const canOwnerAct =
                  isOwner &&
                  req.status === "open" &&
                  (offer.status === "pending" || offer.status === "edited");
                const canSellerWithdraw =
                  !isOwner &&
                  uid === offer.sellerId &&
                  (offer.status === "pending" || offer.status === "edited");

                return (
                  <div key={offer.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {fmtCurrency.format(offer.price)} • {offer.etaDays} gün
                        </span>
                        {offer.sellerVerified && <Badge color="green">Telefonlu</Badge>}
                      </div>
                      <div className="text-xs text-gray-400 truncate">
                        {offer.sellerDisplayName ?? "Satıcı"} • Durum: {statusTextMap[offer.status]}
                      </div>
                    </div>

                    <div className="shrink-0 flex gap-2">
                      {canOwnerAct && (
                        <>
                          <AcceptButton
                            offerId={offer.id}
                            onAccepted={() => router.replace("/inbox")}
                          />
                          <RejectButton offerId={offer.id} />
                        </>
                      )}
                      {canSellerWithdraw && <WithdrawButton offerId={offer.id} />}
                    </div>
                  </div>
                );
              })}

              {!filteredOffers.length && (
                <div className="p-3 text-gray-400">Henüz teklif yok.</div>
              )}
            </div>
          </div>
        </div>

        {/* Sağ: ilan bilgileri kartı */}
        <aside className="space-y-4">
          <div className="rounded border p-4">
            <div className="mb-2 text-sm font-medium">İlan Bilgileri</div>
            <ul className="space-y-1 text-sm">
              <li>
                <span className="text-gray-400">Durum: </span>
                <span className="font-medium">{req.status === "open" ? "Açık" : "Kapalı"}</span>
              </li>
              {typeof req.budget === "number" && (
                <li>
                  <span className="text-gray-400">Bütçe: </span>
                  <span className="font-medium">{fmtCurrency.format(req.budget)}</span>
                </li>
              )}
              {req.city && (
                <li>
                  <span className="text-gray-400">Şehir: </span>
                  <span className="font-medium">{req.city}</span>
                </li>
              )}
              <li>
                <span className="text-gray-400">Teklif: </span>
                <span className="font-medium">{req.offersCount ?? 0}</span>
              </li>
              {req.createdAt && (
                <li className="text-gray-400">
                  {req.createdAt.toDate().toLocaleString("tr-TR")}
                </li>
              )}
            </ul>

            {isOwner && (
              <div className="mt-3 text-xs text-emerald-400">Bu ilan size ait.</div>
            )}
            {req.status === "closed" && (
              <div className="mt-3 rounded border border-yellow-600/50 bg-yellow-600/10 px-3 py-2 text-sm">
                Bu ilan <b>kapalı</b>. Teklif verilemez.
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
