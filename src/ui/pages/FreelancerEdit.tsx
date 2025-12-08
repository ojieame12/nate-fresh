"use client";

import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    CaretDown,
    CaretUp,
    User,
    Article,
    ListChecks,
    CurrencyDollar,
    Clock,
    CreditCard,
    Plus,
    Trash,
    Sparkle,
    Check,
    ChartLineUp,
    FileText,
    Download,
    ShareNetwork,
    PencilSimple
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

type AccordionSection = 'client' | 'project' | 'scope' | 'pricing' | 'timeline' | 'payment' | 'market' | 'agreement' | null;

// Types for quote data
type PricingItem = {
    label: string;
    amount: number;
    hours: number;
    rate: number;
};

type Milestone = {
    name: string;
    days: number;
};

type MarketIntelligenceData = {
    yourPrice: number;
    marketAverage: number;
    marketLow: number;
    marketHigh: number;
    savingsPercent: number;
    priceTrends: { category: string; lowRange: number; highRange: number; }[];
    specialtyPoints: string[];
    clientContext: {
        industry: string;
        companyStage: string;
        similarProjects: number;
        contextNote: string;
    };
};

type AgreementData = {
    documentTitle: string;
    keyTerms: string[];
    paymentSchedule: { milestone: string; percentage: number; amount: number; dueCondition: string; }[];
    revisionPolicy: string;
    cancellationPolicy: string;
    latePaymentPolicy: string;
};

type QuoteData = {
    client: {
        name: string;
        email: string;
        phone: string;
        stage: string;
    };
    project: {
        title: string;
        description: string;
    };
    scope: string[];
    pricing: PricingItem[];
    timeline: {
        duration: string;
        milestones: Milestone[];
    };
    payment: {
        deposit: number;
        dueOnCompletion: number;
        terms: string;
    };
    total: number;
    // AI-generated sections
    marketIntelligence: MarketIntelligenceData;
    agreement: AgreementData;
};

// Initial mock data
const initialQuoteData: QuoteData = {
    client: {
        name: "John Smith",
        email: "john@acme.co",
        phone: "+1 555 123 4567",
        stage: "New Lead"
    },
    project: {
        title: "Website Redesign Project",
        description: "Complete redesign of the company website including responsive design, modern UI/UX, and optimized user flows for better conversion rates."
    },
    scope: [
        "Homepage design with hero section",
        "5 inner pages (About, Services, Portfolio, Contact, Blog)",
        "Mobile-responsive design",
        "UI component library",
        "2 rounds of revisions"
    ],
    pricing: [
        { label: "Design & Wireframes", amount: 1200, hours: 16, rate: 75 },
        { label: "Development", amount: 1800, hours: 24, rate: 75 },
        { label: "Revisions & Polish", amount: 400, hours: 8, rate: 50 },
    ],
    timeline: {
        duration: "3-4 weeks",
        milestones: [
            { name: "Wireframes", days: 5 },
            { name: "Design Mockups", days: 7 },
            { name: "Development", days: 10 },
            { name: "Final Delivery", days: 3 }
        ]
    },
    payment: {
        deposit: 50,
        dueOnCompletion: 50,
        terms: "Net 14 days after delivery"
    },
    total: 3400,
    // AI-generated Market Intelligence
    marketIntelligence: {
        yourPrice: 3400,
        marketAverage: 5500,
        marketLow: 2500,
        marketHigh: 8500,
        savingsPercent: 38,
        priceTrends: [
            { category: 'Landing Page', lowRange: 2800, highRange: 4500 },
            { category: 'Brand Identity', lowRange: 3000, highRange: 6000 },
            { category: 'Combined Bundle', lowRange: 5200, highRange: 9500 }
        ],
        specialtyPoints: [
            '8+ years in fintech design',
            '50+ landing pages delivered',
            'Avg. 2.3x conversion lift',
            'Featured in Awwwards'
        ],
        clientContext: {
            industry: 'SaaS / Fintech',
            companyStage: 'Series A',
            similarProjects: 12,
            contextNote: 'Price adjusted for startup-friendly terms'
        }
    },
    // AI-generated Service Agreement
    agreement: {
        documentTitle: 'Freelance Service Agreement',
        keyTerms: [
            'Project scope as defined in deliverables section',
            'Payment terms: 50% upfront, 50% on delivery',
            '2 rounds of revisions included',
            'Additional revisions billed at $75/hour'
        ],
        paymentSchedule: [
            { milestone: 'Project Start', percentage: 50, amount: 1700, dueCondition: 'Upfront' },
            { milestone: 'Final Delivery', percentage: 50, amount: 1700, dueCondition: 'On completion' }
        ],
        revisionPolicy: '2 rounds of revisions included. Additional revisions billed at $75/hour.',
        cancellationPolicy: 'Client may cancel within 48 hours for full refund. After work begins, completed work is billable.',
        latePaymentPolicy: '5% late fee applied weekly after due date.'
    }
};

function FreelancerEdit() {
    const navigate = useNavigate();
    const location = useLocation();
    const [expandedSection, setExpandedSection] = useState<AccordionSection>('client');
    const [quoteData, setQuoteData] = useState<QuoteData>(
        location.state?.quoteData || initialQuoteData
    );

    const toggleSection = (section: AccordionSection) => {
        haptic.light();
        setExpandedSection(expandedSection === section ? null : section);
    };

    const handleBack = () => {
        haptic.light();
        navigate(-1);
    };

    const handleSaveRequest = () => {
        haptic.medium();
        // Save and go to preview for final review before sending
        navigate('/freelancer-preview', { state: { quoteData } });
    };

    const updateClient = (field: keyof QuoteData['client'], value: string) => {
        setQuoteData(prev => ({
            ...prev,
            client: { ...prev.client, [field]: value }
        }));
    };

    const updateProject = (field: keyof QuoteData['project'], value: string) => {
        setQuoteData(prev => ({
            ...prev,
            project: { ...prev.project, [field]: value }
        }));
    };

    const updateScopeItem = (index: number, value: string) => {
        setQuoteData(prev => ({
            ...prev,
            scope: prev.scope.map((item, i) => i === index ? value : item)
        }));
    };

    const addScopeItem = () => {
        setQuoteData(prev => ({
            ...prev,
            scope: [...prev.scope, "New deliverable"]
        }));
    };

    const removeScopeItem = (index: number) => {
        setQuoteData(prev => ({
            ...prev,
            scope: prev.scope.filter((_, i) => i !== index)
        }));
    };

    const updatePricingItem = (index: number, field: keyof PricingItem, value: string | number) => {
        setQuoteData(prev => {
            const newPricing = prev.pricing.map((item, i) => {
                if (i !== index) return item;
                const updated = { ...item, [field]: value };
                // Recalculate amount if hours or rate changed
                if (field === 'hours' || field === 'rate') {
                    updated.amount = updated.hours * updated.rate;
                }
                return updated;
            });
            return {
                ...prev,
                pricing: newPricing,
                total: newPricing.reduce((sum, item) => sum + item.amount, 0)
            };
        });
    };

    const addPricingItem = () => {
        setQuoteData(prev => ({
            ...prev,
            pricing: [...prev.pricing, { label: "New Item", amount: 0, hours: 0, rate: 0 }]
        }));
    };

    const removePricingItem = (index: number) => {
        setQuoteData(prev => {
            const newPricing = prev.pricing.filter((_, i) => i !== index);
            return {
                ...prev,
                pricing: newPricing,
                total: newPricing.reduce((sum, item) => sum + item.amount, 0)
            };
        });
    };

    const updatePayment = (field: 'deposit' | 'terms', value: string | number) => {
        setQuoteData(prev => ({
            ...prev,
            payment: {
                ...prev.payment,
                [field]: value,
                dueOnCompletion: field === 'deposit' ? 100 - Number(value) : prev.payment.dueOnCompletion
            }
        }));
    };

    const calculateTotal = () => {
        return quoteData.pricing.reduce((sum, item) => sum + item.amount, 0);
    };

    return (
        <div className="fixed inset-0 flex flex-col bg-neutral-50">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={handleBack}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[17px] font-medium text-neutral-900">Edit Quote</span>
                    <div className="w-10" />
                </div>
            </div>

            {/* Scrollable Accordion Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
                {/* Client Details */}
                <AccordionCard
                    title="Client Details"
                    subtitle={quoteData.client.name}
                    icon={<User size={20} weight="bold" />}
                    isExpanded={expandedSection === 'client'}
                    onToggle={() => toggleSection('client')}
                >
                    <div className="space-y-4">
                        <InputField
                            label="Name"
                            value={quoteData.client.name}
                            onChange={(v) => updateClient('name', v)}
                        />
                        <InputField
                            label="Email"
                            value={quoteData.client.email}
                            onChange={(v) => updateClient('email', v)}
                        />
                        <InputField
                            label="Phone"
                            value={quoteData.client.phone}
                            onChange={(v) => updateClient('phone', v)}
                        />
                    </div>
                </AccordionCard>

                {/* Project Overview */}
                <AccordionCard
                    title="Project Overview"
                    subtitle={quoteData.project.title.slice(0, 30) + '...'}
                    icon={<Article size={20} weight="bold" />}
                    isExpanded={expandedSection === 'project'}
                    onToggle={() => toggleSection('project')}
                >
                    <div className="space-y-4">
                        <InputField
                            label="Project Title"
                            value={quoteData.project.title}
                            onChange={(v) => updateProject('title', v)}
                        />
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] font-medium text-neutral-600">Description</label>
                            <textarea
                                value={quoteData.project.description}
                                onChange={(e) => updateProject('description', e.target.value)}
                                rows={4}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                            />
                        </div>
                        <RegenerateButton label="Regenerate Description" />
                    </div>
                </AccordionCard>

                {/* Scope & Deliverables */}
                <AccordionCard
                    title="Scope & Deliverables"
                    subtitle={`${quoteData.scope.length} items`}
                    icon={<ListChecks size={20} weight="bold" />}
                    isExpanded={expandedSection === 'scope'}
                    onToggle={() => toggleSection('scope')}
                >
                    <div className="space-y-3">
                        {quoteData.scope.map((item, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={item}
                                    onChange={(e) => updateScopeItem(i, e.target.value)}
                                    className="flex-1 rounded-xl bg-neutral-100 px-4 py-3 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                />
                                <button
                                    onClick={() => removeScopeItem(i)}
                                    className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"
                                >
                                    <Trash size={18} className="text-red-500" />
                                </button>
                            </div>
                        ))}
                        <button
                            onClick={addScopeItem}
                            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border-2 border-dashed border-neutral-300 text-neutral-500"
                        >
                            <Plus size={18} />
                            <span className="text-[14px]">Add Deliverable</span>
                        </button>
                        <RegenerateButton label="Regenerate Deliverables" />
                    </div>
                </AccordionCard>

                {/* Pricing */}
                <AccordionCard
                    title="Pricing"
                    subtitle={`$${calculateTotal().toLocaleString()}`}
                    icon={<CurrencyDollar size={20} weight="bold" />}
                    isExpanded={expandedSection === 'pricing'}
                    onToggle={() => toggleSection('pricing')}
                >
                    <div className="space-y-4">
                        {quoteData.pricing.map((item, i) => (
                            <div key={i} className="bg-neutral-100 rounded-xl p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <input
                                        type="text"
                                        value={item.label}
                                        onChange={(e) => updatePricingItem(i, 'label', e.target.value)}
                                        className="text-[16px] font-medium text-neutral-900 bg-transparent focus:outline-none border-b border-transparent focus:border-brand-primary"
                                    />
                                    <button
                                        onClick={() => removePricingItem(i)}
                                        className="p-2 rounded-lg bg-red-50"
                                    >
                                        <Trash size={16} className="text-red-500" />
                                    </button>
                                </div>
                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label className="text-[12px] text-neutral-500 block mb-1">Hours</label>
                                        <input
                                            type="number"
                                            value={item.hours}
                                            onChange={(e) => updatePricingItem(i, 'hours', Number(e.target.value))}
                                            className="w-full rounded-lg bg-white px-3 py-2 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[12px] text-neutral-500 block mb-1">Rate ($/hr)</label>
                                        <input
                                            type="number"
                                            value={item.rate}
                                            onChange={(e) => updatePricingItem(i, 'rate', Number(e.target.value))}
                                            className="w-full rounded-lg bg-white px-3 py-2 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[12px] text-neutral-500 block mb-1">Amount</label>
                                        <div className="w-full rounded-lg bg-white/50 px-3 py-2 text-[15px] font-medium text-neutral-900">
                                            ${item.amount.toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button
                            onClick={addPricingItem}
                            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border-2 border-dashed border-neutral-300 text-neutral-500"
                        >
                            <Plus size={18} />
                            <span className="text-[14px]">Add Line Item</span>
                        </button>

                        {/* Total */}
                        <div className="flex items-center justify-between py-3 border-t border-neutral-200">
                            <span className="text-[16px] font-medium text-neutral-700">Total</span>
                            <span className="text-[24px] font-semibold text-neutral-900">
                                ${calculateTotal().toLocaleString()}
                            </span>
                        </div>

                        <RegenerateButton label="Regenerate Pricing" />
                    </div>
                </AccordionCard>

                {/* Timeline */}
                <AccordionCard
                    title="Timeline & Delivery"
                    subtitle={quoteData.timeline.duration}
                    icon={<Clock size={20} weight="bold" />}
                    isExpanded={expandedSection === 'timeline'}
                    onToggle={() => toggleSection('timeline')}
                >
                    <div className="space-y-4">
                        <InputField
                            label="Estimated Duration"
                            value={quoteData.timeline.duration}
                            onChange={(v) => setQuoteData(prev => ({
                                ...prev,
                                timeline: { ...prev.timeline, duration: v }
                            }))}
                        />
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-3">Milestones</label>
                            <div className="space-y-2">
                                {quoteData.timeline.milestones.map((m, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={m.name}
                                            onChange={(e) => {
                                                const newMilestones = [...quoteData.timeline.milestones];
                                                newMilestones[i] = { ...m, name: e.target.value };
                                                setQuoteData(prev => ({
                                                    ...prev,
                                                    timeline: { ...prev.timeline, milestones: newMilestones }
                                                }));
                                            }}
                                            className="flex-1 rounded-xl bg-neutral-100 px-4 py-3 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                        />
                                        <div className="flex items-center gap-1 bg-neutral-100 rounded-xl px-3 py-3">
                                            <input
                                                type="number"
                                                value={m.days}
                                                onChange={(e) => {
                                                    const newMilestones = [...quoteData.timeline.milestones];
                                                    newMilestones[i] = { ...m, days: Number(e.target.value) };
                                                    setQuoteData(prev => ({
                                                        ...prev,
                                                        timeline: { ...prev.timeline, milestones: newMilestones }
                                                    }));
                                                }}
                                                className="w-12 bg-transparent text-center text-[15px] text-neutral-900 focus:outline-none"
                                            />
                                            <span className="text-[13px] text-neutral-500">days</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </AccordionCard>

                {/* Payment Terms */}
                <AccordionCard
                    title="Payment Terms"
                    subtitle={`${quoteData.payment.deposit}% upfront`}
                    icon={<CreditCard size={20} weight="bold" />}
                    isExpanded={expandedSection === 'payment'}
                    onToggle={() => toggleSection('payment')}
                >
                    <div className="space-y-5">
                        {/* Deposit Percentage */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-3">Deposit Percentage</label>
                            <div className="flex gap-2">
                                {[0, 25, 50, 75, 100].map((pct) => (
                                    <button
                                        key={pct}
                                        onClick={() => updatePayment('deposit', pct)}
                                        className={`flex-1 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                                            quoteData.payment.deposit === pct
                                                ? 'bg-brand-primary text-white'
                                                : 'bg-neutral-100 text-neutral-700'
                                        }`}
                                    >
                                        {pct}%
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Payment Split Visual */}
                        <div className="flex gap-3">
                            <div className="flex-1 bg-brand-50 rounded-xl p-4">
                                <span className="text-[13px] text-brand-600 block">Deposit Due</span>
                                <span className="text-[20px] font-medium text-brand-700">
                                    ${(calculateTotal() * quoteData.payment.deposit / 100).toLocaleString()}
                                </span>
                                <span className="text-[12px] text-brand-500 block mt-1">Before starting</span>
                            </div>
                            <div className="flex-1 bg-neutral-100 rounded-xl p-4">
                                <span className="text-[13px] text-neutral-500 block">On Completion</span>
                                <span className="text-[20px] font-medium text-neutral-800">
                                    ${(calculateTotal() * quoteData.payment.dueOnCompletion / 100).toLocaleString()}
                                </span>
                                <span className="text-[12px] text-neutral-400 block mt-1">Upon delivery</span>
                            </div>
                        </div>

                        {/* Due Date */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-3">Payment Due</label>
                            <div className="flex gap-2">
                                {[
                                    { value: 'immediate', label: 'Immediate' },
                                    { value: 'net7', label: 'Net 7' },
                                    { value: 'net14', label: 'Net 14' },
                                    { value: 'net30', label: 'Net 30' }
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => updatePayment('terms', opt.value === 'immediate' ? 'Due immediately upon delivery' : `Net ${opt.value.replace('net', '')} days after delivery`)}
                                        className={`flex-1 py-2.5 rounded-xl text-[14px] font-medium transition-colors ${
                                            quoteData.payment.terms.includes(opt.value.replace('net', '')) || (opt.value === 'immediate' && quoteData.payment.terms.includes('immediately'))
                                                ? 'bg-neutral-900 text-white'
                                                : 'bg-neutral-100 text-neutral-700'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Payment Methods */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-3">Accepted Payment Methods</label>
                            <div className="flex flex-wrap gap-2">
                                {['Bank Transfer', 'Credit Card', 'PayPal', 'Stripe', 'Apple Pay'].map((method) => (
                                    <button
                                        key={method}
                                        className="px-4 py-2 rounded-full text-[14px] bg-neutral-100 text-neutral-700 border-2 border-transparent hover:border-brand-primary transition-colors"
                                    >
                                        {method}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Late Payment Fee */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-3">Late Payment Fee</label>
                            <div className="flex gap-2">
                                {[
                                    { value: 0, label: 'None' },
                                    { value: 2, label: '2%' },
                                    { value: 5, label: '5%' },
                                    { value: 10, label: '10%' }
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        className="flex-1 py-2.5 rounded-xl text-[14px] font-medium bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors"
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                            <p className="text-[12px] text-neutral-400 mt-2">Applied weekly after due date</p>
                        </div>

                        {/* Custom Terms */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] font-medium text-neutral-600">Additional Terms (Optional)</label>
                            <textarea
                                placeholder="Any additional payment terms or notes..."
                                rows={3}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                            />
                        </div>
                    </div>
                </AccordionCard>

                {/* Market Intelligence - AI Generated */}
                <AccordionCard
                    title="Market Intelligence"
                    subtitle={`${quoteData.marketIntelligence.savingsPercent}% below market`}
                    icon={<ChartLineUp size={20} weight="bold" />}
                    isExpanded={expandedSection === 'market'}
                    onToggle={() => toggleSection('market')}
                >
                    <div className="space-y-4">
                        {/* AI Badge */}
                        <div className="flex items-center gap-2 mb-2">
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50">
                                <Sparkle size={14} weight="fill" className="text-brand-primary" />
                                <span className="text-[11px] font-medium text-brand-600">AI Generated via Perplexity</span>
                            </div>
                        </div>

                        {/* Price Comparison */}
                        <div className="bg-neutral-100 rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex flex-col">
                                    <span className="text-[12px] text-neutral-500">Your Price</span>
                                    <span className="text-[24px] font-medium text-neutral-900">${quoteData.marketIntelligence.yourPrice.toLocaleString()}</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[12px] text-neutral-500">Market Avg</span>
                                    <span className="text-[18px] text-neutral-500 line-through">${quoteData.marketIntelligence.marketAverage.toLocaleString()}</span>
                                </div>
                                <div className="px-3 py-1.5 rounded-full bg-green-100">
                                    <span className="text-[14px] font-medium text-green-700">{quoteData.marketIntelligence.savingsPercent}% below</span>
                                </div>
                            </div>

                            {/* Price Range Bar */}
                            <div className="relative h-2 rounded-full bg-gradient-to-r from-green-200 via-yellow-200 to-red-200 mb-2">
                                <div
                                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-brand-primary border-2 border-white shadow"
                                    style={{
                                        left: `${((quoteData.marketIntelligence.yourPrice - quoteData.marketIntelligence.marketLow) / (quoteData.marketIntelligence.marketHigh - quoteData.marketIntelligence.marketLow)) * 100}%`
                                    }}
                                />
                            </div>
                            <div className="flex justify-between text-[11px] text-neutral-400">
                                <span>${quoteData.marketIntelligence.marketLow.toLocaleString()}</span>
                                <span>${quoteData.marketIntelligence.marketHigh.toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Price Trends */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-2">Market Rate Research</label>
                            <div className="space-y-2">
                                {quoteData.marketIntelligence.priceTrends.map((trend, i) => (
                                    <div key={i} className="flex items-center justify-between py-2 px-3 bg-neutral-50 rounded-lg">
                                        <span className="text-[14px] text-neutral-700">{trend.category}</span>
                                        <span className="text-[14px] text-neutral-500">${trend.lowRange.toLocaleString()} - ${trend.highRange.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Specialty Points - Editable */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-2">Your Edge & Specialty</label>
                            <div className="space-y-2">
                                {quoteData.marketIntelligence.specialtyPoints.map((point, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-brand-primary flex-shrink-0" />
                                        <input
                                            type="text"
                                            value={point}
                                            onChange={(e) => {
                                                const newPoints = [...quoteData.marketIntelligence.specialtyPoints];
                                                newPoints[i] = e.target.value;
                                                setQuoteData(prev => ({
                                                    ...prev,
                                                    marketIntelligence: { ...prev.marketIntelligence, specialtyPoints: newPoints }
                                                }));
                                            }}
                                            className="flex-1 text-[14px] text-neutral-700 bg-transparent border-b border-transparent focus:border-brand-primary/30 focus:outline-none py-1"
                                        />
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={() => {
                                    setQuoteData(prev => ({
                                        ...prev,
                                        marketIntelligence: {
                                            ...prev.marketIntelligence,
                                            specialtyPoints: [...prev.marketIntelligence.specialtyPoints, 'New specialty point']
                                        }
                                    }));
                                }}
                                className="flex items-center gap-1.5 mt-2 text-[13px] text-brand-primary"
                            >
                                <Plus size={14} />
                                Add point
                            </button>
                        </div>

                        {/* Client Context */}
                        <div className="bg-brand-50 rounded-xl p-4">
                            <span className="text-[12px] font-medium text-brand-600 block mb-2">Client Context</span>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <span className="text-[11px] text-brand-500">Industry</span>
                                    <input
                                        type="text"
                                        value={quoteData.marketIntelligence.clientContext.industry}
                                        onChange={(e) => setQuoteData(prev => ({
                                            ...prev,
                                            marketIntelligence: {
                                                ...prev.marketIntelligence,
                                                clientContext: { ...prev.marketIntelligence.clientContext, industry: e.target.value }
                                            }
                                        }))}
                                        className="w-full text-[14px] font-medium text-brand-700 bg-transparent border-b border-brand-200 focus:border-brand-primary focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <span className="text-[11px] text-brand-500">Company Stage</span>
                                    <input
                                        type="text"
                                        value={quoteData.marketIntelligence.clientContext.companyStage}
                                        onChange={(e) => setQuoteData(prev => ({
                                            ...prev,
                                            marketIntelligence: {
                                                ...prev.marketIntelligence,
                                                clientContext: { ...prev.marketIntelligence.clientContext, companyStage: e.target.value }
                                            }
                                        }))}
                                        className="w-full text-[14px] font-medium text-brand-700 bg-transparent border-b border-brand-200 focus:border-brand-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                            <p className="text-[12px] text-brand-500 mt-2">{quoteData.marketIntelligence.clientContext.contextNote}</p>
                        </div>

                        <RegenerateButton label="Regenerate Market Intelligence" />
                    </div>
                </AccordionCard>

                {/* Service Agreement - AI Generated */}
                <AccordionCard
                    title="Service Agreement"
                    subtitle={quoteData.agreement.documentTitle}
                    icon={<FileText size={20} weight="bold" />}
                    isExpanded={expandedSection === 'agreement'}
                    onToggle={() => toggleSection('agreement')}
                >
                    <div className="space-y-4">
                        {/* AI Badge */}
                        <div className="flex items-center gap-2 mb-2">
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50">
                                <Sparkle size={14} weight="fill" className="text-brand-primary" />
                                <span className="text-[11px] font-medium text-brand-600">AI Generated Contract</span>
                            </div>
                        </div>

                        {/* Document Preview */}
                        <div className="flex items-center justify-between bg-neutral-100 rounded-xl p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-brand-primary/10 flex items-center justify-center">
                                    <FileText size={20} className="text-brand-primary" />
                                </div>
                                <div>
                                    <span className="text-[15px] font-medium text-neutral-900 block">{quoteData.agreement.documentTitle}</span>
                                    <span className="text-[12px] text-neutral-500">PDF • Ready to send</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-sm">
                                    <Download size={18} className="text-neutral-600" />
                                </button>
                                <button className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-sm">
                                    <ShareNetwork size={18} className="text-neutral-600" />
                                </button>
                            </div>
                        </div>

                        {/* Key Terms */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-2">Key Terms</label>
                            <div className="space-y-2">
                                {quoteData.agreement.keyTerms.map((term, i) => (
                                    <div key={i} className="flex items-start gap-2">
                                        <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                                        <input
                                            type="text"
                                            value={term}
                                            onChange={(e) => {
                                                const newTerms = [...quoteData.agreement.keyTerms];
                                                newTerms[i] = e.target.value;
                                                setQuoteData(prev => ({
                                                    ...prev,
                                                    agreement: { ...prev.agreement, keyTerms: newTerms }
                                                }));
                                            }}
                                            className="flex-1 text-[14px] text-neutral-700 bg-transparent border-b border-transparent focus:border-brand-primary/30 focus:outline-none py-0.5"
                                        />
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={() => {
                                    setQuoteData(prev => ({
                                        ...prev,
                                        agreement: {
                                            ...prev.agreement,
                                            keyTerms: [...prev.agreement.keyTerms, 'New term']
                                        }
                                    }));
                                }}
                                className="flex items-center gap-1.5 mt-2 text-[13px] text-brand-primary"
                            >
                                <Plus size={14} />
                                Add term
                            </button>
                        </div>

                        {/* Payment Schedule */}
                        <div>
                            <label className="text-[14px] font-medium text-neutral-600 block mb-2">Payment Schedule</label>
                            <div className="space-y-2">
                                {quoteData.agreement.paymentSchedule.map((schedule, i) => (
                                    <div key={i} className="flex items-center justify-between py-2 px-3 bg-neutral-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center">
                                                <span className="text-[12px] font-medium text-brand-primary">{schedule.percentage}%</span>
                                            </div>
                                            <div>
                                                <span className="text-[14px] text-neutral-800 block">{schedule.milestone}</span>
                                                <span className="text-[12px] text-neutral-500">{schedule.dueCondition}</span>
                                            </div>
                                        </div>
                                        <span className="text-[16px] font-medium text-neutral-900">${schedule.amount.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Policies */}
                        <div className="space-y-3">
                            <div>
                                <label className="text-[13px] font-medium text-neutral-600 block mb-1">Revision Policy</label>
                                <textarea
                                    value={quoteData.agreement.revisionPolicy}
                                    onChange={(e) => setQuoteData(prev => ({
                                        ...prev,
                                        agreement: { ...prev.agreement, revisionPolicy: e.target.value }
                                    }))}
                                    rows={2}
                                    className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[14px] text-neutral-900 resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                />
                            </div>
                            <div>
                                <label className="text-[13px] font-medium text-neutral-600 block mb-1">Cancellation Policy</label>
                                <textarea
                                    value={quoteData.agreement.cancellationPolicy}
                                    onChange={(e) => setQuoteData(prev => ({
                                        ...prev,
                                        agreement: { ...prev.agreement, cancellationPolicy: e.target.value }
                                    }))}
                                    rows={2}
                                    className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[14px] text-neutral-900 resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                />
                            </div>
                            <div>
                                <label className="text-[13px] font-medium text-neutral-600 block mb-1">Late Payment Policy</label>
                                <textarea
                                    value={quoteData.agreement.latePaymentPolicy}
                                    onChange={(e) => setQuoteData(prev => ({
                                        ...prev,
                                        agreement: { ...prev.agreement, latePaymentPolicy: e.target.value }
                                    }))}
                                    rows={2}
                                    className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[14px] text-neutral-900 resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                />
                            </div>
                        </div>

                        <RegenerateButton label="Regenerate Agreement" />
                    </div>
                </AccordionCard>

                {/* Spacer */}
                <div className="h-24" />
            </div>

            {/* Fixed Bottom Button */}
            <div
                className="flex-none bg-white border-t border-neutral-100 px-5 pt-4 relative z-50"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 80px)' }}
            >
                <button
                    onClick={handleSaveRequest}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-primary text-white"
                >
                    <Check size={20} weight="bold" />
                    <span className="text-[17px] font-medium">Save Request</span>
                </button>
            </div>
        </div>
    );
}

// Accordion Card Component
function AccordionCard({
    title,
    subtitle,
    icon,
    isExpanded,
    onToggle,
    children
}: {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    isExpanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-2xl mb-3 overflow-hidden shadow-sm">
            <button
                onClick={onToggle}
                className="w-full flex items-center justify-between px-4 py-4"
            >
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isExpanded ? 'bg-brand-primary text-white' : 'bg-neutral-100 text-neutral-600'}`}>
                        {icon}
                    </div>
                    <div className="flex flex-col items-start">
                        <span className="text-[16px] font-medium text-neutral-900">{title}</span>
                        <span className="text-[13px] text-neutral-500">{subtitle}</span>
                    </div>
                </div>
                <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <CaretDown size={20} className="text-neutral-400" />
                </motion.div>
            </button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 pb-4 pt-2 border-t border-neutral-100">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// Input Field Component
function InputField({
    label,
    value,
    onChange,
    placeholder
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="flex flex-col gap-2">
            <label className="text-[14px] font-medium text-neutral-600">{label}</label>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
        </div>
    );
}

// Regenerate Button Component
function RegenerateButton({ label }: { label: string }) {
    const [isRegenerating, setIsRegenerating] = useState(false);

    const handleRegenerate = () => {
        haptic.medium();
        setIsRegenerating(true);
        // Simulate AI regeneration
        setTimeout(() => setIsRegenerating(false), 2000);
    };

    return (
        <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-brand-50 text-brand-600"
        >
            {isRegenerating ? (
                <>
                    <motion.div
                        className="w-4 h-4 border-2 border-brand-primary/30 border-t-brand-primary rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                    />
                    <span className="text-[14px] font-medium">Regenerating...</span>
                </>
            ) : (
                <>
                    <Sparkle size={18} weight="fill" />
                    <span className="text-[14px] font-medium">{label}</span>
                </>
            )}
        </button>
    );
}

export default FreelancerEdit;
