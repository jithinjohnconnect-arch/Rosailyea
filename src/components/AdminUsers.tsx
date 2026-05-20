import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { ShieldCheck, ShieldOff, Loader2 } from "lucide-react";

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  location: string | null;
  city: string | null;
  country: string | null;
  pin_code: string | null;
  created_at: string;
}

interface Props {
  users: UserProfile[];
  onRefresh: () => void;
}

const AdminUsers = ({ users, onRefresh }: Props) => {
  const [adminUserIds, setAdminUserIds] = useState<Set<string>>(new Set());
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchRoles = async () => {
      const { data } = await supabase.from("user_roles").select("user_id, role").eq("role", "admin");
      if (data) {
        setAdminUserIds(new Set(data.map((r) => r.user_id)));
      }
    };
    fetchRoles();
  }, []);

  const toggleAdmin = async (userId: string, isCurrentlyAdmin: boolean) => {
    setLoadingId(userId);
    if (isCurrentlyAdmin) {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "admin");
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        setAdminUserIds((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
        toast({ title: "Admin access revoked" });
      }
    } else {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: "admin" });
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        setAdminUserIds((prev) => new Set(prev).add(userId));
        toast({ title: "Admin access granted" });
      }
    }
    setLoadingId(null);
  };

  if (users.length === 0) {
    return <p className="text-muted-foreground text-center py-12">No users yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Joined</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>WhatsApp</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>PIN</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Access Control</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => {
            const isAdmin = adminUserIds.has(u.user_id);
            return (
              <TableRow key={u.id}>
                <TableCell className="text-xs whitespace-nowrap">
                  {new Date(u.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell className="font-medium">{u.full_name || "—"}</TableCell>
                <TableCell className="text-xs">{u.phone || "—"}</TableCell>
                <TableCell className="text-xs">{u.whatsapp || "—"}</TableCell>
                <TableCell className="text-xs">{u.location || "—"}</TableCell>
                <TableCell className="text-xs">{u.city || "—"}</TableCell>
                <TableCell className="text-xs">{u.country || "—"}</TableCell>
                <TableCell className="text-xs">{u.pin_code || "—"}</TableCell>
                <TableCell>
                  <Badge variant={isAdmin ? "default" : "secondary"}>
                    {isAdmin ? "Admin" : "User"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant={isAdmin ? "destructive" : "outline"}
                    onClick={() => toggleAdmin(u.user_id, isAdmin)}
                    disabled={loadingId === u.user_id}
                    className="gap-1 text-xs"
                  >
                    {loadingId === u.user_id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : isAdmin ? (
                      <ShieldOff size={14} />
                    ) : (
                      <ShieldCheck size={14} />
                    )}
                    {isAdmin ? "Revoke" : "Grant Admin"}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default AdminUsers;
