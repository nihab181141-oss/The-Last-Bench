import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  Feather,
  Globe,
  GraduationCap,
  HelpCircle,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Ruler,
  Scissors,
  Send,
  ShieldCheck,
  Shirt,
  Sparkles,
  Tag,
  User,
  Users,
} from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { ProgressSubmitButton } from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { BRAND_IMAGES } from '../data/foundingCatalog';
import { ABOUT_FAQ_ITEMS, OFFICIAL_SOCIAL_LINKS, routeToPath } from '../lib/seo';
import { submitContactMessage } from '../services/firestoreService';
import { SiteSettings } from '../types/domain';

export const AboutPage: React.FC<{ onNavigate?: (route: AppRoute) => void }> = ({
  onNavigate,
}) => {
  return (
    <div className="w-full bg-[#FFFFFF]">
      {/* Full-Bleed Photographic Midnight Masthead */}
      <section className="relative w-full bg-[#001F19] text-[#FFFFFF] overflow-hidden border-b border-[#C8F34A]/15">
        <ResilientImage
          src={BRAND_IMAGES.spotlightLifestyle}
          alt="Students celebrating shared campus memories"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-26"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/88 to-[#001F19]/64"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24 space-y-6">
          <TlbDeskLockupSvg variant="dark" className="w-32 sm:w-40 h-auto" />
          <span className="tlb-eyebrow-dark">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Custom Merchandise for Every Institution
          </span>
          <h1
            className="font-serif font-medium text-[#FFFFFF] leading-[1.03] tracking-[-0.03em] text-balance max-w-4xl"
            style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.75rem)' }}
          >
            Accessible custom{' '}
            <span className="font-editorial-italic text-[#C8F34A]">merchandise.</span>
          </h1>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2 max-w-5xl">
            <p className="text-sm sm:text-base text-[#F5F4DC] leading-relaxed font-medium">
              THE LAST BENCH is a student lifestyle and custom merchandise brand in Bangladesh that
              helps schools, colleges, universities, medical colleges, engineering institutions,
              student communities, and organizations create customized apparel and keepsakes.
            </p>
            <p className="text-sm sm:text-base text-[#C6DCD0] leading-relaxed">
              Our goal is to make high-quality, customized institutional merchandise accessible to
              everyone—from school batch hoodies, college farewell hoodies, and custom varsity
              jackets to batch reunion merchandise built to represent pride and identity.
            </p>
          </div>
        </div>
      </section>

      {/* What We Do & Who Can Order */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 tlb-card-lux p-7 sm:p-10 space-y-5">
            <span className="tlb-eyebrow-light">
              <Layers className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
              What We Do
            </span>
            <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.08]">
              Custom merchandise built around your{' '}
              <span className="font-editorial-italic text-[#063D30]">idea.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
              We accept custom merchandise orders based on your ideas, designs, and requirements
              across apparel and keepsakes:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs font-heading font-bold uppercase tracking-[0.06em] text-[#001F19]">
              {[
                { icon: Shirt, label: 'Custom Hoodies' },
                { icon: Layers, label: 'Oversized T-Shirts' },
                { icon: Tag, label: 'Regular T-Shirts' },
                { icon: Award, label: 'Varsity Jackets' },
                { icon: Feather, label: 'Sweatshirts' },
                { icon: Users, label: 'Batch Merchandise' },
                { icon: Sparkles, label: 'Farewell T-Shirts' },
                { icon: GraduationCap, label: 'Graduation Merch' },
                { icon: Building2, label: 'Dept. Hoodies' },
                { icon: Compass, label: 'Club & Event Merch' },
                { icon: ShieldCheck, label: 'Institutional Gear' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] border border-[#D9DFCE] bg-[#FAF9EC]"
                >
                  <Icon className="w-3.5 h-3.5 text-[#39B96B] shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 tlb-card-ivory p-7 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-3.5">
              <span className="tlb-eyebrow-light">
                <Users className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                Who Can Order?
              </span>
              <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.08]">
                Anyone can approach{' '}
                <span className="font-editorial-italic text-[#063D30]">The Last Bench.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
                Whether you represent a school, college, university, medical college, engineering
                institution, academic department, student club, organization, or simply have a
                custom merchandise idea, we are ready to discuss your requirements.
              </p>
            </div>
            <div className="tlb-card-dark text-[#FFFFFF] p-6 space-y-2">
              <div className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8F34A]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Free Designer Offer
              </div>
              <p className="text-xs sm:text-sm text-[#F5F4DC]/92 leading-relaxed">
                For confirmed hoodie orders exceeding 150 pieces, professional design services are
                provided free of charge, with no separate designer fee.
              </p>
            </div>
          </div>
        </div>

        {/* Authentic Studio & Campus Photo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-5 aspect-[4/3] md:aspect-auto md:min-h-[300px] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
            <ResilientImage
              src={BRAND_IMAGES.heroCampus}
              alt="THE LAST BENCH students wearing official batch hoodies"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-4 aspect-[4/3] md:aspect-auto md:min-h-[300px] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
            <ResilientImage
              src={BRAND_IMAGES.atelierCraft}
              alt="Fabric quality and tailoring craft"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-3 aspect-[4/3] md:aspect-auto md:min-h-[300px] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
            <ResilientImage
              src={BRAND_IMAGES.styledShirts}
              alt="Finished cotton garments prepared for inspection"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Our Commitment to Quality (Warm Ivory Band) */}
      <section className="w-full bg-[#F5F4DC] border-y border-[#D9DFCE]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.22em] text-[#063D30]">
              Our Commitment to Quality
            </div>
            <h2 className="font-serif font-medium text-3xl sm:text-5xl text-[#001F19] leading-[1.06] tracking-[-0.02em]">
              Representing identity &amp;{' '}
              <span className="font-editorial-italic text-[#063D30]">pride.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                num: '01',
                icon: Layers,
                title: 'Quality Fabrics',
                desc: 'Carefully sourced cotton, fleece, and blends tailored for comfort and durability.',
              },
              {
                num: '02',
                icon: Feather,
                title: 'Comfortable Materials',
                desc: 'Breathable jerseys and soft brushed interiors made for everyday campus wear.',
              },
              {
                num: '03',
                icon: Scissors,
                title: 'Professional Stitching',
                desc: 'Clean seams, reinforced cuffs, and consistent garment construction.',
              },
              {
                num: '04',
                icon: Palette,
                title: 'Printing & Embroidery',
                desc: 'Crisp high-density embroidery, chenille crests, screen print, and DTF finishes.',
              },
              {
                num: '05',
                icon: Ruler,
                title: 'Accurate Sizing',
                desc: 'Reliable XS–XXL size grading across batches and large institutional runs.',
              },
              {
                num: '06',
                icon: ShieldCheck,
                title: 'Quality Inspection',
                desc: 'Every order passes structured quality inspection before dispatch and delivery.',
              },
            ].map(({ num, icon: Icon, title, desc }) => (
              <div
                key={num}
                className="group tlb-card-lux p-6 sm:p-7 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="tlb-icon-box">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#063D30]">{num}</span>
                </div>
                <h3 className="font-serif font-medium text-2xl text-[#001F19]">{title}</h3>
                <p className="text-xs sm:text-sm text-[#43544B] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Design Services, Ambassador Program, Vision + FAQ */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              icon: Palette,
              title: 'Flexible design services',
              desc: 'Submit your own ready-made design, hire our designers for a custom concept, or customize a design from our collection.',
              cls: 'tlb-card-lux',
            },
            {
              num: '02',
              icon: Award,
              title: 'Ambassador program',
              desc: 'Students represent THE LAST BENCH in their institutions, connect communities with our services, and earn commissions on eligible completed orders.',
              cls: 'tlb-card-ivory',
            },
            {
              num: '03',
              icon: Globe,
              title: 'Our nationwide vision',
              desc: 'Building a trusted nationwide student clothing brand in Bangladesh where any institution or community can turn creative ideas into lasting products.',
              cls: 'tlb-card-lux',
            },
          ].map(({ num, icon: Icon, title, desc, cls }) => (
            <div key={num} className={`group ${cls} p-7 space-y-3`}>
              <div className="flex items-center justify-between">
                <span className="tlb-icon-box-dark">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-[#063D30]">{num}</span>
              </div>
              <h2 className="font-serif font-medium text-2xl text-[#001F19]">{title}</h2>
              <p className="text-sm text-[#43544B] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Frequently Asked Questions */}
        <div className="tlb-card-ivory p-7 sm:p-11 space-y-8">
          <div className="space-y-2">
            <span className="tlb-eyebrow-light">
              <HelpCircle className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
              Frequently Asked Questions
            </span>
            <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.08]">
              Ordering, design &amp; quality{' '}
              <span className="font-editorial-italic text-[#063D30]">answers.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ABOUT_FAQ_ITEMS.map((item) => (
              <div
                key={item.question}
                className="tlb-card-lux p-6 space-y-2"
              >
                <h3 className="flex items-start gap-2.5 font-serif font-medium text-xl text-[#001F19]">
                  <HelpCircle className="w-4 h-4 text-[#39B96B] shrink-0 mt-1.5" aria-hidden="true" />
                  <span>{item.question}</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#43544B] leading-relaxed pl-6">{item.answer}</p>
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
                className="min-h-[48px] px-7 py-3 tlb-btn-primary text-[11px] inline-flex items-center gap-2"
              >
                <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Start a Custom Order</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={routeToPath('schools')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('schools');
                }}
                className="min-h-[48px] px-7 py-3 tlb-btn-secondary text-[11px] uppercase inline-flex items-center gap-2"
              >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>School Network</span>
              </a>
              <a
                href={routeToPath('ambassadors')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('ambassadors');
                }}
                className="min-h-[48px] px-7 py-3 tlb-btn-secondary text-[11px] uppercase inline-flex items-center gap-2"
              >
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ambassador Program</span>
              </a>
            </div>
          )}
        </div>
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
    <div className="w-full bg-[#FFFFFF]">
      {/* Full-Bleed Photographic Midnight Masthead */}
      <section className="relative w-full bg-[#001F19] text-[#FFFFFF] overflow-hidden border-b border-[#C8F34A]/15">
        <ResilientImage
          src={BRAND_IMAGES.notebookDesk}
          alt="THE LAST BENCH studio contact desk"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-26"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/88 to-[#001F19]/64"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24 space-y-4 max-w-3xl">
          <TlbDeskLockupSvg variant="dark" className="w-28 sm:w-32 h-auto" />
          <span className="tlb-eyebrow-dark">
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            The Last Bench · Direct Studio Desk
          </span>
          <h1
            className="font-serif font-medium text-[#FFFFFF] leading-[1.03] tracking-[-0.03em] text-balance"
            style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.75rem)' }}
          >
            Talk to our{' '}
            <span className="font-editorial-italic text-[#C8F34A]">production team.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#D3E5DC] max-w-2xl leading-relaxed">
            Questions about fabric GSM, swatch delivery, or school institutional billing? Reach out
            directly or send a message below.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4 pb-5 border-b border-[#D9DFCE]">
                <div className="w-11 h-11 rounded-[4px] bg-[#001F19] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#C8F34A]" />
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-[#063D30]">
                    Email
                  </div>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="font-serif font-medium text-xl text-[#001F19] hover:text-[#063D30] hover:underline mt-0.5 block break-all"
                  >
                    {settings.contactEmail}
                  </a>
                </div>
              </div>

              {cleanWhatsapp && (
                <div className="flex items-start gap-4 pb-5 border-b border-[#D9DFCE]">
                  <div className="w-11 h-11 rounded-[4px] bg-[#001F19] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4 text-[#C8F34A]" />
                  </div>
                  <div>
                    <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-[#063D30]">
                      WhatsApp Business Desk
                    </div>
                    <div className="text-[#001F19] mt-0.5 font-mono text-sm font-semibold">
                      {settings.whatsappNumber}
                    </div>
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-1.5 font-heading text-[11px] uppercase font-semibold tracking-[0.14em] text-[#063D30] hover:underline"
                    >
                      <span>Message on WhatsApp</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4 pb-5 border-b border-[#D9DFCE]">
                <div className="w-11 h-11 rounded-[4px] bg-[#001F19] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#C8F34A]" />
                </div>
                <div>
                  <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-[#063D30]">
                    Dhaka Production Studio
                  </div>
                  <div className="text-[#43544B] mt-0.5">
                    Dhaka, Bangladesh · Nationwide Campus Shipping
                  </div>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap gap-2.5">
                <a
                  href={OFFICIAL_SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[3px] tlb-btn-secondary font-heading text-[11px] font-semibold uppercase tracking-[0.12em]"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.5l.5-3H13v-1.5c0-.28.22-.5.5-.5Z" />
                  </svg>
                  <span>Facebook</span>
                </a>
                <a
                  href={OFFICIAL_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[3px] tlb-btn-secondary font-heading text-[11px] font-semibold uppercase tracking-[0.12em]"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>
              </div>
            </div>

            <div className="aspect-[16/10] rounded-[6px] overflow-hidden border border-[#D9DFCE]">
              <ResilientImage
                src={BRAND_IMAGES.apparelStudio}
                alt="THE LAST BENCH apparel studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 tlb-card-ivory p-7 sm:p-10">
            {sent ? (
              <div className="space-y-4 py-8">
                <div className="flex items-center gap-2.5 text-[#063D30] font-serif font-medium text-3xl">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>Message received</span>
                </div>
                <p className="text-sm text-[#43544B] leading-relaxed">
                  Thank you for contacting THE LAST BENCH. Our team will reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="min-h-[48px] inline-flex items-center gap-2 px-7 py-3 tlb-btn-primary text-[11px] cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send Another Message</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-[#063D30] mb-2.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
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
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-heading font-bold uppercase tracking-[0.09em] border transition-all cursor-pointer ${
                          subject === topic
                            ? 'bg-[#001F19] text-[#C8F34A] border-[#001F19] shadow-sm'
                            : 'bg-[#FFFFFF] text-[#001F19] border-[#D9DFCE] hover:bg-[#F5F4DC]'
                        }`}
                      >
                        <Tag className="w-3 h-3" aria-hidden="true" />
                        <span>{topic}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-[#063D30]">
                      <User className="w-3 h-3 text-[#39B96B]" aria-hidden="true" />
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm tlb-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-[#063D30]">
                      <Mail className="w-3 h-3 text-[#39B96B]" aria-hidden="true" />
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm tlb-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-[#063D30]">
                      <Phone className="w-3 h-3 text-[#39B96B]" aria-hidden="true" />
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+8801..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm tlb-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-[#063D30]">
                      <Tag className="w-3 h-3 text-[#39B96B]" aria-hidden="true" />
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Topic"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm tlb-input"
                    />
                  </div>
                </div>
                <textarea
                  required
                  rows={5}
                  placeholder="How can THE LAST BENCH studio help your school or batch? *"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 text-sm tlb-input"
                />
                <ProgressSubmitButton
                  type="submit"
                  loading={submitting}
                  loadingLabel="Sending Message..."
                  className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 py-3.5 tlb-btn-primary text-[11px] cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send Message</span>
                </ProgressSubmitButton>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
