"use client";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import React from "react";
import { blogPost } from '@/lib/Input-Validation'
import { text } from "stream/consumers";
import {Spinner} from "@/components/ui/spinner";
import { Note } from "@/components/note";

export default function CreateBlogPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const currentTitle = localStorage.getItem("currentTitle");
    if (currentTitle) setTitle(currentTitle);

    const currentContent = localStorage.getItem("currentContent");
    if (currentContent) setContent(currentContent);
  }, []);

  const handlePost = async () => {

    setErrorMsg('');
    setLoading(true);

    const zodValidation = blogPost.safeParse({title, text: content});
    if(zodValidation.success){

    const user = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("posts")
      .insert([{ title, content, user_id: user.data.user?.id }])
      .select();

    if (error) {
      console.error(error);
    } else {
      console.log("Post created:", data);
      setTitle("");
      setContent("");
      localStorage.removeItem("currentTitle");
      localStorage.removeItem("currentContent");
      router.push('/home');
    }
    } else {
      setLoading(false);
      setErrorMsg(JSON.parse(zodValidation.error.message)[0].message); 
    }
  };

  const handleTitleBlur = () => {
    localStorage.setItem("currentTitle", title);
  };

  const handleContentBlur = () => {
    localStorage.setItem("currentContent", content);
  };

  return (
    <div className="flex flex-1 flex-col p-5">
      <label htmlFor="title" className="sr-only">
        Titel
      </label>
      <input
        id="title"
        type="text"
        placeholder="Title"
        className="
          w-full
          h-20
          text-[4rem]
          font-bold
          transition-none
          focus:outline-none
        "
        maxLength={60}
        value={title}
        onBlur={handleTitleBlur}
        onChange={(e) => setTitle(e.target.value)}
      />

      <div className="border border-gray-300 my-4"></div>

      <label htmlFor="content" className="sr-only">
        Inhalt
      </label>
      <textarea
        id="content"
        placeholder="Schreibe hier deinen Text..."
        className="
          w-full
          h-full
          text-base
          font-sans
          p-4
          resize-none
          border
          border-gray-300
          rounded-md
          focus:outline-none
          focus:ring-2
          focus:ring-blue-400
          focus:border-transparent
        "
        value={content}
        onBlur={handleContentBlur}
        onChange={(e) => {setContent(e.target.value)}}
        
      ></textarea>

     <div className="flex items-center mt-2">
        <Button
          className="w-40 justify-center"
          onClick={handlePost}
          aria-describedby="statusMessage"
        >
          {loading ? <Spinner className="size-5" /> : "Upload"}
        </Button>

        {errorMsg && (
          <div className="w-96 ml-2">
            <Note type="error">{errorMsg}</Note>
          </div>
        )}
      </div>
    </div>
  );
}
