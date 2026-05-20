import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const sizes = [
  { label: "100 ml", price: 225 },
  { label: "200 ml", price: 250 },
  { label: "500 ml", price: 1100 },
  { label: "1000 ml", price: 2100 },
];

const ProductSection = () => {
  const [selected, setSelected] = useState(1);
  const navigate = useNavigate();

  const handleBuy = () => {
    const size = sizes[selected];
    navigate(`/checkout?size=${encodeURIComponent(size.label)}&price=${size.price}`);
  };

  return (
    <section id="product-section" className="py-20">
      <div className="container px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <p className="text-accent font-medium tracking-widest text-sm uppercase text-center mb-2">
            Pure Ayurvedic Formula
          </p>
          <h3 className="text-3xl md:text-4xl font-serif font-semibold text-foreground text-center mb-4">
            Rosailyea Burn Relief Oil
          </h3>
          <p className="text-muted-foreground text-center leading-relaxed mb-10 max-w-lg mx-auto">
            Crafted from time-tested Ayurvedic ingredients, this burn relief oil promotes natural healing, 
            soothes skin irritation, and supports the recovery of damaged tissue without harsh chemicals.
          </p>

          <div className="card-elevated p-8">
            {/* Size selector */}
            <p className="text-sm font-medium text-muted-foreground mb-3">Select Size</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              {sizes.map((size, i) => (
                <button
                  key={size.label}
                  onClick={() => setSelected(i)}
                  className={`rounded-lg py-3 px-4 text-sm font-medium transition-all duration-200 border ${
                    selected === i
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-border hover:border-primary/40"
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>

            {/* Price */}
            <div className="text-center mb-8">
              <motion.p
                key={selected}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="text-4xl font-semibold text-foreground tabular-nums"
              >
                ₹{sizes[selected].price}
              </motion.p>
              <p className="text-sm text-muted-foreground mt-1">{sizes[selected].label}</p>
            </div>

            {/* Buy button */}
            <button onClick={handleBuy} className="btn-accent">
              BUY NOW
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProductSection;
