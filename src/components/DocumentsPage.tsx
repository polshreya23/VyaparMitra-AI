import { useState } from 'react';
import { Check, CheckCircle2, Download, ExternalLink, FileUp, HelpCircle, Loader2, RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import type { DocumentCategory, UploadedDocument, WorkspaceData } from '../types';
import { DocumentStatusText } from './StatusText';
import { getLocalizedErrorByCode, getMitraErrors, resolveLocalizedError } from '../utils/mitraI18n';

interface DocumentsPageProps {
  workspace: WorkspaceData;
  onWorkspacePatch: (patch: Partial<WorkspaceData>) => void;
}

const CATEGORIES: Array<{ value: DocumentCategory; label: string; hint: string }> = [
  { value: 'PAN_BUSINESS', label: 'PAN-related Document (Redacted Sample)', hint: 'Upload masked/sample copy only — never share raw PAN.' },
  { value: 'AADHAAR_CONFIRMATION', label: 'Aadhaar Readiness Confirmation', hint: 'Do NOT upload full Aadhaar scans. Use confirmation note only.' },
  { value: 'GST_CERTIFICATE', label: 'GST Summary / Certificate (Sample)', hint: 'Optional; used to cross-check name, constitution & turnover.' },
  { value: 'BUSINESS_PROOF', label: 'Business / Financial Summary', hint: 'Balance sheet extract, incorporation proof, or invoice sample.' },
  { value: 'OTHER_EVIDENCE', label: 'Other Supporting Evidence', hint: 'Any additional sample evidence for review.' },
];

export function DocumentsPage({ workspace, onWorkspacePatch }: DocumentsPageProps) {
  const { documents, profile } = workspace;
  const activeLang = profile.preferredLanguage || 'en';
  const errCopy = getMitraErrors(activeLang);

  const [category, setCategory] = useState<DocumentCategory>('GST_CERTIFICATE');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [draftCorrections, setDraftCorrections] = useState<Record<string, string>>({});
  const [retryingDocId, setRetryingDocId] = useState<string | null>(null);

  const handleFilePick = (file: File | null) => {
    setErrorMsg(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const okTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!okTypes.includes(file.type)) {
      setErrorMsg(errCopy.fileTypeUnsupported);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(errCopy.fileTooLarge);
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    if (!consent) {
      setErrorMsg(errCopy.consentRequired);
      return;
    }
    setUploading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await api.uploadDocument(selectedFile, category, consent);
      onWorkspacePatch({
        documents: [res.document, ...documents],
        assessment: res.assessment,
        ...(res.guidance ? { guidance: res.guidance } : {}),
      });
      setSelectedFile(null);
      setConsent(false);
      if (res.warning) {
        const localizedWarn = getLocalizedErrorByCode(res.warningCode, activeLang, 'ocrSaveWarning');
        setInfoMsg(localizedWarn);
      } else {
        setInfoMsg('Document processed and cross-checked against your business profile.');
      }
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'uploadFailed'));
    } finally {
      setUploading(false);
    }
  };

  const startEdit = (doc: UploadedDocument) => {
    setEditingDocId(doc.id);
    const merged: Record<string, string> = {};
    for (const [k, v] of Object.entries({ ...doc.extractedData, ...doc.userCorrections })) {
      merged[k] = v === null || v === undefined ? '' : String(v);
    }
    setDraftCorrections(merged);
  };

  const saveCorrections = async (docId: string) => {
    setErrorMsg(null);
    try {
      const cleaned: Record<string, string | number | null> = {};
      for (const [k, v] of Object.entries(draftCorrections)) {
        if (k === 'annualTurnoverInr') {
          cleaned[k] = v.trim() === '' ? null : Number(v);
        } else {
          cleaned[k] = v.trim() === '' ? null : v.trim();
        }
      }
      const res = await api.updateDocumentCorrections(docId, cleaned);
      onWorkspacePatch({
        documents: documents.map((d) => (d.id === docId ? res.document : d)),
        assessment: res.assessment,
        guidance: res.guidance,
      });
      setEditingDocId(null);
      setInfoMsg('Corrections saved and cross-check re-evaluated.');
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'correctionsSaveFailed'));
    }
  };

  const handleRetryOcr = async (docId: string) => {
    setRetryingDocId(docId);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await api.retryDocumentOcr(docId);
      onWorkspacePatch({
        documents: documents.map((d) => (d.id === docId ? res.document : d)),
        assessment: res.assessment,
        guidance: res.guidance,
      });
      setInfoMsg('AI OCR extraction completed and cross-checked against your profile.');
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'ocrFailed'));
    } finally {
      setRetryingDocId(null);
    }
  };

  const handleDelete = async (docId: string) => {
    try {
      const res = await api.deleteDocument(docId);
      onWorkspacePatch({
        documents: documents.filter((d) => d.id !== docId),
        assessment: res.assessment,
        guidance: res.guidance,
      });
      setInfoMsg('Document permanently deleted.');
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'deleteFailed'));
    }
  };

  return (
    <div className="space-y-7">
      {/* Header & Checklist PDF */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Document Verification &amp; Checklist</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Checks consistency of your redacted/sample documents against your profile. AI extraction never establishes government authenticity of a document.
          </p>
        </div>
        <a
          href="/api/checklist/pdf"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Checklist PDF</span>
        </a>
      </div>

      {/* Paperless Portal Clarification */}
      <div className="p-4 rounded-xl bg-[#F0FDFA] border border-teal-200 text-xs text-[#0F766E] leading-relaxed">
        <strong>Official Paperless Portal Note:</strong> Udyam Registration on <span className="font-mono">udyamregistration.gov.in</span> requires <strong>no file or scan uploads</strong> (self-declaration with Aadhaar OTP, PAN, and GSTIN only if liable under CGST Act). Files uploaded here are strictly <strong>optional internal supporting evidence</strong> for pre-filing consistency checks only.
      </div>

      {/* Expected Supporting Documents Status Strip */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { cat: 'PAN_BUSINESS' as DocumentCategory, label: 'PAN Reference (Redacted)', hint: 'Identity cross-check sample' },
          { cat: 'GST_CERTIFICATE' as DocumentCategory, label: 'GST Summary / REG-06', hint: 'Constitution & turnover check' },
          { cat: 'BUSINESS_PROOF' as DocumentCategory, label: 'Business / Financial Proof', hint: 'Address or audited summary' },
        ].map((item) => {
          const matching = documents.filter((d) => d.category === item.cat);
          const hasIssue = matching.some((d) => d.status === 'Needs correction' || d.status === 'Human verification required');
          const hasVerified = matching.some((d) => d.status === 'Verified against available information');
          return (
            <div key={item.cat} className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#0B1F3A]">{item.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{item.hint}</p>
              </div>
              {hasIssue ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B91C1C] whitespace-nowrap shrink-0">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Review</span>
                </span>
              ) : hasVerified ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] whitespace-nowrap shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Checked</span>
                </span>
              ) : matching.length > 0 ? (
                <span className="text-[11px] font-semibold text-[#1D4373] whitespace-nowrap shrink-0">Uploaded</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C2640A] whitespace-nowrap shrink-0">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Missing</span>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Upload Dropzone */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-5 items-start">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Document Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
              >
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <p className="text-[11px] text-slate-500 mt-1.5">
                {CATEGORIES.find((c) => c.value === category)?.hint}
              </p>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer p-3 rounded-lg bg-[#F7F8FA] border border-slate-200">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300"
              />
              <span>
                I consent to sending this redacted/sample file to Gemini on the server for OCR extraction and consistency checking. I understand I can delete it at any time.
              </span>
            </label>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFilePick(e.dataTransfer.files?.[0] || null);
            }}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
              dragOver ? 'border-[#C2640A] bg-[#FFF8EE]' : 'border-slate-300 bg-[#F7F8FA]'
            }`}
          >
            <FileUp className="h-7 w-7 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-[#0B1F3A]">
              {selectedFile ? selectedFile.name : 'Drag & drop PDF, JPG, or PNG'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB selected` : 'Maximum 5 MB · Redacted demo files only'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <label className="px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
                <span>Browse File</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
              <button
                onClick={handleUpload}
                disabled={!selectedFile || !consent || uploading}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#C2640A] rounded-lg hover:bg-[#9A4D06] disabled:opacity-40 cursor-pointer"
              >
                {uploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{uploading ? 'Processing OCR...' : 'Upload & Analyze'}</span>
              </button>
            </div>
          </div>
        </div>

        {infoMsg && <div className="p-3 rounded-lg bg-[#F0FDFA] border border-teal-200 text-xs text-[#0F766E]">{infoMsg}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B91C1C]">{errorMsg}</div>}
      </div>

      {/* Uploaded Documents List */}
      <div className="space-y-4">
        <h3 className="font-display text-base font-bold text-[#0B1F3A]">
          Uploaded Files ({documents.length})
        </h3>
        {documents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">No documents uploaded yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Upload a redacted sample PAN or GST file above, or load a demo scenario in the Demo Lab.
            </p>
          </div>
        ) : (
          documents.map((doc) => {
            const isVirtual = doc.storedFileName.startsWith('scenario-virtual-');
            const isEditing = editingDocId === doc.id;
            const merged = { ...doc.extractedData, ...doc.userCorrections };

            return (
              <div key={doc.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{doc.category.replace(/_/g, ' ')}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{(doc.sizeBytes / 1024).toFixed(1)} KB</span>
                      <span aria-hidden="true">·</span>
                      <span>{new Date(doc.uploadedAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <h4 className="font-display font-bold text-[#0B1F3A]">{doc.originalName}</h4>
                    <DocumentStatusText status={doc.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isVirtual && (
                      <>
                        <button
                          onClick={() => handleRetryOcr(doc.id)}
                          disabled={retryingDocId === doc.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#C2640A] border border-amber-300 bg-[#FFF8EE] rounded-lg hover:bg-amber-100/70 disabled:opacity-50 cursor-pointer"
                        >
                          <RefreshCw className={`h-3 w-3 ${retryingDocId === doc.id ? 'animate-spin' : ''}`} />
                          <span>{retryingDocId === doc.id ? 'Extracting...' : 'Run AI OCR'}</span>
                        </button>
                        <a
                          href={`/api/documents/${doc.id}/file`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                        >
                          <span>Preview</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </>
                    )}
                    <button
                      onClick={() => (isEditing ? setEditingDocId(null) : startEdit(doc))}
                      className="px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      {isEditing ? 'Cancel' : 'Edit Extracted'}
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-1.5 text-slate-500 hover:text-[#B91C1C] hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label={`Delete ${doc.originalName}`}
                      title="Delete file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{doc.ocrNote}</p>

                {doc.discrepancies.length > 0 && (
                  <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Discrepancies Against Business Profile</span>
                    </div>
                    {doc.discrepancies.map((d, idx) => (
                      <p key={idx} className="text-xs text-red-900">• {d}</p>
                    ))}
                  </div>
                )}

                {isEditing ? (
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {['businessName', 'ownerName', 'organizationType', 'state', 'pinCode', 'annualTurnoverInr'].map((key) => (
                        <div key={key}>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">{key}</label>
                          <input
                            type={key === 'annualTurnoverInr' ? 'number' : 'text'}
                            value={draftCorrections[key] ?? ''}
                            onChange={(e) => setDraftCorrections({ ...draftCorrections, [key]: e.target.value })}
                            className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => saveCorrections(doc.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-teal-800 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Save Corrections &amp; Re-Check</span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-100 grid sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    {Object.entries(merged).filter(([, v]) => v !== null && v !== undefined && String(v) !== '').map(([k, v]) => (
                      <div key={k}>
                        <p className="text-slate-400 text-[11px]">{k}</p>
                        <p className="font-medium text-slate-800 mt-0.5 tabular-nums break-words">
                          {k === 'annualTurnoverInr' ? `₹${(Number(v) / 10_000_000).toFixed(2)} Cr` : String(v)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
