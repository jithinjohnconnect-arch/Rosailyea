import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, CreditCard, Truck, Loader2, Trash2, Minus, Plus } from "lucide-react";
import Header from "@/components/Header";

const Checkout = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { items, totalPrice, totalItems, updateQuantity, removeItem, clearCart } = useCart();
  const { settings } = useSiteSettings();

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    whatsapp: "",
    location: "",
    pin_code: "",
    landmark: "",
    home_name: "",
    house_number: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate(`/auth?redirect=/checkout`);
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setForm((prev) => ({
            ...prev,
            full_name: data.full_name || "",
            phone: data.phone || "",
            whatsapp: data.whatsapp || "",
            location: data.location || "",
            pin_code: data.pin_code || "",
            landmark: data.landmark || "",
            home_name: data.home_name || "",
            house_number: data.house_number || "",
          }));
        }
      });
  }, [user]);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || items.length === 0) return;
    setSubmitting(true);

    // Open a blank window synchronously to preserve the user gesture (avoids popup blockers)
    const waWindow = window.open("", "_blank");

    // Save profile
    await supabase.from("profiles").update({
      full_name: form.full_name,
      phone: form.phone,
      whatsapp: form.whatsapp,
      location: form.location,
      pin_code: form.pin_code,
      landmark: form.landmark,
      home_name: form.home_name,
      house_number: form.house_number,
    }).eq("user_id", user.id);

    // Create orders for each cart item
    const orderInserts = items.map((item) => ({
      user_id: user.id,
      product_name: item.name,
      product_size: item.size,
      product_price: item.price,
      quantity: item.quantity,
      full_name: form.full_name,
      phone: form.phone,
      whatsapp: form.whatsapp || form.phone,
      location: form.location,
      pin_code: form.pin_code,
      landmark: form.landmark,
      home_name: form.home_name,
      house_number: form.house_number,
      payment_method: paymentMethod,
    }));

    const { error } = await supabase.from("orders").insert(orderInserts);

    if (error) {
      toast({ title: "Order failed", description: error.message, variant: "destructive" });
      if (waWindow) waWindow.close();
    } else {
      toast({ title: "Order placed successfully!", description: "We'll contact you shortly to confirm." });

      // Send order details via WhatsApp to admin
      const adminWhatsApp = settings.whatsapp_number?.replace(/[^0-9]/g, "");
      if (adminWhatsApp) {
        const orderSummary = items
          .map((item) => `• ${item.name} (${item.size}) × ${item.quantity} — ₹${item.price * item.quantity}`)
          .join("\n");
        const message = `🛒 *New Order Received!*\n\n` +
          `*Customer:* ${form.full_name}\n` +
          `*Phone:* ${form.phone}\n` +
          `*WhatsApp:* ${form.whatsapp || form.phone}\n` +
          `*Address:* ${[form.house_number, form.home_name, form.landmark, form.location, form.pin_code].filter(Boolean).join(", ")}\n\n` +
          `*Items:*\n${orderSummary}\n\n` +
          `*Total:* ₹${totalPrice}\n` +
          `*Payment:* ${paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}`;

        const waUrl = `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(message)}`;
        if (waWindow) {
          waWindow.location.href = waUrl;
        } else {
          window.location.href = waUrl;
        }
      } else {
        if (waWindow) waWindow.close();
        toast({
          title: "Admin WhatsApp not configured",
          description: "Set the WhatsApp number in the admin panel Settings.",
          variant: "destructive",
        });
      }

      clearCart();
      navigate("/my-orders");
    }
    setSubmitting(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-lg mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 text-sm">
          <ArrowLeft size={16} /> Back
        </button>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-4">Your cart is empty</p>
            <Button onClick={() => navigate("/products")}>Browse Products</Button>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="card-elevated p-6 mb-6">
              <h2 className="text-xl font-serif font-semibold text-foreground mb-4">Cart ({totalItems} items)</h2>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex items-center gap-4 pb-4 border-b last:border-0 last:pb-0">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-14 h-14 object-contain rounded-md bg-muted" />
                    ) : (
                      <div className="w-14 h-14 rounded-md bg-muted" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.size} · ₹{item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                        className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                        className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted"
                      >
                        <Plus size={12} />
                      </button>
                      <button
                        onClick={() => removeItem(item.id, item.size)}
                        className="ml-1 text-destructive hover:text-destructive/80"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-4 pt-4 border-t">
                <span className="font-semibold">Total</span>
                <span className="font-semibold text-lg">₹{totalPrice}</span>
              </div>
            </div>

            {/* Delivery Address */}
            <form onSubmit={handleSubmit}>
              <div className="card-elevated p-6 mb-6">
                <h3 className="text-lg font-serif font-semibold text-foreground mb-4">Delivery Address</h3>
                <div className="space-y-3">
                  <Input placeholder="Full Name *" value={form.full_name} onChange={(e) => update("full_name", e.target.value)} required />
                  <Input placeholder="Phone Number *" value={form.phone} onChange={(e) => update("phone", e.target.value)} required type="tel" />
                  <Input placeholder="WhatsApp Number" value={form.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} type="tel" />
                  <Input placeholder="Location / City *" value={form.location} onChange={(e) => update("location", e.target.value)} required />
                  <Input placeholder="PIN Code *" value={form.pin_code} onChange={(e) => update("pin_code", e.target.value)} required />
                  <Input placeholder="Landmark" value={form.landmark} onChange={(e) => update("landmark", e.target.value)} />
                  <Input placeholder="Home Name" value={form.home_name} onChange={(e) => update("home_name", e.target.value)} />
                  <Input placeholder="House Number" value={form.house_number} onChange={(e) => update("house_number", e.target.value)} />
                </div>
              </div>

              {/* Payment Method */}
              <div className="card-elevated p-6 mb-6">
                <h3 className="text-lg font-serif font-semibold text-foreground mb-4">Payment Method</h3>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/40 transition-colors">
                    <RadioGroupItem value="online" id="online" />
                    <Label htmlFor="online" className="flex items-center gap-2 cursor-pointer flex-1">
                      <CreditCard size={18} className="text-accent" />
                      <span>Online Payment</span>
                    </Label>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/40 transition-colors">
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod" className="flex items-center gap-2 cursor-pointer flex-1">
                      <Truck size={18} className="text-accent" />
                      <span>Cash on Delivery</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button type="submit" className="w-full bg-accent text-accent-foreground py-6 text-lg font-semibold" disabled={submitting}>
                {submitting ? "Placing Order..." : `Place Order — ₹${totalPrice}`}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Checkout;
