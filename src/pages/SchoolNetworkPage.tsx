import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Layers, ShieldCheck, Users } from 'lucide-react';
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b-2 border-[#111111]/20 pb-8">
        <div className="lg:col-span-7 space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <TlbStackedCrestSvg className="w-10 h-10 shrink-0 text-[#123D32]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              THE LAST BENCH · INSTITUTIONAL NETWORK
            </span>
          </div>
          <h1
            className="font-bauhaus uppercase text-[#111111] leading-[0.92]"
            style={{ fontSize: 'clamp(2.4rem, 5.2vw, 4.4rem)' }}
          >
            CUSTOM MERCH FOR{' '}
            <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-left">
              EVERY INSTITUTION.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed max-w-2xl font-medium">
            Whether you represent a school, college, university, medical college, engineering
            institution, academic department, student club, or organization, THE LAST BENCH delivers
            quality fabrics, accurate sizing, and thorough inspection from small batches to large
            institutional runs.
          </p>
        </div>

        <div className="lg:col-span-5 rounded-3xl ink-texture text-[#F2EEDB] border-2 border-[#000000] p-7 sm:p-8 space-y-4 shadow-[6px_6px_0px_#123D32]">
          <TlbDeskLockupSvg className="w-40 sm:w-48 h-auto text-[#F2EEDB]" />
          <div className="inline-block px-3.5 py-1 rounded-full bg-[#D6B99A]/20 border border-[#D6B99A]/40 font-ethnocentric text-[10px] uppercase tracking-[0.12em] text-[#D6B99A]">
            FREE DESIGNER OFFER · 150+ HOODIES
          </div>
          <p className="text-sm text-[#F2EEDB]/85 leading-relaxed">
            For confirmed hoodie orders exceeding 150 pieces, professional design services are
            provided free of charge with no separate designer fee—ideal for departments, batches,
            and campus-wide drops.
          </p>
        </div>
      </div>

      {/* 4 Rounded Partnership Pillars */}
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
            <div
              key={item.title}
              className="rounded-3xl bg-[#FAF7EC] playful-card p-6 space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl border-2 border-[#111111] bg-[#F2EEDB] flex items-center justify-center shadow-[2px_2px_0px_#111111]">
                <Icon className="w-5 h-5 text-[#123D32]" aria-hidden="true" />
              </div>
              <h2 className="font-sugo uppercase text-lg font-bold text-[#111111]">
                {item.title}
              </h2>
              <p className="text-xs text-[#555555] leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Live Registered Partner Directory (Real Firestore Records Only) */}
      <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#111111]">
            ACTIVE SCHOOL NETWORK DIRECTORY
          </h2>
          <p className="text-xs text-[#555555] mt-1">
            Verified partner institutions onboarded by THE LAST BENCH operations team
          </p>
        </div>

        {loadingSchools ? (
          <div className="text-sm font-sugo text-[#555555] py-4">Loading network directory...</div>
        ) : schools.length === 0 ? (
          <div className="rounded-2xl border-2 border-[#111111]/20 bg-[#F2EEDB] p-5 text-sm text-[#111111]/80">
            Partner schools will appear here once onboarded. Submit a partnership inquiry below to
            register your school or student council.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {schools.map((sch) => (
              <div
                key={sch.id}
                className="p-5 rounded-2xl border-2 border-[#111111] bg-[#F2EEDB] shadow-[3px_3px_0px_#111111]"
              >
                <div className="font-sugo text-xs font-bold text-[#123D32] uppercase tracking-wider">
                  {sch.institutionType}
                </div>
                <div className="font-sugo uppercase text-lg font-bold text-[#111111] mt-1">
                  {sch.name}
                </div>
                <div className="text-xs text-[#555555] mt-1">
                  {sch.city}, {sch.district}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Partnership Inquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-bauhaus uppercase text-3xl sm:text-4xl text-[#111111] leading-[0.96]">
            APPLY FOR SCHOOL NETWORK PARTNERSHIP
          </h2>
          <p className="text-sm text-[#111111]/75 leading-relaxed">
            Whether you are a school administrator, faculty advisor, club president, or senior batch
            committee, tell us about your institution and upcoming events.
          </p>
          <ul className="space-y-2 text-xs text-[#111111]/75 pt-2">
            <li>• Minimum cohort size: 20 units per product style</li>
            <li>• Delivery coverage across Bangladesh</li>
            <li>• Dedicated coordinator assigned upon review</li>
          </ul>
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-8">
          {submitted ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2 text-[#123D32] font-bauhaus uppercase text-2xl">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>Partnership Inquiry Submitted</span>
              </div>
              <p className="text-sm text-[#111111]/80">
                Thank you. Our Institutional Partnerships Lead will review your school details and
                follow up with catalog and swatch options.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-3 rounded-full font-newmotor text-xs font-bold uppercase tracking-wider bg-[#111111] text-[#F2EEDB] hover:bg-[#123D32] playful-btn cursor-pointer"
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
                  className="px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111] focus:outline-none focus:border-[#123D32]"
                />
                <input
                  type="text"
                  required
                  placeholder="Campus Area & District *"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111] focus:outline-none focus:border-[#123D32]"
                />
                <input
                  type="text"
                  required
                  placeholder="Contact Person Name *"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111] focus:outline-none focus:border-[#123D32]"
                />
                <input
                  type="text"
                  required
                  placeholder="Role (e.g. Vice Principal / Batch Rep) *"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111] focus:outline-none focus:border-[#123D32]"
                />
                <input
                  type="email"
                  required
                  placeholder="Official or Personal Email *"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111] focus:outline-none focus:border-[#123D32]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp Number *"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111] focus:outline-none focus:border-[#123D32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                  Estimated Student / Batch Reach
                </label>
                <input
                  type="number"
                  min={10}
                  max={10000}
                  value={estimatedStudents}
                  onChange={(e) => setEstimatedStudents(Math.max(10, Number(e.target.value) || 10))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white font-mono tabular-nums text-[#111111] focus:outline-none focus:border-[#123D32]"
                />
              </div>

              <textarea
                required
                rows={3}
                placeholder="Describe upcoming events (Farewell, Rag Day, Winter Hoodie Drop, Club Fest)..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111] focus:outline-none focus:border-[#123D32]"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer"
              >
                {submitting ? 'SUBMITTING...' : 'SUBMIT SCHOOL PARTNERSHIP INQUIRY →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
