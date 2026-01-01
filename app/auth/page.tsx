/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useEffect } from "react";
import { redirect} from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { motion, Variants } from "framer-motion";
import { ImageSlider } from "@/components/ui/image-slider";
import { LoginForm } from "@/app/auth/components/Login";
import { SignupForm } from "@/app/auth/components/Signup";
import { EmailVerificationNotice } from "./components/EmailVerificationNotice";


export default function Auth() {
  const [session, setSession] = useState<unknown>(null);
  const [signUp, setSignUp] = useState(false);
  const [signUpClicked, setSignUpClicked] = useState<boolean>(false);


  const images = [
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1754051486494-cfdbf29a589c?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1504051771394-dd2e66b2e08f?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1752574112194-95ccc6109ce8?w=900&auto=format&fit=crop&q=60",
  ];

  const containerVariants: Variants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } } };
  const itemVariants: Variants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100, damping: 12 } } };

  useEffect(() => { supabase.auth.getSession().then(({ data: { session } }) => setSession(session ?? null)); }, []);
  useEffect(() => {
    const createUserIfNotExists = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) return;

      // Prüfen, ob User schon existiert
      console.log(user)
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!existingUser) {
        // User anlegen
        await supabase.from('users').insert({
          id: user.id,
          email: user.email,
          username: user.user_metadata.full_name
        });
      }
    };

    createUserIfNotExists();
  }, []);
  useEffect(() => { if (session) redirect('/home'); }, [session]);

  return (
    <div className="w-full h-screen min-h-[700px] flex items-center justify-center bg-background p-4">
      <motion.div className="w-full max-w-5xl h-[700px] grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border"
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}>
        
        <div className="hidden lg:block"><ImageSlider images={images} interval={4000} /></div>
        <div className="w-full h-full bg-card text-card-foreground flex flex-col items-center justify-center p-8 md:p-12 overflow-y-auto">
          {
          signUp 
            ? signUpClicked 
                  ? <EmailVerificationNotice switchToLogin={() => {setSignUp(false) 
                                                                  setSignUpClicked(false)}}/>
                  : <SignupForm containerVariants={containerVariants} itemVariants={itemVariants} switchToLogin={() => setSignUp(false)} setSignUpClicked={setSignUpClicked} />
            : <LoginForm containerVariants={containerVariants} itemVariants={itemVariants} switchToSignup={() => setSignUp(true)} />
          }
        </div>
      </motion.div>
    </div>
  );
} 
