"use client";

import React from "react";
import { useNavigate } from "react-router-dom";

function NewRequest() {
    const navigate = useNavigate();

    return (
        <div className="absolute inset-0 flex flex-col bg-white overflow-y-auto px-5 py-6" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                {/* Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-50 mb-6"
                >
                    <img
                        className="h-6 w-6"
                        src="https://res.cloudinary.com/subframe/image/upload/v1764696086/uploads/13740/i3xno6zbpugjfnvnbwqq.svg"
                        alt="Back"
                    />
                </button>

                {/* Icon Badge */}
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-50 mb-6">
                    <img
                        className="w-8 h-8"
                        src="https://res.cloudinary.com/subframe/image/upload/v1764778799/uploads/13740/qhvomoyjxl3bsm5sminb.svg"
                        alt="Request"
                    />
                </div>

                {/* Title */}
                <h1 className="text-[32px] font-medium tracking-tight text-neutral-900 mb-2">
                    New Request
                </h1>
                <p className="text-[18px] font-light text-neutral-400 mb-8">
                    What type of bill would you like to create and send
                </p>

                {/* Request Type Options */}
                <div className="flex flex-col gap-4">
                    <RequestOption
                        icon="https://res.cloudinary.com/subframe/image/upload/v1764778924/uploads/13740/myd8qavoy8ijjnszdalp.svg"
                        title="Casual Request"
                        subtitle="For Family and Friends"
                        onClick={() => navigate('/setup-casual')}
                    />
                    <RequestOption
                        icon="https://res.cloudinary.com/subframe/image/upload/v1764779099/uploads/13740/hfazbdvl4dbk98fmerew.svg"
                        title="New Quote"
                        subtitle="For Freelancers and Service Providers"
                        onClick={() => navigate('/setup-freelancer')}
                    />
                    <RequestOption
                        icon="https://res.cloudinary.com/subframe/image/upload/v1764779128/uploads/13740/dopi60hn47l5f4zrciow.svg"
                        title="Service Invoice"
                        subtitle="For Informal Workers"
                        onClick={() => navigate('/setup-informal')}
                    />
                    <RequestOption
                        icon="https://res.cloudinary.com/subframe/image/upload/v1764779128/uploads/13740/dopi60hn47l5f4zrciow.svg"
                        title="Subscription"
                        subtitle="Recurring Payments"
                        onClick={() => navigate('/setup-subscription')}
                    />
                </div>
        </div>
    );
}

function RequestOption({
    icon,
    title,
    subtitle,
    onClick
}: {
    icon: string;
    title: string;
    subtitle: string;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className="flex items-center justify-between w-full rounded-2xl bg-white px-4 py-4 shadow-lg"
        >
            <div className="flex items-center gap-3">
                <img className="h-10 w-10" src={icon} alt="" />
                <div className="flex flex-col items-start gap-1">
                    <span className="text-[18px] font-normal text-neutral-900">
                        {title}
                    </span>
                    <span className="text-[15px] font-light text-neutral-400">
                        {subtitle}
                    </span>
                </div>
            </div>
            <img
                className="h-6 w-6"
                src="https://res.cloudinary.com/subframe/image/upload/v1764741398/uploads/13740/rdxtnkbiewiuvke1o5js.svg"
                alt=""
            />
        </button>
    );
}

export default NewRequest;
