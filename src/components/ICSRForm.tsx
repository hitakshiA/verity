'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface FormFieldData {
  id: string;
  value: string | null;
}

interface ICSRFormProps {
  filledFields: Set<string>;
  completedValues: Record<string, string>;
  completeness: number;
  isScanning?: boolean;
}

export function ICSRForm({ filledFields, completedValues, completeness, isScanning }: ICSRFormProps) {
  // Helper to render a form field
  const Field = ({
    id,
    label,
    defaultValue,
    required = false,
    type = 'text',
    options,
    span = 1,
  }: {
    id: string;
    label: string;
    defaultValue?: string;
    required?: boolean;
    type?: 'text' | 'select' | 'date' | 'textarea';
    options?: string[];
    span?: 1 | 2;
  }) => {
    const isFilled = filledFields.has(id);
    const value = isFilled ? (completedValues[id] || defaultValue) : defaultValue;
    const isEmpty = !value;
    const scanning = isScanning && isEmpty;

    return (
      <div className={`${span === 2 ? 'col-span-2' : ''}`}>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        <div className="relative">
          {type === 'textarea' ? (
            <div
              className={`w-full min-h-[60px] px-3 py-2 text-sm border rounded-md transition-all ${
                isFilled && value
                  ? 'bg-green-50 border-green-300 text-green-900'
                  : isEmpty
                  ? scanning
                    ? 'bg-orange-50 border-orange-300 animate-pulse'
                    : 'bg-gray-50 border-gray-200 text-gray-400 italic'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              {value || 'Not provided'}
            </div>
          ) : type === 'select' ? (
            <div
              className={`w-full h-9 px-3 py-2 text-sm border rounded-md flex items-center justify-between transition-all ${
                isFilled && value
                  ? 'bg-green-50 border-green-300 text-green-900'
                  : isEmpty
                  ? scanning
                    ? 'bg-orange-50 border-orange-300 animate-pulse'
                    : 'bg-gray-50 border-gray-200 text-gray-400 italic'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <span>{value || 'Select...'}</span>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          ) : (
            <div
              className={`w-full h-9 px-3 py-2 text-sm border rounded-md flex items-center transition-all ${
                isFilled && value
                  ? 'bg-green-50 border-green-300 text-green-900'
                  : isEmpty
                  ? scanning
                    ? 'bg-orange-50 border-orange-300 animate-pulse'
                    : 'bg-gray-50 border-gray-200 text-gray-400 italic'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              {type === 'date' && !value ? 'DD/MM/YYYY' : value || 'Not provided'}
            </div>
          )}
          {isFilled && value && (
            <CheckCircle2 className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
          )}
          {isEmpty && !scanning && required && (
            <AlertCircle className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-orange-400" />
          )}
        </div>
      </div>
    );
  };

  // Section component
  const Section = ({ title, children, badge }: { title: string; children: React.ReactNode; badge?: string }) => (
    <div className="border rounded-lg overflow-hidden">
      <div className="bg-gray-100 px-4 py-2 border-b flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        {badge && <Badge variant="outline" className="text-xs">{badge}</Badge>}
      </div>
      <div className="p-4 grid grid-cols-2 gap-x-4 gap-y-3">
        {children}
      </div>
    </div>
  );

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 border-b shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div>
            <CardTitle className="text-base font-semibold">Individual Case Safety Report</CardTitle>
            <p className="text-xs text-gray-500 mt-0.5">ICH E2B(R3) Format</p>
          </div>
          <Badge
            variant={completeness >= 80 ? 'default' : 'secondary'}
            className={completeness >= 80 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}
          >
            {completeness}% Complete
          </Badge>
        </div>
        <Progress value={completeness} className="h-1.5" />
      </CardHeader>

      <CardContent className="flex-1 p-0 min-h-0">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
            {/* Case Information */}
            <Section title="A. Case Information" badge="Administrative">
              <Field id="case_id" label="Case ID" defaultValue="NOVARTIS-2025-00142" />
              <Field id="receipt_date" label="Receipt Date" defaultValue="06-Jan-2025" type="date" />
              <Field id="report_type" label="Report Type" defaultValue="Spontaneous" type="select" />
              <Field id="case_type" label="Case Type" defaultValue="Initial" type="select" />
            </Section>

            {/* Reporter Information */}
            <Section title="B. Reporter Information" badge="Source">
              <Field id="reporter_name" label="Reporter Name" defaultValue="Dr. Sarah Chen" required />
              <Field id="reporter_qual" label="Qualification" defaultValue="Physician" type="select" required />
              <Field id="reporter_inst" label="Institution" required={false} />
              <Field id="reporter_dept" label="Department" />
              <Field id="reporter_street" label="Street Address" />
              <Field id="reporter_city" label="City" />
              <Field id="reporter_country" label="Country" defaultValue="United States" type="select" required />
              <Field id="reporter_phone" label="Phone" />
              <Field id="reporter_email" label="Email" />
            </Section>

            {/* Patient Information */}
            <Section title="C. Patient Information" badge="Demographics">
              <Field id="patient_init" label="Patient Initials" defaultValue="J.M." required />
              <Field id="patient_id" label="Patient ID" />
              <Field id="patient_age" label="Age at Onset" defaultValue="45" required />
              <Field id="patient_age_unit" label="Age Unit" defaultValue="Years" type="select" />
              <Field id="patient_gender" label="Sex" defaultValue="Female" type="select" required />
              <Field id="patient_weight" label="Weight (kg)" />
              <Field id="patient_height" label="Height (cm)" />
              <Field id="patient_ethnicity" label="Ethnicity" type="select" />
            </Section>

            {/* Suspect Drug */}
            <Section title="D. Suspect Drug Information" badge="Product">
              <Field id="drug_name" label="Drug Name (as reported)" defaultValue="Cosentyx" required />
              <Field id="drug_generic" label="Active Ingredient" defaultValue="secukinumab" />
              <Field id="drug_dose" label="Dose" defaultValue="150" required />
              <Field id="drug_dose_unit" label="Dose Unit" defaultValue="mg" type="select" />
              <Field id="drug_freq" label="Frequency" type="select" />
              <Field id="drug_route" label="Route of Administration" defaultValue="Subcutaneous" type="select" required />
              <Field id="drug_indication" label="Indication" type="select" />
              <Field id="drug_start" label="Start Date" type="date" />
              <Field id="drug_end" label="End Date" type="date" />
              <Field id="drug_batch" label="Batch/Lot Number" />
              <Field id="drug_action" label="Action Taken with Drug" type="select" />
              <Field id="drug_rechallenge" label="Rechallenge" type="select" />
            </Section>

            {/* Adverse Event */}
            <Section title="E. Adverse Event / Reaction" badge="Event">
              <Field id="event_verbatim" label="Event (as reported)" defaultValue="infections" required span={2} />
              <Field id="event_pt" label="MedDRA Preferred Term" />
              <Field id="event_soc" label="System Organ Class" />
              <Field id="event_onset" label="Event Onset Date" type="date" />
              <Field id="event_end" label="Event End Date" type="date" />
              <Field id="event_duration" label="Duration" />
              <Field id="event_duration_unit" label="Duration Unit" type="select" />
              <Field id="event_outcome" label="Outcome" type="select" />
            </Section>

            {/* Seriousness */}
            <Section title="F. Seriousness Criteria (ICH E2A)" badge="Required">
              <Field id="serious_death" label="Results in Death" type="select" required />
              <Field id="serious_life" label="Life-Threatening" type="select" required />
              <Field id="serious_hosp" label="Hospitalization Required/Prolonged" type="select" required />
              <Field id="serious_disab" label="Persistent/Significant Disability" type="select" required />
              <Field id="serious_cong" label="Congenital Anomaly" type="select" required />
              <Field id="serious_other" label="Other Medically Important" type="select" required />
            </Section>

            {/* Concomitant Medications */}
            <Section title="G. Concomitant Medications">
              <Field id="conmed_1" label="Medication 1" span={2} />
              <Field id="conmed_1_dose" label="Dose" />
              <Field id="conmed_1_indication" label="Indication" />
              <Field id="conmed_2" label="Medication 2" span={2} />
              <Field id="conmed_2_dose" label="Dose" />
              <Field id="conmed_2_indication" label="Indication" />
            </Section>

            {/* Medical History */}
            <Section title="H. Relevant Medical History">
              <Field id="medhist_1" label="Condition 1" />
              <Field id="medhist_1_ongoing" label="Ongoing" type="select" />
              <Field id="medhist_2" label="Condition 2" />
              <Field id="medhist_2_ongoing" label="Ongoing" type="select" />
              <Field id="allergies" label="Known Allergies" span={2} />
            </Section>

            {/* Causality */}
            <Section title="I. Causality Assessment">
              <Field id="causality_reporter" label="Reporter's Assessment" type="select" />
              <Field id="causality_company" label="Company Assessment" type="select" />
              <Field id="narrative" label="Case Narrative" type="textarea" span={2} />
            </Section>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
