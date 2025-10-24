'use client';

import Container from '@/components/ui/Container';
import Link from 'next/link';

const CATS: { slug: string; label: string }[] = [
  { slug: 'mobilya', label: 'Mobilya' },
  { slug: 'dekorasyon', label: 'Dekorasyon' },
  { slug: 'tasarim', label: 'Tasarım' },
  { slug: 'yazilim', label: 'Yazılım' },
  { slug: 'foto-video', label: 'Foto/Video' },
  { slug: 'tamirat', label: 'Tamirat' },
];

export default function CategoryStrip() {
  return (
    <div className="border-y border-white/10 bg-black/60">
      <Container>
        <div className="flex flex-wrap items-center gap-2 py-3">
          {CATS.map((c) => (
            <Link
              key={c.slug}
              href={`/requests?cat=${encodeURIComponent(c.slug)}`}
              className="rounded border border-white/15 px-3 py-1.5 text-sm text-white/90 hover:bg-white/5"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </Container>
    </div>
  );
}
