import { Link, useRouterState } from "@tanstack/react-router";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useState } from "react";

const NAV = [
  { label: "Shop", to: "/shop" },
  { label: "Lookbook", to: "/" },
  { label: "Contact", to: "/contact" },
];

export function SiteHeader() {
  const { count } = useCart();
  const path = useRouterState({ select: s => s.location.pathname });
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border/60">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" onClick={() => setOpen(false)}>
          <span className="font-display text-2xl tracking-wider">PHIL <span className="text-gold">FASHION</span></span>
        </Link>
        <nav className="hidden md:flex items-center gap-10 text-sm uppercase tracking-[0.18em]">
          {NAV.map(n => (
            <Link key={n.to} to={n.to} className={`transition-colors hover:text-gold ${path === n.to ? "text-gold" : "text-foreground/80"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border hover:border-gold transition-colors">
            <ShoppingBag className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-gold text-gold-foreground text-[10px] font-semibold rounded-full h-5 min-w-5 px-1 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <button onClick={() => setOpen(o => !o)} className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-border" aria-label="Menu">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border/60 px-6 py-4 flex flex-col gap-3 bg-background">
          {NAV.map(n => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="py-2 uppercase tracking-[0.18em] text-sm">
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
