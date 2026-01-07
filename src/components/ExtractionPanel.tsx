'use client';

import { ExtractionResult, MedDRACoding } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, Loader2, Sparkles, ArrowRight } from 'lucide-react';

interface ExtractionPanelProps {
  extractions: ExtractionResult[];
  meddraCoding?: MedDRACoding;
  isExtracting: boolean;
}

export function ExtractionPanel({ extractions, meddraCoding, isExtracting }: ExtractionPanelProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            Live Extraction
          </CardTitle>
          {isExtracting && (
            <Badge variant="secondary" className="bg-indigo-50 text-indigo-700">
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              Processing
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4 min-h-0">
        {/* Extracted Fields */}
        <ScrollArea className="flex-1">
          <div className="space-y-2 pr-2">
            {extractions.length === 0 ? (
              <div className="text-center text-gray-400 py-12">
                <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">Data extraction will appear here</p>
                <p className="text-xs mt-1">AI extracts structured data from the conversation</p>
              </div>
            ) : (
              extractions.map((extraction, index) => (
                <div
                  key={index}
                  className="flex items-start gap-2 p-2 rounded bg-gray-50 border border-gray-100"
                >
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-700">{extraction.field}</span>
                      <span className="text-xs text-gray-400">{extraction.timestamp}</span>
                    </div>
                    <p className="text-sm text-gray-900 truncate">{extraction.value}</p>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-xs h-5">
                    {extraction.confidence}%
                  </Badge>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* MedDRA Auto-Coding */}
        {meddraCoding && (
          <div className="shrink-0 space-y-2">
            <Separator />
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">MedDRA Auto-Coding</p>
              <div className="p-3 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500 text-xs w-16">Verbatim:</span>
                    <span className="font-medium text-gray-800">&quot;{meddraCoding.verbatim}&quot;</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-3 w-3 text-blue-500" />
                    <span className="text-gray-500 text-xs w-12">PT:</span>
                    <span className="font-semibold text-blue-700">{meddraCoding.pt}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-3 w-3 text-blue-500" />
                    <span className="text-gray-500 text-xs w-12">SOC:</span>
                    <span className="text-gray-700">{meddraCoding.soc}</span>
                  </div>
                  <div className="flex justify-end mt-1">
                    <Badge className="bg-green-100 text-green-700 text-xs">
                      {meddraCoding.confidence}% confidence
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
