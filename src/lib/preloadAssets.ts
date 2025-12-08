// Centralized Asset Preloader
// Preloads critical images during onboarding so they're cached for later screens

// Priority 1: Core UI assets used across multiple screens
export const CRITICAL_ASSETS = [
    // Main logo
    "https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg",
    // Quote logo
    "https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg",
    // Background patterns
    "https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764686759/uploads/13740/qljudfcmmsbbunjoposg.svg",
    // Card background
    "https://res.cloudinary.com/subframe/image/upload/v1764785852/uploads/13740/emk7zb9kmedgaibpugkb.png",
    // Dashboard header
    "https://res.cloudinary.com/subframe/image/upload/v1764710322/uploads/13740/rtppfbaly8dd6taxl7tu.png",
    // Navigation icons
    "https://res.cloudinary.com/subframe/image/upload/v1764743847/uploads/13740/d6h03aomkmjwmro7inx5.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764743871/uploads/13740/dctonyjbmdts5k0nzh9e.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764743885/uploads/13740/aaf5cn9hkrgfb5qlfeet.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764743900/uploads/13740/a0jdohasjhc5ctzlyjg8.svg",
];

// Priority 2: Onboarding flow assets
export const ONBOARDING_ASSETS = [
    // Start/Welcome
    "https://res.cloudinary.com/subframe/image/upload/v1764688418/uploads/13740/qnujqsgnfu917a1ntav4.png",
    "https://res.cloudinary.com/subframe/image/upload/v1764695297/uploads/13740/uxlkmveodkmrtmaipk4x.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764695845/uploads/13740/hhhwtbxha1rv8ep7wqna.svg",
    // Email/OTP
    "https://res.cloudinary.com/subframe/image/upload/v1764696086/uploads/13740/i3xno6zbpugjfnvnbwqq.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764697157/uploads/13740/xygbbjxkadptnlawfp4b.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764696238/uploads/13740/dbtonsqo5m2wvhkecmo4.svg",
    // Voice/Recording
    "https://res.cloudinary.com/subframe/image/upload/v1764774126/uploads/13740/bdispjk1tjrggcz8bwye.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764774268/uploads/13740/nl4zg4kepsgbt9avq7n7.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764773519/uploads/13740/kvoj57kxw66n1vgtwvxt.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764773643/uploads/13740/v03x1ceyinjg0mh5b9ph.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764772935/uploads/13740/nrdftve9fgjoufik7iiv.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764781743/uploads/13740/nemqgvco7vlhxvztzrcu.svg",
];

// Priority 3: Request/Client view assets
export const REQUEST_VIEW_ASSETS = [
    // Action icons
    "https://res.cloudinary.com/subframe/image/upload/v1764787728/uploads/13740/lmm42sow2iowkeme3xnz.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764789050/uploads/13740/mock4j6lgzf9he47lhje.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764741398/uploads/13740/rdxtnkbiewiuvke1o5js.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764741446/uploads/13740/nqzojwrid8yskorayd9l.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764741672/uploads/13740/wm7ydeofq39agx0icenx.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764741698/uploads/13740/kzix1weiz8aknoqmrohk.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764741718/uploads/13740/itrheezee72dtvfzmyge.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764741742/uploads/13740/qdhvbvzzgpvne4opzhse.svg",
    // Status icons
    "https://res.cloudinary.com/subframe/image/upload/v1764798600/uploads/13740/zp6eraikfait7ipjqse3.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764803191/uploads/13740/zjy5gok2hz5mumbi2kb4.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764803211/uploads/13740/ulade0um0yfd2xv4tbi2.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764801348/uploads/13740/vbldv1ugltf1jcqkgtng.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764802908/uploads/13740/dythdm3x9ymbgw1qzlhp.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764803308/uploads/13740/trxih6rbvpk554zyvijh.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764774366/uploads/13740/kikrivf2emiklrorxiei.svg",
];

// Priority 4: Default avatars
export const AVATAR_ASSETS = [
    "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
    "https://res.cloudinary.com/subframe/image/upload/v1711417513/shared/kwut7rhuyivweg8tmyzl.jpg",
    "https://res.cloudinary.com/subframe/image/upload/v1711417507/shared/fychrij7dzl8wgq2zjq9.jpg",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face",
];

// Priority 5: Additional UI icons
export const UI_ICONS = [
    "https://res.cloudinary.com/subframe/image/upload/v1764710783/uploads/13740/heecnwo6ocm7cdi2yzxy.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764714978/uploads/13740/n2dl2ovmygu67fjzd5nz.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764753905/uploads/13740/iys4kmzutftmmr4b9tnz.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764754199/uploads/13740/almo5zrjjqsq6wumgduo.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764773733/uploads/13740/gpatzs34doilx9olrvsg.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764711038/uploads/13740/bk0sejkj4nxutfwoozuz.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764772994/uploads/13740/taro3nc3cqcfdwoj8rvn.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764773840/uploads/13740/cbcqqjumpbfzvwbhqo1g.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764778799/uploads/13740/qhvomoyjxl3bsm5sminb.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764779741/uploads/13740/czty5xcxsctvyv9e3lvr.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764779834/uploads/13740/t35nokvw6uols4jngvgl.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764781842/uploads/13740/q4yooy9cnuidogyd20be.svg",
    "https://res.cloudinary.com/subframe/image/upload/v1764683117/uploads/13740/lnsmoxn8vigbceytgnwh.svg",
];

// Payment provider logos
export const PAYMENT_LOGOS = [
    "https://res.cloudinary.com/subframe/image/upload/v1764740658/uploads/13740/iougcsuea1b5f91sjhal.png",
];

// All assets combined for full preload
export const ALL_ASSETS = [
    ...CRITICAL_ASSETS,
    ...ONBOARDING_ASSETS,
    ...REQUEST_VIEW_ASSETS,
    ...AVATAR_ASSETS,
    ...UI_ICONS,
    ...PAYMENT_LOGOS,
];

// Preload a single image - returns a promise
const preloadImage = (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => {
            console.warn(`Failed to preload: ${src}`);
            resolve(); // Don't reject - continue with other images
        };
        img.src = src;
    });
};

// Preload multiple images with concurrency limit
export const preloadImages = async (
    urls: string[],
    concurrency: number = 4,
    onProgress?: (loaded: number, total: number) => void
): Promise<void> => {
    let loaded = 0;
    const total = urls.length;

    // Process in batches for controlled concurrency
    for (let i = 0; i < urls.length; i += concurrency) {
        const batch = urls.slice(i, i + concurrency);
        await Promise.all(batch.map(async (url) => {
            await preloadImage(url);
            loaded++;
            onProgress?.(loaded, total);
        }));
    }
};

// Preload critical assets first, then others in background
export const preloadAllAssets = async (
    onProgress?: (loaded: number, total: number) => void
): Promise<void> => {
    // Phase 1: Critical assets (blocking)
    await preloadImages(CRITICAL_ASSETS, 6, onProgress);

    // Phase 2: Everything else (non-blocking, in background)
    const remainingAssets = [
        ...ONBOARDING_ASSETS,
        ...REQUEST_VIEW_ASSETS,
        ...AVATAR_ASSETS,
        ...UI_ICONS,
        ...PAYMENT_LOGOS,
    ];

    // Don't await - let it run in background
    preloadImages(remainingAssets, 4).catch(() => {
        // Silently handle any errors
    });
};

// Check if assets are already cached (browser cache)
export const checkCacheStatus = (): { cached: number; total: number } => {
    // This is a heuristic - we can't truly check browser cache
    // But we can check if images load instantly (suggesting they're cached)
    return {
        cached: 0,
        total: ALL_ASSETS.length,
    };
};
