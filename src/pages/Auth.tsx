import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const redirectPath = searchParams.get("redirect") || "/";

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      checkRoleAndRedirect(user.id);
    }
  }, [user, authLoading]);

  const checkRoleAndRedirect = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    if (data) {
      navigate("/admin", { replace: true });
    } else {
      navigate(redirectPath, { replace: true });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Invalid email address";

    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6) newErrors.password = "Password must be at least 6 characters";

    if (!isLogin) {
      if (!fullName.trim()) newErrors.fullName = "Full name is required";
      if (!phone.trim()) newErrors.phone = "Phone number is required";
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
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        const description = error.message === "Invalid login credentials"
          ? "Invalid email or password"
          : error.message;
        toast({ title: "Login failed", description, variant: "destructive" });
      } else if (data.user) {
        toast({ title: "Welcome back!" });
        await checkRoleAndRedirect(data.user.id);
      }
    } else {
      const { data: signupResult, error: signupError } = await supabase.functions.invoke("signup-user", {
        body: { email, password, fullName, phone, country, city },
      });

      if (signupError) {
        toast({
          title: "Signup failed",
          description: "Unable to create your account right now. Please try again.",
          variant: "destructive",
        });
      } else if (!signupResult?.success) {
        toast({
          title: "Signup failed",
          description: signupResult?.message || "Unable to create your account.",
          variant: "destructive",
        });
        if (signupResult?.code === "email_exists") setIsLogin(true);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          toast({
            title: "Signup completed",
            description: "Your account was created, but automatic login failed. Please sign in.",
          });
          setIsLogin(true);
        } else if (data.user) {
          await supabase
            .from("profiles")
            .update({
              full_name: fullName,
              phone,
              country,
              city,
            })
            .eq("user_id", data.user.id);

          toast({ title: "Welcome!" });
          await checkRoleAndRedirect(data.user.id);
        }
      }
    }
    setLoading(false);
  };

  const FieldError = ({ field }: { field: string }) =>
    errors[field] ? <p className="text-xs text-destructive mt-1">{errors[field]}</p> : null;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 text-sm">
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="card-elevated p-8">
          <h2 className="text-2xl font-serif font-semibold text-foreground text-center mb-1">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-sm text-muted-foreground text-center mb-6">
            {isLogin ? "Sign in to continue your order" : "Sign up to place your order"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <Input
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  <FieldError field="fullName" />
                </div>
                <div>
                  <Input
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <FieldError field="phone" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Input
                      placeholder="Country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    />
                    <FieldError field="country" />
                  </div>
                  <div>
                    <Input
                      placeholder="Place / City"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                    <FieldError field="city" />
                  </div>
                </div>
              </>
            )}

            <div>
              <Input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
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
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <FieldError field="password" />
            </div>

            {!isLogin && (
              <div>
                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <FieldError field="confirmPassword" />
              </div>
            )}

            <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={loading}>
              {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              {loading ? "Please wait..." : isLogin ? "Sign In" : "Sign Up"}
            </Button>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-4">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => { setIsLogin(!isLogin); setErrors({}); }}
              className="text-accent font-medium hover:underline"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
