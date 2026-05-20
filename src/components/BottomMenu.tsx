import { Home, ShoppingBag, MessageCircle, Instagram, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BottomMenu = () => {
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 w-full h-16 bg-background/95 backdrop-blur-md border-t flex justify-around items-center lg:hidden z-50">
      <button onClick={() => navigate("/")} className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
        <Home size={20} strokeWidth={1.5} />
        <span className="text-[10px]">Home</span>
      </button>
      <button onClick={() => navigate("/products")} className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
        <ShoppingBag size={20} strokeWidth={1.5} />
        <span className="text-[10px]">Products</span>
      </button>
      <button
        onClick={() => navigate("/care-instructions")}
        aria-label="Care Instructions"
        className="flex flex-col items-center justify-center -mt-6 bg-emerald-600 text-white rounded-full w-14 h-14 shadow-lg shadow-emerald-600/30 ring-4 ring-background hover:bg-emerald-700 transition-all active:scale-95"
      >
        <BookOpen size={22} strokeWidth={2} />
        <span className="text-[9px] font-semibold leading-none mt-0.5">Care</span>
      </button>
      <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
        <MessageCircle size={20} strokeWidth={1.5} />
        <span className="text-[10px]">Chat</span>
      </a>
      <a href="https://instagram.com/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
        <Instagram size={20} strokeWidth={1.5} />
        <span className="text-[10px]">Instagram</span>
      </a>
    </nav>
  );
};

export default BottomMenu;
