'use client';

import React from 'react';

export function SpMonogramMark({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 rounded-md shadow-sm"
    >
      <defs>
        <linearGradient id="spGoldGrad" x1="15" y1="12" x2="105" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6E299" />
          <stop offset="45%" stopColor="#D7AF5A" />
          <stop offset="100%" stopColor="#A67C2E" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="18" fill="#071426" />
      <rect x="3" y="3" width="114" height="114" rx="15" stroke="url(#spGoldGrad)" strokeOpacity="0.35" strokeWidth="1.5" />
      {/* Calligraphic S */}
      <path
        d="M84 26C77 18 61 15 47 20C32 25 25 38 28 50C31 61 44 66 56 71C68 76 72 85 65 93C58 101 42 101 31 93C23 87 22 77 28 71"
        stroke="url(#spGoldGrad)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M78 24C67 16 49 16 37 25C25 34 22 49 30 58C38 67 54 70 63 79C70 86 67 96 55 101"
        stroke="url(#spGoldGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Interlocking P */}
      <path
        d="M64 47V96M57 47H78C90 47 98 54 98 64C98 74 90 81 78 81H64"
        stroke="url(#spGoldGrad)"
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top & Bottom Flourishes */}
      <path
        d="M60 22C74 22 86 29 92 22"
        stroke="url(#spGoldGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M32 103C46 98 66 105 84 96"
        stroke="url(#spGoldGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SpBrandHeaderLogo({
  darkText = false,
  compact = false,
}: {
  darkText?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <SpMonogramMark size={compact ? 40 : 46} />
      <div className="flex flex-col leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`text-lg sm:text-xl font-black tracking-tight ${
              darkText ? 'text-[#071426]' : 'text-white'
            }`}
          >
            spestore.com
          </span>
          <span className="hidden sm:inline-block text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#D7AF5A]/20 text-[#B8892D] border border-[#D7AF5A]/50">
            SP ENTERPRISES
          </span>
        </div>
        <span
          className={`text-[10px] sm:text-[11px] font-semibold ${
            darkText ? 'text-slate-600' : 'text-[#8EC5FF]'
          }`}
        >
          India Delivery • Tech, AR/VR, LiDAR, EEG &amp; Industrial Hardware
        </span>
      </div>
    </div>
  );
}