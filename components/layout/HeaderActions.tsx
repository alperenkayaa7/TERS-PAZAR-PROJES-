'use client';

import Link from 'next/link';
import { Bell, Mail, Star } from 'lucide-react';

export default function HeaderActions() {
  const btn =
    'inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/10 px-2.5 py-2 text-white/90 hover:bg-white/15 transition';

  return (
    <div className="flex items-center gap-2">
      <button className={btn} aria-label="Mesajlar">
        <Mail size={18} />
      </button>
      <button className={btn} aria-label="Bildirimler">
        <Bell size={18} />
      </button>
      <button className={btn} aria-label="Favoriler">
        <Star size={18} />
      </button>

      <Link
        href="/requests/new"
        className="ml-2 inline-flex items-center rounded-lg bg-[#4E86F7] px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(78,134,247,.65)] hover:brightness-110"
      >
        Ücretsiz İlan Ver
      </Link>
    </div>
  );
}
