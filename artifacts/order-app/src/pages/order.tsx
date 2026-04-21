import { useState } from "react";
import { Link } from "wouter";
import { api, type CreateOrderInput } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const initial: CreateOrderInput = {
  name: "",
  email: "",
  product: "",
  quantity: 1,
  address: "",
};

export default function OrderPage() {
  const [form, setForm] = useState<CreateOrderInput>(initial);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const update = <K extends keyof CreateOrderInput>(k: K, v: CreateOrderInput[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await api.createOrder({ ...form, quantity: Number(form.quantity) });
      toast({
        title: "Order placed",
        description: `Thanks ${order.name}! Your order #${order.id.slice(-6)} is being processed.`,
      });
      setForm(initial);
    } catch (err) {
      toast({
        title: "Could not place order",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">Orders</h1>
            <p className="text-xs text-muted-foreground">Place a new order</p>
          </div>
          <Link
            href="/admin"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Admin
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Card>
          <CardHeader>
            <CardTitle>Place an order</CardTitle>
            <CardDescription>
              Fill in your details and we will email you a confirmation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    required
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="jane@example.com"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="product">Product</Label>
                  <Input
                    id="product"
                    required
                    value={form.product}
                    onChange={(e) => update("product", e.target.value)}
                    placeholder="Premium Coffee Beans"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min={1}
                    required
                    value={form.quantity}
                    onChange={(e) => update("quantity", Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Shipping address</Label>
                <Textarea
                  id="address"
                  required
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="123 Main St, City, Country"
                  rows={3}
                />
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Placing order..." : "Place order"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
