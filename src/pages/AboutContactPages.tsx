import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { ABOUT_FAQ_ITEMS, OFFICIAL_SOCIAL_LINKS, routeToPath } from '../lib/seo';
import { submitContactMessage } from '../services/firestoreService';
import { SiteSettings } from '../types/domain';

export const AboutPage: React.FC<{ onNavigate?: (route: AppRoute) => void }> = ({
  onNavigate,
}) => {
  return (
    <div className="pt-6 sm:pt-10 space-y-10">
      <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 lg:p-12 space-y-5">
        <TlbDeskLockupSvg className="w-36 sm:w-48 h-auto text-[#123D32]" />
        <span className="block font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
          CUSTOM MERCHANDISE FOR EVERY INSTITUTION
        </span>
        <h1
          className="font-bauhaus uppercase text-[#111111] leading-[0.94] text-balance max-w-4xl"
          style={{ fontSize: 'clamp(2.3rem, 5.2vw, 4.4rem)' }}
        >
          ACCESSIBLE CUSTOM{' '}
          <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-left">
            MERCHANDISE.
          </span>
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <p className="text-sm sm:text-base text-[#111111]/85 leading-relaxed font-medium">
            THE LAST BENCH is a student lifestyle and custom merchandise brand in Bangladesh that
            helps schools, colleges, universities, medical colleges, engineering institutions,
            student communities, and organizations create customized apparel and keepsakes.
          </p>
          <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed">
            Our goal is to make high-quality, customized institutional merchandise accessible to
            everyone—from school batch hoodies, college farewell hoodies, and custom varsity jackets
            to batch reunion merchandise built to represent pride and identity.
          </p>
        </div>
      </div>

      {/* What We Do & Who Can Order */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-8 space-y-4">
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
            WHAT WE DO
          </div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#111111]">
            CUSTOM MERCHANDISE BUILT AROUND YOUR IDEA
          </h2>
          <p className="text-sm text-[#111111]/80 leading-relaxed">
            We accept custom merchandise orders based on your ideas, designs, and requirements across
            apparel and keepsakes:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-sugo font-bold uppercase tracking-[0.06em] text-[#111111]">
            {[
              'Custom Hoodies',
              'Oversized T-Shirts',
              'Regular T-Shirts',
              'Varsity Jackets',
              'Sweatshirts',
              'Batch Merchandise',
              'Farewell T-Shirts',
              'Graduation Merchandise',
              'Departmental Hoodies',
              'Club & Event Merch',
              'Institutional Apparel',
            ].map((item) => (
              <div
                key={item}
                className="px-3 py-2.5 rounded-xl border-2 border-[#111111]/20 bg-[#F2EEDB]"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-[#E7E1CC] playful-card p-6 sm:p-8 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              WHO CAN ORDER?
            </div>
            <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#111111]">
              ANYONE CAN APPROACH THE LAST BENCH.
            </h2>
            <p className="text-sm text-[#111111]/80 leading-relaxed">
              Whether you represent a school, college, university, medical college, engineering
              institution, academic department, student club, organization, or simply have a custom
              merchandise idea, we are ready to discuss your requirements.
            </p>
          </div>
          <div className="rounded-2xl ink-texture text-[#F2EEDB] p-4 border-2 border-[#000000] space-y-1">
            <div className="font-ethnocentric text-[10px] uppercase tracking-[0.12em] text-[#D6B99A]">
              FREE DESIGNER OFFER
            </div>
            <p className="text-xs text-[#F2EEDB]/85 leading-relaxed">
              For confirmed hoodie orders exceeding 150 pieces, professional design services are
              provided free of charge, with no separate designer fee.
            </p>
          </div>
        </div>
      </div>

      {/* Our Commitment to Quality (6 Pillars) */}
      <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
            OUR COMMITMENT TO QUALITY
          </div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-4xl text-[#111111]">
            REPRESENTING IDENTITY &amp; PRIDE
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { num: '01', title: 'Quality Fabrics', desc: 'Carefully sourced cotton, fleece, and blends tailored for comfort and durability.' },
            { num: '02', title: 'Comfortable Materials', desc: 'Breathable jerseys and soft brushed interiors made for everyday campus wear.' },
            { num: '03', title: 'Professional Stitching', desc: 'Clean seams, reinforced cuffs, and consistent garment construction.' },
            { num: '04', title: 'Printing & Embroidery', desc: 'Crisp high-density embroidery, chenille crests, screen print, and DTF finishes.' },
            { num: '05', title: 'Accurate Sizing', desc: 'Reliable XS–XXL size grading across batches and large institutional runs.' },
            { num: '06', title: 'Quality Inspection', desc: 'Every order passes structured quality inspection before dispatch and delivery.' },
          ].map((pillar) => (
            <div
              key={pillar.num}
              className="rounded-2xl border-2 border-[#111111]/20 bg-[#F2EEDB] p-5 space-y-1.5"
            >
              <span className="font-mono text-xs font-bold text-[#123D32]">{pillar.num}</span>
              <h3 className="font-sugo uppercase text-lg font-bold text-[#111111]">
                {pillar.title}
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Design Services, Ambassador Program, Vision */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-7 space-y-2.5">
          <span className="font-atomic text-lg text-[#123D32]">01</span>
          <h2 className="font-sugo uppercase text-xl font-bold text-[#111111]">
            FLEXIBLE DESIGN SERVICES
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            Submit your own ready-made design, hire our designers for a custom concept, or customize
            a design from our collection.
          </p>
        </div>
        <div className="rounded-3xl bg-[#E7E1CC] playful-card p-6 sm:p-7 space-y-2.5">
          <span className="font-atomic text-lg text-[#123D32]">02</span>
          <h2 className="font-sugo uppercase text-xl font-bold text-[#111111]">
            AMBASSADOR PROGRAM
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            Students represent THE LAST BENCH in their institutions, connect communities with our
            services, and earn commissions on eligible completed orders.
          </p>
        </div>
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-7 space-y-2.5">
          <span className="font-atomic text-lg text-[#123D32]">03</span>
          <h2 className="font-sugo uppercase text-xl font-bold text-[#111111]">
            OUR NATIONWIDE VISION
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            Building a trusted nationwide student clothing brand in Bangladesh where any institution
            or community can turn creative ideas into lasting products.
          </p>
        </div>
      </div>

      {/* Frequently Asked Questions (aligned with FAQPage JSON-LD) */}
      <section className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
            FREQUENTLY ASKED QUESTIONS
          </div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-4xl text-[#111111]">
            ORDERING, DESIGN &amp; QUALITY ANSWERS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ABOUT_FAQ_ITEMS.map((item) => (
            <div
              key={item.question}
              className="rounded-2xl border-2 border-[#111111]/20 bg-[#F2EEDB] p-5 space-y-2"
            >
              <h3 className="font-sugo uppercase text-base sm:text-lg font-bold text-[#111111]">
                {item.question}
              </h3>
              <p className="text-xs sm:text-sm text-[#111111]/80 leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </div>

        {onNavigate && (
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('custom-order');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn inline-flex items-center"
            >
              START A CUSTOM ORDER →
            </a>
            <a
              href={routeToPath('schools')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('schools');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] text-[#111111] font-sugo text-xs font-bold uppercase tracking-[0.08em] playful-btn inline-flex items-center"
            >
              SCHOOL NETWORK →
            </a>
            <a
              href={routeToPath('ambassadors')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('ambassadors');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] text-[#111111] font-sugo text-xs font-bold uppercase tracking-[0.08em] playful-btn inline-flex items-center"
            >
              AMBASSADOR PROGRAM →
            </a>
          </div>
        )}
      </section>
    </div>
  );
};

export const ContactPage: React.FC<{ settings: SiteSettings }> = ({ settings }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const cleanWhatsapp = settings.whatsappNumber.replace(/[^0-9]/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, phone, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-6 sm:pt-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3 pb-6 border-b-2 border-[#111111]/20">
            <div className="inline-flex items-center gap-2.5">
              <TlbStackedCrestSvg className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 text-[#123D32]" />
              <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
                THE LAST BENCH · DIRECT STUDIO DESK
              </span>
            </div>
            <h1
              className="font-bauhaus uppercase text-[#111111] leading-[0.92] text-balance"
              style={{ fontSize: 'clamp(2.3rem, 4.8vw, 4rem)' }}
            >
              TALK TO OUR{' '}
              <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-left">
                PRODUCTION TEAM.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed font-medium">
              Questions about fabric GSM, swatch delivery, or school institutional billing? Reach out
              directly or send a message below.
            </p>
          </div>

          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl border-2 border-[#111111] bg-[#FAF7EC] flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#111111]">
                <Mail className="w-4 h-4 text-[#123D32]" />
              </div>
              <div className="min-w-0">
                <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#111111]">
                  EMAIL
                </div>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-[#123D32] font-medium hover:underline mt-0.5 block break-all"
                >
                  {settings.contactEmail}
                </a>
              </div>
            </div>

            {cleanWhatsapp && (
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl border-2 border-[#111111] bg-[#FAF7EC] flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#111111]">
                  <MessageCircle className="w-4 h-4 text-[#123D32]" />
                </div>
                <div>
                  <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#111111]">
                    WHATSAPP BUSINESS DESK
                  </div>
                  <div className="text-[#111111]/80 mt-0.5">{settings.whatsappNumber}</div>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 font-sugo text-xs uppercase font-bold text-[#123D32] underline"
                  >
                    Message on WhatsApp →
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl border-2 border-[#111111] bg-[#FAF7EC] flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#111111]">
                <MapPin className="w-4 h-4 text-[#123D32]" />
              </div>
              <div>
                <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#111111]">
                  DHAKA PRODUCTION STUDIO
                </div>
                <div className="text-[#111111]/80 mt-0.5">
                  Dhaka, Bangladesh · Nationwide Campus Shipping
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <a
                href={OFFICIAL_SOCIAL_LINKS.facebook}
                target="_blank"
                rel="me noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-2 border-[#111111] bg-[#FAF7EC] hover:bg-[#123D32] hover:text-[#F2EEDB] text-[#111111] font-sugo text-xs font-bold uppercase tracking-[0.07em] playful-btn"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.5l.5-3H13v-1.5c0-.28.22-.5.5-.5Z" />
                </svg>
                <span>Facebook · @thelastbench.bd.store</span>
              </a>
              <a
                href={OFFICIAL_SOCIAL_LINKS.instagram}
                target="_blank"
                rel="me noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-2 border-[#111111] bg-[#FAF7EC] hover:bg-[#123D32] hover:text-[#F2EEDB] text-[#111111] font-sugo text-xs font-bold uppercase tracking-[0.07em] playful-btn"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>Instagram · @thelastbench.bd.store</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-[#FAF7EC] playful-card p-5 sm:p-8">
          {sent ? (
            <div className="space-y-4 py-6">
              <div className="flex items-center gap-2 text-[#123D32] font-bauhaus uppercase text-2xl">
                <CheckCircle2 className="w-5 h-5" />
                <span>Message Received</span>
              </div>
              <p className="text-sm text-[#111111]/80">
                Thank you for contacting THE LAST BENCH. Our team will reply shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="min-h-[44px] px-6 py-3 rounded-full font-newmotor text-xs font-bold uppercase tracking-wider bg-[#111111] text-[#F2EEDB] playful-btn cursor-pointer"
              >
                SEND ANOTHER MESSAGE →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#555555] mb-2">
                  Quick Topic Select
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Batch Hoodie Quotation',
                    'Fabric Swatch Request',
                    'Custom Design Help',
                    'School / Club Partnership',
                    'Order Follow-Up',
                  ].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSubject(topic)}
                      className={`px-3 py-1.5 rounded-full text-xs font-sugo font-bold uppercase tracking-wider border-2 border-[#111111] transition-colors cursor-pointer ${
                        subject === topic
                          ? 'bg-[#123D32] text-[#F2EEDB]'
                          : 'bg-[#F2EEDB] text-[#111111] hover:bg-[#E7E1CC]'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="min-h-[44px] px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB] text-[#111111] focus:border-[#123D32] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[44px] px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB] text-[#111111] focus:border-[#123D32] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-[44px] px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB] text-[#111111] focus:border-[#123D32] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Subject *"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="min-h-[44px] px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB] text-[#111111] focus:border-[#123D32] focus:outline-none"
                />
              </div>
              <textarea
                required
                rows={4}
                placeholder="How can THE LAST BENCH studio help your school or batch? *"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB] text-[#111111] focus:border-[#123D32] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] py-4 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer"
              >
                {submitting ? 'SENDING...' : 'SEND MESSAGE →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
