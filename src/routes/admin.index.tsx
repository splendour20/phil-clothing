import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatNGN } from "@/lib/format";

export const Route = createFileRoute("/admin/")({ component: Overview });

function Overview() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [{ count: pCount }, { count: oCount }, { data: orders }] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("total_kobo,payment_status"),
      ]);
      const revenue = (orders ?? []).filter(o => o.payment_status === "paid").reduce((a, b) => a + b.total_kobo, 0);
      return { pCount: pCount ?? 0, oCount: oCount ?? 0, revenue };
    },
  });
  const stats = [
    { label: "Products", v: data?.pCount ?? 0 },
    { label: "Orders", v: data?.oCount ?? 0 },
    { label: "Revenue", v: data ? formatNGN(data.revenue) : "—" },
  ];
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {stats.map(s => (
        <div key={s.label} className="bg-card border border-border/60 p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{s.label}</p>
          <p className="mt-3 font-display text-4xl text-gold">{s.v}</p>
        </div>
      ))}
    </div>
  );
}
