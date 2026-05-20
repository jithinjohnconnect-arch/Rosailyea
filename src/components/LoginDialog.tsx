import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const LoginDialog = ({ open, onOpenChange, onSuccess }: LoginDialogProps) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Invalid email";
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6) newErrors.password = "Min 6 characters";
    if (!isLogin) {
      if (!fullName.trim()) newErrors.fullName = "Full name is required";
      if (!phone.trim()) newErrors.phone = "Phone is required";
      if (!country.trim()) newErrors.country = "Country is required";
      if (!city.trim()) newErrors.city = "City is required";
      if (password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        const description = error.message === "Invalid login credentials"
          ? "Invalid email or password"
          : error.message;
        toast({ title: "Error", description, variant: "destructive" });
      } else {
        toast({ title: "Welcome back!" });
        onOpenChange(false);
        onSuccess?.();
      }
    } else {
      const { data: signupResult, error: signupError } = await supabase.functions.invoke("signup-user", {
        body: { email, password, fullName, phone, country, city },
      });

      if (signupError) {
        toast({ title: "Error", description: "Unable to create your account right now.", variant: "destructive" });
      } else if (!signupResult?.success) {
        toast({
          title: "Error",
          description: signupResult?.message || "Unable to create your account.",
          variant: "destructive",
        });
        if (signupResult?.code === "email_exists") setIsLogin(true);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          toast({ title: "Account created", description: "Please sign in with your new credentials." });
          setIsLogin(true);
        } else if (data.user) {
          await supabase
            .from("profiles")
            .update({ full_name: fullName, phone, country, city })
            .eq("user_id", data.user.id);
          toast({ title: "Welcome!" });
          onOpenChange(false);
          onSuccess?.();
        }
      }
    }
    setLoading(false);
  };

  const FieldError = ({ field }: { field: string }) =>
    errors[field] ? <p className="text-xs text-destructive mt-1">{errors[field]}</p> : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {isLogin ? "Sign In" : "Create Account"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 mt-2">
          {!isLogin && (
            <>
              <div>
                <Input placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                <FieldError field="fullName" />
              </div>
              <div>
                <Input placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <FieldError field="phone" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Input placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} />
                  <FieldError field="country" />
                </div>
                <div>
                  <Input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
                  <FieldError field="city" />
                </div>
              </div>
            </>
          )}
          <div>
            <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <FieldError field="email" />
          </div>
          <div>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <FieldError field="password" />
          </div>
          {!isLogin && (
            <div>
              <Input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <FieldError field="confirmPassword" />
            </div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
            {loading ? "Please wait..." : isLogin ? "Sign In" : "Sign Up"}
          </Button>
        </form>
        <p className="text-sm text-muted-foreground text-center">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button onClick={() => { setIsLogin(!isLogin); setErrors({}); }} className="text-accent font-medium hover:underline">
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default LoginDialog;
