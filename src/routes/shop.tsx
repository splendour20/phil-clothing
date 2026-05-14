import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductLite } from "@/components/product-card";

const search = z.object({ category: z.string().optional() });

export const Route = createFileRoute("/shop")({
  validateSearch: (s) => search.parse(s),
  head: () => ({ meta: [
    { title: "Shop — Phil Fashion" },
    { name: "description", content: "Browse the full Phil Fashion collection of luxury streetwear." },
  ]}),
  component: Shop,
});

const CATEGORIES = ["all", "outerwear", "tops", "shirts", "accessories"];

function Shop() {
  const initial = Route.useSearch().category ?? "all";
  const [cat, setCat] = useState(initial);
  const [q, setQ] = useState("");

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("id,slug,name,price_kobo,category,images").order("created_at", { ascending: false });
      return (data ?? []) as ProductLite[];
    },
  });

  const filtered = (products ?? [])
    .filter(p => cat === "all" || p.category === cat)
    .filter(p => !q || p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-12">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">All pieces</p>
        <h1 className="mt-3 font-display text-5xl">The Collection</h1>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between mb-10 border-y border-border/60 py-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`px-4 py-2 text-xs uppercase tracking-[0.18em] border transition ${cat === c ? "bg-gold text-gold-foreground border-gold" : "border-border hover:border-gold"}`}>
              {c}
            </button>
          ))}
        </div>
        <input
          value={q} onChange={e => setQ(e.target.value)}
          placeholder="Search…"
          className="bg-input/60 border border-border focus:border-gold outline-none px-4 py-2 text-sm w-full max-w-xs"
        />
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {!isLoading && filtered.length === 0 && <p className="text-muted-foreground">No pieces match.</p>}

      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map(p => <ProductCard key={p.id} p={p} />)}
      </div>
    </div>
  );
}
