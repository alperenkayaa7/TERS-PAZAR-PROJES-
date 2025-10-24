'use client';

import Container from '@/components/ui/Container';

export default function BenefitBar() {
  const items = [
    { t: 'Seç, karşılaştır', s: 'Birden çok teklif al, en uygununu seç.' },
    { t: 'Güvenli iletişim', s: 'Sistemde sohbet; telefon doğrulamalı satıcı.' },
    { t: 'Hızlı süreç', s: 'Talep oluştur, aynı gün dönüş al.' },
  ];
  return (
    <Container>
      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {items.map((b) => (
          <div key={b.t} className="card p-4">
            <div className="font-medium">{b.t}</div>
            <div className="text-sm text-white/70">{b.s}</div>
          </div>
        ))}
      </div>
    </Container>
  );
}
