"use client"

import * as React from "react";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {Spinner} from "@/components/ui/spinner";
import {signupUser} from '@/lib/Input-Validation';
import { Note } from "@/components/note";

interface SignupFormProps {
  containerVariants: Variants;
  itemVariants: Variants;
  switchToLogin: () => void;
  setSignUpClicked: (value: boolean) => void;
}

export function SignupForm({containerVariants, itemVariants, switchToLogin , setSignUpClicked}: SignupFormProps) {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleAuthError = (error:string) => {
      switch (error) {
        case 'Invalid login credentials':
          return 'E-Mail oder Passwort ist falsch.'
        case 'User already registered':
          return 'Diese E-Mail ist bereits registriert.'
        case 'Email not confirmed':
          return 'Bitte bestätige zuerst deine E-Mail-Adresse.'
        case `duplicate key value violates unique constraint "users_username_key"`:
          return 'Dieser Benutzername ist bereits vergeben.'  
        default:
          return error  
      }
  }
  const handleSignup = async () => {
  setErrorMsg('');
  setLoading(true);
  console.log(password,confirmPassword)
  const zodValidation = signupUser.safeParse({username, email, password, confirmPassword});
  if (zodValidation.success){
  const { data : dataE} = await supabase
   .from("users")
   .select("*")
   .eq("email", email)
   .single();

   if(dataE){
    setErrorMsg('Diese E-Mail ist bereits registriert.');
    setLoading(false);
    return;
  }

  const { data : dataSU, error : errorSU } = await supabase.auth.signUp({ email, password });
  if (errorSU) {
    setErrorMsg(handleAuthError(errorSU.message));
    setLoading(false);
    return;
  }

  if (dataSU.user) {
    const { error: insertError } = await supabase.from('users').insert([{ id: dataSU.user.id, username , email}]);
    if (insertError) {
      setErrorMsg(handleAuthError(insertError.message));
      setLoading(false);
      return;
    }
  }
  setSignUpClicked(true);
}else{
  setLoading(false);
  setErrorMsg(JSON.parse(zodValidation.error.message)[0].message); // puuting out only a singular error should also work with zod declerations inside the object but everything is down rn, so i cant look it up.
}
}


  return (
    <motion.div className="w-full max-w-sm" variants={containerVariants} initial="hidden" animate="visible">
      <motion.h1 variants={itemVariants} className="text-3xl font-bold tracking-tight mb-2">Create an Account</motion.h1>
      <motion.p variants={itemVariants} className="text-muted-foreground mb-8">
        Enter your credentials to create your account.
      </motion.p>

      <motion.div variants={itemVariants} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} placeholder="m@example.com" onChange={(e) => setEmail(e.target.value)} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
        </div>
 
        {errorMsg && (
                          <div className="w-full">
                            <Note type="error">{errorMsg}</Note>
                          </div>
        )}
        <Button className="w-full" onClick={handleSignup}>{loading ? <Spinner className="size-5" /> : "Sign up"}</Button>
      </motion.div>

      <motion.p variants={itemVariants} className="text-center text-sm text-muted-foreground mt-8">
        You already have an account?{" "}
        <button className="font-medium text-primary hover:underline" onClick={switchToLogin}>Login</button>
      </motion.p>
    </motion.div>
  )
}
