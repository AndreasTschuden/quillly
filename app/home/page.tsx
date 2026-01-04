"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabaseClient";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { ThumbsUp, ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Note } from "@/components/note";
import { toast } from "sonner";
import {
  fetchAllPosts,
  getUserLikedPosts,
  toggleLike as toggleLikeAction,
  type Post,
} from "./actions";

type Summary = {
  id?: string;
  title?: string;
  reply?: string;
};

export default function Blog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [sumData, setSumData] = useState<Summary>({});
  const [promptLoading, setPromptLoading] = useState<boolean>(false);
  const [showSum, setShowSum] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [likeError, setLikeError] = useState<string>("");
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const router = useRouter();

  const handleClick = (id: string) => {
    router.push(`/home/post/${id}/blog-info`);
  };

  useEffect(() => {
    if (!likeError) return;

    toast.error("Like failed", {
      description: "Your like could not be saved. Please try again.",
      action: {
        label: "Close",
        onClick: () => {},
      },
    });

    setLikeError("");
  }, [likeError]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // Fetch all posts using Drizzle
        const postsData = await fetchAllPosts();

        // Sort by likes count
        let sortedData = postsData.sort((a, b) => {
          const likeA = a.likes?.[0]?.count ?? 0;
          const likeB = b.likes?.[0]?.count ?? 0;
          return likeB - likeA;
        });

        // Get user's liked posts
        if (user?.id) {
          const userLikes = await getUserLikedPosts(user.id);
          setLikedPosts(new Set(userLikes));
        }

        setPosts(sortedData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching posts:", error);
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const makeDate = (created_at: string) => {
    const date = new Date(created_at);
    return `${date.getUTCDate()}.${
      date.getUTCMonth() + 1
    }.${date.getUTCFullYear()}`;
  };

  const sendMessage = async (input: string, sumTitle: string, id: string) => {
    setPromptLoading(true);
    setErrorMsg("");
    setShowSum(true);
    if (!input.trim()) return;
    try {
      input += ". Fasse diesen Text zusammen in etwa auf 30% der orginal länge";

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });

      if (!res.ok) {
        setPromptLoading(false);
        setErrorMsg("Something went wrong");
        return;
      }

      const data = await res.json();
      setSumData({ reply: data.reply, title: sumTitle, id: id });
    } catch (err) {
      setErrorMsg("Network error or server unreachable");
    } finally {
      setPromptLoading(false);
    }
  };

  const toggleLike = async (post_id: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const hasLiked = likedPosts.has(post_id);

    // Optimistic update
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post_id
          ? {
              ...p,
              likes: [
                {
                  count: Math.max(
                    0,
                    (p.likes?.[0]?.count ?? 0) + (hasLiked ? -1 : 1)
                  ),
                },
              ],
            }
          : p
      )
    );

    setLikedPosts((prev) => {
      const next = new Set(prev);
      hasLiked ? next.delete(post_id) : next.add(post_id);
      return next;
    });

    try {
      // Toggle like using Drizzle
      await toggleLikeAction(user.id, post_id);
    } catch (err) {
      console.error(err);
      setLikeError("Error");

      // Revert optimistic update on error
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post_id
            ? {
                ...p,
                likes: [
                  {
                    count: Math.max(
                      0,
                      (p.likes?.[0]?.count ?? 0) + (hasLiked ? 1 : -1)
                    ),
                  },
                ],
              }
            : p
        )
      );

      setLikedPosts((prev) => {
        const next = new Set(prev);
        hasLiked ? next.add(post_id) : next.delete(post_id);
        return next;
      });
    }
  };

  return (
    <>
      {loading ? (
        <Empty className="w-full">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Spinner />
            </EmptyMedia>
            <EmptyTitle>Blogs are loading</EmptyTitle>
            <EmptyDescription>Please wait…</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : posts.length === 0 ? (
        <Card className="mx-auto mt-10 max-w-md text-center">
          <CardHeader>
            <CardTitle>No Blog Posts Yet</CardTitle>
            <CardDescription>
              No blog posts have been published.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="container mx-auto flex flex-col p-5">
          <div
            aria-hidden
            className="absolute inset-0 isolate contain-strict -z-10 opacity-60"
          >
            <div className="-rotate-45 bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,--theme(--color-foreground/.06)_0,hsla(0,0%,55%,.02)_50%,--theme(--color-foreground/.01)_80%)] absolute top-0 left-0 h-320 w-140 -translate-y-87.5 rounded-full" />
            <div className="-rotate-45 bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)] absolute top-0 left-0 h-320 w-60 [translate:5%_-50%] rounded-full" />
            <div className="-rotate-45 bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)] absolute top-0 left-0 h-320 w-60 -translate-y-87.5 rounded-full" />
          </div>
          <div className="space-y-1 px-4 py-8">
            <h1 className="font-mono text-4xl font-bold tracking-wide">
              Blog Section
            </h1>
            <p className="text-muted-foreground text-base">
              Explore the latest trends and insights in the world of design and
              technology.
            </p>
          </div>
          {showSum && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
              <div className="relative max-w-[70%] min-w-[20%] rounded-xl border bg-white p-4 shadow-lg">
                {promptLoading ? (
                  <div className="flex flex-col items-center justify-center gap-2 text-gray-500">
                    Summary is generating...
                    <Spinner />
                  </div>
                ) : !errorMsg ? (
                  <div className="flex flex-col gap-4">
                    <h1 className="text-gray-800 font-bold">
                      {sumData?.title}
                    </h1>
                    <div className="text-gray-800">{sumData?.reply}</div>
                    <div className="flex">
                      <Button
                        variant="outline"
                        className="self-end mr-2"
                        onClick={() => {
                          setSumData({});
                          setShowSum(false);
                        }}
                      >
                        Close
                      </Button>
                      <Button
                        className=""
                        variant="default"
                        aria-label={`Mehr lesen zu ${sumData?.title}`}
                        onClick={() => handleClick(sumData.id!)}
                      >
                        Read Blog
                        <ArrowRight
                          className="-me-1 ms-2 opacity-60 transition-transform group-hover:translate-x-0.5"
                          size={16}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="justify-between flex items-center">
                    <Button
                      variant="outline"
                      className="mr-2"
                      onClick={() => {
                        setSumData({});
                        setShowSum(false);
                      }}
                    >
                      Close
                    </Button>
                    <Note type="error">{errorMsg}</Note>
                  </div>
                )}
              </div>
            </div>
          )}
          <div className="grid p-4 md:grid-cols-2 lg:grid-cols-3 z-10">
            {posts.map(
              ({
                id,
                title,
                content,
                created_at,
                picture,
                users,
                categories_posts,
                likes,
              }) => (
                <article
                  key={id}
                  className="group hover:bg-accent/60 active:bg-accent flex flex-col gap-2 rounded-lg p-2 duration-75"
                >
                  {/* Image */}
                  <img
                    src={
                      picture ?? "https://placehold.co/640x360?text=No+Image"
                    }
                    alt={title}
                    className="aspect-video w-full rounded-md object-cover transition-all duration-500 group-hover:scale-105"
                  />

                  {/* Content */}
                  <div className="space-y-2 px-2 pb-2">
                    {/* Meta */}
                    <div className="text-muted-foreground flex items-center gap-2 text-[11px] sm:text-xs">
                      <p>by {users.username}</p>
                      <div className="bg-muted-foreground size-1 rounded-full" />
                      <p>{makeDate(created_at)}</p>
                      <div className="bg-muted-foreground size-1 rounded-full" />
                      <p>{categories_posts[0].categories.category_name}</p>
                    </div>

                    {/* Title */}
                    <h2 className="line-clamp-2 text-lg leading-5 font-semibold tracking-tight truncate">
                      {title}
                    </h2>

                    {/* Description */}
                    <p className="text-muted-foreground line-clamp-3 text-sm">
                      {content}
                    </p>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleLike(id)}
                      >
                        <ThumbsUp
                          size={14}
                          className={
                            likedPosts.has(id)
                              ? "text-blue-600 fill-blue-600"
                              : "text-muted-foreground"
                          }
                        />
                        <span className="ml-2 text-xs">
                          {likes?.[0]?.count ?? 0}
                        </span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => sendMessage(content, title, id)}
                      >
                        <Sparkles size={14} className="mr-1" />
                        Summarize
                      </Button>

                      <Button
                        size="sm"
                        className="ml-auto"
                        onClick={() => handleClick(id)}
                      >
                        Read
                        <ArrowRight size={14} className="ml-1" />
                      </Button>
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
        </div>
      )}
    </>
  );
}
