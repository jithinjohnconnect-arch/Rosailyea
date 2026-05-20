import { useState } from "react";
import { Phone, Mail, Star, Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import LoginDialog from "@/components/LoginDialog";

const CustomerSupport = () => {
  const { settings } = useSiteSettings();
  const { user } = useAuth();
  const [showPhone, setShowPhone] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  // Review form state
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleOpenReview = () => {
    if (!user) {
      setLoginOpen(true);
      return;
    }
    setShowReview(true);
  };

  const submitReview = async () => {
    if (!reviewName.trim() || !reviewMessage.trim()) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }
    if (!user) return;

    setSubmitting(true);
    const { error } = await supabase.from("reviews").insert({
      user_id: user.id,
      full_name: reviewName.trim(),
      rating: reviewRating,
      message: reviewMessage.trim(),
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Thank you for your review!" });
      setReviewName("");
      setReviewRating(5);
      setReviewMessage("");
      setShowReview(false);
    }
    setSubmitting(false);
  };

  const contacts = [
    {
      icon: Star,
      title: "Customer Reviews",
      desc: "Share your experience",
      action: "Write Review →",
      onClick: handleOpenReview,
    },
    {
      icon: Phone,
      title: "Direct Call",
      desc: "Call our support team",
      action: "Call Now →",
      onClick: () => setShowPhone(true),
    },
    {
      icon: Mail,
      title: "Email Support",
      desc: "Write to us anytime",
      action: "Send Email →",
      onClick: () => setShowEmail(true),
    },
  ];

  return (
    <section className="py-20">
      <div className="container px-6">
        <p className="text-accent font-medium tracking-widest text-sm uppercase text-center mb-2">
          We're Here to Help
        </p>
        <h3 className="text-3xl md:text-4xl font-serif font-semibold text-foreground text-center mb-12">
          Customer Support
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {contacts.map((c, i) => (
            <motion.button
              key={c.title}
              onClick={c.onClick}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="card-elevated p-8 text-center hover:shadow-md transition-shadow group cursor-pointer"
            >
              <c.icon className="mx-auto mb-4 text-accent" size={28} strokeWidth={1.5} />
              <h4 className="font-semibold text-foreground mb-1">{c.title}</h4>
              <p className="text-sm text-muted-foreground mb-3">{c.desc}</p>
              <span className="text-sm font-semibold text-accent group-hover:underline">{c.action}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />

      {/* Review Dialog */}
      <Dialog open={showReview} onOpenChange={setShowReview}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star size={20} className="text-accent" />
              Write a Review
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Your Name</label>
              <Input
                placeholder="Enter your name"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewRating(star)}
                    className="p-0.5"
                  >
                    <Star
                      size={24}
                      className={star <= reviewRating ? "text-accent fill-accent" : "text-muted-foreground"}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Your Review</label>
              <Textarea
                placeholder="Tell us about your experience..."
                value={reviewMessage}
                onChange={(e) => setReviewMessage(e.target.value)}
                rows={4}
              />
            </div>
            <Button onClick={submitReview} disabled={submitting} className="w-full gap-2">
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {submitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Phone Popup */}
      <Dialog open={showPhone} onOpenChange={setShowPhone}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Phone size={20} className="text-accent" />
              Direct Call
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center">
            {settings.support_phone ? (
              <>
                <p className="text-2xl font-semibold text-foreground mb-4">{settings.support_phone}</p>
                <a
                  href={`tel:${settings.support_phone}`}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:opacity-90 transition"
                >
                  <Phone size={16} /> Call Now
                </a>
              </>
            ) : (
              <p className="text-muted-foreground">Phone number not available yet.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Email Popup */}
      <Dialog open={showEmail} onOpenChange={setShowEmail}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail size={20} className="text-accent" />
              Email Support
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center">
            {settings.support_email ? (
              <>
                <p className="text-xl font-semibold text-foreground mb-4">{settings.support_email}</p>
                <a
                  href={`mailto:${settings.support_email}`}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:opacity-90 transition"
                >
                  <Mail size={16} /> Send Email
                </a>
              </>
            ) : (
              <p className="text-muted-foreground">Email address not available yet.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default CustomerSupport;
