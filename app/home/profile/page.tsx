"use client";
import React from "react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { fetchAllUsers, type User } from "./actions";
import { Value } from "@radix-ui/react-select";
import { Spinner } from "@/components/ui/spinner";
import {
  changePassword,
  changeUsername,
  changeEmail,
} from "@/lib/Input-Validation";
import { email, unknown } from "zod";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AvatarUpload from "@/components/emptyAvatar";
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
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation"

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

type errorMsg = {
    username: string,
    email: string,
    password: string,
    profile_picture: string
}

type input = {
        username: string,
        email: string,
        profile_picture: string,
        password: string,
        new_password: string,
        confirm_password: string,
}

const Profile = () => {
  const [session, setSession] = useState<session | null>(null);
  const [user, setUser] = useState<unknown>(null);
  const [input, setInput] = useState<input>({       
    username: "",
        email: "",
        profile_picture: "",
        password: "",
        new_password: "",
        confirm_password: ""
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<errorMsg>({
    username: "",
    email: "",
    password: "",
    profile_picture: ""
  });
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const showAvatarRemove = useState(false);

  useEffect(() => {

    setLoading(true);

    const getSession = async () => {
      await supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session ?? null);
      });
    };

    getSession();
  }, []);

  useEffect(() => {
    if (!session) return;

    const getUser = async () => {
      const { data, error } = await supabase
        .from("users")
        .select("id, username, email, profile_picture")
        .eq("id", session?.user?.id)
        .single();

      if (error) {
        console.error("Fehler beim Abrufen des Users:", error.message);
        return;
      }
      setUser(data);
      const { username, email, profile_picture } = data;
      console.log(profile_picture);
      setInput({
        username: username,
        email: email,
        profile_picture: profile_picture ? profile_picture : "",
        password: "",
        new_password: "",
        confirm_password: "",
      });
      setLoading(false);
    };

    getUser();
  }, [session]);

    const router = useRouter();

  const updateUserMail = async (event: { preventDefault(): void }, mail: string) => {

    event.preventDefault();

    console.log(mail);

  const zodValidation = changeEmail.safeParse({email: mail})

  if(zodValidation.success){

      const { data, error } = await supabase.auth.updateUser({
        email: mail
      })

      if(error == "AuthApiError: A user with this email address has already been registered"){
        setErrorMsg((prev) => ({...prev, email:"There is already a user with this email"}))
      }else if(error){
        setErrorMsg((prev) => ({...prev, email:"Couldn't change the Email, please try again later: " + error}))
      }else{
        toast("Email updated succesfully", {
            description: "If anything didnt update yet, please reload the page",
            action: {
              label: "Close",
              onClick: () => {},
            },
        });
      }

    }else{
      setErrorMsg(prev => ({...prev,email:JSON.parse(zodValidation.error.message)[0].message})); 
    }
  }

  const updatePassword = async (
    event:  { preventDefault(): void },
    password: string,
    new_password: string,
    confirmPassword: string
  ) => {
    event.preventDefault();

    const zodValidation = changePassword.safeParse({
      password: new_password,
      confirmPassword,
    });

    if (zodValidation.success) {

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: session?.user.email,
        password,
      });
                                    
      if (!signInError) {

        const { data, error } = await supabase.auth.updateUser({
        password: new_password,
      }); 

      error
        ? setErrorMsg((prev) => ({ ...prev, password: error.message }))
        : toast("password updated succesfully", {
            description: "If anything didnt update yet, please reload the page",
            action: {
              label: "Close",
              onClick: () => {},
            },
          });

      } else {
        setErrorMsg((prev) => ({ ...prev, password: "The current password is wrong" }))
      }

    } else {
      setErrorMsg((prev) => ({
        ...prev,
        password: JSON.parse(zodValidation.error.message)[0].message,
      }));
    }
  };

      type removePic = {
        data:{
          length: number
        }
    }

    const changeAvatar = async (
    file: {file:{name:string, lastModifiedDate: Date, size: number}, id: string, preview:string}
  ) => {

    if(file){

      try{

  if(input.profile_picture != ""){

    const index = input.profile_picture.indexOf("profile_picture")
    console.log(input.profile_picture.substring(index+16))

  const deleteResponse: removePic = await supabase
  .storage
  .from('profile_picture')
  .remove([input.profile_picture.substring(index+16)])

  if(deleteResponse.data.length == 0){
  throw new Error("Couldnt delete existing picture, please try again");
  }

  }

    const cleanedFileName = file.file.name
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9\-\.]/g, ""); 

  const filePath = `${Date.now()}_${cleanedFileName}`;

const response = await fetch(file.preview);
const blob = await response.blob();

  const {error} = await supabase.storage
    .from("profile_picture")
    .upload(filePath, blob, {
      cacheControl: "3600",
      upsert: false,
    });

  if(error){
  throw new Error("Couldnt upload current picture, try again later");
  }

    const publicURL = await supabase.storage.from("profile_picture").getPublicUrl(filePath);

    const updateResponse /*{ error }*/ = await supabase
  .from('users')
  .update({ profile_picture: publicURL.data.publicUrl })
  .eq('id', session?.user?.id)

  if(updateResponse.error){
  throw new Error("Couldnt link uploaded picture to account, please try again later");
  }

      error
        ? setErrorMsg((prev) => ({ ...prev, profile_picture: error.message }))
        : setInput(prev => ({...prev, profile_picture: publicURL.data.publicUrl}))  
          toast("Profile picture updated succesfully", {
            description: "If anything didnt update yet, please reload the page",
            action: {
              label: "Close",
              onClick: () => {},
            },
          });
        } catch(error: {message: string}){
          setErrorMsg((prev) => ({ ...prev, profile_picture: error.message }))
        }
        }else{
          setErrorMsg((prev) => ({...prev, profile_picture:"you cannot upload a picture without selecting one"}))
        }
  };

  const updateUsername = async (event:  { preventDefault(): void }, username: string) => {
    event.preventDefault();

    const zodValidation = changeUsername.safeParse({ username });

    if (zodValidation.success) {
      const { error } = await supabase
        .from("users")
        .update({ username: username })
        .eq("id", session?.user?.id);

      error
        ? setErrorMsg((prev) => ({ ...prev, username: (error.message == `duplicate key value violates unique constraint "users_username_key"`) ? "Username already exists" : error.message }))
        : toast("Username updated succesfully", {
            description: "If anything didnt update yet, please reload the page",
            action: {
              label: "Close",
              onClick: () => {},
            },
          });
    } else {
      setErrorMsg((prev) => ({
        ...prev,
        username: JSON.parse(zodValidation.error.message)[0].message,
      }));
    }
    
  };

  const removeAvatar = async (event:  { preventDefault(): void }) => {

    event.preventDefault();

  if(input.profile_picture != ""){

    try{

    const index = input.profile_picture.indexOf("profile_picture")

  const deleteResponse: removePic = await supabase
  .storage
  .from('profile_picture')
  .remove([input.profile_picture.substring(index+16)])

  if(deleteResponse.data.length == 0){
  throw new Error("Couldnt delete existing picture, please try again");
  }

  const updateResponse /*{ error }*/ = await supabase
  .from('users')
  .update({ profile_picture: null })
  .eq('id', session?.user?.id)

  if(updateResponse.error){
  throw new Error("Couldnt remove the link of the picture to the account, please try again later");
  }

  setInput(prev => ({...prev, profile_picture: ""}))

  toast("Profile picture removed succesfully", {
            description: "If anything didnt update yet, please reload the page",
            action: {
              label: "Close",
              onClick: () => {},
      },
    });

    } catch(error: any){

        setErrorMsg((prev) => ({
          ...prev,
          profile_picture: error,
        }));

    }

  }else{

      setErrorMsg((prev) => ({
      ...prev,
      profile_picture: "Can't delete a non-existing picture",
    }));

  }

}

const deleteAccount = async (id: string) => {

  try{

        const { data, error } = (await supabase
          .from("posts")
          .select('id')
          .eq("user_id", id))

          const postIds = data ? data.map(obj => obj.id) : []

      if(error){
        throw new Error("Couldnt start the delete pipeline, please try again later" + error.message);
      }

  const categories_postsResponse = await supabase
  .from('categories_posts')
  .delete()
  .in('posts_id', postIds)

    if(categories_postsResponse.error){
        throw new Error("Couldnt delete the categories of the posts, please try again later: " + categories_postsResponse.error.message);
    }

  const commentsResponse = await supabase
  .from('comments')
  .delete()
  .in('user_id', [id])

  if(commentsResponse.error){
        throw new Error("Couldnt delete the comments of the user, please try again later: " + commentsResponse.error.message);
  }

    const likesResponse = await supabase
  .from('likes')
  .delete()
  .in('user_id', [id])

  if(likesResponse.error){
        throw new Error("Couldnt delete the likes of the user, please try again later: " + likesResponse.error.message);
  }

    const postsResponse = await supabase
  .from('posts')
  .delete()
  .in('user_id', [id])

  if(postsResponse.error){
        throw new Error("Couldnt delete the posts of the user, please try again later: " + postsResponse.error.message);
  }

    if(input.profile_picture != ""){

    const updatePicResponse /*{ error }*/ = await supabase
  .from('users')
  .update({ profile_picture: null })
  .eq('id', id)

    if(updatePicResponse.error){
        throw new Error("Couldnt set the user to deleted, please try again later: " + updatePicResponse.error.message);
    }

    const index = input.profile_picture.indexOf("profile_picture")
    console.log(input.profile_picture.substring(index+16))

  const deleteResponse: removePic = await supabase
  .storage
  .from('profile_picture')
  .remove([input.profile_picture.substring(index+16)])

  if(deleteResponse.data.length == 0){
  throw new Error("Couldnt delete existing picture, please try again");
  }

    setInput(prev => ({...prev, profile_picture: ""}))

  }

    const res = await fetch('/api/delete-user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: id
    })
  })

  const result = await res.json()

  if (!res.ok) {
    throw new Error("Couldn't delete the auth user account, please try again later:" + result.error)
  }

    const updateResponse /*{ error }*/ = await supabase
  .from('users')
  .update({ is_deleted: true, email: session?.user.email + "+deprecated" + Math.random().toString(16).slice(2,6) })
  .eq('id', id)

    if(updateResponse.error){
        throw new Error("Couldnt set the user to deleted, please try again later: " + updateResponse.error.message);
    }

          toast("User deleted sucessfully", {
          description: "This page will close in a few seconds",
          action: {
            label: "Close",
            onClick: () => {},
          },
        });

    setTimeout(async () => {                                      
      const { error } = await supabase.auth.signOut()
      error && toast.error('Error signing out:' + error.message, {
                description: error.toString(),
                action: {
                  label: "Close",
                  onClick: () => {},
                },
              });
              router.push('/auth')

    }, 5000)

  } catch(error){

      toast.error("Couldn't delete the user", {
          description: error.toString(),
          action: {
            label: "Close",
            onClick: () => {},
          },
        });

  }
  
}

  // also add, edit button that shows changepassword and all upload buttons when clicked


  return (
    <>
      {loading ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : (
        <div className="mx-auto max-w-md space-y-8">
          {/* Avatar */}
          {(session?.user.app_metadata.provider=='email') ? 
            <>
            <AvatarUpload key={input.profile_picture} picture={input.profile_picture} setProfilePicture={setProfilePicture} showAvatarRemove={showAvatarRemove}/>
            <button
              onClick={() => changeAvatar(profilePicture)}
              className="w-full rounded-md bg-black px-4 py-2 text-sm my-1 font-medium text-white hover:bg-gray-800"
            > upload picture</button>
            <form onSubmit={(event) => removeAvatar(event)}>
              <button
              type="submit"
              className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              > remove picture
              </button>
            </form>
            {errorMsg.profile_picture !== "" && (
              <p className="text-sm text-red-500">{errorMsg.profile_picture}</p>
            )}
            </>
            : <div className="w-full flex justify-center">
            <Avatar className="h-25 w-25 " >
                  <AvatarImage src={session?.user.user_metadata.avatar_url} />
                  <AvatarFallback>No Avatar</AvatarFallback>
            </Avatar>
            </div> }

          {/* Username */}
          <form
            onSubmit={(event) => updateUsername(event, input.username)}
            className="space-y-3"
          >
            <input
              type="text"
              value={input.username}
              onChange={(event) =>
                setInput((prev) => ({ ...prev, username: event.target.value }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
              placeholder="Username"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Change username
            </button>
            {errorMsg.username !== "" && (
              <p className="text-sm text-red-500">{errorMsg.username}</p>
            )}
          </form>

          {/* Password */}
          {(session?.user.app_metadata.provider=='email') ? 
          (<>
          <form
            onSubmit={(event) =>
              updatePassword(event, input.password, input.new_password, input.confirm_password)
            }
            className="space-y-3"
          >
            <input
              type="password"
              placeholder="Current password"
              value={input.password}
              onChange={(event) =>
                setInput((prev) => ({ ...prev, password: event.target.value }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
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
            {errorMsg.password !== "" && (
              <p className="text-sm text-red-500">{errorMsg.password}</p>
            )}
          </form>
          <form
          onSubmit={(event) =>
          updateUserMail(event, input.email)}
          className="space-y-3">
              <input
              type="text"
              value={input.email}
              onChange={(event) =>
                setInput((prev) => ({ ...prev, email: event.target.value }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
              placeholder="Email"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >change Email</button>
            {errorMsg.email !== "" && (
              <p className="text-sm text-red-500">{errorMsg.email}</p>
            )}
          </form>
          </>)
           : "" }
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="bg-red-600 hover:bg-red-800 w-full"
                                    style={{ color: "white" }}
                                  >
                                    Delete Account
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Do you want to irreversabliy delete your Account?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Everything but the name and email will be deleted, the rest is stored for legal purposes.
                                      If you want us to remove that as well please contact us.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-red-600 hover:bg-red-800"
                                      type="submit"
                                      onClick={() => deleteAccount(session?.user?.id)}
                                    >
                                      Delete Account
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
        </div>
      )}
    </>
  );
};

export default Profile;
