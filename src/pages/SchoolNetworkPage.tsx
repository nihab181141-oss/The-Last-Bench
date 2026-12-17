import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Layers, ShieldCheck, Users } from 'lucide-react';
import { motion } from 'motion/react';
import {
  CatalogSkeletonGrid,
  ProgressSubmitButton,
} from '../components/motion/PremiumInteractions';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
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
    <div className="pt-8 sm:pt-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 tlb-surface-mint p-6 sm:p-10 space-y-3.5 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2.5">
            <TlbStackedCrestSvg className="w-9 h-9 shrink-0 text-[#073D30]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              THE LAST BENCH · INSTITUTIONAL NETWORK
            </span>
          </div>
          <h1
            className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4rem)' }}
          >
            CUSTOM MERCH FOR{' '}
            <span className="font-atomic text-[#073D30] inline-block">EVERY INSTITUTION.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed max-w-2xl font-medium">
            Whether you represent a school, college, university, medical college, engineering
            institution, academic department, student club, or organization, THE LAST BENCH delivers
            quality fabrics, accurate sizing, and thorough inspection from small batches to large
            institutional runs.
          </p>
        </div>

        <div className="lg:col-span-5 tlb-surface-green p-7 sm:p-9 space-y-4 flex flex-col justify-between">
          <TlbDeskLockupSvg className="w-40 sm:w-44 h-auto text-[#FFFFFF]" />
          <div className="space-y-2">
            <div className="font-ethnocentric text-[10px] uppercase tracking-[0.12em] text-[#D2EFE0]">
              FREE DESIGNER OFFER · 150+ HOODIES
            </div>
            <p className="text-sm text-[#E1F6EA]/90 leading-relaxed">
              For confirmed hoodie orders exceeding 150 pieces, professional design services are
              provided free of charge with no separate designer fee—ideal for departments, batches,
              and campus-wide drops.
            </p>
          </div>
        </div>
      </div>

      {/* 4 Partnership Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            icon: Building2,
            title: 'WHO CAN ORDER',
            desc: 'Schools, colleges, universities, medical & engineering institutions, clubs, and organizations.',
          },
          {
            icon: Layers,
            title: 'THREE DESIGN OPTIONS',
            desc: 'Submit ready-made artwork, hire our designers, or customize a design from our collection.',
          },
          {
            icon: Users,
            title: 'DEDICATED COORDINATOR',
            desc: 'Review requirements, choose fabrics and customization, confirm quotes, and track delivery.',
          },
          {
            icon: ShieldCheck,
            title: 'QUALITY INSPECTION',
            desc: 'Quality fabrics, professional stitching, accurate sizing, and inspection before every delivery.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="tlb-card p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#073D30]" aria-hidden="true" />
              </div>
              <h2 className="font-sugo uppercase text-lg font-bold text-[#0F1A16]">
                {item.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#4D5E57] leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Live Registered Partner Directory (Real Firestore Records Only) */}
      <div className="tlb-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16]">
            ACTIVE SCHOOL NETWORK DIRECTORY
          </h2>
          <p className="text-xs sm:text-sm text-[#4D5E57] mt-1">
            Verified partner institutions onboarded by THE LAST BENCH operations team
          </p>
        </div>

        {loadingSchools ? (
          <CatalogSkeletonGrid count={3} />
        ) : schools.length === 0 ? (
          <div className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-5 text-sm text-[#4D5E57]">
            Partner schools will appear here once onboarded. Submit a partnership inquiry below to
            register your school or student council.
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {schools.map((sch) => (
              <div
                key={sch.id}
                className="p-5 rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] space-y-1"
              >
                <div className="font-sugo text-xs font-bold text-[#073D30] uppercase tracking-wider">
                  {sch.institutionType}
                </div>
                <div className="font-sugo uppercase text-lg font-bold text-[#0F1A16]">
                  {sch.name}
                </div>
                <div className="text-xs text-[#4D5E57]">
                  {sch.city}, {sch.district}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Partnership Inquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-bauhaus uppercase text-3xl sm:text-4xl text-[#0F1A16] leading-[0.98]">
            APPLY FOR SCHOOL NETWORK PARTNERSHIP
          </h2>
          <p className="text-sm text-[#4D5E57] leading-relaxed">
            Whether you are a school administrator, faculty advisor, club president, or senior batch
            committee, tell us about your institution and upcoming events.
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-[#4D5E57] pt-2">
            <li>• Minimum cohort size: 20 units per product style</li>
            <li>• Delivery coverage across Bangladesh</li>
            <li>• Dedicated coordinator assigned upon review</li>
          </ul>
        </div>

        <div className="lg:col-span-7 tlb-card p-6 sm:p-8">
          {submitted ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2 text-[#073D30] font-bauhaus uppercase text-2xl">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>Partnership Inquiry Submitted</span>
              </div>
              <p className="text-sm text-[#4D5E57]">
                Thank you. Our Institutional Partnerships Lead will review your school details and
                follow up with catalog and swatch options.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="min-h-[44px] px-6 py-3 rounded-full font-newmotor text-xs font-bold uppercase tracking-wider tlb-btn-primary cursor-pointer"
              >
                SUBMIT ANOTHER INQUIRY →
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
                  className="px-3.5 py-2.5 text-sm tlb-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Campus Area & District *"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="px-3.5 py-2.5 text-sm tlb-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Contact Person Name *"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="px-3.5 py-2.5 text-sm tlb-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Role (e.g. Vice Principal / Batch Rep) *"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="px-3.5 py-2.5 text-sm tlb-input"
                />
                <input
                  type="email"
                  required
                  placeholder="Official or Personal Email *"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="px-3.5 py-2.5 text-sm tlb-input"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp Number *"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="px-3.5 py-2.5 text-sm tlb-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                  Estimated Student / Batch Reach
                </label>
                <input
                  type="number"
                  min={10}
                  max={10000}
                  value={estimatedStudents}
                  onChange={(e) => setEstimatedStudents(Math.max(10, Number(e.target.value) || 10))}
                  className="w-full px-3.5 py-2.5 text-sm tlb-input font-mono tabular-nums"
                />
              </div>

              <textarea
                required
                rows={3}
                placeholder="Describe upcoming events (Farewell, Rag Day, Winter Hoodie Drop, Club Fest)..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm tlb-input"
              />

              <ProgressSubmitButton
                type="submit"
                loading={submitting}
                loadingLabel="SUBMITTING INQUIRY..."
                className="w-full min-h-[50px] py-4 rounded-full tlb-btn-primary font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                SUBMIT SCHOOL PARTNERSHIP INQUIRY →
              </ProgressSubmitButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
