import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 mt-32">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-3xl">PHIL <span className="text-gold">FASHION</span></p>
          <p className="mt-4 text-muted-foreground max-w-md text-sm leading-relaxed">
            Luxury streetwear, tailored for those who move differently. Made in limited drops.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold mb-4">Shop</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/shop" className="hover:text-foreground">All</Link></li>
            <li><Link to="/shop" search={{ category: "outerwear" } as never} className="hover:text-foreground">Outerwear</Link></li>
            <li><Link to="/shop" search={{ category: "tops" } as never} className="hover:text-foreground">Tops</Link></li>
            <li><Link to="/shop" search={{ category: "accessories" } as never} className="hover:text-foreground">Accessories</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold mb-4">House</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
            <li><Link to="/login" className="hover:text-foreground">Admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground tracking-widest uppercase">
        © {new Date().getFullYear()} Phil Fashion. All rights reserved.
      </div>
    </footer>
  );
}
