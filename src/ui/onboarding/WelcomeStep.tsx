import React from "react";
import { useOnboardingStore } from "./store";

function WelcomeStep() {
    const { nextStep } = useOnboardingStore();

    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-auto mobile:w-full mobile:rounded-custom-corner-3 mobile:border mobile:border-solid mobile:border-neutral-border mobile:px-2 mobile:py-2">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center gap-2 rounded-custom-corner-3 bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764686759/uploads/13740/qljudfcmmsbbunjoposg.svg')] bg-no-repeat bg-[center_top_-20rem] bg-[length:760px] mobile:w-full mobile:grow mobile:shrink-0 mobile:basis-0 mobile:bg-[center_top_-10rem] mobile:bg-[length:540px]">
                <div className="flex w-full h-full flex-col items-center justify-between bg-[#ffffffb3] px-2 pt-10 pb-11">

                    {/* Top Section: Logo & Image */}
                    <div className="flex flex-col items-center gap-6">
                        <img
                            className="w-52 flex-none mobile:h-10 mobile:w-40 mobile:flex-none"
                            src="https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg"
                            alt="NatePay Logo"
                        />
                        <img
                            className="h-80 w-auto flex-none object-cover"
                            src="https://res.cloudinary.com/subframe/image/upload/v1764688418/uploads/13740/qnujqsgnfu917a1ntav4.png"
                            alt="Illustration"
                        />
                    </div>

                    {/* Middle Section: Text */}
                    <div className="flex flex-col items-center gap-4 px-8 text-center">
                        <span className="font-['SF_Compact_Rounded'] text-[36px] font-[600] leading-[40px] text-[#171717ff] mobile:text-[30px] mobile:leading-[34px]">
                            Let's set you up in under 4 minutes
                        </span>
                        <span className="font-['SF_Compact_Rounded'] text-[20px] font-[300] leading-[24px] text-[#2b0934ff]">
                            No forms. Just talk to me.
                        </span>
                    </div>

                    {/* Bottom Section: Button */}
                    <div className="flex w-full flex-col items-center gap-5 px-8 pt-6">
                        <button
                            onClick={nextStep}
                            className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 bg-brand-primary px-4 py-4 hover:opacity-90 transition-opacity cursor-pointer"
                        >
                            <span className="font-['SF_Compact_Rounded'] text-[18px] font-[400] leading-[20px] text-white">
                                Let's Go
                            </span>
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default WelcomeStep;
