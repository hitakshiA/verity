'use client';

import { PVCase } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  XCircle,
  FileText,
  User,
  Pill,
  AlertTriangle,
  Download,
  Clock,
} from 'lucide-react';

interface ICSRPreviewProps {
  caseData: PVCase;
  showComplete?: boolean;
}

export function ICSRPreview({ caseData, showComplete = false }: ICSRPreviewProps) {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Not specified';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const allCriteriaMet =
    caseData.minimumCriteria.identifiableReporter &&
    caseData.minimumCriteria.identifiablePatient &&
    caseData.minimumCriteria.suspectDrug &&
    caseData.minimumCriteria.adverseEvent;

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-500" />
            ICSR Preview
          </CardTitle>
          <Badge
            variant={allCriteriaMet ? 'default' : 'destructive'}
            className={allCriteriaMet ? 'bg-green-100 text-green-800' : ''}
          >
            {allCriteriaMet ? 'E2B(R3) Valid' : 'Incomplete'}
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Case: {caseData.caseNumber}</span>
          <span>|</span>
          <span>Received: {formatDate(caseData.receiptDate)}</span>
        </div>
      </CardHeader>

      <CardContent>
        <ScrollArea className="h-[480px] pr-4">
          <div className="space-y-4">
            {/* Minimum Criteria Validation */}
            <div className="p-3 rounded-lg bg-muted/50">
              <h4 className="text-sm font-semibold mb-2">ICH E2B(R3) Minimum Criteria</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  {caseData.minimumCriteria.identifiableReporter ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span>Identifiable Reporter</span>
                </div>
                <div className="flex items-center gap-2">
                  {caseData.minimumCriteria.identifiablePatient ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span>Identifiable Patient</span>
                </div>
                <div className="flex items-center gap-2">
                  {caseData.minimumCriteria.suspectDrug ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span>Suspect Drug</span>
                </div>
                <div className="flex items-center gap-2">
                  {caseData.minimumCriteria.adverseEvent ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span>Adverse Event</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Reporter Section */}
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <User className="h-4 w-4" />
                Reporter Information
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <div className="text-muted-foreground">Name:</div>
                <div>{caseData.reporter.name || '—'}</div>
                <div className="text-muted-foreground">Qualification:</div>
                <div>{caseData.reporter.qualification || '—'}</div>
                <div className="text-muted-foreground">Institution:</div>
                <div>{caseData.reporter.institution || '—'}</div>
                <div className="text-muted-foreground">Country:</div>
                <div>{caseData.reporter.country || '—'}</div>
                {showComplete && caseData.reporter.email && (
                  <>
                    <div className="text-muted-foreground">Email:</div>
                    <div>{caseData.reporter.email}</div>
                  </>
                )}
              </div>
            </div>

            <Separator />

            {/* Patient Section */}
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <User className="h-4 w-4" />
                Patient Information
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <div className="text-muted-foreground">Initials:</div>
                <div>{caseData.patient.initials || '—'}</div>
                <div className="text-muted-foreground">Age:</div>
                <div>
                  {caseData.patient.age
                    ? `${caseData.patient.age} ${caseData.patient.ageUnit || 'Years'}`
                    : '—'}
                </div>
                <div className="text-muted-foreground">Gender:</div>
                <div>{caseData.patient.gender || '—'}</div>
                {showComplete && caseData.patient.weight && (
                  <>
                    <div className="text-muted-foreground">Weight:</div>
                    <div>
                      {caseData.patient.weight} {caseData.patient.weightUnit || 'kg'}
                    </div>
                  </>
                )}
              </div>
            </div>

            <Separator />

            {/* Drug Section */}
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <Pill className="h-4 w-4" />
                Suspect Drug
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <div className="text-muted-foreground">Drug Name:</div>
                <div className="font-medium">{caseData.suspectDrug.name}</div>
                <div className="text-muted-foreground">Generic Name:</div>
                <div>{caseData.suspectDrug.genericName || '—'}</div>
                <div className="text-muted-foreground">Dose:</div>
                <div>{caseData.suspectDrug.dose || '—'}</div>
                {showComplete && (
                  <>
                    <div className="text-muted-foreground">Frequency:</div>
                    <div>{caseData.suspectDrug.frequency || '—'}</div>
                    <div className="text-muted-foreground">Route:</div>
                    <div>{caseData.suspectDrug.route || '—'}</div>
                    <div className="text-muted-foreground">Indication:</div>
                    <div>{caseData.suspectDrug.indication || '—'}</div>
                    <div className="text-muted-foreground">Start Date:</div>
                    <div>{formatDate(caseData.suspectDrug.startDate)}</div>
                    <div className="text-muted-foreground">Action Taken:</div>
                    <div>{caseData.suspectDrug.actionTaken || '—'}</div>
                  </>
                )}
              </div>
            </div>

            <Separator />

            {/* Adverse Events Section */}
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4" />
                Adverse Event(s)
              </h4>
              {caseData.adverseEvents.map((ae, index) => (
                <div key={ae.id} className="mb-3 p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">Event {index + 1}</span>
                    <Badge variant={ae.isSerious ? 'destructive' : 'secondary'}>
                      {ae.isSerious ? 'Serious' : 'Non-Serious'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <div className="text-muted-foreground">Verbatim:</div>
                    <div>&quot;{ae.verbatim}&quot;</div>
                    {ae.meddraCoding && (
                      <>
                        <div className="text-muted-foreground">MedDRA PT:</div>
                        <div className="text-blue-700 font-medium">{ae.meddraCoding.pt}</div>
                        <div className="text-muted-foreground">SOC:</div>
                        <div>{ae.meddraCoding.soc}</div>
                      </>
                    )}
                    {showComplete && (
                      <>
                        <div className="text-muted-foreground">Onset:</div>
                        <div>{ae.onsetDate || '—'}</div>
                        <div className="text-muted-foreground">Duration:</div>
                        <div>{ae.duration || '—'}</div>
                        <div className="text-muted-foreground">Outcome:</div>
                        <div>{ae.outcome || '—'}</div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Concomitant Meds - Only in complete view */}
            {showComplete && caseData.concomitantMeds.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="text-sm font-semibold mb-2">Concomitant Medications</h4>
                  <div className="space-y-1 text-sm">
                    {caseData.concomitantMeds.map((med, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                        <span>{med.name}</span>
                        {med.dose && <span className="text-muted-foreground">({med.dose})</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Medical History - Only in complete view */}
            {showComplete && caseData.medicalHistory.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="text-sm font-semibold mb-2">Medical History</h4>
                  <div className="space-y-1 text-sm">
                    {caseData.medicalHistory.map((history, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                        <span>{history.condition}</span>
                        {history.ongoing && (
                          <Badge variant="outline" className="text-xs">
                            Ongoing
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Narrative - Only in complete view */}
            {showComplete && caseData.narrativeSummary && (
              <>
                <Separator />
                <div>
                  <h4 className="text-sm font-semibold mb-2">Case Narrative</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {caseData.narrativeSummary}
                  </p>
                </div>
              </>
            )}

            {/* Causality - Only in complete view */}
            {showComplete && caseData.reporterCausality && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
                <Clock className="h-4 w-4 text-amber-600" />
                <span className="text-sm">
                  <span className="font-medium">Reporter Causality Assessment:</span>{' '}
                  {caseData.reporterCausality}
                </span>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Export Button */}
        <div className="mt-4 pt-4 border-t">
          <Button className="w-full" disabled={!allCriteriaMet}>
            <Download className="h-4 w-4 mr-2" />
            Export E2B(R3) XML
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
