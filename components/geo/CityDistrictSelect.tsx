'use client';

import { useEffect, useMemo, useState } from "react";
import { PROVINCES, type Province } from "@/lib/tr-provinces";
import { loadDistricts } from "@/lib/districts";

type Props = {
  city?: string;
  district?: string | null;
  requiredCity?: boolean;    // default: true
  requiredDistrict?: boolean;// default: false
  onChange: (v: { city?: string; district?: string | null }) => void;
  compact?: boolean;         // sidebar için sıkı padding
};

export default function CityDistrictSelect({
  city,
  district,
  onChange,
  requiredCity = true,
  requiredDistrict = false,
  compact = false,
}: Props) {
  const [map, setMap] = useState<Record<string, string[]>>({});
  useEffect(() => { loadDistricts().then(setMap); }, []);

  const districts = useMemo(() => (city ? map[city] ?? [] : []), [map, city]);
  const selectCls = `w-full rounded-lg border border-black/10 bg-white ${compact ? "px-2 py-1.5 text-sm" : "px-3 py-2 text-sm"}`;
  const labelCls  = `mb-1 block ${compact ? "text-[11px]" : "text-xs"} font-medium text-slate-500`;

  return (
    <div className="space-y-3">
      <div>
        <label className={labelCls}>Şehir {requiredCity && <span className="text-rose-600">*</span>}</label>
        <select
          className={selectCls}
          value={city ?? ""}
          required={requiredCity}
          onChange={(e) => onChange({ city: e.target.value || undefined, district: null })}
        >
          <option value="">Seçiniz</option>
          {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div>
        <label className={labelCls}>İlçe {requiredDistrict && <span className="text-rose-600">*</span>}</label>

        {/* JSON varsa dropdown, yoksa opsiyonel text input */}
        {districts.length > 0 ? (
          <select
            className={selectCls}
            value={district ?? ""}
            required={requiredDistrict}
            onChange={(e) => onChange({ city, district: e.target.value || null })}
            disabled={!city}
          >
            <option value="">Tümü</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        ) : (
          <input
            className={selectCls}
            placeholder="İlçe (opsiyonel)"
            value={district ?? ""}
            onChange={(e) => onChange({ city, district: e.target.value || null })}
            disabled={!city}
          />
        )}
      </div>
    </div>
  );
}
