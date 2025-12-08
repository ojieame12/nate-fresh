// Unified Request Types for NatePay
// This consolidates all request-related types into a single source of truth

// === CLIENT REQUEST VIEW TYPES ===
// Types for the swipeable client-facing request view

export type ClientRequestType = "freelancer" | "informal" | "casual" | "photography";

export interface ClientRequestConfig {
    name: string;
    amount: number;
    marketRate?: number;
    title: string;
    description: string;
    avatar?: string;
    // Type-specific fields
    serviceType?: string;
    hoursWorked?: number;
    ratePerHour?: number;
    reason?: string;
}

// Payment type determines billing behavior
export type PaymentType = 'one-time' | 'recurring';

// Billing frequency for recurring payments
export type BillingFrequency = 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly' | 'annually';

// Client relationship stages
export type ClientStage = 'new_lead' | 'referral' | 'returning' | 'ongoing';

// Timeline urgency options
export type Timeline = 'urgent' | 'this_week' | 'next_week' | 'flexible';

// Service categories (extensible)
export type ServiceCategory =
    | 'plumbing'
    | 'electrical'
    | 'design'
    | 'development'
    | 'photography'
    | 'consulting'
    | 'marketing'
    | 'writing'
    | 'other';

// Base form data shared across all quote types
export interface BaseFormData {
    serviceCategory: ServiceCategory | string;
    clientStage: ClientStage | string;
    jobDescription: string;
    jobVoiceNote: Blob | null;
    jobVoiceDuration: number;
    timeline: Timeline | string;
    specialRequirements: string;
}

// Recurring payment configuration
export interface RecurringConfig {
    frequency: BillingFrequency;
    startDate?: string;
    endDate?: string;  // Optional end date for fixed-term retainers
    autoRenew: boolean;
    reminderDays: number;  // Days before due to send reminder
}

// Unified quote form data (one-time or recurring)
export interface QuoteFormData extends BaseFormData {
    paymentType: PaymentType;
    recurring?: RecurringConfig;  // Only populated when paymentType === 'recurring'
}

// Request status tracking
export type RequestStatus =
    | 'draft'
    | 'sent'
    | 'viewed'
    | 'accepted'
    | 'rejected'
    | 'paid'
    | 'partial'
    | 'overdue'
    | 'cancelled';

// AI-generated market intelligence data
export interface MarketIntelligence {
    // Price positioning
    yourPrice: number;
    marketAverage: number;
    marketLow: number;
    marketHigh: number;
    savingsPercent: number;
    pricePosition: 'budget' | 'below-average' | 'average' | 'above-average' | 'premium';

    // Trend research
    priceTrends: {
        category: string;
        lowRange: number;
        highRange: number;
    }[];

    // Specialty & Edge (AI-generated selling points)
    specialtyPoints: string[];

    // Personal context for the client
    clientContext: {
        industry?: string;
        companyStage?: string;
        similarProjects?: number;
        contextNote?: string;
    };

    // Source attribution (Perplexity/Gemini)
    source: 'perplexity' | 'gemini' | 'manual';
    generatedAt: Date;
}

// Service agreement / contract data
export interface ServiceAgreement {
    // Document info
    documentTitle: string;
    documentUrl?: string;
    version: string;
    generatedAt: Date;

    // Key terms summary
    keyTerms: string[];

    // Payment schedule
    paymentSchedule: {
        milestone: string;
        percentage: number;
        amount: number;
        dueCondition: string; // "upfront", "on delivery", "within X days"
    }[];

    // Cancellation & revision policies
    revisionPolicy: string;
    cancellationPolicy: string;
    latePaymentPolicy: string;

    // Additional clauses (AI-generated)
    additionalClauses: string[];
}

// Generated quote/invoice data
export interface QuoteData {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    status: RequestStatus;

    // Client info
    clientName: string;
    clientEmail?: string;
    clientPhone?: string;

    // Service info
    serviceCategory: string;
    serviceName: string;
    description: string;

    // Pricing
    subtotal: number;
    discount?: number;
    tax?: number;
    total: number;
    currency: string;

    // Payment config
    paymentType: PaymentType;
    recurring?: RecurringConfig;

    // Line items
    lineItems: LineItem[];

    // Deliverables
    deliverables: string[];
    notIncluded?: string[];

    // Terms
    validUntil?: Date;
    paymentTerms?: string;
    notes?: string;

    // AI-generated content
    marketIntelligence?: MarketIntelligence;
    serviceAgreement?: ServiceAgreement;
}

export interface LineItem {
    id: string;
    description: string;
    quantity: number;
    rate: number;
    amount: number;
    unit?: string;  // 'hour', 'day', 'project', 'month'
}

// Request config for different service templates
export interface RequestConfig {
    displayName: string;
    icon: string;
    defaultPaymentType: PaymentType;
    allowRecurring: boolean;
    previewSections: string[];
    defaultDeliverables: string[];
}

// Service-specific configurations
export const SERVICE_CONFIGS: Record<string, RequestConfig> = {
    design: {
        displayName: 'Design Quote',
        icon: '🎨',
        defaultPaymentType: 'one-time',
        allowRecurring: true,
        previewSections: ['overview', 'breakdown', 'research', 'deliverables', 'signature', 'payment'],
        defaultDeliverables: [
            'Source files (Figma/Sketch)',
            'Design specifications',
            'Asset exports',
            '2 rounds of revisions'
        ]
    },
    development: {
        displayName: 'Development Quote',
        icon: '💻',
        defaultPaymentType: 'one-time',
        allowRecurring: true,
        previewSections: ['overview', 'breakdown', 'research', 'deliverables', 'signature', 'payment'],
        defaultDeliverables: [
            'Source code repository',
            'Documentation',
            'Deployment support',
            'Bug fixes for 30 days'
        ]
    },
    consulting: {
        displayName: 'Consulting Quote',
        icon: '📊',
        defaultPaymentType: 'one-time',
        allowRecurring: true,
        previewSections: ['overview', 'breakdown', 'research', 'deliverables', 'signature', 'payment'],
        defaultDeliverables: [
            'Strategy recommendations',
            'Written report',
            'Follow-up call',
            'Implementation guidance'
        ]
    },
    photography: {
        displayName: 'Photography Quote',
        icon: '📷',
        defaultPaymentType: 'one-time',
        allowRecurring: false,
        previewSections: ['overview', 'breakdown', 'research', 'deliverables', 'signature', 'payment'],
        defaultDeliverables: [
            'High-resolution images',
            'Online gallery',
            'Print release',
            'Professional editing'
        ]
    },
    default: {
        displayName: 'Service Quote',
        icon: '💼',
        defaultPaymentType: 'one-time',
        allowRecurring: true,
        previewSections: ['overview', 'breakdown', 'research', 'deliverables', 'signature', 'payment'],
        defaultDeliverables: [
            'Project deliverables',
            'Documentation',
            'Support period'
        ]
    }
};

// Helper to get config for a service
export function getServiceConfig(category: string): RequestConfig {
    return SERVICE_CONFIGS[category] || SERVICE_CONFIGS.default;
}

// Helper to format billing frequency
export function formatBillingFrequency(frequency: BillingFrequency): string {
    const labels: Record<BillingFrequency, string> = {
        'weekly': 'per week',
        'bi-weekly': 'every 2 weeks',
        'monthly': 'per month',
        'quarterly': 'per quarter',
        'annually': 'per year'
    };
    return labels[frequency];
}

// Helper to format payment type display
export function formatPaymentType(type: PaymentType, frequency?: BillingFrequency): string {
    if (type === 'one-time') return 'One-time payment';
    if (frequency) return `Recurring (${formatBillingFrequency(frequency)})`;
    return 'Recurring payment';
}
