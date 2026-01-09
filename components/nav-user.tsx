"use client";
import {
  IconDotsVertical,
  IconNotification,
  IconUserCircle,
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { LogOut } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { Skeleton } from "./ui/skeleton";
import { useState, useEffect } from "react";

type User = {
  id: string;
  username: string;
  email: string;
  profile_picture?: string;
};

type session = {
  user: {
    app_metadata: {
      provider: string;
    };
    user_metadata: {
      avatar_url: string;
    };
    id: string;
    email: string;
  };
};

export function NavUser() {
  const { isMobile } = useSidebar();
  const [session, setSession] = useState<session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }: { data: { session: unknown } }) => {
        setSession(session ?? null);
      });
  }, []);

  console.log(session);

  useEffect(() => {
    if (!session) return;

    const getUser = async () => {
      const { data, error } = await supabase
        .from("users")
        .select("id, username, email, profile_picture")
        .eq("id", session?.user?.id)
        .single();

      if (error) {
        console.error("Error during the user call:", error.message);
        return;
      }
      console.log("Abgerufener User:", data);
      setUser(data);
      setLoading(false);
    };

    getUser();
  }, [session]);

  const router = useRouter();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {loading || !session ? (
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-2 w-[100px]" />
                    <Skeleton className="h-2 w-[150px]" />
                  </div>
                </div>
              ) : (
                <>
                  <Avatar className="h-8 w-8 rounded-4xl">
                    <AvatarImage
                      src={user?.profile_picture}
                      alt={user?.username}
                      className="object-cover"
                    />
                    <AvatarFallback className="rounded-lg">QI</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {user?.username}
                    </span>
                    <span className="text-muted-foreground truncate text-xs">
                      {user?.email}
                    </span>
                  </div>
                </>
              )}

              <IconDotsVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                {loading || !session ? (
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-2 w-[100px]" />
                      <Skeleton className="h-2 w-[150px]" />
                    </div>
                  </div>
                ) : (
                  <>
                    <Avatar className="h-8 w-8 rounded-4xl">
                      <AvatarImage
                        src={user?.profile_picture}
                        alt={user?.username}
                      />
                      <AvatarFallback className="rounded-lg">QI</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-medium">
                        {user?.username}
                      </span>
                      <span className="text-muted-foreground truncate text-xs">
                        {user?.email}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push("/home/profile")}>
                {loading || !session ? (
                  <Skeleton className="h-2 w-[130px]" />
                ) : (
                  <>
                    <IconUserCircle />
                    Account
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem>
                {loading || !session ? (
                  <Skeleton className="h-2 w-[130px]" />
                ) : (
                  <>
                    <IconNotification />
                    Notifications
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              {loading || !session ? (
                <Skeleton className="h-2 w-[120px]" />
              ) : (
                <div
                  className="flex items-center gap-2 w-full"
                  onClick={async () => {
                    setUser(null);
                    const { error } = await supabase.auth.signOut();
                    if (error) {
                      console.error("Error signing out:", error.message);
                    } else {
                      router.push("/auth");
                    }

                    setLoading(true);
                  }}
                >
                  <LogOut className="text-red-500" />
                  <span className="text-red-500">Logout</span>
                </div>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
