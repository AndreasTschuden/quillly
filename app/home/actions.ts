/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/src/db/index";
import { posts, likes, users, categoriesPosts, categories, comments } from "@/src/db/schema";
import { eq, and } from "drizzle-orm";

export type Post = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  picture: string;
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
  likes: Array<{
    count: number;
  }>;
};

/**
 * Fetch all posts with user and category information
 */
export async function fetchAllPosts(): Promise<Post[]> {
  try {
    // Get all posts
    const postsData = await db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        created_at: posts.createdAt,
        picture: posts.picture,
        user_id: posts.userId,
        username: users.username,
        profile_picture: users.profilePicture,
      })
      .from(posts)
      .leftJoin(users, eq(posts.userId, users.id));

    // Get all category posts
    const categoryPostsData = await db
      .select({
        posts_id: categoriesPosts.postsId,
        category_id: categoriesPosts.categoriesId,
        category_name: categories.categoryName,
      })
      .from(categoriesPosts)
      .leftJoin(categories, eq(categoriesPosts.categoriesId, categories.id));

    // Get all likes counts
    const likesData = await db
      .select({
        posts_id: likes.postsId,
      })
      .from(likes);

    // Map likes to post IDs and count them
    const likesCounts: Record<string, number> = {};
    likesData.forEach((like: any) => {
      likesCounts[like.posts_id] = (likesCounts[like.posts_id] || 0) + 1;
    });

    // Group categories by post ID
    const postCategories: Record<
      string,
      Array<{ id: number; category_name: string }>
    > = {};
    categoryPostsData.forEach((cp: any) => {
      if (!postCategories[cp.posts_id]) {
        postCategories[cp.posts_id] = [];
      }
      postCategories[cp.posts_id].push({
        id: cp.category_id,
        category_name: cp.category_name,
      });
    });

    // Format the response
    const formattedPosts: Post[] = postsData.map((post: any) => ({
      id: post.id,
      title: post.title,
      content: post.content,
      created_at: post.created_at,
      picture: post.picture,
      users: {
        username: post.username || "Unknown",
        profile_picture: post.profile_picture || "",
      },
      categories_posts: (postCategories[post.id] || []).map((cat) => ({
        categories: {
          id: cat.id,
          category_name: cat.category_name,
        },
      })),
      likes: [
        {
          count: likesCounts[post.id] || 0,
        },
      ],
    }));

    return formattedPosts;
  } catch (error) {
    console.error("Error fetching posts:", error);
    throw error;
  }
}

/**
 * Get liked post IDs for a specific user
 */
export async function getUserLikedPosts(userId: string): Promise<string[]> {
  try {
    const userLikes = await db
      .select({
        posts_id: likes.postsId,
      })
      .from(likes)
      .where(eq(likes.userId, userId));

    return userLikes.map((like: any) => like.posts_id);
  } catch (error) {
    console.error("Error fetching user liked posts:", error);
    throw error;
  }
}

/**
 * Toggle like for a post (insert if not exists, delete if exists)
 */

export async function toggleLike(
  userId: string,
  postId: string
): Promise<{ isLiked: boolean }> {
  try {
    // Check if like exists
    const existingLike = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postsId, postId)));

    if (existingLike.length > 0) {
      // Delete the like
      await db
        .delete(likes)
        .where(and(eq(likes.userId, userId), eq(likes.postsId, postId)));
      return { isLiked: false };
    } else {
      // Insert the like
      await db.insert(likes).values({
        userId: userId,
        postsId: postId,
      });
      return { isLiked: true };
    }
  } catch (error) {
    console.error("Error toggling like:", error);
    throw error;
  }
}

/**
 * Fetch user's posts with category information
 */
export async function fetchUserPosts(userId: string): Promise<Post[]> {
  try {
    const userPosts = await db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        created_at: posts.createdAt,
        picture: posts.picture,
        user_id: posts.userId,
        username: users.username,
      })
      .from(posts)
      .where(eq(posts.userId, userId))
      .leftJoin(users, eq(posts.userId, users.id));

    // Get all category posts
    const categoryPostsData = await db
      .select({
        posts_id: categoriesPosts.postsId,
        category_id: categoriesPosts.categoriesId,
        category_name: categories.categoryName,
      })
      .from(categoriesPosts)
      .leftJoin(categories, eq(categoriesPosts.categoriesId, categories.id));

    // Group categories by post ID
    const postCategories: Record<
      string,
      Array<{ id: number; category_name: string }>
    > = {};
    categoryPostsData.forEach((cp: any) => {
      if (!postCategories[cp.posts_id]) {
        postCategories[cp.posts_id] = [];
      }
      postCategories[cp.posts_id].push({
        id: cp.category_id,
        category_name: cp.category_name,
      });
    });

    // Format the response
    const formattedPosts: Post[] = userPosts.map((post: any) => ({
      id: post.id,
      title: post.title,
      content: post.content,
      created_at: post.created_at,
      picture: post.picture,
      users: {
        username: post.username || "Unknown",
        profile_picture: post.profile_picture || "",
      },
      categories_posts: (postCategories[post.id] || []).map((cat) => ({
        categories: {
          id: cat.id,
          category_name: cat.category_name,
        },
      })),
      likes: [
        {
          count: 0,
        },
      ],
    }));

    return formattedPosts;
  } catch (error) {
    console.error("Error fetching user posts:", error);
    throw error;
  }
}

/**
 * Delete a post and its related data
 */
export async function deletePost(postId: string): Promise<void> {
  try {
    // Delete categories_posts entries
    await db.delete(categoriesPosts).where(eq(categoriesPosts.postsId, postId));

    // Delete comments
    await db.delete(comments).where(eq(comments.postsId, postId));

    // Delete likes
    await db.delete(likes).where(eq(likes.postsId, postId));

    // Delete the post
    await db.delete(posts).where(eq(posts.id, postId));
  } catch (error) {
    console.error("Error deleting post:", error);
    throw error;
  }
}
