This is the admin interface for the Aurora Site Manager, built with [Next.js](https://nextjs.org).

## Authentication

The admin interface uses [NextAuth.js](https://next-auth.js.org/) (v5) for authentication with Keycloak as the identity provider.

### Setup

1. Make sure Keycloak is running (it should be available at http://localhost:8080 when using the provided docker-compose setup)
2. Create a new realm in Keycloak called `aurora` (if it doesn't exist already)
3. Create a new client in the `aurora` realm:
   - Client ID: `aurora-admin`
   - Client authentication: ON
   - Standard flow: ON
   - Direct access grants: ON
   - Service accounts roles: OFF
   - Valid redirect URIs: `http://localhost:3000/*`
   - Web origins: `http://localhost:3000`
4. After creating the client, go to the "Credentials" tab and note the client secret
5. Update the `.env.local` file with the correct client secret:
   ```
   KEYCLOAK_CLIENT_SECRET=your-client-secret-from-ginkeycloak
   ```
6. Create a test user in Keycloak:
   - Go to "Users" in the `aurora` realm
   - Click "Add user"
   - Fill in the username, email, and other details
   - After creating the user, go to the "Credentials" tab and set a password

### Environment Variables

The following environment variables are used for authentication:

- `NEXTAUTH_URL`: The URL of the Next.js app (default: http://localhost:3000)
- `NEXTAUTH_SECRET`: A secret key for NextAuth (generate a secure random string for production)
- `KEYCLOAK_CLIENT_ID`: The client ID for the Keycloak application (default: aurora-admin)
- `KEYCLOAK_CLIENT_SECRET`: The client secret for the Keycloak application
- `KEYCLOAK_ISSUER`: The issuer URL for the Keycloak realm (default: http://localhost:8080/realms/aurora)

### Authentication Flow

1. When a user tries to access a protected route, they are redirected to the login page
2. The login page has a "Sign in with Keycloak" button
3. When clicked, the user is redirected to Keycloak for authentication
4. After successful authentication, the user is redirected back to the admin interface
5. The user's session is stored in a JWT cookie
6. The user can sign out by clicking the user menu in the top right corner

### Protected Routes

All routes in the admin interface are protected by default, except for:
- `/login`: The login page
- `/error`: The error page
- `/api/auth/*`: The NextAuth API routes

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
