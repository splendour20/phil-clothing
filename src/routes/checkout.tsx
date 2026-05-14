import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { formatNGN } from "@/lib/format";
import { initPaystack } from "@/lib/paystack.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Phil Fashion" }] }),
  component: Checkout,
});

function Checkout() {
  const { items, subtotal } = useCart();
  const shipping = subtotal > 8000000 || subtotal === 0 ? 0 : 250000;
  const total = subtotal + shipping;
  const [loading, setLoading] = useState(false);
  const init = useServerFn(initPaystack);

  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", state: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) { toast.error("Your bag is empty"); return; }
    setLoading(true);
    try {
      const res = await init({ data: {
        customer: form,
        items,
        shipping_kobo: shipping,
        callback_url: `${window.location.origin}/order/confirmation`,
      }});
      if ("error" in res && res.error) { toast.error(res.error); setLoading(false); return; }
      if ("authorization_url" in res) {
        window.location.href = res.authorization_url;
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not start payment. Try again.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return <div className="mx-auto max-w-3xl px-6 py-32 text-center">
      <h1 className="font-display text-4xl">Your bag is empty</h1>
    </div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 grid lg:grid-cols-[1fr_400px] gap-12">
      <form onSubmit={handlePay} className="space-y-8">
        <div>
          <h1 className="font-display text-4xl">Checkout</h1>
          <p className="mt-2 text-muted-foreground text-sm">You'll be redirected to Paystack to complete payment securely.</p>
        </div>

        <fieldset className="space-y-4">
          <legend className="text-xs uppercase tracking-[0.3em] text-gold mb-2">Contact</legend>
          <Field label="Full name" value={form.name} onChange={set("name")} required />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Email" type="email" value={form.email} onChange={set("email")} required />
            <Field label="Phone" value={form.phone} onChange={set("phone")} required />
          </div>
        </fieldset>
        <fieldset className="space-y-4">
          <legend className="text-xs uppercase tracking-[0.3em] text-gold mb-2">Delivery</legend>
          <Field label="Address" value={form.address} onChange={set("address")} required />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="City" value={form.city} onChange={set("city")} />
            <Field label="State" value={form.state} onChange={set("state")} />
          </div>
        </fieldset>

        <button disabled={loading} className="w-full bg-gold text-gold-foreground py-4 text-xs uppercase tracking-[0.2em] shadow-gold hover:opacity-90 disabled:opacity-60">
          {loading ? "Redirecting…" : `Pay ${formatNGN(total)} with Paystack`}
        </button>
      </form>

      <aside className="bg-card border border-border/60 p-6 h-fit">
        <h2 className="font-display text-xl mb-4">Order</h2>
        <ul className="space-y-3 text-sm">
          {items.map(it => (
            <li key={it.productId + it.size} className="flex justify-between gap-4">
              <span className="text-muted-foreground">{it.name} × {it.quantity} <span className="text-xs">({it.size})</span></span>
              <span className="font-mono">{formatNGN(it.price_kobo * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-2 text-sm border-t border-border/60 pt-4">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">{formatNGN(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-mono">{shipping ? formatNGN(shipping) : "Free"}</span></div>
          <div className="flex justify-between text-base pt-2 border-t border-border/60"><span className="uppercase tracking-[0.18em] text-xs">Total</span><span className="font-mono text-gold">{formatNGN(total)}</span></div>
        </div>
      </aside>
    </div>
  );
}

function Field({ label, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      <input {...rest} className="mt-1 w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-3" />
    </label>
  );
}
