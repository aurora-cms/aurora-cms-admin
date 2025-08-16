import NextAuth, {DefaultSession} from "next-auth";
import { JWT } from "next-auth/jwt"
import Keycloak from "next-auth/providers/keycloak";

export const {handlers, signIn, signOut, auth} = NextAuth({
    debug: true,
    providers: [Keycloak({
        name: "Keycloak",
        clientId: process.env.KEYCLOAK_CLIENT_ID,
        clientSecret: process.env.KEYCLOAK_CLIENT_SECRET,
        issuer: process.env.KEYCLOAK_ISSUER,
        authorization: {
            params: {
                scope: "openid profile email roles",
            },
        },
        profile(profile) {
            console.log("Keycloak profile", profile);
            return {
                id: profile.sub,
                name: profile.name,
                email: profile.email,
                image: profile.picture || profile.avatar_url,
                roles: profile.realm_access.roles ?? [],
                isSuperAdmin: profile.realm_access.roles?.includes("super-admin") || false,
                isTenantAdmin: profile.realm_access.roles?.includes("tenant-admin") || false,
                isUser: profile.realm_access.roles?.includes("tenant-user") || false,
            };
        }
    })],
    callbacks: {
        jwt({token, user}) {
            if (user) {
                token.id = user.id;
                token.roles = user.roles;
            }
            return token;
        },
        session({session, token}) {
            if (token) {
                session.user.id = String(token.id as number);
                session.user.isSuperAdmin = token.roles?.includes("super-admin") || false;
                session.user.isTenantAdmin = token.roles?.includes("tenant-admin") || false;
                session.user.isUser = token.roles?.includes("tenant-user") || false;
            }
            return session;
        },
    },
});

declare module "next-auth" {
    interface Session {
        user: {
            roles: string[];
            name?: string | null;
            email?: string | null;
            image?: string | null;
            isSuperAdmin?: boolean;
            isTenantAdmin?: boolean;
            isUser?: boolean;
        } & DefaultSession["user"];
    }

    interface User {
        id: string;
        roles: string[];
        isSuperAdmin?: boolean;
        isTenantAdmin?: boolean;
        isUser?: boolean;
    }
}
declare module "next-auth/jwt" {
    /** Returned by the `jwt` callback and `auth`, when using JWT sessions */
    interface JWT {
        /** OpenID ID Token */
        idToken?: string
        roles: string[];
    }
}