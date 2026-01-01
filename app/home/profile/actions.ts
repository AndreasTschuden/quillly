"use server";

import { db } from "@/src/db/index";
import { users } from "@/src/db/schema";
import { eq } from "drizzle-orm";

export type User = {
  id: string;
  username: string;
  email: string;
  profilePicture?: string | null;
  createdAt?: string;
  isDeleted?: boolean;
};

/**
 * Fetch all users
 */
export async function fetchAllUsers(): Promise<User[]> {
  try {
    const allUsers = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        profilePicture: users.profilePicture,
        createdAt: users.createdAt,
        isDeleted: users.isDeleted,
      })
      .from(users);

    return allUsers;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
}

/**
 * Fetch user by ID
 */
export async function fetchUserById(userId: string): Promise<User | null> {
  try {
    const user = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        profilePicture: users.profilePicture,
        createdAt: users.createdAt,
        isDeleted: users.isDeleted,
      })
      .from(users)
      .where(eq(users.id, userId));

    if (user.length === 0) {
      return null;
    }

    return user[0];
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
}
