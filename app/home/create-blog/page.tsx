"use client";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { blogPost } from "@/lib/Input-Validation";
import { Spinner } from "@/components/ui/spinner";
import { Note } from "@/components/note";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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

    let imageUrl:string | null = null
    if(blogImage){
      imageUrl = await uploadImage(blogImage)
      if(imageUrl === null){
        setErrorMsg("Error while uploading the picture")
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

  // const handleTitleBlur = () => {
  //   localStorage.setItem("currentTitle", title);
  // };

  // const handleContentBlur = () => {
  //   localStorage.setItem("currentContent", content);
  // };

  return (
      <Card className="h-full w-full border-0 bg-transparent shadow-none p-5">
      <CardHeader className="px-0">
        <CardTitle>Create a new blog post</CardTitle>
        <CardDescription>
          Write, categorize and publish your article.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 px-0">
        {/* Title */}
        <Input
          placeholder="Post title"
          value={title}
          maxLength={60}
          onChange={(e) => {
            setTitle(e.target.value);
            localStorage.setItem("currentTitle", e.target.value);
          }}
          className="text-2xl font-bold"
        />

        {/* Category + Image */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="md:w-1/2">
              <SelectValue placeholder="Select category" />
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

          <FileUpload setBlogImage={setBlogImage} />
        </div>

        {/* Content */}
        <Textarea
          placeholder="Write your blog content here..."
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            localStorage.setItem("currentContent", e.target.value);
          }}
          className="min-h-[40rem]"
        />

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Button onClick={handlePost} disabled={loading}>
            {loading ? <Spinner className="size-4" /> : "Publish"}
          </Button>

          {errorMsg && (
            <div className="flex-1">
              <Note type="error">{errorMsg}</Note>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
