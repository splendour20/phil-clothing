import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatNGN } from "@/lib/format";
import { resolveImage } from "@/lib/asset-map";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Bag — Phil Fashion" }] }),
  component: Cart,
});

function Cart() {
  const { items, remove, setQty, subtotal } = useCart();
  const shipping = subtotal > 8000000 || subtotal === 0 ? 0 : 250000;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-32 text-center">
        <h1 className="font-display text-5xl">Your bag is empty</h1>
        <p className="mt-4 text-muted-foreground">Begin with a piece from the latest drop.</p>
        <Link to="/shop" className="mt-8 inline-flex bg-gold text-gold-foreground px-8 py-4 text-xs uppercase tracking-[0.2em]">Shop the collection</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 grid lg:grid-cols-[1fr_360px] gap-12">
      <div>
        <h1 className="font-display text-5xl mb-10">The Bag</h1>
        <ul className="divide-y divide-border/60">
          {items.map(it => (
            <li key={it.productId + it.size} className="py-6 flex gap-6">
              <img src={resolveImage(it.image)} alt={it.name} className="h-32 w-24 object-cover bg-card border border-border/60" />
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link to="/products/$slug" params={{ slug: it.slug }} className="font-display text-xl hover:text-gold">{it.name}</Link>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground mt-1">Size {it.size}</p>
                  </div>
                  <p className="font-mono">{formatNGN(it.price_kobo * it.quantity)}</p>
                </div>
                <div className="mt-auto flex justify-between items-center pt-4">
                  <div className="flex items-center border border-border">
                    <button onClick={() => setQty(it.productId, it.size, it.quantity - 1)} className="px-3 py-2">−</button>
                    <span className="px-3 font-mono text-sm">{it.quantity}</span>
                    <button onClick={() => setQty(it.productId, it.size, it.quantity + 1)} className="px-3 py-2">+</button>
                  </div>
                  <button onClick={() => remove(it.productId, it.size)} className="text-muted-foreground hover:text-destructive flex items-center gap-1 text-xs uppercase tracking-[0.18em]">
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <aside className="bg-card border border-border/60 p-6 h-fit lg:sticky lg:top-24">
        <h2 className="font-display text-2xl mb-6">Summary</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">{formatNGN(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-mono">{shipping ? formatNGN(shipping) : "Free"}</span></div>
          <div className="flex justify-between border-t border-border/60 pt-3 mt-3"><span className="uppercase tracking-[0.2em] text-xs">Total</span><span className="font-mono text-lg text-gold">{formatNGN(total)}</span></div>
        </div>
        <Link to="/checkout" className="mt-6 w-full inline-flex justify-center bg-gold text-gold-foreground py-4 text-xs uppercase tracking-[0.2em] shadow-gold">
          Checkout
        </Link>
      </aside>
    </div>
  );
}
