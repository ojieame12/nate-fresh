"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    TextInput,
    SelectInput,
    ChipSelector,
    VoiceRecorder
} from "../components/SetupComponents";
import {
    ArrowLeft,
    ArrowRight,
    Check
} from "@phosphor-icons/react";

type PhotographyFormData = {
    sessionType: string;
    clientStage: string;
    eventDescription: string;
    eventVoiceNote: Blob | null;
    eventVoiceDuration: number;
    eventDate: string;
    location: string;
    specialRequirements: string;
};

const TOTAL_STEPS = 4;

function PhotographySetup() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<PhotographyFormData>({
        sessionType: '',
        clientStage: '',
        eventDescription: '',
        eventVoiceNote: null,
        eventVoiceDuration: 0,
        eventDate: '',
        location: '',
        specialRequirements: ''
    });

    const updateForm = (field: keyof PhotographyFormData, value: string | Blob | number | null) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleBack = () => {
        if (step === 0) {
            navigate('/new-request');
        } else {
            setStep(s => s - 1);
        }
    };

    const handleNext = () => {
        if (step < TOTAL_STEPS - 1) {
            setStep(s => s + 1);
        } else {
            // Navigate to preview with form data for AI generation
            navigate('/photography-preview', { state: { formData } });
        }
    };

    const canProceed = () => {
        switch (step) {
            case 0: return formData.sessionType !== '';
            case 1: return formData.eventDescription !== '' || formData.eventVoiceNote !== null;
            case 2: return formData.clientStage !== '';
            case 3: return formData.eventDate !== '';
            default: return false;
        }
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <Step0SessionType
                        value={formData.sessionType}
                        onChange={(v) => updateForm('sessionType', v)}
                    />
                );
            case 1:
                return (
                    <Step1EventDetails
                        description={formData.eventDescription}
                        onDescriptionChange={(v) => updateForm('eventDescription', v)}
                        onVoiceRecording={(blob, duration) => {
                            updateForm('eventVoiceNote', blob);
                            updateForm('eventVoiceDuration', duration);
                        }}
                    />
                );
            case 2:
                return (
                    <Step2ClientStage
                        stage={formData.clientStage}
                        onStageChange={(v) => updateForm('clientStage', v)}
                    />
                );
            case 3:
                return (
                    <Step3Schedule
                        eventDate={formData.eventDate}
                        location={formData.location}
                        requirements={formData.specialRequirements}
                        onDateChange={(v) => updateForm('eventDate', v)}
                        onLocationChange={(v) => updateForm('location', v)}
                        onRequirementsChange={(v) => updateForm('specialRequirements', v)}
                    />
                );
            default:
                return null;
        }
    };

    const getStepTitle = () => {
        switch (step) {
            case 0: return "What type of shoot?";
            case 1: return "Tell me about it";
            case 2: return "Client stage";
            case 3: return "When & where?";
            default: return "";
        }
    };

    const getStepSubtitle = () => {
        switch (step) {
            case 0: return "Select your photography session type";
            case 1: return "Describe the event or session";
            case 2: return "How did this client find you?";
            case 3: return "Event date and location details";
            default: return "";
        }
    };

    return (
        <div className="fixed inset-0 flex flex-col bg-white">
            {/* Header */}
            <div className="flex-none px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={handleBack}
                        className="w-10 h-10 rounded-xl bg-neutral-50 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <div className="flex items-center gap-1.5">
                        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                            <div
                                key={i}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                    i <= step ? 'bg-brand-primary w-6' : 'bg-neutral-200 w-4'
                                }`}
                            />
                        ))}
                    </div>
                    <div className="w-10" />
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-5">
                <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                    {getStepTitle()}
                </h1>
                <p className="text-[16px] font-light text-neutral-400 mb-6">
                    {getStepSubtitle()}
                </p>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                    >
                        {renderStep()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Fixed Bottom Button */}
            <div className="flex-none px-5 pt-4 bg-white border-t border-neutral-100" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}>
                <button
                    onClick={handleNext}
                    disabled={!canProceed()}
                    className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-[17px] font-medium transition-colors ${
                        canProceed()
                            ? step === TOTAL_STEPS - 1
                                ? 'bg-brand-primary text-white'
                                : 'bg-neutral-900 text-white'
                            : 'bg-neutral-100 text-neutral-400'
                    }`}
                >
                    {step === TOTAL_STEPS - 1 ? 'Generate Quote' : 'Continue'}
                    {step === TOTAL_STEPS - 1 ? <Check size={20} weight="bold" /> : <ArrowRight size={20} />}
                </button>
            </div>
        </div>
    );
}

// Step 0: Session Type
function Step0SessionType({
    value,
    onChange
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    const sessionTypes = [
        { value: 'wedding', label: 'Wedding' },
        { value: 'engagement', label: 'Engagement' },
        { value: 'portrait', label: 'Portrait Session' },
        { value: 'family', label: 'Family Session' },
        { value: 'corporate', label: 'Corporate Headshots' },
        { value: 'event', label: 'Event Coverage' },
        { value: 'product', label: 'Product Photography' },
        { value: 'real_estate', label: 'Real Estate' },
        { value: 'other', label: 'Other' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <SelectInput
                label="Session type"
                options={sessionTypes}
                value={value}
                onChange={onChange}
                placeholder="Select session type"
            />
        </div>
    );
}

// Step 1: Event Details
function Step1EventDetails({
    description,
    onDescriptionChange,
    onVoiceRecording
}: {
    description: string;
    onDescriptionChange: (value: string) => void;
    onVoiceRecording: (blob: Blob, duration: number) => void;
}) {
    return (
        <div className="flex flex-col gap-6 mt-4">
            <VoiceRecorder
                label="Describe the shoot (voice)"
                onRecordingComplete={onVoiceRecording}
            />
            <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-neutral-200" />
                <span className="text-[12px] text-neutral-400 uppercase">or type it</span>
                <div className="flex-1 h-px bg-neutral-200" />
            </div>
            <TextInput
                label="Event/Session details"
                placeholder="Tell me about the event, venue, style preferences, number of guests..."
                value={description}
                onChange={onDescriptionChange}
                multiline
            />
        </div>
    );
}

// Step 2: Client Stage
function Step2ClientStage({
    stage,
    onStageChange
}: {
    stage: string;
    onStageChange: (value: string) => void;
}) {
    const stages = [
        { value: 'new_lead', label: 'New Lead' },
        { value: 'referral', label: 'Referral' },
        { value: 'returning', label: 'Returning Client' },
        { value: 'social_media', label: 'Social Media' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <ChipSelector
                label="How did they find you?"
                options={stages}
                value={stage}
                onChange={onStageChange}
            />
            <p className="text-[13px] text-neutral-400">
                This helps us tailor the quote appropriately.
                Returning clients and referrals might get special pricing.
            </p>
        </div>
    );
}

// Step 3: Schedule & Location
function Step3Schedule({
    eventDate,
    location,
    requirements,
    onDateChange,
    onLocationChange,
    onRequirementsChange
}: {
    eventDate: string;
    location: string;
    requirements: string;
    onDateChange: (value: string) => void;
    onLocationChange: (value: string) => void;
    onRequirementsChange: (value: string) => void;
}) {
    const dateOptions = [
        { value: 'within_month', label: 'Within a month' },
        { value: '1_3_months', label: '1-3 months' },
        { value: '3_6_months', label: '3-6 months' },
        { value: '6_plus_months', label: '6+ months' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <ChipSelector
                label="When is the event/session?"
                options={dateOptions}
                value={eventDate}
                onChange={onDateChange}
            />
            <TextInput
                label="Location"
                placeholder="Venue name, city, or general area..."
                value={location}
                onChange={onLocationChange}
            />
            <TextInput
                label="Special requirements (optional)"
                placeholder="Specific shots needed, style preferences, additional services..."
                value={requirements}
                onChange={onRequirementsChange}
                multiline
            />
        </div>
    );
}

export default PhotographySetup;
