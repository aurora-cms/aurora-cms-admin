import UserMenu from "./user-menu";
import {Session} from "next-auth";
import {auth} from "@/auth";


export default async function UserMenuContainer() {
  let session: Session | null = null;

  try {
    // Ensure the auth function is available and returns a session
    session = await auth();
    if (!session?.user) {
      return null; // Return null if no user is authenticated
    }
  } catch (error) {
    return null;
  }

  return <UserMenu user={session.user}/>;
}