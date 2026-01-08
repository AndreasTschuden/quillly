/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/src/db/index";
import { posts, users, categoriesPosts, categories, comments } from "@/src/db/schema";
import { profile } from "console";
import { eq } from "drizzle-orm";
import { desc } from "drizzle-orm";

export type Post = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  picture: string | null;
  users: {
    username: string;
    profile_picture: string;
  };
  categories_posts: Array<{
    categories: {
      id: number;
      category_name: string;
    };
  }>;
};

export type Comment = {
  content: string;
  user_id: {
    username: string;
  };
  profile_picture: string;
  created_at: string;
};

/**
 * Fetch a single post by ID with categories and users
 */
export async function fetchPostById(postId: string): Promise<Post | null> {
  try {
    const postData = await db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        created_at: posts.createdAt,
        picture: posts.picture || "",
        user_id: posts.userId,
        username: users.username,
        profile_picture: users.profilePicture,
      })
      .from(posts)
      .where(eq(posts.id, postId))
      .leftJoin(users, eq(posts.userId, users.id));

    if (postData.length === 0) {
      return null;
    }

    const post = postData[0];

    // Get categories for this post
    const categoryPostsData = await db
      .select({
        category_id: categoriesPosts.categoriesId,
        category_name: categories.categoryName,
      })
      .from(categoriesPosts)
      .where(eq(categoriesPosts.postsId, postId))
      .leftJoin(categories, eq(categoriesPosts.categoriesId, categories.id));

    return {
      id: post.id,
      title: post.title,
      content: post.content,
      created_at: post.created_at,
      picture: post.picture,
      users: {
        username: post.username || "Unknown",
        profile_picture: post.profile_picture || "",
      },
      categories_posts: categoryPostsData.map((cp: any) => ({
        categories: {
          id: cp.category_id,
          category_name: cp.category_name,
        },
      })),
    };
  } catch (error) {
    console.error("Error fetching post:", error);
    throw error;
  }
}

/**
 * Fetch comments for a post
 */
export async function fetchPostComments(postId: string): Promise<Comment[]> {
  try {
    const commentsData = await db
      .select({
        content: comments.content,
        user_id: users.username,
        profile_picture: users.profilePicture,
        created_at: comments.createdAt,
        userId: comments.userId,
      })
      .from(comments)
      .where(eq(comments.postsId, postId))
      .leftJoin(users, eq(comments.userId, users.id));

    return commentsData.map((c: any) => ({
      content: c.content,
      user_id: {
        username: c.user_id || "Unknown",
      },
      profile_picture: c.profile_picture || "",
      created_at: c.created_at,
    }));
  } catch (error) {
    console.error("Error fetching comments:", error);
    throw error;
  }
}

/**
 * Insert a new comment
*/
export async function insertComment(
  postId: string,
  userId: string,
  content: string
): Promise<Comment> {
  try {
    await db.insert(comments).values({
      postsId: postId,
      userId: userId,
      content: content,
    });

    // Fetch the newly inserted comment
    const newComment = await db
      .select({
        content: comments.content,
        user_id: users.username,
        profile_picture: users.profilePicture,  
        created_at: comments.createdAt,
      })
      .from(comments)
      .where(eq(comments.postsId, postId))
      .leftJoin(users, eq(comments.userId, users.id))
      .orderBy(desc(comments.createdAt))
      .limit(1); 

    if (newComment.length === 0) {
      throw new Error("Comment not found after insertion");
    }
    console.log("Newly inserted comment:", newComment[0]);

    return {
      content: newComment[0].content,
      user_id: {
        username: newComment[0].user_id || "Unknown",
      },
      profile_picture: newComment[0].profile_picture || "",
      created_at: newComment[0].created_at,
    };
  } catch (error) {
    console.error("Error inserting comment:", error);
    throw error;
  }
}
