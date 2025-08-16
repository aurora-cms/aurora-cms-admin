import {signIn} from "@/auth";
import {AuroraBackground} from "@/components/backgrounds/aurora-background";
import {Card, CardContent, CardFooter} from "@/components/ui/card";
import Image from "next/image";

export default function LoginPage() {

    const handleLogin = async () => {
        "use server";
        await signIn("keycloak", {redirect: true, redirectTo: "/"});
    };
    const session = null; // Placeholder for session management, if needed
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            {/* Aurora background */}
            <AuroraBackground/>

            {/* Centered card using shadcn/ui */}
            <Card
                className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 shadow-lg outline-2 outline-accent w-full max-w-md">
                <CardContent className="p-8">
                    <div className="flex flex-col gap-8 items-center">
                        <Image
                            src="/static/logo-horizontal-diap.svg"
                            alt="Aurora CMS logo"
                            width={474}
                            height={111}
                            priority
                        />
                        <h1 className="text-2xl font-bold text-center">Admin Login</h1>
                        <p className="text-center text-muted-foreground">
                            Sign in to access the Aurora admin panel
                        </p>
                        <button
                            onClick={handleLogin}
                            className="w-full rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-foreground/90 font-medium text-sm sm:text-base h-12 px-5"
                        >
                            Sign in with Keycloak
                        </button>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-center pb-8">
                    <p className="text-sm text-muted-foreground">
                        Powered by Aurora CMS
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}