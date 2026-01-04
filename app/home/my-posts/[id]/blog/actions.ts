"use server";


import { db } from "@/src/db/index";
import { categories, categoriesPosts, posts } from "@/src/db/schema";
import { eq } from "drizzle-orm";

export async function updatePost(postId: string, title: string, content: string, category: string): Promise<void> {
  try {
    // Zuerst die Kategorie-ID fetchen
    const categoryResult = await db.select({ id: categories.id }).from(categories).where(eq(categories.categoryName, category)).limit(1);
    
    if (categoryResult.length === 0) {
      throw new Error("Category not found");
    }

    const categoryId = categoryResult[0].id;

    await db.update(posts)
      .set({
        title: title,
        content: content,
      })
      .where(eq(posts.id, postId));

    await db.update(categoriesPosts)
      .set({
        categoriesId: categoryId,
      })
      .where(eq(categoriesPosts.postsId, postId));

  } catch (error) {
    console.error("Error updating post  :", error);
    throw error;
  }
}