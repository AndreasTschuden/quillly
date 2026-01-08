import { pgTable, unique, pgPolicy, uuid, varchar, timestamp, boolean, bigserial, foreignKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const users = pgTable("users", {
	id: uuid().primaryKey().notNull(),
	username: varchar().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
	email: varchar().notNull(),
	profilePicture: varchar("profile_picture"),
}, (table) => [
	unique("users_username_key").on(table.username),
	unique("users_email_key").on(table.email),
	pgPolicy("Enable users to view their own data only", { as: "permissive", for: "select", to: ["authenticated"], using: sql`(( SELECT auth.uid() AS uid) = id)` }),
	pgPolicy("Enable update on own user", { as: "restrictive", for: "update", to: ["public"] }),
]);

export const categories = pgTable("categories", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	categoryName: varchar("category_name").notNull(),
// eslint-disable-next-line @typescript-eslint/no-unused-vars
}, (table) => [
	pgPolicy("Enable read access for all users", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
]);

export const categoriesPosts = pgTable("categories_posts", {
	categoriesId: bigserial("categories_id", { mode: "bigint" }).notNull(),
	postsId: uuid("posts_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.categoriesId],
			foreignColumns: [categories.id],
			name: "categories_posts_categories"
		}),
	foreignKey({
			columns: [table.postsId],
			foreignColumns: [posts.id],
			name: "categories_posts_posts"
		}),
	pgPolicy("Enable read access for all users", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
	pgPolicy("Enable delete for users based on user_id of blog", { as: "permissive", for: "delete", to: ["authenticated"] }),
]);

export const comments = pgTable("comments", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	content: varchar().notNull(),
	userId: uuid("user_id").notNull(),
	postsId: uuid("posts_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	foreignKey({
			columns: [table.postsId],
			foreignColumns: [posts.id],
			name: "comment_posts"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "comment_user"
		}),
	pgPolicy("Enable delete for users based on user_id", { as: "permissive", for: "delete", to: ["public"], using: sql`(( SELECT auth.uid() AS uid) = user_id)` }),
	pgPolicy("Enable read access for all users", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
]);

export const likes = pgTable("likes", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	postsId: uuid("posts_id").notNull(),
	userId: uuid("user_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.postsId],
			foreignColumns: [posts.id],
			name: "like_posts"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "like_user"
		}),
	pgPolicy("Enable read access for all users", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
	pgPolicy("Enable delete for users based on user_id", { as: "permissive", for: "delete", to: ["public"] }),
]);

export const posts = pgTable("posts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	title: varchar().notNull(),
	content: varchar().notNull(),
	userId: uuid("user_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
	picture: varchar(),
	aiDescription: varchar("ai_description"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "posts"
		}),
	pgPolicy("Enable read access for all users", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
	pgPolicy("Enable delete for users based on user_id", { as: "permissive", for: "delete", to: ["public"] }),
]);
