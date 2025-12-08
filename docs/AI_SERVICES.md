# NatePay AI Services Architecture

## Overview

NatePay uses two AI services from Google (unified on Gemini) plus Perplexity for market research:

1. **Gemini 3 Pro** - Audio transcription + Content generation (unified model)
2. **Perplexity** - Real-time market research

Using Gemini 3 Pro for both transcription and generation simplifies the architecture and reduces costs by using a single provider.

---

## Service Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     AI SERVICES PIPELINE                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  INPUT: FreelancerSetup form data                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ • Voice note (audio blob) OR text description                        │    │
│  │ • Service category                                                   │    │
│  │ • Client stage                                                       │    │
│  │ • Timeline                                                           │    │
│  │ • Payment type (one-time/recurring)                                  │    │
│  └────────────────────────────┬────────────────────────────────────────┘    │
│                               │                                              │
│                               ▼                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     STEP 1: TRANSCRIPTION                            │    │
│  │                     (if voice note provided)                         │    │
│  │                                                                      │    │
│  │  ┌───────────────────┐                                               │    │
│  │  │   GEMINI 3 PRO    │  Audio Blob ──▶ Text Transcription            │    │
│  │  │   (Google)        │  + Speaker diarization                        │    │
│  │  │                   │  + Timestamps (optional)                      │    │
│  │  └───────────────────┘                                               │    │
│  └────────────────────────────┬────────────────────────────────────────┘    │
│                               │                                              │
│                               ▼                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                   STEP 2: PARALLEL PROCESSING                        │    │
│  │                                                                      │    │
│  │  ┌──────────────────────────┐    ┌──────────────────────────┐       │    │
│  │  │      PERPLEXITY          │    │      GEMINI 3 PRO        │       │    │
│  │  │   (Market Research)      │    │   (Content Generation)   │       │    │
│  │  │                          │    │                          │       │    │
│  │  │  • Competitor pricing    │    │  • Personalized message  │       │    │
│  │  │  • Market rates          │    │  • Line items            │       │    │
│  │  │  • Industry trends       │    │  • Pricing suggestion    │       │    │
│  │  │  • Regional factors      │    │  • Service agreement     │       │    │
│  │  └────────────┬─────────────┘    └────────────┬─────────────┘       │    │
│  │               │                               │                      │    │
│  └───────────────┴───────────────┬───────────────┴──────────────────────┘    │
│                                  │                                           │
│                                  ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     STEP 3: MERGE & OUTPUT                           │    │
│  │                                                                      │    │
│  │  Combine market intelligence with generated content                  │    │
│  │  ┌─────────────────────────────────────────────────────────────┐    │    │
│  │  │ {                                                            │    │    │
│  │  │   message: "AI-generated personalized message",              │    │    │
│  │  │   lineItems: [...],                                          │    │    │
│  │  │   suggestedPrice: 2500,                                      │    │    │
│  │  │   marketIntelligence: { competitorRange, position, ... },    │    │    │
│  │  │   serviceAgreement: { scope, deliverables, ... }             │    │    │
│  │  │ }                                                            │    │    │
│  │  └─────────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Gemini 3 Pro - Audio Transcription

### Purpose
Converts voice recordings to text using Gemini 3 Pro's native audio understanding capabilities. This is Google's latest multimodal model with enhanced audio processing.

### API Details

```
Endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-preview:generateContent
Model: gemini-3-pro-preview
```

### Key Capabilities

Based on [Google's audio documentation](https://ai.google.dev/gemini-api/docs/audio):
- **Supported formats**: WAV, MP3, AIFF, AAC, OGG Vorbis, FLAC
- **Max duration**: Up to 9.5 hours per prompt
- **Token rate**: ~32 tokens per second of audio
- **Speaker diarization**: Automatic speaker identification
- **Multilingual**: Seamless language switching without configuration

### Request Format

```typescript
// Using Files API for audio upload (recommended for files > 20MB)
interface GeminiAudioRequest {
  contents: Array<{
    parts: Array<{
      text?: string;
      inlineData?: {
        mimeType: string;
        data: string;  // Base64 encoded audio
      };
      fileData?: {
        mimeType: string;
        fileUri: string;  // For uploaded files
      };
    }>;
  }>;
  generationConfig?: {
    temperature?: number;
    maxOutputTokens?: number;
  };
}
```

### Implementation

```typescript
// src/services/geminiTranscription.ts

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL = 'gemini-3-pro-preview';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}`;

interface TranscriptionResult {
  text: string;
  confidence?: number;
  language?: string;
}

/**
 * Transcribe audio using Gemini 3 Pro
 * For files < 20MB, uses inline base64 encoding
 * For larger files, use the Files API
 */
export async function transcribeAudio(
  audioBlob: Blob
): Promise<TranscriptionResult> {
  // Convert blob to base64
  const base64Audio = await blobToBase64(audioBlob);
  const mimeType = audioBlob.type || 'audio/webm';

  const response = await fetch(
    `${GEMINI_API_URL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Transcribe this audio recording accurately. Return only the transcribed text, nothing else.'
              },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Audio,
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,  // Low temperature for accurate transcription
          maxOutputTokens: 4096,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Gemini API error: ${error.error?.message || response.status}`);
  }

  const data = await response.json();
  const text = data.candidates[0].content.parts[0].text;

  return {
    text: text.trim(),
  };
}

/**
 * Convert Blob to Base64 string
 */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      // Remove data URL prefix (e.g., "data:audio/webm;base64,")
      const base64Data = base64.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * For larger files (> 20MB), use the Files API
 */
export async function transcribeLargeAudio(
  audioBlob: Blob
): Promise<TranscriptionResult> {
  // Step 1: Upload file
  const uploadResponse = await fetch(
    `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'X-Goog-Upload-Protocol': 'raw',
        'X-Goog-Upload-Header-Content-Type': audioBlob.type,
      },
      body: audioBlob,
    }
  );

  const uploadData = await uploadResponse.json();
  const fileUri = uploadData.file.uri;

  // Step 2: Generate content with file reference
  const response = await fetch(
    `${GEMINI_API_URL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Transcribe this audio recording accurately. Return only the transcribed text.'
              },
              {
                fileData: {
                  mimeType: audioBlob.type,
                  fileUri: fileUri,
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192,
        },
      }),
    }
  );

  const data = await response.json();
  return {
    text: data.candidates[0].content.parts[0].text.trim(),
  };
}
```

### Advanced Transcription with Timestamps

```typescript
/**
 * Transcribe with timestamps and speaker diarization
 */
export async function transcribeWithTimestamps(
  audioBlob: Blob
): Promise<{
  text: string;
  segments: Array<{
    start: number;
    end: number;
    speaker?: string;
    text: string;
  }>;
}> {
  const base64Audio = await blobToBase64(audioBlob);

  const response = await fetch(
    `${GEMINI_API_URL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Transcribe this audio with timestamps and speaker identification.
Return JSON in this format:
{
  "fullText": "complete transcription",
  "segments": [
    { "start": 0.0, "end": 2.5, "speaker": "Speaker 1", "text": "segment text" }
  ]
}`
              },
              {
                inlineData: {
                  mimeType: audioBlob.type,
                  data: base64Audio,
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  const data = await response.json();
  const result = JSON.parse(data.candidates[0].content.parts[0].text);

  return {
    text: result.fullText,
    segments: result.segments,
  };
}
```

### Error Handling

```typescript
// Common errors and handling
const GEMINI_AUDIO_ERRORS: Record<string, string> = {
  'INVALID_ARGUMENT': 'Audio format not supported or file corrupted',
  'RESOURCE_EXHAUSTED': 'Audio file too large. Try a shorter recording.',
  'FAILED_PRECONDITION': 'Audio processing failed. Please try again.',
  'PERMISSION_DENIED': 'API key invalid or expired',
};

export async function safeTranscribe(audioBlob: Blob): Promise<string> {
  try {
    // Use appropriate method based on file size
    const result = audioBlob.size > 20 * 1024 * 1024
      ? await transcribeLargeAudio(audioBlob)
      : await transcribeAudio(audioBlob);

    return result.text;
  } catch (error: any) {
    console.error('Transcription failed:', error);

    const errorCode = error.message?.split(':')[0];
    const friendlyMessage = GEMINI_AUDIO_ERRORS[errorCode]
      || 'Voice transcription failed. Please type your description instead.';

    throw new Error(friendlyMessage);
  }
}
```

### Pricing

Based on [Gemini API pricing](https://ai.google.dev/gemini-api/docs/models):
- **Audio input**: ~$0.0001 per second of audio (~32 tokens/sec)
- **Typical 30-60 sec recording**: $0.003-0.006
- **Free tier**: 1,500 requests/day on `gemini-3-pro-preview`

---

## 2. Perplexity Research Service

### Purpose
Provides real-time market intelligence including competitor pricing, industry rates, and regional factors using live web search.

### API Details

```
Endpoint: https://api.perplexity.ai/chat/completions
Model: llama-3.1-sonar-large-128k-online
```

### Request Format

```typescript
interface PerplexityRequest {
  model: string;
  messages: Array<{
    role: 'system' | 'user';
    content: string;
  }>;
  temperature?: number;
  max_tokens?: number;
}
```

### System Prompt

```typescript
const MARKET_RESEARCH_PROMPT = `You are a market research assistant for freelance pricing.
Given a service description and context, provide:
1. Competitor price range (min/max) for similar services
2. Market position analysis (below market, competitive, premium)
3. Key pricing factors to consider
4. Regional considerations if applicable

Return ONLY valid JSON in this exact format:
{
  "competitorRange": { "min": number, "max": number },
  "marketPosition": "below" | "competitive" | "premium",
  "confidence": number (0-1),
  "factors": ["factor1", "factor2", ...],
  "regionalNotes": "string or null",
  "sources": ["source1", "source2", ...]
}`;
```

### User Prompt Template

```typescript
function buildResearchPrompt(context: QuoteContext): string {
  return `Research market rates for:

Service: ${context.serviceCategory}
Description: ${context.jobDescription}
Location: ${context.freelancerLocation || 'Not specified'}
Timeline: ${context.timeline}
Client Type: ${context.clientStage}

Provide current market pricing intelligence.`;
}
```

### Implementation

```typescript
// src/services/perplexity.ts

const PERPLEXITY_API_KEY = import.meta.env.VITE_PERPLEXITY_API_KEY;

interface MarketIntelligence {
  competitorRange: { min: number; max: number };
  marketPosition: 'below' | 'competitive' | 'premium';
  confidence: number;
  factors: string[];
  regionalNotes?: string;
  sources: string[];
  lastUpdated: Date;
}

interface QuoteContext {
  serviceCategory: string;
  jobDescription: string;
  timeline: string;
  clientStage: string;
  freelancerLocation?: string;
}

export async function getMarketIntelligence(
  context: QuoteContext
): Promise<MarketIntelligence> {
  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.1-sonar-large-128k-online',
      messages: [
        {
          role: 'system',
          content: MARKET_RESEARCH_PROMPT,
        },
        {
          role: 'user',
          content: buildResearchPrompt(context),
        },
      ],
      temperature: 0.2,  // Low temperature for factual responses
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    throw new Error(`Perplexity API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  // Parse JSON response
  const parsed = JSON.parse(content);

  return {
    ...parsed,
    lastUpdated: new Date(),
  };
}
```

### Response Example

```json
{
  "competitorRange": { "min": 2000, "max": 8000 },
  "marketPosition": "competitive",
  "confidence": 0.85,
  "factors": [
    "E-commerce redesign typically ranges $2k-10k depending on complexity",
    "2-week timeline is aggressive, may warrant rush pricing",
    "Checkout flow optimization adds 20-30% to base price"
  ],
  "regionalNotes": "US-based clients typically pay higher rates than global average",
  "sources": [
    "Upwork marketplace data 2024",
    "Clutch.co agency rates",
    "Toptal developer rates"
  ],
  "lastUpdated": "2024-01-15T10:30:00Z"
}
```

### Caching Strategy

```typescript
// Cache market intelligence for 24 hours
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry {
  data: MarketIntelligence;
  timestamp: number;
}

const marketCache = new Map<string, CacheEntry>();

function getCacheKey(context: QuoteContext): string {
  return `${context.serviceCategory}:${context.timeline}`;
}

async function getCachedMarketIntelligence(
  context: QuoteContext
): Promise<MarketIntelligence> {
  const key = getCacheKey(context);
  const cached = marketCache.get(key);

  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const data = await getMarketIntelligence(context);
  marketCache.set(key, { data, timestamp: Date.now() });

  return data;
}
```

### Pricing

- **Cost**: ~$0.001 per 1K input tokens, ~$0.001 per 1K output tokens
- **Typical usage**: ~$0.002-0.005 per quote

---

## 3. Gemini 3 Pro - Content Generation

### Purpose
Generates personalized quote content including message, line items, pricing, and service agreement.

### API Details

```
Endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-preview:generateContent
Model: gemini-3-pro-preview
```

### System Prompt

```typescript
const QUOTE_GENERATION_PROMPT = `You are a professional quote generator for freelancers.
Given the context and market intelligence, generate a complete quote proposal.

Your output must be valid JSON with this exact structure:
{
  "message": "Personalized message to client (2-3 paragraphs, warm but professional)",
  "lineItems": [
    {
      "description": "Item description",
      "quantity": 1,
      "unitPrice": 500,
      "total": 500
    }
  ],
  "suggestedPrice": 2500,
  "discount": {
    "applicable": true/false,
    "percentage": 10,
    "reason": "Returning client discount"
  },
  "serviceAgreement": {
    "scope": ["What's included"],
    "deliverables": ["Specific deliverables"],
    "timeline": "Estimated timeline",
    "revisions": 3,
    "exclusions": ["What's not included"]
  },
  "voiceNoteScript": "Script for AI voice message (30-45 seconds when read aloud)"
}

Guidelines:
- Make the message personal and reference specific details from the job description
- Price competitively based on market intelligence
- Offer discount for returning clients or referrals
- Keep voice script conversational and warm`;
```

### User Prompt Template

```typescript
function buildGenerationPrompt(
  context: QuoteContext,
  transcription: string,
  marketData: MarketIntelligence
): string {
  return `Generate a quote for:

SERVICE: ${context.serviceCategory}
CLIENT STAGE: ${context.clientStage}
TIMELINE: ${context.timeline}
PAYMENT TYPE: ${context.paymentType}

JOB DESCRIPTION:
${transcription || context.jobDescription}

SPECIAL REQUIREMENTS:
${context.specialRequirements || 'None specified'}

MARKET INTELLIGENCE:
- Competitor range: $${marketData.competitorRange.min} - $${marketData.competitorRange.max}
- Market position target: ${marketData.marketPosition}
- Key factors: ${marketData.factors.join(', ')}

Generate a professional, personalized quote.`;
}
```

### Implementation

```typescript
// src/services/geminiGeneration.ts

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL = 'gemini-3-pro-preview';

interface GeneratedQuote {
  message: string;
  lineItems: LineItem[];
  suggestedPrice: number;
  discount?: {
    applicable: boolean;
    percentage: number;
    reason: string;
  };
  serviceAgreement: ServiceAgreement;
  voiceNoteScript: string;
}

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface ServiceAgreement {
  scope: string[];
  deliverables: string[];
  timeline: string;
  revisions: number;
  exclusions: string[];
}

export async function generateQuote(
  context: QuoteContext,
  transcription: string,
  marketData: MarketIntelligence
): Promise<GeneratedQuote> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: QUOTE_GENERATION_PROMPT },
              { text: buildGenerationPrompt(context, transcription, marketData) },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.candidates[0].content.parts[0].text;

  return JSON.parse(content);
}
```

### Response Example

```json
{
  "message": "Hi there! Thanks so much for reaching out about your e-commerce redesign project.\n\nI love working on checkout flow optimization - it's where the rubber meets the road for conversions. Based on what you've described, I'm thinking a modern, streamlined experience that reduces friction at every step.\n\nI've put together a proposal that covers the full redesign including mobile responsiveness and the improved checkout you mentioned. Let me know if you have any questions!",

  "lineItems": [
    {
      "description": "UI/UX Design - Homepage & Category Pages",
      "quantity": 1,
      "unitPrice": 1200,
      "total": 1200
    },
    {
      "description": "Checkout Flow Redesign & Optimization",
      "quantity": 1,
      "unitPrice": 800,
      "total": 800
    },
    {
      "description": "Mobile Responsive Implementation",
      "quantity": 1,
      "unitPrice": 600,
      "total": 600
    },
    {
      "description": "Rush Delivery (2-week timeline)",
      "quantity": 1,
      "unitPrice": 400,
      "total": 400
    }
  ],

  "suggestedPrice": 3000,

  "discount": {
    "applicable": false,
    "percentage": 0,
    "reason": ""
  },

  "serviceAgreement": {
    "scope": [
      "Complete UI/UX redesign of e-commerce storefront",
      "Checkout flow optimization",
      "Mobile responsive design",
      "Design handoff with developer-ready assets"
    ],
    "deliverables": [
      "Figma design files for all pages",
      "Interactive prototype",
      "Design system components",
      "Developer handoff documentation"
    ],
    "timeline": "2 weeks from project kickoff",
    "revisions": 3,
    "exclusions": [
      "Development/coding implementation",
      "Backend functionality",
      "Payment gateway integration",
      "Content creation/copywriting"
    ]
  },

  "voiceNoteScript": "Hey! Thanks for reaching out about the e-commerce redesign. I've reviewed your requirements and I'm really excited about this project. The checkout optimization you mentioned is exactly the kind of work I love doing - it makes such a real difference for conversions. I've put together a proposal for three thousand dollars that covers everything you need, including the rush timeline. Take a look and let me know if you have any questions. Looking forward to working with you!"
}
```

### Pricing

Based on [Gemini 3 Pro pricing](https://ai.google.dev/gemini-api/docs/models):
- **Input**: ~$0.00125 per 1K tokens
- **Output**: ~$0.005 per 1K tokens
- **Typical usage**: ~$0.01-0.02 per quote generation

---

## 4. Gemini 3 Pro - Deliverables Document Generation

### Purpose
Generates detailed, professional deliverables documents that outline exactly what the client will receive. These documents are attached to quotes and serve as clear expectations for both parties.

### System Prompt

```typescript
const DELIVERABLES_GENERATION_PROMPT = `You are a professional deliverables document generator for freelancers.
Create a comprehensive, clear deliverables document that outlines exactly what the client will receive.

Your output must be valid JSON with this exact structure:
{
  "title": "Project Deliverables Document",
  "projectSummary": "Brief 2-3 sentence summary of the project",
  "deliverables": [
    {
      "id": "D1",
      "name": "Deliverable name",
      "description": "Detailed description of what this includes",
      "format": "File format or delivery method (e.g., Figma, PDF, ZIP)",
      "milestone": "Which project phase this belongs to",
      "acceptanceCriteria": ["Criteria 1", "Criteria 2"]
    }
  ],
  "milestones": [
    {
      "id": "M1",
      "name": "Phase name",
      "description": "What happens in this phase",
      "deliverableIds": ["D1", "D2"],
      "estimatedDuration": "X days/weeks"
    }
  ],
  "deliverySchedule": {
    "startDate": "Upon project kickoff",
    "checkpoints": ["Week 1: Initial concepts", "Week 2: Revisions"],
    "finalDelivery": "Estimated completion"
  },
  "qualityStandards": [
    "All designs will be production-ready",
    "Code will follow best practices"
  ],
  "revisionPolicy": {
    "includedRevisions": 3,
    "revisionScope": "What's covered in revisions",
    "additionalRevisionRate": "Rate for extra revisions"
  }
}

Guidelines:
- Be specific about file formats and delivery methods
- Include clear acceptance criteria for each deliverable
- Break complex projects into logical milestones
- Set realistic expectations without over-promising`;
```

### Implementation

```typescript
// src/services/geminiDeliverables.ts

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL = 'gemini-3-pro-preview';

interface Deliverable {
  id: string;
  name: string;
  description: string;
  format: string;
  milestone: string;
  acceptanceCriteria: string[];
}

interface Milestone {
  id: string;
  name: string;
  description: string;
  deliverableIds: string[];
  estimatedDuration: string;
}

interface DeliverablesDocument {
  title: string;
  projectSummary: string;
  deliverables: Deliverable[];
  milestones: Milestone[];
  deliverySchedule: {
    startDate: string;
    checkpoints: string[];
    finalDelivery: string;
  };
  qualityStandards: string[];
  revisionPolicy: {
    includedRevisions: number;
    revisionScope: string;
    additionalRevisionRate: string;
  };
}

export async function generateDeliverablesDocument(
  context: QuoteContext,
  lineItems: LineItem[]
): Promise<DeliverablesDocument> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: DELIVERABLES_GENERATION_PROMPT },
              {
                text: `Generate a deliverables document for:

SERVICE: ${context.serviceCategory}
TIMELINE: ${context.timeline}

PROJECT DESCRIPTION:
${context.jobDescription}

LINE ITEMS:
${lineItems.map(item => `- ${item.description}: $${item.total}`).join('\n')}

SPECIAL REQUIREMENTS:
${context.specialRequirements || 'None specified'}

Generate a professional deliverables document.`
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}
```

### Response Example

```json
{
  "title": "E-Commerce Redesign Deliverables",
  "projectSummary": "Complete redesign of the e-commerce storefront including homepage, category pages, and checkout flow optimization with mobile-first responsive design.",
  "deliverables": [
    {
      "id": "D1",
      "name": "Homepage Design",
      "description": "Complete redesign of the homepage including hero section, featured products grid, promotional banners, and navigation elements",
      "format": "Figma file with components",
      "milestone": "M1",
      "acceptanceCriteria": [
        "Responsive design for mobile, tablet, and desktop",
        "Follows brand guidelines",
        "Includes hover states and interactions",
        "Optimized for conversion"
      ]
    },
    {
      "id": "D2",
      "name": "Category Page Templates",
      "description": "Reusable category page template with product grid, filters, and pagination",
      "format": "Figma file with components",
      "milestone": "M1",
      "acceptanceCriteria": [
        "Filter and sort functionality designed",
        "Product card components",
        "Empty state designs"
      ]
    },
    {
      "id": "D3",
      "name": "Checkout Flow",
      "description": "Complete checkout experience from cart to confirmation, optimized for minimal friction",
      "format": "Figma file with prototype",
      "milestone": "M2",
      "acceptanceCriteria": [
        "Cart, shipping, payment, and confirmation pages",
        "Guest checkout option",
        "Error handling states",
        "Progress indicator"
      ]
    },
    {
      "id": "D4",
      "name": "Design System",
      "description": "Component library with all UI elements, typography, colors, and spacing tokens",
      "format": "Figma component library",
      "milestone": "M2",
      "acceptanceCriteria": [
        "Documented components",
        "Auto-layout enabled",
        "Developer handoff ready"
      ]
    }
  ],
  "milestones": [
    {
      "id": "M1",
      "name": "Discovery & Core Pages",
      "description": "Initial concepts, homepage, and category page designs",
      "deliverableIds": ["D1", "D2"],
      "estimatedDuration": "1 week"
    },
    {
      "id": "M2",
      "name": "Checkout & Finalization",
      "description": "Checkout flow design and complete design system",
      "deliverableIds": ["D3", "D4"],
      "estimatedDuration": "1 week"
    }
  ],
  "deliverySchedule": {
    "startDate": "Upon project kickoff and initial payment",
    "checkpoints": [
      "Day 3: Initial concepts review",
      "Day 7: Homepage and category pages complete",
      "Day 10: Checkout flow review",
      "Day 14: Final delivery"
    ],
    "finalDelivery": "2 weeks from project start"
  },
  "qualityStandards": [
    "All designs will be production-ready with proper layer naming",
    "Components will be built with auto-layout for responsive behavior",
    "Designs will include all states (default, hover, active, disabled, error)",
    "Color accessibility will meet WCAG AA standards"
  ],
  "revisionPolicy": {
    "includedRevisions": 3,
    "revisionScope": "Revisions cover layout changes, color adjustments, and component modifications within the agreed scope",
    "additionalRevisionRate": "$150 per revision round beyond included revisions"
  }
}
```

---

## 5. Gemini 3 Pro - Pricing Breakdown Generation

### Purpose
Generates detailed pricing breakdowns with itemized costs, showing clients exactly how the total price is calculated. Includes time estimates, complexity factors, and optional add-ons.

### System Prompt

```typescript
const BREAKDOWN_GENERATION_PROMPT = `You are a pricing expert for freelance services.
Generate a detailed, transparent pricing breakdown that shows clients exactly how costs are calculated.

Your output must be valid JSON with this exact structure:
{
  "summary": {
    "subtotal": number,
    "discount": { "amount": number, "reason": string } | null,
    "rushFee": { "amount": number, "reason": string } | null,
    "total": number,
    "currency": "USD"
  },
  "categories": [
    {
      "name": "Category name (e.g., Design, Development)",
      "items": [
        {
          "description": "Item description",
          "quantity": 1,
          "unit": "hours" | "pages" | "screens" | "fixed",
          "rate": number,
          "subtotal": number,
          "notes": "Optional notes explaining this item"
        }
      ],
      "categoryTotal": number
    }
  ],
  "timeEstimate": {
    "totalHours": number,
    "breakdown": [
      { "task": "Task name", "hours": number }
    ]
  },
  "optionalAddOns": [
    {
      "name": "Add-on name",
      "description": "What this adds",
      "price": number
    }
  ],
  "paymentSchedule": [
    {
      "milestone": "Milestone name",
      "percentage": 50,
      "amount": number,
      "dueDate": "When due"
    }
  ],
  "validUntil": "Quote expiration date",
  "notes": ["Important pricing notes"]
}

Guidelines:
- Break down complex items into understandable components
- Be transparent about hourly rates vs fixed pricing
- Include rush fees or discounts with clear reasoning
- Suggest optional add-ons that add value`;
```

### Implementation

```typescript
// src/services/geminiBreakdown.ts

interface PricingBreakdown {
  summary: {
    subtotal: number;
    discount: { amount: number; reason: string } | null;
    rushFee: { amount: number; reason: string } | null;
    total: number;
    currency: string;
  };
  categories: Array<{
    name: string;
    items: Array<{
      description: string;
      quantity: number;
      unit: string;
      rate: number;
      subtotal: number;
      notes?: string;
    }>;
    categoryTotal: number;
  }>;
  timeEstimate: {
    totalHours: number;
    breakdown: Array<{ task: string; hours: number }>;
  };
  optionalAddOns: Array<{
    name: string;
    description: string;
    price: number;
  }>;
  paymentSchedule: Array<{
    milestone: string;
    percentage: number;
    amount: number;
    dueDate: string;
  }>;
  validUntil: string;
  notes: string[];
}

export async function generatePricingBreakdown(
  context: QuoteContext,
  marketData: MarketIntelligence,
  suggestedTotal: number
): Promise<PricingBreakdown> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: BREAKDOWN_GENERATION_PROMPT },
              {
                text: `Generate a pricing breakdown for:

SERVICE: ${context.serviceCategory}
TIMELINE: ${context.timeline}
SUGGESTED TOTAL: $${suggestedTotal}

PROJECT DESCRIPTION:
${context.jobDescription}

MARKET INTELLIGENCE:
- Competitor range: $${marketData.competitorRange.min} - $${marketData.competitorRange.max}
- Target position: ${marketData.marketPosition}

CLIENT STAGE: ${context.clientStage}
${context.clientStage === 'returning' ? '(Apply returning client discount)' : ''}

Generate a detailed pricing breakdown.`
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}
```

### Response Example

```json
{
  "summary": {
    "subtotal": 3200,
    "discount": null,
    "rushFee": {
      "amount": 400,
      "reason": "2-week timeline (20% rush fee for expedited delivery)"
    },
    "total": 3600,
    "currency": "USD"
  },
  "categories": [
    {
      "name": "Design",
      "items": [
        {
          "description": "Homepage UI Design",
          "quantity": 1,
          "unit": "fixed",
          "rate": 800,
          "subtotal": 800,
          "notes": "Includes hero, navigation, and featured sections"
        },
        {
          "description": "Category Page Template",
          "quantity": 1,
          "unit": "fixed",
          "rate": 400,
          "subtotal": 400,
          "notes": "Reusable template with filtering"
        },
        {
          "description": "Product Detail Page",
          "quantity": 1,
          "unit": "fixed",
          "rate": 400,
          "subtotal": 400
        }
      ],
      "categoryTotal": 1600
    },
    {
      "name": "Checkout Flow",
      "items": [
        {
          "description": "Cart Page Design",
          "quantity": 1,
          "unit": "fixed",
          "rate": 300,
          "subtotal": 300
        },
        {
          "description": "Checkout Steps (3 screens)",
          "quantity": 3,
          "unit": "screens",
          "rate": 250,
          "subtotal": 750
        },
        {
          "description": "Order Confirmation",
          "quantity": 1,
          "unit": "fixed",
          "rate": 150,
          "subtotal": 150
        }
      ],
      "categoryTotal": 1200
    },
    {
      "name": "Design System",
      "items": [
        {
          "description": "Component Library",
          "quantity": 1,
          "unit": "fixed",
          "rate": 400,
          "subtotal": 400,
          "notes": "Buttons, forms, cards, navigation components"
        }
      ],
      "categoryTotal": 400
    }
  ],
  "timeEstimate": {
    "totalHours": 32,
    "breakdown": [
      { "task": "Discovery & Research", "hours": 4 },
      { "task": "Homepage Design", "hours": 8 },
      { "task": "Category & Product Pages", "hours": 6 },
      { "task": "Checkout Flow", "hours": 8 },
      { "task": "Component Library", "hours": 4 },
      { "task": "Revisions", "hours": 2 }
    ]
  },
  "optionalAddOns": [
    {
      "name": "Interactive Prototype",
      "description": "Clickable Figma prototype with all user flows",
      "price": 400
    },
    {
      "name": "Mobile App Design",
      "description": "Native mobile app version of the design",
      "price": 1200
    },
    {
      "name": "Developer Handoff Session",
      "description": "1-hour video call to walk through designs with dev team",
      "price": 150
    }
  ],
  "paymentSchedule": [
    {
      "milestone": "Project Kickoff",
      "percentage": 50,
      "amount": 1800,
      "dueDate": "Upon agreement signing"
    },
    {
      "milestone": "Final Delivery",
      "percentage": 50,
      "amount": 1800,
      "dueDate": "Upon project completion"
    }
  ],
  "validUntil": "30 days from quote date",
  "notes": [
    "Rush fee applied due to 2-week timeline (standard is 3-4 weeks)",
    "Price includes up to 3 rounds of revisions",
    "Additional revisions available at $150/round"
  ]
}
```

---

## 6. Gemini 3 Pro - Agreement Document Generation

### Purpose
Generates professional service agreements and contracts that protect both the freelancer and client. Includes scope, terms, payment terms, IP rights, and legal clauses.

### System Prompt

```typescript
const AGREEMENT_GENERATION_PROMPT = `You are a legal document generator for freelance service agreements.
Generate a professional, clear service agreement that protects both parties.

Your output must be valid JSON with this exact structure:
{
  "title": "Service Agreement",
  "parties": {
    "provider": {
      "role": "Service Provider",
      "placeholder": "{{FREELANCER_NAME}}"
    },
    "client": {
      "role": "Client",
      "placeholder": "{{CLIENT_NAME}}"
    }
  },
  "effectiveDate": "{{EFFECTIVE_DATE}}",
  "sections": [
    {
      "id": "1",
      "title": "Section Title",
      "content": "Section content with clear language",
      "subsections": [
        {
          "id": "1.1",
          "title": "Subsection title",
          "content": "Subsection content"
        }
      ]
    }
  ],
  "scopeOfWork": {
    "description": "Overview of the project",
    "inclusions": ["What's included"],
    "exclusions": ["What's not included"],
    "deliverables": ["List of deliverables"],
    "timeline": "Project timeline"
  },
  "paymentTerms": {
    "totalAmount": number,
    "currency": "USD",
    "schedule": [
      {
        "description": "Payment description",
        "amount": number,
        "dueDate": "When due"
      }
    ],
    "lateFee": "Late payment terms",
    "paymentMethods": ["Accepted payment methods"]
  },
  "intellectualProperty": {
    "ownership": "Who owns the final work",
    "transfer": "When ownership transfers",
    "licenses": "Any retained licenses"
  },
  "revisions": {
    "included": number,
    "additionalRate": number,
    "process": "How revisions work"
  },
  "termination": {
    "byClient": "Client termination terms",
    "byProvider": "Provider termination terms",
    "killFee": "Cancellation fee terms"
  },
  "confidentiality": "Confidentiality clause",
  "liability": "Limitation of liability",
  "disputeResolution": "How disputes are handled",
  "signatures": {
    "provider": { "name": "{{FREELANCER_NAME}}", "date": "{{DATE}}" },
    "client": { "name": "{{CLIENT_NAME}}", "date": "{{DATE}}" }
  }
}

Guidelines:
- Use clear, plain language (avoid excessive legalese)
- Be specific about deliverables and timeline
- Include fair terms for both parties
- Protect the freelancer's interests without being unreasonable
- Include standard clauses for IP, confidentiality, and termination`;
```

### Implementation

```typescript
// src/services/geminiAgreement.ts

interface AgreementSection {
  id: string;
  title: string;
  content: string;
  subsections?: Array<{
    id: string;
    title: string;
    content: string;
  }>;
}

interface ServiceAgreement {
  title: string;
  parties: {
    provider: { role: string; placeholder: string };
    client: { role: string; placeholder: string };
  };
  effectiveDate: string;
  sections: AgreementSection[];
  scopeOfWork: {
    description: string;
    inclusions: string[];
    exclusions: string[];
    deliverables: string[];
    timeline: string;
  };
  paymentTerms: {
    totalAmount: number;
    currency: string;
    schedule: Array<{
      description: string;
      amount: number;
      dueDate: string;
    }>;
    lateFee: string;
    paymentMethods: string[];
  };
  intellectualProperty: {
    ownership: string;
    transfer: string;
    licenses: string;
  };
  revisions: {
    included: number;
    additionalRate: number;
    process: string;
  };
  termination: {
    byClient: string;
    byProvider: string;
    killFee: string;
  };
  confidentiality: string;
  liability: string;
  disputeResolution: string;
  signatures: {
    provider: { name: string; date: string };
    client: { name: string; date: string };
  };
}

export async function generateServiceAgreement(
  context: QuoteContext,
  breakdown: PricingBreakdown,
  deliverables: DeliverablesDocument
): Promise<ServiceAgreement> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: AGREEMENT_GENERATION_PROMPT },
              {
                text: `Generate a service agreement for:

SERVICE TYPE: ${context.serviceCategory}
PROJECT TIMELINE: ${context.timeline}

PROJECT DESCRIPTION:
${context.jobDescription}

PRICING:
- Total: $${breakdown.summary.total}
- Payment Schedule: ${breakdown.paymentSchedule.map(p => `${p.milestone}: $${p.amount}`).join(', ')}

DELIVERABLES:
${deliverables.deliverables.map(d => `- ${d.name}: ${d.description}`).join('\n')}

REVISION POLICY:
- Included: ${deliverables.revisionPolicy.includedRevisions} rounds
- Additional: ${deliverables.revisionPolicy.additionalRevisionRate}

Generate a professional service agreement.`
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4, // Lower temperature for consistent legal language
          maxOutputTokens: 8192,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}
```

### Response Example

```json
{
  "title": "Freelance Design Services Agreement",
  "parties": {
    "provider": {
      "role": "Service Provider (Designer)",
      "placeholder": "{{FREELANCER_NAME}}"
    },
    "client": {
      "role": "Client",
      "placeholder": "{{CLIENT_NAME}}"
    }
  },
  "effectiveDate": "{{EFFECTIVE_DATE}}",
  "sections": [
    {
      "id": "1",
      "title": "Services",
      "content": "The Service Provider agrees to provide design services as described in the Scope of Work section below.",
      "subsections": [
        {
          "id": "1.1",
          "title": "Professional Standards",
          "content": "All work will be performed in a professional manner consistent with industry standards."
        }
      ]
    },
    {
      "id": "2",
      "title": "Term",
      "content": "This Agreement begins on the Effective Date and continues until project completion or termination as outlined in Section 8."
    }
  ],
  "scopeOfWork": {
    "description": "Complete redesign of e-commerce storefront including homepage, category pages, and checkout flow optimization with mobile-first responsive design.",
    "inclusions": [
      "Homepage UI/UX design",
      "Category page template design",
      "Checkout flow optimization (3 screens)",
      "Design system and component library",
      "Figma source files",
      "Developer handoff documentation"
    ],
    "exclusions": [
      "Frontend or backend development",
      "Content creation or copywriting",
      "Stock photography or illustrations",
      "Ongoing maintenance or updates",
      "Payment gateway integration"
    ],
    "deliverables": [
      "Homepage design (Figma)",
      "Category page template (Figma)",
      "Checkout flow designs (Figma)",
      "Component library (Figma)",
      "Design system documentation (PDF)"
    ],
    "timeline": "2 weeks from project kickoff"
  },
  "paymentTerms": {
    "totalAmount": 3600,
    "currency": "USD",
    "schedule": [
      {
        "description": "Project Kickoff (50%)",
        "amount": 1800,
        "dueDate": "Upon signing this agreement"
      },
      {
        "description": "Final Delivery (50%)",
        "amount": 1800,
        "dueDate": "Upon project completion and final approval"
      }
    ],
    "lateFee": "A late fee of 5% per month will be applied to payments more than 14 days overdue.",
    "paymentMethods": ["Bank transfer", "Credit card via Stripe", "PayPal"]
  },
  "intellectualProperty": {
    "ownership": "Upon receipt of final payment, all intellectual property rights in the deliverables transfer to the Client.",
    "transfer": "Ownership transfers only after full payment is received. Until then, the Service Provider retains all rights.",
    "licenses": "The Service Provider retains the right to display the work in their portfolio and promotional materials unless otherwise agreed in writing."
  },
  "revisions": {
    "included": 3,
    "additionalRate": 150,
    "process": "Revision requests must be submitted in writing within 5 business days of receiving deliverables. Each round includes feedback on all deliverables at that stage."
  },
  "termination": {
    "byClient": "Client may terminate this agreement with 7 days written notice. Client is responsible for payment for all work completed up to termination date.",
    "byProvider": "Service Provider may terminate with 14 days written notice if Client fails to provide required materials or feedback within 10 business days of request.",
    "killFee": "If Client terminates after project kickoff, a kill fee of 25% of the remaining project value applies, in addition to payment for completed work."
  },
  "confidentiality": "Both parties agree to keep confidential any proprietary information shared during the project. This includes business strategies, customer data, and technical specifications. This obligation survives termination of this agreement.",
  "liability": "The Service Provider's total liability under this agreement is limited to the total amount paid by the Client. Neither party is liable for indirect, incidental, or consequential damages.",
  "disputeResolution": "Any disputes arising from this agreement will first be addressed through good-faith negotiation. If unresolved within 30 days, disputes will be submitted to binding arbitration in the Service Provider's jurisdiction.",
  "signatures": {
    "provider": {
      "name": "{{FREELANCER_NAME}}",
      "date": "{{DATE}}"
    },
    "client": {
      "name": "{{CLIENT_NAME}}",
      "date": "{{DATE}}"
    }
  }
}
```

---

## 7. Unified Document Generation Pipeline

### Complete Flow for All Documents

```typescript
// src/services/documentGeneration.ts

import { generateDeliverablesDocument } from './geminiDeliverables';
import { generatePricingBreakdown } from './geminiBreakdown';
import { generateServiceAgreement } from './geminiAgreement';

interface CompleteQuoteDocuments {
  quote: GeneratedQuote;
  deliverables: DeliverablesDocument;
  breakdown: PricingBreakdown;
  agreement: ServiceAgreement;
}

export async function generateCompleteQuotePackage(
  input: QuoteGenerationInput,
  onProgress?: (step: string, percentage: number) => void
): Promise<CompleteQuoteDocuments> {

  // Step 1: Transcribe voice note (if provided)
  onProgress?.('Transcribing...', 10);
  let transcription = input.jobDescription;
  if (input.jobVoiceNote) {
    transcription = await safeTranscribe(input.jobVoiceNote);
  }

  // Step 2: Get market intelligence
  onProgress?.('Researching market rates...', 25);
  const marketData = await getMarketIntelligence({
    serviceCategory: input.serviceCategory,
    jobDescription: transcription,
    timeline: input.timeline,
    clientStage: input.clientStage,
  });

  // Step 3: Generate base quote
  onProgress?.('Generating quote...', 40);
  const quote = await generateQuote(
    { ...input, jobDescription: transcription },
    transcription,
    marketData
  );

  // Step 4: Generate all documents in parallel
  onProgress?.('Creating documents...', 60);
  const [deliverables, breakdown] = await Promise.all([
    generateDeliverablesDocument(
      { ...input, jobDescription: transcription },
      quote.lineItems
    ),
    generatePricingBreakdown(
      { ...input, jobDescription: transcription },
      marketData,
      quote.suggestedPrice
    ),
  ]);

  // Step 5: Generate agreement (depends on deliverables and breakdown)
  onProgress?.('Preparing agreement...', 85);
  const agreement = await generateServiceAgreement(
    { ...input, jobDescription: transcription },
    breakdown,
    deliverables
  );

  onProgress?.('Complete!', 100);

  return {
    quote,
    deliverables,
    breakdown,
    agreement,
  };
}
```

### React Hook for Document Generation

```typescript
// src/hooks/useDocumentGeneration.ts

import { useState, useCallback } from 'react';
import { generateCompleteQuotePackage, CompleteQuoteDocuments } from '@/services/documentGeneration';

interface UseDocumentGenerationReturn {
  generate: (input: QuoteGenerationInput) => Promise<CompleteQuoteDocuments>;
  isLoading: boolean;
  progress: { step: string; percentage: number };
  error: Error | null;
  documents: CompleteQuoteDocuments | null;
}

export function useDocumentGeneration(): UseDocumentGenerationReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState({ step: '', percentage: 0 });
  const [error, setError] = useState<Error | null>(null);
  const [documents, setDocuments] = useState<CompleteQuoteDocuments | null>(null);

  const generate = useCallback(async (input: QuoteGenerationInput) => {
    setIsLoading(true);
    setError(null);
    setProgress({ step: 'Starting...', percentage: 0 });

    try {
      const result = await generateCompleteQuotePackage(
        input,
        (step, percentage) => setProgress({ step, percentage })
      );
      setDocuments(result);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Generation failed');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { generate, isLoading, progress, error, documents };
}
```

---

## Complete Pipeline Implementation

```typescript
// src/services/quoteGeneration.ts

import { transcribeAudio, safeTranscribe } from './geminiTranscription';
import { getMarketIntelligence } from './perplexity';
import { generateQuote } from './geminiGeneration';

interface QuoteGenerationInput {
  serviceCategory: string;
  clientStage: string;
  jobDescription: string;
  jobVoiceNote: Blob | null;
  timeline: string;
  specialRequirements: string;
  paymentType: 'one-time' | 'recurring';
  billingFrequency?: string;
}

interface QuoteGenerationResult {
  message: string;
  lineItems: LineItem[];
  total: number;
  marketIntelligence: MarketIntelligence;
  serviceAgreement: ServiceAgreement;
  voiceNoteScript: string;
}

export async function generateFullQuote(
  input: QuoteGenerationInput,
  onProgress?: (step: string) => void
): Promise<QuoteGenerationResult> {

  // Step 1: Transcribe voice note if provided (using Gemini 3 Pro)
  onProgress?.('Transcribing voice note...');
  let transcription = input.jobDescription;

  if (input.jobVoiceNote) {
    transcription = await safeTranscribe(input.jobVoiceNote);
  }

  // Step 2: Run Perplexity and prepare context in parallel
  onProgress?.('Researching market rates...');

  const context: QuoteContext = {
    serviceCategory: input.serviceCategory,
    jobDescription: transcription,
    timeline: input.timeline,
    clientStage: input.clientStage,
    paymentType: input.paymentType,
    specialRequirements: input.specialRequirements,
  };

  // Parallel API calls
  const [marketData, _] = await Promise.all([
    getMarketIntelligence(context),
    new Promise(resolve => setTimeout(resolve, 100)), // Ensure minimum loading time
  ]);

  onProgress?.('Generating your quote...');

  // Step 3: Generate quote content (using Gemini 3 Pro)
  const generatedQuote = await generateQuote(context, transcription, marketData);

  onProgress?.('Finalizing...');

  // Calculate total
  const total = generatedQuote.lineItems.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = generatedQuote.discount?.applicable
    ? total * (generatedQuote.discount.percentage / 100)
    : 0;

  return {
    message: generatedQuote.message,
    lineItems: generatedQuote.lineItems,
    total: total - discountAmount,
    marketIntelligence: marketData,
    serviceAgreement: generatedQuote.serviceAgreement,
    voiceNoteScript: generatedQuote.voiceNoteScript,
  };
}
```

---

## Environment Variables

```bash
# .env.local
VITE_GEMINI_API_KEY=AI...           # For transcription + generation
VITE_PERPLEXITY_API_KEY=pplx-...    # For market research
```

---

## Error Handling & Fallbacks

```typescript
// Graceful degradation strategy

async function generateQuoteWithFallbacks(
  input: QuoteGenerationInput
): Promise<QuoteGenerationResult> {

  // Try voice transcription with Gemini 3 Pro, fallback to text
  let transcription = input.jobDescription;
  if (input.jobVoiceNote) {
    try {
      transcription = await safeTranscribe(input.jobVoiceNote);
    } catch (error) {
      console.warn('Transcription failed, using text input:', error);
      // Continue with text description
    }
  }

  // Try market research, use defaults if fails
  let marketData: MarketIntelligence;
  try {
    marketData = await getMarketIntelligence({
      serviceCategory: input.serviceCategory,
      jobDescription: transcription,
      timeline: input.timeline,
      clientStage: input.clientStage,
    });
  } catch (error) {
    console.warn('Market research failed, using defaults:', error);
    marketData = getDefaultMarketData(input.serviceCategory);
  }

  // Content generation is required - throw if fails
  const generatedQuote = await generateQuote(
    { ...input, jobDescription: transcription },
    transcription,
    marketData
  );

  return {
    message: generatedQuote.message,
    lineItems: generatedQuote.lineItems,
    total: generatedQuote.suggestedPrice,
    marketIntelligence: marketData,
    serviceAgreement: generatedQuote.serviceAgreement,
    voiceNoteScript: generatedQuote.voiceNoteScript,
  };
}

function getDefaultMarketData(category: string): MarketIntelligence {
  const defaults: Record<string, MarketIntelligence> = {
    design: {
      competitorRange: { min: 500, max: 5000 },
      marketPosition: 'competitive',
      confidence: 0.5,
      factors: ['Market data unavailable - using historical averages'],
      sources: ['Internal data'],
      lastUpdated: new Date(),
    },
    development: {
      competitorRange: { min: 1000, max: 15000 },
      marketPosition: 'competitive',
      confidence: 0.5,
      factors: ['Market data unavailable - using historical averages'],
      sources: ['Internal data'],
      lastUpdated: new Date(),
    },
    // ... other categories
  };

  return defaults[category] || defaults.design;
}
```

---

## Cost Summary

| Service              | Cost per Quote | Monthly (100 quotes) |
|---------------------|----------------|---------------------|
| Gemini 3 Pro (transcription) | $0.003-0.006 | $0.30-0.60 |
| Perplexity          | $0.002-0.005   | $0.20-0.50          |
| Gemini 3 Pro (generation) | $0.01-0.02 | $1.00-2.00 |
| **Total**           | **$0.015-0.031** | **$1.50-3.10**    |

**Benefits of using Gemini 3 Pro for both tasks:**
- Single API key and billing
- Consistent error handling
- Latest model with enhanced multimodal capabilities
- Free tier available (1,500 requests/day)

---

## Sources

- [Gemini API Models Documentation](https://ai.google.dev/gemini-api/docs/models)
- [Gemini Audio Understanding Guide](https://ai.google.dev/gemini-api/docs/audio)
- [Gemini 2.5 Pro Audio Transcription Guide](https://github.com/olimiemma/Gemini-2.5-Pro-for-Audio-Transcription)
- [Google Cloud Vertex AI Gemini](https://cloud.google.com/vertex-ai/generative-ai/docs/models/gemini/2-5-pro)

---

## Related Documentation

- [Data Models](./DATA_MODELS.md) - Core entities and types
- [Payment Services](./PAYMENT_SERVICES.md) - Stripe & Flutterwave integration
