import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { ArrowUp, Plus, Minus, MessageCircle, ChevronRight, Home } from 'lucide-react';

/**
 * ScrollReadingProgress
 * WordPress / Elementor-style top reading progress bar driven by page scroll.
 */
export function ScrollReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[90] pointer-events-none tlb-no-print"
      style={{
        scaleX,
        background: 'linear-gradient(90deg, #39B96B 0%, #C8F34A 60%, #A5C99A 100%)',
      }}
    />
  );
}

/**
 * BackToTopProgressButton
 * Floating circular scroll-to-top button with SVG scroll-percentage progress ring.
 */
export function BackToTopProgressButton() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
      setVisible(scrollTop > 420);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={handleClick}
          aria-label="Scroll back to top"
          initial={{ opacity: 0, scale: 0.75, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.75, y: 16 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-[75] w-12 h-12 rounded-full bg-[#022C23]/95 text-[#F5F4DC] border border-[#C8F34A]/30 shadow-[0_12px_32px_-8px_rgba(0,31,25,0.65)] backdrop-blur-md flex items-center justify-center cursor-pointer hover:bg-[#063D30] hover:text-[#C8F34A] transition-colors tlb-no-print"
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            className="absolute inset-0 -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="rgba(165,201,154,0.22)"
              strokeWidth="2.5"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="#C8F34A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <ArrowUp className="w-4 h-4 relative z-10" strokeWidth={2.25} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/**
 * FloatingWhatsAppButton
 * Classic WordPress-style quick WhatsApp action button anchored bottom-left.
 */
export function FloatingWhatsAppButton({ whatsappNumber }: { whatsappNumber?: string }) {
  const digits = (whatsappNumber || '8801700000000').replace(/[^\d]/g, '');
  if (!digits) return null;
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    'Hello The Last Bench, I would like to inquire about custom merchandise.'
  )}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.6, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="fixed bottom-5 left-5 z-[75] inline-flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-[#39B96B] text-[#001F19] font-semibold text-xs tracking-wide shadow-[0_14px_34px_-10px_rgba(0,31,25,0.65)] border border-[#C8F34A]/50 hover:bg-[#C8F34A] transition-colors tlb-no-print"
    >
      <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#001F19] text-[#C8F34A]">
        <MessageCircle className="w-3.5 h-3.5" strokeWidth={2.2} />
        <span className="wp-ping-dot absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#C8F34A]" />
      </span>
      <span className="hidden sm:inline font-mono uppercase tracking-[0.1em] text-[11px]">
        WhatsApp Us
      </span>
    </motion.a>
  );
}

/**
 * WpReveal
 * Elementor Pro-inspired scroll entrance animation block.
 */
export type WpRevealVariant = 'fade-up' | 'fade-left' | 'fade-right' | 'zoom-in' | 'flip-up';

const REVEAL_VARIANTS: Record<
  WpRevealVariant,
  { hidden: Record<string, number>; visible: Record<string, number> }
> = {
  'fade-up': {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0 },
  },
  'fade-left': {
    hidden: { opacity: 0, x: -32 },
    visible: { opacity: 1, x: 0 },
  },
  'fade-right': {
    hidden: { opacity: 0, x: 32 },
    visible: { opacity: 1, x: 0 },
  },
  'zoom-in': {
    hidden: { opacity: 0, scale: 0.94 },
    visible: { opacity: 1, scale: 1 },
  },
  'flip-up': {
    hidden: { opacity: 0, y: 22, rotateX: 12 },
    visible: { opacity: 1, y: 0, rotateX: 0 },
  },
};

export function WpReveal({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 0.65,
  className = '',
}: {
  children: React.ReactNode;
  variant?: WpRevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const chosen = REVEAL_VARIANTS[variant];
  return (
    <motion.div
      initial={chosen.hidden}
      whileInView={chosen.visible}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      style={variant === 'flip-up' ? { transformPerspective: 900 } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * WpAccordion
 * Gutenberg / Elementor-style smooth FAQ Accordion block.
 */
export interface WpAccordionItem {
  id: string;
  question: string;
  answer: string;
  tag?: string;
}

export function WpAccordion({
  items,
  tone = 'light',
  defaultOpenIndex = 0,
}: {
  items: WpAccordionItem[];
  tone?: 'light' | 'dark';
  defaultOpenIndex?: number | null;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  const isDark = tone === 'dark';

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.id}
            className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
              isDark
                ? isOpen
                  ? 'bg-[#063D30] border-[#C8F34A]/45 shadow-[0_20px_48px_-24px_rgba(0,0,0,0.65)]'
                  : 'bg-[#022C23]/80 border-[#A5C99A]/18 hover:border-[#C8F34A]/30'
                : isOpen
                ? 'bg-white border-[#063D30]/28 shadow-[0_20px_44px_-22px_rgba(0,31,25,0.2)]'
                : 'bg-white/80 border-[#063D30]/12 hover:border-[#063D30]/25'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full px-5 sm:px-7 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`font-mono text-[11px] font-semibold tracking-wider shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                    isDark
                      ? isOpen
                        ? 'bg-[#C8F34A] text-[#001F19]'
                        : 'bg-[#001F19]/60 text-[#A5C99A]'
                      : isOpen
                      ? 'bg-[#063D30] text-[#C8F34A]'
                      : 'bg-[#F5F4DC] text-[#063D30]'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3
                    className={`font-display text-lg sm:text-xl leading-snug tracking-tight ${
                      isDark ? 'text-[#F5F4DC]' : 'text-[#001F19]'
                    }`}
                  >
                    {item.question}
                  </h3>
                  {item.tag && (
                    <p
                      className={`font-mono text-[10px] uppercase tracking-[0.14em] mt-1 ${
                        isDark ? 'text-[#A5C99A]/80' : 'text-[#063D30]/60'
                      }`}
                    >
                      {item.tag}
                    </p>
                  )}
                </div>
              </div>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.25 }}
                className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center border transition-colors ${
                  isDark
                    ? isOpen
                      ? 'bg-[#C8F34A] border-[#C8F34A] text-[#001F19]'
                      : 'border-[#A5C99A]/30 text-[#C8F34A]'
                    : isOpen
                    ? 'bg-[#063D30] border-[#063D30] text-[#C8F34A]'
                    : 'border-[#063D30]/18 text-[#063D30]'
                }`}
              >
                {isOpen ? (
                  <Minus className="w-4 h-4" strokeWidth={2.2} />
                ) : (
                  <Plus className="w-4 h-4" strokeWidth={2.2} />
                )}
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={`px-5 sm:px-7 pb-6 pt-1 pl-[4.25rem] sm:pl-[4.75rem] text-sm sm:text-[15px] leading-relaxed ${
                      isDark ? 'text-[#F5F4DC]/80' : 'text-[#202823]/80'
                    }`}
                  >
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/**
 * WpBreadcrumbs
 * Clean Yoast / WordPress-style breadcrumb bar for subpages.
 */
export function WpBreadcrumbs({
  currentLabel,
  parentLabel,
  onNavigateHome,
  onNavigateParent,
  tone = 'dark',
}: {
  currentLabel: string;
  parentLabel?: string;
  onNavigateHome: () => void;
  onNavigateParent?: () => void;
  tone?: 'dark' | 'light';
}) {
  const isDark = tone === 'dark';
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] ${
        isDark ? 'text-[#A5C99A]/85' : 'text-[#063D30]/65'
      }`}
    >
      <button
        type="button"
        onClick={onNavigateHome}
        className={`inline-flex items-center gap-1.5 cursor-pointer wp-link-underline ${
          isDark ? 'hover:text-[#C8F34A]' : 'hover:text-[#001F19]'
        }`}
      >
        <Home className="w-3.5 h-3.5" strokeWidth={2} />
        Home
      </button>
      {parentLabel && (
        <>
          <ChevronRight className="w-3.5 h-3.5 opacity-55" />
          {onNavigateParent ? (
            <button
              type="button"
              onClick={onNavigateParent}
              className={`cursor-pointer wp-link-underline ${
                isDark ? 'hover:text-[#C8F34A]' : 'hover:text-[#001F19]'
              }`}
            >
              {parentLabel}
            </button>
          ) : (
            <span>{parentLabel}</span>
          )}
        </>
      )}
      <ChevronRight className="w-3.5 h-3.5 opacity-55" />
      <span className={isDark ? 'text-[#C8F34A]' : 'text-[#001F19] font-semibold'}>
        {currentLabel}
      </span>
    </nav>
  );
}

/**
 * WpDivider
 * Subtle Elementor-style horizontal decorative rule.
 */
export function WpDivider({
  tone = 'light',
  className = '',
}: {
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`wp-divider-accent ${
        tone === 'dark' ? 'wp-divider-dark' : 'wp-divider-light'
      } ${className}`}
    />
  );
}
