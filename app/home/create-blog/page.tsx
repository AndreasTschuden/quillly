"use client";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import React from "react";
import { blogPost } from "@/lib/Input-Validation";
import { text } from "stream/consumers";
import { Spinner } from "@/components/ui/spinner";
import { Note } from "@/components/note";
import { FileUpload } from "./components/FileUpload";
import {
  insertPost,
  fetchCategoryByName,
  insertCategoryPost,
} from "./actions";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { blogCategories } from "@/lib/blogCategories";

export default function CreateBlogPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<string>("");
  const [blogImage, setBlogImage] = useState<File | null>(null);
  const router = useRouter();

  useEffect(() => {
    const currentTitle = localStorage.getItem("currentTitle");
    if (currentTitle) setTitle(currentTitle);

    const currentContent = localStorage.getItem("currentContent");
    if (currentContent) setContent(currentContent);
  }, []);

  const uploadImage = async (file: File): Promise<string | null> => {
  if (!file) return null;

  const cleanedFileName = file.name
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9\-\.]/g, ""); 

  const filePath = `${Date.now()}_${cleanedFileName}`;

  const { error } = await supabase.storage
    .from("blog_picture")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    setErrorMsg(`Upload Error:${error}`);
    return null;
  }

  // Public URL
  const { data } = await supabase.storage.from("blog_picture").getPublicUrl(filePath);
  return data.publicUrl;
};

  const handlePost = async () => {
    setErrorMsg("");
    setLoading(true);

    let imageUrl: string | null = null;
    if (blogImage) {
      imageUrl = await uploadImage(blogImage);
      if (imageUrl === null) {
        setErrorMsg("Fehler mein hochladen des Bildes");
        setLoading(false);
        return;
      }
    }

    const zodValidation = blogPost.safeParse({
      title,
      text: content,
      category,
    });
    if (zodValidation.success) {
      try {
        const user = await supabase.auth.getUser();

        if (!user.data.user?.id) {
          setErrorMsg("User not authenticated");
          setLoading(false);
          return;
        }

        // Insert post using Drizzle
        const newPost = await insertPost(title, content, user.data.user.id, imageUrl);

        // Get category by name
        const categoryRow = await fetchCategoryByName(category);

        if (!categoryRow) {
          setErrorMsg("Category not found");
          setLoading(false);
          return;
        }

        // Insert category-post relationship
        await insertCategoryPost(categoryRow.id, newPost.id);

        console.log("Post created:", newPost);
        setTitle("");
        setContent("");
        localStorage.removeItem("currentTitle");
        localStorage.removeItem("currentContent");
        router.push("/home");
      } catch (err) {
        console.error(err);
        setErrorMsg("Error creating post");
        setLoading(false);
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
      <div className="flex">
        <div className="">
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
    resize-none
    overflow-hidden
    focus:outline-none
  "
            maxLength={60}
            value={title}
            onBlur={handleTitleBlur}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Select onValueChange={setCategory} value={category}>
            <SelectTrigger className="w-[50%] mt-5">
              <SelectValue placeholder="Select a Category" />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectLabel>Categories</SelectLabel>
                {blogCategories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <FileUpload setBlogImage={setBlogImage}/>
      </div>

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
        onChange={(e) => {
          setContent(e.target.value);
        }}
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
