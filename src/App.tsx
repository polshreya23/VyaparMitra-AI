import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client';
import type { PageId, SupportedLanguage, WorkspaceData } from './types';
import { LandingPage } from './components/LandingPage';
import { WorkspaceLayout } from './components/Layout';
import { DashboardPage } from './components/DashboardPage';
import { AssistantPage } from './components/AssistantPage';
import { ProfilePage } from './components/ProfilePage';
import { EligibilityPage } from './components/EligibilityPage';
import { DocumentsPage } from './components/DocumentsPage';
import { GuidancePage } from './components/GuidancePage';
import { ApplicationPage } from './components/ApplicationPage';
import { DecisionPackPage } from './components/DecisionPackPage';
import { EscalationPage } from './components/EscalationPage';
import { DemoLabPage } from './components/DemoLabPage';
import { TrustDashboardPage } from './components/TrustDashboardPage';
import { KnowledgeBaseDrawer } from './components/KnowledgeBaseDrawer';
import { resolveLocalizedError } from './utils/mitraI18n';

const VALID_PAGES = new Set<PageId>([
  'landing',
  'dashboard',
  'assistant',
  'profile',
  'eligibility',
  'trust',
  'documents',
  'guidance',
  'application',
  'decision-pack',
  'escalation',
  'demo-lab',
]);

const LANG_STORAGE_KEY = 'vyaparmitra_preferred_language';
const VALID_LANGS = new Set<SupportedLanguage>(['en', 'hi', 'mr', 'gu', 'ta', 'te', 'bn', 'kn']);

function readStoredLanguage(): SupportedLanguage | null {
  try {
    const val = localStorage.getItem(LANG_STORAGE_KEY) as SupportedLanguage | null;
    return val && VALID_LANGS.has(val) ? val : null;
  } catch {
    return null;
  }
}

function writeStoredLanguage(lang: SupportedLanguage): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

function readInitialPage(): PageId {
  if (typeof window === 'undefined') return 'landing';
  const hash = window.location.hash.replace(/^#/, '') as PageId;
  return VALID_PAGES.has(hash) ? hash : 'landing';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(readInitialPage);
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await api.getWorkspace();
      const storedLang = readStoredLanguage();
      if (storedLang && storedLang !== data.profile.preferredLanguage) {
        // Reconcile if a previous language selection was stored locally before backend persistence finished
        try {
          const synced = await api.updateProfile({ preferredLanguage: storedLang });
          setWorkspace({
            ...data,
            profile: synced.profile,
            assessment: synced.assessment,
            guidance: synced.guidance,
            messages: synced.messages || data.messages,
          });
          return;
        } catch {
          writeStoredLanguage(data.profile.preferredLanguage || 'en');
        }
      } else {
        writeStoredLanguage(data.profile.preferredLanguage || 'en');
      }
      setWorkspace(data);
    } catch (err) {
      setLoadError(resolveLocalizedError(err, readStoredLanguage() || 'en', 'workspaceLoadFailed'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
    const onHashChange = () => setActivePage(readInitialPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [loadWorkspace]);

  const handleWorkspacePatch = (patch: Partial<WorkspaceData>) => {
    setWorkspace((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const handleLanguageChange = async (lang: SupportedLanguage) => {
    writeStoredLanguage(lang);
    setWorkspace((prev) =>
      prev ? { ...prev, profile: { ...prev.profile, preferredLanguage: lang } } : prev
    );
    try {
      const res = await api.updateProfile({ preferredLanguage: lang });
      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              profile: res.profile,
              assessment: res.assessment,
              guidance: res.guidance,
              messages: res.messages ?? prev.messages,
            }
          : prev
      );
    } catch {
      // Keep UI responsive; localStorage preserves choice for retry on next load
    }
  };

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.location.hash = page === 'landing' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activePage === 'landing') {
    return <LandingPage onNavigate={handleNavigate} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center">
        <div className="text-center space-y-2">
          <p className="font-display text-lg font-bold text-[#0B1F3A]">VyaparMitra AI</p>
          <p className="text-xs text-slate-500">Loading your Udyam registration workspace...</p>
        </div>
      </div>
    );
  }

  if (loadError || !workspace) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-md text-center space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Unable to Load Workspace</h2>
          <p className="text-xs text-slate-600">{loadError || 'Server did not respond.'}</p>
          <button
            onClick={() => {
              setLoading(true);
              loadWorkspace();
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <WorkspaceLayout
        activePage={activePage}
        onNavigate={handleNavigate}
        businessName={workspace.profile.businessName}
        activeLanguage={workspace.profile.preferredLanguage || 'en'}
        onLanguageChange={handleLanguageChange}
        onOpenKnowledge={() => setKnowledgeOpen(true)}
      >
        {activePage === 'dashboard' && (
          <DashboardPage workspace={workspace} onNavigate={handleNavigate} />
        )}
        {activePage === 'assistant' && (
          <AssistantPage
            workspace={workspace}
            onWorkspacePatch={handleWorkspacePatch}
            onLanguageChange={handleLanguageChange}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'profile' && (
          <ProfilePage
            workspace={workspace}
            onWorkspacePatch={handleWorkspacePatch}
            onFullReload={loadWorkspace}
          />
        )}
        {activePage === 'eligibility' && (
          <EligibilityPage workspace={workspace} onWorkspacePatch={handleWorkspacePatch} />
        )}
        {activePage === 'trust' && (
          <TrustDashboardPage workspace={workspace} onNavigate={handleNavigate} />
        )}
        {activePage === 'documents' && (
          <DocumentsPage workspace={workspace} onWorkspacePatch={handleWorkspacePatch} />
        )}
        {activePage === 'guidance' && (
          <GuidancePage workspace={workspace} onNavigate={handleNavigate} />
        )}
        {activePage === 'application' && (
          <ApplicationPage workspace={workspace} onNavigate={handleNavigate} />
        )}
        {activePage === 'decision-pack' && <DecisionPackPage workspace={workspace} />}
        {activePage === 'escalation' && (
          <EscalationPage workspace={workspace} onWorkspacePatch={handleWorkspacePatch} />
        )}
        {activePage === 'demo-lab' && (
          <DemoLabPage
            workspace={workspace}
            onWorkspaceReplace={setWorkspace}
            onNavigate={handleNavigate}
          />
        )}
      </WorkspaceLayout>

      <KnowledgeBaseDrawer
        open={knowledgeOpen}
        onClose={() => setKnowledgeOpen(false)}
        sources={workspace.knowledgeSources}
        language={workspace.profile.preferredLanguage || 'en'}
        onSourcesChange={(next) => handleWorkspacePatch({ knowledgeSources: next })}
      />
    </>
  );
}
