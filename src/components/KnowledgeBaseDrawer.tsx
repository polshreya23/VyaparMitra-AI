import { useState } from 'react';
import { ExternalLink, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import type { KnowledgeSource, SupportedLanguage } from '../types';
import { resolveLocalizedError } from '../utils/mitraI18n';

interface KnowledgeBaseDrawerProps {
  open: boolean;
  onClose: () => void;
  sources: KnowledgeSource[];
  language: SupportedLanguage;
  onSourcesChange: (sources: KnowledgeSource[]) => void;
}

export function KnowledgeBaseDrawer({
  open,
  onClose,
  sources,
  language,
  onSourcesChange,
}: KnowledgeBaseDrawerProps) {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [ragResult, setRagResult] = useState<{
    answer: string;
    abstained: boolean;
    citations: Array<{ title: string; url: string; lastVerifiedDate: string; version: string }>;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSrc, setNewSrc] = useState({
    title: '',
    url: 'https://udyamregistration.gov.in/',
    authority: 'Ministry of MSME',
    version: '2025.1',
    effectiveDate: '2025-04-01',
    lastVerifiedDate: new Date().toISOString().slice(0, 10),
    verificationStatus: 'verified' as KnowledgeSource['verificationStatus'],
    topicTags: '',
    excerpt: '',
    hasConflictFlag: false,
    conflictNote: '',
  });

  if (!open) return null;

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setErrorMsg(null);
    setRagResult(null);
    try {
      const res = await api.askKnowledge(question.trim(), language);
      setRagResult(res);
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, language, 'knowledgeQueryFailed'));
    } finally {
      setAsking(false);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const added = await api.addKnowledgeSource({
        ...newSrc,
        topicTags: newSrc.topicTags.split(',').map((t) => t.trim()).filter(Boolean),
        conflictNote: newSrc.hasConflictFlag ? newSrc.conflictNote.trim() || undefined : undefined,
      });
      onSourcesChange([added, ...sources]);
      setShowAddForm(false);
      setNewSrc({
        ...newSrc,
        title: '',
        topicTags: '',
        excerpt: '',
        hasConflictFlag: false,
        conflictNote: '',
      });
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, language, 'knowledgeAddFailed'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteKnowledgeSource(id);
      onSourcesChange(sources.filter((s) => s.id !== id));
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, language, 'knowledgeDeleteFailed'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl bg-white h-full flex flex-col border-l border-slate-200 shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Official Knowledge Registry</h2>
            <p className="text-xs text-slate-500">Source-grounded RAG dataset with verified dates &amp; versions</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
            aria-label="Close Official Sources drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Source-Grounded Q&A */}
          <form onSubmit={handleAsk} className="space-y-3 bg-[#F7F8FA] border border-slate-200 rounded-xl p-4">
            <label className="block text-xs font-semibold text-[#0B1F3A]">
              Ask a Regulatory Question (Answers Strictly from Registry)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., Are exports excluded from MSME turnover?"
                className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
              />
              <button
                type="submit"
                disabled={asking || !question.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Search className="h-3.5 w-3.5" />
                <span>{asking ? 'Searching...' : 'Ask'}</span>
              </button>
            </div>
            {ragResult && (
              <div className="pt-2 space-y-2 text-xs">
                <p className={`font-semibold ${ragResult.abstained ? 'text-[#C2640A]' : 'text-[#0F766E]'}`}>
                  {ragResult.abstained ? 'Abstained — no verified source match' : 'Grounded Answer'}
                </p>
                <p className="text-slate-800 leading-relaxed">{ragResult.answer}</p>
                {ragResult.citations.length > 0 && (
                  <div className="pt-1 space-y-1">
                    {ragResult.citations.map((c, idx) => (
                      <a
                        key={idx}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] text-[#1D4373] hover:underline"
                      >
                        <span>{c.title} (v{c.version} · {c.lastVerifiedDate})</span>
                        <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>

          {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B91C1C]">{errorMsg}</div>}

          {/* Admin Source Ingestion Toggle */}
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#0B1F3A]">Registered Sources ({sources.length})</h3>
            <button
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2640A] hover:underline cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showAddForm ? 'Cancel' : 'Add Official Source'}</span>
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddSource} className="p-4 bg-[#F7F8FA] border border-slate-200 rounded-xl space-y-3 text-xs">
              <input
                required
                placeholder="Document / Notification Title"
                value={newSrc.title}
                onChange={(e) => setNewSrc({ ...newSrc, title: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="url"
                  placeholder="https://msme.gov.in/..."
                  value={newSrc.url}
                  onChange={(e) => setNewSrc({ ...newSrc, url: e.target.value })}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
                <input
                  required
                  placeholder="Authority"
                  value={newSrc.authority}
                  onChange={(e) => setNewSrc({ ...newSrc, authority: e.target.value })}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Version (e.g. 2025.2)"
                  value={newSrc.version}
                  onChange={(e) => setNewSrc({ ...newSrc, version: e.target.value })}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
                <input
                  placeholder="Keywords (comma separated)"
                  value={newSrc.topicTags}
                  onChange={(e) => setNewSrc({ ...newSrc, topicTags: e.target.value })}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  title="Effective Date"
                  value={newSrc.effectiveDate}
                  onChange={(e) => setNewSrc({ ...newSrc, effectiveDate: e.target.value })}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
                <select
                  value={newSrc.verificationStatus}
                  onChange={(e) =>
                    setNewSrc({
                      ...newSrc,
                      verificationStatus: e.target.value as KnowledgeSource['verificationStatus'],
                    })
                  }
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="verified">Verified</option>
                  <option value="conditional">Conditional</option>
                  <option value="needs-human-verification">Needs human verification</option>
                </select>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Verified excerpt from official document..."
                value={newSrc.excerpt}
                onChange={(e) => setNewSrc({ ...newSrc, excerpt: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
              />
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newSrc.hasConflictFlag}
                  onChange={(e) => setNewSrc({ ...newSrc, hasConflictFlag: e.target.checked })}
                />
                <span>Flag as conflicting / requires caution</span>
              </label>
              {newSrc.hasConflictFlag && (
                <input
                  placeholder="Describe conflict or caution note..."
                  value={newSrc.conflictNote}
                  onChange={(e) => setNewSrc({ ...newSrc, conflictNote: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              )}
              <button
                type="submit"
                className="px-4 py-2 font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] cursor-pointer"
              >
                Save to Knowledge Registry
              </button>
            </form>
          )}

          {/* Sources List */}
          <div className="space-y-3">
            {sources.map((src) => (
              <div key={src.id} className="p-4 border border-slate-200 rounded-xl space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-display font-bold text-[#0B1F3A] hover:text-[#1D4373] inline-flex items-center gap-1"
                    >
                      <span>{src.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {src.authority} · v{src.version} · Verified {src.lastVerifiedDate} · {src.verificationStatus}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(src.id)}
                    className="p-1 text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                    title="Remove source"
                    aria-label="Remove source"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-slate-600 leading-relaxed">{src.excerpt}</p>
                {src.hasConflictFlag && (
                  <p className="text-[#9A4D06] font-medium">Flagged note: {src.conflictNote}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
