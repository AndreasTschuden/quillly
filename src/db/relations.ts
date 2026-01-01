import { relations } from "drizzle-orm/relations";
import { categories, categoriesPosts, posts, comments, users, likes } from "@/src/db/schema";

export const categoriesPostsRelations = relations(categoriesPosts, ({one}) => ({
	category: one(categories, {
		fields: [categoriesPosts.categoriesId],
		references: [categories.id]
	}),
	post: one(posts, {
		fields: [categoriesPosts.postsId],
		references: [posts.id]
	}),
}));

export const categoriesRelations = relations(categories, ({many}) => ({
	categoriesPosts: many(categoriesPosts),
}));

export const postsRelations = relations(posts, ({one, many}) => ({
	categoriesPosts: many(categoriesPosts),
	comments: many(comments),
	likes: many(likes),
	user: one(users, {
		fields: [posts.userId],
		references: [users.id]
	}),
}));

export const commentsRelations = relations(comments, ({one}) => ({
	post: one(posts, {
		fields: [comments.postsId],
		references: [posts.id]
	}),
	user: one(users, {
		fields: [comments.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	comments: many(comments),
	likes: many(likes),
	posts: many(posts),
}));

export const likesRelations = relations(likes, ({one}) => ({
	post: one(posts, {
		fields: [likes.postsId],
		references: [posts.id]
	}),
	user: one(users, {
		fields: [likes.userId],
		references: [users.id]
	}),
}));