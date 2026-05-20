import heroBg from "@/assets/hero-bg.jpg";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const HeroSection = () => {
  const { settings } = useSiteSettings();
  const src = settings.hero_image_url || heroBg;
  return (
    <section id="hero" className="relative w-full overflow-hidden -mb-px">
      <img
        src={src}
        alt="ROSAILYEA Burn Relief Oil – Ancient Wisdom for Modern Healing"
        className="w-full h-auto object-cover block"
      />
      {/* Seamless fade into page background */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 md:h-32 bg-gradient-to-b from-transparent to-background" />
    </section>
  );
};

export default HeroSection;
