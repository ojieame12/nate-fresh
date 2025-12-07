"use client";

import React from "react";
import { TextField } from "@/ui/components/TextField";

function Email_Otp() {
    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-auto mobile:w-full mobile:rounded-custom-corner-3 mobile:border mobile:border-solid mobile:border-neutral-border mobile:px-2 mobile:py-2">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center gap-2 rounded-custom-corner-3 bg-[#ffffffff] mobile:w-96 mobile:grow mobile:shrink-0 mobile:basis-0">
                <div className="flex w-full grow shrink-0 basis-0 flex-col items-start justify-between rounded-custom-corner-3 bg-[#ffffffb3] px-10 pt-10 pb-11 mobile:px-6 mobile:pt-10 mobile:pb-11">
                    <div className="flex w-full flex-col items-start gap-6">
                        <img
                            className="flex-none mobile:h-8 mobile:w-8 mobile:flex-none"
                            src="https://res.cloudinary.com/subframe/image/upload/v1764696086/uploads/13740/i3xno6zbpugjfnvnbwqq.svg"
                        />
                        <div className="flex flex-col items-start gap-6 rounded-custom-corner-2 bg-brand-50 px-4 py-4 mobile:px-2 mobile:py-2">
                            <img
                                className="flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764697157/uploads/13740/xygbbjxkadptnlawfp4b.svg"
                            />
                        </div>
                        <div className="flex flex-col items-start justify-center gap-3 pr-12 mobile:flex-col mobile:flex-nowrap mobile:gap-4 mobile:pl-0 mobile:pr-5 mobile:py-0">
                            <span className="font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[32px] mobile:font-[500] mobile:leading-[36px] mobile:tracking-tight mobile:text-[#2b0934ff] mobile:text-center">
                                Enter Code
                            </span>
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[300] leading-[24px] text-[#8a898bff] mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[300] mobile:leading-[20px] mobile:tracking-normal">
                                We sent a verification code to your email
                                alexsmith.mobbin+2@gmail.com
                            </span>
                        </div>
                        <TextField className="h-auto w-full flex-none" label="" helpText="">
                            <TextField.Input
                                placeholder="Email Address"
                                value=""
                                onChange={(event: React.ChangeEvent<HTMLInputElement>) => { }}
                            />
                        </TextField>
                    </div>
                    <div className="flex w-full flex-col items-center gap-5 mobile:flex-col mobile:flex-nowrap mobile:gap-4">
                        <div className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 bg-default-font px-4 py-5 mobile:rounded-custom-corner-3">
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-white mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[400] mobile:leading-[20px] mobile:tracking-normal">
                                Next
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Email_Otp;
