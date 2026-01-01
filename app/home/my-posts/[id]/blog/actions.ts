"use server";


import { db } from "@/src/db/index";
import { posts } from "@/src/db/schema";
import { eq } from "drizzle-orm";

export async function updatePost(postId: string, title: string, content: string): Promise<void> {
  try {
    await db.update(posts)
      .set({
        title: title,
        content: content,
      })
      .where(eq(posts.id, postId));
  } catch (error) {
    console.error("Error updating post:", error);
    throw error;
  }
}