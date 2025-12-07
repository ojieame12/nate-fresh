"use client";

import React from "react";
import { Select } from "@/ui/components/Select";
import { TextField } from "@/ui/components/TextField";

function SetupProfile() {
    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-auto mobile:w-full mobile:rounded-custom-corner-3 mobile:border mobile:border-solid mobile:border-neutral-border mobile:px-2 mobile:py-2">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center gap-2 rounded-custom-corner-3 bg-[#ffffffff] mobile:w-96 mobile:grow mobile:shrink-0 mobile:basis-0">
                <div className="flex w-full grow shrink-0 basis-0 flex-col items-start justify-between rounded-custom-corner-3 bg-[#ffffffb3] px-10 pt-28 pb-11 relative overflow:hidden mobile:px-6 mobile:pt-28 mobile:pb-11">
                    <div className="flex w-full flex-col items-start gap-12 z-[9]">
                        <div className="flex h-24 w-24 flex-none flex-col items-center justify-center gap-6 rounded-full bg-[#eee4f0ff] px-4 py-4 relative mobile:px-2 mobile:py-2">
                            <img
                                className="flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764710783/uploads/13740/heecnwo6ocm7cdi2yzxy.svg"
                            />
                            <div className="flex flex-col items-center justify-center gap-6 rounded-full bg-[#ffffffff] px-2.5 py-2.5 shadow-shadow-big absolute bottom-0 right-0">
                                <img
                                    className="h-5 w-5 flex-none object-cover"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764711038/uploads/13740/bk0sejkj4nxutfwoozuz.svg"
                                />
                            </div>
                        </div>
                        <div className="flex w-full flex-col items-start gap-6">
                            <div className="flex flex-col items-start justify-center gap-3 pr-12 mobile:flex-col mobile:flex-nowrap mobile:gap-1 mobile:pl-0 mobile:pr-5 mobile:py-0">
                                <span className="font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:font-['SF_Compact_Rounded'] mobile:text-[32px] mobile:font-[500] mobile:leading-[36px] mobile:tracking-tight mobile:text-[#2b0934ff] mobile:text-center">
                                    Setup your Profile
                                </span>
                                <span className="font-['SF_Compact_Rounded'] text-[18px] font-[300] leading-[24px] text-[#8a898bff] mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[300] mobile:leading-[20px] mobile:tracking-normal">
                                    Please use your legal Information
                                </span>
                            </div>
                            <TextField
                                className="h-auto w-full flex-none"
                                label=""
                                helpText=""
                            >
                                <TextField.Input
                                    placeholder="First Name"
                                    value=""
                                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => { }}
                                />
                            </TextField>
                            <TextField
                                className="h-auto w-full flex-none"
                                label=""
                                helpText=""
                            >
                                <TextField.Input
                                    placeholder="Last Nmae"
                                    value=""
                                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => { }}
                                />
                            </TextField>
                            <Select
                                className="h-auto w-full flex-none"
                                label=""
                                placeholder="Country"
                                helpText=""
                                value={undefined}
                                onValueChange={(value: string) => { }}
                            >
                                <Select.Item value="Item 1">Item 1</Select.Item>
                                <Select.Item value="Item 2">Item 2</Select.Item>
                                <Select.Item value="Item 3">Item 3</Select.Item>
                            </Select>
                        </div>
                    </div>
                    <div className="flex h-40 w-full flex-none flex-col items-start gap-2 rounded-br-none bg-[#c026d3ff] px-2 py-2 top-0 absolute left-0 z-[1] bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764710322/uploads/13740/rtppfbaly8dd6taxl7tu.png')] bg-cover bg-center" />
                    <div className="flex w-full flex-col items-center gap-5 mobile:flex-col mobile:flex-nowrap mobile:gap-4">
                        <div className="flex w-full items-center justify-center gap-4 rounded-custom-corner-3 bg-default-font px-4 py-5 mobile:rounded-custom-corner-3">
                            <span className="font-['SF_Compact_Rounded'] text-[20px] font-[400] leading-[20px] text-white mobile:font-['SF_Compact_Rounded'] mobile:text-[18px] mobile:font-[400] mobile:leading-[20px] mobile:tracking-normal">
                                Save Profile
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SetupProfile;
