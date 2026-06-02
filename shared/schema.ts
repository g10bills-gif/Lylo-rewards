import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const todoAuthProviderEnum = pgEnum("todo_auth_provider", ["email", "google", "apple", "facebook"]);
export const todoPriorityEnum = pgEnum("todo_priority", ["high", "med", "low"]);

export const todoUsers = pgTable("todo_users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  provider: text("provider").notNull().default("email"),
  providerId: text("provider_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const todos = pgTable("todos", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => todoUsers.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").default(""),
  priority: text("priority").notNull().default("med"),
  deadline: timestamp("deadline"),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTodoUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export const loginTodoUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createTodoSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(["high", "med", "low"]).default("med"),
  deadline: z.string().optional(),
});

export const updateTodoSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  priority: z.enum(["high", "med", "low"]).optional(),
  deadline: z.string().optional().nullable(),
  completed: z.boolean().optional(),
});

export type TodoUser = typeof todoUsers.$inferSelect;
export type Todo = typeof todos.$inferSelect;

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull().default(""),
  email: text("email").default(""),
  phone: text("phone").default(""),
  profileImage: text("profile_image"),
  points: integer("points").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const updateProfileSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  profileImage: z.string().optional(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type UpdateProfile = z.infer<typeof updateProfileSchema>;

export const communityPosts = pgTable("community_posts", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  authorName: text("author_name").notNull(),
  authorAvatar: text("author_avatar"),
  imageUrl: text("image_url").notNull(),
  caption: text("caption").default(""),
  category: text("category").notNull().default("vivid"),
  likes: integer("likes").notNull().default(0),
  comments: integer("comments").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const createPostSchema = z.object({
  authorName: z.string().min(1),
  authorAvatar: z.string().optional(),
  imageUrl: z.string().min(1),
  caption: z.string().optional(),
  category: z.enum(["vivid", "natural", "funny"]).optional(),
});

export type CommunityPost = typeof communityPosts.$inferSelect;
export type CreatePost = z.infer<typeof createPostSchema>;
