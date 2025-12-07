"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { useNavigate } from "react-router-dom";

// Request card data
const REQUESTS = [
    {
        id: 1,
        name: "Judy Lawson",
        amount: "$3,404",
        marketRate: "$5,500",
        savePercent: "23%",
        title: "Landing Page Design",
        description: "Landing Page Design and brand identity curation with color palette generation and synthesizing and blending of subtle fea......",
        signature: "https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg",
        avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
    },
    {
        id: 2,
        name: "Thompson M.",
        amount: "$5,200",
        marketRate: "$7,000",
        savePercent: "26%",
        title: "Brand Identity",
        description: "Complete brand identity package including logo design, color palette, typography selection and brand guidelines document.",
        signature: "https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg",
        avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
    },
    {
        id: 3,
        name: "Sarah K.",
        amount: "$2,800",
        marketRate: "$3,500",
        savePercent: "20%",
        title: "Mobile App UI",
        description: "Mobile application user interface design with wireframes, high-fidelity mockups, and interactive prototype.",
        signature: "https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg",
        avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
    },
];

function RequestCarousel() {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);

    const swipeConfidenceThreshold = 10000;
    const swipePower = (offset: number, velocity: number) => {
        return Math.abs(offset) * velocity;
    };

    const paginate = (newDirection: number) => {
        const newIndex = currentIndex + newDirection;
        if (newIndex >= 0 && newIndex < REQUESTS.length) {
            setDirection(newDirection);
            setCurrentIndex(newIndex);
        }
    };

    const handleDragEnd = (e: any, { offset, velocity }: PanInfo) => {
        const swipe = swipePower(offset.x, velocity.x);

        if (swipe < -swipeConfidenceThreshold) {
            paginate(1);
        } else if (swipe > swipeConfidenceThreshold) {
            paginate(-1);
        }
    };

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 300 : -300,
            opacity: 0
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1
        },
        exit: (direction: number) => ({
            zIndex: 0,
            x: direction < 0 ? 300 : -300,
            opacity: 0
        })
    };

    const request = REQUESTS[currentIndex];

    return (
        <div className="fixed inset-0 flex flex-col bg-black">
            {/* Background pattern */}
            <div
                className="absolute inset-0 bg-cover bg-center opacity-50"
                style={{
                    backgroundImage: `url('https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg')`
                }}
            />

            {/* Header */}
            <div
                className="relative z-10 flex items-center justify-center px-5 py-4"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
            >
                <img
                    className="w-32"
                    src="https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg"
                    alt="NatePay"
                />
            </div>

            {/* Card Container */}
            <div className="relative z-10 flex-1 flex items-center justify-center px-3 overflow-hidden">
                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={currentIndex}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            x: { type: "spring", stiffness: 300, damping: 30 },
                            opacity: { duration: 0.2 }
                        }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={1}
                        onDragEnd={handleDragEnd}
                        className="w-full max-w-md"
                    >
                        {/* Purple border wrapper */}
                        <div className="rounded-[32px] bg-brand-primary p-1.5 bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg')] bg-cover bg-center">
                            {/* Black card */}
                            <div className="rounded-[28px] border border-[#454545] bg-black overflow-hidden bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764785852/uploads/13740/emk7zb9kmedgaibpugkb.png')] bg-cover bg-no-repeat bg-top">
                                {/* Card Header */}
                                <div className="flex items-center justify-between px-6 pt-6 pb-3">
                                    <img
                                        className="w-24"
                                        src={request.signature}
                                        alt="Signature"
                                    />
                                    <div className="h-11 w-11 rounded-full border-2 border-neutral-500 overflow-hidden">
                                        <img
                                            className="w-full h-full object-cover"
                                            src={request.avatar}
                                            alt={request.name}
                                        />
                                    </div>
                                </div>

                                {/* Price Section */}
                                <div className="flex items-end justify-between px-6 py-4">
                                    <div className="flex flex-col gap-2">
                                        <span className="text-[22px] font-normal tracking-tight text-white/90">
                                            {request.name}
                                        </span>
                                        <span className="text-[52px] font-light tracking-tight text-white leading-none">
                                            {request.amount}
                                        </span>
                                        <span className="text-[18px] font-normal tracking-tight text-white/60">
                                            Market Rate: {request.marketRate}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-full border-2 border-warning-300 px-2.5 py-1">
                                        <span className="text-[16px] font-light tracking-tight text-white/70">
                                            Save
                                        </span>
                                        <span className="text-[16px] font-medium tracking-tight text-white">
                                            {request.savePercent}
                                        </span>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="px-6 py-4">
                                    <span className="text-[20px] font-normal tracking-tight text-white block mb-2">
                                        {request.title}
                                    </span>
                                    <span className="text-[16px] font-light leading-relaxed text-white/60">
                                        {request.description}
                                    </span>
                                </div>

                                {/* Full Breakdown Button */}
                                <div className="px-5 py-4">
                                    <button className="w-full flex items-center justify-between rounded-2xl bg-white/10 px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <img
                                                className="h-6 w-6"
                                                src="https://res.cloudinary.com/subframe/image/upload/v1764787681/uploads/13740/fawanoeqhgo3uhszu3mi.svg"
                                                alt=""
                                            />
                                            <span className="text-[18px] font-normal tracking-tight text-white">
                                                Full Breakdown
                                            </span>
                                        </div>
                                        <img
                                            className="h-6 w-6"
                                            src="https://res.cloudinary.com/subframe/image/upload/v1764787728/uploads/13740/lmm42sow2iowkeme3xnz.svg"
                                            alt=""
                                        />
                                    </button>
                                </div>

                                {/* Pagination Dots */}
                                <div className="flex items-center justify-center gap-1.5 py-4">
                                    {REQUESTS.map((_, index) => (
                                        <div
                                            key={index}
                                            className={`h-1 w-10 rounded-full transition-colors ${
                                                index === currentIndex ? 'bg-white' : 'bg-white/40'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Make Payment Button */}
                            <button className="w-full py-5">
                                <span className="text-[22px] font-normal text-white">
                                    Make Payment
                                </span>
                            </button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Bottom Nav */}
            <div
                className="relative z-10 flex-none bg-white border-t border-neutral-200"
                style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
            >
                <div className="flex h-14 items-center justify-around px-6">
                    {[
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743847/uploads/13740/d6h03aomkmjwmro7inx5.svg", path: "/dashboard" },
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg", path: "/request", active: true },
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743871/uploads/13740/dctonyjbmdts5k0nzh9e.svg", path: "/new-request" },
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743885/uploads/13740/aaf5cn9hkrgfb5qlfeet.svg", path: "/home" },
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743900/uploads/13740/a0jdohasjhc5ctzlyjg8.svg", path: "/profile" },
                    ].map((item, i) => (
                        <button
                            key={i}
                            onClick={() => navigate(item.path)}
                            className={`p-2 min-w-[48px] min-h-[48px] rounded-xl ${item.active ? 'bg-brand-50' : ''}`}
                        >
                            <img
                                src={item.icon}
                                className={`h-6 w-6 ${item.active ? '' : 'opacity-40'}`}
                                alt=""
                            />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default RequestCarousel;
