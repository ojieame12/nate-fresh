"use client";

import React from "react";

function Splash() {
    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 bg-default-background py-12 mobile:rounded-lg mobile:px-0 mobile:py-0">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center justify-center gap-2 rounded-lg px-2 py-2 bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764683117/uploads/13740/lnsmoxn8vigbceytgnwh.svg')] bg-no-repeat bg-[right_bottom_-9rem] bg-brand-1000 mobile:w-96 mobile:grow mobile:shrink-0 mobile:basis-0 mobile:px-0 mobile:py-0">
                <img
                    className="flex-none"
                    src="https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg"
                />
            </div>
        </div>
    );
}

export default Splash;
