import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ProductSize {
  id: string;
  label: string;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  image_url: string | null;
  featured: boolean;
  active: boolean;
  sizes: ProductSize[];
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    const { data: productsData } = await supabase
      .from("products")
      .select("*")
      .eq("active", true)
      .order("featured", { ascending: false });

    if (productsData) {
      const { data: sizesData } = await supabase.from("product_sizes").select("*");
      const mapped = productsData.map((p: any) => ({
        ...p,
        sizes: (sizesData || []).filter((s: any) => s.product_id === p.id),
      }));
      setProducts(mapped);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return { products, loading, refetch: fetchProducts };
}
