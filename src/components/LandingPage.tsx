import { useState } from 'react';
import { ArrowRight, ExternalLink, Lock, Mic, ShieldCheck } from 'lucide-react';
import type { PageId } from '../types';

interface LandingPageProps {
  onNavigate: (page: PageId) => void;
}

const HERO_IMG = '/src/assets/images/hero_indian_msme_1798198822693.jpg';
const FOOD_IMG = '/src/assets/images/msme_food_enterprise_1798198824024.jpg';
const DESK_IMG = '/src/assets/images/document_desk_review_1798198824010.jpg';

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [heroError, setHeroError] = useState(false);
  const [foodError, setFoodError] = useState(false);
  const [deskError, setDeskError] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] flex flex-col">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center shrink-0 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 rounded-md"
            aria-label="VyaparMitra AI — MSME Udyam Navigator"
          >
            <img
              src="/logo.svg"
              alt="VyaparMitra AI"
              className="h-9 sm:h-10 w-auto object-contain"
              width="200"
              height="40"
            />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#capabilities" className="hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#how-it-works" className="hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#trust" className="hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0">
              Trust &amp; Privacy
            </a>
            <button
              onClick={() => onNavigate('demo-lab')}
              className="hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Demo Lab
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wide text-[#C2640A] mb-4">
                EY Techathon 7.0 · Udyam Registration Navigator for Indian MSMEs
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#0B1F3A] leading-[1.08] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', textWrap: 'balance' }}
              >
                Government Registrations, Simplified for Every Business.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Speak in your own language to prepare for Udyam Registration. VyaparMitra AI combines a multilingual voice guide, deterministic Ministry of MSME classification rules, document cross-checking, and a downloadable readiness decision pack.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onNavigate('assistant')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#C2640A] rounded-lg hover:bg-[#9A4D06] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Start Your Registration Journey</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onNavigate('demo-lab')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Explore Demo</span>
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span>8 Indian languages supported</span>
                <span aria-hidden="true">·</span>
                <span>April 2025 MSME thresholds</span>
                <span aria-hidden="true">·</span>
                <span>Zero Aadhaar or PAN storage</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 bg-[#0B1F3A] min-h-[300px] lg:h-full">
                {!heroError ? (
                  <img
                    src={HERO_IMG}
                    alt="Indian small manufacturing business owner reviewing Udyam registration readiness on a tablet inside a Pune workshop"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroError(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#0B1F3A] to-[#1D4373] text-white">
                    <Mic className="h-10 w-10 text-amber-400 mb-4" />
                    <p className="font-display text-lg font-semibold">Voice-First MSME Readiness</p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/80 via-[#071426]/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs text-amber-300 font-medium mb-1">Guided Pathway</p>
                  <p className="font-display text-lg font-semibold leading-snug">
                    Udyam Registration — Micro, Small &amp; Medium Enterprises
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Grid */}
        <section id="capabilities" className="bg-white border-y border-slate-200 py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-[#C2640A] mb-2">Core Capabilities</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]" style={{ textWrap: 'balance' }}>
                Built for clarity, not guesswork.
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Every classification check runs through transparent, versioned backend rules while Mitra explains next steps in everyday language.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {/* Feature 1 (2-col prominent) */}
              <div className="md:col-span-2 rounded-xl border border-slate-200 bg-[#F7F8FA] p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-2">01 · Multilingual Voice Guide</p>
                  <h3 className="font-display text-xl font-bold text-[#0B1F3A] mb-2">Speak in Your Language</h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                    Talk to Mitra in English, Hindi, Marathi, Gujarati, Tamil, Telugu, Bengali, or Kannada — including everyday code-mixed sentences like “Mala majha business Udyam registration karaycha aahe.” Review and edit your transcript before anything is saved.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
                  <span>हिन्दी</span>
                  <span aria-hidden="true">·</span>
                  <span>मराठी</span>
                  <span aria-hidden="true">·</span>
                  <span>ગુજરાતી</span>
                  <span aria-hidden="true">·</span>
                  <span>தமிழ்</span>
                  <span aria-hidden="true">·</span>
                  <span>తెలుగు</span>
                  <span aria-hidden="true">·</span>
                  <span>বাংলা</span>
                  <span aria-hidden="true">·</span>
                  <span>ಕನ್ನಡ</span>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="rounded-xl border border-slate-200 bg-white p-7">
                <p className="text-xs font-mono text-slate-500 mb-2">02 · Deterministic Engine</p>
                <h3 className="font-display text-xl font-bold text-[#0B1F3A] mb-2">Understand Your Eligibility</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Rule-based checks separate legal classification from AI conversation. Every Micro, Small, or Medium determination cites official Ministry of MSME thresholds and verification dates.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
                <div className="h-40 bg-slate-100 overflow-hidden">
                  {!deskError ? (
                    <img
                      src={DESK_IMG}
                      alt="Organized business folders and compliance checklist on a stone desk"
                      referrerPolicy="no-referrer"
                      onError={() => setDeskError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-500 text-xs">
                      Document Check
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1">
                  <p className="text-xs font-mono text-slate-500 mb-2">03 · OCR &amp; Cross-Check</p>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-2">Verify Your Documents</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Upload redacted sample PDFs or images with explicit consent to detect mismatches in business name, constitution, or annual turnover before self-declaration.
                  </p>
                </div>
              </div>

              {/* Feature 4 (2-col prominent with food MSME photo) */}
              <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden grid sm:grid-cols-12">
                <div className="sm:col-span-5 bg-slate-100 min-h-[180px]">
                  {!foodError ? (
                    <img
                      src={FOOD_IMG}
                      alt="Clean Indian small food processing enterprise preparing packaged goods"
                      referrerPolicy="no-referrer"
                      onError={() => setFoodError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-500 text-xs">
                      MSME Roadmap
                    </div>
                  )}
                </div>
                <div className="sm:col-span-7 p-7 flex flex-col justify-center">
                  <p className="text-xs font-mono text-slate-500 mb-2">04 · Actionable Output</p>
                  <h3 className="font-display text-xl font-bold text-[#0B1F3A] mb-2">Get Personalized Guidance</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    Receive a tailored 9-step roadmap, a DEMO mock application preview, and a downloadable Regulatory-Readiness Decision Pack PDF. When records conflict or rules are ambiguous, VyaparMitra prepares a human escalation note for your CA or District Industries Centre.
                  </p>
                  <div>
                    <button
                      onClick={() => onNavigate('demo-lab')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] hover:text-[#C2640A] transition-colors cursor-pointer"
                    >
                      <span>Test all 5 hackathon scenarios</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works — 3 Steps */}
        <section id="how-it-works" className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-semibold text-[#C2640A] mb-2">How It Works</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              From first conversation to readiness pack in three steps.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="pt-5 border-t border-slate-300">
              <p className="font-mono text-sm font-semibold text-[#C2640A] mb-3">01</p>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-2">Share business facts by voice or text</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Mitra asks one simple question at a time in your preferred language, confirms transcripts before processing, and asks you to confirm extracted details before saving to your business profile.
              </p>
            </div>
            <div className="pt-5 border-t border-slate-300">
              <p className="font-mono text-sm font-semibold text-[#C2640A] mb-3">02</p>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-2">Run deterministic rules &amp; document checks</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Backend rules evaluate investment, turnover, export exclusion, PAN/Aadhaar readiness, and GST applicability while flagging missing information or contradictions.
              </p>
            </div>
            <div className="pt-5 border-t border-slate-300">
              <p className="font-mono text-sm font-semibold text-[#C2640A] mb-3">03</p>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-2">Download pack &amp; file on the official portal</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Export your Decision Pack PDF, personalized checklist, or human escalation note, then complete your free official registration independently on udyamregistration.gov.in.
              </p>
            </div>
          </div>
        </section>

        {/* Trust & Privacy Section */}
        <section id="trust" className="bg-[#0B1F3A] text-white py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-amber-400 mb-2">Trust &amp; Responsible AI</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                Designed around privacy, traceability, and human oversight.
              </h2>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                Small business owners deserve honest answers—never fabricated certificates or silent AI guesses when legal facts conflict.
              </p>
            </div>
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-white/6 border border-white/10">
                <Lock className="h-5 w-5 text-amber-400 mb-3" />
                <h3 className="font-display font-semibold mb-1.5">Minimum Necessary Data</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Never asks for full Aadhaar, PAN, or OTP numbers. Any accidentally entered identifiers are automatically masked on the server.
                </p>
              </div>
              <div className="p-6 rounded-xl bg-white/6 border border-white/10">
                <ShieldCheck className="h-5 w-5 text-teal-400 mb-3" />
                <h3 className="font-display font-semibold mb-1.5">Consent &amp; Deletion Controls</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Document analysis requires explicit opt-in consent beforehand, and every uploaded sample file can be permanently deleted anytime.
                </p>
              </div>
              <div className="p-6 rounded-xl bg-white/6 border border-white/10 sm:col-span-2">
                <p className="text-sm text-slate-200 leading-relaxed">
                  <strong className="text-white">No Automatic Filing:</strong> VyaparMitra AI does not submit applications to the Government of India, does not generate registration certificates, and escalates conflicting or unverified cases to qualified human advisors.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with official portals & disclaimer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between gap-6 pb-8 border-b border-slate-200">
            <div>
              <p className="font-display text-base font-bold text-[#0B1F3A]">VyaparMitra AI</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Multilingual voice-first regulatory readiness guide built for EY Techathon 7.0.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <a
                href="https://udyamregistration.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#0B1F3A]"
              >
                <span>udyamregistration.gov.in</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://msme.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#0B1F3A]"
              >
                <span>msme.gov.in</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://www.dcmsme.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#0B1F3A]"
              >
                <span>dcmsme.gov.in</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
          <p className="pt-6 text-xs text-slate-500 leading-relaxed">
            Disclaimer: VyaparMitra AI is an independent hackathon demonstration platform and is not affiliated with the Ministry of Micro, Small and Medium Enterprises or any Government of India agency. Official Udyam Registration is completely free of cost at udyamregistration.gov.in.
          </p>
        </div>
      </footer>
    </div>
  );
}
