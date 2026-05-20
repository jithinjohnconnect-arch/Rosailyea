import { BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import bottleImg from "@/assets/bottle_100ml_hero.png";

const WarningSection = () => {
  const navigate = useNavigate();

  return (
    <section className="pt-12 md:pt-20 pb-16 relative z-10">
      <div className="container px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col items-center gap-3"
        >
          <button
            onClick={() => navigate("/care-instructions")}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base md:text-lg px-10 py-4 rounded-full shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-600/20 hover:shadow-xl hover:scale-[1.02] transition-all active:scale-[0.98] animate-pulse"
          >
            <BookOpen size={20} /> Tap to View Care Instructions
          </button>
          <div className="mt-4 max-w-3xl mx-auto rounded-2xl border border-red-200 bg-red-50/60 px-5 py-5 md:px-8 md:py-6 shadow-sm">
            <div className="flex flex-col items-center gap-3">
              <span className="text-3xl md:text-4xl" aria-hidden="true">⚠️</span>
              <div className="flex flex-col gap-3 text-center">
                <p className="text-base md:text-lg font-semibold text-red-600 leading-relaxed">
                  After applying the oil, water should not come into contact with the burn injury area, as it may worsen the wound.
                </p>
                <p className="text-base md:text-lg font-semibold text-red-600 leading-relaxed">
                  എണ്ണ പുരട്ടിയതിന് ശേഷം പൊള്ളലേറ്റ ഭാഗത്ത് വെള്ളം തൊടരുത്. അതുവഴി മുറിവ് വഷളാകാൻ സാധ്യതയുണ്ട്.
                </p>
                <p className="text-base md:text-lg font-semibold text-red-600 leading-relaxed">
                  எண்ணெய் பயன்படுத்திய பிறகு தீக்காயம் ஏற்பட்ட பகுதியில் தண்ணீர் படக்கூடாது. அது காயத்தை மோசமாக்கக்கூடும்.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Book Now + Bottle Image - Swapped positions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 flex flex-col md:flex-row items-center gap-8 md:gap-12"
        >
          {/* Left: Bottle Image */}
          <div className="flex-1 flex justify-center order-1 md:order-1">
            <img
              src={bottleImg}
              alt="Rosailyea Burn Relief Oil Bottle"
              className="w-72 md:w-96 h-auto object-contain drop-shadow-lg"
            />
          </div>

          {/* Right: Book Now */}
          <div className="flex-1 flex flex-col items-center md:items-end gap-4 order-2 md:order-2">
            <h3 className="text-2xl md:text-3xl font-serif font-semibold text-foreground text-center md:text-right">
              Rosailyea Burn Relief Oil
            </h3>
            <p className="text-muted-foreground text-center md:text-right text-sm leading-relaxed max-w-sm">
              Pure Ayurvedic formula for natural burn healing. Trusted by thousands.
            </p>
            <button
              onClick={() => navigate("/products")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base px-8 py-3 rounded-lg transition-all active:scale-[0.98]"
            >
              BOOK NOW
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default WarningSection;
