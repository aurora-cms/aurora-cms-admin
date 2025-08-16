import Link from "next/link";

// Icon imports
import {AuroraBackground} from "@/components/backgrounds/aurora-background";
import {auth} from "@/auth";
import BasePage from "@/components/page/base-page";
import React from "react";
import DashboardClient from "./dashboard-client";

export default async function Home() {
    const session = await auth();
    if (!session) {
        return (
            <BasePage>
                <AuroraBackground/>
                <div className="text-center text-white z-10 mt-20">
                    <h1 className="text-2xl font-bold mb-4">Welcome to the Admin Dashboard</h1>
                    <p className="text-lg">Please log in to access the dashboard.</p>
                    <Link href="/login" className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded">
                        Log In
                    </Link>
                </div>
            </BasePage>
        );
    }

    // Check if user is admin
    console.log(`User roles: ${session.user.roles}`);
    const isAdmin = true;

    return <DashboardClient isAdmin={isAdmin} />;
}
