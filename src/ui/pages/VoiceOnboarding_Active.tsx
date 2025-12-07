"use client";

import React from "react";

function VoiceOnboarding_Active() {
    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-auto mobile:w-full mobile:rounded-custom-corner-3 mobile:border mobile:border-solid mobile:border-neutral-border mobile:px-2 mobile:py-2">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center gap-2 rounded-custom-corner-3 bg-[#ffffffff] mobile:w-96 mobile:grow mobile:shrink-0 mobile:basis-0">
                <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-11 rounded-custom-corner-3 bg-[#ffffffb3] px-10 pt-10 pb-11 mobile:flex-col mobile:flex-nowrap mobile:gap-12 mobile:px-6 mobile:pt-10 mobile:pb-11">
                    <div className="flex w-full flex-col items-start gap-6">
                        <div className="flex items-start gap-2 rounded-custom-corner-3 bg-neutral-50 px-3 py-2 mobile:items-center mobile:justify-start">
                            <img
                                className="flex-none mobile:h-6 mobile:w-6 mobile:flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764772935/uploads/13740/nrdftve9fgjoufik7iiv.svg"
                            />
                            <span className="font-['SF_Compact_Rounded'] text-[16px] font-[300] leading-[24px] text-[#424144ff]">
                                SetUp Profile
                            </span>
                        </div>
                        <div className="flex w-full flex-col items-start gap-6 pt-8">
                            <div className="flex flex-col items-start gap-6 rounded-custom-corner-2 bg-brand-50 px-4 py-4">
                                <img
                                    className="flex-none"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764772994/uploads/13740/taro3nc3cqcfdwoj8rvn.svg"
                                />
                            </div>
                            <div className="flex flex-col items-start justify-center gap-4 pr-12 pb-3 mobile:flex-col mobile:flex-nowrap mobile:gap-6 mobile:pl-0 mobile:pr-5 mobile:py-0">
                                <span className="whitespace-pre-wrap font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[32px] mobile:font-[500] mobile:leading-[36px] mobile:tracking-tight mobile:text-[#2b0934ff]">
                                    {"Tell me about yourself \n& what you do?"}
                                </span>
                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[300] leading-[24px] text-[#8a898bff] mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[300] mobile:leading-[20px] mobile:tracking-normal">
                                    Your name and gender and where are you based?
                                </span>
                            </div>
                            <div className="flex h-80 w-full flex-none flex-col items-center gap-10 rounded-custom-corner-5 border border-solid border-neutral-border bg-[#ffffffff] px-2 pt-11 pb-2 shadow-shadow-big relative mobile:h-72 mobile:w-full mobile:flex-none mobile:flex-col mobile:flex-nowrap mobile:gap-7 mobile:px-2 mobile:pt-9 mobile:pb-2">
                                <span className="font-['SF_Compact_Rounded'] text-[48px] font-[200] leading-[50px] text-brand-primary mobile:font-['SF_Compact_Rounded'] mobile:text-[41px] mobile:font-[200] mobile:leading-[50px] mobile:tracking-normal mobile:text-[#791791ff]">
                                    0:12 / 0:50
                                </span>
                                <img
                                    className="flex-none"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764773840/uploads/13740/cbcqqjumpbfzvwbhqo1g.svg"
                                />
                                <span className="hidden font-['SF_Compact_Rounded'] text-[21px] font-[300] leading-[20px] text-[#a3a3a3ff] mobile:hidden">
                                    Tap To Start Recording
                                </span>
                                <div className="flex h-20 w-20 flex-none flex-col items-center justify-center gap-2 rounded-full border border-solid border-brand-primary bg-[#faf3fbff] px-2 py-2 shadow-lg absolute -bottom-9 mobile:border mobile:border-solid mobile:border-brand-primary mobile:bg-white mobile:pl-5 mobile:pr-4 mobile:py-4">
                                    <img
                                        className="flex-none"
                                        src="https://res.cloudinary.com/subframe/image/upload/v1764774126/uploads/13740/bdispjk1tjrggcz8bwye.svg"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex w-full flex-col items-center gap-7 pt-4 mobile:px-0 mobile:pt-8 mobile:pb-0">
                        <div className="flex items-center justify-center gap-3 rounded-full border border-solid border-brand-primary px-4 py-1.5 mobile:flex-row mobile:flex-nowrap mobile:gap-4">
                            <img
                                className="flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764774268/uploads/13740/nl4zg4kepsgbt9avq7n7.svg"
                            />
                            <span className="font-['SF_Compact_Rounded'] text-[17px] font-[500] leading-[24px] text-[#4f0962ff]">
                                Redo Recording
                            </span>
                        </div>
                        <div className="flex w-full flex-col items-center justify-center gap-5">
                            <div className="flex h-16 w-16 flex-none items-center justify-center gap-4 rounded-full border border-solid border-neutral-border bg-default-font mobile:h-20 mobile:w-20 mobile:flex-none mobile:px-2 mobile:py-2">
                                <img
                                    className="flex-none"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764773643/uploads/13740/v03x1ceyinjg0mh5b9ph.svg"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VoiceOnboarding_Active;
