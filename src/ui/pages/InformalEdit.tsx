"use client";

import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Check,
    User,
    Phone,
    MapPin,
    CurrencyDollar,
    Clock,
    CalendarBlank,
    Microphone,
    VideoCamera,
    Trash
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { MediaPicker } from "../components/SetupComponents";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

function InformalEdit() {
    const navigate = useNavigate();
    const location = useLocation();

    // Get data from navigation state
    const initialFormData = location.state?.formData || {};
    const initialInvoiceData = location.state?.invoiceData || {};

    // Editable state
    const [clientName, setClientName] = useState(initialFormData.clientName || "Mrs. Johnson");
    const [clientPhone, setClientPhone] = useState(initialFormData.clientPhone || "+1 555 234 5678");
    const [jobDescription, setJobDescription] = useState(initialFormData.jobDescription || "Deep cleaned the entire house including kitchen, bathrooms, bedrooms and living areas.");
    const [jobLocation, setJobLocation] = useState(initialFormData.location || "123 Oak Street, Apt 4B");
    const [hoursWorked, setHoursWorked] = useState(initialFormData.hoursWorked || "4");
    const [hourlyRate, setHourlyRate] = useState(String(initialInvoiceData.pricing?.hourlyRate || 35));
    const [frequency, setFrequency] = useState(initialFormData.frequency || "weekly");

    // Media state
    const [pitchVoice, setPitchVoice] = useState<Blob | null>(initialFormData.pitchVoice || null);
    const [pitchVoiceDuration, setPitchVoiceDuration] = useState(initialFormData.pitchVoiceDuration || 0);
    const [pitchMediaUrl, setPitchMediaUrl] = useState(initialFormData.pitchMediaUrl || "");
    const [pitchMediaType, setPitchMediaType] = useState<'video' | 'photo' | undefined>(
        initialFormData.pitchMediaType || undefined
    );

    const frequencyOptions = [
        { value: 'one_time', label: 'One-time' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'biweekly', label: 'Bi-weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'as_needed', label: 'As needed' }
    ];

    const calculateTotal = () => {
        const hours = parseFloat(hoursWorked) || 0;
        const rate = parseFloat(hourlyRate) || 0;
        return hours * rate;
    };

    const handleSave = () => {
        haptic.medium();

        const updatedFormData = {
            ...initialFormData,
            clientName,
            clientPhone,
            jobDescription,
            location: jobLocation,
            hoursWorked,
            frequency,
            pitchVoice,
            pitchVoiceDuration,
            pitchMediaUrl,
            pitchMediaType
        };

        const updatedInvoiceData = {
            ...initialInvoiceData,
            client: { name: clientName, phone: clientPhone },
            service: { ...initialInvoiceData.service, description: jobDescription, location: jobLocation },
            pricing: {
                ...initialInvoiceData.pricing,
                hoursWorked: parseFloat(hoursWorked) || 0,
                hourlyRate: parseFloat(hourlyRate) || 0,
                total: calculateTotal()
            }
        };

        navigate('/informal-preview', {
            state: {
                formData: updatedFormData,
                invoiceData: updatedInvoiceData,
                saved: true
            }
        });
    };

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[17px] font-medium text-neutral-900">Edit Invoice</span>
                    <div className="w-10" />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-6">
                {/* Client Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Client Details
                    </h3>
                    <div className="bg-white rounded-2xl p-4 space-y-4">
                        <div>
                            <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                <User size={16} />
                                Client Name
                            </label>
                            <input
                                type="text"
                                value={clientName}
                                onChange={(e) => setClientName(e.target.value)}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                            />
                        </div>
                        <div>
                            <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                <Phone size={16} />
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                value={clientPhone}
                                onChange={(e) => setClientPhone(e.target.value)}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                            />
                        </div>
                    </div>
                </div>

                {/* Work Description Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Work Details
                    </h3>
                    <div className="bg-white rounded-2xl p-4 space-y-4">
                        <div>
                            <label className="text-[14px] text-neutral-500 mb-2 block">
                                Description
                            </label>
                            <textarea
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                rows={4}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 resize-none"
                            />
                        </div>
                        <div>
                            <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                <MapPin size={16} />
                                Location
                            </label>
                            <input
                                type="text"
                                value={jobLocation}
                                onChange={(e) => setJobLocation(e.target.value)}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                            />
                        </div>
                    </div>
                </div>

                {/* Pricing Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Pricing
                    </h3>
                    <div className="bg-white rounded-2xl p-4 space-y-4">
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                    <Clock size={16} />
                                    Hours Worked
                                </label>
                                <input
                                    type="number"
                                    value={hoursWorked}
                                    onChange={(e) => setHoursWorked(e.target.value)}
                                    className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                    <CurrencyDollar size={16} />
                                    Rate per Hour
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">$</span>
                                    <input
                                        type="number"
                                        value={hourlyRate}
                                        onChange={(e) => setHourlyRate(e.target.value)}
                                        className="w-full rounded-xl bg-neutral-100 pl-8 pr-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                            <span className="text-[15px] font-medium text-neutral-700">Total</span>
                            <span className="text-[24px] font-semibold text-neutral-900">
                                ${calculateTotal().toLocaleString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Frequency Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Schedule
                    </h3>
                    <div className="bg-white rounded-2xl p-4">
                        <div className="flex flex-wrap gap-2">
                            {frequencyOptions.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => { haptic.light(); setFrequency(opt.value); }}
                                    className={`px-4 py-2 rounded-full text-[14px] font-medium transition-colors ${
                                        frequency === opt.value
                                            ? 'bg-brand-primary text-white'
                                            : 'bg-neutral-100 text-neutral-700'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Pitch Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Your Pitch
                    </h3>
                    <div className="bg-white rounded-2xl p-4">
                        <MediaPicker
                            onVoiceRecording={(blob, duration) => {
                                setPitchVoice(blob);
                                setPitchVoiceDuration(duration);
                            }}
                            onMediaSelect={(url, type) => {
                                setPitchMediaUrl(url);
                                setPitchMediaType(type);
                            }}
                            voiceRecording={pitchVoice}
                            voiceDuration={pitchVoiceDuration}
                            mediaUrl={pitchMediaUrl}
                            mediaType={pitchMediaType}
                            label="Update your voice or video pitch"
                        />
                    </div>
                </div>

                {/* Spacer */}
                <div className="h-24" />
            </div>

            {/* Fixed Bottom Button */}
            <div
                className="flex-none bg-white border-t border-neutral-100 px-5 pt-4"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
            >
                <button
                    onClick={handleSave}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-primary text-white"
                >
                    <Check size={20} weight="bold" />
                    <span className="text-[17px] font-medium">Save Changes</span>
                </button>
            </div>
        </div>
    );
}

export default InformalEdit;
