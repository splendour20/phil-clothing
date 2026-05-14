import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Admin Login — Phil Fashion" }] }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/admin" } });
        if (error) throw error;
        toast.success("Account created. Check your email to verify, then sign in.");
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/admin" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-24">
      <p className="text-xs uppercase tracking-[0.3em] text-gold">Atelier</p>
      <h1 className="mt-3 font-display text-4xl">Admin {mode === "login" ? "Sign in" : "Sign up"}</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <input required type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-3" />
        <input required type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} className="w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-3" />
        <button disabled={loading} className="w-full bg-gold text-gold-foreground py-3 text-xs uppercase tracking-[0.2em] disabled:opacity-60">
          {loading ? "…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>
      <button onClick={() => setMode(m => m === "login" ? "signup" : "login")} className="mt-4 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-gold">
        {mode === "login" ? "Need an account? Sign up" : "Have an account? Sign in"}
      </button>
      <p className="mt-8 text-xs text-muted-foreground">After signing up, an admin must grant you the admin role from Lovable Cloud.</p>
      <Link to="/" className="mt-6 inline-block text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-gold">← Back to store</Link>
    </div>
  );
}
