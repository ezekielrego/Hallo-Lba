import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, FileText, Loader2, Mail, ShieldCheck } from 'lucide-react';
import {
  BRAND_HANDLE,
  BRAND_LOGO_URL,
  COMPANY_ADDRESS,
  COMPANY_NAME,
  DMCA_EMAIL,
  SUPPORT_EMAIL,
} from '../data/apps';
import { LegalPageId, ROUTE_META } from '../utils/routes';

interface LegalPageViewProps {
  page: LegalPageId;
  onNavigate: (route: LegalPageId | 'home' | 'browse') => void;
  adCookiesAllowed: boolean;
  onToggleAdCookies: (allowed: boolean) => void;
}

const LEGAL_NAV_ITEMS: { id: LegalPageId; label: string; path: string }[] = [
  { id: 'about', label: 'About Us', path: ROUTE_META.about.path },
  { id: 'privacy', label: 'Privacy Policy', path: ROUTE_META.privacy.path },
  { id: 'terms', label: 'Terms of Service', path: ROUTE_META.terms.path },
  { id: 'disclaimer', label: 'Disclaimer', path: ROUTE_META.disclaimer.path },
  { id: 'dmca', label: 'DMCA Policy', path: ROUTE_META.dmca.path },
  { id: 'cookies', label: 'Cookie Policy', path: ROUTE_META.cookies.path },
  { id: 'contact', label: 'Contact Us', path: ROUTE_META.contact.path },
];

export function LegalPageView({
  page,
  onNavigate,
  adCookiesAllowed,
  onToggleAdCookies,
}: LegalPageViewProps) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('General Support');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const sendTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sendTimerRef.current !== null) window.clearTimeout(sendTimerRef.current);
    };
  }, []);

  const activeLabel =
    LEGAL_NAV_ITEMS.find((item) => item.id === page)?.label ?? 'Information';

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Please complete your name, email address, and message.');
      return;
    }
    setContactError('');
    setIsSending(true);
    sendTimerRef.current = window.setTimeout(() => {
      setIsSending(false);
      setContactSent(true);
    }, 320);
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10">
      {/* Top Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="hover:text-orange-400 transition-colors"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200">{activeLabel}</span>
        </nav>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="btn-press inline-flex h-9 items-center gap-2 rounded-md border border-white/15 bg-transparent px-4 text-xs font-semibold text-zinc-200 hover:border-orange-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Storefront</span>
        </a>
      </div>

      {/* Layout: Dedicated Sidebar Nav + Full Standalone SEO Article */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside aria-label="Compliance and publisher pages">
          <div className="rounded-xl border border-white/10 bg-[#121216] p-3">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              {BRAND_HANDLE} Pages
            </p>
            <nav className="space-y-1">
              {LEGAL_NAV_ITEMS.map((item) => {
                const isCurrent = item.id === page;
                return (
                  <a
                    key={item.id}
                    href={item.path}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-orange-500 text-zinc-950'
                        : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </div>
        </aside>

        <article className="rounded-xl border border-white/10 bg-[#121216] p-6 sm:p-8 lg:p-10 text-sm leading-relaxed text-zinc-300">
          {page === 'about' && (
            <div className="space-y-6">
              <header className="flex flex-wrap items-center gap-4 border-b border-white/10 pb-6">
                <img
                  src={BRAND_LOGO_URL}
                  alt={`${BRAND_HANDLE} logo`}
                  className="h-11 w-auto rounded-md object-contain"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                    {BRAND_HANDLE} · {COMPANY_NAME}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                    About Us
                  </h1>
                </div>
              </header>

              <section className="space-y-3">
                <h2 className="text-lg font-bold text-white">Our Mission at {BRAND_HANDLE}</h2>
                <p>
                  <strong>{BRAND_HANDLE}</strong> (operated by {COMPANY_NAME}) is an independent
                  software storefront and creator publication dedicated to curating verified VR
                  worlds, cross-platform indie games, creative desktop utilities, and open-source
                  spatial computing projects for Quest, SteamVR, iOS, Android, and Windows.
                </p>
                <p>
                  We believe discovering and learning new tools should be effortless, transparent,
                  and well-documented. Every release highlighted on {BRAND_HANDLE} APP LAB includes
                  accurate platform tags, honest release notes, and companion video walkthroughs on
                  our Tutorials YouTube channel.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-lg font-bold text-white">Editorial &amp; Build Verification Standards</h2>
                <p>
                  Before any listing goes live, our curation team reviews developer provenance,
                  checks platform compatibility, flags upcoming locked drops with transparent
                  unlock timelines, and verifies public Git repository links for open-source
                  releases.
                </p>
                <ul className="list-disc space-y-2 pl-5 text-zinc-300">
                  <li>Zero bundled adware or misleading download buttons.</li>
                  <li>Clear distinction between unlocked downloads, open-source repos, and locked previews.</li>
                  <li>Dedicated creator support through step-by-step tutorials and community channels.</li>
                </ul>
              </section>

              <section className="rounded-lg border border-white/10 bg-black/40 p-4 text-xs text-zinc-400">
                <p className="font-semibold text-white">Publisher Information</p>
                <p className="mt-1">
                  Brand Identifier: <span className="text-orange-400">{BRAND_HANDLE}</span> · Legal
                  Entity: {COMPANY_NAME}
                </p>
                <p className="mt-0.5">{COMPANY_ADDRESS}</p>
                <p className="mt-0.5">Editorial &amp; Support Contact: {SUPPORT_EMAIL}</p>
              </section>
            </div>
          )}

          {page === 'privacy' && (
            <div className="space-y-6">
              <header className="border-b border-white/10 pb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                  {BRAND_HANDLE} Legal Compliance
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                  Privacy Policy
                </h1>
                <p className="mt-1 text-xs text-zinc-400">Effective Date: December 12, 2026</p>
              </header>

              <section className="space-y-2.5">
                <p>
                  <strong>{BRAND_HANDLE}</strong> (&ldquo;{COMPANY_NAME}&rdquo;, &ldquo;we&rdquo;,
                  &ldquo;our&rdquo;, or &ldquo;us&rdquo;) is committed to protecting your privacy.
                  This Privacy Policy explains how personal and technical data are collected, used,
                  and safeguarded when you visit our website, sign in with supported social
                  providers, or view advertisements.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">1. Social Authentication &amp; Minimal Data</h2>
                <p>
                  We do not collect or store account passwords. When you choose to sign in using
                  Google, GitHub, Facebook, or Apple, we receive only your basic public profile
                  identifiers (display name and email address) solely to manage build download
                  history, locked-project unlock alerts, and optional community welcome emails.
                  Preferences and session state are cached locally in your browser&apos;s{' '}
                  <code>localStorage</code>.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">2. Google AdSense, Meta Ads &amp; Advertising Cookies</h2>
                <p>
                  When active, third-party advertising partners—including Google AdSense and Meta Ads
                  (Meta Pixel)—may use cookies or local event signals to measure campaign performance
                  and serve relevant ads based on visits to {BRAND_HANDLE} or other websites.
                </p>
                <p>
                  Users may opt out of personalized advertising at any time by visiting{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-400 underline underline-offset-4 hover:text-orange-300"
                  >
                    Google Ads Settings
                  </a>{' '}
                  or opt out of a third-party vendor&apos;s use of cookies for personalized
                  advertising by visiting{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-400 underline underline-offset-4 hover:text-orange-300"
                  >
                    www.aboutads.info
                  </a>
                  . You can also manage your consent directly on our{' '}
                  <a
                    href="/cookie-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('cookies');
                    }}
                    className="text-orange-400 underline underline-offset-4 hover:text-orange-300"
                  >
                    Cookie Policy
                  </a>{' '}
                  page.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">3. Log Files, Analytics &amp; Security</h2>
                <p>
                  Like standard web publishers, server logs may record non-identifying diagnostics
                  such as browser type, referring page, and timestamps to defend against automated
                  abuse and keep download mirrors reliable. We never sell personal email addresses
                  to third-party brokers.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">4. Email Communications &amp; Unsubscribe Rights</h2>
                <p>
                  New members receive a community welcome message containing our update follow links
                  and an instant one-click unsubscribe control. Opting out of promotional or
                  release-alert emails takes effect immediately and does not restrict access to free
                  software builds.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">5. GDPR, UK GDPR &amp; CCPA Privacy Rights</h2>
                <p>
                  Depending on your region, you have the right to request access, correction,
                  portability, or deletion of your personal data, or restrict non-essential cookie
                  processing. Contact us at{' '}
                  <span className="font-mono-tech text-orange-400">{SUPPORT_EMAIL}</span> with any
                  privacy request.
                </p>
              </section>
            </div>
          )}

          {page === 'terms' && (
            <div className="space-y-6">
              <header className="border-b border-white/10 pb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                  {BRAND_HANDLE} Legal Agreement
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                  Terms of Service
                </h1>
                <p className="mt-1 text-xs text-zinc-400">Last Updated: December 12, 2026</p>
              </header>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
                <p>
                  By accessing, browsing, or downloading software from <strong>{BRAND_HANDLE}</strong>{' '}
                  ({COMPANY_NAME}), you agree to comply with these Terms of Service and all
                  applicable local, national, and international laws. If you do not agree with any
                  provision, please discontinue use of this website.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">2. Software Licenses &amp; Open-Source Repositories</h2>
                <p>
                  Each application distributed on {BRAND_HANDLE} remains the intellectual property of
                  its listed developer or publisher and is licensed under that creator&apos;s EULA
                  or open-source license (such as MIT or Apache-2.0 for listings with a Public Repo).
                  You agree not to repackage, resell, or redistribute proprietary builds without
                  explicit authorization from the rights holder.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">3. Accounts, Locked Releases &amp; Acceptable Use</h2>
                <p>
                  Downloads, public source repository redirects, and locked-drop unlock alerts use
                  passwordless social sign-in. You agree not to scrape, automate abusive traffic,
                  bypass rate limits, or interfere with advertising or security controls across the
                  platform.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">4. Voluntary Support &amp; Donations</h2>
                <p>
                  Voluntary contributions made through our Support dialog help sustain server
                  bandwidth, open-source tooling, and free tutorial production. Contributions do
                  not alter licensing terms or grant priority advertising placement.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">5. Disclaimer of Warranties &amp; Limitation of Liability</h2>
                <p>
                  All software listings, external repository links, and editorial tutorials are
                  provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of
                  any kind. To the maximum extent permitted by law, {COMPANY_NAME} ({BRAND_HANDLE})
                  shall not be liable for indirect, incidental, or consequential damages resulting
                  from software installation or third-party links.
                </p>
              </section>
            </div>
          )}

          {page === 'disclaimer' && (
            <div className="space-y-6">
              <header className="border-b border-white/10 pb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                  {BRAND_HANDLE} Transparency
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                  Disclaimer &amp; Advertising Disclosure
                </h1>
              </header>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">Software &amp; Hardware Compatibility</h2>
                <p>
                  Listings, hardware notes, and tutorials published on {BRAND_HANDLE} are provided
                  for educational, creative, and entertainment purposes. While our team reviews
                  releases prior to publishing, device performance depends on headset firmware,
                  mobile operating system version, and GPU drivers.
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-white">Google AdSense &amp; Sponsor Separation</h2>
                <p>
                  {BRAND_HANDLE} is kept free through clearly labeled display advertising (Google
                  AdSense) and optional community support. Advertisements are visually isolated
                  between catalog shelves and are never styled to mimic app download buttons or
                  system prompts.
                </p>
              </section>
            </div>
          )}

          {page === 'dmca' && (
            <div className="space-y-6">
              <header className="border-b border-white/10 pb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                  {BRAND_HANDLE} Copyright Compliance
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                  DMCA &amp; Copyright Policy
                </h1>
              </header>

              <p>
                {COMPANY_NAME} ({BRAND_HANDLE}) respects intellectual property rights and complies
                with the Digital Millennium Copyright Act (17 U.S.C. &sect; 512). If you believe any
                listing, image, or external repository link on our site infringes your copyright,
                please send a written notice to our designated agent at{' '}
                <span className="font-mono-tech text-orange-400">{DMCA_EMAIL}</span>.
              </p>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-white">Required Takedown Notice Elements</h2>
                <ul className="list-disc space-y-2 pl-5 text-zinc-300">
                  <li>Physical or electronic signature of the copyright owner or authorized agent.</li>
                  <li>Identification of the copyrighted work claimed to have been infringed.</li>
                  <li>Exact URL or listing title on {BRAND_HANDLE} requested to be removed.</li>
                  <li>Your full contact information (name, organization, mailing address, email).</li>
                  <li>
                    A good-faith statement that the disputed use is unauthorized by the copyright
                    owner, its agent, or the law, and a statement under penalty of perjury that the
                    notice is accurate.
                  </li>
                </ul>
              </section>
            </div>
          )}

          {page === 'cookies' && (
            <div className="space-y-6">
              <header className="border-b border-white/10 pb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                  {BRAND_HANDLE} Cookie Controls
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                  Cookie &amp; Storage Policy
                </h1>
              </header>

              <p>
                {BRAND_HANDLE} uses minimal browser storage and cookies to remember your active
                session, saved download history, unlock notification subscriptions, and advertising
                consent preference.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/15 bg-black/40 p-5">
                <div>
                  <p className="text-base font-bold text-white">Advertising, AdSense &amp; Meta Pixel Cookies</p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Manage whether Google AdSense and Meta Ads measurement may use cookies and conversion events.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={adCookiesAllowed}
                  onClick={() => onToggleAdCookies(!adCookiesAllowed)}
                  className={`rounded-md px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    adCookiesAllowed
                      ? 'bg-orange-500 text-zinc-950 hover:bg-orange-400'
                      : 'border border-orange-500/70 bg-transparent text-orange-400 hover:bg-orange-500/10'
                  }`}
                >
                  {adCookiesAllowed ? 'Personalized Ads Enabled' : 'Essential Only'}
                </button>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-black/30 p-4 text-xs text-zinc-400">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>
                  Essential browser storage keys only retain your signed-in state, saved builds, and
                  cookie choice so the storefront stays responsive across visits.
                </span>
              </div>
            </div>
          )}

          {page === 'contact' && (
            <div className="space-y-6">
              <header className="border-b border-white/10 pb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                  {BRAND_HANDLE} Support Desk
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                  Contact Us
                </h1>
              </header>

              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-black/40 p-4 text-xs">
                <Mail className="h-4 w-4 text-orange-400 shrink-0" />
                <span>
                  Direct Publisher Email:{' '}
                  <span className="font-mono-tech text-orange-400">{SUPPORT_EMAIL}</span> · DMCA:{' '}
                  <span className="font-mono-tech text-zinc-200">{DMCA_EMAIL}</span>
                </span>
              </div>

              {contactSent ? (
                <div className="flex items-center gap-3 rounded-lg border border-orange-500/50 bg-orange-500/10 p-5 text-sm text-orange-100">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-orange-400" />
                  <div>
                    <p className="font-bold">Message received by {BRAND_HANDLE}</p>
                    <p className="text-xs text-zinc-300">
                      Our team at {COMPANY_NAME} replies to support and submission inquiries within
                      1–2 business days.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitContact} className="space-y-4" noValidate>
                  {contactError && (
                    <p className="rounded-md border border-orange-500/50 bg-orange-500/15 px-3 py-2 text-xs text-orange-200">
                      {contactError}
                    </p>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="page-contact-name" className="mb-1.5 block text-xs font-medium text-zinc-300">
                        Your Name
                      </label>
                      <input
                        id="page-contact-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="h-10 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="page-contact-email" className="mb-1.5 block text-xs font-medium text-zinc-300">
                        Email Address
                      </label>
                      <input
                        id="page-contact-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="alex@example.com"
                        className="h-10 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="page-contact-topic" className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Inquiry Topic
                    </label>
                    <select
                      id="page-contact-topic"
                      value={contactTopic}
                      onChange={(e) => setContactTopic(e.target.value)}
                      className="h-10 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white focus:border-orange-500 focus:outline-none"
                    >
                      <option>General Support</option>
                      <option>Submit an App or Open-Source Repo</option>
                      <option>Advertising / Sponsorship</option>
                      <option>Privacy / Data Request</option>
                      <option>DMCA / Copyright Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="page-contact-msg" className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Message
                    </label>
                    <textarea
                      id="page-contact-msg"
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="How can our team help?"
                      className="w-full rounded-lg border border-white/15 bg-black/40 p-3 text-sm text-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSending}
                    aria-busy={isSending}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-orange-500 px-6 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-orange-400 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
                  >
                    {isSending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                    <span>{isSending ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
