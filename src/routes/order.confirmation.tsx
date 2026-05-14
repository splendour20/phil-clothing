import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { verifyPaystack } from "@/lib/paystack.functions";

export const Route = createFileRoute("/order/confirmation")({
  validateSearch: (s) => z.object({ reference: z.string().optional(), order_id: z.string().optional(), trxref: z.string().optional() }).parse(s),
  component: Confirmation,
});

function Confirmation() {
  const { reference, trxref } = Route.useSearch();
  const ref = reference || trxref;
  const verify = useServerFn(verifyPaystack);
  const cart = useCart();
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading");

  useEffect(() => {
    if (!ref) { setState("fail"); return; }
    verify({ data: { reference: ref } }).then(r => {
      if (r.ok) { cart.clear(); setState("ok"); } else setState("fail");
    }).catch(() => setState("fail"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-32 text-center">
      {state === "loading" && (<><Loader2 className="h-10 w-10 mx-auto animate-spin text-gold" /><h1 className="mt-6 font-display text-3xl">Verifying your payment…</h1></>)}
      {state === "ok" && (<>
        <CheckCircle2 className="h-14 w-14 mx-auto text-gold" />
        <p className="mt-6 text-xs uppercase tracking-[0.3em] text-gold">Order confirmed</p>
        <h1 className="mt-3 font-display text-5xl">Thank you.</h1>
        <p className="mt-4 text-muted-foreground">Your order is being prepared. A confirmation has been sent to your email.</p>
        <Link to="/shop" className="mt-8 inline-flex bg-gold text-gold-foreground px-8 py-4 text-xs uppercase tracking-[0.2em]">Continue shopping</Link>
      </>)}
      {state === "fail" && (<>
        <XCircle className="h-14 w-14 mx-auto text-destructive" />
        <h1 className="mt-6 font-display text-4xl">Payment unverified</h1>
        <p className="mt-3 text-muted-foreground">If money was debited, contact us with your reference.</p>
        <Link to="/cart" className="mt-8 inline-flex border border-border hover:border-gold px-8 py-4 text-xs uppercase tracking-[0.2em]">Return to bag</Link>
      </>)}
    </div>
  );
}
