# NatePay Data Models & Information Flows

## Overview

This document describes the core data entities, their relationships, and the information flows throughout the NatePay platform.

---

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CORE ENTITIES                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────┐         ┌──────────┐         ┌──────────┐                     │
│  │   USER   │────────▶│  CLIENT  │◀────────│ REQUEST  │                     │
│  │(Freelancer)│  1:N   │          │   N:1   │ (Quote)  │                     │
│  └──────────┘         └──────────┘         └──────────┘                     │
│       │                                          │                           │
│       │ 1:N                                      │ 1:1                       │
│       ▼                                          ▼                           │
│  ┌──────────┐                              ┌──────────┐                     │
│  │ ACTIVITY │                              │ PAYMENT  │                     │
│  │          │                              │          │                     │
│  └──────────┘                              └──────────┘                     │
│       ▲                                          │                           │
│       │                                          │ 1:N                       │
│       │                                          ▼                           │
│       │                                    ┌──────────┐                     │
│       └────────────────────────────────────│ PAYOUT   │                     │
│                                            └──────────┘                     │
│                                                                              │
│  SUBSCRIPTION FLOW:                                                          │
│  ┌──────────┐         ┌──────────────┐                                      │
│  │ REQUEST  │────────▶│ SUBSCRIPTION │──────▶ Recurring Payments            │
│  │(recurring)│  1:1   │              │                                      │
│  └──────────┘         └──────────────┘                                      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Core Types

### User (Freelancer)

The primary user of NatePay who sends quotes and receives payments.

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatarUrl?: string;

  // Business Info
  businessName?: string;
  businessType: 'freelancer' | 'agency' | 'business';
  defaultCurrency: string;  // USD, NGN, GBP, etc.

  // Onboarding
  onboardingComplete: boolean;
  serviceCategories: string[];  // ['design', 'development', etc.]

  // Payment Setup (see Payment Services doc)
  stripeConnectId?: string;
  stripeOnboardingComplete: boolean;
  flutterwaveSubaccountId?: string;

  // Preferences
  defaultPaymentTerms: number;  // days until due
  autoReminders: boolean;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}
```

### Client

Recipients of quotes who make payments to freelancers.

```typescript
interface Client {
  id: string;
  userId: string;  // FK to User (freelancer who owns this client)

  // Contact Info
  name: string;
  email: string;
  phone?: string;
  company?: string;
  avatarUrl?: string;

  // Classification
  stage: 'new_lead' | 'referral' | 'returning' | 'ongoing';
  tags?: string[];

  // Stats (computed)
  totalPaid: number;
  totalOutstanding: number;
  requestCount: number;

  // Timestamps
  createdAt: Date;
  lastContactedAt?: Date;
}
```

### Request (Quote)

The central entity representing a quote/invoice sent to a client.

```typescript
interface Request {
  id: string;
  userId: string;       // FK to User (freelancer)
  clientId: string;     // FK to Client

  // Type & Status
  type: 'freelancer' | 'invoice' | 'subscription' | 'split' | 'reminder';
  paymentType: 'one-time' | 'recurring';
  status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'paid' | 'overdue' | 'cancelled';

  // Quote Content
  title: string;
  message: string;           // AI-generated personalized message
  voiceNoteUrl?: string;     // AI-generated voice message
  voiceNoteDuration?: number;

  // Line Items
  lineItems: LineItem[];

  // Pricing
  subtotal: number;
  discount?: {
    type: 'percentage' | 'fixed';
    value: number;
    reason?: string;
  };
  tax?: {
    rate: number;
    amount: number;
  };
  total: number;
  currency: string;

  // Terms
  validUntil?: Date;
  paymentTerms?: number;  // days
  dueDate?: Date;

  // Recurring (if paymentType === 'recurring')
  billingFrequency?: 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly' | 'yearly';
  subscriptionId?: string;  // FK to Subscription

  // Market Intelligence (from Perplexity)
  marketIntelligence?: MarketIntelligence;

  // Service Agreement
  serviceAgreement?: ServiceAgreement;

  // Tracking
  shareableLink: string;
  viewedAt?: Date;
  acceptedAt?: Date;
  paidAt?: Date;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  sentAt?: Date;
}

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface MarketIntelligence {
  competitorRange: { min: number; max: number };
  marketPosition: 'below' | 'competitive' | 'premium';
  confidence: number;
  factors: string[];
  lastUpdated: Date;
}

interface ServiceAgreement {
  scope: string[];
  deliverables: string[];
  timeline: string;
  revisions?: number;
  exclusions?: string[];
}
```

### Payment

Records of payments made against requests.

```typescript
interface Payment {
  id: string;
  requestId: string;  // FK to Request

  // Provider
  provider: 'stripe' | 'flutterwave';
  providerPaymentId: string;  // stripe: pi_xxx, flutterwave: tx_xxx

  // Amount
  amount: number;
  currency: string;

  // Fees
  platformFee: number;
  providerFee: number;
  freelancerPayout: number;

  // Status
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
  failureReason?: string;

  // Client Info (at time of payment)
  clientEmail: string;
  clientName: string;

  // Timestamps
  createdAt: Date;
  paidAt?: Date;
  refundedAt?: Date;
}
```

### Subscription

For recurring payment arrangements.

```typescript
interface Subscription {
  id: string;
  requestId: string;      // FK to original Request
  userId: string;         // FK to User (freelancer)
  clientId: string;       // FK to Client

  // Provider
  provider: 'stripe' | 'flutterwave';
  providerSubscriptionId: string;
  providerPriceId?: string;

  // Terms
  amount: number;
  currency: string;
  frequency: 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly' | 'yearly';

  // Commitment
  minimumCommitment?: number;  // months
  startDate: Date;
  endDate?: Date;

  // Status
  status: 'active' | 'paused' | 'cancelled' | 'past_due';

  // Billing
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  nextBillingDate: Date;

  // History
  paymentsCount: number;
  totalCollected: number;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  cancelledAt?: Date;
}
```

### Activity

Audit trail for all significant events.

```typescript
interface Activity {
  id: string;
  userId: string;     // FK to User (freelancer)

  // Related Entities
  requestId?: string;
  clientId?: string;
  paymentId?: string;
  subscriptionId?: string;

  // Event
  type: ActivityType;
  title: string;
  description?: string;

  // Metadata
  metadata?: Record<string, unknown>;

  // Timestamps
  createdAt: Date;
}

type ActivityType =
  // Request events
  | 'request_created'
  | 'request_sent'
  | 'request_viewed'
  | 'request_accepted'
  | 'request_declined'
  | 'request_expired'
  // Payment events
  | 'payment_received'
  | 'payment_failed'
  | 'payment_refunded'
  // Subscription events
  | 'subscription_started'
  | 'subscription_renewed'
  | 'subscription_paused'
  | 'subscription_cancelled'
  // Payout events
  | 'payout_initiated'
  | 'payout_completed'
  | 'payout_failed';
```

### Payout

Records of money transferred to freelancers.

```typescript
interface Payout {
  id: string;
  userId: string;     // FK to User (freelancer)
  paymentId: string;  // FK to Payment

  // Provider
  provider: 'stripe' | 'flutterwave';
  providerTransferId: string;

  // Amount
  amount: number;
  currency: string;

  // Status
  status: 'pending' | 'in_transit' | 'paid' | 'failed';

  // Timing
  estimatedArrival?: Date;
  arrivedAt?: Date;

  // Timestamps
  createdAt: Date;
}
```

---

## Information Flows

### Quote Creation Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        QUOTE CREATION FLOW                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. SETUP WIZARD                                                             │
│     ┌────────────────────────────────────────────────────────┐              │
│     │ FreelancerSetup.tsx collects:                          │              │
│     │ • Payment type (one-time vs recurring)                 │              │
│     │ • Service category                                      │              │
│     │ • Job description (text or voice)                       │              │
│     │ • Client stage                                          │              │
│     │ • Timeline & requirements                               │              │
│     └──────────────────────────┬─────────────────────────────┘              │
│                                │                                             │
│                                ▼                                             │
│  2. AI PROCESSING (see AI_SERVICES.md)                                      │
│     ┌────────────────────────────────────────────────────────┐              │
│     │ Parallel API Calls:                                     │              │
│     │ • Whisper: Transcribe voice → text                      │              │
│     │ • Perplexity: Market research → intelligence            │              │
│     │ • Gemini: Generate quote content                        │              │
│     └──────────────────────────┬─────────────────────────────┘              │
│                                │                                             │
│                                ▼                                             │
│  3. EDIT/PREVIEW                                                             │
│     ┌────────────────────────────────────────────────────────┐              │
│     │ FreelancerEdit.tsx allows:                              │              │
│     │ • Edit AI-generated content                             │              │
│     │ • Adjust pricing                                        │              │
│     │ • Modify line items                                     │              │
│     │ • Preview final quote                                   │              │
│     └──────────────────────────┬─────────────────────────────┘              │
│                                │                                             │
│                                ▼                                             │
│  4. SEND                                                                     │
│     ┌────────────────────────────────────────────────────────┐              │
│     │ • Create Request record (status: 'sent')               │              │
│     │ • Generate shareable link                               │              │
│     │ • Send via SMS/Email/WhatsApp                           │              │
│     │ • Create Activity record                                │              │
│     └────────────────────────────────────────────────────────┘              │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Client Payment Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        CLIENT PAYMENT FLOW                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. CLIENT OPENS LINK                                                        │
│     ┌────────────────────────────────────────────────────────┐              │
│     │ • Load Request by shareableLink                        │              │
│     │ • Mark as 'viewed', update viewedAt                    │              │
│     │ • Create Activity: 'request_viewed'                    │              │
│     │ • Display quote with AudioPlayer                       │              │
│     └──────────────────────────┬─────────────────────────────┘              │
│                                │                                             │
│                                ▼                                             │
│  2. CLIENT REVIEWS                                                           │
│     ┌────────────────────────────────────────────────────────┐              │
│     │ • View personalized message                            │              │
│     │ • Listen to voice note                                 │              │
│     │ • Review line items & pricing                          │              │
│     │ • See market context (optional)                        │              │
│     └──────────────────────────┬─────────────────────────────┘              │
│                                │                                             │
│                     ┌──────────┴──────────┐                                 │
│                     ▼                     ▼                                  │
│              ┌───────────┐         ┌───────────┐                            │
│              │  ACCEPT   │         │  DECLINE  │                            │
│              └─────┬─────┘         └─────┬─────┘                            │
│                    │                     │                                   │
│                    ▼                     ▼                                   │
│  3. PAYMENT        │              Create Activity                           │
│     ┌──────────────┴─────────────────────────────────────────┐              │
│     │ • Route to payment provider (Stripe/Flutterwave)       │              │
│     │ • Create Payment record (status: 'pending')            │              │
│     │ • Process card/mobile money/bank transfer              │              │
│     │ • Webhook confirms payment                             │              │
│     │ • Update Payment status: 'succeeded'                   │              │
│     │ • Update Request status: 'paid'                        │              │
│     │ • Create Activity: 'payment_received'                  │              │
│     └──────────────────────────┬─────────────────────────────┘              │
│                                │                                             │
│                                ▼                                             │
│  4. PAYOUT                                                                   │
│     ┌────────────────────────────────────────────────────────┐              │
│     │ • Provider auto-transfers to freelancer                │              │
│     │ • Create Payout record                                 │              │
│     │ • Create Activity: 'payout_initiated'                  │              │
│     │ • Webhook confirms arrival                             │              │
│     │ • Create Activity: 'payout_completed'                  │              │
│     └────────────────────────────────────────────────────────┘              │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## State Management Strategy

### Client State (React Query)

Used for server data that needs caching, synchronization, and background updates.

```typescript
// Query keys
const queryKeys = {
  requests: ['requests'] as const,
  request: (id: string) => ['requests', id] as const,
  clients: ['clients'] as const,
  client: (id: string) => ['clients', id] as const,
  activities: ['activities'] as const,
  payments: ['payments'] as const,
  subscriptions: ['subscriptions'] as const,
  stats: ['stats'] as const,
};

// Example hooks
function useRequests(filters?: RequestFilters) {
  return useQuery({
    queryKey: [...queryKeys.requests, filters],
    queryFn: () => api.getRequests(filters),
  });
}

function useCreateRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.requests });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
```

### UI State (Zustand)

Used for local UI state that doesn't need server sync.

```typescript
interface UIStore {
  // Quote creation wizard
  quoteWizard: {
    step: number;
    formData: Partial<QuoteFormData>;
  };
  setQuoteStep: (step: number) => void;
  updateQuoteForm: (data: Partial<QuoteFormData>) => void;
  resetQuoteWizard: () => void;

  // Modals
  activeModal: string | null;
  openModal: (id: string) => void;
  closeModal: () => void;

  // Filters
  requestFilters: RequestFilters;
  setRequestFilters: (filters: RequestFilters) => void;
}

const useUIStore = create<UIStore>((set) => ({
  quoteWizard: { step: 0, formData: {} },
  setQuoteStep: (step) => set((s) => ({
    quoteWizard: { ...s.quoteWizard, step }
  })),
  updateQuoteForm: (data) => set((s) => ({
    quoteWizard: { ...s.quoteWizard, formData: { ...s.quoteWizard.formData, ...data } }
  })),
  resetQuoteWizard: () => set({ quoteWizard: { step: 0, formData: {} } }),

  activeModal: null,
  openModal: (id) => set({ activeModal: id }),
  closeModal: () => set({ activeModal: null }),

  requestFilters: {},
  setRequestFilters: (filters) => set({ requestFilters: filters }),
}));
```

---

## Database Schema (Supabase/PostgreSQL)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  business_name TEXT,
  business_type TEXT DEFAULT 'freelancer',
  default_currency TEXT DEFAULT 'USD',
  onboarding_complete BOOLEAN DEFAULT FALSE,
  service_categories TEXT[],
  stripe_connect_id TEXT,
  stripe_onboarding_complete BOOLEAN DEFAULT FALSE,
  flutterwave_subaccount_id TEXT,
  default_payment_terms INTEGER DEFAULT 14,
  auto_reminders BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  avatar_url TEXT,
  stage TEXT DEFAULT 'new_lead',
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_contacted_at TIMESTAMPTZ
);

-- Requests table
CREATE TABLE requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  payment_type TEXT DEFAULT 'one-time',
  status TEXT DEFAULT 'draft',
  title TEXT NOT NULL,
  message TEXT,
  voice_note_url TEXT,
  voice_note_duration INTEGER,
  line_items JSONB DEFAULT '[]',
  subtotal DECIMAL(10,2),
  discount JSONB,
  tax JSONB,
  total DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  valid_until TIMESTAMPTZ,
  payment_terms INTEGER,
  due_date TIMESTAMPTZ,
  billing_frequency TEXT,
  market_intelligence JSONB,
  service_agreement JSONB,
  shareable_link TEXT UNIQUE,
  viewed_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  sent_at TIMESTAMPTZ
);

-- Payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID REFERENCES requests(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_payment_id TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL,
  platform_fee DECIMAL(10,2),
  provider_fee DECIMAL(10,2),
  freelancer_payout DECIMAL(10,2),
  status TEXT DEFAULT 'pending',
  failure_reason TEXT,
  client_email TEXT,
  client_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  paid_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ
);

-- Subscriptions table
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID REFERENCES requests(id),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id),
  provider TEXT NOT NULL,
  provider_subscription_id TEXT NOT NULL,
  provider_price_id TEXT,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL,
  frequency TEXT NOT NULL,
  minimum_commitment INTEGER,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  status TEXT DEFAULT 'active',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  next_billing_date TIMESTAMPTZ,
  payments_count INTEGER DEFAULT 0,
  total_collected DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  cancelled_at TIMESTAMPTZ
);

-- Activities table
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  request_id UUID REFERENCES requests(id) ON DELETE SET NULL,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  payment_id UUID REFERENCES payments(id) ON DELETE SET NULL,
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payouts table
CREATE TABLE payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES payments(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_transfer_id TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  estimated_arrival TIMESTAMPTZ,
  arrived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_requests_user_id ON requests(user_id);
CREATE INDEX idx_requests_client_id ON requests(client_id);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_requests_shareable_link ON requests(shareable_link);
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_activities_user_id ON activities(user_id);
CREATE INDEX idx_activities_created_at ON activities(created_at DESC);
CREATE INDEX idx_payments_request_id ON payments(request_id);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
```

---

## Service Configuration

Existing service configurations from `/src/types/request.ts`:

```typescript
export const SERVICE_CONFIGS: Record<string, ServiceConfig> = {
  design: {
    category: 'design',
    defaultDeliverables: [
      'Initial concepts and mood boards',
      'Design revisions (up to 3 rounds)',
      'Final deliverables in all required formats',
      'Source files included'
    ],
    typicalTimeline: '1-2 weeks',
    marketRateRange: { min: 500, max: 5000 }
  },
  development: {
    category: 'development',
    defaultDeliverables: [
      'Technical specification document',
      'Development and implementation',
      'Testing and quality assurance',
      'Deployment and documentation'
    ],
    typicalTimeline: '2-4 weeks',
    marketRateRange: { min: 1000, max: 15000 }
  },
  // ... additional categories
};
```

---

## Related Documentation

- [AI Services Architecture](./AI_SERVICES.md) - Whisper, Perplexity, Gemini integration
- [Payment Services Architecture](./PAYMENT_SERVICES.md) - Stripe Express & Flutterwave integration
