import React from 'react';

export interface AltarCostCard {
  id: string;
  label: string;
  sublabel?: string;
  owned: number;
  required: number;
  icon: React.ReactNode;
}

interface AltarSlotProps {
  blazing?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showChamber?: boolean;
  title?: string;
  subtitle?: string;
  badge?: string;
  impactFlash?: boolean;
  costCards?: AltarCostCard[];
  children: React.ReactNode;
}

/**
 * Blazing Altar Slot
 * Square item slot backed by an Ornate Dark-Stone Diamond Frame (SVG),
 * wrapped in animated blazing golden-amber energy (stroke-dashoffset + star sparkles),
 * optional crimson-vignette gothic chamber backdrop, and bronze-framed material cost cards below.
 */
export const AltarSlot: React.FC<AltarSlotProps> = ({
  blazing = false,
  size = 'md',
  showChamber = false,
  title,
  subtitle,
  badge,
  impactFlash = false,
  costCards,
  children,
}) => {
  const dim =
    size === 'sm' ? 'w-24 h-24' : size === 'lg' ? 'w-44 h-44' : 'w-32 h-32';
  const innerDim =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-24 h-24' : 'w-[76px] h-[76px]';

  const slotCore = (
    <div className={`relative ${dim} flex items-center justify-center select-none shrink-0`}>
      {/* Ornate Stone-Diamond Backing + Animated Blazing Golden Perimeter SVG */}
      <svg
        viewBox="0 0 180 180"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="altarStoneGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5b452d" />
            <stop offset="50%" stopColor="#2c2119" />
            <stop offset="100%" stopColor="#140f0c" />
          </linearGradient>
          <linearGradient id="altarGoldFire" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <filter id="altarBlazeGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Ornate Gothic Diamond Stone Backing */}
        <polygon
          points="90,4 134,46 176,90 134,134 90,176 46,134 4,90 46,46"
          fill="url(#altarStoneGrad)"
          stroke="#8c6b43"
          strokeWidth="2.2"
        />
        <polygon
          points="90,14 128,52 166,90 128,128 90,166 52,128 14,90 52,52"
          fill="#161110"
          stroke="#5c4428"
          strokeWidth="1.2"
        />

        {/* Carved Accent Notches at 4 Cardinal Points */}
        <g stroke="#b58e58" strokeWidth="1.4" opacity="0.75">
          <line x1="90" y1="8" x2="90" y2="26" />
          <line x1="90" y1="154" x2="90" y2="172" />
          <line x1="8" y1="90" x2="26" y2="90" />
          <line x1="154" y1="90" x2="172" y2="90" />
        </g>

        {/* Recessed Square Bronze Frame */}
        <rect
          x="36"
          y="36"
          width="108"
          height="108"
          rx="4"
          fill="#0a0808"
          stroke={blazing ? '#b45309' : '#7c5d37'}
          strokeWidth="2.5"
        />

        {/* Blazing Golden-Amber Flowing Energy Border when Active */}
        {blazing && (
          <g filter="url(#altarBlazeGlow)">
            <rect
              x="36"
              y="36"
              width="108"
              height="108"
              rx="4"
              fill="none"
              stroke="url(#altarGoldFire)"
              strokeWidth="4.2"
              strokeLinecap="round"
              className="animate-altar-blaze"
            />
            <rect
              x="36"
              y="36"
              width="108"
              height="108"
              rx="4"
              fill="none"
              stroke="#fef08a"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-altar-blaze-reverse"
            />
          </g>
        )}

        {/* Twinkling 4-Point Star Sparkles around the Blazing Square */}
        {blazing && (
          <g fill="#fef08a" filter="url(#altarBlazeGlow)">
            {[
              { cx: 36, cy: 36, delay: '0s', s: 6 },
              { cx: 144, cy: 36, delay: '0.45s', s: 5.5 },
              { cx: 144, cy: 144, delay: '0.9s', s: 6.5 },
              { cx: 36, cy: 144, delay: '1.35s', s: 5.5 },
              { cx: 90, cy: 32, delay: '0.25s', s: 4 },
              { cx: 148, cy: 96, delay: '0.7s', s: 4.5 },
              { cx: 32, cy: 102, delay: '1.15s', s: 4 },
            ].map((sp, i) => (
              <path
                key={i}
                d={`M ${sp.cx} ${sp.cy - sp.s} L ${sp.cx + sp.s * 0.28} ${sp.cy - sp.s * 0.28} L ${sp.cx + sp.s} ${sp.cy} L ${sp.cx + sp.s * 0.28} ${sp.cy + sp.s * 0.28} L ${sp.cx} ${sp.cy + sp.s} L ${sp.cx - sp.s * 0.28} ${sp.cy + sp.s * 0.28} L ${sp.cx - sp.s} ${sp.cy} L ${sp.cx - sp.s * 0.28} ${sp.cy - sp.s * 0.28} Z`}
                className="animate-altar-sparkle"
                style={{ animationDelay: sp.delay }}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Inner Recessed Item Content */}
      <div
        className={`relative z-10 ${innerDim} rounded flex items-center justify-center bg-gradient-to-b from-[#171212] to-[#080607] border border-[#8c6b43]/40 overflow-hidden transition-transform duration-200 ${
          impactFlash ? 'scale-110 ring-2 ring-yellow-300 shadow-[0_0_28px_#fde047]' : ''
        }`}
      >
        {children}
      </div>

      {badge && (
        <span className="absolute -bottom-1.5 z-20 px-2 py-0.5 rounded bg-[#181516] border border-[#9c7a4c] text-[10px] font-mono-num font-bold text-amber-200 shadow-lg">
          {badge}
        </span>
      )}
    </div>
  );

  if (!showChamber) {
    return slotCore;
  }

  return (
    <div className="relative rounded-xl border border-[#8c6b43]/45 bg-[#0b090a] overflow-hidden shadow-[inset_0_0_48px_rgba(0,0,0,0.9),0_14px_34px_rgba(0,0,0,0.7)]">
      {/* Subtle Crimson Gothic Relief Vignettes on Left & Right */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 10% 50%, rgba(153,27,27,0.34) 0%, transparent 45%), radial-gradient(ellipse at 90% 50%, rgba(153,27,27,0.34) 0%, transparent 45%), radial-gradient(circle at 50% 42%, rgba(245,158,11,0.12) 0%, transparent 50%)',
        }}
      />

      {/* Symmetrical Carved Crimson Relief Silhouettes (SVG) */}
      <svg
        viewBox="0 0 600 220"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Left demonic/gothic horn swirl */}
        <path
          d="M 0 30 Q 85 45 102 110 Q 80 165 0 190 M 18 60 Q 72 80 76 118 Q 62 152 14 170"
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.5"
        />
        <circle cx="88" cy="108" r="3" fill="#fca5a5" />
        {/* Right mirror swirl */}
        <path
          d="M 600 30 Q 515 45 498 110 Q 520 165 600 190 M 582 60 Q 528 80 524 118 Q 538 152 586 170"
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.5"
        />
        <circle cx="512" cy="108" r="3" fill="#fca5a5" />
      </svg>

      {/* Center Altar Showcase */}
      <div className="relative z-10 px-4 pt-5 pb-4 flex flex-col items-center justify-center gap-2.5">
        {slotCore}
        {(title || subtitle) && (
          <div className="text-center space-y-0.5 mt-1">
            {title && (
              <div className="font-display text-sm sm:text-base font-bold text-amber-100 tracking-wide">
                {title}
              </div>
            )}
            {subtitle && (
              <div className="text-[11px] font-mono-num text-[#b8a995]">{subtitle}</div>
            )}
          </div>
        )}
      </div>

      {/* Material / Catalyst Cost Cards Row Below Altar */}
      {costCards && costCards.length > 0 && (
        <div className="relative z-10 px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {costCards.map((c) => {
            const insufficient = c.owned < c.required;
            return (
              <div
                key={c.id}
                className="bronze-card rounded-lg px-3 py-2 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-md bg-[#0b090a] border border-[#8c6b43]/60 flex items-center justify-center text-amber-300 shrink-0 shadow-inner">
                    {c.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#efe7da] truncate">{c.label}</div>
                    {c.sublabel && (
                      <div className="text-[10px] text-[#9e8f7b] truncate">{c.sublabel}</div>
                    )}
                  </div>
                </div>
                <div className="text-right font-mono-num shrink-0 leading-tight">
                  <div className="text-xs font-bold text-[#e7dccb]">{c.owned}</div>
                  <div
                    className={`text-[11px] font-bold ${
                      insufficient ? 'text-rose-500' : 'text-amber-300'
                    }`}
                  >
                    / {c.required}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
