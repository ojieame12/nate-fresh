import { create } from 'zustand';

// --- Types & Interfaces ---

// 1. IDENTITY
export interface Identity {
    name: string;
    businessName: string;
    pronouns: string;
    location: {
        city: string;
        region: string;
        country: string;
        countryCode: string;
    };
    currency: string;
    timezone: string;
    language: string;
    serviceArea: string;
}

// 2. SERVICE
export interface Service {
    primaryTitle: string;
    category: string;
    subcategory: string;
    specializations: string[];
    industries: string[];
    industriesAvoided: string[];
    keywords: string[];
    preferredTerms: string[];
    avoidTerms: string[];
}

// 3. IDEAL CLIENT
export interface IdealClient {
    clientType: "B2B" | "B2C" | "Both";
    clientSize: string;
    typicalClient: string;
    idealProject: string;
    projectSizePreferred: "small" | "medium" | "large";
    clientsAvoided: string;
    redFlags: string[];
}

// 4. PRICING
export type PricingModel = "project" | "hourly" | "daily" | "retainer" | "per_unit" | "mixed";

export interface Pricing {
    model: PricingModel;
    alternateModels: PricingModel[];
    range: {
        floor: number;
        typical: number;
        ceiling: number;
    };
    hourlyEquivalent: number;
    priceFactors: {
        scope: string[];
        time: string[];
        client: string[];
    };
    adjustments: {
        rushFee?: { percent: number; threshold: string };
        extendedDiscount?: { percent: number; threshold: string };
    };
    discounts: {
        offered: boolean;
        types: string[];
        maxDiscount: number;
    };
    minimums: {
        project: number;
        hourly: number;
    };
    negotiation: {
        negotiable: boolean;
        room: number; // percentage
        firmOnPrice: boolean;
    };
}

// 5. DELIVERY
export interface ProcessStep {
    name: string;
    description: string;
    hours: number;
    clientInvolvement: "low" | "medium" | "high";
    deliverable?: string;
}

export interface DeliverableItem {
    name: string;
    description: string;
    hours: number;
    optional: boolean;
    addonPrice?: number;
}

export interface Delivery {
    timeline: {
        typical: { value: number; unit: string };
        rush?: { value: number; unit: string };
        relaxed?: { value: number; unit: string };
    };
    process: ProcessStep[];
    deliverables: DeliverableItem[];
    scope: {
        included: string[];
        notIncluded: string[];
    };
    revisions: {
        included: number;
        overageRate: number;
    };
    support: string;
}

// 6. OUTCOMES
export interface Outcomes {
    problemsSolved: string[];
    transformation: string;
    results: string[];
    roiClaims: string[];
    emotionalBenefits: string[];
}

// 7. TRUST & PROOF
export interface Trust {
    experienceYears: number;
    projectsCompleted: string;
    clientsServed: string;
    credentials: string[];
    education: string[];
    guarantees: string[];
    socialProof: {
        notableClients: string[];
        testimonials: { quote: string; author: string; result?: string }[];
    };
    portfolio: {
        url: string;
        caseStudies: { title: string; url: string; summary: string }[];
    };
    awards: string[];
}

// 8. CONTRACT & LEGAL
export interface Legal {
    businessStructure: string;
    registrationNumber?: string;
    vatRegistered: boolean;
    vatNumber?: string;
    jurisdiction: string;
    governingLaw: string;
    paymentTerms: string;
    paymentMethods: string[];
    lateFeePolicy?: { percent: number; afterDays: number };
    ipTransfer: "on_full_payment" | "on_delivery" | "licensed_only";
    portfolioRights: boolean;
    liabilityLimit: "project_value" | "2x_project_value" | "uncapped";
    cancellationTerms: string;
    disputeResolution: "mediation_first" | "arbitration" | "courts";
}

// 9. COMMUNICATION
export interface Communication {
    tone: "casual_professional" | "direct_friendly" | "warm_nurturing" | "professional_encouraging";
    formality: number; // 0-1
    warmth: number; // 0-1
    confidence: number; // 0-1
    humor: number; // 0-1
    vocabularyLevel: "accessible" | "simple" | "mid" | "high";
    jargonComfort: "minimal" | "moderate" | "high";
    signaturePhrases: string[];
    writingPatterns: {
        sentenceLength: "short" | "medium" | "long";
        usesEmoji: boolean;
        usesExclamations: boolean;
    };
    clientCommunication: {
        responseStyle: "thorough" | "concise";
        checkInFrequency: string;
    };
}

// 10. AVAILABILITY
export interface Availability {
    workingDays: string[];
    workingHours: string;
    capacity: {
        maxConcurrent: number;
        current: number;
    };
    typicalLeadTime: string;
    responseTime: string;
    busySeasons: string[];
    unavailable: { start: string; end: string; reason: string }[];
}

// 11. RECURRING
export type RecurringType = "retainer" | "subscription" | "employment" | "package";

export interface RecurringTier {
    name: string;
    amount: number;
    period: string;
    includes: string;
    popular?: boolean;
    savings?: string;
}

export interface Recurring {
    offered: boolean;
    types: RecurringType[];
    tiers: RecurringTier[];
    schedule?: {
        days: string[];
        hours: string;
        frequency: string;
    };
    terms: {
        billingCycle: "weekly" | "bi-weekly" | "monthly" | "quarterly" | "per-package";
        minimumCommitment?: { value: number; unit: string };
        noticePeriod?: { value: number; unit: string };
    };
    flexibility: {
        rollover: { allowed: boolean; max?: number };
        overageRate?: { amount: number; unit: string };
    };
    extras: { name: string; price: number }[];
    benefits: string[];
    trial: {
        offered: boolean;
        terms: string;
    };
}

// 12. VOICE ASSETS
export interface VoiceAsset {
    id: string;
    purpose: "origin" | "proud" | "engagement" | "money" | "clients" | "other";
    url: string;
    duration: string;
    transcript: string;
    createdAt: Date;
    useInQuotes: boolean;
}

// 13. VISUAL IDENTITY
export interface VisualIdentity {
    profilePictureUrl?: string;
    signatureUrl?: string; // Uploaded signature image
    logo: {
        mode: "generated" | "uploaded";
        text?: string;
        font?: "serif" | "sans" | "script";
        url?: string;         // Default/dark version (colored text for light backgrounds)
        urlLight?: string;    // White text version (for dark/colored backgrounds)
    };
    brandColor?: string;
}

// MAIN PROFILE INTERFACE
export interface UniversalProfile {
    identity: Identity;
    visualIdentity: VisualIdentity; // NEW
    service: Service;
    idealClient: IdealClient;
    pricing: Pricing;
    delivery: Delivery;
    outcomes: Outcomes;
    trust: Trust;
    legal: Legal;
    communication: Communication;
    availability: Availability;
    recurring: Recurring;
    voiceAssets: {
        clips: VoiceAsset[];
    };
    meta: {
        createdAt: Date;
        updatedAt: Date;
        completeness: number;
        source: "voice" | "manual" | "hybrid";
    };
}

// --- Mock Data (Judy Lawson) ---

export const MOCK_PROFILE: UniversalProfile = {
    identity: {
        name: "Judy Lawson",
        businessName: "Judy Lawson Design",
        pronouns: "she/her",
        location: { city: "Cape Town", region: "Western Cape", country: "South Africa", countryCode: "ZA" },
        currency: "ZAR",
        timezone: "Africa/Johannesburg",
        language: "en",
        serviceArea: "Remote worldwide"
    },
    visualIdentity: {
        profilePictureUrl: undefined,
        logo: {
            mode: "generated",
            text: "Judy Lawson Design",
            font: "serif"
        }
    },
    service: {
        primaryTitle: "Brand Identity Designer",
        category: "design",
        subcategory: "brand",
        specializations: ["logos", "brand guidelines", "visual identity"],
        industries: ["tech startups", "e-commerce", "hospitality"],
        industriesAvoided: ["adult", "gambling"],
        keywords: ["rebrand", "visual identity", "brand refresh"],
        preferredTerms: ["brand identity"],
        avoidTerms: ["logo design", "cheap", "quick"]
    },
    idealClient: {
        clientType: "B2B",
        clientSize: "Startups & SMBs",
        typicalClient: "Tech founders launching their first brand",
        idealProject: "Full rebrand for growing startup",
        projectSizePreferred: "medium",
        clientsAvoided: "People who want 'quick and cheap'",
        redFlags: ["no budget", "need it tomorrow", "unlimited revisions"]
    },
    pricing: {
        model: "project",
        alternateModels: ["retainer"],
        range: { floor: 15000, typical: 35000, ceiling: 80000 },
        hourlyEquivalent: 850,
        priceFactors: {
            scope: ["number of deliverables", "brand complexity"],
            time: ["rush fee", "extended timeline discount"],
            client: ["startup discount", "enterprise premium"]
        },
        adjustments: {
            rushFee: { percent: 50, threshold: "1 week" },
            extendedDiscount: { percent: 15, threshold: "8 weeks" }
        },
        discounts: {
            offered: true,
            types: ["nonprofit", "referral", "package deal"],
            maxDiscount: 20
        },
        minimums: { project: 10000, hourly: 4 },
        negotiation: { negotiable: true, room: 15, firmOnPrice: false }
    },
    delivery: {
        timeline: {
            typical: { value: 4, unit: "weeks" },
            rush: { value: 2, unit: "weeks" },
            relaxed: { value: 6, unit: "weeks" }
        },
        process: [
            { name: "Discovery", description: "Understanding brand goals", hours: 4, clientInvolvement: "high", deliverable: "Brief document" },
            { name: "Concepts", description: "Initial design directions", hours: 12, clientInvolvement: "medium", deliverable: "Concept presentation" },
            { name: "Refinement", description: "Polishing the chosen direction", hours: 8, clientInvolvement: "medium" },
            { name: "Delivery", description: "Final file preparation", hours: 4, clientInvolvement: "low", deliverable: "Brand package" }
        ],
        deliverables: [
            { name: "Primary logo", description: "Full color + variations", hours: 8, optional: false },
            { name: "Brand Guidelines", description: "PDF usage guide", hours: 6, optional: false },
            { name: "Social Assets", description: "Profile & cover images", hours: 4, optional: true, addonPrice: 2500 }
        ],
        scope: {
            included: ["2 revision rounds", "source files"],
            notIncluded: ["printing", "website", "photography"]
        },
        revisions: { included: 2, overageRate: 850 },
        support: "30 days of questions"
    },
    outcomes: {
        problemsSolved: ["inconsistent brand presence", "looking amateur", "not standing out"],
        transformation: "From scattered startup to credible brand",
        results: ["Brand investors take seriously", "Consistent look everywhere", "Premium market positioning"],
        roiClaims: ["Clients report 30% more leads after rebrand"],
        emotionalBenefits: ["confidence in your brand", "pride showing your website"]
    },
    trust: {
        experienceYears: 8,
        projectsCompleted: "150+",
        clientsServed: "50+ startups",
        credentials: ["Certified Brand Strategist", "Adobe Certified"],
        education: ["BA Design, UCT"],
        guarantees: ["30-day satisfaction", "Unlimited tweaks until happy"],
        socialProof: {
            notableClients: ["TechCorp", "StartupX"],
            testimonials: [
                { quote: "Judy transformed our brand...", author: "Jane, CEO TechCorp", result: "2x website traffic" }
            ]
        },
        portfolio: {
            url: "judylawson.com/work",
            caseStudies: [{ title: "TechCorp Rebrand", url: "...", summary: "Complete overhaul for Series A startup" }]
        },
        awards: ["Design Week Nominee 2023"]
    },
    legal: {
        businessStructure: "sole_proprietor",
        vatRegistered: false,
        jurisdiction: "South Africa",
        governingLaw: "South African law",
        paymentTerms: "50% upfront, 50% on delivery",
        paymentMethods: ["bank transfer", "card", "eft"],
        lateFeePolicy: { percent: 5, afterDays: 7 },
        ipTransfer: "on_full_payment",
        portfolioRights: true,
        liabilityLimit: "project_value",
        cancellationTerms: "Deposit non-refundable, 50% kill fee",
        disputeResolution: "mediation_first"
    },
    communication: {
        tone: "casual_professional",
        formality: 0.4,
        warmth: 0.8,
        confidence: 0.7,
        humor: 0.3,
        vocabularyLevel: "mid",
        jargonComfort: "minimal",
        signaturePhrases: ["let's nail this", "the vibe", "let's build"],
        writingPatterns: { sentenceLength: "medium", usesEmoji: false, usesExclamations: true },
        clientCommunication: { responseStyle: "thorough", checkInFrequency: "weekly" }
    },
    availability: {
        workingDays: ["mon", "tue", "wed", "thu", "fri"],
        workingHours: "9am-5pm",
        capacity: { maxConcurrent: 3, current: 2 },
        typicalLeadTime: "2 weeks",
        responseTime: "within 24 hours",
        busySeasons: ["november", "december"],
        unavailable: []
    },
    recurring: {
        offered: true,
        types: ["retainer"],
        tiers: [
            { name: "Starter", amount: 1000, period: "month", includes: "5 hrs/mo" },
            { name: "Standard", amount: 1800, period: "month", includes: "10 hrs/mo", popular: true, savings: "save 10%" },
            { name: "Premium", amount: 3200, period: "month", includes: "20 hrs/mo", savings: "save 20%" }
        ],
        terms: {
            billingCycle: "monthly",
            minimumCommitment: { value: 3, unit: "months" },
            noticePeriod: { value: 30, unit: "days" }
        },
        flexibility: {
            rollover: { allowed: true, max: 5 },
            overageRate: { amount: 200, unit: "hour" }
        },
        extras: [{ name: "Rush", price: 500 }],
        benefits: [],
        trial: { offered: true, terms: "First month cancel anytime" }
    },
    voiceAssets: {
        clips: [
            { id: "origin_001", purpose: "origin", url: "", duration: "0:45", transcript: "I got into this work when...", createdAt: new Date(), useInQuotes: true },
            { id: "proud_001", purpose: "proud", url: "", duration: "1:12", transcript: "My proudest project was...", createdAt: new Date(), useInQuotes: true }
        ]
    },
    meta: {
        createdAt: new Date(),
        updatedAt: new Date(),
        completeness: 85,
        source: "hybrid"
    }
};

// Empty profile for new users (used as initial state)
export const EMPTY_PROFILE: UniversalProfile = {
    identity: {
        name: "",
        businessName: "",
        pronouns: "",
        location: { city: "", region: "", country: "", countryCode: "" },
        currency: "USD",
        timezone: "",
        language: "en",
        serviceArea: ""
    },
    visualIdentity: {
        profilePictureUrl: undefined,
        logo: { mode: "generated", text: "", font: "sans" }
    },
    service: {
        primaryTitle: "",
        category: "",
        subcategory: "",
        specializations: [],
        industries: [],
        industriesAvoided: [],
        keywords: [],
        preferredTerms: [],
        avoidTerms: []
    },
    idealClient: {
        clientType: "Both",
        clientSize: "",
        typicalClient: "",
        idealProject: "",
        projectSizePreferred: "medium",
        clientsAvoided: "",
        redFlags: []
    },
    pricing: {
        model: "project",
        alternateModels: [],
        range: { floor: 0, typical: 0, ceiling: 0 },
        hourlyEquivalent: 0,
        priceFactors: { scope: [], time: [], client: [] },
        adjustments: {},
        discounts: { offered: false, types: [], maxDiscount: 0 },
        minimums: { project: 0, hourly: 0 },
        negotiation: { negotiable: true, room: 10, firmOnPrice: false }
    },
    delivery: {
        timeline: { typical: { value: 2, unit: "weeks" } },
        process: [],
        deliverables: [],
        scope: { included: [], notIncluded: [] },
        revisions: { included: 2, overageRate: 0 },
        support: ""
    },
    outcomes: {
        problemsSolved: [],
        transformation: "",
        results: [],
        roiClaims: [],
        emotionalBenefits: []
    },
    trust: {
        experienceYears: 0,
        projectsCompleted: "",
        clientsServed: "",
        credentials: [],
        education: [],
        guarantees: [],
        socialProof: { notableClients: [], testimonials: [] },
        portfolio: { url: "", caseStudies: [] },
        awards: []
    },
    legal: {
        businessStructure: "",
        vatRegistered: false,
        jurisdiction: "",
        governingLaw: "",
        paymentTerms: "50% upfront, 50% on delivery",
        paymentMethods: ["card", "bank transfer"],
        ipTransfer: "on_full_payment",
        portfolioRights: true,
        liabilityLimit: "project_value",
        cancellationTerms: "",
        disputeResolution: "mediation_first"
    },
    communication: {
        tone: "casual_professional",
        formality: 0.5,
        warmth: 0.7,
        confidence: 0.6,
        humor: 0.2,
        vocabularyLevel: "accessible",
        jargonComfort: "minimal",
        signaturePhrases: [],
        writingPatterns: { sentenceLength: "medium", usesEmoji: false, usesExclamations: false },
        clientCommunication: { responseStyle: "thorough", checkInFrequency: "weekly" }
    },
    availability: {
        workingDays: ["mon", "tue", "wed", "thu", "fri"],
        workingHours: "9am-5pm",
        capacity: { maxConcurrent: 3, current: 0 },
        typicalLeadTime: "1 week",
        responseTime: "within 24 hours",
        busySeasons: [],
        unavailable: []
    },
    recurring: {
        offered: false,
        types: [],
        tiers: [],
        terms: { billingCycle: "monthly" },
        flexibility: { rollover: { allowed: false } },
        extras: [],
        benefits: [],
        trial: { offered: false, terms: "" }
    },
    voiceAssets: { clips: [] },
    meta: {
        createdAt: new Date(),
        updatedAt: new Date(),
        completeness: 0,
        source: "voice"
    }
};

// --- Store ---

interface OnboardingState {
    currentStep: number;
    answers: Record<number, string>; // Maps step index to audio blob URL
    isRecording: boolean;
    profile: UniversalProfile;
    email: string; // Added to track user's email

    // Actions
    nextStep: () => void;
    prevStep: () => void;
    setRecording: (isRecording: boolean) => void;
    saveAnswer: (step: number, audioUrl: string) => void;
    updateProfile: (updates: Partial<UniversalProfile>) => void;
    setEmail: (email: string) => void;
    reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
    currentStep: 0,
    answers: {},
    isRecording: false,
    profile: EMPTY_PROFILE, // Start with empty profile for new users
    email: "",

    nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
    prevStep: () => set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) })),
    setRecording: (isRecording) => set({ isRecording }),
    saveAnswer: (step, audioUrl) => set((state) => ({
        answers: { ...state.answers, [step]: audioUrl }
    })),
    updateProfile: (updates) => set((state) => ({
        profile: { ...state.profile, ...updates }
    })),
    setEmail: (email) => set({ email }),
    reset: () => set({ currentStep: 1, answers: {}, isRecording: false, profile: EMPTY_PROFILE, email: "" }),
}));
