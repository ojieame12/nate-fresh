import React, { useState } from "react";
import { motion } from "framer-motion";
import { useOnboardingStore } from "./store";
import { staggerContainer, fadeUpItem, scaleIn } from "./OnboardingLayout";
import { useKeyboardAware } from "../hooks/useKeyboardAware";
import { getApiUrl } from "../../lib/api";

function EmailStep() {
    const { nextStep, prevStep } = useOnboardingStore();
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [isFocused, setIsFocused] = useState(false);

    // Handle iOS keyboard visibility
    useKeyboardAware();

    const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleNext = async () => {
        // Skip validation for frontend testing
        nextStep();
        return;

        if (!isValidEmail(email)) {
            setError("Please enter a valid email address");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const response = await fetch(getApiUrl('/api/auth/send-otp'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to send verification code');
            }

            // Store email and temporary hash for verification
            localStorage.setItem("onboarding_email", email);
            if (data._otpHash) {
                localStorage.setItem("otp_hash", data._otpHash);
            }

            nextStep();
        } catch (err: any) {
            console.error('Send OTP error:', err);
            setError(err.message || "Failed to send verification code. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && isValidEmail(email)) {
            handleNext();
        }
    };

    const hasValue = email.length > 0;
    const showFloatingLabel = isFocused || hasValue;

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

                        {/* Email Icon Badge */}
                        <motion.div
                            variants={scaleIn}
                            className="flex flex-col items-start gap-6 rounded-custom-corner-2 bg-brand-50 px-4 py-4 mobile:px-2 mobile:py-2"
                        >
                            <img
                                className="flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764696238/uploads/13740/dbtonsqo5m2wvhkecmo4.svg"
                                alt="Email"
                            />
                        </motion.div>

                        {/* Title & Subtitle */}
                        <motion.div
                            variants={fadeUpItem}
                            className="flex flex-col items-start justify-center gap-3 pr-12 mobile:flex-col mobile:flex-nowrap mobile:gap-4 mobile:pl-0 mobile:pr-5 mobile:py-0"
                        >
                            <span className="font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[32px] mobile:font-[500] mobile:leading-[36px] mobile:tracking-tight mobile:text-[#2b0934ff]">
                                Continue with Email
                            </span>
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[300] leading-[24px] text-[#8a898bff] mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[300] mobile:leading-[20px] mobile:tracking-normal">
                                Sign in or Sign Up with your email
                            </span>
                        </motion.div>

                        {/* Floating Label Email Input */}
                        <motion.div variants={fadeUpItem} className="relative w-full">
                            <motion.input
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setError("");
                                }}
                                onFocus={() => setIsFocused(true)}
                                onBlur={() => setIsFocused(false)}
                                onKeyDown={handleKeyDown}
                                animate={{
                                    borderColor: isFocused ? "#7A1C9F" : "#d4d4d4",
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
                                Email Address
                            </motion.label>
                        </motion.div>

                        {/* Error Message */}
                        {error && (
                            <motion.span
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-red-500 text-sm font-medium"
                            >
                                {error}
                            </motion.span>
                        )}
                    </div>

                    {/* Bottom Section - Next Button */}
                    <motion.div
                        variants={fadeUpItem}
                        className="flex w-full flex-col items-center gap-5 mobile:flex-col mobile:flex-nowrap mobile:gap-4 keyboard-aware"
                    >
                        <motion.button
                            onClick={handleNext}
                            disabled={false}
                            whileHover={email.trim() ? { scale: 1.02 } : {}}
                            whileTap={email.trim() ? { scale: 0.98 } : {}}
                            animate={{
                                backgroundColor: email.trim() && !isLoading ? "#171717" : "#d4d4d4",
                            }}
                            className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 px-4 py-5 mobile:px-4 mobile:py-4 cursor-pointer"
                        >
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-white mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[400] mobile:leading-[20px] mobile:tracking-normal">
                                {isLoading ? "Sending..." : "Next"}
                            </span>
                        </motion.button>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
}

export default EmailStep;

