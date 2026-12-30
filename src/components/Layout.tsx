import { useState, type ReactNode } from 'react';
import {
  AlertOctagon,
  BookOpen,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Map,
  Menu,
  Mic,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { PageId, SupportedLanguage } from '../types';
import { LANGUAGE_OPTIONS } from '../types';

interface WorkspaceLayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  businessName: string;
  activeLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onOpenKnowledge: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'assistant', label: 'Mitra Voice', icon: Mic },
  { id: 'profile', label: 'Business Profile', icon: Building2 },
  { id: 'eligibility', label: 'Eligibility', icon: Scale },
  { id: 'trust', label: 'Trust & Evidence', icon: ShieldCheck },
  { id: 'documents', label: 'Documents', icon: FileCheck2 },
  { id: 'guidance', label: 'Guidance', icon: Map },
  { id: 'application', label: 'Mock Application', icon: ClipboardCheck },
  { id: 'decision-pack', label: 'Decision Pack', icon: FileText },
  { id: 'escalation', label: 'Human Review', icon: AlertOctagon },
  { id: 'demo-lab', label: 'Demo Scenarios', icon: FlaskConical },
];

export function WorkspaceLayout({
  activePage,
  onNavigate,
  businessName,
  activeLanguage,
  onLanguageChange,
  onOpenKnowledge,
  children,
}: WorkspaceLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentLabel = NAV_ITEMS.find((n) => n.id === activePage)?.label || 'Workspace';

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B1F3A] text-white border-r border-[#132F55]">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <button
            onClick={() => handleSelect('landing')}
            className="inline-flex items-center gap-2.5 text-left group whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/favicon.svg"
              alt=""
              width="32"
              height="32"
              className="h-8 w-8 rounded-lg shrink-0 ring-1 ring-white/15"
            />
            <span className="leading-tight">
              <span className="block font-display text-[15px] font-bold tracking-tight text-white group-hover:text-amber-300 transition-colors">
                VyaparMitra <span className="text-amber-400">AI</span>
              </span>
              <span className="block text-[9.5px] font-semibold tracking-wider text-slate-400 uppercase">
                Udyam Navigator
              </span>
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-white/12 text-white'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <button
            onClick={onOpenKnowledge}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 text-amber-400 shrink-0" />
            <span>Official Sources</span>
          </button>
          <p className="px-3.5 text-[11px] leading-relaxed text-slate-400">
            Independent Udyam guide. No official filing or Aadhaar storage.
          </p>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[82vw] bg-[#0B1F3A] text-white flex flex-col z-10 h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <button
                onClick={() => handleSelect('landing')}
                className="inline-flex items-center gap-2.5 text-left whitespace-nowrap cursor-pointer"
              >
                <img
                  src="/favicon.svg"
                  alt=""
                  width="30"
                  height="30"
                  className="h-7 w-7 rounded-lg shrink-0 ring-1 ring-white/15"
                />
                <span className="font-display text-[15px] font-bold tracking-tight text-white">
                  VyaparMitra <span className="text-amber-400">AI</span>
                </span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-300 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-white/12 text-white' : 'text-slate-300 hover:bg-white/6'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenKnowledge();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                <BookOpen className="h-4 w-4 text-amber-400" />
                <span>Official Sources</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 truncate max-w-[180px]">
                {businessName || 'New Enterprise'}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
              <h1 className="font-display font-semibold text-slate-900 truncate">{currentLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="sr-only" htmlFor="global-lang-select">Preferred language</label>
            <select
              id="global-lang-select"
              value={activeLanguage}
              onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
              className="max-w-[138px] sm:max-w-none truncate text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.native})
                </option>
              ))}
            </select>

            <a
              href="/api/decision-pack/pdf"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Download Pack</span>
            </a>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-7 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
