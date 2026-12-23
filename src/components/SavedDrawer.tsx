import React, { useEffect } from 'react';
import { ArrowRight, Heart, Scissors, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../types/domain';
import { HoldToConfirmButton } from './motion/PremiumInteractions';
import { ResilientImage } from './ResilientImage';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';

interface SavedDrawerProps {
  open: boolean;
  savedIds: string[];
  products: Product[];
  onClose: () => void;
  onRemoveSaved: (productId: string) => void;
  onClearSaved: () => void;
  onSelectProduct: (product: Product) => void;
  onBrowseShop: () => void;
}

export const SavedDrawer: React.FC<SavedDrawerProps> = ({
  open,
  savedIds,
  products,
  onClose,
  onRemoveSaved,
  onClearSaved,
  onSelectProduct,
  onBrowseShop,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const savedProducts = savedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      className="tlb-no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved favorite items"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#02120C]/70 backdrop-blur-xs"
      />

      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 32, stiffness: 340 }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.04, right: 0.45 }}
        onDragEnd={(_, info) => {
          if (info.offset.x > 95 || info.velocity.x > 440) {
            onClose();
          }
        }}
        className="relative z-10 w-full max-w-md bg-[#FFFFFF] border-l border-[#D9DFCE] h-[100dvh] flex flex-col overflow-hidden shadow-2xl touch-pan-y"
      >
        {/* Header */}
        <div className="bg-[#001F19] tlb-bg-grid-dark text-[#FFFFFF] px-5 sm:px-6 py-4 flex items-center justify-between border-b border-[#C8F34A]/18 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <TlbStackedCrestSvg className="w-12 h-12 shrink-0" />
            <div className="min-w-0">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8F34A] inline-flex items-center gap-1.5">
                <Heart className="w-3 h-3" aria-hidden="true" />
                <span>Shortlisted</span>
              </div>
              <h2 className="font-serif font-medium text-xl text-[#FFFFFF] leading-tight truncate">
                Saved <span className="font-mono text-base text-[#C8F34A]">({savedProducts.length})</span>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved items"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] border border-[#FFFFFF]/22 bg-[#FFFFFF]/6 text-[#FFFFFF] hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#FAF9EC]">
          {savedProducts.length === 0 ? (
            <div className="py-16 text-center space-y-5">
              <div className="tlb-icon-box mx-auto !w-16 !h-16 !rounded-[18px]">
                <Heart className="w-7 h-7" strokeWidth={1.7} aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <p className="font-serif font-medium text-3xl text-[#001F19]">
                  No saved pieces yet.
                </p>
                <p className="text-xs text-[#43544B] max-w-xs mx-auto leading-relaxed">
                  Tap the heart icon on any hoodie, tee, or varsity jacket to shortlist favorites
                  for your batch.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseShop();
                }}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Browse Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sugo text-xs font-bold uppercase tracking-[0.08em] text-[#43544B]">
                  {savedProducts.length} {savedProducts.length === 1 ? 'Favorite' : 'Favorites'}{' '}
                  Saved
                </span>
                <HoldToConfirmButton
                  variant="danger"
                  durationMs={800}
                  label="Hold to Clear"
                  holdingLabel="Clearing..."
                  icon={<Trash2 className="w-3 h-3" aria-hidden="true" />}
                  onConfirm={onClearSaved}
                />
              </div>

              <div className="space-y-3">
                {savedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="tlb-card-lux flex gap-3.5 p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product);
                      }}
                      className="w-20 h-20 rounded-[12px] border border-[#D9DFCE] overflow-hidden shrink-0 bg-[#F5F4DC] cursor-pointer"
                      aria-label={`Open ${product.name}`}
                    >
                      <ResilientImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[10px] font-heading font-semibold uppercase tracking-[0.12em] text-[#43544B] truncate">
                            <Tag className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                            {product.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveSaved(product.id)}
                            aria-label={`Remove ${product.name} from saved`}
                            className="min-w-[32px] min-h-[32px] -mt-1 -mr-1 rounded-full flex items-center justify-center text-[#43544B] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h3 className="font-serif font-medium text-lg text-[#001F19] truncate leading-tight mt-0.5">
                          {product.name}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5">
                        <span className="font-mono text-sm font-bold text-[#063D30] tabular-nums">
                          ৳{product.basePriceBdt.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1.5 tlb-btn-primary font-heading text-[10px] font-semibold uppercase tracking-[0.14em] cursor-pointer whitespace-nowrap"
                        >
                          <Scissors className="w-3 h-3" aria-hidden="true" />
                          <span>Customize</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {savedProducts.length > 0 && (
          <div className="px-5 sm:px-6 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#D9DFCE] bg-[#F5F4DC] shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseShop();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-3 tlb-btn-secondary font-heading text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Continue Exploring Shop</span>
            </button>
          </div>
        )}
      </motion.aside>
    </div>
  );
};
