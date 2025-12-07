"use client";

import React from "react";
import { DialogLayout } from "@/ui/layouts/DialogLayout";

function Model_Dialog() {
    return (
        <DialogLayout open={false} onOpenChange={() => { }}>
            <div className="flex h-full w-144 flex-col items-start gap-4 rounded-custom-corner-6 bg-default-background pl-7 pr-8 py-7 mobile:h-full mobile:w-96 mobile:pl-7 mobile:pr-8 mobile:pt-7 mobile:pb-9">
                <div className="flex flex-col items-start justify-center gap-2.5 pr-12">
                    <span className="font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[29px] mobile:font-[500] mobile:leading-[36px] mobile:tracking-tight">
                        Add New Contact
                    </span>
                    <span className="font-['SF_Compact_Rounded'] text-[18px] font-[300] leading-[24px] text-[#8a898bff]">
                        Please use your legal Information
                    </span>
                </div>
                <div className="flex w-full items-center justify-between rounded-custom-corner-2 bg-neutral-50 px-5 py-5 z-[9]">
                    <div className="flex grow shrink-0 basis-0 items-center justify-between self-stretch mobile:h-auto mobile:w-72 mobile:flex-none mobile:self-stretch">
                        <div className="flex items-center gap-4 self-stretch mobile:h-auto mobile:grow mobile:shrink-0 mobile:basis-0 mobile:flex-col mobile:flex-nowrap mobile:items-start mobile:justify-start mobile:gap-4 mobile:self-stretch">
                            <div className="flex h-12 w-12 flex-none items-center justify-center gap-12 overflow-hidden mobile:h-8 mobile:w-10 mobile:flex-none">
                                <img
                                    className="h-10 w-10 flex-none object-cover"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764779741/uploads/13740/czty5xcxsctvyv9e3lvr.svg"
                                />
                            </div>
                            <div className="flex flex-col items-start justify-center gap-2 self-stretch pr-12 mobile:w-60 mobile:grow mobile:shrink-0 mobile:basis-0">
                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-[#200128ff]">
                                    Import from device
                                </span>
                                <span className="font-['SF_Compact_Rounded'] text-[16px] font-[300] leading-[24px] text-[#8a898bff]">
                                    Choose and import contacts from your device
                                </span>
                            </div>
                        </div>
                        <div className="flex h-12 w-12 flex-none items-center justify-center gap-12 overflow-hidden">
                            <img
                                className="h-6 w-6 flex-none object-cover"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764741398/uploads/13740/rdxtnkbiewiuvke1o5js.svg"
                            />
                        </div>
                    </div>
                </div>
                <div className="flex w-full items-center justify-between rounded-custom-corner-2 bg-neutral-50 px-5 py-5 z-[9]">
                    <div className="flex grow shrink-0 basis-0 items-center justify-between self-stretch mobile:h-auto mobile:w-72 mobile:flex-none mobile:self-stretch mobile:pl-0 mobile:pr-6 mobile:py-0">
                        <div className="flex items-center gap-4 self-stretch mobile:flex-col mobile:flex-nowrap mobile:items-start mobile:justify-start mobile:gap-4">
                            <div className="flex h-12 w-12 flex-none items-center justify-center gap-12 overflow-hidden mobile:h-8 mobile:w-10 mobile:flex-none">
                                <img
                                    className="h-10 w-10 flex-none object-cover"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764779834/uploads/13740/t35nokvw6uols4jngvgl.svg"
                                />
                            </div>
                            <div className="flex flex-col items-start justify-center gap-2 self-stretch pr-12">
                                <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-[#200128ff]">
                                    Add Manually
                                </span>
                                <span className="font-['SF_Compact_Rounded'] text-[16px] font-[300] leading-[24px] text-[#8a898bff] mobile:h-auto mobile:w-full mobile:flex-none mobile:whitespace-nowrap">
                                    Enter Contact details manually
                                </span>
                            </div>
                        </div>
                        <div className="flex h-12 w-12 flex-none items-center justify-center gap-12 overflow-hidden">
                            <img
                                className="h-6 w-6 flex-none object-cover"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764741398/uploads/13740/rdxtnkbiewiuvke1o5js.svg"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </DialogLayout>
    );
}

export default Model_Dialog;
