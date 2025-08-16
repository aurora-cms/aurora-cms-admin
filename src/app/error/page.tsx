"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuroraBackground } from "@/components/backgrounds/aurora-background";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";

export default function ErrorPage() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    setError(errorParam);
  }, [searchParams]);

  const getErrorMessage = () => {
    switch (error) {
      case "Configuration":
        return "There is a problem with the server configuration.";
      case "AccessDenied":
        return "You do not have access to this resource.";
      case "Verification":
        return "The token has expired or has already been used.";
      case "OAuthSignin":
        return "Error in the OAuth sign-in process.";
      case "OAuthCallback":
        return "Error in the OAuth callback process.";
      case "OAuthCreateAccount":
        return "Error creating OAuth account.";
      case "EmailCreateAccount":
        return "Error creating email account.";
      case "Callback":
        return "Error in the callback handler.";
      case "OAuthAccountNotLinked":
        return "Email already exists with different provider.";
      case "EmailSignin":
        return "Error sending email sign-in link.";
      case "CredentialsSignin":
        return "Sign in failed. Check the details you provided are correct.";
      case "SessionRequired":
        return "Please sign in to access this page.";
      default:
        return "An unexpected error occurred.";
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      {/* Aurora background */}
      <AuroraBackground />

      {/* Centered card using shadcn/ui */}
      <Card className="relative z-10 shadow-lg outline-2 outline-accent w-full max-w-md">
        <CardContent className="p-8">
          <div className="flex flex-col gap-8 items-center">
            <Image
              src="/static/logo-horizontal.svg"
              alt="Aurora CMS logo"
              width={180}
              height={38}
              priority
            />
            <h1 className="text-2xl font-bold text-center">Authentication Error</h1>
            <div className="text-center text-muted-foreground">
              <p className="mb-4">{getErrorMessage()}</p>
              <p>Error code: {error || "unknown"}</p>
            </div>
            <Link
              href="/login"
              className="w-full rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-foreground/90 font-medium text-sm sm:text-base h-12 px-5 text-center"
            >
              Return to Login
            </Link>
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
