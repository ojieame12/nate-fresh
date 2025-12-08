// Client Request View Configuration
// Contains types, mock data, and view flow configuration

// === TYPE DEFINITIONS ===
export type RequestType = "freelancer" | "informal" | "casual" | "photography" | "developer" | "chef";

export interface RequestConfig {
    name: string;
    amount: number;
    marketRate?: number;
    title: string;
    description: string;
    avatar?: string;
    // Type-specific fields
    serviceType?: string;
    hoursWorked?: number;
    ratePerHour?: number;
    reason?: string;
}

export interface ViewConfig {
    id: number;
    name: string;
    dot: number;
}

export interface ViewAction {
    label: string;
    icon: string;
    nextView?: number;
}

// === TYPE-BASED CONFIGURATION ===
export const getConfigForType = (type: RequestType): RequestConfig => {
    switch (type) {
        case "freelancer":
            return {
                name: "Judy Lawson",
                amount: 3404,
                marketRate: 5500,
                title: "Landing Page Design",
                description: "Landing Page Design and brand identity curation with color palette generation and synthesizing...",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"
            };
        case "informal":
            return {
                name: "Michael Johnson",
                amount: 180,
                marketRate: 240,
                title: "Plumbing Repair",
                description: "Fixed leaking pipe under kitchen sink, replaced worn gaskets and tightened connections.",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
                serviceType: "Plumbing",
                hoursWorked: 3,
                ratePerHour: 60
            };
        case "casual":
            return {
                name: "Sarah",
                amount: 45,
                marketRate: 60, // Original bill split before tip adjustment
                title: "Dinner Split",
                description: "Your share of dinner at Nobu last Friday",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
                reason: "dinner"
            };
        case "photography":
            return {
                name: "Joy Allure",
                amount: 4400,
                marketRate: 5500,
                title: "Wedding Photography Package",
                description: "Full-day wedding photography coverage for Sarah & Michael's special day including engagement session, second photographer, and edited gallery.",
                avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face",
                serviceType: "Wedding Photography"
            };
        case "developer":
            return {
                name: "Marcus Chen",
                amount: 8500,
                marketRate: 12000,
                title: "E-Commerce Platform Development",
                description: "Full-stack development of a custom e-commerce platform with payment integration, inventory management, and mobile-responsive design.",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417513/shared/kwut7rhuyivweg8tmyzl.jpg",
                serviceType: "Software Development"
            };
        case "chef":
            return {
                name: "Isabella Rodriguez",
                amount: 750,
                marketRate: 950,
                title: "Private Dinner Party (8 Guests)",
                description: "Five-course tasting menu with wine pairings for your anniversary celebration. Includes grocery shopping, preparation, service, and kitchen cleanup.",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417507/shared/fychrij7dzl8wgq2zjq9.jpg",
                serviceType: "Private Chef Services"
            };
        default:
            return {
                name: "Unknown",
                amount: 0,
                title: "Request",
                description: ""
            };
    }
};

// View flow configuration per type
export const getViewsForType = (type: RequestType): ViewConfig[] => {
    switch (type) {
        case "freelancer":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "research", dot: 2 },
                { id: 3, name: "deliverables", dot: 3 },
                { id: 4, name: "negotiate", dot: 4 },
                { id: 5, name: "signature", dot: 5 },
                { id: 6, name: "payment", dot: 5 },
            ];
        case "informal":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "signature", dot: 2 },
                { id: 3, name: "payment", dot: 2 },
            ];
        case "casual":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "payment", dot: 1 },
            ];
        case "photography":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "research", dot: 2 },
                { id: 3, name: "deliverables", dot: 3 },
                { id: 4, name: "signature", dot: 4 },
                { id: 5, name: "payment", dot: 4 },
            ];
        case "developer":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "research", dot: 2 },
                { id: 3, name: "deliverables", dot: 3 },
                { id: 4, name: "negotiate", dot: 4 },
                { id: 5, name: "signature", dot: 5 },
                { id: 6, name: "payment", dot: 5 },
            ];
        case "chef":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "research", dot: 2 },
                { id: 3, name: "deliverables", dot: 3 },
                { id: 4, name: "negotiate", dot: 4 },
                { id: 5, name: "signature", dot: 5 },
                { id: 6, name: "payment", dot: 5 },
            ];
        default:
            return [{ id: 0, name: "overview", dot: 0 }];
    }
};

// Inner action button config for each view - guides the conversation
export const getViewActionsForType = (type: RequestType): Record<number, ViewAction | null> => {
    switch (type) {
        case "freelancer":
            return {
                0: { label: "Full Breakdown", icon: "breakdown", nextView: 1 },
                1: { label: "How This Compares", icon: "compare", nextView: 2 },
                2: { label: "What This Gets You", icon: "deliverables", nextView: 3 },
                3: { label: "Customize This Quote", icon: "adjust", nextView: 4 },
                4: { label: "Review Agreement", icon: "contract", nextView: 5 },
                5: null,
                6: null,
            };
        case "informal":
            return {
                0: { label: "See Breakdown", icon: "breakdown", nextView: 1 },
                1: { label: "Sign & Pay", icon: "contract", nextView: 2 },
                2: null,
                3: null,
            };
        case "casual":
            return {
                0: null,
                1: null,
            };
        case "photography":
            return {
                0: { label: "See Package Details", icon: "breakdown", nextView: 1 },
                1: { label: "How This Compares", icon: "compare", nextView: 2 },
                2: { label: "What's Included", icon: "deliverables", nextView: 3 },
                3: { label: "Review Agreement", icon: "contract", nextView: 4 },
                4: null,
                5: null,
            };
        case "developer":
            return {
                0: { label: "Technical Breakdown", icon: "breakdown", nextView: 1 },
                1: { label: "How This Compares", icon: "compare", nextView: 2 },
                2: { label: "What You'll Get", icon: "deliverables", nextView: 3 },
                3: { label: "Adjust Scope", icon: "adjust", nextView: 4 },
                4: { label: "Review Agreement", icon: "contract", nextView: 5 },
                5: null,
                6: null,
            };
        case "chef":
            return {
                0: { label: "Menu & Pricing", icon: "breakdown", nextView: 1 },
                1: { label: "How This Compares", icon: "compare", nextView: 2 },
                2: { label: "What's Included", icon: "deliverables", nextView: 3 },
                3: { label: "Customize Your Event", icon: "adjust", nextView: 4 },
                4: { label: "Review Agreement", icon: "contract", nextView: 5 },
                5: null,
                6: null,
            };
        default:
            return { 0: null };
    }
};

// Asset URLs
export const ASSETS = {
    logo: "https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg",
    quoteLogo: "https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg",
    backgroundPattern: "https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg",
    cardBackground: "https://res.cloudinary.com/subframe/image/upload/v1764785852/uploads/13740/emk7zb9kmedgaibpugkb.png",
    navIcons: {
        dashboard: "https://res.cloudinary.com/subframe/image/upload/v1764743847/uploads/13740/d6h03aomkmjwmro7inx5.svg",
        request: "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg",
        newRequest: "https://res.cloudinary.com/subframe/image/upload/v1764743871/uploads/13740/dctonyjbmdts5k0nzh9e.svg",
        home: "https://res.cloudinary.com/subframe/image/upload/v1764743885/uploads/13740/aaf5cn9hkrgfb5qlfeet.svg",
        profile: "https://res.cloudinary.com/subframe/image/upload/v1764743900/uploads/13740/a0jdohasjhc5ctzlyjg8.svg",
    }
};

// Default avatar fallback
export const DEFAULT_AVATAR = "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg";
