import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, LogOut } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const path = useRouterState({ select: s => s.location.pathname });
  const [state, setState] = useState<"loading" | "ok" | "no">("loading");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) { navigate({ to: "/login" }); return; }
      const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", data.session.user.id).eq("role", "admin").maybeSingle();
      setState(role ? "ok" : "no");
    })();
  }, [navigate]);

  if (state === "loading") return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-gold" /></div>;
  if (state === "no") return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-display text-4xl">Not authorized</h1>
      <p className="mt-3 text-muted-foreground">Your account doesn't have admin access. Ask an existing admin to grant you the admin role from Lovable Cloud → Tables → user_roles.</p>
      <button onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/login" }); }} className="mt-6 inline-flex border border-border hover:border-gold px-6 py-3 text-xs uppercase tracking-[0.2em]">Sign out</button>
    </div>
  );

  const tabs = [
    { to: "/admin", label: "Overview" },
    { to: "/admin/products", label: "Products" },
    { to: "/admin/orders", label: "Orders" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Atelier</p>
          <h1 className="mt-2 font-display text-4xl">Admin</h1>
        </div>
        <button onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/login" }); }} className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] hover:text-gold"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
      <nav className="flex gap-2 border-b border-border/60 mb-8">
        {tabs.map(t => (
          <Link key={t.to} to={t.to} className={`px-4 py-3 text-xs uppercase tracking-[0.2em] border-b-2 -mb-px ${path === t.to ? "border-gold text-gold" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{t.label}</Link>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
