import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

/* ============================================================================
   01. TOGGLE SQUASH — Spring-sliding switch with knob stretch & settle
   ============================================================================ */

interface SquashToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  size?: 'sm' | 'md';
  id?: string;
  disabled?: boolean;
  className?: string;
}

export const SquashToggle: React.FC<SquashToggleProps> = ({
  checked,
  onChange,
  label,
  size = 'md',
  id,
  disabled = false,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [pulseKey, setPulseKey] = useState(0);

  const dims =
    size === 'sm'
      ? { track: 'w-10 h-5.5 p-[3px]', knob: 'w-4 h-4', travel: 18 }
      : { track: 'w-12 h-6.5 p-[3px]', knob: 'w-5 h-5', travel: 22 };

  const handleToggle = () => {
    if (disabled) return;
    setPulseKey((k) => k + 1);
    onChange(!checked);
  };

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={handleToggle}
      className={`group relative inline-flex items-center shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F34A]/60 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        dims.track
      } ${checked ? 'bg-[#C8F34A]' : 'bg-[#D9DFCE] hover:bg-[#B2CA9E]'} ${className}`}
    >
      <motion.span
        key={pulseKey}
        initial={
          prefersReduced || pulseKey === 0
            ? false
            : {
                x: checked ? 0 : dims.travel,
                scaleX: 1,
                scaleY: 1,
              }
        }
        animate={{
          x: checked ? dims.travel : 0,
          scaleX: prefersReduced || pulseKey === 0 ? 1 : [1, 1.32, 0.93, 1],
          scaleY: prefersReduced || pulseKey === 0 ? 1 : [1, 0.84, 1.05, 1],
        }}
        transition={{
          x: { type: 'spring', stiffness: 520, damping: 30, mass: 0.7 },
          scaleX: { duration: 0.28, times: [0, 0.35, 0.72, 1], ease: 'easeOut' },
          scaleY: { duration: 0.28, times: [0, 0.35, 0.72, 1], ease: 'easeOut' },
        }}
        className={`block rounded-full shadow-[0_1px_3px_rgba(0,31,25,0.3)] ${
          checked ? 'bg-[#001F19]' : 'bg-[#FFFFFF]'
        } ${dims.knob}`}
      />
    </button>
  );
};

/* ============================================================================
   02. HOLD-TO-CONFIRM INTERACTION — Reversible progress fill before execution
   ============================================================================ */

interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  durationMs?: number;
  label?: string;
  holdingLabel?: string;
  icon?: React.ReactNode;
  variant?: 'danger' | 'primary';
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export const HoldToConfirmButton: React.FC<HoldToConfirmButtonProps> = ({
  onConfirm,
  durationMs = 850,
  label = 'Hold to Delete',
  holdingLabel = 'Keep holding...',
  icon,
  variant = 'danger',
  className = '',
  ariaLabel,
  disabled = false,
}) => {
  const prefersReduced = useReducedMotion();
  const progress = useMotionValue(0);
  const [holding, setHolding] = useState(false);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const completedRef = useRef(false);

  const startHold = () => {
    if (disabled || holding) return;
    completedRef.current = false;
    setHolding(true);
    animRef.current?.stop();
    const effectiveDuration = prefersReduced ? 0.25 : durationMs / 1000;
    const remainingFraction = Math.max(0.05, 1 - progress.get());
    animRef.current = animate(progress, 1, {
      duration: effectiveDuration * remainingFraction,
      ease: 'linear',
      onComplete: () => {
        if (!completedRef.current) {
          completedRef.current = true;
          setHolding(false);
          progress.set(0);
          onConfirm();
        }
      },
    });
  };

  const cancelHold = () => {
    if (completedRef.current) return;
    setHolding(false);
    animRef.current?.stop();
    animRef.current = animate(progress, 0, {
      duration: Math.max(0.12, progress.get() * 0.28),
      ease: 'easeOut',
    });
  };

  useEffect(() => {
    return () => animRef.current?.stop();
  }, []);

  const baseStyles =
    variant === 'danger'
      ? 'border border-red-200 bg-[#FFFFFF] text-red-700 hover:border-red-300'
      : 'border border-[#D9DFCE] bg-[#FFFFFF] text-[#001F19] hover:border-[#001F19]/50';

  const fillStyles = variant === 'danger' ? 'bg-red-600/15' : 'bg-[#C8F34A]/45';

  return (
    <button
      type="button"
      aria-label={ariaLabel || label}
      title={`${label} (press and hold)`}
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          cancelHold();
        }
      }}
      onBlur={cancelHold}
      className={`relative overflow-hidden select-none inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-sugo font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-45 ${baseStyles} ${className}`}
    >
      <motion.span
        aria-hidden="true"
        style={{ scaleX: progress, transformOrigin: '0% 50%' }}
        className={`absolute inset-0 pointer-events-none ${fillStyles}`}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {icon}
        <span>{holding ? holdingLabel : label}</span>
      </span>
    </button>
  );
};

/* ============================================================================
   03. MAGNETIC BUTTONS — Desktop pointer-fine outer + label parallax motion
   ============================================================================ */

function useFinePointerEnabled(): boolean {
  const prefersReduced = useReducedMotion();
  const [fine, setFine] = useState(false);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined' || !window.matchMedia) {
      setFine(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFine(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, [prefersReduced]);

  return fine && !prefersReduced;
}

interface MagneticWrapperProps {
  children: React.ReactNode;
  strength?: number;
  labelStrength?: number;
  className?: string;
}

const useMagneticSprings = (enabled: boolean, strength: number, labelStrength: number) => {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawLabelX = useMotionValue(0);
  const rawLabelY = useMotionValue(0);

  const springConfig = { stiffness: 320, damping: 24, mass: 0.55 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);
  const labelX = useSpring(rawLabelX, springConfig);
  const labelY = useSpring(rawLabelY, springConfig);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / Math.max(1, rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / Math.max(1, rect.height / 2);
    const clampedX = Math.max(-1, Math.min(1, relX));
    const clampedY = Math.max(-1, Math.min(1, relY));
    rawX.set(clampedX * strength);
    rawY.set(clampedY * strength);
    rawLabelX.set(clampedX * labelStrength);
    rawLabelY.set(clampedY * labelStrength);
  };

  const onMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    rawLabelX.set(0);
    rawLabelY.set(0);
  };

  return { ref, x, y, labelX, labelY, onMouseMove, onMouseLeave };
};

interface MagneticAnchorProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  strength?: number;
  labelStrength?: number;
  wrapperClassName?: string;
}

export const MagneticLink: React.FC<MagneticAnchorProps> = ({
  children,
  strength = 4.5,
  labelStrength = 7.5,
  wrapperClassName = 'inline-block',
  className = '',
  ...rest
}) => {
  const enabled = useFinePointerEnabled();
  const { ref, x, y, labelX, labelY, onMouseMove, onMouseLeave } = useMagneticSprings(
    enabled,
    strength,
    labelStrength,
  );

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={wrapperClassName}
    >
      <motion.a style={enabled ? { x, y } : undefined} className={className} {...(rest as object)}>
        <motion.span
          style={enabled ? { x: labelX, y: labelY } : undefined}
          className="inline-flex items-center justify-center gap-2.5 w-full"
        >
          {children}
        </motion.span>
      </motion.a>
    </div>
  );
};

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  labelStrength?: number;
  wrapperClassName?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 4,
  labelStrength = 6.5,
  wrapperClassName = 'inline-block',
  className = '',
  ...rest
}) => {
  const enabled = useFinePointerEnabled();
  const { ref, x, y, labelX, labelY, onMouseMove, onMouseLeave } = useMagneticSprings(
    enabled,
    strength,
    labelStrength,
  );

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={wrapperClassName}
    >
      <motion.button
        style={enabled ? { x, y } : undefined}
        className={className}
        {...(rest as object)}
      >
        <motion.span
          style={enabled ? { x: labelX, y: labelY } : undefined}
          className="inline-flex items-center justify-center gap-2"
        >
          {children}
        </motion.span>
      </motion.button>
    </div>
  );
};

/* Keep MagneticWrapper exported cleanly in case custom elements want parallax container */
export const MagneticWrapper: React.FC<MagneticWrapperProps> = ({
  children,
  strength = 4,
  labelStrength = 7,
  className = '',
}) => {
  const enabled = useFinePointerEnabled();
  const { ref, x, y, onMouseMove, onMouseLeave } = useMagneticSprings(
    enabled,
    strength,
    labelStrength,
  );

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={enabled ? { x, y } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* ============================================================================
   05. SKELETON SHIMMER HANDOFF — Mint editorial shimmer blocks
   ============================================================================ */

export const CatalogSkeletonGrid: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="tlb-card p-5 space-y-4">
          <div className="aspect-[4/3] rounded-2xl tlb-shimmer-bar border border-[#D9DFCE]" />
          <div className="space-y-2.5 pt-1">
            <div className="flex justify-between gap-3">
              <div className="h-3 w-28 rounded-full tlb-shimmer-bar" />
              <div className="h-3 w-12 rounded-full tlb-shimmer-bar" />
            </div>
            <div className="flex justify-between gap-3">
              <div className="h-5 w-44 rounded-lg tlb-shimmer-bar" />
              <div className="h-5 w-16 rounded-lg tlb-shimmer-bar" />
            </div>
            <div className="h-3 w-full rounded-full tlb-shimmer-bar" />
            <div className="h-3 w-3/4 rounded-full tlb-shimmer-bar" />
          </div>
          <div className="pt-4 border-t border-[#D9DFCE] flex items-center justify-between">
            <div className="h-3.5 w-20 rounded-full tlb-shimmer-bar" />
            <div className="h-9 w-36 rounded-full tlb-shimmer-bar" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const DirectorySkeletonList: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div className="tlb-card divide-y divide-[#D9DFCE] overflow-hidden" aria-busy="true">
    {Array.from({ length: rows }).map((_, idx) => (
      <div
        key={idx}
        className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="space-y-2.5 flex-1">
          <div className="h-3 w-8 rounded-full tlb-shimmer-bar" />
          <div className="h-7 w-56 max-w-full rounded-lg tlb-shimmer-bar" />
          <div className="h-3.5 w-96 max-w-full rounded-full tlb-shimmer-bar" />
        </div>
        <div className="flex gap-3 shrink-0">
          <div className="h-11 w-32 rounded-full tlb-shimmer-bar" />
          <div className="h-11 w-36 rounded-full tlb-shimmer-bar" />
        </div>
      </div>
    ))}
  </div>
);

export const AdminSkeletonWorkspace: React.FC = () => (
  <div className="space-y-6" aria-busy="true">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="tlb-card p-5 space-y-2.5">
          <div className="h-3 w-24 rounded-full tlb-shimmer-bar" />
          <div className="h-7 w-32 rounded-lg tlb-shimmer-bar" />
        </div>
      ))}
    </div>
    <div className="tlb-card p-6 sm:p-8 space-y-4">
      <div className="h-6 w-52 rounded-lg tlb-shimmer-bar" />
      <div className="h-28 w-full rounded-2xl tlb-shimmer-bar" />
      <div className="h-28 w-full rounded-2xl tlb-shimmer-bar" />
    </div>
  </div>
);

/* ============================================================================
   06. BUTTON-TO-PROGRESS ANIMATION — Smooth inline progress morph
   ============================================================================ */

interface ProgressSubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading: boolean;
  loadingLabel?: string;
}

export const ProgressSubmitButton: React.FC<ProgressSubmitButtonProps> = ({
  loading,
  loadingLabel = 'Processing...',
  children,
  className = '',
  disabled,
  ...rest
}) => {
  return (
    <motion.button
      layout="position"
      disabled={loading || disabled}
      aria-busy={loading}
      className={`relative overflow-hidden inline-flex items-center justify-center ${className}`}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      {...(rest as object)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.16 }}
            className="inline-flex flex-col items-center justify-center gap-1.5"
          >
            <span className="inline-flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
                aria-hidden="true"
              />
              <span>{loadingLabel}</span>
            </span>
            <span className="w-24 h-[2px] rounded-full bg-current/25 tlb-progress-track block">
              <span className="block h-full w-1/2 rounded-full bg-current tlb-progress-runner" />
            </span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center justify-center gap-2"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

/* ============================================================================
   07. ORIGIN-AWARE DROPDOWN MENUS — Scale + fade from trigger origin
   ============================================================================ */

export interface OriginDropdownItem {
  id: string;
  label: string;
  active?: boolean;
  danger?: boolean;
  icon?: React.ReactNode;
  href?: string;
  onSelect: () => void;
}

interface OriginDropdownProps {
  triggerLabel: React.ReactNode;
  items: OriginDropdownItem[];
  align?: 'left' | 'right';
  triggerClassName?: string;
  menuClassName?: string;
  showChevron?: boolean;
  ariaLabel?: string;
}

export const OriginDropdown: React.FC<OriginDropdownProps> = ({
  triggerLabel,
  items,
  align = 'right',
  triggerClassName = '',
  menuClassName = 'w-56',
  showChevron = true,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const originStyle = align === 'right' ? 'top right' : 'top left';
  const alignPosition = align === 'right' ? 'right-0' : 'left-0';

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((p) => !p)}
        className={`inline-flex items-center gap-1.5 cursor-pointer ${triggerClassName}`}
      >
        <span>{triggerLabel}</span>
        {showChevron && (
          <ChevronDown
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.9, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -4 }}
            transition={{ type: 'spring', stiffness: 460, damping: 30, mass: 0.7 }}
            style={{ transformOrigin: originStyle }}
            className={`absolute ${alignPosition} mt-2 z-50 rounded-2xl bg-[#063D30] border border-[#C8F34A]/25 shadow-[0_18px_40px_-10px_rgba(0,31,25,0.55)] p-1.5 space-y-0.5 ${menuClassName}`}
          >
            {items.map((item) =>
              item.href ? (
                <a
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    setOpen(false);
                    item.onSelect();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-sugo font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer text-left ${
                    item.active
                      ? 'bg-[#C8F34A] text-[#001F19]'
                      : item.danger
                        ? 'text-red-300 hover:bg-red-500/15'
                        : 'text-[#F5F4DC] hover:bg-[#001F19] hover:text-[#C8F34A]'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </a>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-sugo font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer text-left ${
                    item.active
                      ? 'bg-[#C8F34A] text-[#001F19]'
                      : item.danger
                        ? 'text-red-300 hover:bg-red-500/15'
                        : 'text-[#F5F4DC] hover:bg-[#001F19] hover:text-[#C8F34A]'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              ),
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ============================================================================
   08. SEARCH EXPAND ANIMATION — Compact button expanding cleanly to input
   ============================================================================ */

interface ExpandableSearchProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

export const ExpandableSearch: React.FC<ExpandableSearchProps> = ({
  value,
  onChange,
  placeholder = 'Search products...',
  ariaLabel = 'Search student merchandise products',
}) => {
  const [expanded, setExpanded] = useState(Boolean(value.trim()));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value.trim()) setExpanded(true);
  }, [value]);

  const handleOpen = () => {
    setExpanded(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleBlur = () => {
    if (!value.trim()) {
      setExpanded(false);
    }
  };

  return (
    <motion.div
      layout
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={`relative flex items-center h-[44px] rounded-full bg-[#FFFFFF] border transition-colors ${
        expanded
          ? 'w-full sm:w-64 lg:w-72 border-[#001F19] shadow-[0_2px_10px_-4px_rgba(0,31,25,0.2)]'
          : 'w-full sm:w-[44px] border-[#D9DFCE] hover:border-[#001F19]'
      }`}
    >
      <motion.button
        type="button"
        layout="position"
        onClick={handleOpen}
        aria-label={expanded ? undefined : ariaLabel}
        aria-expanded={expanded}
        className={`h-[42px] w-[42px] shrink-0 flex items-center justify-center rounded-full text-[#43544B] hover:text-[#001F19] cursor-pointer ${
          expanded ? 'pointer-events-none text-[#001F19]' : ''
        }`}
      >
        <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
      </motion.button>

      <input
        ref={inputRef}
        type="search"
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        onFocus={() => setExpanded(true)}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            if (value) {
              onChange('');
            } else {
              setExpanded(false);
              inputRef.current?.blur();
            }
          }
        }}
        onChange={(e) => onChange(e.target.value)}
        className={`bg-transparent text-sm text-[#001F19] placeholder:text-[#43544B]/75 focus:outline-none transition-opacity duration-150 ${
          expanded ? 'flex-1 min-w-0 pr-3 opacity-100' : 'w-full sm:w-0 sm:opacity-0 sm:pointer-events-none pr-3 sm:pr-0'
        }`}
      />

      <AnimatePresence>
        {expanded && value.length > 0 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.14 }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search query"
            className="mr-1.5 w-7 h-7 rounded-full flex items-center justify-center text-[#43544B] hover:bg-[#F5F4DC] hover:text-[#063D30] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ============================================================================
   10. LIQUID HEART & LIQUID FILL METER — Animated SVG wave liquid reveal
   ============================================================================ */

interface LiquidHeartButtonProps {
  saved: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  label?: string;
  className?: string;
}

export const LiquidHeartButton: React.FC<LiquidHeartButtonProps> = ({
  saved,
  onToggle,
  label = 'Save product to favorites',
  className = '',
}) => {
  const clipId = useId();
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      onClick={onToggle}
      whileTap={prefersReduced ? undefined : { scale: 0.88 }}
      className={`relative w-9 h-9 rounded-full bg-[#FFFFFF]/92 backdrop-blur-xs border border-[#D9DFCE] hover:border-[#001F19] shadow-xs flex items-center justify-center cursor-pointer transition-colors ${className}`}
    >
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 overflow-visible" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <motion.g
            initial={false}
            animate={{ y: saved ? 0 : 24 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <path
              d="M0 4 Q 6 0, 12 4 T 24 4 T 36 4 T 48 4 L 48 28 L 0 28 Z"
              fill="#001F19"
              className="tlb-liquid-wave"
            />
          </motion.g>
        </g>

        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill="none"
          stroke={saved ? '#001F19' : '#43544B'}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    </motion.button>
  );
};

interface LiquidFillBarProps {
  percent: number;
  inverted?: boolean;
  className?: string;
}

export const LiquidFillBar: React.FC<LiquidFillBarProps> = ({
  percent,
  inverted = false,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div
      className={`relative h-2.5 w-full rounded-full overflow-hidden border ${
        inverted ? 'bg-[#FFFFFF]/15 border-[#C8F34A]/25' : 'bg-[#F5F4DC] border-[#D9DFCE]'
      } ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
        className={`relative h-full rounded-full overflow-hidden ${
          inverted ? 'bg-[#C8F34A]' : 'bg-[#001F19]'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30 bg-gradient-to-r from-transparent via-[#FFFFFF] to-transparent tlb-progress-runner"
        />
      </motion.div>
    </div>
  );
};
