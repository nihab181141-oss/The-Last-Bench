import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant, durationMs?: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info', durationMs?: number) => {
      const id = nextIdRef.current++;
      const ttl = durationMs ?? (variant === 'error' ? 5000 : 3400);
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      const timer = window.setTimeout(() => {
        dismiss(id);
      }, ttl);
      timersRef.current.set(id, timer);
    },
    [dismiss],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="tlb-no-print fixed z-[90] inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-6 sm:bottom-6 flex flex-col items-center sm:items-end gap-2.5 pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const isSuccess = toast.variant === 'success';
            const isError = toast.variant === 'error';
            const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;
            const toneClass = isSuccess
              ? 'bg-[#001F19] text-[#FFFFFF] border-[#C8F34A]/35'
              : isError
                ? 'bg-[#7F1D1D] text-[#FFFFFF] border-[#991B1B]'
                : 'bg-[#F5F4DC] text-[#001F19] border-[#D9DFCE]';
            const iconClass = isSuccess
              ? 'text-[#C8F34A]'
              : isError
                ? 'text-[#FECACA]'
                : 'text-[#063D30]';
            const closeClass = isSuccess || isError
              ? 'text-[#FFFFFF]/75 hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/10'
              : 'text-[#43544B] hover:text-[#001F19] hover:bg-[#DCEDC1]';

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                role={isError ? 'alert' : 'status'}
                className={`pointer-events-auto w-full sm:w-auto max-w-sm flex items-center gap-3 pl-4 pr-2.5 py-3 rounded-2xl border shadow-[0_14px_32px_-12px_rgba(0,31,25,0.38)] ${toneClass}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} aria-hidden="true" />
                <span className="text-xs sm:text-[13px] font-medium leading-snug flex-1 min-w-0 break-words">
                  {toast.message}
                </span>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className={`min-w-[32px] min-h-[32px] rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${closeClass}`}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {
        // Safe no-op fallback if rendered outside provider
      },
    };
  }
  return ctx;
}
