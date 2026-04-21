import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles, Truck, ShieldCheck } from "lucide-react";
import { api, type Product } from "@/lib/api";
import { Button } from "@/components/ui/button";

const heroBg = `${import.meta.env.BASE_URL}api/images/hero_banner.png`.replace(/\/+/g, "/");

function ProductCard({ p }: { p: Product }) {
  const img = `${import.meta.env.BASE_URL}${p.image.replace(/^\//, "")}`.replace(/\/+/g, "/");
  return (
    <Link
      href={`/product/${p.id}`}
      className="group block"
    >
      <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted">
        <img
          src={img}
          alt={p.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="mt-3 px-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{p.category}</p>
        <h3 className="font-serif text-base mt-1 line-clamp-1">{p.name}</h3>
        <p className="text-sm mt-1">${p.price.toFixed(2)}</p>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const { data } = useQuery({
    queryKey: ["products", { featured: true }],
    queryFn: () => api.listProducts({ featured: true }),
  });

  const featured = (data?.products ?? []).slice(0, 4);

  return (
    <main>
      {/* Hero */}
      <section className="relative -mt-16 h-[80vh] min-h-[520px] w-full overflow-hidden">
        <img
          src={heroBg}
          alt="Noor & Veil collection"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="max-w-xl text-white">
              <p className="text-xs tracking-[0.3em] uppercase opacity-90">
                Spring / Summer Collection
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl mt-4 leading-tight">
                Modesty, woven with elegance.
              </h1>
              <p className="mt-5 text-base sm:text-lg opacity-90 max-w-md">
                Discover hand-finished abayas and burqas designed for the modern woman who
                values timeless grace.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full px-7">
                  <Link href="/products">
                    Shop the collection <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full px-7 bg-white/10 text-white border-white/40 hover:bg-white/20 hover:text-white"
                >
                  <Link href="/products?category=Luxury">Luxury edit</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Sparkles, title: "Hand-finished detail", body: "Embroidery and beadwork applied by trusted artisans." },
            { icon: Truck, title: "Worldwide delivery", body: "Carefully packaged and shipped to your door." },
            { icon: ShieldCheck, title: "Quality promise", body: "Premium fabrics, made to last and treasured." },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center shrink-0">
                <f.icon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-base">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-muted-foreground">Curated</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-2">Featured pieces</h2>
          </div>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
          >
            View all <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8">
          {featured.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="rounded-2xl bg-primary text-primary-foreground p-10 sm:p-14 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl">A wardrobe of quiet confidence.</h2>
          <p className="mt-3 max-w-xl mx-auto opacity-90">
            Browse our full edit of abayas, kaftans, and modest dresses crafted for every occasion.
          </p>
          <div className="mt-6">
            <Button asChild size="lg" variant="secondary" className="rounded-full px-7">
              <Link href="/products">Shop now</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
