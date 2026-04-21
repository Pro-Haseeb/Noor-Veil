import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { api, type Product } from "@/lib/api";
import { Input } from "@/components/ui/input";

function getInitialCategory(): string {
  if (typeof window === "undefined") return "All";
  const sp = new URLSearchParams(window.location.search);
  return sp.get("category") || "All";
}

function ProductCard({ p }: { p: Product }) {
  const img = `${import.meta.env.BASE_URL}${p.image.replace(/^\//, "")}`.replace(/\/+/g, "/");
  return (
    <Link href={`/product/${p.id}`} className="group block">
      <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted relative">
        <img
          src={img}
          alt={p.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        {!p.inStock && (
          <span className="absolute top-3 left-3 bg-black/70 text-white text-[10px] tracking-widest uppercase px-2 py-1 rounded">
            Sold out
          </span>
        )}
      </div>
      <div className="mt-3 px-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{p.category}</p>
        <h3 className="font-serif text-base mt-1 line-clamp-1">{p.name}</h3>
        <p className="text-sm mt-1">${p.price.toFixed(2)}</p>
      </div>
    </Link>
  );
}

export default function ProductsPage() {
  const [, navigate] = useLocation();
  const [category, setCategory] = useState<string>(getInitialCategory());
  const [q, setQ] = useState("");

  const { data: catData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.categories(),
  });
  const { data, isLoading } = useQuery({
    queryKey: ["products", { category, q }],
    queryFn: () =>
      api.listProducts({
        category: category === "All" ? undefined : category,
        q: q || undefined,
      }),
  });

  const categories = useMemo(
    () => ["All", ...(catData?.categories ?? [])],
    [catData],
  );

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (category === "All") sp.delete("category");
    else sp.set("category", category);
    const next = sp.toString();
    const target = `/products${next ? `?${next}` : ""}`;
    if (`${window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ""), "")}${window.location.search}` !== target) {
      navigate(target, { replace: true });
    }
  }, [category, navigate]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      <header className="text-center mb-10">
        <p className="text-xs tracking-[0.3em] uppercase text-muted-foreground">Shop</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-3">The Collection</h1>
        <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
          Abayas, burqas, and modest dresses — thoughtfully designed and crafted from premium fabrics.
        </p>
      </header>

      <div className="flex flex-col gap-4 mb-8">
        <div className="relative max-w-md mx-auto w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the collection..."
            className="pl-9 rounded-full"
          />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`text-xs tracking-wider uppercase px-4 py-2 rounded-full border transition-colors ${
                category === c
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8 pb-16">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-muted rounded-lg" />
              <div className="h-3 bg-muted rounded mt-3 w-1/3" />
              <div className="h-4 bg-muted rounded mt-2 w-2/3" />
            </div>
          ))}
        </div>
      ) : (data?.products?.length ?? 0) === 0 ? (
        <p className="text-center text-muted-foreground py-20">No pieces match your search.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8 pb-16">
          {data!.products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </main>
  );
}
