import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useOnboardingStore } from "./store";
import { staggerContainer, fadeUpItem, scaleIn, popItem } from "./OnboardingLayout";
import { useKeyboardAware } from "../hooks/useKeyboardAware";
import { getApiUrl } from "../../lib/api";

function OtpStep() {
    const { nextStep, prevStep } = useOnboardingStore();
    const [otp, setOtp] = useState(["", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [email, setEmail] = useState("");

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    // Handle iOS keyboard visibility
    useKeyboardAware();

    useEffect(() => {
        const storedEmail = localStorage.getItem("onboarding_email") || "your email";
        setEmail(storedEmail);
        inputRefs.current[0]?.focus();
    }, []);

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);
        setError("");

        if (value && index < 4) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, 5);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        pastedData.split("").forEach((char, i) => {
            if (i < 5) newOtp[i] = char;
        });
        setOtp(newOtp);

        const nextEmptyIndex = newOtp.findIndex(v => !v);
        inputRefs.current[nextEmptyIndex === -1 ? 4 : nextEmptyIndex]?.focus();
    };

    const handleVerify = async () => {
        // Skip validation for frontend testing
        nextStep();
    };

    const isComplete = otp.every(digit => digit !== "");

    // Stagger animation for OTP boxes
    const boxStagger = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05,
                delayChildren: 0.3,
            },
        },
    };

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
                            className="flex-none mobile:h-8 mobile:w-8 mobile:flex-none cursor-pointer"
                        >
                            <img
                                src="https://res.cloudinary.com/subframe/image/upload/v1764696086/uploads/13740/i3xno6zbpugjfnvnbwqq.svg"
                                alt="Back"
                            />
                        </motion.button>

                        {/* Code Icon Badge */}
                        <motion.div
                            variants={scaleIn}
                            className="flex flex-col items-start gap-6 rounded-custom-corner-2 bg-brand-50 px-4 py-4 mobile:px-2 mobile:py-2"
                        >
                            <img
                                className="flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764697157/uploads/13740/xygbbjxkadptnlawfp4b.svg"
                                alt="Code"
                            />
                        </motion.div>

                        {/* Title & Subtitle */}
                        <motion.div
                            variants={fadeUpItem}
                            className="flex flex-col items-start justify-center gap-3 pr-12 mobile:flex-col mobile:flex-nowrap mobile:gap-4 mobile:pl-0 mobile:pr-5 mobile:py-0"
                        >
                            <span className="font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[32px] mobile:font-[500] mobile:leading-[36px] mobile:tracking-tight mobile:text-[#2b0934ff]">
                                Enter Code
                            </span>
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[300] leading-[24px] text-[#8a898bff] mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[300] mobile:leading-[20px] mobile:tracking-normal">
                                We sent a verification code to your email{" "}
                                <span className="text-[#171717] font-[500]">{email}</span>
                            </span>
                        </motion.div>

                        {/* OTP Input Grid - 5 boxes with stagger and pop */}
                        <motion.div
                            className="flex w-full gap-3 mt-2"
                            variants={boxStagger}
                            initial="hidden"
                            animate="show"
                        >
                            {otp.map((digit, index) => (
                                <motion.div
                                    key={index}
                                    className="relative"
                                    variants={popItem}
                                >
                                    <motion.input
                                        ref={el => { inputRefs.current[index] = el; }}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        onPaste={handlePaste}
                                        animate={{
                                            scale: digit ? [1, 1.08, 1] : 1,
                                            borderColor: digit ? "#171717" : "#e5e5e5",
                                        }}
                                        transition={{
                                            scale: { duration: 0.2 },
                                            borderColor: { duration: 0.15 }
                                        }}
                                        className="w-[60px] h-[70px] text-center text-[32px] font-['SF_Compact_Rounded'] font-[600] rounded-xl border-2 bg-white text-[#171717] focus:outline-none focus:border-[#171717]"
                                        style={{ caretColor: 'transparent' }}
                                    />
                                    {/* Faded placeholder "0" when empty */}
                                    {!digit && (
                                        <span className="absolute inset-0 flex items-center justify-center text-[32px] font-['SF_Compact_Rounded'] font-[600] text-neutral-200 pointer-events-none">
                                            0
                                        </span>
                                    )}
                                </motion.div>
                            ))}
                        </motion.div>

                        {/* Error Message */}
                        {error && (
                            <motion.span
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: [0, -5, 5, -5, 5, 0] }}
                                transition={{ x: { duration: 0.4 } }}
                                className="text-red-500 text-sm font-medium"
                            >
                                {error}
                            </motion.span>
                        )}
                    </div>

                    {/* Bottom Section - Verify Button */}
                    <motion.div
                        variants={fadeUpItem}
                        className="flex w-full flex-col items-center gap-5 mobile:flex-col mobile:flex-nowrap mobile:gap-4"
                    >
                        <motion.button
                            onClick={handleVerify}
                            disabled={false}
                            whileHover={isComplete ? { scale: 1.02 } : {}}
                            whileTap={isComplete ? { scale: 0.98 } : {}}
                            animate={{
                                backgroundColor: isComplete && !isLoading ? "#171717" : "#d4d4d4",
                            }}
                            className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 px-4 py-5 mobile:rounded-custom-corner-3 cursor-pointer"
                        >
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-white mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[400] mobile:leading-[20px] mobile:tracking-normal">
                                {isLoading ? "Verifying..." : "Next"}
                            </span>
                        </motion.button>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
}

export default OtpStep;
