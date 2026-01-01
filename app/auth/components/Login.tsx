/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import * as React from "react";
import { useState, useCallback } from "react";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Chrome } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { signInUser } from '@/lib/Input-Validation';
import { Note } from "@/components/note";
import { Turnstile, TurnstileTheme } from "@marsidev/react-turnstile";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { changeEmail } from "@/lib/Input-Validation";
import { toast } from "sonner";


interface LoginFormProps {
  containerVariants: Variants;
  itemVariants: Variants;
  switchToSignup: () => void;
}

export function LoginForm({ containerVariants, itemVariants, switchToSignup }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<any>(false);
  const [turnstileToken, setTurnstileToken] = useState<any>("");
  const [resetEmail, setResetEmail] = useState<string>('');

  const onTurnstileSuccess = useCallback((token: any) => {
    console.log("Turnstile success, token received");
    setTurnstileToken(token);
    setFormError(""); // Fehler entfernen, falls vorher einer da war
  }, []);
 
  const onTurnstileError = useCallback(() => {
    setFormError("Sicherheitsprüfung fehlgeschlagen. Bitte Seite neu laden.");
  }, []);
 
  const onTurnstileExpire = useCallback(() => {
    setTurnstileToken("");
    setFormError("Sicherheitsprüfung abgelaufen. Bitte erneut bestätigen.");
  }, []);

    const handleAuthError = (error:string) => {
      switch (error) {
        case 'Invalid login credentials':
          return 'E-Mail oder Passwort ist falsch.'
        case 'User already registered':
          return 'Diese E-Mail ist bereits registriert.'
        case 'Email not confirmednp':
          return 'Bitte bestätige zuerst deine E-Mail-Adresse.'
        default:
          return 'A unknown error occured: ' + error
    }
  }

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    
  setLoading(true);

if (!turnstileToken) {
  setErrorMsg(formError || "CAPTCHA validation failed");
  setLoading(false);
  return;
}

    const zodValidation = signInUser.safeParse({ email, password })
    console.log(zodValidation);
    if(zodValidation.success){
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setErrorMsg(handleAuthError(error.message))
      setLoading(false)
    }else{
      setLoading(false)
      redirect('/home')
    };
    }else{
      setLoading(false)
      setErrorMsg(JSON.parse(zodValidation.error.message)[0].message); 
    }
  }

  const handleGoogleLogIn = async () => {
  setLoading(true);
  setErrorMsg('');

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${location.origin}/auth`,
    },
  });

  if (error) {
    setErrorMsg(handleAuthError(error.message));
    setLoading(false);
    return;
  }
};

const handleForgotPassword = async (email: string,) => {

const zodValidation = changeEmail.safeParse({email})

if(zodValidation.success){
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: 'http://localhost:3000/home/profile/reset-password',
})

  if(error){
        toast.error("Couldn't send the email", {
      description: "Please try again later.",
      action: {
        label: "Close",
        onClick: () => {},
      },
    });
  }else{
    toast("Reset Email sent succesfully", {
                description: "Please check your Email inbox",
                action: {
                  label: "Close",
                  onClick: () => {},
          },
    });
  }
}else{
  setLoading(false)
          toast.error(JSON.parse(zodValidation.error.message)[0].message, {
      description: "Please try again.",
      action: {
        label: "Close",
        onClick: () => {},
      },
    });; 
}

}

  return (
    <form method="POST" onSubmit={handleLogin}>
    <motion.div className="w-full max-w-sm" variants={containerVariants} initial="hidden" animate="visible">
      <motion.h1 variants={itemVariants} className="text-3xl font-bold tracking-tight mb-2">
        Welcome Back
      </motion.h1>
      <motion.p variants={itemVariants} className="text-muted-foreground mb-8">
        Enter your credentials to access your account.
      </motion.p>

      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 mb-6">
        <Button variant="outline" onClick={handleGoogleLogIn}>
          <Chrome className="mr-2 h-4 w-4" />
          Google
        </Button>
      </motion.div>

      <motion.div variants={itemVariants} className="relative mb-6">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} placeholder="m@example.com" onChange={(e) => setEmail(e.target.value)} required/>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="bg-blue-500 hover:bg-blue-500"
                                    style={{ color: "white" }}
                                  >
                                    Forgot Password?
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Enter the Email from the Account
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      <Input id="resetEmail" placeholder="m@example.com" type="email" className="w-full py-2" value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} />
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-blue-500 hover:bg-blue-800"
                                      type="submit"
                                      onClick={() => handleForgotPassword(resetEmail)}
                                    >
                                      Send Reset Email
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
          </div>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {errorMsg && (
                  <div className="w-full">
                    <Note type="error">{errorMsg}</Note>
                  </div>
        )}
                  <div>
                 <Turnstile
                   siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                   onSuccess={onTurnstileSuccess}
                   onError={onTurnstileError}    
                   onExpire={onTurnstileExpire} 
                   options={{theme:"light"}}
                 />
      </div>
        <Button className="w-full">{loading ? <Spinner className="size-5" /> : "Log In"}</Button>
      </motion.div>

      <motion.p variants={itemVariants} className="text-center text-sm text-muted-foreground mt-8">
        {/* eslint-disable-next-line react/no-unescaped-entities */}
        Don't have an account?{" "}
        <button className="font-medium text-primary hover:underline" onClick={switchToSignup}>
          Sign up
        </button>
      </motion.p>
    </motion.div>
    </form>
  )
}


export function SpinnerSize() {
  return (
    <div className="flex items-center gap-6">
      <Spinner className="size-3" />
      <Spinner className="size-4" />
      <Spinner className="size-6" />
      <Spinner className="size-8" />
    </div>
  )
}

