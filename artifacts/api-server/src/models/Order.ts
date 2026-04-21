import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const ORDER_STATUSES = ["Pending", "Confirmed", "Delivered"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const orderSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: "" },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true, trim: true },
    productImage: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    address: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Pending",
      required: true,
    },
  },
  { timestamps: true },
);

export type OrderDoc = InferSchemaType<typeof orderSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const OrderModel: Model<OrderDoc> =
  (mongoose.models.Order as Model<OrderDoc>) ||
  mongoose.model<OrderDoc>("Order", orderSchema);

export function serializeOrder(o: OrderDoc) {
  return {
    id: String(o._id),
    name: o.name,
    email: o.email,
    phone: o.phone,
    productId: String(o.productId),
    productName: o.productName,
    productImage: o.productImage,
    price: o.price,
    quantity: o.quantity,
    total: o.price * o.quantity,
    address: o.address,
    status: o.status,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}
