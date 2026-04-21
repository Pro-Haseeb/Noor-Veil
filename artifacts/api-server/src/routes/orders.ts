import { Router, type IRouter } from "express";
import { z } from "zod";
import mongoose from "mongoose";
import { OrderModel, ORDER_STATUSES, serializeOrder } from "../models/Order";
import { ProductModel } from "../models/Product";
import { requireAdmin } from "../lib/auth";
import { sendNewOrderEmail } from "../lib/mailer";

const router: IRouter = Router();

const createOrderSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().max(40).optional().default(""),
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(10000),
  address: z.string().min(1).max(1000),
});

router.post("/orders", async (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid order", issues: parsed.error.flatten() });
    return;
  }
  const { productId, ...rest } = parsed.data;
  if (!mongoose.isValidObjectId(productId)) {
    res.status(400).json({ error: "Invalid productId" });
    return;
  }
  const product = await ProductModel.findById(productId);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  try {
    const order = await OrderModel.create({
      ...rest,
      productId: product._id,
      productName: product.name,
      productImage: product.image,
      price: product.price,
    });
    void sendNewOrderEmail({
      id: String(order._id),
      name: order.name,
      email: order.email,
      product: `${order.productName} ($${order.price.toFixed(2)})`,
      quantity: order.quantity,
      address: order.address,
      createdAt: order.createdAt,
    });
    res.status(201).json(serializeOrder(order));
  } catch (err) {
    req.log.error({ err }, "Failed to create order");
    res.status(500).json({ error: "Failed to create order" });
  }
});

const listQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  q: z.string().optional(),
});

router.get("/orders", requireAdmin, async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query" });
    return;
  }
  const { status, q } = parsed.data;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q && q.trim()) {
    const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { email: rx }, { productName: rx }, { address: rx }];
  }
  const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).limit(500);
  res.json({ orders: orders.map(serializeOrder) });
});

const updateStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

router.patch("/orders/:id/status", requireAdmin, async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid order id" });
    return;
  }
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  const order = await OrderModel.findByIdAndUpdate(
    id,
    { status: parsed.data.status },
    { new: true },
  );
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(serializeOrder(order));
});

router.get("/orders/stats", requireAdmin, async (_req, res) => {
  const counts = await OrderModel.aggregate<{ _id: string; count: number }>([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const result: Record<string, number> = { Pending: 0, Confirmed: 0, Delivered: 0, total: 0 };
  for (const c of counts) {
    result[c._id] = c.count;
    result.total += c.count;
  }
  res.json(result);
});

export default router;
