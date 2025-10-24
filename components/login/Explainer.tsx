// components/login/Explainer.tsx
'use client';

import type { ReactNode } from 'react';

export default function Explainer() {
  return (
    <section className="border-t border-black/5 bg-[#FFF6F0]">
      <div className="mx-auto max-w-7xl px-4 py-14">
        {/* Başlık */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
            İhtiyacını söyle, teklifleri kap
          </h2>
          <p className="mt-2 text-neutral-600">
            TersPazar; alıcıyı ve satıcıyı hızlı, güvenli ve şeffaf şekilde buluşturur. İlan aç, yüzlerce
            satıcıdan teklif gelsin; fiyatı ve güveni kıyasla, sohbetten anında anlaş.
          </p>
        </div>

        {/* Nasıl çalışır */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Step title="1. İlan ver" desc="İhtiyacını net anlat, istersen görsel ekle. Şehir ve bütçe gir." icon={<IconMegaphone />} />
          <Step title="2. Teklif topla" desc="Satıcılar fiyat ve teslim süresiyle sıraya girer; telefon rozeti görünür." icon={<IconHandshake />} />
          <Step title="3. Kıyasla & sohbet et" desc="Filtrele, profilini incele, sorularını sohbetten anında sor." icon={<IconChat />} />
          <Step title="4. Seç & başlat" desc="En doğru teklifi seç, işi başlat. İstediğin an ilanı kapat/aç." icon={<IconRocket />} />
        </div>

        {/* Neden TersPazar */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <Benefit title="Şeffaflık" desc="Teklif, teslim süresi ve doğrulama rozetleri tek ekranda." />
          <Benefit title="Hız" desc="Dakikalar içinde onlarca teklif — gereksiz telefon trafiği yok." />
          <Benefit title="Ücretsiz" desc="%100 ücretsiz, komisyon yok. İstediğin zaman kullan." />
        </div>
      </div>
    </section>
  );
}

function Step({ title, desc, icon }: { title: string; desc: string; icon: ReactNode }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.15)]">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDE6DE] text-[#F06449]">
        {icon}
      </div>
      <div className="font-medium text-neutral-900">{title}</div>
      <div className="mt-1 text-sm leading-6 text-neutral-600">{desc}</div>
    </div>
  );
}

function Benefit({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.15)]">
      <div className="text-lg font-semibold text-neutral-900">{title}</div>
      <div className="mt-1 text-neutral-600">{desc}</div>
    </div>
  );
}

/* Küçük ikonlar (bağımlılık yok) */
function IconMegaphone() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M3 11h3l9-5v13l-9-5H3v-3Z" stroke="currentColor" strokeWidth="2" />
      <path d="M6 14v4a2 2 0 0 0 2 2h1" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
function IconHandshake() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 12l4-4 4 4 4-4 4 4" stroke="currentColor" strokeWidth="2" />
      <path d="M4 12l4 4 4-4 4 4 4-4" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
function IconChat() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
function IconRocket() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 19l4-2 8-8-2-2-8 8-2 4Z" stroke="currentColor" strokeWidth="2" />
      <path d="M14 6l4 4" stroke="currentColor" strokeWidth="2" />
      <path d="M3 7l4 4" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
