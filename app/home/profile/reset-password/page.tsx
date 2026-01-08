'use client'

import { useState, useEffect } from "react";
import { changePassword } from "@/lib/Input-Validation";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import { Spinner } from "@/components/spinner-1";

    type input = {
        new_password: string,
        confirm_password: string,
    }

    type session = {
        user: {
            app_metadata:{
            provider: string
            },
            user_metadata:{
            avatar_url: string
            },
            id: string,
            email: string
        }
    }

export default function ResetPassword () {

    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState<session | null>(null);
    const [errorMsg, setErrorMsg] = useState("");
    // const [isRecovery,setIsRecovery] = useState(true);  /* should be false */
    
    const [input, setInput] = useState<input>({
        new_password: "",
        confirm_password: ""
    });

useEffect(() => {
    const getSession = async () => {
        await supabase.auth.onAuthStateChange((event, session) => {

        console.log(event)
    // if (event === 'PASSWORD_RECOVERY') {
        setSession(session)
        setLoading(false)
    //     setIsRecovery(true)
    // }
    })
};
        
            getSession();
          }, []);

    
    const updatePassword = async (
    event:  { preventDefault(): void },
    new_password: string,
    confirmPassword: string
    ) => {

    event.preventDefault();

    const zodValidation = changePassword.safeParse({
      password: new_password,
      confirmPassword,
    });

    if (zodValidation.success) {
                       
        const { error }: {error: {message: string}} = await supabase.auth.updateUser({
        password: new_password,
      }); 

      if(error){
        setErrorMsg(error.message)
      }else{
         toast("password updated succesfully", {
            description: "If anything didnt update yet, please reload the page",
            action: {
              label: "Close",
              onClick: () => {},
            },
          })
      };

    } else {
      setLoading(false);
      setErrorMsg(JSON.parse(zodValidation.error.message)[0].message);
    }
  };
    
    return(
    <>
      {(/*isRecovery &&*/ (session?.user.app_metadata.provider=='email')) ? 
        <>
        {!loading ? (
        <form
            onSubmit={(event) =>
              updatePassword(event, input.new_password, input.confirm_password)
            }
            className="space-y-3"
          >
            <input
              type="password"
              placeholder="New password"
              value={input.new_password}
              onChange={(event) =>
                setInput((prev) => ({ ...prev, new_password: event.target.value }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
            <input
              type="password"
              placeholder="Repeat password"
              value={input.confirm_password}
              onChange={(event) =>
                setInput((prev) => ({
                  ...prev,
                  confirm_password: event.target.value,
                }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Change password
            </button>
            {errorMsg !== "" && (
              <p className="text-sm text-red-500">{errorMsg}</p>
            )}
          </form>
          ): <Spinner/>}
        </>
        : <p style={{color: "red"}}>You need to access this site through the reset password Email</p>}
    </>
    )
}