// app/requests/new/page.tsx
'use client';

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import UploadImages from "@/components/UploadImages";
import CityDistrictSelect from "@/components/geo/CityDistrictSelect";
import { CATEGORIES, GENDERS, type MainCatKey, type SubCatKey } from "@/lib/categories";
import { useToast, type UseToastReturn } from "@/components/ui/Toast";

/** Tailwind kısa sınıflar */
const label = "mb-1 block text-sm font-medium text-slate-600";
const input = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm placeholder:text-slate-400 outline-none focus:border-slate-300";
const card  = "rounded-2xl border border-black/5 bg-white shadow-[0_20px_60px_-22px_rgba(0,0,0,0.25)]";

/** ✅ Gender union tipi (\"Erkek\" | \"Kadın\" | \"Unisex\") */
type Gender = (typeof GENDERS)[number];

export default function NewRequestPage() {
  const router = useRouter();
  const { show } = useToast() as UseToastReturn;

  // auth
  const [uid, setUid] = useState<string | null>(null);
  useEffect(() => {
    const off = onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null));
    return () => off();
  }, []);

  // form state
  const [title, setTitle]         = useState("");
  const [desc, setDesc]           = useState("");
  const [minPrice, setMinPrice]   = useState<string>("");
  const [maxPrice, setMaxPrice]   = useState<string>("");

  const [city, setCity]           = useState<string | undefined>(undefined);
  const [district, setDistrict]   = useState<string | null>(null);

  const [mainCat, setMainCat]     = useState<MainCatKey | "">("");
  const [subCat, setSubCat]       = useState<SubCatKey | "">("");
  const [gender, setGender]       = useState<Gender | "">("");   // ✅ any yok

  const subCats = useMemo(
    () => (mainCat ? CATEGORIES.find(c => c.key === mainCat)?.subs ?? [] : []),
    [mainCat]
  );
  const needsGender = useMemo(
    () => Boolean(mainCat && CATEGORIES.find(c => c.key === mainCat)),
    [mainCat]
  );

  const [images, setImages]       = useState<string[]>([]);
  const [tagInput, setTagInput]   = useState("");
  const [tags, setTags]           = useState<string[]>([]); // max 5

  // tag helpers
  function addTag(token?: string) {
    const raw = (token ?? tagInput).trim().replace(/\s+/g, " ");
    if (!raw) return;
    if (tags.includes(raw)) return;
    if (tags.length >= 5) { show("En fazla 5 etiket ekleyebilirsin.", { variant: "warning" }); return; }
    setTags([...tags, raw]);
    setTagInput("");
  }
  function removeTag(t: string) { setTags(tags.filter(x => x !== t)); }
  function handleTagKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); }
  }

  // validation
  function parseMoney(s: string) {
    const v = Number(String(s).replace(/[^\d.]/g, ""));
    return Number.isFinite(v) ? v : NaN;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    // 1) kategori & alt kategori (ve gerekiyorsa cinsiyet)
    if (!mainCat) return show("Lütfen kategori seçin.", { variant: "error" });
    if (!subCat)  return show("Lütfen alt kategori seçin.", { variant: "error" });
    if (needsGender && !gender) return show("Giyim için cinsiyet seçin.", { variant: "error" });

    // 2) fiyat — min / max; en az birini iste; ikisi de varsa min<=max
    const min = minPrice ? parseMoney(minPrice) : NaN;
    const max = maxPrice ? parseMoney(maxPrice) : NaN;
    if (Number.isNaN(min) && Number.isNaN(max)) {
      return show("Bütçe için minimum veya maksimum değerden en az birini girin.", { variant: "error" });
    }
    if (!Number.isNaN(min) && min < 0) return show("Minimum bütçe 0’dan küçük olamaz.", { variant: "error" });
    if (!Number.isNaN(max) && max < 0) return show("Maksimum bütçe 0’dan küçük olamaz.", { variant: "error" });
    if (!Number.isNaN(min) && !Number.isNaN(max) && min > max) {
      return show("Minimum bütçe, maksimumdan büyük olamaz.", { variant: "error" });
    }

    // 3) başlık / açıklama
    if (title.trim().length < 5) return show("Başlık en az 5 karakter olmalı.", { variant: "error" });
    if (desc.trim().length < 10) return show("Açıklama en az 10 karakter olmalı.", { variant: "error" });

    // 4) şehir zorunlu
    if (!city) return show("Lütfen şehir seçin.", { variant: "error" });

    // 5) auth guard
    if (!uid) { show("Oturum gerekli. Lütfen giriş yapın.", { variant: "error" }); return; }

    try {
      const docData = {
        ownerId: uid,
        title: title.trim(),
        description: desc.trim(),
        category: mainCat,
        subcategory: subCat,
        gender: needsGender ? gender : null,
        priceMin: Number.isNaN(min) ? null : min,
        priceMax: Number.isNaN(max) ? null : max,
        city,
        district: district || null,
        tags,
        images,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: "open" as const,
      };
      await addDoc(collection(db, "buyerRequests"), docData);
      show("İlan oluşturuldu.", { variant: "success" });
      router.replace("/requests");
    } catch (err: unknown) {
      show(err instanceof Error ? err.message : String(err), { variant: "error" });
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold tracking-tight text-slate-900">Yeni İlan</h1>

      <form onSubmit={onSubmit} className={`${card} p-6 space-y-6`}>
        {/* Başlık */}
        <div>
          <label className={label}>Başlık <span className="text-rose-600">*</span></label>
          <input
            className={input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            placeholder="Örn: 13'' MacBook Pro için şeffaf kılıf"
          />
          <div className="mt-1 text-xs text-slate-500">{title.trim().length}/100 — en az 5 karakter</div>
        </div>

        {/* Açıklama */}
        <div>
          <label className={label}>Açıklama</label>
          <textarea
            className={`${input} min-h-[120px]`}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="İhtiyacını kısaca anlat. Ölçüler, renk, teslim tarihi gibi detaylar aramayı kolaylaştırır."
            maxLength={2000}
          />
          <div className="mt-1 text-xs text-slate-500">{desc.trim().length}/2000 — en az 10 karakter</div>
        </div>

        {/* Kategori / alt kategori / cinsiyet */}
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className={label}>Kategori <span className="text-rose-600">*</span></label>
            <select
              className={input}
              value={mainCat}
              onChange={(e) => { setMainCat(e.target.value as MainCatKey | ""); setSubCat(""); setGender(""); }}
              required
            >
              <option value="">Seçiniz</option>
              {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </div>

          <div>
            <label className={label}>Alt kategori <span className="text-rose-600">*</span></label>
            <select
              className={input}
              value={subCat}
              onChange={(e) => setSubCat(e.target.value as SubCatKey | "")}
              required
              disabled={!mainCat}
            >
              <option value="">{mainCat ? "Seçiniz" : "Önce kategori seçin"}</option>
              {subCats.map(sc => <option key={sc.key} value={sc.key}>{sc.label}</option>)}
            </select>
          </div>

          <div>
            <label className={label}>Cinsiyet {needsGender && <span className="text-rose-600">*</span>}</label>
            <select
              className={input}
              value={gender}
              onChange={(e) => {
                const v = e.target.value;
                // ✅ runtime kontrolüyle doğru tipe çevir
                setGender((GENDERS as readonly string[]).includes(v) ? (v as Gender) : "");
              }}
              disabled={!needsGender}
              required={needsGender}
            >
              <option value="">{needsGender ? "Seçiniz" : "Gerekmiyor"}</option>
              {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        {/* Bütçe */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={label}>Minimum Bütçe (₺)</label>
            <input
              className={input}
              inputMode="decimal"
              placeholder="örn. 1000"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div>
            <label className={label}>Maksimum Bütçe (₺)</label>
            <input
              className={input}
              inputMode="decimal"
              placeholder="örn. 3000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        {/* Şehir / İlçe */}
        <div>
          <label className={label}>Konum</label>
          <CityDistrictSelect
            city={city}
            district={district}
            onChange={({ city, district }) => { setCity(city); setDistrict(district ?? null); }}
            requiredCity
            requiredDistrict={false}
          />
          <div className="mt-1 text-xs text-slate-500">Şehir zorunlu, ilçe opsiyoneldir.</div>
        </div>

        {/* Etiketler */}
        <div>
          <div className="flex items-center justify-between">
            <label className={label}>Etiketler (opsiyonel — en fazla 5)</label>
            <button type="button" onClick={() => addTag()} className="text-xs text-emerald-700 hover:underline">Ekle</button>
          </div>
          <input
            className={input}
            placeholder="Örn: 'ikinci el', 'hızlı teslim', 'M1', '43 numara'"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKey}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {tags.map(t => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-800">
                #{t}
                <button type="button" onClick={() => removeTag(t)} aria-label="etiketi kaldır" className="opacity-70 hover:opacity-100">×</button>
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Etiket eklemek, satıcıların ilanını daha hızlı bulmasına yardımcı olur. Marka, model, numara/beden,
            özellik veya aciliyet gibi kısa anahtar kelimeler gir. (Örn: “M1”, “13 inç”, “su geçirmez”)
          </p>
        </div>

        {/* Görseller */}
        <div>
          <label className={label}>Görseller</label>
          <UploadImages
            ownerUid={uid ?? "anon"}
            max={8}
            defaultValue={[]}
            onChange={setImages}
          />
          <p className="mt-2 text-xs text-slate-500">
            Aradığın ürüne ait <strong>orijinal veya benzeri</strong> görseller yükle. Satıcılar
            beklentini daha net anlar. Kılıf/aksesuar gibi ürünlerde uyumlu modelin görselini eklemek de yardımcı olur.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={!uid}
            className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(16,185,129,0.65)] hover:bg-emerald-700 disabled:opacity-60"
          >
            Oluştur
          </button>
        </div>
      </form>
    </main>
  );
}
