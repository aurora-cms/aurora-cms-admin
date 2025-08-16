import TaskManager from "./task-manager";
import {Session} from "next-auth";
import {auth} from "@/auth";

export default async function TaskManagerContainer() {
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

  return <TaskManager />;
}