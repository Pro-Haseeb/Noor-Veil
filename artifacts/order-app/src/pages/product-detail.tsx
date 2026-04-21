import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import { api, type CreateOrderInput } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

type FormState = {
  name: string;
  email: string;
  phone: string;
  quantity: number;
  address: string;
};

const empty: FormState = { name: "", email: "", phone: "", quantity: 1, address: "" };

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState<FormState>(empty);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", id],
    queryFn: () => api.getProduct(id),
    enabled: !!id,
  });

  const orderMut = useMutation({
    mutationFn: (input: CreateOrderInput) => api.createOrder(input),
    onSuccess: () => {
      setSuccess(true);
      setForm(empty);
      toast({ title: "Order placed", description: "Thank you — we'll be in touch soon." });
    },
    onError: (e: Error) => {
      toast({ title: "Could not place order", description: e.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-[3/4] bg-muted rounded-lg" />
          <div className="space-y-4">
            <div className="h-4 bg-muted w-24 rounded" />
            <div className="h-8 bg-muted w-2/3 rounded" />
            <div className="h-4 bg-muted w-full rounded" />
            <div className="h-4 bg-muted w-5/6 rounded" />
          </div>
        </div>
      </main>
    );
  }
  if (isError || !product) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-muted-foreground">We couldn't find that piece.</p>
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <Link href="/products">Back to the collection</Link>
        </Button>
      </main>
    );
  }

  const img = `${import.meta.env.BASE_URL}${product.image.replace(/^\//, "")}`.replace(/\/+/g, "/");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.address) {
      toast({ title: "Please fill out the required fields", variant: "destructive" });
      return;
    }
    orderMut.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      productId: product.id,
      quantity: form.quantity,
      address: form.address.trim(),
    });
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <button
        onClick={() => navigate("/products")}
        className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to collection
      </button>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted">
          <img src={img} alt={product.name} className="w-full h-full object-cover" />
        </div>

        <div className="md:pt-6">
          <p className="text-xs tracking-[0.3em] uppercase text-muted-foreground">{product.category}</p>
          <h1 className="font-serif text-3xl sm:text-4xl mt-3">{product.name}</h1>
          <p className="text-2xl mt-4 font-light">${product.price.toFixed(2)}</p>

          <div className="my-8 h-px bg-border" />

          <p className="text-sm leading-7 text-muted-foreground whitespace-pre-line">
            {product.description}
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="rounded-full px-8"
              disabled={!product.inStock}
              onClick={() => {
                setSuccess(false);
                setOpen(true);
              }}
            >
              {product.inStock ? "Order Now" : "Sold out"}
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full px-8">
              <Link href="/products">Continue browsing</Link>
            </Button>
          </div>

          <ul className="mt-10 space-y-2 text-sm text-muted-foreground">
            <li>• Premium fabric with hand-finished detail</li>
            <li>• Carefully packaged for gifting</li>
            <li>• Worldwide shipping available</li>
          </ul>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          {success ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground mx-auto flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl mt-4">Order received</h2>
              <p className="text-sm text-muted-foreground mt-2">
                Thank you, {/* keep neutral */} we'll email you a confirmation shortly.
              </p>
              <Button className="mt-6 rounded-full" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Place your order</DialogTitle>
                <DialogDescription>
                  {product.name} — ${product.price.toFixed(2)}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5 col-span-2">
                    <Label htmlFor="name">Full name *</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="qty">Quantity</Label>
                    <Input
                      id="qty"
                      type="number"
                      min={1}
                      max={20}
                      value={form.quantity}
                      onChange={(e) =>
                        setForm({ ...form, quantity: Math.max(1, Number(e.target.value) || 1) })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Total</Label>
                    <div className="h-10 rounded-md border border-input px-3 flex items-center text-sm">
                      ${(product.price * form.quantity).toFixed(2)}
                    </div>
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <Label htmlFor="address">Shipping address *</Label>
                    <Textarea
                      id="address"
                      rows={3}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    className="rounded-full"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={orderMut.isPending} className="rounded-full">
                    {orderMut.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Confirm order
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
