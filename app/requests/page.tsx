'use client';

import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
  type DocumentData,
  type QueryConstraint,
  type Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

import Filters, { type FilterState } from '@/components/requests/Filters';
import SortBar, { type SortKey } from '@/components/requests/SortBar';
import RequestCard, { type RequestCardData } from '@/components/cards/RequestCard';

// Firestore’daki “buyerRequests” dökümanları için minimal model
type RequestDoc = {
  id: string;
  title: string;
  description?: string;
  images?: string[];
  city?: string;
  district?: string | null;
  category?: string;
  subcategory?: string;
  condition?: 'new' | 'used';
  colors?: string[];
  priceMin?: number | null;
  priceMax?: number | null;
  createdAt?: Timestamp | null;
};

const container = 'mx-auto max-w-6xl px-4 sm:px-6';
const grid = 'grid grid-cols-12 gap-6';
const cardWrap = 'col-span-12 md:col-span-9';
const asideWrap = 'col-span-12 md:col-span-3';

export default function RequestsPage() {
  const [filters, setFilters] = useState<FilterState>({
    sort: 'newest',
    condition: [],
    colors: [],
  });

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<RequestDoc[]>([]);

  async function fetchData(f: FilterState) {
    setLoading(true);

    const base = collection(db, 'buyerRequests');
    const clauses: QueryConstraint[] = [];

    // === Sunucu tarafı filtreler
    if (f.city) clauses.push(where('city', '==', f.city));
    if (f.district) clauses.push(where('district', '==', f.district));
    if (f.category) clauses.push(where('category', '==', f.category));
    if (f.subcategory) clauses.push(where('subcategory', '==', f.subcategory));

    // Durum (tek seçim olduğunda server-side uygulayalım)
    if (f.condition && f.condition.length === 1) {
      clauses.push(where('condition', '==', f.condition[0]));
    }

    // Renk (çoklu seçim — Firestore 10 adet sınırı var)
    if (f.colors && f.colors.length > 0) {
      clauses.push(where('colors', 'array-contains-any', f.colors.slice(0, 10)));
    }

    // === Sıralama
    switch (f.sort as SortKey) {
      case 'price_asc':
        clauses.push(orderBy('priceMin', 'asc'));
        break;
      case 'price_desc':
        clauses.push(orderBy('priceMax', 'desc'));
        break;
      case 'oldest':
        clauses.push(orderBy('createdAt', 'asc'));
        break;
      case 'title_az':
        clauses.push(orderBy('title', 'asc'));
        break;
      case 'title_za':
        clauses.push(orderBy('title', 'desc'));
        break;
      case 'newest':
      default:
        clauses.push(orderBy('createdAt', 'desc'));
        break;
    }

    clauses.push(limit(60));

    const snap = await getDocs(query(base, ...clauses));
    const rows: RequestDoc[] = snap.docs.map((d) => {
      const data = d.data() as DocumentData;
      return {
        id: d.id,
        title: String(data.title ?? ''),
        description: data.description ?? '',
        images: Array.isArray(data.images) ? (data.images as string[]) : [],
        city: data.city ?? undefined,
        district: data.district ?? null,
        category: data.category ?? undefined,
        subcategory: data.subcategory ?? undefined,
        condition: data.condition ?? undefined,
        colors: Array.isArray(data.colors) ? (data.colors as string[]) : [],
        priceMin: typeof data.priceMin === 'number' ? data.priceMin : null,
        priceMax: typeof data.priceMax === 'number' ? data.priceMax : null,
        createdAt: (data.createdAt ?? null) as Timestamp | null,
      };
    });

    // === İstemci tarafı ek filtreler (keyword + fiyat kapsama kontrolü)
    const kw = (f.keyword ?? '').trim().toLocaleLowerCase('tr');
    const min = typeof f.minPrice === 'number' ? f.minPrice : null;
    const max = typeof f.maxPrice === 'number' ? f.maxPrice : null;

    const filtered = rows.filter((r) => {
      if (kw) {
        const hay = `${r.title ?? ''} ${r.description ?? ''}`.toLocaleLowerCase('tr');
        if (!hay.includes(kw)) return false;
      }
      if (min != null && typeof r.priceMax === 'number' && r.priceMax < min) return false;
      if (max != null && typeof r.priceMin === 'number' && r.priceMin > max) return false;
      return true;
    });

    setItems(filtered);
    setLoading(false);
  }

  // Filtreler değişince veriyi çek
  useEffect(() => {
    fetchData(filters);
  }, [filters]);

  return (
    <main className={container}>
      {/* Üst bar: başlık solda, Sırala sağda */}
      <div className="py-5 flex items-center justify-between">
        <div className="text-2xl font-bold tracking-tight">İlanlar</div>

        <SortBar
          value={(filters.sort ?? 'newest') as SortKey}
          onChange={(v) => setFilters({ ...filters, sort: v })}
          total={items.length}
        />
      </div>

      <div className={grid}>
        {/* Sol: Filtreler */}
        <aside className={asideWrap}>
          <Filters value={filters} onChange={setFilters} />
        </aside>

        {/* Sağ: Kartlar */}
        <section className={cardWrap}>
          {loading ? (
            <div className="rounded-2xl border border-black/5 bg-white p-6 text-sm text-slate-500">
              Yükleniyor…
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-black/5 bg-white p-6 text-sm text-slate-500">
              Kriterlerinize uyan ilan bulunamadı.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((r) => {
                const card: RequestCardData = {
                  id: r.id,
                  title: r.title,
                  image: r.images?.[0],
                };
                return <RequestCard key={r.id} data={card} />;
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
