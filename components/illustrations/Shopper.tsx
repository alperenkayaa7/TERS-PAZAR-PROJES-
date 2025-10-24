'use client';

export default function Shopper() {
  return (
    <div className="relative mx-auto max-w-xl">
      {/* zemin çizgisi */}
      <div className="absolute left-0 right-0 bottom-6 h-px bg-black/10" />

      <svg viewBox="0 0 640 420" className="w-full">
        {/* Arka duvar minik çizgiler */}
        <g opacity="0.25" stroke="#C8B9B2" strokeWidth="2">
          <path d="M30 90h60M120 60h40M160 120h30M460 80h60M520 120h50M420 140h40" />
        </g>

        {/* Sepet */}
        <g transform="translate(170,190)">
          <rect x="0" y="0" width="260" height="120" rx="6" fill="none" stroke="#222" strokeWidth="3" />
          <rect x="10" y="10" width="240" height="80" rx="4" fill="none" stroke="#222" strokeWidth="3" />
          {/* İç renk blokları */}
          <rect x="20" y="40" width="100" height="40" fill="#14E2B8" opacity="0.9" />
          <rect x="130" y="55" width="60" height="25" fill="#3B82F6" opacity="0.9" />
          {/* Kırmızı top (zıplayan) */}
          <circle className="animate-[float_3s_ease-in-out_infinite]" cx="215" cy="30" r="28" fill="#EF4444" />
          {/* Tekerlekler */}
          <circle className="animate-[wheel_1.8s_linear_infinite]" cx="30" cy="145" r="10" fill="#111827" />
          <circle className="animate-[wheel_1.8s_linear_infinite]" cx="230" cy="145" r="10" fill="#111827" />
        </g>

        {/* Adam */}
        <g transform="translate(470,130)">
          {/* bacaklar */}
          <rect x="15" y="140" width="18" height="90" rx="6" fill="#0F172A" />
          <rect x="50" y="140" width="18" height="90" rx="6" fill="#0F172A" />
          {/* gövde */}
          <path d="M10,55 C10,20 95,20 95,55 L95,140 L10,140 Z" fill="#FF7A59" />
          {/* baş */}
          <circle cx="55" cy="25" r="20" fill="#FDE6D9" />
          {/* sağ kol (sallanıyor) */}
          <g className="origin-[55px_90px] animate-[wave_2.2s_ease-in-out_infinite]">
            <rect x="85" y="75" width="18" height="60" rx="8" fill="#FF7A59" />
          </g>
          {/* belge */}
          <rect x="48" y="92" width="36" height="46" rx="4" fill="#FFD9C9" />
        </g>
      </svg>

      {/* keyframes */}
      <style jsx>{`
        @keyframes wheel {
          0% { transform: translateY(0) }
          50% { transform: translateY(-2px) }
          100% { transform: translateY(0) }
        }
        @keyframes float {
          0% { transform: translateY(0) }
          50% { transform: translateY(-8px) }
          100% { transform: translateY(0) }
        }
        @keyframes wave {
          0% { transform: rotate(0deg) }
          50% { transform: rotate(-10deg) }
          100% { transform: rotate(0deg) }
        }
      `}</style>
    </div>
  );
}
