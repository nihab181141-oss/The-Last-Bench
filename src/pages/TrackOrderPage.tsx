import React, { useEffect, useState } from 'react';
import { CheckCircle2, PackageCheck, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { AppRoute } from '../components/Layout';
import { ProgressSubmitButton } from '../components/motion/PremiumInteractions';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { useFirebase } from '../contexts/FirebaseContext';
import { routeToPath } from '../lib/seo';
import {
  fetchUserOrders,
  fetchUserQuotations,
  lookupOrderTracking,
  toDateLabel,
} from '../services/firestoreService';
import { Order, ORDER_STAGES, OrderTracking, Quotation } from '../types/domain';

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
    <div className="pt-8 sm:pt-10 space-y-8">
      <div className="tlb-surface-mint p-6 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2.5">
          <TlbStackedCrestSvg className="w-9 h-9 shrink-0 text-[#073D30]" />
          <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
            THE LAST BENCH · LIVE PRODUCTION STATUS
          </span>
        </div>
        <h1
          className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] text-balance"
          style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4rem)' }}
        >
          TRACK YOUR{' '}
          <span className="font-atomic text-[#073D30] inline-block">BATCH ORDER.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#4D5E57] max-w-2xl font-medium">
          Enter your Order Reference Code and the last 4 digits of your registered phone number to
          inspect every production milestone.
        </p>
      </div>

      {/* Secure Lookup Form */}
      <form
        onSubmit={handleTrack}
        className="tlb-card p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
      >
        <div>
          <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16] mb-1.5">
            Order Reference Code *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. TLB-26-4821"
            value={referenceCode}
            onChange={(e) => setReferenceCode(e.target.value.toUpperCase())}
            className="w-full px-3.5 py-2.5 text-sm tlb-input font-mono uppercase"
          />
        </div>
        <div>
          <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16] mb-1.5">
            Phone Last 4 Digits *
          </label>
          <input
            type="text"
            required
            maxLength={4}
            placeholder="e.g. 9421"
            value={phoneLast4}
            onChange={(e) => setPhoneLast4(e.target.value.replace(/[^0-9]/g, ''))}
            className="w-full px-3.5 py-2.5 text-sm tlb-input font-mono"
          />
        </div>
        <ProgressSubmitButton
          type="submit"
          loading={loading}
          loadingLabel="CHECKING STATUS..."
          className="min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>CHECK ORDER STATUS →</span>
        </ProgressSubmitButton>
      </form>

      {/* Tracking Result */}
      {searched && !loading && (
        tracking ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="tlb-card p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D4E5DC]">
              <div>
                <div className="font-mono text-xs text-[#4D5E57]">{tracking.referenceCode}</div>
                <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16] mt-0.5">
                  {tracking.schoolName}
                </h2>
                <p className="text-xs sm:text-sm text-[#4D5E57] mt-1">
                  {tracking.productSummary} · {tracking.quantity} units
                </p>
              </div>
              <div className="text-left sm:text-right text-xs space-y-1">
                <div className="font-sugo uppercase font-bold text-[#073D30]">
                  Stage: {tracking.stage}
                </div>
                <div className="text-[#4D5E57] capitalize">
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
                  return (
                    <div
                      key={stage}
                      className={`p-3 rounded-2xl border text-xs transition-colors ${
                        done
                          ? 'bg-[#073D30] text-[#FFFFFF] border-[#073D30]'
                          : 'bg-[#F2FBF6] text-[#4D5E57] border-[#D4E5DC]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-[10px] tabular-nums">0{idx + 1}</span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#D2EFE0]" />}
                      </div>
                      <div className="font-sugo font-bold leading-tight">{stage}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="tlb-card p-6 text-sm text-[#4D5E57] space-y-3">
            <p>
              No matching order record found for{' '}
              <span className="font-mono text-[#0F1A16]">{referenceCode}</span> with that PIN.
              Please double-check your Order Reference and phone last 4 digits.
            </p>
            {onNavigate && (
              <a
                href={routeToPath('contact')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
                className="inline-block font-sugo text-xs font-bold uppercase text-[#073D30] underline"
              >
                Need help finding your order? Contact Studio Desk →
              </a>
            )}
          </div>
        )
      )}

      {!searched && (
        <div className="tlb-card p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#073D30]">
                PRODUCTION PIPELINE
              </div>
              <h2 className="font-bauhaus uppercase text-xl sm:text-2xl text-[#0F1A16] mt-0.5">
                9 STAGES FROM QUOTE TO DELIVERY
              </h2>
            </div>
            {onNavigate && (
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('custom-order');
                }}
                className="font-sugo text-xs font-bold uppercase text-[#073D30] hover:underline self-start sm:self-auto"
              >
                Haven&apos;t ordered yet? Start a Quote →
              </a>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
            {ORDER_STAGES.map((stage, idx) => (
              <div
                key={stage}
                className="p-3 rounded-xl border border-[#D4E5DC] bg-[#E1F6EA]/60 text-[11px]"
              >
                <div className="font-mono text-[10px] text-[#073D30] font-bold tabular-nums">
                  0{idx + 1}
                </div>
                <div className="font-sugo font-bold text-[#0F1A16] leading-tight mt-1">
                  {stage}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Signed-in Customer History */}
      <div className="tlb-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5 text-[#073D30]" aria-hidden="true" />
            <h2 className="font-sugo uppercase text-xl font-bold text-[#0F1A16]">
              YOUR ACCOUNT ORDERS &amp; QUOTATIONS
            </h2>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="min-h-[42px] px-6 py-2.5 rounded-full font-newmotor text-xs font-bold uppercase tracking-wider tlb-btn-primary cursor-pointer"
            >
              SIGN IN TO VIEW HISTORY
            </button>
          )}
        </div>

        {user && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="font-sugo text-xs font-bold uppercase tracking-wider text-[#4D5E57] mb-3">
                Orders ({myOrders.length})
              </h3>
              {myOrders.length === 0 ? (
                <p className="text-xs text-[#4D5E57]">No orders placed under this account yet.</p>
              ) : (
                <div className="space-y-3">
                  {myOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-4 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-[#0F1A16]">
                        <span className="font-mono">{ord.referenceCode}</span>
                        <span className="font-sugo uppercase text-[#073D30]">{ord.stage}</span>
                      </div>
                      <div className="text-[#4D5E57]">{ord.productSummary}</div>
                      <div className="flex justify-between text-[#4D5E57] pt-1">
                        <span>{toDateLabel(ord.createdAt)}</span>
                        <span className="font-mono tabular-nums text-[#0F1A16] font-semibold">
                          ৳{ord.totalBdt.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-sugo text-xs font-bold uppercase tracking-wider text-[#4D5E57] mb-3">
                Quotation Requests ({myQuotations.length})
              </h3>
              {myQuotations.length === 0 ? (
                <p className="text-xs text-[#4D5E57]">No bulk quotations submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {myQuotations.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-4 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-[#0F1A16]">
                        <span className="font-mono">{q.referenceCode}</span>
                        <span className="font-sugo uppercase text-[#073D30]">{q.status}</span>
                      </div>
                      <div className="text-[#4D5E57]">
                        {q.schoolName} · {q.productCategory} ({q.estimatedQuantity} pcs)
                      </div>
                      {q.quotedAmountBdt > 0 && (
                        <div className="font-mono font-bold text-[#073D30]">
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
    </div>
  );
};
