"use client";

import React from "react";
import { useNavigate } from "react-router-dom";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
};

function Profile() {
    const navigate = useNavigate();
    return (
        <div className="absolute inset-0 flex flex-col bg-white overflow-y-auto" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                {/* Purple Header Bar */}
                <div className="h-20 w-full bg-brand-primary bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764710322/uploads/13740/rtppfbaly8dd6taxl7tu.png')] bg-cover bg-center" />

                {/* Content */}
                <div className="flex flex-col gap-6 px-5 py-6 pb-24 -mt-4">
                    {/* Title */}
                    <h1 className="text-[28px] font-medium tracking-tight text-neutral-900">
                        Profile
                    </h1>

                    {/* User Info */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-14 w-14 rounded-full border-2 border-brand-primary overflow-hidden">
                                <img
                                    className="w-full h-full object-cover"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"
                                    alt="Profile"
                                />
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <span className="text-[20px] font-normal tracking-tight text-neutral-900">
                                    Judy Lawson
                                </span>
                                <span className="text-[16px] font-light text-neutral-400">
                                    judy.lawson@gmail.com
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-50">
                            <img
                                className="h-5 w-4"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764714978/uploads/13740/n2dl2ovmygu67fjzd5nz.svg"
                                alt="Edit"
                            />
                        </div>
                    </div>

                    {/* Payment Configured Section */}
                    <div className="flex flex-col gap-3">
                        <span className="text-[17px] font-light text-neutral-400">
                            Payment Configured
                        </span>

                        {/* Location Card */}
                        <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-3 shadow-lg">
                            <div className="flex items-center gap-3">
                                <span className="text-[16px] font-light text-neutral-400">
                                    Location
                                </span>
                                <span className="text-[17px] font-normal tracking-tight text-neutral-900">
                                    Chile
                                </span>
                            </div>
                            <img
                                className="h-9 w-9 object-cover"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764741180/uploads/13740/dywc2w8fq45kpowjawep.png"
                                alt="Chile"
                            />
                        </div>

                        {/* Stripe Card */}
                        <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-lg">
                            <div className="flex items-center gap-3">
                                <img
                                    className="h-10 w-10 object-cover"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764740658/uploads/13740/iougcsuea1b5f91sjhal.png"
                                    alt="Stripe"
                                />
                                <div className="flex flex-col gap-0.5">
                                    <span className="text-[17px] font-bold tracking-tight text-neutral-900">
                                        Stripe Express
                                    </span>
                                    <span className="text-[16px] font-light text-neutral-400">
                                        Connected
                                    </span>
                                </div>
                            </div>
                            <img
                                className="h-8 w-8 object-cover"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764740998/uploads/13740/ckiqsuxoyhorwuztw6gb.png"
                                alt="Connected"
                            />
                        </div>
                    </div>

                    {/* Settings Section */}
                    <div className="flex flex-col gap-3">
                        <span className="text-[17px] font-light text-neutral-400">
                            Settings
                        </span>

                        <div className="flex flex-col bg-white rounded-2xl shadow-lg overflow-hidden">
                            <SettingsItem
                                icon="https://res.cloudinary.com/subframe/image/upload/v1764741446/uploads/13740/nqzojwrid8yskorayd9l.svg"
                                label="Payments and payouts"
                                onClick={() => navigate('/settings/payments')}
                            />
                            <SettingsItem
                                icon="https://res.cloudinary.com/subframe/image/upload/v1764741672/uploads/13740/wm7ydeofq39agx0icenx.svg"
                                label="Clients & Contacts"
                                onClick={() => navigate('/clients')}
                            />
                            <SettingsItem
                                icon="https://res.cloudinary.com/subframe/image/upload/v1764741698/uploads/13740/kzix1weiz8aknoqmrohk.svg"
                                label="Contracts & Documents"
                                onClick={() => navigate('/contracts')}
                            />
                            <SettingsItem
                                icon="https://res.cloudinary.com/subframe/image/upload/v1764741718/uploads/13740/itrheezee72dtvfzmyge.svg"
                                label="Taxes"
                                onClick={() => navigate('/settings/taxes')}
                            />
                            <SettingsItem
                                icon="https://res.cloudinary.com/subframe/image/upload/v1764741742/uploads/13740/qdhvbvzzgpvne4opzhse.svg"
                                label="Login & Security"
                                onClick={() => navigate('/settings/security')}
                                isLast
                            />
                        </div>
                    </div>
                </div>
        </div>
    );
}

function SettingsItem({ icon, label, isLast = false, onClick }: { icon: string; label: string; isLast?: boolean; onClick?: () => void }) {
    return (
        <button
            onClick={() => {
                haptic.light();
                onClick?.();
            }}
            className={`flex items-center justify-between px-4 py-4 w-full ${!isLast ? 'border-b border-neutral-100' : ''}`}
        >
            <div className="flex items-center gap-4">
                <img className="h-6 w-6" src={icon} alt="" />
                <span className="text-[17px] font-normal tracking-tight text-neutral-900">
                    {label}
                </span>
            </div>
            <img
                className="h-5 w-5"
                src="https://res.cloudinary.com/subframe/image/upload/v1764741398/uploads/13740/rdxtnkbiewiuvke1o5js.svg"
                alt=""
            />
        </button>
    );
}

export default Profile;
