'use client';

import { useState, useCallback } from 'react';
import { useConversation } from '@elevenlabs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Mic, MicOff, Phone, PhoneOff, Volume2, Loader2 } from 'lucide-react';
import { TranscriptEntry } from '@/types';

interface VoiceAgentProps {
  agentId?: string;
  onTranscriptUpdate?: (transcript: TranscriptEntry[]) => void;
  onCallStart?: () => void;
  onCallEnd?: () => void;
  caseContext?: {
    patientInitials: string;
    drugName: string;
    reporterName: string;
    event: string;
  };
}

export function VoiceAgent({
  agentId,
  onTranscriptUpdate,
  onCallStart,
  onCallEnd,
  caseContext,
}: VoiceAgentProps) {
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDemoRunning, setIsDemoRunning] = useState(false);

  const conversation = useConversation({
    onConnect: () => {
      setIsConnecting(false);
      onCallStart?.();
    },
    onDisconnect: () => {
      onCallEnd?.();
    },
    onMessage: (message) => {
      const newEntry: TranscriptEntry = {
        role: message.source === 'ai' ? 'agent' : 'user',
        text: message.message,
        timestamp: new Date().toISOString(),
      };
      setTranscript((prev) => {
        const updated = [...prev, newEntry];
        onTranscriptUpdate?.(updated);
        return updated;
      });
    },
    onError: (error) => {
      console.error('ElevenLabs error:', error);
      setIsConnecting(false);
    },
  });

  const startConversation = useCallback(async () => {
    if (!agentId) {
      simulateDemoConversation();
      return;
    }

    setIsConnecting(true);
    setTranscript([]);

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      await conversation.startSession({
        agentId,
        connectionType: 'webrtc' as const,
        dynamicVariables: caseContext
          ? {
              patient_initials: caseContext.patientInitials,
              drug_name: caseContext.drugName,
              reporter_name: caseContext.reporterName,
              event_description: caseContext.event,
            }
          : undefined,
      });
    } catch (error) {
      console.error('Failed to start conversation:', error);
      setIsConnecting(false);
      simulateDemoConversation();
    }
  }, [agentId, conversation, caseContext]);

  const endConversation = useCallback(async () => {
    if (isDemoRunning) {
      setIsDemoRunning(false);
      onCallEnd?.();
      return;
    }
    await conversation.endSession();
  }, [conversation, isDemoRunning, onCallEnd]);

  const simulateDemoConversation = useCallback(() => {
    setIsDemoRunning(true);
    onCallStart?.();
    setTranscript([]);

    const demoMessages = [
      { role: 'agent' as const, text: "Hello, this is SafeVoice calling on behalf of Novartis Patient Safety. I'm following up on a report submitted by Dr. Chen regarding a patient's experience with Cosentyx. Am I speaking with the patient J.M.?", delay: 500 },
      { role: 'user' as const, text: "Yes, this is she.", delay: 4000 },
      { role: 'agent' as const, text: "Thank you for taking my call. I'd like to ask a few questions about the infections you mentioned. Can you tell me more about what you experienced?", delay: 6000 },
      { role: 'user' as const, text: "I've had two upper respiratory infections in the past three months since starting Cosentyx. The first one was in October, lasted about two weeks.", delay: 10000 },
      { role: 'agent' as const, text: "I understand. Did the first infection require any hospitalization?", delay: 14000 },
      { role: 'user' as const, text: "No, I just stayed home and rested. My doctor gave me antibiotics.", delay: 17000 },
      { role: 'agent' as const, text: "And you mentioned there was a second infection. When did that occur?", delay: 20000 },
      { role: 'user' as const, text: "That was in December, around the 15th. It's been about 10 days now and I'm still recovering.", delay: 24000 },
      { role: 'agent' as const, text: "Thank you. Were any of these events life-threatening or did they cause any permanent disability?", delay: 28000 },
      { role: 'user' as const, text: "No, nothing like that. Just regular cold symptoms, cough, runny nose.", delay: 31000 },
      { role: 'agent' as const, text: "What dose of Cosentyx are you taking and when did you start?", delay: 34000 },
      { role: 'user' as const, text: "I take 150 milligrams once a month. I started back in July last year for my psoriasis.", delay: 38000 },
      { role: 'agent' as const, text: "Has your doctor made any changes to your Cosentyx treatment due to these infections?", delay: 42000 },
      { role: 'user' as const, text: "No, we decided to keep the same dose. The psoriasis has been much better.", delay: 45000 },
      { role: 'agent' as const, text: "Are you taking any other medications I should note?", delay: 48000 },
      { role: 'user' as const, text: "Yes, I take Metformin for my diabetes, 500 milligrams twice a day, and Lisinopril 10 milligrams for blood pressure.", delay: 52000 },
      { role: 'agent' as const, text: "Thank you. Let me confirm: Two upper respiratory infections on Cosentyx 150mg monthly. First in October, 14 days, recovered. Second started December 15th, still recovering. No hospitalization. Also taking Metformin and Lisinopril. Is this correct?", delay: 58000 },
      { role: 'user' as const, text: "Yes, that's all correct.", delay: 64000 },
      { role: 'agent' as const, text: "Thank you for your time. This information helps ensure patient safety. Take care!", delay: 67000 },
    ];

    const timeouts: NodeJS.Timeout[] = [];

    demoMessages.forEach(({ role, text, delay }) => {
      const timeout = setTimeout(() => {
        const newEntry: TranscriptEntry = {
          role,
          text,
          timestamp: new Date().toISOString(),
        };
        setTranscript((prev) => {
          const updated = [...prev, newEntry];
          onTranscriptUpdate?.(updated);
          return updated;
        });
      }, delay);
      timeouts.push(timeout);
    });

    const endTimeout = setTimeout(() => {
      setIsDemoRunning(false);
      onCallEnd?.();
    }, 70000);
    timeouts.push(endTimeout);

    return () => timeouts.forEach(clearTimeout);
  }, [onCallStart, onCallEnd, onTranscriptUpdate]);

  const isConnected = conversation.status === 'connected' || isDemoRunning;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Phone className="h-4 w-4 text-blue-600" />
            AI Follow-Up Call
          </CardTitle>
          <Badge
            variant={isConnected ? 'default' : 'secondary'}
            className={isConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}
          >
            {isConnecting ? 'Connecting...' : isConnected ? 'In Call' : 'Ready'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4 min-h-0">
        {/* Call Controls */}
        <div className="flex justify-center gap-3 shrink-0">
          {!isConnected ? (
            <Button
              onClick={startConversation}
              disabled={isConnecting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isConnecting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Phone className="h-4 w-4 mr-2" />
              )}
              Start Follow-Up Call
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-sm text-green-700">Call in progress</span>
              </div>
              <Button
                onClick={endConversation}
                variant="destructive"
                size="sm"
              >
                <PhoneOff className="h-4 w-4 mr-1" />
                End
              </Button>
            </div>
          )}
        </div>

        {/* Transcript */}
        <div className="flex-1 min-h-0 flex flex-col">
          <p className="text-xs font-medium text-gray-500 mb-2 shrink-0">Live Transcript</p>
          <ScrollArea className="flex-1 border rounded-lg bg-white">
            <div className="p-3">
              {transcript.length === 0 ? (
                <div className="text-center text-gray-400 py-12">
                  <Mic className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Transcript will appear here</p>
                  <p className="text-xs mt-1">Click &quot;Start Follow-Up Call&quot; to begin</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transcript.map((entry, index) => (
                    <div
                      key={index}
                      className={`flex ${entry.role === 'agent' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                          entry.role === 'agent'
                            ? 'bg-blue-50 text-blue-900 border border-blue-100'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p className="font-medium text-xs mb-0.5 opacity-60">
                          {entry.role === 'agent' ? 'SafeVoice' : 'Patient'}
                        </p>
                        {entry.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
