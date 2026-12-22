import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CatalogSkeletonGrid,
  ProgressSubmitButton,
} from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { BRAND_IMAGES } from '../data/foundingCatalog';
import { fetchActiveSchools, submitSchoolInquiry } from '../services/firestoreService';
import { School } from '../types/domain';

export const SchoolNetworkPage: React.FC = () => {
  const [schools, setSchools] = useState<School[]>([]);
  const [loadingSchools, setLoadingSchools] = useState(true);

  const [schoolName, setSchoolName] = useState('');
  const [location, setLocation] = useState('');
  const [contactName, setContactName] = useState('');
  const [roleTitle, setRoleTitle] = useState('Faculty Coordinator / Principal');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [estimatedStudents, setEstimatedStudents] = useState(120);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchActiveSchools()
      .then(setSchools)
      .catch(() => setSchools([]))
      .finally(() => setLoadingSchools(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitSchoolInquiry({
        schoolName,
        location,
        contactName,
        contactEmail,
        contactPhone,
        roleTitle,
        estimatedStudents,
        message,
      });
      setSubmitted(true);
      setSchoolName('');
      setLocation('');
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FFFFFF]">
      {/* Full-Bleed Photographic Midnight Masthead */}
      <section className="relative w-full bg-[#001F19] text-[#FFFFFF] overflow-hidden border-b border-[#C8F34A]/15">
        <ResilientImage
          src={BRAND_IMAGES.campusStudents}
          alt="Students celebrating together on campus"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/88 to-[#001F19]/64"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <TlbDeskLockupSvg variant="dark" className="w-28 sm:w-32 h-auto" />
            <span className="tlb-eyebrow-dark">
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
              The Last Bench · Institutional Network
            </span>
            <h1
              className="font-serif font-medium text-[#FFFFFF] leading-[1.03] tracking-[-0.03em] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.75rem)' }}
            >
              Custom merch for{' '}
              <span className="font-editorial-italic text-[#C8F34A]">every institution.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#D3E5DC] leading-relaxed max-w-2xl">
              Whether you represent a school, college, university, medical college, engineering
              institution, academic department, student club, or organization, THE LAST BENCH
              delivers quality fabrics, accurate sizing, and thorough inspection from small batches
              to large institutional runs.
            </p>
          </div>

          <div className="lg:col-span-5 tlb-card-dark p-7 sm:p-9 space-y-5">
            <TlbDeskLockupSvg variant="dark" layout="wordmark" className="w-48 sm:w-56 h-auto" />
            <div className="space-y-2 border-t border-[#FFFFFF]/15 pt-4">
              <div className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8F34A]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Free Designer Offer · 150+ Hoodies
              </div>
              <p className="text-sm text-[#D6E7DE] leading-relaxed">
                For confirmed hoodie orders exceeding 150 pieces, professional design services are
                provided free of charge with no separate designer fee—ideal for departments,
                batches, and campus-wide drops.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Partnership Pillars */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Building2,
              num: '01',
              title: 'Who Can Order',
              desc: 'Schools, colleges, universities, medical & engineering institutions, clubs, and organizations.',
            },
            {
              icon: Layers,
              num: '02',
              title: 'Three Design Options',
              desc: 'Submit ready-made artwork, hire our designers, or customize a design from our collection.',
            },
            {
              icon: Users,
              num: '03',
              title: 'Dedicated Coordinator',
              desc: 'Review requirements, choose fabrics and customization, confirm quotes, and track delivery.',
            },
            {
              icon: ShieldCheck,
              num: '04',
              title: 'Quality Inspection',
              desc: 'Quality fabrics, professional stitching, accurate sizing, and inspection before every delivery.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group tlb-card-ivory p-6 sm:p-7 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="tlb-icon-box-dark">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#063D30]">{item.num}</span>
                </div>
                <h2 className="font-serif font-medium text-2xl text-[#001F19]">{item.title}</h2>
                <p className="text-xs sm:text-sm text-[#43544B] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Authentic Campus Photography Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="aspect-[4/3] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
            <ResilientImage
              src={BRAND_IMAGES.studentsStudy}
              alt="University cohort wearing coordinated apparel"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
            <ResilientImage
              src={BRAND_IMAGES.teamCollab}
              alt="Student batch committee collaborating"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
            <ResilientImage
              src={BRAND_IMAGES.heroCampus}
              alt="THE LAST BENCH campus hoodie showcase"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Live Registered Partner Directory (Warm Ivory Band) */}
      <section className="w-full bg-[#F5F4DC] border-y border-[#D9DFCE]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-6">
          <div className="space-y-2">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.22em] text-[#063D30]">
              Verified Network
            </div>
            <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.08] tracking-[-0.02em]">
              Active school network{' '}
              <span className="font-editorial-italic text-[#063D30]">directory.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#43544B]">
              Verified partner institutions onboarded by THE LAST BENCH operations team.
            </p>
          </div>

          {loadingSchools ? (
            <CatalogSkeletonGrid count={3} />
          ) : schools.length === 0 ? (
            <div className="rounded-[6px] border border-[#D9DFCE] bg-[#FFFFFF] p-6 text-sm text-[#43544B]">
              Partner schools will appear here once onboarded. Submit a partnership inquiry below to
              register your school or student council.
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {schools.map((sch) => (
                <div
                  key={sch.id}
                  className="group tlb-card-lux p-6 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold text-[#063D30] uppercase tracking-[0.15em]">
                      <Building2 className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
                      {sch.institutionType}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-[#39B96B]" aria-hidden="true" />
                  </div>
                  <div className="font-serif font-medium text-2xl text-[#001F19]">{sch.name}</div>
                  <div className="inline-flex items-center gap-1.5 text-xs text-[#43544B]">
                    <MapPin className="w-3.5 h-3.5 text-[#063D30]/60" aria-hidden="true" />
                    {sch.city}, {sch.district}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Partnership Inquiry Form */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.22em] text-[#063D30]">
              Partner With Us
            </div>
            <h2 className="font-serif font-medium text-3xl sm:text-5xl text-[#001F19] leading-[1.06] tracking-[-0.02em]">
              Apply for school network{' '}
              <span className="font-editorial-italic text-[#063D30]">partnership.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
              Whether you are a school administrator, faculty advisor, club president, or senior
              batch committee, tell us about your institution and upcoming events.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#43544B] pt-3 border-t border-[#D9DFCE]">
              <li className="flex items-center gap-2 pt-1">
                <Layers className="w-4 h-4 text-[#39B96B] shrink-0" aria-hidden="true" />
                <span>Minimum cohort size: 20 units per product style</span>
              </li>
              <li className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#39B96B] shrink-0" aria-hidden="true" />
                <span>Delivery coverage across Bangladesh</span>
              </li>
              <li className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#39B96B] shrink-0" aria-hidden="true" />
                <span>Dedicated coordinator assigned upon review</span>
              </li>
            </ul>
            <div className="aspect-[16/10] rounded-[18px] overflow-hidden border border-[#D9DFCE] mt-4 shadow-sm">
              <ResilientImage
                src={BRAND_IMAGES.communityLife}
                alt="Student community wearing custom batch merchandise"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 tlb-card-ivory p-7 sm:p-10">
            {submitted ? (
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2.5 text-[#063D30] font-serif font-medium text-3xl">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  <span>Partnership inquiry submitted</span>
                </div>
                <p className="text-sm text-[#43544B] leading-relaxed">
                  Thank you. Our Institutional Partnerships Lead will review your school details and
                  follow up with catalog and swatch options.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="min-h-[46px] px-7 py-3 rounded-[3px] font-heading text-[11px] font-semibold uppercase tracking-[0.16em] tlb-btn-primary cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Institution / School Name *"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="px-4 py-3 text-sm tlb-input rounded-[3px]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Campus Area & District *"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="px-4 py-3 text-sm tlb-input rounded-[3px]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Contact Person Name *"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="px-4 py-3 text-sm tlb-input rounded-[3px]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Role (e.g. Vice Principal / Batch Rep) *"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="px-4 py-3 text-sm tlb-input rounded-[3px]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Official or Personal Email *"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="px-4 py-3 text-sm tlb-input rounded-[3px]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone / WhatsApp Number *"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="px-4 py-3 text-sm tlb-input rounded-[3px]"
                  />
                </div>

                <div>
                  <label className="block font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#063D30] mb-1.5">
                    Estimated Student / Batch Reach
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    value={estimatedStudents}
                    onChange={(e) => setEstimatedStudents(Math.max(10, Number(e.target.value) || 10))}
                    className="w-full px-4 py-3 text-sm tlb-input font-mono tabular-nums rounded-[3px]"
                  />
                </div>

                <textarea
                  required
                  rows={4}
                  placeholder="Describe upcoming events (Farewell, Rag Day, Winter Hoodie Drop, Club Fest)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 text-sm tlb-input rounded-[3px]"
                />

                <ProgressSubmitButton
                  type="submit"
                  loading={submitting}
                  loadingLabel="Submitting Inquiry..."
                  className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 py-3.5 tlb-btn-primary text-[11px] cursor-pointer"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Submit School Partnership Inquiry</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </ProgressSubmitButton>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
