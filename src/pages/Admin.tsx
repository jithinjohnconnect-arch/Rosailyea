import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Users, ShoppingBag, Package, Link2, Bell, Star, Trash2, Clock, CheckCircle2, Truck, XCircle, PackageCheck, Inbox } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import AdminProducts from "@/components/AdminProducts";
import AdminSocialLinks from "@/components/AdminSocialLinks";
import AdminNotifications from "@/components/AdminNotifications";
import AdminUsers from "@/components/AdminUsers";
import AdminReviews from "@/components/AdminReviews";

interface Order {
  id: string;
  full_name: string;
  phone: string;
  whatsapp: string | null;
  location: string;
  pin_code: string;
  landmark: string | null;
  home_name: string | null;
  house_number: string | null;
  product_name: string;
  product_size: string;
  product_price: number;
  quantity: number;
  payment_method: string;
  status: string;
  assigned_at: string | null;
  created_at: string;
  user_id: string;
}

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  location: string | null;
  city: string | null;
  country: string | null;
  pin_code: string | null;
  created_at: string;
}

const Admin = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [orderFilter, setOrderFilter] = useState<string>("all");

  const ORDER_STATUSES = [
    "pending",
    "approved",
    "cancelled",
    "packed",
    "out_for_delivery",
    "delivered",
  ];

  const statusLabel = (s: string) =>
    s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth?redirect=/admin");
      return;
    }
    if (user) {
      checkAdmin();
    }
  }, [user, authLoading]);

  const checkAdmin = async () => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user!.id)
      .eq("role", "admin")
      .maybeSingle();

    if (data) {
      setIsAdmin(true);
      fetchData();
    }
    setChecking(false);
  };

  const fetchData = async () => {
    setLoadingOrders(true);
    const [ordersRes, usersRes] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    ]);
    if (ordersRes.data) setOrders(ordersRes.data);
    if (usersRes.data) setUsers(usersRes.data);
    setLoadingOrders(false);
  };

  const updateOrderStatus = async (order: Order, newStatus: string) => {
    const updates: any = { status: newStatus };
    if (newStatus === "approved" && !order.assigned_at) {
      updates.assigned_at = new Date().toISOString();
    }

    const { error } = await supabase.from("orders").update(updates).eq("id", order.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, ...updates } : o))
    );

    const label = statusLabel(newStatus);
    const title = `Order ${label}`;
    const message = `Your order for ${order.product_name} (${order.product_size}) is now ${label}.`;

    // In-app notification (triggers bell)
    await supabase.from("notifications").insert({
      user_id: order.user_id,
      title,
      message,
      type: "order",
    });

    // WhatsApp notification to customer
    const rawPhone = (order.whatsapp || order.phone || "").replace(/\D/g, "");
    if (rawPhone) {
      const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
      const text = encodeURIComponent(
        `Hi ${order.full_name},\n\n${message}\n\nThank you for shopping with ROSAILYEA!`
      );
      window.open(`https://wa.me/${phone}?text=${text}`, "_blank");
    } else {
      toast({ title: "No phone number on order", variant: "destructive" });
    }

    toast({ title: `Status updated to ${label}` });
  };

  const deleteOrder = async (order: Order) => {
    const { error } = await supabase.from("orders").delete().eq("id", order.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    toast({ title: "Order deleted" });
  };

  const filteredOrders = orderFilter === "all"
    ? orders
    : orders.filter((o) => o.status === orderFilter);

  const statCards: { key: string; label: string; icon: any; color: string }[] = [
    { key: "all", label: "All Orders", icon: Inbox, color: "from-slate-500 to-slate-700" },
    { key: "pending", label: "New / Pending", icon: Clock, color: "from-amber-500 to-orange-600" },
    { key: "approved", label: "Approved", icon: CheckCircle2, color: "from-emerald-500 to-emerald-700" },
    { key: "packed", label: "Packed", icon: PackageCheck, color: "from-blue-500 to-blue-700" },
    { key: "out_for_delivery", label: "Out for Delivery", icon: Truck, color: "from-indigo-500 to-indigo-700" },
    { key: "delivered", label: "Delivered", icon: CheckCircle2, color: "from-green-600 to-emerald-800" },
    { key: "cancelled", label: "Cancelled", icon: XCircle, color: "from-rose-500 to-red-700" },
  ];
  const countFor = (k: string) =>
    k === "all" ? orders.length : orders.filter((o) => o.status === k).length;

  if (authLoading || checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-destructive font-semibold">Access denied. Admin only.</p>
        <Button variant="outline" onClick={() => navigate("/")}>Go Home</Button>
      </div>
    );
  }

  const statusColor = (s: string): "default" | "secondary" | "outline" | "destructive" => {
    if (s === "delivered" || s === "approved") return "default";
    if (s === "cancelled") return "destructive";
    if (s === "pending") return "secondary";
    return "outline";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-serif font-semibold text-foreground">Admin Dashboard</h1>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate("/")} className="gap-2">
            <Users size={16} /> Go to User Dashboard
          </Button>
        </div>
      </header>

      <main className="container px-4 py-6">
        <Tabs defaultValue="orders" orientation="vertical" className="flex flex-col md:flex-row gap-6">
          <TabsList className="md:flex-col md:h-auto md:w-72 md:items-stretch md:justify-start md:gap-2 md:p-4 md:sticky md:top-20 md:rounded-2xl md:border-2 md:border-emerald-600/40 md:bg-gradient-to-b md:from-emerald-50 md:to-emerald-100/60 md:shadow-lg md:shadow-emerald-600/10 flex-wrap">
            <TabsTrigger value="orders" className="gap-3 md:justify-start md:w-full md:text-base md:py-3 md:px-4 md:font-semibold md:text-emerald-900 md:hover:bg-emerald-200/60 data-[state=active]:md:bg-emerald-600 data-[state=active]:md:text-white data-[state=active]:md:shadow-md">
              <ShoppingBag size={18} /> Orders ({orders.length})
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-3 md:justify-start md:w-full md:text-base md:py-3 md:px-4 md:font-semibold md:text-emerald-900 md:hover:bg-emerald-200/60 data-[state=active]:md:bg-emerald-600 data-[state=active]:md:text-white data-[state=active]:md:shadow-md">
              <Package size={18} /> Products
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-3 md:justify-start md:w-full md:text-base md:py-3 md:px-4 md:font-semibold md:text-emerald-900 md:hover:bg-emerald-200/60 data-[state=active]:md:bg-emerald-600 data-[state=active]:md:text-white data-[state=active]:md:shadow-md">
              <Users size={18} /> Users ({users.length})
            </TabsTrigger>
            <TabsTrigger value="reviews" className="gap-3 md:justify-start md:w-full md:text-base md:py-3 md:px-4 md:font-semibold md:text-emerald-900 md:hover:bg-emerald-200/60 data-[state=active]:md:bg-emerald-600 data-[state=active]:md:text-white data-[state=active]:md:shadow-md">
              <Star size={18} /> Reviews
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-3 md:justify-start md:w-full md:text-base md:py-3 md:px-4 md:font-semibold md:text-emerald-900 md:hover:bg-emerald-200/60 data-[state=active]:md:bg-emerald-600 data-[state=active]:md:text-white data-[state=active]:md:shadow-md">
              <Bell size={18} /> Notifications
            </TabsTrigger>
            <TabsTrigger value="links" className="gap-3 md:justify-start md:w-full md:text-base md:py-3 md:px-4 md:font-semibold md:text-emerald-900 md:hover:bg-emerald-200/60 data-[state=active]:md:bg-emerald-600 data-[state=active]:md:text-white data-[state=active]:md:shadow-md">
              <Link2 size={18} /> Settings
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 min-w-0">
          <TabsContent value="orders">
            {loadingOrders ? (
              <div className="flex justify-center py-12"><Loader2 className="animate-spin" /></div>
            ) : orders.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No orders yet.</p>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
                  {statCards.map((s) => {
                    const Icon = s.icon;
                    const active = orderFilter === s.key;
                    return (
                      <button
                        key={s.key}
                        onClick={() => setOrderFilter(s.key)}
                        className={`text-left rounded-xl p-3 border transition-all bg-gradient-to-br ${s.color} text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 ${active ? "ring-2 ring-offset-2 ring-emerald-600 scale-[1.02]" : "opacity-90"}`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon size={18} />
                          <span className="text-2xl font-bold">{countFor(s.key)}</span>
                        </div>
                        <div className="mt-2 text-xs font-medium uppercase tracking-wide">{s.label}</div>
                      </button>
                    );
                  })}
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="text-muted-foreground text-center py-12">No orders in this category.</p>
                ) : (
                <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="whitespace-nowrap text-xs">
                          {new Date(order.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-medium">{order.full_name}</TableCell>
                        <TableCell className="text-xs">{order.phone}</TableCell>
                        <TableCell className="text-xs">{order.product_name} ({order.product_size})</TableCell>
                        <TableCell>₹{order.product_price} × {order.quantity}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {order.payment_method === "cod" ? "COD" : "Online"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs min-w-[260px] max-w-[360px] whitespace-normal break-words leading-snug">
                          {[order.house_number, order.home_name, order.landmark, order.location, order.pin_code]
                            .filter(Boolean)
                            .join(", ")}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusColor(order.status)}>{statusLabel(order.status)}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Select
                              value={order.status}
                              onValueChange={(v) => updateOrderStatus(order, v)}
                            >
                              <SelectTrigger className="h-8 w-[150px] text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ORDER_STATUSES.map((s) => (
                                  <SelectItem key={s} value={s} className="text-xs">
                                    {statusLabel(s)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                                  <Trash2 size={16} />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete this order?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently remove the order for {order.full_name} ({order.product_name}). This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => deleteOrder(order)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="products">
            <AdminProducts />
          </TabsContent>

          <TabsContent value="users">
            <AdminUsers users={users} onRefresh={fetchData} />
          </TabsContent>

          <TabsContent value="reviews">
            <AdminReviews />
          </TabsContent>

          <TabsContent value="notifications">
            <AdminNotifications />
          </TabsContent>

          <TabsContent value="links">
            <AdminSocialLinks />
          </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
