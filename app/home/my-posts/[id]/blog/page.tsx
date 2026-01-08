/* eslint-disable @next/next/no-img-element */
"use client";
import { useState, useEffect, use } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/note";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";
import { blogPost } from "@/lib/Input-Validation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { fetchUserPosts, type Post } from "../../../actions";
import { updatePost } from "./actions";
import { blogCategories } from "@/lib/blogCategories";

type params = Promise<{ id: string }>;

// const fixedWidth = "w-[100%]"
// const fixedHeight = "h-64"       

export default function EditBlog({ params }: { params: params }) {

  const [id, setId] = useState<string>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [blogImage, setBlogImage] = useState<string>("");
  const router = useRouter();
  const parameters = use(params);

  useEffect(() => {
    const fetchPost = async (postId: string) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setError("User not authenticated");
          return;
        }

        const userPosts = await fetchUserPosts(user.id);
        const post = userPosts.find((p: Post) => p.id === postId);

        if (post) {
          console.log(post);
          setContent(post.content);
          setTitle(post.title);
          setId(post.id);
          setCategory(post.categories_posts[0].categories.category_name);
          setBlogImage(post.picture || "");
        } else {
          setError("Post not found");
        }
        setLoading(false);
      } catch (err) {
        setError("Error fetching post");
        setLoading(false);
        console.log(err);
      }
    };

    fetchPost(parameters.id);
  }, [parameters.id]);

  const handleUpdate = async () => {
    setLoading(true);

    const zodValidation = blogPost.safeParse({ title, text: content , category});
    if (zodValidation.success && id) {
      try {
        await updatePost(id, title, content, category);
        router.push(`/home/my-posts`);
      } catch (err) {
        setLoading(false);
        setError("Error updating post. Please try again.");
        console.error(err);
      }
    } else {
      setLoading(false);
      if (zodValidation.error) {
        setError(JSON.parse(zodValidation.error.message)[0].message);
      }
    }
  };

  return (
     <Card className="h-full w-full border-0 bg-transparent shadow-none p-5">
      <CardHeader className="px-0">
        <CardTitle>Edit your blog post</CardTitle>
        <CardDescription>
          You can change, category, title and content of your post here.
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
        
        {/* <FileUpload setBlogImage={setBlogImage} /> */}
        {/* Blog image preview */}
{blogImage && (
  <div className="w-full overflow-hidden radius-picture">
    <img
      src={blogImage}
      alt="Blog cover"
      className="h-64 w-full object-cover"
    />
  </div>
)}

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
          <Button onClick={handleUpdate} disabled={loading}>
            {loading ? <Spinner className="size-4" /> : "Update Post"}
          </Button>

          {error && (
            <div className="flex-1">
              <Note type="error">{error}</Note>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
