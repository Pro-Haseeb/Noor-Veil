import { connectMongo } from "../lib/db";
import { ProductModel } from "../models/Product";

const products = [
  {
    name: "Classic Black Embroidered Abaya",
    description:
      "A timeless black abaya crafted from premium flowing crepe, finished with subtle gold embroidery along the sleeves and hem. The hallmark of a refined modest wardrobe.",
    price: 149.0,
    category: "Classic" as const,
    image: "/api/images/product_classic_black.png",
    featured: true,
  },
  {
    name: "Navy Open-Front Abaya with Beadwork",
    description:
      "Deep navy chiffon open abaya with delicate hand-applied silver beadwork. Layer over your favourite outfit for an elegant evening silhouette.",
    price: 189.0,
    category: "Open" as const,
    image: "/api/images/product_navy_open.png",
    featured: true,
  },
  {
    name: "Rose Floral Kaftan Abaya",
    description:
      "Soft pastel rose kaftan-style abaya featuring intricate floral embroidery across the chest and sleeves. Light, airy, and unmistakably feminine.",
    price: 169.0,
    category: "Kaftan" as const,
    image: "/api/images/product_rose_kaftan.png",
    featured: true,
  },
  {
    name: "Olive Belted Linen Abaya",
    description:
      "A modern, minimalist olive-green linen abaya with a tied waist belt. Effortlessly chic for everyday wear.",
    price: 129.0,
    category: "Casual" as const,
    image: "/api/images/product_olive_belted.png",
  },
  {
    name: "Burgundy Lace-Trim Satin Abaya",
    description:
      "Rich burgundy satin abaya finished with delicate gold lace at the cuffs and hem. A luxurious choice for special occasions.",
    price: 219.0,
    category: "Luxury" as const,
    image: "/api/images/product_burgundy_lace.png",
    featured: true,
  },
  {
    name: "Ivory Pearl-Button Crepe Abaya",
    description:
      "An ivory crepe abaya detailed with a row of pearl buttons down the front. Soft, refined, and quietly luxurious.",
    price: 179.0,
    category: "Classic" as const,
    image: "/api/images/product_ivory_pearl.png",
  },
  {
    name: "Charcoal Hooded Wool Burqa",
    description:
      "Modern hooded burqa in a fine charcoal wool blend with tonal silver embroidery. Warm, structured, and contemporary.",
    price: 199.0,
    category: "Hooded" as const,
    image: "/api/images/product_charcoal_hooded.png",
  },
  {
    name: "Lavender Embroidered Modest Dress",
    description:
      "A soft dusty-lavender chiffon modest dress with tone-on-tone embroidery at the neckline. Long sleeves and a flowing silhouette.",
    price: 139.0,
    category: "Modest Dress" as const,
    image: "/api/images/product_lavender_dress.png",
  },
];

async function main() {
  await connectMongo();
  const existing = await ProductModel.countDocuments();
  if (existing > 0) {
    // eslint-disable-next-line no-console
    console.log(`Skipping seed — ${existing} products already exist.`);
    process.exit(0);
  }
  await ProductModel.insertMany(products);
  // eslint-disable-next-line no-console
  console.log(`Seeded ${products.length} products.`);
  process.exit(0);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
