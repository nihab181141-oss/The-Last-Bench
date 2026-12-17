import React, { useEffect, useState } from 'react';
import { Award, Check, Copy, Send, ShieldCheck } from 'lucide-react';
import { ProgressSubmitButton } from '../components/motion/PremiumInteractions';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  applyAsAmbassador,
  fetchAmbassadorAnnouncements,
  fetchAmbassadorCommissions,
  fetchAmbassadorLeaderboard,
  fetchAmbassadorReferrals,
  submitAmbassadorReferral,
  toDateLabel,
} from '../services/firestoreService';
import {
  AmbassadorLeaderboardEntry,
  Announcement,
  Commission,
  PRODUCT_CATEGORIES,
  Referral,
  SiteSettings,
} from '../types/domain';

interface AmbassadorPortalPageProps {
  settings: SiteSettings;
}

export const AmbassadorPortalPage: React.FC<AmbassadorPortalPageProps> = ({ settings }) => {
  const { user, ambassadorProfile, authReady, signInWithGoogle, refreshProfiles } = useFirebase();

  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [classBatch, setClassBatch] = useState('Class 12 / Batch 2026');
  const [motivation, setMotivation] = useState('');
  const [applying, setApplying] = useState(false);

  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [leaderboard, setLeaderboard] = useState<AmbassadorLeaderboardEntry[]>([]);
  const [loadingPortal, setLoadingPortal] = useState(false);

  const [refSchool, setRefSchool] = useState('');
  const [refContact, setRefContact] = useState('');
  const [refPhone, setRefPhone] = useState('');
  const [refCategory, setRefCategory] = useState('Custom Hoodies');
  const [refQty, setRefQty] = useState(40);
  const [refNotes, setRefNotes] = useState('');
  const [refSubmitting, setRefSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user?.displayName && !fullName) setFullName(user.displayName);
  }, [user, fullName]);

  useEffect(() => {
    if (!authReady || !user || !ambassadorProfile) return;
    setLoadingPortal(true);
    const load = async () => {
      try {
        const [refs, comms] = await Promise.all([
          fetchAmbassadorReferrals(user.uid),
          fetchAmbassadorCommissions(user.uid),
        ]);
        setReferrals(refs);
        setCommissions(comms);

        if (ambassadorProfile.status === 'approved') {
          const [anns, lb] = await Promise.all([
            fetchAmbassadorAnnouncements(),
            fetchAmbassadorLeaderboard(),
          ]);
          setAnnouncements(anns);
          setLeaderboard(lb);
        }
      } finally {
        setLoadingPortal(false);
      }
    };
    void load();
  }, [authReady, user, ambassadorProfile]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setApplying(true);
    try {
      await applyAsAmbassador({
        uid: user.uid,
        fullName: fullName || user.displayName || 'Student Ambassador',
        email: user.email || '',
        phone,
        schoolName,
        classBatch,
        motivation,
      });
      await refreshProfiles();
    } finally {
      setApplying(false);
    }
  };

  const handleSubmitReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ambassadorProfile || ambassadorProfile.status !== 'approved') return;
    setRefSubmitting(true);
    try {
      const created = await submitAmbassadorReferral({
        ambassador: ambassadorProfile,
        schoolName: refSchool,
        contactName: refContact,
        contactPhone: refPhone,
        productCategory: refCategory,
        estimatedQuantity: refQty,
        notes: refNotes,
      });
      setReferrals((prev) => [created, ...prev]);
      setRefSchool('');
      setRefContact('');
      setRefPhone('');
      setRefNotes('');
    } finally {
      setRefSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (!ambassadorProfile) return;
    navigator.clipboard?.writeText(ambassadorProfile.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="pt-8 sm:pt-10 space-y-10">
      <div className="tlb-surface-mint p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <TlbStackedCrestSvg className="w-9 h-9 shrink-0 text-[#073D30]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              THE LAST BENCH · CAMPUS DISTRIBUTION NETWORK
            </span>
          </div>
          <h1
            className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4rem)' }}
          >
            REPRESENT{' '}
            <span className="font-atomic text-[#073D30] inline-block">YOUR CAMPUS.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed max-w-2xl font-medium">
            We welcome students from schools, colleges, universities, medical colleges, and
            engineering institutions to represent THE LAST BENCH, connect their communities with our
            custom merchandise services, and earn commissions on eligible completed orders.
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-3 gap-3">
          <div className="tlb-card p-4">
            <div className="font-sugo text-xs font-bold uppercase text-[#4D5E57]">Starter</div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F1A16] mt-1">
              {settings.starterCommissionRate}%
            </div>
            <div className="text-[11px] text-[#4D5E57] mt-1">Initial tier</div>
          </div>
          <div className="rounded-[20px] bg-[#D2EFE0]/65 border border-[#B9E4CC] p-4">
            <div className="font-sugo text-xs font-bold uppercase text-[#073D30]">Active</div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#073D30] mt-1">
              {settings.activeCommissionRate}%
            </div>
            <div className="text-[11px] text-[#4D5E57] mt-1">Batch leads</div>
          </div>
          <div className="tlb-surface-green p-4">
            <div className="font-sugo text-xs font-bold uppercase text-[#D2EFE0]">Top Tier</div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#FFFFFF] mt-1">
              {settings.topPerformerCommissionRate}%
            </div>
            <div className="text-[11px] text-[#E1F6EA]/80 mt-1">Multi-batch</div>
          </div>
        </div>
      </div>

      {!authReady ? (
        <div className="tlb-card p-8 text-sm font-sugo text-[#4D5E57]">
          Checking ambassador session...
        </div>
      ) : !user ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                num: '01',
                title: 'Sign In & Apply',
                desc: 'Submit your campus details and batch/club role using your Google account.',
              },
              {
                num: '02',
                title: 'Get Approved & Code',
                desc: 'Receive your personal Ambassador ID and shareable referral code.',
              },
              {
                num: '03',
                title: 'Refer & Earn',
                desc: 'Log batch leads in your portal and earn commissions on verified paid orders.',
              },
            ].map((step) => (
              <div key={step.num} className="tlb-card p-6 space-y-2">
                <div className="font-mono text-xs font-bold text-[#073D30]">{step.num}</div>
                <div className="font-sugo uppercase text-base font-bold text-[#0F1A16]">
                  {step.title}
                </div>
                <p className="text-xs sm:text-sm text-[#4D5E57] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="tlb-card p-8 max-w-2xl space-y-5">
            <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16]">
              SIGN IN TO APPLY OR OPEN YOUR DASHBOARD
            </h2>
            <p className="text-sm text-[#4D5E57] leading-relaxed">
              Use your Google account to submit an ambassador application, receive your unique
              Ambassador ID &amp; Referral Code upon approval, and track verified commissions.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="min-h-[48px] px-7 py-3.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
            >
              SIGN IN WITH GOOGLE →
            </button>
          </div>
        </div>
      ) : !ambassadorProfile ? (
        settings.enableAmbassadorApplications ? (
          <div className="tlb-card p-6 sm:p-8 max-w-2xl">
            <h2 className="font-bauhaus uppercase text-3xl text-[#0F1A16] mb-1">
              AMBASSADOR APPLICATION FORM
            </h2>
            <p className="text-xs sm:text-sm text-[#4D5E57] mb-6">
              Applications are reviewed manually by THE LAST BENCH administrators before referral
              codes are activated.
            </p>
            <form onSubmit={handleApply} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+8801..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    School / College Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Viqarunnisa Noon School & College"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Class / Batch / Club Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={classBatch}
                    onChange={(e) => setClassBatch(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                  Why would you like to represent THE LAST BENCH at your school?
                </label>
                <textarea
                  rows={3}
                  required
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm tlb-input"
                />
              </div>
              <ProgressSubmitButton
                type="submit"
                loading={applying}
                loadingLabel="SUBMITTING APPLICATION..."
                className="min-h-[48px] px-7 py-3.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                SUBMIT AMBASSADOR APPLICATION →
              </ProgressSubmitButton>
            </form>
          </div>
        ) : (
          <div className="tlb-card p-6 text-sm text-[#4D5E57]">
            Ambassador applications are currently paused by the administrator.
          </div>
        )
      ) : (
        <div className="space-y-8">
          <div className="tlb-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#D4E5DC]">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4D5E57] mb-1.5">
                  <span className="font-mono font-semibold text-[#0F1A16]">
                    {ambassadorProfile.ambassadorCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{ambassadorProfile.schoolName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sugo uppercase font-bold text-[#073D30]">
                    Status: {ambassadorProfile.status}
                  </span>
                </div>
                <h2 className="font-bauhaus uppercase text-3xl text-[#0F1A16]">
                  {ambassadorProfile.fullName}
                </h2>
                <p className="text-xs text-[#4D5E57] mt-1">
                  Tier: {ambassadorProfile.tier} ({ambassadorProfile.commissionRate}% verified rate)
                  · Registered {toDateLabel(ambassadorProfile.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA] px-4 py-3">
                <div>
                  <div className="font-sugo text-[11px] font-bold uppercase text-[#4D5E57]">
                    Your Referral Code
                  </div>
                  <div className="font-mono text-base font-bold text-[#073D30]">
                    {ambassadorProfile.referralCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="p-2.5 rounded-full tlb-btn-secondary cursor-pointer"
                  aria-label="Copy referral code"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {ambassadorProfile.status !== 'approved' ? (
              <div className="pt-6 text-sm text-[#0F1A16] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#073D30] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#0F1A16]">
                    Application Status: {ambassadorProfile.status.toUpperCase()}
                  </p>
                  <p className="text-xs text-[#4D5E57] mt-1">
                    Once an administrator approves your ambassador profile, referral lead submission,
                    commission payouts, and leaderboard access will unlock automatically.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
                <div className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-4">
                  <div className="text-xs font-semibold text-[#4D5E57]">Verified Eligible Sales</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A16] mt-1">
                    ৳{ambassadorProfile.verifiedSalesBdt.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA] p-4">
                  <div className="text-xs font-semibold text-[#073D30]">Commission Balance</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-[#073D30] mt-1">
                    ৳{ambassadorProfile.commissionBalanceBdt.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-4">
                  <div className="text-xs font-semibold text-[#4D5E57]">Paid Out</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A16] mt-1">
                    ৳{ambassadorProfile.paidCommissionBdt.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-4">
                  <div className="text-xs font-semibold text-[#4D5E57]">Submitted Leads</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A16] mt-1">
                    {referrals.length}
                  </div>
                </div>
              </div>
            )}
          </div>

          {ambassadorProfile.status === 'approved' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 tlb-card p-6 space-y-4">
                <h3 className="font-sugo uppercase text-xl font-bold text-[#0F1A16]">
                  SUBMIT BULK ORDER LEAD
                </h3>
                <p className="text-xs text-[#4D5E57]">
                  Register a graduating batch or school club contact. Commissions are calculated and
                  approved only by admins after payment collection.
                </p>
                <form onSubmit={handleSubmitReferral} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Target School / Batch Name *"
                    value={refSchool}
                    onChange={(e) => setRefSchool(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Class Rep / Organizer Name *"
                    value={refContact}
                    onChange={(e) => setRefContact(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Organizer Phone / WhatsApp *"
                    value={refPhone}
                    onChange={(e) => setRefPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={refCategory}
                      onChange={(e) => setRefCategory(e.target.value)}
                      className="px-3.5 py-2.5 text-xs tlb-input"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={refQty}
                      onChange={(e) => setRefQty(Math.max(1, Number(e.target.value) || 1))}
                      className="px-3.5 py-2.5 text-sm tlb-input font-mono tabular-nums"
                      placeholder="Est. Qty"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Notes (timeline, design needs)..."
                    value={refNotes}
                    onChange={(e) => setRefNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tlb-input"
                  />
                  <ProgressSubmitButton
                    type="submit"
                    loading={refSubmitting}
                    loadingLabel="REGISTERING LEAD..."
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>REGISTER REFERRAL LEAD →</span>
                  </ProgressSubmitButton>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="tlb-card p-6">
                  <h3 className="font-sugo uppercase text-lg font-bold text-[#0F1A16] mb-3">
                    AMBASSADOR ANNOUNCEMENTS
                  </h3>
                  {announcements.length === 0 ? (
                    <p className="text-xs text-[#4D5E57]">No announcements posted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {announcements.map((a) => (
                        <div
                          key={a.id}
                          className="rounded-2xl border border-[#D4E5DC] p-4 bg-[#F2FBF6]"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#0F1A16]">{a.title}</span>
                            <span className="text-[#4D5E57]">{toDateLabel(a.createdAt)}</span>
                          </div>
                          <p className="text-xs text-[#4D5E57] mt-1">{a.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="tlb-card p-6">
                  <h3 className="font-sugo uppercase text-lg font-bold text-[#0F1A16] mb-3">
                    REFERRAL &amp; LEAD HISTORY
                  </h3>
                  {loadingPortal ? (
                    <div className="space-y-2.5 py-2" aria-busy="true">
                      <div className="h-4 w-full rounded-full tlb-shimmer-bar" />
                      <div className="h-4 w-5/6 rounded-full tlb-shimmer-bar" />
                      <div className="h-4 w-4/6 rounded-full tlb-shimmer-bar" />
                    </div>
                  ) : referrals.length === 0 ? (
                    <p className="text-xs text-[#4D5E57]">
                      No leads registered yet. Submit your first school batch lead on the left.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-[#D4E5DC] text-[#4D5E57]">
                          <tr>
                            <th className="py-2 pr-3 font-semibold">School</th>
                            <th className="py-2 pr-3 font-semibold">Category</th>
                            <th className="py-2 pr-3 font-semibold">Qty</th>
                            <th className="py-2 pr-3 font-semibold">Status</th>
                            <th className="py-2 text-right font-semibold">Verified Value</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D4E5DC]">
                          {referrals.map((r) => (
                            <tr key={r.id}>
                              <td className="py-2.5 pr-3 font-semibold text-[#0F1A16]">
                                {r.schoolName}
                              </td>
                              <td className="py-2.5 pr-3 text-[#4D5E57]">{r.productCategory}</td>
                              <td className="py-2.5 pr-3 font-mono tabular-nums">
                                {r.estimatedQuantity}
                              </td>
                              <td className="py-2.5 pr-3 capitalize text-[#0F1A16]">
                                {r.status.replace('_', ' ')}
                              </td>
                              <td className="py-2.5 text-right font-mono tabular-nums">
                                ৳{r.orderValueBdt.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="tlb-card p-6">
                  <h3 className="font-sugo uppercase text-lg font-bold text-[#0F1A16] mb-3">
                    ADMIN-VERIFIED COMMISSION LEDGER
                  </h3>
                  {commissions.length === 0 ? (
                    <p className="text-xs text-[#4D5E57]">
                      Commissions appear once referred orders are paid and verified by an admin.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-[#D4E5DC] text-[#4D5E57]">
                          <tr>
                            <th className="py-2 pr-3 font-semibold">Order Ref</th>
                            <th className="py-2 pr-3 font-semibold">Eligible Sale</th>
                            <th className="py-2 pr-3 font-semibold">Rate</th>
                            <th className="py-2 pr-3 font-semibold">Earned</th>
                            <th className="py-2 text-right font-semibold">Payout Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D4E5DC]">
                          {commissions.map((c) => (
                            <tr key={c.id}>
                              <td className="py-2.5 pr-3 font-mono font-semibold">
                                {c.orderReference}
                              </td>
                              <td className="py-2.5 pr-3 font-mono tabular-nums">
                                ৳{c.eligibleAmountBdt.toLocaleString()}
                              </td>
                              <td className="py-2.5 pr-3 font-mono tabular-nums">
                                {c.ratePercent}%
                              </td>
                              <td className="py-2.5 pr-3 font-mono tabular-nums font-bold text-[#073D30]">
                                ৳{c.commissionAmountBdt.toLocaleString()}
                              </td>
                              <td className="py-2.5 text-right capitalize">{c.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="tlb-card p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Award className="w-4 h-4 text-[#073D30]" aria-hidden="true" />
                    <h3 className="font-sugo uppercase text-lg font-bold text-[#0F1A16]">
                      AMBASSADOR PERFORMANCE LEADERBOARD
                    </h3>
                  </div>
                  {leaderboard.length === 0 ? (
                    <p className="text-xs text-[#4D5E57]">
                      Leaderboard rankings update as verified ambassador sales are confirmed.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {leaderboard.map((entry, idx) => (
                        <div
                          key={entry.uid}
                          className="flex items-center justify-between text-xs py-2.5 px-3.5 rounded-xl border border-[#D4E5DC] bg-[#F2FBF6]"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[#4D5E57] w-5 tabular-nums">
                              #{idx + 1}
                            </span>
                            <div>
                              <div className="font-bold text-[#0F1A16]">
                                {entry.displayName}
                              </div>
                              <div className="text-[#4D5E57]">
                                {entry.schoolName} · {entry.tier}
                              </div>
                            </div>
                          </div>
                          <div className="font-mono tabular-nums font-bold text-[#073D30]">
                            ৳{entry.verifiedSalesBdt.toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
