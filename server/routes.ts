import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { stripeStorage } from "./stripeStorage";
import { db } from "./db";
import { userProfiles, updateProfileSchema, communityPosts, createPostSchema } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

const DEFAULT_PROFILE_ID = "default-user";

async function getOrCreateProfile() {
  let profile = await db.select().from(userProfiles).where(eq(userProfiles.id, DEFAULT_PROFILE_ID)).limit(1);
  
  if (profile.length === 0) {
    const newProfile = await db.insert(userProfiles).values({
      id: DEFAULT_PROFILE_ID,
      name: "Alex Johnson",
      email: "",
      phone: "",
      points: 1250,
      streak: 7,
    }).returning();
    return newProfile[0];
  }
  
  return profile[0];
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/profile", async (_req, res) => {
    try {
      const profile = await getOrCreateProfile();
      res.json(profile);
    } catch (error: any) {
      console.error("Get profile error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/profile", async (req, res) => {
    try {
      const validation = updateProfileSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.message });
      }

      await getOrCreateProfile();

      const updated = await db.update(userProfiles)
        .set({
          ...validation.data,
          updatedAt: new Date(),
        })
        .where(eq(userProfiles.id, DEFAULT_PROFILE_ID))
        .returning();

      res.json(updated[0]);
    } catch (error: any) {
      console.error("Update profile error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/api/stripe/publishable-key", async (_req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/posts", async (_req, res) => {
    try {
      const posts = await db.select().from(communityPosts).orderBy(desc(communityPosts.createdAt)).limit(50);
      res.json(posts);
    } catch (error: any) {
      console.error("Get posts error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const validation = createPostSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.message });
      }

      const newPost = await db.insert(communityPosts).values({
        authorName: validation.data.authorName,
        authorAvatar: validation.data.authorAvatar,
        imageUrl: validation.data.imageUrl,
        caption: validation.data.caption || "",
        category: validation.data.category || "vivid",
      }).returning();

      res.json(newPost[0]);
    } catch (error: any) {
      console.error("Create post error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/posts/:id/like", async (req, res) => {
    try {
      const { id } = req.params;
      const post = await db.select().from(communityPosts).where(eq(communityPosts.id, id)).limit(1);
      if (post.length === 0) {
        return res.status(404).json({ error: "Post not found" });
      }
      const updated = await db.update(communityPosts)
        .set({ likes: post[0].likes + 1 })
        .where(eq(communityPosts.id, id))
        .returning();
      res.json(updated[0]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/donate", async (req, res) => {
    try {
      const { amount, cause } = req.body;
      
      if (!amount || amount < 1) {
        return res.status(400).json({ error: "Invalid donation amount" });
      }

      const stripe = await getUncachableStripeClient();
      
      const protocol = req.header("x-forwarded-proto") || req.protocol || "https";
      const host = req.header("x-forwarded-host") || req.get("host");
      const baseUrl = `${protocol}://${host}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `L.Y.L.O Community Donation - ${cause || "General Fund"}`,
                description: "Supporting permaculture, education, and community wellness",
              },
              unit_amount: Math.round(amount * 100),
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${baseUrl}/?donation=success`,
        cancel_url: `${baseUrl}/?donation=cancelled`,
        metadata: {
          cause: cause || "general",
          type: "donation",
        },
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Donation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/shop/products", async (_req, res) => {
    try {
      const products = await stripeStorage.listProducts();
      res.json({ data: products });
    } catch (error: any) {
      console.error("Get products error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/shop/products-with-prices", async (_req, res) => {
    try {
      const rows = await stripeStorage.listProductsWithPrices();

      const productsMap = new Map();
      for (const row of rows as any[]) {
        if (!productsMap.has(row.product_id)) {
          let images = [];
          try {
            images = row.product_images ? (typeof row.product_images === 'string' ? JSON.parse(row.product_images) : row.product_images) : [];
          } catch (e) {
            images = [];
          }
          productsMap.set(row.product_id, {
            id: row.product_id,
            name: row.product_name,
            description: row.product_description,
            active: row.product_active,
            metadata: row.product_metadata,
            images: images,
            prices: []
          });
        }
        if (row.price_id) {
          productsMap.get(row.product_id).prices.push({
            id: row.price_id,
            unit_amount: row.unit_amount,
            currency: row.currency,
            recurring: row.recurring,
            active: row.price_active,
          });
        }
      }

      res.json({ data: Array.from(productsMap.values()) });
    } catch (error: any) {
      console.error("Get products with prices error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/shop/products/:productId/prices", async (req, res) => {
    try {
      const { productId } = req.params;

      const product = await stripeStorage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      const prices = await stripeStorage.getPricesForProduct(productId);
      res.json({ data: prices });
    } catch (error: any) {
      console.error("Get prices error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/shop/checkout", async (req, res) => {
    try {
      const { priceId, quantity = 1 } = req.body;

      if (!priceId) {
        return res.status(400).json({ error: "Price ID is required" });
      }

      const stripe = await getUncachableStripeClient();
      
      const protocol = req.header("x-forwarded-proto") || req.protocol || "https";
      const host = req.header("x-forwarded-host") || req.get("host");
      const baseUrl = `${protocol}://${host}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price: priceId,
            quantity: quantity,
          },
        ],
        mode: "payment",
        success_url: `${baseUrl}/?purchase=success`,
        cancel_url: `${baseUrl}/?purchase=cancelled`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Checkout error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/subscription/membership", async (_req, res) => {
    try {
      const rows = await stripeStorage.listProductsWithPrices();
      
      const subscriptionProducts = (rows as any[]).filter(
        (row) => row.recurring && row.product_metadata?.category === 'subscription'
      );

      if (subscriptionProducts.length === 0) {
        return res.status(404).json({ error: "No subscription found" });
      }

      const sub = subscriptionProducts[0];
      res.json({
        productId: sub.product_id,
        priceId: sub.price_id,
        name: sub.product_name,
        description: sub.product_description,
        price: sub.unit_amount,
        currency: sub.currency,
        interval: sub.recurring?.interval || 'month',
        trialDays: parseInt(sub.product_metadata?.trial_days || '30'),
      });
    } catch (error: any) {
      console.error("Get subscription error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/subscription/checkout", async (req, res) => {
    try {
      const { priceId } = req.body;

      if (!priceId) {
        return res.status(400).json({ error: "Price ID is required" });
      }

      const stripe = await getUncachableStripeClient();
      
      const protocol = req.header("x-forwarded-proto") || req.protocol || "https";
      const host = req.header("x-forwarded-host") || req.get("host");
      const baseUrl = `${protocol}://${host}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: "subscription",
        subscription_data: {
          trial_period_days: 30,
        },
        success_url: `${baseUrl}/?subscription=success`,
        cancel_url: `${baseUrl}/?subscription=cancelled`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Subscription checkout error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
