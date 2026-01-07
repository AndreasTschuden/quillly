"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/note";
import { blogComment } from "@/lib/Input-Validation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  fetchPostById,
  fetchPostComments as fetchCommentsAction,
  insertComment,
  type Post,
  type Comment,
} from "./actions";

type Props = {
  id: string;
};

type Session = {
  session:{
    user: {
      id: string;
      email: string;
      app_metadata: { provider: string };
      user_metadata: { avatar_url?: string };
    };
  };
};

const BlogInfo = ({ id }: Props) => {
  
  const [post, setPost] = useState<Post>();
  const [comments, setComments] = useState<Comment[]>([]);
  const [ownComment, setOwnComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPost = async () => {
      try {
        console.log(id);
        const postData = await fetchPostById(id);
        if (!postData) {
          setError("Post not found");
        } else {
          setPost(postData);
        }
      } catch (err) {
        console.error(err);
        setError("Error fetching post");
      } finally {
        setLoading(false);
      }
    };

    const loadComments = async () => {
      try {
        const commentsData = await fetchCommentsAction(id);
        setComments(commentsData);
      } catch (err) {
        console.error(err);
      }
    };

    loadPost();
    loadComments();

    const storedComment = localStorage.getItem("currentComment");
    if (storedComment) setOwnComment(storedComment);
  }, [id]);

  const handleCommentBlur = () => {
    localStorage.setItem("currentComment", ownComment);
  };

  const handleComment = async () => {
    setCommentError("");
    setCommentLoading(true);

    const validation = blogComment.safeParse({ text: ownComment });
    if (!validation.success) {
      setCommentError(JSON.parse(validation.error.message)[0].message);
      setCommentLoading(false);
      return;
    }

    try {
      const user = await supabase.auth.getUser();

      if (!user.data.user?.id) {
        setCommentError("User not authenticated");
        setCommentLoading(false);
        return;
      }

      const newComment = await insertComment(id, user.data.user.id, ownComment);
      setComments((prev) => [...prev, newComment]);
      setOwnComment("");
      localStorage.removeItem("currentComment");
    } catch (err) {
      console.error(err);
      setCommentError("Error creating comment");
    } finally {
      setCommentLoading(false);
    }
  };

  const makeDate = (created_at: string | Date) => {
    const date = new Date(created_at);
    return `${date.getUTCDate()}.${date.getUTCMonth() + 1}.${date.getUTCFullYear()}`;
  };

  console.log(post)

  if (loading) {
    return (
      <Empty className="w-full">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Spinner />
          </EmptyMedia>
          <EmptyTitle>Blogs are loading</EmptyTitle>
          <EmptyDescription>
            Please wait while we process your request. Do not refresh the page.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (error) {
    return <Note type="error">{error}</Note>;
  }

  return (
    <div className="flex flex-col gap-4 cursor-pointer md:col-span-2 mx-40 mt-5">
      <img
        className="bg-muted rounded-md h-[25%]"
        src={
          post?.picture ||
          "https://qysieporgklxkkddfuxs.supabase.co/storage/v1/object/public/blog_picture/NoImage.png"
        }
        alt={post?.title}
      />

      <div className="flex flex-row gap-4 items-center">
        {post?.categories_posts?.[0]?.categories?.category_name && (
          <Badge>{post.categories_posts[0].categories.category_name}</Badge>
        )}
        <p className="flex flex-row gap-2 text-sm items-center">
          <span className="text-muted-foreground">By</span>{" "}
          <Avatar className="h-6 w-6">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <span>{post?.users?.username}</span>
        </p>
      </div>

      <h3 className="max-w-3xl text-4xl tracking-tight font-bold">{post?.title}</h3>
      <pre className="max-w-3xl text-muted-foreground text-base font-sans break-words whitespace-pre-wrap">
        {post?.content}
      </pre>

      <div className="mt-8 flex flex-col gap-4">
        {/* Kommentar schreiben */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold mb-4">Write a comment</h3>
          <textarea
            id="content"
            placeholder="Write your comment..."
            className="w-full min-h-[140px] p-4 text-base font-sans resize-none rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition"
            value={ownComment}
            onBlur={handleCommentBlur}
            onChange={(e) => setOwnComment(e.target.value)}
          />
          <div className="mt-4 flex items-center gap-4">
            <Button className="w-40 justify-center" onClick={handleComment}>
              {commentLoading ? <Spinner /> : "Post Comment"}
            </Button>
            {commentError && <Note type="error">{commentError}</Note>}
          </div>
        </div>

        {/* Kommentare */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold">Comments</h3>
          {commentLoading && comments.length === 0 ? (
            <Spinner />
          ) : comments.length === 0 ? (
            <p className="text-gray-500">No comments yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {comments.map((comment, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border bg-white p-4 shadow-sm flex gap-4"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={''  } />
                    <AvatarFallback>QU</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="font-medium text-sm text-gray-900">
                      {comment.user_id.username}
                    </span>
                    <p className="text-gray-700 mt-1">{comment.content}</p>
                    <span className="text-xs text-gray-400 mt-2">
                      {makeDate(comment.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogInfo;