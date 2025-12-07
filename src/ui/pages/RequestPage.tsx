"use client";

import React from "react";

function RequestPage() {
    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-auto mobile:w-full mobile:rounded-custom-corner-3 mobile:border mobile:border-solid mobile:border-neutral-border mobile:px-2 mobile:py-2">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center gap-2 rounded-custom-corner-3 bg-[#ffffffff] mobile:w-96 mobile:grow mobile:shrink-0 mobile:basis-0">
                <div className="flex w-full grow shrink-0 basis-0 flex-col items-start justify-between rounded-custom-corner-3 bg-[#ffffffb3] px-10 pt-10 pb-11 mobile:px-6 mobile:pt-10 mobile:pb-11">
                    <div className="flex w-full flex-col items-start gap-6">
                        <div className="flex items-start gap-2 rounded-custom-corner-3 bg-neutral-50 px-3 py-2 mobile:items-center mobile:justify-start">
                            <img
                                className="flex-none mobile:h-6 mobile:w-6 mobile:flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764696086/uploads/13740/i3xno6zbpugjfnvnbwqq.svg"
                            />
                        </div>
                        <div className="flex w-full flex-col items-start gap-6 pt-12">
                            <div className="flex flex-col items-start gap-6 rounded-custom-corner-2 bg-brand-50 px-4 py-4">
                                <img
                                    className="flex-none"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764778799/uploads/13740/qhvomoyjxl3bsm5sminb.svg"
                                />
                            </div>
                            <div className="flex flex-col items-start justify-center gap-4 pr-12 pb-3 mobile:flex-col mobile:flex-nowrap mobile:gap-6 mobile:pl-0 mobile:pr-5 mobile:py-0">
                                <span className="whitespace-pre-wrap font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[32px] mobile:font-[500] mobile:leading-[36px] mobile:tracking-tight mobile:text-[#2b0934ff]">
                                    {"New Request"}
                                </span>
                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[300] leading-[24px] text-[#8a898bff] mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[300] mobile:leading-[20px] mobile:tracking-normal">
                                    Breakdown the Vibe of the Request
                                </span>
                            </div>
                            <div className="flex w-full flex-col items-start gap-3.5">
                                <div className="flex w-full flex-col items-center gap-3.5 rounded-custom-corner-2 bg-default-background pl-4 pr-5 pt-3 pb-5 shadow-shadow-big z-[9] mobile:px-3.5 mobile:py-5">
                                    <div className="flex w-full grow shrink-0 basis-0 items-center justify-between pr-3.5">
                                        <div className="flex items-center gap-2 self-stretch">
                                            <div className="flex flex-col items-start justify-center gap-2 self-stretch pr-12">
                                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-[#200128ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[17px] mobile:font-[400] mobile:leading-[21px] mobile:tracking-normal">
                                                    Overall Request Reason
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex h-12 w-12 flex-none flex-col items-center justify-center gap-2 rounded-full border border-solid border-brand-primary px-2 py-2 mobile:h-11 mobile:w-11 mobile:flex-none">
                                            <img
                                                className="h-7 w-7 flex-none object-cover mobile:h-5 mobile:w-5 mobile:flex-none"
                                                src="https://res.cloudinary.com/subframe/image/upload/v1764781842/uploads/13740/q4yooy9cnuidogyd20be.svg"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex w-full flex-col items-center gap-4 rounded-custom-corner-2 border border-solid border-neutral-border bg-[#fcfcfcff] px-2 pt-5 pb-1.5 relative">
                                        <img
                                            className="h-12 w-96 flex-none object-cover mobile:h-12 mobile:w-72 mobile:flex-none"
                                            src="https://res.cloudinary.com/subframe/image/upload/v1764773840/uploads/13740/cbcqqjumpbfzvwbhqo1g.svg"
                                        />
                                        <div className="flex w-full items-center justify-between px-2 py-2">
                                            <div className="flex h-12 w-12 flex-none flex-col items-center justify-center gap-2 rounded-full border border-solid border-brand-primary px-2 py-2">
                                                <img
                                                    className="h-7 w-7 flex-none object-cover mobile:h-5 mobile:w-5 mobile:flex-none"
                                                    src="https://res.cloudinary.com/subframe/image/upload/v1764781743/uploads/13740/nemqgvco7vlhxvztzrcu.svg"
                                                />
                                            </div>
                                            <span className="font-['SF_Compact_Rounded'] text-[24px] font-[300] leading-[24px] tracking-wider text-[#b8b8b8ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[19px] mobile:font-[300] mobile:leading-[24px] mobile:tracking-wider">
                                                2:30/3:40
                                            </span>
                                            <div className="flex h-12 w-12 flex-none flex-col items-center justify-center gap-2 rounded-full border border-solid border-brand-primary bg-brand-primary px-2 py-2 mobile:h-11 mobile:w-11 mobile:flex-none">
                                                <img
                                                    className="h-7 w-7 flex-none object-cover mobile:h-5 mobile:w-5 mobile:flex-none"
                                                    src="https://res.cloudinary.com/subframe/image/upload/v1764774366/uploads/13740/kikrivf2emiklrorxiei.svg"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex w-full flex-col items-center gap-3.5 rounded-custom-corner-2 bg-default-background pl-4 pr-5 py-3 shadow-shadow-big z-[9]">
                                    <div className="flex w-full grow shrink-0 basis-0 items-center justify-between pr-3.5 mobile:pl-0 mobile:pr-3 mobile:py-0">
                                        <div className="flex items-center gap-2 self-stretch mobile:pl-1.5 mobile:pr-0 mobile:py-0">
                                            <div className="flex flex-col items-start justify-center gap-2 self-stretch pr-12 mobile:pl-0 mobile:pr-16 mobile:py-0">
                                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-[#200128ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[17px] mobile:font-[400] mobile:leading-[21px] mobile:tracking-normal">
                                                    Personal Relationship with Person
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex h-14 w-14 flex-none flex-col items-center justify-center gap-2 rounded-full border border-solid border-brand-primary bg-brand-primary px-2 py-2 mobile:h-11 mobile:w-11 mobile:flex-none">
                                            <img
                                                className="h-7 w-7 flex-none object-cover mobile:h-5 mobile:w-5 mobile:flex-none"
                                                src="https://res.cloudinary.com/subframe/image/upload/v1764773519/uploads/13740/kvoj57kxw66n1vgtwvxt.svg"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex w-full flex-col items-center gap-3.5 rounded-custom-corner-2 bg-default-background pl-4 pr-5 py-3 shadow-shadow-big z-[9]">
                                    <div className="flex w-full grow shrink-0 basis-0 items-center justify-between pr-3.5 mobile:pl-0 mobile:pr-3 mobile:py-0">
                                        <div className="flex items-center gap-2 self-stretch">
                                            <div className="flex flex-col items-start justify-center gap-2 self-stretch pr-12 mobile:pl-1.5 mobile:pr-12 mobile:py-0">
                                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-[#200128ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[17px] mobile:font-[400] mobile:leading-[21px] mobile:tracking-normal">
                                                    Any Challenges or Urgency
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex h-14 w-14 flex-none flex-col items-center justify-center gap-2 rounded-full border border-solid border-brand-primary bg-brand-primary px-2 py-2 mobile:h-11 mobile:w-11 mobile:flex-none">
                                            <img
                                                className="h-7 w-7 flex-none object-cover mobile:h-5 mobile:w-5 mobile:flex-none"
                                                src="https://res.cloudinary.com/subframe/image/upload/v1764773519/uploads/13740/kvoj57kxw66n1vgtwvxt.svg"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex w-full flex-col items-center gap-3.5 rounded-custom-corner-2 bg-default-background pl-4 pr-5 py-3 shadow-shadow-big z-[9]">
                                    <div className="flex w-full grow shrink-0 basis-0 items-center justify-between pr-3.5">
                                        <div className="flex items-center gap-2 self-stretch">
                                            <div className="flex flex-col items-start justify-center gap-2 self-stretch pr-12">
                                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-[#200128ff]">
                                                    Any Challenges or Urgency
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex h-14 w-14 flex-none flex-col items-center justify-center gap-2 rounded-full border border-solid border-brand-primary bg-brand-primary px-2 py-2">
                                            <img
                                                className="h-7 w-7 flex-none object-cover"
                                                src="https://res.cloudinary.com/subframe/image/upload/v1764773519/uploads/13740/kvoj57kxw66n1vgtwvxt.svg"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RequestPage;
