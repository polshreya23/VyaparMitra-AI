import { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, Loader2, RefreshCw, Settings2, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import type { WorkspaceData } from '../types';
import { formatInrShort } from '../types';
import { DecisionStatusLabel, RuleOutcomeText } from './StatusText';
import { resolveLocalizedError } from '../utils/mitraI18n';

interface EligibilityPageProps {
  workspace: WorkspaceData;
  onWorkspacePatch: (patch: Partial<WorkspaceData>) => void;
}

export function EligibilityPage({ workspace, onWorkspacePatch }: EligibilityPageProps) {
  const { profile, assessment } = workspace;
  const activeLang = profile.preferredLanguage || 'en';

  const [simInvCr, setSimInvCr] = useState(
    profile.investmentInr !== null ? Number((profile.investmentInr / 10_000_000).toFixed(2)) : 0
  );
  const [simTurnCr, setSimTurnCr] = useState(
    profile.annualTurnoverInr !== null ? Number((profile.annualTurnoverInr / 10_000_000).toFixed(2)) : 0
  );
  const [applying, setApplying] = useState(false);
  const [comparison, setComparison] = useState<{
    oldCategory: string;
    newCategory: string;
    oldStatus: string;
    newStatus: string;
    oldInv: string;
    newInv: string;
    oldTurn: string;
    newTurn: string;
    reason: string;
    affectedRules: Array<{ ruleCode: string; ruleName: string; oldOutcome: string; newOutcome: string; newReason: string }>;
  } | null>(null);

  const [aiExplain, setAiExplain] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showThresholdEditor, setShowThresholdEditor] = useState(false);
  const [savingThresholds, setSavingThresholds] = useState(false);
  const [thresholdNotice, setThresholdNotice] = useState<string | null>(null);

  const clsRule = workspace.rules.find((r) => r.ruleCode === 'UDYAM-CLS-001');
  const cfg = (clsRule?.configJson ?? {}) as {
    micro?: { maxInvestmentInr?: number; maxTurnoverInr?: number };
    small?: { maxInvestmentInr?: number; maxTurnoverInr?: number };
    medium?: { maxInvestmentInr?: number; maxTurnoverInr?: number };
  };
  const [thresholdsCr, setThresholdsCr] = useState({
    microInv: (cfg.micro?.maxInvestmentInr ?? 25_000_000) / 10_000_000,
    microTurn: (cfg.micro?.maxTurnoverInr ?? 100_000_000) / 10_000_000,
    smallInv: (cfg.small?.maxInvestmentInr ?? 250_000_000) / 10_000_000,
    smallTurn: (cfg.small?.maxTurnoverInr ?? 1_000_000_000) / 10_000_000,
    mediumInv: (cfg.medium?.maxInvestmentInr ?? 1_250_000_000) / 10_000_000,
    mediumTurn: (cfg.medium?.maxTurnoverInr ?? 5_000_000_000) / 10_000_000,
  });

  useEffect(() => {
    setSimInvCr(profile.investmentInr !== null ? Number((profile.investmentInr / 10_000_000).toFixed(2)) : 0);
    setSimTurnCr(profile.annualTurnoverInr !== null ? Number((profile.annualTurnoverInr / 10_000_000).toFixed(2)) : 0);
  }, [profile.investmentInr, profile.annualTurnoverInr]);

  useEffect(() => {
    if (!clsRule) return;
    const c = (clsRule.configJson ?? {}) as typeof cfg;
    setThresholdsCr({
      microInv: (c.micro?.maxInvestmentInr ?? 25_000_000) / 10_000_000,
      microTurn: (c.micro?.maxTurnoverInr ?? 100_000_000) / 10_000_000,
      smallInv: (c.small?.maxInvestmentInr ?? 250_000_000) / 10_000_000,
      smallTurn: (c.small?.maxTurnoverInr ?? 1_000_000_000) / 10_000_000,
      mediumInv: (c.medium?.maxInvestmentInr ?? 1_250_000_000) / 10_000_000,
      mediumTurn: (c.medium?.maxTurnoverInr ?? 5_000_000_000) / 10_000_000,
    });
  }, [clsRule?.version]);

  useEffect(() => {
    setAiExplain(null);
    setComparison(null);
    setErrorMsg(null);
  }, [profile.activeScenarioId, profile.id]);

  const handleSaveThresholds = async () => {
    setSavingThresholds(true);
    setErrorMsg(null);
    setThresholdNotice(null);
    try {
      const res = await api.updateRuleThresholds('UDYAM-CLS-001', {
        microMaxInvestmentInr: Math.round(thresholdsCr.microInv * 10_000_000),
        microMaxTurnoverInr: Math.round(thresholdsCr.microTurn * 10_000_000),
        smallMaxInvestmentInr: Math.round(thresholdsCr.smallInv * 10_000_000),
        smallMaxTurnoverInr: Math.round(thresholdsCr.smallTurn * 10_000_000),
        mediumMaxInvestmentInr: Math.round(thresholdsCr.mediumInv * 10_000_000),
        mediumMaxTurnoverInr: Math.round(thresholdsCr.mediumTurn * 10_000_000),
      });
      onWorkspacePatch(res.workspace);
      setThresholdNotice(`Updated UDYAM-CLS-001 to v${res.rule.version} and re-evaluated eligibility.`);
      setShowThresholdEditor(false);
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'thresholdsUpdateFailed'));
    } finally {
      setSavingThresholds(false);
    }
  };

  const handleApplyWhatIf = async () => {
    setApplying(true);
    setErrorMsg(null);
    const oldCat = assessment.msmeCategory;
    const oldStatus = assessment.overallStatus;
    const oldInv = formatInrShort(profile.investmentInr);
    const oldTurn = formatInrShort(profile.annualTurnoverInr);
    const oldRulesMap = new Map(assessment.ruleResults.map((r) => [r.ruleCode, r]));

    try {
      const nextInv = Math.round(simInvCr * 10_000_000);
      const nextTurn = Math.round(simTurnCr * 10_000_000);
      const res = await api.updateProfile({
        investmentInr: nextInv,
        annualTurnoverInr: nextTurn,
      });
      onWorkspacePatch({
        profile: res.profile,
        assessment: res.assessment,
        guidance: res.guidance,
      });
      const affectedRules = res.assessment.ruleResults
        .filter((nr) => {
          const prev = oldRulesMap.get(nr.ruleCode);
          return !prev || prev.outcome !== nr.outcome || prev.actualValue !== nr.actualValue;
        })
        .map((nr) => ({
          ruleCode: nr.ruleCode,
          ruleName: nr.ruleName,
          oldOutcome: oldRulesMap.get(nr.ruleCode)?.outcome || 'N/A',
          newOutcome: nr.outcome,
          newReason: nr.reason,
        }));
      setComparison({
        oldCategory: oldCat,
        newCategory: res.assessment.msmeCategory,
        oldStatus,
        newStatus: res.assessment.overallStatus,
        oldInv,
        newInv: formatInrShort(nextInv),
        oldTurn,
        newTurn: formatInrShort(nextTurn),
        reason: res.assessment.ruleResults.find((r) => r.ruleCode === 'UDYAM-CLS-001')?.reason || '',
        affectedRules,
      });
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'applyFiguresFailed'));
    } finally {
      setApplying(false);
    }
  };

  const handleExplainWithGemini = async () => {
    setExplaining(true);
    setErrorMsg(null);
    try {
      const res = await api.explainEligibility(activeLang);
      setAiExplain(res.explanation);
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'explainFailed'));
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Deterministic Decision Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">
              Deterministic Regulatory Engine · Rule Set v{clsRule?.version || '2025.1'} · Separated from AI Explanations
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
              {assessment.msmeCategory}
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <DecisionStatusLabel status={assessment.overallStatus} />
              <span className="text-[11px] font-mono font-semibold text-slate-600">
                Disposition: {assessment.reviewDisposition}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-200">
            <div>
              <p className="text-slate-500">Investment Tier</p>
              <p className="font-mono font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                {assessment.investmentTier} ({formatInrShort(profile.investmentInr)})
              </p>
            </div>
            <div>
              <p className="text-slate-500">Turnover Tier</p>
              <p className="font-mono font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                {assessment.turnoverTier} ({formatInrShort(profile.annualTurnoverInr)})
              </p>
            </div>
            <div>
              <p className="text-slate-500">Evaluated At</p>
              <p className="font-mono text-slate-700 mt-0.5 tabular-nums">
                {new Date(assessment.evaluatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {/* Visual Composite Threshold Position Meters */}
        <div className="pt-4 border-t border-slate-100 grid sm:grid-cols-2 gap-5 text-xs">
          {[
            {
              label: 'Plant & Machinery Investment',
              valCr: profile.investmentInr !== null ? profile.investmentInr / 10_000_000 : null,
              micro: thresholdsCr.microInv,
              small: thresholdsCr.smallInv,
              medium: thresholdsCr.mediumInv,
              tier: assessment.investmentTier,
            },
            {
              label: 'Annual Turnover (Net of Exports)',
              valCr: profile.annualTurnoverInr !== null ? profile.annualTurnoverInr / 10_000_000 : null,
              micro: thresholdsCr.microTurn,
              small: thresholdsCr.smallTurn,
              medium: thresholdsCr.mediumTurn,
              tier: assessment.turnoverTier,
            },
          ].map((meter) => {
            // Piece-wise normalized scale so Micro, Small, Medium thresholds are clearly readable
            const posPercent = (v: number | null) => {
              if (v === null) return 0;
              if (v <= meter.micro) return (v / Math.max(meter.micro, 0.01)) * 33;
              if (v <= meter.small) return 33 + ((v - meter.micro) / Math.max(meter.small - meter.micro, 0.01)) * 33;
              if (v <= meter.medium) return 66 + ((v - meter.small) / Math.max(meter.medium - meter.small, 0.01)) * 28;
              return 100;
            };
            const fillPct = posPercent(meter.valCr);
            const barColor =
              meter.tier === 'Above Medium'
                ? 'bg-[#B91C1C]'
                : meter.tier === 'Unknown'
                ? 'bg-slate-300'
                : meter.tier === 'Micro'
                ? 'bg-[#0F766E]'
                : 'bg-[#C2640A]';
            return (
              <div key={meter.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-700">{meter.label}</span>
                  <span className="font-mono text-[#0B1F3A] tabular-nums">
                    {meter.valCr !== null ? `₹${meter.valCr % 1 === 0 ? meter.valCr : meter.valCr.toFixed(2)} Cr` : 'Not provided'}
                  </span>
                </div>
                <div className="relative h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${fillPct}%` }} />
                  <div className="absolute top-0 bottom-0 left-[33%] w-px bg-white/90" aria-hidden="true" />
                  <div className="absolute top-0 bottom-0 left-[66%] w-px bg-white/90" aria-hidden="true" />
                  <div className="absolute top-0 bottom-0 left-[94%] w-px bg-white/90" aria-hidden="true" />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 tabular-nums">
                  <span>₹0</span>
                  <span>Micro ≤{meter.micro}</span>
                  <span>Small ≤{meter.small}</span>
                  <span>Med ≤{meter.medium}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            Active composite thresholds (₹ Cr): Micro ≤ {thresholdsCr.microInv} / {thresholdsCr.microTurn} · Small ≤ {thresholdsCr.smallInv} / {thresholdsCr.smallTurn} · Medium ≤ {thresholdsCr.mediumInv} / {thresholdsCr.mediumTurn}.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowThresholdEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{showThresholdEditor ? 'Close Thresholds' : 'Configure Thresholds'}</span>
            </button>
            <button
              onClick={handleExplainWithGemini}
              disabled={explaining}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#F7F8FA] border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              {explaining ? <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C2640A]" /> : <Sparkles className="h-3.5 w-3.5 text-[#C2640A]" />}
              <span>{explaining ? 'Explaining...' : 'Explain in Simple Language'}</span>
            </button>
          </div>
        </div>

        {thresholdNotice && (
          <div className="p-3 rounded-lg bg-[#F0FDFA] border border-teal-200 text-xs font-medium text-[#0F766E]">
            {thresholdNotice}
          </div>
        )}

        {showThresholdEditor && (
          <div className="p-4 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-3 text-xs">
            <p className="font-semibold text-[#0B1F3A]">Configure MSME Classification Limits (₹ Crore) — Persisted in SQLite</p>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { label: 'Micro Max Inv', key: 'microInv' as const },
                { label: 'Micro Max Turn', key: 'microTurn' as const },
                { label: 'Small Max Inv', key: 'smallInv' as const },
                { label: 'Small Max Turn', key: 'smallTurn' as const },
                { label: 'Medium Max Inv', key: 'mediumInv' as const },
                { label: 'Medium Max Turn', key: 'mediumTurn' as const },
              ].map((item) => (
                <div key={item.key}>
                  <label className="block text-[11px] text-slate-600 mb-1">{item.label}</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    value={thresholdsCr[item.key]}
                    onChange={(e) => setThresholdsCr({ ...thresholdsCr, [item.key]: Number(e.target.value) })}
                    className="w-full font-mono tabular-nums bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={handleSaveThresholds}
                disabled={savingThresholds}
                className="px-4 py-1.5 font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] disabled:opacity-50 cursor-pointer"
              >
                {savingThresholds ? 'Saving...' : 'Save Thresholds & Re-Evaluate'}
              </button>
            </div>
          </div>
        )}

        {aiExplain && (
          <div className="p-4 rounded-lg bg-[#FFF8EE] border border-amber-200 space-y-1">
            <p className="text-[11px] font-semibold text-[#9A4D06]">AI Plain-Language Explanation (Does Not Override Rules)</p>
            <p className="text-sm text-slate-800 leading-relaxed">{aiExplain}</p>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Why Mitra Decided This (Deterministic Explainability Card) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#C2640A]">Why Mitra Decided This</p>
            <h3 className="font-display text-base font-bold text-[#0B1F3A] mt-0.5">
              {assessment.whyDecided.headline}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 whitespace-nowrap">
            AI cannot override rules
          </span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{assessment.whyDecided.summary}</p>
        <div className="grid md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-1">
            <p className="font-semibold text-[#0B1F3A]">Composite Boundary Check</p>
            <p className="text-slate-600 leading-relaxed">{assessment.whyDecided.boundaryCheck}</p>
          </div>
          <div className="p-3 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-1">
            <p className="font-semibold text-[#0B1F3A]">Statutory Basis &amp; Commencement</p>
            <p className="text-slate-600 leading-relaxed">{assessment.whyDecided.statutoryNote}</p>
          </div>
        </div>
      </div>

      {/* Interactive What-If Simulator (Scenario 1 Showcase) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              What-If Financial Simulator (Test Reclassification)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Adjust investment or annual turnover below and re-run the deterministic rule engine to compare old vs. new classification.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {[
              { label: 'Micro Preset', inv: 1.2, turn: 4.5 },
              { label: 'Small Preset', inv: 1.2, turn: 15 },
              { label: 'Outside MSME', inv: 150, turn: 620 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSimInvCr(p.inv);
                  setSimTurnCr(p.turn);
                }}
                className="px-2.5 py-1 font-medium text-slate-600 bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer whitespace-nowrap"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Investment in Plant &amp; Machinery (₹ Cr)
            </label>
            <input
              type="number"
              step="0.5"
              min={0}
              value={simInvCr}
              onChange={(e) => setSimInvCr(Number(e.target.value))}
              className="w-full font-mono tabular-nums bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Annual Turnover (₹ Cr)
            </label>
            <input
              type="number"
              step="0.5"
              min={0}
              value={simTurnCr}
              onChange={(e) => setSimTurnCr(Number(e.target.value))}
              className="w-full font-mono tabular-nums bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
            />
          </div>
          <button
            onClick={handleApplyWhatIf}
            disabled={applying}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${applying ? 'animate-spin' : ''}`} />
            <span>{applying ? 'Evaluating...' : 'Save & Re-Evaluate'}</span>
          </button>
        </div>

        {comparison && (
          <div className="pt-4 border-t border-slate-200 space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-slate-500 font-medium">Previous Assessment</p>
                <p className="font-display text-base font-bold text-slate-700 mt-1">{comparison.oldCategory}</p>
                <p className="text-slate-600 mt-1 font-mono tabular-nums">Inv: {comparison.oldInv} · Turn: {comparison.oldTurn}</p>
                <p className="text-slate-500 mt-0.5">{comparison.oldStatus}</p>
              </div>
              <div className="p-4 rounded-lg bg-[#F0FDFA] border border-teal-200">
                <p className="text-[#0F766E] font-medium">New Assessment</p>
                <p className="font-display text-base font-bold text-[#0B1F3A] mt-1">{comparison.newCategory}</p>
                <p className="text-slate-700 mt-1 font-mono tabular-nums">Inv: {comparison.newInv} · Turn: {comparison.newTurn}</p>
                <p className="text-[#0F766E] mt-0.5">{comparison.newStatus}</p>
                {comparison.reason && (
                  <p className="text-slate-700 mt-1.5 leading-relaxed">{comparison.reason}</p>
                )}
              </div>
            </div>
            {comparison.affectedRules.length > 0 && (
              <div className="p-3.5 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-2">
                <p className="font-semibold text-[#0B1F3A]">Affected Rules ({comparison.affectedRules.length})</p>
                <div className="space-y-1.5">
                  {comparison.affectedRules.map((ar) => (
                    <div key={ar.ruleCode} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-1.5 last:border-0 last:pb-0">
                      <span className="font-semibold text-[#0B1F3A]">
                        <span className="font-mono text-slate-500 mr-1.5">{ar.ruleCode}</span>
                        {ar.ruleName}
                      </span>
                      <span className="font-mono text-[11px] text-slate-700">
                        {ar.oldOutcome} → <strong>{ar.newOutcome}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Flagged / Unresolved Conditions Callout */}
      {(() => {
        const flagged = assessment.ruleResults.filter((r) => ['FAIL', 'MISSING', 'CONFLICT', 'UNVERIFIED'].includes(r.outcome));
        if (flagged.length === 0) return null;
        return (
          <div className="bg-[#FFFDF8] border border-amber-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#9A4D06]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{flagged.length} Unresolved or Unmet Condition(s) Requiring Attention</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
              {flagged.map((f) => (
                <div key={f.ruleId} className="bg-white border border-slate-200 rounded-lg p-3 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">{f.ruleCode}</span>
                    <RuleOutcomeText outcome={f.outcome} />
                  </div>
                  <p className="font-semibold text-[#0B1F3A]">{f.ruleName}</p>
                  <p className="text-slate-600 leading-relaxed">{f.reason}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Three-Part Requirement Separation (Paperless Portal Clarity) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">Official Prerequisites vs Internal Evidence vs Conditional Rules</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Udyam Registration is paperless and requires NO document uploads on <span className="font-mono">udyamregistration.gov.in</span>.
          </p>
        </div>
        <div className="grid lg:grid-cols-3 gap-4 text-xs">
          {[
            { title: '1. Official Registration Prerequisites', key: 'official-prerequisite' as const, badge: 'No File Upload' },
            { title: '2. Internal Supporting Evidence', key: 'internal-supporting' as const, badge: 'Optional Check Only' },
            { title: '3. Conditional / Exceptional Rules', key: 'conditional-exceptional' as const, badge: 'Case-Specific' },
          ].map((grp) => (
            <div key={grp.key} className="p-4 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-[#0B1F3A]">{grp.title}</p>
                <span className="text-[10px] font-medium text-slate-500 whitespace-nowrap">{grp.badge}</span>
              </div>
              <ul className="space-y-2">
                {assessment.requirementChecklist
                  .filter((i) => i.requirementClass === grp.key)
                  .map((item) => (
                    <li key={item.id} className="bg-white border border-slate-200 rounded-md p-2.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-800">{item.label}</span>
                        <span
                          className={`text-[10px] font-semibold uppercase shrink-0 ${
                            item.status === 'satisfied'
                              ? 'text-[#0F766E]'
                              : item.status === 'conflict'
                              ? 'text-[#B91C1C]'
                              : item.status === 'optional-not-uploaded'
                              ? 'text-slate-500'
                              : 'text-[#C2640A]'
                          }`}
                        >
                          {item.status === 'optional-not-uploaded' ? 'optional' : item.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">{item.note}</p>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Rule-by-Rule Evaluation Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">Regulatory Evidence Trace</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Every rule displays ID, version, effective date, statutory status, business fact used, condition, actual value vs threshold, outcome, and official source.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F8FA] font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Rule / Version / Statutory Status</th>
                <th className="py-3 px-4">Fact Used &amp; Condition</th>
                <th className="py-3 px-4">Actual vs Threshold</th>
                <th className="py-3 px-4">Outcome</th>
                <th className="py-3 px-5">Explanation &amp; Official Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assessment.ruleResults.map((rule) => (
                <tr key={rule.ruleId} className="hover:bg-slate-50/70 align-top">
                  <td className="py-4 px-5 min-w-[210px]">
                    <p className="font-mono text-[11px] text-slate-500">{rule.ruleCode}</p>
                    <p className="font-semibold text-[#0B1F3A] text-xs mt-0.5">{rule.ruleName}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      v{rule.version} · Eff {rule.effectiveDate}
                    </p>
                    <p className={`text-[10px] font-semibold uppercase mt-0.5 ${rule.statutoryStatus === 'uncommenced' ? 'text-[#9A4D06]' : 'text-[#0F766E]'}`}>
                      {rule.statutoryStatus} · {rule.requirementClass}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-slate-700 min-w-[190px] space-y-1 leading-relaxed">
                    <p><strong className="text-[#0B1F3A]">Fact:</strong> {rule.businessFactUsed}</p>
                    <p className="text-slate-500"><strong className="text-slate-700">Check:</strong> {rule.evaluationCondition}</p>
                  </td>
                  <td className="py-4 px-4 text-slate-700 min-w-[190px] space-y-1 leading-relaxed">
                    <p><strong className="text-[#0B1F3A]">Actual:</strong> {rule.actualValue}</p>
                    <p className="text-slate-500"><strong className="text-slate-700">Limit:</strong> {rule.applicableThreshold}</p>
                  </td>
                  <td className="py-4 px-4">
                    <RuleOutcomeText outcome={rule.outcome} />
                  </td>
                  <td className="py-4 px-5 text-slate-700 min-w-[250px] space-y-1.5 leading-relaxed">
                    <p>{rule.reason}</p>
                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2">
                      <a
                        href={rule.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1D4373] hover:underline font-medium"
                      >
                        <span>{rule.sourceTitle}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{rule.sourceReference} · Verified {rule.lastVerifiedDate}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
