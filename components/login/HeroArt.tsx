'use client';

import { motion } from 'framer-motion';

export default function HeroArt() {
  return (
    <div aria-hidden className="relative h-full w-full select-none" draggable={false}>
      {/* Arka turuncu kolon */}
      <motion.div
        className="absolute right-0 top-0 h-full w-[60%] rounded-l-[28px]"
        style={{ background: 'rgba(240,100,73,0.08)' }}
        initial={{ x: 48, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      />

      {/* Sepet + karakter — boyutu büyüt, ortala */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative -mt-6 w-[92%] max-w-[680px]">
          {/* sepet */}
          <svg className="w-full" viewBox="0 0 680 380" fill="none">
            {/* gövde */}
            <motion.rect
              x="80"
              y="130"
              width="420"
              height="140"
              rx="10"
              stroke="#2b2f36"
              strokeOpacity="0.85"
              strokeWidth="4"
              initial={{ y: 8 }}
              animate={{ y: 0 }}
              transition={{ repeat: Infinity, repeatType: 'mirror', duration: 2 }}
            />
            {/* ızgaralar */}
            {Array.from({ length: 5 }).map((_, i) => (
              <line
                key={i}
                x1={110 + i * 80}
                y1="134"
                x2={110 + i * 80}
                y2="266"
                stroke="#2b2f36"
                strokeOpacity="0.35"
                strokeWidth="3"
              />
            ))}
            <line x1="82" y1="172" x2="498" y2="172" stroke="#2b2f36" strokeOpacity="0.35" strokeWidth="3" />
            <line x1="82" y1="212" x2="498" y2="212" stroke="#2b2f36" strokeOpacity="0.35" strokeWidth="3" />

            {/* ürün blokları */}
            <rect x="96" y="205" width="130" height="60" rx="10" fill="#15cab6" fillOpacity="0.9" />
            <rect x="236" y="205" width="95" height="60" rx="10" fill="#19a6ff" fillOpacity="0.88" />
            <rect x="336" y="205" width="148" height="60" rx="10" fill="#f06449" fillOpacity="0.86" />

            {/* şasi */}
            <path d="M76 272 H520" stroke="#2b2f36" strokeWidth="4" strokeOpacity="0.85" />
            {/* tekerler */}
            <motion.circle
              cx="190"
              cy="315"
              r="22"
              fill="#2b2f36"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
              style={{ originX: '190px', originY: '315px' }}
            />
            <motion.circle
              cx="460"
              cy="315"
              r="22"
              fill="#2b2f36"
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
              style={{ originX: '460px', originY: '315px' }}
            />
          </svg>

          {/* karakter */}
          <motion.div
            className="absolute -top-8 right-[140px] h-[240px] w-[120px]"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            draggable={false}
          >
            <div className="mx-auto h-[140px] w-[84px] rounded-[24px]" style={{ background: '#f06449' }} />
            <div className="-mt-2 mx-auto h-[30px] w-[30px] rounded-full" style={{ background: '#ffd9c8' }} />
            <div className="mx-auto mt-1 flex w-[88px] justify-between">
              <div className="h-[85px] w-[14px] rounded-full bg-[#2b2f36]" />
              <div className="h-[85px] w-[14px] rounded-full bg-[#2b2f36]" />
            </div>
          </motion.div>

          {/* zıplayan top */}
          <motion.div
            className="absolute -bottom-1 left-[54%] h-6 w-6 -translate-x-1/2 rounded-full"
            style={{ background: '#f06449' }}
            animate={{ y: [0, -18, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
