/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { signupUser } from "@/lib/Input-Validation";
import { Note } from "@/components/note";
import { Check } from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Turnstile } from "@marsidev/react-turnstile";

interface SignupFormProps {
  containerVariants: Variants;
  itemVariants: Variants;
  switchToLogin: () => void;
  setSignUpClicked: (value: boolean) => void;
}
const passwordCriteria = {
  minLength: 12,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasDigit: /[0-9]/,
  hasSpecialChar: /[^A-Za-z0-9]/,
  twoInARow: /(.)\1/,
};

type CriteriaStatus = {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasDigit: boolean;
  hasSpecialChar: boolean;
  noTripleRepeat: boolean;
};

export function SignupForm({
  containerVariants,
  itemVariants,
  switchToLogin,
  setSignUpClicked,
}: SignupFormProps) {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
    const [formError, setFormError] = useState<any>(false);
    const [turnstileToken, setTurnstileToken] = useState<any>(false);
  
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
  const [status, setStatus] = useState<CriteriaStatus>({
    minLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasDigit: false,
    hasSpecialChar: false,
    noTripleRepeat: false,
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);

    setStatus({
      minLength: value.length >= passwordCriteria.minLength,
      hasUppercase: passwordCriteria.hasUppercase.test(value),
      hasLowercase: passwordCriteria.hasLowercase.test(value),
      hasDigit: passwordCriteria.hasDigit.test(value),
      hasSpecialChar: passwordCriteria.hasSpecialChar.test(value),
      noTripleRepeat: !passwordCriteria.twoInARow.test(value),
    });
  };

  const handleAuthError = (error: string) => {
    switch (error) {
      case "Invalid login credentials":
        return "E-Mail oder Passwort ist falsch.";
      case "User already registered":
        return "Diese E-Mail ist bereits registriert.";
      case "Email not confirmed":
        return "Bitte bestätige zuerst deine E-Mail-Adresse.";
      case `duplicate key value violates unique constraint "users_username_key"`:
        return "Dieser Benutzername ist bereits vergeben.";
      default:
        return error;
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

  if (!turnstileToken) {
  setErrorMsg(formError || "CAPTCHA validation failed");
  setLoading(false);
  return;
}


    const zodValidation = signupUser.safeParse({
      username,
      email,
      password,
      confirmPassword,
    });
    if (zodValidation.success) {
      const { data: dataE } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .single();

      if (dataE) {
        setErrorMsg("Diese E-Mail ist bereits registriert.");
        setLoading(false);
        return;
      }

      const { data: dataSU, error: errorSU } = await supabase.auth.signUp({
        email,
        password,
      });
      if (errorSU) {
        setErrorMsg(handleAuthError(errorSU.message));
        setLoading(false);
        return;
      }

      if (dataSU.user) {
        const { error: insertError } = await supabase
          .from("users")
          .insert([{ id: dataSU.user.id, username, email }]);
        if (insertError) {
          setErrorMsg(handleAuthError(insertError.message));
          setLoading(false);
          return;
        }
      }
      setSignUpClicked(true);
    } else {
      setLoading(false);
      setErrorMsg(JSON.parse(zodValidation.error.message)[0].message); // puting out only a singular error should also work with zod declerations inside the object but everything is down rn, so i cant look it up.
    }
  };

  return (
  <form method="POST" onSubmit={handleSignup}>
    <motion.div
      className="w-full max-w-sm"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h1
        variants={itemVariants}
        className="text-3xl font-bold tracking-tight mb-2"
      >
        Create an Account
      </motion.h1>
      <motion.p variants={itemVariants} className="text-muted-foreground mb-8">
        Enter your credentials to create your account.
      </motion.p>

      <motion.div variants={itemVariants} className="space-y-6">
        <div className="space-y-2 ">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            placeholder="m@example.com"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2 relative">
          <Label htmlFor="password">Password</Label>

          <Popover open={showPopover} onOpenChange={setShowPopover}>
            <PopoverTrigger asChild>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={handleChange}
                onFocus={() => setShowPopover(true)}
                onBlur={() => setShowPopover(false)}
                aria-describedby="password-criteria"
                required
              />
            </PopoverTrigger>

            <PopoverContent
              className="w-full mt-2 p-4"
              role="dialog"
              aria-modal="false"
              aria-labelledby="password-criteria-title"
            >
              <ul
                className="space-y-2"
                id="password-criteria"
                role="alert"
                aria-live="polite"
              >
                <li id="password-criteria-title">
                  <h2 className="text-sm font-medium">Password Criteria</h2>
                </li>

                <li className="flex items-center gap-2 text-sm">
                  {status.minLength && (
                    <Check
                      className="w-4 h-4 text-green-600"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      status.minLength ? "text-green-600" : "text-gray-500"
                    }
                  >
                    Minimum 12 characters
                  </span>
                </li>

                <li className="flex items-center gap-2 text-sm">
                  {status.hasUppercase && (
                    <Check
                      className="w-4 h-4 text-green-600"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      status.hasUppercase ? "text-green-600" : "text-gray-500"
                    }
                  >
                    At least one uppercase letter
                  </span>
                </li>

                <li className="flex items-center gap-2 text-sm">
                  {status.hasLowercase && (
                    <Check
                      className="w-4 h-4 text-green-600"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      status.hasLowercase ? "text-green-600" : "text-gray-500"
                    }
                  >
                    At least one lowercase letter
                  </span>
                </li>

                <li className="flex items-center gap-2 text-sm">
                  {status.hasDigit && (
                    <Check
                      className="w-4 h-4 text-green-600"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      status.hasDigit ? "text-green-600" : "text-gray-500"
                    }
                  >
                    At least one number
                  </span>
                </li>

                <li className="flex items-center gap-2 text-sm">
                  {status.hasSpecialChar && (
                    <Check
                      className="w-4 h-4 text-green-600"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      status.hasSpecialChar ? "text-green-600" : "text-gray-500"
                    }
                  >
                    At least one special character
                  </span>
                </li>

                <li className="flex items-center gap-2 text-sm">
                  {status.noTripleRepeat && (
                    <Check
                      className="w-4 h-4 text-green-600"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      status.noTripleRepeat ? "text-green-600" : "text-gray-500"
                    }
                  >
                    No three identical characters in a row
                  </span>
                </li>
              </ul>
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <div>
                 <Turnstile
                   siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                   onSuccess={onTurnstileSuccess}
                   onError={onTurnstileError}    
                   onExpire={onTurnstileExpire}  
                 />
      </div>

        {errorMsg && (
          <div className="w-full">
            <Note type="error">{errorMsg}</Note>
          </div>
        )}
        <Button className="w-full" type="submit">
          {loading ? <Spinner className="size-5" /> : "Sign up"}
        </Button>
      </motion.div>

      <motion.p
        variants={itemVariants}
        className="text-center text-sm text-muted-foreground mt-8"
      >
        You already have an account?{" "}
        <button
          className="font-medium text-primary hover:underline"
          onClick={switchToLogin}
        >
          Login
        </button>
      </motion.p>
    </motion.div>
    </form>
  );
}
