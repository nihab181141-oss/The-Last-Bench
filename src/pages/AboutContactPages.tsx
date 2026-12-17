import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { ProgressSubmitButton } from '../components/motion/PremiumInteractions';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { ABOUT_FAQ_ITEMS, OFFICIAL_SOCIAL_LINKS, routeToPath } from '../lib/seo';
import { submitContactMessage } from '../services/firestoreService';
import { SiteSettings } from '../types/domain';

export const AboutPage: React.FC<{ onNavigate?: (route: AppRoute) => void }> = ({
  onNavigate,
}) => {
  return (
    <div className="pt-8 sm:pt-10 space-y-10">
      <div className="tlb-surface-mint p-6 sm:p-10 lg:p-12 space-y-5">
        <TlbDeskLockupSvg className="w-36 sm:w-44 h-auto text-[#073D30]" />
        <span className="block font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
          CUSTOM MERCHANDISE FOR EVERY INSTITUTION
        </span>
        <h1
          className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] text-balance max-w-4xl"
          style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)' }}
        >
          ACCESSIBLE CUSTOM{' '}
          <span className="font-atomic text-[#073D30] inline-block">MERCHANDISE.</span>
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <p className="text-sm sm:text-base text-[#0F1A16] leading-relaxed font-medium">
            THE LAST BENCH is a student lifestyle and custom merchandise brand in Bangladesh that
            helps schools, colleges, universities, medical colleges, engineering institutions,
            student communities, and organizations create customized apparel and keepsakes.
          </p>
          <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed">
            Our goal is to make high-quality, customized institutional merchandise accessible to
            everyone—from school batch hoodies, college farewell hoodies, and custom varsity jackets
            to batch reunion merchandise built to represent pride and identity.
          </p>
        </div>
      </div>

      {/* What We Do & Who Can Order */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 tlb-card p-6 sm:p-8 space-y-4">
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
            WHAT WE DO
          </div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16]">
            CUSTOM MERCHANDISE BUILT AROUND YOUR IDEA
          </h2>
          <p className="text-sm text-[#4D5E57] leading-relaxed">
            We accept custom merchandise orders based on your ideas, designs, and requirements across
            apparel and keepsakes:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-sugo font-bold uppercase tracking-[0.06em] text-[#0F1A16]">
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
                className="px-3.5 py-2.5 rounded-xl border border-[#D4E5DC] bg-[#F2FBF6]"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 tlb-surface-mint p-6 sm:p-8 space-y-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              WHO CAN ORDER?
            </div>
            <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16]">
              ANYONE CAN APPROACH THE LAST BENCH.
            </h2>
            <p className="text-sm text-[#4D5E57] leading-relaxed">
              Whether you represent a school, college, university, medical college, engineering
              institution, academic department, student club, organization, or simply have a custom
              merchandise idea, we are ready to discuss your requirements.
            </p>
          </div>
          <div className="tlb-surface-green p-5 space-y-1.5">
            <div className="font-ethnocentric text-[10px] uppercase tracking-[0.12em] text-[#D2EFE0]">
              FREE DESIGNER OFFER
            </div>
            <p className="text-xs sm:text-sm text-[#E1F6EA]/90 leading-relaxed">
              For confirmed hoodie orders exceeding 150 pieces, professional design services are
              provided free of charge, with no separate designer fee.
            </p>
          </div>
        </div>
      </div>

      {/* Our Commitment to Quality (6 Pillars) */}
      <div className="tlb-card p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
            OUR COMMITMENT TO QUALITY
          </div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-4xl text-[#0F1A16]">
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
              className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-5 space-y-1.5"
            >
              <span className="font-mono text-xs font-bold text-[#073D30]">{pillar.num}</span>
              <h3 className="font-sugo uppercase text-lg font-bold text-[#0F1A16]">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#4D5E57] leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Design Services, Ambassador Program, Vision */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        <div className="tlb-card p-6 sm:p-7 space-y-2.5">
          <span className="font-mono text-sm font-bold text-[#073D30]">01</span>
          <h2 className="font-sugo uppercase text-xl font-bold text-[#0F1A16]">
            FLEXIBLE DESIGN SERVICES
          </h2>
          <p className="text-sm text-[#4D5E57] leading-relaxed">
            Submit your own ready-made design, hire our designers for a custom concept, or customize
            a design from our collection.
          </p>
        </div>
        <div className="tlb-surface-mint p-6 sm:p-7 space-y-2.5">
          <span className="font-mono text-sm font-bold text-[#073D30]">02</span>
          <h2 className="font-sugo uppercase text-xl font-bold text-[#0F1A16]">
            AMBASSADOR PROGRAM
          </h2>
          <p className="text-sm text-[#4D5E57] leading-relaxed">
            Students represent THE LAST BENCH in their institutions, connect communities with our
            services, and earn commissions on eligible completed orders.
          </p>
        </div>
        <div className="tlb-card p-6 sm:p-7 space-y-2.5">
          <span className="font-mono text-sm font-bold text-[#073D30]">03</span>
          <h2 className="font-sugo uppercase text-xl font-bold text-[#0F1A16]">
            OUR NATIONWIDE VISION
          </h2>
          <p className="text-sm text-[#4D5E57] leading-relaxed">
            Building a trusted nationwide student clothing brand in Bangladesh where any institution
            or community can turn creative ideas into lasting products.
          </p>
        </div>
      </div>

      {/* Frequently Asked Questions (aligned with FAQPage JSON-LD) */}
      <section className="tlb-card p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
            FREQUENTLY ASKED QUESTIONS
          </div>
          <h2 className="font-bauhaus uppercase text-2xl sm:text-4xl text-[#0F1A16]">
            ORDERING, DESIGN &amp; QUALITY ANSWERS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ABOUT_FAQ_ITEMS.map((item) => (
            <div
              key={item.question}
              className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-5 space-y-2"
            >
              <h3 className="font-sugo uppercase text-base sm:text-lg font-bold text-[#0F1A16]">
                {item.question}
              </h3>
              <p className="text-xs sm:text-sm text-[#4D5E57] leading-relaxed">{item.answer}</p>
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
              className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center"
            >
              START A CUSTOM ORDER →
            </a>
            <a
              href={routeToPath('schools')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('schools');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center"
            >
              SCHOOL NETWORK →
            </a>
            <a
              href={routeToPath('ambassadors')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('ambassadors');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center"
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
    <div className="pt-8 sm:pt-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3 pb-6 border-b border-[#D4E5DC]">
            <div className="inline-flex items-center gap-2.5">
              <TlbStackedCrestSvg className="w-9 h-9 shrink-0 text-[#073D30]" />
              <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
                THE LAST BENCH · DIRECT STUDIO DESK
              </span>
            </div>
            <h1
              className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] text-balance"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.8rem)' }}
            >
              TALK TO OUR{' '}
              <span className="font-atomic text-[#073D30] inline-block">PRODUCTION TEAM.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed font-medium">
              Questions about fabric GSM, swatch delivery, or school institutional billing? Reach out
              directly or send a message below.
            </p>
          </div>

          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#073D30]" />
              </div>
              <div className="min-w-0">
                <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16]">
                  EMAIL
                </div>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-[#073D30] font-medium hover:underline mt-0.5 block break-all"
                >
                  {settings.contactEmail}
                </a>
              </div>
            </div>

            {cleanWhatsapp && (
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 text-[#073D30]" />
                </div>
                <div>
                  <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16]">
                    WHATSAPP BUSINESS DESK
                  </div>
                  <div className="text-[#4D5E57] mt-0.5 font-mono text-xs">
                    {settings.whatsappNumber}
                  </div>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 font-sugo text-xs uppercase font-bold text-[#073D30] underline"
                  >
                    Message on WhatsApp →
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#073D30]" />
              </div>
              <div>
                <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16]">
                  DHAKA PRODUCTION STUDIO
                </div>
                <div className="text-[#4D5E57] mt-0.5">
                  Dhaka, Bangladesh · Nationwide Campus Shipping
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <a
                href={OFFICIAL_SOCIAL_LINKS.facebook}
                target="_blank"
                rel="me noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.07em]"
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
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.07em]"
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

        <div className="lg:col-span-7 tlb-card p-6 sm:p-8">
          {sent ? (
            <div className="space-y-4 py-6">
              <div className="flex items-center gap-2 text-[#073D30] font-bauhaus uppercase text-2xl">
                <CheckCircle2 className="w-5 h-5" />
                <span>Message Received</span>
              </div>
              <p className="text-sm text-[#4D5E57]">
                Thank you for contacting THE LAST BENCH. Our team will reply shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="min-h-[44px] px-6 py-3 rounded-full font-newmotor text-xs font-bold uppercase tracking-wider tlb-btn-primary cursor-pointer"
              >
                SEND ANOTHER MESSAGE →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <div className="font-sugo text-xs font-bold uppercase tracking-wider text-[#4D5E57] mb-2">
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
                      className={`px-3.5 py-1.5 rounded-full text-xs font-sugo font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                        subject === topic
                          ? 'bg-[#073D30] text-[#FFFFFF] border-[#073D30]'
                          : 'bg-[#F2FBF6] text-[#0F1A16] border-[#D4E5DC] hover:bg-[#E1F6EA]'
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
                  className="min-h-[44px] px-4 py-2.5 text-sm tlb-input"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[44px] px-4 py-2.5 text-sm tlb-input"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-[44px] px-4 py-2.5 text-sm tlb-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Subject *"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="min-h-[44px] px-4 py-2.5 text-sm tlb-input"
                />
              </div>
              <textarea
                required
                rows={4}
                placeholder="How can THE LAST BENCH studio help your school or batch? *"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-2.5 text-sm tlb-input"
              />
              <ProgressSubmitButton
                type="submit"
                loading={submitting}
                loadingLabel="SENDING MESSAGE..."
                className="w-full min-h-[50px] py-4 rounded-full tlb-btn-primary font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                SEND MESSAGE →
              </ProgressSubmitButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
