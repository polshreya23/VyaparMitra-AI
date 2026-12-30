import { useEffect, useState } from 'react';
import { RotateCcw, Save, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import type { BusinessProfile, WorkspaceData } from '../types';
import { formatInrShort } from '../types';
import { getMitraErrors, resolveLocalizedError } from '../utils/mitraI18n';

interface ProfilePageProps {
  workspace: WorkspaceData;
  onWorkspacePatch: (patch: Partial<WorkspaceData>) => void;
  onFullReload: () => Promise<void>;
}

const ORG_TYPES = [
  'Proprietorship',
  'Partnership Firm',
  'Hindu Undivided Family (HUF)',
  'Private Limited Company',
  'Public Limited Company',
  'Limited Liability Partnership (LLP)',
  'Cooperative Society',
  'Trust / Society',
];

const INDIAN_STATES = [
  'Maharashtra', 'Karnataka', 'Gujarat', 'Tamil Nadu', 'Madhya Pradesh', 'Delhi',
  'Uttar Pradesh', 'Rajasthan', 'Telangana', 'West Bengal', 'Kerala', 'Punjab',
  'Haryana', 'Bihar', 'Odisha', 'Assam', 'Andhra Pradesh',
];

export function ProfilePage({ workspace, onWorkspacePatch, onFullReload }: ProfilePageProps) {
  const { profile, assessment } = workspace;
  const activeLang = profile.preferredLanguage || 'en';
  const errCopy = getMitraErrors(activeLang);
  const [form, setForm] = useState<BusinessProfile>(profile);
  const [investmentCroreInput, setInvestmentCroreInput] = useState(
    profile.investmentInr !== null ? String(profile.investmentInr / 10_000_000) : ''
  );
  const [turnoverCroreInput, setTurnoverCroreInput] = useState(
    profile.annualTurnoverInr !== null ? String(profile.annualTurnoverInr / 10_000_000) : ''
  );
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notices, setNotices] = useState<string[]>([]);
  const [changeDiff, setChangeDiff] = useState<string | null>(null);

  useEffect(() => {
    setForm(profile);
    setInvestmentCroreInput(profile.investmentInr !== null ? String(Number((profile.investmentInr / 10_000_000).toFixed(4))) : '');
    setTurnoverCroreInput(profile.annualTurnoverInr !== null ? String(Number((profile.annualTurnoverInr / 10_000_000).toFixed(4))) : '');
  }, [profile]);

  const fieldSourceLabel = (key: string) => {
    const meta = profile.fieldMeta?.[key];
    if (!meta || meta.source === 'missing') return 'Missing';
    if (meta.source === 'ai-extracted') return 'AI-extracted (review)';
    if (meta.source === 'document-extracted') return 'From document';
    if (meta.source === 'scenario-seeded') return 'Scenario demo';
    return 'User-confirmed';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    setNotices([]);
    setChangeDiff(null);

    const parsedInv = investmentCroreInput.trim() === '' ? null : Math.round(Number(investmentCroreInput) * 10_000_000);
    const parsedTurn = turnoverCroreInput.trim() === '' ? null : Math.round(Number(turnoverCroreInput) * 10_000_000);

    if (parsedInv !== null && (Number.isNaN(parsedInv) || parsedInv < 0)) {
      setErrorMsg(errCopy.invalidInvestment);
      setSaving(false);
      return;
    }
    if (parsedTurn !== null && (Number.isNaN(parsedTurn) || parsedTurn < 0)) {
      setErrorMsg(errCopy.invalidTurnover);
      setSaving(false);
      return;
    }

    try {
      const res = await api.updateProfile({
        businessName: form.businessName,
        ownerName: form.ownerName,
        organizationType: form.organizationType,
        sectorClassification: form.sectorClassification,
        businessActivity: form.businessActivity,
        businessAddress: form.businessAddress,
        state: form.state,
        district: form.district,
        pinCode: form.pinCode,
        commencementDate: form.commencementDate,
        employeeCount: form.employeeCount,
        investmentInr: parsedInv,
        annualTurnoverInr: parsedTurn,
        exportsExcludedConfirmed: form.exportsExcludedConfirmed,
        panAvailable: form.panAvailable,
        panMaskedPlaceholder: form.panMaskedPlaceholder,
        gstinStatus: form.gstinStatus,
        gstinMaskedPlaceholder: form.gstinMaskedPlaceholder,
        aadhaarPrerequisiteConfirmed: form.aadhaarPrerequisiteConfirmed,
        existingUdyamStatus: form.existingUdyamStatus,
      });

      onWorkspacePatch({
        profile: res.profile,
        assessment: res.assessment,
        guidance: res.guidance,
      });
      setNotices(res.sanitizedNotices || []);
      if (
        res.previousSummary?.msmeCategory &&
        res.previousSummary.msmeCategory !== res.assessment.msmeCategory
      ) {
        setChangeDiff(
          `Classification updated: ${res.previousSummary.msmeCategory} → ${res.assessment.msmeCategory}`
        );
      }
      setStatusMsg('Business profile saved to SQLite and deterministic rules re-evaluated.');
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'profileSaveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const fresh = await api.resetProfile();
      onWorkspacePatch(fresh);
      await onFullReload();
      setStatusMsg('Profile reset to blank slate.');
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'profileResetFailed'));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A]';

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Structured Business Profile</h2>
          <p className="text-xs text-slate-500 mt-1">
            Completeness: <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">{assessment.completenessPercent}%</span>
            <span className="mx-2" aria-hidden="true">·</span>
            Category: <span className="font-semibold text-[#0B1F3A]">{assessment.msmeCategory}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            Sensitive identifiers are never stored unmasked.
          </p>
        </div>
        <button
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Profile</span>
        </button>
      </div>

      {/* Contradictions Banner */}
      {assessment.contradictions.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#B91C1C]">
            <ShieldAlert className="h-4 w-4" />
            <span>{assessment.contradictions.length} Contradiction(s) Detected</span>
          </div>
          {assessment.contradictions.map((c) => (
            <p key={c.id} className="text-xs text-red-900">
              <strong>{c.field}:</strong> {c.explanation} ({c.sourceLabel})
            </p>
          ))}
        </div>
      )}

      {changeDiff && (
        <div className="bg-[#FFF8EE] border border-amber-200 rounded-xl p-4 text-sm font-semibold text-[#9A4D06]">
          {changeDiff}
        </div>
      )}
      {notices.map((n, i) => (
        <div key={i} className="bg-[#FFF8EE] border border-amber-200 rounded-xl p-3.5 text-xs text-[#9A4D06]">
          {n}
        </div>
      ))}
      {statusMsg && (
        <div className="bg-[#F0FDFA] border border-teal-200 rounded-xl p-3.5 text-xs font-medium text-[#0F766E]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-[#B91C1C]">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {/* Identity Section */}
        <section className="p-6 space-y-5">
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">01. Enterprise Identity</h3>
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Business Name *</label>
                <span className={`text-[11px] ${form.businessName ? 'text-slate-500' : 'text-[#C2640A] font-medium'}`}>{fieldSourceLabel('businessName')}</span>
              </div>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                placeholder="e.g., Shree Enterprises"
                className={inputCls}
              />
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Owner / Proprietor Name *</label>
                <span className={`text-[11px] ${form.ownerName ? 'text-slate-500' : 'text-[#C2640A] font-medium'}`}>{fieldSourceLabel('ownerName')}</span>
              </div>
              <input
                type="text"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                placeholder="e.g., Rajesh Kulkarni"
                className={inputCls}
              />
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Type of Organization *</label>
                <span className={`text-[11px] ${form.organizationType ? 'text-slate-500' : 'text-[#C2640A] font-medium'}`}>{fieldSourceLabel('organizationType')}</span>
              </div>
              <select
                value={form.organizationType}
                onChange={(e) => setForm({ ...form, organizationType: e.target.value })}
                className={inputCls}
              >
                <option value="">Select organization type</option>
                {ORG_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Sector Classification *</label>
                <span className={`text-[11px] ${form.sectorClassification ? 'text-slate-500' : 'text-[#C2640A] font-medium'}`}>{fieldSourceLabel('sectorClassification')}</span>
              </div>
              <select
                value={form.sectorClassification}
                onChange={(e) => setForm({ ...form, sectorClassification: e.target.value as BusinessProfile['sectorClassification'] })}
                className={inputCls}
              >
                <option value="">Select classification</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Services">Services</option>
                <option value="Trading">Trading (Retail / Wholesale — flagged for check)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Primary Business Activity *</label>
                <span className={`text-[11px] ${form.businessActivity ? 'text-slate-500' : 'text-[#C2640A] font-medium'}`}>{fieldSourceLabel('businessActivity')}</span>
              </div>
              <input
                type="text"
                value={form.businessActivity}
                onChange={(e) => setForm({ ...form, businessActivity: e.target.value })}
                placeholder="Describe goods manufactured or services offered"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Commencement Date *</label>
              <input
                type="date"
                value={form.commencementDate}
                onChange={(e) => setForm({ ...form, commencementDate: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Number of Employees *</label>
              <input
                type="number"
                min={0}
                value={form.employeeCount ?? ''}
                onChange={(e) => setForm({ ...form, employeeCount: e.target.value === '' ? null : Number(e.target.value) })}
                placeholder="e.g., 18"
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>
        </section>

        {/* Location Section */}
        <section className="p-6 space-y-5">
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">02. Business Location</h3>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Premises Address *</label>
              <input
                type="text"
                value={form.businessAddress}
                onChange={(e) => setForm({ ...form, businessAddress: e.target.value })}
                placeholder="Plot / Street / Industrial Estate"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">State *</label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className={inputCls}
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">District *</label>
              <input
                type="text"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="e.g., Pune"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">PIN Code (6 digits) *</label>
              <input
                type="text"
                maxLength={6}
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                placeholder="e.g., 411026"
                className={`${inputCls} font-mono tabular-nums`}
              />
            </div>
          </div>
        </section>

        {/* Financials Section */}
        <section className="p-6 space-y-5">
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">03. Investment &amp; Turnover (in INR Crore)</h3>
          <p className="text-xs text-slate-500">
            {(() => {
              const clsRule = workspace.rules.find((r) => r.ruleCode === 'UDYAM-CLS-001');
              const cfg = (clsRule?.configJson ?? {}) as {
                micro?: { maxInvestmentInr?: number; maxTurnoverInr?: number };
                small?: { maxInvestmentInr?: number; maxTurnoverInr?: number };
                medium?: { maxInvestmentInr?: number; maxTurnoverInr?: number };
              };
              const cr = (v: number | undefined, fb: number) => (v ?? fb) / 10_000_000;
              return `Micro: ≤ ₹${cr(cfg.micro?.maxInvestmentInr, 25_000_000)} Cr inv & ≤ ₹${cr(cfg.micro?.maxTurnoverInr, 100_000_000)} Cr turn · Small: ≤ ₹${cr(cfg.small?.maxInvestmentInr, 250_000_000)} Cr inv & ≤ ₹${cr(cfg.small?.maxTurnoverInr, 1_000_000_000)} Cr turn · Medium: ≤ ₹${cr(cfg.medium?.maxInvestmentInr, 1_250_000_000)} Cr inv & ≤ ₹${cr(cfg.medium?.maxTurnoverInr, 5_000_000_000)} Cr turn (Rule v${clsRule?.version || '2025.1'}). Exclude land, building, and export turnover.`;
            })()}
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Investment in Plant &amp; Machinery (₹ Cr) *</label>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {investmentCroreInput !== '' ? formatInrShort(Number(investmentCroreInput) * 10_000_000) : 'Not set'}
                </span>
              </div>
              <input
                type="number"
                step="0.01"
                min={0}
                value={investmentCroreInput}
                onChange={(e) => setInvestmentCroreInput(e.target.value)}
                placeholder="e.g., 1.2"
                className={`${inputCls} font-mono tabular-nums`}
              />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Annual Turnover (₹ Cr) *</label>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {turnoverCroreInput !== '' ? formatInrShort(Number(turnoverCroreInput) * 10_000_000) : 'Not set'}
                </span>
              </div>
              <input
                type="number"
                step="0.01"
                min={0}
                value={turnoverCroreInput}
                onChange={(e) => setTurnoverCroreInput(e.target.value)}
                placeholder="e.g., 4.5"
                className={`${inputCls} font-mono tabular-nums`}
              />
            </div>
            <div className="md:col-span-2">
              <label className="inline-flex items-start gap-2.5 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.exportsExcludedConfirmed === true}
                  onChange={(e) => setForm({ ...form, exportsExcludedConfirmed: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0B1F3A]"
                />
                <span>
                  I confirm export revenue (if any) is excluded from the declared annual turnover figure above.
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Prerequisites (No Raw IDs!) */}
        <section className="p-6 space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">04. Identity Prerequisites (Confirmation Only)</h3>
            <p className="text-xs text-slate-500 mt-1">
              Never enter actual Aadhaar numbers, PAN numbers, or OTPs. Record readiness flags or masked demo placeholders only.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">PAN Availability *</label>
              <select
                value={form.panAvailable === null ? '' : form.panAvailable ? 'yes' : 'no'}
                onChange={(e) =>
                  setForm({
                    ...form,
                    panAvailable: e.target.value === '' ? null : e.target.value === 'yes',
                  })
                }
                className={inputCls}
              >
                <option value="">Select status</option>
                <option value="yes">Available (ready for official portal)</option>
                <option value="no">Not yet available</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Masked PAN Demo Reference (Optional)</label>
              <input
                type="text"
                value={form.panMaskedPlaceholder}
                onChange={(e) => setForm({ ...form, panMaskedPlaceholder: e.target.value })}
                placeholder="e.g., ABCDE****F (Masked Demo)"
                className={`${inputCls} font-mono`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">GSTIN Applicability / Status *</label>
              <select
                value={form.gstinStatus}
                onChange={(e) => setForm({ ...form, gstinStatus: e.target.value as BusinessProfile['gstinStatus'] })}
                className={inputCls}
              >
                <option value="">Select GSTIN status</option>
                <option value="Registered">Registered</option>
                <option value="Exempt / Below Threshold">Exempt / Below Threshold</option>
                <option value="Applied">Applied / Pending Allotment</option>
                <option value="Not Sure">Not Sure (Needs Verification)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Masked GSTIN Demo Reference (Optional)</label>
              <input
                type="text"
                value={form.gstinMaskedPlaceholder}
                onChange={(e) => setForm({ ...form, gstinMaskedPlaceholder: e.target.value })}
                placeholder="e.g., 27ABCDE****F1Z5 (Masked Demo)"
                className={`${inputCls} font-mono`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Existing Udyam Registration Status *</label>
              <select
                value={form.existingUdyamStatus}
                onChange={(e) => setForm({ ...form, existingUdyamStatus: e.target.value as BusinessProfile['existingUdyamStatus'] })}
                className={inputCls}
              >
                <option value="">Select existing status</option>
                <option value="None">None (Fresh Registration)</option>
                <option value="Already Registered (Udyam)">Already Registered (Udyam)</option>
                <option value="Legacy UAM / EM-II">Legacy UAM / EM-II</option>
                <option value="Not Sure">Not Sure</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex items-start gap-2.5 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.aadhaarPrerequisiteConfirmed === true}
                  onChange={(e) => setForm({ ...form, aadhaarPrerequisiteConfirmed: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0B1F3A]"
                />
                <span>
                  I confirm the proprietor / managing partner / authorized signatory has access to Aadhaar-linked OTP verification for the official Udyam portal. (Actual Aadhaar number is NOT collected or stored.)
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Save Bar */}
        <div className="px-6 py-4 bg-[#F7F8FA] rounded-b-xl flex items-center justify-between gap-4">
          <p className="text-xs text-slate-500">Saving immediately persists to SQLite and re-runs all deterministic Udyam rules.</p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save & Re-Evaluate'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
