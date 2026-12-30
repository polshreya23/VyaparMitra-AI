import fs from 'fs';
import path from 'path';
import { config } from '../config/env.ts';
import type { BusinessProfile, UploadedDocument } from '../types.ts';
import { extractDocumentWithGemini, isGeminiConfigured } from './gemini.ts';
import { formatInrCrore } from './regulatory-engine.ts';

export function resolveSafeUploadPath(storedFileName: string): string {
  const safeName = path.basename(storedFileName);
  const resolved = path.resolve(config.uploadDir, safeName);
  if (!resolved.startsWith(config.uploadDir + path.sep)) {
    throw new Error('Invalid file path');
  }
  return resolved;
}

export function compareDocumentAgainstProfile(
  profile: BusinessProfile,
  extracted: Record<string, string | number | null>
): string[] {
  const discrepancies: string[] = [];

  const norm = (s: unknown) =>
    String(s ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

  if (extracted.businessName && profile.businessName && norm(extracted.businessName) !== norm(profile.businessName)) {
    discrepancies.push(`Business name mismatch: Document shows "${extracted.businessName}" while profile says "${profile.businessName}".`);
  }
  if (extracted.ownerName && profile.ownerName && norm(extracted.ownerName) !== norm(profile.ownerName)) {
    discrepancies.push(`Owner/signatory mismatch: Document shows "${extracted.ownerName}" while profile says "${profile.ownerName}".`);
  }
  if (
    extracted.organizationType &&
    profile.organizationType &&
    norm(extracted.organizationType) !== norm(profile.organizationType)
  ) {
    discrepancies.push(
      `Organization type mismatch: Document shows "${extracted.organizationType}" while profile says "${profile.organizationType}".`
    );
  }
  if (extracted.annualTurnoverInr !== null && extracted.annualTurnoverInr !== undefined && profile.annualTurnoverInr !== null) {
    const docNum = Number(extracted.annualTurnoverInr);
    if (!Number.isNaN(docNum) && Math.abs(docNum - profile.annualTurnoverInr) > Math.max(100_000, profile.annualTurnoverInr * 0.1)) {
      discrepancies.push(
        `Turnover mismatch: Document shows ${formatInrCrore(docNum)} while profile declares ${formatInrCrore(profile.annualTurnoverInr)}.`
      );
    }
  }
  if (extracted.pinCode && profile.pinCode && norm(extracted.pinCode) !== norm(profile.pinCode)) {
    discrepancies.push(`PIN code mismatch: Document shows "${extracted.pinCode}" while profile says "${profile.pinCode}".`);
  }

  return discrepancies;
}

export async function processUploadedDocument(
  doc: UploadedDocument,
  profile: BusinessProfile
): Promise<UploadedDocument> {
  if (!doc.consentGiven) {
    throw Object.assign(
      new Error('Explicit user consent is required before AI document processing.'),
      { code: 'CONSENT_REQUIRED', statusCode: 400 }
    );
  }

  const filePath = resolveSafeUploadPath(doc.storedFileName);
  if (!fs.existsSync(filePath)) {
    return {
      ...doc,
      status: 'Human verification required',
      ocrNote: 'Original file is not present on disk (synthetic scenario document). Review extracted summary manually.',
      updatedAt: new Date().toISOString(),
    };
  }

  if (!isGeminiConfigured()) {
    throw Object.assign(
      new Error('Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run multimodal OCR.'),
      { statusCode: 503, code: 'MISSING_GEMINI_KEY' }
    );
  }

  const bytes = fs.readFileSync(filePath);
  const base64Data = bytes.toString('base64');

  const result = await extractDocumentWithGemini({
    base64Data,
    mimeType: doc.mimeType,
    category: doc.category,
    originalName: doc.originalName,
  });

  const discrepancies = compareDocumentAgainstProfile(profile, result.extractedData);
  const hasLowConfidence = result.confidenceLevel === 'low' || result.unreadableOrMissing.length >= 4;

  let status: UploadedDocument['status'];
  if (hasLowConfidence) {
    status = 'Human verification required';
  } else if (discrepancies.length > 0) {
    status = 'Needs correction';
  } else {
    status = 'Verified against available information';
  }

  return {
    ...doc,
    status,
    extractedData: result.extractedData,
    discrepancies,
    ocrNote: `${result.summaryNote}${
      result.unreadableOrMissing.length > 0 ? ` Missing/unreadable: ${result.unreadableOrMissing.join(', ')}.` : ''
    } (Note: AI checks compare consistency only and do not verify legal authenticity.)`,
    updatedAt: new Date().toISOString(),
  };
}
