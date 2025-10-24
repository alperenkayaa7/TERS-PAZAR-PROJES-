"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  collection, onSnapshot, orderBy, query, where, type DocumentData, Timestamp,
} from "firebase/firestore";
import ConversationItem, { type ConvLite } from "@/components/inbox/ConversationItem";

type MemberInfo = {
  uid: string;
  name?: string | null;
  photoURL?: string | null;
};

type ConversationDoc = {
  title?: string | null;
  memberInfos?: MemberInfo[];
  lastText?: string | null;
  updatedAt?: Timestamp | null;
  unread?: Record<string, number>;
};

export default function InboxPage() {
  const [uid, setUid] = useState<string | null>(null);
  const [list, setList] = useState<ConvLite[]>([]);
  const [qtext, setQtext] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null)), []);

  useEffect(() => {
    if (!uid) { setList([]); setLoading(false); return; }
    const qy = query(
      collection(db, "conversations"),
      where("members", "array-contains", uid),
      orderBy("updatedAt", "desc"),
    );
    const unsub = onSnapshot(qy, (snap) => {
      const arr: ConvLite[] = snap.docs.map((d) => {
        const x = d.data() as DocumentData as ConversationDoc;
        const other =
          (x.memberInfos ?? []).find((m: MemberInfo) => m.uid !== uid) ?? null;

        return {
          id: d.id,
          title: x.title ?? null,
          otherName: other?.name ?? null,
          otherPhotoURL: other?.photoURL ?? null,
          lastText: x.lastText ?? null,
          lastAt: x.updatedAt ?? null,
          unread: x.unread?.[uid] ?? 0,
        };
      });
      setList(arr);
      setLoading(false);
    });
    return () => unsub();
  }, [uid]);

  const filtered = useMemo(() => {
    if (!qtext.trim()) return list;
    const t = qtext.toLowerCase();
    return list.filter(
      (c) =>
        (c.otherName || "").toLowerCase().includes(t) ||
        (c.title || "").toLowerCase().includes(t) ||
        (c.lastText || "").toLowerCase().includes(t),
    );
  }, [list, qtext]);

  if (!uid) {
    return (
      <div className="mx-auto mt-10 max-w-4xl rounded-2xl border bg-white p-6">
        Önce giriş yapmalısın.
      </div>
    );
  }

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 md:grid-cols-[380px,1fr]">
      <section className="rounded-2xl border bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Sohbetler</h1>
        </div>

        <input
          value={qtext}
          onChange={(e) => setQtext(e.target.value)}
          placeholder="Ara (isim, son mesaj)…"
          className="mb-3 w-full rounded-xl border bg-white px-3 py-2 text-sm"
        />

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : filtered.length ? (
          <div className="space-y-2">
            {filtered.map((c) => (
              <ConversationItem key={c.id} c={c} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">
            Henüz sohbet yok.
          </div>
        )}
      </section>

      <section className="hidden rounded-2xl border bg-white p-6 md:block">
        <div className="grid h-full place-items-center text-slate-500">
          Soldan bir sohbet seç.
        </div>
      </section>
    </main>
  );
}
