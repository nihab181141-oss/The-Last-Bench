import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { submitContactMessage } from '../services/firestoreService';
import { SiteSettings } from '../types/domain';

export const AboutPage: React.FC = () => {
  return (
    <div className="pt-6 sm:pt-10 space-y-10">
      <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 lg:p-12 space-y-5">
        <TlbDeskLockupSvg className="w-36 sm:w-48 h-auto text-[#123D32]" />
        <span className="block font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
          OUR BRAND STORY
        </span>
        <h1
          className="font-kage uppercase text-[#111111] leading-[0.94] text-balance max-w-3xl"
          style={{ fontSize: 'clamp(2.3rem, 5.2vw, 4.4rem)' }}
        >
          EVERY LAST BENCH{' '}
          <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-left">
            HAS A STORY.
          </span>
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <p className="text-sm sm:text-base text-[#111111]/85 leading-relaxed font-medium">
            The best conversations, inside jokes, shared lunches, and unforgettable friendships
            rarely happen at the front of the classroom. They happen on the last bench—long after
            the bell rings.
          </p>
          <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed">
            THE LAST BENCH (TLB) brings export-grade Dhaka garment craftsmanship directly to
            students, graduating batches, and school clubs across Bangladesh. Every hoodie, varsity
            jacket, and batch tee is built with heavyweight fleece, crisp embroidery, and honest
            batch pricing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-7 space-y-2.5">
          <span className="font-atomic text-lg text-[#123D32]">01</span>
          <h2 className="font-krisha uppercase text-xl font-bold text-[#111111]">
            HONEST TEXTILE STANDARDS
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            We publish exact GSM weights, cotton compositions, and stitch techniques upfront so
            class committees know exactly what they are funding.
          </p>
        </div>
        <div className="rounded-3xl bg-[#E7E1CC] playful-card p-6 sm:p-7 space-y-2.5">
          <span className="font-atomic text-lg text-[#123D32]">02</span>
          <h2 className="font-krisha uppercase text-xl font-bold text-[#111111]">
            STUDENT-LED DISTRIBUTION
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            Our School Ambassador Program empowers student coordinators to manage batch orders
            professionally with transparent, admin-verified commission tracking.
          </p>
        </div>
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-7 space-y-2.5">
          <span className="font-atomic text-lg text-[#123D32]">03</span>
          <h2 className="font-krisha uppercase text-xl font-bold text-[#111111]">
            NATIONWIDE CAMPUS DELIVERY
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            From Dhaka and Chattogram to Sylhet, Rajshahi, and Khulna, our logistics pipeline
            delivers sorted batch cartons straight to campus gates.
          </p>
        </div>
      </div>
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
                <div className="text-[#111111]/80 mt-0.5 break-all">{settings.contactEmail}</div>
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
                    className="inline-block mt-1 font-krisha text-xs uppercase font-bold text-[#123D32] underline"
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
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-[#FAF7EC] playful-card p-5 sm:p-8">
          {sent ? (
            <div className="space-y-4 py-6">
              <div className="flex items-center gap-2 text-[#123D32] font-kage uppercase text-2xl">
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
