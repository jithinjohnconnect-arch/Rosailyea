import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit, Upload, X, Save, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface ProductSize {
  id?: string;
  label: string;
  price: number;
  stock: number;
}

interface ProductForm {
  id?: string;
  name: string;
  description: string;
  category: string;
  featured: boolean;
  active: boolean;
  image_url: string | null;
  sizes: ProductSize[];
}

const emptyProduct: ProductForm = {
  name: "",
  description: "",
  category: "",
  featured: false,
  active: true,
  image_url: null,
  sizes: [{ label: "", price: 0, stock: 0 }],
};

const AdminProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ProductForm | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data: prods } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    const { data: sizes } = await supabase.from("product_sizes").select("*");
    if (prods) {
      setProducts(
        prods.map((p: any) => ({
          ...p,
          sizes: (sizes || []).filter((s: any) => s.product_id === p.id),
        }))
      );
    }
    setLoading(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}.${ext}`;

    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } else {
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setEditing({ ...editing, image_url: data.publicUrl });
    }
    setUploading(false);
  };

  const addSize = () => {
    if (!editing) return;
    setEditing({ ...editing, sizes: [...editing.sizes, { label: "", price: 0, stock: 0 }] });
  };

  const removeSize = (index: number) => {
    if (!editing) return;
    setEditing({ ...editing, sizes: editing.sizes.filter((_, i) => i !== index) });
  };

  const updateSize = (index: number, field: string, value: string | number) => {
    if (!editing) return;
    const sizes = [...editing.sizes];
    sizes[index] = { ...sizes[index], [field]: value };
    setEditing({ ...editing, sizes });
  };

  const handleSave = async () => {
    if (!editing || !editing.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    if (editing.sizes.length === 0 || editing.sizes.some((s) => !s.label.trim() || s.price <= 0)) {
      toast({ title: "Each size needs a label and price > 0", variant: "destructive" });
      return;
    }

    setSaving(true);

    if (editing.id) {
      // Update existing product
      const { error } = await supabase
        .from("products")
        .update({
          name: editing.name,
          description: editing.description,
          category: editing.category,
          featured: editing.featured,
          active: editing.active,
          image_url: editing.image_url,
        })
        .eq("id", editing.id);

      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
        setSaving(false);
        return;
      }

      // Delete existing sizes and re-insert
      await supabase.from("product_sizes").delete().eq("product_id", editing.id);
      await supabase.from("product_sizes").insert(
        editing.sizes.map((s) => ({
          product_id: editing.id!,
          label: s.label,
          price: s.price,
          stock: s.stock,
        }))
      );

      toast({ title: "Product updated!" });
    } else {
      // Create new product
      const { data, error } = await supabase
        .from("products")
        .insert({
          name: editing.name,
          description: editing.description,
          category: editing.category,
          featured: editing.featured,
          active: editing.active,
          image_url: editing.image_url,
        })
        .select()
        .single();

      if (error || !data) {
        toast({ title: "Error", description: error?.message, variant: "destructive" });
        setSaving(false);
        return;
      }

      await supabase.from("product_sizes").insert(
        editing.sizes.map((s) => ({
          product_id: data.id,
          label: s.label,
          price: s.price,
          stock: s.stock,
        }))
      );

      toast({ title: "Product created!" });
    }

    setEditing(null);
    setSaving(false);
    fetchProducts();
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await supabase.from("products").delete().eq("id", id);
    toast({ title: "Product deleted" });
    fetchProducts();
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="animate-spin" /></div>;
  }

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{editing.id ? "Edit Product" : "New Product"}</h3>
          <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>
            <X size={16} /> Cancel
          </Button>
        </div>

        <div className="grid gap-4">
          <Input
            placeholder="Product Name *"
            value={editing.name}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
          />
          <Textarea
            placeholder="Description"
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            rows={3}
          />
          <Input
            placeholder="Category (e.g. Oils, Balms)"
            value={editing.category}
            onChange={(e) => setEditing({ ...editing, category: e.target.value })}
          />

          {/* Image upload */}
          <div>
            <Label className="text-sm mb-2 block">Product Image</Label>
            {editing.image_url && (
              <div className="mb-3">
                <img src={editing.image_url} alt="Preview" className="h-32 object-contain rounded-lg bg-muted p-2" />
              </div>
            )}
            <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-border cursor-pointer hover:border-primary/40 transition-colors w-fit">
              <Upload size={16} />
              <span className="text-sm">{uploading ? "Uploading..." : "Upload Image"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
          </div>

          {/* Toggles */}
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <Switch checked={editing.featured} onCheckedChange={(c) => setEditing({ ...editing, featured: c })} />
              <Label className="text-sm">Featured</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={editing.active} onCheckedChange={(c) => setEditing({ ...editing, active: c })} />
              <Label className="text-sm">Active</Label>
            </div>
          </div>

          {/* Sizes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-sm font-medium">Sizes & Pricing</Label>
              <Button variant="outline" size="sm" onClick={addSize}>
                <Plus size={14} /> Add Size
              </Button>
            </div>
            <div className="space-y-2">
              {editing.sizes.map((size, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input
                    placeholder="Size (e.g. 100 ml)"
                    value={size.label}
                    onChange={(e) => updateSize(i, "label", e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    placeholder="Price"
                    value={size.price || ""}
                    onChange={(e) => updateSize(i, "price", parseInt(e.target.value) || 0)}
                    className="w-24"
                  />
                  <Input
                    type="number"
                    placeholder="Stock"
                    value={size.stock || ""}
                    onChange={(e) => updateSize(i, "stock", parseInt(e.target.value) || 0)}
                    className="w-24"
                  />
                  {editing.sizes.length > 1 && (
                    <Button variant="ghost" size="sm" onClick={() => removeSize(i)}>
                      <Trash2 size={14} className="text-destructive" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full gap-2">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? "Saving..." : "Save Product"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">{products.length} product(s)</p>
        <Button onClick={() => setEditing({ ...emptyProduct })} className="gap-2">
          <Plus size={16} /> Add Product
        </Button>
      </div>

      <div className="space-y-3">
        {products.map((product) => (
          <div key={product.id} className="flex items-center gap-4 p-4 rounded-lg border border-border">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="w-16 h-16 object-contain rounded-md bg-muted" />
            ) : (
              <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center text-muted-foreground text-xs">
                No img
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-sm truncate">{product.name}</h4>
                {product.featured && (
                  <span className="text-[10px] bg-accent/20 text-accent px-1.5 py-0.5 rounded">Featured</span>
                )}
                {!product.active && (
                  <span className="text-[10px] bg-destructive/20 text-destructive px-1.5 py-0.5 rounded">Inactive</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {product.category} · {product.sizes.length} size(s) · ₹{product.sizes[0]?.price || 0}+
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setEditing({
                    id: product.id,
                    name: product.name,
                    description: product.description,
                    category: product.category,
                    featured: product.featured,
                    active: product.active,
                    image_url: product.image_url,
                    sizes: product.sizes,
                  })
                }
              >
                <Edit size={14} />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => deleteProduct(product.id)}>
                <Trash2 size={14} className="text-destructive" />
              </Button>
            </div>
          </div>
        ))}

        {products.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            No products yet. Click "Add Product" to get started.
          </p>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
