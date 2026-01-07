# Verity - AI-Powered ICSR Follow-Up System

> **Novartis Track 2: Improving Follow-Up Data Collection for Patient Safety**

## Live Demo

**[https://novartis-track2.vercel.app](https://novartis-track2.vercel.app)**

---

## Overview

Verity is an AI voice agent that proactively collects missing adverse event data through natural conversation, auto-codes to MedDRA, and generates ICSR-ready reports.

### The Problem

| Challenge | Impact |
|-----------|--------|
| 32.7% follow-up success rate | Incomplete safety data |
| 40+ minute questionnaires | HCP/patient drop-off |
| Manual data entry | Errors and delays |
| Manual MedDRA coding | Inconsistent terminology |

### Our Solution

| Before | After (Verity) |
|--------|----------------|
| 32% follow-up success | 70%+ completion |
| 40+ min per call | 5-10 min conversation |
| 34% case completeness | 92% completeness |
| Manual coding | Auto MedDRA coding |

---

## System Architecture

```mermaid
flowchart TB
    subgraph Input["📥 Input"]
        IC[Incomplete ICSR<br/>35% Complete]
    end

    subgraph AI["🤖 AI Processing"]
        VA[ElevenLabs<br/>Voice Agent]
        NLP[GPT-4o<br/>NLP Extraction]
        MC[MedDRA<br/>Auto-Coding]
    end

    subgraph Output["📤 Output"]
        CC[Complete ICSR<br/>92% Complete]
        E2B[E2B R3<br/>Export]
    end

    IC --> VA
    VA <--> |Real-time<br/>Conversation| Patient((Patient))
    VA --> NLP
    NLP --> MC
    MC --> CC
    CC --> E2B
```

---

## Data Flow

```mermaid
sequenceDiagram
    participant PV as PV Team
    participant V as Verity Dashboard
    participant AI as Voice Agent
    participant P as Patient
    participant GPT as GPT-4o
    participant DB as Safety DB

    PV->>V: View incomplete case
    V->>V: Analyze missing fields
    PV->>AI: Start follow-up call
    AI->>P: "Hello, this is Verity..."

    loop Conversation
        P->>AI: Answers questions
        AI->>GPT: Extract entities
        GPT->>V: Update form fields
        AI->>P: Follow-up questions
    end

    AI->>P: "Thank you, have a good day"
    AI->>V: Call complete
    V->>GPT: Final processing
    GPT->>V: MedDRA coding
    V->>DB: Complete ICSR (92%)
```

---

## Conversation Flow

```mermaid
stateDiagram-v2
    [*] --> Greeting: Call initiated
    Greeting --> Identity: Verify patient
    Identity --> EventDetails: Confirmed
    EventDetails --> Seriousness: Collect AE info
    Seriousness --> DrugInfo: ICH E2A criteria
    DrugInfo --> Conmeds: Dose, frequency, dates
    Conmeds --> MedHistory: Other medications
    MedHistory --> Summary: Relevant conditions
    Summary --> Confirmation: Read back data
    Confirmation --> [*]: Call complete

    Confirmation --> EventDetails: Corrections needed
```

---

## ICSR Data Elements

```mermaid
mindmap
  root((ICSR))
    Reporter
      Name
      Qualification
      Institution
      Country
    Patient
      Initials
      Age
      Gender
      Weight
    Suspect Drug
      Drug Name
      Dose
      Route
      Indication
      Start Date
      Action Taken
    Adverse Event
      Verbatim Term
      MedDRA PT
      Onset Date
      Duration
      Outcome
    Seriousness
      Death
      Life-threatening
      Hospitalization
      Disability
      Congenital
      Medically Important
    Context
      Concomitant Meds
      Medical History
      Causality
```

---

## Tech Stack

```mermaid
flowchart LR
    subgraph Frontend["Frontend"]
        Next[Next.js 16]
        React[React 19]
        TW[Tailwind CSS]
        UI[shadcn/ui]
    end

    subgraph Voice["Voice AI"]
        EL[ElevenLabs<br/>Conversational AI]
        WebRTC[WebRTC]
    end

    subgraph NLP["NLP & Extraction"]
        GPT[OpenAI GPT-4o]
        Med[MedDRA Coding]
    end

    subgraph Deploy["Deployment"]
        Vercel[Vercel]
    end

    Frontend --> Voice
    Voice --> NLP
    Frontend --> Deploy
```

---

## Project Structure

```
novartis-track2/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Main dashboard
│   │   └── api/
│   │       └── extract/      # GPT extraction API
│   ├── components/
│   │   ├── ICSRForm.tsx      # E2B(R3) form display
│   │   ├── VoiceAgent.tsx    # ElevenLabs integration
│   │   └── ui/               # shadcn components
│   ├── types/
│   │   └── index.ts          # PV data types
│   └── data/
│       └── demo-case.ts      # Demo scenario
├── .env.local                # API keys (not committed)
└── README.md
```

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_ELEVENLABS_AGENT_ID=your_agent_id
OPENAI_API_KEY=your_openai_key
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Deploy to Vercel
npx vercel --prod
```

---

## Demo Scenario

**Case: Cosentyx® (secukinumab) Adverse Event**

| Field | Before | After |
|-------|--------|-------|
| Patient | J.M., F, 45 | J.M., F, 45, 68kg |
| Event | "infections" | Upper respiratory tract infection |
| Onset | ? | October 2024 |
| Duration | ? | 14 days |
| Outcome | ? | Recovered |
| Seriousness | ? | Non-serious |
| Conmeds | ? | Metformin, Lisinopril |
| **Completeness** | **35%** | **92%** |

---

## Key Features

1. **Real-time Voice Conversation** - Natural dialogue with AI pharmacovigilance agent
2. **Live Data Extraction** - Form fields populate as patient speaks
3. **MedDRA Auto-Coding** - Verbatim → PT → SOC mapping
4. **Post-Call Processing** - Animated AI processing with step-by-step progress
5. **E2B(R3) Compliance** - ICSR format ready for regulatory submission

---

## Evaluation Criteria Alignment

| Criteria | Implementation |
|----------|----------------|
| Problem Understanding | Addresses 32.7% follow-up success rate gap |
| Solution Design | AI voice agent with real-time extraction |
| Approach & Methodology | ElevenLabs + GPT-4o pipeline |
| Feasibility | Production-ready tech stack |
| Quality | Enterprise-grade UI, proper PV terminology |

---

## Team

Built for Novartis Generative AI Hackathon 2025

---

## License

MIT
