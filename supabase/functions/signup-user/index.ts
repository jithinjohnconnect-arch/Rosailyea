import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, fullName } = await req.json();

    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedPassword = String(password || "");
    const normalizedFullName = String(fullName || "").trim();

    if (!normalizedFullName) {
      return Response.json(
        { success: false, code: "invalid_name", message: "Full name is required" },
        { headers: corsHeaders },
      );
    }

    if (!emailPattern.test(normalizedEmail)) {
      return Response.json(
        { success: false, code: "invalid_email", message: "Invalid email address" },
        { headers: corsHeaders },
      );
    }

    if (normalizedPassword.length < 6) {
      return Response.json(
        { success: false, code: "invalid_password", message: "Password must be at least 6 characters" },
        { headers: corsHeaders },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return Response.json(
        { success: false, code: "config_error", message: "Authentication is not configured correctly" },
        { headers: corsHeaders },
      );
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data, error } = await admin.auth.admin.createUser({
      email: normalizedEmail,
      password: normalizedPassword,
      email_confirm: true,
      user_metadata: { full_name: normalizedFullName },
    });

    if (error) {
      const duplicateEmail = /already registered|already been registered|already exists|duplicate/i.test(error.message);

      return Response.json(
        {
          success: false,
          code: duplicateEmail ? "email_exists" : "signup_failed",
          message: duplicateEmail
            ? "An account with this email already exists. Please sign in instead."
            : error.message,
        },
        { headers: corsHeaders },
      );
    }

    return Response.json(
      { success: true, userId: data.user?.id ?? null },
      { headers: corsHeaders },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected signup error";

    return Response.json(
      { success: false, code: "unexpected_error", message },
      { headers: corsHeaders },
    );
  }
});
