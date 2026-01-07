'use client';

import { PVCase } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle2, Clock, User, Pill, FileWarning } from 'lucide-react';

interface CaseCardProps {
  caseData: PVCase;
  isSelected?: boolean;
  onClick?: () => void;
}

export function CaseCard({ caseData, isSelected, onClick }: CaseCardProps) {
  const priorityColors = {
    High: 'bg-red-100 text-red-800 border-red-200',
    Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    Low: 'bg-green-100 text-green-800 border-green-200',
  };

  const statusColors = {
    'Pending Follow-Up': 'bg-orange-100 text-orange-800',
    'Follow-Up In Progress': 'bg-blue-100 text-blue-800',
    'Complete': 'bg-green-100 text-green-800',
    'Closed': 'bg-gray-100 text-gray-800',
  };

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        isSelected ? 'ring-2 ring-blue-500 shadow-lg' : ''
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <FileWarning className="h-5 w-5 text-orange-500" />
            <CardTitle className="text-base font-semibold">{caseData.caseNumber}</CardTitle>
          </div>
          <Badge className={priorityColors[caseData.priority]} variant="outline">
            {caseData.priority}
          </Badge>
        </div>
        <div className="flex gap-2 mt-1">
          <Badge className={statusColors[caseData.status]} variant="secondary">
            {caseData.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Drug & Event */}
        <div className="flex items-center gap-2 text-sm">
          <Pill className="h-4 w-4 text-blue-500" />
          <span className="font-medium">{caseData.suspectDrug.name}</span>
          <span className="text-muted-foreground">({caseData.suspectDrug.genericName})</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <AlertCircle className="h-4 w-4 text-orange-500" />
          <span>AE: {caseData.adverseEvents[0]?.verbatim || 'Not specified'}</span>
        </div>

        {/* Patient & Reporter */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <User className="h-4 w-4" />
            <span>{caseData.patient.initials}, {caseData.patient.gender}, {caseData.patient.age}y</span>
          </div>
        </div>

        {/* Completeness */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Case Completeness</span>
            <span className={`font-medium ${caseData.completeness < 50 ? 'text-red-600' : caseData.completeness < 80 ? 'text-yellow-600' : 'text-green-600'}`}>
              {caseData.completeness}%
            </span>
          </div>
          <Progress value={caseData.completeness} className="h-2" />
        </div>

        {/* ICSR Minimum Criteria */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1">
            {caseData.minimumCriteria.identifiableReporter ?
              <CheckCircle2 className="h-3 w-3 text-green-500" /> :
              <AlertCircle className="h-3 w-3 text-red-500" />}
            <span>Reporter</span>
          </div>
          <div className="flex items-center gap-1">
            {caseData.minimumCriteria.identifiablePatient ?
              <CheckCircle2 className="h-3 w-3 text-green-500" /> :
              <AlertCircle className="h-3 w-3 text-red-500" />}
            <span>Patient</span>
          </div>
          <div className="flex items-center gap-1">
            {caseData.minimumCriteria.suspectDrug ?
              <CheckCircle2 className="h-3 w-3 text-green-500" /> :
              <AlertCircle className="h-3 w-3 text-red-500" />}
            <span>Drug</span>
          </div>
          <div className="flex items-center gap-1">
            {caseData.minimumCriteria.adverseEvent ?
              <CheckCircle2 className="h-3 w-3 text-green-500" /> :
              <AlertCircle className="h-3 w-3 text-red-500" />}
            <span>Event</span>
          </div>
        </div>

        {/* Deadline Warning */}
        {caseData.daysToDeadline !== undefined && caseData.daysToDeadline <= 15 && (
          <div className={`flex items-center gap-2 text-sm ${caseData.daysToDeadline <= 7 ? 'text-red-600' : 'text-orange-600'}`}>
            <Clock className="h-4 w-4" />
            <span>{caseData.daysToDeadline} days to regulatory deadline</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
