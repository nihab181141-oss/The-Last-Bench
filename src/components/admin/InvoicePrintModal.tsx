import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FileText, Printer, X } from 'lucide-react';
import { motion } from 'motion/react';
import { toDateLabel } from '../../services/firestoreService';
import { Order, Quotation, SiteSettings } from '../../types/domain';
import { TlbDeskLockupSvg } from '../TlbDeskLockupSvg';

export type PrintDocumentTarget =
  | { type: 'order'; data: Order }
  | { type: 'quotation'; data: Quotation };

interface InvoicePrintModalProps {
  target: PrintDocumentTarget | null;
  settings: SiteSettings;
  onClose: () => void;
}

const PAYMENT_LABELS: Record<Order['paymentMethod'], string> = {
  bkash_ready: 'bKash Merchant',
  nagad_ready: 'Nagad Merchant',
  bank_transfer: 'Bank Transfer / Cheque',
  cod: 'Cash on Delivery',
};

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({
  target,
  settings,
  onClose,
}) => {
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target || typeof document === 'undefined') return null;

  const isOrder = target.type === 'order';
  const docTitle = isOrder ? 'ORDER INVOICE' : 'CUSTOM QUOTATION';
  const refCode = target.data.referenceCode;
  const createdLabel = toDateLabel(target.data.createdAt);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="tlb-print-overlay fixed inset-0 z-[80] bg-[#001F19]/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${docTitle} ${refCode}`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-[24px] bg-[#FFFFFF] border border-[#D9DFCE] shadow-[0_28px_70px_-18px_rgba(0,31,25,0.5)] overflow-hidden"
      >
        {/* Non-print Action Bar */}
        <div className="tlb-no-print bg-[#001F19] tlb-bg-grid-dark text-[#FFFFFF] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0 border-b border-[#C8F34A]/18">
          <div className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8F34A] truncate">
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{docTitle} · {refCode}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-1.5 tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] border border-[#FFFFFF]/25 bg-[#FFFFFF]/6 text-[#FFFFFF] hover:bg-[#C8F34A] hover:text-[#001F19] hover:border-[#C8F34A] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="tlb-print-sheet flex-1 overflow-y-auto bg-[#FFFFFF] p-6 sm:p-10 space-y-7 text-[#001F19]">
          {/* Letterhead */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-6 border-b-2 border-[#001F19]">
            <div className="space-y-2.5">
              <TlbDeskLockupSvg variant="light" className="w-24 sm:w-28 h-auto" />
              <div className="text-xs text-[#43544B] space-y-0.5">
                <p className="font-semibold text-[#001F19]">THE LAST BENCH (TLB)</p>
                <p>Student Lifestyle &amp; Custom Institutional Merchandise</p>
                <p>Dhaka, Bangladesh</p>
                {settings.contactEmail && <p>{settings.contactEmail}</p>}
                {settings.whatsappNumber && (
                  <p className="font-mono">WhatsApp: {settings.whatsappNumber}</p>
                )}
              </div>
            </div>

            <div className="sm:text-right space-y-1.5">
              <div className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-[#063D30]">
                {docTitle}
              </div>
              <div className="font-mono text-xl font-bold text-[#001F19] tabular-nums">
                {refCode}
              </div>
              <div className="text-xs text-[#43544B]">Issued: {createdLabel}</div>
              {isOrder ? (
                <div className="flex sm:justify-end flex-wrap gap-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider">
                  <span className="px-2.5 py-1 rounded-[3px] border border-[#063D30]/30 bg-[#F5F4DC] text-[#063D30]">
                    Stage: {target.data.stage}
                  </span>
                  <span className="px-2.5 py-1 rounded-[3px] border border-[#D9DFCE] bg-[#FFFFFF] text-[#001F19]">
                    Payment: {target.data.paymentStatus}
                  </span>
                </div>
              ) : (
                <div className="flex sm:justify-end pt-1 text-[10px] font-bold uppercase tracking-wider">
                  <span className="px-2.5 py-1 rounded-[3px] border border-[#063D30]/30 bg-[#F5F4DC] text-[#063D30]">
                    Status: {target.data.status}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Client / Institution Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-1.5">
              <div className="font-sugo font-bold uppercase tracking-[0.1em] text-[#43544B]">
                {isOrder ? 'Bill & Ship To' : 'Prepared For'}
              </div>
              <p className="font-bold text-sm text-[#001F19]">{target.data.schoolName}</p>
              <p className="font-semibold text-[#001F19]">
                {isOrder ? target.data.customerName : target.data.contactName}
              </p>
              <p className="text-[#43544B]">
                {isOrder ? target.data.customerPhone : target.data.contactPhone}
              </p>
              <p className="text-[#43544B]">
                {isOrder ? target.data.customerEmail : target.data.contactEmail}
              </p>
              <p className="text-[#43544B]">
                {isOrder ? target.data.shippingAddress : target.data.schoolLocation}
              </p>
            </div>

            <div className="space-y-1.5 sm:text-right">
              <div className="font-sugo font-bold uppercase tracking-[0.1em] text-[#43544B]">
                {isOrder ? 'Order Details' : 'Quotation Specs'}
              </div>
              {isOrder ? (
                <>
                  <p>
                    <span className="text-[#43544B]">Payment Method:</span>{' '}
                    <span className="font-semibold">
                      {PAYMENT_LABELS[target.data.paymentMethod]}
                    </span>
                  </p>
                  <p>
                    <span className="text-[#43544B]">Delivery Status:</span>{' '}
                    <span className="font-semibold uppercase">{target.data.deliveryStatus}</span>
                  </p>
                  {target.data.referralCode && (
                    <p>
                      <span className="text-[#43544B]">Referral Code:</span>{' '}
                      <span className="font-mono font-semibold">{target.data.referralCode}</span>
                    </p>
                  )}
                  {target.data.couponCode && (
                    <p>
                      <span className="text-[#43544B]">Coupon Applied:</span>{' '}
                      <span className="font-mono font-semibold">{target.data.couponCode}</span>
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p>
                    <span className="text-[#43544B]">Category:</span>{' '}
                    <span className="font-semibold">{target.data.productCategory}</span>
                  </p>
                  <p>
                    <span className="text-[#43544B]">Estimated Qty:</span>{' '}
                    <span className="font-mono font-semibold tabular-nums">
                      {target.data.estimatedQuantity} pcs
                    </span>
                  </p>
                  <p>
                    <span className="text-[#43544B]">Target Delivery:</span>{' '}
                    <span className="font-mono font-semibold">
                      {target.data.expectedDeliveryDate || 'TBD'}
                    </span>
                  </p>
                  {target.data.referralCode && (
                    <p>
                      <span className="text-[#43544B]">Referral Code:</span>{' '}
                      <span className="font-mono font-semibold">{target.data.referralCode}</span>
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto border border-[#D9DFCE] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F4DC] text-[#063D30] border-b border-[#D9DFCE]">
                <tr>
                  <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em]">
                    Description
                  </th>
                  <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em] text-center">
                    Qty
                  </th>
                  <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em] text-right">
                    Amount (BDT)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9DFCE]">
                {isOrder ? (
                  <tr>
                    <td className="px-4 py-4 space-y-1.5 align-top">
                      <p className="font-semibold text-[#001F19]">{target.data.productSummary}</p>
                      <p className="text-[#43544B]">
                        <strong>Sizes:</strong> {target.data.sizeBreakdown || 'Standard'}
                      </p>
                      {target.data.customizationDetails && (
                        <p className="text-[#43544B] leading-relaxed">
                          <strong>Customization:</strong> {target.data.customizationDetails}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center font-mono tabular-nums align-top">
                      {target.data.quantity}
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-semibold tabular-nums align-top">
                      ৳{target.data.subtotalBdt.toLocaleString()}
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td className="px-4 py-4 space-y-1.5 align-top">
                      <p className="font-semibold text-[#001F19]">
                        {target.data.productCategory} — {target.data.preferredDesign}
                      </p>
                      <p className="text-[#43544B]">
                        <strong>Sizes:</strong> {target.data.sizeDistribution || 'TBD'}
                      </p>
                      {target.data.customizationSummary && (
                        <p className="text-[#43544B] leading-relaxed">
                          <strong>Specs:</strong> {target.data.customizationSummary}
                        </p>
                      )}
                      {target.data.artworkFileName && (
                        <p className="text-[#43544B]">
                          <strong>Artwork Ref:</strong> {target.data.artworkFileName}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center font-mono tabular-nums align-top">
                      {target.data.estimatedQuantity}
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-semibold tabular-nums align-top">
                      {target.data.quotedAmountBdt > 0
                        ? `৳${target.data.quotedAmountBdt.toLocaleString()}`
                        : 'Pending'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals Block */}
          <div className="flex flex-col sm:flex-row justify-between gap-6 items-start">
            <div className="text-xs text-[#43544B] max-w-sm space-y-1">
              {target.data.notes && (
                <>
                  <div className="font-sugo font-bold uppercase tracking-wider text-[#001F19]">
                    Notes
                  </div>
                  <p className="leading-relaxed">{target.data.notes}</p>
                </>
              )}
              <p className="pt-2 leading-relaxed">
                {isOrder
                  ? 'Thank you for partnering with THE LAST BENCH. Every batch undergoes full quality inspection before dispatch.'
                  : 'This quotation is valid for 14 days. Final production begins after artwork mockup and size breakdown approval.'}
              </p>
            </div>

            <div className="w-full sm:w-72 rounded-xl border border-[#D9DFCE] bg-[#FFFFFF] p-4 space-y-2 text-xs">
              {isOrder ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#43544B]">Subtotal</span>
                    <span className="font-mono tabular-nums">
                      ৳{target.data.subtotalBdt.toLocaleString()}
                    </span>
                  </div>
                  {target.data.discountBdt > 0 && (
                    <div className="flex justify-between text-[#063D30] font-medium">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums">
                        -৳{target.data.discountBdt.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#43544B]">Delivery Charge</span>
                    <span className="font-mono tabular-nums">
                      {target.data.deliveryChargeBdt === 0
                        ? 'FREE'
                        : `৳${target.data.deliveryChargeBdt.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#D9DFCE] text-[#063D30]">
                    <span>Total Payable</span>
                    <span className="font-mono tabular-nums">
                      ৳{target.data.totalBdt.toLocaleString()}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#43544B]">Estimated Quantity</span>
                    <span className="font-mono tabular-nums">
                      {target.data.estimatedQuantity} pcs
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#D9DFCE] text-[#063D30]">
                    <span>Quoted Total</span>
                    <span className="font-mono tabular-nums">
                      {target.data.quotedAmountBdt > 0
                        ? `৳${target.data.quotedAmountBdt.toLocaleString()}`
                        : 'Pending Review'}
                    </span>
                  </div>
                  {target.data.quotedAmountBdt > 0 && target.data.estimatedQuantity > 0 && (
                    <div className="flex justify-between text-[#43544B]">
                      <span>Avg. per unit</span>
                      <span className="font-mono tabular-nums">
                        ৳
                        {Math.round(
                          target.data.quotedAmountBdt / target.data.estimatedQuantity,
                        ).toLocaleString()}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="pt-5 border-t border-[#D9DFCE] flex flex-wrap justify-between gap-2 text-[10px] font-heading font-semibold uppercase tracking-[0.16em] text-[#43544B]">
            <span>The Last Bench · Made For Every Memory</span>
            <span>{refCode}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
};
