import React from "react";
import { motion } from "framer-motion";
import { useOnboardingStore } from "./store";
import { staggerContainer, fadeUpItem, scaleIn } from "./OnboardingLayout";
import { useAssetPreloader } from "../../hooks/useAssetPreloader";

function StartStep() {
    const { nextStep } = useOnboardingStore();

    // Start preloading all app assets in the background
    // This runs while user is on the start screen
    useAssetPreloader();

    const handleContinueWithEmail = () => {
        nextStep();
    };

    const handleContinueWithApple = () => {
        // Apple Sign In - Coming Soon
    };

    return (
        // Mobile-First Strategy: Default is full-screen edge-to-edge. 'md' breakpoint applies card styling for larger screens.
        <div className="flex h-full w-full flex-col items-center justify-center bg-neutral-100 p-0 md:py-12">
            <div className="flex w-full h-full flex-col items-center gap-2 rounded-none bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764686759/uploads/13740/qljudfcmmsbbunjoposg.svg')] bg-no-repeat bg-[center_top_-5rem] bg-[length:120%] md:w-144 md:rounded-custom-corner-3 md:bg-[center_top_-20rem] md:bg-[length:760px]">
                <motion.div
                    className="onboarding-step flex w-full h-full flex-col items-center gap-6 rounded-t-[32px] bg-white px-2 pt-10 pb-11 md:bg-[#ffffffb3] md:rounded-custom-corner-3"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                >
                    {/* Logo */}
                    <motion.img
                        variants={scaleIn}
                        className="w-52 flex-none mobile:h-10 mobile:w-40 mobile:flex-none"
                        src="https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg"
                        alt="Natepay Logo"
                    />

                    {/* Hero Illustration */}
                    <motion.img
                        variants={fadeUpItem}
                        className="h-96 w-80 flex-none object-cover"
                        src="https://res.cloudinary.com/subframe/image/upload/v1764688418/uploads/13740/qnujqsgnfu917a1ntav4.png"
                        alt="Hero Illustration"
                    />

                    {/* Headlines */}
                    <motion.div
                        variants={fadeUpItem}
                        className="flex flex-col items-center gap-6 px-14 mobile:flex-col mobile:flex-nowrap mobile:gap-4 mobile:px-5 mobile:py-0"
                    >
                        <span className="font-['SF_Compact_Rounded'] text-[44px] font-[600] leading-[36px] text-[#171717ff] text-center mobile:font-['SF_Compact_Rounded'] mobile:text-[35px] mobile:font-[600] mobile:leading-[36px] mobile:tracking-tight mobile:text-[#2b0934ff] mobile:text-center">
                            The clearest way to agree and pay!
                        </span>
                        <div className="flex flex-col items-center gap-6 px-12">
                            <span className="font-['SF_Compact_Rounded'] text-[21px] font-[300] leading-[24px] text-[#2b0934ff] text-center mobile:font-['SF_Compact_Rounded'] mobile:text-[19px] mobile:font-[400] mobile:leading-[20px] mobile:tracking-normal mobile:text-center">
                                Stop Sending quotes and Start Opening Deal Rooms!
                            </span>
                        </div>
                    </motion.div>

                    {/* Auth Buttons */}
                    <motion.div
                        variants={fadeUpItem}
                        className="flex w-96 flex-col items-center gap-5 mobile:flex-col mobile:flex-nowrap mobile:gap-4 mobile:px-8 mobile:pt-2 mobile:pb-6"
                    >
                        {/* Continue with Email */}
                        <motion.button
                            onClick={handleContinueWithEmail}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 bg-brand-primary px-4 py-4 mobile:rounded-custom-corner-3 mobile:border mobile:border-solid mobile:border-default-font transition-colors cursor-pointer"
                        >
                            <img
                                className="flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764695297/uploads/13740/uxlkmveodkmrtmaipk4x.svg"
                                alt="Email Icon"
                            />
                            <span className="font-['SF_Compact_Rounded'] text-[18px] font-[400] leading-[20px] text-white mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[400] mobile:leading-[20px] mobile:tracking-normal">
                                Continue with Email
                            </span>
                        </motion.button>

                        {/* Continue with Apple */}
                        <motion.button
                            onClick={handleContinueWithApple}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 bg-default-font px-4 py-4 mobile:rounded-custom-corner-3 transition-colors cursor-pointer"
                        >
                            <img
                                className="flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764695845/uploads/13740/hhhwtbxha1rv8ep7wqna.svg"
                                alt="Apple Icon"
                            />
                            <span className="font-['SF_Compact_Rounded'] text-[18px] font-[400] leading-[20px] text-white">
                                Continue with Apple
                            </span>
                        </motion.button>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
}

export default StartStep;
