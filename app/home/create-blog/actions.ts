"use server";

import { db } from "@/src/db/index";
import { posts, categories, categoriesPosts } from "@/src/db/schema";
import { eq } from "drizzle-orm";

export type Category = {
  id: bigint | number;
  categoryName: string;
};

/**
 * Insert a new blog post
 */
export async function insertPost(
  title: string,
  content: string,
  userId: string,
  picture: string | null
): Promise<{ id: string }> {
  try {
    const result = await db
      .insert(posts)
      .values({
        title,
        content,
        userId,
        picture,
      })
      .returning({ id: posts.id });

    if (result.length === 0) {
      throw new Error("Post not created");
    }


    return { id: result[0].id };
  } catch (error) {
    console.error("Error inserting post:", error);
    throw error;
  }
}

/**
 * Fetch category by name
 */
export async function fetchCategoryByName(
  categoryName: string
): Promise<Category | null> {
  try {
    const category = await db
      .select({
        id: categories.id,
        categoryName: categories.categoryName,
      })
      .from(categories)
      .where(eq(categories.categoryName, categoryName));

    if (category.length === 0) {
      return null;
    }

    return category[0];
  } catch (error) {
    console.error("Error fetching category:", error);
    throw error;
  }
}

/**
 * Insert a category-post relationship
 */
export async function insertCategoryPost(
  categoryId: bigint | number,
  postId: string
): Promise<void> {
  try {
    const categoryIdBigint = typeof categoryId === 'number' ? BigInt(categoryId) : categoryId;
    await db.insert(categoriesPosts).values({
      categoriesId: categoryIdBigint,
      postsId: postId,
    });
  } catch (error) {
    console.error("Error inserting category-post relationship:", error);
    throw error;
  }
}

/**
 * Fetch all categories
 */
export async function fetchAllCategories(): Promise<Category[]> {
  try {
    const allCategories = await db
      .select({
        id: categories.id,
        categoryName: categories.categoryName,
      })
      .from(categories);

    return allCategories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}
