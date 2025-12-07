import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useOnboardingStore } from "./store";
import { staggerContainer, fadeUpItem, scaleIn } from "./OnboardingLayout";
import { useKeyboardAware } from "../hooks/useKeyboardAware";
import { CaretDown, Check } from "@phosphor-icons/react";
import { getApiUrl } from "../../lib/api";

// Common countries with currencies
const COUNTRIES = [
    { code: "ZA", name: "South Africa", currency: "ZAR", flag: "🇿🇦" },
    { code: "NG", name: "Nigeria", currency: "NGN", flag: "🇳🇬" },
    { code: "KE", name: "Kenya", currency: "KES", flag: "🇰🇪" },
    { code: "GH", name: "Ghana", currency: "GHS", flag: "🇬🇭" },
    { code: "US", name: "United States", currency: "USD", flag: "🇺🇸" },
    { code: "GB", name: "United Kingdom", currency: "GBP", flag: "🇬🇧" },
    { code: "CA", name: "Canada", currency: "CAD", flag: "🇨🇦" },
    { code: "AU", name: "Australia", currency: "AUD", flag: "🇦🇺" },
    { code: "DE", name: "Germany", currency: "EUR", flag: "🇩🇪" },
    { code: "FR", name: "France", currency: "EUR", flag: "🇫🇷" },
    { code: "IN", name: "India", currency: "INR", flag: "🇮🇳" },
    { code: "AE", name: "UAE", currency: "AED", flag: "🇦🇪" },
];

function IdentityStep() {
    const { nextStep, prevStep, updateProfile, profile } = useOnboardingStore();
    const [name, setName] = useState(profile.identity?.name || "");
    const [selectedCountry, setSelectedCountry] = useState<typeof COUNTRIES[0] | null>(null);
    const [showCountryPicker, setShowCountryPicker] = useState(false);
    const [nameFocused, setNameFocused] = useState(false);

    useKeyboardAware();

    // Try to parse name from email on mount
    useEffect(() => {
        if (!name) {
            const email = localStorage.getItem("onboarding_email");
            if (email) {
                const namePart = email.split("@")[0];
                const cleanName = namePart
                    .replace(/[._-]/g, " ")
                    .split(" ")
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(" ");
                if (cleanName.length > 2) {
                    setName(cleanName);
                }
            }
        }
    }, []);

    const canProceed = name.trim().length > 1 && selectedCountry !== null;

    // Fire-and-forget logo generation - runs async while user does voice prompts
    const triggerLogoGeneration = async (userName: string) => {
        try {
            const response = await fetch(getApiUrl('/api/branding/generate-logo'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: userName }),
            });

            if (response.ok) {
                const data = await response.json();
                // Update profile with generated logo URL when ready
                if (data.logoUrl || data.svgContent) {
                    updateProfile({
                        visualIdentity: {
                            ...profile.visualIdentity,
                            logo: {
                                ...profile.visualIdentity.logo,
                                mode: 'generated',
                                text: userName,
                                url: data.logoUrl || undefined,
                            },
                        },
                    });
                    console.log('Logo generated:', data.logoUrl);
                }
            }
        } catch (err) {
            // Silent fail - logo generation is optional
            console.log('Logo generation skipped:', err);
        }
    };

    const handleNext = () => {
        // Skip validation for frontend testing
        nextStep();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && canProceed) {
            handleNext();
        }
    };

    const showFloatingLabel = nameFocused || name.length > 0;

    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-full mobile:w-full mobile:rounded-none mobile:border-none mobile:p-0">
            <div className="flex w-144 h-full flex-col items-center gap-2 rounded-custom-corner-3 bg-white mobile:w-full mobile:h-full mobile:rounded-none">
                <motion.div
                    className="onboarding-step flex w-full h-full flex-col items-start justify-between rounded-custom-corner-3 bg-white px-10 pt-10 pb-11 mobile:px-6 mobile:pt-8 mobile:pb-10 mobile:rounded-none"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                >
                    {/* Top Section */}
                    <div className="flex w-full flex-col items-start gap-6">
                        {/* Back Button */}
                        <motion.button
                            variants={fadeUpItem}
                            onClick={prevStep}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-10 h-10 flex items-center justify-center cursor-pointer"
                        >
                            <img
                                className="w-6 h-6"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764696086/uploads/13740/i3xno6zbpugjfnvnbwqq.svg"
                                alt="Back"
                            />
                        </motion.button>

                        {/* Profile Icon Badge */}
                        <motion.div
                            variants={scaleIn}
                            className="flex flex-col items-start gap-6 rounded-custom-corner-2 bg-brand-50 px-4 py-4 mobile:px-2 mobile:py-2"
                        >
                            <img
                                className="flex-none h-8 w-8"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764772935/uploads/13740/nrdftve9fgjoufik7iiv.svg"
                                alt="Profile"
                            />
                        </motion.div>

                        {/* Title & Subtitle */}
                        <motion.div
                            variants={fadeUpItem}
                            className="flex flex-col items-start justify-center gap-3 pr-12 mobile:pr-5"
                        >
                            <span className="font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:text-[32px]">
                                Quick intro
                            </span>
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[300] leading-[24px] text-[#8a898bff] mobile:text-[18px]">
                                We'll use this to personalize your quotes
                            </span>
                        </motion.div>

                        {/* Name Input */}
                        <motion.div variants={fadeUpItem} className="relative w-full">
                            <motion.input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onFocus={() => setNameFocused(true)}
                                onBlur={() => setNameFocused(false)}
                                onKeyDown={handleKeyDown}
                                animate={{
                                    borderColor: nameFocused ? "#7A1C9F" : "#d4d4d4",
                                }}
                                transition={{ duration: 0.2 }}
                                className="w-full h-14 px-4 pt-4 pb-2 rounded-xl border-2 bg-white text-[17px] font-['SF_Compact_Rounded'] font-[400] text-[#171717] outline-none"
                            />
                            <motion.label
                                animate={{
                                    top: showFloatingLabel ? 0 : "50%",
                                    y: showFloatingLabel ? "-50%" : "-50%",
                                    fontSize: showFloatingLabel ? "13px" : "17px",
                                    color: "#8a898b",
                                }}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                                className="absolute left-4 pointer-events-none font-['SF_Compact_Rounded'] bg-white px-1"
                            >
                                Your Name
                            </motion.label>
                        </motion.div>

                        {/* Country Selector */}
                        <motion.div variants={fadeUpItem} className="w-full">
                            <button
                                onClick={() => setShowCountryPicker(true)}
                                className="w-full h-14 px-4 rounded-xl border-2 border-[#d4d4d4] bg-white flex items-center justify-between"
                            >
                                <span className={`font-['SF_Compact_Rounded'] text-[17px] ${selectedCountry ? 'text-[#171717]' : 'text-[#8a898b]'}`}>
                                    {selectedCountry ? (
                                        <span className="flex items-center gap-3">
                                            <span className="text-2xl">{selectedCountry.flag}</span>
                                            {selectedCountry.name}
                                            <span className="text-[#8a898b] text-sm">({selectedCountry.currency})</span>
                                        </span>
                                    ) : (
                                        "Select your country"
                                    )}
                                </span>
                                <CaretDown size={20} className="text-[#8a898b]" />
                            </button>
                        </motion.div>
                    </div>

                    {/* Bottom Section - Next Button */}
                    <motion.div
                        variants={fadeUpItem}
                        className="flex w-full flex-col items-center gap-5 keyboard-aware"
                    >
                        <motion.button
                            onClick={handleNext}
                            disabled={false}
                            whileHover={canProceed ? { scale: 1.02 } : {}}
                            whileTap={canProceed ? { scale: 0.98 } : {}}
                            animate={{
                                backgroundColor: canProceed ? "#171717" : "#d4d4d4",
                            }}
                            className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 px-4 py-5 mobile:px-4 mobile:py-4 cursor-pointer"
                        >
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-white mobile:text-[18px]">
                                Continue to Recording
                            </span>
                        </motion.button>
                    </motion.div>
                </motion.div>
            </div>

            {/* Country Picker Modal */}
            {showCountryPicker && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/30"
                    onClick={() => setShowCountryPicker(false)}
                >
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg bg-white rounded-t-3xl p-6 pb-10 max-h-[70vh] overflow-y-auto"
                    >
                        <h3 className="font-['SF_Compact_Rounded'] text-xl font-semibold text-neutral-900 mb-4">
                            Select your country
                        </h3>
                        <div className="space-y-2">
                            {COUNTRIES.map((country) => (
                                <button
                                    key={country.code}
                                    onClick={() => {
                                        setSelectedCountry(country);
                                        setShowCountryPicker(false);
                                    }}
                                    className={`w-full flex items-center justify-between p-4 rounded-xl transition-colors ${selectedCountry?.code === country.code
                                            ? 'bg-brand-50 border-2 border-brand-primary'
                                            : 'bg-neutral-50 hover:bg-neutral-100'
                                        }`}
                                >
                                    <span className="flex items-center gap-3 font-['SF_Compact_Rounded'] text-[17px] text-neutral-900">
                                        <span className="text-2xl">{country.flag}</span>
                                        {country.name}
                                        <span className="text-neutral-500 text-sm">({country.currency})</span>
                                    </span>
                                    {selectedCountry?.code === country.code && (
                                        <Check size={24} className="text-brand-primary" weight="bold" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
}

export default IdentityStep;
