'use client';

import Container from '@/components/ui/Container';
import Link from 'next/link';

export default function Hero() {
  return (
    <div className="relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_70%_10%,rgba(0,199,127,.25),transparent_60%)]"
        aria-hidden
      />
      <Container>
        <div className="grid gap-6 py-10 md:grid-cols-2 md:py-14">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold leading-tight md:text-4xl">
              İhtiyacını söyle, <span className="text-brand-400">teklifleri topla</span>.
            </h1>
            <p className="text-white/70">
              Ustadan montaj, tasarım, yazılım, fotoğraf… Ne lazımsa kısa sürede onlar sana gelsin.
            </p>
            <div className="flex gap-2">
              <Link
                href="/requests/new"
                className="rounded bg-brand-500 px-4 py-2 font-medium text-black hover:bg-brand-400"
              >
                Yeni İlan Oluştur
              </Link>
              <Link href="/requests" className="rounded border border-white/20 px-4 py-2 hover:bg-white/5">
                İlanları Keşfet
              </Link>
            </div>
            <div className="mt-2 flex items-center gap-3 text-xs text-white/60">
              <span className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1">
                <span className="h-2 w-2 rounded-full bg-brand-400" />
                Onaylı satıcı rozeti
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1">
                <span className="h-2 w-2 rounded-full bg-brand-400" />
                Güvenli sohbet
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1">
                <span className="h-2 w-2 rounded-full bg-brand-400" />
                Hızlı teklif
              </span>
            </div>
          </div>

          <div className="card hidden h-64 w-full md:block">
            <div className="grid h-full place-items-center text-white/30">Hero görsel alanı</div>
          </div>
        </div>
      </Container>
    </div>
  );
}
