import type { BusinessProfile, EligibilityAssessment } from '../types.ts';
import { formatInrCrore } from './regulatory-engine.ts';

export interface MockApplicationPayload {
  banner: string;
  isOfficialSubmission: false;
  disclaimer: string;
  generatedAt: string;
  readyForExport: boolean;
  blockingReasons: string[];
  sections: {
    identity: Record<string, string>;
    location: Record<string, string>;
    financials: Record<string, string>;
    prerequisites: Record<string, string>;
    ruleSummary: {
      overallStatus: string;
      evaluatedCategory: string;
      investmentTier: string;
      turnoverTier: string;
    };
  };
  officialPortalUrl: string;
}

export function buildMockApplication(profile: BusinessProfile, assessment: EligibilityAssessment): MockApplicationPayload {
  const blockingReasons: string[] = [];
  if (assessment.missingFields.length > 0) {
    blockingReasons.push(`Missing fields: ${assessment.missingFields.join(', ')}`);
  }
  if (assessment.contradictions.some((c) => c.severity === 'high')) {
    blockingReasons.push('Unresolved high-severity data contradiction(s) detected.');
  }
  if (assessment.msmeCategory === 'Outside MSME Thresholds') {
    blockingReasons.push('Business exceeds verified MSME investment/turnover thresholds.');
  }

  return {
    banner: 'DEMO — NOT AN OFFICIAL GOVERNMENT APPLICATION',
    isOfficialSubmission: false,
    disclaimer:
      'This preview is generated solely for regulatory preparation and hackathon demonstration. It generates NO official Udyam Registration Number or certificate and submits NO data to the Government of India.',
    generatedAt: new Date().toISOString(),
    readyForExport: blockingReasons.length === 0,
    blockingReasons,
    sections: {
      identity: {
        'Enterprise Name': profile.businessName || '[MISSING]',
        'Owner / Authorized Signatory': profile.ownerName || '[MISSING]',
        'Type of Organization': profile.organizationType || '[MISSING]',
        'Major Activity Sector': profile.sectorClassification || '[MISSING]',
        'Primary Activity Description': profile.businessActivity || '[MISSING]',
        'Date of Commencement': profile.commencementDate || '[MISSING]',
        'Number of Employees': profile.employeeCount !== null ? String(profile.employeeCount) : '[MISSING]',
      },
      location: {
        'Unit / Office Address': profile.businessAddress || '[MISSING]',
        State: profile.state || '[MISSING]',
        District: profile.district || '[MISSING]',
        'PIN Code': profile.pinCode || '[MISSING]',
      },
      financials: {
        'Plant & Machinery / Equipment Investment': formatInrCrore(profile.investmentInr),
        'Annual Turnover (Domestic)': formatInrCrore(profile.annualTurnoverInr),
        'Exports Excluded Confirmed':
          profile.exportsExcludedConfirmed === true
            ? 'Yes (Confirmed)'
            : profile.exportsExcludedConfirmed === false
            ? 'No — Needs adjustment'
            : 'Not confirmed',
        'Evaluated MSME Category (Deterministic)': assessment.msmeCategory,
      },
      prerequisites: {
        'Aadhaar e-KYC Prerequisite':
          profile.aadhaarPrerequisiteConfirmed === true ? 'Confirmed ready (number never stored)' : 'Not confirmed',
        'PAN Availability':
          profile.panAvailable === true
            ? `Confirmed (${profile.panMaskedPlaceholder || 'Masked placeholder only'})`
            : 'Not confirmed',
        'GSTIN Applicability': profile.gstinStatus
          ? `${profile.gstinStatus}${profile.gstinMaskedPlaceholder ? ` (${profile.gstinMaskedPlaceholder})` : ''}`
          : '[MISSING]',
        'Existing Udyam Status': profile.existingUdyamStatus || '[MISSING]',
      },
      ruleSummary: {
        overallStatus: assessment.overallStatus,
        evaluatedCategory: assessment.msmeCategory,
        investmentTier: assessment.investmentTier,
        turnoverTier: assessment.turnoverTier,
      },
    },
    officialPortalUrl: 'https://udyamregistration.gov.in/',
  };
}
