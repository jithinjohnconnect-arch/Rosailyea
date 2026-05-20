import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface SiteSettings {
  instagram_url: string;
  whatsapp_number: string;
  youtube_url: string;
  support_phone: string;
  support_email: string;
  hero_image_url: string;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>({
    instagram_url: "",
    whatsapp_number: "",
    youtube_url: "",
    support_phone: "",
    support_email: "",
    hero_image_url: "",
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    const { data } = await supabase.from("site_settings").select("*");
    if (data) {
      const mapped: any = {};
      data.forEach((row: any) => {
        mapped[row.key] = row.value;
      });
      setSettings({
        instagram_url: mapped.instagram_url || "",
        whatsapp_number: mapped.whatsapp_number || "",
        youtube_url: mapped.youtube_url || "",
        support_phone: mapped.support_phone || "",
        support_email: mapped.support_email || "",
        hero_image_url: mapped.hero_image_url || "",
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return { settings, loading, refetch: fetchSettings };
}
