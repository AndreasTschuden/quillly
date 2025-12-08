"use client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from '@/lib/supabaseClient';
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { ThumbsUp, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type Category = {
  id: number;
  category_name: string;
};

type CategoryPost = {
  categories: Category;
};

type User = {
  username: string;
};

type Post = {
  id: number;
  title: string;
  content: string;
  created_at: Date;
  picture: string | null;
  users: User;
  categories_posts: CategoryPost[];
};
 
type supabaseError = {
  code: string;
  details?: unknown;
  hint?: unknown;
  message:string;
}

function Blog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const handleClick = (id: number) => {
    router.push(`/home/post/${id}/blog-info`)
  }

  useEffect(() => {
    const fetchPosts = async () => {
     const { data, error } = await supabase
  .from("posts")
  .select(`
    id,
    title,
    content,
    created_at,
    picture,
    users(username),
    categories_posts (
      categories (
        id,
        category_name
      )
    )
  `) as unknown as {data: Post[], error: supabaseError};

      if (error) {
        console.error(error);
      } else if (data) {
        console.log(data);
        setPosts(data);
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const makeDate = (created_at: Date) => {
    const date = new Date(created_at);
    return `${date.getUTCDate()}.${date.getUTCMonth() + 1}.${date.getUTCFullYear()}`;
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
            <EmptyDescription>
              Please wait while we process your request. Do not refresh the page.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : posts.length == 0 ? <Card className="w-full max-w-md mx-auto mt-10 text-center bg-muted">
      <CardHeader>
  <CardTitle>No Blog Posts Yet</CardTitle>
  <CardDescription>
    No blog posts have been created or published yet.
  </CardDescription>
</CardHeader>
    </Card> : (
        <div className="container mx-auto flex flex-col gap-14 p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {posts.map(({ id, title, content, created_at, picture , users , categories_posts}) => (
              <article
                key={id}
                className="flex flex-col gap-4 cursor-pointer"
                aria-labelledby={`post-title-${id}`}
                onClick={() => handleClick(id)}
              >
                <img
                  src={picture ? picture : "https://qysieporgklxkkddfuxs.supabase.co/storage/v1/object/public/blog_picture/NoImage.png"}
                  alt={`Bild für den Blogbeitrag: ${title}`}
                  className={picture ? "bg-gray-200 rounded-4xl aspect-video object-cover w-full h-full" : "bg-gray-200 rounded-4xl aspect-video  w-full h-full"}
                />
                <div className="flex flex-row gap-4 items-center">
                  <Badge>{categories_posts[0].categories.category_name}</Badge>
                  <p className="flex flex-row gap-2 text-sm items-center">
                    <span className="text-muted-foreground">By</span>{" "}
                    <Avatar className="h-6 w-6">
                      <AvatarImage src="https://github.com/shadcn.png" />
                      <AvatarFallback>CN</AvatarFallback>
                    </Avatar>
                    <span>{users.username}</span>
                    <span className="text-gray-300">{makeDate(created_at)}</span>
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
                    className="max-w-3xl text-muted-foreground text-base font-sans truncate"
                    title={content}
                  >
                    {content}
                  </p>
                  <div className="flex justify-start gap-2">
                    <Button
                      className="py-0 pe-0 mr-2"
                      variant="outline"
                      aria-label={`Like Beitrag ${title}`}
                    >
                      <ThumbsUp
                        className="me-2 opacity-60"
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      Like
                      <span className="relative ms-3 inline-flex h-full items-center justify-center rounded-full px-3 text-xs font-medium text-muted-foreground before:absolute before:inset-0 before:left-0 before:w-px before:bg-input">
                        86
                      </span>
                    </Button>
                    <Button
                      className="group"
                      aria-label={`Mehr lesen zu ${title}`}
                    >
                      Mehr lesen
                      <ArrowRight
                        className="-me-1 ms-2 opacity-60 transition-transform group-hover:translate-x-0.5"
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export { Blog };
