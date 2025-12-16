"use client";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Trash, SquarePen } from "lucide-react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus } from "lucide-react";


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

export default function myPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTabId, setActiveTabId] = useState<number | null>(1);
  const [activeImage, setActiveImage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchPosts = async () => {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) return;
      const { data, error } = (await supabase
        .from("posts")
        .select(
          `id,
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
                  )`
        )
        .eq("user_id", user?.id)) as any as { data: Post[]; error: any };

      if (error) {
        console.error(error);
      } else if (data) {
        setActiveImage(
          data[0]?.picture
            ? data[0].picture
            : `data:image/svg+xml;utf8,
                      <svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'>
                        <rect width='100%' height='100%' fill='%23e5e7eb'/>
                        <text x='50%' y='50%' font-size='20' text-anchor='middle' fill='%239ca3af' dy='.3em'>No Image uploaded</text>
                      </svg>`
        );
        setPosts(data);
        setLoading(false);
        console.log(data);
      }
    };
    fetchPosts();
  }, []);

  const makeDate = (created_at: Date) => {
    const date = new Date(created_at);
    return `${date.getUTCDate()}.${
      date.getUTCMonth() + 1
    }.${date.getUTCFullYear()}`;
  };

  const handleClick = (id: number) => {
    router.push(`/home/my-posts/${id}/blog`);
  };

  const handleDelete = async (postId: number) => {

    const { error : categories_postsError} = await supabase.from("categories_posts").delete().eq("posts_id", postId);
      if(categories_postsError){
        console.log("1" ,categories_postsError)
        return;
      }
    const { error : commentsError} =  await supabase.from("comments").delete().eq("posts_id", postId);
        if(commentsError){
                console.log("2", commentsError)
                return;
          }

    const { error : postsError } = await supabase.from("posts").delete().eq("id", postId);

    if(postsError){
                console.log("3", postsError)
                return;
    }

    if (postsError === null) {
      let d = posts.filter((obj) => obj.id != postId);
      setPosts(d);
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
            <EmptyTitle>Your Blogs are loading</EmptyTitle>
            <EmptyDescription>
              Please wait while we process your request. Do not refresh the
              page.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : posts.length == 0 ? <Card className="w-full max-w-md mx-auto mt-10 text-center bg-muted">
      <CardHeader>
        <CardTitle>No Blog Posts Yet</CardTitle>
        <CardDescription>
          Du hast noch keine Blog-Beiträge erstellt. Jetzt ist ein guter Zeitpunkt loszulegen!
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center mt-4">
        <Button onClick={() => router.push("/home/create-blog")} variant="default" className="gap-2">
          <Plus className="h-4 w-4" />
          Create your first post
        </Button>
      </CardContent>
    </Card> : (
        <div className="flex w-full flex-col gap-6 m-3">
          <Tabs defaultValue="list">
            <TabsList>
              <TabsTrigger value="list">List</TabsTrigger>
              <TabsTrigger value="acordion">Acordion</TabsTrigger>
              <TabsTrigger value="table">Table</TabsTrigger>
            </TabsList>
            <TabsContent value="list">
              <section className="py-4">
                <div className="container flex flex-col items-center gap-16  mx-auto">
                  <div className="text-center">
                    <h2 className="mx-auto mb-6 text-pretty text-3xl font-semibold md:text-4xl lg:max-w-3xl">
                      My Blog Posts
                    </h2>
                  </div>
                  <div className="grid gap-y-10 sm:grid-cols-12 sm:gap-y-12 md:gap-y-16 lg:gap-y-20 justify-center">
                    {posts.map((post) => (
                      <Card
                        key={post.id}
                        className="order-last border-0 bg-transparent shadow-none sm:order-first sm:col-span-12 lg:col-span-10 lg:col-start-2"
                      >
                        <div className="grid gap-y-6 sm:grid-cols-10 sm:gap-x-5 sm:gap-y-0 md:items-center md:gap-x-8 lg:gap-x-12">
                          <div className="sm:col-span-5">
                            <div className="mb-4 md:mb-6"></div>
                            <h3 className="text-xl font-semibold md:text-2xl lg:text-3xl">
                              {post.title}
                            </h3>
                            <p className="mt-4 text-muted-foreground md:mt-5 w-full break-words line-clamp-10">
                              {post.content}
                            </p>
                            <div className="mt-6 flex items-center space-x-4 text-sm md:mt-8">
                              <span className="text-muted-foreground">
                                {makeDate(post.created_at)}
                              </span>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-muted-foreground">
                                {
                                  post.categories_posts[0].categories.category_name
                                }
                              </span>
                            </div>
                            <div className="mt-6 flex items-center space-x-2 md:mt-8">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="bg-red-500 hover:bg-red-500"
                                    style={{ color: "white" }}
                                  >
                                    <Trash className="h-4" />
                                    Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Are you absolutely sure you want to delete
                                      this Blog:
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Title: {post.title}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-red-500 hover:bg-red-800"
                                      onClick={() => handleDelete(post.id)}
                                    >
                                      Continue
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                              <Button
                                className="bg-blue-500 hover:bg-blue-800"
                                onClick={() => handleClick(post.id)}
                              >
                                <SquarePen className="h-4" />
                                Edit
                              </Button>
                            </div>
                          </div>
                          <div className="order-first sm:order-last sm:col-span-5 flex justify-center">
                            <div className="aspect-[16/9] w-full max-w-md overflow-clip rounded-lg border border-border">
                              {post.picture ? (
                    <img
                      src={post.picture}
                      alt={`Bild für den Blogbeitrag: ${post.title}`}
                      className="bg-gray-200 aspect-video object-cover w-full h-full"
                    />
                  ) : (
                    <img
                      src={`data:image/svg+xml;utf8,
                      <svg xmlns='http://www.w3.org/2000/svg' width='400' height='225'>
                        <rect width='100%' height='100%' fill='%23e5e7eb'/>
                        <text x='50%' y='50%' font-size='20' text-anchor='middle' fill='%239ca3af' dy='.3em'>No Image uploaded</text>
                      </svg>`}
                      alt="No Image uploaded"
                      className="bg-gray-200 aspect-video w-full h-full"
                    />
                  )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </section>
            </TabsContent>
            <TabsContent value="acordion">
              <section className="py-4 m-10">
                <div className="container mx-auto">
                  <div className="text-center">
                    <h2 className="mx-auto mb-6 text-pretty text-3xl font-semibold md:text-4xl lg:max-w-3xl">
                      My Blog Posts
                    </h2>
                  </div>
                  <div className="mb-12 flex w-full items-start justify-between gap-12">
                    <div className="w-full md:w-1/2">
                      <Accordion
                        type="single"
                        className="w-full h-[500px] overflow-y-scroll"
                        defaultValue={`item-${posts[0]?.id ? posts[0].id : "1"}`}
                      >
                        {posts.map((post) => (
                          <AccordionItem
                            key={post.id}
                            value={`item-${post.id}`}
                          >
                            <AccordionTrigger
                              onClick={() => {
                                setActiveImage(
                                  post.picture
                                    ? post.picture
                                    : `data:image/svg+xml;utf8,
                      <svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'>
                        <rect width='100%' height='100%' fill='%23e5e7eb'/>
                        <text x='50%' y='50%' font-size='20' text-anchor='middle' fill='%239ca3af' dy='.3em'>No Image uploaded</text>
                      </svg>`
                                );
                                setActiveTabId(post.id);
                              }}
                              className="cursor-pointer py-5 !no-underline transition"
                            >
                              <h6
                                className={`text-xl font-semibold ${
                                  post.id === activeTabId
                                    ? "text-foreground"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {post.title}
                              </h6>
                            </AccordionTrigger>
                            <AccordionContent>
                              <p className="mt-3 text-muted-foreground w-xl line-clamp-5">
                                {post.content}
                              </p>
                              <div className="mt-4 md:hidden"> 
                                  <img
                                    src={activeImage}
                                    alt={`Bild für den Blogbeitrag: ${post.title}`}
                                    className="bg-gray-200 aspect-video object-cover w-full h-full"
                                  />
                              </div>
                              <div className="mt-6 flex items-center space-x-2 md:mt-8">
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      className="bg-red-500 hover:bg-red-500"
                                      style={{ color: "white" }}
                                    >
                                      <Trash className="h-4" />
                                      Delete
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        Are you absolutely sure you want to
                                        delete this Blog:
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Title: {post.title}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>
                                        Cancel
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        className="bg-red-500 hover:bg-red-800"
                                        onClick={() => handleDelete(post.id)}
                                      >
                                        Continue
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>

                                <Button
                                  className="bg-blue-500 hover:bg-blue-800"
                                  onClick={() => handleClick(post.id)}
                                >
                                  <SquarePen className="h-4" />
                                  Edit
                                </Button>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                    <div className="relative m-auto hidden w-1/2 overflow-hidden rounded-xl bg-muted md:block">
                      <img
                        src={activeImage}
                        alt="Feature preview"
                        className="aspect-[4/3] rounded-md object-cover"
                      />
                    </div>
                  </div>
                </div>
              </section>
            </TabsContent>
            <TabsContent value="table">
              <div className="bg-background m-5">
                <div className="[&>div]:max-h-[80vh]">
                  <Table className="border-separate border-spacing-0 [&_td]:border-border [&_tfoot_td]:border-t [&_th]:border-b [&_th]:border-border [&_tr:not(:last-child)_td]:border-b [&_tr]:border-none">
                    <TableHeader className="sticky top-0 z-10 bg-background/90 backdrop-blur-sm">
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Title</TableHead>
                        <TableHead>Content</TableHead>
                        <TableHead>Delete</TableHead>
                        <TableHead>Edit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {posts.map((post) => (
                        <TableRow key={post.id}>
                          <TableCell className="font-medium">
                            {post.title}
                          </TableCell>
                          <TableCell>
                            <p className="truncate max-w-2xl">{post.content}</p>
                          </TableCell>
                          <TableCell>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="bg-red-500 hover:bg-red-500"
                                  style={{ color: "white" }}
                                >
                                  <Trash className="h-4" />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Are you absolutely sure you want to delete
                                    this Blog:
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Title: {post.title}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-red-500 hover:bg-red-800"
                                    onClick={() => handleDelete(post.id)}
                                  >
                                    Continue
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                          <TableCell>
                            <Button
                              className="bg-blue-500 hover:bg-blue-800"
                              onClick={() => handleClick(post.id)}
                            >
                              <SquarePen className="h-4" />
                              Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )
      }
    </>
  );
}
