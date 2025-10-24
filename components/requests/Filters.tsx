'use client';

import { useMemo } from "react";
import CityDistrictSelect from "@/components/geo/CityDistrictSelect";
import { CATEGORIES, type MainCatKey, type SubCatKey } from "@/lib/categories";
import { CONDITIONS, type Condition } from "@/lib/conditions";
import { COLORS, type ColorName } from "@/lib/colors";
import type { SortKey } from '@/components/requests/SortBar';


export type FilterState = {
    city?: string;
    district?: string | null;
    category?: MainCatKey | "";
    subcategory?: SubCatKey | "";
    minPrice?: number | null;
    maxPrice?: number | null;
    condition?: Condition[];
    colors?: ColorName[];
    keyword?: string;
    sort?: SortKey; // ✅ tüm sıralama seçenekleri
  };
export default function Filters({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (v: FilterState) => void;
}) {
  const box = "rounded-2xl bg-white/70 p-4 backdrop-blur border border-black/5";

  const subs = useMemo(() => {
    const m = CATEGORIES.find(c => c.key === value.category);
    return m?.subs ?? [];
  }, [value.category]);

  function set<K extends keyof FilterState>(k: K, v: FilterState[K]) {
    onChange({ ...value, [k]: v });
  }

  // ✅ any kullanmadan iki yardımcı
  function toggleCondition(token: Condition) {
    const cur = value.condition ?? [];
    const next = cur.includes(token) ? cur.filter(x => x !== token) : [...cur, token];
    onChange({ ...value, condition: next });
  }
  function toggleColor(token: ColorName) {
    const cur = value.colors ?? [];
    const next = cur.includes(token) ? cur.filter(x => x !== token) : [...cur, token];
    onChange({ ...value, colors: next });
  }

  return (
    <aside className={box}>
      <h3 className="mb-3 text-sm font-semibold text-slate-700">Filtreler</h3>

      {/* Şehir / İlçe */}
      <div className="mb-4">
        <CityDistrictSelect
          city={value.city}
          district={value.district ?? null}
          onChange={(v) => onChange({ ...value, ...v })}
          requiredCity={false}
          requiredDistrict={false}
          compact
        />
      </div>

      {/* Kategori */}
      <div className="mb-4 space-y-2">
        <div>
          <label className="mb-1 block text-sm text-slate-600">Kategori</label>
          <select
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            value={value.category ?? ""}
            onChange={(e) => onChange({ ...value, category: e.target.value as MainCatKey | "", subcategory: "" })}
          >
            <option value="">Tümü</option>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-600">Alt Kategori</label>
          <select
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            value={value.subcategory ?? ""}
            onChange={(e) => set("subcategory", e.target.value as SubCatKey | "")}
            disabled={!value.category}
          >
            <option value="">{value.category ? "Tümü" : "Önce kategori seçin"}</option>
            {subs.map((sc) => (
              <option key={sc.key} value={sc.key}>{sc.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Fiyat */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-sm text-slate-600">Min ₺</label>
          <input
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            inputMode="decimal"
            value={value.minPrice ?? ""}
            onChange={(e) => set("minPrice", e.target.value ? Number(e.target.value) : null)}
            placeholder="Örn: 100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-600">Max ₺</label>
          <input
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            inputMode="decimal"
            value={value.maxPrice ?? ""}
            onChange={(e) => set("maxPrice", e.target.value ? Number(e.target.value) : null)}
            placeholder="Örn: 5000"
          />
        </div>
      </div>

      {/* Durum */}
      <div className="mb-4">
        <div className="mb-1 text-sm text-slate-600">Durum</div>
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <label key={c.key} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm">
              <input
                type="checkbox"
                checked={(value.condition ?? []).includes(c.key)}
                onChange={() => toggleCondition(c.key)}
              />
              {c.label}
            </label>
          ))}
        </div>
      </div>

      {/* Renk */}
      <div className="mb-4">
        <div className="mb-1 text-sm text-slate-600">Renk</div>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((col) => (
            <label key={col} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs">
              <input
                type="checkbox"
                checked={(value.colors ?? []).includes(col)}
                onChange={() => toggleColor(col)}
              />
              {col}
            </label>
          ))}
        </div>
      </div>

      {/* Arama */}
      <div className="mb-1">
        <label className="mb-1 block text-sm text-slate-600">Kelime ile ara</label>
        <input
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          value={value.keyword ?? ""}
          onChange={(e) => set("keyword", e.target.value)}
          placeholder="ör. 'iphone 13 şeffaf kılıf'"
        />
      </div>
    </aside>
  );

}
