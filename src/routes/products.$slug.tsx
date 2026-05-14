import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { formatNGN } from "@/lib/format";
import { resolveImage } from "@/lib/asset-map";

export const Route = createFileRoute("/products/$slug")({
  component: ProductDetail,
});

function ProductDetail() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const cart = useCart();
  const [size, setSize] = useState<string>("");
  const [qty, setQty] = useState(1);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      return data;
    },
  });

  if (isLoading) return <div className="mx-auto max-w-7xl px-6 py-24 text-muted-foreground">Loading…</div>;
  if (!product) return <div className="mx-auto max-w-7xl px-6 py-24">Not found.</div>;

  const handleAdd = () => {
    if (!size) { toast.error("Select a size"); return; }
    cart.add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price_kobo: product.price_kobo,
      size,
      image: product.images?.[0] ?? "",
      quantity: qty,
    });
    toast.success("Added to bag");
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 grid lg:grid-cols-2 gap-16">
      <div className="aspect-[4/5] overflow-hidden bg-card border border-border/60">
        <img src={resolveImage(product.images?.[0])} alt={product.name} className="h-full w-full object-cover" />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">{product.category}</p>
        <h1 className="mt-3 font-display text-5xl">{product.name}</h1>
        <p className="mt-4 font-mono text-2xl">{formatNGN(product.price_kobo)}</p>
        <p className="mt-8 text-muted-foreground leading-relaxed max-w-md">{product.description}</p>

        <div className="mt-10">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Size</p>
          <div className="flex flex-wrap gap-2">
            {(product.sizes as string[]).map(s => (
              <button key={s} onClick={() => setSize(s)}
                className={`min-w-14 px-4 py-3 text-sm border transition ${size === s ? "border-gold text-gold" : "border-border hover:border-gold/50"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex items-center border border-border">
            <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-3">−</button>
            <span className="px-4 font-mono">{qty}</span>
            <button onClick={() => setQty(q => q + 1)} className="px-4 py-3">+</button>
          </div>
          <button onClick={handleAdd} className="flex-1 inline-flex items-center justify-center gap-2 bg-gold text-gold-foreground py-4 text-xs uppercase tracking-[0.2em] shadow-gold hover:opacity-90">
            <ShoppingBag className="h-4 w-4" /> Add to bag
          </button>
        </div>
        <button onClick={() => { handleAdd(); navigate({ to: "/cart" }); }}
          className="mt-3 w-full border border-border hover:border-gold py-4 text-xs uppercase tracking-[0.2em]">
          Buy now
        </button>

        <div className="mt-12 border-t border-border/60 pt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground space-y-2">
          <p>Free delivery over ₦80,000</p>
          <p>Atelier-finished · Limited stock: {product.stock}</p>
        </div>
      </div>
    </div>
  );
}
