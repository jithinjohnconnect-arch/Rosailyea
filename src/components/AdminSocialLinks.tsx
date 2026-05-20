import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Save, Loader2, Upload, X } from "lucide-react";

const AdminSocialLinks = () => {
  const [instagram, setInstagram] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [youtube, setYoutube] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [heroImage, setHeroImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const { data } = await supabase.from("site_settings").select("*");
    if (data) {
      data.forEach((row: any) => {
        if (row.key === "instagram_url") setInstagram(row.value);
        if (row.key === "whatsapp_number") setWhatsapp(row.value);
        if (row.key === "youtube_url") setYoutube(row.value);
        if (row.key === "support_phone") setPhone(row.value);
        if (row.key === "support_email") setEmail(row.value);
        if (row.key === "hero_image_url") setHeroImage(row.value);
      });
    }
    setLoading(false);
  };

  const upsertSetting = async (key: string, value: string) => {
    const { data: existing } = await supabase
      .from("site_settings")
      .select("id")
      .eq("key", key)
      .maybeSingle();
    if (existing) {
      await supabase
        .from("site_settings")
        .update({ value, updated_at: new Date().toISOString() })
        .eq("key", key);
    } else {
      await supabase.from("site_settings").insert({ key, value });
    }
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `hero/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } else {
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setHeroImage(data.publicUrl);
      await upsertSetting("hero_image_url", data.publicUrl);
      toast({ title: "Hero image updated" });
    }
    setUploading(false);
    e.target.value = "";
  };

  const handleRemoveHero = async () => {
    setHeroImage("");
    await upsertSetting("hero_image_url", "");
    toast({ title: "Hero image cleared (using default)" });
  };

  const handleSave = async () => {
    setSaving(true);
    const updates = [
      { key: "instagram_url", value: instagram },
      { key: "whatsapp_number", value: whatsapp },
      { key: "youtube_url", value: youtube },
      { key: "support_phone", value: phone },
      { key: "support_email", value: email },
    ];

    for (const u of updates) {
      await upsertSetting(u.key, u.value);
    }

    toast({ title: "Settings updated!" });
    setSaving(false);
  };

  if (loading) {
    return <div className="flex justify-center py-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-lg">
      <div className="space-y-2 border rounded-lg p-4 bg-muted/30">
        <Label className="text-sm font-semibold block">Homepage Hero Image</Label>
        <p className="text-xs text-muted-foreground">Upload a banner shown at the top of the homepage. Leave empty to use the default.</p>
        {heroImage ? (
          <div className="relative">
            <img src={heroImage} alt="Hero preview" className="w-full h-40 object-cover rounded-md border" />
            <button
              type="button"
              onClick={handleRemoveHero}
              className="absolute top-2 right-2 bg-background/90 border rounded-full p-1.5 hover:bg-background"
              aria-label="Remove hero image"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="h-40 rounded-md border border-dashed flex items-center justify-center text-xs text-muted-foreground">
            Using default hero image
          </div>
        )}
        <label className="inline-flex items-center gap-2 cursor-pointer text-sm bg-emerald-600 text-white px-3 py-2 rounded-md hover:opacity-90 transition">
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          {uploading ? "Uploading..." : "Upload Hero Image"}
          <input type="file" accept="image/*" className="hidden" onChange={handleHeroUpload} disabled={uploading} />
        </label>
      </div>

      <div>
        <Label className="text-sm mb-1.5 block">Instagram URL</Label>
        <Input
          placeholder="https://instagram.com/yourpage"
          value={instagram}
          onChange={(e) => setInstagram(e.target.value)}
        />
      </div>
      <div>
        <Label className="text-sm mb-1.5 block">WhatsApp Number (with country code)</Label>
        <Input
          placeholder="919876543210"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />
      </div>
      <div>
        <Label className="text-sm mb-1.5 block">YouTube URL</Label>
        <Input
          placeholder="https://youtube.com/@yourchannel"
          value={youtube}
          onChange={(e) => setYoutube(e.target.value)}
        />
      </div>
      <div>
        <Label className="text-sm mb-1.5 block">Support Phone Number</Label>
        <Input
          placeholder="+91 99432 36942"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>
      <div>
        <Label className="text-sm mb-1.5 block">Support Email Address</Label>
        <Input
          placeholder="support@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <Button onClick={handleSave} disabled={saving} className="gap-2">
        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
};

export default AdminSocialLinks;
