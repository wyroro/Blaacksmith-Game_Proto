import React, { useRef } from 'react';
import { POE_UI } from '../../data/poeAssets';
import { useModalFocusTrap } from '../../hooks/useScreenStack';
import { forgeAudio } from '../../utils/forgeAudio';

export type RuneterraAccent = 'gold' | 'amber' | 'teal' | 'danger';
export type KeywordTone = 'danger' | 'gold' | 'amber' | 'teal' | 'neutral';

/* ============================================================================
   1. RuneterraDivider (Clean Bronze Hairline — ZERO SVG)
   ============================================================================ */
export const RuneterraDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`w-full py-1 flex items-center justify-center ${className}`}>
    <div className="poe-iron-divider" />
  </div>
);

/* ============================================================================
   2. RuneterraPanel
   Lightweight warm dark-oak panel (seamlessly blends inside Left Workbench
   Drawer without double borders, or stands crisply on Modals / Floating cards).
   ============================================================================ */
export interface RuneterraPanelProps {
  title?: string;
  subtitle?: string;
  titleIcon?: React.ReactNode;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  accent?: RuneterraAccent;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const RuneterraPanel: React.FC<RuneterraPanelProps> = ({
  title,
  subtitle,
  titleIcon,
  headerRight,
  footer,
  accent = 'gold',
  className = '',
  bodyClassName = '',
  children,
}) => (
  <section
    data-accent={accent}
    className={`poe-stone-panel min-h-0 flex flex-col px-3 py-2 text-[#f3e5cc] ${className}`}
  >
    {title && (
      <header className="mb-1 shrink-0">
        <div className="flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2 min-w-0">
            {titleIcon && <span className="shrink-0 text-[#f2cf83]">{titleIcon}</span>}
            <div className="min-w-0">
              <h2 className="kv-font-display text-[13px] font-bold tracking-[0.14em] uppercase text-[#f6dfaa] truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[10.5px] kv-tabular text-[#c2b097] truncate mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
        <RuneterraDivider />
      </header>
    )}
    <div className={`flex-1 min-h-0 flex flex-col overflow-y-auto poe-scroll ${bodyClassName}`}>
      {children}
    </div>
    {footer && (
      <footer className="mt-1.5 pt-1.5 border-t border-[#8a683a]/40 text-[11px] kv-tabular text-[#d7c7a5] shrink-0">
        {footer}
      </footer>
    )}
  </section>
);

/* ============================================================================
   3. RuneterraTabBar (Clean 1-Row Minimal Underline Tabs)
   ============================================================================ */
export interface RuneterraTabItem<T extends string = string> {
  id: T;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

export function RuneterraTabBar<T extends string = string>({
  tabs,
  activeId,
  activeTab,
  onChange,
  className = '',
}: {
  tabs: Array<RuneterraTabItem<T>>;
  activeId?: T;
  activeTab?: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  const current = activeId ?? activeTab;
  return (
    <div
      role="tablist"
      className={`flex items-center border-b border-[#6e5332]/45 mb-2 gap-1 shrink-0 flex-nowrap ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.id === current;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={tab.disabled}
            onClick={() => {
              if (tab.disabled) return;
              forgeAudio.playUiFoley('tick');
              onChange(tab.id);
            }}
            className={`poe-stash-tab flex-1 min-w-0 py-1.5 px-0.5 text-[9.5px] font-bold tracking-[0.04em] uppercase whitespace-nowrap flex items-center justify-center gap-0.5 ${
              tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <span className="truncate">{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== '' && (
              <span className="text-[9.5px] kv-tabular font-black text-[#e67e35]">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
   4. RuneterraCard (PURE FRAMELESS FLOATING PNG ITEM — ZERO SQUARE FRAMES!)
   Displays pure transparent PNG items directly over the dark-oak surface with
   soft ambient hover/selection glow and crisp readable label.
   ============================================================================ */
export interface RuneterraCardProps {
  title: string;
  meta?: string;
  subtitle?: string;
  iconSrc?: string;
  iconUrl?: string;
  iconNode?: React.ReactNode;
  badgeText?: string;
  selected?: boolean;
  locked?: boolean;
  lockLabel?: string;
  allowInspectWhenLocked?: boolean;
  disabled?: boolean;
  tier?: 1 | 2 | 3 | 4 | 5;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const TIER_DOT: Record<1 | 2 | 3 | 4 | 5, { color: string; label: string }> = {
  1: { color: '#c4bfb3', label: 'T1' },
  2: { color: '#8ca4ff', label: 'T2' },
  3: { color: '#f2cf83', label: 'T3' },
  4: { color: '#e67e35', label: 'T4' },
  5: { color: '#e85b55', label: 'T5' },
};

export const RuneterraCard: React.FC<RuneterraCardProps> = ({
  title,
  meta,
  subtitle,
  iconSrc,
  iconUrl,
  iconNode,
  badgeText,
  selected = false,
  locked = false,
  lockLabel,
  allowInspectWhenLocked = false,
  disabled = false,
  tier,
  compact = false,
  onClick,
  className = '',
  children,
}) => {
  const imgSrc = iconSrc ?? iconUrl;
  const sub = meta ?? subtitle;
  const isBlocked = (locked && !allowInspectWhenLocked) || disabled;
  const tierSpec = tier ? TIER_DOT[tier] : null;

  return (
    <button
      type="button"
      disabled={isBlocked && !onClick}
      onClick={() => {
        if (isBlocked) {
          forgeAudio.playUiFoley('tick');
          return;
        }
        onClick?.();
      }}
      data-selected={selected ? 'true' : 'false'}
      data-locked={locked ? 'true' : 'false'}
      className={`kv-pure-item relative flex flex-col items-center justify-between text-center w-full ${
        compact ? 'px-1.5 py-2' : 'px-2 py-2.5'
      } ${
        locked
          ? allowInspectWhenLocked
            ? 'opacity-55 cursor-pointer grayscale hover:opacity-90'
            : 'opacity-45 cursor-not-allowed grayscale'
          : 'cursor-pointer'
      } ${className}`}
    >
      {/* Subtle Top-Right Lock Icon or Text Badge (Zero Box Border!) */}
      {locked ? (
        <img
          src={POE_UI.icons.padlock}
          alt="Terkunci"
          draggable={false}
          className="absolute top-1 right-1 w-4 h-4 object-contain opacity-90"
        />
      ) : badgeText ? (
        <span
          className="absolute top-1 right-1 text-[9.5px] kv-tabular font-black leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,1)]"
          style={{ color: tierSpec?.color ?? '#f2cf83' }}
        >
          {badgeText}
        </span>
      ) : null}

      {/* PURE FRAMELESS TRANSPARENT PNG ITEM */}
      <div
        className={`${
          compact ? 'w-14 h-14' : 'w-16 h-16'
        } flex items-center justify-center my-0.5`}
      >
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={title}
            draggable={false}
            className="w-full h-full object-contain transition-transform duration-150 group-hover:scale-105"
          />
        ) : iconNode ? (
          <div className="w-12 h-12 flex items-center justify-center">{iconNode}</div>
        ) : null}
      </div>

      {/* Crisp Title & Subtitle */}
      <div className="w-full min-w-0 mt-0.5">
        <div
          className={`kv-font-display text-[11px] font-bold tracking-wide uppercase leading-tight line-clamp-2 ${
            selected ? 'text-[#fff3cf]' : 'text-[#efe2c8]'
          }`}
        >
          {title}
        </div>
        {locked && lockLabel ? (
          <div className="text-[10px] kv-tabular font-bold text-[#ff8b85] mt-0.5 truncate">
            {lockLabel}
          </div>
        ) : sub ? (
          <div className="text-[10px] kv-tabular text-[#baa78e] mt-0.5 truncate">{sub}</div>
        ) : null}
      </div>

      {children}
    </button>
  );
};

/* ============================================================================
   5. RuneterraKeywordPill (Clean Compact Status Pill)
   ============================================================================ */
export interface RuneterraKeywordPillProps {
  label?: string;
  children?: React.ReactNode;
  tone?: KeywordTone;
  fullWidth?: boolean;
  title?: string;
  className?: string;
}

const PILL_STYLES: Record<KeywordTone, string> = {
  danger: 'bg-[#2c1012]/90 border-[#b43c3a]/75 text-[#ffb4b0]',
  gold: 'bg-[#261c11]/90 border-[#b5894b]/70 text-[#f6dfaa]',
  amber: 'bg-[#2e180a]/90 border-[#d6712b]/75 text-[#ffd4a6]',
  teal: 'bg-[#0c242a]/90 border-[#34aab5]/70 text-[#aef5fa]',
  neutral: 'bg-[#1a1410]/85 border-[#59432d]/60 text-[#cfc0a8]',
};

export const RuneterraKeywordPill: React.FC<RuneterraKeywordPillProps> = ({
  label,
  children,
  tone = 'gold',
  fullWidth = false,
  title,
  className = '',
}) => (
  <span
    title={title}
    className={`inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold kv-tabular tracking-[0.08em] uppercase border leading-snug ${
      fullWidth ? 'w-full justify-start' : ''
    } ${PILL_STYLES[tone]} ${className}`}
  >
    {label ?? children}
  </span>
);

/* ============================================================================
   6. RuneterraProgressBar (Clean Warm Iron Progress Bar)
   ============================================================================ */
export interface RuneterraProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  valueLabel?: string;
  tone?: 'gold' | 'molten' | 'amber' | 'teal' | 'danger';
  size?: 'thin' | 'md';
  className?: string;
}

const BAR_FILLS: Record<NonNullable<RuneterraProgressBarProps['tone']>, string> = {
  gold: 'from-[#8c632b] via-[#d6a756] to-[#f7dfa4]',
  molten: 'from-[#941f18] via-[#e67e35] to-[#fbd176]',
  amber: 'from-[#941f18] via-[#e67e35] to-[#fbd176]',
  teal: 'from-[#125a6b] via-[#3cc2cc] to-[#9ef4fc]',
  danger: 'from-[#6b1414] via-[#cf4640] to-[#ff8b85]',
};

export const RuneterraProgressBar: React.FC<RuneterraProgressBarProps> = ({
  value,
  max = 100,
  label,
  valueLabel,
  tone = 'gold',
  size = 'md',
  className = '',
}) => {
  const pct = Math.max(0, Math.min(100, (value / Math.max(0.0001, max)) * 100));
  return (
    <div className={`space-y-1 ${className}`}>
      {(label || valueLabel) && (
        <div className="flex items-center justify-between text-[10px] kv-tabular">
          {label && <span className="uppercase tracking-wider text-[#baa78e]">{label}</span>}
          {valueLabel && <span className="font-bold text-[#f3e5cc]">{valueLabel}</span>}
        </div>
      )}
      <div
        className={`w-full ${
          size === 'thin' ? 'h-1.5' : 'h-2'
        } bg-[#0e0a08] border border-[#5c452d] overflow-hidden`}
      >
        <div
          className={`h-full bg-gradient-to-r ${BAR_FILLS[tone]} transition-all duration-200`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
   7. RuneterraDialButton (Painted Emblem + Bronze Rune Medallion — NOT text-only!)
   Automatically pairs every primary RPG action (IGNITE, PUMP, STRIKE, QUENCH,
   MINE, SMELT, SKETCH, DRINK, EAT, SLEEP, BUY, DISPLAY, BARTER, SMUGGLE, etc.)
   with its bespoke hand-painted transparent PNG emblem!
   ============================================================================ */
export interface RuneterraDialButtonProps {
  label: string;
  sublabel?: string;
  hotkey?: string;
  iconSrc?: string;
  variant?: 'gold' | 'amber' | 'teal' | 'danger';
  disabled?: boolean;
  active?: boolean;
  onClick?: () => void;
  onPointerDown?: () => void;
  onPointerUp?: () => void;
  onPointerLeave?: () => void;
}

function resolveDialEmblem(label: string): string {
  const u = label.toUpperCase();
  if (u.includes('LOCK') || u.includes('SOLD') || u.includes('NO STM')) return POE_UI.icons.padlock;
  if (u.includes('IGNITE') || u.includes('FIRE')) return POE_UI.actions.ignite;
  if (u.includes('PUMP') || u.includes('BELLOW')) return POE_UI.actions.bellows;
  if (u.includes('STRIKE') || u.includes('HAMMER') || u.includes('UPGRADE')) return POE_UI.actions.strike;
  if (u.includes('QUENCH') || u.includes('SUBMERGE')) return POE_UI.actions.quench;
  if (u.includes('ANVIL') || u.includes('FINISH') || u.includes('FORGE')) return POE_UI.icons.anvil;
  if (u.includes('MINE')) return POE_UI.icons.pickaxe;
  if (u.includes('SMELT') || u.includes('HIRE')) return POE_UI.icons.crucible;
  if (u.includes('MELT COIN') || u.includes('BUY')) return POE_UI.icons.coins;
  if (u.includes('SMUGGLE')) return POE_UI.actions.smuggle;
  if (u.includes('SKETCH') || u.includes('DRAFT') || u.includes('LEARNED')) return POE_UI.actions.sketch;
  if (u.includes('DRINK') || u.includes('ALE')) return POE_UI.actions.ale;
  if (u.includes('EAT') || u.includes('STEW')) return POE_UI.actions.stew;
  if (u.includes('SLEEP') || u.includes('END DAY')) return POE_UI.actions.sleep;
  if (u.includes('PROFILE') || u.includes('TRAIN')) return POE_UI.icons.astrolabe;
  if (u.includes('DISPLAY') || u.includes('UNLIST')) return POE_UI.icons.scales;
  if (u.includes('BARTER') || u.includes('CLAIM') || u.includes('RELIC')) return POE_UI.actions.seal;
  return POE_UI.actions.ignite;
}

export const RuneterraDialButton: React.FC<RuneterraDialButtonProps> = ({
  label,
  sublabel,
  hotkey = 'SPACE',
  iconSrc,
  variant = 'amber',
  disabled = false,
  active = false,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
}) => {
  const emblem = iconSrc ?? resolveDialEmblem(label);
  const coreBg =
    variant === 'teal'
      ? 'radial-gradient(circle at 50% 35%, #247885 0%, #0d2c36 62%, #07141a 100%)'
      : variant === 'danger'
      ? 'radial-gradient(circle at 50% 35%, #8f2222 0%, #3d0d10 62%, #180608 100%)'
      : variant === 'gold'
      ? 'radial-gradient(circle at 50% 35%, #8c6831 0%, #3a2a14 62%, #161009 100%)'
      : 'radial-gradient(circle at 50% 35%, #a8491b 0%, #4d1b0b 62%, #1a0905 100%)';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      className={`relative w-[138px] h-[138px] rounded-full flex flex-col items-center justify-end pb-[18px] select-none transition-transform duration-150 ${
        disabled
          ? 'opacity-45 cursor-not-allowed grayscale'
          : active
          ? 'scale-95 cursor-pointer'
          : 'hover:scale-105 active:scale-95 cursor-pointer'
      }`}
    >
      {/* Forged Radial Core */}
      <span
        aria-hidden="true"
        className="absolute inset-[15px] rounded-full shadow-[inset_0_0_18px_rgba(0,0,0,0.95)]"
        style={{ background: coreBg }}
      />
      {/* LARGE HEROIC HAND-PAINTED ACTION EMBLEM */}
      <img
        src={emblem}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 z-10 w-[82px] h-[82px] object-contain pointer-events-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)]"
      />
      {/* Soft Bottom Gradient Scrim so label stays crisp over the large emblem */}
      <span
        aria-hidden="true"
        className="absolute inset-[15px] z-[11] rounded-full pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, transparent 36%, rgba(12,8,6,0.72) 66%, rgba(10,7,5,0.94) 100%)',
        }}
      />
      {/* Rune-Engraved Bronze Outer Ring */}
      <img
        src={POE_UI.medallionRing}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`absolute inset-0 z-[12] w-full h-full object-contain pointer-events-none ${
          disabled ? '' : active ? 'kv-dial-ring-spin-fast' : ''
        }`}
      />
      {/* Crisp Lower-Third Action Label & Cost */}
      <span className="relative z-20 kv-font-display text-[12px] font-black tracking-[0.14em] uppercase text-[#fff7e2] drop-shadow-[0_2px_4px_rgba(0,0,0,1)] leading-none">
        {label}
      </span>
      {sublabel && (
        <span className="relative z-20 text-[9px] kv-tabular font-bold text-[#f3d68c] mt-0.5 max-w-[90px] truncate drop-shadow-[0_1px_3px_rgba(0,0,0,1)] leading-none">
          {sublabel}
        </span>
      )}
      {hotkey && (
        <span className="relative z-20 mt-1 px-1.5 py-0.5 text-[7.5px] kv-tabular font-bold tracking-widest bg-[#120c09]/95 border border-[#a8844c] text-[#f6dfaa] leading-none">
          {hotkey}
        </span>
      )}
    </button>
  );
};

/* ============================================================================
   8. RuneterraButton (Embossed Tactile Metal Plate + Painted Icon Emblem!)
   ============================================================================ */
export interface RuneterraButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'obsidian' | 'danger' | 'teal';
  size?: 'xs' | 'sm' | 'md';
  iconSrc?: string;
}

const BTN_VARIANTS = {
  gold: 'poe-btn poe-btn-gold',
  obsidian: 'poe-btn poe-btn-iron',
  danger: 'poe-btn poe-btn-crimson',
  teal: 'poe-btn poe-btn-teal',
};

const BTN_SIZES = {
  xs: 'px-2.5 py-1 text-[10px]',
  sm: 'px-3.5 py-1.5 text-[11px]',
  md: 'px-4 py-2 text-[12px]',
};

function inferButtonIcon(children: React.ReactNode): string | null {
  if (typeof children !== 'string') return null;
  const u = children.toUpperCase();
  if (u.includes('TO FORGE') || u.includes('FORGE NEW') || u.includes('ANVIL')) return POE_UI.icons.anvil;
  if (u.includes('TO MINING') || u.includes('MINE')) return POE_UI.icons.pickaxe;
  if (u.includes('SMELT') || u.includes('QUEUE')) return POE_UI.icons.crucible;
  if (u.includes('NEXT DAY') || u.includes('DAWN')) return POE_UI.actions.sun;
  if (u.includes('STUDY')) return POE_UI.actions.book;
  if (u.includes('DRAFT') || u.includes('SKETCH')) return POE_UI.actions.sketch;
  if (u.includes('BLACK MARKET') || u.includes('CARAVAN')) return POE_UI.actions.smuggle;
  if (u.includes('DELIVER') || u.includes('CLAIM') || u.includes('BARTER')) return POE_UI.actions.seal;
  if (u.includes('SELL') || u.includes('BUY') || u.includes('HEAT')) return POE_UI.icons.coins;
  if (u.includes('ENCHANT') || u.includes('INFUSE') || u.includes('SYNC')) return POE_UI.icons.mana;
  if (u.includes('TEMPER') || u.includes('STRIKE')) return POE_UI.actions.strike;
  if (u.includes('QUENCH') || u.includes('ANNEAL')) return POE_UI.actions.quench;
  if (u.includes('QUEST')) return POE_UI.icons.scroll;
  return null;
}

export const RuneterraButton: React.FC<RuneterraButtonProps> = ({
  variant = 'gold',
  size = 'sm',
  iconSrc,
  className = '',
  children,
  ...rest
}) => {
  const autoIcon = iconSrc ?? inferButtonIcon(children);
  return (
    <button
      type="button"
      className={`poe-rivet-btn inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed ${BTN_VARIANTS[variant]} ${BTN_SIZES[size]} ${className}`}
      {...rest}
    >
      {autoIcon && (
        <img
          src={autoIcon}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="w-3.5 h-3.5 object-contain shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
        />
      )}
      {children}
    </button>
  );
};

/* ============================================================================
   9. RuneterraModal & RuneterraTooltip (With Focus Trap)
   ============================================================================ */
export interface RuneterraModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  accent?: RuneterraAccent;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const RuneterraModal: React.FC<RuneterraModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  accent = 'gold',
  maxWidthClass = 'max-w-2xl',
  children,
  footer,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080503]/82 animate-step-enter"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          forgeAudio.playUiFoley('tick');
          onClose();
        }
      }}
    >
      <RuneterraPanel
        title={title}
        subtitle={subtitle}
        accent={accent}
        className={`w-full ${maxWidthClass} max-h-[88vh] p-4`}
        headerRight={
          <button
            type="button"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              onClose();
            }}
            aria-label="Tutup"
            className="poe-btn poe-btn-iron w-7 h-7 flex items-center justify-center text-[15px] leading-none text-[#f3e5cc]"
          >
            ×
          </button>
        }
        footer={footer}
      >
        <div className="flex-1 overflow-y-auto poe-scroll pr-1">{children}</div>
      </RuneterraPanel>
    </div>
  );
};

export interface RuneterraTooltipProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const RuneterraTooltip: React.FC<RuneterraTooltipProps> = ({
  title,
  children,
  className = '',
  style,
}) => (
  <div
    style={style}
    className={`poe-stone-panel pointer-events-none px-3 py-2 text-[11.5px] text-[#f3e5cc] space-y-1 ${className}`}
  >
    {title && (
      <div className="kv-font-display text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#f6dfaa] border-b border-[#8a683a]/40 pb-1">
        {title}
      </div>
    )}
    <div className="text-[#e8dcc4] leading-snug">{children}</div>
  </div>
);
