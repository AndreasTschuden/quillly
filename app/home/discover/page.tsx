/* eslint-disable @next/next/no-img-element */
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
import { Note } from "@/components/note";
import { toast } from "sonner";
import { MultipleSelect } from "@/components/ui/multiple-select";
import { Input } from "@/components/ui/input";
import { blogCategories } from "@/lib/blogCategories";
import {
  fetchAllPosts,
  getUserLikedPosts,
  toggleLike as toggleLikeAction,
  type Post,
} from "../actions";

export const selectItems = blogCategories.map((category) => ({
  key: category,
  name: category,
})) as BlogCategories[];

type BlogCategories = {
  key: string;
  name: string;
};

// type Category = {
//   id: number;
//   category_name: string;
// };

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
  const [searchIn, setSearchIn] = useState<string>("");
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [empty, setEmpty] = useState<boolean>(false);
  const [selectedCategories, setSelectedCategories] = useState<
    BlogCategories[]
  >([]);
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
        console.log(postsData);

        // Sort by likes count
        const sortedData = postsData.sort((a, b) => {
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
        setAllPosts(sortedData);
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
      setErrorMsg("Network error or server unreachable: " + err);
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
      if(hasLiked){
        next.delete(post_id)
      }else{
        next.add(post_id)
      }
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
        if(hasLiked){
          next.add(post_id)
        }else{
          next.delete(post_id)
        }
        return next;
      });
    }
  };

  useEffect(() => {
    const value = searchIn.toLowerCase();
    const selectedNames = selectedCategories.map((item) => item.name);

    const filteredPosts = allPosts.filter((post) => {
      const matchesSearch =
        !value ||
        post.title.toLowerCase().includes(value) ||
        post.content.toLowerCase().includes(value);

      const matchesCategory =
        selectedNames.length === 0 ||
        post.categories_posts.some((cp) =>
          selectedNames.includes(cp.categories.category_name)
        );

      return matchesSearch && matchesCategory;
    });
    if (filteredPosts.length === 0) {
      setEmpty(true);
    } else {
      setEmpty(false);
    }
    setPosts(filteredPosts);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchIn, selectedCategories]);

  return (
    <>
      {loading ? (
        <Empty className="w-full">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Spinner />
            </EmptyMedia>
            <EmptyTitle>Blogs are loading</EmptyTitle>
            <EmptyDescription>
              Please wait while we process your request. Do not refresh the
              page.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="container mx-auto flex flex-col gap-14 p-5">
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
          <h1 className="text-5xl font-bold text-center">Discover</h1>
          <div className="w-full p-4">
            <div className="gap-2">
              <strong>What are you looking for?</strong>
              <Input
                className="mb-5"
                name="Search"
                placeholder="Search..."
                value={searchIn}
                onChange={(e) => setSearchIn(e.target.value)}
              />
            </div>
            <MultipleSelect
              tags={selectItems}
              onChange={(items) => {
                setSelectedCategories(items);
                console.log(items);
              }}
            />
          </div>
          <div className={!empty ? "grid grid-cols-1 md:grid-cols-2 gap-8" : "" }>
            {empty ? (
  <Empty className="w-full">
    <EmptyHeader>
      <EmptyTitle>No Posts Found</EmptyTitle>
      <EmptyDescription>
        {/* eslint-disable-next-line react/no-unescaped-entities*/}
        We couldn't find any posts matching your search or selected categories.
      </EmptyDescription>
      <EmptyMedia>
        {/* Optional: Icon oder Bild */}
        <svg
          className="h-16 w-16 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 17v-4h6v4m2 0H7a2 2 0 01-2-2V7a2 2 0 012-2h5l2 2h5a2 2 0 012 2v8a2 2 0 01-2 2z"
          />
        </svg>
      </EmptyMedia>
    </EmptyHeader>
  </Empty>
            ) : (
              posts.map(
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
                    className="flex flex-col gap-4 cursor-pointer"
                    aria-labelledby={`post-title-${id}`}
                  >
                    {picture ? (
                      <img
                        src={picture}
                        alt={`Bild für den Blogbeitrag: ${title}`}
                        className="bg-gray-200 radius-picture aspect-video object-cover w-full h-full"
                      />
                    ) : (
                      <img
                        src={`data:image/svg+xml;utf8,
                      <svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'>
                        <rect width='100%' height='100%' fill='%23e5e7eb'/>
                        <text x='50%' y='50%' font-size='20' text-anchor='middle' fill='%239ca3af' dy='.3em'>No Image uploaded</text>
                      </svg>`}
                        alt="No Image uploaded"
                        className="bg-gray-200 radius-picture aspect-video w-full h-full"
                      />
                    )}
                    <div className="flex flex-row gap-4 items-center">
                      <Badge>
                        {categories_posts[0].categories.category_name}
                      </Badge>
                      <p className="flex flex-row gap-2 text-sm items-center">
                        <span className="text-muted-foreground">By</span>{" "}
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={users.profile_picture} />
                          <AvatarFallback>CN</AvatarFallback>
                        </Avatar>
                        <span>{users.username}</span>
                        <span className="text-gray-300">
                          {makeDate(created_at)}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 bottom">
                      <h3
                        id={`post-title-${id}`}
                        className="max-w-3xl text-3xl tracking-tight"
                      >
                        {title}
                      </h3>
                      <p
                        className="max-w-3xl text-muted-foreground text-base font-sans line-clamp-5"
                        title={content}
                      >
                        {content}
                      </p>
                      <div className="flex justify-start gap-2">
                        <Button
                          className="py-0 pe-0 mr-2"
                          variant={"outline"}
                          aria-label={`Like Beitrag ${title}`}
                          onClick={() => toggleLike(id)}
                        >
                          <ThumbsUp
                            className={`me-2 ${
                              likedPosts.has(id)
                                ? "text-blue-600 fill-blue-600"
                                : "text-muted-foreground"
                            }`}
                            size={16}
                            strokeWidth={2}
                          />
                          {likedPosts.has(id) ? "Liked" : "Like"}
                          <span className="relative ms-3 inline-flex h-full items-center justify-center rounded-full px-3 text-xs font-medium">
                            {likes?.[0]?.count ?? 0}
                          </span>
                        </Button>

                        <div className="inline-flex rounded-3xl overflow-hidden shadow border border-gray-300">
                          <Button
                            className="flex items-center px-4 py-2 rounded-none rounded-l-3xl"
                            variant="outline"
                            aria-label={`Like Beitrag ${title}`}
                            onClick={() => sendMessage(content, title, id)}
                          >
                            <Sparkles
                              size={16}
                              strokeWidth={2}
                              className="me-2"
                              aria-hidden="true"
                            />
                            Summarize
                          </Button>

                          <div className="w-px bg-gray-300" />

                          <Button
                            className="flex items-center px-4 py-2 rounded-none rounded-r-3xl"
                            variant="outline"
                            aria-label={`Mehr lesen zu ${title}`}
                            onClick={() => handleClick(id)}
                          >
                            Read more
                            <ArrowRight
                              className="-me-1 ms-2 opacity-60 transition-transform group-hover:translate-x-0.5"
                              size={16}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              )
            )}
          </div>
        </div>
      )}
    </>
  );
}
