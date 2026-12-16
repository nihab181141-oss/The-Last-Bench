import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { submitOrder, validateCoupon } from '../services/firestoreService';
import { CartItem, Coupon, Order, SiteSettings } from '../types/domain';
import { ResilientImage } from './ResilientImage';
import { TlbDeskLockupSvg } from './TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: SiteSettings;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const { user } = useFirebase();
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('bkash_ready');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    referenceCode: string;
    trackingPin: string;
    totalBdt: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const subtotalBdt = items.reduce((sum, item) => sum + item.unitPriceBdt * item.quantity, 0);
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryChargeBdt = items.length === 0 ? 0 : subtotalBdt >= 5000 ? 0 : 120;

  let discountBdt = 0;
  if (appliedCoupon && subtotalBdt >= appliedCoupon.minOrderBdt) {
    discountBdt =
      appliedCoupon.discountType === 'percent'
        ? Math.round(subtotalBdt * (appliedCoupon.value / 100))
        : appliedCoupon.value;
    discountBdt = Math.min(subtotalBdt, discountBdt);
  }
  const totalBdt = Math.max(0, subtotalBdt - discountBdt) + deliveryChargeBdt;

  const handleApplyCoupon = async () => {
    setCouponMessage('');
    if (!couponInput.trim()) return;
    const found = await validateCoupon(couponInput);
    if (!found) {
      setAppliedCoupon(null);
      setCouponMessage('Coupon code not found or inactive.');
      return;
    }
    if (subtotalBdt < found.minOrderBdt) {
      setAppliedCoupon(null);
      setCouponMessage(
        `Minimum order ৳${found.minOrderBdt.toLocaleString()} required for ${found.code}.`,
      );
      return;
    }
    setAppliedCoupon(found);
    setCouponMessage(`Applied ${found.code}: ${found.description}`);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (items.length === 0) return;
    if (
      !customerName.trim() ||
      !customerEmail.trim() ||
      customerPhone.trim().length < 6 ||
      !schoolName.trim() ||
      shippingAddress.trim().length < 4
    ) {
      setErrorMsg(
        'Please enter your name, email, valid phone number, school name, and delivery address.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const productSummary = items
        .map((i) => `${i.productName} (${i.size}, ${i.color}) x${i.quantity}`)
        .join('; ');
      const sizeBreakdown = items.map((i) => `${i.size}:${i.quantity}`).join(', ');
      const customizationDetails = items
        .map(
          (i) =>
            `${i.productName} [${i.customization.printMethod}] School:${
              i.customization.schoolName || schoolName
            } Batch:${i.customization.batchName} ${i.customization.batchYear} Name:${
              i.customization.studentName
            } Roll:${i.customization.rollNumber} Art:${i.customization.artworkFileName}`,
        )
        .join(' | ');

      const result = await submitOrder({
        userId: user?.uid || 'guest',
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        schoolName,
        productSummary,
        category: items[0].category,
        quantity: totalQty,
        sizeBreakdown,
        customizationDetails,
        subtotalBdt,
        discountBdt,
        deliveryChargeBdt,
        couponCode: appliedCoupon?.code || '',
        paymentMethod,
        referralCode,
        notes: settings.preLaunchMode ? 'Submitted during TLB Pre-Launch Cohort' : '',
      });

      setConfirmedOrder({
        referenceCode: result.order.referenceCode,
        trackingPin: result.trackingPin,
        totalBdt: result.order.totalBdt,
      });
      onClearCart();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit order inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-lg bg-[#FAF7EC] rounded-l-3xl border-l-4 border-[#111111] h-full flex flex-col overflow-hidden shadow-2xl">
        <div className="ink-texture text-[#F2EEDB] px-6 py-4 flex items-center justify-between border-b-2 border-[#000000]">
          <div className="flex items-center gap-3">
            <TlbStackedCrestSvg className="w-8 h-8 shrink-0 text-[#D6B99A]" />
            <h2 className="font-ethnocentric text-xs uppercase tracking-[0.12em]">
              THE LAST BENCH · Bag ({totalQty})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-2 rounded-full border-2 border-[#F2EEDB]/40 text-[#F2EEDB] hover:bg-[#123D32] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="rounded-3xl bg-[#F2EEDB] playful-card p-6 space-y-4">
              <TlbDeskLockupSvg className="w-36 h-auto text-[#123D32]" />
              <div className="flex items-center gap-2 text-[#123D32] font-bauhaus uppercase text-2xl">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>Order Reservation Logged</span>
              </div>
              <p className="text-xs text-[#111111]/80 leading-relaxed">
                Your order inquiry is registered in the TLB production queue. Save your reference
                and PIN below to track every milestone.
              </p>
              <div className="rounded-2xl bg-white border-2 border-[#111111] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#555555]">Order Reference</span>
                  <span className="font-mono font-bold text-[#111111]">
                    {confirmedOrder.referenceCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555555]">Tracking PIN (Phone Last 4)</span>
                  <span className="font-mono font-bold text-[#111111]">
                    {confirmedOrder.trackingPin}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555555]">Reserved Total</span>
                  <span className="font-mono font-bold text-[#111111]">
                    ৳{confirmedOrder.totalBdt.toLocaleString()}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="w-full py-3.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer"
              >
                DONE
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-atomic uppercase text-2xl sm:text-3xl text-[#111111]">
                Your Bag Is Empty.
              </p>
              <p className="text-xs text-[#555555] max-w-xs mx-auto">
                Configure hoodies, varsity jackets, or batch tees from the catalog to add items.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex gap-4 p-3.5 rounded-2xl border-2 border-[#111111] bg-[#F2EEDB] shadow-[3px_3px_0px_#111111]"
                  >
                    <div className="w-20 h-20 rounded-xl border-2 border-[#111111] overflow-hidden shrink-0 bg-[#E7E1CC]">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sugo font-bold uppercase text-base text-[#111111] truncate">
                          {item.productName}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label="Remove item"
                          className="text-[#777777] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#777777] mt-0.5">
                        {item.size} · {item.color} · {item.customization.printMethod}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-full border border-[#111111]/20 bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 px-2.5 text-[#111111] hover:bg-[#F2EEDB] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 px-2.5 text-[#111111] hover:bg-[#F2EEDB] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#111111] tabular-nums">
                          ৳{(item.unitPriceBdt * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Promo / Coupon Code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 font-mono uppercase focus:outline-none focus:border-[#123D32]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleApplyCoupon()}
                    className="px-5 py-2.5 rounded-full font-sugo text-xs font-bold uppercase tracking-wider border-2 border-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponMessage && <p className="text-xs text-[#123D32]">{couponMessage}</p>}
              </div>

              {settings.enableDirectCheckout ? (
                <form
                  onSubmit={handleCheckout}
                  className="space-y-3 pt-4 border-t-2 border-[#111111]/15"
                >
                  <h3 className="font-bauhaus text-base uppercase tracking-[0.04em] text-[#111111]">
                    Delivery &amp; Reservation Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address *"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone / WhatsApp *"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="School / Institution *"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Full Delivery Address *"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as Order['paymentMethod'])}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                    >
                      <option value="bkash_ready">bKash Merchant (Invoice Ready)</option>
                      <option value="nagad_ready">Nagad Merchant (Invoice Ready)</option>
                      <option value="bank_transfer">Bank Transfer / Cheque</option>
                      <option value="cod">Cash on Delivery</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Referral Code (Optional)"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 font-mono uppercase focus:outline-none focus:border-[#123D32]"
                    />
                  </div>

                  <div className="rounded-2xl border border-[#111111]/12 bg-[#F2EEDB] p-4 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span>Subtotal ({totalQty} units)</span>
                      <span className="font-mono tabular-nums">৳{subtotalBdt.toLocaleString()}</span>
                    </div>
                    {discountBdt > 0 && (
                      <div className="flex justify-between text-[#123D32]">
                        <span>Discount</span>
                        <span className="font-mono tabular-nums">-৳{discountBdt.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Delivery (Free above ৳5,000)</span>
                      <span className="font-mono tabular-nums">
                        {deliveryChargeBdt === 0 ? 'FREE' : `৳${deliveryChargeBdt}`}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-sm pt-2 border-t border-[#111111]/15">
                      <span>Estimated Total</span>
                      <span className="font-mono tabular-nums">৳{totalBdt.toLocaleString()}</span>
                    </div>
                  </div>

                  {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer"
                  >
                    {submitting ? 'SUBMITTING...' : 'CONFIRM ORDER RESERVATION →'}
                  </button>
                </form>
              ) : (
                <p className="text-xs rounded-2xl border border-[#111111]/15 p-4">
                  Direct checkout is paused. Please submit a Custom Bulk Order inquiry.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
