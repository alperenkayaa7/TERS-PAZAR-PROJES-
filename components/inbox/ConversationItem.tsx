"use client";
import Link from "next/link";
import Image from "next/image";
import { Timestamp } from "firebase/firestore";

export type ConvLite = {
  id: string;
  title: string | null;
  otherName: string | null;
  otherPhotoURL: string | null;
  lastText: string | null;
  lastAt?: Timestamp | null;
  unread?: number;
};

function prettyTime(ts?: Timestamp | null) {
  if (!ts) return "";
  const d = ts.toDate();
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay
    ? d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default function ConversationItem({ c, active }: { c: ConvLite; active?: boolean }) {
  return (
    <Link
      href={`/inbox/${c.id}`}
      className={[
        "flex items-center gap-3 rounded-xl border p-3 transition",
        active ? "bg-white shadow-sm border-transparent" : "hover:bg-white/70 border-black/10",
      ].join(" ")}
    >
      <div className="relative h-11 w-11 overflow-hidden rounded-full border">
        {c.otherPhotoURL ? (
          <Image src={c.otherPhotoURL} alt="" fill className="object-cover" sizes="44px" />
        ) : (
          <div className="grid h-full w-full place-items-center text-sm text-slate-500">•</div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate font-medium">
            {c.otherName || c.title || "Konuşma"}
          </div>
          <div className="shrink-0 text-xs text-slate-500">{prettyTime(c.lastAt)}</div>
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <div className="truncate text-sm text-slate-600">
            {c.lastText || "Henüz mesaj yok"}
          </div>
          {!!c.unread && (
            <span className="ml-auto shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">
              {c.unread}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
