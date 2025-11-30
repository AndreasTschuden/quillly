"use client";
import { useState, useEffect, use } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/note";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";
import { blogPost } from "@/lib/Input-Validation";

type Post = {
  id: any;
  title: any;
  content: any;
  created_at: Date;
  users: { username: string };
};
type params = Promise<{ id: number }>;

export default function EditBlog({ params }: { params: params }) {

  const [id, setId] = useState<number>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const router = useRouter();
  const parameters = use(params);

  useEffect(() => {
    const fetchPost = async (id: number) => {
      const { data, error } = (await supabase
        .from("posts")
        .select("id, title, content, created_at, users(username)")
        .eq("id", id)
        .single()) as any as { data: Post; error: any };

      if (error) {
        setError(error.message);
        setLoading(false);
        console.log(error);
      } else if (data) {
        setContent(data.content);
        setTitle(data.title);
        setId(data.id);
        console.log(data);
        setLoading(false);
      } else {
        setError("an unknown error occured");
        setLoading(false);
        console.log("unknown");
      }
    };

    fetchPost(parameters.id);
  }, []);

  const handleUpdate = async () => {
    setLoading(true);

    const zodValidation = blogPost.safeParse({ title, text: content });
    if (zodValidation.success) {
      const { data, error } = await supabase
        .from("posts")
        .update({
          title: title,
          content: content,
        })
        .eq("id", id)
        .select();

      if (!error) router.push(`/home/my-posts`);
    } else {
      setLoading(false);
      setError(JSON.parse(zodValidation.error.message)[0].message);
    }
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
        /* onBlur={handleTitleBlur} */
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
        /* onBlur={handleContentBlur} */
        onChange={(e) => {
          setContent(e.target.value);
        }}
      ></textarea>

      <div className="flex items-center mt-2">
        <Button
          className="w-40 justify-center"
          onClick={handleUpdate}
          aria-describedby="statusMessage"
        >
          {loading ? <Spinner className="size-5" /> : "Update"}
        </Button>

        {error && (
          <div className="w-96 ml-2">
            <Note type="error">{error}</Note>
          </div>
        )}
      </div>
    </div>
  );
};
