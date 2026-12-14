import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { BRAND_IMAGES } from '../data/foundingCatalog';
import { submitContactMessage } from '../services/firestoreService';
import { SiteSettings } from '../types/domain';

export const AboutPage: React.FC = () => {
  return (
    <div className="pt-8 sm:pt-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center border-b border-[#111111]/20 pb-10">
        <div className="lg:col-span-6 space-y-5">
          <TlbDeskLockupSvg className="w-36 sm:w-44 h-auto text-[#123D32]" />
          <span className="block font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
            OUR BRAND STORY
          </span>
          <h1
            className="font-display uppercase text-[#111111] leading-[0.92]"
            style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
          >
            EVERY LAST BENCH HAS A STORY.
          </h1>
          <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed">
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

        <div className="lg:col-span-6">
          <div className="aspect-[16/10] rounded-3xl overflow-hidden border border-[#111111]/15 bg-[#E7E1CC] shadow-sm">
            <ResilientImage
              src={BRAND_IMAGES.atelierCraft}
              alt="THE LAST BENCH embroidery studio in Dhaka"
              className="w-full h-full object-cover vintage-photo"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-7 space-y-2.5 shadow-sm">
          <span className="font-mono text-xs font-bold text-[#123D32]">01</span>
          <h2 className="font-heading uppercase text-lg text-[#111111]">
            HONEST TEXTILE STANDARDS
          </h2>
          <p className="text-sm text-[#777777] leading-relaxed">
            We publish exact GSM weights, cotton compositions, and stitch techniques upfront so
            class committees know exactly what they are funding.
          </p>
        </div>
        <div className="rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-7 space-y-2.5 shadow-sm">
          <span className="font-mono text-xs font-bold text-[#123D32]">02</span>
          <h2 className="font-heading uppercase text-lg text-[#111111]">
            STUDENT-LED DISTRIBUTION
          </h2>
          <p className="text-sm text-[#777777] leading-relaxed">
            Our School Ambassador Program empowers student coordinators to manage batch orders
            professionally with transparent, admin-verified commission tracking.
          </p>
        </div>
        <div className="rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-7 space-y-2.5 shadow-sm">
          <span className="font-mono text-xs font-bold text-[#123D32]">03</span>
          <h2 className="font-heading uppercase text-lg text-[#111111]">
            NATIONWIDE CAMPUS DELIVERY
          </h2>
          <p className="text-sm text-[#777777] leading-relaxed">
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
    <div className="pt-8 sm:pt-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3 pb-6 border-b border-[#111111]/20">
            <div className="inline-flex items-center gap-2.5">
              <TlbStackedCrestSvg className="w-10 h-10 shrink-0 text-[#123D32]" />
              <span className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
                THE LAST BENCH · DIRECT STUDIO DESK
              </span>
            </div>
            <h1
              className="font-display uppercase text-[#111111] leading-[0.92]"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.8rem)' }}
            >
              TALK TO OUR PRODUCTION TEAM.
            </h1>
            <p className="text-sm text-[#111111]/75 leading-relaxed">
              Questions about fabric GSM, swatch delivery, or school institutional billing? Reach out
              directly or send a message below.
            </p>
          </div>

          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl border border-[#111111]/15 bg-[#FAF7EC] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#123D32]" />
              </div>
              <div>
                <div className="font-heading text-xs uppercase tracking-wider text-[#111111]">
                  EMAIL
                </div>
                <div className="text-[#111111]/80 mt-0.5">{settings.contactEmail}</div>
              </div>
            </div>

            {cleanWhatsapp && (
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl border border-[#111111]/15 bg-[#FAF7EC] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 text-[#123D32]" />
                </div>
                <div>
                  <div className="font-heading text-xs uppercase tracking-wider text-[#111111]">
                    WHATSAPP BUSINESS DESK
                  </div>
                  <div className="text-[#111111]/80 mt-0.5">{settings.whatsappNumber}</div>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 text-xs font-bold text-[#123D32] underline"
                  >
                    Message on WhatsApp →
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl border border-[#111111]/15 bg-[#FAF7EC] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#123D32]" />
              </div>
              <div>
                <div className="font-heading text-xs uppercase tracking-wider text-[#111111]">
                  DHAKA PRODUCTION STUDIO
                </div>
                <div className="text-[#111111]/80 mt-0.5">
                  Dhaka, Bangladesh · Nationwide Campus Shipping
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-6 sm:p-8 shadow-sm">
          {sent ? (
            <div className="space-y-4 py-6">
              <div className="flex items-center gap-2 text-[#123D32] font-heading uppercase text-lg">
                <CheckCircle2 className="w-5 h-5" />
                <span>Message Received</span>
              </div>
              <p className="text-sm text-[#111111]/80">
                Thank you for contacting THE LAST BENCH. Our team will reply shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-6 py-3 rounded-full font-heading text-xs uppercase tracking-wider bg-[#111111] text-[#F2EEDB] cursor-pointer"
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
                  className="px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                />
                <input
                  type="text"
                  required
                  placeholder="Subject *"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                />
              </div>
              <textarea
                required
                rows={4}
                placeholder="How can THE LAST BENCH studio help your school or batch? *"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs sm:text-sm uppercase tracking-[0.16em] transition-colors cursor-pointer"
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
