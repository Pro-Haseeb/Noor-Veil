import { Router, type IRouter } from "express";
import { z } from "zod";
import mongoose from "mongoose";
import { ProductModel, PRODUCT_CATEGORIES, serializeProduct } from "../models/Product";
import { requireAdmin } from "../lib/auth";

const router: IRouter = Router();

const upsertSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
  price: z.coerce.number().min(0),
  category: z.enum(PRODUCT_CATEGORIES),
  image: z.string().min(1),
  inStock: z.boolean().optional(),
  featured: z.boolean().optional(),
});

const listQuerySchema = z.object({
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  q: z.string().optional(),
  featured: z.enum(["true", "false"]).optional(),
});

router.get("/products", async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query" });
    return;
  }
  const { category, q, featured } = parsed.data;
  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (featured === "true") filter.featured = true;
  if (q && q.trim()) {
    const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { description: rx }, { category: rx }];
  }
  const products = await ProductModel.find(filter).sort({ createdAt: -1 });
  res.json({ products: products.map(serializeProduct) });
});

router.get("/products/:id", async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const product = await ProductModel.findById(id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(serializeProduct(product));
});

router.post("/products", requireAdmin, async (req, res) => {
  const parsed = upsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid product", issues: parsed.error.flatten() });
    return;
  }
  const product = await ProductModel.create(parsed.data);
  res.status(201).json(serializeProduct(product));
});

router.patch("/products/:id", requireAdmin, async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const parsed = upsertSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid product", issues: parsed.error.flatten() });
    return;
  }
  const product = await ProductModel.findByIdAndUpdate(id, parsed.data, { new: true });
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(serializeProduct(product));
});

router.delete("/products/:id", requireAdmin, async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const product = await ProductModel.findByIdAndDelete(id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ success: true });
});

router.get("/products/meta/categories", async (_req, res) => {
  res.json({ categories: PRODUCT_CATEGORIES });
});

export default router;
