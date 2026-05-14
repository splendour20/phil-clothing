import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatNGN } from "@/lib/format";

export const Route = createFileRoute("/admin/orders")({ component: AdminOrders });

const DELIVERY = ["processing", "shipped", "delivered", "cancelled"];

function AdminOrders() {
  const qc = useQueryClient();
  const { data: orders } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const updateStatus = async (id: string, delivery_status: string) => {
    const { error } = await supabase.from("orders").update({ delivery_status }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["admin-orders"] }); }
  };

  return (
    <div>
      <h2 className="font-display text-2xl mb-6">Orders</h2>
      <div className="overflow-x-auto border border-border/60">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-[0.18em]">
            <tr>
              <th className="text-left p-3">Customer</th>
              <th className="text-left p-3">Total</th>
              <th className="text-left p-3">Payment</th>
              <th className="text-left p-3">Delivery</th>
              <th className="text-left p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders?.map(o => (
              <tr key={o.id} className="border-t border-border/60 align-top">
                <td className="p-3">
                  <p className="font-medium">{o.customer_name}</p>
                  <p className="text-xs text-muted-foreground">{o.customer_email}</p>
                  <p className="text-xs text-muted-foreground">{o.customer_phone}</p>
                  <p className="text-xs text-muted-foreground mt-1">{o.shipping_address}, {o.city} {o.state}</p>
                  <details className="text-xs mt-2"><summary className="cursor-pointer text-gold">{(o.items as unknown as Array<{quantity: number}>).length} item(s)</summary>
                    <ul className="mt-1 space-y-1 text-muted-foreground">
                      {(o.items as unknown as Array<{name: string; size: string; quantity: number}>).map((it, i) => <li key={i}>{it.name} ({it.size}) × {it.quantity}</li>)}
                    </ul>
                  </details>
                </td>
                <td className="p-3 font-mono">{formatNGN(o.total_kobo)}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 text-xs uppercase tracking-[0.15em] ${o.payment_status === "paid" ? "bg-gold/20 text-gold" : "bg-secondary"}`}>{o.payment_status}</span>
                </td>
                <td className="p-3">
                  <select value={o.delivery_status} onChange={e => updateStatus(o.id, e.target.value)} className="bg-input/40 border border-border px-2 py-1">
                    {DELIVERY.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="p-3 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {orders?.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
