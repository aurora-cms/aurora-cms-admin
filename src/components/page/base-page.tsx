import {AuroraBackground} from "@/components/backgrounds/aurora-background";
import React from "react";

export default function BasePage({children}: {children: React.ReactNode}) {
    return (
        <div className="relative flex flex-1 items-center justify-center w-full h-full">
            <div className="relative z-10 w-full">
                {children}
            </div>
        </div>
    );
}
