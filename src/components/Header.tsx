import { ShoppingCart, Menu, X, Package, LogOut, UserCircle, Shield, Phone } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import NotificationsDropdown from "@/components/NotificationsDropdown";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { totalItems } = useCart();
  const { settings } = useSiteSettings();
  const phone = settings.support_phone?.replace(/\s+/g, "");

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md">
      <div className="container flex items-center justify-between px-6 py-4">
        <div>
          <h1 className="brand-name text-xl md:text-2xl font-semibold text-foreground">
            ROSAILYEA
          </h1>
          <p className="text-xs text-muted-foreground tracking-wide">Burn Relief Oil</p>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <button onClick={() => navigate("/")} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Home
          </button>
          <button onClick={() => navigate("/products")} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Products
          </button>
          <button onClick={() => navigate("/care-instructions")} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Care Instructions
          </button>
          {user && (
            <>
              <button onClick={() => navigate("/my-orders")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Package size={16} /> My Orders
              </button>
              <button onClick={() => navigate("/checkout")} className="relative flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ShoppingCart size={16} />
                Cart
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-3 bg-accent text-accent-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
              <NotificationsDropdown />
            </>
          )}
          <button onClick={() => navigate("/products")} className="btn-primary text-sm !px-6 !py-2.5">
            Book Now
          </button>

          {phone && (
            <a
              href={`tel:${phone}`}
              aria-label="Call us"
              className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              <Phone size={16} /> Call
            </a>
          )}

          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                <UserCircle size={24} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {user ? (
                <>
                  {isAdmin && (
                    <>
                      <DropdownMenuItem onClick={() => navigate("/admin")} className="cursor-pointer gap-2">
                        <Shield size={16} /> Admin Panel
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer gap-2 text-destructive">
                    <LogOut size={16} /> Logout
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onClick={() => navigate("/auth")} className="cursor-pointer gap-2">
                  <UserCircle size={16} /> Login
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Mobile menu toggle */}
        <div className="md:hidden flex items-center gap-3">
          {phone && (
            <a
              href={`tel:${phone}`}
              aria-label="Call us"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              <Phone size={16} />
            </a>
          )}
          {user && <NotificationsDropdown />}
          {/* Mobile Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-1.5 rounded-full text-muted-foreground hover:text-foreground">
                <UserCircle size={22} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {user ? (
                <>
                  {isAdmin && (
                    <>
                      <DropdownMenuItem onClick={() => navigate("/admin")} className="cursor-pointer gap-2">
                        <Shield size={16} /> Admin Panel
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer gap-2 text-destructive">
                    <LogOut size={16} /> Logout
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onClick={() => navigate("/auth")} className="cursor-pointer gap-2">
                  <UserCircle size={16} /> Login
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <button className="p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {menuOpen && (
        <div className="md:hidden border-t bg-background px-6 py-4 space-y-3">
          <button onClick={() => { navigate("/"); setMenuOpen(false); }} className="block w-full text-left text-sm text-muted-foreground">Home</button>
          <button onClick={() => { navigate("/products"); setMenuOpen(false); }} className="block w-full text-left text-sm text-muted-foreground">Products</button>
          <button onClick={() => { navigate("/care-instructions"); setMenuOpen(false); }} className="block w-full text-left text-sm text-muted-foreground">Care Instructions</button>
          {user && (
            <>
              <button onClick={() => { navigate("/my-orders"); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left text-sm text-muted-foreground">
                <Package size={16} /> My Orders
              </button>
              <button onClick={() => { navigate("/checkout"); setMenuOpen(false); }} className="flex items-center gap-2 w-full text-left text-sm text-muted-foreground">
                <ShoppingCart size={16} /> Cart {totalItems > 0 && `(${totalItems})`}
              </button>
            </>
          )}
          <button onClick={() => { navigate("/products"); setMenuOpen(false); }} className="btn-primary text-sm !px-6 !py-2.5 w-full">Book Now</button>
        </div>
      )}
    </header>
  );
};

export default Header;
