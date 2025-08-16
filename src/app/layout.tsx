import type {Metadata, Viewport} from "next";
import React, {ReactNode} from "react";
import {Open_Sans} from "next/font/google";
import Image from "next/image";

import "./globals.css"
import ServiceHealth from "@/components/ui/service-health";
import ServiceHealthGuard from "@/components/ui/service-health-guard";
import {Providers} from "./providers";
import UserMenuContainer from "@/components/ui/user-menu-container";
import {Toaster} from "@/components/ui/sonner";
import TaskManagerContainer from "@/components/ui/task-manager-container";
import {AuroraBackground} from "@/components/backgrounds/aurora-background";

const openSans = Open_Sans({
    preload: true,
    variable: "--font-open-sans",
});

// TODO: fix icons + manifest
export const metadata: Metadata = {
    title: "Aurora",
    description: "Aurora",
    icons: {},
    manifest: "",
    generator: "Aurora multi-site CMS",
    applicationName: "Aurora",
    referrer: "strict-origin-when-cross-origin",
    authors: [{
        name: "Combat Jongerenmarketing en -communicatie B.V.",
        url: "https://www.combat.nl/"
    }, {name: "Christiaan van Dam", url: "https://www.chrisvandam.name/"}],
    publisher: "Combat Jongerenmarketing en -communicatie B.V.",
    robots: {
        index: false,
        follow: false,
    },
};

export const viewport: Viewport = {
    themeColor: "#000",
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
    userScalable: true,
    viewportFit: "cover",
}

export default async function RootLayout({children}: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="en" className="dark h-full" suppressHydrationWarning>
        <body className={`${openSans.className} font-sans antialiased inset-0 overflow-hidden`} style={{margin: 0}}>
        <div className="fixed inset-0 z-0">
            <AuroraBackground/>
        </div>
        <div className="flex flex-col h-screen w-full fixed inset-0">
            {/* Header at the top */}
            <header className="flex justify-between items-center p-4 bg-background/80 backdrop-blur-sm z-20 w-full">
                <div className="flex items-center">
                    <Image
                        src="/static/logo-horizontal-diap.svg"
                        alt="Aurora Logo"
                        width={120}
                        height={40}
                        className="mr-4"
                    />
                </div>
                <Providers>
                    <div className="flex items-center space-x-4">
                        <TaskManagerContainer/>
                        <UserMenuContainer/>
                    </div>
                </Providers>
            </header>
            {/* Center content scrolls horizontally like iOS */}
            <main className="flex-1 overflow-x-auto overflow-y-auto w-full inset-0">
                <Providers>
                    <div className="flex flex-row w-full h-full">
                        <ServiceHealthGuard>
                            {children}
                        </ServiceHealthGuard>
                    </div>
                </Providers>
            </main>
            {/* Footer at the bottom */}
            <footer className="w-full flex flex-row items-center justify-between py-3 px-4 z-10 bg-slate-950">
                <div className="flex-1"></div>
                <div className="flex-1 text-center text-white">
                    <p>
                        Copyright © 2025 <a href="https://www.combat.nl/" target="_blank" rel="noreferrer"
                                            className="text-white hover:underline">Combat</a>
                    </p>
                </div>
                <div className="flex-1 flex justify-end items-center text-white">
                    <span className="mx-2">Service status:</span> <ServiceHealth/>
                </div>
            </footer>
        </div>
        <Toaster position="top-center"/>
        </body>
        </html>
    )
};
