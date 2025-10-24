'use client';

import Image from 'next/image';
import Link from 'next/link';

export type RequestCardData = {
  id: string;
  title: string;
  city?: string | null;
  budget?: number | null;
  image?: string | null;
};

export default function RequestCard({ data }: { data: RequestCardData }) {
  return (
    <Link href={`/requests/${data.id}`} className="block card card-hover overflow-hidden">
      <div className="relative aspect-[4/3] w-full bg-black/40">
        {data.image ? (
          <Image src={data.image} alt={data.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-sm text-white/40">Görsel yok</div>
        )}
      </div>
      <div className="space-y-1 p-3">
        <div className="line-clamp-1 font-medium">{data.title}</div>
        <div className="flex items-center justify-between text-sm text-white/70">
          <span>{data.city ?? '-'}</span>
          <span className="font-semibold">{typeof data.budget === 'number' ? `₺${data.budget}` : 'Bütçe belirtilmemiş'}</span>
        </div>
      </div>
    </Link>
  );
}
