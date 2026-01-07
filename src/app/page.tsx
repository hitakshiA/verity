'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { ICSRForm } from '@/components/ICSRForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Shield,
  CheckCircle2,
  XCircle,
  Clock,
  Phone,
  Sparkles,
  Brain,
  RotateCw,
  Download,
  Loader2,
  Search,
  PartyPopper,
  ArrowRight,
  MessageSquare,
  PhoneOff,
  Mic,
} from 'lucide-react';
import { useConversation } from '@elevenlabs/react';

type DemoPhase = 'initial' | 'scanning' | 'planning' | 'calling' | 'confirming' | 'complete';

export default function Dashboard() {
  const [phase, setPhase] = useState<DemoPhase>('initial');
  const [scanProgress, setScanProgress] = useState(0);
  const [filledFields, setFilledFields] = useState<Set<string>>(new Set([
    'case_id', 'receipt_date', 'report_type', 'case_type',
    'reporter_name', 'reporter_qual', 'reporter_country',
    'patient_init', 'patient_age', 'patient_age_unit', 'patient_gender',
    'drug_name', 'drug_generic', 'drug_dose', 'drug_dose_unit', 'drug_route',
    'event_verbatim'
  ]));
  const [transcript, setTranscript] = useState<Array<{ role: 'ai' | 'patient'; text: string }>>([]);
  const [aiThoughts, setAiThoughts] = useState<string[]>([]);
  const [completeness, setCompleteness] = useState(35);
  const [isConnecting, setIsConnecting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages appear
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  // Post-call processing animation
  const [processingStep, setProcessingStep] = useState(0);
  const processingSteps = [
    'Analyzing conversation transcript...',
    'Extracting patient information...',
    'Mapping to MedDRA terminology...',
    'Validating seriousness criteria...',
    'Generating case narrative...',
    'Finalizing ICSR report...',
  ];

  useEffect(() => {
    if (phase !== 'confirming') return;

    setProcessingStep(0);

    // Animate through processing steps
    let step = 0;
    const stepInterval = setInterval(() => {
      if (step < 6) {
        setProcessingStep(step);
        step++;
      }
    }, 800);

    // Fill remaining fields with animation
    const remainingFields = [
      'reporter_inst', 'reporter_city', 'reporter_email', 'patient_weight',
      'drug_freq', 'drug_indication', 'drug_action', 'event_pt', 'event_soc',
      'event_onset', 'event_outcome', 'serious_death', 'serious_life',
      'serious_hosp', 'serious_disab', 'serious_cong', 'serious_other',
      'conmed_1', 'conmed_1_dose', 'conmed_1_indication',
      'conmed_2', 'conmed_2_dose', 'conmed_2_indication',
      'medhist_1', 'medhist_1_ongoing', 'medhist_2', 'medhist_2_ongoing',
      'causality_reporter', 'narrative'
    ];

    const fillTimeout = setTimeout(() => {
      remainingFields.forEach((key, idx) => {
        setTimeout(() => {
          setFilledFields(prev => new Set([...prev, key]));
          setCompleteness(prev => Math.min(prev + 2, 92));
        }, idx * 80);
      });
    }, 1000);

    // Transition to complete
    const completeTimeout = setTimeout(() => {
      setCompleteness(92);
      setPhase('complete');
    }, 6 * 800 + 1500);

    return () => {
      clearInterval(stepInterval);
      clearTimeout(fillTimeout);
      clearTimeout(completeTimeout);
    };
  }, [phase]);

  // ElevenLabs Conversation Hook
  const conversation = useConversation({
    onConnect: () => {
      setIsConnecting(false);
      setPhase('calling');
    },
    onDisconnect: () => {
      // Always trigger post-call processing when disconnected during a call
      setPhase('confirming');
    },
    onMessage: (message) => {
      const newEntry = {
        role: message.source === 'ai' ? 'ai' as const : 'patient' as const,
        text: message.message,
      };
      setTranscript(prev => [...prev, newEntry]);

      // Extract data from ALL messages (AI confirms, patient provides)
      extractDataFromMessage(message.message);

      // Auto-end call when AI says goodbye
      if (message.source === 'ai') {
        const lowerText = message.message.toLowerCase();
        if (
          (lowerText.includes('have a good day') ||
           lowerText.includes('goodbye') ||
           lowerText.includes('take care') ||
           lowerText.includes('thank you for your time') ||
           lowerText.includes('appreciate you taking the time')) &&
          !lowerText.includes('?')
        ) {
          // Delay slightly then end call
          setTimeout(() => {
            conversation.endSession();
          }, 2000);
        }
      }
    },
    onError: (error) => {
      console.error('ElevenLabs error:', error);
      setIsConnecting(false);
    },
  });

  // Extract structured data from conversation messages
  const extractDataFromMessage = useCallback(async (text: string) => {
    const lowerText = text.toLowerCase();

    // Event timing
    if (lowerText.includes('october') || lowerText.includes('oct') || lowerText.includes('weeks ago') || lowerText.includes('month ago') || lowerText.includes('two weeks')) {
      setFilledFields(prev => new Set([...prev, 'event_onset']));
      setCompleteness(prev => Math.min(prev + 3, 92));
    }

    // Duration
    if (lowerText.includes('week') || lowerText.includes('day') || lowerText.includes('month') || lowerText.includes('lasted')) {
      setFilledFields(prev => new Set([...prev, 'event_duration', 'event_duration_unit']));
      setCompleteness(prev => Math.min(prev + 3, 92));
    }

    // Outcome - resolved
    if (lowerText.includes('resolved') || lowerText.includes('recovered') || lowerText.includes('better') || lowerText.includes('fine') || lowerText.includes('has resolved')) {
      setFilledFields(prev => new Set([...prev, 'event_outcome']));
      setCompleteness(prev => Math.min(prev + 3, 92));
    }

    // Hospitalization - YES
    if ((lowerText.includes('hospital') || lowerText.includes('hospitalization')) &&
        (lowerText.includes('required') || lowerText.includes('yes') || lowerText.includes('did require'))) {
      setFilledFields(prev => new Set([...prev, 'serious_hosp']));
      setCompleteness(prev => Math.min(prev + 4, 92));
    }

    // Life-threatening - NO
    if (lowerText.includes('not life-threatening') || lowerText.includes('not life threatening') ||
        (lowerText.includes('life-threatening') && lowerText.includes('no'))) {
      setFilledFields(prev => new Set([...prev, 'serious_life', 'serious_death']));
      setCompleteness(prev => Math.min(prev + 4, 92));
    }

    // Seriousness criteria negative
    if (lowerText.includes('no hospitalization') || (lowerText.includes('no') && lowerText.includes('hospital'))) {
      setFilledFields(prev => new Set([...prev, 'serious_hosp']));
      setCompleteness(prev => Math.min(prev + 2, 92));
    }

    // Disability
    if (lowerText.includes('disability') || lowerText.includes('no significant') || lowerText.includes('no lasting')) {
      setFilledFields(prev => new Set([...prev, 'serious_disab']));
      setCompleteness(prev => Math.min(prev + 2, 92));
    }

    // Concomitant meds
    if (lowerText.includes('metformin')) {
      setFilledFields(prev => new Set([...prev, 'conmed_1', 'conmed_1_dose']));
      setCompleteness(prev => Math.min(prev + 3, 92));
    }
    if (lowerText.includes('diabetes') || lowerText.includes('type 2')) {
      setFilledFields(prev => new Set([...prev, 'conmed_1_indication', 'medhist_1', 'medhist_1_ongoing']));
      setCompleteness(prev => Math.min(prev + 4, 92));
    }
    if (lowerText.includes('lisinopril')) {
      setFilledFields(prev => new Set([...prev, 'conmed_2', 'conmed_2_dose']));
      setCompleteness(prev => Math.min(prev + 3, 92));
    }
    if (lowerText.includes('blood pressure') || lowerText.includes('hypertension')) {
      setFilledFields(prev => new Set([...prev, 'conmed_2_indication', 'medhist_2', 'medhist_2_ongoing']));
      setCompleteness(prev => Math.min(prev + 4, 92));
    }

    // No other medications
    if (lowerText.includes('not taking any') || lowerText.includes("don't take any") || lowerText.includes('no other medication')) {
      setFilledFields(prev => new Set([...prev, 'conmed_1', 'conmed_2']));
      setCompleteness(prev => Math.min(prev + 2, 92));
    }

    // Drug frequency
    if (lowerText.includes('monthly') || lowerText.includes('once a month') || lowerText.includes('every month') ||
        lowerText.includes('every day') || lowerText.includes('daily') || lowerText.includes('dose every')) {
      setFilledFields(prev => new Set([...prev, 'drug_freq']));
      setCompleteness(prev => Math.min(prev + 2, 92));
    }

    // Drug indication
    if (lowerText.includes('psoriasis') || lowerText.includes('arthritis') || lowerText.includes('skin')) {
      setFilledFields(prev => new Set([...prev, 'drug_indication']));
      setCompleteness(prev => Math.min(prev + 2, 92));
    }

    // Drug start date
    if (lowerText.includes('july') || lowerText.includes('started') || lowerText.includes('months ago') || lowerText.includes('began')) {
      setFilledFields(prev => new Set([...prev, 'drug_start']));
      setCompleteness(prev => Math.min(prev + 2, 92));
    }

    // Drug action
    if (lowerText.includes('no change') || lowerText.includes('same dose') || lowerText.includes('continuing') || lowerText.includes('stopped')) {
      setFilledFields(prev => new Set([...prev, 'drug_action']));
      setCompleteness(prev => Math.min(prev + 2, 92));
    }

    // Causality from AI summary
    if (lowerText.includes('confirm') || lowerText.includes('correct') || lowerText.includes('that\'s right')) {
      setFilledFields(prev => new Set([...prev, 'causality_reporter', 'narrative']));
      setCompleteness(prev => Math.min(prev + 3, 92));
    }
  }, []);

  // Completed values after follow-up
  const completedValues: Record<string, string> = {
    reporter_inst: 'Metro Dermatology Clinic',
    reporter_city: 'Boston',
    reporter_email: 'schen@metroderm.com',
    patient_weight: '68',
    drug_freq: 'Once monthly',
    drug_indication: 'Plaque psoriasis',
    drug_start: '15-Jul-2024',
    drug_action: 'Dose not changed',
    event_pt: 'Upper respiratory tract infection',
    event_soc: 'Infections and infestations',
    event_onset: '01-Oct-2024',
    event_duration: '14',
    event_duration_unit: 'Days',
    event_outcome: 'Recovered/Resolved',
    serious_death: 'No',
    serious_life: 'No',
    serious_hosp: 'No',
    serious_disab: 'No',
    serious_cong: 'No',
    serious_other: 'No',
    conmed_1: 'Metformin',
    conmed_1_dose: '500mg BID',
    conmed_1_indication: 'Type 2 diabetes',
    conmed_2: 'Lisinopril',
    conmed_2_dose: '10mg daily',
    conmed_2_indication: 'Hypertension',
    medhist_1: 'Type 2 diabetes mellitus',
    medhist_1_ongoing: 'Yes',
    medhist_2: 'Essential hypertension',
    medhist_2_ongoing: 'Yes',
    causality_reporter: 'Possibly related',
    narrative: 'A 45-year-old female patient with plaque psoriasis experienced two episodes of upper respiratory tract infection while on Cosentyx 150mg SC monthly. First episode October 2024, duration 14 days, recovered. Patient continues on treatment without dose modification.',
  };

  // Missing fields count
  const totalFields = 45;
  const initialFilled = 17;

  // Start scanning
  const startScanning = useCallback(() => {
    setPhase('scanning');
    setScanProgress(0);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setPhase('planning'), 300);
          return 100;
        }
        return prev + 5;
      });
    }, 60);
  }, []);

  // Planning phase thoughts
  useEffect(() => {
    if (phase !== 'planning') return;

    const thoughts = [
      'Analyzing ICSR completeness...',
      'Missing: 28 of 45 data elements',
      'Critical gaps: Seriousness criteria (6 fields)',
      'Missing: Event onset, duration, outcome',
      'Missing: Concomitant medications',
      'Missing: Medical history',
      'Regulatory: 15-day expedited timeline applies',
      'Generating optimized question sequence...',
      'Ready to initiate follow-up call',
    ];

    let i = 0;
    setAiThoughts([]);
    const interval = setInterval(() => {
      if (i < thoughts.length) {
        setAiThoughts(prev => [...prev, thoughts[i]]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [phase]);

  const [showAgentSetup, setShowAgentSetup] = useState(false);

  // Start real voice call with ElevenLabs
  const startCall = useCallback(async () => {
    const agentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;

    if (!agentId) {
      setShowAgentSetup(true);
      return;
    }

    setIsConnecting(true);
    setTranscript([]);

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      await conversation.startSession({
        agentId,
        connectionType: 'webrtc' as const,
      });
    } catch (error) {
      console.error('Failed to start voice call:', error);
      setIsConnecting(false);
    }
  }, [conversation]);

  // End the call
  const endCall = useCallback(async () => {
    await conversation.endSession();
  }, [conversation]);

  const isConnected = conversation.status === 'connected';

  // Reset
  const reset = useCallback(() => {
    setPhase('initial');
    setScanProgress(0);
    setFilledFields(new Set([
      'case_id', 'receipt_date', 'report_type', 'case_type',
      'reporter_name', 'reporter_qual', 'reporter_country',
      'patient_init', 'patient_age', 'patient_age_unit', 'patient_gender',
      'drug_name', 'drug_generic', 'drug_dose', 'drug_dose_unit', 'drug_route',
      'event_verbatim'
    ]));
    setTranscript([]);
    setAiThoughts([]);
    setCompleteness(35);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-[1900px] mx-auto px-4 py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Verity</h1>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">ICSR Follow-Up System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {phase !== 'initial' && (
                <Button variant="outline" size="sm" onClick={reset}>
                  <RotateCw className="h-3.5 w-3.5 mr-1.5" />
                  Reset
                </Button>
              )}
              <div className="text-right">
                <p className="text-xs font-medium text-gray-900">Case: NOVARTIS-2025-00142</p>
                <p className="text-[10px] text-gray-500">Cosentyx (secukinumab) - AE Report</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Agent Setup Modal */}
      {showAgentSetup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 text-center text-white">
              <Phone className="h-10 w-10 mx-auto mb-2" />
              <h2 className="text-xl font-bold">Voice Agent Setup Required</h2>
              <p className="text-amber-100 text-sm">Configure ElevenLabs to enable live voice calls</p>
            </div>
            <CardContent className="p-5 space-y-4">
              <div className="space-y-3 text-sm">
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">1</div>
                  <div>
                    <p className="font-medium">Go to ElevenLabs Conversational AI</p>
                    <a href="https://elevenlabs.io/app/conversational-ai" target="_blank" rel="noopener" className="text-indigo-600 hover:underline text-xs">elevenlabs.io/app/conversational-ai →</a>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">2</div>
                  <p>Create a new agent with a pharmacovigilance follow-up prompt</p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">3</div>
                  <div>
                    <p>Copy the Agent ID and add to <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">.env.local</code></p>
                    <code className="text-xs text-gray-500 block mt-1">NEXT_PUBLIC_ELEVENLABS_AGENT_ID=your_id</code>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">4</div>
                  <p>Restart the dev server and refresh</p>
                </div>
              </div>
              <Button className="w-full" onClick={() => setShowAgentSetup(false)}>
                Close
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Success Modal */}
      {phase === 'complete' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-emerald-500 to-green-500 p-6 text-center text-white">
              <PartyPopper className="h-10 w-10 mx-auto mb-2" />
              <h2 className="text-xl font-bold">Follow-Up Complete</h2>
              <p className="text-emerald-100 text-sm">All required data collected successfully</p>
            </div>
            <CardContent className="p-5 space-y-5">
              {/* Before/After */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-lg bg-red-50 border border-red-200">
                  <p className="text-[10px] uppercase tracking-wide text-red-600 font-medium">Before</p>
                  <p className="text-2xl font-bold text-red-700">35%</p>
                  <p className="text-xs text-red-500">17 of 45 fields</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-green-50 border border-green-200">
                  <p className="text-[10px] uppercase tracking-wide text-green-600 font-medium">After</p>
                  <p className="text-2xl font-bold text-green-700">92%</p>
                  <p className="text-xs text-green-500">41 of 45 fields</p>
                </div>
              </div>

              {/* Progress visualization */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">Case Completeness</span>
                  <span className="font-semibold text-green-600">+57% improvement</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-green-500 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2.5 rounded bg-gray-50 border">
                  <p className="text-[10px] uppercase text-gray-500">MedDRA PT</p>
                  <p className="font-medium text-gray-900 text-xs">Upper respiratory tract infection</p>
                </div>
                <div className="p-2.5 rounded bg-gray-50 border">
                  <p className="text-[10px] uppercase text-gray-500">Seriousness</p>
                  <p className="font-medium text-green-700 text-xs">Non-serious</p>
                </div>
                <div className="p-2.5 rounded bg-gray-50 border">
                  <p className="text-[10px] uppercase text-gray-500">Outcome</p>
                  <p className="font-medium text-gray-900 text-xs">Recovered/Resolved</p>
                </div>
                <div className="p-2.5 rounded bg-gray-50 border">
                  <p className="text-[10px] uppercase text-gray-500">Causality</p>
                  <p className="font-medium text-gray-900 text-xs">Possibly related</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600">
                  <Download className="h-4 w-4 mr-2" />
                  Export E2B(R3)
                </Button>
                <Button variant="outline" onClick={reset}>
                  New Case
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <main className="max-w-[1900px] mx-auto p-4">
        <div className="grid grid-cols-12 gap-4">
          {/* Left: ICSR Form */}
          <div className="col-span-5">
            <ICSRForm
              filledFields={filledFields}
              completedValues={completedValues}
              completeness={completeness}
              isScanning={phase === 'scanning'}
            />
          </div>

          {/* Right: AI Interface - Sticky */}
          <div className="col-span-7">
            <div className="sticky top-[60px] h-[calc(100vh-90px)]">
            {/* Initial */}
            {phase === 'initial' && (
              <Card className="h-full flex flex-col">
                <CardContent className="flex-1 p-6 flex flex-col">
                  <div className="flex-1 space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center shrink-0">
                        <Brain className="h-6 w-6 text-indigo-600" />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-lg font-semibold text-gray-900">Incomplete Case Data</h2>
                        <p className="text-sm text-gray-500 mt-1">
                          This ICSR is missing critical information required for regulatory submission.
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg bg-orange-50 border border-orange-200">
                      <div className="flex items-center gap-2 text-orange-700 mb-2">
                        <Clock className="h-4 w-4" />
                        <span className="text-sm font-semibold">13 days to 15-day regulatory deadline</span>
                      </div>
                      <p className="text-xs text-orange-600">Expedited reporting required for serious unexpected events</p>
                    </div>

                    <div className="p-4 rounded-lg bg-gray-50 border">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">Missing Critical Data</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {['Seriousness Criteria (6)', 'Event Timeline', 'Concomitant Meds', 'Medical History', 'Drug Details', 'Causality Assessment'].map((item) => (
                          <div key={item} className="flex items-center gap-2 text-xs text-gray-600">
                            <XCircle className="h-3.5 w-3.5 text-red-400" />
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 w-full mt-6"
                    onClick={startScanning}
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Analyze & Plan Follow-Up
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Scanning */}
            {phase === 'scanning' && (
              <Card className="h-full flex flex-col">
                <CardContent className="flex-1 p-6 flex flex-col">
                  <div className="flex-1 space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="relative h-12 w-12 shrink-0">
                        <div className="absolute inset-0 rounded-full border-2 border-indigo-100" />
                        <div className="absolute inset-0 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Search className="h-5 w-5 text-indigo-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h2 className="text-lg font-semibold text-gray-900">Scanning ICSR Data</h2>
                        <p className="text-sm text-gray-500 mt-1">Identifying missing fields and regulatory requirements...</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Analysis Progress</span>
                        <span className="font-medium text-indigo-600">{scanProgress}%</span>
                      </div>
                      <Progress value={scanProgress} className="h-2" />
                    </div>

                    <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-100">
                      <p className="text-sm text-indigo-700">
                        {scanProgress < 30 && "Reading case information..."}
                        {scanProgress >= 30 && scanProgress < 60 && "Analyzing completeness against E2B(R3) requirements..."}
                        {scanProgress >= 60 && scanProgress < 90 && "Identifying critical data gaps..."}
                        {scanProgress >= 90 && "Preparing follow-up question strategy..."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Planning */}
            {phase === 'planning' && (
              <Card className="h-full flex flex-col">
                <CardHeader className="border-b pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Brain className="h-4 w-4 text-indigo-600" />
                    AI Analysis & Planning
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 p-4 flex flex-col">
                  <div className="flex-1 space-y-4">
                    {/* AI Thoughts */}
                    <div className="space-y-2">
                      {aiThoughts.map((thought, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 text-sm animate-in slide-in-from-left-2 duration-200"
                        >
                          <Sparkles className="h-4 w-4 text-indigo-500 mt-0.5 shrink-0" />
                          <span className={thought.includes('Missing') || thought.includes('Critical') ? 'text-orange-700' : 'text-gray-700'}>
                            {thought}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Missing summary */}
                    {aiThoughts.length >= 5 && (
                      <div className="p-3 rounded-lg bg-orange-50 border border-orange-200">
                        <h4 className="text-xs font-semibold text-orange-800 mb-2">Data Gaps Identified</h4>
                        <div className="grid grid-cols-2 gap-1.5">
                          {['Seriousness Criteria', 'Event Timeline', 'Concomitant Meds', 'Medical History', 'Drug Action', 'Reporter Causality'].map((gap) => (
                            <div key={gap} className="flex items-center gap-1.5 text-xs text-orange-700">
                              <XCircle className="h-3 w-3" />
                              {gap}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {aiThoughts.length >= 8 && (
                    <Button
                      size="lg"
                      className="w-full mt-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                      onClick={startCall}
                      disabled={isConnecting}
                    >
                      {isConnecting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <Phone className="h-4 w-4 mr-2" />
                          Start Follow-Up Call
                        </>
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Confirming - Post-call processing */}
            {phase === 'confirming' && (
              <Card className="h-full flex flex-col">
                <CardHeader className="border-b pb-3 shrink-0">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-indigo-600" />
                      Processing Call Data
                    </CardTitle>
                    <Badge className="bg-indigo-100 text-indigo-700">
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                      AI Processing
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 p-6 flex flex-col justify-center">
                  <div className="space-y-6">
                    {/* Processing animation */}
                    <div className="flex justify-center">
                      <div className="relative">
                        <div className="h-20 w-20 rounded-full border-4 border-indigo-100" />
                        <div className="absolute inset-0 h-20 w-20 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Brain className="h-8 w-8 text-indigo-600" />
                        </div>
                      </div>
                    </div>

                    {/* Current step */}
                    <div className="text-center">
                      <p className="text-lg font-medium text-gray-900 mb-2">
                        {processingSteps[processingStep]}
                      </p>
                      <p className="text-sm text-gray-500">
                        Step {processingStep + 1} of {processingSteps.length}
                      </p>
                    </div>

                    {/* Progress bar */}
                    <div className="max-w-xs mx-auto w-full">
                      <Progress value={((processingStep + 1) / processingSteps.length) * 100} className="h-2" />
                    </div>

                    {/* Completed steps */}
                    <div className="space-y-2 max-w-sm mx-auto">
                      {processingSteps.slice(0, processingStep).map((step, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>{step.replace('...', '')}</span>
                        </div>
                      ))}
                      {processingStep < processingSteps.length && (
                        <div className="flex items-center gap-2 text-sm text-indigo-600">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{processingSteps[processingStep]}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Calling */}
            {phase === 'calling' && (
              <Card className="h-full flex flex-col">
                <CardHeader className="border-b pb-3 shrink-0">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <Phone className="h-4 w-4 text-green-600" />
                      Live Follow-Up Call
                    </CardTitle>
                    <div className="flex items-center gap-3">
                      {isConnected && (
                        <>
                          <div className="flex items-center gap-2">
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                            </span>
                            <span className="text-xs text-green-600 font-medium">Connected</span>
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={endCall}
                          >
                            <PhoneOff className="h-4 w-4 mr-1" />
                            End Call
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>

                {/* Voice indicator */}
                {isConnected && (
                  <div className="px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 border-b flex items-center justify-center gap-3">
                    <div className="flex items-center gap-2">
                      <Mic className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-700 font-medium">Speak now - the AI is listening</span>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className="w-1 bg-green-500 rounded-full animate-pulse"
                          style={{
                            height: `${12 + Math.random() * 12}px`,
                            animationDelay: `${i * 0.1}s`
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <CardContent className="flex-1 p-0 min-h-0">
                  <div ref={scrollRef} className="h-full overflow-y-auto">
                    <div className="p-4 space-y-3">
                      {transcript.length === 0 && isConnected && (
                        <div className="text-center text-gray-400 py-8">
                          <Mic className="h-8 w-8 mx-auto mb-2 opacity-40" />
                          <p className="text-sm">Waiting for conversation to start...</p>
                          <p className="text-xs mt-1">The AI will speak first</p>
                        </div>
                      )}
                      {transcript.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'ai' ? 'justify-start' : 'justify-end'}`}>
                          <div className={`max-w-[80%] rounded-xl px-3.5 py-2.5 ${
                            msg.role === 'ai'
                              ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                              : 'bg-gray-100 text-gray-900 border'
                          }`}>
                            <p className="text-[10px] font-medium opacity-70 mb-0.5">
                              {msg.role === 'ai' ? 'Verity AI' : 'You'}
                            </p>
                            <p className="text-sm leading-relaxed">{msg.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
