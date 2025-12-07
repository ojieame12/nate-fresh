"use client";

import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const NAV_ITEMS = [
    { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743847/uploads/13740/d6h03aomkmjwmro7inx5.svg", path: "/dashboard", label: "Home" },
    { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg", path: "/view-requests", label: "Requests" },
    { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743871/uploads/13740/dctonyjbmdts5k0nzh9e.svg", path: "/new-request", label: "New" },
    { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743885/uploads/13740/aaf5cn9hkrgfb5qlfeet.svg", path: "/clients", label: "Clients" },
    { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743900/uploads/13740/a0jdohasjhc5ctzlyjg8.svg", path: "/profile", label: "Profile" },
];

export function BottomNav() {
    const navigate = useNavigate();
    const location = useLocation();
    const middleIndex = Math.floor(NAV_ITEMS.length / 2);

    return (
        <div
            className="flex-none bg-white border-t border-neutral-200"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
            <div className="flex h-14 items-center justify-around px-4">
                {NAV_ITEMS.map((item, index) => {
                    const isActive = location.pathname === item.path;
                    const isMiddle = index === middleIndex;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className="flex flex-col items-center justify-center p-2 min-w-[48px] min-h-[48px] rounded-xl transition-all"
                        >
                            <img
                                src={item.icon}
                                className={`${isMiddle ? 'h-8 w-8 opacity-100' : 'h-7 w-7'} ${!isMiddle && !isActive ? 'opacity-40' : isActive ? 'opacity-100' : ''}`}
                                alt={item.label}
                            />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="fixed inset-0 flex flex-col bg-white">
            <div
                className="flex-1 overflow-y-auto overflow-x-hidden"
                style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
            >
                {children}
            </div>
            <BottomNav />
        </div>
    );
}
