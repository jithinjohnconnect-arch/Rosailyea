import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingCart, Plus, Minus, Check, ShoppingBag, Loader2, Share2 } from "lucide-react";
import { useProducts, Product } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/hooks/useAuth";
import LoginDialog from "@/components/LoginDialog";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomMenu from "@/components/BottomMenu";
import { toast } from "@/hooks/use-toast";

const ProductCard = ({
  product,
  isFeatured,
  onBuy,
}: {
  product: Product;
  isFeatured?: boolean;
  onBuy: (product: Product, sizeIndex: number) => void;
}) => {
  const [selectedSize, setSelectedSize] = useState(0);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  const handleAdd = () => {
    const size = product.sizes[selectedSize];
    addItem({
      id: product.id,
      name: product.name,
      size: size.label,
      price: size.price,
      image: product.image_url || undefined,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuy = () => {
    handleAdd();
    onBuy(product, selectedSize);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/products?p=${product.id}`;
    const shareData = {
      title: product.name,
      text: `Check out ${product.name} on ROSAILYEA`,
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast({ title: "Shared successfully", description: "Thanks for sharing!" });
      } else {
        await navigator.clipboard.writeText(url);
        toast({ title: "Link copied", description: "Product link copied to clipboard." });
      }
    } catch (e) {
      // user cancelled — no toast
    }
  };

  if (isFeatured) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="card-elevated overflow-hidden md:col-span-2 lg:col-span-3"
      >
        <div className="grid md:grid-cols-2 gap-0">
          <div className="relative flex items-center justify-center aspect-[4/3] sm:aspect-square overflow-hidden bg-background/60 p-3 sm:p-5 md:p-0">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="h-full w-full object-contain" />
            ) : (
              <div className="text-6xl font-serif text-primary/20">{product.name[0]}</div>
            )}
            <button
              onClick={handleShare}
              aria-label="Share product"
              className="absolute top-3 right-3 bg-background/90 backdrop-blur border border-border hover:border-primary/40 text-foreground rounded-full p-2 shadow-sm transition-all active:scale-95"
            >
              <Share2 size={18} />
            </button>
          </div>
          <div className="p-5 md:p-10 flex flex-col justify-center min-w-0 overflow-hidden">
            <span className="text-accent font-medium tracking-widest text-xs uppercase mb-2">
              {product.category} · Featured
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-semibold text-foreground mb-3">
              {product.name}
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6 text-sm">
              {product.description}
            </p>

            <p className="text-xs font-medium text-muted-foreground mb-2">Select Size</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {product.sizes.map((size, i) => (
                <button
                  key={size.id}
                  onClick={() => setSelectedSize(i)}
                  className={`rounded-lg py-2 px-4 text-sm font-medium transition-all duration-200 border ${
                    selectedSize === i
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-border hover:border-primary/40"
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full min-w-0">
              <motion.p
                key={selectedSize}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-3xl font-semibold text-foreground tabular-nums"
              >
                ₹{product.sizes[selectedSize]?.price}
              </motion.p>
              <div className="grid grid-cols-2 gap-2 w-full sm:w-auto min-w-0">
                <button
                  onClick={handleAdd}
                  className={`min-w-0 flex items-center justify-center gap-1 px-1.5 sm:px-4 py-3 rounded-lg font-semibold text-[11px] sm:text-sm whitespace-nowrap transition-all duration-200 border border-border ${
                    added ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground hover:border-primary/40"
                  }`}
                >
                  {added ? <Check className="shrink-0" size={15} /> : <ShoppingCart className="shrink-0" size={15} />}
                  {added ? "Added!" : "Add to Cart"}
                </button>
                <button
                  onClick={handleBuy}
                  className="min-w-0 flex items-center justify-center gap-1 px-1.5 sm:px-4 py-3 rounded-lg font-semibold text-[11px] sm:text-sm whitespace-nowrap bg-accent text-accent-foreground hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  <ShoppingBag className="shrink-0" size={15} /> Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="card-elevated overflow-hidden"
    >
      <div className="p-6">
        <div className="relative rounded-lg flex items-center justify-center aspect-square mb-5 overflow-hidden bg-background/60 p-2 sm:p-0">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="h-full w-full object-contain sm:object-cover" />
          ) : (
            <div className="text-4xl font-serif text-primary/30">{product.category[0]}</div>
          )}
          <button
            onClick={handleShare}
            aria-label="Share product"
            className="absolute top-2 right-2 bg-background/90 backdrop-blur border border-border hover:border-primary/40 text-foreground rounded-full p-1.5 shadow-sm transition-all active:scale-95"
          >
            <Share2 size={14} />
          </button>
        </div>
        <span className="text-accent font-medium tracking-widest text-[10px] uppercase">
          {product.category}
        </span>
        <h3 className="text-lg font-serif font-semibold text-foreground mt-1 mb-2">
          {product.name}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-2">
          {product.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {product.sizes.map((size, i) => (
            <button
              key={size.id}
              onClick={() => setSelectedSize(i)}
              className={`rounded-md py-1.5 px-3 text-xs font-medium transition-all border ${
                selectedSize === i
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:border-primary/40"
              }`}
            >
              {size.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-3">
          <motion.span
            key={selectedSize}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-xl font-semibold text-foreground tabular-nums"
          >
            ₹{product.sizes[selectedSize]?.price}
          </motion.span>
        </div>

        <div className="grid grid-cols-1 min-[430px]:grid-cols-2 sm:flex sm:flex-row gap-2">
          <button
            onClick={handleAdd}
            className={`w-full sm:flex-1 min-w-0 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] min-[430px]:text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 border ${
              added ? "bg-primary text-primary-foreground border-primary" : "border-border bg-background text-foreground hover:border-primary/40"
            }`}
          >
            {added ? <Check className="shrink-0" size={14} /> : <Plus className="shrink-0" size={14} />}
            {added ? "Added!" : "Add to Cart"}
          </button>
          <button
            onClick={handleBuy}
            className="w-full sm:flex-1 min-w-0 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] min-[430px]:text-xs sm:text-sm font-semibold whitespace-nowrap bg-accent text-accent-foreground hover:opacity-90 active:scale-[0.98] transition-all"
          >
            <ShoppingBag className="shrink-0" size={14} /> Buy Now
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const Products = () => {
  const navigate = useNavigate();
  const { products, loading } = useProducts();
  const { totalItems, totalPrice } = useCart();
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const featured = products.find((p) => p.featured);
  const related = products.filter((p) => !p.featured);

  const handleBuy = (product: Product, sizeIndex: number) => {
    if (!user) {
      setPendingAction(() => () => navigate("/checkout"));
      setLoginOpen(true);
      return;
    }
    navigate("/checkout");
  };

  const handleLoginSuccess = () => {
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} onSuccess={handleLoginSuccess} />

      <main className="container px-6 py-10 pb-28 lg:pb-16">
        {featured && (
          <section className="mb-14">
            <p className="text-accent font-medium tracking-widest text-sm uppercase text-center mb-2">
              Our Signature Product
            </p>
            <h1 className="text-3xl md:text-4xl font-serif font-semibold text-foreground text-center mb-8">
              {featured.name}
            </h1>
            <ProductCard product={featured} isFeatured onBuy={handleBuy} />
          </section>
        )}

        {related.length > 0 && (
          <section>
            <h2 className="text-2xl font-serif font-semibold text-foreground mb-1">
              Related Products
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              Complete your Ayurvedic healing collection
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {related.map((product) => (
                <ProductCard key={product.id} product={product} onBuy={handleBuy} />
              ))}
            </div>
          </section>
        )}

        {products.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No products available yet. Check back soon!</p>
          </div>
        )}
      </main>

      {totalItems > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-16 lg:bottom-0 left-0 right-0 z-40 bg-primary text-primary-foreground p-4"
        >
          <div className="container flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCart size={20} />
              <span className="font-semibold">
                {totalItems} item{totalItems > 1 ? "s" : ""} · ₹{totalPrice}
              </span>
            </div>
            <button
              onClick={() => {
                if (!user) {
                  setPendingAction(() => () => navigate("/checkout"));
                  setLoginOpen(true);
                } else {
                  navigate("/checkout");
                }
              }}
              className="bg-accent text-accent-foreground px-6 py-2.5 rounded-lg font-semibold text-sm hover:opacity-90 transition-all active:scale-[0.98]"
            >
              Proceed to Checkout
            </button>
          </div>
        </motion.div>
      )}

      <Footer />
      <BottomMenu />
    </div>
  );
};

export default Products;
