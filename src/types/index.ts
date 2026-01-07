// Pharmacovigilance Types for SafeVoice

// ICSR Minimum Criteria (ICH E2B(R3))
export interface ICSRMinimumCriteria {
  identifiableReporter: boolean;
  identifiablePatient: boolean;
  suspectDrug: boolean;
  adverseEvent: boolean;
}

// Reporter Information
export interface Reporter {
  name?: string;
  qualification?: 'Physician' | 'Pharmacist' | 'Nurse' | 'Consumer' | 'Lawyer' | 'Other HCP' | 'Unknown';
  email?: string;
  phone?: string;
  country?: string;
  institution?: string;
}

// Patient Information
export interface Patient {
  initials?: string;
  age?: number;
  ageUnit?: 'Years' | 'Months' | 'Days';
  gender?: 'Male' | 'Female' | 'Unknown';
  weight?: number;
  weightUnit?: 'kg' | 'lbs';
}

// MedDRA Coding
export interface MedDRACoding {
  verbatim: string;
  llt?: string;  // Lowest Level Term
  pt: string;     // Preferred Term
  hlt?: string;   // High Level Term
  hlgt?: string;  // High Level Group Term
  soc: string;    // System Organ Class
  confidence: number;
}

// Seriousness Criteria (ICH E2A)
export interface SeriousnessCriteria {
  death: boolean;
  lifeThreatening: boolean;
  hospitalization: boolean;
  disability: boolean;
  congenitalAnomaly: boolean;
  medicallyImportant: boolean;
}

// Adverse Event
export interface AdverseEvent {
  id: string;
  verbatim: string;
  meddraCoding?: MedDRACoding;
  onsetDate?: string;
  duration?: string;
  outcome?: 'Recovered' | 'Recovering' | 'Not Recovered' | 'Fatal' | 'Unknown';
  seriousness: SeriousnessCriteria;
  isSerious: boolean;
}

// Drug Information
export interface SuspectDrug {
  name: string;
  genericName?: string;
  dose?: string;
  frequency?: string;
  route?: 'Oral' | 'SC' | 'IV' | 'IM' | 'Topical' | 'Inhalation' | 'Other';
  indication?: string;
  startDate?: string;
  stopDate?: string;
  batchNumber?: string;
  actionTaken?: 'Dose Not Changed' | 'Dose Reduced' | 'Drug Withdrawn' | 'Unknown' | 'Not Applicable';
}

// Concomitant Medication
export interface ConcomitantMed {
  name: string;
  dose?: string;
  indication?: string;
}

// Medical History
export interface MedicalHistory {
  condition: string;
  ongoing: boolean;
}

// Complete Case
export interface PVCase {
  id: string;
  caseNumber: string;
  receiptDate: string;
  reporter: Reporter;
  patient: Patient;
  suspectDrug: SuspectDrug;
  adverseEvents: AdverseEvent[];
  concomitantMeds: ConcomitantMed[];
  medicalHistory: MedicalHistory[];
  reporterCausality?: 'Related' | 'Possibly Related' | 'Unlikely Related' | 'Not Related' | 'Unknown';
  narrativeSummary?: string;
  completeness: number;
  status: 'Pending Follow-Up' | 'Follow-Up In Progress' | 'Complete' | 'Closed';
  priority: 'High' | 'Medium' | 'Low';
  daysToDeadline?: number;
  minimumCriteria: ICSRMinimumCriteria;
}

// Extraction Result from GPT
export interface ExtractionResult {
  timestamp: string;
  field: string;
  value: string;
  confidence: number;
  source: 'voice' | 'manual';
}

// Conversation State
export interface ConversationState {
  isActive: boolean;
  currentPhase: 'greeting' | 'verification' | 'event_details' | 'seriousness' | 'drug_info' | 'conmeds' | 'summary' | 'closing';
  transcript: TranscriptEntry[];
  extractions: ExtractionResult[];
}

export interface TranscriptEntry {
  role: 'agent' | 'user';
  text: string;
  timestamp: string;
}

// Follow-Up Session
export interface FollowUpSession {
  id: string;
  caseId: string;
  startTime: string;
  endTime?: string;
  status: 'in_progress' | 'completed' | 'failed' | 'no_answer';
  transcript: TranscriptEntry[];
  extractions: ExtractionResult[];
  preCompleteness: number;
  postCompleteness?: number;
}
