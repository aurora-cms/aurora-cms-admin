"use client";

import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { User, LogOut } from "lucide-react";
import {User as SessionUser} from "next-auth";
import {signOut} from "next-auth/react";

export default function UserMenu({user}: {user?: SessionUser}) {
  const handleSignOut = async () => {
    try {
      await signOut({ redirect:true, redirectTo: "/login" });
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name || "User"}
              className="h-8 w-8 rounded-full"
            />
          ) : (
            <User className="h-4 w-4" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          {user?.name || "User"}<br />
          <span className="text-xs font-normal text-muted-foreground">{(user?.isSuperAdmin) && "Super Admin"}</span>
        </DropdownMenuLabel>
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          {user?.email || ""}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}