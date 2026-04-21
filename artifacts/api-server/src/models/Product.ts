import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const PRODUCT_CATEGORIES = [
  "Classic",
  "Open",
  "Kaftan",
  "Casual",
  "Luxury",
  "Hooded",
  "Modest Dress",
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: true,
    },
    image: { type: String, required: true, trim: true },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof productSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const ProductModel: Model<ProductDoc> =
  (mongoose.models.Product as Model<ProductDoc>) ||
  mongoose.model<ProductDoc>("Product", productSchema);

export function serializeProduct(p: ProductDoc) {
  return {
    id: String(p._id),
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
    image: p.image,
    inStock: p.inStock,
    featured: p.featured,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}
