import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Star, Send, Loader2, Trash2, MessageSquare } from "lucide-react";

interface Review {
  id: string;
  user_id: string;
  full_name: string;
  rating: number;
  message: string;
  admin_reply: string | null;
  replied_at: string | null;
  created_at: string;
}

const AdminReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setReviews(data);
    if (error) toast({ title: "Error loading reviews", description: error.message, variant: "destructive" });
    setLoading(false);
  };

  const handleReply = async (review: Review) => {
    if (!replyText.trim()) return;
    setSending(true);

    // Update the review with admin reply
    const { error: updateError } = await supabase
      .from("reviews")
      .update({ admin_reply: replyText.trim(), replied_at: new Date().toISOString() })
      .eq("id", review.id);

    if (updateError) {
      toast({ title: "Error", description: updateError.message, variant: "destructive" });
      setSending(false);
      return;
    }

    // Send notification to the user
    const { error: notifError } = await supabase.from("notifications").insert({
      user_id: review.user_id,
      title: "Admin replied to your review",
      message: replyText.trim(),
      type: "info",
    });

    if (notifError) {
      toast({ title: "Reply saved but notification failed", variant: "destructive" });
    } else {
      toast({ title: "Reply sent & user notified!" });
    }

    setReplyingId(null);
    setReplyText("");
    setSending(false);
    fetchReviews();
  };

  const deleteReview = async (id: string) => {
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Review deleted" });
      setReviews((prev) => prev.filter((r) => r.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="animate-spin text-primary" size={24} />
      </div>
    );
  }

  if (reviews.length === 0) {
    return <p className="text-muted-foreground text-center py-12">No reviews yet.</p>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">
        Customer Reviews ({reviews.length})
      </h3>

      {reviews.map((review) => (
        <div key={review.id} className="card-elevated p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-foreground">{review.full_name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < review.rating ? "text-accent fill-accent" : "text-muted-foreground"}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {new Date(review.created_at).toLocaleDateString()}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => deleteReview(review.id)}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          </div>

          <p className="text-sm text-foreground">{review.message}</p>

          {review.admin_reply && (
            <div className="bg-muted/50 rounded-lg p-3 border-l-2 border-accent">
              <p className="text-xs font-medium text-accent mb-1">Admin Reply</p>
              <p className="text-sm text-foreground">{review.admin_reply}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {review.replied_at && new Date(review.replied_at).toLocaleDateString()}
              </p>
            </div>
          )}

          {replyingId === review.id ? (
            <div className="space-y-2">
              <Textarea
                placeholder="Write your reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={2}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleReply(review)}
                  disabled={sending}
                  className="gap-1"
                >
                  {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  {sending ? "Sending..." : "Send Reply"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setReplyingId(null); setReplyText(""); }}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="gap-1"
              onClick={() => {
                setReplyingId(review.id);
                setReplyText(review.admin_reply || "");
              }}
            >
              <MessageSquare size={14} />
              {review.admin_reply ? "Edit Reply" : "Reply"}
            </Button>
          )}
        </div>
      ))}
    </div>
  );
};

export default AdminReviews;
