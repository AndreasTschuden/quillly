"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import AvatarUpload from "@/components/emptyAvatar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

import {
  changePassword,
  changeUsername,
  changeEmail,
} from "@/lib/Input-Validation";

/* ================= TYPES ================= */

type Session = {
  user: {
    id: string;
    email: string;
    app_metadata: { provider: string };
    user_metadata: { avatar_url?: string };
  };
};

type ErrorMsg = {
  username: string;
  email: string;
  password: string;
  profile_picture: string;
};

type InputState = {
  username: string;
  email: string;
  profile_picture: string;
  password: string;
  new_password: string;
  confirm_password: string;
};

/* ================= COMPONENT ================= */

export default function Profile() {
  const router = useRouter();

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const [input, setInput] = useState<InputState>({
    username: "",
    email: "",
    profile_picture: "",
    password: "",
    new_password: "",
    confirm_password: "",
  });

  const [errorMsg, setErrorMsg] = useState<ErrorMsg>({
    username: "",
    email: "",
    password: "",
    profile_picture: "",
  });

  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const showAvatarRemove = useState(false);

  /* ================= EFFECTS ================= */

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });
  }, []);

  useEffect(() => {
    if (!session) return;

    const loadUser = async () => {
      const { data, error } = await supabase
        .from("users")
        .select("username, email, profile_picture")
        .eq("id", session.user.id)
        .single();

      if (error) {
        console.error(error);
        return;
      }

      setInput({
        username: data.username,
        email: data.email,
        profile_picture: data.profile_picture ?? "",
        password: "",
        new_password: "",
        confirm_password: "",
      });

      setLoading(false);
    };

    loadUser();
  }, [session]);

  /* ================= ACTIONS ================= */

  const updateUsername = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = changeUsername.safeParse({ username: input.username });
    if (!parsed.success) {
      setErrorMsg((p) => ({
        ...p,
        username: JSON.parse(parsed.error.message)[0].message,
      }));
      return;
    }

    const { error } = await supabase
      .from("users")
      .update({ username: input.username })
      .eq("id", session?.user.id);

    error
      ? setErrorMsg((p) => ({ ...p, username: error.message }))
      : toast("Username updated");
  };

  const updateEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = changeEmail.safeParse({ email: input.email });
    if (!parsed.success) {
      setErrorMsg((p) => ({
        ...p,
        email: JSON.parse(parsed.error.message)[0].message,
      }));
      return;
    }

    const { error } = await supabase.auth.updateUser({ email: input.email });

    error
      ? setErrorMsg((p) => ({ ...p, email: error.message }))
      : toast("Email updated");
  };

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = changePassword.safeParse({
      password: input.new_password,
      confirmPassword: input.confirm_password,
    });

    if (!parsed.success) {
      setErrorMsg((p) => ({
        ...p,
        password: JSON.parse(parsed.error.message)[0].message,
      }));
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: input.new_password,
    });

    error
      ? setErrorMsg((p) => ({ ...p, password: error.message }))
      : toast("Password updated");
  };

  /* ================= RENDER ================= */

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

return (
  <div className="mx-auto max-w-6xl px-6 py-10">
    {/* Header */}
    <div className="mb-10">
      <h1 className="text-3xl font-semibold">Profile</h1>
      <p className="text-muted-foreground">
        Manage your account information and security
      </p>
    </div>

    <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
      {/* LEFT COLUMN */}
      <div className="space-y-6">
        <div className="flex flex-col items-center gap-4">
          {session?.user.app_metadata.provider === "email" ? (
            <>
              <AvatarUpload
                key={input.profile_picture}
                picture={input.profile_picture}
                setProfilePicture={setProfilePicture}
                showAvatarRemove={showAvatarRemove}
              />

              <Button variant="outline" className="bg-gray-100 w-full">Upload picture</Button>
              <Button variant="outline" className="w-full">
                Remove picture
              </Button>

              {errorMsg.profile_picture && (
                <p className="text-sm text-destructive">
                  {errorMsg.profile_picture}
                </p>
              )}
            </>
          ) : (
            <Avatar className="h-28 w-28">
              <AvatarImage src={session?.user.user_metadata.avatar_url} />
              <AvatarFallback>NA</AvatarFallback>
            </Avatar>
          )}
        </div>

        <Separator />

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="w-full">
              Delete account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Delete your account permanently?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive"
                onClick={() => deleteAccount(session?.user?.id)}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* RIGHT COLUMN */}
      <div className="space-y-10 md:col-span-2">
        {/* Username */}
        <form
          onSubmit={(e) => updateUsername(e, input.username)}
          className="space-y-3"
        >
          <Label>Username</Label>
          <Input
            value={input.username}
            onChange={(e) =>
              setInput((p) => ({ ...p, username: e.target.value }))
            }
          />
          <Button variant="outline" className="bg-gray-100">Change username</Button>
          {errorMsg.username && (
            <p className="text-sm text-destructive">{errorMsg.username}</p>
          )}
        </form>

        <Separator />

        {/* Email */}
        <form
          onSubmit={(e) => updateUserMail(e, input.email)}
          className="space-y-3"
        >
          <Label>Email</Label>
          <Input
            value={input.email}
            onChange={(e) =>
              setInput((p) => ({ ...p, email: e.target.value }))
            }
          />
          <Button variant="outline" className="bg-gray-100">Change email</Button>
          {errorMsg.email && (
            <p className="text-sm text-destructive">{errorMsg.email}</p>
          )}
        </form>

        {session?.user.app_metadata.provider === "email" && (
          <>
            <Separator />

            {/* Password */}
            <form
              onSubmit={(e) =>
                updatePassword(
                  e,
                  input.password,
                  input.new_password,
                  input.confirm_password
                )
              }
              className="space-y-3"
            >
              <Label>Change password</Label>
              <Input
                type="password"
                placeholder="Current password"
                value={input.password}
                onChange={(e) =>
                  setInput((p) => ({ ...p, password: e.target.value }))
                }
              />
              <Input
                type="password"
                placeholder="New password"
                value={input.new_password}
                onChange={(e) =>
                  setInput((p) => ({ ...p, new_password: e.target.value }))
                }
              />
              <Input
                type="password"
                placeholder="Confirm password"
                value={input.confirm_password}
                onChange={(e) =>
                  setInput((p) => ({ ...p, confirm_password: e.target.value }))
                }
              />
              <Button variant="outline" className="bg-gray-100">Change password</Button>
              {errorMsg.password && (
                <p className="text-sm text-destructive">
                  {errorMsg.password}
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  </div>
);
}