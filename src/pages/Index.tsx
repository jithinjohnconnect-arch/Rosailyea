import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import WarningSection from "@/components/WarningSection";
import CustomerSupport from "@/components/CustomerSupport";
import SocialLinks from "@/components/SocialLinks";
import BottomMenu from "@/components/BottomMenu";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HeroSection />
      <WarningSection />
      <SocialLinks />
      <CustomerSupport />
      <Footer />
      <BottomMenu />
    </div>
  );
};

export default Index;
