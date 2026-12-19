import React, { useEffect } from 'react';
import { ArrowRight, Heart, Trash2, X } from 'lucide-react';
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
        className="fixed inset-0 bg-[#0F1A16]/55 backdrop-blur-xs"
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
        className="relative z-10 w-full max-w-md bg-[#FFFFFF] rounded-l-[24px] border-l border-[#D4E5DC] h-[100dvh] flex flex-col overflow-hidden shadow-2xl touch-pan-y"
      >
        {/* Header */}
        <div className="bg-[#073D30] text-[#FFFFFF] px-5 sm:px-6 py-4 flex items-center justify-between border-b border-[#063227] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <TlbStackedCrestSvg className="w-8 h-8 shrink-0 text-[#D2EFE0]" />
            <h2 className="font-ethnocentric text-xs uppercase tracking-[0.12em] truncate">
              Saved ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved items"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#FFFFFF]/25 text-[#FFFFFF] hover:bg-[#0B5241] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {savedProducts.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#E1F6EA] border border-[#D4E5DC] flex items-center justify-center text-[#073D30]">
                <Heart className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <p className="font-atomic uppercase text-2xl text-[#0F1A16]">
                  No Saved Pieces Yet.
                </p>
                <p className="text-xs text-[#4D5E57] max-w-xs mx-auto leading-relaxed">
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
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                <span>Browse Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sugo text-xs font-bold uppercase tracking-[0.08em] text-[#4D5E57]">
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
                    className="flex gap-3.5 p-3.5 rounded-[18px] border border-[#D4E5DC] bg-[#F2FBF6]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product);
                      }}
                      className="w-20 h-20 rounded-[12px] border border-[#D4E5DC] overflow-hidden shrink-0 bg-[#E1F6EA] cursor-pointer"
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
                          <span className="text-[10px] font-sugo font-bold uppercase tracking-[0.08em] text-[#4D5E57] truncate">
                            {product.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveSaved(product.id)}
                            aria-label={`Remove ${product.name} from saved`}
                            className="min-w-[32px] min-h-[32px] -mt-1 -mr-1 rounded-full flex items-center justify-center text-[#4D5E57] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h3 className="font-sugo font-bold uppercase text-base text-[#0F1A16] truncate leading-tight">
                          {product.name}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5">
                        <span className="font-mono text-sm font-bold text-[#073D30] tabular-nums">
                          ৳{product.basePriceBdt.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="min-h-[36px] px-4 py-1.5 rounded-full tlb-btn-primary font-newmotor text-[10px] font-bold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap"
                        >
                          Customize →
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
          <div className="px-5 sm:px-6 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#D4E5DC] bg-[#F2FBF6] shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseShop();
              }}
              className="w-full min-h-[44px] py-3 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
            >
              Continue Exploring Shop
            </button>
          </div>
        )}
      </motion.aside>
    </div>
  );
};
