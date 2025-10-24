'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/* ---------- Types ---------- */
type Props = {
  ownerUid: string;
  max?: number;
  defaultValue?: string[];
  onChange?: (urls: string[]) => void;
};

type LocalFile = {
  id: string;
  file: File;
  preview: string;
  uploadedUrl?: string;
  progress: number;
  error?: string | null;
};

/* ---------- Helpers ---------- */
function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return (crypto as unknown as { randomUUID: () => string }).randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
const uniq = <T,>(arr: T[]) => Array.from(new Set(arr));

/* ===================================================================== */

export default function UploadImages({ ownerUid, max = 8, defaultValue = [], onChange }: Props) {
  // Sunucudan/parent’tan gelen URL’ler
  const [remoteUrls, setRemoteUrls] = useState<string[]>(() => uniq(defaultValue));
  // Şu anda yüklenmekte olan yerel dosyalar
  const [items, setItems] = useState<LocalFile[]>([]);
  // Drag state
  const [dragOver, setDragOver] = useState(false);
  // Input ref
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Döngüleri kırmak için iki ref:
  const lastSeenDefaultJson = useRef<string>(JSON.stringify(uniq(defaultValue)));
  const lastEmittedJson = useRef<string>("");

  /* ---------- defaultValue -> state senkronizasyonu (içerik bazlı) ---------- */
  useEffect(() => {
    const incomingJson = JSON.stringify(uniq(defaultValue));
    // parent aynı içeriği her render’da yeni array ile yollasa bile
    // yalnızca içerik farklıysa state’i güncelle
    if (incomingJson !== lastSeenDefaultJson.current) {
      lastSeenDefaultJson.current = incomingJson;

      // içerik state’ten farklıysa setState yap
      if (incomingJson !== JSON.stringify(remoteUrls)) {
        setRemoteUrls(uniq(defaultValue));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValue]);

  /* ---------- Dışarıya değişim bildir (yalnızca gerçekten değiştiyse) ---------- */
  useEffect(() => {
    const uploaded = items.filter(i => i.uploadedUrl).map(i => i.uploadedUrl as string);
    const combined = uniq([...remoteUrls, ...uploaded]).slice(0, max);
    const json = JSON.stringify(combined);

    if (json !== lastEmittedJson.current) {
      lastEmittedJson.current = json;
      onChange?.(combined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteUrls, items, max]);

  /* ---------- Dosya seçme / yükleme ---------- */
  const openFilePicker = () => inputRef.current?.click();

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const arr = Array.from(files);
      const currentCount = remoteUrls.length + items.length;
      const quota = Math.max(0, max - currentCount);
      const toAdd = arr.slice(0, quota);
      if (!toAdd.length) return;

      const locals: LocalFile[] = toAdd.map((f) => ({
        id: uuid(),
        file: f,
        preview: URL.createObjectURL(f),
        progress: 0,
      }));

      setItems((prev) => [...prev, ...locals]);

      // upload başlat
      locals.forEach(async (lf) => {
        try {
          const objectRef = ref(storage, `user-uploads/${ownerUid}/${lf.id}-${lf.file.name}`);
          const snap = await uploadBytes(objectRef, lf.file);
          const url = await getDownloadURL(snap.ref);
          setItems((prev) =>
            prev.map((it) => (it.id === lf.id ? { ...it, uploadedUrl: url, progress: 100 } : it))
          );
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          setItems((prev) => prev.map((it) => (it.id === lf.id ? { ...it, error: msg } : it)));
        }
      });
    },
    [items.length, remoteUrls.length, max, ownerUid]
  );

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files);
    // aynı dosyayı tekrar seçebilsin
    e.target.value = "";
  };

  /* ---------- Drag & Drop ---------- */
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  };
  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };
  const onDragLeave = () => setDragOver(false);

  /* ---------- Silme ---------- */
  const removeRemote = (url: string) => {
    setRemoteUrls((p) => p.filter((u) => u !== url));
  };
  const removeLocal = (id: string, preview: string) => {
    URL.revokeObjectURL(preview);
    setItems((p) => p.filter((x) => x.id !== id));
  };

  const totalCount = remoteUrls.length + items.length;
  const canAddMore = totalCount < max;

  /* ---------- UI ---------- */
  return (
    <div className="space-y-2">
      <div
        onClick={openFilePicker}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`flex cursor-pointer items-center justify-center rounded border border-dashed p-6 text-sm transition ${
          dragOver ? "bg-black/5" : "bg-white"
        }`}
        aria-label="Görsel yükle alanı"
        title="Tıkla veya sürükle-bırak"
      >
        {canAddMore ? (
          <span>
            {max === 1
              ? "Profil fotoğrafınızı seçin veya görseli buraya bırakın."
              : "Görsel seçin veya buraya bırakın."}{" "}
            <span className="text-slate-500">Kalan hak: {max - totalCount}</span>
          </span>
        ) : (
          <span>Limit doldu ({max}/{max})</span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={max > 1}
          className="hidden"
          onChange={onInputChange}
          disabled={!canAddMore}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {/* Sunucudan gelenler */}
        {remoteUrls.map((url) => (
          <div key={url} className="relative h-24 w-24 overflow-hidden rounded border">
            <Image src={url} alt="" fill sizes="96px" className="object-cover" />
            <button
              type="button"
              onClick={() => removeRemote(url)}
              className="absolute right-1 top-1 rounded bg-black/60 px-1 text-xs text-white"
              aria-label="Kaldır"
              title="Kaldır"
            >
              ×
            </button>
          </div>
        ))}

        {/* Yüklenen yereller */}
        {items.map((it) => (
          <div key={it.id} className="relative h-24 w-24 overflow-hidden rounded border">
            <Image src={it.preview} alt="" fill sizes="96px" className="object-cover" />
            {!it.uploadedUrl && !it.error && (
              <div className="absolute inset-0 grid place-items-end p-1 text-[10px] text-white/90 bg-black/30">
                Yükleniyor…
              </div>
            )}
            {it.error && (
              <div className="absolute inset-0 grid place-items-center bg-red-900/70 text-center text-[11px] p-1 text-white">
                {it.error}
              </div>
            )}
            <button
              type="button"
              onClick={() => removeLocal(it.id, it.preview)}
              className="absolute right-1 top-1 rounded bg-black/60 px-1 text-xs text-white"
              aria-label="Kaldır"
              title="Kaldır"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
