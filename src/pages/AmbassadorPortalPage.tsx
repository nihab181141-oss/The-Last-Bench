import React, { useEffect, useState } from 'react';
import { Award, Check, Copy, Send, ShieldCheck } from 'lucide-react';
import { ProgressSubmitButton } from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { BRAND_IMAGES } from '../data/foundingCatalog';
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
    <div className="w-full bg-[#FFFFFF]">
      {/* Full-Bleed Photographic Midnight Masthead */}
      <section className="relative w-full bg-[#001F19] text-[#FFFFFF] overflow-hidden border-b border-[#C8F34A]/15">
        <ResilientImage
          src={BRAND_IMAGES.communityLife}
          alt="Campus ambassadors representing THE LAST BENCH"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/88 to-[#001F19]/64"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <TlbDeskLockupSvg variant="dark" className="w-24 sm:w-28 h-auto" />
            <div className="font-heading text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8F34A]">
              The Last Bench · Campus Distribution Network
            </div>
            <h1
              className="font-serif font-medium text-[#FFFFFF] leading-[1.03] tracking-[-0.02em] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.75rem)' }}
            >
              Represent{' '}
              <span className="font-editorial-italic text-[#C8F34A]">your campus.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#D3E5DC] leading-relaxed max-w-2xl">
              We welcome students from schools, colleges, universities, medical colleges, and
              engineering institutions to represent THE LAST BENCH, connect their communities with
              our custom merchandise services, and earn commissions on eligible completed orders.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            <div className="rounded-[6px] bg-[#063D30]/92 border border-[#FFFFFF]/15 p-5">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A5C99A]">
                Starter
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#FFFFFF] mt-1.5">
                {settings.starterCommissionRate}%
              </div>
              <div className="text-[11px] text-[#C6DCD0] mt-1">Initial tier</div>
            </div>
            <div className="rounded-[6px] bg-[#F5F4DC] border border-[#D9DFCE] p-5">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#063D30]">
                Active
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#001F19] mt-1.5">
                {settings.activeCommissionRate}%
              </div>
              <div className="text-[11px] text-[#43544B] mt-1">Batch leads</div>
            </div>
            <div className="rounded-[6px] bg-[#C8F34A] border border-[#C8F34A] p-5 text-[#001F19]">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#001F19]/80">
                Top Tier
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#001F19] mt-1.5">
                {settings.topPerformerCommissionRate}%
              </div>
              <div className="text-[11px] text-[#001F19]/75 mt-1">Multi-batch</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-12">
        {!authReady ? (
          <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FAF9EC] p-8 text-sm font-heading text-[#43544B]">
            Checking ambassador session...
          </div>
        ) : !user ? (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '01',
                  title: 'Sign in & apply',
                  desc: 'Submit your campus details and batch/club role using your Google account.',
                },
                {
                  num: '02',
                  title: 'Get approved & code',
                  desc: 'Receive your personal Ambassador ID and shareable referral code.',
                },
                {
                  num: '03',
                  title: 'Refer & earn',
                  desc: 'Log batch leads in your portal and earn commissions on verified paid orders.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="rounded-[6px] border border-[#D9DFCE] bg-[#FAF9EC] p-7 space-y-2.5"
                >
                  <div className="font-mono text-xs font-bold text-[#063D30]">{step.num}</div>
                  <div className="font-serif font-medium text-2xl text-[#001F19]">{step.title}</div>
                  <p className="text-xs sm:text-sm text-[#43544B] leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[6px] overflow-hidden border border-[#D9DFCE] bg-[#F5F4DC]">
              <div className="lg:col-span-5 relative min-h-[260px]">
                <ResilientImage
                  src={BRAND_IMAGES.teamCollab}
                  alt="Student leaders collaborating on campus apparel"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
                <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#063D30]">
                  Ambassador Access
                </div>
                <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.08]">
                  Sign in to apply or open your{' '}
                  <span className="font-editorial-italic text-[#063D30]">dashboard.</span>
                </h2>
                <p className="text-sm text-[#43544B] leading-relaxed max-w-xl">
                  Use your Google account to submit an ambassador application, receive your unique
                  Ambassador ID &amp; Referral Code upon approval, and track verified commissions.
                </p>
                <div>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="min-h-[48px] px-7 py-3 rounded-[3px] tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Sign In With Google
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : !ambassadorProfile ? (
          settings.enableAmbassadorApplications ? (
            <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FAF9EC] p-7 sm:p-10 max-w-2xl">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#063D30]">
                Campus Leadership
              </div>
              <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] mt-1 mb-2">
                Ambassador application
              </h2>
              <p className="text-xs sm:text-sm text-[#43544B] mb-6 leading-relaxed">
                Applications are reviewed manually by THE LAST BENCH administrators before referral
                codes are activated.
              </p>
              <form onSubmit={handleApply} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#063D30] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-3 text-sm tlb-input rounded-[3px]"
                    />
                  </div>
                  <div>
                    <label className="block font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#063D30] mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+8801..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 text-sm tlb-input rounded-[3px]"
                    />
                  </div>
                  <div>
                    <label className="block font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#063D30] mb-1.5">
                      School / College Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Viqarunnisa Noon School & College"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      className="w-full px-4 py-3 text-sm tlb-input rounded-[3px]"
                    />
                  </div>
                  <div>
                    <label className="block font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#063D30] mb-1.5">
                      Class / Batch / Club Role *
                    </label>
                    <input
                      type="text"
                      required
                      value={classBatch}
                      onChange={(e) => setClassBatch(e.target.value)}
                      className="w-full px-4 py-3 text-sm tlb-input rounded-[3px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#063D30] mb-1.5">
                    Why would you like to represent THE LAST BENCH at your school?
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    className="w-full px-4 py-3 text-sm tlb-input rounded-[3px]"
                  />
                </div>
                <ProgressSubmitButton
                  type="submit"
                  loading={applying}
                  loadingLabel="Submitting Application..."
                  className="min-h-[48px] px-7 py-3 rounded-[3px] tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  Submit Ambassador Application
                </ProgressSubmitButton>
              </form>
            </div>
          ) : (
            <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FAF9EC] p-7 text-sm text-[#43544B]">
              Ambassador applications are currently paused by the administrator.
            </div>
          )
        ) : (
          <div className="space-y-8">
            <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FAF9EC] p-7 sm:p-9">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#D9DFCE]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#43544B] mb-1.5">
                    <span className="font-mono font-semibold text-[#001F19]">
                      {ambassadorProfile.ambassadorCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ambassadorProfile.schoolName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-heading text-[10px] uppercase tracking-[0.14em] font-semibold text-[#063D30]">
                      Status: {ambassadorProfile.status}
                    </span>
                  </div>
                  <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19]">
                    {ambassadorProfile.fullName}
                  </h2>
                  <p className="text-xs text-[#43544B] mt-1">
                    Tier: {ambassadorProfile.tier} ({ambassadorProfile.commissionRate}% verified
                    rate) · Registered {toDateLabel(ambassadorProfile.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-[4px] border border-[#D9DFCE] bg-[#FFFFFF] px-4 py-3">
                  <div>
                    <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43544B]">
                      Your Referral Code
                    </div>
                    <div className="font-mono text-base font-bold text-[#063D30]">
                      {ambassadorProfile.referralCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="p-2.5 rounded-[3px] tlb-btn-secondary cursor-pointer"
                    aria-label="Copy referral code"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {ambassadorProfile.status !== 'approved' ? (
                <div className="pt-6 text-sm text-[#001F19] flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#063D30] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#001F19]">
                      Application Status: {ambassadorProfile.status.toUpperCase()}
                    </p>
                    <p className="text-xs text-[#43544B] mt-1">
                      Once an administrator approves your ambassador profile, referral lead
                      submission, commission payouts, and leaderboard access will unlock
                      automatically.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
                  <div className="rounded-[4px] border border-[#D9DFCE] bg-[#FFFFFF] p-5">
                    <div className="font-heading text-[10px] uppercase tracking-[0.14em] font-semibold text-[#43544B]">
                      Verified Eligible Sales
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#001F19] mt-1.5">
                      ৳{ambassadorProfile.verifiedSalesBdt.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-[#063D30] bg-[#001F19] p-5 text-[#FFFFFF]">
                    <div className="font-heading text-[10px] uppercase tracking-[0.14em] font-semibold text-[#C8F34A]">
                      Commission Balance
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#C8F34A] mt-1.5">
                      ৳{ambassadorProfile.commissionBalanceBdt.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-[#D9DFCE] bg-[#FFFFFF] p-5">
                    <div className="font-heading text-[10px] uppercase tracking-[0.14em] font-semibold text-[#43544B]">
                      Paid Out
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#001F19] mt-1.5">
                      ৳{ambassadorProfile.paidCommissionBdt.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-[#D9DFCE] bg-[#FFFFFF] p-5">
                    <div className="font-heading text-[10px] uppercase tracking-[0.14em] font-semibold text-[#43544B]">
                      Submitted Leads
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#001F19] mt-1.5">
                      {referrals.length}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {ambassadorProfile.status === 'approved' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                <div className="lg:col-span-5 rounded-[6px] border border-[#D9DFCE] bg-[#FAF9EC] p-7 space-y-4">
                  <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-[#063D30]">
                    New Referral
                  </div>
                  <h3 className="font-serif font-medium text-2xl text-[#001F19]">
                    Submit bulk order lead
                  </h3>
                  <p className="text-xs text-[#43544B] leading-relaxed">
                    Register a graduating batch or school club contact. Commissions are calculated
                    and approved only by admins after payment collection.
                  </p>
                  <form onSubmit={handleSubmitReferral} className="space-y-3 pt-1">
                    <input
                      type="text"
                      required
                      placeholder="Target School / Batch Name *"
                      value={refSchool}
                      onChange={(e) => setRefSchool(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm tlb-input rounded-[3px]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Class Rep / Organizer Name *"
                      value={refContact}
                      onChange={(e) => setRefContact(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm tlb-input rounded-[3px]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Organizer Phone / WhatsApp *"
                      value={refPhone}
                      onChange={(e) => setRefPhone(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm tlb-input rounded-[3px]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={refCategory}
                        onChange={(e) => setRefCategory(e.target.value)}
                        className="px-3.5 py-2.5 text-xs tlb-input rounded-[3px]"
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
                        className="px-3.5 py-2.5 text-sm tlb-input font-mono tabular-nums rounded-[3px]"
                        placeholder="Est. Qty"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Notes (timeline, design needs)..."
                      value={refNotes}
                      onChange={(e) => setRefNotes(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm tlb-input rounded-[3px]"
                    />
                    <ProgressSubmitButton
                      type="submit"
                      loading={refSubmitting}
                      loadingLabel="Registering Lead..."
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 rounded-[3px] tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Register Referral Lead</span>
                    </ProgressSubmitButton>
                  </form>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FFFFFF] p-7">
                    <h3 className="font-serif font-medium text-2xl text-[#001F19] mb-4">
                      Ambassador announcements
                    </h3>
                    {announcements.length === 0 ? (
                      <p className="text-xs text-[#43544B]">No announcements posted yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {announcements.map((a) => (
                          <div
                            key={a.id}
                            className="rounded-[4px] border border-[#D9DFCE] p-4 bg-[#FAF9EC]"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#001F19]">{a.title}</span>
                              <span className="text-[#43544B]">{toDateLabel(a.createdAt)}</span>
                            </div>
                            <p className="text-xs text-[#43544B] mt-1">{a.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FFFFFF] p-7">
                    <h3 className="font-serif font-medium text-2xl text-[#001F19] mb-4">
                      Referral &amp; lead history
                    </h3>
                    {loadingPortal ? (
                      <div className="space-y-2.5 py-2" aria-busy="true">
                        <div className="h-4 w-full rounded-[2px] tlb-shimmer-bar" />
                        <div className="h-4 w-5/6 rounded-[2px] tlb-shimmer-bar" />
                        <div className="h-4 w-4/6 rounded-[2px] tlb-shimmer-bar" />
                      </div>
                    ) : referrals.length === 0 ? (
                      <p className="text-xs text-[#43544B]">
                        No leads registered yet. Submit your first school batch lead on the left.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="border-b border-[#D9DFCE] text-[#063D30] font-heading uppercase tracking-[0.12em] text-[10px]">
                            <tr>
                              <th className="py-2.5 pr-3 font-semibold">School</th>
                              <th className="py-2.5 pr-3 font-semibold">Category</th>
                              <th className="py-2.5 pr-3 font-semibold">Qty</th>
                              <th className="py-2.5 pr-3 font-semibold">Status</th>
                              <th className="py-2.5 text-right font-semibold">Verified Value</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D9DFCE]">
                            {referrals.map((r) => (
                              <tr key={r.id}>
                                <td className="py-3 pr-3 font-semibold text-[#001F19]">
                                  {r.schoolName}
                                </td>
                                <td className="py-3 pr-3 text-[#43544B]">{r.productCategory}</td>
                                <td className="py-3 pr-3 font-mono tabular-nums">
                                  {r.estimatedQuantity}
                                </td>
                                <td className="py-3 pr-3 capitalize text-[#001F19]">
                                  {r.status.replace('_', ' ')}
                                </td>
                                <td className="py-3 text-right font-mono tabular-nums">
                                  ৳{r.orderValueBdt.toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FFFFFF] p-7">
                    <h3 className="font-serif font-medium text-2xl text-[#001F19] mb-4">
                      Admin-verified commission ledger
                    </h3>
                    {commissions.length === 0 ? (
                      <p className="text-xs text-[#43544B]">
                        Commissions appear once referred orders are paid and verified by an admin.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="border-b border-[#D9DFCE] text-[#063D30] font-heading uppercase tracking-[0.12em] text-[10px]">
                            <tr>
                              <th className="py-2.5 pr-3 font-semibold">Order Ref</th>
                              <th className="py-2.5 pr-3 font-semibold">Eligible Sale</th>
                              <th className="py-2.5 pr-3 font-semibold">Rate</th>
                              <th className="py-2.5 pr-3 font-semibold">Earned</th>
                              <th className="py-2.5 text-right font-semibold">Payout Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D9DFCE]">
                            {commissions.map((c) => (
                              <tr key={c.id}>
                                <td className="py-3 pr-3 font-mono font-semibold">
                                  {c.orderReference}
                                </td>
                                <td className="py-3 pr-3 font-mono tabular-nums">
                                  ৳{c.eligibleAmountBdt.toLocaleString()}
                                </td>
                                <td className="py-3 pr-3 font-mono tabular-nums">
                                  {c.ratePercent}%
                                </td>
                                <td className="py-3 pr-3 font-mono tabular-nums font-bold text-[#063D30]">
                                  ৳{c.commissionAmountBdt.toLocaleString()}
                                </td>
                                <td className="py-3 text-right capitalize">{c.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FFFFFF] p-7">
                    <div className="flex items-center gap-2 mb-4">
                      <Award className="w-4.5 h-4.5 text-[#063D30]" aria-hidden="true" />
                      <h3 className="font-serif font-medium text-2xl text-[#001F19]">
                        Ambassador performance leaderboard
                      </h3>
                    </div>
                    {leaderboard.length === 0 ? (
                      <p className="text-xs text-[#43544B]">
                        Leaderboard rankings update as verified ambassador sales are confirmed.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {leaderboard.map((entry, idx) => (
                          <div
                            key={entry.uid}
                            className="flex items-center justify-between text-xs py-3 px-4 rounded-[4px] border border-[#D9DFCE] bg-[#FAF9EC]"
                          >
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-[#063D30] font-bold w-6 tabular-nums">
                                #{idx + 1}
                              </span>
                              <div>
                                <div className="font-semibold text-[#001F19]">
                                  {entry.displayName}
                                </div>
                                <div className="text-[#43544B]">
                                  {entry.schoolName} · {entry.tier}
                                </div>
                              </div>
                            </div>
                            <div className="font-mono tabular-nums font-bold text-[#063D30]">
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
      </section>
    </div>
  );
};
