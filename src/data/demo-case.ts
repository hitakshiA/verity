import { PVCase, ExtractionResult } from '@/types';

// Demo Case: Incomplete Cosentyx AE Report
export const DEMO_CASE: PVCase = {
  id: 'case-001',
  caseNumber: 'NOVARTIS-2025-00142',
  receiptDate: '2025-01-06',
  reporter: {
    name: 'Dr. Sarah Chen',
    qualification: 'Physician',
    institution: 'Metro Dermatology Clinic',
    country: 'USA',
  },
  patient: {
    initials: 'J.M.',
    gender: 'Female',
    age: 45,
    ageUnit: 'Years',
  },
  suspectDrug: {
    name: 'Cosentyx',
    genericName: 'secukinumab',
    dose: '150mg',
    route: 'SC',
  },
  adverseEvents: [
    {
      id: 'ae-001',
      verbatim: 'infections',
      seriousness: {
        death: false,
        lifeThreatening: false,
        hospitalization: false,
        disability: false,
        congenitalAnomaly: false,
        medicallyImportant: false,
      },
      isSerious: false,
    },
  ],
  concomitantMeds: [],
  medicalHistory: [],
  completeness: 34,
  status: 'Pending Follow-Up',
  priority: 'High',
  daysToDeadline: 13,
  minimumCriteria: {
    identifiableReporter: true,
    identifiablePatient: true,
    suspectDrug: true,
    adverseEvent: true,
  },
};

// What a complete case looks like after follow-up
export const DEMO_CASE_COMPLETE: PVCase = {
  id: 'case-001',
  caseNumber: 'NOVARTIS-2025-00142',
  receiptDate: '2025-01-06',
  reporter: {
    name: 'Dr. Sarah Chen',
    qualification: 'Physician',
    institution: 'Metro Dermatology Clinic',
    email: 'schen@metroderm.com',
    phone: '+1-555-0142',
    country: 'USA',
  },
  patient: {
    initials: 'J.M.',
    gender: 'Female',
    age: 45,
    ageUnit: 'Years',
    weight: 68,
    weightUnit: 'kg',
  },
  suspectDrug: {
    name: 'Cosentyx',
    genericName: 'secukinumab',
    dose: '150mg',
    frequency: 'Monthly',
    route: 'SC',
    indication: 'Plaque psoriasis',
    startDate: '2024-07-15',
    actionTaken: 'Dose Not Changed',
  },
  adverseEvents: [
    {
      id: 'ae-001',
      verbatim: 'upper respiratory infections',
      meddraCoding: {
        verbatim: 'upper respiratory infections',
        llt: 'Upper respiratory tract infection',
        pt: 'Upper respiratory tract infection',
        hlt: 'Upper respiratory tract infections',
        hlgt: 'Upper respiratory tract infections',
        soc: 'Infections and infestations',
        confidence: 94,
      },
      onsetDate: '2024-10-01',
      duration: '14 days',
      outcome: 'Recovered',
      seriousness: {
        death: false,
        lifeThreatening: false,
        hospitalization: false,
        disability: false,
        congenitalAnomaly: false,
        medicallyImportant: false,
      },
      isSerious: false,
    },
    {
      id: 'ae-002',
      verbatim: 'recurrent upper respiratory infection',
      meddraCoding: {
        verbatim: 'recurrent upper respiratory infection',
        llt: 'Upper respiratory tract infection',
        pt: 'Upper respiratory tract infection',
        hlt: 'Upper respiratory tract infections',
        hlgt: 'Upper respiratory tract infections',
        soc: 'Infections and infestations',
        confidence: 92,
      },
      onsetDate: '2024-12-15',
      duration: '10 days',
      outcome: 'Recovering',
      seriousness: {
        death: false,
        lifeThreatening: false,
        hospitalization: false,
        disability: false,
        congenitalAnomaly: false,
        medicallyImportant: false,
      },
      isSerious: false,
    },
  ],
  concomitantMeds: [
    { name: 'Metformin', dose: '500mg BID', indication: 'Type 2 diabetes' },
    { name: 'Lisinopril', dose: '10mg daily', indication: 'Hypertension' },
  ],
  medicalHistory: [
    { condition: 'Type 2 diabetes mellitus', ongoing: true },
    { condition: 'Hypertension', ongoing: true },
    { condition: 'Plaque psoriasis', ongoing: true },
  ],
  reporterCausality: 'Possibly Related',
  narrativeSummary: 'A 45-year-old female patient with plaque psoriasis experienced two episodes of upper respiratory tract infection while on Cosentyx 150mg SC monthly. The first episode occurred in October 2024, approximately 3 months after starting therapy, lasting 14 days with full recovery. A second episode occurred in December 2024, lasting 10 days and recovering at time of report. The patient continues on Cosentyx without dose modification. The reporter considers the events possibly related to Cosentyx therapy. No serious criteria were met.',
  completeness: 92,
  status: 'Complete',
  priority: 'High',
  daysToDeadline: 13,
  minimumCriteria: {
    identifiableReporter: true,
    identifiablePatient: true,
    suspectDrug: true,
    adverseEvent: true,
  },
};

// Simulated extraction results that appear during the call
export const DEMO_EXTRACTIONS: ExtractionResult[] = [
  { timestamp: '00:15', field: 'Patient Confirmed', value: 'J.M. verified', confidence: 100, source: 'voice' },
  { timestamp: '00:32', field: 'Event Description', value: 'upper respiratory infections', confidence: 96, source: 'voice' },
  { timestamp: '00:48', field: 'Event Count', value: '2 episodes', confidence: 94, source: 'voice' },
  { timestamp: '01:05', field: 'First Event Onset', value: 'October 2024', confidence: 92, source: 'voice' },
  { timestamp: '01:22', field: 'First Event Duration', value: '14 days', confidence: 95, source: 'voice' },
  { timestamp: '01:38', field: 'First Event Outcome', value: 'Recovered', confidence: 98, source: 'voice' },
  { timestamp: '01:55', field: 'Second Event Onset', value: 'December 2024', confidence: 91, source: 'voice' },
  { timestamp: '02:12', field: 'Second Event Duration', value: '10 days', confidence: 93, source: 'voice' },
  { timestamp: '02:28', field: 'Hospitalization', value: 'No', confidence: 100, source: 'voice' },
  { timestamp: '02:45', field: 'Life-threatening', value: 'No', confidence: 100, source: 'voice' },
  { timestamp: '03:02', field: 'Drug Dose', value: '150mg monthly', confidence: 97, source: 'voice' },
  { timestamp: '03:18', field: 'Drug Start Date', value: 'July 2024', confidence: 89, source: 'voice' },
  { timestamp: '03:35', field: 'Action Taken', value: 'Dose not changed', confidence: 96, source: 'voice' },
  { timestamp: '03:52', field: 'Concomitant Med 1', value: 'Metformin 500mg BID', confidence: 94, source: 'voice' },
  { timestamp: '04:08', field: 'Concomitant Med 2', value: 'Lisinopril 10mg', confidence: 93, source: 'voice' },
  { timestamp: '04:25', field: 'Medical History 1', value: 'Type 2 diabetes', confidence: 97, source: 'voice' },
  { timestamp: '04:42', field: 'Medical History 2', value: 'Hypertension', confidence: 96, source: 'voice' },
  { timestamp: '04:58', field: 'Patient Weight', value: '68 kg', confidence: 95, source: 'voice' },
];

// MedDRA coding demonstration
export const MEDDRA_DEMO = {
  verbatim: 'upper respiratory infections',
  coding: {
    llt: 'Upper respiratory tract infection',
    pt: 'Upper respiratory tract infection',
    hlt: 'Upper respiratory tract infections',
    hlgt: 'Upper respiratory tract infections',
    soc: 'Infections and infestations',
    confidence: 94,
  },
};

// Metrics for the demo
export const DEMO_METRICS = {
  before: {
    followUpSuccessRate: 32.7,
    avgTimePerCall: 40,
    caseCompleteness: 34,
    costPerFollowUp: 25,
    manualMeddraCoding: true,
  },
  after: {
    followUpSuccessRate: 70,
    avgTimePerCall: 5,
    caseCompleteness: 92,
    costPerFollowUp: 2,
    autoMeddraCoding: true,
    codingAccuracy: 95,
  },
};
