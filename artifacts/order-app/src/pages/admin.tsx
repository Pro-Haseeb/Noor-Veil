import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  api,
  clearToken,
  getToken,
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
  type Product,
  type ProductInput,
} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Pencil, Plus, Trash2, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function StatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, string> = {
    Pending: "bg-amber-100 text-amber-800 border-amber-200",
    Confirmed: "bg-blue-100 text-blue-800 border-blue-200",
    Delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };
  return (
    <Badge variant="outline" className={`${map[status]} font-medium`}>
      {status}
    </Badge>
  );
}

function imgUrl(p: string): string {
  return `${import.meta.env.BASE_URL}${p.replace(/^\//, "")}`.replace(/\/+/g, "/");
}

export default function AdminPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!getToken()) navigate("/login");
  }, [navigate]);

  const onLogout = () => {
    clearToken();
    navigate("/login");
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs tracking-[0.3em] uppercase text-muted-foreground">Dashboard</p>
          <h1 className="font-serif text-3xl mt-2">Admin</h1>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout} className="rounded-full">
          <LogOut className="w-4 h-4 mr-2" /> Sign out
        </Button>
      </div>

      <Tabs defaultValue="orders" className="space-y-6">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
        </TabsList>
        <TabsContent value="orders">
          <OrdersTab toast={toast} navigate={navigate} />
        </TabsContent>
        <TabsContent value="products">
          <ProductsTab toast={toast} />
        </TabsContent>
      </Tabs>
    </main>
  );
}

/* ---------------- Orders Tab ---------------- */

function OrdersTab({
  toast,
  navigate,
}: {
  toast: ReturnType<typeof useToast>["toast"];
  navigate: (path: string) => void;
}) {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const ordersQ = useQuery({
    queryKey: ["orders", statusFilter, debounced],
    queryFn: () =>
      api.listOrders({
        status: statusFilter === "all" ? undefined : statusFilter,
        q: debounced || undefined,
      }),
  });
  const statsQ = useQuery({ queryKey: ["stats"], queryFn: () => api.stats() });

  useEffect(() => {
    if (ordersQ.error && /401|token/i.test((ordersQ.error as Error).message)) {
      clearToken();
      navigate("/login");
    }
  }, [ordersQ.error, navigate]);

  const updateMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api.updateStatus(id, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["orders"] });
      void qc.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "Status updated" });
    },
    onError: (e: Error) =>
      toast({ title: "Update failed", description: e.message, variant: "destructive" }),
  });

  const orders = ordersQ.data?.orders ?? [];
  const stats = statsQ.data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total" value={stats?.total ?? 0} />
        <StatCard label="Pending" value={stats?.Pending ?? 0} />
        <StatCard label="Confirmed" value={stats?.Confirmed ?? 0} />
        <StatCard label="Delivered" value={stats?.Delivered ?? 0} />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="font-serif">Orders</CardTitle>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <Input
              placeholder="Search name, email, product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:w-64"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {ORDER_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Placed</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordersQ.isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                      No orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((o) => (
                    <TableRow key={o.id} className="cursor-pointer" onClick={() => setSelected(o)}>
                      <TableCell>
                        <div className="font-medium">{o.name}</div>
                        <div className="text-xs text-muted-foreground">{o.email}</div>
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <div className="line-clamp-1">{o.productName}</div>
                      </TableCell>
                      <TableCell>{o.quantity}</TableCell>
                      <TableCell>${o.total.toFixed(2)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(o.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={o.status} />
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={o.status}
                          onValueChange={(v) =>
                            updateMut.mutate({ id: o.id, status: v as OrderStatus })
                          }
                        >
                          <SelectTrigger className="w-36 ml-auto">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ORDER_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">Order details</DialogTitle>
            <DialogDescription>
              {selected ? `Placed ${new Date(selected.createdAt).toLocaleString()}` : ""}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex gap-3">
                <img
                  src={imgUrl(selected.productImage)}
                  alt={selected.productName}
                  className="w-20 h-24 object-cover rounded-md bg-muted"
                />
                <div className="flex-1">
                  <div className="font-medium">{selected.productName}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {selected.quantity} × ${selected.price.toFixed(2)}
                  </div>
                  <div className="text-sm mt-1">Total: ${selected.total.toFixed(2)}</div>
                </div>
              </div>
              <DetailRow label="Order ID" value={selected.id} />
              <DetailRow label="Customer" value={selected.name} />
              <DetailRow label="Email" value={selected.email} />
              {selected.phone && <DetailRow label="Phone" value={selected.phone} />}
              <DetailRow label="Address" value={selected.address} />
              <div className="flex items-center justify-between border-t pt-3">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={selected.status} />
              </div>
              <div className="border-t pt-3">
                <div className="text-muted-foreground mb-2">Update status</div>
                <div className="flex gap-2 flex-wrap">
                  {ORDER_STATUSES.map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={selected.status === s ? "default" : "outline"}
                      onClick={() => updateMut.mutate({ id: selected.id, status: s })}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------------- Products Tab ---------------- */

const emptyForm: ProductInput = {
  name: "",
  description: "",
  price: 0,
  category: "Classic",
  image: "",
  inStock: true,
  featured: false,
};

function ProductsTab({ toast }: { toast: ReturnType<typeof useToast>["toast"] }) {
  const qc = useQueryClient();
  const productsQ = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => api.listProducts(),
  });
  const catsQ = useQuery({ queryKey: ["categories"], queryFn: () => api.categories() });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductInput>(emptyForm);

  const categories = useMemo(() => catsQ.data?.categories ?? ["Classic"], [catsQ.data]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, category: categories[0] ?? "Classic" });
    setOpen(true);
  };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category,
      image: p.image,
      inStock: p.inStock,
      featured: p.featured,
    });
    setOpen(true);
  };

  const saveMut = useMutation({
    mutationFn: () =>
      editing ? api.updateProduct(editing.id, form) : api.createProduct(form),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-products"] });
      void qc.invalidateQueries({ queryKey: ["products"] });
      toast({ title: editing ? "Product updated" : "Product created" });
      setOpen(false);
    },
    onError: (e: Error) =>
      toast({ title: "Save failed", description: e.message, variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.deleteProduct(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-products"] });
      void qc.invalidateQueries({ queryKey: ["products"] });
      toast({ title: "Product deleted" });
    },
    onError: (e: Error) =>
      toast({ title: "Delete failed", description: e.message, variant: "destructive" }),
  });

  const products = productsQ.data?.products ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-serif">Products ({products.length})</CardTitle>
          <Button onClick={openCreate} className="rounded-full">
            <Plus className="w-4 h-4 mr-2" /> New product
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead></TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productsQ.isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">
                      No products yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <img
                          src={imgUrl(p.image)}
                          alt={p.name}
                          className="w-12 h-14 object-cover rounded bg-muted"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-medium line-clamp-1">{p.name}</div>
                        {p.featured && (
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            Featured
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{p.category}</TableCell>
                      <TableCell>${p.price.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={p.inStock ? "default" : "secondary"}>
                          {p.inStock ? "In stock" : "Sold out"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(p)}
                          aria-label="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (confirm(`Delete "${p.name}"?`)) deleteMut.mutate(p.id);
                          }}
                          aria-label="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editing ? "Edit product" : "New product"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveMut.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="p-name">Name</Label>
              <Input
                id="p-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-desc">Description</Label>
              <Textarea
                id="p-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="p-price">Price ($)</Label>
                <Input
                  id="p-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-img">Image URL or path</Label>
              <Input
                id="p-img"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/api/images/product_classic_black.png"
                required
              />
              {form.image && (
                <img
                  src={imgUrl(form.image)}
                  alt="preview"
                  className="mt-2 w-24 h-28 object-cover rounded bg-muted"
                  onError={(e) => ((e.currentTarget.style.display = "none"))}
                />
              )}
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!form.inStock}
                  onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                />
                In stock
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured
              </label>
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
              <Button type="submit" disabled={saveMut.isPending} className="rounded-full">
                {editing ? "Save changes" : "Create product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------------- helpers ---------------- */

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-3xl font-semibold mt-1 font-serif">{value}</div>
      </CardContent>
    </Card>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="text-right break-words">{value}</span>
    </div>
  );
}
