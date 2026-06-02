import type { Express, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { db } from "./db";
import {
  todoUsers,
  todos,
  insertTodoUserSchema,
  loginTodoUserSchema,
  createTodoSchema,
  updateTodoSchema,
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

declare module "express-session" {
  interface SessionData {
    todoUserId?: string;
  }
}

function requireAuth(req: Request, res: Response, next: Function) {
  if (!req.session?.todoUserId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

export function registerTodoRoutes(app: Express) {
  app.post("/api/todo/auth/signup", async (req, res) => {
    try {
      const validation = insertTodoUserSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors[0].message });
      }

      const { name, email, password } = validation.data;

      const existing = await db
        .select()
        .from(todoUsers)
        .where(eq(todoUsers.email, email))
        .limit(1);

      if (existing.length > 0) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const [user] = await db
        .insert(todoUsers)
        .values({ name, email, passwordHash, provider: "email" })
        .returning();

      req.session.todoUserId = user.id;
      res.json({ id: user.id, name: user.name, email: user.email });
    } catch (error: any) {
      console.error("Signup error:", error);
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  app.post("/api/todo/auth/signin", async (req, res) => {
    try {
      const validation = loginTodoUserSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors[0].message });
      }

      const { email, password } = validation.data;

      const [user] = await db
        .select()
        .from(todoUsers)
        .where(eq(todoUsers.email, email))
        .limit(1);

      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      if (!user.passwordHash) {
        return res.status(401).json({ error: "This account uses social sign-in" });
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      req.session.todoUserId = user.id;
      res.json({ id: user.id, name: user.name, email: user.email });
    } catch (error: any) {
      console.error("Signin error:", error);
      res.status(500).json({ error: "Failed to sign in" });
    }
  });

  app.get("/api/todo/auth/me", async (req, res) => {
    if (!req.session?.todoUserId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const [user] = await db
        .select()
        .from(todoUsers)
        .where(eq(todoUsers.id, req.session.todoUserId))
        .limit(1);

      if (!user) {
        req.session.destroy(() => {});
        return res.status(401).json({ error: "User not found" });
      }

      res.json({ id: user.id, name: user.name, email: user.email });
    } catch (error: any) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/todo/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ ok: true });
    });
  });

  app.get("/api/todos", requireAuth, async (req, res) => {
    try {
      const userId = req.session.todoUserId!;
      const userTodos = await db
        .select()
        .from(todos)
        .where(eq(todos.userId, userId))
        .orderBy(desc(todos.createdAt));

      res.json(userTodos);
    } catch (error: any) {
      console.error("Get todos error:", error);
      res.status(500).json({ error: "Failed to fetch todos" });
    }
  });

  app.post("/api/todos", requireAuth, async (req, res) => {
    try {
      const userId = req.session.todoUserId!;
      const validation = createTodoSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors[0].message });
      }

      const { title, description, priority, deadline } = validation.data;

      const [todo] = await db
        .insert(todos)
        .values({
          userId,
          title,
          description: description || "",
          priority: priority || "med",
          deadline: deadline ? new Date(deadline) : null,
        })
        .returning();

      res.json(todo);
    } catch (error: any) {
      console.error("Create todo error:", error);
      res.status(500).json({ error: "Failed to create todo" });
    }
  });

  app.put("/api/todos/:id", requireAuth, async (req, res) => {
    try {
      const userId = req.session.todoUserId!;
      const { id } = req.params;

      const [existing] = await db
        .select()
        .from(todos)
        .where(and(eq(todos.id, id), eq(todos.userId, userId)))
        .limit(1);

      if (!existing) {
        return res.status(404).json({ error: "Todo not found" });
      }

      const validation = updateTodoSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors[0].message });
      }

      const { title, description, priority, deadline, completed } = validation.data;

      const updateData: any = { updatedAt: new Date() };
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (priority !== undefined) updateData.priority = priority;
      if (deadline !== undefined) updateData.deadline = deadline ? new Date(deadline) : null;
      if (completed !== undefined) updateData.completed = completed;

      const [updated] = await db
        .update(todos)
        .set(updateData)
        .where(and(eq(todos.id, id), eq(todos.userId, userId)))
        .returning();

      res.json(updated);
    } catch (error: any) {
      console.error("Update todo error:", error);
      res.status(500).json({ error: "Failed to update todo" });
    }
  });

  app.delete("/api/todos/:id", requireAuth, async (req, res) => {
    try {
      const userId = req.session.todoUserId!;
      const { id } = req.params;

      const [existing] = await db
        .select()
        .from(todos)
        .where(and(eq(todos.id, id), eq(todos.userId, userId)))
        .limit(1);

      if (!existing) {
        return res.status(404).json({ error: "Todo not found" });
      }

      await db
        .delete(todos)
        .where(and(eq(todos.id, id), eq(todos.userId, userId)));

      res.json({ ok: true });
    } catch (error: any) {
      console.error("Delete todo error:", error);
      res.status(500).json({ error: "Failed to delete todo" });
    }
  });
}
