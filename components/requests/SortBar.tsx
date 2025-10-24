// components/requests/SortBar.tsx
'use client';

export type SortKey = 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'title_az' | 'title_za';

const OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'newest',     label: 'Tarihe göre (En yeni)' },
  { value: 'oldest',     label: 'Tarihe göre (En eski)' },
  { value: 'price_asc',  label: 'Fiyat (Artan)' },
  { value: 'price_desc', label: 'Fiyat (Azalan)' },
  { value: 'title_az',   label: 'Başlık A → Z' },
  { value: 'title_za',   label: 'Başlık Z → A' },
];

export default function SortBar({
  value,
  onChange,
  total,
}: {
  value: SortKey;
  onChange: (v: SortKey) => void;
  total?: number;
}) {
  return (
    <div className="flex items-center gap-3">
      {typeof total === 'number' && (
        <div className="hidden sm:block text-sm text-slate-500">{total.toLocaleString('tr-TR')} ilan</div>
      )}
      <label className="text-sm text-slate-600">Sırala</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        aria-label="Sırala"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
