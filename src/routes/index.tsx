import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductLite } from "@/components/product-card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Phil Fashion — Luxury Streetwear in Black & Gold" },
      { name: "description", content: "Tailored luxury streetwear in obsidian black and gold. Limited drops, exquisite finishes." },
    ],
  }),
  component: Home,
});

function Home() {
  const { data: featured } = useQuery({
    queryKey: ["featured"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("id,slug,name,price_kobo,category,images").eq("featured", true).limit(4);
      return (data ?? []) as ProductLite[];
    },
  });

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={heroImg} alt="" className="h-full w-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-background/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="mx-auto max-w-7xl px-6 py-32 md:py-44 grid md:grid-cols-2 gap-12 items-center">
          <div className="fade-up">
            <p className="text-xs uppercase tracking-[0.4em] text-gold mb-6">SS26 · The Aurum Collection</p>
            <h1 className="font-display text-6xl md:text-7xl leading-[0.95]">
              Wear the<br/><span className="gold-gradient">obsidian hour</span>.
            </h1>
            <p className="mt-6 max-w-md text-muted-foreground leading-relaxed">
              Limited drops of luxury streetwear, cut from heavyweight blacks and finished in 18k gold detail. Made for the night you remember.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/shop" className="group inline-flex items-center gap-3 bg-gold text-gold-foreground px-8 py-4 text-xs uppercase tracking-[0.2em] hover:opacity-90 transition shadow-gold">
                Shop the drop <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-3 border border-border hover:border-gold px-8 py-4 text-xs uppercase tracking-[0.2em] transition">
                The atelier
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="border-y border-border/60 py-6 overflow-hidden">
        <div className="marquee flex whitespace-nowrap gap-16 text-gold/80 font-display text-2xl">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-16">
              {["Tailored in Lagos", "Limited drops", "Free delivery over ₦80,000", "18k gold finishes", "Tailored in Lagos", "Limited drops"].map((t, i) => (
                <span key={i} className="flex items-center gap-16">{t} <span className="text-gold">✦</span></span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">The collection</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Featured pieces</h2>
          </div>
          <Link to="/shop" className="hidden md:inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] hover:text-gold">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {featured?.map(p => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* BANNER */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="relative overflow-hidden border border-gold/20 p-12 md:p-20 text-center">
          <div className="absolute inset-0 -z-10 opacity-30">
            <img src={heroImg} alt="" className="h-full w-full object-cover" />
          </div>
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Members only</p>
          <h3 className="mt-3 font-display text-4xl md:text-5xl">Be the first inside the next drop.</h3>
          <p className="mt-4 max-w-xl mx-auto text-muted-foreground">Subscribe for early access, atelier stories, and pieces released to members 48 hours before launch.</p>
          <Link to="/contact" className="mt-8 inline-flex items-center gap-3 bg-gold text-gold-foreground px-8 py-4 text-xs uppercase tracking-[0.2em] shadow-gold">
            Join the list <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
