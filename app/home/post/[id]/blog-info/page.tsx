"use client"
import { useEffect, useState, use } from "react";
import { supabase } from '@/lib/supabaseClient';
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/note";
import { blogComment } from '@/lib/Input-Validation';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

type Post = {
  id: any;
  title: any;
  content: any;
  created_at: Date;
  users: { username: string };
};

type params = Promise<{id: number}>

const BlogInfo = ({params}: {params: params}) => {


    
    const [post, setPost] = useState<Post>();
    const [comments, setComments] = useState<string[]>([]);
    const [ownComment, setOwnComment] = useState('');
    const [commentError, setCommentError] = useState('');
    const [commentLoading, setcommentLoading] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const parameters = use(params);

    useEffect(() => {
        const fetchPost = async (id : number) => {
          const { data, error } = await supabase
            .from('posts')
            .select('id, title, content, created_at, users(username)')
            .eq('id', id) 
            .single() as any as {data: Post, error: any};

            if(error){
                setError(error.message)
                setLoading(false);
                console.log(error);
            } else if (data) {
                setPost(data)
                setLoading(false);
            } else {
                setError('an unknown error occured');
                setLoading(false);
                console.log('unknown');
            }
 
        }

        const fetchPostComments = async (id : number) => {
            const { data, error } = await supabase
            .from('comments')
            .select(
                'content'
            )
            .eq('posts_id', id)

            if(error){
                setError(error.message)
                setLoading(false);
                console.log(error);
            } else if (data) {
                console.log(data);
                const tempArr: string[] = [];
                (data.length >= 1) ? data.forEach(obj => tempArr.push(obj.content)) : 'There are no comments yet'
                setComments(tempArr);
                setLoading(false);
            } else {
                setError('an unknown error occured');
                setLoading(false);
                console.log('unknown');
            }
 
        }

        fetchPostComments(parameters.id);
        fetchPost(parameters.id);

        const currentComment = localStorage.getItem("currentComment");
        if (currentComment) setOwnComment(currentComment);

    }, [])

    const handleCommentBlur = () => {
        localStorage.setItem("currentComment", ownComment);
    };

      const handleComment = async () => {
    
        setCommentError('');
        setcommentLoading(true);
    
        const zodValidation = blogComment.safeParse({text: ownComment});
        if(zodValidation.success){
    
        const user = await supabase.auth.getUser();
        const { data, error } = await supabase
          .from("comments")
          .insert([{ content: ownComment, user_id: user.data.user?.id, posts_id: parameters.id }])
          .select();
    
        if (error) {
          console.error(error);
          setcommentLoading(false);
          setCommentError(error.message);
        } else {
          console.log("Comment created:", data);
          setcommentLoading(false);
          setOwnComment("");
          localStorage.removeItem("currentComment");
        }
        } else {
          setcommentLoading(false);
          setCommentError(JSON.parse(zodValidation.error.message)[0].message); 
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
            <EmptyDescription>
              Please wait while we process your request. Do not refresh the page.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
          <div className="flex flex-col gap-4 cursor-pointer md:col-span-2 mx-40 mt-5">
            <img className="bg-muted rounded-md h-[30%]" src="https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=1176&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"/>
            <div className="flex flex-row gap-4 items-center">
              <Badge>Category</Badge>
              <p className="flex flex-row gap-2 text-sm items-center">
                <span className="text-muted-foreground">By</span>{" "}
                <Avatar className="h-6 w-6">
                  <AvatarImage src="https://github.com/shadcn.png" />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <span>{post?.users?.username}</span>
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="max-w-3xl text-4xl tracking-tight font-bold">
                {post?.title}
              </h3>
              <pre className="max-w-3xl text-muted-foreground text-base font-sans">
                {post?.content}
              </pre>
              <label htmlFor="content" className="sr-only">
        Commentasdasd
      </label>
  <div className="mt-8 flex flex-col gap-4">

  <div className="mt-12 space-y-8">

  {/* Kommentar schreiben */}
  <div className="rounded-xl border bg-white p-6 shadow-sm">
    <h3 className="text-xl font-semibold mb-4">Write a comment</h3>

    <textarea
      id="content"
      placeholder="Write your comment..."
      className="
        w-full min-h-[140px] p-4 text-base font-sans
        resize-none rounded-lg border border-gray-300
        focus:outline-none focus:ring-2 focus:ring-blue-500
        shadow-sm transition
      "
      value={ownComment}
      onBlur={handleCommentBlur}
      onChange={(e) => setOwnComment(e.target.value)}
    />

    <div className="mt-4 flex items-center gap-4">
      <Button
        className="w-40 justify-center"
        onClick={handleComment}
        aria-describedby="statusMessage"
      >
        {loading ? <Spinner className="size-5" /> : "Post Comment"}
      </Button>

      {commentError && (
        <div className="flex-1">
          <Note type="error">{commentError}</Note>
        </div>
      )}
    </div>
  </div>

  {/* Kommentar-Liste */}
  <div className="space-y-6">
    <h3 className="text-xl font-semibold">Comments</h3>

    {loading ? (
      <Spinner />
    ) : comments.length === 0 ? (
      <p className="text-gray-500">No comments yet. Be the first!</p>
    ) : (
      <div className="space-y-4">
        {comments.map((c, idx) => (
          <div
            key={idx}
            className="rounded-xl border bg-white p-4 shadow-sm flex gap-4"
          >
            <Avatar className="h-10 w-10">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>

            <div className="flex flex-col">
              <span className="font-medium text-sm text-gray-900">
                User
              </span>

              <p className="text-gray-700 mt-1">
                {c}
              </p>

              <span className="text-xs text-gray-400 mt-2">
                Just now
              </span>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>

</div>


</div>

            </div>
          </div>
          )};
        </>
        );
        }

export default BlogInfo;