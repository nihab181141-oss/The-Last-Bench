import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Gift,
  Hash,
  KeyRound,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useFirebase } from '../contexts/FirebaseContext';
import { submitOrder, validateCoupon } from '../services/firestoreService';
import { CartItem, Coupon, Order, SiteSettings } from '../types/domain';
import { HoldToConfirmButton, ProgressSubmitButton } from './motion/PremiumInteractions';
import { ResilientImage } from './ResilientImage';
import { TlbDeskLockupSvg } from './TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';
import { useToast } from './ToastProvider';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: SiteSettings;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onBrowseShop?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseShop,
}) => {
  const { showToast } = useToast();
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
      showToast(`Order ${result.order.referenceCode} logged!`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit order inquiry.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#02120C]/70 backdrop-blur-xs"
      />
      <motion.div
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
        className="relative z-10 w-full max-w-lg bg-[#FFFFFF] border-l border-[#D9DFCE] h-[100dvh] flex flex-col overflow-hidden shadow-2xl touch-pan-y"
      >
        <div className="bg-[#001F19] tlb-bg-grid-dark text-[#FFFFFF] px-5 sm:px-6 py-4 flex items-center justify-between border-b border-[#C8F34A]/18 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <TlbStackedCrestSvg className="w-12 h-12 shrink-0" />
            <div className="min-w-0">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8F34A] inline-flex items-center gap-1.5">
                <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                <span>Your Selection</span>
              </div>
              <h2 className="font-serif font-medium text-xl text-[#FFFFFF] leading-tight truncate">
                Bag <span className="font-mono text-base text-[#C8F34A]">({totalQty})</span>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] border border-[#FFFFFF]/22 bg-[#FFFFFF]/6 text-[#FFFFFF] hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-6 bg-[#FAF9EC]">
          {confirmedOrder ? (
            <div className="tlb-card-ivory p-6 space-y-4">
              <TlbDeskLockupSvg variant="light" className="w-32 sm:w-36 h-auto" />
              <div className="flex items-center gap-2.5 text-[#063D30] font-serif font-medium text-2xl sm:text-3xl">
                <span className="tlb-icon-box-dark !w-9 !h-9 !rounded-[10px] shrink-0">
                  <CheckCircle2 className="w-4.5 h-4.5" aria-hidden="true" />
                </span>
                <span>Order reservation logged</span>
              </div>
              <p className="text-xs text-[#43544B] leading-relaxed">
                Your order inquiry is registered in the TLB production queue. Save your reference
                and PIN below to track every milestone.
              </p>
              <div className="tlb-card-lux p-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#43544B] inline-flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                    Order Reference
                  </span>
                  <span className="font-mono font-bold text-[#001F19]">
                    {confirmedOrder.referenceCode}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#43544B] inline-flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                    Tracking PIN (Phone Last 4)
                  </span>
                  <span className="font-mono font-bold text-[#001F19]">
                    {confirmedOrder.trackingPin}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#D9DFCE]">
                  <span className="text-[#43544B] font-medium">Reserved Total</span>
                  <span className="font-mono font-bold text-sm text-[#063D30]">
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
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Done</span>
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-5">
              <div className="tlb-icon-box mx-auto !w-16 !h-16 !rounded-[18px]">
                <ShoppingBag className="w-7 h-7" strokeWidth={1.7} aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <p className="font-serif font-medium text-3xl text-[#001F19]">
                  Your bag is empty.
                </p>
                <p className="text-xs text-[#43544B] max-w-xs mx-auto leading-relaxed">
                  Configure hoodies, varsity jackets, or batch tees from the catalog to add items.
                </p>
              </div>
              {onBrowseShop && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBrowseShop();
                  }}
                  className="min-h-[46px] inline-flex items-center gap-2 px-7 py-3 tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Browse Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sugo text-xs font-bold uppercase tracking-[0.08em] text-[#43544B]">
                  {items.length} {items.length === 1 ? 'Selection' : 'Selections'} in Bag
                </span>
                <HoldToConfirmButton
                  variant="danger"
                  durationMs={800}
                  label="Hold to Clear"
                  holdingLabel="Clearing..."
                  icon={<Trash2 className="w-3 h-3" aria-hidden="true" />}
                  onConfirm={onClearCart}
                />
              </div>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex gap-4 p-4 rounded-[16px] border border-[#D9DFCE] bg-[#FFFFFF]"
                  >
                    <div className="w-20 h-20 rounded-[12px] border border-[#D9DFCE] overflow-hidden shrink-0 bg-[#F5F4DC]">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sugo font-bold uppercase text-base text-[#001F19] truncate">
                          {item.productName}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label="Remove item"
                          className="min-w-[36px] min-h-[36px] -mt-1 -mr-1 rounded-full flex items-center justify-center text-[#43544B] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#43544B] mt-0.5">
                        {item.size} · {item.color} · {item.customization.printMethod}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-full border border-[#D9DFCE] bg-[#FFFFFF] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, -1)}
                            aria-label="Decrease quantity"
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#001F19] hover:bg-[#F5F4DC] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums text-[#001F19]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, 1)}
                            aria-label="Increase quantity"
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#001F19] hover:bg-[#F5F4DC] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#001F19] tabular-nums">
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
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#063D30] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      type="text"
                      placeholder="Promo / Coupon Code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs tlb-input font-mono uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleApplyCoupon()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 tlb-btn-secondary font-heading text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Apply</span>
                  </button>
                </div>
                {couponMessage && <p className="text-xs text-[#063D30] font-medium">{couponMessage}</p>}
              </div>

              {settings.enableDirectCheckout ? (
                <form
                  onSubmit={handleCheckout}
                  className="space-y-3.5 pt-4 border-t border-[#D9DFCE]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                      <Truck className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-serif font-medium text-xl text-[#001F19]">
                      Delivery &amp; reservation details
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-[#063D30]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        type="text"
                        required
                        placeholder="Full Name *"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 text-xs tlb-input"
                      />
                    </div>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-[#063D30]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        type="email"
                        required
                        placeholder="Email Address *"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 text-xs tlb-input"
                      />
                    </div>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-[#063D30]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        type="tel"
                        required
                        placeholder="Phone / WhatsApp *"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 text-xs tlb-input"
                      />
                    </div>
                    <div className="relative">
                      <Building2 className="w-3.5 h-3.5 text-[#063D30]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        type="text"
                        required
                        placeholder="School / Institution *"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 text-xs tlb-input"
                      />
                    </div>
                  </div>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-[#063D30]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      type="text"
                      required
                      placeholder="Full Delivery Address *"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs tlb-input"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="relative">
                      <CreditCard className="w-3.5 h-3.5 text-[#063D30]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as Order['paymentMethod'])}
                        className="w-full pl-9 pr-3.5 py-2.5 text-xs tlb-input"
                      >
                        <option value="bkash_ready">bKash Merchant (Invoice Ready)</option>
                        <option value="nagad_ready">Nagad Merchant (Invoice Ready)</option>
                        <option value="bank_transfer">Bank Transfer / Cheque</option>
                        <option value="cod">Cash on Delivery</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Referral Code (Optional)"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                      className="px-3.5 py-2.5 text-xs tlb-input font-mono uppercase"
                    />
                  </div>

                  <div className="tlb-card-dark p-4 space-y-2 text-xs text-[#FFFFFF]">
                    <div className="flex justify-between">
                      <span className="text-[#D3E5DC]">Subtotal ({totalQty} units)</span>
                      <span className="font-mono tabular-nums font-medium">
                        ৳{subtotalBdt.toLocaleString()}
                      </span>
                    </div>
                    {discountBdt > 0 && (
                      <div className="flex justify-between text-[#C8F34A] font-medium">
                        <span>Discount</span>
                        <span className="font-mono tabular-nums">
                          -৳{discountBdt.toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#D3E5DC]">Delivery (Free above ৳5,000)</span>
                      <span className="font-mono tabular-nums font-medium text-[#C8F34A]">
                        {deliveryChargeBdt === 0 ? 'FREE' : `৳${deliveryChargeBdt}`}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-sm pt-2 border-t border-[#FFFFFF]/15">
                      <span>Estimated Total</span>
                      <span className="font-mono tabular-nums text-[#C8F34A]">৳{totalBdt.toLocaleString()}</span>
                    </div>
                  </div>

                  {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

                  <ProgressSubmitButton
                    type="submit"
                    loading={submitting}
                    loadingLabel="Logging Reservation..."
                    className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 py-3.5 tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Confirm Order Reservation</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </ProgressSubmitButton>
                </form>
              ) : (
                <p className="text-xs tlb-card-lux text-[#43544B] p-4">
                  Direct checkout is paused. Please submit a Custom Bulk Order inquiry.
                </p>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
