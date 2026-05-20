import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Send, Loader2 } from "lucide-react";

const AdminNotifications = () => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("promo");
  const [sending, setSending] = useState(false);

  const sendNotification = async () => {
    if (!title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    setSending(true);

    // Get all user IDs from profiles
    const { data: profiles } = await supabase.from("profiles").select("user_id");

    if (!profiles || profiles.length === 0) {
      toast({ title: "No users found", variant: "destructive" });
      setSending(false);
      return;
    }

    const notifications = profiles.map((p) => ({
      user_id: p.user_id,
      title: title.trim(),
      message: message.trim(),
      type,
    }));

    const { error } = await supabase.from("notifications").insert(notifications);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: `Notification sent to ${profiles.length} users!` });
      setTitle("");
      setMessage("");
    }
    setSending(false);
  };

  return (
    <div className="space-y-6 max-w-lg">
      <h3 className="text-lg font-semibold">Send Notification to All Users</h3>
      <div>
        <Label className="text-sm mb-1.5 block">Title *</Label>
        <Input
          placeholder="e.g. New Product Launch!"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <Label className="text-sm mb-1.5 block">Message</Label>
        <Textarea
          placeholder="Write your notification message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
        />
      </div>
      <div>
        <Label className="text-sm mb-1.5 block">Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="promo">Promotional</SelectItem>
            <SelectItem value="order">Order Update</SelectItem>
            <SelectItem value="info">Information</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button onClick={sendNotification} disabled={sending} className="gap-2">
        {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {sending ? "Sending..." : "Send to All Users"}
      </Button>
    </div>
  );
};

export default AdminNotifications;
