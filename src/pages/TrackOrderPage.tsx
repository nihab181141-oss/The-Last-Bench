import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Hash,
  KeyRound,
  PackageCheck,
  Palette,
  Radar,
  Scissors,
  Search,
  ShieldCheck,
  Shirt,
  Sparkles,
  Truck,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AppRoute } from '../components/Layout';
import { ProgressSubmitButton } from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { BRAND_IMAGES } from '../data/foundingCatalog';
import { useFirebase } from '../contexts/FirebaseContext';
import { routeToPath } from '../lib/seo';
import {
  fetchUserOrders,
  fetchUserQuotations,
  lookupOrderTracking,
  toDateLabel,
} from '../services/firestoreService';
import { Order, ORDER_STAGES, OrderTracking, Quotation } from '../types/domain';

const STAGE_ICONS = [
  FileText,
  Palette,
  ClipboardCheck,
  Scissors,
  Shirt,
  Sparkles,
  ShieldCheck,
  Truck,
  PackageCheck,
];

export const TrackOrderPage: React.FC<{ onNavigate?: (route: AppRoute) => void }> = ({
  onNavigate,
}) => {
  const { user, authReady, signInWithGoogle } = useFirebase();
  const [referenceCode, setReferenceCode] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [myQuotations, setMyQuotations] = useState<Quotation[]>([]);

  useEffect(() => {
    if (!authReady || !user) return;
    void Promise.all([fetchUserOrders(user.uid), fetchUserQuotations(user.uid)]).then(
      ([ords, qts]) => {
        setMyOrders(ords);
        setMyQuotations(qts);
      },
    );
  }, [authReady, user]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const res = await lookupOrderTracking(referenceCode, phoneLast4);
      setTracking(res);
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = tracking ? ORDER_STAGES.indexOf(tracking.stage as Order['stage']) : -1;

  return (
    <div className="w-full bg-[#FFFFFF]">
      {/* Full-Bleed Photographic Midnight Masthead */}
      <section className="relative w-full bg-[#001F19] text-[#FFFFFF] overflow-hidden border-b border-[#C8F34A]/15">
        <ResilientImage
          src={BRAND_IMAGES.apparelStudio}
          alt="THE LAST BENCH production studio"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-26"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/88 to-[#001F19]/62"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24 space-y-4 max-w-3xl">
          <TlbDeskLockupSvg variant="dark" className="w-28 sm:w-32 h-auto" />
          <span className="tlb-eyebrow-dark">
            <Radar className="w-3.5 h-3.5" aria-hidden="true" />
            The Last Bench · Live Production Status
          </span>
          <h1
            className="font-serif font-medium text-[#FFFFFF] leading-[1.03] tracking-[-0.03em] text-balance"
            style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.75rem)' }}
          >
            Track your{' '}
            <span className="font-editorial-italic text-[#C8F34A]">batch order.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#D3E5DC] max-w-2xl leading-relaxed">
            Enter your Order Reference Code and the last 4 digits of your registered phone number to
            inspect every production milestone from quote to dispatch.
          </p>
        </div>
      </section>

      {/* Lookup Section */}
      <section className="w-full bg-[#F5F4DC] border-b border-[#D9DFCE]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 space-y-8">
          <form
            onSubmit={handleTrack}
            className="tlb-card-lux p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-5 items-end"
          >
            <div>
              <label className="flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.15em] text-[#063D30] mb-2">
                <Hash className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
                Order Reference Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TLB-26-4821"
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 text-sm tlb-input font-mono uppercase"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.15em] text-[#063D30] mb-2">
                <KeyRound className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
                Phone Last 4 Digits *
              </label>
              <input
                type="text"
                required
                maxLength={4}
                placeholder="e.g. 9421"
                value={phoneLast4}
                onChange={(e) => setPhoneLast4(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-4 py-3 text-sm tlb-input font-mono"
              />
            </div>
            <ProgressSubmitButton
              type="submit"
              loading={loading}
              loadingLabel="Checking Status..."
              className="min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-6 tlb-btn-primary text-[11px] cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Check Order Status</span>
            </ProgressSubmitButton>
          </form>

          {/* Tracking Result */}
          {searched && !loading && (
            tracking ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-[6px] border border-[#D9DFCE] bg-[#FFFFFF] p-6 sm:p-9 space-y-7"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D9DFCE]">
                  <div>
                    <div className="font-mono text-xs text-[#063D30] font-semibold">
                      {tracking.referenceCode}
                    </div>
                    <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] mt-1">
                      {tracking.schoolName}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#43544B] mt-1">
                      {tracking.productSummary} · {tracking.quantity} units
                    </p>
                  </div>
                  <div className="text-left sm:text-right text-xs space-y-1">
                    <div className="font-heading uppercase tracking-[0.14em] font-semibold text-[#063D30]">
                      Stage: {tracking.stage}
                    </div>
                    <div className="text-[#43544B] capitalize">
                      Payment: {tracking.paymentStatus} · Delivery: {tracking.deliveryStatus}
                    </div>
                  </div>
                </div>

                {tracking.stage === 'Cancelled' ? (
                  <p className="text-sm text-red-700 font-medium">
                    This order has been cancelled. Contact our studio desk if you need assistance.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
                    {ORDER_STAGES.map((stage, idx) => {
                      const done = idx <= currentIdx;
                      const StageIcon = STAGE_ICONS[idx % STAGE_ICONS.length];
                      return (
                        <div
                          key={stage}
                          className={`p-3.5 rounded-[14px] border text-xs transition-all ${
                            done
                              ? 'bg-gradient-to-b from-[#063D30] to-[#001F19] text-[#FFFFFF] border-[#C8F34A]/35 shadow-sm'
                              : 'bg-[#FAF9EC] text-[#43544B] border-[#D9DFCE]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-mono text-[10px] opacity-80">0{idx + 1}</span>
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-[#C8F34A]" />
                            ) : (
                              <StageIcon className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                            )}
                          </div>
                          <div className="font-heading font-bold text-[11px] leading-snug">
                            {stage}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FFFFFF] p-7 text-sm text-[#43544B] space-y-3">
                <p>
                  No matching order record found for{' '}
                  <span className="font-mono text-[#001F19] font-semibold">{referenceCode}</span>{' '}
                  with that PIN. Please double-check your Order Reference and phone last 4 digits.
                </p>
                {onNavigate && (
                  <a
                    href={routeToPath('contact')}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('contact');
                    }}
                    className="inline-flex items-center gap-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#063D30] hover:underline"
                  >
                    <span>Need help finding your order? Contact Studio Desk</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )
          )}
        </div>
      </section>

      {/* Pipeline + Editorial Production Preview */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-12">
        {!searched && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.22em] text-[#063D30]">
                  Production Pipeline
                </div>
                <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.08] tracking-[-0.02em]">
                  Nine stages from quote to{' '}
                  <span className="font-editorial-italic text-[#063D30]">delivery.</span>
                </h2>
              </div>
              {onNavigate && (
                <a
                  href={routeToPath('custom-order')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('custom-order');
                  }}
                  className="inline-flex items-center gap-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#063D30] hover:underline"
                >
                  <span>Haven&apos;t ordered yet? Start a Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-3">
              {ORDER_STAGES.map((stage, idx) => {
                const StageIcon = STAGE_ICONS[idx % STAGE_ICONS.length];
                return (
                  <div
                    key={stage}
                    className="group tlb-card-ivory p-4 text-xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="tlb-icon-box-sm">
                        <StageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[10px] text-[#063D30] font-bold">
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="font-heading font-bold text-[#001F19] leading-snug text-[11px]">
                      {stage}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              <div className="aspect-[16/10] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
                <ResilientImage
                  src={BRAND_IMAGES.atelierCraft}
                  alt="Fabric selection and tailoring studio"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[16/10] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
                <ResilientImage
                  src={BRAND_IMAGES.garmentLine}
                  alt="Apparel quality inspection line"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[16/10] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
                <ResilientImage
                  src={BRAND_IMAGES.giftBox}
                  alt="Packaged garments ready for batch delivery"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        )}

        {/* Signed-in Customer History */}
        <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FAF9EC] p-7 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[4px] bg-[#001F19] flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5 text-[#C8F34A]" aria-hidden="true" />
              </div>
              <div>
                <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-[#063D30]">
                  Customer Ledger
                </div>
                <h2 className="font-serif font-medium text-2xl sm:text-3xl text-[#001F19]">
                  Your account orders &amp; quotations
                </h2>
              </div>
            </div>
            {!user && (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 tlb-btn-primary text-[11px] cursor-pointer"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>Sign In to View History</span>
              </button>
            )}
          </div>

          {user && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <div className="space-y-3">
                <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-[#43544B]">
                  Orders ({myOrders.length})
                </h3>
                {myOrders.length === 0 ? (
                  <p className="text-xs text-[#43544B]">No orders placed under this account yet.</p>
                ) : (
                  <div className="space-y-3">
                    {myOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-[4px] border border-[#D9DFCE] bg-[#FFFFFF] p-4 text-xs space-y-1.5"
                      >
                        <div className="flex justify-between font-bold text-[#001F19]">
                          <span className="font-mono">{ord.referenceCode}</span>
                          <span className="font-heading uppercase tracking-[0.1em] text-[#063D30]">
                            {ord.stage}
                          </span>
                        </div>
                        <div className="text-[#43544B]">{ord.productSummary}</div>
                        <div className="flex justify-between text-[#43544B] pt-1 border-t border-[#D9DFCE]/60">
                          <span>{toDateLabel(ord.createdAt)}</span>
                          <span className="font-mono tabular-nums text-[#001F19] font-semibold">
                            ৳{ord.totalBdt.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-[#43544B]">
                  Quotation Requests ({myQuotations.length})
                </h3>
                {myQuotations.length === 0 ? (
                  <p className="text-xs text-[#43544B]">No bulk quotations submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {myQuotations.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-[4px] border border-[#D9DFCE] bg-[#FFFFFF] p-4 text-xs space-y-1.5"
                      >
                        <div className="flex justify-between font-bold text-[#001F19]">
                          <span className="font-mono">{q.referenceCode}</span>
                          <span className="font-heading uppercase tracking-[0.1em] text-[#063D30]">
                            {q.status}
                          </span>
                        </div>
                        <div className="text-[#43544B]">
                          {q.schoolName} · {q.productCategory} ({q.estimatedQuantity} pcs)
                        </div>
                        {q.quotedAmountBdt > 0 && (
                          <div className="font-mono font-bold text-[#063D30] pt-1 border-t border-[#D9DFCE]/60">
                            Quoted: ৳{q.quotedAmountBdt.toLocaleString()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
