"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc,
  getDoc, type DocumentData, Timestamp,
} from "firebase/firestore";

type MemberInfo = {
  uid: string;
  name?: string | null;
  photoURL?: string | null;
};

type ConversationDoc = {
  title?: string | null;
  memberInfos?: MemberInfo[];
  unread?: Record<string, number>;
};

type Msg = {
  id: string;
  text: string;
  senderId: string;
  createdAt?: Timestamp;
};

type MessageDoc = {
  text?: string;
  senderId?: string;
  createdAt?: Timestamp;
};

export default function ChatDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [uid, setUid] = useState<string | null>(null);
  const [title, setTitle] = useState<string>("Sohbet");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [txt, setTxt] = useState("");
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null)), []);

  // Başlık + unread sıfırla
  useEffect(() => {
    if (!id || !uid) return;
    (async () => {
      const snap = await getDoc(doc(db, "conversations", id));
      const x = snap.data() as DocumentData | undefined as ConversationDoc | undefined;
      if (x) {
        const other = (x.memberInfos ?? []).find((m: MemberInfo) => m.uid !== uid);
        setTitle(other?.name || x.title || "Sohbet");
        if (x.unread?.[uid]) {
          await updateDoc(doc(db, "conversations", id), { [`unread.${uid}`]: 0 });
        }
      }
    })();
  }, [id, uid]);

  // Mesajları dinle
  useEffect(() => {
    if (!id) return;
    const qy = query(collection(db, "conversations", id, "messages"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(qy, (snap) => {
      const arr: Msg[] = snap.docs.map((d) => {
        const raw = d.data() as DocumentData as MessageDoc;
        return {
          id: d.id,
          text: String(raw.text ?? ""),
          senderId: String(raw.senderId ?? ""),
          createdAt: raw.createdAt,
        };
      });
      setMsgs(arr);
      // aşağıya kaydır
      setTimeout(() => scrollerRef.current?.scrollTo({ top: 9_999_999, behavior: "smooth" }), 0);
    });
    return () => unsub();
  }, [id]);

  async function send() {
    if (!uid || !txt.trim() || !id) return;
    const text = txt.trim();
    setTxt("");
    await addDoc(collection(db, "conversations", id, "messages"), {
      text,
      senderId: uid,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, "conversations", id), {
      lastText: text,
      updatedAt: serverTimestamp(),
    });
  }

  if (!uid) return <div className="p-6">Önce giriş yapmalısın.</div>;

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 md:grid-cols-[380px,1fr]">
      <section className="hidden rounded-2xl border bg-white p-6 md:block">
        <div className="text-slate-500">Soldan başka sohbet seçebilirsin.</div>
      </section>

      <section className="flex h-[70vh] flex-col rounded-2xl border bg-white">
        <header className="flex items-center justify-between border-b p-4">
          <div className="text-lg font-semibold">{title}</div>
        </header>

        <div ref={scrollerRef} className="flex-1 space-y-2 overflow-y-auto p-4">
          {msgs.map((m) => {
            const mine = m.senderId === uid;
            const time =
              m.createdAt?.toDate?.()
                ? m.createdAt.toDate().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
                : "";
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={[
                    "max-w-[70%] rounded-2xl px-3 py-2 text-sm",
                    mine ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-900",
                  ].join(" ")}
                >
                  <div>{m.text}</div>
                  <div className={`mt-1 text-[10px] ${mine ? "text-white/80" : "text-slate-500"}`}>{time}</div>
                </div>
              </div>
            );
          })}
          {!msgs.length && (
            <div className="grid h-full place-items-center text-sm text-slate-500">
              İlk mesajı yaz.
            </div>
          )}
        </div>

        <footer className="border-t p-3">
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-xl border bg-white px-3 py-2 text-sm"
              placeholder="Mesaj yaz…"
              value={txt}
              onChange={(e) => setTxt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button onClick={send} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white">
              Gönder
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
}
