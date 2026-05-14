import { Link } from "@tanstack/react-router";
import { formatNGN } from "@/lib/format";
import { resolveImage } from "@/lib/asset-map";

export type ProductLite = {
  id: string;
  slug: string;
  name: string;
  price_kobo: number;
  category: string;
  images: string[];
};

export function ProductCard({ p }: { p: ProductLite }) {
  return (
    <Link to="/products/$slug" params={{ slug: p.slug }} className="group block hover-lift">
      <div className="relative aspect-[4/5] overflow-hidden bg-card border border-border/60">
        <img
          src={resolveImage(p.images[0])}
          alt={p.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold">{p.category}</p>
          <h3 className="mt-1 font-display text-xl">{p.name}</h3>
        </div>
        <p className="font-mono text-sm shrink-0">{formatNGN(p.price_kobo)}</p>
      </div>
    </Link>
  );
}
